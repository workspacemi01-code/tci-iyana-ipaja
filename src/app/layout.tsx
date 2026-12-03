/**
 * The shell every public page sits in.
 *
 * Reads site_settings once per request and hands the result down, so the
 * church's name, logo, colours and social links are one database row and not
 * five hard-coded strings scattered through the markup.
 */
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { ChurchJsonLd } from "@/components/church-jsonld";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { imageUrl } from "@/lib/cloudinary";
import { getServiceTimes, getSettings } from "@/lib/content";
import { PUBLIC } from "@/lib/env";
import "./globals.css";

/* Self-hosted by next/font, so there is no render-blocking request to Google
   and no layout shift when the face arrives. Playfair for headings gives the
   site the settled, unhurried feel a church wants; Inter carries the body. */
const display = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

/** Built from the database so the church's own name is the browser tab. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description =
    s.tagline ||
    `${s.church_name}, Iyana Ipaja, Lagos. Service times, sermons, events and giving.`;
  /* 1200x630 is what WhatsApp, Facebook and X all crop to. Worth getting right:
     in Lagos a church link is shared in WhatsApp far more than it is found in a
     search engine, and a link with no preview card looks like spam. */
  const og = imageUrl(s.hero_public_id, { width: 1200, height: 630 });

  return {
    metadataBase: new URL(PUBLIC.siteUrl),
    title: {
      default: s.tagline ? `${s.church_name} — ${s.tagline}` : s.church_name,
      template: `%s — ${s.church_name}`,
    },
    description,
    openGraph: {
      type: "website",
      siteName: s.church_name,
      title: s.church_name,
      description,
      url: PUBLIC.siteUrl,
      locale: "en_NG",
      ...(og ? { images: [{ url: og, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: og ? "summary_large_image" : "summary",
      title: s.church_name,
      description,
      ...(og ? { images: [og] } : {}),
    },
    icons: s.logo_public_id
      ? { icon: imageUrl(s.logo_public_id, { width: 64, height: 64 }) ?? undefined }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, services] = await Promise.all([
    getSettings(),
    getServiceTimes(),
  ]);

  return (
    <html
      lang="en"
      /* The brand, injected as CSS variables. This is what makes the colour
         fields in /admin real: every token in globals.css resolves through
         these two, so one row changes the whole site. */
      style={
        {
          "--brand": settings.brand_color,
          "--accent": settings.accent_color,
        } as React.CSSProperties
      }
    >
      <body className={`${display.variable} ${body.variable}`}>
        <ChurchJsonLd settings={settings} services={services} />
        <SiteHeader settings={settings} />
        <main>{children}</main>
        <SiteFooter settings={settings} />
      </body>
    </html>
  );
}
