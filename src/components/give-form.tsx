"use client";

/**
 * The card-giving form.
 *
 * Deliberately short: a fund, an amount, a name and an email. Every extra field
 * on a giving form costs gifts, and the church does not need a donor's address
 * to receive ₦5,000.
 *
 * Validation is blur-first — nothing goes red while somebody is still typing —
 * and the error clears the moment they start fixing it.
 */
import * as React from "react";
import type { GivingFund } from "@/lib/content";
import { formatNaira, MIN_GIFT_KOBO } from "@/lib/money";

export function GiveForm({ funds }: { funds: GivingFund[] }) {
  const [fundId, setFundId] = React.useState(funds[0]?.id ?? "");
  const [naira, setNaira] = React.useState("");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fund = funds.find((f) => f.id === fundId);
  const kobo = Math.round(Number(naira.replace(/[^\d.]/g, "")) * 100);

  const problems: Record<string, string> = {};
  if (!Number.isFinite(kobo) || kobo <= 0) problems.naira = "Enter an amount.";
  else if (kobo < MIN_GIFT_KOBO)
    problems.naira = `The smallest card gift is ${formatNaira(MIN_GIFT_KOBO)}. For less, please use a transfer.`;
  if (!/^\S+@\S+\.\S+$/.test(email)) problems.email = "Enter an email for the receipt.";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ naira: true, email: true });
    if (Object.keys(problems).length > 0) return;

    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/giving/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fundId, amountKobo: kobo, name, email }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error ?? "Could not start the payment.");
      /* Paystack's hosted page rather than an inline widget: it carries the
         card form, 3-D Secure and bank transfer options, and keeps every card
         number off this site entirely. */
      window.location.href = body.authorizationUrl;
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const show = (k: string) => touched[k] && problems[k];

  return (
    <form onSubmit={submit} className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
      {funds.length > 0 && (
        <div style={{ display: "grid", gap: 6 }}>
          <label htmlFor="give-fund" style={{ fontSize: 14, fontWeight: 600 }}>
            What is this for
          </label>
          <select
            id="give-fund"
            className="field"
            value={fundId}
            onChange={(e) => setFundId(e.target.value)}
          >
            {funds.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
          {fund?.description && (
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)" }}>
              {fund.description}
            </p>
          )}
        </div>
      )}

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="give-amount" style={{ fontSize: 14, fontWeight: 600 }}>
          Amount (₦)
        </label>
        <input
          id="give-amount"
          className="field"
          inputMode="decimal"
          placeholder="5000"
          value={naira}
          onChange={(e) => {
            setNaira(e.target.value);
            setTouched((t) => ({ ...t, naira: false }));
          }}
          onBlur={() => setTouched((t) => ({ ...t, naira: true }))}
          aria-invalid={show("naira") ? true : undefined}
        />
        {/* The church's own suggested amounts, from the database. */}
        {fund && fund.suggested_kobo.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {fund.suggested_kobo.map((k) => (
              <button
                key={k}
                type="button"
                className="btn btn-ghost"
                style={{ padding: "6px 12px", fontSize: 14 }}
                onClick={() => {
                  setNaira(String(Math.round(k / 100)));
                  setTouched((t) => ({ ...t, naira: false }));
                }}
              >
                {formatNaira(k)}
              </button>
            ))}
          </div>
        )}
        {show("naira") && (
          <p style={{ margin: 0, fontSize: 13, color: "#b3261e" }}>{problems.naira}</p>
        )}
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="give-name" style={{ fontSize: 14, fontWeight: 600 }}>
          Your name <span style={{ fontWeight: 400, color: "var(--ink-2)" }}>(optional)</span>
        </label>
        <input
          id="give-name"
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="give-email" style={{ fontSize: 14, fontWeight: 600 }}>
          Email
        </label>
        <input
          id="give-email"
          className="field"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setTouched((t) => ({ ...t, email: false }));
          }}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          aria-invalid={show("email") ? true : undefined}
        />
        {show("email") ? (
          <p style={{ margin: 0, fontSize: 13, color: "#b3261e" }}>{problems.email}</p>
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)" }}>
            Your receipt goes here. It is not used for anything else.
          </p>
        )}
      </div>

      {error && (
        <p style={{ margin: 0, fontSize: 14, color: "#b3261e" }}>{error}</p>
      )}

      <button type="submit" className="btn btn-brand" disabled={busy}>
        {busy ? "Taking you to payment…" : "Continue to payment"}
      </button>
    </form>
  );
}
