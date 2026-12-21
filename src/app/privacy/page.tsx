import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Jalanin Pte. Ltd. handles your personal data." };

export default function PrivacyPage() {
  const { PRIVACY_EFFECTIVE_DATE: date, PRIVACY_EMAIL: email, PRIVACY_REGISTERED_ADDRESS: address } = process.env;
  const ready = Boolean(date && email && address);
  return <article className="mx-auto max-w-3xl">
    {!ready && <p role="note" className="alert alert-warning">Draft — publication date and Data Protection Officer details pending.</p>}
    <h1 className="mt-4 text-4xl font-semibold">Privacy Policy</h1>
    <div className="mt-6 space-y-4 text-base leading-7 text-muted-foreground">
      <p>Jalanin Pte. Ltd.{date && <> · Last updated: {date}</>}</p>
      <p>Jalanin Pte. Ltd. (UEN 202542651N) helps students complete internships and immersion programmes in Indonesia. This policy covers the main website and Jalanin Internship Programme website (the Sites), and our dealings with students, parents or guardians, schools, host companies and partners. We handle personal data in line with Singapore’s Personal Data Protection Act 2012 (PDPA) and other applicable laws.</p>
      <h2 className="text-xl font-semibold">1. What we collect</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Enquiries: your name, email address, and the details you provide, such as phone number, country, subject, enquiry type, internship and message.</li>
        <li>Accounts and applications: your name, email and password when you sign up, and application details such as your CV, course, school or university, expected graduation year, preferred dates and messages to us.</li>
        <li>Placements: passport and travel details, emergency contact, accommodation needs, visa information and, for applicants under 18, a parent or guardian’s contact details.</li>
        <li>Companies, schools and partners: your name, work email, role, organisation and the information you provide about roles or programmes.</li>
        <li>Automatically collected information: IP address, browser and device type, pages visited, how you reached us, and cookies.</li>
      </ul>
      <h2 className="text-xl font-semibold">2. How we use your personal data</h2>
      <p>We use it to reply to enquiries; review applications, match you with hosts, send quotes and placement letters, and arrange visas, accommodation, airport pickup and support; look after your welfare and contact your emergency contact when needed; work with your school on approval and placement details; share applications with hosts for assessment; manage partner relationships; run, secure and improve the Sites; prevent spam, fraud and misuse; send news only if you agree (you can unsubscribe at any time); and meet legal obligations. We only use your data for purposes a reasonable person would expect, or that you have agreed to.</p>
      <h2 className="text-xl font-semibold">3. Who we share it with</h2>
      <p>We do not sell personal data. We share it as needed with prospective or actual host companies; your school where needed for approval or tracking; team members, contractors and partners in Singapore and Indonesia; providers of hosting, email, analytics, accommodation, visa or document processing; government and immigration authorities for visas or entry; and advisers, authorities or courts where the law requires it. Anyone who handles data for us must protect it and use it only for our purposes.</p>
      <h2 className="text-xl font-semibold">4. Sending data overseas</h2>
      <p>We share data with people and organisations in Indonesia to run our programmes. Some providers store data outside Singapore. We take reasonable steps to ensure a standard of protection comparable to the PDPA.</p>
      <h2 className="text-xl font-semibold">5. Consent and withdrawing it</h2>
      <p>We collect, use and disclose personal data with your consent when you submit a form, create an account, apply for a placement or otherwise share your details for the purposes in this policy. You can withdraw consent through the contact in section 10. It may affect our ability to process your application or provide services, and we will tell you if so. Withdrawing marketing consent does not affect other services.</p>
      <h2 className="text-xl font-semibold">6. Cookies and analytics</h2>
      <p>We use cookies and similar technologies to run the Sites, for example to keep you signed in. We may use analytics to understand and improve the Sites. You can block or delete cookies in your browser, though some features may stop working.</p>
      <h2 className="text-xl font-semibold">7. Young people</h2>
      <p>If you are under 18, ask a parent or guardian to submit your enquiry or application with you. We ask a parent or guardian to co-sign the agreement before a placement goes ahead.</p>
      <h2 className="text-xl font-semibold">8. How long we keep your data</h2>
      <p>We keep personal data for as long as needed for these purposes or as required by law. When we no longer need it, we delete it or make it anonymous.</p>
      <h2 className="text-xl font-semibold">9. How we protect your data</h2>
      <p>We use reasonable measures, including HTTPS, access controls and restricted admin access. No online system is completely secure. If a breach is likely to harm you, we will notify you and the authorities as required by law.</p>
      <h2 className="text-xl font-semibold">10. Your rights and how to contact us</h2>
      <p>You may ask what data we hold and how we have used or shared it, ask us to correct it, or withdraw your consent. We aim to respond within 30 days. If we need longer, we will tell you why.</p>
      <address className="not-italic">Data Protection Officer, Jalanin Pte. Ltd.{email && <><br />Email: <a className="underline" href={`mailto:${email}`}>{email}</a></>}{address && <><br />Address: {address}</>}</address>
      <p>If you are dissatisfied with our response, you can complain to Singapore’s <a className="underline" href="https://www.pdpc.gov.sg/">Personal Data Protection Commission</a>.</p>
      <h2 className="text-xl font-semibold">11. Links to other websites</h2>
      <p>We are not responsible for the privacy practices of third-party sites, including those of host companies or partners. Please read their policies.</p>
      <h2 className="text-xl font-semibold">12. Changes to this policy</h2>
      <p>We will post changes here with an updated date and tell you about significant changes where we reasonably can.</p>
      <h2 className="text-xl font-semibold">13. Governing law</h2>
      <p>This policy is governed by the laws of Singapore.</p>
    </div>
  </article>;
}
