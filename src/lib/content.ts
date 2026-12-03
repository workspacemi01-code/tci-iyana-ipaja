/**
 * Everything the public site reads, as typed functions.
 *
 * One module so no page writes its own query: a page that filters `published`
 * itself is a page that will one day forget to, and publish a draft sermon.
 *
 * Every reader returns a usable value when the table is empty or the database
 * is unreachable — settings fall back to defaults, lists come back empty. A
 * church website that 500s because nobody has added an event yet is worse than
 * one with an empty events section, and the admin cannot fix a page they cannot
 * load.
 */
import { serverClient } from "./supabase";

export type SiteSettings = {
  church_name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  map_url: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  tiktok_url: string;
  logo_public_id: string;
  hero_public_id: string;
  brand_color: string;
  accent_color: string;
};

export type Section = {
  id: string;
  page: string;
  key: string;
  kind: string;
  heading: string;
  body: string;
  image_public_id: string;
  video_url: string;
  link_label: string;
  link_url: string;
  sort_order: number;
};

export type ServiceTime = {
  id: string;
  title: string;
  day: string;
  time_text: string;
  note: string;
};

export type Leader = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_public_id: string;
};

export type Sermon = {
  id: string;
  title: string;
  speaker: string;
  preached_on: string | null;
  summary: string;
  video_url: string;
  audio_url: string;
  thumb_public_id: string;
};

export type ChurchEvent = {
  id: string;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  location: string;
  description: string;
  image_public_id: string;
  link_url: string;
};

export type GivingAccount = {
  id: string;
  label: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  note: string;
};

export type GivingFund = {
  id: string;
  label: string;
  description: string;
  suggested_kobo: number[];
};

/**
 * What the site shows before anybody has filled anything in.
 *
 * The name is the one fact we were given. Everything a visitor would ACT on —
 * an address to drive to, a number to ring — stays empty, and the templates
 * omit whatever is empty rather than printing a blank row. A wrong phone
 * number on a church site is a person standing outside a locked gate.
 */
const FALLBACK: SiteSettings = {
  church_name: "Testimony Chapel International",
  tagline: "",
  address: "",
  phone: "",
  email: "",
  whatsapp: "",
  map_url: "",
  instagram_url: "",
  facebook_url: "",
  youtube_url: "",
  tiktok_url: "",
  logo_public_id: "",
  hero_public_id: "",
  brand_color: "#1B3A5C",
  accent_color: "#C9A227",
};

export async function getSettings(): Promise<SiteSettings> {
  try {
    const sb = await serverClient();
    const { data } = await sb.from("site_settings").select("*").single();
    return data ? { ...FALLBACK, ...data } : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

/**
 * Run one read and come back with rows, or with nothing.
 *
 * `build` receives the table handle and returns the finished query. Every
 * caller below therefore writes its own filters and ordering, but none of them
 * writes its own error handling — a church site must still render when the
 * database is unreachable, because the admin cannot fix a page that will not
 * load.
 */
async function list<T>(
  table: string,
  build: (q: PostgrestTable) => PromiseLike<{ data: T[] | null }>,
): Promise<T[]> {
  try {
    const sb = await serverClient();
    const { data } = await build(sb.from(table) as PostgrestTable);
    return data ?? [];
  } catch {
    return [];
  }
}

/** The handle `sb.from(table)` gives back, narrowed to what the readers use. */
type PostgrestTable = {
  // biome-ignore lint/suspicious/noExplicitAny: the query builder is generic
  // over a generated schema this project does not have; the readers below
  // supply the row type instead, which is where it is actually checked.
  select: (columns: string) => any;
};

export async function getSections(page: string): Promise<Section[]> {
  return list<Section>("sections", (q) =>
    q
      .select("*")
      .eq("page", page)
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

/** One named section — the hero, say — or null if it has been unpublished. */
export async function getSection(
  page: string,
  key: string,
): Promise<Section | null> {
  const all = await getSections(page);
  return all.find((s) => s.key === key) ?? null;
}

export async function getServiceTimes(): Promise<ServiceTime[]> {
  return list<ServiceTime>("service_times", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

export async function getLeaders(): Promise<Leader[]> {
  return list<Leader>("leaders", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

export async function getSermons(limit = 12): Promise<Sermon[]> {
  return list<Sermon>("sermons", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("preached_on", { ascending: false, nullsFirst: false })
      .limit(limit),
  );
}

/**
 * Events still to come, soonest first.
 *
 * Anything with no date is included: a church puts "Annual Convention — dates
 * to be announced" on the site months ahead, and dropping it for having no
 * timestamp would hide the thing they most want seen.
 */
export async function getUpcomingEvents(limit = 6): Promise<ChurchEvent[]> {
  const cutoff = new Date(Date.now() - 86_400_000).toISOString();
  return list<ChurchEvent>("events", (q) =>
    q
      .select("*")
      .eq("published", true)
      .or(`starts_at.gte.${cutoff},starts_at.is.null`)
      .order("starts_at", { ascending: true, nullsFirst: false })
      .limit(limit),
  );
}

export async function getGivingAccounts(): Promise<GivingAccount[]> {
  return list<GivingAccount>("giving_accounts", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

export async function getGivingFunds(): Promise<GivingFund[]> {
  return list<GivingFund>("giving_funds", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

// ─── The fuller site ──────────────────────────────────────────────────────────

export type HeroSlide = {
  id: string;
  heading: string;
  subheading: string;
  image_url: string;
  link_label: string;
  link_url: string;
};

export type Video = {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumb_url: string;
  category: string;
  is_live: boolean;
};

export type GalleryItem = { id: string; caption: string; image_url: string };

export type Testimonial = {
  id: string;
  name: string;
  role: string;
  body: string;
  photo_url: string;
};

export type ImpactStat = { id: string; label: string; value: string };

export type PartnershipTier = {
  id: string;
  name: string;
  amount_kobo: number;
  cadence: string;
  description: string;
  benefits: string[];
  highlight: boolean;
};

export async function getHeroSlides(): Promise<HeroSlide[]> {
  return list<HeroSlide>("hero_slides", (q) =>
    q.select("*").eq("published", true).order("sort_order", { ascending: true }),
  );
}

export async function getVideos(limit = 24): Promise<Video[]> {
  return list<Video>("videos", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .limit(limit),
  );
}

export async function getGallery(limit = 24): Promise<GalleryItem[]> {
  return list<GalleryItem>("gallery", (q) =>
    q
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .limit(limit),
  );
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return list<Testimonial>("testimonials", (q) =>
    q.select("*").eq("published", true).order("sort_order", { ascending: true }),
  );
}

export async function getImpactStats(): Promise<ImpactStat[]> {
  return list<ImpactStat>("impact_stats", (q) =>
    q.select("*").eq("published", true).order("sort_order", { ascending: true }),
  );
}

export async function getPartnershipTiers(): Promise<PartnershipTier[]> {
  return list<PartnershipTier>("partnership_tiers", (q) =>
    q.select("*").eq("published", true).order("sort_order", { ascending: true }),
  );
}
