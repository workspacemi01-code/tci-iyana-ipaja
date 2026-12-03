/**
 * The shell every public page sits in.
 *
 * Reads site_settings once per request and hands the result down, so the
 * church's name, logo, colours and social links are one database row and not
 * five hard-coded strings scattered through the markup.
 */
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getSettings } from "@/lib/content";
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
  return {
    title: {
      default: s.tagline ? `${s.church_name} — ${s.tagline}` : s.church_name,
      template: `%s — ${s.church_name}`,
    },
    description:
      s.tagline ||
      `${s.church_name}, Iyana Ipaja, Lagos. Service times, sermons, events and giving.`,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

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
        <SiteHeader settings={settings} />
        <main>{children}</main>
        <SiteFooter settings={settings} />
      </body>
    </html>
  );
}
