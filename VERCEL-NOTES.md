# Why this app runs in Frankfurt

`vercel.json` pins the serverless functions to `fra1`.

## The measurement

The home page was answering in **2.4 seconds** to first byte. It is not a slow
page — it is a page in the wrong place.

Every route here is dynamically rendered. That is not a choice: reading the
session cookie through `serverClient()` opts a route out of static rendering, so
`export const revalidate = 60` never takes effect and **every visitor triggers
live database queries**. The home page makes twelve of them.

The Supabase project is in **eu-central-1 (Frankfurt)**. Vercel was building and
running the functions in **iad1 (Washington DC)**. So each of those twelve
queries crossed the Atlantic and came back, on every single page view.

Pinning the functions to `fra1` puts them beside the database. The twelve round
trips become local ones.

## It is also closer to the congregation

Lagos to Frankfurt is roughly 4,800km; Lagos to Washington is roughly 8,900km,
and the routing is usually worse than the distance suggests. For a church in
Iyana Ipaja, Frankfurt is the better edge on both counts.

## If the Supabase project ever moves

Change `regions` to match it. The rule is simply that the functions and the
database belong in the same place; which place matters far less than the fact
that it is one place.

## What this does NOT fix

Twelve queries per page view is still twelve queries. The honest fix is to stop
rendering dynamically on pages that have no session to read — the public pages
do not need the cookie at all, and a separate anon-only client for them would
let `revalidate` work and serve most visitors from cache. That is a real change
rather than a config line, and it has not been made yet.
