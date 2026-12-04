-- Make admin@tci.com able to sign in, whatever state it is in now.
--
-- Run the WHOLE file. Every statement is guarded, so it is safe on an account
-- created by the dashboard, on one created by the earlier broken script, and
-- on one that does not exist yet. Re-running it changes nothing.
--
--   email     admin@tci.com
--   password  admin@tci.com     <- change it once you are in; step 6.
--
-- Read the output of step 5. All four columns must be true.

create extension if not exists pgcrypto with schema extensions;

-- ─── 1. The account, if it is missing ────────────────────────────────────────
-- The eight token columns are written as EMPTY STRINGS, not left to default.
-- Supabase's auth service reads them into plain string fields and cannot scan
-- NULL into a string: it then fails with "Database error querying schema"
-- BEFORE it ever checks the password, which is why that error says nothing
-- about credentials and the account looks perfect in the dashboard.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change,
  email_change_token_new, email_change_token_current,
  phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', gen_random_uuid(),
  'authenticated', 'authenticated',
  'admin@tci.com',
  extensions.crypt('admin@tci.com', extensions.gen_salt('bf')),
  now(), now(), now(),
  '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
  '', '', '', '', '', '', '', ''
where not exists (select 1 from auth.users where email = 'admin@tci.com');

-- ─── 2. Repair an account that already exists ────────────────────────────────
-- Sets the password to admin@tci.com, confirms the email, clears any ban, and
-- fills the NULL token columns. Harmless on a healthy account.
update auth.users set
  encrypted_password         = extensions.crypt('admin@tci.com', extensions.gen_salt('bf')),
  email_confirmed_at         = coalesce(email_confirmed_at, now()),
  aud                        = 'authenticated',
  role                       = 'authenticated',
  banned_until               = null,
  deleted_at                 = null,
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change               = coalesce(email_change, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, ''),
  updated_at                 = now()
where email = 'admin@tci.com';

-- ─── 3. The email identity ───────────────────────────────────────────────────
-- The row people leave out. Sign-in resolves the IDENTITY for the provider,
-- not the user, so an account without this answers "Invalid login credentials"
-- to the correct password.
insert into auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email,
                     'email_verified', true, 'phone_verified', false),
  'email', now(), now(), now()
from auth.users u
where u.email = 'admin@tci.com'
  and not exists (
    select 1 from auth.identities i
    where i.user_id = u.id and i.provider = 'email'
  );

-- ─── 4. Editing rights ───────────────────────────────────────────────────────
-- Separate from the login on purpose: signing in and being allowed to rewrite
-- the church's website are different things.
insert into public.admins (email) values ('admin@tci.com')
on conflict (email) do nothing;

-- ─── 5. Prove it ─────────────────────────────────────────────────────────────
-- All four must be true. `password_ok` re-hashes the password with the stored
-- salt and compares, so it answers the only question that matters.
select
  u.email,
  u.email_confirmed_at is not null                                   as confirmed,
  u.encrypted_password = extensions.crypt('admin@tci.com',
                                          u.encrypted_password)      as password_ok,
  exists (select 1 from auth.identities i
          where i.user_id = u.id and i.provider = 'email')           as has_identity,
  exists (select 1 from public.admins a where a.email = u.email)     as can_edit
from auth.users u
where u.email = 'admin@tci.com';

-- ─── 6. Change the password once you are in ──────────────────────────────────
-- This account rewrites every page and reads every prayer request and gift.
-- "admin@tci.com" is guessable by anyone who reads the footer.
--
-- update auth.users
--    set encrypted_password = extensions.crypt('a-real-password', extensions.gen_salt('bf')),
--        updated_at = now()
--  where email = 'admin@tci.com';
