"use client";

/**
 * The one-row settings table, as a form.
 *
 * Not the generic RecordEditor: there is exactly one row, it is never added or
 * deleted, and the fields are grouped — contact details, social links, brand —
 * because a flat list of eighteen inputs is a form nobody finishes.
 */
import * as React from "react";
import type { SiteSettings } from "@/lib/content";
import { browserClient } from "@/lib/supabase-browser";
import { ImageField } from "./image-field";

type Group = { title: string; note?: string; fields: [keyof SiteSettings, string, string?][] };

const GROUPS: Group[] = [
  {
    title: "The church",
    fields: [
      ["church_name", "Name"],
      ["tagline", "Tagline", "One short line. It becomes the browser tab and the hero subtitle."],
    ],
  },
  {
    title: "How people reach you",
    note: "Anything left blank is left off the website entirely, rather than shown as an empty row.",
    fields: [
      ["address", "Address"],
      ["phone", "Phone"],
      ["whatsapp", "WhatsApp"],
      ["email", "Email"],
      ["map_url", "Google Maps link"],
    ],
  },
  {
    title: "Social",
    fields: [
      ["instagram_url", "Instagram"],
      ["facebook_url", "Facebook"],
      ["youtube_url", "YouTube"],
      ["tiktok_url", "TikTok"],
    ],
  },
  {
    title: "Colours",
    note: "These two drive the whole site. Use hex, e.g. #1B3A5C.",
    fields: [
      ["brand_color", "Main colour"],
      ["accent_color", "Accent colour"],
    ],
  },
];

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [form, setForm] = React.useState<SiteSettings>(initial);
  const [state, setState] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = React.useState<string | null>(null);

  function set<K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setState("idle");
  }

  async function save() {
    setState("saving");
    setError(null);
    const { error } = await browserClient()
      .from("site_settings")
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq("id", true);
    if (error) {
      setError(error.message);
      setState("error");
    } else {
      setState("saved");
    }
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {GROUPS.map((g) => (
        <div key={g.title} className="card" style={{ padding: 18, display: "grid", gap: 14 }}>
          <div>
            <h2 style={{ fontSize: 17 }}>{g.title}</h2>
            {g.note && (
              <p style={{ margin: "5px 0 0", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
                {g.note}
              </p>
            )}
          </div>

          {g.fields.map(([key, label, help]) => (
            <div key={String(key)} style={{ display: "grid", gap: 6 }}>
              <label htmlFor={`s-${String(key)}`} style={{ fontSize: 14, fontWeight: 600 }}>
                {label}
              </label>
              <input
                id={`s-${String(key)}`}
                className="field"
                value={String(form[key] ?? "")}
                onChange={(e) => set(key, e.target.value as SiteSettings[typeof key])}
              />
              {help && <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{help}</span>}
            </div>
          ))}
        </div>
      ))}

      <div className="card" style={{ padding: 18, display: "grid", gap: 16 }}>
        <h2 style={{ fontSize: 17 }}>Images</h2>
        <ImageField
          label="Logo"
          value={form.logo_public_id}
          onChange={(v) => set("logo_public_id", v)}
        />
        <ImageField
          label="Home page background"
          value={form.hero_public_id}
          onChange={(v) => set("hero_public_id", v)}
        />
      </div>

      {error && <p style={{ margin: 0, color: "#b3261e", fontSize: 14 }}>{error}</p>}

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <button type="button" className="btn btn-brand" onClick={save} disabled={state === "saving"}>
          {state === "saving" ? "Saving…" : "Save church details"}
        </button>
        {state === "saved" && (
          <span style={{ fontSize: 14, color: "var(--ink-2)" }}>
            Saved. The website updates within a minute.
          </span>
        )}
      </div>
    </div>
  );
}
