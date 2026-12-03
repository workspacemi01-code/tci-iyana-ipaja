/**
 * Home.
 *
 * Built from rows: the hero, the service times, the welcome, upcoming events,
 * the latest sermons and the giving call. Anything with nothing in it is left
 * out entirely rather than rendered as an empty heading — a visitor should not
 * be able to tell which parts the church has not filled in yet.
 */
import Link from "next/link";
import { Band, Empty, H2, SectionBlock } from "@/components/blocks";
import { imageUrl } from "@/lib/cloudinary";
import {
  getSections,
  getSermons,
  getServiceTimes,
  getSettings,
  getUpcomingEvents,
} from "@/lib/content";

/* Rebuilt at most once a minute. A church edits its site a handful of times a
   week, so serving every visitor a fresh database round trip is waste — but an
   hour of staleness after fixing a wrong service time is worse than the cost of
   a query. One minute is the compromise, and /admin always reads live. */
export const revalidate = 60;

export default async function HomePage() {
  const [settings, sections, services, events, sermons] = await Promise.all([
    getSettings(),
    getSections("home"),
    getServiceTimes(),
    getUpcomingEvents(3),
    getSermons(3),
  ]);

  const hero = sections.find((s) => s.key === "hero");
  const rest = sections.filter((s) => s.key !== "hero" && s.key !== "giving");
  const giving = sections.find((s) => s.key === "giving");
  const heroImg = imageUrl(settings.hero_public_id, { width: 1800, height: 900 });

  return (
    <>
      {/* Sized to its content, not to the viewport: a 100vh opener pushes the
          page itself out of the first thing a visitor sees. */}
      <section
        style={{
          background: heroImg ? `var(--brand)` : "var(--brand)",
          color: "var(--on-brand)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {heroImg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImg}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.35,
            }}
          />
        )}
        <div
          className="wrap"
          style={{ position: "relative", paddingBlock: 72, maxWidth: 900 }}
        >
          <h1 style={{ fontSize: "clamp(32px, 6vw, 56px)", lineHeight: 1.1 }}>
            {hero?.heading || settings.church_name}
          </h1>
          {(hero?.body || settings.tagline) && (
            <p
              style={{
                marginTop: 16,
                fontSize: 18,
                lineHeight: 1.6,
                maxWidth: "60ch",
                opacity: 0.92,
              }}
            >
              {hero?.body || settings.tagline}
            </p>
          )}
          <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
            {hero?.link_url && hero.link_label && (
              <Link href={hero.link_url} className="btn btn-accent">
                {hero.link_label}
              </Link>
            )}
            <Link
              href="/giving"
              className="btn btn-ghost"
              style={{ background: "transparent", color: "var(--on-brand)", borderColor: "rgba(255,255,255,.45)" }}
            >
              Give
            </Link>
          </div>
        </div>
      </section>

      {/* Service times: the question a church website exists to answer. */}
      {services.length > 0 && (
        <Band tint>
          <H2>Service times</H2>
          <div
            style={{
              display: "grid",
              gap: 14,
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            }}
          >
            {services.map((s) => (
              <div key={s.id} className="card" style={{ padding: 18 }}>
                <div className="eyebrow">{s.day}</div>
                <div style={{ fontWeight: 700, fontSize: 17, marginTop: 4 }}>
                  {s.title}
                </div>
                {s.time_text && (
                  <div style={{ marginTop: 4, fontSize: 15 }}>{s.time_text}</div>
                )}
                {s.note && (
                  <div style={{ marginTop: 6, fontSize: 13, color: "var(--ink-2)" }}>
                    {s.note}
                  </div>
                )}
              </div>
            ))}
          </div>
          {settings.address && (
            <p style={{ marginTop: 18, color: "var(--ink-2)" }}>
              {settings.address}
            </p>
          )}
        </Band>
      )}

      {rest.map((s, i) => (
        <Band key={s.id} tint={i % 2 === 1}>
          <SectionBlock section={s} />
        </Band>
      ))}

      <Band tint>
        <H2>What is coming up</H2>
        {events.length === 0 ? (
          <Empty what="events" hint="Add a service, convention or programme and it appears here." />
        ) : (
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            }}
          >
            {events.map((e) => {
              const img = imageUrl(e.image_public_id, { width: 600, height: 380 });
              return (
                <article key={e.id} className="card" style={{ overflow: "hidden" }}>
                  {img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt="" style={{ width: "100%", display: "block" }} />
                  )}
                  <div style={{ padding: 16 }}>
                    {e.starts_at && (
                      <div className="eyebrow">
                        {new Date(e.starts_at).toLocaleDateString("en-NG", {
                          weekday: "short",
                          day: "numeric",
                          month: "long",
                        })}
                      </div>
                    )}
                    <h3 style={{ fontSize: 19, marginTop: 4 }}>{e.title}</h3>
                    {e.location && (
                      <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-2)" }}>
                        {e.location}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Band>

      <Band>
        <H2>Recent messages</H2>
        {sermons.length === 0 ? (
          <Empty what="sermons" hint="Paste a YouTube or Facebook link and it plays here." />
        ) : (
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            }}
          >
            {sermons.map((s) => (
              <article key={s.id} className="card" style={{ padding: 16 }}>
                {s.preached_on && (
                  <div className="eyebrow">
                    {new Date(s.preached_on).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                )}
                <h3 style={{ fontSize: 19, marginTop: 4 }}>{s.title}</h3>
                {s.speaker && (
                  <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-2)" }}>
                    {s.speaker}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
        <div style={{ marginTop: 18 }}>
          <Link href="/sermons" className="btn btn-ghost">
            All messages
          </Link>
        </div>
      </Band>

      {giving && (
        <Band tint>
          <SectionBlock section={giving} />
        </Band>
      )}
    </>
  );
}
