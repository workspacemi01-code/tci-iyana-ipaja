/**
 * robots.txt, generated rather than written, so the sitemap URL follows the
 * deployment instead of being pasted and forgotten.
 *
 * /admin and /api are disallowed. Not as a security measure — row level
 * security is what keeps them safe — but because a church's search results
 * should be its service times, not its login screen.
 */
import type { MetadataRoute } from "next";
import { PUBLIC } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${PUBLIC.siteUrl}/sitemap.xml`,
  };
}
