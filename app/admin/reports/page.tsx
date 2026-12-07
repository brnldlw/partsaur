import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { banUser, dismissReport, dismissReports, removeListing } from "@/app/actions/admin";
import { AdminFallback, AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/admin";
import { formatPrice, photoUrl } from "@/lib/listings";
import { reportReasonLabel } from "@/lib/reports";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Reports · Admin", robots: { index: false } };

type ReportRow = {
  id: string;
  reason: string;
  note: string | null;
  created_at: string;
  listing_id: string;
  listings: {
    id: string; title: string; part_number: string | null; price_cents: number | null; status: string;
    moderation: string | null; seller_id: string; listing_photos: { storage_path: string; sort_order: number }[];
  } | null;
};

async function Reports() {
  await requireAdmin();
  const { data } = await createAdminClient()
    .from("reports")
    .select("id, reason, note, created_at, listing_id, listings(id, title, part_number, price_cents, status, moderation, seller_id, listing_photos(storage_path, sort_order))")
    .eq("status", "open")
    .not("listing_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (data ?? []) as unknown as ReportRow[];

  const byListing = new Map<string, ReportRow[]>();
  for (const r of rows) byListing.set(r.listing_id, [...(byListing.get(r.listing_id) ?? []), r]);

  if (!byListing.size) {
    return <p className="rounded-xl border-2 border-dashed p-8 text-center text-muted-foreground">No open reports. 👍</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {[...byListing.entries()].map(([listingId, reports]) => {
        const l = reports[0].listings;
        const cover = l?.listing_photos.sort((a, b) => a.sort_order - b.sort_order)[0];
        return (
          <li key={listingId} className="rounded-xl border-2 bg-card p-4">
            <div className="flex gap-3">
              <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                {cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl(cover.storage_path)} alt="" className="size-full object-cover" />
                )}
              </div>
              <div className="min-w-0">
                <Link href={`/listing/${listingId}`} className="font-bold underline">{l?.title ?? "Listing"}</Link>
                <p className="text-sm text-muted-foreground">
                  {l?.part_number} · {formatPrice(l?.price_cents ?? null)} · status {l?.status}
                  {l?.moderation === "auto_hidden" && <span className="font-semibold text-primary"> · auto-hidden (3+ reports)</span>}
                </p>
                <p className="mt-1 font-semibold">{reports.length} report{reports.length === 1 ? "" : "s"}</p>
              </div>
            </div>
            <ul className="mt-3 flex flex-col gap-1 text-sm">
              {reports.map((r) => (
                <li key={r.id} className="rounded bg-muted p-2">
                  <span className="font-semibold">{reportReasonLabel(r.reason)}</span>
                  {r.note && <span className="text-muted-foreground"> — {r.note}</span>}
                </li>
              ))}
            </ul>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
              <form action={removeListing} className="contents">
                <input type="hidden" name="listing_id" value={listingId} />
                <Input name="reason" placeholder="Reason for seller (optional)" maxLength={300} className="h-11 text-base" />
                <Button type="submit" variant="destructive" className="h-11">Remove listing</Button>
              </form>
              <form action={dismissReports}>
                <input type="hidden" name="listing_id" value={listingId} />
                <Button type="submit" variant="outline" className="h-11 w-full">Dismiss</Button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

type ConductRow = {
  id: string;
  kind: "message" | "user";
  reason: string;
  note: string | null;
  message_body: string | null;
  conversation_id: string | null;
  reporter_id: string;
  reported_user_id: string;
  created_at: string;
};

async function personLabel(admin: ReturnType<typeof createAdminClient>, id: string) {
  const [{ data: p }, { data: u }] = await Promise.all([
    admin.from("profiles").select("display_name").eq("id", id).maybeSingle(),
    admin.auth.admin.getUserById(id),
  ]);
  return { name: p?.display_name ?? "(deleted)", email: u?.user?.email ?? "", banned: Boolean(u?.user?.banned_until && Date.parse(u.user.banned_until) > Date.now()) };
}

async function ConductReports() {
  await requireAdmin();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reports")
    .select("id, kind, reason, note, message_body, conversation_id, reporter_id, reported_user_id, created_at")
    .in("kind", ["message", "user"])
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    return <p className="rounded-xl border-2 border-dashed p-6 text-center text-muted-foreground">Run migration 0012 to turn on message and people reports.</p>;
  }
  const rows = (data ?? []) as ConductRow[];
  if (!rows.length) {
    return <p className="rounded-xl border-2 border-dashed p-8 text-center text-muted-foreground">No open message or people reports. 👍</p>;
  }

  const ids = [...new Set(rows.flatMap((r) => [r.reporter_id, r.reported_user_id]))];
  const people = new Map(await Promise.all(ids.map(async (id) => [id, await personLabel(admin, id)] as const)));

  return (
    <ul className="flex flex-col gap-4">
      {rows.map((r) => {
        const who = people.get(r.reported_user_id);
        const by = people.get(r.reporter_id);
        return (
          <li key={r.id} className="rounded-xl border-2 bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {r.kind === "message" ? "Message report" : "Person report"} · {new Date(r.created_at).toLocaleString("en-US")}
            </p>
            <p className="mt-1 font-bold">
              {who?.name} <span className="font-normal text-muted-foreground">{who?.email}</span>
              {who?.banned && <span className="ml-2 rounded bg-destructive px-2 py-0.5 text-xs text-white">banned</span>}
            </p>
            <p className="text-sm text-muted-foreground">Reported by {by?.name} ({by?.email})</p>
            <p className="mt-2 rounded bg-muted p-2 text-sm">
              <span className="font-semibold">{reportReasonLabel(r.reason)}</span>
              {r.note && <span className="text-muted-foreground"> — {r.note}</span>}
            </p>
            {r.message_body && (
              <blockquote className="mt-2 whitespace-pre-wrap border-l-4 pl-3 text-sm">{r.message_body}</blockquote>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <form action={banUser}>
                <input type="hidden" name="user_id" value={r.reported_user_id} />
                <Button type="submit" variant="destructive" className="h-11 w-full">Ban user</Button>
              </form>
              <form action={dismissReport}>
                <input type="hidden" name="report_id" value={r.id} />
                <Button type="submit" variant="outline" className="h-11 w-full">Dismiss</Button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminShell active="/admin/reports">
        <p className="mb-4 text-sm text-muted-foreground">
          App stores expect reports handled within 24 hours. &ldquo;Ban user&rdquo; blocks their sign-in, takes down
          their listings, and closes their Wanted posts.
        </p>
        <h2 className="mb-3 text-xl font-bold">Listings</h2>
        <Reports />
        <h2 className="mb-3 mt-10 text-xl font-bold">Messages &amp; people</h2>
        <ConductReports />
      </AdminShell>
    </Suspense>
  );
}
