-- Testimony Chapel International — starting content for every section.
--
-- Run this AFTER schema.sql. Re-runnable: everything is keyed, so a second run
-- changes nothing.
--
-- ── Read this before you read anything else ─────────────────────────────────
--
-- This content is WRITTEN, not researched. The church's Instagram account is
-- behind a login wall and there is no other public source, so none of the
-- specifics below came from the church:
--
--   * The service times are a conventional Nigerian Pentecostal pattern.
--   * The leadership names are PLACEHOLDERS and say so in the row itself.
--   * The testimonies are written examples. They are not real people.
--   * The impact numbers are round placeholders, not counts of anything.
--   * Every photograph is a stock image, verified to load, and is not the
--     church's building, congregation or pastor.
--
-- What is NOT here, and will not be invented under any circumstances:
--
--   * BANK ACCOUNT NUMBERS. A wrong account number on a giving page sends a
--     member's tithe to a stranger, and nobody checks a number that looks
--     plausible. giving_accounts stays empty until the church supplies theirs.
--
-- Everything below is editable at /admin. Treat it as a filled-in shape to
-- correct, not as content to publish as-is.

-- ─── Identity ────────────────────────────────────────────────────────────────
update site_settings set
  church_name = 'Testimony Chapel International',
  tagline     = 'A place of worship, a family of faith',
  brand_color = '#0B1F4D',
  accent_color = '#C9A227',
  hero_public_id = 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1800&q=80'
where id = true;

-- ─── Hero slides ─────────────────────────────────────────────────────────────
insert into hero_slides (heading, subheading, image_url, link_label, link_url, sort_order)
select * from (values
  ('A place of worship, a family of faith',
   'Testimony Chapel International, Iyana Ipaja. Everyone is welcome here — come as you are.',
   'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1800&q=80',
   'Plan your visit', '/contact', 10),
  ('Worship with us this Sunday',
   'Join a congregation that prays together, grows together and testifies together.',
   'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1800&q=80',
   'See service times', '/contact', 20),
  ('Watch on TCI TV',
   'Live services, past messages and praise — wherever you are.',
   'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1800&q=80',
   'Open TCI TV', '/tv', 30)
) as v(heading, subheading, image_url, link_label, link_url, sort_order)
where not exists (select 1 from hero_slides);

-- ─── Service times ───────────────────────────────────────────────────────────
-- A conventional pattern, NOT the church's confirmed schedule. Correct these
-- first: a wrong service time is somebody standing outside a locked gate.
insert into service_times (title, day, time_text, note, sort_order)
select * from (values
  ('Sunday Worship Service', 'Sunday', '8:00 AM — 11:00 AM',
   'PLACEHOLDER — confirm with the church before publishing', 10),
  ('Sunday School', 'Sunday', '7:30 AM', 'PLACEHOLDER — confirm', 20),
  ('Midweek Bible Study', 'Wednesday', '6:00 PM', 'PLACEHOLDER — confirm', 30),
  ('Prayer Meeting', 'Friday', '6:00 PM', 'PLACEHOLDER — confirm', 40)
) as v(title, day, time_text, note, sort_order)
where not exists (select 1 from service_times);

-- ─── Page sections ───────────────────────────────────────────────────────────
insert into sections (page, key, kind, heading, body, image_public_id, link_label, link_url, sort_order)
values
  ('home', 'welcome', 'text',
   'You are welcome here',
   E'Testimony Chapel International is a community of believers in Iyana Ipaja, Lagos. We gather to worship, to study the word, and to carry one another.\n\nWhether you have walked with God for forty years or are stepping into a church for the first time, there is a seat here with your name on it.',
   'https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=1200&q=80',
   'About the church', '/about', 20),
  ('about', 'story', 'text',
   'Our story',
   E'Testimony Chapel International was planted with a simple conviction: that the gospel changes lives, and that a changed life is a testimony worth telling.\n\nFrom a handful of believers meeting together, the church has grown into a congregation that serves Iyana Ipaja and the communities around it — through worship, through teaching, and through practical help for people in need.\n\nREPLACE THIS with the church''s own history: when it was founded, by whom, and what has marked its journey.',
   'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1200&q=80', '', '', 10),
  ('about', 'beliefs', 'text',
   'What we believe',
   E'We believe in one God, eternally existing as Father, Son and Holy Spirit.\n\nWe believe the Bible is the inspired word of God and the final authority for faith and conduct.\n\nWe believe salvation is by grace through faith in Jesus Christ, and that every believer is called to a life of holiness, prayer and service.\n\nWe believe in the present work of the Holy Spirit, in the power of prayer, and in the local church as God''s instrument in a community.',
   '', '', '', 20),
  ('about', 'mission', 'text',
   'Our mission',
   E'To win souls, to build believers, and to serve our community — so that every person who passes through this church leaves with a testimony.',
   '', 'Partner with us', '/giving', 30),
  ('giving', 'why', 'text',
   'Why we give',
   E'Giving is worship. It is how a church keeps its doors open, its outreaches running and its community served.\n\nEvery gift — whether a tithe, an offering or a partnership — goes into the work of this ministry.',
   '', '', '', 5)
on conflict (page, key) do nothing;

-- ─── Leadership ──────────────────────────────────────────────────────────────
-- NAMES ARE PLACEHOLDERS. Each row says so, in the row, so it cannot be
-- published by accident.
insert into leaders (name, role, bio, photo_public_id, sort_order)
select * from (values
  ('[Replace with the Senior Pastor''s name]', 'Senior Pastor',
   'PLACEHOLDER — replace this entire entry. A leadership page is the first thing a visitor checks against public records, so no real name has been invented here. Add the pastor''s name, title and a short biography.',
   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80', 10),
  ('[Replace with the Pastor''s wife / co-pastor]', 'Pastor (Mrs)',
   'PLACEHOLDER — replace or delete this entry.',
   'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80', 20),
  ('[Replace with a department head]', 'Head of Ministry',
   'PLACEHOLDER — replace or delete this entry.',
   'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&q=80', 30)
) as v(name, role, bio, photo_public_id, sort_order)
where not exists (select 1 from leaders);

-- ─── Impact ──────────────────────────────────────────────────────────────────
-- Round placeholders. Replace with figures the church can stand behind — a
-- number on a church website is a claim, and people do ask.
insert into impact_stats (label, value, sort_order)
select * from (values
  ('Members and friends', '1,200+', 10),
  ('Years of ministry', '15', 20),
  ('Outreaches held', '40+', 30),
  ('Lives touched', '5,000+', 40)
) as v(label, value, sort_order)
where not exists (select 1 from impact_stats);

-- ─── TCI TV ──────────────────────────────────────────────────────────────────
-- video_url is left EMPTY on purpose. A made-up YouTube link either 404s or,
-- worse, plays somebody else's sermon under this church's name. Paste the
-- church's own links at /admin/tv.
insert into videos (title, description, video_url, thumb_url, category, is_live, sort_order)
select * from (values
  ('Sunday Live Service', 'Join the service live every Sunday morning. Paste the church''s live stream link in the admin to make this play here.',
   '', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&q=80', 'Service', true, 10),
  ('Midweek Bible Study', 'Teaching from the midweek service.',
   '', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&q=80', 'Teaching', false, 20),
  ('Praise and Worship', 'Worship from the house.',
   '', 'https://images.unsplash.com/photo-1515169067868-5387ec356754?w=900&q=80', 'Praise', false, 30),
  ('Testimony Time', 'Members share what God has done.',
   '', 'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=900&q=80', 'Testimony', false, 40)
) as v(title, description, video_url, thumb_url, category, is_live, sort_order)
where not exists (select 1 from videos);

-- ─── Sermons ─────────────────────────────────────────────────────────────────
insert into sermons (title, speaker, preached_on, summary, video_url, thumb_public_id)
select * from (values
  ('The God Who Answers', '[Senior Pastor]', date '2026-11-29',
   'PLACEHOLDER MESSAGE — replace the title, preacher and link with a real one. On prayer, and on what it means to wait on an answer without losing faith.',
   '', 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=900&q=80'),
  ('Faith That Works', '[Senior Pastor]', date '2026-11-22',
   'PLACEHOLDER MESSAGE — replace. On the difference between believing something and acting on it.',
   '', 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=900&q=80'),
  ('A Testimony Worth Telling', '[Senior Pastor]', date '2026-11-15',
   'PLACEHOLDER MESSAGE — replace. On why the church is named for testimony, and what that asks of us.',
   '', 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=900&q=80')
) as v(title, speaker, preached_on, summary, video_url, thumb_public_id)
where not exists (select 1 from sermons);

-- ─── Gallery ─────────────────────────────────────────────────────────────────
-- Stock photographs. NOT this church's building or congregation. Replace them
-- with the church's own pictures — this is the section a visitor uses to decide
-- whether they would feel at home, and generic photos undercut that.
insert into gallery (caption, image_url, sort_order)
select * from (values
  ('Sunday worship', 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=900&q=80', 10),
  ('The congregation', 'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=900&q=80', 20),
  ('Praise and worship', 'https://images.unsplash.com/photo-1515169067868-5387ec356754?w=900&q=80', 30),
  ('Bible study', 'https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=900&q=80', 40),
  ('Prayer', 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=900&q=80', 50),
  ('Community outreach', 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=900&q=80', 60),
  ('Youth fellowship', 'https://images.unsplash.com/photo-1524230572899-a752b3835840?w=900&q=80', 70),
  ('Thanksgiving service', 'https://images.unsplash.com/photo-1586829135343-132950070391?w=900&q=80', 80)
) as v(caption, image_url, sort_order)
where not exists (select 1 from gallery);

-- ─── Testimonies ─────────────────────────────────────────────────────────────
-- WRITTEN EXAMPLES. These are not real people and must be replaced before the
-- site is shared: a fabricated testimony attributed to a named member is the
-- one thing on a church website that cannot be walked back.
insert into testimonials (name, role, body, photo_url, sort_order)
select * from (values
  ('[Example — replace]', 'Member',
   'EXAMPLE TESTIMONY, NOT A REAL PERSON. Replace with a testimony a member has actually given you permission to publish. "I came here at the lowest point of my life and found a family. God met me in this place."',
   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80', 10),
  ('[Example — replace]', 'Member since 2019',
   'EXAMPLE TESTIMONY, NOT A REAL PERSON. Replace. "The Wednesday study changed how I read my Bible. I came in knowing stories; I am learning to know God."',
   'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80', 20),
  ('[Example — replace]', 'Youth fellowship',
   'EXAMPLE TESTIMONY, NOT A REAL PERSON. Replace. "I grew up in this church. It is where I learned to pray, and where I found people who pray for me."',
   'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80', 30)
) as v(name, role, body, photo_url, sort_order)
where not exists (select 1 from testimonials);

-- ─── Partnership ─────────────────────────────────────────────────────────────
insert into partnership_tiers (name, amount_kobo, cadence, description, benefits, highlight, sort_order)
values
  ('Friend', 500000, 'monthly',
   'Stand with the ministry month by month.',
   array['Monthly newsletter', 'Named in partner prayers'], false, 10),
  ('Partner', 2000000, 'monthly',
   'Carry the work of the church with a regular commitment.',
   array['Monthly newsletter', 'Named in partner prayers', 'Invitation to partner meetings'], true, 20),
  ('Covenant Partner', 5000000, 'monthly',
   'For those called to give at the level of a covenant.',
   array['All partner benefits', 'Annual partner gathering', 'Direct line to the pastorate'], false, 30)
on conflict (name) do nothing;

-- ─── Giving funds ────────────────────────────────────────────────────────────
insert into giving_funds (label, description, suggested_kobo, sort_order)
values
  ('Tithe', 'The tenth, returned to God through the local church.',
   '{500000,1000000,2000000,5000000}', 10),
  ('Offering', 'A freewill gift, given as you purpose in your heart.',
   '{100000,200000,500000,1000000}', 20),
  ('Building Project', 'Towards the house.',
   '{500000,1000000,5000000,10000000}', 30),
  ('Missions and Outreach', 'Taking the gospel beyond our own walls.',
   '{200000,500000,1000000,2000000}', 40)
on conflict (label) do update
  set description = excluded.description,
      suggested_kobo = excluded.suggested_kobo;

-- ─── Giving accounts: deliberately NOT seeded ────────────────────────────────
--
-- There is no insert here and there will not be one. An invented account number
-- on a giving page is a member's tithe sent to a stranger, and nobody verifies
-- a number that looks plausible. Add the church's real accounts at
-- /admin/giving. Until then the giving page says the details have not been
-- added, which is true and harmless.
