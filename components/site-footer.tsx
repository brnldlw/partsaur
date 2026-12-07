import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Wordmark } from "@/components/wordmark";
import { CONTACT_EMAIL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 w-full border-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Wordmark className="text-lg" />
          <p className="text-muted-foreground">Find the part. Sell the dead stock.</p>
          <p className="text-muted-foreground">
            <span className="font-semibold text-foreground">Always free for buyers:</span> search, message sellers, post Wanted requests.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/pricing" className="app-hide py-2 hover:underline">Pricing</Link>
          <Link href="/wanted" className="py-2 hover:underline">Wanted</Link>
          <Link href="/conditions" className="py-2 hover:underline">Conditions</Link>
          <Link href="/prohibited" className="py-2 hover:underline">Prohibited items</Link>
          <Link href="/terms" className="py-2 hover:underline">Terms</Link>
          <Link href="/privacy" className="py-2 hover:underline">Privacy</Link>
          <Link href="/delete-account" className="py-2 hover:underline">Delete account</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="py-2 hover:underline">
            {CONTACT_EMAIL}
          </a>
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
}
