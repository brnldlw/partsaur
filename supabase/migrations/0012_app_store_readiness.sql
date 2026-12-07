-- App Store / Google Play readiness: blocking, more report types, terms agreement.
-- Run in Supabase → SQL Editor (safe to run more than once).

-- ---------------------------------------------------------------
-- Terms agreement date (set by the server when someone ticks the box).
-- Not user-writable, so nobody can backdate it.
-- ---------------------------------------------------------------
alter table public.profiles add column if not exists terms_agreed_at timestamptz;

-- ---------------------------------------------------------------
-- user_blocks: "I don't want to hear from this person."
-- ---------------------------------------------------------------
create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index if not exists user_blocks_blocked_idx on public.user_blocks (blocked_id);

alter table public.user_blocks enable row level security;

drop policy if exists "Users see who they blocked" on public.user_blocks;
create policy "Users see who they blocked"
  on public.user_blocks for select
  to authenticated
  using (blocker_id = (select auth.uid()));

drop policy if exists "Users can block" on public.user_blocks;
create policy "Users can block"
  on public.user_blocks for insert
  to authenticated
  with check (blocker_id = (select auth.uid()));

drop policy if exists "Users can unblock" on public.user_blocks;
create policy "Users can unblock"
  on public.user_blocks for delete
  to authenticated
  using (blocker_id = (select auth.uid()));

revoke all on public.user_blocks from anon;
revoke insert, update, delete on public.user_blocks from authenticated;
grant select, delete on public.user_blocks to authenticated;
grant insert (blocker_id, blocked_id) on public.user_blocks to authenticated;

-- Either person blocked the other?
create or replace function public.is_blocked_pair(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_blocks ub
    where (ub.blocker_id = a and ub.blocked_id = b) or (ub.blocker_id = b and ub.blocked_id = a)
  );
$$;

revoke all on function public.is_blocked_pair(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_pair(uuid, uuid) to authenticated;

-- Blocked list for the Account page (public first name + initial only).
create or replace function public.my_blocked_users()
returns table (id uuid, name text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id,
         trim(split_part(p.display_name, ' ', 1) || ' ' ||
              coalesce(nullif(left(split_part(p.display_name, ' ', 2), 1), '') || '.', '')),
         ub.created_at
  from public.user_blocks ub
  join public.profiles p on p.id = ub.blocked_id
  where ub.blocker_id = (select auth.uid())
  order by ub.created_at desc;
$$;

revoke all on function public.my_blocked_users() from public, anon;
grant execute on function public.my_blocked_users() to authenticated;

-- ---------------------------------------------------------------
-- Messaging respects blocks (both directions).
-- ---------------------------------------------------------------
create or replace function public.conversation_blocked(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    where c.id = p_conversation_id and public.is_blocked_pair(c.buyer_id, c.seller_id)
  );
$$;

revoke all on function public.conversation_blocked(uuid) from public, anon;
grant execute on function public.conversation_blocked(uuid) to authenticated;

drop policy if exists "Participants send messages" on public.messages;
create policy "Participants send messages"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.is_conversation_participant(conversation_id)
    and not public.conversation_blocked(conversation_id)
  );

create or replace function public.start_listing_conversation(p_listing_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  buyer uuid := auth.uid();
  l record;
  conv_id uuid;
begin
  if buyer is null then return jsonb_build_object('error', 'sign_in'); end if;
  if not exists (select 1 from public.profiles where id = buyer) then
    return jsonb_build_object('error', 'onboarding');
  end if;

  select li.id, li.seller_id, li.is_refrigerant into l
  from public.listings li where li.id = p_listing_id and li.status = 'active';
  if not found then return jsonb_build_object('error', 'not_available'); end if;
  if l.seller_id = buyer then return jsonb_build_object('error', 'own_listing'); end if;
  if public.is_blocked_pair(buyer, l.seller_id) then return jsonb_build_object('error', 'blocked'); end if;
  if l.is_refrigerant and not exists (select 1 from public.profiles where id = buyer and epa608_verified) then
    return jsonb_build_object('error', 'epa608_required');
  end if;

  insert into public.conversations (listing_id, buyer_id, seller_id)
  values (l.id, buyer, l.seller_id)
  on conflict (listing_id, buyer_id) do nothing
  returning id into conv_id;

  if conv_id is null then
    select c.id into conv_id from public.conversations c where c.listing_id = l.id and c.buyer_id = buyer;
  end if;
  return jsonb_build_object('id', conv_id);
end;
$$;

revoke all on function public.start_listing_conversation(uuid) from public, anon;
grant execute on function public.start_listing_conversation(uuid) to authenticated;

-- ---------------------------------------------------------------
-- Reports: listings, messages, and users.
-- Message/user reports are written by the server after it checks access.
-- ---------------------------------------------------------------
alter table public.reports alter column listing_id drop not null;
alter table public.reports add column if not exists kind text not null default 'listing';
alter table public.reports add column if not exists message_id uuid references public.messages (id) on delete set null;
alter table public.reports add column if not exists message_body text check (length(message_body) <= 4000);
alter table public.reports add column if not exists conversation_id uuid references public.conversations (id) on delete set null;
alter table public.reports add column if not exists reported_user_id uuid references public.profiles (id) on delete cascade;

alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check check (
  (kind = 'listing' and listing_id is not null)
  or (kind = 'message' and reported_user_id is not null)
  or (kind = 'user' and reported_user_id is not null)
);

alter table public.reports drop constraint if exists reports_reason_check;
alter table public.reports add constraint reports_reason_check check (reason in
  ('prohibited', 'refrigerant', 'recalled', 'scam', 'wrong_info', 'harassment', 'spam', 'other'));

create unique index if not exists reports_message_once
  on public.reports (reporter_id, message_id) where kind = 'message' and message_id is not null;
create unique index if not exists reports_user_once
  on public.reports (reporter_id, reported_user_id) where kind = 'user' and status = 'open';
create index if not exists reports_user_idx on public.reports (reported_user_id);

-- Only listing reports can be inserted directly by users.
drop policy if exists "Users can report listings" on public.reports;
create policy "Users can report listings"
  on public.reports for insert
  to authenticated
  with check (reporter_id = (select auth.uid()) and kind = 'listing');
