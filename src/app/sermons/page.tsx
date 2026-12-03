import type { Metadata } from "next";
import { Band, Empty, SectionBlock } from "@/components/blocks";
import { embedUrl, imageUrl } from "@/lib/cloudinary";
import { getSermons } from "@/lib/content";

export const metadata: Metadata = { title: "Sermons" };
export const revalidate = 60;

export default async function SermonsPage() {
  const sermons = await getSermons(60);

  return (
    <>
      <Band>
        <span className="eyebrow">Messages</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Sermons</h1>
      </Band>

      <Band tint>
        {sermons.length === 0 ? (
          <Empty
            what="sermons"
            hint="Paste the YouTube or Facebook link of a message and it plays right here."
          />
        ) : (
          <div style={{ display: "grid", gap: 24 }}>
            {sermons.map((s) => {
              const embed = embedUrl(s.video_url);
              const thumb = imageUrl(s.thumb_public_id, { width: 800, height: 450 });
              return (
                <article
                  key={s.id}
                  className="card"
                  style={{
                    display: "grid",
                    gap: 0,
                    gridTemplateColumns: "minmax(0, 1fr)",
                    overflow: "hidden",
                  }}
                >
                  {embed ? (
                    <div style={{ position: "relative", aspectRatio: "16 / 9", background: "#000" }}>
                      <iframe
                        src={embed}
                        title={s.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                        allowFullScreen
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                      />
                    </div>
                  ) : thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt="" style={{ width: "100%", display: "block" }} />
                  ) : null}

                  <div style={{ padding: 18 }}>
                    {s.preached_on && (
                      <div className="eyebrow">
                        {new Date(s.preached_on).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </div>
                    )}
                    <h2 style={{ fontSize: 22, marginTop: 4 }}>{s.title}</h2>
                    {s.speaker && (
                      <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 15 }}>
                        {s.speaker}
                      </p>
                    )}
                    {s.summary && (
                      <p style={{ margin: "12px 0 0", lineHeight: 1.7, color: "var(--ink-2)", maxWidth: "68ch" }}>
                        {s.summary}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
                      {/* A link as well as the player: the embed is blocked on
                          some networks, and the audio file is what somebody on
                          a slow connection actually wants. */}
                      {s.video_url && !embed && (
                        <a className="btn btn-ghost" href={s.video_url} target="_blank" rel="noreferrer noopener">
                          Watch
                        </a>
                      )}
                      {s.audio_url && (
                        <a className="btn btn-ghost" href={s.audio_url} target="_blank" rel="noreferrer noopener">
                          Listen
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Band>
    </>
  );
}
