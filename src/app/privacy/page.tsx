import type { Metadata } from "next";
import { publicMetadata } from "@/lib/seo";

export const metadata: Metadata = publicMetadata("/privacy", "Privacy Policy", "How Jalanin Pte. Ltd. handles your personal data when you use the Jalanin Internship Programme website.");
export const dynamic = "force-dynamic";

export default function PrivacyPage() {
  const { PRIVACY_EFFECTIVE_DATE: date, PRIVACY_EMAIL: email, PRIVACY_REGISTERED_ADDRESS: address } = process.env;
  const ready = Boolean(date && email && address);
  return <article className="mx-auto max-w-3xl">
    {!ready && <p role="note" className="alert alert-warning">Draft — publication date and Data Protection Officer details pending.</p>}
    <h1 className="mt-4 text-4xl font-semibold">Privacy Policy</h1>
    <div className="mt-6 space-y-4 text-base leading-7 text-muted-foreground">
      <p>Jalanin Pte. Ltd.{date && <> · Last updated: {date}</>}</p>
      <p>Jalanin Pte. Ltd. (UEN 202542651N) (“Jalanin”, “we”, “our” or “us”) is a Singapore company that helps students complete internships and immersion programmes in Indonesia. This policy explains how we collect, use, disclose and protect your personal data when you use our main website and our Jalanin Internship Programme website (together, the “Sites”), or deal with us as a student, parent or guardian, school, host company or partner.</p>
      <p>We handle personal data in line with Singapore’s Personal Data Protection Act 2012 (PDPA). We also follow any other data protection laws that apply to us.</p>
      <h2 className="text-xl font-semibold">1. What we collect</h2>
      <h3 className="font-semibold">Information you give us</h3>
      <ul className="list-disc space-y-2 pl-6">
        <li>Enquiries: your name, email address, country (if you give it), subject and message when you use our contact form.</li>
        <li>Accounts and applications: your name, email address and password when you sign up, and the details you put in an application, such as your CV, course, school or university, expected graduation year, preferred internship dates and any messages to us.</li>
        <li>Going ahead with a placement: the details we need to arrange it, such as your passport and travel details, emergency contact, accommodation needs and visa information. If you are under 18, we also collect your parent or guardian’s contact details.</li>
        <li>Companies, schools and partners: your name, work email, role and organisation, and the information you give us about internship roles or programmes.</li>
      </ul>
      <h3 className="font-semibold">Information collected automatically</h3>
      <p>Your IP address, browser and device type, the pages you visit and how you reached us, and cookies (see section 6).</p>
      <h2 className="text-xl font-semibold">2. How we use your personal data</h2>
      <p>We use your personal data:</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>to reply to your enquiries and requests;</li>
        <li>to run the internship programme: review applications, match you with host companies, prepare and send quotes, issue placement letters, and arrange your visa, accommodation, airport pickup and on-the-ground support;</li>
        <li>to look after your safety and welfare while you are on placement, including contacting your emergency contact when needed;</li>
        <li>to work with your school or university, for example to confirm approval and share the placement details they need;</li>
        <li>to share your application with host companies so they can assess you for a role;</li>
        <li>to manage our relationships with companies, schools and partners;</li>
        <li>to run, secure and improve the Sites, and to prevent spam, fraud and misuse;</li>
        <li>to send you news and updates about Jalanin, only if you have agreed (you can unsubscribe at any time); and</li>
        <li>to meet our legal and regulatory obligations.</li>
      </ul>
      <p>We only use your personal data for purposes a reasonable person would expect, or that you have agreed to.</p>
      <h2 className="text-xl font-semibold">3. Who we share it with</h2>
      <p>We do not sell your personal data. We share it only as needed with:</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>host companies you are being considered for or placed with;</li>
        <li>your school or university, where they need it to approve or track your placement;</li>
        <li>our team members, contractors and partners in Singapore and Indonesia who help us deliver programmes;</li>
        <li>service providers that help us run our business, such as website hosting, email, analytics, accommodation providers and visa or document-processing agents;</li>
        <li>government and immigration authorities, where needed for your visa or entry; and</li>
        <li>professional advisers, and authorities or courts where the law requires it.</li>
      </ul>
      <p>Anyone who handles personal data for us must protect it and use it only for our purposes.</p>
      <h2 className="text-xl font-semibold">4. Sending data overseas</h2>
      <p>Because we run programmes in Indonesia, your personal data will be shared with people and organisations there, and some of our service providers store data on servers outside Singapore. When we transfer personal data outside Singapore, we take reasonable steps to make sure it receives a standard of protection comparable to the PDPA.</p>
      <h2 className="text-xl font-semibold">5. Consent and withdrawing it</h2>
      <p>We collect, use and disclose your personal data with your consent, which you give when you submit a form, create an account, apply for a placement or otherwise give us your details for the purposes in this policy. You can withdraw your consent at any time by contacting us (see section 10). Depending on what you ask, withdrawing consent may mean we can no longer process your application or provide some services, and we will tell you if that is the case. Withdrawing your consent to marketing does not affect anything else.</p>
      <h2 className="text-xl font-semibold">6. Cookies and analytics</h2>
      <p>We use cookies and similar technologies that are needed to run the Sites, for example to keep you signed in. We may also use analytics tools to understand how the Sites are used so that we can improve them. You can block or delete cookies in your browser settings, though parts of the Sites may stop working properly.</p>
      <h2 className="text-xl font-semibold">7. Young people</h2>
      <p>If you are under 18, please ask a parent or guardian to submit your enquiry or application with you. We ask a parent or guardian to co-sign the agreement before a placement goes ahead.</p>
      <h2 className="text-xl font-semibold">8. How long we keep your data</h2>
      <p>We keep personal data only for as long as we need it for the purposes in this policy, or as the law requires. When we no longer need it, we delete it or make it anonymous.</p>
      <h2 className="text-xl font-semibold">9. How we protect your data</h2>
      <p>We use reasonable security measures, including encrypted (HTTPS) connections, access controls and restricted admin access, to protect your personal data against unauthorised access, loss or misuse. No online system is completely secure. If a data breach is likely to harm you, we will notify you and the authorities as the law requires.</p>
      <h2 className="text-xl font-semibold">10. Your rights and how to contact us</h2>
      <p>You can ask us to:</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>tell you what personal data we hold about you and how we have used or shared it;</li>
        <li>correct personal data that is wrong or out of date; or</li>
        <li>withdraw your consent (see section 5).</li>
      </ul>
      <p>We aim to respond within 30 days. If we need longer, we will tell you why.</p>
      <p>To make a request, or if you have a question or complaint about how we handle your personal data, contact our Data Protection Officer:</p>
      <address className="not-italic">Data Protection Officer, Jalanin Pte. Ltd.{email && <><br />Email: <a className="underline" href={`mailto:${email}`}>{email}</a></>}{address && <><br />Address: {address}</>}</address>
      <p>If you are not satisfied with our response, you may also complain to Singapore’s Personal Data Protection Commission at <a className="underline" href="https://www.pdpc.gov.sg/">pdpc.gov.sg</a>.</p>
      <h2 className="text-xl font-semibold">11. Links to other websites</h2>
      <p>Our Sites may link to other websites, such as those of host companies or partners. We are not responsible for their privacy practices, so please read their policies.</p>
      <h2 className="text-xl font-semibold">12. Changes to this policy</h2>
      <p>We may update this policy from time to time. We will post the updated version here with a new “Last updated” date, and we will tell you about significant changes where we reasonably can.</p>
      <h2 className="text-xl font-semibold">13. Governing law</h2>
      <p>This policy is governed by the laws of Singapore.</p>
    </div>
  </article>;
}
