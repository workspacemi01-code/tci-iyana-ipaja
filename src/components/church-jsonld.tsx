/**
 * schema.org data for the church, as JSON-LD.
 *
 * This is what lets Google answer "church near me in Iyana Ipaja" with the
 * address and the service times rather than a blue link. For a local
 * congregation that panel is worth more than any amount of copywriting on the
 * page itself.
 *
 * Built from the same database rows the page renders, so it cannot drift from
 * what a visitor sees — a structured-data block claiming a service time the
 * page contradicts is worse than none, and Google treats it as such.
 *
 * Fields with nothing in them are left OUT of the object, not sent as empty
 * strings. An empty `telephone` is a claim that the church has no phone.
 */
import type { ServiceTime, SiteSettings } from "@/lib/content";
import { imageUrl } from "@/lib/cloudinary";
import { PUBLIC } from "@/lib/env";

export function ChurchJsonLd({
  settings,
  services,
}: {
  settings: SiteSettings;
  services: ServiceTime[];
}) {
  const logo = imageUrl(settings.logo_public_id, { width: 512 });
  const hero = imageUrl(settings.hero_public_id, { width: 1200, height: 630 });

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Church",
    name: settings.church_name,
    url: PUBLIC.siteUrl,
  };

  if (settings.tagline) data.description = settings.tagline;
  if (logo) data.logo = logo;
  if (hero) data.image = hero;
  if (settings.phone) data.telephone = settings.phone;
  if (settings.email) data.email = settings.email;
  if (settings.map_url) data.hasMap = settings.map_url;

  if (settings.address) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Iyana Ipaja",
      addressRegion: "Lagos",
      addressCountry: "NG",
    };
  }

  const sameAs = [
    settings.instagram_url,
    settings.facebook_url,
    settings.youtube_url,
    settings.tiktok_url,
  ].filter((u) => u.trim() !== "");
  if (sameAs.length > 0) data.sameAs = sameAs;

  /* Only services with a real day AND time become events. A row reading
     "Convention — dates to be announced" is useful on the page and is not an
     opening hours specification. */
  const withTimes = services.filter((s) => s.day && s.time_text);
  if (withTimes.length > 0) {
    data.event = withTimes.map((s) => ({
      "@type": "Event",
      name: s.title,
      eventSchedule: {
        "@type": "Schedule",
        byDay: s.day,
        startTime: s.time_text,
      },
    }));
  }

  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be
      // injected as text. The value is JSON.stringify of our own object, so it
      // carries no markup; the </script> guard below closes the one hole that
      // leaves — a church name containing that literal string would otherwise
      // end the tag early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
