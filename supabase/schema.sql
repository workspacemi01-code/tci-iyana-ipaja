-- Testimony Chapel International, Iyana Ipaja — database schema.
--
-- Run this once against the project (SQL Editor in the Supabase dashboard, or
-- `psql` with the connection string). It is written to be re-runnable: every
-- statement is IF NOT EXISTS or CREATE OR REPLACE, so applying it twice is a
-- no-op rather than an error.
--
-- The shape of it follows one rule: NOTHING the church will ever want to change
-- lives in the code. Not the service times, not the pastor's name, not the
-- colours, not a single line of copy on the home page. All of it is a row in
-- here, edited from /admin, because the people who run this church are not going
-- to open a pull request to fix a typo in their address.
--
-- Security model, stated once because getting it wrong leaks a donor list:
--
--   * Everything public is readable by the `anon` role. That is the key in the
--     browser and it is meant to be public.
--   * NOTHING is writable by `anon`. Every write policy requires an
--     authenticated user whose id is in `admins`.
--   * `donations` is the exception to the read rule: a giving record names a
--     person and an amount, so the public cannot read it at all, and the insert
--     comes from the server with the service key, never from a browser.
--
-- The service_role key bypasses every policy below. It belongs in a server
-- environment variable and must never reach the browser or this repository.

-- ─── Who may edit the site ───────────────────────────────────────────────────
--
-- A Supabase Auth user is NOT automatically an admin. Being able to sign in and
-- being allowed to rewrite the church's home page are different things, and
-- conflating them means anyone who ever registers can edit everything.
--
-- To make the first admin: create the user in Authentication → Users, then
--   insert into admins (user_id, email, name) values ('<uuid>', '<email>', '<name>');
create table if not exists admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  created_at timestamptz not null default now()
);

-- Used by every policy below. SECURITY DEFINER so the check itself can read the
-- table without needing a policy that would then need its own check.
create or replace function is_admin() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- ─── Site-wide settings ──────────────────────────────────────────────────────
--
-- One row, enforced by a fixed primary key. A settings table that can hold two
-- rows eventually holds two rows, and then half the site reads one and half
-- reads the other.
create table if not exists site_settings (
  id boolean primary key default true,
  constraint one_row check (id),

  church_name text not null default 'Testimony Chapel International',
  tagline text not null default '',
  -- Left blank rather than invented. An address and a phone number on a church
  -- site are things people act on: they drive there, they ring it.
  address text not null default '',
  phone text not null default '',
  email text not null default '',
  whatsapp text not null default '',
  map_url text not null default '',

  instagram_url text not null default '',
  facebook_url text not null default '',
  youtube_url text not null default '',
  tiktok_url text not null default '',

  -- Cloudinary public ids, not URLs: the delivery URL is built in code, so the
  -- same image can be served at whatever size each place needs.
  logo_public_id text not null default '',
  hero_public_id text not null default '',

  -- The brand, as data. Until somebody tells us the church's real colours,
  -- these are a sober default that can be changed from /admin in ten seconds.
  brand_color text not null default '#1B3A5C',
  accent_color text not null default '#C9A227',

  updated_at timestamptz not null default now()
);

insert into site_settings (id) values (true) on conflict (id) do nothing;

-- ─── Service times ───────────────────────────────────────────────────────────
--
-- A table, not a block of text, because "when is church?" is the single most
-- asked question a church website answers and it belongs in a structured shape
-- the home page, the contact page and a schema.org block can all read.
create table if not exists service_times (
  id uuid primary key default gen_random_uuid(),
  title text not null,                    -- 'Sunday Worship'
  day text not null default '',           -- 'Sunday'
  time_text text not null default '',     -- '8:00 AM' — text, not `time`, so
                                          -- "First Sunday only" is sayable
  note text not null default '',
  sort_order int not null default 0,
  published boolean not null default true
);

-- ─── Editable page sections ──────────────────────────────────────────────────
--
-- The home page and the about page are built from these rows in `sort_order`.
-- `key` lets code reference one specific section (the hero, say) while
-- everything else is free-form and reorderable.
create table if not exists sections (
  id uuid primary key default gen_random_uuid(),
  page text not null default 'home',      -- 'home' | 'about' | 'giving' | ...
  key text not null default '',           -- optional stable handle
  kind text not null default 'text',      -- 'text' | 'image' | 'video' | 'cta'
  heading text not null default '',
  body text not null default '',
  image_public_id text not null default '',
  video_url text not null default '',
  link_label text not null default '',
  link_url text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (page, key)
);

-- ─── People ──────────────────────────────────────────────────────────────────
--
-- Deliberately empty at install. A leadership page is the first thing a visitor
-- checks, and an invented pastor is not recoverable.
create table if not exists leaders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_public_id text not null default '',
  sort_order int not null default 0,
  published boolean not null default true
);

-- ─── Sermons ─────────────────────────────────────────────────────────────────
create table if not exists sermons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  speaker text not null default '',
  preached_on date,
  summary text not null default '',
  -- A YouTube/Facebook link rather than an uploaded file: a church uploading
  -- hour-long video into object storage pays for it twice over, and they are
  -- already posting to social.
  video_url text not null default '',
  audio_url text not null default '',
  thumb_public_id text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ─── Events ──────────────────────────────────────────────────────────────────
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  location text not null default '',
  description text not null default '',
  image_public_id text not null default '',
  link_url text not null default '',
  published boolean not null default true
);

-- ─── Giving ──────────────────────────────────────────────────────────────────
--
-- Bank accounts are rows so the church can add, rename or retire one without a
-- deploy. Account numbers ARE public information on a church's giving page —
-- that is the entire point of printing them — so these are readable by anon.
create table if not exists giving_accounts (
  id uuid primary key default gen_random_uuid(),
  label text not null,                    -- 'Tithes & Offerings'
  bank_name text not null,
  account_name text not null,
  account_number text not null,
  note text not null default '',
  sort_order int not null default 0,
  published boolean not null default true
);

-- What the "Give now" buttons offer. Amounts in KOBO, like every Nigerian
-- payment integration, so no part of the stack has to round naira.
create table if not exists giving_funds (
  id uuid primary key default gen_random_uuid(),
  -- Unique so the seed at the bottom is genuinely re-runnable. Without it,
  -- `on conflict do nothing` has no constraint to conflict ON and a second run
  -- silently gives the church two Tithe buttons.
  label text not null unique,             -- 'Tithe', 'Building Project'
  description text not null default '',
  suggested_kobo int[] not null default '{}',
  sort_order int not null default 0,
  published boolean not null default true
);

-- A record of an online gift.
--
-- NOT readable by anon under any circumstance — it names a person and an
-- amount. Written by the server with the service key, and read only by an
-- admin. `reference` is ours and is what Paystack is asked about on verify.
create table if not exists donations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  fund_id uuid references giving_funds (id) on delete set null,
  amount_kobo int not null,
  donor_name text not null default '',
  donor_email text not null default '',
  donor_phone text not null default '',
  status text not null default 'pending', -- pending | success | failed
  gateway text not null default 'paystack',
  gateway_reference text not null default '',
  message text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists donations_created_idx on donations (created_at desc);
create index if not exists donations_status_idx on donations (status);

-- ─── Prayer requests and contact messages ────────────────────────────────────
--
-- Same rule as donations: a prayer request is the most private thing on this
-- site. Anybody may WRITE one; only an admin may read them.
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact',   -- 'contact' | 'prayer'
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  body text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_idx on messages (created_at desc);

-- ─── Row level security ──────────────────────────────────────────────────────

alter table admins enable row level security;
alter table site_settings enable row level security;
alter table service_times enable row level security;
alter table sections enable row level security;
alter table leaders enable row level security;
alter table sermons enable row level security;
alter table events enable row level security;
alter table giving_accounts enable row level security;
alter table giving_funds enable row level security;
alter table donations enable row level security;
alter table messages enable row level security;

-- Public, read-only. `published` is filtered in the policy itself rather than
-- only in the query: a draft sermon must not come back just because somebody
-- forgot a .eq('published', true) somewhere.
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','service_times','sections','leaders',
    'sermons','events','giving_accounts','giving_funds'
  ] loop
    execute format('drop policy if exists %I on %I', t || '_public_read', t);
  end loop;
end $$;

create policy site_settings_public_read on site_settings for select using (true);
create policy service_times_public_read on service_times for select using (published);
create policy sections_public_read on sections for select using (published);
create policy leaders_public_read on leaders for select using (published);
create policy sermons_public_read on sermons for select using (published);
create policy events_public_read on events for select using (published);
create policy giving_accounts_public_read on giving_accounts for select using (published);
create policy giving_funds_public_read on giving_funds for select using (published);

-- Admin write, everywhere. One policy per table because Postgres has no
-- "apply to all" — generated in a loop so none can be forgotten.
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','service_times','sections','leaders','sermons','events',
    'giving_accounts','giving_funds','donations','messages','admins'
  ] loop
    execute format('drop policy if exists %I on %I', t || '_admin_all', t);
    execute format(
      'create policy %I on %I for all using (is_admin()) with check (is_admin())',
      t || '_admin_all', t
    );
  end loop;
end $$;

-- Anyone may send a message or a prayer request. Nobody but an admin may read
-- one: insert is granted on its own, with no accompanying select.
drop policy if exists messages_public_insert on messages;
create policy messages_public_insert on messages for insert with check (true);

-- ─── Table privileges ────────────────────────────────────────────────────────
--
-- The half that row level security does NOT do, and the reason the first
-- install of this schema answered "permission denied for table site_settings"
-- to every read.
--
-- A policy filters ROWS for a role that already has access to the table. GRANT
-- is what gives it that access, and Postgres checks the grant FIRST — so a
-- table with perfect policies and no grant refuses everyone, which looks
-- exactly like a policy mistake and is not one. Both are needed, and they are
-- separate mechanisms doing separate jobs.
--
-- Written explicitly rather than left to Supabase's default privileges, which
-- apply to tables created by the API and did not cover these.

grant usage on schema public to anon, authenticated;

-- Readable by the public. This is the content the website is made of.
grant select on
  site_settings, service_times, sections, leaders,
  sermons, events, giving_accounts, giving_funds
  to anon, authenticated;

-- Anybody may SEND a message or a prayer request. Insert only, and no select
-- anywhere — so a stranger can write one and only an admin can ever read it.
grant insert on messages to anon, authenticated;

-- A signed-in user may attempt anything on the editable tables; the policies
-- above decide whether they are actually an admin. The grant opens the door,
-- is_admin() is the lock.
grant select, insert, update, delete on
  site_settings, service_times, sections, leaders, sermons, events,
  giving_accounts, giving_funds, messages, admins
  to authenticated;

-- Donations are never read or written from a browser, under any role. The
-- payment routes use the service key, which bypasses all of this. Revoked
-- rather than simply not granted, so a future blanket grant cannot quietly
-- expose a donor list.
revoke all on donations from anon, authenticated;

-- Policies call this; PUBLIC has execute by default, named here so it survives
-- a project that has tightened that default.
grant execute on function is_admin() to anon, authenticated;

-- ─── Seed: the structure, not invented facts ─────────────────────────────────
--
-- Headings and placeholder copy so the site renders something coherent the
-- moment it is deployed, every line of it marked and replaceable from /admin.
-- No pastor, no address, no phone number, no service time is invented here —
-- those are checkable facts about real people and a real building.
insert into sections (page, key, kind, heading, body, link_label, link_url, sort_order)
values
  ('home', 'hero', 'cta',
   'Welcome to Testimony Chapel International',
   'Replace this from the admin dashboard. One or two sentences about who this church is and who it is for.',
   'Plan your visit', '/contact', 10),
  ('home', 'welcome', 'text',
   'You are welcome here',
   'Replace this from the admin dashboard.',
   '', '', 20),
  ('home', 'giving', 'cta',
   'Give',
   'Support the work of the church. Replace this text from the admin dashboard.',
   'Give now', '/giving', 60),
  ('about', 'story', 'text',
   'Our story',
   'Replace this from the admin dashboard.',
   '', '', 10),
  ('about', 'beliefs', 'text',
   'What we believe',
   'Replace this from the admin dashboard.',
   '', '', 20)
on conflict (page, key) do nothing;

insert into giving_funds (label, description, suggested_kobo, sort_order)
values
  ('Tithe', 'Replace this description from the admin dashboard.',
   '{500000,1000000,2000000,5000000}', 10),
  ('Offering', 'Replace this description from the admin dashboard.',
   '{100000,200000,500000,1000000}', 20),
  ('Building Project', 'Replace this description from the admin dashboard.',
   '{500000,1000000,5000000,10000000}', 30)
on conflict (label) do nothing;

-- ═══════════════════════════════════════════════════════════════════════════
-- The fuller site: TCI TV, gallery, testimonies, impact, partnership
-- ═══════════════════════════════════════════════════════════════════════════
--
-- Added after the first version, which had a page per topic and not much on any
-- of them. A ministry site is judged on whether it looks alive: a rotating
-- hero, faces, numbers, something to watch. All of it rows, same as before.

-- Rotating hero. More than one row makes the home page a slideshow; one row
-- makes it a static banner. Both are correct, neither needs a deploy.
create table if not exists hero_slides (
  id uuid primary key default gen_random_uuid(),
  heading text not null default '',
  subheading text not null default '',
  image_url text not null default '',          -- Cloudinary id OR a full URL
  link_label text not null default '',
  link_url text not null default '',
  sort_order int not null default 0,
  published boolean not null default true
);

-- TCI TV. Separate from `sermons` on purpose: a sermon is an archived message
-- with a preacher and a date, while this is the channel — live services,
-- praise, short clips. Different shelf, different page.
create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  video_url text not null default '',
  thumb_url text not null default '',
  category text not null default 'Service',    -- Service | Praise | Teaching | Testimony
  /* Exactly one row should carry this. The watch section leads with it and
     falls back to the newest video when nothing is live. */
  is_live boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists gallery (
  id uuid primary key default gen_random_uuid(),
  caption text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  published boolean not null default true
);

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',               -- 'Member since 2019'
  body text not null,
  photo_url text not null default '',
  sort_order int not null default 0,
  published boolean not null default true
);

-- The counters. Stored as text, not integers: "5,000+" and "12" and "3 states"
-- are all things a church wants to claim, and only one of them is a number.
create table if not exists impact_stats (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value text not null,
  sort_order int not null default 0,
  published boolean not null default true
);

-- Partnership tiers, which is what giving looks like when it is a commitment
-- rather than a one-off. Amount in kobo, like everything else.
create table if not exists partnership_tiers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  amount_kobo int not null default 0,
  cadence text not null default 'monthly',     -- monthly | yearly | once
  description text not null default '',
  benefits text[] not null default '{}',
  highlight boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default true
);

alter table hero_slides enable row level security;
alter table videos enable row level security;
alter table gallery enable row level security;
alter table testimonials enable row level security;
alter table impact_stats enable row level security;
alter table partnership_tiers enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'hero_slides','videos','gallery','testimonials','impact_stats','partnership_tiers'
  ] loop
    execute format('drop policy if exists %I on %I', t || '_public_read', t);
    execute format('create policy %I on %I for select using (published)', t || '_public_read', t);
    execute format('drop policy if exists %I on %I', t || '_admin_all', t);
    execute format(
      'create policy %I on %I for all using (is_admin()) with check (is_admin())',
      t || '_admin_all', t);
  end loop;
end $$;

-- The grants the policies sit on top of. Same lesson as above: a policy with no
-- grant refuses everybody and looks like a policy bug.
grant select on
  hero_slides, videos, gallery, testimonials, impact_stats, partnership_tiers
  to anon, authenticated;

grant select, insert, update, delete on
  hero_slides, videos, gallery, testimonials, impact_stats, partnership_tiers
  to authenticated;
