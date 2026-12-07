"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { shareLink } from "@/lib/native-app";
import { cn } from "@/lib/utils";

/** Share a page: native share sheet in the app or on phones, copy link elsewhere. */
export function ShareButton({ url, title, text, className }: { url: string; title: string; text?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if ((await shareLink({ url, title, text: text ?? title })) === "copied") {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      }}
      className={cn("flex items-center gap-1.5 self-start py-2 text-sm font-semibold text-primary underline-offset-4 hover:underline", className)}
    >
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
