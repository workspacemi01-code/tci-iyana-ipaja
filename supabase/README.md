# Database setup

Run these in the Supabase **SQL Editor**, in this order. Each one is
re-runnable, so running it twice changes nothing.

| # | File | What it does |
| --- | --- | --- |
| 0 | `00-reset.sql` | **Run first, once.** Drops the abandoned Next.js schema. Five of its tables share names with the ones below and `create table if not exists` will silently skip them otherwise |
| 1 | `setup.sql` | Every table the site needs: `videos`, `hero_slides`, `contacts`, `donations`, `partners`, `admins`, `site_content`, `testimonials` |
| 2 | `admin.sql` | Who may edit. Creates the `admins` row and the write policies |
| 3 | `storage.sql` | The `media` bucket, so the admin can upload images |
| 4 | `testimonials.sql` | Testimonies table and its policies |
| 5 | `seed-videos.sql` | A few starter videos, so TCI TV is not empty |

`schema.sql` is an older all-in-one from the original template. `setup.sql`
supersedes it — use `setup.sql`.

## Creating the login

`admin.sql` adds **admin@tci.com** to the `admins` allow-list. That list is only
half of it: the account itself still has to exist in **Authentication → Users**.

Create it there (tick *Auto Confirm User*), or run `create-login.sql`, which
does both and checks its own work.

## Why these files and not the ones that were here before

The repository briefly carried a schema written for a Next.js version of this
site — `site_settings`, `sections`, `leaders`, `sermons`, `giving_funds` and so
on. The site in this repository is the static one, and its admin reads and
writes an entirely different set of tables:

```
admins  contacts  donations  hero_slides  media  partners  site_content  testimonials  videos
```

`site_content` in particular is the key/value table every text field in
`/admin.html` writes to, and it did not exist in the old schema at all. Running
the wrong one leaves an admin that signs in and then fails on every save.

## Sign-in not working, for any reason

Run **`fix-admin-login.sql`**. One file, safe to run on an account that does
not exist yet, one the dashboard made, or one the earlier broken script made.
It creates or repairs the account, sets the password to `admin@tci.com`,
confirms the email, adds the email identity, adds the `admins` row, and then
prints four columns that must all be true:

```
email          confirmed   password_ok   has_identity   can_edit
admin@tci.com  true        true          true           true
```

If one is false, that is the fault:

| Column | false means |
| --- | --- |
| `confirmed` | the email was never confirmed |
| `password_ok` | the stored hash does not match the password |
| `has_identity` | no `auth.identities` row &mdash; this returns "Invalid login credentials" to a correct password |
| `can_edit` | signs in fine, then every save fails |

## If sign-in says "Database error querying schema"

That is not a password problem and not a schema problem in the usual sense. It
means an `auth.users` row exists with NULL in the token columns Supabase's auth
service reads as plain strings. It cannot scan NULL into a string, so it fails
**before** it looks at the password — which is why the message says nothing
about credentials and the account looks perfectly fine in the dashboard.

An earlier version of `create-login.sql` created exactly that row. Run this:

```sql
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
```

The current `create-login.sql` writes empty strings on insert and includes this
repair as step 2b, so running the whole file again also fixes it.

### Or avoid the whole class of problem

Delete the user in **Authentication → Users**, add them again through that
screen with *Auto Confirm User* ticked, then run only step 3 of
`create-login.sql` (the `admins` insert). The dashboard writes every column the
auth service expects; a hand-written INSERT has to get all of them right.
