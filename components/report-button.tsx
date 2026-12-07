"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Flag } from "lucide-react";
import { submitReport, type ReportState } from "@/app/actions/reports";
import { RadioCard } from "@/components/radio-card";
import { Button } from "@/components/ui/button";
import { reasonsFor, type ReportKind } from "@/lib/reports";
import { cn } from "@/lib/utils";

const COPY: Record<ReportKind, { trigger: string; question: string }> = {
  listing: { trigger: "Report this listing", question: "What's wrong with this listing?" },
  message: { trigger: "Report message", question: "What's wrong with this message?" },
  user: { trigger: "Report this person", question: "Why are you reporting this person?" },
};

export function ReportButton({
  kind = "listing",
  targetId,
  listingId,
  signedIn,
  loginNext,
  triggerLabel,
  className,
}: {
  kind?: ReportKind;
  /** The listing, message, or user ID. */
  targetId?: string;
  /** Back-compat for listing pages. */
  listingId?: string;
  signedIn: boolean;
  loginNext?: string;
  triggerLabel?: string;
  className?: string;
}) {
  const id = targetId ?? listingId ?? "";
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [state, action, pending] = useActionState<ReportState, FormData>(submitReport, { ok: false });
  const copy = COPY[kind];
  const triggerClass = cn("flex items-center gap-1.5 self-start py-2 text-sm text-muted-foreground underline", className);

  if (state.ok) {
    return <p role="status" className="text-sm text-muted-foreground">Thanks — we&apos;ll take a look.</p>;
  }
  if (!open) {
    return signedIn ? (
      <button type="button" onClick={() => setOpen(true)} className={triggerClass}>
        <Flag className="size-4" /> {triggerLabel ?? copy.trigger}
      </button>
    ) : (
      <Link href={`/login?next=${encodeURIComponent(loginNext ?? (kind === "listing" ? `/listing/${id}` : "/"))}`} className={triggerClass}>
        <Flag className="size-4" /> {triggerLabel ?? copy.trigger}
      </Link>
    );
  }

  return (
    <form action={action} className="flex w-full flex-col gap-3 rounded-xl border-2 bg-background p-4 text-foreground">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="target_id" value={id} />
      <p className="font-bold">{copy.question}</p>
      <div className="grid gap-2">
        {reasonsFor(kind).map((r) => (
          <RadioCard key={r.value} name="reason" value={r.value} checked={reason === r.value}
            onSelect={() => setReason(r.value)} label={r.label} />
        ))}
      </div>
      <textarea name="note" maxLength={1000} rows={2} placeholder="Anything we should know? (optional)"
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-base" />
      {state.error && <p role="alert" className="font-medium text-destructive">{state.error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" size="xl" disabled={!reason || pending}>{pending ? "Sending…" : "Send report"}</Button>
        <Button type="button" size="xl" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
