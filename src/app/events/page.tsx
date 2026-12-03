import type { Metadata } from "next";
import { Band, Empty } from "@/components/blocks";
import { imageUrl } from "@/lib/cloudinary";
import { getUpcomingEvents } from "@/lib/content";

export const metadata: Metadata = { title: "Events" };
export const revalidate = 60;

export default async function EventsPage() {
  const events = await getUpcomingEvents(50);

  return (
    <>
      <Band>
        <span className="eyebrow">What is on</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>Events</h1>
      </Band>

      <Band tint>
        {events.length === 0 ? (
          <Empty what="events" hint="Add a programme, convention or special service." />
        ) : (
          <div
            style={{
              display: "grid",
              gap: 18,
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            }}
          >
            {events.map((e) => {
              const img = imageUrl(e.image_public_id, { width: 700, height: 440 });
              return (
                <article key={e.id} className="card" style={{ overflow: "hidden" }}>
                  {img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt="" style={{ width: "100%", display: "block" }} />
                  )}
                  <div style={{ padding: 18 }}>
                    {e.starts_at && (
                      <div className="eyebrow">
                        {new Date(e.starts_at).toLocaleString("en-NG", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </div>
                    )}
                    <h2 style={{ fontSize: 20, marginTop: 6 }}>{e.title}</h2>
                    {e.location && (
                      <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--ink-2)" }}>
                        {e.location}
                      </p>
                    )}
                    {e.description && (
                      <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.6, color: "var(--ink-2)" }}>
                        {e.description}
                      </p>
                    )}
                    {e.link_url && (
                      <p style={{ margin: "14px 0 0" }}>
                        <a className="btn btn-ghost" href={e.link_url} target="_blank" rel="noreferrer noopener">
                          More details
                        </a>
                      </p>
                    )}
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
