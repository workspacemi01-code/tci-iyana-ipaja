/**
 * Ask Paystack whether a reference was actually paid, and record the answer.
 *
 * Called from the thank-you page. It exists because the callback URL in a
 * browser proves nothing — a donor can type that URL, and a successful
 * redirect is not a successful charge. Paystack's own answer is the only thing
 * that decides, and this is the only place the status is allowed to become
 * "success".
 *
 * Safe to call repeatedly: it writes the same outcome every time.
 */
import { NextResponse } from "next/server";
import { SERVER } from "@/lib/env";
import { adminClient } from "@/lib/supabase";

export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get("reference")?.trim();
  if (!reference) {
    return NextResponse.json({ error: "No reference." }, { status: 400 });
  }
  if (!SERVER.paystackSecretKey) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }

  const db = adminClient();
  if (!db) return NextResponse.json({ error: "Not configured." }, { status: 503 });

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${SERVER.paystackSecretKey}` } },
  );
  const body = (await res.json().catch(() => null)) as {
    status?: boolean;
    data?: { status?: string; amount?: number; id?: number };
  } | null;

  const paid = body?.status === true && body.data?.status === "success";

  /* Only ever narrows to a verdict; never flips a success back. And the amount
     Paystack reports is written over ours, because theirs is the one that
     moved. */
  await db
    .from("donations")
    .update({
      status: paid ? "success" : "failed",
      paid_at: paid ? new Date().toISOString() : null,
      gateway_reference: body?.data?.id ? String(body.data.id) : "",
      ...(paid && body?.data?.amount ? { amount_kobo: body.data.amount } : {}),
    })
    .eq("reference", reference)
    .neq("status", "success");

  return NextResponse.json({ paid, reference });
}
