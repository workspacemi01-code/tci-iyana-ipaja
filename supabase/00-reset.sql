-- Remove the old Next.js schema, so the static site's tables can be created.
--
-- ─── Why this exists ────────────────────────────────────────────────────────
--
-- This repository was briefly a Next.js app, and its schema was run against
-- this project. The site is now the static one, whose tables have the same
-- NAMES in five cases and different SHAPES:
--
--   admins       was (user_id uuid PRIMARY KEY, email text, name text)
--                needs (email text PRIMARY KEY, created_at)
--
-- and the same story for donations, hero_slides, videos and testimonials.
--
-- `create table if not exists` in setup.sql saw the names already taken and
-- did nothing, so the old shapes survived and the admin has been talking to
-- the wrong columns. The visible symptom was:
--
--   ERROR 42P10: there is no unique or exclusion constraint matching the
--   ON CONFLICT specification
--
-- ...because `on conflict (email)` needs email to be unique, and in the old
-- table it is not. Even without that, inserting only an email would fail: the
-- old table's user_id is NOT NULL.
--
-- ─── This DROPS TABLES. Read before running ─────────────────────────────────
--
-- Everything below belongs to the abandoned Next.js schema. If this project
-- has only ever been used for this church website, none of it holds anything:
-- the content lives in site_content, which is NOT touched here.
--
-- Check first, if you want to be sure:
--
--   select 'admins' t, count(*) from admins
--   union all select 'donations', count(*) from donations
--   union all select 'testimonials', count(*) from testimonials;
--
-- Then run this file, then setup.sql, admin.sql, storage.sql,
-- testimonials.sql, seed-videos.sql, and finally fix-admin-login.sql.
--
-- auth.users is NOT touched. Your login survives this.

drop function if exists public.is_admin() cascade;

-- The five that clash by name.
drop table if exists public.admins        cascade;
drop table if exists public.donations     cascade;
drop table if exists public.hero_slides   cascade;
drop table if exists public.videos        cascade;
drop table if exists public.testimonials  cascade;

-- Next.js-only tables, which the static site never reads. Dropped so the
-- schema stops being two half-schemas in one database.
drop table if exists public.site_settings      cascade;
drop table if exists public.sections           cascade;
drop table if exists public.service_times      cascade;
drop table if exists public.leaders            cascade;
drop table if exists public.sermons            cascade;
drop table if exists public.events             cascade;
drop table if exists public.giving_accounts    cascade;
drop table if exists public.giving_funds       cascade;
drop table if exists public.messages           cascade;
drop table if exists public.gallery            cascade;
drop table if exists public.impact_stats       cascade;
drop table if exists public.partnership_tiers  cascade;

-- What is left should be the static site's own, after setup.sql runs:
--   admins  contacts  donations  hero_slides  partners  site_content
--   testimonials  videos
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;
