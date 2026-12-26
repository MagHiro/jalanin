import type { Metadata } from "next";

export const siteOrigin = new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").origin;
export const siteName = "Jalanin Internship Programme";
export const siteDescription = "Explore internships across Southeast Asia. Compare roles, locations and dates, and learn how Jalanin helps students arrange placements and apply.";

export function opportunityPath(slug: string) {
  return `/opportunities/${encodeURIComponent(slug)}`;
}

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, siteOrigin).href;
  const images = [{ url: new URL("/images/singapore.jpg", siteOrigin).href, alt: "Singapore waterfront and skyline", width: 1400, height: 1080 }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName, locale: "en_SG", url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
