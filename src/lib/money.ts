/**
 * Naira and kobo.
 *
 * Every amount in this project is an integer number of KOBO, because Paystack
 * charges in kobo and because a naira stored as a float eventually shows a
 * donor ₦4,999.999999 on a receipt.
 */
export const nairaToKobo = (naira: number) => Math.round(naira * 100);

export const formatNaira = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(kobo) / 100);

/**
 * The smallest gift worth taking online.
 *
 * Paystack's fee has a fixed component, so a ₦50 gift arrives as very little
 * and costs the church more to reconcile than it is worth. ₦100 is the floor;
 * anyone giving less is better served by the bank details on the same page.
 */
export const MIN_GIFT_KOBO = 10_000;
