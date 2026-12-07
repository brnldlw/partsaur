import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Partsaur collects, how it's used, and how to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>Last updated: December 7, 2026</p>
      <p>
        Partsaur is operated by Ludlow Companies (&ldquo;we,&rdquo; &ldquo;us&rdquo;). This policy explains what Partsaur collects on partsaur.com and in the Partsaur app, how we use
        it, who helps us run the service, and how to delete it. We don&apos;t sell your personal
        information, and we don&apos;t show third-party ads.
      </p>

      <h2>What we collect</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li><b>Account:</b> your email, name, optional phone number, trade, role, and zip code. If you sign in with Google, we get your email and name from Google.</li>
        <li><b>Business:</b> business name, type, address, and zip, if you add them.</li>
        <li><b>Listings and Wanted requests:</b> what you post, including photos, part details, price, and condition.</li>
        <li><b>Messages:</b> the messages you send and receive on Partsaur.</li>
        <li><b>EPA 608 certification:</b> the card photo or PDF you upload, if you upload one.</li>
        <li><b>Reports and blocks:</b> reports you send or that are made about you, and people you block.</li>
        <li><b>Payments:</b> your plan, Stripe customer ID, and subscription status. We never see or store your card number.</li>
        <li><b>Technical:</b> sign-in cookies, plus basic server logs (such as IP address and browser type) kept for security and troubleshooting.</li>
      </ul>

      <h2>Photos and the AI that reads them</h2>
      <p>
        When you use photo-to-listing, the photo you pick is sent to Anthropic (the maker of the Claude AI)
        so it can read the label or nameplate and suggest the brand, part number, and specs. Anthropic
        processes the photo to give us that answer. Under Anthropic&apos;s commercial terms, it does not
        use our API data to train its models. We save the AI&apos;s suggestions with your listing. Listing
        photos you publish are public. Anyone can see them on the listing page.
      </p>

      <h2>Location</h2>
      <p>
        We use your <b>zip code</b> to show parts and Wanted requests near you and to show others roughly
        how far away you are. We turn a zip code into the approximate center point of that zip. We never
        show your street address. If you tap &ldquo;Use my location&rdquo; when searching, your phone&apos;s
        <b> GPS</b> location is used for that search only. It&apos;s rounded to about 1 km and isn&apos;t
        saved to your account. You can always search by zip instead.
      </p>

      <h2>What other users see</h2>
      <p>
        Other users see your first name and last initial, your business name (if you have one), your
        listings, your zip code area, and your Wanted requests. Your phone number is shown only if you
        turn on &ldquo;show phone to buyers.&rdquo; Your email stays private, except that when you tap
        &ldquo;I have it&rdquo; on a Wanted request, we send the requester your email (and phone if you
        added one) so you can connect.
      </p>

      <h2>How we use your information</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>To run your account, show listings, and deliver messages.</li>
        <li>To match Wanted requests with sellers nearby and send those alerts.</li>
        <li>To verify EPA 608 certifications for refrigerant sales.</li>
        <li>To bill paid plans and Boosts.</li>
        <li>To keep Partsaur safe: review reports, remove content, and stop abuse.</li>
        <li>To send account emails and, if you allow them, Wanted-match emails. Every alert email has an unsubscribe link.</li>
      </ul>

      <h2>Companies that help us run Partsaur</h2>
      <p>We share only what each one needs to do its job:</p>
      <ul className="list-disc space-y-1 pl-6">
        <li><b>Supabase</b> stores our database, sign-ins, listing photos, and certification files. Certification files are private: only you and the Partsaur admin can view them.</li>
        <li><b>Anthropic</b> reads listing photos for photo-to-listing (see above).</li>
        <li><b>Resend</b> sends our emails (login codes, messages, match alerts), so it receives your email address and the email content.</li>
        <li><b>Stripe</b> processes payments for paid plans and Boosts. Stripe handles your card details under its own privacy policy.</li>
        <li><b>Vercel</b> hosts the website and app.</li>
        <li><b>Google</b>, only if you choose &ldquo;Continue with Google&rdquo; to sign in.</li>
      </ul>
      <p>
        We may also share information if the law requires it, to protect someone&apos;s safety, or as part
        of a sale or merger of Partsaur (you&apos;d be notified).
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your information while your account is open. Sold and removed listings stay in your
        account history until you delete them or your account. Server logs are kept for a short time.
        If you ever bought a plan, we keep a basic purchase record (email, plan, Stripe reference) for
        tax and accounting.
      </p>

      <h2>Deleting your account</h2>
      <p>
        You can delete your account any time: <b>Account → Delete my account</b>, in the app or on
        partsaur.com. This cancels any paid plan, then permanently deletes your profile, business,
        listings and photos, Wanted requests, conversations and messages, EPA 608 upload, and login.
        Conversations are deleted for both people in them. Copies in backups are overwritten on a
        rolling schedule. Can&apos;t sign in? See{" "}
        <Link href="/delete-account" className="underline">partsaur.com/delete-account</Link> or email us.
      </p>

      <h2>Your choices and rights</h2>
      <p>
        You can edit your profile any time, turn Wanted-match emails off, hide your phone number, and
        block other users. You can ask us for a copy of your information, or to correct or delete it, by
        emailing us. Depending on where you live (for example, California), you may have more rights
        under local law. We&apos;ll honor them and won&apos;t treat you differently for using them.
      </p>

      <h2>Cookies</h2>
      <p>
        We use only the cookies Partsaur needs to work: keeping you signed in, remembering a referral
        link, and knowing when you&apos;re using the phone app. Your light or dark theme choice is saved
        on your device. No advertising or cross-site tracking cookies.
      </p>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit (HTTPS). Access is limited by account, and private files are kept in
        private storage. No system is perfectly secure. If we learn of a breach that affects you,
        we&apos;ll tell you.
      </p>

      <h2>Children</h2>
      <p>Partsaur is for adults in the trades. It isn&apos;t meant for anyone under 18, and we don&apos;t knowingly collect information from children.</p>

      <h2>Changes</h2>
      <p>If we make a significant change to this policy, we&apos;ll tell you by email or in the app before it takes effect.</p>

      <h2>Contact</h2>
      <p>
        Privacy questions or requests: <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
      </p>
    </LegalPage>
  );
}
