/**
 * Header and footer.
 *
 * Both are driven entirely by site_settings: the logo, the name, the phone
 * number, the socials. A social link that is blank is OMITTED rather than
 * rendered as a dead icon — an icon that goes nowhere is worse than no icon,
 * and a church that has not opened a TikTok should not appear to have one.
 */
import Link from "next/link";
import type { SiteSettings } from "@/lib/content";
import { imageUrl } from "@/lib/cloudinary";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/tv", label: "TCI TV" },
  { href: "/sermons", label: "Sermons" },
  { href: "/events", label: "Events" },
  { href: "/giving", label: "Give" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const logo = imageUrl(settings.logo_public_id, { height: 96 });

  return (
    <header
      style={{ borderBottom: "1px solid var(--line)", background: "var(--paper)" }}
    >
      <div
        className="wrap"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          minHeight: 72,
          flexWrap: "wrap",
        }}
      >
        <Link
          href="/"
          style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" style={{ height: 40, width: "auto" }} />
          ) : null}
          <span style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.2 }}>
            {settings.church_name}
          </span>
        </Link>

        {/* A plain wrapping row rather than a hamburger. Six links fit on a
            phone across two lines, and a menu nobody has to open is faster
            than one they do. */}
        <nav
          style={{
            display: "flex",
            gap: 18,
            flexWrap: "wrap",
            fontSize: 15,
            alignItems: "center",
          }}
        >
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} style={{ textDecoration: "none" }}>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const socials = (
    [
      ["Instagram", settings.instagram_url],
      ["Facebook", settings.facebook_url],
      ["YouTube", settings.youtube_url],
      ["TikTok", settings.tiktok_url],
    ] as const
  ).filter(([, url]) => url.trim() !== "");

  return (
    <footer
      style={{
        borderTop: "1px solid var(--line)",
        background: "var(--paper-2)",
        marginTop: 64,
        paddingBlock: 40,
      }}
    >
      <div
        className="wrap"
        style={{
          display: "grid",
          gap: 28,
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        }}
      >
        <div>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>
            {settings.church_name}
          </div>
          {/* Each one printed only if it exists. */}
          {settings.address && (
            <p style={{ margin: "0 0 6px", color: "var(--ink-2)", fontSize: 14 }}>
              {settings.address}
            </p>
          )}
          {settings.phone && (
            <p style={{ margin: "0 0 6px", fontSize: 14 }}>
              <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>
                {settings.phone}
              </a>
            </p>
          )}
          {settings.email && (
            <p style={{ margin: 0, fontSize: 14 }}>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
          )}
        </div>

        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            Pages
          </div>
          <div style={{ display: "grid", gap: 6, fontSize: 14 }}>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} style={{ textDecoration: "none" }}>
                {n.label}
              </Link>
            ))}
          </div>
        </div>

        {socials.length > 0 && (
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              Follow
            </div>
            <div style={{ display: "grid", gap: 6, fontSize: 14 }}>
              {socials.map(([label, url]) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        className="wrap"
        style={{
          marginTop: 28,
          paddingTop: 18,
          borderTop: "1px solid var(--line)",
          color: "var(--ink-2)",
          fontSize: 13,
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <span>
          &copy; {new Date().getFullYear()} {settings.church_name}
        </span>
        {/* Deliberately a quiet link and not a hidden one: whoever maintains
            this site has to be able to reach the admin from a phone. */}
        <Link href="/admin" style={{ textDecoration: "none" }}>
          Staff login
        </Link>
      </div>
    </footer>
  );
}
