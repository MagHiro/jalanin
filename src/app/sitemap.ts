import type { MetadataRoute } from "next";
import { db } from "@/lib/db/client";
import { internships } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { opportunityPath, siteOrigin } from "@/lib/seo";

// Published internships only (JOB-11). Private/admin routes never indexed.
// force-dynamic: this route queries the database, so it must NOT be
// prerendered at build time (docker build has no DATABASE_URL). It renders
// on first request after migrations have run.
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await db
    .select({ slug: internships.slug, updatedAt: internships.updatedAt })
    .from(internships)
    .where(eq(internships.publicationStatus, "Published"));
  return [
    { url: `${siteOrigin}/` },
    { url: `${siteOrigin}/opportunities` },
    ...rows.map((r) => ({
      url: `${siteOrigin}${opportunityPath(r.slug)}`,
      lastModified: r.updatedAt,
    })),
    { url: `${siteOrigin}/privacy` },
  ];
}
