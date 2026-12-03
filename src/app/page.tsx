/**
 * Home.
 *
 * Ten sections, in the order a visitor needs them: who you are, when you meet,
 * what to watch, who leads, what the church has done, what it looks like, what
 * was preached, how to partner, who it changed, and how to reach it.
 *
 * Every section is rows, and every section renders nothing when it has none.
 * That is the whole design: a church that has filled in half of this gets a
 * shorter site, not a broken one.
 */
import Link from "next/link";
import { Band, Empty, H2, SectionBlock } from "@/components/blocks";
import {
  Gallery,
  Hero,
  Impact,
  Partnership,
  Testimonies,
  WatchBand,
} from "@/components/home-sections";
import { imageUrl } from "@/lib/cloudinary";
import {
  getGallery,
  getHeroSlides,
  getImpactStats,
  getLeaders,
  getPartnershipTiers,
  getSections,
  getSermons,
  getServiceTimes,
  getSettings,
  getTestimonials,
  getUpcomingEvents,
  getVideos,
} from "@/lib/content";

export const revalidate = 60;

export default async function HomePage() {
  const [
    settings,
    slides,
    sections,
    services,
    videos,
    leaders,
    stats,
    gallery,
    sermons,
    tiers,
    testimonials,
    events,
  ] = await Promise.all([
    getSettings(),
    getHeroSlides(),
    getSections("home"),
    getServiceTimes(),
    getVideos(8),
    getLeaders(),
    getImpactStats(),
    getGallery(8),
    getSermons(3),
    getPartnershipTiers(),
    getTestimonials(),
    getUpcomingEvents(3),
  ]);

  const welcome = sections.filter((s) => s.key !== "hero" && s.key !== "giving");
  const pastor = leaders[0];

  return (
    <>
      <Hero slides={slides} />

      {services.length > 0 && (
        <Band tint id="times">
          <H2>Service times</H2>
          <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
            {services.map((s) => (
              <div key={s.id} className="card" style={{ padding: 18 }}>
                <div className="eyebrow">{s.day}</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginTop: 4 }}>{s.title}</div>
                {s.time_text && <div style={{ marginTop: 4, fontSize: 15 }}>{s.time_text}</div>}
                {s.note && (
                  <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-2)" }}>{s.note}</div>
                )}
              </div>
            ))}
          </div>
          {settings.address && (
            <p style={{ marginTop: 18, color: "var(--ink-2)" }}>{settings.address}</p>
          )}
        </Band>
      )}

      {welcome.map((s) => (
        <Band key={s.id} id="about">
          <SectionBlock section={s} />
        </Band>
      ))}

      <WatchBand videos={videos} />

      {/* The pastor, given a band of their own. On a ministry site this is the
          section people actually come for, and a face in a grid of three does
          not carry it. */}
      {pastor && (
        <Band id="pastor">
          <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", alignItems: "center" }}>
            {(() => {
              const photo = imageUrl(pastor.photo_public_id, { width: 760, height: 900 });
              return photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt={pastor.name} style={{ width: "100%", borderRadius: 12, objectFit: "cover" }} />
              ) : null;
            })()}
            <div>
              <span className="eyebrow">{pastor.role || "Leadership"}</span>
              <H2>{pastor.name}</H2>
              {pastor.bio && (
                <p style={{ lineHeight: 1.75, color: "var(--ink-2)", maxWidth: "60ch" }}>{pastor.bio}</p>
              )}
              <Link href="/about" className="btn btn-ghost" style={{ marginTop: 10 }}>
                Meet the leadership
              </Link>
            </div>
          </div>
        </Band>
      )}

      <Impact stats={stats} />
      <Gallery items={gallery} />

      <Band tint id="sermons">
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <span className="eyebrow">Messages</span>
            <H2>Recent sermons</H2>
          </div>
          <Link href="/sermons" className="btn btn-ghost">All messages</Link>
        </div>
        {sermons.length === 0 ? (
          <Empty what="sermons" hint="Paste a YouTube or Facebook link and it plays here." />
        ) : (
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
            {sermons.map((s) => {
              const thumb = imageUrl(s.thumb_public_id, { width: 600, height: 340 });
              return (
                <article key={s.id} className="card" style={{ overflow: "hidden" }}>
                  {thumb && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt="" style={{ width: "100%", display: "block" }} />
                  )}
                  <div style={{ padding: 16 }}>
                    {s.preached_on && (
                      <div className="eyebrow">
                        {new Date(s.preached_on).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </div>
                    )}
                    <h3 style={{ fontSize: 18, marginTop: 4 }}>{s.title}</h3>
                    {s.speaker && (
                      <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-2)" }}>{s.speaker}</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Band>

      <Partnership tiers={tiers} />
      <Testimonies items={testimonials} />

      {events.length > 0 && (
        <Band id="events">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <span className="eyebrow">What is on</span>
              <H2>Upcoming</H2>
            </div>
            <Link href="/events" className="btn btn-ghost">All events</Link>
          </div>
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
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
                    <h3 style={{ fontSize: 18, marginTop: 4 }}>{e.title}</h3>
                  </div>
                </article>
              );
            })}
          </div>
        </Band>
      )}

      <section style={{ background: "var(--brand)", color: "var(--on-brand)", paddingBlock: 56 }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 36px)" }}>We would love to meet you</h2>
          <p style={{ marginTop: 12, opacity: 0.9, maxWidth: "52ch", marginInline: "auto", lineHeight: 1.6 }}>
            Come and worship with us, or send a prayer request and someone will
            pray with you this week.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            <Link href="/contact" className="btn btn-accent">Plan your visit</Link>
            <Link
              href="/giving"
              className="btn"
              style={{ background: "transparent", color: "var(--on-brand)", border: "1px solid rgba(255,255,255,.45)" }}
            >
              Give
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
