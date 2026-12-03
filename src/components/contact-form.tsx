"use client";

/**
 * Contact and prayer requests.
 *
 * Writes straight into `messages` with the anon key. That is safe and
 * deliberate: schema.sql grants anon INSERT on this table and no SELECT at all,
 * so anybody may send one and only an admin can ever read them. A prayer
 * request is the most private thing on this site.
 */
import * as React from "react";
import { browserClient } from "@/lib/supabase-browser";

export function ContactForm() {
  const [kind, setKind] = React.useState<"contact" | "prayer">("contact");
  const [form, setForm] = React.useState({ name: "", email: "", phone: "", body: "" });
  const [touched, setTouched] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "error">("idle");

  const bodyMissing = form.body.trim().length < 5;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (bodyMissing) return;

    setState("sending");
    const { error } = await browserClient().from("messages").insert({
      kind,
      name: form.name.slice(0, 120),
      email: form.email.slice(0, 160),
      phone: form.phone.slice(0, 40),
      body: form.body.slice(0, 4000),
    });
    setState(error ? "error" : "sent");
  }

  if (state === "sent") {
    return (
      <div className="card" style={{ padding: 20 }}>
        <p style={{ margin: 0, fontWeight: 600 }}>Thank you — that has been sent.</p>
        <p style={{ margin: "8px 0 0", color: "var(--ink-2)", fontSize: 14 }}>
          Someone from the church will come back to you.
        </p>
      </div>
    );
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={submit} className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
      <div style={{ display: "flex", gap: 8 }}>
        {(["contact", "prayer"] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={kind === k ? "btn btn-brand" : "btn btn-ghost"}
            style={{ flex: 1, padding: "8px 12px", fontSize: 14 }}
            onClick={() => setKind(k)}
          >
            {k === "contact" ? "General message" : "Prayer request"}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="c-name" style={{ fontSize: 14, fontWeight: 600 }}>
          Name <span style={{ fontWeight: 400, color: "var(--ink-2)" }}>(optional)</span>
        </label>
        <input id="c-name" className="field" value={form.name} onChange={set("name")} />
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="c-phone" style={{ fontSize: 14, fontWeight: 600 }}>
          Phone or email <span style={{ fontWeight: 400, color: "var(--ink-2)" }}>(optional)</span>
        </label>
        <input id="c-phone" className="field" value={form.phone} onChange={set("phone")} />
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="c-body" style={{ fontSize: 14, fontWeight: 600 }}>
          {kind === "prayer" ? "What would you like prayer for?" : "Your message"}
        </label>
        <textarea
          id="c-body"
          className="field"
          rows={5}
          value={form.body}
          onChange={(e) => {
            setForm((f) => ({ ...f, body: e.target.value }));
            setTouched(false);
          }}
          onBlur={() => setTouched(true)}
          aria-invalid={touched && bodyMissing ? true : undefined}
        />
        {touched && bodyMissing && (
          <p style={{ margin: 0, fontSize: 13, color: "#b3261e" }}>
            Please write your message before sending.
          </p>
        )}
      </div>

      {state === "error" && (
        <p style={{ margin: 0, fontSize: 14, color: "#b3261e" }}>
          That did not send. Please try again, or call the church directly.
        </p>
      )}

      <button type="submit" className="btn btn-brand" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
