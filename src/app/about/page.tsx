import type { Metadata } from "next";
import { Band, Empty, H2, SectionBlock } from "@/components/blocks";
import { imageUrl } from "@/lib/cloudinary";
import { getLeaders, getSections } from "@/lib/content";

export const metadata: Metadata = { title: "About" };
export const revalidate = 60;

export default async function AboutPage() {
  const [sections, leaders] = await Promise.all([
    getSections("about"),
    getLeaders(),
  ]);

  return (
    <>
      <Band>
        <span className="eyebrow">About</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>
          Who we are
        </h1>
      </Band>

      {sections.map((s, i) => (
        <Band key={s.id} tint={i % 2 === 0}>
          <SectionBlock section={s} />
        </Band>
      ))}

      <Band>
        <H2>Leadership</H2>
        {leaders.length === 0 ? (
          /* Empty on purpose until the church supplies it. A leadership page is
             the first thing a visitor checks, and an invented pastor is not a
             thing you can take back. */
          <Empty
            what="leaders"
            hint="Add the pastor and the leadership team, with photographs, from the admin dashboard."
          />
        ) : (
          <div
            style={{
              display: "grid",
              gap: 20,
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            }}
          >
            {leaders.map((l) => {
              const photo = imageUrl(l.photo_public_id, { width: 480, height: 480 });
              return (
                <div key={l.id} className="card" style={{ overflow: "hidden" }}>
                  {photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={l.name} style={{ width: "100%", display: "block" }} />
                  )}
                  <div style={{ padding: 16 }}>
                    <div style={{ fontWeight: 700, fontSize: 17 }}>{l.name}</div>
                    {l.role && <div className="eyebrow" style={{ marginTop: 4 }}>{l.role}</div>}
                    {l.bio && (
                      <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
                        {l.bio}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Band>
    </>
  );
}
