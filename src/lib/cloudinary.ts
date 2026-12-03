/**
 * Cloudinary delivery URLs, built from a public id.
 *
 * The database stores public ids rather than finished URLs on purpose: the same
 * photo is a 2000px hero on a desktop and a 96px avatar in a list, and storing
 * one URL means serving a 2MB file into a 96px box. A public id lets each place
 * ask for what it needs.
 *
 * `f_auto,q_auto` is doing most of the work here — Cloudinary picks AVIF or
 * WebP by what the browser accepts and compresses to a quality it judges
 * visually lossless. On a Lagos mobile connection that is the difference
 * between a page that loads and one that does not.
 *
 * No API secret is involved. Delivery is public by design; the secret is only
 * for signed uploads and deletions, lives in SERVER, and is not imported here.
 */
import { PUBLIC } from "./env";

type Fit = "fill" | "fit" | "thumb";

export function imageUrl(
  publicId: string,
  opts: { width?: number; height?: number; fit?: Fit } = {},
): string | null {
  const id = publicId.trim();
  if (!id || !PUBLIC.cloudinaryCloud) return null;

  // Already a full URL (a pasted link, or an older row) — leave it alone.
  if (/^https?:\/\//i.test(id)) return id;

  const { width, height, fit = "fill" } = opts;
  const parts = ["f_auto", "q_auto"];
  if (width) parts.push(`w_${Math.round(width)}`);
  if (height) parts.push(`h_${Math.round(height)}`);
  if (width && height) parts.push(`c_${fit}`, "g_auto");

  return `https://res.cloudinary.com/${PUBLIC.cloudinaryCloud}/image/upload/${parts.join(",")}/${id}`;
}

/**
 * A YouTube, Vimeo or Facebook link as something that can sit in an <iframe>.
 *
 * Returns null for anything it does not recognise, and the caller shows a plain
 * link instead. Guessing at an embed URL produces a silent blank rectangle,
 * which is worse than a link that works.
 */
export function embedUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;

  const yt =
    /(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(
      url,
    );
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;

  const vimeo = /vimeo\.com\/(\d+)/.exec(url);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  if (/facebook\.com\/.+\/videos\//.test(url)) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}`;
  }

  return null;
}
