# Testimony Chapel International — TCI TV

The church's website, built on the structure of the earlier ministry site
(`bizspecorg-max/Church-Website`), rebranded to TCI and pointed at this
church's own Supabase project.

**HTML + Tailwind (CDN) + vanilla JavaScript.** No build step. Open
`index.html`, or deploy the folder to any static host.

| Page | What it is |
| --- | --- |
| `index.html` | The site. Eleven sections: hero slider, about, Watch Live, featured video, the Pastor, impact counters, gallery, messages, giving, testimonies, contact |
| `admin.html` | Edit every piece of text, every image, videos, testimonies and giving details |
| `member.html` | Partner sign-in, renewal and giving history |
| `assets/js/config.js` | Branding, content and keys. **Start here.** |

## ⚠️ Read this before the site goes anywhere

The template arrived carrying another church's live details. Those have been
removed, but the placeholders left in their place must be filled in:

**1. Bank account.** `assets/js/config.js` → `bankAccount` reads
`ADD THE CHURCH ACCOUNT NUMBER`. The template contained a real account —
Corinthians International Church, 1028872901 — plus two personal phone numbers
for MoMo and Opay registered to a named individual. All removed.

> Do not guess at an account number. A wrong one sends a member's tithe to a
> stranger, and nobody checks digits that look plausible.

**2. Address, phone and WhatsApp** are blank. The WhatsApp number in the
template belonged to its author.

**3. Every photograph is stock.** Checked to load, but none of them is this
church's building, congregation or pastor.

**4. Every video is a public worship video** that came with the template, so the
cards play out of the box. They are not this church's messages.

**5. The logo** is a drawn `TCI` monogram (`assets/img/tci-mark.svg`), not the
church's real logo.

**6. `notifyEmail`** must be changed to an inbox the church actually reads.

## Setting it up

1. **Database.** Supabase → SQL Editor → run `supabase/schema.sql`, then
   `supabase/seed-content.sql`.
2. **Admin login.** Run `supabase/create-admin.sql` (creates `admin@tci.com`),
   then sign in at `/admin.html`.
3. **Giving.** Fill in `bankAccount`. For cards, add `paystackPublicKey` and
   flip `paystackReady` to `true`.

The Supabase URL and anon key for this project are already in `config.js`. The
anon key is public by design — what it may do is decided by the row level
security policies in `supabase/schema.sql`.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploying

`vercel.json` sets `"framework": null` — this is a **static site**, not a
Next.js app. The repository was a Next.js app once, and the Vercel project was
created from it, so its Framework Preset stayed pinned to Next.js and the build
failed with `NEXT_NO_VERSION`: Vercel looking for a `next` version in a project
that has no `package.json` at all.

`buildCommand` and `installCommand` are empty **strings** on purpose. An empty
string overrides the inherited `next build`; omitting the field would leave it
in place. `outputDirectory` is `.` because `index.html` sits at the repository
root.

If a deploy still reports `NEXT_NO_VERSION`, the project-level setting is
winning over this file. Fix it in the dashboard:

**Settings → Build & Deployment → Framework Preset → `Other`**, and check that
**Root Directory** is blank or `./`.

> Note: `vercel.json` does **not** accept `//` keys as comments — the schema
> rejects any additional property and the deploy fails with
> *"should NOT have additional property `//`"*. That is why this explanation is
> here and not in the file.

### Environment variables

None are needed. A static site has no server to read them. Supabase is
configured in `assets/js/config.js` with the anon key, which is public by
design. The service-role key, the Cloudinary API secret and any Paystack secret
key have no safe home in this project and should not be set anywhere.
