"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban } from "lucide-react";
import { blockUser, unblockUser } from "@/app/actions/blocks";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Block / unblock someone, with a confirm step before blocking. */
export function BlockButton({
  userId,
  name,
  blocked,
  className,
}: {
  userId: string;
  name: string;
  blocked: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: typeof blockUser) =>
    start(async () => {
      setError(null);
      const res = await fn(userId);
      if (!res.ok) setError(res.error ?? "Something went wrong.");
      setConfirming(false);
      router.refresh();
    });

  if (blocked) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <p className="text-sm text-muted-foreground">You blocked {name}. You won&apos;t see their posts and neither of you can message the other.</p>
        <Button type="button" variant="outline" size="xl" disabled={pending} onClick={() => run(unblockUser)}>
          {pending ? "Unblocking…" : `Unblock ${name}`}
        </Button>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      </div>
    );
  }

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)}
        className={cn("flex items-center gap-1.5 self-start py-2 text-sm text-muted-foreground underline", className)}>
        <Ban className="size-4" /> Block {name}
      </button>
    );
  }

  return (
    <div className={cn("flex w-full flex-col gap-3 rounded-xl border-2 bg-background p-4 text-foreground", className)}>
      <p className="font-bold">Block {name}?</p>
      <p className="text-sm text-muted-foreground">
        They won&apos;t be able to message you, and you won&apos;t see their listings or Wanted posts.
        They aren&apos;t told. You can unblock any time from your Account page.
      </p>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="destructive" size="xl" disabled={pending} onClick={() => run(blockUser)}>
          {pending ? "Blocking…" : "Block"}
        </Button>
        <Button type="button" variant="ghost" size="xl" onClick={() => setConfirming(false)}>Cancel</Button>
      </div>
    </div>
  );
}
