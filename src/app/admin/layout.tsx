/**
 * The admin shell, and the gate.
 *
 * Two separate checks, because they are two separate questions:
 *   1. Is anybody signed in?            -> show the login form
 *   2. Is that person in `admins`?      -> otherwise say so and stop
 *
 * Signing in and being allowed to rewrite the church's home page are different
 * things. Conflating them means anyone who ever registers can edit everything,
 * which is why `admins` exists as its own table and why every write policy in
 * schema.sql checks it. This layout is the polite version of that check; the
 * policies are the one that actually holds.
 */
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";
import { serverClient } from "@/lib/supabase";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/settings", label: "Church details" },
  { href: "/admin/hero", label: "Banner" },
  { href: "/admin/sections", label: "Page text" },
  { href: "/admin/tv", label: "TCI TV" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/impact", label: "Impact" },
  { href: "/admin/testimonials", label: "Testimonies" },
  { href: "/admin/partnership", label: "Partnership" },
  { href: "/admin/services", label: "Service times" },
  { href: "/admin/leaders", label: "Leadership" },
  { href: "/admin/sermons", label: "Sermons" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/giving", label: "Giving" },
  { href: "/admin/inbox", label: "Inbox" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sb = await serverClient();
  const {
    data: { user },
  } = await sb.auth.getUser();

  if (!user) {
    return (
      <div className="wrap" style={{ paddingBlock: 64, maxWidth: 440 }}>
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Staff login</h1>
        <p style={{ color: "var(--ink-2)", marginTop: 0, marginBottom: 22, fontSize: 15 }}>
          Sign in to edit the website.
        </p>
        <LoginForm />
      </div>
    );
  }

  const { data: admin } = await sb
    .from("admins")
    .select("name, email")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!admin) {
    return (
      <div className="wrap" style={{ paddingBlock: 64, maxWidth: 560 }}>
        <h1 style={{ fontSize: 26, marginBottom: 10 }}>This account cannot edit the site</h1>
        <p className="prose">
          <span>
            You are signed in as {user.email}, but that account has not been
            given editing access. Someone who already has access needs to add
            you.
          </span>
        </p>
        <Link href="/" className="btn btn-ghost" style={{ marginTop: 10 }}>
          Back to the website
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap" style={{ paddingBlock: 32 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <div>
          <span className="eyebrow">Admin</span>
          <h1 style={{ fontSize: 24, marginTop: 4 }}>Manage the website</h1>
        </div>
        <div style={{ fontSize: 14, color: "var(--ink-2)" }}>
          {admin.name || admin.email} ·{" "}
          <Link href="/" style={{ textDecoration: "underline" }}>
            View site
          </Link>
        </div>
      </div>

      <nav
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          borderBottom: "1px solid var(--line)",
          paddingBottom: 14,
          marginBottom: 24,
        }}
      >
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="btn btn-ghost"
            style={{ padding: "7px 13px", fontSize: 14 }}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
