"use client";

import Link from "next/link";
import { isValidElement, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STUDENT_EDITABLE_STATUSES } from "@/lib/workflow/transitions";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const faqItems = [
  ["How do I know if I can apply for a role?", "Start with the requirements in the listing. If you’re doing the internship for course credit, check the dates and responsibilities with your school, polytechnic or university before applying."],
  ["What should I have ready before I apply?", "Have your CV, school and course details, expected graduation year, and preferred internship dates to hand."],
  ["Can I finish my application later?", "Yes. Save a draft and sign back in to pick up where you left off. A draft isn’t sent to Jalanin until you submit it."],
  ["Can I change an application after submitting it?", `You can edit it in your dashboard while it’s ${Array.from(STUDENT_EDITABLE_STATUSES).join(" or ")}. The team reviews your changes before sending a quote. Once a quote is sent, the application is locked.`],
  ["Where can I check my application status?", "Sign in and open your application in the dashboard. You’ll see its current status there. If we send you a quote, the price and terms will be in the email."],
  ["How much does a placement cost?", "The fee depends on the length of your placement and the programme you’re joining. If your application moves forward, we’ll email you a quote in Singapore dollars with the terms and how to reply."],
  ["What’s included in a quote?", <ul key="items" className="list-disc space-y-1 pb-6 pl-5 text-muted-foreground">
    <li>Placement: we vet host companies and arrange interviews until a Letter of Offer is signed.</li>
    <li>Internship visa: we handle the paperwork and the Indonesian government fee.</li>
    <li>Accommodation: we source and confirm a room in a secured building. We recommend a private room.</li>
    <li>Airport pickup: we meet you when you arrive and take you to your accommodation.</li>
    <li>Online pre-departure briefing: we cover transport, payment apps and daily life.</li>
    <li>Check-ins: we check in during your first month, then monthly.</li>
    <li>Support: you have a Jakarta team on the ground and a Singapore contact for your family.</li>
  </ul>],
  ["What isn’t included?", "Flights, personal living costs and a return airport transfer are separate. Travel insurance with medical cover is recommended, and you can ask us what applies to your placement."],
  ["How do I pay?", "Your quote and Student Service Agreement explain the payment terms for your programme. Check those terms before accepting a placement."],
  ["What if I need to withdraw?", <>The terms for your programme are set out in the Student Service Agreement. If your plans change, <Link href="#contact">contact the placement team</Link> to discuss what applies.</>],
  ["Where are the internships?", "Jakarta and Bandung, Indonesia."],
  ["How long are placements?", "Most are 3 to 6 months. Polytechnic placements follow your school’s internship period. Check each listing for the exact dates."],
  ["Is the placement paid?", <>Some host companies pay a modest stipend and others pay none. <Link href="#contact">Ask us about a specific role</Link>.</>],
  ["Where will I live?", "We source a room in a secured apartment or gated community. We recommend a private room. Rent is paid directly to the landlord, and a refundable deposit secures the room."],
  ["Who looks after me while I’m there?", "You’ll have a named contact in Jakarta, and your family has a contact in Singapore. We check in during your first month, then monthly, and run catch-ups on networking and cultural immersion. A group chat keeps you, your family and our team in touch."],
  ["What happens after I accept a quote?", "We shortlist host companies and arrange interviews. Once you sign a Letter of Offer, we move on to your visa, accommodation, airport pickup and an online pre-departure briefing."],
  ["Can I apply if I’m under 18?", <>Ask a parent or guardian to join you when you <Link href="#contact">contact the placement team</Link> about eligibility and the agreement for your programme.</>],
  ["Do I need my school’s approval?", "If you’re applying for course credit, check with your school, polytechnic or university before you apply. We can provide company and role details for their review."],
  ["How long until I hear back?", <>If you’re working to a school or application deadline, <Link href="#contact">tell the placement team</Link> when you need a reply.</>],
  ["What about visas or accommodation?", <>Both are included. We handle your visa application and all the paperwork, including the Indonesian government fee, and we source and confirm your accommodation before you fly. <Link href="#contact">Ask the placement team</Link> about your role.</>],
] as const;

function FaqItem({ question, answer }: { question: string; answer: React.ReactNode }) {
  const root = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const expanded = useRef(false);
  const { contextSafe } = useGSAP({ scope: root });

  const toggle = contextSafe((event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    const details = root.current;
    const content = panel.current;
    if (!details || !content) return;
    expanded.current = !expanded.current;
    const opening = expanded.current;
    gsap.killTweensOf(content);
    const height = details.open ? content.getBoundingClientRect().height : 0;
    details.open = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(content, { height }, {
      height: opening ? content.scrollHeight : 0,
      duration: reduced ? 0 : 0.32,
      ease: "power2.inOut",
      onComplete: () => {
        details.open = opening;
        gsap.set(content, { clearProps: "height" });
        ScrollTrigger.refresh();
      },
    });
    gsap.to(details.querySelector("svg"), {
      rotation: opening ? 180 : 0, duration: reduced ? 0 : 0.25, overwrite: true,
    });
  });

  return (
    <details ref={root} className="faq-item">
      <summary onClick={toggle}>{question}<ChevronDown size={18} aria-hidden="true" /></summary>
      <div ref={panel} className="faq-answer">{isValidElement(answer) && answer.type === "ul" ? answer : <p>{answer}</p>}</div>
    </details>
  );
}

export function FaqSection({ label }: { label?: React.ReactNode }) {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="learn-section jalanin-faq scroll-mt-28">
      <header data-scroll-reveal className="faq-heading">
        <svg className="faq-graphic" viewBox="0 0 120 88" fill="none" aria-hidden="true" focusable="false">
          <circle cx="60" cy="44" r="40" fill="currentColor" opacity=".04" />
          <path d="M66 36h27a8 8 0 0 1 8 8v17a8 8 0 0 1-8 8h-5v11L75 69H64a8 8 0 0 1-8-8v-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 13h43a9 9 0 0 1 9 9v24a9 9 0 0 1-9 9H44L29 67V55h-2a9 9 0 0 1-9-9V22a9 9 0 0 1 9-9Z" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M34 29h29M34 39h19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M95 14v8m-4-4h8M10 72v6m-3-3h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".4" />
        </svg>
        {label}
        <h2 id="faq-heading">Frequently asked questions</h2>
        <p className="faq-intro">What to prepare, where to track your application, and what’s in a quote.</p>
        <p className="faq-contact">For questions about a specific role, <Link href="#contact">contact us</Link>.</p>
      </header>
      <div className="faq-list">
        {faqItems.map(([question, answer]) => <FaqItem key={question} question={question} answer={answer} />)}
      </div>
    </section>
  );
}
