-- Create the first admin login entirely from SQL.
--
-- The supported way is Authentication → Users → Add user in the dashboard, and
-- that is still the better path: Supabase owns the `auth` schema and is free to
-- change its columns, so a script that writes into it can break on an upgrade
-- in a way a dashboard click cannot.
--
-- This exists because the dashboard step was asked for as a script. It writes
-- the three rows a password login actually needs:
--
--   auth.users       the account and its hashed password
--   auth.identities  the email provider link. Without this the account EXISTS
--                    and sign-in still fails — recent versions of GoTrue look
--                    up the identity, not the user, which is the single most
--                    common reason a hand-made Supabase user cannot log in.
--   admins           editing rights, which are separate on purpose (see
--                    schema.sql). Being able to sign in and being allowed to
--                    rewrite the church's home page are different things.
--
-- Re-runnable: every statement is guarded, so running it twice changes nothing
-- and does not error.
--
-- ── Change these two lines, then run the whole file ──────────────────────────

-- The password below is set to the SAME STRING AS THE EMAIL because that is
-- what was asked for. Understand what that means before deploying:
--
--   * This account can rewrite every page of the church's website.
--   * It can read every prayer request, which is the most private thing people
--     will send through this site.
--   * It can read every donation, with names, emails and amounts.
--
-- "admin@tci.com" as a password is guessable by anyone who reads the site's
-- footer and tries the obvious. CHANGE IT at Authentication → Users → the
-- account → Reset password, or by re-running the UPDATE at the bottom of this
-- file with a real password, as soon as the first login has been proven to
-- work. Do not leave it like this once the site is public.

-- pgcrypto supplies crypt() and gen_salt(). Already present on a Supabase
-- project; this is here so the file also works on a plain Postgres.
create extension if not exists pgcrypto with schema extensions;

-- ─── 1. The account ──────────────────────────────────────────────────────────
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  -- Set, so the account is usable immediately. Leaving it null means Supabase
  -- waits for a confirmation email — which, for an address on a domain nobody
  -- has set up mail for, never arrives.
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data
)
select
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@tci.com',
  extensions.crypt('admin@tci.com', extensions.gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb
where not exists (
  select 1 from auth.users where email = 'admin@tci.com'
);

-- ─── 2. The email identity ───────────────────────────────────────────────────
-- The row people forget. Sign-in resolves an identity for the provider, so an
-- account without this one looks correct in the dashboard and still answers
-- "Invalid login credentials" to the right password.
insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  u.id,
  u.id::text,
  jsonb_build_object(
    'sub', u.id::text,
    'email', u.email,
    'email_verified', true,
    'phone_verified', false
  ),
  'email',
  now(),
  now(),
  now()
from auth.users u
where u.email = 'admin@tci.com'
  and not exists (
    select 1 from auth.identities i
    where i.user_id = u.id and i.provider = 'email'
  );

-- ─── 3. Editing rights ───────────────────────────────────────────────────────
insert into admins (user_id, email, name)
select id, email, 'Church Admin'
from auth.users
where email = 'admin@tci.com'
on conflict (user_id) do nothing;

-- ─── 4. Check it actually took ───────────────────────────────────────────────
-- Run this on its own. All three must be present: an account, an email
-- identity, and an admins row. Two out of three is a login that fails, or a
-- login that works and cannot edit anything.
select
  u.email,
  u.email_confirmed_at is not null as confirmed,
  exists (
    select 1 from auth.identities i
    where i.user_id = u.id and i.provider = 'email'
  ) as has_email_identity,
  exists (select 1 from admins a where a.user_id = u.id) as can_edit
from auth.users u
where u.email = 'admin@tci.com';

-- ─── 5. Change the password later ────────────────────────────────────────────
-- Replace the second string, uncomment, run. Then delete your copy of it.
--
-- update auth.users
--    set encrypted_password = extensions.crypt('a-real-password', extensions.gen_salt('bf')),
--        updated_at = now()
--  where email = 'admin@tci.com';
