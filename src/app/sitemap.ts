/**
 * The sitemap.
 *
 * Only pages that exist and are worth finding. /admin is left out for the same
 * reason it is disallowed in robots.ts, and the thank-you page is left out
 * because a payment receipt is not a search result.
 */
import type { MetadataRoute } from "next";
import { PUBLIC } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${PUBLIC.siteUrl}/`, lastModified: now, priority: 1 },
    { url: `${PUBLIC.siteUrl}/about`, lastModified: now, priority: 0.8 },
    { url: `${PUBLIC.siteUrl}/tv`, lastModified: now, priority: 0.9 },
    { url: `${PUBLIC.siteUrl}/sermons`, lastModified: now, priority: 0.8 },
    { url: `${PUBLIC.siteUrl}/events`, lastModified: now, priority: 0.7 },
    { url: `${PUBLIC.siteUrl}/giving`, lastModified: now, priority: 0.7 },
    { url: `${PUBLIC.siteUrl}/contact`, lastModified: now, priority: 0.9 },
  ];
}
