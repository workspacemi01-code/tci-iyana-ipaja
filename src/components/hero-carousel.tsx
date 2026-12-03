"use client";

/**
 * The rotating hero.
 *
 * One slide renders as a plain banner with no controls — a carousel of one is
 * just a picture, and the dots would be a lie about there being more.
 *
 * Rotation stops entirely under prefers-reduced-motion, and stops permanently
 * the moment somebody uses the dots: a visitor who has chosen a slide should
 * not have it taken away from them four seconds later.
 */
import * as React from "react";
import Link from "next/link";
import { imageUrl } from "@/lib/cloudinary";
import type { HeroSlide } from "@/lib/content";

const EVERY_MS = 6000;

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = React.useState(0);
  const [held, setHeld] = React.useState(false);

  React.useEffect(() => {
    if (slides.length < 2 || held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), EVERY_MS);
    return () => clearInterval(t);
  }, [slides.length, held]);

  const slide = slides[Math.min(index, slides.length - 1)];
  const bg = imageUrl(slide.image_url, { width: 1800, height: 900 });

  return (
    <section
      style={{
        position: "relative",
        background: "var(--brand)",
        color: "var(--on-brand)",
        overflow: "hidden",
      }}
    >
      {/* Every slide's image stays mounted and cross-fades, so switching does
          not flash the brand colour while the next photo downloads. */}
      {slides.map((s, i) => {
        const src = imageUrl(s.image_url, { width: 1800, height: 900 });
        if (!src) return null;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={src}
            alt=""
            aria-hidden={i !== index}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: i === index ? 0.4 : 0,
              transition: "opacity 700ms ease",
            }}
          />
        );
      })}
      {!bg && null}

      <div className="wrap" style={{ position: "relative", paddingBlock: 84, maxWidth: 900 }}>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 56px)", lineHeight: 1.1 }}>{slide.heading}</h1>
        {slide.subheading && (
          <p style={{ marginTop: 16, fontSize: 18, lineHeight: 1.6, maxWidth: "58ch", opacity: 0.92 }}>
            {slide.subheading}
          </p>
        )}
        <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
          {slide.link_url && slide.link_label && (
            <Link href={slide.link_url} className="btn btn-accent">
              {slide.link_label}
            </Link>
          )}
          <Link
            href="/giving"
            className="btn"
            style={{ background: "transparent", color: "var(--on-brand)", border: "1px solid rgba(255,255,255,.45)" }}
          >
            Give
          </Link>
        </div>

        {slides.length > 1 && (
          <div style={{ display: "flex", gap: 8, marginTop: 32 }}>
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${i + 1}: ${s.heading}`}
                aria-current={i === index}
                onClick={() => {
                  setIndex(i);
                  setHeld(true);
                }}
                style={{
                  width: i === index ? 28 : 10,
                  height: 10,
                  borderRadius: 999,
                  border: 0,
                  padding: 0,
                  cursor: "pointer",
                  background: i === index ? "var(--accent)" : "rgba(255,255,255,.45)",
                  transition: "width 250ms ease",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
