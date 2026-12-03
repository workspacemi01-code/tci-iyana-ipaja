"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase-browser";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await browserClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      /* Supabase's own wording is "Invalid login credentials", which is right:
         saying WHICH of the two was wrong tells an attacker whether an email
         is registered. Passed through rather than improved. */
      setError(error.message);
      setBusy(false);
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="login-email" style={{ fontSize: 14, fontWeight: 600 }}>
          Email
        </label>
        <input
          id="login-email"
          className="field"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="login-password" style={{ fontSize: 14, fontWeight: 600 }}>
          Password
        </label>
        <input
          id="login-password"
          className="field"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && <p style={{ margin: 0, fontSize: 14, color: "#b3261e" }}>{error}</p>}
      <button type="submit" className="btn btn-brand" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
