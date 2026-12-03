/**
 * Every environment value this app reads, named in one place.
 *
 * Split by where it is allowed to go, because that distinction is the whole
 * security model and leaving it implicit is how a service key ends up in a
 * JavaScript bundle.
 *
 *   PUBLIC  — NEXT_PUBLIC_*, compiled into the browser bundle. Anyone who opens
 *             the site can read these. The Supabase anon key belongs here by
 *             design: it is gated by row level security, which is what makes it
 *             safe to publish.
 *
 *   SERVER  — read only inside server components, route handlers and actions.
 *             The Supabase service key bypasses EVERY policy in schema.sql, and
 *             the Cloudinary and Paystack secrets can spend money and delete
 *             media. None of them may be prefixed NEXT_PUBLIC_, ever, and none
 *             of them belongs in this repository.
 *
 * Nothing throws at import. A missing value makes the feature that needs it
 * report itself as unconfigured, which is far easier to diagnose than a blank
 * page — and lets the site build and deploy before every integration is set up.
 */

export const PUBLIC = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  cloudinaryCloud: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
  /** Unsigned upload preset — safe to publish; it is scoped in Cloudinary. */
  cloudinaryPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export const SERVER = {
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY ?? "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET ?? "",
  paystackSecretKey: process.env.PAYSTACK_SECRET_KEY ?? "",
} as const;

/** Whether online giving can be taken at all. Drives what the giving page offers. */
export const onlineGivingReady = () => SERVER.paystackSecretKey !== "";

/** Whether the admin can upload images. Drives whether the picker appears. */
export const uploadsReady = () =>
  PUBLIC.cloudinaryCloud !== "" && PUBLIC.cloudinaryPreset !== "";
