-- Phone app push notifications (Expo push service).
-- Run in Supabase → SQL Editor (safe to run more than once).

-- On/off switch on the Account page (on by default; the phone still asks permission).
alter table public.profiles add column if not exists push_enabled boolean not null default true;
grant insert (push_enabled), update (push_enabled) on public.profiles to authenticated;

-- One row per phone. Written only by the server (a token moves to whoever signs in on that phone).
create table if not exists public.push_tokens (
  token        text primary key check (token ~ '^Expo(nent)?PushToken\[.+\]$' and length(token) <= 200),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  platform     text not null check (platform in ('ios', 'android')),
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists push_tokens_user_idx on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;

drop policy if exists "Users see their phones" on public.push_tokens;
create policy "Users see their phones"
  on public.push_tokens for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users remove their phones" on public.push_tokens;
create policy "Users remove their phones"
  on public.push_tokens for delete
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.push_tokens from anon;
revoke insert, update, delete on public.push_tokens from authenticated;
grant select, delete on public.push_tokens to authenticated;
