import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using Partsaur, operated by Ludlow Companies.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>Last updated: December 7, 2026</p>
      <p>
        Partsaur is operated by Ludlow Companies (&ldquo;Ludlow Companies,&rdquo; &ldquo;Partsaur,&rdquo;
        &ldquo;we,&rdquo; &ldquo;us&rdquo;), which runs partsaur.com and the Partsaur mobile app. Partsaur is a
        marketplace that connects people who have trade parts with people who need them. By creating an
        account or using Partsaur, you agree to these Terms. If you don&apos;t agree, don&apos;t use Partsaur.
      </p>

      <h2>1. Who can use Partsaur</h2>
      <p>
        You must be at least 18 and able to enter a binding contract. If you use Partsaur for a business,
        you agree to these Terms for that business. Keep your login secure. You&apos;re responsible for
        what happens on your account.
      </p>

      <h2>2. What Partsaur is (and isn&apos;t)</h2>
      <p>
        Partsaur is a place to list parts, search for parts, post Wanted requests, and message other
        users. Buyers and sellers arrange payment, pickup, and shipping directly with each other.
        Partsaur is not a party to any sale. We don&apos;t own, inspect, or guarantee any part, and we
        don&apos;t guarantee that a listing is accurate, that a part works or fits, or that a buyer or
        seller will follow through. Inspect parts before you pay and use good judgment.
      </p>

      <h2>3. Your content and conduct</h2>
      <p>You&apos;re responsible for everything you post: listings, photos, Wanted requests, and messages. You agree not to:</p>
      <ul className="list-disc space-y-1 pl-6">
        <li>post anything abusive, threatening, harassing, hateful, sexually explicit, or illegal;</li>
        <li>list stolen, counterfeit, or recalled items, or anything on our <Link href="/prohibited" className="underline">Prohibited items</Link> list;</li>
        <li>list or sell refrigerant except as allowed by EPA Section 608 rules and our refrigerant policy;</li>
        <li>misdescribe a part&apos;s condition (see our <Link href="/conditions" className="underline">Condition standards</Link>);</li>
        <li>scam, spam, or impersonate anyone, or post someone else&apos;s private information;</li>
        <li>scrape, copy, or overload the service, or get around its limits or security.</li>
      </ul>
      <p>
        We have zero tolerance for objectionable content or abusive users. You can report any listing,
        message, or user, and block anyone. We aim to review reports within 24 hours. We may remove
        content and suspend or ban accounts that break these Terms, with or without notice.
      </p>

      <h2>4. License to your content</h2>
      <p>
        You keep ownership of what you post. You give Partsaur a non-exclusive, worldwide, royalty-free
        license to host, display, copy, resize, and share it to run and promote the service (for example,
        showing your listing on public part pages and in search engines). This license ends when you delete
        the content or your account, except for copies others already received (such as messages you sent)
        and backups that are overwritten on a rolling schedule.
      </p>

      <h2>5. Photo-to-listing (AI)</h2>
      <p>
        When you use photo-to-listing, your photo is sent to our AI provider to read the label and suggest
        details. AI suggestions can be wrong. Check every field before you publish. You&apos;re responsible
        for your listing&apos;s accuracy.
      </p>

      <h2>6. EPA 608 and refrigerant</h2>
      <p>
        Buyers must have an approved EPA 608 certification to contact sellers about refrigerant listings.
        Uploading a certification you don&apos;t hold is a violation of these Terms and may be illegal. Our
        verification is a convenience, not a legal guarantee. Both buyer and seller remain responsible
        for following EPA rules.
      </p>

      <h2>7. Paid plans and Boosts</h2>
      <p>
        Buying, searching, messaging, and posting Wanted requests are free. Paid plans are billed monthly
        through Stripe on partsaur.com until you cancel. You can cancel any time from your Account page.
        Cancellation stops future charges, and your plan stays on through the end of the month you
        already paid for. Founding prices stay locked as long as your subscription stays active. If it ends, the
        Founding price ends too. An Urgent Wanted Boost is a one-time charge for 72 hours of extra
        reach. Except where the law requires otherwise, payments are non-refundable. We&apos;ll give at
        least 30 days&apos; notice before changing the price of an active subscription.
      </p>

      <h2>8. Deleting your account</h2>
      <p>
        You can delete your account any time from your Account page. See{" "}
        <Link href="/delete-account" className="underline">partsaur.com/delete-account</Link>. Deleting
        cancels any paid plan and removes your profile, listings, photos, Wanted requests, and messages.
        We may also suspend or close accounts that break these Terms.
      </p>

      <h2>9. Disclaimers</h2>
      <p>
        Partsaur is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; To the fullest extent the law
        allows, we disclaim all warranties, express or implied, including merchantability, fitness for a
        particular purpose, and non-infringement. We don&apos;t promise the service will be uninterrupted
        or error-free.
      </p>

      <h2>10. Limit of liability</h2>
      <p>
        To the fullest extent the law allows, Partsaur isn&apos;t liable for indirect, incidental,
        special, consequential, or punitive damages, or for lost profits, downtime, or equipment damage,
        arising from your use of Partsaur or any transaction between users. Our total liability for any
        claim is limited to the greater of $100 or what you paid us in the 12 months before the claim.
      </p>

      <h2>11. Disputes between users</h2>
      <p>
        Disputes about a sale are between the buyer and seller. You release Partsaur from claims arising
        from those disputes, to the extent the law allows. We may help if you report a problem, but
        we don&apos;t have to.
      </p>

      <h2>12. Governing law</h2>
      <p>
        These Terms are governed by the laws of the State of Indiana, without regard to its conflict-of-law
        rules. Any dispute with Ludlow Companies about Partsaur will be handled in the state or federal
        courts located in Indiana, and you and we consent to those courts&apos; jurisdiction.
      </p>

      <h2>13. Changes</h2>
      <p>
        We may update these Terms. If a change is significant, we&apos;ll tell you by email or in the app
        before it takes effect. Using Partsaur after that means you accept the new Terms.
      </p>

      <h2>14. Contact</h2>
      <p>
        Questions: <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
      </p>
    </LegalPage>
  );
}
