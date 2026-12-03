/**
 * The home page's big sections.
 *
 * Split out of page.tsx because that file became the whole site. Each of these
 * takes rows and renders nothing at all when it has none — a church that has
 * not uploaded photographs gets a site with no gallery, not a site with an
 * empty gallery heading.
 */
import Link from "next/link";
import { imageUrl } from "@/lib/cloudinary";
import type {
  GalleryItem,
  HeroSlide,
  ImpactStat,
  PartnershipTier,
  Testimonial,
  Video,
} from "@/lib/content";
import { formatNaira } from "@/lib/money";
import { Band, H2 } from "./blocks";
import { HeroCarousel } from "./hero-carousel";
import { VideoPlayer } from "./video-player";

export function Hero({ slides }: { slides: HeroSlide[] }) {
  if (slides.length === 0) return null;
  return <HeroCarousel slides={slides} />;
}

/** The counters. Text, not numbers — "5,000+" is a claim, not an integer. */
export function Impact({ stats }: { stats: ImpactStat[] }) {
  if (stats.length === 0) return null;
  return (
    <section style={{ background: "var(--brand)", color: "var(--on-brand)", paddingBlock: 48 }}>
      <div
        className="wrap"
        style={{
          display: "grid",
          gap: 24,
          gridTemplateColumns: `repeat(auto-fit, minmax(160px, 1fr))`,
          textAlign: "center",
        }}
      >
        {stats.map((s) => (
          <div key={s.id}>
            <div
              style={{
                fontSize: "clamp(28px, 5vw, 44px)",
                fontWeight: 700,
                fontFamily: "var(--font-display)",
                color: "var(--accent)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** TCI TV, as it appears on the home page: the live item, then the shelf. */
export function WatchBand({ videos }: { videos: Video[] }) {
  if (videos.length === 0) return null;
  const live = videos.find((v) => v.is_live) ?? videos[0];
  const rest = videos.filter((v) => v.id !== live.id).slice(0, 3);

  return (
    <Band tint id="watch">
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <span className="eyebrow">TCI TV</span>
          <H2>Watch anytime, anywhere</H2>
        </div>
        <Link href="/tv" className="btn btn-ghost">All of TCI TV</Link>
      </div>

      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        <div>
          <VideoPlayer
            url={live.video_url}
            poster={live.thumb_url}
            title={live.title}
            live={live.is_live}
          />
          <h3 style={{ fontSize: 19, marginTop: 12 }}>{live.title}</h3>
          {live.description && (
            <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
              {live.description}
            </p>
          )}
        </div>

        {rest.length > 0 && (
          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
            {rest.map((v) => {
              const thumb = imageUrl(v.thumb_url, { width: 240, height: 140 });
              return (
                <Link
                  key={v.id}
                  href="/tv"
                  className="card"
                  style={{ display: "flex", gap: 12, alignItems: "center", overflow: "hidden", textDecoration: "none" }}
                >
                  {thumb && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt="" style={{ width: 120, height: 72, objectFit: "cover", flexShrink: 0 }} />
                  )}
                  <span style={{ padding: "10px 12px 10px 0" }}>
                    <span className="eyebrow">{v.category}</span>
                    <span style={{ display: "block", fontWeight: 600, fontSize: 15, marginTop: 2 }}>
                      {v.title}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Band>
  );
}

export function Gallery({ items }: { items: GalleryItem[] }) {
  if (items.length === 0) return null;
  return (
    <Band id="gallery">
      <span className="eyebrow">Gallery</span>
      <H2>Life at Testimony Chapel</H2>
      <div
        style={{
          display: "grid",
          gap: 10,
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        }}
      >
        {items.map((g) => {
          const src = imageUrl(g.image_url, { width: 700, height: 500 });
          if (!src) return null;
          return (
            <figure key={g.id} style={{ margin: 0, position: "relative", borderRadius: 10, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={g.caption}
                loading="lazy"
                style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }}
              />
              {g.caption && (
                <figcaption
                  style={{
                    position: "absolute",
                    insetInline: 0,
                    bottom: 0,
                    padding: "18px 10px 8px",
                    fontSize: 13,
                    color: "#fff",
                    background: "linear-gradient(to top, rgba(0,0,0,.65), transparent)",
                  }}
                >
                  {g.caption}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </Band>
  );
}

export function Testimonies({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;
  return (
    <Band tint id="testimonies">
      <span className="eyebrow">Testimonies</span>
      <H2>Changed lives, grateful hearts</H2>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        {items.map((t) => {
          const photo = imageUrl(t.photo_url, { width: 120, height: 120 });
          return (
            <blockquote key={t.id} className="card" style={{ margin: 0, padding: 20 }}>
              <p style={{ margin: 0, lineHeight: 1.7, fontSize: 15 }}>&ldquo;{t.body}&rdquo;</p>
              <footer style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 16 }}>
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" style={{ width: 44, height: 44, borderRadius: 999, objectFit: "cover" }} />
                )}
                <span>
                  <span style={{ display: "block", fontWeight: 600, fontSize: 14 }}>{t.name}</span>
                  {t.role && (
                    <span style={{ display: "block", fontSize: 13, color: "var(--ink-2)" }}>{t.role}</span>
                  )}
                </span>
              </footer>
            </blockquote>
          );
        })}
      </div>
    </Band>
  );
}

export function Partnership({ tiers }: { tiers: PartnershipTier[] }) {
  if (tiers.length === 0) return null;
  return (
    <Band id="partner">
      <span className="eyebrow">Partnership</span>
      <H2>Sow into lives that will never be the same</H2>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
        {tiers.map((t) => (
          <div
            key={t.id}
            className="card"
            style={{
              padding: 22,
              display: "grid",
              gap: 10,
              alignContent: "start",
              /* The highlighted tier gets a border, not a shadow and a badge
                 and a scale transform. One device is enough to say "this one". */
              borderColor: t.highlight ? "var(--accent)" : undefined,
              borderWidth: t.highlight ? 2 : 1,
            }}
          >
            <div className="eyebrow">{t.name}</div>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "var(--font-display)" }}>
              {formatNaira(t.amount_kobo)}
              <span style={{ fontSize: 14, fontWeight: 400, color: "var(--ink-2)" }}>
                {" "}
                / {t.cadence}
              </span>
            </div>
            {t.description && (
              <p style={{ margin: 0, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
                {t.description}
              </p>
            )}
            {t.benefits.length > 0 && (
              <ul style={{ margin: "4px 0 0", paddingLeft: 18, fontSize: 14, lineHeight: 1.9, color: "var(--ink-2)" }}>
                {t.benefits.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            <Link href="/giving" className={t.highlight ? "btn btn-accent" : "btn btn-ghost"} style={{ marginTop: 6 }}>
              Give as a {t.name}
            </Link>
          </div>
        ))}
      </div>
    </Band>
  );
}
