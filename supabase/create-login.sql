-- Create the admin login entirely in SQL, and prove it worked.
--
-- The supported route is Authentication -> Users -> Add user in the dashboard.
-- This exists because that is a lot of clicking for a one-off. Supabase owns
-- the `auth` schema and can change its columns, so if this ever errors, use
-- the dashboard and then run step 3 on its own.
--
-- Re-runnable: every statement is guarded.
--
--   email     admin@tci.com
--   password  admin@tci.com     <-- CHANGE IT. See step 5.

create extension if not exists pgcrypto with schema extensions;

-- 1. The account.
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
  -- EMPTY STRINGS, NOT NULL. This is the whole reason the first version of
  -- this script produced "Database error querying schema" on every sign-in.
  --
  -- Supabase's auth service reads these token columns into plain string
  -- fields. A hand-written INSERT leaves them NULL, the service cannot scan
  -- NULL into a string, and it fails BEFORE it ever looks at the password - so
  -- the error says nothing about credentials and the account looks perfectly
  -- correct in the dashboard. The dashboard's own "Add user" writes empty
  -- strings here, which is why creating the user through the UI never hits it.
  '', '', '', '', '', '', '', ''
where not exists (select 1 from auth.users where email = 'admin@tci.com');

-- 2. The email identity.
--
-- The row people leave out. A hand-made auth.users row looks completely
-- correct in the dashboard and still answers "Invalid login credentials" to
-- the right password, because sign-in resolves the IDENTITY for the provider,
-- not the user.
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

-- 2b. Repair an account the EARLIER version of this script created.
--
-- Harmless if there is nothing to repair. Run it if sign-in answers "Database
-- error querying schema" - that is this and nothing else.
update auth.users set
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change               = coalesce(email_change, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, '')
where email = 'admin@tci.com';

-- 3. The allow-list. Signing in and being allowed to edit are separate.
insert into public.admins (email) values ('admin@tci.com')
on conflict (email) do nothing;

-- 4. Check it. All three must be true. Two out of three is either a login
--    that fails, or a login that works and cannot save anything.
select
  u.email,
  u.email_confirmed_at is not null as confirmed,
  exists (select 1 from auth.identities i
          where i.user_id = u.id and i.provider = 'email') as has_email_identity,
  exists (select 1 from public.admins a where a.email = u.email) as can_edit
from auth.users u
where u.email = 'admin@tci.com';

-- 5. Change the password. This account can rewrite every page of the site and
--    read every prayer request and every gift. "admin@tci.com" as a password
--    is guessable by anyone who reads the footer and tries the obvious.
--
-- update auth.users
--    set encrypted_password = extensions.crypt('a-real-password', extensions.gen_salt('bf')),
--        updated_at = now()
--  where email = 'admin@tci.com';
