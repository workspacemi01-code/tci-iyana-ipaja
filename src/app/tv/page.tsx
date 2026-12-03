/**
 * TCI TV.
 *
 * The channel, not the sermon archive — live services, praise, teaching,
 * testimony. Grouped by category so it reads like a channel rather than a list,
 * and the live item is lifted out above everything.
 */
import type { Metadata } from "next";
import { Band, Empty, H2 } from "@/components/blocks";
import { VideoPlayer } from "@/components/video-player";
import { imageUrl } from "@/lib/cloudinary";
import { getVideos } from "@/lib/content";

export const metadata: Metadata = {
  title: "TCI TV",
  description:
    "Live services, messages, praise and testimonies from Testimony Chapel International, Iyana Ipaja.",
};
export const revalidate = 60;

export default async function TvPage() {
  const videos = await getVideos(60);
  const live = videos.find((v) => v.is_live);
  const rest = videos.filter((v) => v.id !== live?.id);

  /* Grouped in the order the rows arrive rather than alphabetically, so the
     church's own sort_order decides which shelf comes first. */
  const shelves: { category: string; items: typeof rest }[] = [];
  for (const v of rest) {
    const shelf = shelves.find((s) => s.category === v.category);
    if (shelf) shelf.items.push(v);
    else shelves.push({ category: v.category, items: [v] });
  }

  return (
    <>
      <section style={{ background: "var(--brand)", color: "var(--on-brand)", paddingBlock: 48 }}>
        <div className="wrap">
          <span className="eyebrow" style={{ color: "var(--accent)" }}>
            TCI TV
          </span>
          <h1 style={{ fontSize: "clamp(30px, 5vw, 46px)", marginTop: 8 }}>
            Watch anytime, anywhere
          </h1>
          <p style={{ marginTop: 12, opacity: 0.9, maxWidth: "54ch", lineHeight: 1.6 }}>
            Live services, past messages, praise and testimonies from the house.
          </p>
        </div>
      </section>

      {live && (
        <Band>
          <H2>Live now</H2>
          <VideoPlayer url={live.video_url} poster={live.thumb_url} title={live.title} live />
          <h3 style={{ fontSize: 20, marginTop: 14 }}>{live.title}</h3>
          {live.description && (
            <p style={{ margin: "6px 0 0", color: "var(--ink-2)", lineHeight: 1.7, maxWidth: "68ch" }}>
              {live.description}
            </p>
          )}
        </Band>
      )}

      {videos.length === 0 ? (
        <Band tint>
          <Empty what="videos" hint="Add the church's YouTube or Facebook links and they play here." />
        </Band>
      ) : (
        shelves.map((shelf, i) => (
          <Band key={shelf.category} tint={i % 2 === 0}>
            <H2>{shelf.category}</H2>
            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
              {shelf.items.map((v) => {
                const thumb = imageUrl(v.thumb_url, { width: 700, height: 400 });
                return (
                  <article key={v.id} className="card" style={{ overflow: "hidden" }}>
                    <VideoPlayer url={v.video_url} poster={v.thumb_url} title={v.title} />
                    {!thumb && null}
                    <div style={{ padding: 16 }}>
                      <h3 style={{ fontSize: 17 }}>{v.title}</h3>
                      {v.description && (
                        <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
                          {v.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </Band>
        ))
      )}
    </>
  );
}
