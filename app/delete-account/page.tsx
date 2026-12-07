import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delete your account",
  description: "How to delete your Partsaur account and what gets deleted.",
  alternates: { canonical: "/delete-account" },
};

async function DeletedNotice({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  if (!deleted) return null;
  return (
    <div role="status" className="mb-8 rounded-lg border-2 border-primary bg-primary/10 p-4">
      <p className="text-lg font-bold">Your account has been deleted.</p>
      <p className="text-muted-foreground">Thanks for trying Partsaur. You&apos;re always welcome back.</p>
    </div>
  );
}

export default function DeleteAccountPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Suspense fallback={null}>
        <DeletedNotice searchParams={searchParams} />
      </Suspense>

      <h1 className="text-3xl font-black sm:text-4xl">Delete your Partsaur account</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        You can delete your account and data any time, from the app or the website.
      </p>

      <h2 className="mt-8 text-xl font-bold">In the app or on partsaur.com</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6 text-lg">
        <li>Sign in.</li>
        <li>Open <b>Account</b> (top right).</li>
        <li>Scroll to the bottom and tap <b>Delete my account</b>.</li>
        <li>Type <b>DELETE</b> and tap <b>Delete forever</b>.</li>
      </ol>
      <Button asChild size="xl" className="mt-5 w-full sm:w-auto">
        <Link href="/login?next=/account%23delete">Sign in to delete my account</Link>
      </Button>

      <h2 className="mt-10 text-xl font-bold">Can&apos;t sign in?</h2>
      <p className="mt-2 text-lg">
        Email <a href={`mailto:${CONTACT_EMAIL}?subject=Delete%20my%20Partsaur%20account`} className="font-semibold text-primary underline">{CONTACT_EMAIL}</a>{" "}
        from the email address on your account with the subject &ldquo;Delete my Partsaur account.&rdquo;
        We&apos;ll delete it within 7 days and reply to confirm.
      </p>

      <h2 className="mt-10 text-xl font-bold">What gets deleted</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-muted-foreground">
        <li>Your login, profile, phone number, and location (zip code)</li>
        <li>Your business profile and storefront</li>
        <li>All your listings and listing photos</li>
        <li>Your Wanted requests and match history</li>
        <li>Your conversations and messages</li>
        <li>Your EPA 608 certification upload</li>
        <li>Your waitlist sign-up, part alerts, and email history</li>
      </ul>
      <p className="mt-3 text-muted-foreground">
        Any paid plan is canceled first, so you won&apos;t be charged again.
      </p>

      <h2 className="mt-10 text-xl font-bold">What we keep</h2>
      <p className="mt-2 text-muted-foreground">
        If you ever paid for a plan, we keep a basic record of that purchase (email, plan, and Stripe
        reference) because tax and accounting rules require it. Stripe keeps its own payment records.
        Copies in our database backups are overwritten automatically on a rolling schedule.
      </p>
    </div>
  );
}
