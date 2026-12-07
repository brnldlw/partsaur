import Link from "next/link";

/** Required before using Partsaur (App Store / Google Play user-content rules). */
export function TermsCheckbox() {
  return (
    <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border-2 p-3">
      <input type="checkbox" name="agree_terms" required className="mt-1 size-5 shrink-0 accent-primary" />
      <span>
        I agree to the{" "}
        <Link href="/terms" target="_blank" className="font-semibold text-primary underline">Terms</Link>{" "}
        and won&apos;t post abusive or illegal content.{" "}
        <span className="text-muted-foreground">
          (See our <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link>.)
        </span>
      </span>
    </label>
  );
}
