import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "Terms for using the Jalanin internship platform.",
  robots: { index: false, follow: true },
};

// DRAFT legal copy (B07 release blocker) — see privacy page note.
export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl">
      <div role="note" className="alert alert-warning">
        Draft — pending legal approval (B07). Consent records reference policy
        version <code>draft-0.1</code> until final copy is published.
      </div>
      <p className="eyebrow mt-8">Legal</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Terms of service (draft)</h1>
      <div className="mt-6 space-y-4 text-base leading-7 text-muted-foreground">
        <p>
          By applying through Jalanin you confirm your details are accurate and
          you consent to our review and quotation process. Quotations are
          custom-prepared and communicated by email; replying to a quotation
          email is how you accept or decline.
        </p>
        <p>
          A website enquiry or an application does not confirm a placement or engagement.
          Each quotation and the applicable agreement set out the services, obligations and fees.
          Online payment is not part of this platform.
        </p>
        <p>
          Students, schools, host companies and other partners should provide accurate details and share only materials they have permission to share.
          We handle the details you send us as described in our <a className="underline" href="/privacy">Privacy Policy</a>.
        </p>
        <p>
          Jalanin is not a migration or immigration adviser. We refer you to licensed professionals.
          If you have any questions about these terms or a placement, <a className="underline" href="/#contact">contact the placement team</a>.
        </p>
      </div>
    </article>
  );
}
