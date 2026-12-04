/* =========================================================
   MINISTRY CONFIG  —  EDIT THIS FILE ONLY
   ---------------------------------------------------------
   Everything you'll commonly change lives here. You don't need
   to touch any other code. Save the file and refresh the page.
   ========================================================= */
window.MINISTRY_CONFIG = {

  /* ---------- The church, in its own words ----------
     Taken from the Instagram bio. The hero headline itself is NOT here - it
     is `hero_title` in the database, editable in the admin - so these are the
     church's identity, not display copy pretending to be settings. */
  siteName:   "Testimony Chapel International",
  shortName:  "TCI Lagos \u2014 Iyana Ipaja",
  yearTheme:  "Our Year of Manifold Mercy",


  /* ---------- Payments (Paystack) ----------
     Paste your public key to accept real donations.
     Leave "" to stay in safe demo mode.
     paystackReady: set to true ONLY once you've pasted a real key
     above. While false, the Card/Online option is hidden site-wide
     and givers are pointed to Bank Transfer instead — see the
     PAYSTACK block inside processPayment() in main.js, which is
     commented out until this flips to true. */
  paystackPublicKey: "",            // e.g. "pk_live_xxxxxxxxxxxxxxxx"
  paystackReady: false,             // ⚠️ flip to true once the key above is live
  currency: "NGN",

  /* ---------- Bank transfer (current giving option while Paystack
     is not yet live) ----------
     Set showBank:false to hide the option. */
  showBank: true,
  bankAccount: {
    /* Supplied by the church, 4 Dec 2026. The template arrived carrying a
       DIFFERENT church's live account - Corinthians International Church,
       1028872901, UBA - plus two personal phone numbers for MoMo and Opay.
       All of that was removed before these details went in.

       Check the account NAME reads exactly as Zenith has it. The number is
       what actually routes a transfer, but a name that does not match is what
       makes a careful giver stop and ring the church to check. */
    name:   "Testimony Chapel Int'l - Iyana Ipaja",
    number: "1013504734",
    bank:   "Zenith Bank",
    momo:   "",
    opay:      "",
    opayName:  "",
    paypal: "",
    note:   "Online card payment isn't available yet \u2014 please use the account above. After your transfer, fill the form below so we can confirm it and send your receipt.",
  },  /* ---------- Where form submissions are emailed ----------
     Both the Contact form AND the Donation form send their
     details to this address.
       • formEndpoint = ""  → opens the visitor's email app
         pre-filled (works with zero setup).
       • formEndpoint = a free Formspree URL → emails are sent
         silently in the background (recommended for live use).
         Create one at https://formspree.io using the inbox below. */
  notifyEmail:  "info@testimonychapel.org",   // CHANGE THIS to an inbox the church actually reads
  formEndpoint: "",                 // e.g. "https://formspree.io/f/abcdwxyz"

  /* ---------- Pastor's photo ----------
     Two ways to set the Pastor's real picture:
       1. Save the image as  assets/img/pastor.jpg  (recommended), OR
       2. Paste a public image URL here (e.g. from your phone/cloud).
     If left "", option 1 (the local file) is used, with a placeholder
     shown until you add it. */
  pastorPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",   // STOCK PHOTO \u2014 replace with the pastor's own

  /* ---------- Hero slider images ----------
     The big banner rotates through these (use 4+). Visitors can
     click the arrows/dots to move between them. Swap for your own
     crusade / service / conference photos any time. */
  heroSlides: [
    // STOCK PHOTOGRAPHS, each checked to load. Not this church's building or
    // congregation \u2014 swap them for real pictures as soon as there are any.
    "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1800&q=80",
    "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1800&q=80",
    "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1800&q=80",
    "https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=1800&q=80",
  ],

  /* ---------- YouTube ----------
     The Pastor's channel. Used by the hero "Watch Messages"
     button, the "View all messages" link, and Watch Live. */
  youtubeChannel: "",   // ADD the church's real channel. Left blank rather than guessed.

  /* ---------- Social links (top bar + footer) ---------- */
  socials: {
    // Blank links are hidden rather than rendered as dead icons.
    facebook:  "",
    twitter:   "",
    youtube:   "",   // ADD the church's YouTube channel. @TCITV was a guess and is not theirs.
    instagram: "https://www.instagram.com/testimony_chapel_international",
  },

  /* ---------- Recent Messages / Videos ----------
     These play INSIDE the website (no leaving for YouTube).
     Source of truth is the Supabase `videos` table when configured;
     this list is the fallback / seed. To change a video, paste its
     YouTube link into `youtube` — the thumbnail is auto-generated.
     NOTE: the samples below are public worship/prayer videos so
     the site plays out of the box; replace with the Pastor's own. */
  sermons: [
    { section: "Watch Live", title: "Live Service & Broadcasts", date: "Live", mode: "inline", youtube: "https://www.youtube.com/watch?v=QM8jQHE5AAk", blurb: "Join our services live from anywhere in the world." },
    { section: "Featured", title: "TCI TV — Just Have Faith", date: "Pastoric Word", mode: "inline", youtube: "https://www.youtube.com/watch?v=rYJWRyg89wA", blurb: "This week's featured message — watch and be blessed." },
    { section: "Recent Messages", title: "I Know Who I Am", date: "Identity in Christ", mode: "inline", youtube: "https://www.youtube.com/watch?v=frtZ4XfoXxM", blurb: "Discover your true identity as a child of God." },
    { section: "Recent Messages", title: "Who Is On The Lord's Side", date: "Consecration", mode: "inline", youtube: "https://www.youtube.com/watch?v=aULdIMQn1AQ", blurb: "A call to full surrender to the Lordship of Jesus." },
    { section: "Recent Messages", title: "TobeChukwu — Praise God", date: "Thanksgiving", mode: "inline", youtube: "https://www.youtube.com/watch?v=0N8jWaBQUuA", blurb: "Lift your voice in thanksgiving to the Almighty." },
    { section: "Recent Messages", title: "The Power of Faith", date: "Faith", mode: "inline", youtube: "https://www.youtube.com/watch?v=k28qCBwww0E", blurb: "Unwavering faith unlocks the supernatural in your life." },
    { section: "Recent Messages", title: "Worship Encounter", date: "Worship", mode: "inline", youtube: "https://www.youtube.com/watch?v=eNKjlNyOFjY", blurb: "Soak in His presence and be refreshed in spirit." },
    { section: "Recent Messages", title: "A Night of Praise", date: "Praise", mode: "inline", youtube: "https://www.youtube.com/watch?v=J4vTs2py2ro", blurb: "Celebrate the goodness of God with thanksgiving." },
    { section: "Praise & Worship", title: "Way Maker — Worship", date: "Worship", mode: "inline", youtube: "https://www.youtube.com/watch?v=hWgJij1MSI4", blurb: "Enter His presence with this powerful worship." },
    { section: "Praise & Worship", title: "Way Maker (Live)", date: "Live Worship", mode: "inline", youtube: "https://www.youtube.com/watch?v=QM8jQHE5AAk", blurb: "A live worship experience — miracle worker." },
    { section: "Crusades & Conferences", title: "Crusade Highlights", date: "Crusade", mode: "link", youtube: "https://www.youtube.com/watch?v=eNKjlNyOFjY", blurb: "Highlights from our recent crusade gathering." },
  ],

  /* ---------- Watch Live / Video ----------
     Paste a specific YouTube video or live URL to EMBED it inline,
     e.g. "https://www.youtube.com/watch?v=VIDEO_ID".
     Leave liveEmbedUrl blank to show a click-to-watch poster that
     opens the channel (recommended until you pick a video). */
  liveEmbedUrl: "https://www.youtube.com/watch?v=QM8jQHE5AAk",
  livePoster:   "https://images.unsplash.com/photo-1510590337019-5ef8d3d32116?auto=format&fit=crop&w=1280&q=80",
  liveTitle:    "Watch Live & On-Demand",
  liveBlurb:    "Join our services, crusades and outreaches and broadcasts live from anywhere in the world. Be blessed, healed, and lifted in the presence of God.",

  /* ---------- Opening donation popup ----------
     A gentle giving invitation that greets visitors on arrival.
       showPopup:   true/false to enable.
       popupOnce:   true  → show once per browsing session (recommended)
                    false → show on every page load.
       popupDelay:  milliseconds to wait before showing. */
  showPopup:  true,
  popupOnce:  true,
  popupDelay: 1200,
  popupImage: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=900&q=80", // STOCK \u2014 shown in the welcome popup

  /* ---------- Partnership tiers (monthly giving) ----------
     Shown as cards in the Partnership section. Edit freely. */
  partnership: [
    { name: "Friend Partner",   amount: 25000,  perks: "Monthly newsletter & prayer covering" },
    { name: "Kingdom Partner",  amount: 50000, perks: "Everything in Friend + partner-only messages", featured: true },
    { name: "Covenant Partner", amount: 100000, perks: "Everything in Kingdom + quarterly impact report" },
  ],

  /* ---------- Supabase backend (optional) ----------
     Enables member login/sign-up and saves Contact + Donation
     submissions to your database. Leave blank to keep the site
     fully static (forms still email as before).
       1. Create a free project at https://supabase.com
       2. Settings → API → copy the Project URL and the anon public key
       3. Paste them below, then run the SQL from the README to create
          the `contacts` and `donations` tables.  */
  supabaseUrl:     "https://fuiwfqljdmblpzncmjfh.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1aXdmcWxqZG1ibHB6bmNtamZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDk4MzcsImV4cCI6MjExMTg4NTgzN30.9pb7vD5cAkS3qDI5aDbGQqQQWRVnSLO2ApzY8ke7qrY",

  /* ---------- Testimonies (fallback; managed in the admin) ---------- */
  testimonials: [
    { quote: "After years of waiting, God blessed my family with a child following the prayer prayer. I am forever grateful to this ministry.", name: "Grace A.", location: "Lagos, Nigeria", photo: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=150&q=80" },
    { quote: "I was at the lowest point of my life when I joined a service online. The Word restored my hope and I found a new job within weeks.", name: "Daniel O.", location: "Abuja, Nigeria", photo: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=150&q=80" },
    { quote: "The medical outreach saved my mother's life. This ministry truly cares for people beyond the pulpit. God bless the Pastor.", name: "Mary E.", location: "Accra, Ghana", photo: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=150&q=80" },
  ],

  /* ---------- Contact details ----------
     These also feed the footer and WhatsApp button.
     Use full international format (no +, no spaces) for whatsapp. */
  contact: {
    /* From the church's Instagram bio. Aboru/Peace Estate sits in the Iyana
       Ipaja area of Alimosho, Lagos, so the fuller form is written out - a
       visitor typing this into Maps needs the city, and the bio assumes you
       already know it.

       The WhatsApp number is the church's own, given 4 Dec 2026. It is stored
       as digits with no plus and no spaces because wa.me takes it that way;
       main.js strips anything else, but storing it clean means the link works
       even where it is used raw. */
    address:  "24 Wale Famutimi Street, Peace Estate, Aboru, Iyana Ipaja, Lagos",
    email:    "info@testimonychapel.org",
    phone:    "+234 806 006 4106",
    whatsapp: "2348060064106",
  },
};
