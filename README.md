# Testimony Chapel International — Iyana Ipaja

The church's website, and the dashboard the church edits it from.

Next.js (App Router) · Supabase (Postgres + Auth) · Cloudinary (images) ·
Paystack (online giving).

---

## The one rule this is built on

**Nothing the church will ever want to change lives in the code.** Not the
service times, not the pastor's name, not the colours, not a line of copy. All
of it is a row in Postgres, edited at `/admin`. The people who run this church
are not going to open a pull request to fix a typo in their address.

## What is deliberately empty

The site ships with no pastor, no address, no phone number, no service times and
no photographs, because **none of those were known when it was built** — the
Instagram account is behind a login wall and there is no other public source.

Every one of them is a checkable fact about real people and a real building, so
none was invented. A blank field is left OFF the public pages rather than printed
as an empty row, and `/admin` opens on a checklist of what is still missing.

Put another way: a made-up phone number on a church website is a person standing
outside a locked gate, and a made-up pastor is not something you can take back.

## Setting it up

### 1. Database

Open the Supabase dashboard → SQL Editor, paste all of
[`supabase/schema.sql`](supabase/schema.sql), run it. It is re-runnable, so
running it twice is a no-op rather than an error.

### 2. The first admin

Signing in and being allowed to rewrite the home page are different things, so
Supabase Auth users are **not** automatically admins.

Either way works. The dashboard is the supported route; the script is there
because Supabase's own screens are a lot of clicking for a one-off.

**All in SQL:** run [`supabase/create-admin.sql`](supabase/create-admin.sql).
It creates the account, the email identity it needs to actually sign in, and
the `admins` row, and it checks all three. **Read the warning at the top about
the password before you run it.**

**Or by hand:**

1. Authentication → Users → **Add user**, with an email and a password. Tick
   *Auto Confirm User* so they do not have to click a verification email.
2. SQL Editor — this looks the account up by email, so there is no UUID to copy
   and no chance of pasting the wrong one:

```sql
insert into admins (user_id, email, name)
select id, email, 'Church Admin'
from auth.users
where email = 'admin@tci.com'
on conflict (user_id) do nothing;
```

Check it took — if this returns no row, the email does not match a user:

```sql
select a.email, a.name from admins a;
```

They can now sign in at `/admin`.

To remove someone's access later, delete their row from `admins`. Their login
still works; they simply cannot edit anything, which is the point of the two
being separate.

### 3. Environment

Copy `.env.example` to `.env.local` and fill it in. **Read the comments in that
file before pasting anything** — the split between `NEXT_PUBLIC_*` and the rest
is the entire security model:

- `NEXT_PUBLIC_*` is compiled into the browser bundle. Public, by design.
- `SUPABASE_SERVICE_ROLE_KEY` **bypasses every security policy** and can read
  every donation and every prayer request.
- `CLOUDINARY_API_SECRET` can delete the church's whole media library.

Those two never get a `NEXT_PUBLIC_` prefix and never go in this repository.

### 4. Image uploads

Cloudinary → Settings → Upload → **Add upload preset**, set signing mode to
**Unsigned**, and put its name in `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`. An
unsigned preset is the one Cloudinary credential that is safe to publish: it can
only create, into the folder the preset pins, and it cannot read or delete.

Without it the admin still works — the image fields accept a pasted Cloudinary
id or a full URL.

### 5. Online giving

Set `PAYSTACK_SECRET_KEY`. Until it is set, the giving page says card giving is
not switched on and shows the bank transfer details instead, rather than
offering a button that fails.

Use `sk_test_...` until the church is ready to take real money.

```bash
npm install
npm run dev     # http://localhost:3000
```

## How it is put together

| Where | What |
| --- | --- |
| `supabase/schema.sql` | Tables, row level security, and the seed. **Read the security notes at the top.** |
| `src/lib/env.ts` | Every environment value, split by where it is allowed to go |
| `src/lib/supabase.ts` | Server + service-role clients. `import "server-only"` makes a leak a build error |
| `src/lib/supabase-browser.ts` | The browser client, in its own file for that reason |
| `src/lib/content.ts` | Every public read. No page writes its own query, so no page forgets to filter drafts |
| `src/lib/cloudinary.ts` | Public id → sized delivery URL; video link → embed |
| `src/components/admin/record-editor.tsx` | One editor, reused for every list |
| `src/app/api/giving/*` | Paystack: start writes a pending row first, verify is the only thing that may mark success |

### Security, in one paragraph

The browser holds the anon key and can **read** published content and **insert**
a message or prayer request — nothing else. Every write requires a signed-in user
whose id is in `admins`, enforced by Postgres policies, not by the dashboard's
own check. Donations and prayer requests are readable only by an admin. The
service key is used in exactly one place: recording a gift from a payment
callback, where no user is the author.

## Still to do

- Fill in everything `/admin` lists as missing — see above.
- Set the church's real colours in Church details; the current ones are a
  neutral default, not the church's brand.
- Paystack keys, once the church's bank account is connected.
- A receipt email after a successful gift. Nothing is sent today beyond
  Paystack's own.
