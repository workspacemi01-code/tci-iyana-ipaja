/**
 * Start a card gift: write a pending row, then ask Paystack for a payment page.
 *
 * The row is written BEFORE Paystack is called, under a reference we generate.
 * If the church's internet drops between the two, the result is a pending
 * donation with a reference that can be looked up — not a payment nobody has
 * any record of. The verify route turns it into success or failure.
 *
 * The amount is taken from the request but CHECKED here. A client that posts
 * ₦1 is refused by the floor, and the figure Paystack is given is this one, not
 * anything the browser asserts about what it should cost — the browser decides
 * what to give, the server decides what is acceptable.
 */
import { NextResponse } from "next/server";
import { PUBLIC, SERVER } from "@/lib/env";
import { MIN_GIFT_KOBO } from "@/lib/money";
import { adminClient } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!SERVER.paystackSecretKey) {
    return NextResponse.json(
      { error: "Online giving is not switched on." },
      { status: 503 },
    );
  }

  const db = adminClient();
  if (!db) {
    return NextResponse.json(
      { error: "The server is not configured to record gifts." },
      { status: 503 },
    );
  }

  let body: {
    fundId?: string;
    amountKobo?: number;
    name?: string;
    email?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const amountKobo = Math.round(Number(body.amountKobo));
  const email = String(body.email ?? "").trim();

  if (!Number.isFinite(amountKobo) || amountKobo < MIN_GIFT_KOBO) {
    return NextResponse.json(
      { error: "That amount is too small to take by card." },
      { status: 400 },
    );
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is needed." }, { status: 400 });
  }

  /* Ours, and unique. Paystack refuses a repeated reference, which is the
     behaviour we want: a double-submitted form cannot charge twice. */
  const reference = `tci_${Date.now().toString(36)}_${crypto.randomUUID().slice(0, 8)}`;

  const { error: insertError } = await db.from("donations").insert({
    reference,
    fund_id: body.fundId || null,
    amount_kobo: amountKobo,
    donor_name: String(body.name ?? "").slice(0, 120),
    donor_email: email,
    status: "pending",
    gateway: "paystack",
  });
  if (insertError) {
    return NextResponse.json(
      { error: "Could not record this gift. Please try again." },
      { status: 500 },
    );
  }

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SERVER.paystackSecretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: amountKobo,
      reference,
      callback_url: `${PUBLIC.siteUrl}/giving/thank-you?reference=${reference}`,
    }),
  });

  const paystack = (await res.json().catch(() => null)) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string };
  } | null;

  if (!res.ok || !paystack?.status || !paystack.data?.authorization_url) {
    /* Marked failed rather than left pending: nothing was charged, and a row
       that says "pending" for ever is indistinguishable from one where the
       donor simply never finished. */
    await db
      .from("donations")
      .update({ status: "failed", message: paystack?.message ?? "Paystack refused the request" })
      .eq("reference", reference);

    return NextResponse.json(
      { error: "Could not reach the payment provider. Please try a transfer." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    reference,
    authorizationUrl: paystack.data.authorization_url,
  });
}
