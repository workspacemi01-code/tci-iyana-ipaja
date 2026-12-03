/**
 * Messages, prayer requests and gifts.
 *
 * Read-only on purpose. These are records of what people sent and what they
 * gave; an editable donation row is an invitation to "correct" a figure that
 * came from the bank.
 */
import { adminRows } from "@/lib/admin-read";
import { formatNaira } from "@/lib/money";

export const dynamic = "force-dynamic";

type Message = {
  id: string;
  kind: string;
  name: string;
  phone: string;
  email: string;
  body: string;
  created_at: string;
};

type Donation = {
  id: string;
  reference: string;
  amount_kobo: number;
  donor_name: string;
  donor_email: string;
  status: string;
  created_at: string;
};

export default async function Page() {
  const [messages, donations] = await Promise.all([
    adminRows<Message>("messages", "created_at", false),
    adminRows<Donation>("donations", "created_at", false),
  ]);

  return (
    <div style={{ display: "grid", gap: 36 }}>
      <section>
        <h2 style={{ fontSize: 20, marginBottom: 12 }}>Messages and prayer requests</h2>
        {messages.length === 0 ? (
          <p style={{ color: "var(--ink-2)", fontSize: 14 }}>Nothing yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {messages.map((m) => (
              <article key={m.id} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <span className="eyebrow">
                    {m.kind === "prayer" ? "Prayer request" : "Message"}
                  </span>
                  <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
                    {new Date(m.created_at).toLocaleString("en-NG")}
                  </span>
                </div>
                <p style={{ margin: "8px 0 0", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{m.body}</p>
                <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--ink-2)" }}>
                  {[m.name, m.phone, m.email].filter(Boolean).join(" · ") || "No contact details given"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 style={{ fontSize: 20, marginBottom: 12 }}>Online gifts</h2>
        {donations.length === 0 ? (
          <p style={{ color: "var(--ink-2)", fontSize: 14 }}>Nothing yet.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                  <th style={{ padding: "8px 10px" }}>When</th>
                  <th style={{ padding: "8px 10px" }}>Who</th>
                  <th style={{ padding: "8px 10px", textAlign: "right" }}>Amount</th>
                  <th style={{ padding: "8px 10px" }}>Status</th>
                  <th style={{ padding: "8px 10px" }}>Reference</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>
                      {new Date(d.created_at).toLocaleDateString("en-NG")}
                    </td>
                    <td style={{ padding: "8px 10px" }}>
                      {d.donor_name || d.donor_email || "—"}
                    </td>
                    <td style={{ padding: "8px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      {formatNaira(d.amount_kobo)}
                    </td>
                    <td style={{ padding: "8px 10px" }}>{d.status}</td>
                    <td style={{ padding: "8px 10px", fontFamily: "ui-monospace, monospace", fontSize: 12 }}>
                      {d.reference}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
