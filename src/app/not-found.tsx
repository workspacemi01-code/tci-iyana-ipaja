import Link from "next/link";
import { Band } from "@/components/blocks";

export default function NotFound() {
  return (
    <Band>
      <span className="eyebrow">Page not found</span>
      <h1 style={{ fontSize: "clamp(28px, 5vw, 42px)", marginTop: 8 }}>
        That page is not here
      </h1>
      <p className="prose" style={{ marginTop: 12 }}>
        <span>
          The link may be old, or the page may have been renamed. Everything on
          the site is reachable from the menu above.
        </span>
      </p>
      <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
        <Link href="/" className="btn btn-brand">Home</Link>
        <Link href="/contact" className="btn btn-ghost">Service times</Link>
      </div>
    </Band>
  );
}
