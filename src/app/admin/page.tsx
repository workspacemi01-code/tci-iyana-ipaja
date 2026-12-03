/**
 * Overview: what is filled in and what is not.
 *
 * Deliberately a checklist rather than a welcome screen. This site ships empty,
 * and the useful thing on first login is knowing exactly what is still missing.
 */
import Link from "next/link";
import { adminRows } from "@/lib/admin-read";
import { getSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [settings, services, leaders, sermons, events, accounts, videos, gallery, testimonials] =
    await Promise.all([
      getSettings(),
      adminRows("service_times", "sort_order"),
      adminRows("leaders", "sort_order"),
      adminRows("sermons", "created_at", false),
      adminRows("events", "starts_at"),
      adminRows("giving_accounts", "sort_order"),
      adminRows<{ video_url: string }>("videos", "sort_order"),
      adminRows<{ image_url: string }>("gallery", "sort_order"),
      adminRows<{ name: string }>("testimonials", "sort_order"),
    ]);

  const checks: [string, boolean, string, string][] = [
    ["Address and phone number", Boolean(settings.address && settings.phone), "/admin/settings", "Church details"],
    ["Logo", Boolean(settings.logo_public_id), "/admin/settings", "Church details"],
    ["Service times", services.length > 0, "/admin/services", "Service times"],
    ["Leadership", leaders.length > 0, "/admin/leaders", "Leadership"],
    ["At least one sermon", sermons.length > 0, "/admin/sermons", "Sermons"],
    ["Upcoming events", events.length > 0, "/admin/events", "Events"],
    ["Bank account for giving", accounts.length > 0, "/admin/giving", "Giving"],
    /* These three check for REAL content, not for rows: the seed fills all
       three with placeholders, so counting rows would tick them on day one and
       the checklist would be telling the church it was finished. */
    [
      "A real video link on TCI TV",
      videos.some((v) => v.video_url.trim() !== ""),
      "/admin/tv",
      "TCI TV",
    ],
    [
      "The church's own photographs",
      gallery.some((g) => !g.image_url.includes("unsplash.com")),
      "/admin/gallery",
      "Gallery",
    ],
    [
      "Real testimonies (the seeded ones are examples)",
      testimonials.some((t) => !t.name.startsWith("[")),
      "/admin/testimonials",
      "Testimonies",
    ],
  ];

  const done = checks.filter(([, ok]) => ok).length;

  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 720 }}>
      <div className="card" style={{ padding: 18 }}>
        <h2 style={{ fontSize: 18 }}>
          {done} of {checks.length} done
        </h2>
        <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 14, lineHeight: 1.6 }}>
          The website is live and working. Anything below that is not ticked is
          simply left off the public pages rather than shown as blank &mdash;
          nothing has been invented to fill a gap.
        </p>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {checks.map(([label, ok, href, where]) => (
          <Link
            key={label}
            href={href}
            className="card"
            style={{
              padding: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              textDecoration: "none",
            }}
          >
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span
                aria-hidden
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 12,
                  color: ok ? "#fff" : "var(--ink-2)",
                  background: ok ? "#1f8a4c" : "transparent",
                  border: ok ? "none" : "1px solid var(--line)",
                }}
              >
                {ok ? "✓" : ""}
              </span>
              <span style={{ fontWeight: 600, fontSize: 15 }}>{label}</span>
            </span>
            <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{where} →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
