/**
 * After Paystack sends the donor back.
 *
 * The redirect itself proves nothing — anyone can type this URL — so the page
 * asks the server to verify with Paystack and reports only what comes back.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/blocks";
import { PUBLIC } from "@/lib/env";

export const metadata: Metadata = { title: "Thank you" };
export const dynamic = "force-dynamic";

export default async function ThankYou({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;

  let paid: boolean | null = null;
  if (reference) {
    try {
      const res = await fetch(
        `${PUBLIC.siteUrl}/api/giving/verify?reference=${encodeURIComponent(reference)}`,
        { cache: "no-store" },
      );
      paid = res.ok ? ((await res.json()) as { paid: boolean }).paid : null;
    } catch {
      paid = null;
    }
  }

  return (
    <Band>
      {paid === true && (
        <>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 42px)" }}>Thank you</h1>
          <p className="prose" style={{ marginTop: 14 }}>
            <span>Your gift has gone through. A receipt is on its way to the email you gave.</span>
          </p>
        </>
      )}

      {paid === false && (
        <>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 42px)" }}>That gift did not go through</h1>
          <p className="prose" style={{ marginTop: 14 }}>
            <span>
              Nothing has been taken from your account. You can try again, or use
              the bank transfer details on the giving page.
            </span>
          </p>
        </>
      )}

      {paid === null && (
        <>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 42px)" }}>We could not confirm that yet</h1>
          <p className="prose" style={{ marginTop: 14 }}>
            {/* Honest rather than reassuring. Telling somebody their gift
                succeeded when we cannot confirm it is the one thing that must
                never happen on this page. */}
            <span>
              Your payment may still have succeeded — we just could not check it
              from here. Please do not pay again. Contact the church with your
              reference{reference ? ` (${reference})` : ""} and it can be looked up.
            </span>
          </p>
        </>
      )}

      <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/" className="btn btn-ghost">Back to home</Link>
        <Link href="/giving" className="btn btn-brand">Giving page</Link>
      </div>
    </Band>
  );
}
