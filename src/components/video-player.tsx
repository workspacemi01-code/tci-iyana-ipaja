/**
 * A video, or honestly nothing.
 *
 * Three states, because the seeded content deliberately has no links yet:
 *   a recognised link  -> an embedded player
 *   an unrecognised one -> the poster with a plain "Watch" link out
 *   no link at all     -> the poster, and a line saying a link is needed
 *
 * The third is the one that matters. An empty <iframe> renders as a black
 * rectangle that looks like a broken site; saying "no link yet" looks like a
 * site waiting for content, which is what it is.
 */
import { embedUrl, imageUrl } from "@/lib/cloudinary";

export function VideoPlayer({
  url,
  poster,
  title,
  live = false,
}: {
  url: string;
  poster: string;
  title: string;
  live?: boolean;
}) {
  const embed = embedUrl(url);
  const img = imageUrl(poster, { width: 1200, height: 675 });

  const frame: React.CSSProperties = {
    position: "relative",
    aspectRatio: "16 / 9",
    borderRadius: 12,
    overflow: "hidden",
    background: "#000",
  };

  if (embed) {
    return (
      <div style={frame}>
        <iframe
          src={embed}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
      </div>
    );
  }

  return (
    <div style={frame}>
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={img}
          alt=""
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          padding: 20,
          color: "#fff",
        }}
      >
        {url ? (
          <a className="btn btn-accent" href={url} target="_blank" rel="noreferrer noopener">
            Watch {live ? "live" : "now"}
          </a>
        ) : (
          <span style={{ fontSize: 14, maxWidth: "34ch", lineHeight: 1.6, opacity: 0.95 }}>
            No video link yet. Paste the church&rsquo;s YouTube or Facebook link
            in the admin and it plays here.
          </span>
        )}
      </div>
      {live && (
        <span
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            background: "#d22",
            color: "#fff",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: ".08em",
            padding: "4px 9px",
            borderRadius: 999,
          }}
        >
          LIVE
        </span>
      )}
    </div>
  );
}
