"use client";

import { useActionState, useState } from "react";
import { deleteMyAccount, type DeleteState } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONTACT_EMAIL } from "@/lib/site";

export function DeleteAccount({ hasPlan }: { hasPlan: boolean }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [state, action, pending] = useActionState<DeleteState, FormData>(deleteMyAccount, {});

  if (!open) {
    return (
      <Button type="button" variant="ghost" size="xl" className="w-full text-destructive" onClick={() => setOpen(true)}>
        Delete my account
      </Button>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3 rounded-xl border-2 border-destructive p-4">
      <p className="text-lg font-bold">Delete your account for good?</p>
      <ul className="list-disc pl-5 text-sm text-muted-foreground">
        {hasPlan && <li className="font-semibold text-foreground">Your paid plan is canceled right away. No refund for the current month.</li>}
        <li>Your profile, business, listings, and photos are deleted.</li>
        <li>Your Wanted requests and all your conversations and messages are deleted.</li>
        <li>Your EPA 608 card upload is deleted.</li>
        <li>This can&apos;t be undone.</li>
      </ul>
      <label htmlFor="confirm" className="font-semibold">Type DELETE to confirm</label>
      <Input id="confirm" name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)}
        autoComplete="off" autoCapitalize="characters" className="h-12 text-base" />
      {state.error && (
        <p role="alert" className="font-medium text-destructive">
          {state.error} <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" variant="destructive" size="xl" disabled={pending || typed.trim().toUpperCase() !== "DELETE"}>
          {pending ? "Deleting…" : "Delete forever"}
        </Button>
        <Button type="button" variant="ghost" size="xl" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
