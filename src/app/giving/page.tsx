/**
 * Giving.
 *
 * Two ways to give, side by side and deliberately equal: a bank transfer, and a
 * card. Bank transfer is first because it is what most people here actually
 * use, it costs the church nothing in fees, and it works when a card does not.
 *
 * The account numbers are rows in giving_accounts, so the church can retire an
 * account without a deploy. Nothing is invented: with no accounts entered, the
 * panel says so rather than showing a plausible-looking number — somebody WILL
 * send money to whatever digits are printed here.
 */
import type { Metadata } from "next";
import { GiveForm } from "@/components/give-form";
import { Band, Empty, H2, SectionBlock } from "@/components/blocks";
import { onlineGivingReady } from "@/lib/env";
import { getGivingAccounts, getGivingFunds, getSections } from "@/lib/content";

export const metadata: Metadata = { title: "Give" };
export const revalidate = 60;

export default async function GivingPage() {
  const [accounts, funds, sections] = await Promise.all([
    getGivingAccounts(),
    getGivingFunds(),
    getSections("giving"),
  ]);

  return (
    <>
      <Band>
        <span className="eyebrow">Giving</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>
          Give to the work of the church
        </h1>
      </Band>

      {sections.map((s) => (
        <Band key={s.id} tint>
          <SectionBlock section={s} />
        </Band>
      ))}

      <Band tint>
        <div
          style={{
            display: "grid",
            gap: 24,
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            alignItems: "start",
          }}
        >
          <div>
            <H2>Bank transfer</H2>
            {accounts.length === 0 ? (
              <Empty
                what="account details"
                hint="Add the church's bank accounts in the admin dashboard. Nothing is shown here until then."
              />
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {accounts.map((a) => (
                  <div key={a.id} className="card" style={{ padding: 18 }}>
                    <div className="eyebrow">{a.label}</div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 700,
                        marginTop: 6,
                        /* Digits in a column line up, and a donor reads this
                           number aloud into a banking app. */
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {a.account_number}
                    </div>
                    <div style={{ marginTop: 4, fontSize: 15 }}>{a.bank_name}</div>
                    <div style={{ fontSize: 15, color: "var(--ink-2)" }}>
                      {a.account_name}
                    </div>
                    {a.note && (
                      <div style={{ marginTop: 8, fontSize: 13, color: "var(--ink-2)" }}>
                        {a.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <H2>Give by card</H2>
            {onlineGivingReady() ? (
              <GiveForm funds={funds} />
            ) : (
              /* Said plainly rather than shown as a button that fails. Online
                 giving needs a Paystack secret key in the server environment;
                 until it is set, the honest thing is the transfer above. */
              <div className="card" style={{ padding: 20, color: "var(--ink-2)" }}>
                <p style={{ margin: "0 0 8px", color: "var(--ink)", fontWeight: 600 }}>
                  Card giving is not switched on yet
                </p>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
                  It needs a Paystack account connected to the church&rsquo;s bank
                  account. Until then, please use the transfer details beside
                  this.
                </p>
              </div>
            )}
          </div>
        </div>
      </Band>
    </>
  );
}
