"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Motion is progressive enhancement: HTML is visible before hydration,
 * animations are scoped, and GSAP contexts clean up on unmount.
 */
export function PublicMotion({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!root.current) return;
    const media = gsap.matchMedia(root.current);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const heroCopy = gsap.utils.toArray<HTMLElement>("[data-hero-copy]");
      const photo = root.current?.querySelector<HTMLElement>("[data-hero-visual]");
      const headings = gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]");

      gsap.from(heroCopy, { y: 14, stagger: .07, duration: .7, ease: "power3.out", clearProps: "transform" });
      if (photo) {
        gsap.to(photo, {
          y: 24, ease: "none",
          scrollTrigger: { trigger: photo.parentElement, start: "top top", end: "bottom top", scrub: 1 },
        });
      }
      headings.forEach(node => {
        gsap.from(node, {
          y: 12, duration: .55, ease: "power3.out", clearProps: "transform",
          scrollTrigger: { trigger: node, start: "top 92%", once: true },
        });
      });
    });

    return () => media.revert();
  }, { scope: root });

  return <div ref={root} className={className}>{children}</div>;
}
