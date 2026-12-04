# Database setup

Run these in the Supabase **SQL Editor**, in this order. Each one is
re-runnable, so running it twice changes nothing.

| # | File | What it does |
| --- | --- | --- |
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
