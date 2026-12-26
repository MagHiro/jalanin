import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, BriefcaseBusiness, Compass, MapPin } from "lucide-react";
import { listFeaturedInternships, COUNTRY_NAMES } from "@/features/internships/service";
import { ContactForm } from "@/components/contact/contact-form";
import { DiscoveryEmptyState } from "@/components/ui/discovery-empty-state";
import { PublicMotion } from "@/components/motion/public-motion";
import { ProcessCarousel } from "@/components/motion/process-carousel";
import { FaqSection } from "@/components/faq/faq-section";
import { mainSiteLink } from "@/lib/main-site";
import { publicMetadata, siteDescription, siteName, siteOrigin } from "@/lib/seo";
import "./landing.css";

export const revalidate = 120;
const homeTitle = "Internships in Southeast Asia | Jalanin Internship Programme";
export const metadata = { ...publicMetadata("/", homeTitle, siteDescription), title: { absolute: homeTitle } };

const chapters = [
  { number: "01", href: "#featured", label: "Featured roles" },
  { number: "02", href: "#how-it-works", label: "Application steps" },
  { number: "03", href: "#faq", label: "Before you apply" },
  { number: "04", href: "#about", label: "Who we are" },
] as const;

function ChapterLabel({ index }: { index: 0 | 1 | 2 | 3 }) {
  const { number, label } = chapters[index];
  return <p className="landing-chapter-label" aria-hidden="true"><span>{number}</span>{label}</p>;
}

export default async function LandingPage() {
  const featured = await listFeaturedInternships(6);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: `${siteOrigin}/`,
    description: siteDescription,
    inLanguage: "en",
    publisher: { "@type": "Organization", "@id": "https://jalanin.com/#organisation", name: "Jalanin", url: "https://jalanin.com/" },
  };
  return (
    <PublicMotion className="landing-guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section aria-labelledby="hero-heading" className="learn-hero origin-hero">
        <figure className="origin-hero-media" data-hero-visual>
          <Image src="/images/work-together.jpg" alt="People collaborating around a table with laptops in a shared workspace" fill priority sizes="100vw" className="object-cover" />
          <div className="origin-hero-shade" aria-hidden="true" />
        </figure>
        <svg className="landing-hero-route" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" focusable="false">
          <path d="M-40 503C80 503 91 581 204 581c65 0 104-39 104-81s-38-74-84-74c-66 0-113 56-113 118 0 68 53 114 117 147M1480 246c-127 0-166-76-231-76-58 0-89 32-89 77 0 61 99 88 99 158 0 47-31 82-82 117" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
          <circle cx="224" cy="426" r="5" stroke="currentColor" />
          <circle cx="1177" cy="522" r="5" stroke="currentColor" />
          <circle cx="1249" cy="170" r="4" fill="currentColor" />
        </svg>
        <div className="origin-hero-content">
          <p data-hero-copy className="origin-kicker"><Compass size={16} aria-hidden="true" /> Internships across Southeast Asia</p>
          <h1 data-hero-copy id="hero-heading"><em>A little further.</em><br />A lot more possible.</h1>
          <p data-hero-copy className="origin-hero-description">
            Compare roles and dates before you apply. If your application moves forward, we’ll email you a quote covering your placement, visa, accommodation and on-the-ground support.
          </p>
          <div data-hero-copy className="origin-hero-actions">
            <Link href="/opportunities" className="learn-hero-action origin-hero-action">
              Browse internships <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="landing-hero-rail">
          <span>Jalanin internship guide</span>
          <a href="#landing-index">On this page <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </section>

      <nav id="landing-index" className="landing-index" aria-label="On this page">
        <ol>
          {chapters.map(({ number, href, label }) => (
            <li key={href}>
              <a href={href}><span className="landing-index-number" aria-hidden="true">{number}</span>{label}<ArrowUpRight size={16} aria-hidden="true" /></a>
            </li>
          ))}
        </ol>
      </nav>

      <section id="featured" aria-labelledby="featured-heading" className="learn-section featured-internships">
        <div data-scroll-reveal className="featured-internships-heading">
          <ChapterLabel index={0} />
          <h2 id="featured-heading">Featured internships</h2>
          <p>See a role you like? Open the listing to check the dates, responsibilities, and requirements.</p>
          <Link href="/opportunities" className="featured-internships-browse">View all internships</Link>
        </div>
        {featured.length === 0
          ? <DiscoveryEmptyState title="No featured internships right now" description="Check the full directory for current openings." href="/opportunities" action="Browse internships" variant="application" />
          : <ul className="learn-opportunity-grid">{featured.map(({ internship, categoryName }) =>
              <li key={internship.id} className="featured-role-row">
                <h3><span className="featured-role-icon" aria-hidden="true"><BriefcaseBusiness size={19} strokeWidth={1.5} /></span><Link href={`/opportunities/${internship.slug}`}>{internship.title}</Link></h3>
                <p className="featured-role-category">{categoryName ?? "Internship"}</p>
                <p className="featured-role-location"><MapPin size={15} strokeWidth={1.5} aria-hidden="true" /><span>{internship.city}, {COUNTRY_NAMES[internship.countryCode] ?? internship.countryCode}</span></p>
                <Link href={`/opportunities/${internship.slug}`} aria-label={`View details for ${internship.title}`} className="featured-role-action">View details <ArrowUpRight size={15} aria-hidden="true" /></Link>
              </li>
            )}</ul>}
      </section>

      <section id="how-it-works" aria-labelledby="hiw-heading" className="learn-section learn-process scroll-mt-28">
        <div data-scroll-reveal className="learn-process-heading">
          <ChapterLabel index={1} />
          <h2 id="hiw-heading">How to apply</h2>
          <p className="learn-process-intro">You can browse without an account. Sign in when you’re ready to start an application.</p>
        </div>
        <ProcessCarousel />
      </section>

      <FaqSection label={<ChapterLabel index={2} />} />

      <section id="about" aria-labelledby="about-heading" className="personal-contact scroll-mt-28">
        <header data-scroll-reveal className="personal-contact-heading">
          <ChapterLabel index={3} />
          <h2 id="about-heading">About Jalanin</h2>
          <p className="landing-about-intro">We help students arrange internships across Southeast Asia. Our team reviews applications and prepares quotes for placements that can go ahead.</p>
          <p><a className="personal-contact-explore" href={mainSiteLink("/contact-us#contact")}>Schools and companies: partner with us <ArrowRight size={17} aria-hidden="true" /></a></p>
        </header>
        <figure className="personal-contact-photo">
          <Image src="/images/singapore.jpg" alt="Singapore’s waterfront and skyline at dusk" fill sizes="(min-width: 1536px) 1440px, 100vw" className="object-cover" />
          <figcaption><MapPin size={15} aria-hidden="true" /> Singapore · Southeast Asia</figcaption>
        </figure>
        <div id="contact" className="personal-contact-panel scroll-mt-28" role="region" aria-labelledby="contact-heading">
          <div className="personal-contact-intro">
            <h3 id="contact-heading">Ask the placement team</h3>
            <p>Not sure a role fits your course or dates? Tell us which internship you’re considering and what you need to check.</p>
          </div>
          <ContactForm />
          <Link href="/opportunities" className="personal-contact-explore">Browse internships <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </PublicMotion>
  );
}
