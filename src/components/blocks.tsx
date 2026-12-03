/**
 * The pieces every page is built from.
 *
 * `Empty` exists because this site ships with no sermons, no events and no
 * leaders, and will stay that way until somebody fills them in. An empty
 * section that says what belongs there and links to the admin is useful; a
 * blank gap is a bug report.
 */
import Link from "next/link";
import { embedUrl, imageUrl } from "@/lib/cloudinary";
import type { Section } from "@/lib/content";

export function Band({
  children,
  tint = false,
  id,
}: {
  children: React.ReactNode;
  tint?: boolean;
  id?: string;
}) {
  return (
    <section
      id={id}
      style={{
        paddingBlock: 56,
        background: tint ? "var(--paper-2)" : "var(--paper)",
      }}
    >
      <div className="wrap">{children}</div>
    </section>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontSize: "clamp(24px, 4vw, 34px)", marginBottom: 14 }}>
      {children}
    </h2>
  );
}

/**
 * A section row, rendered by its `kind`.
 *
 * Body text is split on blank lines into paragraphs rather than rendered as
 * HTML. Nobody editing this site is going to write markup, and accepting HTML
 * from a textarea and injecting it is how a content field becomes a script
 * injection.
 */
export function SectionBlock({ section }: { section: Section }) {
  const img = imageUrl(section.image_public_id, { width: 1200, height: 700 });
  const embed = embedUrl(section.video_url);
  const paragraphs = section.body.split(/\n\s*\n/).filter(Boolean);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {section.heading && <H2>{section.heading}</H2>}

      {paragraphs.length > 0 && (
        <div className="prose">
          {paragraphs.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>
      )}

      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={img}
          alt={section.heading || ""}
          style={{ borderRadius: 12, width: "100%" }}
        />
      )}

      {embed ? (
        <div
          style={{
            position: "relative",
            aspectRatio: "16 / 9",
            borderRadius: 12,
            overflow: "hidden",
            background: "#000",
          }}
        >
          <iframe
            src={embed}
            title={section.heading || "Video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
          />
        </div>
      ) : (
        /* An unrecognised video link still reaches the visitor, as a link.
           Guessing at an embed URL yields a silent black rectangle. */
        section.video_url && (
          <a href={section.video_url} target="_blank" rel="noreferrer noopener">
            Watch the video
          </a>
        )
      )}

      {section.link_url && section.link_label && (
        <div>
          <Link href={section.link_url} className="btn btn-brand">
            {section.link_label}
          </Link>
        </div>
      )}
    </div>
  );
}

export function Empty({
  what,
  hint,
}: {
  what: string;
  hint?: string;
}) {
  return (
    <div
      className="card"
      style={{ padding: 24, textAlign: "center", color: "var(--ink-2)" }}
    >
      <p style={{ margin: "0 0 6px", fontWeight: 600, color: "var(--ink)" }}>
        No {what} yet
      </p>
      <p style={{ margin: "0 0 14px", fontSize: 14 }}>
        {hint ?? `Add the first one from the admin dashboard.`}
      </p>
      <Link href="/admin" className="btn btn-ghost">
        Open admin
      </Link>
    </div>
  );
}
