# Terrain — handover for Claude Code

This file is read automatically when Claude Code opens the repo. It is the
working memory of the project: what it is, how it is built, what has been
decided, and what is still open. Keep it current — update it in the same
commit as any change that alters something written here.

**This repository is public.** Nothing secret goes in this file, in code, or
in commit messages. See [Security](#security--this-repo-is-public).

---

## Read this first

1. **One file.** The whole app is `index.html` (~3.6 MB). No build step, no
   framework, no bundler. Two `<script>` blocks (and a five-line one in the head that loads the web fonts except on a
   neighbour's `#connect=` page, v10.43). Edit it in place. The one
   exception is data: the Idea Library's `ideas/` is **generated** from
   `tools/ideas-src/` by `tools/build-ideas.mjs` — never edit `ideas/` by hand
   (see [Adding or changing ideas](#adding-or-changing-ideas)).
2. **Deploy = commit to `main`.** Netlify is wired to this repo and publishes
   every push in about a minute. There is no separate server to upgrade.
3. **Run the tests before and after every change:** `npm install` once, then
   `npm test`. 131 suites, 9,759 assertions, all green at v10.45.0 (5 Oct 2026: the Community Survey says what the neighborhood needs, and its review round; v10.44.1 had 123 · 9,403; v10.44: Make the Case for a project or purchase, "Find prices", Learn from other conferences, the Sabbath leftovers; before it v10.43: ongoing · series · one-day events, the follow-up plan, connection cards, "What's next" and "Your path"; about 20 minutes).
4. **Every version change updates six stamps** — see [Versioning](#versioning).
   The app warns in the console at boot if they disagree.
5. **Where the work files are** (6 Oct 2026: his Downloads was filed onto his external drive, on purpose). Every
   `~/Downloads/Terrain-work/vNN` and `~/Downloads/Terrain-vX-samples` named below now lives on the T7 drive:
   `/Volumes/T7/Ministry Files/1 Apps/Terrain/` (`Work files/Terrain-work/vNN`; the newest samples in `Current`, older ones in
   `Older versions`). The active work folder is on the Mac, so it works with the drive unplugged: `~/Ministry Work/Terrain-work`
   (v72, v73, and `h/cdp.mjs`, the headless Chrome helper). Keep `~/Downloads` empty.
6. **The pastor is not a developer.** He tests on the live site, often on his
   phone, and reports by screenshot and voice-to-text (expect typos). Verify
   against the live site and the repo, not against his description alone.

---

## Who and what

**Pastor Joshua Mura** — Seventh-day Adventist, two-church district in
Pennsylvania (Bucks County SDA, Warminster; Fairview Village SDA). Brand:
*Joshua Mura*. Company name for the eventual product: **Mura Works**
(muraworks.com, registered at Porkbun).

**Terrain** (this repo, live at **terrain.church** since v10.59.0; **pastorshub.org** keeps serving it and moves each device's saved work over) is a ministry-planning tool
for pastors. A pastor types a church address; Terrain reads the U.S. Census
for the tract, town and county, explains the neighborhood in plain English,
takes an honest inventory of what the church can field, and matches ministries
to both — checked against real volunteers, hours, rooms and money.

Six tools on the hub (the fifth, **Learn from other conferences**, since v10.44.0, 2 Oct 2026; the sixth, **Compare your churches**, since v10.57.0; since v10.59.2 the second row reads Evangelism Planner · Learn from other conferences · Compare your churches):

| Tool | What it does | Tier |
|---|---|---|
| **Community Survey** | Census report + the action plan (where to look, community resources, church profile, mobilization, ministries) | survey free · plan full |
| **Spiritual Gifts** | Members take a 105-statement assessment plus 12 heart questions via a short link or QR code; results come back to the pastor through `gifts.mjs` (a result refused for now waits on the member's phone and goes by itself, v10.85.0); members get a report tied to the Community Survey, as a PDF and by email; the nominating committee's file (PDF + spreadsheet), shared read-only with named administrators who confirm their email (v10.85.0) | your own report free · the church full (v10.72.0) |
| **Make the Case** | Turns the findings into a proposal for a named board or ministry; since v10.44, also for **a project or purchase** (sound, a camera, a roof, a van…: three options, how we'll pay without tithe, who decides) | full |
| **Evangelism Planner** | 18-month countdown to opening night, with a benchmark per phase | full |
| **Learn from other conferences** | What each US conference's published calendar holds, side by side (the past 12 months), and the year ahead for his conference, union, the NAD and the world church (next 12 months, for planning); since v10.58.0, at its foot, Resources for your church (money, free materials, training) and Ministries that come to your church | full |
| **Compare your churches** | (v10.57.0) A pastor's churches side by side: their neighborhoods, "Your church", Spiritual Gifts and plans, and what stands out; the header's church button switches between them. (v10.60.0) At its foot, **Digital footprint**: every church of his conference online (website, the pastor's name, Google's listing, Facebook and Instagram lightly, YouTube, a way in), his first, who needs help most, how to fix it, and a report for his communication team | full |

**Mission, in his words:** everything points to Christ; features are frames,
the gospel is the picture. Neighbours are neighbours, never targets.

---

## The repo & deploy

```
index.html                     the entire app
netlify/functions/census.mjs   Census API proxy + conference access-code gate
netlify/functions/advise.mjs   the model behind the prose plan, new ministry ideas and "More ideas for {town}" (advise-2.4; never called "AI" on screen;
                               v10.44: advise-2.3 the Sabbath guideline in its prompts, advise-2.4 modes `prices` / `prices-status` for "Find prices")
netlify/functions/advise-prices.mjs  (v10.44, prices-1.0) the background worker behind "Find prices" (Make the Case · a project or purchase): web search
                               and web fetch, three options recorded by a strict tool, every link cleaned; Netlify Blobs store `terrain-prices`
netlify/functions/prices-sweep.mjs   (v10.44, prices-sweep-1.0) daily purge of price-search jobs (7 days) and their counters (2 days)
netlify/functions/advise-needs.mjs   (v10.53.0, needs-1.0) the background worker behind the Community Survey's needs list made by Claude: web search
                               and web fetch, one strict tool (record_needs), every number checked against the Census figures sent, every link
                               the search's own; Netlify Blobs store `terrain-needs` (jobs j/, the place's kept list n/<hash>/<lang>, counters c/)
netlify/functions/needs-sweep.mjs    (v10.53.0; needs-sweep-1.3 since v10.94.0: terrain-history too, a place's history after a year) daily purge of three stores (terrain-needs, terrain-ideas,
                               terrain-case): jobs after 7 days, counters after 2, kept lists, idea sets and words after 60; never the pool (p/)
netlify/functions/advise-ideas.mjs   (v10.55.0, ideas-1.1 since v10.56.0) the background worker behind the work for each need (eighteen, six
                               a size) and, since v10.56.0, Make the Case's step 2 for one group (twelve, four a size): web search and fetch,
                               through the library's own checker; store `terrain-ideas` (j/, i/, c/, p/ the pool)
netlify/functions/advise-case.mjs    (v10.56.0, case-1.0) the background worker behind the proposal's words: one request, no web, the strict
                               tool record_words (headlines, what to say, questions), `cleanWords`; store `terrain-case` (j/, w/ kept words, c/)
netlify/functions/advise-history.mjs (v10.94.0; history-1.1 v10.95.0: also ONE church's history, the strict tool record_church, `cleanChurch`)
                               the background worker behind the Community Survey's Local history: web search and fetch,
                               the strict tool record_history (kind, year, title, what, why it matters here, the pages), `cleanHistory` (a true year,
                               clean words, only pages the search returned); in: the town's, county's and state's names only; store `terrain-history`
                               (j/ jobs, h/<place>/<lang> a place's history kept a year for every registered pastor of it, c/ counters)
netlify/functions/account.mjs        (v10.54.0; account-1.1 v10.72.0: fullFor, the day's allowance of Claude studies on a plan; v10.85.0: still
                               account-1.1, it exports signInOn and emailOfSession for committee.mjs) accounts and plans: GET (sign-in settings, billing on/off, test or live, the
                               two prices read from Stripe), POST op session (Firebase's ID token checked here: Google's keys, RS256, the
                               project, email verified → Terrain's own 30-day session) / plan / checkout (Stripe Checkout, 14 days free the
                               first time, card at sign-up) / portal (Stripe's Customer Portal); Netlify Blobs store `terrain-accounts`
netlify/functions/stripe-webhook.mjs (v10.54.0, stripe-webhook-1.0) Stripe's word on a plan: the signature checked (5 minutes), each event
                               once (e/<event>), checkout completed links the customer, subscription created/updated/deleted sets the plan
netlify/functions/account-sweep.mjs  (v10.54.0; account-sweep-1.1 v10.72.0) daily: events after 30 days, counters and a plan's day of studies (t/) after 2 (never an account)
netlify/functions/places.mjs         (v10.69.0, places-1.0) the church box's suggestions: the conference's Adventist directory (Digital footprint's findings), then
                               Google's place search (Autocomplete, Place Details), for registered pastors; AC_MONTH_MAX / PD_MONTH_MAX
netlify/functions/resources.mjs      (v10.79.0, resources-1.0) Community resources found nearby: Google's place search (Places API (New), Text Search, the
                               Enterprise fields: phone, website, hours) for a card's kind of place round the church's point rounded to about a kilometre,
                               closest first within 15 miles, 15 at most; kept 30 days a card, point and language (`terrain-resources`, k/); RESOURCES_MONTH_MAX;
                               (v10.87.1, resources-1.1) op `worship`: Churches nearby's fallback when every OpenStreetMap server fails (Nearby Search (New),
                               the Pro fields: places of worship, the 20 nearest within 4 km of the rounded point; kept 30 days, w/; WORSHIP_MONTH_MAX)
netlify/functions/calendar.mjs       (v10.81.0; calendar-1.1 v10.99.0: op feed, the community page) the Church Calendar shared with the church: POST put (a new link with the registration
                               token: an id and a key given once, only its hash kept; or new contents with the key; the answer names `pub`, the community
                               page's own id) / delete; GET ?id= the members' page's JSON, ?id=&f=ics the subscription for Google, Apple, Outlook; (v10.99.0)
                               GET ?p=<PUB> and ?p=&f=ics the Everyone events only (v:1), never the members' id; POST op feed {url,tz} (the registration token): a
                               town's .ics read here (https, port 443, a name never a bare address, no private address at connection or at any of 3 redirects,
                               8 s, 3 MB, 600 events; 40 an hour a registration, 3,000 a day; a read kept 6 hours; the address never logged), a web page
                               answers 422 not-ics with the calendar links found on it; store `terrain-calendar` (c/<ID>, u/<PUB>, k/ creates a day,
                               p/ updates an hour, x/ town calendars read, f/ an hour's, g/ a day's)
netlify/functions/calendar-sweep.mjs (v10.81.0; calendar-sweep-1.1 v10.99.0) monthly: a shared calendar not updated for 400 days (and its u/<PUB>), the town
                               calendars read (x/) and every counter after 2 days
netlify/functions/picture.mjs        (v10.84.0, picture-1.0) Promote's picture: GET (picture on/off, titleCheck, the shapes, kinds and scenes; never a key),
                               POST op make (the registration token; once payments are on, the full version; the limits; the job; wakes the worker) /
                               status / get (the job's key); THE PICTURE TEMPLATES (the one marked place: SHAPES, STYLE, CALM, SCENES, the lettering);
                               store `terrain-picture` (j/ jobs, i/ the paintings two days, c/ the counts)
netlify/functions/picture-make.mjs   (v10.84.0, picture-make-1.0) the background worker: paints with OpenAI's Images API (gpt-image-2.6-flare), the title
                               read back by claude-haiku-5-5, painted once more on a mismatch, then bare (Terrain sets the title)
netlify/functions/picture-sweep.mjs  (v10.84.0, picture-sweep-1.0) daily: jobs and paintings after two days, the day's counts after two, the month's after two months
netlify/functions/committee.mjs      (v10.85.0, committee-1.0; committee-1.1 v10.97.0: y, w, sv kept) the nominating committee's file, shared read-only: POST put (a new link with the
                               registration token: an id, a key and a read token given once, only their hashes kept; at most 12 emails, kept
                               only as a keyed hash; 5 new links a day a registration; 120 days, renew) / status (who confirmed, when) / stop /
                               open (registration + Terrain's own sign-in session, x-terrain-session; the session's confirmed email must be on
                               his list: 401 noreg, 401 signin, 404 gone, 403 not-listed); GET says `auth` (sign-in set up); store `terrain-committee`
netlify/functions/committee-sweep.mjs (v10.85.0, committee-sweep-1.0) daily: a link past its 120 days, and the counters after 2 days
netlify/functions/guest-pass.mjs     (v10.62.2, guest-pass-1.2 since v10.70.0) the lock behind every Claude feature: the passphrase, a tester code he made
                               in Terrain (t/<sha256> in terrain-registrations, kept by the first registration that uses it), or a guest code
                               (TERRAIN_AI_GUESTS) on its own registration; advise.mjs and digital.mjs import `passCheck`; its own GET says only `{ok, fn}`
netlify/functions/digital.mjs        (v10.60.0; digital-1.1 v10.60.1; digital-1.2 v10.62.0: ops review / review-status; digital-1.3 v10.72.0: the full version asked for; digital-1.4 v10.83.1: every conference; digital-1.5 v10.96.0: op points, below) Digital footprint for registered pastors (the registration token, as census/gifts):
                               GET ?conf= the findings (or the reading's progress), POST op read (queue a reading) / again (one church, 3 a
                               registration a day); DIGITAL_CONFS says which conferences may be read (default "*", every conference, since digital-1.4,
                               v10.83.1; it was Pennsylvania; an explicit list still decides); `warm()` (v10.60.1)
                               starts a conference's reading when one of its pastors registers or signs in (register.mjs);
                               (v10.96.0) POST op points: the conference's churches with their map points, each address placed by the Census
                               Bureau's batch geocoder (the address only, never a name; 150 a call, kept at p/<slug> with the reading's date,
                               a failed batch tried again after 6 hours), for Churches nearby at every reach
netlify/functions/digital-read.mjs   (v10.60.0; digital-read-1.1 v10.61.0: dates, the pastor's photo, speed; digital-read-1.2 v10.62.0: the whole site, below) the background reader: the official list (eAdventist, one page each 3 s), each
                               church's website as a visitor reads it (TerrainBot, robots.txt obeyed, the words inside a template's scripts), YouTube's
                               feed, Google's listing (Places API (New), GOOGLE_PLACES_KEY), one search (BRAVE_SEARCH_KEY, when set); Facebook never
                               read; under 13 minutes a run, then it wakes itself; store `terrain-digital` (c/ findings, j/ job, e/ entries, r/ readings)
netlify/functions/digital-sweep.mjs  (v10.60.0; digital-sweep-1.1 since v10.62.0) monthly (the 1st): conferences opened in 60 days read again; unopened in 180
                               forgotten (with their texts x/ and kept reviews v/); the review's jobs q/ after 7 days, locks l/ after a day, day counters after 2
netlify/functions/digital-review.mjs (v10.62.0, review-1.0) the background worker behind Digital footprint's in-depth review: one request, no web, the pages'
                               texts and up to six home-page pictures (image URLs), the strict tool record_review, `cleanReview` (every quote on the pages,
                               every number in the input, no name not in the input, no other church, no "AI"); woken by digital.mjs (op review)
manifest.webmanifest           (v10.68.0) the name and icons a phone or computer gives Terrain when it is added (must be in the site's copy)
icons/, favicon.ico, apple-touch-icon.png  (v10.68.0) the app icon's files, DRAWN by tools/icons/make-icons.mjs from tools/icons/*.svg (in the copy)
PRODUCT-SETUP.md               (v10.54.0) his click-by-click setup: Stripe (test mode), Firebase sign-in, Netlify, the test run
privacy.html                   (v10.62.1) the privacy policy, served at terrain.church/privacy (English and Spanish; must be in the site's copy)
terms.html, refunds.html, about.html  (v10.62.1) the terms of service, the refund policy, About Terrain and its plans (/terms, /refunds, /about; in the copy)
AUDIT.md                       (v10.61.1) the checklist every full audit follows (set up, measured, read by eye, solid, fix and prove, report)
ideas/                         the Idea Library as the page loads it: index.json, words.json, <theme>.json, needs.json, seasons.json (v10.80.0) (GENERATED, never edit)
tools/build-ideas.mjs          packs tools/ideas-src into ideas/ after the writers' validator passes (see "Adding or changing ideas")
conferences/                   (v10.44) "Learn from other conferences" as the page loads it: index.json (the chooser and every comparison, 50
                               conferences), ahead.json (NAD, world church, each union), c/<slug>.json (one conference's examples, initiatives,
                               sources, its year ahead), resources.json (v10.58.0: the resources box and the ministries; v10.83.0: `deals`, Discounts and free tools, from src/deals.json). GENERATED by tools/conferences/build.mjs: never edit by hand; must be in the site's copy
tools/conferences/             its builders (year-ahead.mjs, profiles.mjs, pack.mjs, window.mjs, sorting.mjs (v10.86.0: the one sorting rule
                               and CATEGORY-REVIEW.txt); build.mjs runs them), src/ (the gathered calendars, look-ahead files, statistics,
                               registry, initiatives, emphases.json (v10.86.0: OneVoice27 by conference, from its own pages); config.json = the
                               check date; through.json), feed.mjs + ics.cjs (Chesapeake's .ics → src/feeds), MATCH-REVIEW.txt,
                               CATEGORY-REVIEW.txt (v10.86.0: every event moved, kept with its reason, counted once a place, or taken in
                               from the look-ahead), README.md (the monthly refresh; "Sorting an event", "Counting")
tools/us-map/                  (v10.88.0) make-map.mjs: draws the first page's map (USMAP in index.html) from the official outlines; its head says
                               which files it reads and where they come from (none kept in the repo)
tools/ideas-src/               the library's SOURCE: themes/<theme>.json (the ideas, EN + ES), themes.json (57 themes, synonyms),
                               reach.json (in / out / both for the 2,249 ideas written before `reach` existed),
                               cadence.json (v10.43: ongoing / event / series-N for every idea), seasons.json (v10.80.0: the 27 holidays and seasons, their dates and ideas), next.json (an event's or series' two ongoing next steps),
                               nocard.json (68 ideas whose own words promise no names: no follow-up plan, no card),
                               vocab.json, validate.mjs, selftest.mjs, examples.json, SCHEMA.md (fields, search), WRITERS.md (quality bar)
netlify/functions/gifts.mjs    Spiritual Gifts results server + email (gifts-1.6, v10.97.0: `wants`, where a member would like to serve, on submit,
                               update and op wants, the result's own token; gifts-1.5, v10.85.0: 600 results an hour from one address and per link, each
                               address its own counter an hour (g/ip/<hour>/…), a write that lost a race tried again, `retry` on slow-down and busy;
                               1.4, v10.72.0: op id needs the full version once payments are on; Netlify Blobs)
netlify/functions/gifts-sweep.mjs  daily scheduled purge of expired gifts results (gifts-sweep-1.2, v10.85.0: and the hourly counters per address)
netlify/functions/register.mjs  first-page registration (name, email, church, role), register-1.4 (1.2: sign-in; 1.3, v10.60.1: the conference read at sign-up; 1.4, v10.98.0: the role `conference`, Conference staff)
netlify/functions/present.mjs   Make the Case live slideshows: decks in Blobs, slide pointer via Firebase, "I'm in" answers (present-1.5, v10.72.0: op open needs the full version once payments are on; present-1.4: his handout and the proposal to vote on as PDFs for phones, op putpdf / GET op=pdf, the `how` slide, the gifts deck; 1.3: how phones move, `mode` follow|free, and `pdf`; 1.2: the `conference` audience; 1.1: a verse on every slide, the "place" slide)
netlify/functions/present-sweep.mjs  daily purge of expired presentation rooms and their PDFs (present-sweep-1.1)
netlify/functions/connect.mjs   connection cards (v10.43, connect-1.0; connect-1.1 v10.72.0: op create needs the full version once payments are on): a card per event or series (secret key for the pastor, public id), the phone's answers
                               (adults only, no markup), pulled by his device only; Netlify Blobs store `terrain-connect`
netlify/functions/connect-sweep.mjs  daily purge of expired answers, tombstones and unused cards (connect-sweep-1.0)
fonts/                         (added 1 Oct 2026, with his OK) CormorantGaramond-SemiBoldItalic.ttf (Cormorant v4.002, CatharsisFonts/Cormorant),
                               SpaceGrotesk-SemiBold.ttf (Space Grotesk 2.000, Google Fonts' static instance: the designer's repo has no static
                               SemiBold), OFL.txt (both notices, each file's source URL, the SIL OFL 1.1; no Reserved Font Name): static TrueType,
                               unmodified (SHA-256 pinned in v43-fonts), for the printed card and the neighbour's phone page: fetched same-origin by
                               cnPdfFontBytes when a card is printed, and by the card page's @font-face rules ("Terrain Card Script" / "Display");
                               it must be in the site's publish copy (below). (v10.84.0) Promote's four, Google Fonts' static instances, unmodified
                               and pinned the same way: Anton-Regular.ttf (2.116), Montserrat-Medium.ttf and Montserrat-ExtraBold.ttf (9.000),
                               PlayfairDisplay-Bold.ttf (1.203; Reserved Font Name "Playfair Display": never modified or renamed); OFL.txt names them;
                               fetched same-origin only when Promote draws (pmFontsLoad), embedded in every PDF it makes
samples/                       (v10.97.1) promote-kitchen.jpg and promote-snow.jpg: Promote's two sample flyers for a made-up event, whole flyers
                               designed in his ChatGPT on 21 Dec 2026 (the scene, the title, the details in boxes), a real QR code to terrain.church
                               set in by us; 1024 × 1536, JPEG 78; sources in Terrain-work/v125/openai/; in the site's copy (`cp -R samples site/`).
                               (v10.97.2) ex-poster.jpg, ex-eddm.jpg, ex-invite.jpg, ex-yard.jpg, ex-banner.jpg and ex-door.webp (cut to the hanger's
                               shape, clear round it and in its hole): the other pieces' examples, made the same day the same way (sources
                               Terrain-work/v125/openai/ex/, made by its make_ex.py); every piece of The pieces opens on its example (`PM_EX`)
lib/                           (v10.84.0) svg2pdf.umd.min.js (svg2pdf.js 2.9.0, MIT, LICENSE-svg2pdf.txt beside it): cdnjs has no copy, so the site serves
                               its own; loaded with Subresource Integrity (PM_SVG2PDF_SRI) only when Promote makes a file; in the site's copy.
                               (v10.88.2) jspdf.umd.min.js (jsPDF 2.5.1, MIT, LICENSE-jspdf.txt beside it; the same bytes as cdnjs', so the one
                               integrity value GF_JSPDF_SRI pins both): `gfLoadJsPDF` asks for this one first, then cdnjs'
FIREBASE-RULES-TERRAIN.txt     rules for the separate Firebase project `terrain-live` (no client writes)
FIREBASE-SETUP.md              click-by-click setup of that project for the pastor
README.md                      (in the GitHub repo; not part of this hand-over folder)
CLAUDE.md                      this file
package.json                   @netlify/blobs (functions); jsdom + jspdf (tests)
tests/                         131 suites + runner + fixtures (case-quotes.json: the verified verse/EGW library; reach-builtins.json: the built-ins' reach; scripture-bg.json: Bible Gateway's
                               KJV + RVA 1909 text of every passage the app quotes; topic-ideas.json: a stubbed AI answer)
```

(v10.44: the copy command also has `cp -R conferences site/`, for Learn from other conferences; `conferences-data.test.mjs` checks it. Simulated
for v10.44.0 by the integrator: the command run in a copy makes `site/` = index.html, ideas/, fonts/, conferences/, and the comparison and the
purchase path opened from it ask for no file that is missing and no other site than v10.43.0 already asked: Google Fonts and cdnjs.)
`netlify.toml` (added 1 Oct 2026, PR #2) builds a `site/` folder holding only `index.html` and `ideas/`, so notes, tests,
tools and function source are no longer served. Functions stay in `netlify/functions/`. **A new file the page must
load has to be added to the copy command in `netlify.toml`.** Live deploys skip changes that touch only tests, tools,
`.github/` or `.md` notes (the `ignore` rule; previews always build). Safe headers are set there too (no script CSP).
v10.43.0 needs one other same-site static folder: `fonts/` (the card's two faces, added 1 Oct 2026). The phone form is
`index.html#connect=`, and everything else is a function. **The copy command must include `fonts/`** (`cp -R fonts site/`),
or the printed card quietly prints in Times and Helvetica and the neighbour's phone page in the phone's own faces (each falls back
by itself: a missing file is a same-origin 404, never a request to another site).
(v10.84.0) The copy command also has `cp -R lib site/` (svg2pdf.js for Promote's PDFs; `v84-promote-pieces` checks it): without it Promote's
files cannot be made (the page says so), the rest of Terrain unchanged. Promote's other libraries come as the rest of Terrain's do: jsPDF
through `gfLoadJsPDF` (since v10.88.2 from this site's own `lib/` first, then cdnjs), the QR code through `gfLoadQR` (since v10.88.9 the same
way: `lib/qrcode.min.js` first, then cdnjs), JSZip 3.10.2 from cdnjs, each with its
integrity value, only when a file is made.

**Deploy:** one release = one branch = one pull request = one Merge → Netlify builds → *Published* in the Deploys tab.
Never upload to `main` directly: each commit there is a separate live deploy (15 credits on a credit plan), and a
release split over several commits goes live half-done for minutes. `.github/workflows/test.yml` runs `npm test` on
every pull request (free on a public repo).
Verify both halves after any deploy:

- page: the badge beside TERRAIN, or `<meta name="terrain-version">`
- function: `https://terrain.church/.netlify/functions/advise` → `"fn"` field (the app is Terrain at terrain.church: check there, never "Pastors Hub"; pastorshub.org only moves old devices and links over)
- connection cards (v10.43): `https://terrain.church/.netlify/functions/connect` → `"fn":"connect-1.0"`
- v10.99.1: the page's badge v10.99.1 (the page only; no function changed); Compare your churches › Digital footprint: a church mapped by its address
  (not the one named at sign-up, the listing not naming the registered person) shows "pastor of record:" its own listed pastor; the Community Survey's
  Where to look at a country church (Everett, PA): "Only 2 Census areas cover the 1.8 miles…" over the map, each area's line led by the measure's figure
- v10.99.0: `/.netlify/functions/calendar` → `"fn":"calendar-1.1"`; the page's badge v10.99.0; Church Calendar: seven chips, the last **Community** (brick
  red) with **+ Town calendars** beside it; Add an event asks "Whose event is it?" and "Who can see it" (Members only · Everyone); Share with your church shows
  two cards, Members’ page and Community page (`#events=`); `https://terrain.church/privacy` says "Effective 21 December 2026"
- v10.98.0: `/.netlify/functions/register` → `"fn":"register-1.4"`; the page's badge v10.98.0; the first page's form has four roles (Pastor · Elder or
  church leader · Conference staff · Other); with two churches on the device the Community Survey has **Your churches** under the tool bar, one
  button a church and **+ Find a church**; every tool's bar has **Save as PDF**; a church searched by its address is called by its own name, not the
  church typed at sign-up
- v10.97.2: the page's badge v10.97.2 (the page and `samples/`; no function changed); `https://terrain.church/samples/ex-poster.jpg`, `ex-eddm.jpg`,
  `ex-invite.jpg`, `ex-yard.jpg`, `ex-banner.jpg` → 200, image/jpeg, and `ex-door.webp` → 200, image/webp; Promote › The pieces: every piece shows its
  Finding Peace example with "Example · See your file" under it; See your file shows his own; a tap on an example shows it large
- v10.97.1: the page's badge v10.97.1 (the page and `samples/`; no function changed); `https://terrain.church/samples/promote-kitchen.jpg` and
  `…/promote-snow.jpg` → 200, image/jpeg; Promote › The pieces opens with **Sample flyers**, the two Finding Peace flyers side by side; a tap shows one large, Close closes it
- v10.97.0: `/.netlify/functions/gifts` → `"fn":"gifts-1.6"`; `/.netlify/functions/committee` → `"fn":"committee-1.1"`; the page's badge v10.97.0; a member's report has **Where I’d like to serve** under the gift wheel; Spiritual Gifts' results card says "N took it · N talked with · N asked · N serving", each row has Talked with them · Asked to serve in · Serving since, and **Mentor pairs** sits under the results; `https://terrain.church/privacy` says "Effective 20 December 2026" (v10.96.0's date; this release went live the same day)
- v10.96.0: `/.netlify/functions/digital` → `"fn":"digital-1.5"`; the page's badge v10.96.0; the Community Survey's Churches nearby opens with Neighborhood · Town · County at its top and the line under it; County at Bucks County SDA: "Who else is in Bucks County", the county's border on the map, Seventh-day Adventist on by default with the conference's own Bucks churches; `https://terrain.church/privacy` says "Effective 20 December 2026"
- v10.95.1: the page's badge v10.95.1 (the page and About only; no function changed); the Community Survey: a Pennsylvania church typed by name opens the first time, Everett and York Maranatha too; the church button's sheet: a church tapped opens its survey by itself, with no Map it; `https://terrain.church/about` lists nine tools
- v10.95.0: `/.netlify/functions/advise` → `"fn":"advise-2.10"`, `"historyFn":"history-1.1"`; the page's badge v10.95.0; Churches nearby: a church tapped shows its map and, under it, **History of this church**; a history of the place made from now on has "To start a conversation" under what took place
- v10.94.0: `/.netlify/functions/advise` → `"fn":"advise-2.9"`, `"history":true`, `"historyFn":"history-1.0"`; the page's badge v10.94.0; the Community Survey: **Local history** right after Churches nearby; on an unlocked device it says "Looking into the history of {town}…" for two or three minutes, then closed tabs (War and battles · Treaties and signings · Adventist history · …); `https://terrain.church/privacy` says "Effective 19 December 2026"
- v10.93.0: the page's badge v10.93.0 (the page only; no function changed); Churches nearby opens on one map with every church round his, closed tabs under it: a tab → its churches, a church → its small map under its name, one at a time; on a device unlocked with his own passphrase, Change says Open any conference and a conference tapped opens with no form
- v10.92.1: the page's badge v10.92.1 (the page only; no function changed); with a church on screen, Change → another conference → a church there: Neighborhood needs is in its place (Your church, the needs, Holidays and seasons), and a need opens on its ideas
- v10.92.0: the page's badge v10.92.0 (the page only; no function changed); the survey's Churches nearby: a row opened has a small map at the foot of its churches, a church's name tapped brings that map under the name with a line from his church, the page never moves; no "Show on the map"
- v10.91.0: the page's badge v10.91.0 (the page only; no function changed); the survey's Churches nearby: Seventh-day Adventist first, every row opens on its churches, a map with ours on it, "Show on the map" adds a tradition's numbers
- v10.90.0: the page's badge v10.90.0 (the page only; no function changed); the survey's Brief: eight pies, each with a bar for the neighborhood, the town and the county; every report card with a comparison has the same three named bars, a share its small pie; no "Nbhd", no "% vs county"
- v10.89.1: the page's badge v10.89.1 (the page only; no function changed); the survey's Churches nearby: the traditions' names in normal letters, on a phone each name with its number and the bar under them; on the light screen the rings are whole circles with no glow, the donuts' last slices show
- v10.89.0: the page's badge v10.89.0 (the page only; no function changed); the first page on a device not registered (a private window): a state pressed is outlined and the page does not move; no buttons of two letters under the map; two fingers, the mouse's wheel or + and − bring the map nearer
- v10.88.9: the page's badge v10.88.9 (the page and `lib/`; no function changed); `https://terrain.church/lib/qrcode.min.js` → 200, 20,387 bytes; a QR code anywhere (Promote's flyers, the gifts link, connection cards, the live slides) is drawn without asking cdnjs
- v10.88.8: the page's badge v10.88.8 (the page only; no function changed); Promote: a new event's address reads "10 Greene Rd, Warminster, PA 18974", never all capitals; "Last day (if several)" beside Date; on a phone nothing runs past the right edge; the code's line on a flyer is readable print (7 points or more)
- v10.88.7: the page's badge v10.88.7 (the page only; no function changed); Church Calendar: a weekly event's sheet has "Not on this day" and "Delete every one"; an event of a week is one line in the list, with its days; the month's PDF says a weekly event once, under "Every week"
- v10.88.6: the page's badge v10.88.6 (the page only; no function changed); Church Directory: the same list brought in twice says "Nothing new"; "diaz" finds Díaz; the PDF breaks no name inside a word and cuts no email
- v10.88.5: the page's badge v10.88.5 (the page only; no function changed); the header shows the church's whole name and the conference on a computer; Compare your churches › Digital footprint › The report: Download PDF opens with the green band and "The words, ready to paste"
- v10.88.4: the page's badge v10.88.4 (the page and its data only; no function changed); `https://terrain.church/conferences/index.json` → `"v":"f8fa8d3178f4"`, `"checked":"2026-12-01"`; Learn from other conferences with five conferences: three cards and two, both rows full; Add conferences: no name alone across a row
- v10.88.3: the page's badge v10.88.3 (the page only; no function changed); Evangelism Planner on a device with no plan: "Open a backup" beside Build; a plan built again keeps the names on its roster; Track › Attendance typed, then Tab: the cursor is in Non-members; Print on the plan: 10 pages, not 16; the sign-up sheet: one page
- v10.88.2: the page's badge v10.88.2 (the page and its ideas; no function changed); `https://terrain.church/ideas/index.json` → `"hash":"5817379a6879"`, `"count":3158`; `https://terrain.church/lib/jspdf.umd.min.js` answers 200; Proposal › A purchase, one way to pay typed under the cost: the recommended option stays "Better", and the funding slide ends "Still to be raised" and "Total"; on a tablet the header shows the church's whole name
- v10.88.1: the page's badge v10.88.1 (the page only; no function changed); Spiritual Gifts › Fill in demo results after 7 in the evening (Eastern): every result says today's date, not tomorrow's; the dark screen: "A link and a QR code" under Send to members reads clearly
- v10.88.0: the page's badge v10.88.0 (the page only; no function changed); the first page on a device not registered (a private window): the real map of the United States in its unions' colours, Canada, Bermuda and Guam & Micronesia beside it (under it on a phone); Pennsylvania tapped lists the Columbia Union's eight conferences
- v10.87.2: the page's badge v10.87.2 (the page only; no function changed); the light screen (the moon/sun button): the main menu's nine icons and links in deep shades of their own colours; the Evangelism Planner's place line names the churches nearby ("Among the churches nearby, the most common are Baptist and Methodist."), never "[object Object]"
- v10.87.1: `/.netlify/functions/resources` → `"fn":"resources-1.1"`, `"google":true`; the page's badge v10.87.1; a Community Survey's Churches nearby fills in within seconds (the page asks every OpenStreetMap mirror at once by POST); `https://terrain.church/privacy` says "Effective 18 December 2026"
- v10.87.0: the page's badge v10.87.0 (the page only; no function changed); `https://terrain.church/#gifts` (a member's link) shows, under the verse, Sample result, the large gift wheel and Get yours now
- v10.86.0: the page's badge v10.86.0 (the page and its data only; no function changed); `https://terrain.church/conferences/index.json` → `"v":"3bb668d1ed80"`, `"checked":"2026-12-01"`; Learn from other conferences opens on Choose, the brief and At a glance (each card a ring and a OneVoice27 line), then the list of sections that open on a tap; Evangelism and pastoral care opened shows OneVoice27's rows; Where the calendar's energy goes opened has its note under the bars
- v10.85.0: `/.netlify/functions/committee` → `"fn":"committee-1.0"` (`"auth":true` once Firebase is set up, PRODUCT-SETUP.md part B); gifts → `gifts-1.5`; account still `account-1.1`; the page's badge v10.85.0; Spiritual Gifts › step 3 opens with **Nominating committee file** (Download PDF, Download spreadsheet, Share with administrators); the results card has Save a copy / Load a copy; `https://terrain.church/privacy` says "Effective 8 December 2026"
- v10.84.0: `/.netlify/functions/picture` → `"fn":"picture-1.0"`, `"picture":true` (once `OPENAI_API_KEY` is set), `"titleCheck":true` (the
  Anthropic key is set); the page's badge v10.84.0; the main menu's third row ends with Promote (a lantern, warm gold); it opens on four steps
  (Your event · Your dated list · The pieces · The words); a flyer's PDF (print shop) opens at 8.75 × 11.25 in with its fonts; on his
  device Make the picture paints the flyer in about a minute (the first real painting is his: tests never call OpenAI or Anthropic)
- v10.83.1: `/.netlify/functions/digital` → `"fn":"digital-1.4"`; the page's badge v10.83.1; `https://terrain.church/conferences/index.json` → `"v":"ffc8a6c8d15e"`, `"checked":"2026-12-01"`; Compare your churches opens on the open church alone ("+ Add a church to compare"), its picker lists his other churches first with "Add all your churches"; a church on the device twice shows a Combine line at the top of the church button's sheet; Digital footprint reads 1 Your churches · 2 Side by side · 3 How to fix it · 4 The report · 5 Who needs help most · 6 Every church; a pastor of another conference (Ohio, say) gets its reading after he registers or opens the tool (about an hour)
- v10.83.0: the page's badge v10.83.0 (the page and its data only; no function changed); `https://terrain.church/conferences/resources.json` carries `"deals"` (46 programs, `"checked":"2026-12-08"`, none of OpenAI, ChatGPT, Claude, Anthropic, Gemini or Copilot) and `conferences/index.json` → `"v":"67d6ec75471e"`; Learn from other conferences › Resources for your church: a fifth tab, Discounts and free tools (46), five across on a computer and three and two on a phone; inside it Get verified once (Goodstack first), the three groups of cards, Which portal should my church use?, Programs that may refuse churches
- v10.82.1: the page's badge v10.82.1 (the page only; no function changed); the Community Survey has no Mail and doors (Where to look, then Your church); the Evangelism Planner's Where the handbills go: the door-to-door and mail-out cards above the map, the mail circle and the two rings (door gold, mail in the accent) on the map with the four busiest areas (no number under the church or its name, no town's name under a number, "Doors ½ mi" beside the gold ring), The homes ring by ring folded under the areas, Every Door Direct Mail and door to door's rules
- v10.82.0: the page's badge v10.82.0 (the page only; no function changed); the Community Survey's Where to look and Mail and doors, and the Planner's Where the handbills go: sharp streets that drag with the hand and zoom with the scroll wheel (two fingers on a phone), + and −, the church button; the town's own names never through the church; `https://tiles.openfreemap.org/styles/positron` answers 200; Community resources on a computer: the two cards of every row one height, the second card "Ministerial councils", every card's "Places nearby" and arrow at its right edge
- v10.81.0: `/.netlify/functions/calendar` → `"fn":"calendar-1.0"`; the page's badge v10.81.0; the main menu's last tile is Church Calendar (no "More tools"); it opens on this month with the holidays and the conference's dates; Share with your church → Make the link → the phone link opens a members' page, and the calendar address adds to Google
- v10.80.0: the page's badge v10.80.0 (the page only; no function changed); `https://terrain.church/ideas/seasons.json` → `"v":1`, `"hash":"083b789c5054"` (and `ideas/index.json` the same hash, `"count":3158`); the Community Survey: Holidays and seasons after the needs, the next holiday first; with Your church saved, every idea marked Fits now / One thing short / Not yet
- v10.79.0: `/.netlify/functions/resources` → `"fn":"resources-1.0"`, `"google":true` (the key already set for Digital footprint); the page's badge v10.79.0; Community resources: a card opened lists the places near the church, closest first (no "Search: …" links), with Print a call sheet (PDF)
- v10.78.0: the page's badge v10.78.0 (the page only; no function changed); Where to look: + and − on the map, the church drawn with its name, only the blocks that stand out shaded; a new section Mail and doors after it (two cards, a map with rings, a table); Your church, then the needs, then Community resources last; a sun beside ES turns the app light (a moon turns it back)
- v10.77.0: the page's badge v10.77.0 (the page only; no function changed); Proposal › A purchase › step 5 › Handout (PDF): a green band across the top, the figures as tiles, the three options as bars, the funding plan as a coloured meter, the front page full; Proposal to vote on (PDF): the band, slim bars and the meter
- v10.76.0: the page's badge v10.76.0 (the page only; no function changed); Proposal › A purchase › step 1 asks "What kind of need?" with four groups, then "Which one?"; step 4 shows three stage cards (Finance committee · Church board · Business meeting) with ticks and no amount box; step 5 opens with "Present to:" and one tab a stage
- v10.75.0: the page's badge v10.75.0 (the page only; no function changed); the main menu's third tile says Proposal; the tool opens with "Proposal" in large letters, one line under it, "What is this proposal for?" and the three choices each with a line; a step-bar tap turns the page sideways and moves nothing; one step lit in the bar; no "+ New · New project" row until a project is named
- v10.74.0: the page's badge v10.74.0 (the page only; no function changed); the Community Survey's Neighborhood needs: one card per family (no label twice), a "+ …" line naming the card's other findings, an opened card with each finding under its topic
- v10.73.0: the page's badge v10.73.0 (the page only; no function changed); Make the Case: three tabs (A ministry · A project · A purchase), one step on screen with ← Back · Step n of m · Done under it
- v10.72.1: the page's badge v10.72.1 (the page only; no function changed); in Compare your churches, a church added from the conference list is tagged "To compare" in Digital footprint's Side by side and Every church, never under "Your churches"
- v10.72.0: `/.netlify/functions/account` → `"fn":"account-1.1"`, `"claudeDay":6`, `"trialClaudeDay":3`; gifts → `gifts-1.4`; present → `present-1.5`; connect → `connect-1.1`; digital → `digital-1.3`; advise → `advise-2.8`; the page's badge v10.72.0; with payments still off the page is the full version for everyone, as before
- v10.62.0: `/.netlify/functions/digital` → `"fn":"digital-1.2"`, `"readFn":"digital-read-1.2"`, `"reviewFn":"review-1.0"`, `"review":true` (the Anthropic key and `TERRAIN_AI_PASS` are set), `"places":true`; the next reading (his "Check again", or the monthly refresh) brings the marks; his own churches' in-depth review runs by itself on his unlocked device (`?ideas=`)
- v10.61.0: `/.netlify/functions/digital` → `"fn":"digital-1.1"`, `"readFn":"digital-read-1.1"`, `"places":true` (the key is set); `/.netlify/functions/register` → `"fn":"register-1.3"`; a conference's reading starts when one of its pastors registers or signs in (else the first time one opens Compare your churches; about an hour; `?conf=Pennsylvania` with a token shows its progress)
- v10.44: `/.netlify/functions/advise` → `"fn":"advise-2.4"`, `"pricesFn":"prices-1.0"` (and `"prices":true` only when the key **and** the
  passphrase are set, and `PRICES_DAY_MAX` is not 0); `https://terrain.church/conferences/index.json` → `"v":"0c46f5b3c1db"`, `"checked":"2026-10-01"`;
  `https://terrain.church/ideas/index.json` → `"hash":"f7b32cd68d45"`

**Server settings** (Netlify → Project configuration → Environment variables;
values are never in the repo):

| Variable | Used by | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | advise.mjs (and every Claude worker); picture-make.mjs (v10.84.0: reads a painted title back) | Anthropic **platform** key (console.anthropic.com), billed per use. Not a claude.ai subscription. |
| `OPENAI_API_KEY` | picture.mjs, picture-make.mjs | (v10.84.0, secret) OpenAI's API key for Promote's pictures (the Images API, gpt-image-2.6-flare only), from an OpenAI project with a hard monthly limit of $20 at OpenAI. Without it GET says `picture:false` and the page shows no Picture look and no button: the drawn looks only. Never in the page or the repo; GET never returns it. |
| `PICTURE_DAY_MAX` / `PICTURE_MONTH_MAX` | picture.mjs | Optional (v10.84.0). Paintings a day for the whole site (default 60) and a month (default 300); 0 turns pictures off. Also 12 a day a device, fixed in code (no count by event: the page sends no event id); a make takes three from each count (the most one can paint: the title read wrong, painted again, then bare) and gives back what it did not use. |
| `TERRAIN_AI_PASS` | advise.mjs | Optional passphrase. The pastor unlocks a device once with `?ideas=PASSPHRASE` (v10.41; the old `?ai=` still works, and the page shows only `?ideas=`). |
| `TERRAIN_AI_GUESTS` | guest-pass.mjs (asked by advise.mjs, digital.mjs) | (v10.62.2, secret) Optional guest codes: one a line (or commas between them), `email=code`, a code of 12 characters or more that he makes up. A guest unlocks a device once with `?ideas=CODE`, as he does, or (v10.63.1) types it in the header's Tester code box; the code works only on a device registered (or signed in) with that email, so a link passed on stays locked. Needs `TERRAIN_REG_SECRET`. Removing the line (then a deploy) ends that guest's access. Since v10.70.0 he makes tester codes in Terrain instead (no variable, no deploy); this one still works, in any capitals. |
| `ADVISE_MODEL` | advise.mjs | Optional. Defaults to `claude-opus-5-5`. Set `claude-sonnet-5` if Opus hits the 60 s function limit. |
| `PRICES_DAY_MAX` | advise.mjs | Optional (v10.44). Price searches a day for the whole site, default 40 (0 turns Find prices off: the GET then says `prices:false`, so the page shows no button). Also 5 a device, 10 a registration and 8 an address an hour, fixed in code. |
| `NEEDS_DAY_MAX` | advise.mjs | Optional (v10.53.0). Needs-list studies a day for the whole site, default 60 (0 turns the list off: GET says `needs:false`). Also 6 a device, 12 a registration a day and 10 an address an hour, fixed in code. A neighborhood's kept list (60 days) is given again at no cost. |
| `STRIPE_SECRET_KEY` | account.mjs | (v10.54.0) Stripe's secret key (`sk_test_…` now; `sk_live_…` only when he says "turn it on"). A test key lets one device try checkout with `?billing=test` while payments are off. |
| `STRIPE_PRICE_YEAR` / `STRIPE_PRICE_MONTH` | account.mjs | (v10.54.0) The two prices of the product "Terrain" (`price_…`; $120 a year, $12 a month since v10.72.0: his prices of 12 Oct 2026; Stripe must hold them before launch). The amounts are read from Stripe (cached 10 minutes). |
| `STRIPE_WEBHOOK_SECRET` | stripe-webhook.mjs | (v10.54.0) The webhook endpoint's signing secret (`whsec_…`). Without it the webhook answers 503 and plans never update. |
| `FIREBASE_WEB_API_KEY` / `FIREBASE_PROJECT_ID` | account.mjs, committee.mjs (through account.mjs) | (v10.54.0) Sign-in (Firebase Authentication on `terrain-live`: Google and Email link). The web key is a public identifier (the page gets it from GET account). Without both, no sign-in, and (v10.85.0) no link to the nominating committee's file (503 `auth-off`; the PDF and spreadsheet still download on his device). |
| `TERRAIN_BILLING` | account.mjs, and through it gifts, present, connect, digital, advise | (v10.54.0) **Unset = payments off: everyone has the full version.** `on` (with a key and both prices) turns the paid version on for everyone: the page's split and, since v10.72.0, the server's (402 `plan`; Claude on a plan counted 6 a day, 3 in the trial). Only when he says "turn it on". |
| `TERRAIN_COMP_EMAILS` | account.mjs | (v10.54.0) Optional. Comma-separated addresses that always have the full version ("complimentary"). |
| `IDEAS_DAY_MAX` | advise.mjs | Optional (v10.55.0). Idea studies a day for the whole site, default 150 (0 turns them off: GET says `ideas:false`). Also 20 a device, 30 a registration a day and 15 an address an hour. A kept set (60 days) is given again at no cost. |
| `CASE_DAY_MAX` | advise.mjs | Optional (v10.56.0). Proposal-word studies a day for the whole site, default 150 (0 turns them off: GET says `case:false`). Also 20 a device, 30 a registration a day and 15 an address an hour. Kept words (60 days) for the very same slides are given again at no cost. |
| `HISTORY_DAY_MAX` | advise.mjs | Optional (v10.94.0). Local history studies a day for the whole site, default 60 (0 turns them off: GET says `history:false`). Also 8 a device, 12 a registration a day and 10 an address an hour. A place's kept history (a year) is given to any registered pastor at no cost, unlocked or not. |
| `HISTORY_MODEL` / `HISTORY_EFFORT` | advise-history.mjs | Optional (v10.94.0). Default `claude-opus-5-5` at effort `medium`. A new study needs `ANTHROPIC_API_KEY` **and** `TERRAIN_AI_PASS`, and an unlocked device. |
| (no new variable) | advise.mjs | (v10.95.0) One church's history counts toward `HISTORY_DAY_MAX` for the whole site, with its own counts beside it: 12 a device, 20 a registration a day, 15 an address an hour. Kept a year; "nothing was found" 60 days. |
| `CASE_MODEL` / `CASE_EFFORT` | advise-case.mjs | Optional (v10.56.0). Default `claude-opus-5-5` at effort `medium`. Needs `ANTHROPIC_API_KEY` **and** `TERRAIN_AI_PASS`, and an unlocked device (`?ideas=`). |
| `IDEAS_MODEL` / `IDEAS_EFFORT` | advise-ideas.mjs | Optional (v10.55.0). Default `claude-opus-5-5` at effort `medium`. Needs `ANTHROPIC_API_KEY` **and** `TERRAIN_AI_PASS`, and an unlocked device (`?ideas=`). |
| `NEEDS_MODEL` / `NEEDS_EFFORT` | advise-needs.mjs | Optional (v10.53.0). Default `claude-opus-5-5` at effort `medium`. The needs list needs `ANTHROPIC_API_KEY` **and** `TERRAIN_AI_PASS`, and an unlocked device (`?ideas=`). |
| `PRICES_MODEL` / `PRICES_EFFORT` | advise.mjs, advise-prices.mjs | Optional (v10.44). Default `claude-opus-5-5` at effort `low`. Find prices needs `ANTHROPIC_API_KEY` **and** `TERRAIN_AI_PASS`; without the passphrase the page never shows it. |
| `TERRAIN_CODES` | census.mjs, gifts.mjs | Conference access codes. **Only enforced when `TERRAIN_REQUIRE_CODE` is on** (v10.38: registration replaced codes on the first page). |
| `TERRAIN_REQUIRE_CODE` | census.mjs, gifts.mjs | `1`/`true`/`yes`/`on` brings the old access-code gate back. Unset = registration only. |
| `TERRAIN_REG_SECRET` | register.mjs, census.mjs, gifts.mjs, committee.mjs | 32+ random characters. **Set it**: registration then issues a signed token and census/gifts refuse calls without one (401 `noreg`); committee.mjs (v10.85.0) also keys the hash of the administrators' emails with it. Unset, registration is collected but keeps nobody out (fail-open). |
| `PRESENT_FB_URL` | present.mjs | Firebase Realtime Database address of the separate `terrain-live` project (see FIREBASE-SETUP.md). Without it slides still open and swipe; phones just don't follow the presenter. |
| `PRESENT_FB_SECRET` | present.mjs | That database's secret (or service-account JSON). Server only; never in the page. |
| `TERRAIN_ADMIN_KEY` | register.mjs | 32+ characters. Enables the admin list of registrations (header `x-terrain-admin`). Unset = no list endpoint. Registrations can also be browsed in Netlify → Blobs → `terrain-registrations`. |
| `RESEND_API_KEY` | gifts.mjs | Resend API key. With `GIFTS_FROM`, switches on "Email me my report". Also keys the hashed per-inbox send counter. |
| `GIFTS_FROM` | gifts.mjs | Sender, e.g. `Terrain <reports@pastorshub.org>`. The domain must be verified in Resend (DNS records on pastorshub.org). |
| `SITE_URL` | gifts.mjs | Optional. Base of the private report link in emails; defaults to the Netlify site URL. |
| `GOOGLE_PLACES_KEY` | digital-read.mjs, places.mjs, resources.mjs (v10.79.0) | (v10.60.0, **set 7 Oct 2026**, secret) Google's listing of each church (Places API (New), Text Search, the Enterprise fields). Made by him in Google Cloud (Muraworks, "My First Project"), restricted to Places API (New) only; a $5 budget alert. 1,000 free a month; Pennsylvania's 129 a month is free. The free trial ends 6 Jan 2027: he must activate the full account then. |
| `PLACES_MONTH_MAX` | digital-read.mjs | Optional (v10.60.0). Google lookups a month for the whole site, default 900 (under the free 1,000). |
| `BRAVE_SEARCH_KEY` | digital-read.mjs | Optional (v10.60.0, not set). One search a church: the double check (a site, a Facebook page or a YouTube channel the listing does not give; directories that still name an earlier pastor; where its own site comes). Brave Search API: 1,000 free a month, then $5 per 1,000. Without it the double check is the listing and Google's listing, and the page never says "no Facebook page" (none was looked for). |
| `SEARCH_MONTH_MAX` | digital-read.mjs | Optional (v10.60.0). Searches a month, default 900. |
| `REVIEW_MODEL` / `REVIEW_EFFORT` / `REVIEW_DAY_MAX` | digital.mjs, digital-review.mjs | Optional (v10.62.0). The in-depth review's model (default `claude-opus-5-5`), effort (`medium`) and the site's reviews a day (default 40; 0 turns it off: GET says `review:false`). It needs `ANTHROPIC_API_KEY` **and** `TERRAIN_AI_PASS`, and an unlocked device (`?ideas=`), as every Claude feature. 3 a registration a day for another church or "Review again"; a church's kept review is given again at no cost until it is read again. About $0.30–0.60 a review (25–40K tokens in, with six pictures). |
| `WORSHIP_MONTH_MAX` | resources.mjs | Optional (v10.87.1). Churches nearby's Google lookups a month for the whole site (op `worship`, only when every OpenStreetMap server fails), default 2,000 (Nearby Search Pro: 5,000 free a month, its own SKU); a point's list is kept 30 days and given again at no cost; past it the section says it did not load and offers Try again. 0 turns it off. |
| `RESOURCES_MONTH_MAX` | resources.mjs | Optional (v10.79.0). Community resources' place searches a month for the whole site, default 600 (the same Text Search Enterprise SKU as Digital footprint's listings: 1,000 free a month across the project, Digital footprint at most `PLACES_MONTH_MAX`); past it a card says the search is resting until next month and keeps its directories. 0 turns it off. A card's list is kept 30 days for the church's area and given again at no cost. Also 60 requests a registration an hour. |
| `AC_MONTH_MAX` / `PD_MONTH_MAX` | places.mjs | Optional (v10.69.0). Google's suggestions (Autocomplete) and the places picked (Place Details) a month for the whole site, default 8,000 each (Google gives 10,000 of each free); past them the church box answers from the Adventist directory alone. 0 turns Google's part off. |
| `DIGITAL_CONFS` | digital.mjs, digital-sweep.mjs | Optional (v10.60.0). The conferences that may be read, comma-separated (their names as registered: "Pennsylvania,Ohio"); "*" every NAD conference (CONF_ORG has all 51 Terrain registers: the 50 US conferences and, since v10.60.1, Guam-Micronesia Mission). **Default "*" since v10.83.1 (digital-1.4)**, his *"I hope that we are updating the database for every conference in the United States of America, right?"*; it was "Pennsylvania". An explicit list set here still decides (set "Pennsylvania" to go back). Google's lookups stay within `PLACES_MONTH_MAX` (900 a month for the whole site): with more conferences opened, a reading past it keeps the rest of the listing and leaves Google's part out until next month. |

v10.43.0 (connect.mjs) adds **no** environment variable: it uses the registration token like gifts and present, and Netlify Blobs.

---

## Current state

**v10.99.1 (21 Dec 2026, quick lane) — Digital footprint looks for the registered name only on a church that is surely theirs; Where to look
says what a measure changes.** The pastor, after a conference colleague looked at her churches with him: *"when we looked at her churches map
when it goes to the most people the most children that kind of thing it didn't move. The map didn't change it didn't shift is that because
everything is in those two sections only"*; and *"when you compare Church … it thinks that all the churches there need to have my name or the
Pastor's name or whoever is registered to that account's name to fit in you know the digital footprint areas which is not true because other
churches … shouldn't have my name they have other own pastors"*. Folded into PR #96 (his rule: an open PR takes the next work). Work folder
`~/Ministry Work/Terrain-work/v127/` (`patch991.py`; `check/zprobe.mjs`, `check/walk991.mjs`; `logs/`, `shots/`).
- **Whose name a church's site should show** (block before "v10.70.1 (the audit, second look)": `dfNameMine(c,filled)`, `dfFilledOrgs()`): `dfMine`
  says which churches are drawn as his (a church mapped by its address is one, unchanged); whose name its site should show is now its own rule.
  The registered name only where the listing names that person as its pastor, or, for a registered **pastor** (or a registration with no role),
  the church named at sign-up (`chKey`) or one where "Your church" is filled in by hand (`capacity.confirmed`, not the demo). Every other church,
  a church mapped by its address included, Conference staff's and leaders' always, is judged by its own listed pastor: `dfJudge(c,X,F.read,mine,
  myName)` in the rows (`r.mine` beside `r.own`), the card's "pastor of record" and the words to paste (`J.rec`, which `dfJudge` now returns), the
  in-depth review (`dfDeepAuto` filters `r.mine`; the post sends `own:!!r.mine`, so the server's pastor of record is the listing's too; such a
  church gets the "Review it" button, never a review by itself). The cause: every church mapped by its address had been judged against the
  registered name since v10.60.0.
- **Where to look** (`zoneLine`, `zoneFewHTML`; `.zfew`): nothing was broken: the map is the Census's own areas within 1.8 miles of the church,
  and at a country church only two or three of them reach it (Everett, PA: 2; Warminster: 20, every measure its own shading and numbers), so every
  measure shades the same ones (`zoneShown` shades four at least) and only their order changes; the frame never moves (it is the church's
  reach, v10.44.1). Now each area's line leads with the figure of the measure chosen ("21% under 18 · 3.6 mi away"; it always said people per
  square mile), the church's own area says "the church’s own area", and with four areas or fewer a line over the map says why ("Only 2 Census
  areas cover the 1.8 miles around this church, so every measure shades the same 2. A measure changes which comes first and the figure each one
  shows."). The measures' figures in Spanish too.
- Tests: `v99-1-pastor-and-lens` (new, 27; failing first on v10.99.0: 5 passed and 17 failed, `v127/logs/ff-v99-1-pastor-and-lens.log`); updated
  with a note: v72-1-compare-not-mine (the review's filter is `r.mine`: 17). Checked in Chrome against the functions themselves with Pennsylvania's
  list (`check/walk991.mjs`; pictures `v127/shots/991-*`): a pastor at 1366 dark (Allentown mapped by its address: its own listed pastor on its
  card; the sign-up church: the registered name) and Conference staff on a phone, Spanish light (neither church by the registered name), no
  sideways scroll, no page errors; Where to look with the real Census at Everett and Warminster, every measure tapped (`check/zprobe.mjs`). `vocab.json`
  rebuilt for the stamps. Full suite: 266 suites · 15,178 passed · 0 failed (`v127/logs/full-v99-1.log`; v10.99.0: 265 · 15,151).

**v10.99.0 (21 Dec 2026, full lane) — the community calendar: the town's own calendar inside the Church Calendar, and each church event for
Members only or Everyone.** The pastor, from his conference's leaders the same day: *"Add community calendar.  Calendar in township. Members only
view."*; asked which of two things he meant (the township's events inside the Church Calendar in their own color, or each church event marked
Everyone or Members only, with a public page of the Everyone ones): *"Both please"*. Built on v10.98.0 (PR #96, open). Work folder
`~/Ministry Work/Terrain-work/v127/` (`patch990.py`, then `patch990b.py` after the walk; `privacy990.py`; `check/serve990.mjs`: serve100 with a stand-in
town calendar, `check/walk990.mjs`; `logs/`, `shots/`).
- **A seventh source, the community** (`CAL_SRC` …`'town'`; `CAL_COL.town` #C0392B, brick red: ΔE 13.7 from the nearest of the six, the closest pair
  of the six being 11.1; 5.44 to 1 on white): its chip, bars and rows. One of his own events can be the community's (`k:'town'`, the form's **Whose event
  is it?** Our church · The community); a town calendar's events are its too. A community event has no Promote.
- **Who can see it** (the form, his church's events only: **Members only**, the default · **Everyone**; `v:1` on the event, `calEvClean` keeps 1 or
  true and nothing else): its row says "Everyone" (`.cal-pe`), its sheet "Everyone · on your community page too" or "Members only" (`.cal-shvis`).
- **+ Town calendars** (beside the Community chip, a chip of its own, `.cal-feedbtn`: in the bar it stood alone on a row; block "TOWN CALENDARS" before
  the PDFs: `CAL_FEED_KEY` `terrain-calfeed-v1`, `calFeedClean`, `calFeedKeep`, `calFeedItems`, `calFeedRead`, `calFeedRefresh`, `calFeedHTML`,
  `calFeedAdd`, `calFeedOpen`): he pastes the calendar link of the township, school district or library (iCal, .ics, webcal, Subscribe); our server
  reads it (op feed), never his browser. A web page instead of a calendar: the calendar links found on it as buttons (https only), one tap adds it.
  Five at most, kept with the church (`calendar.feeds`: id, url, name, when read), their events on the device (500 a calendar, 150 when the device is
  full), read again when the calendar opens after six hours; a failure keeps the last events and says so with Try again (`data-cal-retry="feed"`).
  Remove takes two taps. Every refusal said plainly (not a link, cannot be read, too many this hour, the plan, already here, register first). A town
  event's sheet: "Community · {its calendar}", **Add to our events** (copied as the community's), no Edit.
- **Two pages when shared** (`calShareHTML`): **Members’ page** (`#cal=`, as before: everything ticked) and **Community page** (`#events=<PUB>`, its
  address `?p=<PUB>&f=ics`: only what is marked Everyone, and how many now). Each tick says who sees it (`.cal-pill`: As you mark each · Members ·
  Everyone); a new tick, **Community events**, off at first. `calPayload` marks `v:1` on his events marked Everyone, the evangelism meetings' nights and
  the community's (his own and the town's, when ticked); holidays, the conference, the NAD and business meetings never. `calLinks(id,pub)`. A link made
  before 1.1 gets its community page with the next send (opening Share sends once: `calShareSoon`); nothing changed, nothing sent.
- **The community page** (`calParse` reads `#events=` with `pub:true`; `calBoot` asks `?p=`): the members' page's look, "Everyone is welcome" /
  "Todos son bienvenidos", its own calendar address; never the members' id; nothing kept on the phone.
- **calendar.mjs calendar-1.1** and **calendar-sweep-1.1**: the repo map above. **The first real town calendar read is his** (every test stands in for it).
- **privacy.html** (EN + ES, effective 21 December 2026): Town calendars and the community page; a town calendar's row in what we keep.
- Tests: `v99-calendar-function` (new, 77) and `v99-community-calendar` (new, 70), both failing first on v10.98.0 (`v127/logs/ff-v99-*.log`); updated with
  notes: calendar-function (calendar-1.1: 61), v81-calendar (seven chips, the pills, Community events, `v`: 105), v62-1-privacy (the date: 19). Checked in
  Chrome against the functions themselves with a made-up township (`check/walk990.mjs` on 8990; no calendar fetched from the internet; pictures
  `v127/shots/`): computer 1366 dark and light, phone 390 English dark and Spanish light: seven chips and the button, none alone on a row, the bar one row
  on a computer; the form; a web page → its calendar found → added (11 events read on the church's clock, the library's two days off left out); the month
  in brick red; the two pages made; the community page (the Everyone service and the town's events, never the members-only meeting; its .ics the same, no
  members' id); the members' page (everything); no sideways scroll, nothing cut, no page errors (31 checks on a computer, 30 on a phone, 0 failed). `vocab.json` rebuilt for the
  stamps. Full suite: 265 suites · 15,151 passed · 0 failed (`v127/logs/full-v99-run2.log`; v10.98.0: 263 · 15,004).

**v10.98.0 (21 Dec 2026, full lane) — what the conference's leaders asked for: the church's own name, a row of churches, Save as PDF on every
tool, Conference staff.** The pastor showed Terrain to his conference's leaders on 21 Dec 2026, then: *"one thing … that was confusing was when you
register and you put in that name when you're searching for a church in the Pennsylvania conference … it's gonna show up on the top so it's
confusing because it looks like they're searching for the church that you registered in … It's just not what you call"*; *"a conference worker
who wants to look at multiple churches … toggle from CHURCH to CHURCH … have a list of churches at the top … when they find their church or a
church, they click it and it will just have all the information for that specific church"*; and, of a conference colleague's deep test: *"the ability to
download the PDFs … wherever is the best place to download for graphs and charts and information that that option will always be available"*.
Built on v10.97.2 (PR #95). Work folder `~/Ministry Work/Terrain-work/v126/` (`patch980.py`, `patch980b.py`, `patch980c.py`, then small edits
made in place and recorded in the commit; `check/walk98.mjs`, `check/probe98.mjs`, `check/printprobe.mjs` against `v100/serve100.mjs` on 8980;
`logs/`, `shots/`, `pdfpng/`). His other asks of the meeting are not in it: the community calendar ("Calendar in township. Members only view.":
v10.99.0) and full access for that colleague (no code: Tester codes, or her email in `TERRAIN_COMP_EMAILS`, his to set).
- **The church's own name** (block "v10.98.0 — what the conference's leaders asked for" before `chSheetOpen`): the cause was two things.
  Signing up wrote the church typed there into the first, empty church (`regNameChurch`), so the first address mapped took that name,
  whatever church it was; and the registration's name stood in for any church while there was one (`chName`, `homeRegChurch`, the
  Planner's facts, the purchase proposal and its quote letter), and the conference's list, which knows better, was never read on the
  survey. Now: `regNameFits(c)` (the registered name only where the conference's list does not put that church elsewhere, or does not
  list another church at that place) guards every one of those; `chRegNamed`, `chRegUnname`: a church still carrying the sign-up name at
  another church's place takes the list's name for it (from `uEnsureChurch` when it is mapped and from `chNameFromList`), but only on the
  list's word: his own church listed elsewhere, or the place's church sharing no word with what he typed; two congregations under one roof
  keep theirs. **Conference staff** typed an office: `regNameChurch(name,role)` never names a church with it (`regIsOffice`), and a device
  that already did gives way to the street, then the list's name. `dfQuiet(force)` reads the conference's list quietly (a GET of digital.mjs
  only, once a page, never `op:'read'`, nothing that costs; with the registration's token): from `run()` on every lookup, and from `uChrome`
  when a church is named only by its street or still carries the sign-up name; when it comes, `chQuietName` names the churches and redraws.
  `uChrome` names from a list already on hand (`chNameFromList`). **Never call `chQuietName` or `chRedraw` from `uChrome` or `dfQuiet`'s
  early return: `chRedraw` calls `uChrome`.**
- **Your churches, under the tool bar** (`#chstrip`, `chStripOn`, `chStripHTML`, `chStripPaint` with a signature `CH_STRIP_S` so the tool bar's
  observer never redraws it for nothing): on the Community Survey, Spiritual Gifts' roster and the Planner, with two churches or more (Conference
  staff with one). One button a church (its name, its town; the open one marked, `aria-current`), a tap opens it (`chOpenAt`: `uSwitch`, then its
  survey loads by itself, `chMapOpen`); then **+ Find a church** (on a phone a square "+", its words its name). Not printed.
- **Find a church in your conference** (the picker `chpOpen()`, `CHP`): a church tapped is added and **opened** at once (`chAddDir` then `chOpenAt`);
  one already on the device is a button that opens it (`data-chp-go`); "Tap a church to open it." Compare your churches' picker (`chpOpen('cmp')`)
  is unchanged (an add joins the comparison).
- **Save as PDF on every tool** (`#toolpdf` on the tool bar, shown by `tbSync` with the bar, never on the main menu, a member's page or the first
  page; `toolPdf`, `tbPdfName`, `tbPdfHint`, `tbPdfIOS`): the browser's own print window, the file named "Terrain - {tool} - {church} - {day}"
  (`dayISO`; the title put back after printing), and a line under the bar: choose "Save as PDF" (on an iPhone or iPad: Share, then Save to
  Files), EN + ES. The survey's old Print button is gone (this one). **Print shows the open tool only**: `tbSync` sets `html[data-tool]`, and
  only the survey prints its every section (`.offtab`); the Proposal printed the whole survey above itself (found in Chrome,
  `check/printprobe.mjs`: 33 pages, now 2). Paper is light to its edges (`color-scheme:light` in print): from the dark screen the browser's dark
  canvas framed every page (`check/edgeprobe.mjs`). Each tool's own PDFs (the gifts report, the committee's file, the proposal's papers, Promote's pieces, the calendar's
  month) are unchanged.
- **Conference staff at registration** (`REG_ROLES` pastor, leader, conference, other; ES "Personal de la asociación"): the roles across the form
  (stacked on a phone), with the conference role "Your church or office" / "The church or office you serve". **register.mjs register-1.4**
  (`ROLES` takes `conference`).
- Tests: `v98-conference-asks` (new, 77; failing first on v10.97.2: 8 passed and 25 failed, `v126/logs/ff-v98-conference-asks.log`); updated with
  notes: register-function (register-1.4, the conference role: 172), v60-1-signup-read (24), registration (four roles, EN + ES: 116), connect-client
  (35 `memberLink()` guard sites: dfQuiet, chStripOn, Save as PDF: 88), v61-answers (a tool whose page names itself: the bar's name still steps
  aside, the bar stays for Save as PDF: 17). Checked in Chrome against the functions themselves with Pennsylvania's list
  (`check/walk98.mjs`; pictures `v126/shots/`, logs `v126/logs/walk-*.log`): computer 1366 English dark, phone 390 Spanish light, Conference staff at
  1366 light: the four roles on one row (stacked on the phone), his church then Allentown typed by its address (its own name at the top and on the
  place line), the row and a tap back, Find a church → Lansdale opened by one tap with its name, Save as PDF on all eight tools and each printed
  by Chrome to PDF (`check/pdf/`), no sideways scroll, no page errors (33 checks a run, 0 failed); signing up as Bucks County then searching
  Allentown first (`check/probe98.mjs`): "Allentown SDA Church". `vocab.json` rebuilt for the stamps. Full suite: 263 suites · 15,004 passed · 0 failed (the full run 14,999 and v61-answers' five stale
  checks, updated and rerun; the 21 suites that read print and theme rules rerun after the paper's last change, 0 failed;
  `v126/logs/full-v98-run2.log`; v10.97.2: 262 · 14,924).

**v10.97.2 (21 Dec 2026, quick lane) — every Promote piece shows an example in the boxed look.** The pastor, of v10.97.1's two sample flyers:
*"Yeah, but you know where that page is where it says promote all of the flyers should have this look on all of them as examples rather than the
generic one you put"*. Built on v10.97.1 (PR #94). Work folder `~/Ministry Work/Terrain-work/v125/` (`patch972.py`, `notes972.py`,
`check/serve972.mjs` (serve971 with WebP), `check/shots972.mjs`, `openai/ex/`, `logs/`, `shots/972/`).
- **Eight examples** (block "v10.97.2" before `pmDrawPieces`: `PM_EX`, `pmOwn`, `pmShowLine`, `pmShowHTML`, `pmExHTML`, `pmExLine`, `pmOwnSet`,
  `pmBigOpen(id)`, `pmBigClose`, `pmBigBack`): one made-up event (Finding Peace, Sample Valley church, a made-up speaker) on every piece: the
  Flyer and the Handbill are v10.97.1's two; the Poster, EDDM mail card, Door hanger, Invitation card, Yard sign and Banner were designed whole in
  his ChatGPT the same day (a fresh chat each, the 8 Dec paintings attached; the poster came back as a design and was saved as a PDF), cropped
  from their grounds, and a real QR code to terrain.church set into each empty square (read back): the poster, the mail card, the door hanger and
  the banner have one; the invitation and the yard sign none. Every word checked; no jewelry. `samples/` as in the repo map.
- **The card** (`pmDrawPieces0`): `.pm-pvs` (280 px, 230 on a phone) holds the example (`.pm-ex[data-pm-ex]`, a button: a tap opens it large) and
  his own drawn previews, hidden behind it; under them `.pm-exl`: "Example · See your file" / "Your file · See the example" (ES "Ejemplo · Ver su
  archivo" / "Su archivo · Ver el ejemplo"), `data-pm-own`, which turns that card in place (`pmOwnSet`: no redraw, the page does not move, the
  keyboard stays on the link). His choice is kept for the visit (`PRM.own`, by piece); **Make the picture** turns its own size to his file (the
  painting comes there). The example images are kept across redraws (`pmDrawPieces0` puts the same nodes back), so typing never reloads one.
  Printed: his own previews only.
- **v10.97.1's "Sample flyers" box is gone** (its two flyers are the Flyer's and the Handbill's examples). One line at the top of step 3
  (`#pm-showline`): "Each piece shows an example, made for a made-up event; tap it to see it large. Your files use your own event’s details: tap
  See your file under any piece. For a painted picture of your own, choose Picture below." (the last sentence only with the picture service).
- **Said to him:** his files still come out in Terrain's own drawn layout; the examples show the finished look. Making his real files match the
  boxed look is offered for later.
- Tests: `v97-2-promote-examples` (89; it was v97-1-promote-samples, superseded with his words; failing first on v10.97.1: 53 passed and 13 failed,
  `v125/logs/ff-v97-2-promote-examples.log`). The Promote suites and no-ai-words rerun, 0 failed (`v125/logs/972-*.log`). Checked in Chrome
  (`v125/check/shots972.mjs` on 8972; pictures `v125/shots/972/`, log `v125/logs/shots972.log`): computer 1366 dark and light, phone 390
  English dark and Spanish light: all eight load inside their cards, See your file and back without a jump, the large view of the mail card
  and the door hanger fits the screen, no sideways scroll, no page errors (64 checks, 0 failed). `vocab.json` rebuilt for the stamps. Full suite:
  262 suites · 14,924 passed · 0 failed (`v125/logs/full-v97-2.log`; v10.97.1: 262 · 14,877).

**v10.97.1 (21 Dec 2026, quick lane) — Promote shows its best flyers.** The pastor, practising for the conference call that day: *"where it
said the promote I like it, but you don't have the good pictures when I show it to them. I want them to see the best flyers the look of the
flyers not the generic ones so the ones that are done by opening the eye or the ones that the ones that you created before they look so nice
so if you could have those up, that would be great."* The Picture look shows the drawn look until Make the picture paints (about a minute), so
on a fresh device Promote showed only the drawn pieces. Built on v10.97.0 (PR #93). Work folder `~/Ministry Work/Terrain-work/v125/`
(`check/serve971.mjs` with the stand-in picture service, `check/shots971.mjs`, `logs/`, `shots/`).
- **Sample flyers** (block "v10.97.1" before `pmDrawPieces`: `PM_SAMPLES`, `pmShowLine`, `pmShowHTML`, `pmBigOpen`, `pmBigClose`,
  `pmBigBack`; CSS `.pm-show`, `.pm-showg`, `.pm-big`): at the top of step 3, The pieces, above the look: two whole flyers for a made-up event
  (Finding Peace, Sample Valley church, a made-up speaker). The first samples were "the mix" of 8 Dec (words laid over the painting); he found
  them *"very very cheap … anyone could render a picture and then just put words … where it gets dynamic is where their boxes there are areas
  where you can read times and all that stuff"*, and asked that ChatGPT design the whole flyer, lettering too. So on 21 Dec 2026 his ChatGPT
  (a fresh chat each, the 8 Dec painting attached) made each flyer whole: the scene in full on top, the title, a calendar block, a box for
  the place and speaker, three boxes (Free, Childcare by screened volunteers, Refreshments), the verse and an empty square, where we set a real
  QR code to terrain.church (read back). Every word checked. Side by side (two across always, 820 px at most; on a phone each about 150 px),
  `loading="lazy"`, their size set so nothing jumps. The line under the heading follows the picture service (`pmShowLine`, updated by
  `pmDrawPieces0`): with it, "For your own event, choose Picture below and tap Make the picture: its picture is painted in about a minute";
  it never says his event comes out "like these" (Make the picture paints the picture; Terrain still sets the words below it). Without it,
  no button is promised. Drawn once with the step (typing never reloads them). A tap opens one
  large (`#pm-big`, a dialog on the body, the flyer and Close in the middle of the screen; the backdrop or Escape closes it; the focus goes back
  to the flyer tapped). English and Spanish. Not printed. The words on them are part of the pictures: they are a sample, not his event.
- `samples/` is a new served folder: **`netlify.toml`'s copy command has `cp -R samples site/`**.
- Tests: `v97-1-promote-samples` (new, 42 with the redesign; failing first on v10.97.0: 12 passed and 22 failed, `v125/logs/ff-v97-1-promote-samples.log`).
  Checked in Chrome (`v125/check/shots971.mjs` on 8971; pictures `v125/shots/`, log `v125/logs/shots971-boxed.log`): computer 1366 dark and light,
  phone 390 English and Spanish: both pictures load, side by side, the large view in the middle and Close inside the screen, no sideways
  scroll, no page errors (36 checks, 0 failed). `vocab.json` rebuilt for the stamps.

**v10.97.0 (20 Dec 2026, full lane) — Spiritual Gifts: from result to serving.** The pastor, of five things proposed for the tool:
*"I like all of these things I'm wondering that after a person finishes the spiritual gifts if ministries they can click a Ministry it will
give them a list of ministries that their spiritual gifts can fill and then the pastor will know that they actually wanna serve in those areas
and potentially you know talk to the nominating committee to consider them or something like that, but I'd say you work on all of these these
are great"*. Built here: where a member would like to serve, from result to serving, and mentor pairs. The Gifts Sabbath kit, the four-week
study and a youth version are a later release. Built on v10.95.1. Work folder `~/Ministry Work/Terrain-work/v124/` (`patch97.py` with `src/serve.js`
and `src/serve.css`, `check/shots97.mjs`, `logs/`, `shots/`).
- **Where I’d like to serve** (the member's own report, after the gift wheel and before How to get involved; block "v10.97.0 — Spiritual Gifts:
  from result to serving" after `gfYouthMin`: `gfMinId`, `GF_MIN_IDS`, `gfMinById`, `gfWantChoices`, `gfWantMount`, `gfWantTap`, `gfWantPaint`,
  `gfWantSend`): the ministries the strongest gifts fit, with the same fit the committee's file uses (`gfFit`): those at 60% or more, ten at most,
  else the six best; under 18 only where a young person can serve, alongside an adult; the church's own marked "At your church". Each a tick, "I’d
  like to serve here", and **Not right now**; no box to type in. A ministry's id is its English name as a slug (`gfMinId`, = gifts.mjs
  `MINISTRY_IDS`). The choices go with the result (`body.wants` on submit and update; v10.85.0's waiting to send carries them), and a change after
  the result went goes by itself (op `wants` with this phone's own result token, `GF_WANT_MS` 1.2 s after the last tap; refused for now, it
  waits on the phone and goes at 30 s, 1, 2, 5 minutes or the server's own wait, and when the phone is online again). The line under them says
  "Sent to your pastor: 2 chosen." / "…not right now." / "Saved on this phone. It goes to your pastor with your result." No one can change another
  person's choices: only the token of that result. The sample report has none.
- **gifts.mjs gifts-1.6**: `wants` (known ids only, 12 at most, [] for Not right now; anything else 400 `bad-wants`) and `wantsAt` on submit,
  update, list and get; op `wants` {pub, rid, token, wants} (the token checked as update's; 30 an hour a result, then 429 `slow-down` with `retry`).
- **What the pastor sees** (never the answers): "Would like to serve in: …" under each row (`gfServeHTML`), on the report's pastor box and its PDF
  (`gfWantPastor`); in step 3, **Would like to serve** before Who could staff what (each ministry, who said yes), and a line in each staffable
  ministry (`gfStaffing`'s `want`); in Make the Case's **Who to ask**, those who said yes first, marked "Would like to serve" (`askWant`). The
  committee's file: an office lists who said yes first, marked (a blue square in the PDF, "Would like to serve here"), even below the fit's
  floor; every member has "Would like to serve in" and "Serving in" (the PDF under the row, the spreadsheet two columns, the page two lines).
  **committee.mjs committee-1.1** keeps `y`, `w` and `sv`. The roster keeps `wants` and `wantsAt` (`gfRosterMeta`), uPeople carries them.
- **From result to serving** (the pastor's own record, on his device: `uChurch().serving[person]` = {talked, asked, askedAt, since};
  `gfSvSet`, `gfServeWire`): beside each member **Talked with them** (tapped again undoes it) · **Asked to serve in** (what they chose first, then
  what they fit; under 18 only a young person's) · **Serving since** (a date). The counts at the top of See the results (`gfSvCountText`: "26 took it
  · 4 talked with · 2 asked · 2 serving"; ES "… la hicieron · … hablaron con usted · … invitados a servir · … sirven"). Nothing of it goes to a server,
  except "Serving in" inside a committee file he shares.
- **Mentor pairs** (`#gfmentors` under the results; `gfMentorSuggest`, `gfMentorPair`, `gfMentorUnpair`, `gfMentorPaint`): one who serves (Serving
  since), or a confirmed and willing member proven in a gift, beside a newer member who shares one of their three strongest gifts and is not
  serving; adults only on both sides; two at most a mentor, six suggested. **Pair them** records it (`uChurch().mentors` {id, a, b, an, bn, g, at,
  check}), shows it on both rows ("Mentor of …", "Mentored by …", the check-in three months on) and **Undo** takes it away.
- **Copies:** Save a copy holds both; Load a copy fills what this device lacks (`gfCopyMerge`), Combine joins them (`chMergeVal`).
- The demo: every third sample member chose two ministries (`gfDemoWants`).
- **privacy.html** (EN + ES, effective 20 December 2026, v10.96.0's date: both went live that day): the ministries a member ticks go with the result; the serving record and the pairs stay on his
  device; the committee's file may hold where members would like to serve and where they serve.
- Tests: `v97-gifts-serve` (new, 72; failing first on v10.95.1: 3 passed and 17 failed, `v124/logs/ff-v97-gifts-serve.log`) and
  `v97-gifts-wants-function` (new, 32); updated with notes: gifts-function, v72-plan-server, v85-gifts-safe (gifts-1.6), v85-committee and
  v85-nominating-file (committee-1.1). Checked in Chrome against the functions themselves (`v97/check/serve85.mjs` on 8975, gifts and
  committee on in-memory stores; `v124/check/shots97.mjs`, pictures `v124/shots/`, log `v124/logs/shots97-run3.log`): 52 checks, 0 failed: a member's
  phone in English and Spanish (two ticked and sent, Not right now, changed again), the pastor at 1366 and 390 (English; Spanish at 390): the counts,
  the rows and their three steps, mentor pairs suggested and paired, Would like to serve, the report's box, the committee's file, its PDF (7 pages)
  and spreadsheet; nothing alone on a row, no sideways scroll, no page errors, no function 500. `vocab.json` rebuilt for the stamps. Full suite:
  259 suites · 14,742 passed · 0 failed (`v124/logs/full-v97-run1.log`; v10.95.1: 257 · 14,638). Rebased on v10.96.0 (PR #92; the six stamps, this file and `vocab.json` the only clashes, privacy.html merged by itself at 20 December 2026): 261 suites · 14,835 passed · 0 failed (`v124/logs/full-v97-rebased.log`).

**v10.96.0 (20 Dec 2026, full lane) — the reach widens Churches nearby and Local history; the needs stay round the church.** The pastor:
*"everything should change if I choose a wider radius for example, you know you could do the immediate surroundings you can do the city and
then you can do the county … historic things and all that landmark should should go bigger but like for if you do county, obviously they'll be
too many things, but you can select the most the major the biggest things but like when you expand it, it should also show you know all the
Adventist churches first … there's a bar that has first it starts with Adventist churches … if you click county the Adventist churches in the
county it'll all show up on a map. The map will expand out … you can click all and then you can click whichever specific one you want like if
it's Baptist Presbyterian Methodist Catholic"*; and, of the needs: *"what the local church does and how we outreach and how do you know what
the community needs … should essentially be the surrounding areas around that church … we don't need to reach the city. We need to reach our
immediate surrounding community"*. Built on v10.95.1 (PR #91). Work folder `~/Ministry Work/Terrain-work/v123/` (patches `patch/p1-reach.py`,
`p3-churches.py`, `p4-load.py`, `p5-history.py`, `p6-hyline.py`, `p7-conf-late.py`, `p8-keep-list.py`, `p9-edge.py`, `p10-reach-es.py`, `p11-frame-more.py`, `notes96.py`,
in that order; `REACH` was renamed `REACH_L` by hand after p4, since Mail and doors' `REACH` already existed).
- **One reach** (`REACH_L`, `reachSet(r,anchor)`): the survey's top tabs (`#scope`) and a copy at the top of Churches nearby (`#cg-reach`,
  `data-cg-reach`) are the same choice, each follows the other, and the tab tapped stays under his finger (`scopeSwitch(anchor)`). The line
  under it (`.cg-reachnote`, EN + ES): "Churches and local history widen with the reach. The needs and how to reach them stay on the
  neighborhood around your church." `SCOPE` stays the tract for everything else.
- **What widens:** Churches nearby and Local history; the Brief and the report's figures follow the tabs as before. **What stays on the
  church's own neighborhood, at every reach:** Neighborhood needs and their ideas, Where to look (1.8 mi, its own + and −), Community resources
  (resources.mjs unchanged) and Holidays and seasons (unchanged).
- **Churches nearby by reach** (`loadCongregations(geo,r)`, `CONGS_R`, `CONGS_AREA`, `congArea`, `congInArea`, `congPoly`, `cgFrame`): the
  Neighborhood within 2 miles as before; Town inside the town's own border (TIGERweb, the county subdivision, else the place: `CG_TIGER_L`),
  else a 4.5-mile circle; County inside the county's border, else 10 miles, said so. The border is asked at 0.0003 degrees and a church within
  a tenth of a mile of it counts as inside (`CG_EDGE_MI`: found in Chrome, his own church at 10 Greene Rd is a few yards from County Line Road,
  and the county drawn at 0.001 degrees left it outside Bucks County). OpenStreetMap is asked for the border itself (`poly:`, the largest ring
  thinned to 280 points, `[timeout:60]`, 75 s). The map draws the border and is framed on it: centred on the border's own box, the border
  about nine tenths of the map (`cgFrame` gives `ctr`, `CG_FIT_STEP` 0.5; `mapGlCtr` for the camera, "Back to the church" and a refit); each
  reach is a map of its own (`spec.at` + `|county|b` …), so a reach changed never keeps another reach's camera or zoom step (found in
  Chrome: Town opened at the county's zoom; Bucks County, framed round the church, took a third of the map's width). The picture, when
  the live map cannot run, stays round the church. Kept on the device as before (`terrain-congs-v1`):
  12 neighborhoods and 12 towns or counties beside them (a key with "|"), 600 places a list, the border thinned to 300 points.
- **The tradition bar** (`cgTbarHTML`, `.cg-tbar`, `data-cg-t`, `CG.on`): Seventh-day Adventist on by default, then All, then the traditions
  as the tabs order them (most churches first), each a toggle, several at once; Adventist, All and the five largest in sight, then **More traditions ({n})** / Más tradiciones, which opens
  the rest in place after it and closes them again (`CG_TBAR_TOP`, `cgMore`, `CG.more`; at a county some twenty buttons stood before the map
  on a phone); the map shows the ones on (his own church always), the closed
  tabs below are unchanged. A tab's list shows the nearest 25, then **Show all {n}** (`cgShowAll`, `CG.full`: the rest added under them, the
  page gives back any move). Titles say the reach: "Who else is in Bucks County · 268 places of worship". Spanish throughout.
- **The conference's own Adventist churches** (`congConfList`, `congMerge`): OpenStreetMap had no Adventist church in Bucks County, so at every
  reach the page asks digital.mjs (op `points`) for the conference's list and adds each church inside the area (the 2 miles at the
  Neighborhood, the border at Town and County) unless an Adventist place
  of OpenStreetMap is within 150 m or is the same church (then it is marked as the conference's). Asked after the list is drawn, 20 s at most,
  never holding it up; a note card says where they come from. Needs the conference's Digital footprint reading (Pennsylvania has it).
  **digital.mjs digital-1.5** (`ptsLine`, `ptsRow`, `ptsAsk`, `points`; `PTS_CHUNK` 150, `PTS_RETRY_MS` 6 h, `PTS_MAX` 900): the addresses go to
  the Census Bureau's batch geocoder, never a name; kept at `p/<slug>` with the reading's date (a newer reading places them again).
  **digital-sweep** (still digital-sweep-1.1) forgets `p/<slug>` with the conference.
- **Local history by reach** (`hyReach`, `hyReachLine`, `HY_MI`): the study's own `near` tags (town · county · region, there since
  history-1.0): the Neighborhood the town's, Town the town's and the county's, County the county's and the region's (a history kept before the
  tags shows at every reach); the line under its title says which, and how to widen it; Historic places nearby within about 2, 4½ and 6 miles.
- **privacy.html** (EN + ES, effective 20 December 2026): the town's or county's border from TIGERweb and sent to OpenStreetMap at a wider reach;
  the conference's churches placed by the Census geocoder from their public addresses, never a person's name; its row in how long.
- Tests: `v96-reach` (new, 63; the framing and More traditions failing first on the first commit, `v123/logs/ff-v96-reach-frame-more.log`) and `v96-conf-points` (new, 29), both failing first on v10.95.1 (`v123/logs/ff-v96-reach.log`: 0 passed, 13
  failed; `ff-v96-conf-points.log`: `ptsLine` missing); updated with notes: v91-churches-on-map and v93-closed-tabs (they tap All: the map now
  opens on Adventist alone, his words), the pins of digital-1.4 (digital-function, digital-review, v60-1-signup-read, v72-plan-server,
  v83-1-one-church), v62-1-privacy (the date), v70-1-audit-r2a and v82-live-map (below). Checked in Chrome with the real Census, TIGERweb, OpenStreetMap and Wikipedia, and the real
  batch geocoder through the local digital function (`v123/walk.mjs`, `walk.sh`; pictures `v123/shots/`): 10 Greene Rd at all three reaches,
  computer 1366 and phone 390, dark and light, English and Spanish, in the order Neighborhood → County → Town → Neighborhood (each framed on itself: the border 0.86 of the map at County and at Town, the Neighborhood at its first zoom again); County: 268 places, the two Bucks Adventist churches of the conference's
  list, his own inside the border; Town: 15 places inside Warminster Township; the bar never moved when tapped or when the list came; no
  sideways scroll, no page errors. `vocab.json` rebuilt for the stamps. Full suite: 259 suites · 14,731 passed · 0 failed (`v123/logs/full-2.log`, after the framing and More traditions). Before the framing and More traditions (p11): 259 suites · 14,714 passed · 0 failed (the full run 14,710 and three stale checks, updated with notes and rerun: v70-1-audit-r2a reads the slot under the new reach bar (36, with a new check that the bar is Spanish from its first draw, which it was not: `p10-reach-es.py`), v82-live-map lists the new `tr-area` layer (84); the churches and map suites rerun on the final page; v10.95.1: 257 · 14,638).

**v10.95.1 (20 Dec 2026, quick lane) — any church of the conference opens the first time, in one tap.** The pastor, preparing to show
Terrain to his conference's leaders on 21 Dec 2026: *"maybe we can do one where they can choose a church in the Pennsylvania conference to
look at and then we can take a deep dive into that church. I think that's more convincing."* All 129 of its churches were then opened by name
on a local copy of v10.95.0 with the real Census (`~/Ministry Work/Terrain-work/v122/`: `all.mjs`, `deep.mjs`, `click.mjs`): 124 loaded. To
fixing what that found, before the call: *"Yes, its better to do all this"*. The page and about.html only; no function changed. Built on
v10.95.0 (PR #90). Patches `v122/fix/` (`patch951.py`, `about951.py`, `notes951.py`).
- **A slow Census is asked again by itself** (`censusFetch` in `raw`, through our server only; `CENSUS_AGAIN.waits` 0.7 and 1.8 s, and a
  little more at random): a timeout, a 5xx or a dropped connection is tried twice more before the page says anything failed; a refusal
  (401…) and "No match" are answers, never asked again. Meanwhile the line under the box says "The Census is slow just now. Trying again…"
  (ES too; `CENSUS_SLOW`, the lookup on screen only, never a quiet reload).
- **A listed church whose address the Census does not know is mapped by its place** (`acPoint`, only after "No match", `e.nomatch`; never
  when the Census is slow): the point kept with the church (`ch.pt`), else `AC_POINTS` (the five of Pennsylvania's list: Capital Area,
  Derrick City, Everett, Havertown, York Maranatha; keyed by house number, street and ZIP, so every way in finds it; each point read
  from public maps on 20 Dec 2026 and its Census tract checked; York Maranatha meets at Quickel Lutheran Church, its own website says, and
  its point is that church's; Havertown's is its block of North Edmonds Avenue), else, for any other church of a conference's list, the
  place search already behind the church box (`acGooglePoint`, places.mjs: the listed address alone is sent, and the answer is taken only
  when it is that house number, street and state). An address he types himself is never looked up there. The church keeps its own name and
  address. Every way that maps an address now goes through `acGeo` (Map it, a suggestion, the quiet reload, an `#a=` link).
- **A church tapped in Your churches opens** (`chMapOpen`, after `uSwitch` in the sheet's handler only): its survey loads by itself, as
  the sheet has always said ("Tap a church to see everything for it"); it waited for Map it. So back to his own church is one tap. Inside
  Spiritual Gifts and the Planner a tap keeps him there, as before; a church with no address opens the address box.
- **A lookup still under way for the church he leaves is dropped** (`uSwitch`): it could land after the switch and open the old church.
- **Never a second entry** (`geo.asked`, `ch.asked`, `chAt`, `geo.church`): the words an address was asked by are kept beside the Census's
  own when the two do not read as one place ("5645 Sr 309", "5645 STATE RTE 309"), and `uEnsureChurch`, `chAddDir`, `chNameFromList` and
  `chSameChurch` read both; the church open when its own address is mapped stays that church (two congregations in one building too).
- **Churches nearby's note in Spanish** ("Lea esto antes de sacar conclusiones…"), and the line when nothing is recorded; the English unchanged.
- **About Terrain lists all nine tools** by the main menu's names (Proposal, not Make the Case; Church Directory, Church Calendar and Promote
  added), English and Spanish; three across, one under 680 px (`.cards.tools`: never one alone on a row). The terms of service still say
  "Make the Case" (line 111) and do not name the newer tools: told him.
- Tests: `v95-1-open-any-church` (new, 48; failing first on v10.95.0: 4 passed and 21 failed, `v122/fix/logs/ff-v95-1.log`); v62-1-legal
  updated with a note (nine tools). Checked in real Chrome with the real Census: all 129 churches added from the list and opened by one tap (`v122/fix/list129.mjs`: 129 of 129, the middle
  one 2 s, the slowest 9 s, each in Pennsylvania under its own name, 130 on the device and none offered to Combine; the 124 of 19 Dec in the
  same neighborhood as then); the five typed by name (`all93.mjs`); to a church and back, a slow Census stood in (two timeouts to every
  question: it loaded by itself in 7 s), computer 1280 and phone 390 in Spanish (`click93.mjs`); About at 1366, 750 and 390 (`about93.mjs`).
  The place search (`acGooglePoint`) has only run against a stand-in: none of Pennsylvania's churches needs it. `vocab.json` rebuilt for the stamps. Full
  suite: 257 suites · 14,638 passed · 0 failed (the full run 14,637 and one stale check, connect-client's count of `memberLink()` guards,
  now 32 with `chMapOpen`'s, updated with a note and rerun: 88) (v10.95.0: 256 suites · 14,590).

**v10.95.0 (19 Dec 2026, full lane) — each church's own history, in Churches nearby; a question to start a conversation, in Local
history.** The pastor: *"is there a new section that talks about any historical things like Seventh-day Adventist the church or the
community … anything that could impact the way people act or even something that can spark conversation … especially you know when it comes
to churches maybe in the Church's section will be where you know the history of that church as much as possible will be written or
revealed"*. Built on v10.94.0 (PR #89). Work folder `~/Ministry Work/Terrain-work/v121/` (`patch950srv.py`, `patch950.py`, `ch.js`, `ch.css`,
`privacy950.py`, `privacy950b.py`, `tests950.py`, `notes950.py`).
- **A church's history** (block "v10.95.0 — A CHURCH'S OWN HISTORY" before Local history's: `CHH`, `chhKey`, `chhStudy`, `chhClean`, `chhHTML`,
  `chhPaint`, `chhTap`; `.chh` inside `.cg-mini`, under the map and its line): the button **History of this church**, asked only on that
  tap, never by itself (each study costs). Then: "Its story, since 1746", two to five sentences, what took place by year, each with its
  page, a question to ask its pastor or a longtime member, the day it was gathered and "Open the page before you quote a date", **Look
  again** on an unlocked device. His own church too ("To ask a longtime member"). None for "Unnamed place of worship". Said plainly: no
  page was found (never filled in), not gathered yet (a device that is not unlocked), the day's limit (12 churches a device), a fault with
  Try again. Each church has its own state, so one is looked up while he reads another; an answer that arrives above what he is reading
  moves the page by what it grew, so his line stays. Kept on the device (`terrain-church-history-v1`, 60 churches, a year; none 30 days).
- **The server:** advise.mjs **advise-2.10**, mode `church-history` (history's own road: registration → names → the kept history → the lock →
  the limits → the plan → the job), `church` {name, trad, addr}; kept at `h/<hash of the church's name, tradition, address, town, county, state>/<lang>` (two of one name are two churches) for every
  registered pastor near it, a year; `none` 60 days, and never in place of a history kept before. **advise-history.mjs history-1.1**: `CHURCH_SYSTEM`, `churchSchema`, `cleanChurch`; at
  most 6 searches and 5 pages. `sure` must be true (the very church: the town, the street or the people agree), else none. No one who
  serves or attends now, no child, no accusations, lawsuits, money troubles or quarrels; its teachings never weighed.
- **Sent:** that church's public name, its tradition (only when the map records one), its public address (never his own church's) and the
  names of the town, the county and the state. A church's address is now kept from OpenStreetMap's `addr:` tags and Google's answer
  (`addr` on a `CONGS` record, `d` in `terrain-congs-v1`; lists kept before have none until they are 30 days old, and work without it).
- **To start a conversation** (`ask` on each thing of Local history: one open question a neighbor would be glad to answer, gentle where it is a
  sorrow, never a way to turn the talk to religion; shown only when it is a question). Histories kept before have none: **Look again** brings them.
- **privacy.html** (EN + ES, its date unchanged, 19 December 2026): what is sent for a church, and a church's history kept a year.
- Tests: `church-history-function` (new, 24) and `v95-church-history` (new, 34), both failing first on v10.94.0 (`v121/logs/ff/`); updated: the
  pins of advise-2.9 and history-1.0, v93-closed-tabs (the line above the list). **The study has never run against the real service** (every
  test stubs it): the first real one is his. Checked in Chrome (`v121/walk.mjs`; pictures `v121/shots/`): phone and computer, dark
  and light, English and Spanish; with a true sample read from one church's own pages, an answer that arrived above his place moved his line by less than half a pixel while the box grew by 900 to 1,200; the button's press moved nothing; no sideways scroll, no page errors. Two faults
  found on reading it through, each failing first: a second look that found nothing replaced the kept history for everyone, and two churches
  of one name shared one history. Full suite: the numbers are in its pull request.

**v10.94.0 (19 Dec 2026, full lane) — Local history: what took place in the area and still touches the people there.** The pastor: *"I'd
like to add a section about the history of that specific area if there's any specific history war history, you know, signing history, you
know, Adventist history in in those areas you know things that that took place in that area that have affected the community that would be
awesome if you could do that a new section"*. Built on v10.93.0 (PR #88). Work folder `~/Ministry Work/Terrain-work/v120/` (`patch940srv.py`,
`patch940.py`, `hy.js`, `hy.css`, `privacy940.py`, `notes940.py`).
- **The section** (`#u-history`, right after Churches nearby, free version too; block "v10.94.0 — LOCAL HISTORY" before `hsSecHTML`: `HY`,
  `HY_KINDS`, `hyDraw`, `hyWake`, `hyStudy`, `hyWiki`, `hyTabsHTML`, `hyWikiHTML`, `hyClean`): closed tabs as Churches nearby's, in his order:
  War and battles · Treaties and signings · Adventist history, then Churches and faith · The people of this place · Work and industry · Hard
  days; a tab says its years and how many; inside, by year: the year large, the title, the place, what happened, **Why it matters here**, and the pages that
  say it. A kind with nothing has no tab. Nothing is asked before the section comes within 700 px of the screen (jsdom: a button).
- **Who sees what:** an unlocked device studies the place once (two or three minutes), then **Look again**; what it found is kept a year on
  the server and given to every registered pastor of that town, unlocked or not; anyone else, and the wait itself, has **Historic places
  nearby**: ten at most from English Wikipedia (two requests from the browser: `geosearch` 10 km round the church's point rounded to two
  decimals, then two sentences each), closest first; schools, stations and the towns themselves left out (`HY_YES`, `HY_NO`). Kept on the
  device too (`terrain-history-v1`, 8 places, a year).
- **The server:** advise.mjs **advise-2.9** (modes `history` / `history-status`: registration → the names → the kept history → the lock →
  the limits → the plan's allowance → the job), **advise-history.mjs** (history-1.0), **needs-sweep-1.3**. Never sent: the church, its address,
  the pastor, any figure. Adventist history is searched by name (the first company, a school, a hospital, a camp meeting); nothing found,
  nothing said. **Never run against the real service** (every test stubs it): the first real study is his; watch its time and how many items
  pass (the job record keeps the counts).
- **privacy.html** (EN + ES, effective 19 December 2026): Wikipedia's row (the location rounded to about a kilometer, the network address); the
  names of the town, county and state for the history; a place's history kept a year.
- Tests: `history-function` (new, 24) and `v94-local-history` (new, 22), both failing first on v10.93.0 (`v120/logs/ff/`); updated: the tests
  that pin advise-2.8 and needs-sweep-1.2, v62-1-privacy (the date). Checked in Chrome (`v120/walk.mjs`; pictures `v120/shots/`): phone and
  computer, dark and light, English and Spanish, with a true sample for Warminster read from the pages themselves, and once with the real
  Wikipedia list; a tab opens where it is, no sideways scroll, no page errors. Full suite: 254 suites · 14,532 passed · 0 failed (the full run 14,530 and two stale checks, v62-1-privacy's keeping times and v62-2-guest-pass's count of lock sites, updated with notes and rerun: 19 and 38; v10.93.0: 252 · 14,486).

**v10.93.0 (19 Dec 2026, full lane) — his own device opens any conference; Churches nearby: one map, then closed tabs.** The pastor: *"As for me, I should be able
to go to any conference and open it, but it's asking me to register before I go to every conference since I'm the builder of the creator shouldn't I
have a master code that allows me to unlock everything"*; then, of Churches nearby: *"I don't like the way that churches are positioned. All I have to do
is just have closed tabs when you click the close tabs. It will open those churches when you click those churches then it will open the one tab with the
map to break the flow of the screen when you're scrolling down."*; and, of a picture of it: *"my own church will show and it will show like all the different
churches around at the top that's all I like that look … as you go underneath you scroll down you'll see the different tabs for the different denominations
… we don't have to go to Deep … we do want to have a mini [map] when you expand every church"*.
- **Open any conference** (block "his own device" after `regEnter`: `OWN_PICK`, `ownCan`, `ownHome`, `ownOpen`, `ownGo`, `ownChurch`, `ownGate`, `ownHub`).
  The master code is the passphrase he has: a device unlocked with it (`aiOwner()`; a tester's or a guest's code never counts). There Change is
  **Open any conference**: the first page without the form, a state, a conference, open. His registration stays as it is (name, email, church, token);
  only `conf` / `union` move, with `home` {conf, union, at: the church open at home}; nothing is sent to the server, and `regPost` always sends his home
  conference. The main menu says which conference he is looking at (`#hubvisit`) with **Back to {home}**, which brings back the church he had open. He
  may map a church in any state (`run()`'s `OUTCONF` check is everyone else's). The Calendar, Digital footprint and Learn from other conferences read the
  conference open now (`confReset`); an answer that comes late never lands on another conference; his church's shared calendar is held while he is away
  (`calShareAway`). Every other pastor: Change as before.
- **One map, then closed tabs** (`cgMapHTML`, `cgTab`, `cgMiniShut`, `cgGo`; `#cg-mapw`, `.cg.trads`): the large map at the top with his church in the
  middle and every church round it, always, and one line under it (a number tapped: which church it is, with its directions). Under it ours, the traditions
  and **Nearest first**, one framed tab under another, all closed. A tab opens on its churches alone; what they teach is a closed line under them
  (`.cg-teach`). A church tapped, his own too, opens its small map under its name; the one open before closes, in whatever tab; tapped again, it closes. The
  name stays where it is on the screen (the page gives back a closed map's height). Gone: choosing traditions on and off the map (`CG.on`, the chips,
  `cgReveal`), `cgMiniShow`, the sticky map and the second column.
- **A number stands by its own church** (`mapBadgeSpots`): a point with no area of its own that would sit on the church at the middle goes to the clear
  spot nearest to it; pushed straight out one after another, number 1 (0.3 miles) had stood past the 2-mile ring. The numbered areas keep their rule.
- Tests: `v93-owner-any-conference` (new, 44) and `v93-closed-tabs` (new, 29), both failing first on v10.92.1
  (`~/Ministry Work/Terrain-work/v119/logs/ff/`); `v91-churches-on-map` and `v92-mini-maps` brought to the new layout, with his words. In Chrome with the
  real Census (`v119/walk.mjs`, `v119/tabs.mjs`; pictures `v119/shots/`): a California conference opened with nothing sent, a church there and one in
  Pennsylvania, the calendar, back home; the tabs on a phone and a computer, dark and light, English and Spanish: the name tapped never moves, one
  small map at a time, nothing past the edge, no page errors. Full suite: 252 suites · 14,486 passed · 0 failed (the full run 14,485 and one stale
  count, connect-client's guard sites: `ownCan` is never on a member's page, updated with a note and rerun: 88; v10.92.1: 250 · 14,434).

**v10.92.1 (19 Dec 2026, quick lane) — the needs are there after the conference is changed.** The pastor: *"when I clicked California and a church here it
didn't give me the community needs section and how to meet those needs"*. Nothing to do with California: `render()` moves the page's one `#u-needs` into
`#sections`, and `showGate` (Change, the code page) empties `#sections` so nothing of the last church is left under the first page. The section went with it,
`nsDraw` found no box and returned, and every survey after that had no needs until the page was reloaded (since v10.45.1).
- **`nsNode()`** gives `render()` the section, made again when it is not there; `showGate` also clears `NSM` (the last church's needs, which other screens
  read). Nothing else lives in `#sections` that a redraw does not make again ("Your church" is made by `gfChurchHome`).
- Tests: `v92-1-needs-after-change` (new; failing first on v10.92.0): Change, the form, Register, a California church, a need opened on its ideas, a second
  change, the code page, Spanish, the free version. In Chrome with the real Census (`~/Ministry Work/Terrain-work/v118/repro.mjs`): a Pennsylvania church,
  Change, then churches in San José, Loma Linda, Glendale and Berkeley, each with its needs and 36 ideas under the one opened.

**v10.92.0 (19 Dec 2026, quick lane) — Churches nearby: a small map in every list; nothing jumps to the top.** The pastor, the same day: *"when you
click the church where it is, it jumps up to the top every time. What I was thinking is when you click the church, whatever church it may be, the
bottom list that drops down and at the very bottom will be a mini map where you can see where it is in relation to the church. This way it doesn't
jump back up every time, and so that means there should be a mini map in every single one."*
- **One small map a list** (`cgMiniHTML`, `cgMiniBox`, `cgMiniDraw`, `cgMiniShow`; `.cg-mini[data-cg-m]`, the live map's key `cg-` + the tradition, `cg-all`
  under Nearest first): at the foot of the churches, before what they teach, drawn when the list opens, let go when it closes. His church ("Your church"),
  that list's numbers, the rings. **A name tapped** (`cgGo`): the map comes under the name, a line from his church to it (`spec.link`), its number larger,
  "1.9 mi northwest of your church" (`cgFrom`, `cgWay`: eight ways, EN + ES) and Directions; tapped again, back to the foot. A list of one church is drawn
  out from the start. `CG.m[k]` {at, pick} is each list's own state; kept when the section is drawn again, gone for another church.
- **The page never moves**: gone are "Show on the map", `cgSee` and every scroll to the large map. When the map was above the name tapped, the page gives
  its height back at once (`scrollBy`), so the name stays under his finger. A number tapped on any map names that church there (`cgPin`), and that is all.
- **The large map stays** on top: ours first, Show every church / Only our own, a chip a tradition on it (a tap takes it off: `data-cg-off`).
- Both maps come from `cgMapBox(o)`. A small one: no mouse wheel (the page scrolls past it), + and − in a row, at most four live at once (`S.mini` in
  `mapGlMake`: the one open longest goes back to its picture until a church of its list is tapped). Its picture's marks are drawn 1.45 times as large and
  the picture is as near as still holds every church it is about (`cgMiniAdj`), so it reads on a phone where the live map cannot run.
- Tests: `v92-mini-maps` (new, 46; failing first on v10.91.0); v91-churches-on-map updated with his words (55). Measured in Chrome eight ways (phones of 390
  and 320, computer 1366 and 820, dark and light, EN + ES, live and picture) with real presses: every list opened, a church tapped, one below it, one above
  it, the same again: the name and the page stay where they were, and every church the map is about lies inside it (`~/Ministry Work/Terrain-work/v117/
  cg.mjs`, `patch920.py`). The full suite's count is in the pull request.

**v10.91.0 (19 Dec 2026, quick lane) — Churches nearby: our own first, every row opens on its churches, and they go on a map.** The pastor, with a
picture of the section on his phone: *"This section is kind of strange because it highlights our church or [Adventist] churches, but there's nothing
you can do, it's just always highlighted and it's in the middle. It probably should be at the top and the other churches should probably, when you
expand it, you can add them and show them where they are on the map."*
- **The rows** (`doctrineRow(key,count,pct,label,kind,g)`; `g` a group of `cgModel`; without it, as before): Seventh-day Adventist first and boxed only
  while open, like the rest; then the largest first; "denomination not recorded" last. Every row opens, his own and the unrecorded too: **Show on the
  map** / Take off the map, its churches nearest first (number, name, miles, Directions), then what it teaches. None of ours: the "No other Adventist
  congregation" line stands over the rows. The note under the rows that named the Adventist churches is gone (its row does it).
- **The map** (block "CHURCHES NEARBY, ON A MAP"; `CG`, `cgBox`, key `congs` of the live map, its picture where the live map cannot run): 1 and 2 miles round
  the church, opening with ours on it. A church has one number, its place by distance, in the list and on the map; the one at the middle (ours, under
  0.12 mi) is drawn as the church, no number. Colour is the tradition's (`CG_HUES`, `--tk`: its bar, its numbers, its pins): ours green, the four largest
  others one each, the rest grey. Under it the church tapped (name, tradition, miles, Directions), then **Show every church** / Only our own and a chip for
  each tradition on the map (a tap takes it off). Beside the list on a computer (it stays in view), over it on a phone.
- **Nothing jumps**: adding or taking off redraws the map in place (`cgRedraw`: the live map moves into the new box), open rows stay open, the page moves only
  when he asks for the map from a row and it is out of sight (`cgSee`). A name tapped shows his church and that one together. `CG` begins again for another
  church; nothing new is stored or sent.
- The live map's pins (`spec.pins`; `nums[].pin` {c, nm, i, pk}): a colour and a name each (`tr-name`, left out where it would crowd), `tr-keepp` in place of
  `tr-keepb`. The other maps are unchanged. Names from OpenStreetMap are only ever words (`esc`, or a text field). "Nearest first: all n" replaces the list of 12.
- **Printed**: every live map (this one, Where to look, the Planner's) in a box of its own size, made smaller to fit the page (`--pw`, `--ph`, `--pz`, set
  at `beforeprint`): it stood small in a corner of a dark box. The bars' grounds are light on paper from the dark screen too (`--panel2`).
- The traditions' names in Spanish (`CG_ES`). The count says "n places of worship" (not "on the map": the map holds what he puts on it).
- Tests: `v91-churches-on-map` (new, 59; failing first on v10.90.0); v87-1-churches-nearby updated with his words. Seen in Chrome eight ways (phones of 390 and
  320, computer 1366 and 820, dark and light, EN + ES, the live map and the picture) with made-up churches, added, taken off, tapped
  (`~/Ministry Work/Terrain-work/v116/cg.mjs`, `patch910.py`), and printed. The full suite's count is in the pull request.

**v10.90.0 (19 Dec 2026, quick lane) — The Brief and the report's cards: a pie for a share, a named bar for each place.** The pastor, with a picture
of each from his phone: *"I don't think these two sections visually reflect what they are trying to show. Please make them more clearer graphs
or pies to describe it better."* The ring's empty part could hardly be seen on the dark screen, and nothing on it said the notch was the county;
the cards' three ticks on a line did not say which place was which.
- **One share is a pie** (`sharePie`): the whole circle always seen (the hue at 20%, an edge at 60%), the slice in the hue from the top, clockwise.
  66 px in the Brief and a need's figures, 36 px at the top right of a report card whose figure is a percentage (`fmt===fmtPct`).
- **A comparison is bars** (`placeBars`, in place of `tick`): the neighborhood, the town and the county, each with its whole name (`placeName`: no
  "Nbhd", no "Vecind."), its figure and a bar from zero, the longest of the three the full width (the age and the Gini index keep their own
  scales); the area he is reading in colour, the others grey. A container query: name, bar and figure on one line from 215 px, else the bar
  under them. One place alone draws none.
- **The words** (`vsCounty`): "Lower than the county", "About the same as the county", "Higher than the county · stands out", read from the
  figures as shown (whole percents; under two points apart is "about the same"). It had said "−13% vs
  county" for 9% beside 22%: thirteen points, not percent. Each Brief card says what its whole is ("of households"). The key's "Nothing here is
  far from the county average" was untrue of renters at 9 beside 22: "far above the county", which is what it checks.
- **"<1%"** (`fmtShare`) on these cards and bars for a share above nought and under half a percent: "0%" read as nobody beside a bar that was not empty.
- The same two pieces draw the Brief, a need's figures (`nsFigsHTML`) and every card of the report (Economy, Wealth & hardship, Housing, People,
  Families & age, Language). `statRing`, `tick` and their rules are gone, v10.89.1's for the rings with them; the donuts and gift wheels unchanged.
- Printed from the dark screen, the words are black: the print colours now name `:root[data-theme="dark"]` too (its own tokens had won, and
  the headings, the figures and "Neighborhood" printed gray).
- Tests: `v90-pies-and-bars` (new; failing first on v10.89.1); nine suites updated with his words. Seen in Chrome in five sizes and both
  screens with the figures from his pictures, then on the survey of 10 Greene Rd (three scopes, an opened need, EN + ES: nothing out of its
  card, a row's numbers and bars level; `~/Ministry Work/Terrain-work/v115/pies.mjs`, `survey.mjs`, `patch900.py`, `tests900.py`). Full suite:
  247 suites · 14,310 passed · 0 failed (v61-audit's old rule updated and rerun; v10.89.1: 246 · 14,285); then the print line and its own
  check, the 24 suites that read printing or the dark screen rerun, 0 failed.

**v10.89.1 (19 Dec 2026, quick lane) — Churches nearby: a name never runs over its bar; the circular graphs on the light screen.** The pastor's phone, a picture: "NONDENOMINATIONAL" over
its bar, each bar above its number. The interests sheet's `.tlab` (capitals, wide spacing) and `.tbar` (a row of buttons, 12 px under it) share
the names of the tradition rows' parts and came in. `.trow .tlab` and `.trow .tbar` now say all of it themselves; at 640 px and under the name and
its number have one line, the bar the next.
- Every tradition's row seen in Chrome at six sizes, old and new (`~/Ministry Work/Terrain-work/v114/rows.mjs`; `patch891.py`).
- The phone walk had not seen it: it looked for what passes the screen's edge. `h/cdp.mjs` has a second check now (`SPILL_LOG=<file>`): words that run
  out of their own box ("HITS" when they land on something). Every tool walked again with it (`v114/logs/spill.txt`).
  It found one more: the heat table's "M. Oeste" on a Spanish phone, 4 px into its neighbour ("M. Oes." now).
- **The circular graphs on the light screen** (the pastor: "the circular graphs on the light screen, not the dark mode … look a little bit
  strange"). One block of `@media screen` rules after v10.87.2's: a ring's empty part in its own colour, pale, all the way round (it could not
  be seen); no glow on white (a smudge there; the card's coloured edge says it stands out, so the key now says "highlighted cards", true on both
  screens); the county's notch dark, a clear space under it (`line.cmpb`, drawn on white only); the donuts' card white; the gift wheels' paler
  bars .62 and their empty places a step stronger. `donut()` on the light screen: six steps from a shade darker than the hue to a 32% tint on
  white, 1.4 of white between slices; the dark screen's as they were. The glow was cut off square on both screens (`.ring` overflow visible).
  A downloaded chart is always on white: its words in dark ink (from the dark screen they were white on white). Seen side by side in Chrome
  with made-up figures (`v114/circ2.mjs`).
- Tests: `v89-1-tradition-rows` and `v89-1-light-circles` (new), `rings-and-signal` (the key's words). jsdom does not weigh selectors, so they
  read the rules as written. `vocab.json` rebuilt for the stamps.

**v10.89.0 (19 Dec 2026, quick lane) — The first page's map stays still and comes nearer.** The pastor: *"When I click on the map, it jumps down
or … the screen jumps up to the top. It shouldn't move at all. It should just highlight the state"*, and *"instead of having all those buttons for
the Tiny states underneath the map … make it so you can just zoom in"* (pinch on a phone or iPad, the wheel on a computer; Canada, Bermuda and
Guam stay under it).
- **Still:** `umPick` scrolled the list into view (down 339 px at most), and a shorter list made a shorter page, which pulled it up (152 px). No
  scroll now; `umStill` keeps the page's length under where one stands (room at the foot of `#gate`, only while needed), for the search box too.
  The line under the map (`#umtip`) says what was chosen and that the list is below.
- **Nearer:** `UMZ`, `umPut`, `umDraw`, `umZoomWire`: two fingers, the wheel or trackpad, + and −; once near, one finger or the mouse held down
  moves it. The frame never changes size (a transform on `.um-z`). A wheel scroll that began on the page goes on past the map; wheel down over the
  whole map is the page's. `UM_FIT`: where the ten small states' letters stand and when they fit; all 51 shapes are buttons now. Gone: `UM_PIN`,
  `UM_SMALL`, the letters beside the map with their lines, the buttons under it.
- Tried with real presses, pinches, wheel turns and drags in Chrome, five screen sizes (`~/Ministry Work/Terrain-work/v113/`: `move.mjs`, `zoom.mjs`;
  `patch890.py`). **Not tried in Safari** (no Xcode on this Mac): the touch code prevents Safari's own page zoom by `touch-action` and the gesture
  events; the pastor's iPad is the first real check.
- Tests: `v89-map-zoom` (new); `v88-real-map` (the ten buttons are gone on purpose). `vocab.json` rebuilt for the stamps.

**v10.88.9 (19 Dec 2026, quick lane) — The QR code file comes from Terrain's own site.** The pastor said *"Yes"* to keeping it here (19 Dec 2026).
Every code (Promote's pieces, the gifts link, connection cards, the live slides) waited on cdnjs; with that site down or blocked none was drawn.
- `lib/qrcode.min.js` is qrcode-generator 1.4.4, byte for byte the cdnjs file (sha512 = `GF_QR_SRI`), with its MIT license beside it
  (`LICENSE-qrcode.txt`). `gfLoadQR` asks for `GF_QR_OWN` first and cdnjs only if that fails, as `gfLoadJsPDF` does; both pinned.
- Seen in headless Chrome with cdnjs blocked (`~/Ministry Work/Terrain-work/v112/block.mjs`): v10.88.8 draws no code, v10.88.9 does, and it reads
  back (`v111/qrread`). The patch is `v112/patch889.py`.
- Tests: `v88-9-qr-own` (new, 12; failing first on v10.88.8: 4 passed and 8 failed); `gifts-shortlink` follows the new order. `vocab.json` rebuilt
  for the stamps. Still from cdnjs: JSZip (Promote's "everything in one file") and MapLibre (the map), each pinned.

**v10.88.8 (18 Dec 2026, quick lane) — Promote checked from end to end.** The pastor: *"we're gonna go through every single one and every
single tool in this app and make sure everything is solid"*. The eighth and last of the tools. Walked in headless Chrome
(`~/Ministry Work/Terrain-work/v111/`: `promo.mjs`, `wide.mjs`, `leads.mjs`, `keys.mjs`; every piece's real PDF as a picture by `paper.mjs`; the
Picture look by `pic.mjs`, every line's printed size by `small.mjs`; a stand-in picture, never OpenAI; the patches `v111/patch888.py`, `888b`,
`888c`, `888d`, in that order). Each fault below was seen on v10.88.7 first.
- **The address** (`pmAddrParts`, `pmNiceAddr`): the Census's own form gave "PA" as the town and all capitals on the flyers. Any form is read
  now, and one all in capitals is written as people write it; his own typing is never touched.
- **An event of several days or nights** (`d2`, "Last day (if several)"; `pmLast`, `pmSpan`): the pieces and all the words said its first day only.
  It comes filled in from the Calendar and the Planner, and Promote says "Under way, through…" while it runs.
- **Changed in the Calendar or the Planner, changed here too** (`e.from`), unless he wrote his own words over it. The last words typed are
  kept when the page closes (`pmFlush`); a second "+ New event" goes back to the empty one; a painting is kept when the device's store fails for
  a moment; the keyboard keeps its place (`pmKeepFocus`).
- **The printed pieces** (the block after `pmWrap`): a long place name, verse or subtitle takes another line where it ran off, shrank or was cut
  (`pmLines`, `pmWrapEven`, `pmPlaceLines`); what is offered stands two or three to a line, evenly (`pmDots`); the leaves and the church stay
  off the words. **Nothing on paper is under 7 points** (`PM_MIN`, `pmScan`; the Post Office's own box apart): the code's line was as small as
  4.7, the verse's reference 4.5. A new line on a piece must keep to it: the test reads every piece in every look.
- **The Picture look:** a long title set by Terrain ran into the date on the wide mailer; it now keeps to the room above the details. The poster's
  details are larger, to be read from a few steps away.
- **The words:** right with facts missing (`[the place]`, `[the date]`), "an evening", months as newspapers write them, "It starts Friday… and
  runs through…", "Yes. There's no cost to come" for worship (an offering is part of it).
- **On a phone** nothing runs past the right edge (it was 273 things; "PDF (print shop)" and the words of the scripts were cut). A link from the
  dated list lands below the header. Spanish times as the Calendar writes them. The dark screen's small captions 4.5 to 1.
- **Every tool walked once more on a phone** (21 runs, English and Spanish; `v111/right-jobs.txt`) with an edge check in `h/cdp.mjs`
  (`RIGHT_LOG=<file>`) that logs whatever passes the right edge or is cut off by a box that hides it: nothing in
  any tool (it names only the small gift wheel's labels, hidden on a phone on purpose since v10.60.1).
- Tests: `v88-8-promote-solid` (new, 60; failing first on v10.88.7: 16 passed and 31 failed, `v111/logs/ff-v88-8-promote-solid.log`). `vocab.json`
  rebuilt for the stamps. Full suite: 242 suites, run whole by GitHub on the pull request.

**v10.88.7 (18 Dec 2026, quick lane) — The Church Calendar checked from end to end.** The pastor: *"we're gonna go through every single
one and every single tool in this app and make sure everything is solid"*. The seventh of the tools. Walked in headless Chrome with a made-up
church's year (`~/Ministry Work/Terrain-work/v110/cal.mjs`, `rep.mjs`: light and dark, computer and phone, English and Spanish, the link
made, the members' page, the .ics, the PDFs as pictures; the patches `v110/src/patch887.py`, `patch887b.py`, `patch887c.py`). Each fault below was
seen on v10.88.6 first.
- **One day off a repeating event** (`ev.x`, days kept by `calEvClean`, left out by `calOcc`; `calOccAll` is every day): its only Delete took
  the whole year's. Now **Not on this day** beside **Delete every one**; the form names the days off, with **Put them back**. Members' calendars
  get the event in stretches (`calPieces`, ids `…-s1`), so the function and the .ics are unchanged.
- **The members' copy never falls behind quietly** (`calShareLater`, `calShareWatch`, `calShareRetry`, `calShareBehind`): a change the server
  or the network refused was dropped until the next change. It is tried again after 15 s, a minute, then every five, when the phone is online
  again and when the page is put away (`keepalive`), and the calendar says so until it arrives. The same when the conference's dates did not load
  (asked for again first).
- **An event of several days is one line** in the list, with its days (`calSpan`): a week of prayer took seven. The church's own events come
  first when a day is full (`calPick`). The first day moved takes the last day and "until" with it.
- **What comes every week is said once**: under "Every week" on the members' page (`calMemberWeekly`; 190 lines were 35) and in both PDFs
  (`calPdfGroups`); the year's PDF 3 pages, not 5; its columns level, no month's name alone at a column's foot.
- **The PDFs lose no name**: a title gets up to four lines while its box has room, the place giving way first; a name in letters the PDF has
  not (Korean, Russian) prints its kind, never an empty line, and he is told which (`pdfLost`); the key names only the colors on the page.
- **The keyboard keeps its place** when the page is drawn again (`calFocusKey`, `calFocusBack`). No clipboard: the address is shown, marked.
- **Spanish:** headings start with a capital; "· primer día" / "· último día" fit one thing or two. **On a phone** the buttons grow with their
  words and stand two across. The dark screen's small captions 4.5 to 1.
- Tests: `v88-7-calendar-solid` (new, 44; failing first on v10.88.6: 12 passed and 26 failed, `v110/logs/ff-v88-7-calendar-solid.log`); updated with
  notes: v81-calendar (six words and places that changed on purpose), v88-5-compare-solid (its own dark rule found by name). `vocab.json` rebuilt for
  the stamps. Full suite: 241 suites, run whole by GitHub on the pull request.

**v10.88.6 (18 Dec 2026, quick lane) — The Church Directory checked from end to end.** The pastor: *"we're gonna go through every single
one and every single tool in this app and make sure everything is solid"*. The sixth of the tools. Walked in headless Chrome with 21 made-up
families (`~/Ministry Work/Terrain-work/v109/dir.mjs`: light and dark, computer and phone, English and Spanish; the book as pictures; the patch
`v109/patch886.py` with `v109/src/`). Each fault below was seen on v10.88.5 first.
- **No photo is lost when two churches are combined** (`dirDb`): whoever asked while the photos' store was still opening was told there was
  none, so 1 of 6 came over. One opening now, shared (`DIR_DB.open`); Promote's pictures use the same store. `chMergeDir`: a family in both
  churches is one, its blanks filled, every photo brought over and the copy's removed.
- **A family once** (`dirTake`, `dirSame`, `dirPlain`, `dirNames`): the same list brought in twice, or a copy loaded where it was saved, doubled
  everyone (21 became 42). Same family name and the same adults, or a phone, email or address in common: known; blanks filled, what differs
  kept and named. Two families of one surname stay two. In a copy, a family edited later on the other computer (`at`) brings its newer words.
- **The clerk's list** (`DIR_COLS`, `dirFromRows`, `dirReadText`): Home phone, Cell phone, City, State, Zip and the like are found; a file
  saved by Excel on Windows keeps its accents; an Excel workbook is named as one; what could not be read stays in the box; the answer stands
  under the part it answers.
- **A photo to its own family** (`dirPhotoFor`): "Smithson.jpg" went to Smith. The whole name now; two families of one name need a first name
  in the file's. A photo the device has no room for is said, never counted.
- **The book** (`dirPdfDoc`, `dirWrap`, `dirFit`): no name broken inside a word, no email or address cut, who's who whole names in three even
  columns ("Yésica" in one piece), a cover title of several lines clear of the line under it, "1 family", every text through `gfPdfClean`
  (the pastor's note paragraph by paragraph); names in letters the PDF has not (Korean, Russian) are told after it is made (`dirLost`).
- **The list:** accents and phone digits found (`dirHit`), only the families redrawn as he types (`#dir-rows`), "No family matches", "Removed:
  …", whole names, phones and emails, the Find box the full width on a phone, the form with nothing alone on a row, the dark screen at 4.5 to 1.
- Tests: `v88-6-directory-solid` (new, 30; failing first on v10.88.5: 4 passed and 25 failed, `v109/logs/ff-v88-6-directory-solid.log`).
  `vocab.json` rebuilt for the stamps. Full suite: 240 suites, run whole by GitHub on the pull request.

**v10.88.5 (18 Dec 2026, quick lane) — Compare your churches, with Digital footprint, checked from end to end.** The pastor: *"we're gonna
go through every single one and every single tool in this app and make sure everything is solid"*. The fifth of the tools. Walked in headless
Chrome (`~/Ministry Work/Terrain-work/v108/`: `ch.mjs` every part, `chflow.mjs` every button, `hdr.mjs` the header at 8 widths; made-up
churches and findings; light and dark, computer and phone, English and Spanish). Every button worked (Combine, Rename, Remove, the picker,
the filters, Find a church, Copy, the PDF, Make it a proposal). What was wrong, fixed:
- **The report for the communication team, as a PDF** (`dfPdfDoc`, `dfPdfDocAt(…,k)`): plain lines, and without "The words, ready to paste" that
  the screen shows. Now the papers' green band, hanging bullets and numbers, the words to paste in a box (`dfWordsFor`), page numbers, its foot in the
  page's language; a line or two over the page is drawn at 96% or 92% when that saves the page. `__dfLog` still holds every line for the tests.
- **The header's church button holds the whole name** (`.whoami .chbtn` 300 px, it was 220: "Bucks County SDA C…"); with 10 px sides the
  conference still fits beside it in English.
- **Read on both screens:** "Not read" and its kin in --ink2 (they were 4.27 and 3.28 to 1); a church already added in the picker is not faded
  (3.03); the dark screen's small words in this tool, its two sheets, the header and the foot 4.5 to 1 (`--ink3:#8A95A3`).
- **In the middle:** "Load a copy" in its button; the report's paper in its box.
- Tests: `v88-5-compare-solid` (new, 30; failing first on v10.88.4: 12 passed and 18 failed, `v108/logs/failing-first-on-v10.88.4.log`).
  `vocab.json` rebuilt for the stamps. Full suite: 239 suites, run whole by GitHub on the pull request.

**v10.88.4 (18 Dec 2026, quick lane) — Learn from other conferences checked from end to end.** The pastor: *"we're gonna go through every
single one and every single tool in this app and make sure everything is solid"*. The fourth of the tools. Walked in headless Chrome with every
section and resource tab opened (`~/Ministry Work/Terrain-work/v107/conf.mjs`; light and dark, computer and phone, English and Spanish): no
page errors, no sideways scroll. What was wrong, fixed:
- **Every row full** (`cmpRowSizes`, `cmpFullRows`, called by `cmpCardCols`): as many a row as fit, the rest shared out so no row is short by
  more than one, the fuller rows first (a grid of the two sizes' product, each card its span): At a glance and Strengths and What we could
  learn (five: three and two, both full), the chooser's names (thirteen: five, four and four; a lone name had stretched across the row).
  `tsNoLone` asks for them first, so a section opened, a window resized or a list redrawn keeps them. A phone keeps the grid's own columns.
- **Figures on colour read on the dark screen** (`cmpInkOn`): black or white, whichever reads better, as light already did (white on the middle
  greens was 3 to 1); the counts on the resource tabs at full strength; the tool's small captions 4.5 to 1 (`#cmp{--ink3:#8A95A3}`).
- **Month by month on a phone:** a year with only one month to stand over is left out ("'25" was cut).
- **American words** in everything served (about 110 in 38 files of `tools/conferences/src/`; data version `f8fa8d3178f4`, the same events, shares and check
  date). Conferences' own titles and quotations keep their words. The monthly refresh must write American English: the new test reads for it.
- Tests: `v88-4-conferences-solid` (new, 20; failing first on v10.88.3: 5 passed and 15 failed, `v107/logs/ff-v88-4.log`); v87-2-light-contrast
  updated with a note (the dark screen's ink). `vocab.json` rebuilt for the stamps. Full suite: 238 suites, run whole by GitHub on the pull request.

**v10.88.3 (18 Dec 2026, quick lane) — The Evangelism Planner checked from end to end.** The pastor: *"we're gonna go through every single
one and every single tool in this app and make sure everything is solid"*. The third of the tools. Walked in headless Chrome
(`~/Ministry Work/Terrain-work/v104/plan.mjs`; every printout to PDF by `planprove.mjs` before and `planprove2.mjs` after, pictures by
`pdfpages` and `sheet.py`; made-up people; light and dark, computer and phone, evangelism and revival). Each fault below was seen on v10.88.2
first. The patches: `v106/patch883.py`, `883b`, `883c`, `883d`.
- **Nothing he typed is lost.** Building the plan again wiped every name on the roster (`planRosterKeep`; the demo's names never reach his
  plan). A new opening night, or the church's name spelled another way, hid the whole record book, whose key is church and date:
  **`recsCarry(prev,next)`** moves it ("Saved on this device. Your record book moved with it."), never from the demo or a revival, never over a
  book with something in it, and not when the meetings are past and the new date is more than 45 days off (a later series has its own book).
  A book left behind is offered once on Track (`recsOther`, `#t-bring`). A full device is said (`recsSave`), not swallowed.
- **A backup opens on any device** (`#pl-backup` beside Build; `repRestore`, `planClean`): it brought back the records only, and only where a
  plan stood already, so a new phone had no way in. Now the plan, its names and the records; every field made sound first (`recsClean`); asks before
  it replaces his own plan or records; its message stays on screen.
- **Track is drawn in place** (`trackFresh`, `trackPeople`): typing redrew the list, so Tab after Attendance lost the cursor and a person's line
  stayed "(no name)". A person's line is a button, the chips say pressed, Remove names the person. **Only nights on which someone was marked
  present count as missed** (`visitQueue`): nights not yet entered had put everyone on the visiting list. On a phone all six tabs are in sight.
- **One printing sheet** (`planPrint(kind,html)`, `#printroot`; `body[data-print]>*:not(#printroot)` hidden): a form printed after a report
  had the report over it, and the sign-up sheet came with fifteen blank pages. **Every Planner printout goes through `planPrint`.** The plan is 10
  pages, not 16: the countdown as paragraphs, no forced pages (`.pg` gone), a line to write on where a role has no name, the budget's lists two
  across. The visitation card is one sheet. No line begins with a bare "·" when no church is named.
- **Words:** American English on every form and letter; plurals; the promise of forms "coming next" is gone; the card's blurb no longer
  promises a back it does not have. The Planner stays in English on the Spanish screen (v10.61.1). The dark screen's small captions 4.5 to 1.
- Tests: `v88-3-planner` (new, 49; failing first on v10.88.2: 3 passed and 29 failed, `v106/logs/ff-v88-3-planner.log`); v64-word updated with a note (its two
  headings flow on the printed plan). `vocab.json` rebuilt for the stamps. Full suite: 237 suites, run whole by GitHub on the pull request (v10.88.2: 236 · 13,989 passed).

**v10.88.2 (18 Dec 2026, quick lane) — The Proposal checked from end to end.** The pastor: *"we're gonna go through every single one and
every single tool in this app and make sure everything is solid"*. The second of the tools. Walked in headless Chrome against the functions
themselves (`~/Ministry Work/Terrain-work/v104/`: `ministry.mjs`, `buy.mjs`, `need.mjs`, the papers as pictures by `papers.mjs`; a made-up
pastor and church; light and dark, computer and phone, English and Spanish): a ministry, a purchase and a project from the first tap to the
papers, Present live with a phone following, the link, a need's idea to its proposal and back, the follow-up plan, the connection card, a
neighbor's phone, the pastor's list, a paper card, delete. What was wrong, fixed:
- **The recommended option stays the one he sees** (`buySuggestPick`): it was "better" until the first way to pay was typed, then the
  cheapest, so the motion changed its price by itself. Now always "better" when there is one, else the cheapest.
- **The plan always adds up** (`buyFundClose(m)`, `BUY_SL.fundL`, `buyFundParts`, `buyPdfMeter`): a plan short of the cost printed a Total its
  own lines did not reach. The slide, the handout and the Proposal now end "Still to be raised $1,011" then "Total"; a plan over it ends
  "Planned in all" then "Cost", with the cost marked on the meter; the motion says "with $1,011 still to be raised". Step 5's tick waits for
  steps 3 and 4 (`buyStepState`).
- **The PDF maker comes from Terrain's own site** (`lib/jspdf.umd.min.js`, `GF_JSPDF_OWN`): cdnjs second. Same bytes, one integrity value.
- **"Why here" is the finding's own figure** (`casePropHTML`): an idea opened from a card's second finding showed the first one's on its proposal.
- **The QR code's box** says "Drawing the QR code…" while it is on its way (`.cp-qr.wait`), never an empty white square; its library is asked twice.
- **The connection card:** on the neighbor's phone a message about what is missing goes as soon as it is filled in (`cnFormMount`; it stayed under
  Send), no ring round headings the page moves to, the private note's line clear of its box; in his list the Spanish Export wraps inside the
  sheet, a paper card's boxes stand beside their words, Close stays at the top right, choices turned off can be read, "1 nueva." for one.
- **The header never cuts a name** (`.whotxt` wraps so the conference drops whole; 561–899 px the church's name whole with Change and Tester code
  as pictures, as on a phone; in Spanish to 1059 px; no version tag at 700–759 px). Measured at 14 widths, English and Spanish.
- **The dark screen:** finished step numbers and the stages' numbers in dark ink, the tool's small captions at 4.5 to 1 (`.cs{--ink3:#8A95A3}`).
- **American words** through the tools and the library (neighbor, program, counselor, license; "rota" is "schedule" or "team", "leaflets" "flyers"): 23 library
  ideas in 17 themes (hash `5817379a6879`, 3,158 ideas as before), the rules, the built-ins, the papers. Scripture and Ellen White keep their own words.
  **Still British:** `tools/conferences/src/initiatives.json`, left for the Learn from other conferences check (a change there moves
  `conferences/index.json`'s `v`). Write new words in American English: `v88-2-proposal` reads for British ones.
- Tests: `v88-2-proposal` (new, 51; failing first on v10.88.1: 6 passed and 45 failed, `v105/logs/ff-v88-2-proposal.log`). Updated with notes:
  buy-core, buy-ui, case-model, case-review39, case-slides, case-verses, gifts-pdf, timing-options, v40-accuracy, v42-core, v42-proposal,
  v45-survey, v70-1-audit-survey, v75-proposal-words; v43-ongoing-golden (501 of its 535 keys written again, all English: each old output
  with the listed word pairs changed is the new one byte for byte, `v105/gold.cjs`). `vocab.json` rebuilt for the stamps. The built-in ride idea's word
  ("Not a bus") was changed after `ideas/` was built; idea-library-build caught it and `ideas/` was built again (`case-complete39` updated too: "the
  schedule kept"). Full suite: 236 suites · 13,989 passed · 0 failed (`v105/logs/`: 47 suites that read no ideas from the first run, the other 189 after the rebuild;
  v10.88.1: 235 · 13,937).

**v10.88.1 (18 Dec 2026, quick lane) — Spiritual Gifts checked from end to end.** The pastor: *"we're gonna go through every single one and
every single tool in this app and make sure everything is solid"*. The first of the tools. Walked in headless Chrome against the functions
themselves (`~/Ministry Work/Terrain-work/v103/`: `gifts.mjs` and `flows.mjs`, made-up people; light and dark, computer and phone, English
and Spanish): the link and QR code, the 105 statements, the heart questions, the report and its PDF, the result arriving by itself, a member
who stops and comes back, a friend's answers, someone under 18, demo results, the nominating committee's PDF and spreadsheet, Save a copy and
Load a copy on a new device, deleting, the Sabbath slides. All worked; what was wrong, fixed:
- **Today is the day where he is** (`dayISO(d)`, before `repStamp`): twelve places took the date from `new Date().toISOString()`, London's day,
  so every result, report, PDF name, backup, shared page and survey snapshot made after 7 in the evening (Eastern) carried tomorrow's date;
  and the day a link was closed. **Never write `new Date().toISOString().slice(0,10)` for today: use `dayISO()`** (the test refuses it). The
  servers' own counters stay on UTC; `cnAddDays` and `cmpAddDays` are sums on a date and stay as they are.
- **Words:** the Spanish share page told him to tap "Buscar resultados nuevos", gone since v10.57.1; Share with administrators, before sign-in
  is set up, named PRODUCT-SETUP.md and now says what to do today (download the PDF or the spreadsheet and give it to them himself); one
  leading gift is "Your leading gift belongs to one family", never "gifts all"; American spelling in words that skip `NS_US` (baptized,
  recognize, practiced, program).
- **Looks:** the tool's name stands over the page's own column (`body:has(#gifts:not([hidden])) .toolbar`, 760 px) with room under it; a lone
  "Back to Spiritual Gifts" keeps its own width; a report's card without a rank keeps its score at the right edge (`.gfr-ch:has(>span:first-child:empty)`);
  on a member's phone the light and language buttons keep the right edge beside Done; on the dark screen the two doors' second line (2.3 to 1),
  the three steps' lines and Ellen White's reference are in --ink2.
- Tests: `v88-1-gifts-solid` (new, 22; failing first on v10.88.0: `v103/logs/ff-v88-1.log`). Updated: v85-nominating-file (the plain
  sign-in note), v43-ongoing-golden (six keys of sg-parents: "programme" is now "program"; with that word put back they are the old outputs byte
  for byte). `vocab.json` rebuilt for the stamps. Full suite: 235 suites · 13,937 passed · 0 failed (the full run 13,935 and those two stale
  checks, updated and rerun; v10.88.0: 234 · 13,915).

**v10.88.0 (18 Dec 2026, full lane; the ten small states' buttons and side letters were replaced by the zoom in v10.89.0) — the first page's map is the real one.** The pastor: *"Do you think it's possible to have the real [map
look] for the United States and the other territories rather than just squares it'll look more professional that way."* The grid of squares
(`GRID`, `.usmapwrap`, the swipe note `mapSwipeNote`) is gone; Canada, Bermuda and Guam-Micronesia, which the squares left out, have a place.
- **The outlines** (`USMAP`, about 63 KB in index.html, MADE by `tools/us-map/make-map.mjs`, never by hand): the states and Guam from the U.S.
  Census Bureau, the thirteen provinces and territories from Statistics Canada, Bermuda's coast from OpenStreetMap (said once at the foot of
  the first page, `.um-src`). Albers projections; Alaska at a third of its size and Hawaii set in below the Southwest. Neighbours share one
  line (cut into arcs and simplified once), so nothing gaps or overlaps. Nothing is fetched.
- **The drawing** (`drawUSMap`, `umPick`, `umClear`; CSS `.um…`): one inline SVG, each state a shape in its union's colour with its two letters,
  thin lines between states and thick ones between unions; the state under the mouse, or reached by Tab, gets an outline over its neighbours,
  the chosen one a heavier one. Every state is a button to a screen reader (its name; Enter or Space). **Ten states are too small for a
  finger** (`UM_PIN`, `UM_SMALL`: VT NH MA RI CT NJ DE MD DC HI): on a computer or tablet their letters stand beside the map with a line to
  each; up to 640 px they are ten buttons under it, five a row.
- **The other territories** (`UM_MORE`): three equal cards, stacked beside the map from 900 px, a row of three under it below that: Canada
  (its seven conferences), Bermuda (its own only, still of the Atlantic Union), Guam & Micronesia. Puerto Rico and the Virgin Islands are not
  in this division's list, so not drawn.
- **The colours** (`--u-<union>` on `.um`, `.ulegend`, `.clist`; `unionColour(u)` is the variable): one set for light, a brighter one for dark,
  white letters at 4.5 to 1 on each. Each union's heading in the list wears its colour (`.cgd`), so the phone needs no key under the map.
- **After a tap** the first rows of the list are brought into view with the least movement. "Guam-Micronesia Mission" keeps its own name
  (`confFull`: it read "Mission Conference"), said once, not again as its union.
- Tests: `v88-real-map` (new, 33; failing first on v10.87.2: `v102/logs/ff-v88-real-map.log`, 0 passed and 7 failed); updated with notes:
  registration and registration-review (a state is a shape, not a button; no swipe note), v87-2-light-contrast (the squares' shade),
  no-ai-words (Iowa's "IA" in the map's data), v45-helpers (`reg:false` opens the first page). Checked in Chrome (`v102/gate.mjs`): computer
  1366, tablet 820, phones 390 and 320, light and dark, English and Spanish: every state answers where its letters stand, no sideways scroll,
  no page errors. `vocab.json` rebuilt for the stamps. Full suite: 234 suites · 13,915 passed · 0 failed
  (`v102/logs/full-v88-s1..4.log`, 13,914 before the mission's name was said once and its check, then the suites that read the first page run
  again; GitHub runs them all; v10.87.2: 233 · 13,884).

**v10.87.2 (18 Dec 2026, quick lane) — the light screen stands out; the survey and its map read top to bottom.** The pastor: *"on the
light mode meaning the white color the icons are a little bit faded into the white and it's not very contrasting … Black is great or dark
mode is fine but when it's light mode, we have to look at the icons a little bit better and make it contrast better … for the terrain or the
survey serving the map when you look through it does everything look pretty solid so far cause we're gonna go through every single one and
every single tool in this app and make sure everything is solid"*. Measured first (`~/Ministry Work/Terrain-work/v101/`: `contrast.js`,
`look.mjs`, `tour.mjs`, `mapcheck.mjs`, `small.mjs`; pictures `shots/before-*`, `shots/after-*`, `shots/tour-after-*`): on light, the icons'
links 1.3–2.1 to 1 (4.5 is the bar), the icons 1.9–2.9 (3), small grey text 3.3–3.7. The dark screen is untouched (its colours and measures
the same before and after). The patch: `v101/patch872.py` on v10.87.1's file.
- **Light colours** (the bare `:root`): `--ink2`, `--ink3`, `--acc`, `--acc-soft`, every `--m-*` and `--gfv` deeper, 4.5 to 1 or better on the
  page, a card, a tinted panel and a pale tint of itself; `--line`, `--line2` a little stronger.
- **The icons** (block "v10.87.2" before `dialog.ns-sheet`, every rule under `:root:not([data-theme="dark"])`): each tool's three ink stops
  and its link in deeper shades of its own colour (the markup keeps the dark screen's pastels, so the hub tests' hexes stand), no blur on
  the lines, the header's church button and its sheet too; what opacity had faded (verse marks, the town's figure, the needs' bars' cues)
  full; the state map's squares (`--ul`: 34% light, 58% dark); a word in its own colour on a tint of it a shade darker. **A new tool's tile
  needs its light shades in that block** (`v87-2-light-contrast` lists the nine).
- **Two things, two colours on light too:** the accent is blue there, as `--m-housing` is: "About the same as most" (the conference's wheel,
  its key, the mission rows) is slate on light; the ten-year chart's fifth line is `--line5` (green on light, the same blue on dark).
- **The Evangelism Planner said "Nearest churches are mostly [object Object]"** (`planPlace`: `c.fam` is a record `{k,label}`, counted as a
  word): counted by its key, other Christian churches only (not his own, another religion, or one nobody recorded), and said as it is:
  "Among the churches nearby, the most common are Baptist and Methodist." (the place card, the plan, its PDF). The place named once
  ("Census Tract 1016.11, Warminster township · Bucks County, Pennsylvania"; it had the county and state three times).
- **The survey, small faults on both screens:** the job and people bars largest first, as the chart above them; one set of columns for every
  bar (`subgrid`); the ten-year pills' words in their middle; a need's arrow drawn in the middle of its circle; "Show all 23 holidays" has
  its ground and edge; the stray lines at the chips' round arrow gone; the church form no longer in a square blue box inside its card
  (`.capbox`); Main menu and Top one over the other in the margin from 1310 px (they covered the cards' figures); "No **other** Adventist
  congregation is recorded within 2 miles." (OpenStreetMap does not list his church at 10 Greene Rd: the line denied it).
- **Learn from other conferences, opened all the way** (`v101/deep.mjs`: 35 kinds of words under the bar on light, now none): its charts,
  rings and heat tables were drawn in the dark screen's own hexes, so on white the conference names were 1.2 to 1 and the heat tables almost
  black. `CMP_C` now answers with `CMP_DARK` or `CMP_LIGHT` by `isLight()` when a chart is drawn (the same names, so nothing that reads it
  changed); the heat runs pale to deep green on light (`CMP_RAMP0L` / `CMP_RAMP1L`, `cmpInkOn` black or white, 4.5 or better on every cell);
  the year ahead's lanes take `--m-*`; the tip over a chart is light there (it was dark on dark); the sun and the moon draw its charts
  again (`setLight`). The note under Ministry by ministry is "The stronger the color, the bigger the share…" (ES too): true on both screens.
- **The Planner and the proposal:** door to door's gold is deep on light (the card, the table, the ring); "required", "Start now", a done
  step's number and the tabs' counts read; the plan printed the code for an apostrophe ("a children\u2019s or ESL class": fixed).
- **The map is sound:** ready in about 4 s, the four numbers, the ½ and 1 mile rings, the church and its name, + and −, Back to the church;
  light and dark, computer and phone, no page errors.
- **No empty grey boxes while the streets load:** the picture's tiles wait without an address (`mapGlHold`, up to 2.5 s) and the browser drew a
  box round each, so the map looked broken for a moment: `img.tile:not([src])` is unseen until it has one.
- Tests: `v87-2-light-contrast` (new, 51; failing first on v10.87.1: `v101/logs/ff-v87-2.log`, 16 passed · 34 failed). Every tool opened and
  measured on light (computer English, phone Spanish), then the deeper screens (the gifts report, the committee's file, the Planner's demo,
  every conferences section, the proposal's ideas, the year): no sideways scroll, no page errors, nothing under the bar but resting
  (disabled) buttons and the words inside Promote's dark artwork. Dark, photo by photo against v10.87.1 (84 pictures): only the two floating
  buttons, the Planner's two lines and the reworded note differ. `vocab.json` rebuilt for the stamps. Full suite: 233 suites · 13,884 passed · 0 failed (`v101/logs/final-v87-2-s1..4.log`, 13,883 before the last line of CSS and its check, then the
  map suites and the new one run again; GitHub runs them all; v10.87.1: 232 · 13,833).
  **Next: the other tools one by one, opened all the way** (Spiritual Gifts first).

**v10.87.1 (18 Dec 2026, quick lane) — Churches nearby fills in again.** The pastor: *"So some of the things are not populating like the
church, churches and things just make sure everything's populating"*. The check first (`~/Ministry Work/Terrain-work/v100/`: `serve100.mjs`
on 8971 serving the worktree with every function on in-memory stores and the real Census and OpenStreetMap; `audit.mjs`, a registered made-up
pastor mapping 10 Greene Rd in headless Chrome; `logs/audit1.log`): the report, the needs, Where to look, the tools and the Census (with the
page's key; api.census.gov now refuses a call without one) all filled. **Churches nearby** took about 45 s, and **Community resources'**
OpenStreetMap list failed: on 18 Dec 2026 OpenStreetMap's query servers were down or slow (overpass-api.de "at capacity", overpass.kumi.systems
an XML runtime error (its database missing), maps.mail.ru 504 to a GET but a POST in about 10 s), and the page asked them one after another,
12 s each.
- **Every mirror at once** (`overpassAsk`, after `OVERPASS_HOSTS`): one question to all three by POST (`data=` in a form body: no preflight),
  `[timeout:25]`, 30 s each (`OVERPASS_WAIT`); the first clean answer wins (an `elements` list and no runtime-error remark) and the others are
  stopped. `fetchCongregations(centre,radiusMi,o)` asks once more after 2.5 s unless `o.retry()` says no; `fetchHelp` asks once.
- **Kept on the device** (`terrain-congs-v1`, `congKept`, `congKeep`, `congPt`: by the point to four decimals, 30 days, 12 churches; names,
  traditions and points of public places only): the next time the section fills at once, with no server asked; the family rebuilt from
  `DENOM_FAMILIES` by its key (`congFamByK`), the distance worked out again.
- **Google when every mirror fails** (`congFromGoogle`, through `resources.mjs` op `worship`, only when its GET says `google`; the probe
  started as the section loads and waited for 6 s at most): the places of worship within 2 miles, nearest first; their tradition read from
  the name and Google's kind (`CONG_NAME_FAMS`, `congFamOfName`: whole words, so "St. James" is never Methodist as `DENOM_FAMILIES`' OSM
  regex would make it). Then no second round of the mirrors. Said so (`CONGS_SRC`): "These places come from Google Maps (OpenStreetMap could
  not be reached just now), the 20 nearest at most…" (ES too); none: "Google Maps lists no places of worship within about two miles…".
  Without Google: "did not load" and Try again, as before.
- **A late answer never overwrites a newer church** (`CONGS_REQ`, as `HELP_REQ` does).
- **A church OpenStreetMap left without a denomination is read by its name** (`congFamOsm`: "…Seventh-day Adventist Church" is
  Adventist, not "Christian, denomination not recorded", so the section no longer says "No Adventist congregation is recorded" beside
  one; a tag it has always wins; "St. James" stays not recorded).
- **resources.mjs resources-1.1**: op `worship` `{near:{lat,lon}}` (`shapeWorship`, `worshipOf`, `worship`): Google's Nearby Search (New)
  with the Pro fields only (name, address, point, status, kind: 5,000 free a month), `includedTypes` church, mosque, synagogue,
  hindu_temple, buddhist_temple (Table A; `place_of_worship` is Table B, never in a request), the 20 nearest within 4 km of the point rounded
  to two decimals, closed for good and past 2.5 miles left out, one row a place; kept 30 days at `w/<lat2>,<lon2>` and given again with the
  miles from the church's own point; `m/<month>/worship` (`WORSHIP_MONTH_MAX`, default 2,000); the registration and 60 an hour as `find`.
  Codes as `find`: noreg 401, bad 400, busy 429, cap 429, off 503, google 502. Never the church's name or address, never the pastor.
- **privacy.html** (EN + ES, effective 18 December 2026): the Google (Places) row adds the places of worship near the church, when
  OpenStreetMap cannot be reached.
- Tests: `v87-1-churches-nearby` (new, 40; failing first on v10.87.0: `v100/logs/ff-v87-1-churches-nearby.log`, 8 passed and 27 failed) and
  `v87-1-worship-function` (new, 23; failing first on resources-1.0: `v100/logs/ff-v87-1-worship-function.log`); updated with notes:
  v40-accuracy and v40-integration (the query read from the POST's body; one question to the three mirrors, `[timeout:25]`),
  resources-function (resources-1.1), v62-1-privacy (the date). Checked in Chrome against the real map servers (`v100/audit.mjs` on 8971,
  `logs/audit3.log`): Churches nearby ready with 23 places in about 1.3 s (it was about 45 s), Holidays and seasons filled once in view,
  every tool opened, no page errors; on a run when all three servers failed twice (`logs/audit4.log`) and Google was off there, "did not
  load" and Try again (on the live site Google answers). `vocab.json` rebuilt for the stamps. Full suite: 232 suites · 13,833 passed ·
  0 failed (`v100/logs/npm-test-v87-1.log`; v10.87.0: 230 · 13,770).

**v10.87.0 (11 Dec 2026, quick lane) — Spiritual Gifts: a sample wheel under the verse, and Get yours now.** The pastor, of the
circular chart a member gets at the end: *"that is a really cool look, and I'd rather have that at the top … under the Bible verse,
which will say … get yours now or something like that and make it kind of large so they can see what … the result will look like …
just do like a demo one and then underneath they get yours"*. On the member's start page (`gfRenderIntro`), right under the verse and
before Before you begin: a card (`#gfdemo`, `gfDemoHTML`) with **Sample result** / **Resultado de muestra**, **Your result will look
like this** / **Su resultado se verá así**, the result's own gift wheel drawn large (`gfWheelSVG`, up to 440 px wide) from made-up
scores (`GF_DEMO`; the four named: Teaching 86, Service 81, Leadership 77, Healing 72, `GF_DEMO_TOP`, chosen because their names sit
above and below the ring, so on a phone the ring keeps 90% of the width in English and Spanish; Mercy's "Misericordia" squeezed it to
73%), and **Get yours now** / **Descubra el suyo ahora** (`#gfgetyours`), which scrolls to Before you begin (the name and Start are
there). Nobody's result: no name on it, nothing saved, nothing sent. The page and its CSS only; no function changed.
- Tests: `v87-gifts-sample-wheel` (new, 28; failing first on v10.86.0: `~/Ministry Work/Terrain-work/v99/logs/ff-v87-gifts-sample-wheel.log`).
  Checked in Chrome (`v99/shot.mjs`, `shot2.mjs`; pictures `v99/shots/`): phone 390 English and Spanish (the wheel 296 px wide), computer
  1366 dark and light (440 px); Get yours now lands on Before you begin; no sideways scroll, no page errors. `vocab.json` rebuilt for the stamps. Full suite: 230 suites · 13,770 passed · 0 failed (the full run
  13,769 and one stale check, v86-conferences-view's pinned stamps, now "the six agree", updated with a note and rerun: 56;
  `v99/logs/full-v87.log`; v10.86.0: 229 · 13,742).

**v10.86.0 (10 Dec 2026, full lane) — Learn from other conferences: honest counts, OneVoice27 by conference, circles, sections that
open.** The pastor showed colleagues the page: Pennsylvania's evangelism was 1 of 52 events (1.9%) against 55.8% for Pathfinders, youth
and children. He wants it *"more honest and consistent as to where each conference really sits in all the areas"*. A world-church
initiative does not prove that a conference follows it. Real undercounting fixed, the same rules for all 50 conferences, nothing weighted
up and no fudge factor: if a conference still leans toward young people after the fixes, that is what its calendar holds. Built on
v10.85.0 (e92b18d).
- **The counting** (`tools/conferences/profiles.mjs`; README "Counting (v10.86.0)"): the past 12 months take in every event dated in the
  window from **every pass**, the look-ahead files too (`src/ahead/`: `events`, `alsoOct26toMar27`, `outsideWindow`; never a deadline or a
  registration line), each once (`sameEvent`: within 3 days and the same title by its words; a duplicate is named in the review). So
  Pennsylvania's November OneVoice27 trainings count. **The same event in several places counts once a place** (src field `sites`, one
  date each in `dates`, or `places`; `unitsOf`); a regular meeting at one place counts once. **A second purpose (`category2`) counts half
  in each share** (`weightsOf`); the numbers of events stay whole, under the main purpose, and the shares total 100%. The baselines pool
  the same weights. The definitions and a caveat in index.json say so. "What they say, what the calendar shows" never lists an event twice
  (a look-ahead item taken in is not added again from the year ahead).
- **One sorting rule** (`tools/conferences/sorting.mjs`; README "Sorting an event"): evangelism when an event's main work reaches people
  outside the church, otherwise by who it is for. A title that could go either way carries a `sortNote` or the build stops (`sortFlag`,
  `sortSweep`). **`tools/conferences/CATEGORY-REVIEW.txt`**, beside MATCH-REVIEW.txt, lists each conference's moves, kept calls, places
  and look-ahead intake: 7 events moved, 71 kept with their reason, 26 counted once a place, 33 taken in from the look-ahead (1 already
  counted).
- **OneVoice27 by conference** (`tools/conferences/src/emphases.json`, `emphasisOf`; index `ov` / `ovCal`, each conference's file
  `emphasis`): from its **own** calendar, news and pages only, never from the GC, the NAD or a union. **Taking part** 13 (the evidence in
  English and Spanish), **Mentioned** 7, **Not seen on its calendar or website** 30. Each has the page where it was seen (else its
  website), the day checked, and whether its calendar could be read (`calendar`: read, part or unread; unread: Allegheny East,
  Arkansas-Louisiana, Carolina, Greater New York, Mountain View, New York, Potomac, Rocky Mountain; part: Dakota, Georgia-Cumberland,
  Oklahoma). The build stops on a missing conference, a bad status, evidence without both languages, or a link that is not https.
- **Before → after** (Pennsylvania): 52 → 58 events; evangelism 1 (1.9%) → 4 (6.0%); next generation 55.8% → 45.7%. The evangelism median
  7.0 → 6.3. The largest moves in evangelism's share: Mountain View 0 → 7.9, Allegheny West 0 → 6.3, Hawaii 12.5 → 6.3, Georgia-Cumberland
  8.1 → 13.2, Chesapeake 12.9 → 8.1, Northern California 0 → 4.5, Oklahoma 12.5 → 8.0, Southeastern California 11.5 → 7.1, Montana
  8.3 → 4.2, Pennsylvania 1.9 → 6.0. Data version `3bb668d1ed80` (checked 2026-12-01).
- **The page, sections that open:** Choose (1), the brief (2) and At a glance (3) stay open and numbered. Every other section is a line in
  a list ("More: tap a section to open it."; `cmpFold`): its title as a button inside its heading (`aria-expanded`, `aria-controls`), one
  short note (`sn_*` where the frame's own note is long; the full note at the top of what opens), a chevron, no number. A tap opens or
  closes it (`cmpFoldSet`), and its charts are drawn again at their width (`cmpCharts(id)`: one section's). What he opened stays open for
  the visit across a redraw (`CMP.open`). Mission and calendar is the list's first line. **Anything that jumps opens first** (`cmpGoSec`:
  the Resources pill, the brief's Mission and calendar button). **Printing opens every section** and draws its charts (beforeprint;
  afterprint closes them as they were; `@media print .cmp-fb[hidden]` shown as a fallback). Resources and Ministries keep their glow.
- **A ring on each At a glance card** (`cmpDonut`, inline SVG, no library): Caring & equipping · Reaching out · Next generation ·
  Gatherings & other, the energy chart's own names and colours (`CMP_C`; its track `var(--line)`), the percentages beside it in words,
  its name for a screen reader. The bars stay where conferences sit side by side. **The cards a row by their count** (`cmpCardCols`: as
  many as fit at 236 px, fewer when one would be alone: four are two and two); a phone one under another.
- **OneVoice27 on the page:** one short line on each card (`cmpOvLine`): "OneVoice27: taking part", "…mentioned on its website", "…not
  seen on its calendar or website", "…not seen on its website; its calendar could not be read". In Evangelism and pastoral care, under the
  chart, a row a conference (`cmpOvRows`, `#cmp-ovs`): its status, its own evidence line, "Where it is shown" (or "Its website") and
  "checked {date}"; from the index alone until the files arrive. Sources add a line.
- **The energy chart's note** (`#cmp-enote`, `energyNote`), under the bars: what is counted (the dated events on each conference's own
  calendar, past 12 months); Pathfinders and children make many dated events (Pathfinder Bible Experience at area, conference, union and
  NAD levels); much evangelism happens inside local churches and never appears on a conference calendar. "How to read this" (cv4, cv5)
  says once how an event counts and the one sorting rule. Spanish throughout ("Una Voz 27").
- Tests: `v86-honest-counts` (new, 57; failing first on v10.85.0: `~/Ministry Work/Terrain-work/v98/logs/ff-v86-honest-counts.log`, 10
  passed and 24 failed; the two said-vs-shown checks: `v98/logs/ff-v86-said-twice.log`) and `v86-conferences-view` (new, 56; failing first with v10.85.0's page and this data:
  `v98/logs/ff-v86-conferences-view.log`, 4 passed and 23 failed); updated with his words: conferences-view (the order; numbered 1 to 3;
  a list line's note), v63-conference-brief (1 to 3; Mission and calendar and the resources in the list), v58-resources (the two in the
  list, no number; the full line inside), v70-1-audit-r2b (a list line's notes), v81-calendar (its day set to 7 Dec 2026: a check that
  depended on today), and four sweep tests that failed on v10.85.0 too from 10 Dec 2026 at noon UTC (account-function,
  case-claude-function, ideas-function, needs-function: they gave the fixed day as the start of the sweep's time budget, which runs on
  the real clock, so the sweep stopped at once; now `Date.now()`; `v98/logs/ff-sweep-clock-on-base.log`). Checked in Chrome (`v98/scripts/shots86.mjs`, served by `serve86.mjs` on 8886; pictures `v98/shots/`; log
  `v98/logs/shots86.log`): Pennsylvania with New Jersey, Chesapeake and Potomac at 1366 (dark and light), 820 and 390 (English and
  Spanish): the top with the rings, the closed list, Evangelism and pastoral care and the energy chart opened; no sideways scroll, no page
  errors, nothing cut off, no card alone on a row. Printing (`print86.mjs`): 15 sections open, the charts drawn at their width, 27 pages,
  closed again after. `vocab.json` rebuilt for the stamps. Full suite: 229 suites · 13,742 passed · 0 failed (`v98/logs/full-v86.log`; v10.85.0: 227 · 13,629).

**v10.85.0 (8 Dec 2026, full lane) — every Spiritual Gifts result kept, and the nominating committee's file.** The pastor: *"Also I want
to check and see, to make sure, if a church fills in all the Spiritual Gifts, that they will actually be saved correctly and people won't be
lost anywhere, but it will go into a very organized file for the pastor and administrators to see, mainly the nominating committee and those
who are electing or nominating leaders for the church."*; then *"Yes, build a view link for administrators, but we also need to confirm with
someone's email. They have to register."* The check first (`~/Ministry Work/Terrain-work/v97/GIFTS-SAVE-CHECK.md`: the live gifts-1.4 on
in-memory Blobs with a store delay, 520 + 520 made-up results, the pastor's and the member's side in Chrome): what works with numbers, and
eight ways a person could be lost, ranked. The fixes, ranks 1–6 (7 and 8 are said in the check: a retake on a new phone appears twice;
deletions by design). The pastor's own recovery on a new device is NOT built: `v97/RECOVERY-DESIGN.md` (a confirmed sign-in, never a key
kept by Terrain in the clear) is for his word. Built on v10.82.1, rebased on v10.83.0 (PR #64), v10.83.1 (PR #65) and v10.84.0 (PR #66,
Promote): this file, the six stamps, `vocab.json` and v62-1-privacy's comment the only clashes (both sides kept; privacy.html merged by
itself, both sections in, effective 8 December 2026); the stamps and `vocab.json` made again.
- **The member's phone never loses a result** (block "a result the server refused for now…" before `gfSendNow`; `GF_PEND`, `GF_PEND_CODES`,
  `gfPendable`, `gfPendOn`, `gfPendSet`, `gfPendClear`, `gfPendWhen`, `gfPendWire`, `gfPendArm`, `gfPendTry`): a refusal for now (offline,
  timeout, busy, slow-down, the day's limit, a server fault) keeps the result on the phone (`GFS.pend` {sig, tries, next}) and sends it by
  itself: at the server's own `retry` plus up to a minute (so a church's phones do not come back together), else 30 s, 1, 2, 5, 10 minutes;
  when the phone comes back online; when the page is looked at again; and on the next visit. The box says it plainly, never as a fault:
  **Waiting to send** · "Your result is safe on this phone. It will go to your pastor by itself, as soon as it can…" · Next try: … ·
  **Send now** (ES "Esperando para enviar"). A closed link, a full church or a bad link is said as before (waiting would never end).
  `gfCall` carries the server's `retry`.
- **gifts.mjs gifts-1.5**: 600 new results an hour from one address and 600 an hour per link (1.3–1.4: 200; a church of 300 on one Wi-Fi was
  refused a third), 1,000 a day and 3,000 a link kept; each address counted under its own key and hour (`g/ip/<hour>/<tag>`, the tag a
  keyed hash with the day's salt), never one record every church writes; a write that lost a race tried again after a short random
  pause, 12 times; `slow-down` and `busy` carry `retry` (seconds). **gifts-sweep-1.2** removes `g/ip/<hour>/…` after the day and the old
  shared `g/ip`. Measured with the store's delay of 40 ms (`v97/check/church300.mjs`; before `v97/logs/phase1-load-base.log`, after
  `phase2-load-after.log`): 300 members in a minute on one Wi-Fi, 300 stored (1.4: 200, 100 refused); from many networks 300 (1.4: 200);
  520 in a minute on one Wi-Fi, 520; 60 in one second, 60 (1.4: 37, 23 busy); 120 in 5 seconds, 119 and one busy, which that phone then
  sends by itself (1.4: 103, 17 busy); 300 in 20 seconds, 300 (1.4: 189; 16 busy, 95 refused).
- **The pastor's list is never cut and a failed save is said**: `GF_ROSTER_MAX` 6,000 (was 1,000: two links of 520 saw-sawed 40 results);
  `gfRosterPut`, `gfSaveFail`, `gfSaveFailText` (a full device: "This device’s storage is full…" on Spiritual Gifts' page; `uPersist`'s
  failure said there too, it wrote into a box no longer drawn).
- **The pastor's copy is never the only copy**: **Save a copy** / **Load a copy** (ES Guardar una copia / Cargar una copia) on the results
  card and in the church switcher (`gfCopySave`, `gfCopyMerge`, `gfCopyRowHTML`: one file `terrain-copy-YYYY-MM-DD.json`, type
  `terrain-churches` v1, the church store and the results; loading adds the churches and results this device lacks, fills a link's keys
  where it has none, joins the closed links, and replaces a new device's empty first church; nothing else moves); a gentle note once results are in and no
  copy was ever saved (`gfCopyNoteHTML`); `navigator.storage.persist()` asked once a link is made or results arrive (`gfPersistAsk`).
- **The nominating committee's file** (Spiritual Gifts, step 3, **Nominating committee file** `[data-gf-committee]`, first under step 3's
  line (`.gfcnav`; on a phone "Across the congregation" is long) → `GF_VIEW='committee'`,
  `gfcRender`; block "the nominating committee's file" before the copy block: `GFC`, `gfcModel`, `gfcPdfDoc`, `gfcCSV`, `gfcFileHTML`): made on
  his device from the results and his own Review members (only what he confirmed counts as confirmed). The offices first (each with the
  members whose gifts fit it, adults only for adult offices), then every member A–Z: strongest gifts, heart areas, when free, skills,
  languages, offices that may fit, under 18 marked; never raw answers, an email or a private note; two results of one name kept apart.
  **Download PDF** (Letter landscape: a cover with Acts 6:3 and how to use it (`gfcHow`: the gifts a guide, not a decision; pray; ask each
  person privately before a name goes to the church; Church Manual pp. 116–120; keep it within the committee and destroy it after) and the
  screening rule for work with children (`gfcScreen`, Make the Case's own verified words); the offices three across; the members' table;
  every page's foot "Confidential · for the nominating committee"; in Every member, A to Z, each gift whole, wrapped onto a second line
  when long (never cut with "..."), and "Drawn to" the first four in full, then "+N more" / "+N más"; the columns Name 110, Strongest gifts
  168, Drawn to 138, When free 104, Skills and languages 108, Gift families 84; 300 members: 34 pages, as before the wrapping) and **Download spreadsheet** (CSV with a BOM, one row a member).
  English and Spanish.
- **Share with administrators** (read-only, `gfcShareHTML`): up to 12 emails, **Make the link**, Copy link (Terrain sends nothing), each
  person "Not opened yet" / "Confirmed {date}", Remove, **Renew** (120 more days), **Stop sharing**; the file on the server follows his
  changes by itself (`gfcSync`). Until sign-in is set up (Firebase, PRODUCT-SETUP.md part B) it says sign-in must be turned on first and
  makes no link. **committee.mjs committee-1.0** (repo map): emails kept only as a keyed hash; the link's two secrets kept only as hashes.
- **The administrator** (`#committee=<ID>.<RTOK>[~es]`, `CM_LINK`, `cmEnter`, `cmBoot`, `#cmv`): not registered → the first page with "Register
  to open the file your pastor shared…" (`#gcm`); registered → **Confirm your email** → Terrain's own sign-in sheet (Google or an emailed
  link; "Sign in with the email your pastor named.") → back to the file (`cmThenKeep` / `cmAfterSignIn`: the phone remembers the link for up
  to 30 minutes while signing in) → the file read-only (the line "Nominating committee file" over it) with Download PDF / Download spreadsheet; another email: "This file is shared with
  named people only. Ask your pastor to add {email}." Nothing of the file is kept on the phone. Registration's own sign-in never counts as
  a confirmed email.
- **After a Combine (v10.83.1's `chCombine`), each member once**: a church's results also come from `ch.was` and `share.old`; the file
  takes each member's one result the way `uPeople` does (`gfcModel`'s dates and observers read only this church's results, `uBelongs`),
  so one who took it through both links, or also for another church of the district, is one row with this church's date; what is shared
  is made fresh each time (`gfcModel()`, never a page's older copy). `chCombine` keeps the committee's link whole (`committee` among its
  SPECIAL keys: the kept church's, else the copy's) and ends a second link on the server (`cmCall` stop), so no open link is left he
  cannot stop. **Load a copy** does not bring back a church combined here (its id in a church's `was`): its links join that church's
  `share.old`, and `was` is joined.
- **account.mjs** stays account-1.1 (nothing it answers changed): it exports `signInOn` and `emailOfSession` for committee.mjs.
- **privacy.html** (EN + ES, effective 8 December 2026): a result waiting on the phone, Save a copy, the nominating committee's file (what it
  holds, the coded emails, who opens it, nothing kept on their phones), its row in how long (until he stops sharing, or 120 days after it
  was shared or renewed). **PRODUCT-SETUP.md**: step 35 says account-1.1 and checks committee-1.0; part B says the same sign-in lets
  administrators open the file.
- Tests: `v85-gifts-safe` (19), `v85-gifts-keep` (39), `v85-nominating-file` (90; the Combine cases written failing first on v10.83.1, `v97/logs/ff-v85-combine.log`; the whole gifts and
  "+N more" failing first, `v97/logs/ff-v85-pdf-wrap.log`), `v85-committee` (51), each failing first on v10.82.1
  (`v97/logs/ff-v85-*.log`); updated with his words: gifts-function (gifts-1.5, the per-address counters, the sweep), v72-plan-server
  (gifts-1.5), email-off and v54-2-get-involved (a result not sent waits and goes by itself), v62-1-privacy (the date), v63-1-code-box
  (the sweep's counters gained `ip`). Every test stubs
  Firebase and Google (a key made for the test). Checked in Chrome against the functions themselves (`v97/check/serve85.mjs` on 8901:
  gifts, register, account, committee on in-memory stores; Google's key set answered locally, `/__idtoken` mints a token for a made-up
  example.org address; `v97/check/shots85.mjs`, pictures `v97/shots/v85/`): 57 checks, 0 failed (`v97/logs/shots85-run10.log`, on the build rebased onto v10.84.0): the pastor on a computer (1366) and a phone (390), English and
  Spanish (the results arriving by themselves, Save a copy, step 3's button, the file page, Share with administrators: the link made, the
  person "Not opened yet" then "Confirmed 8 Dec 2026"; Download PDF, 6 pages, 300 made-up members 34; the spreadsheet with its BOM, 25
  lines); the administrator's phone in English and Spanish (register → Confirm your email → the sign-in sheet → the file; nothing kept
  on the phone); another email refused in his words; a member's phone refused (busy) → Waiting to send → sent by itself in 26 s; no
  sideways scroll, no page errors, no function 500; the PDF's pages drawn (`v97/shots/v85-pdf/`). Full suite after the rebase on v10.84.0: 227 suites · 13,629 passed · 0 failed.

**v10.84.0 (8 Dec 2026, full lane) — Promote, release 1: flyers, cards, signs and scripts for any event.** The pastor (8 Dec 2026), of a
Promote button: *"I love the button promote I think that's vital important to this app"*, then *"PLEASE start building"*. His aims: *"very
high-quality stunning flyers … right dimensions for a Canva or printing plate … door hanging flyers … explanation why that's the dimension"*,
*"scripts for everything … Facebook scripts to copy and paste … scripts to speak with links"*, no videos, *"as simple as possible"*. Of the
pictures: *"they need to look like HBO"*, and his choice, "the mix" (the painter paints the picture and its title; Terrain sets the rest).
Design `~/Ministry Work/Terrain-work/v95/DESIGN-PROMOTE.md` (its version numbers are older), research `v95/research/print-and-pictures.md`;
the block, its CSS and the patch that applies them in `v95/promote/` (`node patch84.mjs <worktree>` on a worktree whose HEAD is main:
Promote's block (`src/pm.js`, `src/pm-draw.js`, `src/pm.css`, `src/tile.html`) before "THE CHURCH, REMEMBERED", the tile, the three ways in,
the six stamps on top of main's). Built on v10.83.1.
- **The tile and the ways in:** `#hubpro`, the third tile of `#hubmore.tools2` (Church Directory · Church Calendar · Promote; a lantern in
  warm gold, `--tc:#E9B15F`, `ink-promote` / `glow-promote`): **Promote**, "Flyers, cards, signs and scripts for any event." (ES Promover …).
  `TOOLS.promote` (standalone, panel `#pmp`, `FEATURES.promote` full; the free version's tile says "Full version"). From the menu (`pmGo(null)`)
  it opens the event he was working on, else a new one filled in from the church (`pmChurchFacts`: its name, address, the Church
  Directory's first phone and website); **Promote it** on the sheet of one of his own Calendar events (`[data-cal-promote]`, `pmFromCal`, key
  `cal:<id>`; never on a holiday or the conference's); **Promote these meetings** at the foot of the Planner's Getting the word out
  (`[data-pl-promote]`, `pmFromPlan`, key `plan`). Each way opens the same event again, never a copy. Nothing is fetched until it opens.
- **Four framed steps** (`pmDraw`): **Your event** (title, subtitle, what it is, day, times, place, address, speaker and their line, a verse,
  phone, website; ticks Free · Childcare by screened volunteers · Refreshments · Free parking · Wheelchair access · Spanish interpretation;
  never a child's name), **Your dated list**, **The pieces**, **The words**. Kept with the church (`uChurch().promote = {v:1, events, cur}`); "+ New event"
  and a chip an event. **The QR code** opens the website, else Google Maps' directions to the place (`pmE`, `pmLinkOf`), and its line says
  SCAN FOR DETAILS or SCAN FOR DIRECTIONS; never a tracking tag (`PM_TAGS_ON` false; `pmTagLink` kept, unused). The directions link is
  written so it reads when pasted (`pmQ`: spaces as +, commas as they are).
- **The dated list** (`pmPlan`, `pmRowWhen`; `PM_STEPS`, 22): counted back from the day (the yard signs ordered and put up, the EDDM cards and
  their post office trip (a weekday), printing, the door hangers and door to door (Sundays, six days after they are ordered), the newspaper,
  the Facebook event and its posts, the website, partners, Instagram, posters, the church email, texts, calls, reminders, "tomorrow",
  "today", "starting now", and the Sabbath announcements), fitted to the time left: a step that no
  longer fits drops quietly, one late but still possible comes first as **Now**. **No post, email or text from Friday sunset to Saturday
  sunset** (`pmSunset`: NOAA's equations at the church's point, `pmGeo`; `pmInSab`): it moves before or after ("Sat, Jan 23 · after sunset
  (about 5:40 pm)"); a day's work set for a Saturday moves; the Sabbaths before it carry the church's own announcement and the livestream's
  (worship, so they stay). A day's work never falls on Christmas Day, New Year's Day, the Fourth of July or Thanksgiving (`pmShut`: the
  nearest open day before it, else after it; found in Chrome: thirty days before 24 January is Christmas Day). A tick folds a step into Done (kept).
- **The pieces** (`PM_PIECES`, `pmPageSVG` drawn as SVG, then jsPDF + svg2pdf.js with the four fonts embedded): flyer 8.5 × 11, handbill
  5.5 × 8.5, poster 11 × 17, the EDDM card 11 × 6.25 (front and the mail side: always Terrain's, its white panel only the postage box and
  "Local Postal Customer"), the door hanger 4.25 × 11 (front and back, words never in the top 2.5 in, and its hole-and-slit guide "do not
  print"), the invitation 4 × 6 (front and back), the yard sign 24 × 18 (1 in margins, 1.5 in clear for the stake), the banner 3 × 6 ft (2.4 in
  for the hem and grommets, a 7.5 in code). Each card: its preview, size, a one-line why, **PDF (print shop)** (trim + 1/8 in a side, with
  its TrimBox and BleedBox) · **Copy shop** (flyer, handbill, poster: the trim exactly, the art inside a white frame) · **Canva picture**
  (`pmCanvaPlan`: the full-bleed page at up to 300 pixels an inch, never over 16.7 million pixels; a JPEG for the poster, yard sign and banner,
  a PNG for the rest), and **How to order it** (where, what to ask for, what to mind; With crop marks (PDF)). Under them **Order guide (PDF)**
  (a cover and a page a piece, Letter) and, on a computer only, **Download all (ZIP)** (every piece in every version and the guides; JSZip).
  Two drawn looks, **Night of hope** and **Fresh**, and the **Picture** look when the picture service is on.
- **The picture** (picture.mjs, picture-make.mjs, picture-sweep.mjs; see the repo map): **Make the picture** paints the flyer first (a scene of
  the event's kind, chosen from two; about a minute; the drawn look shows meanwhile), then each other size on **Make this size** (each painted
  at its own shape; the banner keeps the drawn look; the door's back and the EDDM mail side are always Terrain's); **Make another**. The title is
  painted in and read back by a small model; wrong, painted once more; wrong again, painted bare and Terrain sets the title. A title naming
  the speaker is never sent (painted bare); a subtitle naming the speaker stays home. The page never sends the speaker, a name, the church,
  its phone or address. **The title changed: "Your title changed. Make the picture again."**, and the drawn look shows (never a stale painted
  title). Refused, too slow or down: "The picture isn't ready right now. The drawn looks are ready." **Limits:** 12 paintings a day a
  device (a make takes three: the title read wrong, painted again, then bare; what it didn't use is given back), the site's 60 a day and
  300 a month (`PICTURE_DAY_MAX` / `PICTURE_MONTH_MAX`); no count by event (the coordinator, 8 Dec 2026); past them "That's all the
  pictures for today. The drawn looks are ready." Kept on the device (IndexedDB,
  `pm/<church>/<event>/<shape>`). The templates follow his rule: an HBO drama's still, a muted palette, real adults, modest dress, no jewelry,
  no children; never glowing gold, sunsets, lens flare or light rays; restrained type. On screen it is only "Make the picture": never
  OpenAI, ChatGPT, Claude, Anthropic or AI (the privacy policy names the services, as it already named Claude).
- **The words** (`pmScripts`): 27 scripts in 10 groups (Facebook 10, Instagram 2, Texts and WhatsApp 2, Email 2, Website and Google 2, From the
  front 2, At the door 1, Phone 2, Radio 2, Newspaper and town calendar 2), each with the dated list's day, Copy; the seven spoken ones a
  **Teleprompter copy** (plain .txt, straight apostrophes); **All the words (.txt)**. Written links as they are; spoken ones say the website
  ("sampletonchurch dot org"), else "call" and the phone, never an address with slashes. Warm, US spelling, contractions; never "AI"; never
  "accept", "receive" or "offer" salvation; the 988 line on a hope event; childcare is "screened volunteers".
- **Spanish:** the screen in Spanish (`L()`); the pieces, the order guide and the scripts in English, said once (`.pm-esnote`). **Known
  limit:** the print files (every piece's PDF, the Canva pictures, the order guide) and the scripts are English only on the Spanish screen;
  Spanish pieces are a later release. **Phones:** no
  sideways scroll at 390, nothing alone on a row, no whole-look ZIP.
- **His side (not in the repo):** the drawn looks need nothing. For the Picture look: an OpenAI project of his own with a hard monthly limit
  of $20, its key as `OPENAI_API_KEY` in Netlify (secret), then a deploy; `ANTHROPIC_API_KEY` is already set (the title read back). Until
  then GET says `picture:false` and the page offers the two drawn looks only.
- **The privacy policy** (EN + ES, effective 8 December 2026): Promote's pictures (what OpenAI's picture service is sent, the title read back
  by Claude, two days on the server) and their row in how long.
- Tests (each failing first on v10.83.0: `v95/logs/ff-v84-*.log`): `v84-promote-form` (46), `v84-promote-timeline` (42), `v84-promote-pieces`
  (120), `v84-promote-canva` (19), `v84-promote-scripts` (38), `v84-picture` (118; OpenAI and Anthropic always stood in); `promote-helpers.js`
  (shared); updated with comments: v43-fonts (Promote's four faces pinned), v62-1-privacy (the date), v68-app-icon and v81-calendar (the third
  tile). The first full run found one stale check of the page's: `v40-accuracy` reads every quoted Bible reference in the page, and the verse
  box's example ("John 14:27") was one; the box now says "Book chapter:verse" (ES "Libro capítulo:versículo"). Checked in Chrome
  (`v95/scripts/shots84.mjs`, served by `serve84.mjs` on 8884 with a stand-in picture function, never OpenAI; the contact sheets by
  `sheet84.mjs`, the app's own PDFs drawn by pdf.js; pictures `v95/shots84/`, the files in `v95/shots84/files/`): the main menu at 1366 and
  390, Promote on a computer (the event, the dated list, the pieces drawn and painted, a size painted, the title changed, the words), a phone
  at 390 and a Spanish phone; every piece's full-bleed PDF in both looks (`5-contact-sheet-night.png`, `5-contact-sheet-fresh.png`: each
  page its trim + 1/8 in), the flyer's copy-shop and crop-mark versions and the door hanger's guide (`5b-…`), the yard signs close
  (`5c-…`: the Fresh sign's leaves moved off its three lines, found there), the order guide's nine pages (`6-order-guide.png`); the Canva
  pictures 2625 × 3375 (flyer), 1350 × 3375 (the door's back), 4705 × 3541 (yard sign); Download all: 21 files, 9 under "With crop marks";
  no sideways scroll, nothing alone on a row, no page errors. Full suite on v10.83.1: 223 suites · 13,430 passed · 0 failed (`v95/logs/full-v84-rebased.log`; on v10.83.0 it was 222 · 13,309,
  `v95/logs/full-v84.log`).

**v10.83.1 (8 Dec 2026, quick lane) — one church a place; Compare your churches starts with your church; every conference's church
list; December's calendars.** The pastor (8 Dec 2026), with pictures of Compare your churches showing "Bucks Country SDA Church" twice,
Fairview beside "1010 KRIEBEL MILL RD", Allentown as "2140 W TILGHMAN ST" and the demo's numbers in some columns: *"This page should have
only one church, the church that you fill, and then you can add any church you want to."*; *"I do like the option to add your other
churches though, that's pretty cool, so if you have four or three churches, you can add all of them and it'll give you information on
all."*; *"I hope that we are updating the database for every conference in the United States of America, right?"*; and of Digital
footprint, *"after you see your own churches' digital footprint, after the side-by-side of your churches, it should then give the report
for your communication team right after that … and how to fix it … and then it should have all the other churches afterwards and who
needs help most"* (how to fix it first). Written on v10.82.1 as v10.82.2; v10.83.0 (PR #64) went live first, so it is v10.83.1, built on v10.83.0. The patch
`~/Ministry Work/Terrain-work/v96/patch831.py` (`python3 patch831.py index.html` on v10.83.0's file, the six stamps included; `patch822.py` the
same on v10.82.1's).
- **The same place is the same church** (block "v10.83.1 — one church a place" before `uEnsureChurch`): `chPlace(address)` = the house
  number, the street's first word (a leading direction skipped unless the street is named for it; saint, mount, fort as st, mt, ft;
  accents and capitals folded) and the ZIP when both have one; so the Census's "10 GREENE RD, WARMINSTER, PA, 18974", the list's "10 Greene
  Rd Warminster PA 18974-4422" and Google's "10 Greene Rd, Warminster, PA 18974, USA" are one place. `chSamePlace(a,b)`: by `chPlace`, else
  (an address that does not read so: "Use my location") by the map points within 150 m (`ch.pt`, kept when a church is mapped, 5 decimals).
  `uEnsureChurch` finds the church by the same words, then the same place (the open church first), and a church still named by its old
  address takes the new words; `chAddDir` finds a church already on the device by its listing, else by its place (it takes the listing,
  and the list's name when it has none of its own; a church of his stays his: `dir.mine`) and says "{name} is already on this device." A
  church still named by its street address takes its listing's name when the findings arrive (`chNameFromList`, from `dfLoad`; only the
  name, never the listing). **The known limit:** two congregations sharing one building are one place to `chSamePlace`, so mapping the second
  one's address in the survey opens the first. Kept narrow: two listings are always two churches (`chSameChurch`), and where the conference's
  list has more than one congregation at a place (`chDirAt`), the place alone never decides: `chAddDir` adds the second from the list as a
  church of its own, `chNameFromList` names neither, and a Combine is offered only for the same name. So a company meeting in his church's
  building is added from the conference's list, never mapped by its address.
- **Copies already on a device** (made before this release): the church button's sheet opens with one line a pair, "{name} is on this
  device twice." + **Combine** (ES "{name} está dos veces en este dispositivo." / **Unir**), two taps ("Combine? Tap again", it disarms after
  5 s; `chDupPairs`, `chDupsHTML`, `chCmbTap`, `CH_ST.cmb`), named by the name it will keep. The church kept (`chKeepOrder`, `chScore`): a
  real "Your church" over the demo's, then members on the books, a plan, a Spiritual Gifts link, the demo; a tie: the open church, then the
  first in the store. `chCombine(keep,drop)` loses nothing: "Your church" the kept one's when real (never the demo mixed in), lists united
  (chosen ministries, members by id, linked), objects merged key by key (the kept church winning), connection cards both kept (the copy's
  card for the same idea in `past`, so its answers are still pulled), the calendar's events united, the snapshot and listing from the copy
  when the kept church has none, the gifts link its own and the copy's links in `share.old` (`gfCampaigns` pulls them; `uBelongs` accepts
  them), the copy's id in `ch.was` (a result sent with its churchId is the kept church's); the comparison's list follows. "{name} is one
  church now." (ES "… ahora es una sola iglesia.").
- **Compare your churches starts with the open church** (`uStore().compare`; `chCmpIds` / `chCmpList` / `chCmpSave` / `chCmpAdd` /
  `chCmpOut`): never set, the open church alone; the open church always first; an id no longer on the device dropped. One church: "Add a
  church to compare." + **+ Add a church to compare** (ES "+ Añadir una iglesia para comparar"). The picker (`chpOpen('cmp')`, title "Add a
  church to compare") in two parts: **Your other churches on this device** (`chpMine`: his by `chMine`: mapped by its address, or "Your
  church" filled in there, or the listing names him; never a church added from the list only to compare; copies not yet combined once;
  the store's order) with **Add all your churches** (ES "Añadir todas sus iglesias"; two or more not yet compared; "3 churches added."), then
  **Add a church from your conference** (its "Added" now means in the comparison), then "Not in the list? Map its address" (the comparison
  kept, so the church he maps next joins it). A tap adds to the comparison, never only to the device (`chAddDir(c,{cmp:true})`). **×** on
  every column of The churches after the first ("Take {name} out of the comparison" / "Sacar … de la comparación"): out of the comparison,
  never off the device; the switcher still lists every church on the device. What stands out, The churches, Spiritual Gifts and The plans
  read the comparison's list.
- **The demo said** (`chFacts`: `demo`, `gDemo`): "**Sample numbers**" / "**Números de muestra**" under a church whose "Your church" is the
  demo's (The churches' head), and under the Spiritual Gifts count of a church holding the demo results; neither is ever compared in What
  stands out (nor counted in "look much alike").
- **Digital footprint, every conference** (digital.mjs **digital-1.4**): `DIGITAL_CONFS` unset is now "*" (it was Pennsylvania); an
  explicit list still decides; Google's lookups stay capped by `PLACES_MONTH_MAX` (900 a month for the site), the search by
  `SEARCH_MONTH_MAX`. digital-sweep imports the same `allowed` (unchanged). A conference switched off says "Digital footprint does not cover
  the {conf} Conference yet." / "La huella digital todavía no incluye la Asociación de {conf}.". Its **To compare** tag (v10.72.1) reads the
  comparison's list (it counted every church on the device: the fault he saw); "Your churches" still reads his own churches on the device.
- **Digital footprint's order:** 1 Your churches · 2 Side by side (two or more) · 3 How to fix it · 4 The report for your communication
  team (`#df-report`) · 5 Who needs help most · 6 Every church in the {conf} Conference, then What this can and cannot see; the numbers run
  on when Side by side or the report is left out (`P(n)`); every link to a part still lands. Its line: "… Your churches first, with a report
  for your communication team; then every church in the conference." (ES too).
- **December's conference calendars** (PR #57, the monthly refresh of 1 Dec 2026, folded in; `conferences/` checked 2026-12-01, 408 new
  look-ahead events, November 2027 inside the year ahead), on top of v10.83.0's Discounts and free tools: `node tools/conferences/build.mjs`
  from both sources, data version `ffc8a6c8d15e`. Its five failing checks: v65-revival's had been made date-proof in v10.78.0;
  conferences-view and v70-1-audit-conferences now know the "opens" hint ("Booking opens Jan 2027", EN + ES; conferences-view finds a
  deadline by the item that carries it); and a "·" inside a published title ("Certificación DIME 2027 · Liderazgo Cristiano") is glued to
  the word after it with a no-break space (`cmpDotGlue`, in `cmpShortT`, `cmpExLine` and `cmpKeepDates`). **PR #57 can be closed.**
- Tests: `v83-1-one-church` (new, 120; written as `v82-2-one-church` and failing first on v10.82.1: `v96/logs/ff-v82-2-one-church.log`, 9
  passed · 24 failed; the listing's name, failing first without it: `v96/logs/ff-v82-2-listing-name.log`; on v10.83.0: `v96/logs/ff-v83-1-one-church.log`, 10 passed · 26 failed); updated with his words: digital-function, digital-review,
  v72-plan-server and v60-1-signup-read (digital-1.4; the "not in DIGITAL_CONFS" checks set "Pennsylvania" themselves; a new check: unset,
  Ohio is read at sign-up), conferences-view and v70-1-audit-conferences (the "opens" hint, the glued "·"), v60-digital and v70-1-audit-r2b
  (the six parts' order), v57-churches, v69-1-compare-churches, v71-compare-any and v72-1-compare-not-mine (the comparison's own list; the
  one-church card; the demo gifts not in What stands out), v70-1-audit-survey and v71-hub-case (the second church added with `chCmpAdd`,
  as the picker does; found by the full run on v10.83.0: 217 suites · 12,979 passed · 7 failed, `v96/logs/full-831.log`). Checked in Chrome (`v96/shots822.mjs`, served by `v96/serve822.mjs` on 8902 with
  Digital footprint's findings made up; the stores made up in the shape he described): the Combine lines, both pairs combined, the
  comparison with one church, the picker with his churches and Add all, his church and one from the list, Take out, Sample numbers, four of
  his churches, Digital footprint's six parts; computer 1366 and phone 390, EN + ES; no sideways scroll, no page errors; pictures
  `v96/shots/`, again after the rebase (`v96/logs/shots831.log`). `vocab.json` rebuilt for the stamps. Full suite after the rebase: 217
  suites · 13,023 passed · 0 failed (`v96/logs/full-831b.log`).

**v10.83.0 (8 Dec 2026, full lane) — Discounts and free tools: the fifth kind of Resources for your church.** The pastor asked whether the
church discounts shown at a conference meeting on Zoom (Goodstack, Zoom, Canva, Google…) were in Terrain; they were not. Then: *"My
understanding is there's more than just good stack and if you could do some research and put those links in as well, so people have
options."* The research (8 Dec 2026, `~/Ministry Work/Terrain-work/v95/research/`: `deals.json`, 53 records, each checked on the program's
own official pages, and `deals-summary.md`, the ranked shortlist) is the source; built on v10.82.0, rebased on v10.82.1 (PR #63:
the six stamps, this file and the generated files were the only clashes; the generated files taken from main and built again).
- **The data** (`tools/conferences/src/deals.json` → `conferences/resources.json`'s `deals`, by `resources.mjs` `packDeals`; README there;
  made by `v95/scripts/to-deals.mjs` from the research's records and a hand table `v95/scripts/deals-table.mjs`, every link one of the
  record's own researched URLs): 46 programs, **Goodstack** (get verified once), **28 free or discounted tools** (Google for Nonprofits,
  Workspace, Ad Grants, Microsoft 365, Adobe Express and Acrobat, Canva, YouTube, Zoom, StreamYard, Restream, Asana, Atlassian, Box, Salesforce, AWS, Creative Cloud, Constant Contact, Dropbox, Docusign, Apple,
  GitHub, HubSpot, Mailchimp, QuickBooks, YouTube Giving, Meta, Amazon Business), **7 church software** (Planning Center, ChMeetings, Logos,
  Tithely, Subsplash, ChurchTrac, Pushpay) and **10 from the Adventist church** (AdventistGiving, Frame, Thrive, the Adventist Learning
  Community, OneVoice27, the Columbia Union's communication handbook, the NAD's Bible lessons, the Engagement Center, eAdventist, NAD
  Communication); each its name, who runs it, what you get in our own plain words, eligible (yes · partly · unclear), how you get it, up to
  three links (site, apply, rules) and the day checked; ordered by the research's shortlist, then yes, partly, unclear. Then `verify` (the
  lead, six steps, seven things to have ready, which EIN), `portals` (Goodstack, TechSoup, Benevity, Direct: what it is, cost, needed for,
  what a church under the group exemption uploads, review time, use it when), `candid`, `refuse` (Slack, GitHub, Constant Contact, Canva,
  Meta and YouTube Giving, AmazonSmile), English and Spanish. **Left out on purpose:** the conference's own email to pastors and its claims
  (`conference_claims_check`, `conference_have_ready_check`: an internal email; they stay in the research folder), every person's name
  ("your conference treasury"), TechSoup, Benevity and Candid as cards (they are in the portal table), PayPal Giving Fund (its pages could not
  be read), Slack as a card (its rules exclude churches), money grants (the Money tab), and, before merging, the two writing assistants
  (Claude for Nonprofits and OpenAI's ChatGPT Business) with their names in Goodstack's lines ("…Asana, Atlassian and Docusign"): the
  pastor's rule, pastors never see "OpenAI", "ChatGPT", "Claude" or "AI" anywhere in Terrain (the hand table and `to-deals.mjs` changed,
  `deals.json` made again). The build stops on a link that is not https, a missing or unknown field, a program that excludes churches
  among the cards, a standalone "AI" / "IA", OpenAI, ChatGPT, Claude, Anthropic, Gemini or Copilot (each a whole word: "Philanthropic
  Service for Institutions" in the Money tab stays), an email address or a titled name.
  Every chosen link was opened on 8 Dec 2026 (`v95/logs/urlcheck83.log`: 52 of 68 answered a script; the rest are bot checks (Canva,
  Constant Contact, Box, TechSoup's help, ChurchTrac, Benevity's help, AdventistGiving), Facebook's help pages (400 to a script) and the NAD's
  slow pages (opened with a longer wait). Changed after the check: Adventist Connect's FAQ (404) and TechSoup's Adobe page (a bot check)
  dropped; two NAD department pages dropped as "Who qualifies" (they do not say); Google's help links swapped for the fitting pages (group
  exempt churches, getting verified by Goodstack, activating the YouTube program); Ad Grants' account policy dropped).
- **The page** (block "v10.83.0 — Discounts and free tools" after `cmpResDraw`: `cmpDealsOf`, `cmpDT`, `cmpDealA`, `cmpDealLinks`,
  `cmpDealCard`, `cmpDealVerify`, `cmpDealGroup`, `cmpDealPortals`, `cmpDealRefuse`, `cmpDealsHTML`; `CMP.dealsAll`): a fifth tab
  (`CMP_RES_TABS` += `deals`, pink `--m-people`, a price tag, its count 46) only when the data carries `deals` (else the four as before);
  the row says how many it holds (`.cmp-rtabs[data-n]`): **five across on a computer**, each its picture and count over its words; **under
  720 px a grid of six**, the first three two columns each, the last two three each (3 + 2, both rows full); with five tabs a word of 12
  letters may break at a soft hyphen (`cmpShy(s,12)`: "Capaci-tación" in a 360 px phone's tab). Inside, in order: **Get verified once**
  (the lead, Goodstack's card the width of the box, The steps and Have these ready side by side (one under the other on a phone), Which
  EIN?); **Free or discounted tools** (its count, the first 12, "Show all 28", `data-cmp-dall`), **Church software**, **From the
  Adventist church**: the resources' own card (`.cmp-rcard.cmp-deal`, two across in `.cmp-rgrid.cmp-dgrid`, a lone last card the full width,
  `TS_NOLONE` += `.cmp-dgrid`): a chip (Churches can get it · Partly · Ask first), the name, "Run by: …", what you get, "Through …", Website ·
  How to apply · Who qualifies, "Checked 8 Dec 2026"; **Which portal should my church use?** (a table in its own box, `.cmp-dtw`, a region
  reached by the keyboard; on a phone it slides sideways inside the box, the row names held at its left, "Slide the table sideways…"),
  Candid under it; **Programs that may refuse churches**; "Offers change: confirm on the linked page before you apply. Checked 8 Dec 2026."
  (the other kinds' foot is not drawn on this tab). Every link https or left out, a new tab, `rel="noopener noreferrer"`; every word from
  the data escaped; our own words in Spanish, each program's own words English, said once ("Los nombres y las descripciones de los
  programas están en inglés."). The frame's line adds "Then discounts and free tools for your church."
- Tests: `v83-deals` (new, 91; failing first, 6 passed and 48 failed, on v10.82.0 and again on v10.82.1: `v95/logs/ff-v83-deals.log`,
  `v95/logs/ff-v83-deals-on-v10.82.1.log`; the writing assistants' checks, 14 failed on the commit before them: `v95/logs/ff-v83-noai.log`):
  the data's rules (https, no names, no standalone AI, "your conference", no writing assistant among the programs and none of the six
  names anywhere in the served resources.json, the build refusing each name but not "philanthropic"), packDeals stopping on 13 kinds of bad record, the tab and its count, the order
  inside it, the groups and the shortlist's order, the chips, Show all, the portal table, the refuse list, the foot, Spanish, the five-tab
  CSS, words from the data staying words, no deals keeping four tabs; updated with comments: v58-resources (five kinds; the soft hyphen read
  without it), v70-1-audit-r2b (the labels). Checked in Chrome (`v95/scripts/shots83.mjs`, served by `v95/scripts/serve83.mjs` on 8883;
  pictures `v95/shots83/`, log `v95/logs/shots83.log`): computer 1366 and phone 390 in English, phone 390 in Spanish: the tab row, Get
  verified once, Free or discounted tools, the portal table (and slid on the phones); no sideways scroll, no label past its tab, no page
  errors; the tabs measured at 1366, 1024, 800, 390 and 360 (`v95/scripts/probe83.mjs`); again after the rebase (`v95/logs/
  shots83-after-rebase.log`). `vocab.json` rebuilt for the stamps. Full suite after the rebase: 216 suites · 12,893 passed · 0 failed
  (`v95/logs/full-v83.log`; v10.82.1: 215 · 12,811; before the rebase, on v10.82.0: 215 · 12,832, `full-v83-before-rebase.log`).
  After the writing assistants came out (the data, the build's rule and v83-deals only; the page unchanged), every suite that reads
  `conferences/` run again, all passing: v83-deals 91, conferences-data 46, conferences-view 113, v58-resources 61, v58-dropdowns 45,
  v63-conference-brief 34, v63-missions-data 19, v70-1-audit-conferences 38, v70-1-audit-r2b 44, v81-calendar 105, v46-signin-conf 13,
  v82-resources-level 10 (the whole suite not run again: 12,893 + 9 = 12,902 expected).

**v10.82.1 (8 Dec 2026, quick lane) — one flyer map: Mail and doors moves into the Planner's "Where the handbills go".** The pastor, of
where the flyers' map belongs: *"So I'm wondering if the flyers map should be here on the on the front on the first part … or should the
Flyers part like the radius in the map? Should it be somewhere else like when it comes to outreach?"*; to moving it into the Evangelism
Planner as one map: *"Yeah, I think that's probably better"*. Built on v10.82.0 (PR #62). The patch `~/Ministry Work/Terrain-work/v94/flyer/patch821.py`
(`python3 patch821.py index.html` on v10.82.0's file, the six stamps included).
- **The survey:** no Mail and doors (`SEC_REACH`, its chip and `#reachslot` gone; `run()` no longer counts the homes). Its order: Where to
  look · Your church · Neighborhood needs · Holidays and seasons · Community resources. `loadReach`, `reachShare`, `reachSum`, `reachAdvice`
  and `reachUse` stay; `reachMap` is gone.
- **The Planner's Where the handbills go** (`planMailHTML`, inside `#pl-mailw`): the heading and its line; **two cards** above the map
  (`planReachFigs`, `#pl-reach`: Door to door in gold, the mail-out for an event in the accent, as Mail and doors had them); **the one map**
  (`zoneMap(church,zones,all,radiusMi,scored,view,key,ring)`: the four busiest areas numbered and, once the homes are counted, the mail circle
  filled, the door ring gold ("Doors ½ mi") and the mail ring in the accent ("Mail 3 mi") in place of the plain ½ and 1 mile rings, framed on
  the mail ring with 0.4 mi to spare and no step out, as Mail and doors' map was); the four areas; **The homes ring by ring**, folded
  (`planReachMore`, `details.rfold`); Every Door Direct Mail (choose the routes inside the mail-out ring; before the count, inside these four
  areas) with door to door's rules (`.pl-eddm`); a handbill for each kind of neighbor; Slide Preach. Both renderers: the picture and the live
  map (`MAPGL.spec.plan`: `fillMi` and the two strong rings; + and −, Back to the church).
- **The homes counted when the Planner asks** (`planReachWant`, after the Planner draws; `planReachState`: none · idle · loading · failed ·
  ready, for the open church; once a church a session): "Counting the homes around the church…", then the part drawn again in place
  (`drawReach` → `planMailRedraw`; the live map moves into the new box and opens once on the mail ring's frame: `S.refit` → `jumpTo` in
  `mapGlAdopt`); the Census unreachable: one line ("…the rest of the plan is unaffected.") and Try again. No survey yet: the Planner's line as
  before. Spanish throughout; the zones map's name for a screen reader is now in Spanish too.
- **The numbers and the rings' names, always readable** (the check of this release in Chrome, the same day: *"Area 2's number is hidden
  under the church marker … On the phone (7, 8) the 2 is under the church and the 3 is half under the church's name pill … The numbers must
  always be readable"*; *"Area 4 sits on "Horsham" and it reads "Ho4am""*; *"The door ring's "Doors ½ mi" label never shows on the live map
  (only "Mail 3 mi" does)"*). One placement in screen pixels round the church, shared by both renderers (block "v10.82.1: the numbers and
  the rings' names" before `mapRings`): `mapChurchBoxes(pw)` (the church with its steeple, x ±22, y −48…8; its name's pill, as wide as
  `mapGlPillW`, y 6…35), `mapBadgeSpots`: a badge (18 px round) that would touch either goes to the edge or corner of its own block farthest
  from the church (within 140 px first), clear of the church, the pill and the other badges (`mapEdgePts`: the block's corners and the middles
  of its sides); a block that lies wholly under the church: straight out from it, just clear; a badge already clear keeps its point.
  `mapRingSpots`: each ring's name where it fits, clear of the church, the pill, the badges and the other names (the door ring first above
  it, then round it; the outer rings on their right first; up to 48 px off the ring when crowded; none on a ring under 10 px). The picture
  (`zoneMap`, `mapRings(ch,rings,pw,badges)`) draws them there; the live map (`mapGlMarks(S,z)` in `mapGlFC`) places them again at each zoom
  (`mapGlPlace` from `mapGlBtns` on zoomend: the sources set only when they change; the ring names anchored where placed, `text-anchor`
  `['get','an']`, no zoom filter, `text-padding` 2). **The badges keep the street map's names off them** (`tr-keepb`, an empty 36 × 36 shape on
  each badge, among the top layers before `tr-keep`, `icon-allow-overlap` on, `icon-ignore-placement` off, as the church's `tr-keep` does):
  a town's name under a badge gives way. The picture's tiles have their names drawn in, so there a badge may still sit on one. The line over
  the map names the gold ring once the homes are counted ("door to door close in (the gold ring on the map), a mail-out a little wider (the
  outer ring)").
- Tests: `v82-1-one-flyer-map` (new, 30; failing first on v10.82.0: `v94/logs/ff-v82-1-one-flyer-map.log`; then 45 with the numbers and
  the rings' names: the picture's badges and door name measured against the church's own drawing, the placement's rules, the gold-ring line);
  `v82-live-map` (84: the live map at its opening zoom and from 1.5 steps out to 3 in, every badge clear of the church, its pill and the
  others and on its block, "Doors ½ mi" placed and clear, `tr-keepb`, the names placed again on +; its three checks of the old zoom filter,
  the layer list and the label padding updated with his words); 25 of the new checks fail on 362a3f8 (`v94/logs/ff-v82-1-fixes.log`); updated with his words:
  v78-maps-reach (Mail and doors' counting, figures, table, map and Spanish read in the Planner), v82-live-map (the Planner's map in place of
  Mail and doors'; a new section: the rings arriving on the live map, the same map moved in and opened on the mail ring), v45-profile-move and
  v45-1-survey (the order). Checked in Chrome (`v94/flyer/shots821.mjs`, served by `v94/flyer/serve821.mjs` on 8897; pictures
  `v94/shots821/`; the blocks and their homes made up, the Census stood in on the page): the survey's sections and chips with no Mail and
  doors (Where to look, then Your church); the Planner at 1366 and 390: "Counting the homes around the church…", then the two cards, the live
  map with the mail circle and both rings ("Doors ½ mi" gold, "Mail 3 mi"), the four areas, the fold and Every Door Direct Mail; + and −
  (11.29 → 12.29 → 10.29) and Back to the church (11.29); the homes counted once (the Planner drawn again asks nothing); the picture where
  the live map cannot run (the circle, both rings, the four badges, + redraws it); the Census failing (one line, Try again, the plain ½ and 1
  mile rings) and Try again bringing the rings; Spanish ("Puertas ½ mi", "Correo 3 mi"); no sideways scroll, no page errors. The fixes
  measured on the screen (computer at zoom 11.29, phone at 10.17): every badge clear of the church and its pill, none on another, no street
  map name under any badge, "Doors ½ mi" and "Mail 3 mi" both drawn; the picture's badges and both names clear; close-ups of the church area
  at the opening zoom, `12-computer-church-closeup.png` and `13-phone-church-closeup.png`. Full suite: 215 suites · 12,811 passed · 0 failed (v10.82.0: 214 · 12,750).

**v10.82.0 (7 Dec 2026, full lane) — the maps: sharp streets, the grab hand, the scroll wheel.** The pastor: *"SO IT'S GOOD THAT I CAN ZOOM
IN OR OUT WITH THE MAP BUT THE MAP IS NUMBER ONE … IT'S NOT VERY CLEAR. IT'S BLURRY AND I WOULD RATHER HAVE THE ABILITY TO HAVE THE HAND THAT
GRABS AND DRAGS AROUND AND WHEN YOU SCROLL I CAN ZOOM OUT OR IN … the map is really not nice looking it's cheap. I want a very high-quality
looking map."* The picture maps were OpenStreetMap's raster tiles stretched to the box (blurry on a phone's sharp screen, and fixed in
place). Built on v10.81.0 (PR #61). Design `~/Ministry Work/Terrain-work/v94/DESIGN-MAPS.md`; the block, its CSS and the patch in
`v94/map/` (`block.js`, `style.css`, `patch.py`: `python3 patch.py index.html` on v10.81.0's file, the six stamps included).
- **The engine and the streets** (block "v10.82.0 — the live map" after the picture's helpers; `MAPGL`, `mapGlCan`, `mapGlLoad`,
  `mapGlStyle`, `mapGlMake`, `mapGlScan`): MapLibre GL JS 5.24.1 (open source; its UMD build and CSS from cdnjs, SRI-pinned, as jsPDF
  loads) draws vector streets from **OpenFreeMap** (free, no key, no account; OpenStreetMap's data; the credit "OpenFreeMap © OpenMapTiles
  · © OpenStreetMap contributors" on every live map): sharp at every size and zoom. One style, positron: as it is on the light screen,
  re-coloured on the device for the dark one (`mapNight`, `MAP_NIGHT`: land near the panel's colour, deep-blue water, dark-green parks,
  graded grey roads, the road shields hidden). Loaded only when a map comes within 600 px of the screen (an IntersectionObserver), only
  where the browser has WebGL. Three maps: **Where to look** (`zones`), **Mail and doors** (`reach`), the Planner's **Where the handbills
  go** (`plan`); each map box carries its key (`data-mk`) and its spec (`MAPGL.spec[key]`: the church, its name, the blocks with their
  shading, the numbers, the rings, the mail circle, the frame, his steps, the map's name for a screen reader).
- **The picture stays the fallback** (the old drawing is still drawn first, its tiles held under `data-src` by `mapGlHold`): shown after
  2.5 s if the live map is not there (`MAPGL.wait`), and for good if it is not ready in 12 s (`MAPGL.give`), if the engine or the streets
  cannot be had, or where there is no WebGL (jsdom, very old phones): then no live map is tried again that visit (`MAPGL.failed`), and
  + and − redraw the picture a step nearer or farther as in v10.78.0. Printing shows the picture.
- **The hand:** drag to move (the grab hand), the scroll wheel zooms on a computer; on a phone (`pointer: coarse`) one finger scrolls the
  page and two move the map, and the map says so (MapLibre's cooperative gestures, its words in English and Spanish), so the page never
  sticks under a map. North stays up (no turning, no tilt). **+ and −** zoom smoothly (`mapGlZoom`, asked first by the `[data-mz]`
  handler), resting at 3 and 18; **Back to the church** (a small church, "Volver a la iglesia") eases back to the opening view. Where he
  left a map is kept for the session, per map and church (`MAPGL.cam`); a measure tab moves the same live map into the new box with the
  new shading (`mapGlAdopt`, `setData`, the camera kept); the light screen makes a new live map in the light streets, the camera kept.
- **The opening view** (`mapGlFitZ`): `basemap` now hands back `fr`, the frame's half-width and half-height round the church in degrees,
  and the live map fits that same reach to its own box (a 20 px margin), 0.6 of a step further out as v10.78.0's maps open, plus his
  steps (about zoom 12 on a computer, 10.9 on a phone). **On a phone the map box is square** (under 560 px), so the blocks, the numbers
  and the church's name have room; the picture (where the live map cannot run) keeps its own shape in the middle, nothing cut off.
- **What it draws** (`mapGlFC`, `mapGlLayers`): under the street names the blocks (faint outlines; the shaded ones by their strength, the
  numbered ones edged), the mail circle and the rings (the door ring gold, the mail ring in the accent, the others dashed); on top the rings' labels (`text-padding`
  8; a label that would crowd another is left off, the mail and door rings' first, then the outer ones), the numbered blocks, and the
  church as the picture's own drawing (`churchMarkSVG`, a Marker that is a picture only: the engine's role, "Map marker" and tab stop
  removed). **The church keeps the street map's names off it** (`tr-keep` 44 × 56 over the church, `tr-keepn` as wide as its name's pill,
  `mapGlPillW` / `mapGlChurchW`: two empty pictures on the church's point, the top layers, so they are placed first and a town's or
  street's name under them gives way; found in Chrome, "Warminster" showed through the church).
- **The privacy policy** (EN + ES, its date unchanged, 7 December 2026): OpenFreeMap's row (the map area on the screen, with the network
  address) and cdnjs's line names the map's engine. No function changed; no new environment variable; `netlify.toml` unchanged (its
  security policy limits frames, base and objects only, so the tiles and the engine's workers load).
- **Community resources, level rows** (his next word the same day, with a picture of the cards on his computer: *"And as you can see, it's
  not symmetrical the food pantry is smaller because ministerial councils is too long"*). v10.78.0 had lined the two-column grid up at the
  top (`align-items:start`) so an open card stopped stretching its neighbour; a name on two lines then made its card taller than the one
  beside it. Now the grid stretches (`align-items:stretch`), a closed card's heading fills its card (`height:100%`, so the name sits in its
  middle), and an open card, the card before it and the card after an open first card keep their own height (`align-self:start` through
  `:nth-child(odd)` and `:has(+ .suggroup[open])`: the cards are `#helpslot`'s only children, two a row). Each name is its own `.sgt`
  (flex 1), so "Places nearby" and the arrow sit at the right edge of every card. The second card is **Ministerial councils** (ES
  **Asociaciones ministeriales**; was "… & fellow pastors" / "… y otros pastores"; its note still sends him to the pastors of Churches
  nearby; its call sheet `Ministerial-councils-call-sheet.pdf`): on a computer every name now fits one line, every row 60 px.
- Tests: `v82-live-map` (new, 68; failing first on v10.81.0: `v94/logs/ff-v82-live-map.log`, every section crashed: `MAPGL` is not
  defined): the engine and the streets stood in (an IntersectionObserver, a Map and a Marker that record what they are asked, WebGL
  said yes, the style a small positron-shaped one); jsdom as it is draws the picture and loads nothing. Checked in real Chrome with WebGL
  (`v94/shots82.mjs`, `shots82b.mjs`, served by `v94/serve82.mjs` on 8899; the blocks round 10 Greene Road made up): drag, the wheel, + and
  −, Back to the church, a measure tab, the light screen, the phone's two fingers, the three maps on a computer (1366) and a phone (390), no
  sideways scroll, no page errors. `v82-resources-level` (new, 10; failing first on v10.81.0: `v94/logs/ff-v82-resources-level.log`): the
  three rules, the `.sgt` before the count, the names EN + ES; the heights measured in Chrome (`v94/shots82c.mjs`: 1366 and 800, English
  and Spanish, Food pantries open: every closed row level, every name centred, the count 36 px from every card's edge, the card beside an
  open one its own height, no sideways scroll); updated with comments: v61-audit and v78-maps-reach (the rule they pinned, `align-items:start`,
  now stretch with the open card's exception), v40-accuracy (the card's name). Full suite: 214 suites · 12,750 passed · 0 failed (v10.81.0: 212 · 12,672).

**v10.81.0 (7 Dec 2026, full lane) — the Church Calendar.** The pastor approved the plan (a calendar of the church's own in place of "More
tools", filling itself from what Terrain already knows, with PDFs, a link for members' phones and a calendar members add to Google, Apple or
Outlook, with no Google sign-in): *"yes"*, then *"do calendar pelase"*. Built on v10.80.0 (PR #60). Design
`~/Ministry Work/Terrain-work/v93/DESIGN-CALENDAR.md`; the block, its CSS and the patch that applies them in `v93/cal/` (`block.js`, `style.css`,
`patch.py`: `python3 patch.py index.html` on v10.80.0's file, the six stamps included).
- **The main menu:** `#hubcal` (a button, `.htile`, lemon `--tc:#F2DE6E`, its own picture `ink-calendar` / `glow-calendar`: a page with rings
  and twelve dots, one ringed) takes `#hubsoon`'s place beside the Church Directory: **Church Calendar**, "Your church’s year in one place:
  holidays, the conference, your plans.", **Open the calendar** (ES Calendario de la iglesia …). `TOOLS.calendar` (standalone, panel `#calp`,
  `FEATURES.calendar` full); the "More tools" rules (`.htile-soon`, `.tsoon`) are gone. Nothing is fetched until the tool opens.
- **What fills it** (block "v10.81.0 — THE CHURCH CALENDAR" before `/* The place line:`; `CAL`, `CAL_T`, `calItems`): his own events
  (`uChurch().calendar` {v:1, events, hide, share}; `calEvClean`: a title, a day, an end day within 60 days, times, place, notes, a repeat
  every week, every month on the same week and day (a fifth week is "the last", `calOcc` through `hsNth`) or every year, until a day);
  **Holidays and seasons** (`calHsItems`: seasons.json's own dates for each year in view; a holiday of one people only where the survey finds
  that people; the three that move with the moon listed under their month with their window, never on a false day); **the conference and
  union** and **the NAD and the world church** (`calConfItems`: the year ahead of Learn from other conferences, through its own loaders; a
  meeting that comes every month or a season is not put on a day; a date known only to the month is under "Sometime this month"; tentative,
  unconfirmed or projected says "to be confirmed"); **the Evangelism Planner** (`calPlanItems`: opening night and each night, each phase's
  first day before it; never the demo); **Proposals** (`calPropItems`: a project's or purchase's dates (finance committee, board, business
  meeting, buy by, installed, first use, report) and its offering Sabbath; a connection card's day, never an abuse card's; never the
  sample). A chip a source hides and shows it (kept for the church). Each source its colour (`CAL_COL`).
- **The month and the year:** Sunday to Sabbath, the Sabbath column tinted, today ringed, up to three bars a day ("+n more"), on a phone
  dots; a long item (more than two weeks) on its first and last days ("begins", "ends"); a day tapped opens under the grid with
  "+ Add on this day"; under the grid the month day by day. The year: twelve small months with a dot a source; a month tapped opens it. An
  item's sheet: its source, days, times, repeat, place, notes, its page; another source's item has **Add to our events** (the form filled
  in), his own Edit and Delete (two taps). The form says what is wrong in words; "A shared calendar can be seen by anyone with its link:
  keep members’ names and addresses out of it."
- **The PDFs** (jsPDF through `gfLoadJsPDF`): the month, Letter landscape, a grid with up to two lines an item (a longer title ends in "...", `calPdfFit`), then "The whole month" when anything
  was cut or a date is known only to the month; the year, Letter portrait, twelve months with dots and a legend, then the year month by month
  in two columns. Named `{church}-calendar-YYYY-MM.pdf` / `{church}-calendar-YYYY.pdf`.
- **Sharing** (`calShareOpen`, `calShareMake`, `calShareSend`, `calShareStop`): "Share with your church" ticks what goes in (his events
  always; the conference, the meetings' nights and the business meetings by default; the holidays and the NAD's on his tick) and **Make the
  link** (the registration token; `calPayload`: his events with their repeats, the rest for the next 18 months, one line each, never a
  date known only to the month, never a source that failed to load). Then: the phone link `terrain.church/#cal=<ID>` (`~es` on the Spanish
  page) with Copy; Google Calendar, Apple Calendar (webcal), Outlook.com and Outlook at work, Copy the calendar address; "Google checks for
  changes a few times a day."; the ticks; Stop sharing (two taps: the server forgets it). Any change reaches the server by itself a few
  seconds later while the calendar is open (`CAL.delay`, a fingerprint `sig` so nothing unchanged is sent); a Planner or proposal change
  made elsewhere goes the next time the calendar opens. A link the server no longer has is forgotten on the device ("make a new link").
- **The members' page** (`#cal=<ID>[~en|~es]`, `CAL_LINK`, `calParse`, `calBoot`, `#calm`): no gate, hub or registration; `memberLink()`
  includes it. The church's name, "Church calendar", when it was updated, **Add to my calendar** (the four and the address), then what is
  coming month by month for a year (repeats unfolded; nothing past), "Made with Terrain · terrain.church". Its own light and dark colours.
  "This calendar is no longer shared." (404); a broken link asks for nothing. Nothing kept on the phone. The language: the link's, else the
  phone's choice, else the calendar's.
- **The server** (`calendar.mjs`, **calendar-1.0**, `calendar-sweep.mjs`, **calendar-sweep-1.0**; see the repo map): every event checked
  (`calClean`, one bad event refuses the whole put), 2,000 events, 512 KB, 12 new links a registration a day, 120 updates a link an hour;
  the key's hash compared in constant time; the ICS with each repeat as its RRULE (a fifth week as BYDAY=-1), all-day and timed events in
  the calendar's time zone. Once payments are on, a new link needs the full version (402 `plan`). No new environment variable.
- **The privacy policy** (EN + ES): "A shared church calendar" under what we collect, and its row in how long: until the pastor stops
  sharing it, or 400 days after it was last updated.
- Tests: `v81-calendar` (new, 105; failing first on v10.80.0: `v93/logs/ff-v81-calendar.log`) and `calendar-function` (new, 61); updated with
  a comment: v68-app-icon (the calendar beside the directory). Full suite: 212 suites · 12,672 passed · 0 failed (v10.80.0: 210 · 12,506).

**v10.80.0 (7 Dec 2026, full lane) — what your church can do, on every idea; Holidays and seasons.** Two asks of the same day. The
pastor, asked whether "Your church" should come before the needs so each idea can say what the church can do: *"this is a good way yes"*;
then *"this doesn't have our needs based on holidays … a list for holidays only … Thanksgiving … five options … Christmas … caroling …
Halloween … corn roast and … worship service outside … love month … relational seminar … Juneteenth … Martin Luther King Jr … every
single one of them to have opportunities to do something unique and tailored"*, and *"yes. but do it all"*. Built on v10.79.0 (PR #59).
- **What your church can do** (block "v10.80.0 — WHAT YOUR CHURCH CAN DO" after `nsIdeasHTML`'s helpers: `NS_FIT_GAPS`, `nsFitOn`,
  `nsFitItem`, `nsFitOf`, `nsFitSort`, `nsFitMarkHTML`, `nsFitTopHTML`, `nsIdeasRedraw`): every idea under a need is checked against
  Your church with the proposal's own check (`caseCheckWith`: volunteers, leaders, hours, skills, the members' languages, a room, a free
  time; never money, v10.49.0): **Fits now** · **One thing short: {it}** · **Not yet: n things short** (the list in its title). Inside each
  lift the ideas that fit come first, then one thing short, then the rest. A missing room is one thing (no "free time" beside it) and names
  the place ("the community hall for 16"; several: "a place for 16: …"). Nothing is marked until Your church is saved: a line says what it
  brings, with **Fill in Your church** (`[data-ns-fitgo]` → `uChurchGo`). A save marks the list already open. The idea's sheet and the
  Proposal card say the same (`.ns-fitline`).
- **Holidays and seasons** (`#u-seasons`, after the needs, before Community resources; full version only; block "v10.80.0 — HOLIDAYS AND
  SEASONS" before "Your church"'s section; `HS`, `HS_T`, `hsSecHTML`, `hsDraw`, `hsCardHTML`, `hsIdeasHTML`, `hsClick`, `hsBackTo`): a
  warm panel ("Through the year", one line), then a card a holiday: a calendar tile (month and day), its name and dates this year, its
  status (**Now** · **Plan now** · **Plan by {date}**: its `lead` days before it starts) and its count of ideas; the next six first
  (whatever is under way first), **Show all {n} holidays**. **Nothing is fetched until it is wanted** (v10.45.0's rule): the holidays load when
  the section comes within 700 px of the screen (`IntersectionObserver`, `hsWake`), or its chip is tapped; where the browser cannot say
  (jsdom), a button "Show the holidays". Opened (one at a time, keeping its place): why now, a note when the date moves
  with the moon (Lunar New Year, Mid-Autumn, Diwali) or a one-day holiday falls on a Sabbath ("worship, prayer and mercy suit the day;
  keep any sales, games or work for another day"), the fit line, and the three lift columns of the needs. **The dates are worked out on
  the device** (`hsToday` reads `HS.now` in tests; `hsEaster` the Gregorian computus; `hsNth`; `hsSpan`, `hsNext`: this year's, else next
  year's once this year's has ended). **The ideas** (`hsTags`, `hsIdeas`): a holiday's ideas each say who they are for (everyone,
  families, seniors, youth, a language, newcomers, hardship, workers, veterans); one shows when it is for everyone or for a group the
  survey finds (the needs' own thresholds), never one for God's people alone, no snow idea where it does not snow, none whose origin gate
  fails; five at least, the closest matches first. **Holidays of one people** (Día de Reyes, the Lunar New Year, the Mid-Autumn Festival,
  Diwali, the parol) show only where that people is among the five largest places of birth (`hsGateOk`). **An idea opens the needs'
  own sheet** with the holiday as its need (`hsNeed`: id `hs-<holiday>`, kept in sessionStorage `terrain-hs-n`; `nsNeedById` answers
  it first): "For the season: {holiday}" and "Why now" (`hsLab` in `nsSheetHTML`, `casePropHTML`, `nsFromHTML`, `nsChosenNextHTML`), its
  one-page PDF ("For the season:", `need.forLabel` in `nsPdfDoc`), Create a proposal (the Proposal card says the season), and the way
  back ("← Back to the holidays": `nsBack` → `hsBackTo` opens the card, marks the idea and opens its sheet again). Spanish throughout.
- **The data** (`tools/ideas-src/seasons.json` → `ideas/seasons.json`, the **SEASONS** step of `tools/build-ideas.mjs`, covered by the
  build's hash): 27 holidays and seasons, each `{id, en, es, when, lead, why:{en,es}, gate, ideas:[{id, for:[tags]}]}`, 6 to 10 ideas
  each; `when` is one of `fixed:[m,d]` · `nth:[m,weekday,n]` (n −1 the last; `plus` days, Grandparents Day = Labor Day + 6) ·
  `range:[[m,d],[m,d]]` · `month:m` · `easter:0`; every idea a shipped library idea or a built-in, never `reach` "in", no
  Pennsylvania-only word; any fault writes nothing. `d1` carries each idea's first line (EN + ES) so the cards draw before a theme
  loads. **58 new ideas** in the holidays theme (57 → 115; 3,100 → 3,158 ideas, hash **`083b789c5054`**), among them his corn roast and
  outdoor worship service on 31 October ("Harvest night (instead of Halloween)"), caroling by request, a marriage and family seminar for
  the love month, Juneteenth and MLK Day; seven older ideas reworded from township or borough to town so a holiday may show them;
  `cadence.json` gives each new idea its kind (54 one-day events, 4 series), `next.json` its two ongoing next steps (the follow-up plan:
  the New Year's Day lunch → the diner lunch bunch and phone pals; the corn roast → front-yard Thursdays and sundown vespers), each its
  own `reach` (`out`, or `both`); `nocard.json` adds the winter coats for newly arrived families (the agency's numbers, never names).
- Tests: `v80-church-fit` (new, 18) and `v80-holidays` (new, 45), both failing first on v10.79.0
  (`~/Ministry Work/Terrain-work/v93/logs/ff-v80-church-fit.log`, `v92/logs/ff-v80-holidays.log`). Checked in the browser on the made-up survey (`terrain-v94`, port 8895, the
  date set to 7 Dec 2026): computer 1366 and phone 390, the cards, an opened holiday (Advent and Christmas; Harvest night with the corn
  roast), the fit marks; no sideways scroll, no page errors. Updated with comments (the 58 ideas and the new section): connect-tailor
  (6,522 cards), idea-library-build (seasons.json), timing-options (fourteen named for their day), v43-cadence-data (1,980 / 886 / 292;
  1,178 with next steps; 69 no-card), v44-sabbath-leftovers (1,529 of 3,158), v45-1-survey (the order). The first full run also found
  the section fetching its file as the survey drew (five suites: v45-needs-data, idea-library, v42-plan-first, v40-review-app, v41-1):
  fixed by the load on view above. Full suite: 210 suites · 12,506 passed · 0 failed (v10.79.0: 208 · 12,443).

**v10.79.0 (7 Dec 2026, full lane) — Community resources found inside Terrain, closest first; a call sheet to print.** The pastor, of the
Community resources cards: *"when I search ministerial association … it should not send me to a search page. it should just show me the
information immediately like places I can go … ministerial alliance … whatever is the closest to that church. Those should be the ones that are
looked at first"*; *"wherever it says search homeless services Montgomery County … when you click it it just populates within the app I don't
wanna be sent outside"*; *"there should be the ability to print … a really nice PDF that … you can hand to somebody so they can just read it out
of a paper and then make the calls themselves for each one"*. Built on v10.78.0 (PR #58).
- **The server** (`netlify/functions/resources.mjs`, **resources-1.0**; the registration token, as census and places ask): GET → `{ok, fn,
  google}`; POST `{op:'find', cat, near:{lat,lon}, lang}` → `{ok, cat, list, at, kept}`. One Google place search a card (Places API (New),
  Text Search, the Enterprise fields: phone, website, opening hours; the same `GOOGLE_PLACES_KEY`), its words from `CATS` (the twelve cards:
  food, ministers ("ministerium or ministerial association or council of churches"), housing, seniors, health, family, language, youth,
  library, civic, honour, recovery), biased to 10 miles round the church's point **rounded to two decimals**, 20 places; a place closed for
  good, past 15 miles, or without a name or point is left out; one row a name and address; closest first, 15 at most. Every field cleaned
  (`placeOf`: no markup or control characters, https only, the Maps link only Google's, ", USA" dropped, a phone only if it looks like one).
  What goes to Google: the kind of place and the rounded point; never the church's name or address, never the pastor. Kept 30 days at
  `k/<cat>/<lat2>,<lon2>/<lang>` in `terrain-resources` and given again at no cost (the distances recomputed from the church's own point);
  counted a month at `m/<month>/find` (`RESOURCES_MONTH_MAX`, default 600: Digital footprint's listings share the SKU's 1,000 free); 60
  requests a registration an hour. Codes: noreg 401, bad 400, busy 429, cap 429, off 503 (no key), google 502. Logs carry the card and a
  count only. No sweep yet: the kept lists are small and replaced after 30 days.
- **The page** (block "COMMUNITY RESOURCES FOUND INSIDE TERRAIN" after `drawHelp`; `RES`, `resProbe`, `resOn`, `resNear`, `resKeyOf`,
  `resFind`, `resLinks`, `resCount`, `resHTML`, `resWire`, `resPdf`, `resPdfDoc`, `resPdfName`): the cards ask GET once a page load; with
  Google on, a card opened (`details[data-res]`, kept open across the redraw by `RES.open`) asks for its places once a session (a church and
  language): "Nearby, closest first", each place numbered with its distance, address, phone (a `tel:` link), Website and Map (each a new
  tab); "Print a call sheet (PDF)" and "Found on Google Maps; hours and phone numbers change: call before you go."; then the card's note
  ("Read this first") and **More places to look** with its directories, the "Search: …" / "Buscar: …" links gone (the list is the search).
  The count on the closed card: "Places nearby", then "5 places nearby". Failures in place: "could not be found just now" + Try again; the
  month's cap: "resting until next month; the directories below still work"; none: "Nothing of this kind found within 15 miles." The line
  over the cards (`#help-lead`) says the places come from Google Maps (it named OpenStreetMap). Without the key the cards are exactly as in
  v10.78.0 (OpenStreetMap's places, the Search links). A note's bold word inside its sentence stays in the sentence (`.strat>b:first-child`
  is the heading; "Churches nearby" in the ministers' note had been drawn as a second heading).
- **The call sheet** (`resPdfDoc`, jsPDF through `gfLoadJsPDF`, Letter): a green band, the card's name "near {church}", "closest first,
  within about 15 miles · {date}", "Call each one: tick what happened and write who you spoke with."; each place: its number, name, distance,
  address, website, the phone large (none: "No phone listed: try the website"), three boxes (Called · Message · Visit), "Spoke with · notes"
  and a line to write on; every page's foot "Found on Google Maps. Hours and phone numbers change: call before you go. · terrain.church" and
  its number. Five places one page; fifteen three. EN + ES. Named `{Card}-call-sheet.pdf`.
- **The privacy policy** (`privacy.html`, effective 7 December 2026, EN + ES): the Google (Places) row adds Community resources: only the kind
  of place and the church's location rounded to about a kilometer.
- Tests: `resources-function` (new, 24) and `v79-resources` (new, 30; failing first on v10.78.0:
  `~/Ministry Work/Terrain-work/v92/logs/ff-v79-resources.log`); updated with a comment: v62-1-privacy (the policy's date). Checked in the
  browser against resources.mjs itself with Google stood in by made-up places (`v92/serve79.mjs`, port 8893): the food and ministers cards,
  the list, the button, the note; the call sheets as pictures (`v92/pdfs79/`, EN + ES, 5 and 15 places). Full suite: 208 suites · 12,443 passed · 0 failed (v10.78.0: 206 · 12,389).
- **His side:** nothing to set (the key is Digital footprint's). Ministerial associations are often missing from Google: where the list is
  thin, the note's way (call a pastor from Churches nearby) still stands; a deeper search for them is possible later.

**v10.78.0 (7 Dec 2026, full lane) — the maps zoom, open wider, draw the church as a church and shade only what stands out; Mail and doors;
the survey's order; an open resources card no longer stretches its neighbour.** The pastor, with a screenshot of Where to look: *"on the maps
in terrain there's no place to zoom in or out. It's zoomed in only and it's a little bit too close … It should be a little bit out and I like
the set center, which is the church too. It still looks a little cheap. It should look like a church there … when it shows most people or
language or seniors it shouldn't have the everything highlighted … just show what the areas that we're looking at … and also should show the
best radius for for mail outs for event … how far around the church … for a mail out or … canvassing … that could be another tab"*; with a
screenshot of Community resources, *"when I clicked food pantries the minister of councils tab opens up big like that"*; and *"neighborhood needs
should go before community resources … then after community resources should come your church … at the last end part"*. Built on v10.77.0
(PR #56, still open; #55 under it).
- **Zoom** (block "v10.78.0: the maps' zoom" after `fitMap`): `basemap(church,zones,all,radiusMi,adj)` adds `adj` steps to the fitted zoom
  (clamped 3–18; the v44 frame logic unchanged). Every map opens **one step further out** than the frame of its reach (`zoneMap` passes
  `-1+MAPZ[key]`) and carries **+ and −** (`mapZoomHTML`, `.mapzoom`, top left; a step is twice as near or far; four each way, then the button
  rests). `MAPZ` holds each map's steps for the session (`zones` · `plan` · `reach`); one document click handler (`[data-mz]`) redraws that map
  in place through `MAP_DRAW[key]` (set by `drawZones`, `planMailHTML`, `drawReach`), so a zoom never redraws the section or closes a block.
- **The church** (`churchMarkSVG`, `mapChurchName`): House to House's church (white walls, steeple and cross, a lit window), a soft accent glow
  at its foot, its name in a pill under it (the church's own name, else the church button's; cut with "…" past 32); the old ring-and-cross is
  gone. Ring labels sit on each ring's right (`mapRings`): a label that would run into the next ring's is left off (the inner one), and one on
  a ring under 24 px.
- **Only what stands out** (`zoneShown`): on the measure chosen, the top quarter of the blocks that have any of it (four at least, twelve at
  most) and the numbered ones are shaded, the darker the stronger; every other block a faint outline. The line under the map: "Shaded: n
  blocks … the strongest". The Hotspots line says so and points to + and −.
- **Mail and doors** (new section after Where to look, `SEC_REACH`, `#reachslot`; block "MAIL AND DOORS" before RUN): `loadReach(geo)` (from
  `run()`, after `loadZones`) reads the Census blocks within 5.3 miles (`fetchNearbyShapes`) and, for every county they touch (8 at most), the
  homes (B25001, housing units: every door the Post Office delivers to) and people (B01003) of its tracts, one ACS call a county;
  `reachShare` counts each block for the share of it inside each circle (points on a grid inside the block by their distance; whole blocks
  inside or outside are not sampled); `reachSum` → `REACH.rings` for ½, 1, 2, 3, 5 miles. `reachAdvice`: door to door within ½ mile (1 mile
  when ½ holds under 150 homes); the mail-out by the people a square mile within 3 miles: 3,000 or more (a city) 2 miles, 600–3,000 (the
  suburbs) 3, under 600 (the country) 5, "about a ten-minute drive here". `drawReach`: two figure cards (door to door, gold; the mail-out,
  the accent), the map (`reachMap`: the mail circle filled, the door ring gold, the mail ring in the accent, the church, + and −), the table
  (Within · Homes · People · Good for, each line its own: `reachUse`), Every Door Direct Mail's page (choose the routes inside the circle; the
  price is the Post Office's: no figure kept here to go stale), door to door's rules (on the door, never in the mailbox; young people only with
  two adults), and how the homes are counted. Homes rounded to 10 (to 50 past 1,000). Not drawn until a church is mapped; "Counting the homes…";
  the Census unreachable: one line and Try again. The same church is not counted twice in a session. Its class is `.mreach` (`.reach` is the
  doctrine rows' "Reach →" badge, with its own `::after` and no-wrap).
- **The survey's order** (`render()`; his second word the same day: *"neighborhood needs … and then put under fill-in information CHURCH
  information in order to see how we can meet those needs … at the very end you can put in the community resources … at the very bottom of
  the page"*; then, asked whether the church should come first so each idea can say what the church can do (v10.80.0): *"this is a good
  way yes"*): Where to look · Mail and doors · **Your church** · **Neighborhood needs** (`#ns-slot`) · **Community resources** last (was:
  Community resources, Your church, then the needs). Your church's line: "Fill this in before the needs below: people, rooms and skills. A
  proposal to meet a need is checked against it, so it asks only for what your church can give." (The needs' ideas themselves do not read
  the church yet; proposals and the Planner do: told him.) The free tier unchanged.
- **A light screen, on a tap** (his words: *"an option to go to a light screen … from dark to light … I would like it to start off dark so if
  they want to have it light, they can click a button and we'll convert everything"*; the toggle had been taken out at his earlier request,
  "one look"): `#lightbtn` beside the language button (a sun; in light a moon; "Light screen" / "Dark screen", ES "Pantalla clara" /
  "Pantalla oscura", `aria-pressed`), `setLight` / `initLight` / `lightPaint` (`LIGHT_SVG`): the page's own light colours (light is the
  stylesheet's ground, dark its `[data-theme="dark"]` layer), `meta[color-scheme]` follows, kept as `terrain-theme`='light' (dark keeps
  nothing); the survey (`render()`) and the Planner's map drawn again in place (their colours are read at draw time). A saved light is set by
  the head's first script before anything is drawn (never on a neighbour's `#connect=` page) and kept by `initTheme`. On a phone the first
  header row still fits one line (560 px and under: 6 px gaps, 14 px sides, the two square buttons 36 wide; 380: Main menu's sides 9 px; 350:
  the version tag steps aside), measured at 375 and 360.
- **Community resources:** the two-column grid lines its cards up at the top (`align-items:start`): an open card no longer stretches the one
  beside it.
- Tests: `v78-maps-reach` (new, 61; failing first on v10.77.0: `~/Ministry Work/Terrain-work/v92/logs/ff-v78-maps-reach.log`); updated with
  comments: v77-papers (the stamps "agree"), v40-review-app (Mail and doors' own block lookup stood in), v43-path, v45-1-survey and
  v45-profile-move (the new order), v61-audit (an open resources card no longer stretches its neighbour), v65-revival (five months back
  counted in calendar months: 150 days over February rounded to 21 weeks, a date-dependent check that failed on v10.77.0 too).
  Full suite: 206 suites · 12,389 passed · 0 failed (the first run 12,373 and 16 stale checks in those eight suites, each updated and rerun: 32, 47, 29, 46, 59, 43, 21, 43; then the whole suite again: 0 failed). Checked in the browser on made-up blocks round 10 Greene Road (dark and light, 605 px): the church and its name,
  12 of 49 blocks shaded, Mail and doors' cards, map and table, no sideways scroll.
- **Next, promised (his words the same day; built in v10.79.0):** Community resources found inside Terrain: every card's "Search: …" opens the list in the app,
  closest to the church first (ministeriums and ministerial alliances first among them), with a printable PDF of each list (names, addresses,
  phone numbers) to hand to a member to make the calls. A server lookup with web search, as Find prices and the needs (a cost a search, kept a
  month an area). His church record: the screenshot's church is named "Bucks Country SDA Church" with its pin at Fairview Village; told.

**v10.77.0 (18 Nov 2026, full lane) — the papers of a project or a purchase, raised to his bar: a cover band, the figures as tiles, the
options as bars, the funding plan as a meter, the pages flowing, larger type.** The pastor (17 Nov 2026): *"I haven't seen the results if
it's going to be a very high-quality PDF that is created for the proposal"*; (9 Nov) *"the most compelling, most polished most convincing and
based on evidence … rock solid … a beautiful PDF"*; to the vetting report's two releases: *"Both"* (this is the second). The vetting had judged
the handout honest but plain: two pages of small type and tables, the front half empty (the back began a new page at levels 0–1), no chart,
no cover. Design `~/Ministry Work/Terrain-work/v91/DESIGN-PAPERS.md`; the papers as they were in `v91/pdfs/` (pages as PNG), after in
`v91/pdfs-after/`. The ministry papers keep their layout (their goldens and two-page gates); the same look can follow there on his word.
- **The handout** (`buyPdfDocAt`): a **cover band** across the top of the front in the tool's green (the body it is for, the name in large
  letters, "{church} · Prepared by … · {month}", SAMPLE in its corner; the phones' QR tile a white card on its right); **Why it matters as
  tiles** (`buyPdfTiles`: the number large in its family's colour under a 3 pt bar, the words beneath, the Census source in small type; four
  across, five to eight as two rows; the Census figures of `buyFacts` come in this way when the survey is loaded: rides → no car, neighbours
  → an older person alone, language → limited English); **the options as bars** (`buyPdfBars`: tier and name at the left, a bar as long as
  its total against the dearest, the recommended one filled in green, the total at the right; the comparison table follows without its
  TOTAL row); **the funding plan as a meter** (`buyPdfMeter`: one stacked bar, a colour a source, phase 2 in grey, a legend with the amounts;
  the table and "Never from tithe" follow, the table kept whole); **the pages flow** (no forced page; the funding begins on the front);
  **larger type** (body 9.6–10, bullets 9.4, tables 8.6, the verses 9.6). The sample fits two pages at level 0 in English, level 1 in Spanish.
- **The Proposal to vote on** (`buyProposalDocAt`): the band (kicker, title, SAMPLE in its corner), the memo under it (two across from level 1,
  giving the band's height back), slim option bars at levels 0–1, the meter at level 0; everything else as it was; still one page for the
  sample's finance committee and board, two at most in every case (buy-docs holds it).
- `buyChart` cols gain `n` (the total as a number); the handout's and the Proposal's `fund` gain `parts`, `totalN`, `phase2N`
  (`buyFundParts`); facts gain `hue`. Drawn with rectangles and text only (present.mjs's rule for the phones' PDFs: no image).
- Tests: `v77-papers` (new, 25; failing first on v10.76.0: `v91/logs/ff-v77-papers.log`): the band's lines first, the tiles' values, the
  bars' totals right of their bars before the table, no TOTAL row, the meter's legend and its wrap, the front used to its foot, the Census
  tile with the survey loaded, the roof (long names) and a seven-source plan within two pages, the Proposal one page for the sample and its
  memo two across at level 1, no line outside its box; buy-docs updated with one note (the fact is a tile: its number above its words).
  Looked at: `v91/pdfs-after/*.png` (the board's handout, the Census variant, the finance committee's and the board's Proposal). Full suite: 205 suites · 12,328 passed · 0 failed (the full run 12,326 and two stale checks, v76-stages' pinned stamps now "the six agree" and vocab.json rebuilt for the stamps, rerun: 39 and 16; v10.76.0: 204 · 12,303).

**v10.76.0 (18 Nov 2026, full lane) — Proposal, a project or a purchase: the kinds in two taps; Finance committee → Church board →
Business meeting, one set for each.** The pastor (17 Nov 2026): *"I need you to really vet the proposal … I don't want it to be too
complicated again … it says sound livestream lighting now these are all one categories so they should be under categories … if it's
audiovisual then that's one thing … Most proposals will go to the finance committee first then the board … we don't want the finance
committee to prepare the proposal. We want them to present the proposal, if it goes through and then a proposal to the Church body so
those are the three proposals"*; to the vetting report's two releases (this one, then the papers' quality): *"Both"*. Design
`~/Ministry Work/Terrain-work/v91/DESIGN-STAGES.md`; the steps as they were in `v91/look-stages-before/`. The ministry path is untouched
(its "Who is it for?", its decks and goldens); the same stages there would be a release of its own.
- **Step 1, the kinds in two taps** (`BUY_GROUPS`, `BUY_GROUP_ORDER`, `buyGroupOf`, `buyGroupCats`; `buyDraw1`): "What kind of need?" offers
  four groups (`.bx-tiles.bx-groups`, `data-bx-grp`): **Sound, video & music** (sound, stream, light, computer, music) · **Building &
  grounds** (building, kitchen; a purchase: the kitchen alone) · **Vehicle** · **Something else**; a group with one kind for the family picks
  it at once, else "Which one?" shows its kinds (`.bx-subs`, `data-bx-cat`) and a tap makes or changes the project as before (`BUY_ST.grp`
  holds a group tapped before its kind). Nothing under step 1 changes: every kind keeps its reasons, team, verses and slides. Four across
  (two by two on a phone), the kinds five across (three and two on a phone).
- **Step 4, Who decides** (`buyPathOf`, `buyDraw4`): the path is the project's own, else **the three stages, finance, board, business**, in
  that order (before: the church's approval path less the team, the board alone by default; the business meeting only over an amount typed
  in a box). Three cards (`.bx-stages`, `.bx-stage`, `data-bx-stage`): a tick (on by default), the number, the name and one line (Looks at
  the money first and recommends it to the board · Votes to approve it, or sends it on to the church · The whole church votes), the note
  "Untick a stage your church does not need. At least one stays." (the last tick is refused with "Tick at least one."), the conference a
  fourth card with no tick when it comes in (build / a loan / the conference's review amount; its words kept in `.bx-conf`), the review
  amount box only for a building or kitchen repair (his conference's rule), then the trail and Record what we decided. Gone: "In {church}:
  …" + Change and its tick editor, the business-meeting amount (`businessAt` unread; `bizAuto` always false), the three-quotes amount,
  "Make slides for:" and the audience tiles. Step 3's dates follow the path. `buyStepState`: step 4 is done once the money is planned.
- **Step 5, one set for each stage** (`buyAudiences`: the path's bodies, then the conference when needed; no team or whole-church set on
  the screen, `buyModel` still takes them for anything saved before): "Present to:" and the stages as tabs (`.cs-tabs.bx-stabs`,
  `data-bx-aud`), each with its recorded decision under its name ("Recommended 1 Oct 2026"); the chosen stage's slides, Present live ·
  Share link & QR · Handout (PDF) · Proposal to vote on (PDF) (every stage votes), the live-link line. The first stage opens by default.
  The finance committee's set already says "To recommend to the church board…"; the board's gains "Recommended to the business meeting"
  when the business meeting follows (`caseDecOutcomes`). Lines: `n4` "Who has to say yes, in order. Untick a stage your church does not
  need."; `n5` "Each stage has its own slides, handout and Proposal to vote on. Check them, then present." (ES too).
- Tests: `v76-stages` (new, 39; failing first on v10.75.0: `v91/logs/ff-v76-stages.log`); updated with notes: buy-ui (the groups, the
  stage cards, the stages as tabs, every set with the Proposal), buy-core (no amount adds a stage; the audiences), buy-average-church
  (the kind through its group), v73-case-slider (the groups; the kitchen through Building & grounds), v75-proposal-words (a group of one
  kind; the step lines; the stamps "agree"), buy-deck (the roof goes to the business meeting by its tick). Checked in Chrome against the
  static copy (`v91/look-stages.mjs after`, pictures `v91/look-stages-after/`): phone 390, computer 1366, Spanish phone: step 1 of the
  seed project and of a new one (the group tapped), step 4, step 5; no sideways scroll, no page errors. `vocab.json` rebuilt for the
  stamps. Full suite: 204 suites · 12,303 passed · 0 failed (v10.75.0: 203 · 12,263).
- **Next (his "Both"):** release 2, the papers' quality (a cover band, the three options as a chart, the funding plan as a meter, the
  handout's page break and type, the neighborhood figures and the evidence from elsewhere; projector-friendly slides).

**v10.75.0 (11 Nov 2026, full lane) — Proposal: the name, a title and a line on every page, the three choices defined; the page turn,
one highlight, the projects row hidden until named.** The pastor: *"instead of make the case I would like it to have be called proposal and
each page has to have a nice title with a description of what the page actually does because right now it just kind of goes right into the
push buttons … I just have to define those three … someone who doesn't know the app who comes for the first time is gonna be totally lost …
a real serious very very simplified process for each one and explanations, obviously not too many words, but where they need to be"*; and,
with a screenshot: *"it always drops down to this part when I click the five options … one of them stays highlighted pink, no matter what I
press and I don't know what this new project and then it says new"*. Design `~/Ministry Work/Terrain-work/v90/DESIGN-PROPOSAL-WORDS.md`;
the tool as it was in `v90/look-prop-before/`.
- **The name is Proposal** (ES **Propuesta**) wherever a person reads it: the main menu's tile ("Ministries, projects and purchases, ready for
  a vote.", inside the menu's 60-character line), `TOOLS.case.name`, `FEATURES.case` and the lock's list, the first-time card, "Who to ask, in Proposal" (Spiritual
  Gifts), "Proposal and the Evangelism Planner read these numbers." (Your church), "Propose this" (the survey's ministry card), "Back to
  Proposal" (`PR_UI`), the PDFs' subjects ("Proposal handout", "Proposal to vote on"), What's next and Your path (`NEXT_UI`). Code names and
  the notes keep "case"; `v75-proposal-words` scans every string a person reads for the old name. present.mjs's comments untouched.
- **A title and a line on every page** (`buySwitchHTML`, drawn into `#cs-switch` above both paths): **Proposal** in the Proposal view's large
  letters (`.cs-pbig#cs-prop-h`, so the tool bar's own name steps aside, `.tb-dup`), the line `.cs-lead` ("Turn an idea into a plan your
  church can vote on, with the slides and papers to present it."), the question **What is this proposal for?** (`pathLabel`), the three
  choices each a name and a line (`pathMinD` / `pathProjD` / `pathBuyD`: "Something we do for people: a food pantry, a homework club, a health
  fair." · "Work on the building or the grounds: a repair, an installation, a build." · "Something we buy: sound, a camera, a van, chairs.";
  three across, one under another under 560 px), and how it works (`.cs-how`: "Three steps, one at a time. Press Done when a step is
  finished." / "Five steps…"). Each step's line under its title says what to do there (`BUY_UI.n1`–`n5`, `CASE_STEP_UI.n2`). The Proposal
  view from a need keeps its big title and gains the line.
- **The page turn** (`csPaneShow`): the step he leaves slides out the other way (`.cs-out-l` / `.cs-out-r`, `csOutL` / `csOutR`, let go on
  `animationend` or after 400 ms) while the next comes in across the whole width (`csInR` / `csInL` from 100 %); still under reduced motion.
  Measured first: nothing had scrolled; the 9 % nudge and fade read as content dropping in below. **A step-bar tap never moves the page**
  (`csGo(…,false)` from both bars; Done and Back still bring the box's top back when he had scrolled below it).
- **One highlight**: the "next thing to do" marker (`.cs-st.now`) is no longer drawn; the step he is on (`.cs-st.view`) carries the tint, the
  edge and the number's colour; a finished step keeps its filled number.
- **The projects row** (`buyDrawItems`, `#bx-items`) shows only once a project of the family has a name (what he typed in step 1): "+ New",
  then the named projects (and the one open). One empty project: no row.
- Tests: `v75-proposal-words` (new, 29; failing first on v10.74.0: `v90/logs/ff-v75-proposal-words.log`); updated with comments (the name, the
  question and the choices' lines read from each tab's name, the step lines, the tile's line, the projects row, the lead line that v10.41
  had taken away): buy-ui, case-steps, hub-copy-and-quote, hub-layout, hub-alignment, hub-icons, hub-glow, v73-case-slider, v47-clean,
  registration, v43-path, church-summary-box, v61-answers, v42-plan-first, v45-profile-move.
  Checked in Chrome against the static copy (`v90/look-prop.mjs after`, pictures `v90/look-prop-after/`): the main menu, the ministry path,
  the project path at step 1 and 3, the purchase path; phone 390, computer 1366, Spanish phone; no sideways scroll, no page errors.
  `vocab.json` rebuilt for the stamps. Full suite: 203 suites · 12,263 passed · 0 failed (the full run 12,262 and one stale check,
  v74-needs-grouped's pinned stamps, now "the six agree", updated with a comment and rerun: 50; v10.74.0: 202 · 12,234).

**v10.74.0 (10 Nov 2026, full lane) — Neighborhood needs: one card per family.** The pastor, of Fairview Village's survey on a computer:
*"you see there are seniors and isolation seniors and isolation seniors and isolation. There are two work schedules families with children
families with children … it seems redundant now if these are you know prioritizing that neighborhood needs the senior in isolation didn't they
just be one line seniors and isolation why is it three different lines"* → *"build it please"*. The list was a list of findings (one rule of
`RULES` / `RULES_MORE` each, with its own sentence, steps, question and ideas) wearing the family's label, so a family with three findings
showed its label three times under a heading that says "needs". Design `~/Ministry Work/Terrain-work/v89/DESIGN-NEEDS-GROUPED.md`; the list
as it was in `v89/look-needs-before/`.
- **The findings stay** (`nsModel`'s `needs` and `also`, their ranking, `RULES` untouched: Make the Case, "Why here", the PDF, the Claude list's
  input and `v45-needs` read them as before). **`nsGroups(needs, also)`** → **`S.cards`**: one card per family (`catLabel`), its first finding in
  the list the lead (**the card's id is the lead's id**, so everything keyed by a need's id keeps working: `#ns-h-<id>`, `NS_FIGS`, `nsClKey`,
  `whyFrom`, the verse), the family's other findings under it (`g.finds`, `g.lines` their sentences); an "Also here" row folds into its family's
  card with its tag; a family with only also rows is a tagged card of its own (`data-also`); the badge goes with its finding. Cards in the order
  the families first appear (greatest first). The Claude-made list is grouped the same way (`nsAiApply` → `cards`). `nsAllNeeds()` is the cards;
  `nsNeedById(id)` lands a finding's id on its card (the way back kept before this release, `nsBackTo`); the church's snapshot for Compare your
  churches keeps the first five cards' titles (`chSnapSave`).
- **The card, closed** (`nsCardHTML`, `data-finds`): number · FAMILY · badge · tag, the lead's title and sentence, then one quiet line
  (`nsWithHTML`, `.ns-with`): "+ Limited English · Born abroad · Recent arrivals · Families learning English" (the other findings' topics,
  `NS_TOPIC`; an also row's with its tag in brackets: "+ Seniors without a car (across Warminster)"). **Open** (`nsBodyHTML`): the rings of
  every finding's figures in turn, no key twice, six at most for a card of several (four for one; six sit three and three, five three and two,
  never one alone: the container rules under `.ns-figs`), every finding's Claude lines (`nsAiBlocksAll`), What helps once, then one finding
  as before (Where to begin, Ask first) or, with two or more, each finding under its topic (`nsFindsHTML`, `.ns-find`: its sentence `.ns-fev`,
  its steps, its question; an also row's tag). **The ideas** (`nsIdeasFor`): inside each lift the lead's own first (half the seats; Claude's
  work for the lead stands in for its library list when it is here), the other findings' in turn, then the rest of the lead's; no idea twice;
  the cap a lift 10 for two findings, 12 for three or more (8 for one as before); the button's count says the union; `nsClInput` sends every
  finding's sentence as the why (400 characters at most).
- **Every row remembers its finding** (`data-find`; `nsFindOf`): the sheet (`nsSheetOpen` / `nsSheetDraw`: "For the need: {the finding's
  title}", its sentence as Why here), the one-page PDF, "Create a proposal" (`whyFrom` the finding's own sentence; `NS.back.find`) and the way
  back (`nsBackTo`; the Proposal page's card and PDF) speak that finding's language. A neighborhood with two languages keeps both: the welcome
  card is one row per language (Spanish and Vietnamese, each from its finding, each proposed in its own language: `…--vietnamese`). Found
  during the build: without it the second language's ideas folded under the first and opened in the wrong language.
- The fixture tract: 23 needs + 2 also rows → 7 cards (Language & newcomers 5 · Hardship & work 7 · Housing pressure 4 · Families with children
  3 · Work & schedules 1 · A changing community 3 · Seniors & isolation from the two also rows); no "Show all" any more (the code path stays).
- Tests: `v74-needs-grouped` (new, 50; failing first on v10.73.0: `v89/logs/ff-v74-needs-grouped.log`); `v45-helpers`' `openNeed` / `openSheet`
  land a finding's id on its card (the row that came from it, else the sheet opened for it); updated with comments: v45-needs-ui (seven cards,
  the Seniors card from the also rows, the lead's rows first, each finding's own list through `nsIdeasLib`, the second language's rows by
  `data-find`), v45-review (the grief ideas in the finding's own list, the town tag in the "+" line, the cards counted, the Spanish need's own
  rows, the way back to the Haitian Creole finding), v45-1-survey (the Housing card's six rings, each finding's topic), v45-handoff (its own
  openSheet), v53-needs-claude (Claude's order grouped; the new need under its family's card), v55-ideas-claude (its tract keeps SNAP alone
  among the Hardship findings, so the need leads a card of its own as the suite reads it), v45-needs-data (a finding's own rows by
  `data-find`, its list through `nsIdeasLib`, the card's button), v55-proposal-clean and v56-case-claude (the card's id from `openNeed`; the
  first row from snap as before). Checked in Chrome against the static copy (`v89/look-needs.mjs after`, pictures `v89/look-needs-after/`):
  phone 390, computer 1366, Spanish phone: seven cards, the first open with six rings (three and three), five blocks and 36 ideas; no
  sideways scroll, no page errors. Full suite: 202 suites · 12,234 passed · 0 failed (the full run 12,191 and six stale checks in three suites,
  v45-needs-data, v55-proposal-clean and v56-case-claude, updated with comments and rerun: 35, 16, 40; v10.73.0: 201 · 12,184).

**v10.73.0 (9 Nov 2026, full lane) — Make the Case, one step at a time; a ministry, a project or a purchase.** The pastor, on his phone:
*"when I click a Ministry a project or purchase, it jumps down every time … is it following a very simple simplified process … a project or
purchase should not be together … there should be make the case for a Ministry, two a project or three a purchase … click save … it jumps to
three options or click how we'll pay and it jumps down … I don't like that kind of switching … what's better? Is it like scrolls left … every
time I finish it you just pretty much will press done and once you're done it scrolls left like the other ones. This is much cleaner instead
of hopping down. It looks so cheesy and cheap."* Looked at first in Chrome (`~/Ministry Work/Terrain-work/v88/look-case/`): both paths stacked
every step on one page (the later ones empty boxes until the earlier were done) and the app scrolled for him (the switch, a group, an idea, an
audience, every step-bar button). Design `v88/DESIGN-CASE-SLIDER.md`.
- **Three choices at the top** (`buySwitchHTML`): **A ministry · A project · A purchase** (ES Un ministerio · Un proyecto · Una compra;
  `BUY_UI.pathProj`, `pathBuy` now "A purchase"). Stored in `proposalPrefs.path` as `ministry` | `buy` (a purchase, the old value kept) |
  `project`; `buyPathRaw()` says which, `buyPath()` still answers `buy` for both of the last two (every older reader unchanged), `buyWay()`
  `purchase` | `project`. A purchase is something bought (kind `buy`); a project a repair, an installation or a build (`buyFam`,
  `buyKindsFor(C,way)`, `buyCatsFor(way)`): step 1 offers the categories of the family (a purchase eight, no "Building repair"; a project all
  nine) and the kind row only where the family leaves a choice (a project in the kitchen: Repair or install · Build or add on; a purchase: no
  row); "Your projects" lists the family's (`buyListFam`; a remembered project of the other family is left alone); a new one takes the
  family's first kind (`buyNew`). Saved projects keep working: their kind says their family.
- **One step on screen** (block "ONE STEP AT A TIME" after `caseStepNo`): both paths and the Proposal view from a need keep their sections and
  draw functions; the sections sit in one box (`.cs-panes`: `#cs-panes` / `#bx-panes`), the current one `.on`, the others laid out but unseen,
  inert and hidden from readers (`csPaneShow`); under the box one row (`#cs-nav` / `#bx-nav`): **← Back · Step n of m · Done** (`CS_NAV_UI`;
  ES ← Atrás · Paso n de m · Hecho; no Back on the first, no Done on the last). Done slides the next step in from the right (`cs-in-r`, 300 ms),
  Back from the left (`cs-in-l`); reduced motion: still; print: every pane, no nav. The step bar's buttons slide (`csGo`), never scroll, and
  mark the step on screen (`.cs-st.view`; the phone's title under the numbers names it, `csBarView`). The tool opens on the first unfinished
  step (`caseStepState().cur`, `buyStepState().now`; the Proposal view on the slides when the group is chosen) and keeps the step he is viewing
  (`CASE_ST.pane`, `BUY_ST.pane`) until it is opened again, the path changes or another project is chosen (`csPaneOpen`). A page already
  scrolled below the box is brought back to its top on his own Back/Done/bar tap (turning the page), never otherwise.
- **Nothing moves by itself**: no scrollIntoView on the switch (`buySwitchWire`), a group (`caseChooseGroup`), an idea (`caseChoose`), an
  audience (`buyDraw4`) or a step-bar button; "Choose a different ministry" slides the list in (`casePropWire`). Kept: the tool opening at the
  top of the page; "Who to ask" opening in place.
- Tests: `v73-case-slider` (new, 30; failing first on v10.72.1: `v88/logs/ff-v73-case-slider.log`); updated with comments: case-steps (the
  panes box; `.view` stripped from the bar's classes), home-church (the same), buy-ui (three tabs; eight categories for a purchase; no kind row
  for a purchase), v45-handoff (the panes box after the proposal card), v55-proposal-clean (a group chosen no longer scrolls). Checked in
  Chrome against the static copy (`v88/look-slider.mjs`, pictures `v88/look-slider/`): phone 390, computer 1366, Spanish phone: step 1 → Done →
  step 2 → an idea → Done → the slides; a purchase (Sound) → Done; a project (Kitchen) with its two kinds; no sideways scroll, no page errors.
  Full suite: 201 suites · 12,184 passed · 0 failed (v10.72.1: 200 · 12,152).
- **Next (his words, 9 Nov 2026):** *"the objective of this specific section is to formulate the most compelling, most polished most convincing
  and based on evidence … the report needs to be rock solid … a slideshow and a beautiful PDF"*: the outputs (slides, handout PDF, Proposal PDF)
  reviewed against that bar, a list of upgrades with pictures, then its own build.

**v10.72.1 (6 Nov 2026, quick lane) — a church added from the conference list is one to compare, never one of his.** The pastor, on his
phone, of Lansdale's Digital footprint card ("We did not find Josh Mura's name where a visitor looks for the pastor"): *"I put Lansdale, which
is not my church cause I want to compare it and it said this on it it has my name and stuff … the app doesn't know that if it's not my church
I just wanted to choose Lansdale so that I could see … it in comparison with mine"*. Since v10.71.0 the picker keeps a tapped church on the
device (`chAddDir`, `dir:{org}`), and `dfMine` counted every church on the device as his by its name: Lansdale was judged against his
registration (its pastor "not named", a fix telling him to put his name on their site), drawn under "Your churches", and reviewed in depth by
itself (a paid study). Now `dfMine` leaves out a church added from the list unless the listing names him or he has filled in "Your church"
there (`capacity.confirmed`); a church mapped by its address is his, as before. Such a church is **To compare** / **Para comparar**
(`DF_T.cmp`; `rows[].cmp`, `cmpSet` through `chDirEntry`): a column in Side by side after his own (its name a link to its row in Every church,
the tag beside it; `sideRows`), its row tagged and placed right after his own, judged as every other church is (its listing's pastor the
pastor of record; "Review in depth" on his tap, never by itself: `dfDeepAuto` keeps to `own`). `vocab.json` rebuilt for the stamps. Tests:
`v72-1-compare-not-mine` (new, 17; failing first on v10.72.0: `~/Ministry Work/Terrain-work/v88/logs/ff-v72-1-compare-not-mine.log`); the
twelve suites round Digital footprint, the comparison and the stamps pass unchanged. Full suite: 200 suites · 12,152 passed · 0 failed. Its own PR (PR #49 was merged first, v10.72.0 live).

**v10.72.0 (6 Nov 2026, full lane) — the free version and the full version, decided by the server; $12 a month, $120 a year.** The
pastor, to the audit report's recommendation (*"the free version shows the problem clearly; the paid version is the only way to answer
it"*): *"Yes"*. Release 2 of the paid version, promised in v10.54.0. **Payments stay OFF until he says "turn it on"**: with `TERRAIN_BILLING`
unset nothing here changes what anyone sees. Folded into PR #49 (still open). Design `~/Ministry Work/Terrain-work/v87/DESIGN-PLAN-SERVER.md`.
- **The split** (the report's table): free: the whole survey report (the brief, the figures, the charts, Community resources, Churches
  nearby) and the titles of the needs; Spiritual Gifts "Take it yourself" and your own report. Paid: a need opened (its figures, Where to
  begin, the ideas in three lifts, the sheets, the one-page PDFs, Create a proposal, the studied lists), Spiritual Gifts for the whole church
  (the link and QR, the results, Across the congregation, Who to ask), Make the Case, the Evangelism Planner, Learn from other conferences,
  Compare your churches with Digital footprint, the Church Directory, connection cards, everything Claude writes.
- **The server decides.** `account.mjs` (**account-1.1**): `fullFor(request)` → payments off: everyone; on: a plan through Terrain's session
  (`x-terrain-session` → `a/<uid>` → `planOf`: active, trialing, past_due, comp), else the passphrase or a tester code (`guest-pass.mjs`'s
  `unlockOf`), else not; `claudeBump(uid, status)`: a plan's Claude studies are counted a UTC day per account across every feature
  (`t/<day>/<hash of the uid>`: `PLAN_CLAUDE_DAY` 6, `TRIAL_CLAUDE_DAY` 3, his to change; the passphrase and tester codes uncounted, as before;
  a kept list, set, words or review still at no cost); GET says `claudeDay` / `trialClaudeDay`; **account-sweep-1.1** removes `t/` after 2
  days. After the registration check: **gifts-1.4** op id, **present-1.5** op open, **connect-1.1** op create, **digital-1.3** GET / read /
  again answer 402 `plan` without the full version. **advise-2.8** (`claudeGate`: passCheck, else with payments on a plan; `planTake` after
  each route's own limits → 429 `limit-plan` {retryAfter, max}, given back with them when the job is not queued; the main route too) and
  digital's op review the same. Ops with a campaign key, a room key or a card key are not gated (a cancelled pastor's work stays readable).
  census, places, register and guest-pass are never gated.
- **The page:** `FEATURES.directory` (full); `TOOLS.gifts` has no `feature` (the tool opens; the landing's results and step 3 are
  `lockHTML('gifts')`, "Send to members" scrolls to it, `gfInviteChurch` lands on the landing, `gfRender` never reaches the setup);
  `nsBodyHTML` draws a need opened as the lock in the free tier (titles only); `dirDraw` the lock; the directory's tile tagged
  (`acctTileLocks`, `wireHub`; `.htile .tlock`); the lock in both languages (`FEATURES[].es`, `L()` in `lockHTML`: "The free version includes
  the Community Survey and your own Spiritual Gifts report…"); `aiOn()` (a code kept, or billing on and a plan) at every Claude feature's own
  gate (15 sites; the header still carries `aiPass()`, empty when none); `sessHdr()` on every gated call (8 advise sites, gfCall, cnCall,
  prCall, the four digital fetches); a 402 → `acctPlanRefused()` (the plan asked again, the tier redrawn, at most once in 10 s) in gfCall,
  cnCall, prRead and dfLoad, with the words "This is part of the full version. Choose a plan under Account." (gf/cn/prErrText); a 429
  `limit-plan` → `aiNote` / `aiLimitNote` in the four studies' status lines ("Today’s 6 studies on your plan are used up. Tomorrow brings
  more."); the plan sheet's line names the whole full version. Prices in words: about.html, terms.html ($120 / $12; the free version names
  your own report), PRODUCT-SETUP.md (120.00 / 12.00); the plan sheet reads Stripe's amounts.
- Tests: `v72-plan-server` (65; failing first on v10.71.0: `v87/logs/ff-v72-plan-server.log`) and `v72-free-paid-ui` (42; failing first);
  updated with comments: the stamps in 15 function suites (account-1.1 with claudeDay, gifts-1.4, present-1.5, connect-1.1, digital-1.3,
  advise-2.8), entitlement-tiers (Spiritual Gifts untagged; a need opened is the lock), v62-2-guest-pass (claudeGate), v54-account-ui and
  v62-1-legal (the prices). Checked in Chrome against the functions themselves with payments on (`v87/serve87.mjs`, port 8887: Stripe's
  prices answered locally, Stripe never called; `POST /__seed` seeds an account and mints its session; `v87/e2e-plan.mjs`, 45 of 45 steps,
  16 pictures in `v87/e2e/`): the free version at 1366 (the hub's tags, the needs' titles, a need's lock whose trial button opens the sign-in
  sheet, Spiritual Gifts' two buttons with the lock, Take it yourself, the directory's lock, the four tools' locks); the server asked straight
  from the page the way a tampered page would (gifts id, connect create, present open, digital GET → 402 plan; census 200); a plan seeded and
  kept on the device (the full version: a need open, the church's link made with the session, the findings, the directory); the plan
  cancelled under the page (gifts id 402 → the plan asked again → the landing locked, the hub tagged); a Spanish phone at 390 (the lock in
  Spanish, no sideways scroll). The Census proxy answered 502 during this run (the geocoder itself answered 200 direct), so the fixture survey
  was drawn in its place, said in the log; v86 proved the Census path the same day. Full suite: 199 suites · 12,135 passed · 0 failed (the full run 12,130 and five stale checks of the old words and stamps in four suites, updated with comments and rerun: firebase-rules 717, v45-needs-ui 59, v45-profile-move 43, v62-2-guest-pass 38; v10.71.0: 197 · 12,027).
- **His side before "turn it on":** the two prices in Stripe changed to $120 / $12 (PRODUCT-SETUP.md, steps 5–6; Terrain reads the amounts);
  then `TERRAIN_BILLING=on`. The allowances (6 / 3 studies a day) are his to change in account.mjs. **Still not built:** accounts syncing
  churches between devices; a cancelled pastor's work read-only (today it stays editable on the device).

**v10.71.0 (6 Nov 2026, full lane) — the working-order audit; compare any church of the conference.** The pastor: *"the conference has
decided to use … terrain and so I need you to do a full audit of this app making sure everything works solidly and give me a really solid
report. One thing I noticed that when I go to compare churches, it doesn't let me put any other CHURCH in there … we want to be able to
change to any church at least within the conference."* Folded into PR #49 (still open; the live site was v10.69.1 that day).
- **The audit** (`~/Ministry Work/Terrain-work/v86`): every Netlify function mounted for real on in-memory stores (`serve86.mjs`, port 8886:
  register, census → the public Census API, gifts, present (live:false), connect, account (billing off), digital with Pennsylvania's findings,
  guest-pass, places, advise with no key; `GET /__log` lists every call), then every flow driven end to end in headless Chrome (`e2e-a.mjs`:
  registration, the real Census survey, needs, ideas, the one-page PDF, the proposal, the slides, Present live with a phone joining, both
  phone PDFs, Share link & QR, the purchase path, Spanish; `e2e-b.mjs`: the whole Spiritual Gifts member journey on a phone (105 + 12, the
  report, the result arriving by itself), the Planner's demos, a connection card from the phone to the Connections list, the directory and
  its PDF, tester codes across four devices, sign-in, two churches compared, Digital footprint, every conference frame, the legal pages,
  Clear all). 115 of 122 steps passed first time; the rest: Overpass down (said gracefully), no Firebase in the harness (phones cannot lock),
  small PDFs under the brief's 20 KB bar, and two faults of the app's, fixed below. No console error on any device; no function call ≥ 400
  but the expected `noreg` before registering.
- **Fixed:** the main menu's Make the Case tile opened the Proposal view left by "Create a proposal" from a need (`NS.back` lives in
  sessionStorage), hiding "A ministry | A project or purchase": `nsLeaveProp()` on the tile (arriving from a need, and a reload inside the
  Proposal view, keep it); step 3's "After the day" card did not redraw when a connection card was made (`cnAfterSheet` fires
  `terrain:connect`; now `fuCardMount` listens, `FU_ST.last`); Compare's "The plans" with no plan anywhere showed headers alone: one line
  "No plan yet" / "Todavía sin plan" (`CH_T.noPlan`).
- **Compare any church of the conference** (block "YOUR CHURCHES"): the picker `#chp-sheet` (`CHP`, `chpOpen` / `chpDraw` / `chpClose`,
  `chpHTML` / `chpRows`, `chpFold`): "Add a church from your conference" / "Añadir una iglesia de su asociación", a search box (name, other
  name or town, accents folded), every church of `DF.data.churches` by name with its town and official members, a church already on the device
  marked "Added" / "Añadida"; a tap → `chAddDir(c)` (a church record in `uEnsureChurch`'s shape with `dir:{org,conf}`, never switching the
  open church; `chRedraw`: the chip, the switcher, the comparison; "{name} added." for 4 s). No list yet: `dfLoad()` and "Loading your
  conference's churches…"; a conference that cannot be read: "Your conference's church list is not available yet."; always at the foot
  "Not in the list? Map its address in the Community Survey." → `homeChange()`. Opens from Compare (`[data-chp-open]`, both states; the
  one-church card now "Add a church to compare.") and from the switcher's "+ Add a church" (`addN` "From your conference's list, or by its
  address."). `chKey` (one name rule, `dfMine` uses it), `chDirEntry(c)` (by `dir.org`, else by name), `chFacts().official` and the first row
  of The churches, "Members on the official list" / "Miembros en la lista oficial" (every church matched to the directory has it, so a church
  just added compares on something; `chStandOut` counts it like the others; `chTown` falls back to the directory's town); when the findings
  arrive after the comparison drew, one `chcRender()` (`CH_ST.noDir`). **Remove** (`chEmpty(c)`: not the open church, nothing filled in:
  capacity, members, linked, selected, drafts, directory, plan, cards, decisions, library picks, gifts results) in the switcher, two taps
  (`chRmTap` arms "Remove?" for 5 s, then `chRemove`). Church data still lives on each device: an account does not carry churches between
  devices (accounts sync is later work).
- Tests: `v71-compare-any` (51; failing first on v10.70.1: `v86/ff-v71.log`), `v71-hub-case` (10; failing first); updated with comments:
  v57-churches (the picker over the sheet; the one-church card's words). Checked in Chrome (`v86/shots71.mjs`, 22 pictures): computer 1366
  and phone 390, EN + ES: the picker, "york" → 5 rows, three columns with the official row, Remove armed and done; no sideways scroll, no
  page errors, no function call ≥ 400. The e2e scripts rerun on the build after the fixes (their logs `v86/e2e-*-v71.log`: 51 + 65 steps
  pass; the rest the harness). Full suite: 197 suites · 12,027 passed · 0 failed (v10.70.1: 195 · 11,964).
- **Found, not changed:** the monthly conference-calendar routine (a cloud routine) fired on 1 Nov 2026 and did nothing: its network blocks
  every conference website (338 hosts feed the calendars); it is now disabled, and the same job runs as a scheduled task on his Mac (the desktop app's
  Scheduled tasks: `terrain-monthly-conference-refresh`, the 1st at 8 am local, while the app is open; its instructions are
  `v86/Monthly refresh task (paste into Scheduled tasks).md`). **November's refresh** was run by hand on 6 Nov 2026 and folded in here
  (PR #50 closed): `conferences/` checked 2026-11-06 (725 new look-ahead events across 48 of 58 conferences and unions, October 2027 in
  the year ahead, 20 dates corrected, 18 conferences publishing further ahead, Pennsylvania +6; two lines of `year-ahead.mjs`'s Chesapeake
  feed table; blocked sites kept their previous data, listed in #50). **The conference checks now read the data** (conferences-data,
  conferences-view, v63-conference-brief, v70-1-audit-conferences: the check date from `config.json`, the windows from the index's
  months, Pennsylvania's picks, shares, badges, hatched months and deadlines from the served files, each change commented "v10.71.0: read
  from the data"), so a refresh never fails them: 29 + 11 checks pinned the 1 October data by hand and the first refresh failed them all.
  A year range in a published initiative name ("(2026–2029)") could break at its dash in Said vs shown: kept whole like the resource cards. connect.mjs
  quietly keeps nothing from a form sent under 1.5 s after it mounted (`MIN_FILL_MS`, a bot defence: a person never trips it).

**v10.70.1 (26 Oct 2026, full lane) — the whole-app audit.** The pastor: *"can you do a thourogh audit of the app, from the operation making
sure everything works and functions properly. everything is synmetrical and looks amazing"*. Done AUDIT.md's way on the made-up average
church (`~/Ministry Work/Terrain-work/v85`): 24 screens at computer 1366, tablet 820, phone 390, computer and phone in Spanish, measured
by `audit-measure.js` (`audit85.mjs`, served by `serve85.mjs` with guest-pass.mjs and places.mjs themselves; 115 screens, 0 page errors,
3 faults), then 197 pictures (`tour85.mjs`) read by five reviewers (about 120 notes, sorted: real faults fixed, his choices left), then
the parts that tour never reached (`tour85b.mjs`). Folded into PR #49 with v10.70.0 (his rule: an open PR takes the next work).
- **Measured:** the survey's section strip showed a slice of the next chip past each arrow (the arrow stops at the strip's padding):
  `--snpad`, `.sn-arrow.l/.r::after` cover it in the page's colour, and the arrow is solid (letters showed through it; checked in Chrome
  with `elementFromPoint` past each arrow, five widths, EN + ES: `v85/arrows85.mjs`); an opened need's four figure circles sat three and
  one on a tablet (`.ns-figs` is a container: four sit 2 × 2 under 876 px, three one under another under 654); the idea sheet's buttons
  one a row on a phone ("Create a proposal for this ministry" broke beside the PDF); "Enviar la encuesta de dones" (the Spanish button was
  wider than its box and pushed the phone page sideways).
- **The Planner:** `planByDate`: every dated item sits in the phase whose dates hold it (517 dates across the tiers sat in the phase before:
  handbills given out, the Sabbaths, the fourth letter, door to door); the three Sabbaths and three weekends are split, each phase naming
  its own days; a deadline is its phase's last day; a date already past stays where it was written. The meetings' gift line comes from
  `giftMarks` (a 15-night series: gift book at 6, Bible at 11, picture at 14; it said 18 and 24), and tier names keep "Bible" (`giftLow`).
  `planPreregWhy` (the goal said "half the hall (100 of 200 seats), raised for churn" under 293), `planRolesSub` ("25 roles to lead, 25
  leaders: one for each role"), `planRosterHint` (the roster's count says what it counts, so it agrees with the card), "the Bible
  workers' own studies", "a few numbers and a date", door to door from the Friday before the first of three Sabbaths to the Sunday after
  the last (it covered two weekends), and every stat card's "·" kept with the words after it.
- **The survey, Compare your churches, Digital footprint, the directory:** `chFacts`: a figure a church never gave is "—" and never enters
  What stands out (a church never filled in showed 0 leaders and 0 rooms, and was compared on them); a zero draws no bar; skills leave out
  "Free in the daytime" and are lower case after the first; `dfAgo` ("Last video today", "1 day ago"); the "·" travels with what follows
  (`.df-tw`, `.statso`, the footer's `.fkeep`); "We could not match your churches in the official list…" (`noOwn` read as a contradiction);
  `dfPagesWord` (Spanish page names); the footer's data line in Spanish; `lvShow` (the Spanish page says "Sección censal", as `gfAreaName`
  does; the CSV and file names keep the Census's names); the directory's line under its title two sentences; "Miembros registrados"
  everywhere; the Economy donut leaves its middle empty without an employed count (it printed the shares' sum, "100"); `congAdhHTML` (the
  county link the intro promises when no list draws); US spelling ("Colored … gray", "call", "honor") and a sweep of 125 words (neighbor,
  program, organize, center, behavior) through the survey, Spiritual Gifts, the first-time card and Digital footprint. **Make the Case keeps
  its British spellings** (about 94 strings) until its golden file (`v43-ongoing-golden`) is re-written in a pass of its own.
- **Learn from other conferences:** `CMP_NB`, `CMP_DASH`, `CMP_TO` (a date or a range never breaks: "(16–17 / Jan)", "26 Oct / 2026"),
  `CMP_SEP` and `cU` (every " · " of the tool travels with what follows), the At a glance badge keeps "grade B+", "· 76 events", "past
  year" whole, "center", "judgment", "canceled", "About the same as most", `cmpSingle` keeps a value off the dashed typical line (2.23 and
  24.1 sat on it), `cmpNypL` (a month holding the conference's own dates says "1 date known; calendar not published yet"), and a tentative
  date is "to be confirmed" like the others (`tg_t` gone).
- **The second look** (`tour85b.mjs`: each page to its very end, 324 pictures, six reviewers; then `tour85c.mjs`: two churches side by side, his
  own church's footprint card, every Resources tab, a ministry opened): Digital footprint's towns (`dfTowns`, `DF_TOWN_ST`: Pennsylvania's
  directory writes addresses without commas and the reader took a street word with the town, "Rd Hanover", "Ext York": 6 of 129 cleaned where
  the findings arrive; "St" left out, St Marys is a town; the reader `digital-read.mjs` still cuts them so until its next versioned release),
  `DF_KEEP` / `dfNb` / `dfDot` (a month and year, "3 days ago", "39 members" and every " · …" kept whole), Spanish "al pastor", the two plain
  sentences of "What this can and cannot see", "Iglesias cercanas" in Spanish when no list draws, "sección censal" and "mediana / mediano"
  (the Census's median) throughout, the directory's buttons two by two (521–800 px) or one a row (phone); the Planner's speaker line says
  the work starts now when its deadline falls after the first phase ("Begin booking the evangelist now: confirm by Apr 28, 2027…", `spNow`),
  `planKeep`, `pDateNb`, `planRange` (a range breaks only at its dash); `cmpKeepDates` (a published date in a resource card stays whole) and
  "12 months", "115 congregations" whole; `h1,h2,h3,h4{text-wrap:balance}` app-wide (no heading leaves one word alone; it never adds a line)
  and the Resources tabs' labels.
- **The third look** (the second round's pictures, three more reviewers): `planKeepH` (the countdown's own sentences keep a number with its
  word and a month with its day, outside any tag; a clause after a comma may start a line) and the plan's heading keeps its "·" with the
  words after it; title lines that are not headings balance too (`.phase .pt b`, every `summary`, `.cs-samplel`, `.cmp-mghead`); an opened
  ministry never leaves the next one alone (`TS_NOLONE` += `.cmp-mglist`, and `flip` asks `tsNoLoneSoon`: a class change adds no element);
  the circle chart names the area as its card does ("Reaching out" / "Alcance", was "Ways in" / "Puertas") and draws a long side label in two
  lines (it ran off the chart's edge); "the phone number"; Spanish "Leer de nuevo" (Check again) apart from "Revisar a fondo otra vez"
  (Review again); the report's heading keeps "Seventh‑day" whole; "Consulte … y acuerde"; the directory's Save and Load two equal halves on a
  phone, the note under them.
- **Left as they are (his decisions, or his to decide):** the floating Main menu beside the header's (his v10.47.1 request); pills in
  Digital footprint's table on two lines (v10.63.0: nothing cut off); "+22% vs county" (percentage points); a figure's two names (his
  v10.61.1 "skip four"); the Planner in English; a lone card stretched across its row (`TS_NOLONE`); the Ellen White quote on the Spanish main
  menu (no verified Spanish text on hand); the conferences page's 3 + 2 grids; British words in Make the Case. **Open:** "Churches nearby"
  with map data (`congregationsHTML`, and what each tradition teaches) is English on the Spanish page; the Resources cards' published
  status lines stay English on the Spanish page (as v10.58.0 chose); Acts 17:26's Spanish reads "los términos de los habitación de ellos"
  exactly as Bible Gateway's RVA prints it (his to decide, with the two verses of the v10.44 review).
- Tests: `v70-1-audit` (15), `v70-1-audit-planner` (37), `v70-1-audit-survey` (47), `v70-1-audit-conferences` (36), each failing first on
  v10.70.0, the second look's `v70-1-audit-r2a` (35) and `v70-1-audit-r2b` (44), failing first on the first round's commit, and the
  third look's `v70-1-audit-r3` (19), failing first on the second's (`v85/ff-*.log`); updated with comments: conferences-view, v63-conference-brief (no-break spaces in dates, "About the same as most"),
  v64-word (the video and the posts are two lines), case-screens, case-review39, home-church, gifts-sections, v42-sunday, v61-audit
  (spelling), v60-1-symmetry ("Miembros registrados"), v66-speaker (the speaker line starts now), v58-resources (a date kept whole),
  v60-digital (the town line's span), v45-needs (its hash reads "mediana" back as "media"), v61-digital-depth ("Reaching out" /
  "Alcance"), v62-digital-bar ("the phone number", "Revisar a fondo otra vez"), v65-revival (the heading read as words). Full suite: 194 suites · 11,945 passed · 0 failed (after the first round
  192 · 11,866; v10.70.0 before the audit: 188 · 11,731).

**v10.70.0 (14 Oct 2026, full lane) — Tester codes made in Terrain; a code that does not work is never kept.** His leader's guest code,
written in Netlify, did not work (the Production value held the example address from the instructions). The pastor: *"Why is this so
difficult when say if anybody registers they set it up for free and they just put in a code but does it have to be tied to their email?"*,
then *"yes build those codes"*.
- **The server** (`guest-pass.mjs`, **guest-pass-1.2**): on his own device (his passphrase in `x-terrain-pass`) POST `{op: make | list | off | on |
  delete}`. A code is two words and four digits ("cedar-river-4821", `makeCode`: crypto's `randomInt` over `WORDS`), kept at
  `t/<sha256 of its letters and digits>` in `terrain-registrations` with his note of who it is for (60 characters, plain words). The first
  registration that checks it (POST `{code, who}` with its token: `appClaim`, conditional write) keeps it (`reg`, `used`, `who` = the name and
  church its page sends, plain words); after that it unlocks for that registration only (`unlockOf` → 'guest'), matched by its letters and
  digits (`canon`: any capitals, spaces or hyphens); anyone else is told `why: 'taken'`, a code turned off `why: 'off'` (a code that does not
  exist: no why). Off locks it at once; only a code that is off may be deleted. 50 codes on at most (`APP_MAX`). Wrong passphrases on these ops:
  12 an hour from one connection (`adminCounter`, the same hourly `g/code/` counters gifts-sweep removes); the right one is never counted.
  The check's answer gains `kind` ('pass' | 'guest') and `keep` (a tester code as written). TERRAIN_AI_GUESTS still works, now in any capitals.
- **The page:** the header's key button on his own device (the kept code is his passphrase: `aiOwner`, from `terrain-ai-kind`) is **Tester
  codes** (`#codebtn[data-own]`, "Make tester codes"): a sheet (`cdsOpen`, `CDS`, `cdsDraw`, `cdsRowHTML`, `cdsAct`, `cdsMake`, `cdsCopy`,
  `cdsMessage`) to make a code (Who is it for?), shown large with **Copy the code** and **Copy a message to send** ("Your Terrain tester code is
  … Open terrain.church and register, then tap "Tester code" at the top and type the code. It works for you only."), and his codes: Not used yet
  · made {date} / Used by {name} · {church} · {date} / Off; Copy (the message), Turn off, Turn on, Delete (two taps, only when off). A tester's
  device shows no key button. **The kept code is checked** (`aiVerify`, `aiVerifySoon`: at start when a registration token is kept, after the
  registration check, and when registering or signing in ends; once a day, `terrain-ai-kind` {k, f: the code's fingerprint `aiFp`, at}): one that
  unlocks nothing is dropped, so "Tester code" comes back (before, a wrong code from a `?ideas=` link was kept for good and hid the button); a
  code from a link that did not work opens the box with "The code in your link did not work. Type the code here to try again." (`AI_FROM_LINK`).
  The box takes a code typed with spaces or capitals and says why one did not work (taken, off, else "Check it with the person who gave it to
  you."). The privacy policy says the code's maker sees the user's name and church beside it (effective 14 October 2026).
- Tests: `v70-tester-codes` (server, 42) and `v70-tester-codes-ui` (page, 28), both failing first on v10.69.1 (`v84/logs/ff-v70-*.log`); updated with
  comments: v63-1-code-box (the words, spaces, guest-pass-1.2), v62-2-guest-pass (guest-pass-1.2), v62-1-privacy (the date), connect-client (a 30th `memberLink()` guard site, the daily check). Full suite: 188 suites · 11,731 passed · 0 failed
  (the full run 11,730 and that one stale count, updated with a comment and rerun: 88). Checked in Chrome against guest-pass.mjs itself (`v84/shots70.mjs`,
  `v84/serve70.mjs`): his computer at 1366 and phone at 390, EN + ES; codes made, kept by a tester, refused as taken, unlocked when typed as words,
  turned off; a bad link; no sideways scroll, no page errors. Samples `Terrain-v10.70.0-samples`.
- Verify after deploy: `/.netlify/functions/guest-pass` → `"fn":"guest-pass-1.2"`. On his phone: the key button says Tester codes; make one; on
  another phone, register and type it.

**v10.69.1 (12 Oct 2026, quick lane) — Compare your churches without the neighborhoods.** The pastor: *"I'm just wondering in compare churches
why the neighborhood survey is there? What stands out may be a comparison of churches is OK and spiritual gifts comparison and I guess you can
keep the plans, but I don't think we need the neighborhoods what stands out just the churches, spiritual gifts plans digital footprint"*.
`chcRender`: What stands out · The churches · Spiritual Gifts · The plans, then Digital footprint (no "The neighborhoods", no "Open its survey
once…", `CH_FIG`, `chLab` and `.chc-needs` gone; the snapshot `chSnapSave` is still kept, `chTown` reads its town). `chStandOut`: the churches'
own counts (members on the books, attending, volunteers, leaders: twice another's and three more; ministries in the plan: two more), their
Spiritual Gifts (none yet · only at · both far apart: "Spiritual Gifts results in: A 24 of 46, B 3 of 55."), and "Your churches look much
alike on these counts." when two churches filled in differ on none; never a neighborhood's figure. The line under the title and the tile:
"Your churches side by side: their people, their gifts, their plans and how they are found online." / "…: people, gifts and plans." (ES too).
Tests: `v69-1-compare-churches` (new, 16; failing first on v10.69.0: `v83/ff-v69-1.log`); `v57-churches` updated with his words. Checked in
Chrome (`v83/shots691.mjs`): computer 1366 and phone 390, EN + ES, no sideways scroll, no page errors. Full suite: 186 suites · 11,661 passed · 0 failed.

**v10.69.0 (11 Oct 2026, full lane) — the church box knows the church.** The pastor: *"is there a way to make it so that it actually knows
like … when you type in Google? It will actually populate or Google maps it will populate so if I say Fairview village seventh day so that I
won't have to put in exactly … how every single thing should be before. It actually knows what church I'm talking about."*
- **The server** (`netlify/functions/places.mjs`, **places-1.0**; the registration token, as census and digital ask): `suggest` answers from
  his conference's **Adventist church directory** first (Digital footprint's findings, `terrain-digital` c/<slug>: each church's official
  name and address, kept in memory ten minutes; `matchDir`: the denomination's words and "church" dropped from the query, since every church
  there is Adventist, so "Fairview village seventh day" = fairview + village; each word typed begins a word of the name, other name, town or
  address; a name match first, then a church before a company or group, then the shorter name), then **Google's place search** (Places API
  (New) Autocomplete, the same `GOOGLE_PLACES_KEY`; only when the directory has fewer than three; the United States, a 50 km bias round his
  church, a session token) for any other church or street address; `pick` asks Place Details (Essentials: formattedAddress, location) for the
  one he picks. Google bills a session's first 12 autocompletes and its Place Details; 10,000 of each free a month: `AC_MONTH_MAX` and
  `PD_MONTH_MAX` (8,000 each) keep the site under that, then the directory alone. Nothing typed is kept or logged (the store keeps only
  `m/<month>/ac` and `m/<month>/pd`). 90 requests a minute from one registration.
- **The page** (block "v10.69.0 — the church box knows the church", after Map it's wiring): `#addr` is a combobox ("Church name or address" /
  "Nombre o dirección de la iglesia"; `autocomplete=off`), its list `#ac-list` under it (`AC`, `acInput` a quarter second after the last letter,
  two letters at least; `acAsk`, `acDraw`, `acKeys`: the arrows, Enter, Escape; a tap; `acPick`; `acSession`; `acNear`, the open church's
  point). A directory church fills in its address and maps it; a Google place asks `pick` first. `acGeo` maps a picked Google place by its
  point when the Census cannot find its words (the address kept as the church's). The church picked keeps its name (`geo.pick` →
  `uEnsureChurch`, only while the church has no name of its own). "Google Maps" under the list whenever a Google place is in it (Google's
  rule). The lead line: "Type the church’s name or address." The privacy policy's Google line says what the box sends, when (11 October 2026).
- **On a phone** the survey's place line puts the church's address on its own line under the name (`.place .pl-dot+span`): the dot between
  them was left alone at the end of the first line (seen in this release's pictures; older).
- Tests: `places-function` (new, 32) and `v69-church-search` (new, 21), both failing first on v10.68.0 (`v83/ff-v69.log`); updated with a
  comment: v62-1-privacy (the policy's date). Checked in Chrome (`v83/shots69.mjs`, served by `v83/serve69.mjs` on 8880 with places.mjs itself
  and the Pennsylvania directory, the Census passed through): "Fairview village seventh day" → Fairview Village SDA Church, the down arrow and
  Enter, the real Census survey, the church saved as "Fairview Village SDA Church" (the header's church button says it); "iglesia adventista
  bucks" in Spanish; computer 1366 and phone 390, the list as wide as the box, no sideways scroll, no page errors. Google's side is stubbed in
  every test: the first real Google suggestion is his (a church outside the directory, or a street address).
- Full suite: 185 suites · 11,648 passed · 0 failed (the church-before-group order and the phone's address line came after the copy was
  taken: places-function, v69-church-search and the suites round the address box rerun on them, all passing). Samples `Terrain-v10.69.0-samples`.
- Verify after deploy: `/.netlify/functions/places` → `"fn":"places-1.0"`, `"google":true`.

**v10.68.0 (11 Oct 2026, quick lane) — the app icon; the church directory a tile like the others, beside "More tools".** The pastor: *"Now I
need a beautiful app icon for my phone when I wanna add it to my home screen and also I need to add it here on my Mac as well as an app icon
please embed that in"*; then, of v10.67.1's wide tile, *"it doesn't look good the church create your church directory I just think it should be
another icon just like the others and then the other open space would be more apps coming soon or more new features coming with a beautiful two
beautiful tab so the church directory and it will look symmetrical but again the … icon needs to really look good like the others"*.
- **The icon** (`tools/icons/`): `terrain-icon.svg` (1024: a church lit on a hill at night, a warm halo, three of the map's lines below it in
  the tools' colours, mint, blue and violet; open lines, never rings round a point: "neighbours are never targets") and `favicon.svg` (64: the
  same church, simpler, for a tab). `node tools/icons/make-icons.mjs` draws every served file with Chrome (a Mac): `apple-touch-icon.png` (180,
  the whole square: the phone rounds it), `favicon.ico` (16, 32, 48), `icons/favicon.svg`, `icons/favicon-32.png`, `icons/icon-192.png` and
  `icon-512.png` (rounded), `icons/icon-maskable-512.png` (the whole square; the church and cross inside Android's safe circle); with `--mac
  <folder>` also `Terrain.iconset` and `Terrain.icns` (Apple's grid). Never edit the PNGs by hand: change a drawing and run it again.
- **The page** (`<head>`, and the four public pages): the icon links (all on this site), `<link rel="manifest" href="/manifest.webmanifest">`,
  `apple-mobile-web-app-title` and `application-name` "Terrain". **`manifest.webmanifest`**: Terrain, `id`/`start_url`/`scope` "/", `display`
  standalone, `#06080C`, the four icons. `netlify.toml`: `cp -R icons site/ && cp manifest.webmanifest favicon.ico apple-touch-icon.png site/`,
  and the manifest served as `application/manifest+json` (the site says nosniff). No new environment variable, no function changed.
- **Where his work lives:** a church's work is kept by the browser, per site. On iOS 26 and later every site added to the Home Screen opens as a
  web app unless "Open as Web App" is turned off in the Add sheet (WebKit, Safari 26.0; the manifest's `display` no longer decides), and a Home
  Screen web app keeps its storage apart from Safari: so he adds it with that switch **off**, and the icon opens Terrain in Safari with his work.
  On a Mac, Chrome's installed app shares Chrome's storage; Safari's "Add to Dock" makes a web app with its own (empty). His Mac has
  `/Applications/Terrain.app` (not in the repo; made 11 Oct 2026 in `~/Ministry Work/Terrain-work/v83/mac`): it opens terrain.church in his
  default browser, with the icon.
- **The main menu** (`#hubmore.tools2`, after `.tools`): **Church Directory** (`#hubdir`, a button, `dirOpen`) and **More tools** (`#hubsoon`,
  a picture, not a button: "New tools for your church are on the way.", a "Coming soon" pill), each drawn as the six are (`.htile`: the `.tool`
  rules for their own class, so the six stay the six tools; a 256 line drawing in its own gradient and two-pass glow: an open book with a family
  photo and a list, coral `#FF9F8A`; a dashed tile with a plus and sparkles in the tools' colours). Two across, each as wide as one of the three,
  centred, from 760 px; two across where the tools are two; one under the other on a phone. The wide tile's `.hubdir*` rules are gone. ES
  "Directorio de la iglesia", "Más herramientas", "Nuevas herramientas para su iglesia, en camino.", "Próximamente".
- Tests: `v68-app-icon` (new, 29; failing first on v10.67.1: `v83/ff-v68-app-icon.log`); `v67-directory` updated with his words (the tile's
  place and name), and hub-alignment, hub-copy-and-quote, v56-1-hub-simple and v43-path (the main menu's parts: the new row) with comments. Checked in Chrome (`v83/shots68.mjs`, served by `v83/serve68.mjs` on 8879): 1366, 820, 700, 390, EN + ES: the two tiles as
  wide as a tool, centred to the pixel, the third row as tall as the first, no sideways scroll, no page errors; Chrome reads the manifest with
  no error (installable but for the test's private window); every icon file served 200 with its type. Full suite: 183 suites · 11,595 passed · 0 failed (the full
  run 11,590 and five stale checks of the main menu's parts in four suites, updated with comments and rerun: 14, 19, 47, 10). Samples
  `Terrain-v10.68.0-samples` (the icon on a phone, a Mac and a tab; the main menu at five widths, EN + ES).

**v10.67.1 (11 Oct 2026, quick lane) — the church directory moves to the main menu: a wide seventh tile across the bottom.** The pastor:
*"build your directory should not be in that area … maybe we can have a tab that stretches along the bottom that says create your church
directory a seventh tab that somehow fits symmetrically. I don't think it should fit down there by your church. You can remove it from there."*
The tab left the survey's "Your church" (`dirTabHTML` / `dirTabWire` / `dirTabPaint` gone; `dirCountWords` kept for the builder). On the main
menu, after the six tools and still inside their grid, **`#hubdir`** (class `.hubdir`, not `.tool`: the six stay 3 + 3 and every test that counts
`.tool` still counts six): `grid-column:1/-1`, the whole width of the grid on every screen; a book in a coral circle (`--tc:#FF9F8A`), **Create
your church directory**, "Photos, names and numbers, printed for your members.", **Build the directory →** (the tiles' own arrow); a row on a
computer, stacked and centred under 640 px; wired in `wireHub` → `dirOpen`. ES through `ES`. The builder now says which church it is for
("For {church}", and with several churches, "another church: the church button at the top"). Tests: `v67-directory` updated (31: the tile, its
width, the six tiles, not in "Your church", ES) and `v45-profile-move` back to the card under the section's line, each with a comment. Checked
in Chrome (`v82/shots671.mjs`): computer 1366, tablet 820, phone 390: the tile exactly as wide as the grid, no sideways scroll, no page errors.
Full suite: 182 suites · 11,567 passed · 0 failed. Samples `Terrain-v10.67.1-samples`.

**v10.67.0 (11 Oct 2026, full lane) — the church directory, built in "Your church".** The pastor: *"the churches need to have a really
nice directory with pictures and everything so that we can know each other"*, then *"is it possible to create a CHURCH directory build builder
where if I have the photos and the information names and number if I put it all in it can build a printable church directory"*; his choices:
in "Your church", Letter pages; and *"It should have a tab on the top that says build your church directory"*. Folded into PR #44 with v10.66.0.
- **The tab** (`dirTabHTML`, `#u-dirtab`, wired by `uChurchSecWire`): at the top of the survey's "Your church" section, under its line and above
  the card (the card folds; the tab stays in view): a book, "Build your church directory", and the count ("With photos, to print", "1 family").
- **The builder** (block "THE CHURCH DIRECTORY" before `capRender`; `#dir-sheet`, the app's sheet frame, full screen on a phone; `DIR_ST`,
  `dirDraw`, `dirWire`): the families (alphabetical, a photo or the initials, a search past eight; Edit); **+ Add a family** (photo, family
  name, adults, children, "A parent said yes to showing the children", phone, email, address; Remove takes two taps); **Bring in a list**
  (`dirParse`, `DIR_COLS`, `dirFromRows`: a CSV file or rows pasted from a spreadsheet, the first row naming the columns: Family, Adults,
  Children, Phone, Email, Address, Photo; children left out until a parent says yes) and **Photos, all at once** (`dirAddPhotos`: each matched
  by its file name to the family, or by the list's Photo column; the rest named); **Cover and officers** (title, year, a word from the pastor,
  the pastor and officers); **Make the directory (PDF)**; **Save a copy / Load a copy** (one file with the photos, to move it to another
  computer; `dirSaveCopy`, `dirLoadCopy`). EN + ES (`L`).
- **Everything stays on this device**: the families in the church store (`uChurch().directory` {v:1, title, year, note, families, officers}),
  the photos in IndexedDB (`terrain-photos`, key `dir/<church id>/<family id>`; in memory where there is none: `dirPhotoGet` / `Put` / `Del`),
  each photo cropped to 4:3 from the middle at most 800 × 600 as a JPEG (`dirPhotoFrom`). Nothing is sent anywhere.
- **The PDF** (`dirPdfDoc`, jsPDF through `gfLoadJsPDF`, Letter, `dirPdfName`): a cover (the title, "Church directory · year", the families
  counted); "From the pastor" and "Pastor and officers" when given; eight families a page, two across, alphabetical, with photo (or initials),
  names, the children only with a parent's yes, phone, email, address; "Who's who" (every first name with its family and page); every page "For
  members only. Please do not share outside the church." A lone family card in the builder stretches across its row (`TS_NOLONE` += `.dir-list`).
- Tests: `v67-directory` (new, 30; failing first on v10.66.0: `v82/ff-v67-directory.log`; the families made up, the photo a real 8 × 6 JPEG);
  updated with a comment: v45-profile-move (the tab between the line and the card). Checked in Chrome (`v82/shots670.mjs`: ten made-up families,
  eight drawn photos through the real `dirPhotoFrom`, the PDF through the real jsPDF, 5 pages, 127 KB; its pages looked at, `v82/pdfpages.mjs`):
  computer 1366 and phone 390, no sideways scroll, no page errors. Full suite: 182 suites · 11,566 passed · 0 failed. Samples `Terrain-v10.67.0-samples` (the PDF there).

**v10.66.0 (11 Oct 2026, quick lane) — the Planner: who will speak.** The pastor: *"A lot of times the local Pastor will be the speaker
for these events safe to church a lot of money, but not all pastors. Have the ability to really draw and keep people … whether they wanna put
all this effort in and have a mediocre speaker or if they want to bring in a really dynamic speaker who can retain people … a lot of people fall
off … the option … who will speak the pastor of the church a conference leader … or paid evangelist … big difference with the budget"*.
- **Who will speak?** on the form, for both plans (`#pl-speak`, `planSpeakOf` / `planSpeakSet`, `PLAN_SPEAK`; `PLAN.speaker` = `pastor` ·
  `conference` · `guest`, '' not decided): **Our pastor** (saves the most) · **A conference leader or evangelist** (the conference often helps)
  · **A paid evangelist** (costs the most). The demos: a paid evangelist (as their budgets were drawn). Start over clears it.
- **It changes the plan.** Evangelism (`planPhases`' `spLine`, in the first phase of every tier): our pastor preaches (the series planned a
  year ahead, a coach, the visiting shared) · ask the conference a year or more ahead · book the evangelist a year ahead with references (did
  attendance hold, did the new members stay) and a written agreement (honorarium, travel, housing and meals, who keeps the names, the
  follow-up) · or decide who will speak first; a short runway books it this week. A speaker from outside: a **Speaker host** on the roster
  (paired with the platform coordinator when leaders are few) and "The evangelist leaves after closing night" opening the follow-up. The
  meetings' budget names the speaker's cost. Revival (`revSpeakLine`): the same four; no speaker host and no "the speaker arrives" when the
  pastor speaks, and the budget gives the speaker's share to hospitality, the meetings, inviting and after (30 / 30 / 15 / 25).
- **Who will speak** (`planSpeakHTML`, `#pl-speakw`, both plans, before the roster): the three side by side (cost; drawing and keeping people;
  after the meetings), his choice marked; "a lot of people fall off when the speaker cannot hold them night after night"; a middle way (the
  pastor preaches with a guest for the opening weekend, or the guest preaches and the pastor leads the visiting). The printed plans name the
  speaker.
- Tests: `v66-speaker` (new, 24; failing first on v10.65.0: `v82/ff-v66-speaker.log`); updated with comments: v65-revival (the form's new
  question, the new part, "Decide who will speak now"). Checked in Chrome (`v82/shots660.mjs`): computer 1366 and phone 390, the form and the
  comparison level, no sideways scroll, no page errors. Full suite: 181 suites · 11,536 passed · 0 failed. Samples `Terrain-v10.66.0-samples`.

**v10.65.0 (10 Oct 2026, full lane) — the Planner plans evangelism meetings or revival meetings, and fits the time left.** The pastor:
*"maybe the EVANGELISM planner should also should have two options one for EVANGELISM and one for in reach meaning for our members … there
should be an option to do something big for our own members"*, *"We can put revival meetings … preparing"*; then *"we only want it in two
months away or three months. Everything has to be adjusted for the three months even for EVANGELISM … with six months not a year … for a three
months preparation it's not gonna as involved … the main things to get ready and for revival the post is getting our members active and
prepared for EVANGELISM … taking their spiritual gifts … surveying the community … making connections to backslidden Adventists or those who
know about Adventism or who were born, but are no longer in the church … restructure preparation and also post work"*.
- **What are you planning?** (`#pl-type`, `planTypeOf` / `planTypeSet`, the form's `data-pt`): **Evangelism meetings** · Reaching our community
  (the plan as before; `PLAN.type='evangelism'`, absent = evangelism) or **Revival meetings** · Preparing our church (`PLAN.type='revival'`,
  v 4). Revival asks for **Members on the books** (`#pl-books`, `.pf-rv`), not the seats, interest names, Bible workers or kind of series
  (`.pf-ev`); its own intro (`#pl-lead`) and demo (`REV_DEMO`: 150 active, 220 on the books, 9 nights Friday to the next Sabbath, $6,000, about
  seven months out). Track and Forms stay evangelism's. The main menu's tile: "Evangelism or revival meetings, from planning to follow-up." /
  "Evangelismo o avivamiento: preparación y seguimiento."
- **The revival plan** (block "REVIVAL MEETINGS", before `plannerRender`, which hands a revival to `revRender`): `revSchedule`, `revTargets`
  (on the books, drifted = on the books less active, pairs, prayer bands, small groups, half with gifts), `revRoles` (Revival, Prayer and
  Reconnection coordinators core; speaker host, Spiritual Gifts, small groups, Media & publicity, music, hospitality, children & youth,
  communion, transportation; `REV_PAIRS` for `planLeaderFit(roles,leaders,pairs)`), `revPhases` (Pray and plan · Reconnect (every member who has
  drifted visited, never to reproach; a second list: former Adventists and those raised in the church) · Prepare hearts (small groups, every
  member's Spiritual Gifts, a team runs the Community Survey) · Invite every member · the last two weeks (ten days of prayer, the phone tree)
  · the meetings (a last Sabbath of recommitment, communion with the ordinance of humility, baptism or profession of faith; the commissioning)
  · After: the first year (every member serving within three months, a friend for each who came back, the next evangelism meetings)),
  `revStreams` (Who comes), `revPromo` (ten ways to the church family, 8 every church, 2 if it can; ready words: a text to a member we miss, a
  bulletin line, the livestream), `revBudget` (speaker 35 · hospitality 20 · the meetings 20 · inviting 10 · after 15), `revDoc` (the printed
  revival plan). `planWireCopy` serves both plans' Copy buttons.
- **The plan fits the time left.** Evangelism (`planSchedule`'s `tier`, `sb`): 17 months or more the full plan; 8–17 months the six phases
  compressed (as before); **2–8 months** three phases of the main things (Leaders, prayer and names: the names you already have in one list,
  former Adventists among them, the follow-up chosen first · Reach the names you have: visits, Bible studies, one bridge event from about 3½
  months, home groups from about 12 weeks, the handbills ordered in the phase that holds their date · Invite); **under 2 months** two (Leaders,
  prayer and names · Invite); and then "the follow-up carries more" (Bible studies offered within a week, the Bible class at once, a short
  second series in about six months). Revival (`revSchedule`'s `tier`): six months the full plan; **6 weeks–6 months** three phases (Pray and
  reconnect, the speaker booked now · Prepare hearts · Invite every member); **under 6 weeks** two, with the Spiritual Gifts, the community
  survey and the small groups in the first month after; the visits go on after. The letter home goes out the day the invitation phase begins
  (the countdown and Getting the word out agree). **A promotion date already past** reads "As soon as you can" (`planPromoNow`; a range from
  today, "Now to …"; the livestream keeps the Sabbaths still ahead). The leaders' note says chairpersons are "chosen now" once their date is
  past. A lone last card stretches across its row in the budget and the leaders' roles too (`TS_NOLONE` += `.budget`, `.lroles`).
- Tests: `v65-revival` (new, 43; failing first on v10.64.0: `v82/ff-v65-revival.log`); updated with comments: hub-copy-and-quote, hub-layout,
  hub-alignment (the tile's line). Checked in Chrome (`v82/shots650.mjs`, `shots650b.mjs`, `shots650c.mjs`): computer 1366 and phone 390, the
  form both ways, a demo revival, evangelism three months out, revival four weeks out; no sideways scroll, rows level, no page errors. Full
  suite: 180 suites · 11,512 passed · 0 failed. Samples `Terrain-v10.65.0-samples`.
- **Open (his to decide):** the church directory with pictures (offered: with Spiritual Gifts, through the members' one link, approved by the
  pastor, a PDF and a members-only page; photos would be the first church data kept on Terrain's server).

**v10.64.0 (9 Oct 2026, full lane) — the Evangelism Planner gets the word out: where the handbills go, every way to promote, Slide
Preach.** The pastor: *"marketing … promoting like sending out hand bills going door-to-door using Facebook ads … letting the members go in
hand them out … banners in concentrated areas like in the most populated areas where people are walking around the most … promoted strongly on
all social media outlets from the church, which is Facebook Instagram, whatever the church has their website YouTube channel … live streaming
needs to be promoted to those who are watching on live stream … creating a video if the church members are capable, if the pastor is capable …
a promo video with me speaking on it … doesn't mean that we can do all of these things, but there should be these options out there if the
church can … this would be the time to create the video"*; then *"the same map that's in terrain … making sure the most concentrated amount of
people so that the mail outs are being sent to the right areas not just random and wasting money … hand bills can be tailored to different
people groups … young families or older people … In this app put a little button that will link them to slide Preach"*.
- **The handbill territory is where the most people live** (`planPlace`: the four census areas within the reach with the most people per
  square mile, `ZONES.scored` by `density`, was by `score`; their households `planZoneHH`: the area's own count, else people / 2.6). Every count
  that reads the territory follows (handbills, visiting pairs, the bench).
- **Where the handbills go** (`planMailHTML`, `#pl-mail`, before Getting the word out): the survey's own map (`zoneMap` on the "Most people"
  view, its ids `pl-mapbox` / `pl-mapinner`), the four areas (tract, direction and distance, people per square mile, handbills, Open in Maps),
  the Post Office's Every Door Direct Mail (choose the carrier routes inside these areas); **a handbill for each kind of neighbor**
  (`planZoneGroup`, `PLAN_HB`): Young families (children 24% or more), Older neighbors (median age 48 or more, or seniors alone 12% or more),
  Everyone, and the language where it is spoken (limited English 8% or more, or born abroad 20%), each with what to change and its areas and
  handbills; and **Build a tract in Slide Preach** (`SLIDEPREACH` = https://slidepreach.com/, a new tab). No survey yet: one line asking for it.
- **Getting the word out** (`planPromo`, `#pl-word`, after Where the hall fills from): twelve ways, in date order, each dated back from opening
  night, with who does it, marked **Every church** (a Facebook event at 8 weeks, Instagram, the church website, the screens and the bulletin
  from the first Sabbath 6 weeks out, the church's Google listing at 4 weeks, the livestream and YouTube the four Sabbaths before, door to door
  three weekends in the four areas (on the door, never in the mailbox; young people only with two adults), a text from every member the last ten
  days, during the series) or **If your church can** (a promo video with the pastor or the speaker, filmed by 10 weeks out; banners where people
  walk, toward the survey's busiest blocks (`planBusiest`), with permission and the town's sign rules; Facebook and Instagram ads the last two
  weeks, within a 20–30 minute drive); "In both languages" where the neighborhood needs it. **Words ready to share**: a post, a member's text and
  the livestream announcement, with the church, the nights and the day, "[your sign-up page]" to fill in, each with Copy.
- **The countdown** (phase 5 and the last two weeks): the series online at 8 weeks and the video by 10, door to door three weekends, the ads and
  the members' text. **The roster**: Media & publicity (pre-work, not core). **The budget**: banners, yard signs, the video and the ads, if the
  church can. **Supplies**: banners and yard signs. **The printed plan**: both new parts as tables.
- **The main menu**: under What Terrain is for, *Also from Muraworks: Slide Preach · Sermon slides, Bible studies and tracts.* (`.hubmw`, a
  new tab; ES through `ES`). The Planner stays English (his v10.61.1 answer).
- Tests: `v64-word` (new, 30; failing first on v10.63.3: `v82/ff-v64-word.log`; its census areas made up). Checked in Chrome (`v82/shots640.mjs`,
  made-up areas round a real Warminster corner so the map shows streets): computer 1366 and phone 390, no sideways scroll, rows level, no page
  errors. Full suite: 179 suites · 11,469 passed · 0 failed. Samples `Terrain-v10.64.0-samples`.

**v10.63.3 (9 Oct 2026, quick lane) — the two big buttons alike; Prepare now always his own, above the conference buttons.** The pastor, of v10.63.2's left button: *"Too many words we need to
make it simple like the one on the right it doesn't look symmetrical at all"*, then *"How about send to members?"*. **Send to members**
("A link and a QR code"; ES "Envíela a los miembros" / "Un enlace y un código QR") beside **Take it yourself** ("About 15 minutes"): each
title one line, each line under it short, the two buttons the same height. **The year ahead** (Learn from other conferences): the
pastor, *"When I click … the tabs there yours PA Ohio, Arkansas CCC … it doesn't change what's right underneath … if not, those tabs should go
underneath and then Pennsylvania should just be"*. The buttons did redraw Prepare now, but nearly all of it is the NAD's and the world church's
(the same for every conference: only Pennsylvania had an item of its own, the Pacific Union conferences one union deadline), so it looked
unchanged. Now Prepare now comes first and is always his own conference's (`cmpAhead`: `pM` / `yaM` from `S.mine`; heading "Prepare now for
Pennsylvania" / "Prepárese ya en Pennsylvania", `prepFor`); under it the line "Show the year ahead for" (`.cmp-segl`) and the conference
buttons, which change the published-to line, the key and the twelve months below. Tests: `v63-2-gifts-landing` (24; its button checks failing
first on v10.63.2: `v81/ff-v63-3-gifts-landing.log`; a new check holds both titles to 24 letters and both lines to 20); updated with
comments: gifts-landing, v57-1-gifts-clean; `conferences-view` (+3: Prepare now first and his own with Central California shown, EN + ES; failing
first on v10.63.2: `v81/ff-v63-3-year-ahead.log`). Checked in Chrome (`v81/shots633.mjs`, `v82/shots633ya.mjs`: Prepare now with PA and CCC chosen): computer 1366, tablet 820, phone 390, EN + ES, each title
one line, the buttons one height, no page errors. Also `tools/ideas-src/selftest.mjs`: its theme-review pattern read the file's path as one
word, so it failed in any folder whose path holds a space (both v10.63.2's and this release's full runs, made in `~/Ministry Work/…`); it now reads
up to " (theme)". Full suite: 178 suites · 11,439 passed · 0 failed (the full run 11,438 and that one check, rerun after the fix: 16).
Samples `Terrain-v10.63.3-samples`.

**v10.63.2 (9 Oct 2026, quick lane) — Spiritual Gifts' main page: a verse and Ellen White, the three steps as a picture, two big
glowing buttons.** The pastor: *"it would be nice to have a Bible verse about spiritual gifts … maybe a quote from Ellen White … I don't need
it to be buttons clickable it's just shows that you invite your members you can see the results and then you fill the positions … What I
want is a beautiful two big buttons … Send spiritual gifts to your members and then take it yourself … side-by-side on a computer … and then
a phone will be different … pulsating, glowing"*. Under the heading (`gfRenderRoster`): **the verse** (`gfWhyHTML`, `figure.gfword`): 1 Peter
4:10 (KJV; RVA 1909 in Spanish) and Ellen White's "The church of Christ is organized for service. Its watchword is ministry." (The Ministry of
Healing, p. 148; El Ministerio de Curación, p. 107), both from the verified library through `gfdVerse` (`case:1pet4_10`, `egw:mh148_4`), the
page number never alone on a line; **the three steps** (`gfStepsHTML`, `ol.gfflow`, `li.gfflow-s` in `GF_STEP_K`'s colours: Invite your
members · See the results · Fill the positions, each with one line), a picture only: nothing in them can be tapped (`gfStepsWire` is now
empty); three across, on a phone the titles only so the buttons come into the first screen; **two big buttons** (`gfBigHTML`, `#gf-invite.gfpair`,
`button.gfbigb`): **Send Spiritual Gifts to your members** ("A link and a QR code for your church", pink, `data-gv="setup"`) and **Take it
yourself** ("About 15 minutes", violet, `data-gv="take"`: back at his word, v10.57.1 had taken it out), side by side from 641 px, one under the
other on a phone, always the same height; they glow slowly, a beat apart (`gfBigGlow`, 5 s; still under reduced motion; none in print): one
more exception to "nothing animates on its own", at his word. The results come in below them as before (`#gf-results`, then step 3). Two
older classes had the names first chosen (`.gfwhy`, `.gfbig`: the report's lines and the assessment's Begin button), so the new ones are
`.gfword` and `.gfpair`. Tests: `v63-2-gifts-landing` (new, 23; failing first on v10.63.1: `v81/ff-v63-2-gifts-landing.log`); updated with
comments: gifts-landing, gifts-sample, gifts-first-ui, v47-clean (the steps are not buttons; their old click retired), v57-1-gifts-clean,
v56-2-church-and-gifts-demo, v61-audit (step 1's line). Checked in Chrome (`v81/shots632.mjs`): computer 1366, tablet 820, phone 390, EN + ES, no sideways scroll, the
buttons level and of one height, no page errors. Full suite: 178 suites · 11,435 passed · 0 failed (the full run 11,433 and two checks rerun alone: v61-audit's step-1 line, stale, updated with a comment; v44-sabbath-leftovers' selftest, which passes alone; the cause, a path with a space, was found and fixed in v10.63.3: 21 and 16). Samples `Terrain-v10.63.2-samples`.

**v10.63.1 (9 Oct 2026, quick lane) — a Tester code box.** The pastor: *"Can you just put a tester code box on the top somewhere and he can
click it and then he'll put the code in and then it will unlock everything for him"*. Beside Change in the header, **Tester code** (`#codebtn`,
`codeBtnHTML`; a key on a phone), shown to a registered device not yet unlocked (never on a member's page). It opens a box (`#code-sheet`,
`codeOpen`, `codeCheck`): the code, **Unlock**; `guest-pass.mjs` (**guest-pass-1.1**) answers POST {code} with the registration token as
{ok, unlocked, open}, 12 tries an hour from one connection (`g/code/<hour>/<tag>` in terrain-registrations, the address hashed with the
registration secret; `gifts-sweep` removes them daily). A code that works is kept as `?ideas=` keeps it (`terrain-ai-pass`), "Unlocked on this
device.", and the page starts again; the button is then gone. Wrong: "That code did not work. Check the code, and that you registered with the
email address it was set up for." The `?ideas=` link still works. Tests: `v63-1-code-box` (new, 17; failing first on v10.63.0:
`v81/ff-v63-1-code-box.log`); updated with comments: v62-2-guest-pass (guest-pass-1.1), registration (the header buttons' rule), connect-client (29 `memberLink()` guard sites), and v62-2-guest-pass's damaged token made
always damaged (its last letter could already be the one put in). Checked in Chrome (`v81/shots631.mjs`): computer 1366 and phone 390, the
button in the row at Change's height, no sideways scroll. Full suite: 177 suites · 11,413 passed · 0 failed (the full run 11,410 and three checks, two stale and one by chance, fixed and their suites rerun).

**v10.63.0 (9 Oct 2026, full lane) — Learn from other conferences: the brief and Mission and calendar; the Evangelism Planner's demo,
nursery, Bible workers and a year of follow-up; Digital footprint's table in view.** Its own PR (PR #37, v10.62.2 with the guest code, was merged first).
- **The brief** (frame 2, `cmp-brief`; the pastor: *"where it says Pennsylvania right there should be like a graph maybe a circular graph … to
  show … where the conference is strong where it needs help … like a brief for the conference"*): for his conference, a circle chart
  (`cmpRadar`, `cmpRadarFig`; the eight areas of `CMP_CORE`, each as far out as its share against the typical conference's: the dashed ring
  the typical, the edge twice as much or more, the centre none) beside a few sentences (`cmpBriefLines`: members, congregations and union;
  the calendar's count and how full it is; more than most; less than most, or none published; what the mission names and how many of those
  the calendar gives room; the dates published ahead). **One rule** for where an area stands (`cmpLensState`: "more" is frame 13's "Gives more
  room than most to" exactly; "less" half the typical share or under; "none" nothing published; else "about as most"), read by the chart,
  the brief and the mission frame; the 50 conferences' strengths and room to grow agree with it (tested).
- **Mission and calendar** (frame 3, `cmp-mission`, `cmpMission` / `cmpMissionBox`; his *"mission statements also need to be seen and
  collected from each conference … a section where it compares your mission statement and what the calendar is actually saying to see if
  either the mission statement needs to or the calendar needs to change"*): for each chosen conference its mission word for word (English,
  "(en inglés, como se registró)" in Spanish; its line breaks kept), a link to its own page, the checked date; each area the mission names
  with the mission's own words, a bar with the typical share marked, the count; how many of those the calendar gives room; what the
  calendar gives more room to that the mission does not name; and, where they part, *"should the calendar change, or the statement?"*.
  None found: "We could not find a mission statement on its website (checked …)", never "has none". The frames after move down two
  (17 in all; numbered from the data: without missions, 16 and no gap).
- **The missions' data:** `tools/conferences/src/missions.json` (checked 9 Oct 2026: 37 of 50 found), read by `tools/conferences/missions.mjs`
  (a line for every conference; the words of each area must be in the mission or the build stops; https; no markup), served as each
  conference's `mission` {t, u, a:[{l,w}], via?} and the index's `missionChecked`. Research: five agents (public pages only), then each
  statement fetched again and found word for word on its page (`~/Ministry Work/Terrain-work/v81/assemble-missions.mjs`, its hand review in
  `AREAS`), except three read by eye (Indiana's and Oklahoma's printed in a picture; Georgia-Cumberland's page drawn by its script). With his
  OK two PDFs were read: New York's "Mission statement" button opens its 2026 sunset and offering schedule (its president's page's sentence is
  used); Northern New England's "Vision, Mission and Strategy" booklet names no mission (listed among the pages checked). Hawaii's is under
  "Our purpose". Re-check missions yearly (README there), not monthly.
- **The Evangelism Planner** (his *"we need a demo also button for EVANGELISM planner … a midsize evangelistic meeting series maybe 15 nights
  three weeks say $25,000 … children's care or also infant care … a separate room for mothers with children … all the different benchmarks
  … Bible worker or Bible workers … the follow up is vital and has to be established even before"*): **Fill in a demo series** (`planDemo`,
  `PLAN_DEMO`: "Sample church (demo)", 150 members, 25 leaders, 50 workers, 15 nights 5 a week, 200 seats, 150 interest names, $25,000, 2
  Bible workers, both kinds; opening night a Friday eighteen months out, so the whole countdown shows; `PLAN.demo`, a dashed note with
  "Clear the demo"; offered only while no plan of his own is saved). **Bible workers** (`pl-bw`, `p.bw`; on a computer beside the kind of
  series): their own team (`bibleworker`, `staff`: never counted as a leader to find), in place six months out (phase 4's item and
  benchmark), the nightly decision cards, the follow-up; none: "Ask the conference about a Bible worker" in phase 2. **Children's
  meetings** (two screened adults, parents sign in and out) and a **Nursery & mothers' room** of its own (the meeting's sound brought in;
  required where the neighborhood has many children; `nursery` pairs with `children` when leaders are few). **The follow-up built before
  opening night**: a **Nurture & follow-up coordinator** (core) chosen with the others; in phase 5 the spiritual friends, the new members'
  class and the Bible class set; in the last two weeks "the follow-up is ready"; the phase after is **Follow-up: the first year** (twelve
  months, `+12 months` on the rail) in three groups: the newly baptized (a friend, the class thirteen weeks, Sabbath School and a small
  group, a place to serve within three months through Spiritual Gifts, visits at 1, 3, 6, 12 months), those still studying, those who came.
  The budget names the Bible workers, the nursery and the new members' class. A plan saved before (no `bw`) builds as before.
- **Digital footprint's Every church** (his *"it's cut off in YouTube … there's no scroll button … we have to be able to see everything"*):
  the table as wide as its box (`table-layout:fixed`, the church a fifth, labels may take two lines; v10.61.0's 1,180 px minimum gone);
  under 900 px each church a card, its six areas named (`data-th` on each cell), three a row on a tablet, two on a phone. Measured in
  Chrome (`v81/shots63df.mjs`): 1366, 966, 820, 390, no sideways scroll, every cell inside the box.
- Tests: `v63-conference-brief` (34), `v63-missions-data` (19), `v63-planner-demo` (27), `v63-df-fit` (6), each failing first on v10.62.2
  (`v81/ff-*.log`); updated with comments: conferences-view (17 frames, the Spanish titles), v58-resources (16 and 17), v61-audit (the table).
  Checked in Chrome (`v81/shots63.mjs`, `shots63pl.mjs`, `shots63df.mjs`): computer 1366, tablet 820, phone 390, EN + ES, no page errors.
  Full suite: 176 suites · 11,396 passed · 0 failed. Samples `Terrain-v10.63.0-samples`. Its own PR (PR #37 was merged first).

**v10.62.1 (8 Oct 2026) — the writing a finished product needs: the privacy policy, the terms of service, the refund policy, About Terrain.** The pastor: *"We need the definitely privacy policy.
Please write that now."* (Meta's App Review asks for a public privacy policy address, and paid plans need one.) **`privacy.html`**, a page of its
own (no registration, no outside request: system fonts, one small inline script for the language and the phone's stacked tables), English and
Spanish (the language from `?lang=`, else the app's `terrain-lang`, else the browser; "If they differ, the English version governs"), served at
`/privacy` (netlify.toml: `cp privacy.html site/` and a 200 redirect). Fourteen sections, written from what the code does: who we are (Muraworks,
a business based in Pennsylvania; never a person, as Slide Preach's), whom it is about (pastors, members, neighbors, churches in Digital
footprint), what is collected (registration; account and Stripe; the church's work on the device; the Census and OpenStreetMap; Spiritual
Gifts; presentations; connection cards; writing by Claude (never members' or neighbors' names, never the street address); Digital footprint's
public sources, emails and personal phones removed; technical logs and coded counters), how it is used (no selling, no advertising, no
analytics, no training of any model), the providers table, what others can see, how long (gifts 2 years / 1 year under 18, unused links 30
days; presentations 1/7/30 days; cards 30 days after the pastor's device takes them, never over a year; Claude requests 7 days, answers 60;
Digital footprint 180 days after last opened; payment events 30 days; counters 2 days), children (13 and older for Spiritual Gifts; under 13
deleted on learning; cards adults only), choices and deletion (`#delete` / `#borrar`: the app's own buttons "Delete my result", "Remove what I
sent", "Clear all"), Facebook and Instagram (not read today; what connecting would read; disconnect and deletion in 30 days), security, where
(the United States), changes, contact **privacy@terrain.church** (his choice). No "AI" in it (his rule: "not used to train any computer
model"). Linked from the footer ("Privacy" / "Privacidad"), the first page ("How Terrain handles your information"), and a neighbor's card (its
promise line: "Privacy policy" / "Política de privacidad", `/privacy?lang=`, a new tab, same site). **His side:** privacy@terrain.church must
receive mail before it is relied on: Porkbun's free email forwarding to his inbox, with Porkbun's two MX records (fwd1.porkbun.com 10,
fwd2.porkbun.com 20) and its SPF TXT (`v=spf1 mx include:_spf.porkbun.com ~all`) added in Netlify DNS (terrain.church's DNS is Netlify's).
Not a lawyer's review: his to have read before paid plans begin. Tests: `v62-1-privacy` (new, 19; failing first on v10.62.0:
`v79/logs/ff-v62-1-privacy.log`): the page, the build, no outside request, both languages' fourteen sections, Muraworks, the contact, the
retention it states held to each function's own constant, the button names held to the app's, the links. Checked in Chrome
(`v79/shots-privacy.mjs`): phone 390 EN + ES, computer 1366, no sideways scroll, no outside request. Full suite then: 170 suites · 11,248 passed · 0 failed.
- **The rest of the writing** (**v10.62.2**, 9 Oct 2026: PR #35 merged with the privacy policy alone, before this was pushed to it, so it went in an update of its own; the pastor: *"Yes all the terms of service refund still need writing. Let's get it
  done. Let's do every all the writing that needs to be done and placed on a product a finished product"*). Three more public pages in the privacy
  policy's look (written once from `Terrain-work/v80/legal-shell.py` with `write-terms.py` and `write-refunds-about.py`; edit the pages directly now),
  each in English and Spanish, each at a short address (netlify.toml: `cp privacy.html terms.html refunds.html about.html site/`, four 200
  redirects), one footer on all four (`.legalnav`: About Terrain · Privacy · Terms · Refunds · Open Terrain, the page itself marked).
  **`terms.html`** (/terms, 22 sections, in step with Slide Preach's terms, the same company): the agreement; 18 and older, one person a
  registration; what Terrain does and where its facts come from (Census estimates with margins of error, OpenStreetMap, published calendars, public
  pages); writing by Claude may be mistaken, check before use, not professional advice, the Church Manual for information; your content stays yours,
  Output assigned to you, the Idea Library ours (use its ideas, do not republish it); **what members and neighbors send you** (use it only for why it
  was given, keep it private, remove on request, Spiritual Gifts 13 and older, cards adults only); **Digital footprint** (a help, never a judgment,
  never to shame a church); acceptable use ("Neighbors are neighbors, never targets"); presentations and shared links; plans (early access free until
  paid plans begin, with 30 days' notice; the Community Survey free; $150 a year or $15 a month; Stripe; automatic renewal; a reminder before a yearly
  renewal; the 14-day trial, one for each account; cancel under Account › Manage billing; failed payments end the plan; price changes with 30 days'
  notice; codes); conference plans by agreement (the organization never given a pastor's church information); changes; leaving (deleted in 30
  days); other services; suspension; warranties and liability (the greater of 12 months' fees or US$50); indemnity; Pennsylvania law and courts;
  copyright complaints; changes; general; contact **support@terrain.church**. **`refunds.html`** (/refunds; the defaults, his to change): a trial
  cancelled before it ends is never charged; the first payment and each yearly renewal refunded in full within 14 days; monthly renewals not; mistakes
  always; a refunded plan ends and the free version remains; cancel under Account › Manage billing; ask at support@terrain.church; back to the card
  through Stripe in 5–10 business days; organization plans by their agreement; the law where it gives more. **`about.html`** (/about): what Terrain is
  in the main menu's own words, the six tools in their colors and order, who it is for, the plans (Free $0 · Monthly $15 · Yearly $150 "Best for a
  church budget"), early access, your information in three lines, five questions, the contact: the public page a payment provider expects.
  **The app:** the footer "Terms · Privacy" (`#termslink`, `#privlink`; ES "Términos · Privacidad"); the first page one line "About Terrain · Privacy ·
  Terms" (`#gateabout`, `#gatepriv`, `#gateterms`); registration "By registering, you agree to Terrain’s Terms of Service and Privacy Policy"
  (`.regterms`, each a new tab); the plan sheet "Starting a trial or a plan means you agree to the Terms of Service. When a payment is refunded: the
  Refund Policy" (`.acct-terms`). **His side before paid plans:** forward **support@** as well as privacy@terrain.church (the same Porkbun page, no more
  DNS); in Stripe the public business details (the terms, privacy and refund addresses, the support email) and the customer emails before a trial
  ends and before a yearly renewal (the terms promise the yearly reminder); a lawyer's reading. Tests: `v62-1-legal` (new, 24; failing first on the
  privacy policy's commit: `v80/logs/ff-v62-1-legal.log`): the four pages and their addresses, no outside request, both languages' sections, the
  footer, Muraworks, no "AI", the contacts, the trial's days held to account.mjs's `TRIAL_DAYS`, one trial an account held to `trialUsed`, the prices,
  "Best for a church budget" and "Manage billing" held to the plan sheet's words, the refund rules, early access said alike, the six tools in the main
  menu's order, the terms' rules for young people, the app's links; `v62-1-privacy` updated (the first page's line; the copy command). Checked in
  Chrome (`v80/shots-legal.mjs`): the four pages at phone 390 and computer 1366, EN + ES (16 views): no sideways scroll, no outside request, card rows
  level, no button word wrapping, no page error. Full suite: 171 suites · 11,272 passed · 0 failed.
- **A guest code** (same release, 9 Oct 2026; the pastor, of his conference's ministerial director trying the app: *"Just give him the unlock
  link but have him add like a secret code that only he can use"*). `guest-pass.mjs` (**guest-pass-1.0**): `unlockOf(given, regToken, pass)`
  → 'open' (no passphrase set) · 'pass' · 'guest' · '' (locked); `passCheck`; `guestsOf` (TERRAIN_AI_GUESTS: `email=code` a line or commas,
  the email kept as register.mjs keeps it; a code under 12 characters, equal to the passphrase, or beside two emails left out; 25 at most);
  `regIdOf` (the registration token, as `pRegTokenOk`). A guest code unlocks only when the token's id is the id kept for its email
  (`e/<sha256(email)>` in terrain-registrations), remembered 10 minutes (a minute while there is none: he may be registering); no secret, no
  token or no record: locked (fails closed). Every code compared whole, both sides hashed. advise.mjs's five lock sites (prices, needs,
  ideas, case, the main route) and digital.mjs's review ask `passCheck` with their own reading of the passphrase (`passOk` gone from both),
  so the refusals keep their order (nokey → disabled → locked → noreg). The page's "More ideas" (`libAiMore`) now sends the registration
  token too. advise-2.7 and digital-1.2 keep their numbers; `/.netlify/functions/guest-pass` → `"fn":"guest-pass-1.0"` proves the deploy.
  **His side:** he makes up the code (never in the chat or the repo), adds `TERRAIN_AI_GUESTS` in Netlify (secret) as `director's email=code`,
  redeploys; the director registers on terrain.church with that email, then opens `terrain.church/?ideas=` + the code once on each device.
  Registration does not check an email, so the code is as safe as the code itself plus his email address: keep the code private.
  Tests: `v62-2-guest-pass` (new, 38; failing first on the stamp commit: `v80/logs/ff-v62-2-guest-pass.log`). Full suite at that commit:
  172 suites · 11,310 passed · 0 failed.

**v10.62.0 (8 Oct 2026, full lane) — Digital footprint, the bar raised: "Current" means a site that does its work; every deficiency with its fix;
an in-depth review.** The pastor, of his own church's card: *"on the website you say that it looks it's current but what about its content because
on the website you see another pastor preaching … Are you able to survey the whole website and see its deficiencies as well because this is not
enough … A lot of websites are up, but they're horrible … Website should actually make appeals and be evangelistic in nature same with YouTube
same with Google … I don't want things to be perfect. If it's not perfect then don't show that it's perfect … right now it's capped at a very,
very low level"*; *"I want to set the bar high when it comes to our digital footprint."* Design `~/Ministry Work/Terrain-work/v79/DESIGN-DIGITAL-2.md`
(with what was seen on his own site on 8 Oct 2026: a photo slideshow for a home page, the newsletter's last issue 2 July 2023, "All Rights Served",
"Seventh-Day", a hero picture named "ChatGPT Image…", no forms, the Give page unread). Built by three builders in parallel (B1 the reader, B2 the
review server, B3 the page) and integrated here (the seams: a video's `on` is the page it sits on and `kind` its provider; `site.expect`; the
server's `limit-reg` / `limit-site` codes read by the page).
- **The reader (digital-read-1.2)** reads the whole menu (header, nav, footer links plus the old list; up to 30 pages, the Give page among them),
  and keeps per page `site.pages[]` {path, status (404/410 a broken link), title, h1, words, newest, next, forms, videos, imgs}; the embedded
  videos `site.videos[]` (iframe, escaped JSON, youtu.be, nocookie, Vimeo; up to six; oEmbed gives the title and channel, the watch page the
  date and whether it is a live stream, no key; `names` by the name reader: "Pastor X", "Elder X", "with X"), `site.latestVideo`; `site.stale[]`
  (a page a year out of date with nothing ahead); `site.forms` {n, prayer, bible, contact, news} (forms inside Google Forms / Jotform frames count);
  `site.pics` {n, unnamed (no alt, or a file name, or "ChatGPT Image…"), generated (a file name or alt naming ChatGPT, DALL·E, Midjourney, "stock",
  a stock site)}; `site.words[]` (the name written "Seventh-Day" / "Seventh Day" where the denomination writes "Seventh-day"; a short list of
  misspellings: "All Rights Served", recieve, calender…; never a spell-checker); `site.email` {host, generic} (never the address); `site.address`,
  `site.map`, `site.expect`; `site.home` {h1, first, ctas, pics[≤6]} for the review; every new free text scrubbed of emails and phone numbers.
  The pages' texts for the review (≤14 pages, 2,500 chars each, 22,000 in all) are a non-enumerable `site.texts`, written to `x/<slug>/<org>` only
  when the server has `ANTHROPIC_API_KEY`, never into the findings. `youtube()`: `subscribers`, `about`, `aboutSite`, `desc` {n, link, address,
  times}, `upcoming`, `names`, `weak`, `recent[15]`. `google()`: `places.photos` in the mask → `photos` (Pro tier, inside the Enterprise call
  already made: no new charge; Google's pricing page read 8 Oct 2026; `reviews` would cost more and carry no owner reply, so they stay out).
- **The marks (the page, `dfMarks`)**: Website 24 (opens, secure, fits a phone, under 4 s, a description for search, the name's spelling, no
  misspelling, the address, the phone matches, service times, the pastor named, his photo, no other pastor shown (a video or page naming another),
  no stale page, something current (a date ahead or a video within 30 days), an events calendar, sermons/watch, the latest sermon within 30 days,
  giving, a form, pictures described, pictures of real people, no broken menu link, a live-stream link); Ways in 8 (first-time visitors, what to
  expect, Bible studies, a form for them, prayer, a contact form, a sign-up, directions); YouTube 10; Google 8. Heavy marks (`w:2`): opens, https,
  mobile, address, times, named, no other pastor, current, visitors, bible, prayer, a recent video, views, found, open, website, hours. A missing
  field (an older reading) is `null`, never counted. **"Current" only when every heavy mark passes and 9 in 10 of all** (`dfState`); the chip says
  "Needs work · 10 of 24"; the chart's dot sits by the share (`U*(1+2*share)`); YouTube has no fatal mark (an idle channel is "Needs work").
  **Facebook & Instagram are never "Current"** (`unread`: "Linked, not read" / "Not linked"; hollow on the chart), his "if it's not perfect then
  don't show that it's perfect". Each area lists its failed marks as lines ("No form a visitor can send from the site: every door is a link out
  or an email address."), then one "Good: …" line; `dfFixes` one fix per failed mark, grouped (the forms, the pictures, the stale pages, the
  words), heaviest first, folded on the card ("What to fix, heaviest first · n"), whole in the report. Pastor's name: "Another pastor in a video"
  when an embedded video on the home, about, pastor or staff pages names another ("Sabbath Worship with Pastor X" (3 Jun 2023)).
- **The in-depth review** (`digital-review.mjs` review-1.0; `digital.mjs` digital-1.2: `POST {op:'review', conf, org, key, lang, own, myName,
  fresh}` → 200 `{review}` kept · 202 `{job, poll}` · refusals nokey 503 → disabled 403 → locked 401 → noreg 401 → bad 400 → not-yet 403 →
  unknown 404 → limit-reg / limit-site 429 → busy 409; `{op:'review-status', conf, org}` → queued | running | done `{made, review}` | failed
  `{code}`; the bare GET says `review`, `reviewFn`). The input is built on the server (`reviewInput`: the church's name and town, the pastor
  of record (his registration's on his own), the listing's staff names, the facts in words, the texts from `x/`, the home page and up to six of
  its pictures as image URLs, the YouTube facts, Google's; never an address, a phone, an email, another church). One request, no web, the strict
  tool `record_review` → `{sees, strengths[], gaps[] {area, title, what, why, fix, who, effort, priority 1–3}, pictures[] {on, shows, note},
  appeal {level 0–3, note}, pastor {shown, note}, words[] {for, text}}`; `cleanReview`: every quoted phrase a folded substring of one page's
  text, every number in the input, a capitalized name not the pastor's/staff's/church's/town's and not in the texts refuses the item, "shows"
  refuses any name (never who is in a picture), no "AI", no markup or address, fewer than 3 gaps → none; the raw reply never stored. Keys:
  `v/<slug>/<org>/<lang>` the kept review (given again at no cost until the church is read again), `q/<job>`, `l/<slug>/<org>`, `c/site/<day>`,
  `c/reg/<day>/<reg>`. **His own churches: by themselves** once per reading when Digital footprint opens on his unlocked device; any other
  church on "Review in depth" (3 a registration a day). The system prompt: a seasoned Adventist communication director reviewing one church's
  digital front door, honest, never harsh; the raised bar in words. **Never run against the real service** (every test stubs it); the first real
  review is his: watch the job record (tokens, ms, rejected).
- **The page**: each of his churches' cards shows the chart, the six areas with counts and lines, the fixes, then **In depth** (working → done:
  "What a first-time visitor experiences", "Strengths", "What keeps a neighbor out" (1), "Would help" (2), "Polish" (3), "The pictures", "Does it
  make an appeal?", "The pastor a visitor meets", "Words ready to paste" with Copy; "Reviewed {date} · Review again"; without the lock one line,
  never "AI"); an opened row in Every church the same, with "Review in depth"; the report (screen and PDF) gains "In depth"; "Who needs help
  most" gains "Website up, but not working"; How to fix it is nine boxes (3 × 3; YouTube's titles and descriptions inside the YouTube box).
  "Make it a proposal" keeps the top three gaps in sessionStorage `terrain-df-gaps`; Make the Case does not read them yet (open).
- Tests: `digital-read-2` (new, 61), `digital-review` (new, 122), `v62-digital-bar` (new, 82; helper `v62-digital-helpers.js`), each failing
  first on v10.61.1 (`v79/logs/ff-*.log`); updated with comments: digital-function (47: the stamps, photos in the mask, the sweep's new keys),
  v61-digital-read, v60-1-signup-read, v60-digital (the states under the bar; Facebook unread), v61-digital-depth (the chart by share),
  no-ai-words (133: Digital footprint with a review, a row open, the report). Checked in Chrome on the integrated build (`v79/make-findings62.mjs`,
  `serve62.mjs`, `shots62.mjs`, 66 pictures `v79/shots62/`): computer 1366 and phone 390, EN + ES, no sideways scroll, no page errors, rows level.
  Full suite: 169 suites · 11,229 passed · 0 failed (the full run 11,228 and one stale count, connect-client's memberLink() guard sites, 28 with the in-depth review's, updated with a comment and rerun: 88). Samples `Terrain-v10.62.0-samples` (made-up findings: Sampleton's site opens but fails 14 of 24, an embedded video
  naming "Pastor Sample Previous" from 2023; a made-up review).
- **Open / his to decide** (the design's defaults): which marks are heavy and the 9-in-10 line; the review by itself for his churches, others
  on tap (cost); Claude describes pictures, never who is in them; Facebook and Instagram unread; Google reviews' text out. Not checked live:
  YouTube's oEmbed and watch pages from Netlify's addresses (a refusal leaves the title and date empty, never a false finding); the reading's
  time with 30 pages a church (about 35 minutes over the chained runs, estimated).

**v10.61.1 (8 Oct 2026, quick lane) — one way to each place, under one name.** The pastor, 8 Oct 2026, answering the audit's open questions: *"keep the EVANGELISM planner in
  English for now yes [hide] name conference for number two. We don't need to show twice. Just show the most important one skip four
  and five yes remove survey button any redundancy too like that is unnecessary. We need this app to be efficient"*. The Planner stays
  English for now; the two names of a figure stay (his "skip four"). **The phone header** (under 560 px): no "name · conference"; the
  church button and Change, drawn as a person (`#regchange .rc-i`, its name "Change your name or conference") so it never reads as
  "change church" beside the church button. **Each tool's name once** (`tbSync`, `TB_HEADS`, run by `openTool` and by the observer
  `tsNoLoneSoon` already keeps): where a page opens with its own heading in the tool bar's words (Spiritual Gifts, Learn from other
  conferences, Compare your churches, the Proposal's big "Proposal"), the bar's name steps aside (`.tb-dup`) and the empty bar with it
  (`.tb-empty`); every tool's title one size (`.toolname,.gfhead h2,.chc-top h1,.cmp-top h1`; the Proposal keeps its big letters).
  **One way to the main menu:** no "← Tools" (`#backtools` gone): "Main menu" in the header, and at the foot with Top. **One way to change
  church:** the header's church button (his churches, + Add a church); the survey's tool-bar "Change church" (`#changech`) and Make the
  Case's line's own link (`.homeline .hl-end`) are hidden whenever that button is there (`body:has(#chbtn)`), kept only without one (the
  old access-code sign-in). **One theme filter** in Make the Case's step 2: with a group chosen its own theme chips; "All themes" only
  before a group. Kept on purpose: the survey's donut legends (they are the circles' key). Checked in Chrome (`v78/redund.mjs`): phone
  390 EN + ES and computer 1366, every tool, no sideways scroll, no page errors. Tests: `v61-answers` (new, 17; failing first on the
  audit's commit: `v78/logs/ff-v61-answers.log`). New in the repo: `AUDIT.md`, the checklist every full audit follows (his "Give me the
  steps … every detail of what you focus on when you audit"). Its own PR (PR #32, v10.61.0, was merged first). Full suite: 166 suites · 10,959 passed · 0 failed (the full run 10,937 with one stale check, idea-library's browse of the themes with a group chosen, updated with a comment for the one theme filter and rerun: 92).

**v10.61.0 (7 Oct 2026, full lane) — Digital footprint says more, and draws it.** The pastor, of his own church's card: *"I thought it was
gonna say more … on the website … it doesn't even have my picture on there it's hasn't been updated in a long time … once in a while in this
box we need some kind of graph … circular graph … show which areas are weak which areas can get better which areas are stronger … Pastor's
name current yeah it may show my name there, but is it showing my picture?"*
- **The reader (digital-read-1.1):** the dates a visitor sees (`datesIn`: "Oct 18, 2026", "Sept 27th, 2026", "20 March 2024", "10/25/2026",
  "12 de octubre de 2025"; `datesOf` → `pastDate`, `nextDate`, `ahead`), and it now follows events, calendar, bulletin and sermon pages
  (`PAGES`); a photo by each pastor's name (`photoBy`: an image named for him, by its file or alt words, else one in the same card as his
  name; logos, banners and icons never; a template's images inside its scripts too) → `pastors[].photo/photoOn`, `pastorPhoto/pastorPhotoOn`;
  how long its first page took (`ms`); `events`, `sermons`, `description` (a meta description for search results). **Never a sitemap's
  date:** tried on six Pennsylvania sites (`v78/try-sites.mjs`), website builders stamp "lastmod" on their own (sites unchanged for years
  said "last week"). Names with a capital inside (LaCamera, McDonald) read whole (`NW`); "Us" is no name. Google's photos are still not
  asked for (the field mask unchanged).
- **The page:** the website says how current it is by those dates ("Lists dates ahead (the next: Oct 17).", "The newest date we found on the
  site is March 2024, and nothing is dated ahead: it may not have been updated since.", "We found no dates on the pages read …": Needs
  work), a site slower than 4 s, and online giving, an events calendar, sermons; the pastor's area "Names … with a photo", or "Named, no
  photo" (Needs work); a reading by digital-read-1.0 is judged as before (`'pastDate' in site`). Fixes: the photo, "Keep the home page
  current" each week, a description for search results. **The circle chart** (`dfRadar`, `dfRadarFig`, `dfTypical`, `DF_RV`, `DF_RSHORT`):
  the six areas round a ring, each as far out as it is strong (current at the rim, needs work in the middle, needs help now near the
  centre), each mark in its state's colour, an area not read or not looked for a hollow mark in the middle (never counted against a church),
  the conference's typical church (the median of each area) dashed behind, a key, and what it shows for a screen reader; on each of his
  churches' cards beside "What a visitor sees" (`.df-sum`), on a church opened in the list, and small, side by side.
- Checked in Chrome with the Pennsylvania findings and seven churches' sites read again by digital-read-1.1 (`v78/make-findings61.mjs`,
  `v78/shots61df.mjs`, served by `v78/serve61.mjs`): computer 1366, phone 390 EN and ES. Bucks County: named on the staff page, no photo
  found, no dates on the pages read. Tests: `v61-digital-read` (new, 17) and `v61-digital-depth` (new, 21), failing first on v10.60.1
  (`v78/logs/ff-v61-*.log`); digital-function updated (digital-read-1.1). Full suite: 164 suites · 10,921 passed · 0 failed.
- **The whole-app audit** (same release; the pastor: *"can you do a full audit? Make sure everything is solid and symmetrical and everything is
  in its right place"*). Every screen measured in Chrome at 1366, 820 and 390, EN + ES, on the made-up average church (`v78/audit.mjs` +
  `audit-measure.js`: the page wider than the screen, anything off the edge, boxes in a row of different heights, a box alone on a row,
  fields not level, button words that wrap (a Range's line boxes), text cut off, page errors), then every screen read by eye
  (`v78/tour.mjs`, four reviewers). **A bug:** a tool reached straight from Spiritual Gifts or the Planner (a button there, not the main
  menu) left that page open above it; the survey and Make the Case now close them (`openTool`). **Symmetry:** `tsNoLone` (a grid's
  lone last card takes the row, measured at every width: `TS_NOLONE`), five Leadership tiles five across (`.cs-agrid:has(…)`), the
  survey's figure cards top-aligned, Community resources' cards one height, the Brief's buttons two by two on a phone, the slides'
  buttons one a row on a phone, the tool bar's and the footer's words never wrap, chips fade under the strip's arrows, the Planner's
  lone Budget the whole row; Digital footprint's table wide enough for one-line pills, "Who needs help most" five a box with one-line
  headings ("No working website found", "Not on Google Maps, or closed", "Different pastors named"); Learn from other conferences'
  dates never break, "Prepare now" items laid out alike, the typical line under the bars (each number with a halo) and "Typical" in both
  charts, "Show 1 more" (never "Show all 1"), the year-ahead chooser one sliding row on a phone. **Words:** Gifts step 1 "Invite your
  members" / "Send your members a link." (never an address), the Planner's "Interest names" / "Budget ($)", shorter Spanish skills,
  "Departamentos", Community resources in American spelling (OpenStreetMap's tags kept as it spells them), "+1 pt", "Idle since July
  2026"; Compare your churches: a missing figure "—", "Not filled in yet" once a church, a bar only with something to compare.
  Tests: `v61-audit` (new, 20; failing first: `v78/logs/ff-v61-audit.log`); updated with comments: case-steps, case-screens,
  v47-clean, home-church ("Departamentos"), v57-churches (said once), v60-digital (the headings), v40-accuracy (the spelling).
  **Found, not changed (his to decide; his answers: v10.61.1):** the Evangelism Planner is English only in Spanish; the phone header (the church chip and
  "name · conference" both cut short); each tool's name twice (tool bar and heading); a few figures with two names in the survey
  ("Two or more" / "2+ races", "Born abroad" / "Born outside the U.S."); the toolbar's "Change church" beside the header's chip.
  Also: a separator never ends a line alone ("· Change church", "· Sabbath slides" travel with their links). Full suite: 165 suites ·
  10,942 passed · 0 failed (the full run 10,940, then two checks updated and rerun: v47-clean's step 1 heading; v42-core's agreed timing,
  stale by the calendar: its start is two weeks from today, and on 8 Oct 2026 its six Thursdays reach Thanksgiving, whose Note the app
  rightly adds).
- **Wording** (same release; the pastor: *"reword your church against the community … against … doesn't sound so good"*): Spiritual Gifts' grid
  "Your congregation against your neighborhood" is **"Your people for your neighborhood"** / "Su gente para su vecindario".

**v10.60.1 (7 Oct 2026, quick lane) — a conference is read as soon as one of its pastors signs up.** The pastor, told the first reading
of a conference takes about an hour and asked whether Terrain should read it ahead: *"yes as soon as they sign up for sure"*. register.mjs
(**register-1.3**) calls digital.mjs's new `warm(store, base, conf)` (**digital-1.1**) after every registration and sign-in: when the
conference may be read (`DIGITAL_CONFS`) and has no findings under 25 days, no reading running and no failure within 6 hours (the same rule
as op read, now `readIfNeeded`), the reading starts; the conference is noted as opened today (`o/`, so the monthly sweep keeps it and forgets
it after 180 days unused). It is given the conference's name only, never delays the answer (`context.waitUntil` when the runtime gives one,
else at most 2.5 s: the page waits 8 s for a registration) and never fails or logs anything. One reading a conference serves every pastor
of it. Also: **Guam-Micronesia Mission** has its locator code (`ANNG11`, read 7 Oct 2026), so every conference Terrain registers (51) can be
read; the notes said "52" (wrong). The Community Survey cannot read Guam and the Micronesian islands (the American Community Survey does not
cover them; only the 2020 Island Areas census does): a survey there would be its own build. eAdventist's NAD totals (7 Oct 2026): 5,801
churches, 871 companies, 536 groups. Tests: `v60-1-signup-read` (new, 23; failing first on v10.60.0: `~/Ministry Work/Terrain-work/v78/logs/ff-v60-1.log`);
updated with comments: digital-function (digital-1.1), register-function (register-1.3), v60-digital (the stamps agree, v10.60.0 or later).
- **Phones follow at once** (same release; the pastor: *"the delay … when their phone slides is too long. It takes like 10 seconds sometimes
  … I need [it] to be more rapid"*). The slides were already on the phone; the move waited on the phone: a following (locked) phone held the
  presenter's move until any finger on its screen lifted (`st.swipe` / `st.touch`: a thumb holding the phone, or a touch iOS never ends).
  Locked, a finger moves nothing, so `setIndex` and `setLock` jump at once (swipe mode still waits for a finger). The stream: Firebase sends
  a keep-alive every 30 s (measured 7 Oct 2026), so a phone silent for 45 s (`WA_SILENT_MS`, was 75) opens a fresh stream (its first word
  is the presenter's slide; `WA.reopened`), and polls only when that one goes silent within a minute; a phone back in the hand after more
  than 3 s away (`WA.hiddenAt`, `watchVisible`) opens a fresh stream at once. present.mjs unchanged. `v42-phones` gained the checks (5
  failing first: `v78/logs/ff-v60-1-phones.log`); its silent-stream check updated with a comment.
- **Symmetry** (same release; the pastor, with pictures: *"make everything one line and the circle charts even all the way up and down …
  symmetry is important"*; *"symmetry throughout the whole app … compact the wording because when it's two lines … the boxes [are] off"*):
  the Spiritual Gifts results rows (name, date: one line each, no church line (the list is this church's, and the church was an address
  when it had no name); the three gifts on one line starting together, the wheel in one column: `.gfresults` a container, three columns
  from 860 px, else the gifts under the name beside the wheel; on a phone the ring alone (its labels hidden; the chips name them) and the
  gifts under both); "Your church" step 1: nine short labels (`U_FIELDS`, ES too; "including roster members" and "a month" moved into the
  step's line), three by three (`.u-grid3`, one column on a phone), a box at the foot of its label (`.u-grid>.u-field`); the serving times
  a week (`uWeek`: days across, Day and Evening down, one box each, in U_SLOTS order; in a box under 420 px the days down), for the team,
  each room and a member's details; on a phone the boxes around the form keep their frames with less padding. Checked in Chrome
  (`v78/shots61.mjs`): 1366, 820, 390, EN + ES. Tests: `v60-1-symmetry` (new, 15; failing first on v10.60.0:
  `v78/logs/ff-v60-1-symmetry.log`). **Still to do (his "throughout the whole app"):** the same check over every screen.
- Full suite: 162 suites · 10,883 passed · 0 failed. terrain.church's certificate was issued 7 Oct 2026 (16:22 ET; Netlify needed "Renew
  certificate" in Domain management → HTTPS after the alias was added).

**v10.60.0 (7 Oct 2026, full lane) — Digital footprint, at the foot of Compare your churches.** The pastor: *"Under compare your churches we
need to have some value there. I would like to see all the churches in the conference that you choose … websites Facebook pages social
media Instagram … YouTube … checked to see if they're up-to-date if their current if they need work if they're in bad shape … our own
churches will be prioritized on the top … a box that talks about comparing the digital footprint … which churches are in great need of … a
new website or updating"*; *"Where do we show up in Google search in maps and ratings … I need a section how to fix it"*; *"Even the live
stream"*; *"no feeling no fill-in just maybe a proposal to the communications person … this should know the name already of the pastor and
it will search whether the pastor's name is actually even there"*; *"make sure we're not missing something so we don't accuse them"*; after
the sample (https://claude.ai/artifact/8pX1hcrw74gEBahGAMeKhW): the labels and who sees what *"yes"*, *"the website is huge … Google search and
maps are very very important more than Facebook … a little information on Facebook Instagram without breaching anything"*, and the "take me
there, with the words ready" buttons *"okay please proceed"* (one-tap Google editing later, once Google approves Terrain: his "bigger
option"). Design `~/Ministry Work/Terrain-work/v77/DESIGN-DIGITAL.md` (the sample: all 129 Pennsylvania congregations read 7 Oct 2026, the
second look changed 85 would-be false findings). Folded into PR #30 (his rule).
- **The server** (registered pastors only; never a public file: the findings name real churches): `digital.mjs`, `digital-read.mjs`,
  `digital-sweep.mjs` (repo map above). A conference is read when one of its pastors first opens Compare your churches (about an hour; it
  keeps going if he closes Terrain), then monthly. `CONF_ORG`: every NAD conference's code in eAdventist (only `DIGITAL_CONFS` are read).
- **The page** (block "v10.60.0 — DIGITAL FOOTPRINT" before LEARN FROM OTHER CONFERENCES; `chcRender` calls `dfMount`): `DF`, `DF_T`/`dfT`
  (EN + ES), `dfLoad` (GET, POST read once, a poll every 20 s while reading), `dfContext` (the conference's area codes, numbers printed on
  3+ sites, sites two churches claim), **`dfJudge`** (six areas: Website, Pastor's name, Google & Maps, Facebook & Instagram, YouTube & live
  stream, Reaching out; Current · Needs work · Needs help now; "Not read" / "None found" grey), `dfChurchSite` (a found site is the
  church's only by its own title or address, never a directory, no "II" either way, a phone of the conference), `dfPersonLike` /
  `dfCleanName` / `dfSame` (people's names only, where a visitor looks: home, about, pastor, staff, leaders, contact, visit), `dfMine` (his
  churches: the listing's pastor is his registration's name, or a church of his by name; there the pastor of record is his registration),
  `dfFixes` (the fix for what was found, who, when, free), `dfWordsFor` (the words, ready to paste), `dfActs` (Open on Google Maps · Put the
  church on Google · Frame · Correct it on {directory} · the official listing · Facebook · YouTube Studio), `dfReportHTML` / `dfPdf` (jsPDF),
  "Make it a proposal" (Make the Case, Media & communication). Parts: 1 Your churches (Check again) · 2 Side by side (two or more) · 3 Who
  needs help most · 4 Every church (filters, search, a tap opens it) · 5 How to fix it · 6 The report · What this can and cannot see.
- **Never accuse** (his rule): "no website" only after the listing, its address variants, Google's listing and (with the key) a search, said
  "we could not find" with "Checked: …"; a site that refuses our reader or asks robots.txt not to be read is "Not read"; a template site's
  words inside its scripts are read (Lansdale's service times); a business directory is never a church's site; for another church a pastor
  mismatch is "Site and listing disagree" (either may be stale); Facebook unsearched is "Not linked", never "no Facebook page".
- Tests: `digital-function` (new, 46) and `v60-digital` (new, 44), failing first on v10.59.3 (`v77/logs/ff-v60-digital.log`; the functions did
  not exist). Checked in Chrome with the sample's real findings (`v77/shots60.mjs`, `v77/serve60.mjs`, `v77/to-findings.mjs`): computer 1366,
  phone 390 EN and ES, no sideways scroll, no page errors. Full suite: 160 suites · 10,839 passed · 0 failed (then the tests' pastor names made up, a public repo: the two new suites rerun, 46 and 44). Samples `Terrain-v10.60.0-samples` (Google "Not read yet" in
  them: the key lives only in Netlify).

**v10.59.3 (8 Oct 2026, quick lane) — a way out of a member's Spiritual Gifts page.** The pastor, on his own report opened from the share
link on his own device: *"I noticed there's no way out of your spiritual gifts report … no way to get out of it. It's just stuck there."* On a
member's link the header hides every way into the app on purpose; now it shows one door (`gfMemberDoor`, `gfDoorPaint`, `gfDoorGo`,
`gfRenderDone`, `GF_DONE_VIEW`; the report's actions `done` / `back`): on a device holding the pastor's own registration (`regGet()`: he is
trying the link himself) **← Back to Terrain** ("← Terrain" on a phone's narrow header), in the header (`#gfdoor`, where the main-menu button sits) and at the end of the report
(`#gfback`), which drops the link and reloads into the app (`gfLeaveToTerrain`; tests stub `window.__gfLeave`); on a member's phone **Done**,
once the report is drawn (`#gfdoor`, `#gfdone`), a short thank-you page by first name ("Your result has gone to your pastor." when sent;
"Your report stays on this phone: open this link again whenever you want to read it.") with **See my report again**. Nothing sends, saves or
deletes; the brand link stays hidden; never inside the app, on the sample report or on a confirmer's link. Also in this release: **the three strongest gifts named on the small
wheel** (the pastor, of the results list: *"on the very right circular chart if you can put like teaching and whatever in tiny words that would
look better … just the 3 main ones"*; and the chips already run strongest first, left to right): `gfMiniWheelSVG` draws each of the three
in tiny words in a column right or left of the ring (the side its wedge points to), in its family's colour, a thin line from the wedge's
tip to the name, names on a side kept 8 apart and inside the drawing (viewBox 192 × 80; the row's wheel column 192 px, 150 on a phone); `v57-1-gifts-clean` checks the names and the spacing. **The survey's section chips slide** (the pastor, of the chip bar
on a computer: *"one of them or a couple of them are hidden behind and I don't want them to be necessarily two lines … maybe if you bring
your cursor or you can just swipe and it will scroll left"*; `snWire`, `snArrows`): one line as before; a phone swipes as before; with a
mouse the wheel over the bar slides it sideways (only when chips are off an edge), a drag slides it without opening the chip under the
mouse, and a small arrow (`.sn-arrow`, a `span` with `role=button`, never a `<button>`: the tests count the bar's buttons as its sections)
at an end where chips are off that edge slides a screenful; never on a touch screen (`hover:none`). `v59-3-chips-slide` (new, failing
first on v10.59.2: `v76/ff-v59-3-chips.log`) stands the bar's widths in. And the
`v42-lock` check that failed once on GitHub's slower runner (the lock and his slide arrive as two stream events) waits for both. Tests:
`v59-3-report-door` (new; failing first on v10.59.2: `v76/ff-v59-3.log`). Checked in Chrome (`v76/shots32.mjs`, phone 390): a member's
report, the thank-you page, the pastor's device. Full suite: 158 suites · 10,749 passed · 0 failed. Samples `Terrain-v10.59.3-samples`. Its own PR (PR #29 was merged).

**v10.59.2 (8 Oct 2026, quick lane) — Compare your churches last on the main menu.** The pastor: *"put compare your churches to the very
bottom right instead because it's the weakest one"*. The second row is now Evangelism Planner · Learn from other conferences · Compare your
churches (the tile moved in the page's markup; nothing else changed). Folded into PR #29 (still open). Tests: the eight order checks updated
with his words (hub-alignment, hub-icons, hub-layout, hub-glow, v56-1-hub-simple, v57-churches, v57-1-gifts-clean, v44-integration). Checked
in Chrome (`v76/shots31.mjs`): computer 1366 and phone 390. Full suite: 156 suites · 10,708 passed · 0 failed (the full run 10,705 and three stale checks of the old order and stamps: registration, entitlement-tiers, and vocab.json rebuilt for v44-sabbath-leftovers; rerun: 158). Samples `Terrain-v10.59.2-samples`.

**v10.59.1 (8 Oct 2026, quick lane) — the two new sections glow; the kinds as tabs; the ministries folded by kind.** The pastor, on the
foot of Learn from other conferences: *"with ministries that come to your church maybe put it not in huge blocks … in categories beautiful
categories and you click the categories and they will open up … like HEALTH and it will have AMEN free clinics, Chef Mark Anthony, Nedley
Health … it won't show all the information until you click it … these two sections need to be really important … nice beautiful glowing
sections … make the clickable like money you can ask for, free materials, training, what the church is doing now more appealing as tabs …
just have the top just show the title of it and the categories and when you click it, it will open up all the information"*. Folded into
PR #29 (still open).
- **Both frames glow** (`.cmp-step.cmp-glow`, set by `cmpResFrames`): a tinted ground, a wider lit edge, the number filled with the frame's
  colour, a slow breathing shadow (`cmpGlow`, 6 s; still under reduced motion; none in print): one more exception to "nothing animates on
  its own", at his word.
- **The four kinds as tabs** (`.cmp-rtabs`, `role=tablist`; `CMP_RES_HUE`, `CMP_RES_ICON`): each its own colour and a small line picture
  (a coin, a gift, a cap, a calendar), the count in a pill; the open one lit, its picture filled, a bar under it; four across, two by two
  on a phone with the picture above the words.
- **The ministries folded by kind** (`cmpMinDraw` rewritten; `cmpMinBody`; `CMP.minOpen`, `CMP.minItem`; `CMP_MIN_HUE`, `CMP_MIN_ICON`): a
  line saying how it works, then one closed card per kind (its colour, picture, name and count; two across, one on a phone): **Near you**
  first when any ministry's own words name his conference, union or states (they stay in their own kind too, marked "Near you"), then The
  sanctuary, School choirs and bands, Music groups, Evangelism and speakers, Health, Children and youth, Family, Other. A tap opens the
  kind to the names only (two across), the open card the full width; a tap on a name opens that ministry's details (its standing, what it
  does, who runs it, where it travels, the cost, "Good to know", Website, How to invite them, email and phone), the open one the full
  width. What is open stays open while he is on the page. The caution line and the check date sit under the cards. No "All" filter.
- Tests: `v58-resources` updated to the folded list and the tabs (61; the old checks replaced, with his words), `conferences-view`
  unchanged (110). Checked in Chrome (`v76/shots30.mjs`): computer 1366, phone 390 EN and ES. Full suite: 156 suites · 10,723 passed · 0 failed (the full run 10,707 and one stale check, vocab.json rebuilt for the stamps and v44-sabbath-leftovers rerun: 16).
  Samples `Terrain-v10.59.1-samples`.

**v10.59.0 (8 Oct 2026, full lane) — Terrain lives at terrain.church; each device's saved work moves with it.** The pastor: *"So I have
terrain.church url option … I'm thinking of changing the name"*, *"apps name and url to terrain.church"*, *"Pastor's hub is actually another
URL I bought"*, *"i bought it"*. A browser keeps saved work (the churches, the registration, Spiritual Gifts results, connection-card keys…:
every `terrain-` key in localStorage) under the address it was made at, so terrain.church would open empty: hence the move.
- **The move** (the second script in the head, before the app reads anything; off inside jsdom unless `__trTest`): on **pastorshub.org** the
  page waits unseen (`html.tr-wait`, at most 5 s) until terrain.church shows it is Terrain (its 3×2 picture **`tr-here.png`**, a new file in
  the site's copy command; a parking page's picture or none leaves pastorshub.org as it was), then goes to terrain.church with the same path,
  question and link, carrying every `terrain-` key (not `terrain-moved`) in the address after `#tr-move=` (base64url JSON `{v,at,d}`; the part
  after # never reaches a server; the old link after `&then=`). Once: it notes `terrain-moved` and keeps its own copy; after that only the link
  goes. **`#tr-again`** on pastorshub.org sends the work once more. More than 1.9 MB in the address: it stays and says so (`#tr-big`). On
  **terrain.church** (any other address) the work is taken in before the app runs, the address given back its link at once
  (`history.replaceState`), only from a page that came from pastorshub.org (the referrer; else `#tr-ask` asks first: Bring it / No, thank
  you): a key it already has is kept, an empty one (`[]`, `{}`, `null`, "") filled; the church store (`terrain-churches-v1`) replaced when it
  holds only blank churches, else the churches it lacks added (its open church kept); only `terrain-` keys with text values; `terrain-moved-in`
  notes it. Checked end to end in Chrome with both names served over HTTPS on this Mac (`v76/serve-two.mjs`, `v76/move-e2e.mjs`): the device's
  registration and two churches arrived, an old `#connect=` link landed on the same card, the server never saw the work; with a parking page
  at terrain.church, pastorshub.org stayed as it was.
- **The address and the name in the page:** `CN_SITE` = `https://terrain.church` (every new connection card and its QR code), the short
  Spiritual Gifts link on slides, "Made with Terrain · terrain.church" on the PDFs, the handouts' site line; the header's "Pastors Hub" is
  **Main menu** / **Menú principal**, the main menu's small heading and the foot say **terrain.church**. pastorshub.org's links (printed
  cards, gifts links, presentations) still work: the move takes them to the same place.
- **His side (not in the repo):** Netlify → Domain management: terrain.church added with Netlify DNS, its four name servers set at Porkbun;
  Firebase `terrain-live` → Authentication → Authorized domains: terrain.church. **After this release is live and checked:** set terrain.church
  as the **primary domain** (then Netlify's `URL`, which gifts.mjs and present.mjs use for their links, is terrain.church; if `SITE_URL` is
  set in Netlify, change it to `https://terrain.church`). **Keep pastorshub.org renewed and serving the site (never a server redirect: the
  move runs in its page).** Stripe's webhook may stay at pastorshub.org (it keeps answering there). Checkout's return pages follow the page's
  own address (account.mjs `siteOf`).
- Tests: `v59-move` (new, 37; failing first on v10.58.0: `v76/ff-v59-move.log`). Full suite: 156 suites · 10,701 passed · 0 failed (the full run 10,690 and 11 stale checks of the old address and name, updated with notes and rerun: v43-ongoing-golden and v45-survey say the handouts' site back as the golden files', connect-client, hub-layout, v45-pdf; and vocab.json rebuilt for the stamps). Samples `Terrain-v10.59.0-samples`.

**v10.58.0 (7 Oct 2026) — Resources for your church, Ministries that come to your church, and every drop-down redrawn.** Folded into
PR #29 with v10.57.1 (his rule: an open PR takes the next work). The pastor: *"did you put the box or section where I asked you to put all
the different resources and grants … a grant I can request from the union or from the NAD or from the GC … money opportunities support from
all those areas and put it into one concentrated area … see if there's anything a church would like to do and maybe … apply for and get
financial support or resources free"*; *"and maybe even … recognized and in good standing ministries that travel and will come to your
church like choirs from academies … Speakers … the sanctuary … it will show their contact and how to get a hold of them … across the
conferences across the NAD across the United States"*; *"these could go at the bottom of the compare conferences page"*; and, with a
picture of the conference list open, *"go through all the drop downs and make the drop-down, more beautiful and more aesthetically
appealing"*.
- **The data** (`tools/conferences/resources.mjs` → `conferences/resources.json`, built by `buildAll` and hashed into the index's `v`;
  README there): from `initiatives.json` and the new `src/funding.json` (22 grants, loans and free helps found for this box, each quote
  checked on its official page: the ACS Seed Grant (75% of equipment, up to $10,000; next window 26 Oct 2026), the ACS thrift-store loan,
  NAD church revitalization funding, Versacare's grants, ASI's projects offering, four unions' revolving funds (loans, said so), Upper
  Columbia's Serve One More, ARM's safety resources, free wills, grant-writing help…; left out: two scholarships for one member and two
  that initiatives.json has; records `v75/funding-research.json` (its `dropped` list), `to-funding.mjs`, `urlcheck2.mjs`: 36 of 36 links open)
  the items a local church can use, by kind (funding →
  money, resource → free, training, current or coming up → now), each with up to three links; each conference's evangelism help from
  `registry/*.json` (share, cap, deadline, how to ask, up to four conditions); and `src/ministries.json`: 67 ministries checked on their
  own pages and on a church body that lists them (25 school choirs and bands, 14 evangelism and speakers, 7 other, 6 children and youth,
  5 music groups, 5 health, 4 family, 1 life-size sanctuary; 40 church entities, 14 listed by a church body, 13 ASI members), their own
  site, invite page, email and phone (a word number dialled on the keypad, an extension after a pause), cost and a practical note;
  no staff member's own email, no person's name in a note. Every link https or the build stops. Research records:
  `~/Ministry Work/Terrain-work/v75/ministries-research.json` (and its `unverified` leads), `to-src.mjs` (the notes read by hand),
  `urlcheck.mjs` (157 of 159 links open to a script; Pathway to Paradise's two refuse scripts and open in a browser).
- **The page** (block "v10.58.0 — Resources for your church" before `cmpCaveats`): under the title a button, **Resources for your church ↓**
  (`[data-cmp-resgo]`). At the foot, before How to read this: **14 Resources for your church** (`cmpResFrames`, `cmpRes`, `cmpResDraw`,
  `cmpResItems`, `cmpHelpCard`, `cmpResCard`; `CMP.resTab`): four kinds with counts (Money you can ask for · Free materials · Training ·
  What the church is doing now), his conference's evangelism help first and the width of the box, then his conference's, his union's,
  the NAD's and the world church's (a coloured level on each, `data-lv`; the body's own name when a supporting body runs it: Adventist
  Community Services, Versacare, ASI), "Show all" past 12, "confirm on the linked page before you apply"; **15
  Ministries that come to your church** (`cmpMinDraw`, `cmpMinCard`, `cmpMinTier`; `CMP.minCat`): the kinds with counts, a line to ask
  the conference first and agree in writing, the ones whose own words name his conference, union or states first ("Near you"), each with
  its kind, its standing (a link to where it is shown), who runs it, where it travels, cost, "Good to know", Website, How to invite them,
  and its email and phone as mailto:/tel: (`CMP_EMAIL`, digits only). Two across, an odd last card the full width; one across under
  720 px. No conference chosen: the NAD's and the world church's, numbered 2 and 3. Spanish labels; the published words stay English,
  said once.
- **Every drop-down** (block "v10.58.0 — every drop-down" before `boot`; `TS_SEL`, `tsSelOn`, `tsSelEnhance`, `tsSelOpen`, `tsSelPick`,
  `tsSelPlace`, `tsSelClose`, `tsSelHook`, `tsSelSync`): the page's own `<select>` stays, unseen (`.ts-native`, tabindex -1), with its
  value, options and change events; a button before it (`.ts-sel`, its words by CSS from `data-v`, its name in `aria-label`) opens a list
  (`#ts-pop`, a popover where the browser has them, inside an open dialog when there is one): optgroups as headings, a tick on the choice,
  42 px rows, a search box past 16 options (accents and case folded), the keyboard as a list box (arrows, Home/End, PageUp/Down, Enter,
  Space, Escape, Tab, a letter), a sheet from the bottom up to 600 px. A pick sets the select and fires input and change once. A select
  drawn later is dressed by one MutationObserver; a value set by code shows at once (the select's own `value`, `selectedIndex` and an
  option's `selected` setters tell the button); `disabled` and `hidden` follow. `multiple` and `data-native` are left alone. Off inside
  jsdom (no layout): `v58-dropdowns` turns it on.
- Tests: `v58-resources` (new, 53) and `v58-dropdowns` (new, 45), both failing first on v10.57.1 (`v75/ff-v58-*.log`); updated with
  comments: conferences-view (the frames 14 and 15, resources.json fetched, a ministry's mailto:/tel: links, no conference chosen).
  Checked in Chrome (`v75/shots27.mjs`, `v75/serve58.mjs`): computer 1366, phone 390 EN and ES. Full suite: 155 suites · 10,664 passed · 0 failed.
  Samples `Terrain-v10.58.0-samples`.

**v10.57.1 (7 Oct 2026) — Spiritual Gifts' main page without the clutter; the main menu's second row reordered.** The pastor, with
screenshots of "See the results" and "Across the congregation": *"you don't need what that check for new results that should just populate
whenever someone finishes … We don't need across the church button … instead of having Open And delete I would prefer having that circular
graph to the right and smaller … between the name and Open And delete … the most highest gift … three … right in the middle … we don't
need the sample report anymore because if you push open all those are sample reports … in the fill positions … it should just show across
the congregation … it will just continue to populate … take it myself doesn't need to be there results tab doesn't need to be there …
across the church button doesn't need to be there either … we need to clear out the clutter"*; then *"compare your churches on the bottom
left … EVANGELISM planner … bottom middle … learn from other conferences … on the right and underneath … there are resources available …
for your church and find resources"*; and of the conferences page, *"what is every number has a source does that have to be there?"*
- **Results come in by themselves** (`gfPollStart` / `gfPollTick` / `gfPollStop`, `GF_POLL_MS` 90 s): when the main page opens (unless asked
  within 30 s), then every 90 s while it is on screen and the tab is visible, and when the tab comes back; only for a church with a link;
  the time is set before each ask, so the redraw a new result brings never asks again at once; a redraw keeps the part he is reading where
  it was (`gfKeepPlace`); never on a member's page (`gfPollOn`). No "Check for new results" (`#gfpull` gone).
- **Each result one row, one button** (`.gfrow2`, `data-gf-open`, `gfOpenRow`): the name and church · date; in the middle the three
  strongest gifts (`gfProfile(...).ranked`, short names `gfShort`) in their families' colours (`.gftg`, `GF_FAM_VAR`); on the right a small
  gift wheel (`gfMiniWheelSVG`: the report's wheel in miniature, 64 px, 56 on a phone, the three strongest in full colour, a picture
  only). A tap opens the report with "← Back to all results" above it; Delete is the report's own (`#gfpdel`, two taps). No Open or Delete
  on the list.
- **No sample report button** (`#gfsample` gone; `GF_VIEW='sample'` still draws it, nothing links there now); **one door in step 1**
  (Share it with your members; no "Take it yourself", the way itself still works for a restored page); **no tabs** anywhere
  (`gfChurchNav` is now one "← Back to Spiritual Gifts", on the share page and the Sabbath slides).
- **Step 3, Fill the positions, holds Across the congregation** (`gfChurchHTML`: the counts, your congregation against your
  neighborhood, strong in, present but untested, missing, who could staff what), always open, redrawn with the page; then Who to ask and
  the Volunteers fold. No Print button, no "Using this with the rest of Terrain". `GF_VIEW='church'` lands on the main page.
- **The main menu:** Community Survey · Spiritual Gifts · Make the Case / Compare your churches · Evangelism Planner · Learn from other
  conferences; the conferences tile says "Ideas and resources from other conferences, for your church." and **Find resources** (ES "Ideas y
  recursos de otras asociaciones, para su iglesia." / "Buscar recursos"). The tool keeps its name.
- **Learn from other conferences:** no "Every number has a source" pill (`CMP_UI.sourced` gone).
- Tests: `v57-1-gifts-clean` (new, 34; failing first on v10.57.0: `v75/ff-v57-1-gifts-clean.log`, 12 failed); updated with comments:
  gifts-engine, gifts-journeys, gifts-shortlink (the page's own sync for the button), gifts-report, gifts-review-copy (a row opens the
  report; its own Delete), gifts-landing (one door), gifts-sample (the sample's own view), no-ai-words, v56-2-church-and-gifts-demo,
  email-off, the hub suites, entitlement-tiers, registration, conferences-view, v44-integration, v56-1-hub-simple, v57-churches (the order;
  the stamps "agree"), connect-client (27 `memberLink()` guard sites). Checked in Chrome (`v75/shots26.mjs`, `v75/serve571.mjs`): computer
  1366 and phone 390, no sideways scroll, no page errors. Full suite: 153 suites · 10,564 passed · 0 failed. Samples `Terrain-v10.57.1-samples`.

**v10.57.0 (7 Oct 2026, full lane) — your churches: switch between them, and compare them.** The pastor: *"some pastors have multiple
churches where they … need to have them saved so they can click a button and say which church so they click one church. It'll show them
everything for that CHURCH … Also, maybe we could also have a comparison between churches … kinda like how conferences compare each other
but when they put the information for all the churches say three churches, they can compare it and see … the differences."* Design
`~/Ministry Work/Terrain-work/v74/DESIGN-CHURCHES.md`. Folded into PR #28 with v10.56.2 (his rule: an open PR takes the next work).
- **The churches were already kept apart** (`uStore().churches`, a new address surveyed is a new church: `uEnsureChurch`; `uSwitch`); what
  was missing was a way to see and switch (the old `#churchbar` is drawn into nothing) and any comparison.
- **The chip** in the header, before his name (`chChipHTML`, `#chbtn`; painted by `showWho` and again by `uChrome` → `chChipPaint`): the
  church icon, the open church's name (`chName`: "Your church"'s name, else the registration's while there is one church, else the address's
  first part), the count when there are two or more, ▾. Never on a member's page or before registration; none until a church has an
  address, a name of its own or "Your church" saved (`chList`). On a phone the header row shrinks and the names end in "…".
- **Its sheet** (`#ch-sheet`, the idea sheet's frame; `chSheetOpen` / `chSheetDraw` / `chSheetClose`, `CH_ST`): every church (name, town,
  "Open now"), a tap switches (`uSwitch`: its survey, or Spiritual Gifts / the Planner as before; the open church tapped from the
  main menu or the comparison opens its survey); **Rename** in place (the name is text,
  never markup); **Compare your churches** (two or more; first, the main button); **+ Add a church** (`homeChange`: the survey's address
  box; the next address mapped is a church of its own). Removing a church is not offered (data loss); Clear all stays per church.
- **The snapshot** (`chSnapSave`, from `render()` after `nsDraw`): each time a church's survey draws, its figures are kept with it,
  `uChurch().snap = {v:1, at, tract, town, county, figs:{key:[tract,town,county]}, needs:[top 5 titles], lang}` for `CH_SNAP_KEYS`
  (population, poverty, children, 65 and over, no car, born abroad, limited English, renters, uninsured, median income); a few hundred
  bytes, no address. Never on a member's page. So the comparison asks the Census nothing.
- **Compare your churches**, the sixth tool on the main menu (3 + 3; `TOOLS.churches`, standalone, panel `#chc`, `FEATURES.churches`
  full; green `#A8E28A`, its own ink and glow like the others): `chcOpen` → `chcRender`. Each church a column, in his order; five framed
  parts in their colours: **What stands out** (`chStandOut`: plain sentences, the largest differences first — a share at least 5 points
  apart and half again as large, volunteers or leaders twice as many, who has Spiritual Gifts results; never a ranking or a score),
  **The neighborhoods** (the snapshot's figures with bars, the top three needs; a church never surveyed: "Open its survey once…" and a
  button that opens it), **The churches** ("Your church": members, attending, adults, volunteers, leaders, hours, rooms, skills, free
  times), **Spiritual Gifts** ("24 of 135", the strongest gifts once enough are in), **The plans** (ministries in the plan, proposals
  decided). Each church's figures are read by the tools' own functions with the app pointed at it for a moment (`chWith`: `capMerged`,
  `gfReadiness`, `uSelected`; nothing saved, the open church unchanged). Counts only, never a member's name. A row no church has a figure
  for is left out; the columns line up from part to part (`table-layout:fixed`); on a phone each row's label sits over the churches.
  One church: "Add a second church to compare". Spanish throughout (`CH_T`, `chT`; the tile through `ES`).
- Tests: `v57-churches` (new, 55; failing first on v10.56.2: `v74/ff-v57-churches.log`, 12 failed); updated with comments: hub-glow,
  hub-icons, hub-alignment, hub-layout, hub-copy-and-quote, header-nav-collision, entitlement-tiers, v44-integration, v56-1-hub-simple
  (six tiles), registration (Change found by its id; the Spanish tile), connect-client (26 `memberLink()` guard sites). Checked in Chrome
  (`v74/shots25.mjs`, served by `v74/serve57.mjs`): computer 1366, phone 390 EN and ES, no sideways scroll, no page errors. Full suite:
  152 suites · 10,531 passed · 0 failed (the full run 10,530; then the open church tapped from the main menu opens its survey, and `v57-churches` was rerun alone with that check: 55). Samples `Terrain-v10.57.0-samples` (the second church's figures made up for the sample).

**v10.56.2 (7 Oct 2026, quick lane) — "Your church" ends on its summary; a demo of Spiritual Gifts; every way into Spiritual Gifts opens
its main page, in three coloured steps.** The pastor: *"[the summary box] should be at the bottom as like the results of filling it in it
shouldn't jump to the top … when I finished it jumped to the top, which is very jolting … it should just scroll to the right and be one full
page that shows all the information"*; *"it would be good to have a demo spiritual gifts. It'll say test a tester … so when I am or someone
else is showing them the app … I don't have to go through the whole thing"*; *"so that the demo CHURCH can also be connected with the demo
spiritual gift … the sample report shouldn't just be there … if you click complete a demo … then the sample report will show"*; *"if there's
a button that points to spiritual gifts, just send the person to the main page … a three invite your members see the results and then one
more step like fill the position and make those steps like maybe different colors"*.
- **"Your church"**: the summary (`capSummaryHTML`) is the slider's fourth page, **At a glance** (`U_SUM`, `#u-sumbody`, `.u-sumpanel`; the
  track 400%, a panel a quarter); the box above the form (`#capsumslot`) is gone. Save and Demo slide the card to it (`capToSummary`, via
  `CAP_SHOW`, the slider's own `show`) and **never move the page** (`capShowSaved` is no longer called by them). A church already saved
  opens on its summary (`U_STEP_I` starts null); Save sits on Skills; on At a glance only Back.
- **The demo of Spiritual Gifts** (`GF_DEMO_PEOPLE`, `gfDemoSet`, `gfDemoFill`, `gfDemoClear`, `gfDemoOn`, `gfDemoRedraw`): 24 sample members of
  this church, each "(sample)", the first the sample report's own (Alex Rivera, `GF_SAMPLE`'s answers), stored as results are (the roster,
  no server id, memberId `demo-NN`), so the counts, Across the church, the slides and "Who to ask" read them as real (24 of the demo
  church's 46 adults: `gfReadiness` "half"). **Fill in demo results** / **Clear demo results**: in the survey's Spiritual Gifts line and on
  the results card. Filling either demo fills the other when it is empty; **Clear all** takes the demo results out too; a real member's
  result is never touched. **See a sample report** shows only while the demo is in.
- **Spiritual Gifts' main page** (`gfOpenLanding`): every button from another tool opens it at its top (Send the Spiritual Gifts survey,
  Review members, the Proposal page's reminder, Who to ask's invite, the Gifts first card); inside the tool the invitation (`gfInviteChurch`)
  is unchanged. Three steps (`GF_STEP_K`: Invite your members pink, See the results mint, **Fill the positions** gold), each part's number in
  its colour; step 3 (`#gf-positions`): who fits where, Across the church, Who to ask (Make the Case), and the Volunteers fold.
- Tests: `v56-2-church-and-gifts-demo` (new, 27; failing first on v10.56.1: `v73/ff-v56-2-church-and-gifts-demo.log`); updated with
  comments: profile-slider, scroll-to-church, church-summary-box, v45-profile-move, v47-clean, v55-1-church-glow, v55-proposal-clean,
  gifts-sample, gifts-first-ui, no-ai-words (it fills the demo before opening the sample report). Full suite: 151 suites · 10,476
  passed · 0 failed (no-ai-words and v45-profile-move rerun alone after test-only fixes: the first needed the demo, the second now
  waits for the slide to At a glance instead of a fixed 120 ms, which failed once under the full run's load). Samples
  `Terrain-v10.56.2-samples` (`v73/shots24.mjs`).

**v10.56.1 (7 Oct 2026, quick lane) — the main menu, very simple.** The pastor, with a screenshot of the hub: *"I just want this page to
be very simple. The 1234 is nice but … it doesn't look good there. I'd say the community survey should just be right under the quote from
Ellen White … erase the gifts first nobody has taken it yet that whole section … under welcome to terrain just something that says your
journey begins … underneath the icons there can be an explanation of … what this app actually is for"*. The hub is now: Welcome to
Terrain, "Your journey begins here. Choose a tool to begin.", the Ellen White quote and its rule, the five tools, and **What Terrain is
for** (`#hubabout`: one paragraph and "Neighbors are neighbors, never targets: every tool points to Christ.", EN + ES through `ES`). No
"Your path" (`#hubpath`) and no "Gifts first" card (`#hubgifts`) on the hub: `hubPath()` and `gfFirstHub()` find no box and draw nothing;
their code stays (the gifts card is still drawn elsewhere; `hubPathSteps` still counts). Tests: `v56-1-hub-simple` (new, 10; failing first
on v10.56.0: `v73/ff-v56-1-hub-simple.log`); v43-path and gifts-first-ui put the two boxes back on the hub to keep testing their code (a
comment says so); hub-copy-and-quote, hub-alignment, hub-layout and v43-average-church updated with comments. Full suite: 150 suites ·
10,444 passed · 0 failed. Samples `Terrain-v10.56.1-samples` (`v73/shots23.mjs`).

**v10.56.0 (6 Oct 2026) — Claude in Make the Case: a group's ideas, and the proposal's words.** The pastor, after the needs and the
work for each need became Claude's: *"And this also carries into make the case right and the proposal creation because [it] shouldn't be
Claude. Also work on that as well."* Design `~/Downloads/Terrain-work/v73/DESIGN-CASE-CLAUDE.md`. Full lane. Folded into PR #26 with
v10.55.1 (his rule: an open PR takes the next work).
- **Who:** the same lock as the needs list and the ideas (server `ANTHROPIC_API_KEY` + `TERRAIN_AI_PASS`; the device unlocked with
  `?ideas=`); `IDEAS_DAY_MAX` for the group studies, `CASE_DAY_MAX` for the words. Everyone else sees Make the Case as before. Never the
  sample, never a member's page.
- **Part A, step 2's ideas for a group** (block after `nsClPick`: `CASE_GI`, `cgiKey`, `cgiInput`, `cgiAccept`, `cgiDraw`, `cgiAuto`,
  `cgiStart`, `cgiPick`): with a group chosen, the section on screen (For God's people / For our community) studies by itself once a page
  load (the other when he switches to it); `libAiDraw` draws the study's line in the section's head instead of the quick "More ideas"
  button ("Studying what works for {group}… a minute or two." → "Written for {group} on {date}" + Generate new ideas, or "New ideas
  could not be made just now." + Try again). Sent: the place and figures (`nsAiInput`), the group (id, name, side, up to three of its
  themes), the tags, the group's listed ideas (never repeated). Twelve back, four a size, kept where "More ideas" kept its own
  (`uChurch().fresh['group:<id>:<side>']`, with `study`), so `libDrawList` draws them first; a new study replaces the last; each card
  shows its own "why" and "Seen working" (`libCardHTML`); "Choose this" on one is a pick (`libCase` → `cgiPick` → ideas-pick). In-reach
  ideas meet members at church (no "waits at the church building") and their "why" carries no number.
- **Part B, the proposal's words** (block before `caseDraw3`: `CASE_WD`, `cwLines`, `cwSig`, `cwNames`, `cwRedact`/`cwRestore`,
  `cwInput`, `cwOn`, `cwView`, `cwAccept`, `cwAuto`, `cwStart`, `cwRedraw`): when step 3 has slides (Make the Case or the Proposal
  page), by itself once a page load per ministry, group and language: the group, the idea, the goal, the town and state, and every
  slide's words with the church's, the pastor's and the coordinator's names as `{church}` / `{pastor}` / `{coordinator}`. Back:
  headlines (only for slides whose headline he may reword), what to say slide by slide (step 3's "What to say", under the app's rows),
  and the questions (step 3's "Questions", in place of the app's). Kept in `uChurch().caseWords[caseEditKey]` (the last 40) with a
  fingerprint of every slide read (`cwSig`). **`CASE_ST.app`** is the app's deck, **`CASE_ST.base`** = `cwOn(app)` (Claude's headlines),
  **`CASE_ST.deck`** = his edits on top; the same at every rebuild (the timing, the goal, `caseDecPush`'s rooms, the yes slide).
  A headline is used only when its slide still says what Claude read, never with more lines than the app's (`caseWrapN` at
  `CASE_FIT.head.cpl`), within `caseFieldMax`, and every number in it on the slides now; else the app's. The line under step 3's
  heading: "Writing the words for {group}… about a minute." → "Words written for {group} on {date}" + Write them again → "Some slides
  changed since the words were written." + Write them again (never by itself: a changed slide costs a study only on his tap). The
  Proposal to vote on and the handout keep the app's formal words.
- **The servers:** advise.mjs **advise-2.7** (mode `ideas` takes `group` instead of `need`, the target `g-<group>-<in|out>`; modes
  `case` / `case-status`; `LIB_THEMES` now all 57 of `themes.json`: the 15 of v10.41 were missing, so a need naming one was refused;
  `quotesScripture` exported); **advise-ideas.mjs ideas-1.1** (the group's prompt; a need's prompt byte for byte unchanged);
  **advise-case.mjs case-1.0** (one request, no web, `record_words`, `cleanWords`: a headline only for an editable slide and no longer
  than the slide's by more than two words, every number in the input's words, names only the placeholders the input used, no Scripture
  quoted, no markup, web address, emoji, "AI" or "targets"; at least three of one kind or no result); **needs-sweep-1.2**.
- Verify after deploy: `/.netlify/functions/advise` → `"fn":"advise-2.7"`, `"ideasFn":"ideas-1.1"`, `"case":true`, `"caseFn":"case-1.0"`.
  **Never run against the real service** (every test stubs it); watch the first real studies (each job record keeps its tokens).
- Tests: `case-claude-function` (new, 73) and `v56-case-claude` (new, 40), both failing first on v10.55.1 (`v73/ff-*.log`); updated with
  comments: advise-function, advise-topic, advise-prices, needs-function, ideas-function (advise-2.7, ideas-1.1), connect-client (23
  `memberLink()` guard sites). Full suite: 149 suites · 10,434 passed · 0 failed. Samples (a MADE-UP answer, to show the layout):
  `Terrain-v10.56.0-samples` (`v73/shots22.mjs`, served by `v73/serve56.mjs`).

**v10.55.0 (6 Oct 2026) — Claude writes the work for each need.** The pastor, asked whether Claude now makes the Light / Moderate / Heavy
lift ideas: *"a lot of the ideas are gonna all be the same … because it's coming from the library … bring in some even better ideas …
current fresh ideas things that are actually working … in line with our denomination seventh day Adventists, but we could still go out of
the box … we need a deeper thinker because if Claude is generating the community needs then it also needs to generate the work to meet those
needs"*; and *"the great ideas … selected we should consider … to put them in the library … that way it doesn't have to generate them all
the time"*. Design `~/Downloads/Terrain-work/v72/DESIGN-IDEAS.md`.
- **Who:** the same lock as the needs list (server `ANTHROPIC_API_KEY` + `TERRAIN_AI_PASS`, `IDEAS_DAY_MAX` not 0; device unlocked,
  `?ideas=`). Everyone else sees the library's columns exactly as before. (Release 2 of the paid version moves it to the plan.)
- **The page** (block after `nsAiStart`: `NS_CL`, `nsClKey`, `nsClRaw`, `nsClView`, `nsClList`, `nsClThemes`, `nsClInput`, `nsClOk`,
  `nsClAccept`, `nsClStatusHTML`, `nsClAuto`, `nsClStart`, `nsClPick`): opening a need (or its ideas) asks advise.mjs (mode `ideas`) with
  the needs list's place and figures (`nsAiInput`), the need (id, title, category, its line, up to three library themes: `nsClThemes`),
  the census tags that fire, and the library's own list for it (`nsIdeasLib`: id, name, lift; never written again). **Never the church, its
  address or the pastor.** While it studies (a minute or two) a line above the columns ("Studying what works for this need in {town}… a
  minute or two.") and the library's columns; then Claude's: **six a lift** (`nsIdeasFor` → `nsClList`: the library ideas it kept first, then
  its own; four a lift at first, then his *"there should probably be a few more ideas"*), the line "Written for {town} on {date}" + **Generate new ideas** (fresh), or "New ideas could not be made just now." + Try again.
  Each idea is in the library's shape with an id `cl-<14 hex>` (`nsView` knows them; `nsCad` reads their `cad`), its own `why` (the sheet's
  "Why here", else the need's line) and **Seen working** (links, opened apart). Checked again here (`nsClOk`: every text, every number in
  why, every link, and `libToCatalog` must take it); a set with fewer than nine ideas, or a lift with fewer than three, is not used. Kept with the
  church (`uChurch().needIdeas[place|lang|need]`, the last 40). "Create a proposal" saves it like a library idea (`libSave`), so Make the Case
  takes it; that and the One-page PDF are a **pick** (`nsClPick` → `ideas-pick`).
- **The server:** advise.mjs **advise-2.6** (modes `ideas`, `ideas-status`, `ideas-pick`; `placeInput` shared with the needs list; the
  library's checker `libCheckIdea` and its lists exported) and **advise-ideas.mjs** (ideas-1.0, background): one request with web search
  (5) and web fetch (3), the strict tool `record_ideas` (18 ideas, six a size; up to three library ideas kept by id), `cleanIdeas`: every new
  idea through `libCheckIdea` (lengths, sizes and their numbers, children, the Sabbath guideline, Adventist food, no raffles, no quoted
  Scripture, the outsider test) and this file's own (no markup, web address, emoji or "AI"); "why" numbers from the figures only; "seen"
  links only the search's own. Store `terrain-ideas`: jobs `j/`, kept sets `i/<sha(place|need|title|figures)>/<lang>` (60 days), counters,
  and **the pool `p/<need>/<id>`**: a picked idea copied from the server's own set (never words from the page), counted once a device a day,
  its picks and dates. The pool's names go to the next study for that need as "do not repeat". needs-sweep.mjs is **needs-sweep-1.1**
  (sweeps both stores; never the pool). Limits: 20 a device a UTC day, 30 a registration, 15 an address an hour, `IDEAS_DAY_MAX` (150).
- **The pool into the library (his "put them in the library"):** not automatic. Monthly, like the conference calendars: read `p/` (Netlify
  → Blobs → `terrain-ideas`), make each picked idea general (no town names), give it Spanish, run `tools/ideas-src` validation, add it to a
  theme and to `needs.json`, one pull request. The index is at 0.94 of its 1,000 KB limit: slim it with the first batch.
- **Never run against the real service** (every test stubs it). Watch the first real studies (time, searches, how many ideas pass; the job
  record keeps the counts and the first twelve rejection reasons).
- Verify after deploy: `/.netlify/functions/advise` → `"fn":"advise-2.6"`, `"ideas":true`, `"ideasFn":"ideas-1.0"`.
- Tests: `ideas-function` (new, 56) and `v55-ideas-claude` (new, 29), both failing first on v10.54.2 (`v72/ff-*.log`); updated with comments:
  advise-function, advise-prices, advise-topic, needs-function (advise-2.6), connect-client (19 `memberLink()` guard sites). Full suite:
  145 suites · 10,284 passed · 0 failed. Samples (a
  MADE-UP answer, to show the layout): `~/Downloads/Terrain-v10.55.0-samples/` (`v72/shots17.mjs`, `v72/sample-ideas.json`).

**v10.55.1 (6 Oct 2026) — the Proposal page cleaner; "Your church" back in the survey, before the needs; Spiritual Gifts only
gifts.** The pastor, on the Proposal page: *"I click CHURCH board it jumps down … doesn't have to … you're already choosing light lift moderate
lift heavy lift we don't have to put it again … what would you like this to accomplish? We don't need that either … short by 10 volunteers …
because the spiritual gifts and information hasn't been put in yet, right"*; then *"maybe there can be a button under the proposal box before
who are you proposing to just to remind … the people when they see spiritual gifts they're not gonna know that that's where you put in the
information for your church … right after the community resources maybe a section because that's gonna come right before the community
needs … a very clear section that allows the Pastor to fill out that part … a button that will … send him to the spiritual gifts section …
it's best to plan the proposal after the spiritual gifts results come in"*; and *"you can remove the … fill-in information in the spiritual
gifts … that's all it's gonna be about just spiritual gifts"*.
- **The Proposal page** (from a need, `casePropMode()`): choosing who it is for no longer scrolls (Make the Case on its own still brings
  step 2 into view); no Size row and no goal box (both stay in Make the Case on its own; the slides keep the suggested goal); under the
  proposal card, before step 1, `caseReadyNudgeHTML`: "Fill in your church first…" + **Fill in Your church** (when empty, `gfChurchEmpty`)
  and "A proposal is stronger with your members' Spiritual Gifts results…" + **Send the Spiritual Gifts survey** (`gfInviteChurch`, while
  `gfReadiness().state` is none, low or unknown below `CASE_GIFTS_MIN`). Step 3's "Still to settle" is one line and a button while the
  church is empty (`.cs-fillchurch`), never a list of shortfalls.
- **"Your church" in the survey** (`uChurchSecHTML`, `#u-church`, between Community resources and the needs; full tier only): its line
  ("Fill this in before you choose a ministry below…"), the church card (`gfChurchCardHTML`: the same three-step form, open while empty,
  "People, rooms and skills"), and the Spiritual Gifts line (`uGiftsNoteInner`: send the survey first, the count, **Send the Spiritual Gifts
  survey**). One live card: `render()` lifts it out and puts it back (what he typed survives a redraw, as the needs node does);
  `gfChurchHome` places it; `openTool('survey')` brings it home. Every way to the church form (`gfChurchOpen` → `uChurchGo`) leads to the
  survey's section (no survey yet: the survey, its address first). No Gifts-first card inside the form any more.
- **"Your church" stands out** (same release, his next message: *"this section needs to be glowing or pulsating … slow pulsate and
  glowing … right now it just looks like blended into all the other stuff … all green mint color … a colored [line] go around the edge
  all the way around like it's moving … and also the spiritual gifts should be a very important button"*): the section is a framed
  panel (4 px edge, a faint violet ground); while something is left to do (`uChurchTodo`: the church empty, or Spiritual Gifts results
  below the Proposal page's rule) it says **Start here** (`.u-chstart`) and three gold bands chase round its violet edge
  (`@property --uca`, `ucSpin` 9 s a turn) while the frame breathes (`ucGlow` 6 s); once both are done the frame stays, still.
  `uChurchSecMark` (from `gfFirstRefresh`, so after a save or new results) follows without drawing the survey again. Reduced motion:
  still, a steady glow; print: a plain line. **Send the Spiritual Gifts survey** is a solid violet button (`.btn.u-gfgo`), there and in
  the Proposal page's reminder.
- **The Spiritual Gifts landing**: two steps (Invite your members → See the results), no church card. Old lines that said "on the Spiritual
  Gifts page" for the church's information now say "in the Community Survey".
- Tests: `v55-proposal-clean` (new, 16; failing first on v10.55.0's first commit: `v72/ff-v55-proposal-clean.log`); `v45-profile-move`
  rewritten for the new home (43); `v55-1-church-glow` (new, 18; failing first on 77f44ef: `v73/ff-v55-1-church-glow.log`; the motion
  itself checked in Chrome, `v73/shots20.mjs`: the angle 48° → 172° in 3 s, computer and phone, both themes); updated with comments:
  v52-lift, v47-clean, gifts-first-ui, v42-core, v45-1-survey, v45-handoff, v45-needs-ui, v45-review, connect-client (20 `memberLink()`
  guard sites). Full suite: 147 suites · 10,321 passed · 0 failed. Samples `~/Downloads/Terrain-v10.55.1-samples/`.

**v10.54.2 (6 Oct 2026, quick lane) — the member's report ends simply: how to get involved, sent by itself.** The pastor, of the end of a
member's Spiritual Gifts report: *"the first 90 days, I don't know what that is. The main thing is just a very simple steps on how to get
involved … pray about how much you can commit to serving the church … go to your pastor go to a church leader ask to serve in … that
specific area of your strength … get integrated into … the lifeblood of the church and then assess … Don't wait for a ministry [leader] to
follow up … do we really need your skills and availability … and send your results to the Pastor doesn't need to be there cause … it's
gonna go to the pastor anyway"*.
- **How to get involved** (`M.ninety`, was "Your first ninety days"; title "Cómo involucrarse"): "Don't wait to be asked: you make the first
  move." and four steps, four across (two on a tablet, one on a phone; the PDF divides its width by the steps): 1 Pray about it (how much
  time to commit, where God is leading), 2 Talk to your pastor (set up a time, or with whoever leads the church's matching ministry; bring
  the report; ask to serve where the gifts are strongest: the top neighbourhood role, the church's ministry, a ministry, else the gift),
  3 Start serving (beside someone who already does it), 4 Look back (after a few months: keep going, change roles, or step back). Under 18:
  a parent or guardian, a youth leader, and who keeps the answers for a year (moved here from "What happens next").
- **No "What happens next" on the member's own copy** (`M.next` empty; the section is drawn only when it has lines): no "A ministry leader
  will follow up". The pastor's copy keeps its two lines.
- **No skills-and-availability form for members** (the first page's optional fold and the report's form, `uMemberFormMount` /
  `uMemberResultMount`, are gone; the consent says "your answers and your name"). A result sent before keeps what it carried; the pastor
  records a member's skills and times in Review members (`uEditMember`), and his own "Your church" counts come first in `capMerged` anyway.
- **The result goes to the pastor by itself** when the report opens (`gfSendNow`, `GF_AUTO_TRIED`, `GFS.autoSig`): the first page already
  tells the member their answers go to the person who sent the link. "Sending to your pastor…", then "Sent to your pastor" (Delete stays).
  Once a page load for the same answers; never again by itself for answers already sent (a member's or a pastor's delete leaves the button);
  Start again with new answers sends once more. Not sent (no connection): the button and v10.50.0's sentence.
- Tests: `v54-2-get-involved` (new, 25; failing first on v10.54.1: `v71/ff-v54-2.log`); updated with comments: gifts-report (four steps),
  gifts-sample and gifts-pdf (the headings), email-off, gifts-engine, gifts-shortlink, gifts-journeys and gifts-pdf (the result goes by itself;
  "Save details" retired), gifts-review-copy (step 2's quoted ministry). Full suite: 143 suites · 10,199 passed · 0 failed. Samples
  `~/Downloads/Terrain-v10.54.2-samples/` (`v71/shots16.mjs`).

**v10.54.1 (6 Oct 2026, quick lane) — each lift its own colour.** The pastor, of the survey's three columns of ministry ideas: *"Can
the light lift moderate lift heavy lift be maybe slightly different colors"*. One colour per lift, the same wherever a lift is shown
(`--lift1/2/3` = `--m-language` / `--m-housing` / `--m-children`: Light mint, Moderate blue, Heavy violet, both themes; `--lc` on
`.lift.lN`, `.ns-lcol[data-lift]`, `.cs-szb[data-cs-lift]`): the survey's columns (the name, the line under the gloss, a 3 px edge and a
faint tint on every idea), the bars on the idea sheet, Make the Case's Size (the name, the chosen box) and the Proposal page. CSS only.
Tests: `v54-1-lift-colours` (new, 8; failing first on v10.54.0: `v70/ff-v54-1.log`). Full suite: 142 suites · 10,174 passed ·
0 failed. Samples `~/Downloads/Terrain-v10.54.1-samples/`
(`v70/shots15.mjs`). His question with it, "where will the sign-up page be?": there is no separate page; v10.54.0's sign-in opens from
the Account button and from the trial button on every locked tool (only once payments are on); registration stays the first page.

**v10.54.0 (6 Oct 2026) — accounts and plans, Stripe in TEST mode; payments OFF on the live site.** The pastor: *"Now we need to make
sure we connect this to the stripe and build this to be of the product."* On the trial: *"what if you give them a 14 day trial,
they'll just sign up and use the features and then get the surveys what's going to entice them to stay"*; the answer (ongoing value,
a card at sign-up, a small Claude allowance in the trial, the yearly plan first, conferences later, work readable after cancelling):
*"yes, it sound good"*. Price and sign-in were not chosen by him: built on the suggestions ($150 a year / $15 a month, set in Stripe;
Google or an emailed link), both changeable without code. Design `~/Downloads/Terrain-work/v69/DESIGN-PRODUCT.md`; his setup
`PRODUCT-SETUP.md`.
- **Release 1 (this one):** sign-in, the plans, Stripe Checkout and the Customer Portal, the webhook, in test mode. **Payments stay off
  until he says "turn it on"**: while `TERRAIN_BILLING` is unset, GET account says billing "off" and `currentTier()` is 'full' for
  everyone, exactly as before. One device tries the paid version against Stripe's test mode with `?billing=test` (`terrain-billing-test`;
  `?billing=off` or Account › Stop testing ends it), only while the key is a test key and both prices are set (GET's `checkout`).
- **The page** (block "ACCOUNTS AND PLANS" before `const TOOLS`): `ACCT`, `acctBillingOn()`, `acctFull()`, `currentTier()` (members'
  pages always full; payments off → full; else the plan: active, trialing, past_due or comp); the plan known last kept on the device
  (`terrain-session`, `terrain-plan`, `terrain-acct-info`) and asked again on each load (`acctBoot`, after `initAccess`); a kept plan
  counts only with a well-formed session. **Account** in the header chip (`acctBtnHTML`, beside Change, only when payments are on for
  this device or a session exists); the lock (`lockHTML`) gets one button, "Start your 14-day free trial" / "Choose a plan"
  (`acctLockBtnHTML`, `[data-acct-trial]`). One sheet `#acct-sheet` (the idea sheet's frame; full screen on a phone) with views
  signin (Sign in with Google, or "Email me a sign-in link"; the registration's email filled in) · confirm (a link opened on another
  device) · plans (Yearly first, "Best for a church budget", "$150 a year · 2 months free"; Monthly; "14 days free…" unless the trial
  was used; the test card line in test mode; "Stripe takes the card on its own page") · account (email, the plan line, Manage billing,
  Start free trial / Choose a plan, Sign out, Stop testing) · wait / slow / welcome (back from Stripe, `?plan=done`: the plan asked
  every 2 s, 15 times, `ACCT_POLL`). Firebase (compat 10.12.2 from gstatic, SRI-pinned in `ACCT_FB`, its own app `terrain-acct`) loads
  only when a sign-in opens, never on a member's page; Google by popup (loaded before the tap), the same tab when a popup is blocked
  (`terrain-signin-redirect`); Firebase is signed out at once (Terrain keeps its own session). Only `checkout.stripe.com` and
  `billing.stripe.com` addresses are ever opened (`acctGo`). A plan that changes under the page redraws it (`acctTierCheck` →
  `acctApplyTier`: the hub's tags, the tool on screen, the survey).
- **The server:** `account.mjs` (account-1.0), `stripe-webhook.mjs` (stripe-webhook-1.0), `account-sweep.mjs` (account-sweep-1.0); the
  repo map and the variables above. Card details never touch Terrain.
- **Not yet (release 2, before "turn it on"):** the server checks the plan where it costs money (Claude features with the trial's
  allowance, live presentations, Spiritual Gifts results, connection cards): today the plan is checked by the page only, which a
  determined person can get around; a cancelled pastor's work readable, not editable; Terms, Privacy and Refunds pages (Mura Works);
  then the live keys and `TERRAIN_BILLING=on`. Church data still lives on each device (accounts don't sync it yet).
- Verify after deploy: `/.netlify/functions/account` → `"fn":"account-1.0"`, `"billing":"off"` (and, once he has done PRODUCT-SETUP,
  `"auth":true`, `"mode":"test"`, `"checkout":true`, the prices). **Never run against the real Stripe or Firebase** (every test stands
  them in).
- Tests: `account-function` (new, 48: the token check with a stand-in key set, the session, the plans, Checkout and the Portal's
  parameters, the webhook's signature, once-only events, an older event never winning) and `v54-account-ui` (new, 96; failing first on
  v10.53.0: `v69/logs/ff-v54-account-ui.log`); updated with comments: entitlement-tiers (the tier read by `entitled` and
  `acctTierCheck`), connect-client (18 `memberLink()` guard sites), registration (the Account button styled as Change). Full suite:
  141 suites · 10,166 passed · 0 failed. Samples (stand-ins, test mode): `~/Downloads/Terrain-v10.54.0-samples/` (`v69/shots14.mjs`).

**v10.53.0 (6 Oct 2026) — the Community Survey's needs list made by Claude.** The pastor: *"it should actually do that for the first
list because I want the best list ever and it's not always going to be the best list if it's just using a database … I really want
Claude to generate the best list based on the community survey and wherever else … drawing from the Internet too … We need to do our
best"*; *"Generate new community needs … it can validate certain things that other churches have done … how to meet the needs or plant
the seed"*. Design `~/Downloads/Terrain-work/v68/DESIGN-NEEDS.md`.
- **Who:** the same lock as Find prices: the server has `ANTHROPIC_API_KEY` and `TERRAIN_AI_PASS` (and `NEEDS_DAY_MAX` is not 0), and the
  device is unlocked (`aiPass()`, `?ideas=`). Everyone else sees the survey's own list exactly as before. (When paid plans exist, the plan
  replaces the lock.)
- **The page** (block after `nsDraw`: `NS_AI`, `nsAiProbe`, `nsAiPlace` (the state from the matched address or the location's label),
  `nsAiInput`, `nsAiStart`, `nsAiAccept`, `nsAiClean`, `nsAiApply`, `nsAiKept`/`nsAiKeep`, `nsAiStatusHTML`, `nsAiBlocks`): the survey's
  own list draws at once; `nsDraw` then asks (`nsAiAuto`) with the place's names, the report's figures (SPEC, tract · town · county), the
  languages and places of birth, the survey's own list, its categories and the library's themes; **never the church, its address or the
  pastor**. The answer (the server's kept list, or a study) replaces the list: Claude's order, titles and why (a field whose numbers fail
  keeps the survey's own), a need the rules missed as `ai-<n>` (its category's colour, its figures as rings: `n.figKeys` in `nsFigs`, ideas
  from its themes: `nsFallback`), "Also here" the survey's also less what it took. Every number is checked again here (`nsAiPool`,
  `nsAiNumsOk`: the figures as given, rounded, "1 in N", a ratio to the county, the survey's own lines, a year, 0–12; never more than two
  decimals); links https, opened apart (`rel=noopener noreferrer`), shown as the site's name. Kept with the church
  (`uChurch().needsList[place|lang]`, the last three), so a redraw shows it at once. The line under "Tap a need and plant the seed."
  (`#ns-aistat`): "Studying {town}'s needs and what churches have done… about a minute.", then "Studied {date}" + **Generate new community
  needs** (fresh), or "The list could not be updated just now." + the button. An opened need: the rings, then **Plant the seed**, **In
  {town}** (local lines), **What other churches have done** (church lines), then What helps / Where to begin / Ask first.
- **The server:** advise.mjs **advise-2.5**, modes `needs` (the lock, the registration, `needsInput` — place names and figures only — the
  kept list `n/<sha(place|figures)>/<lang>` given at no cost unless fresh, then the limits, the job, the wake) and `needs-status`;
  **advise-needs.mjs** (needs-1.0, background): one request with web search (6) and web fetch (4), social sites and shorteners blocked, the
  town as the search's place, the strict `record_needs`; `cleanNeeds`: ids sent or "new", the categories sent, the themes sent; every
  number in title, why and plant one of the figures (`numberPool`/`numbersOk`); local and church lines only with a link the search
  returned (cleaned, https); no markup, web address, emoji, "AI" or "targets"; 5–15 needs or no result. The kept list is keyed by the place
  **and its figures**, so nobody can leave a list made from other numbers for another pastor of the same place. **needs-sweep.mjs**.
- **Never run against the real service** (every test stubs it): the first real study is his, on his unlocked device. Watch it (time,
  searches, how many needs survive the checks; the job record keeps the counts).
- Verify after deploy: `/.netlify/functions/advise` → `"fn":"advise-2.5"`, `"needs":true`, `"needsFn":"needs-1.0"`.
- Tests: `needs-function` (new, 55) and `v53-needs-claude` (new, 28), both failing first on v10.52.0 (`v68/ff-*.log`); updated with comments:
  advise-function, advise-topic, advise-prices (advise-2.5), connect-client (a thirteenth `memberLink()` guard). Samples (a MADE-UP answer, to
  show the layout): `~/Downloads/Terrain-v10.53.0-samples/` (`v68/shots13.mjs`).

**v10.52.0 (6 Oct 2026) — Make the Case: choose the size (Light · Moderate · Heavy lift).** The pastor: *"making the case is
essentially putting together not only what you need in order to start the ministry but also the proposal … it can be a light lift
moderate lift heavy lift if you choose light lift then of course the investment with the money needed the people needed. It won't be
that. If you do moderate lift it'll be middle and if you do heavy lift, it's gonna be a much more robust and more demanding thing, but
the same outreach … if it comes from the community outreach section it already knows"*; asked (a) pick an idea then its size, or (b)
the size first: **"A"**. Design `~/Downloads/Terrain-work/v67/DESIGN-LIFT.md`.
- **Size** opens step 3 (both the Proposal page and Make the Case; `caseSizeHTML`, `#cs-size`, before the goal box): Light lift ·
  Moderate lift · Heavy lift (the survey's words and bars), each with its own numbers ("2 volunteers · $300 to start"), the idea's own
  marked "its own size" and on until he picks another. A tap (`caseSizeSet`) saves `uChurch().overrides[id].lift` (1–3; its own size
  stores nothing) and draws the step again (the Proposal page whole, so its card's lift line and "What it needs from our church" follow).
- **The numbers** (`uLiftReq`, applied inside `uReq` to the base before his Adjust edits, so they still win; `uReq(x,{lift})` asks about a
  size without saving): one step lighter halves the volunteers (at least 1) and the people it serves (at least 4), keeps one leader,
  halves set-up and follow-up hours, 40% of the money; one step heavier doubles them, one more leader, 250% of the money; two steps
  apply it twice. An ongoing idea's trial: 4 weeks Light, 6 Moderate, 12 Heavy; an event or a series keeps its own length (a series its
  sessions). Session length, skills and rooms stay the idea's own. An idea's own size: `caseLiftOf(x)` (library tier, a built-in's
  `bandOf(load)+1`, = `nsLift`). With nothing chosen `uReq` is unchanged: the 535 goldens hold.
- **Words**, only when the size is not its own (`caseLiftNote`): the Proposal's WHAT line and the handout under its budget heading
  (`H.sizeNote`): "A lighter start: fewer people, a smaller budget and a shorter trial." / "The full version: more people, a larger budget
  and a longer run." (ES "Un comienzo más ligero…" / "La versión completa…").
- **Gates:** every built-in × the church board at Light and Heavy, EN + ES (`v67/gate-pages.js`): handout ≤ 2 pages, the Proposal no more
  pages than at its own size, 0 exceptions (76 lighter and 72 heavier decks a language); the slide fit at 360 × 640 (`v67/gate-slides.mjs`:
  every built-in × board, finance, the whole church × Light and Heavy, EN + ES): 888 sized decks, 9,005 slides, 0 over the frame, none
  worse than at its own size. A free idea stays free at any size (no price is invented). Samples: `~/Downloads/Terrain-v10.52.0-samples/`.
- Tests: `v52-lift` (new, 26; failing first on v10.51.3: `v67/ff-v52.log`). Full suite: 137 suites · 9,939 passed · 0 failed.

**v10.51.3 (6 Oct 2026, quick lane) — Spiritual Gifts: "Who you are drawn to" is Section 6 of 6.** The pastor: *"Part two for the
spiritual gift survey. It shouldn't be like a next part. It should just be at the last section of the entire survey … right now 1 2 3 4 5
and this will be the sixth in line … so that it doesn't feel like an extra step they have to take it just gonna continue to the end"*.
The twelve heart questions keep their page, now under "Section 6 of 6" (never "Part two"), after an opener like the other five
(`gfRenderHeartOpen`: eyebrow, "Who you are drawn to", the rule, Matthew 9:36 from the verified library via `gfdVerse('case:matt9_36')`,
what it is, "12 questions", Carry on; seen once, `GFS.hseen`; Back clears it, as crossing back out of any section). The bar has a sixth
segment and dot (`data-gff="heart"`, red `--m-veterans`, as wide as its twelve, filled as they are answered: `gfHeartFill`, `gfSetBar` on
each tap); every section reads "of 6" (`GF_SECT_SHOWN`, `gfSectWord`); the welcome back counts it; "Carry on with section 6"; the intro
says six sections. The heart page's eyebrow and chosen answers are in its red. The five gift families (`GF_FAMS`, `GF_FAM_VAR`, the
report's colours) are unchanged. Tests: gifts-sections and gifts-engine updated to the new intent with comments, section 6 checked EN + ES
(failing first on v10.51.2: `Terrain-work/v66/logs/ff-v51-3-*.log`). Samples: `~/Downloads/Terrain-v10.51.3-samples/` (`shots11.mjs`).

**v10.51.2 (6 Oct 2026, quick lane) — "Your church": cut the fat.** The pastor: *"review members in spiritual gifts that should be a
bright button. It shouldn't look so dull … this box here where you check I don't think you even need that … current commitments and
limits does it need to be there either … cut the fat and only keep that which is going to be loadbearing to the process"*. Step 3
(Skills): "Review members in Spiritual Gifts" is a solid Spiritual Gifts violet button (`#u-team-link.u-teamgo`, `--gfv` / `--gfv-ink`
in both themes). The congregation boxes (`CAP_WHO`: mixed, one ethnic group, international, another language, older, young adults,
families, newcomers) and "Current commitments and limits" are no longer asked: nothing read them but the summary box (`isWho` was
never called), so the summary drops "Congregation" and "Already carrying"; a save keeps a church's earlier answers stored, unread
(`next={...c,…}` no longer resets `who`). Tests: `v51-2-church` (new, 7; failing first on v10.51.1: `Terrain-work/v66/logs/ff-v51-2.log`);
church-summary-box and background-ideas (typed into the languages field instead) updated with comments.
**His picture of the tools (6 Oct 2026):** the Community Survey finds what to do and hands a proposal to Make the Case; Make the Case
also stands alone (browse ideas there and make a proposal), and choosing Light / Moderate / Heavy lift sizes the people and money
(from the survey the lift is already chosen); the Evangelism Planner is for the bigger events (a 16-meeting series, a one-day health
event), drawing on the survey and the Spiritual Gifts results. **Next he asked for:** Make the Case standalone with the lift choice;
then the Claude-made needs list. Open: where the church's finances live (his question; my recommendation in the conversation: one
"Church budget" page in the Evangelism Planner, the yearly budget and each ministry's line; proposals still only state what they need).

**v10.51.1 (6 Oct 2026, quick lane) — Learn from other conferences: a better "Add".** The pastor: *"Can the drop-down look better …
the east Midwest South West East Coast, California regional conferences … as headings … more across and not just straight down … you
can click multiple ones so you don't have to … click one and then find it again and open it … up to nine … when you['re] done, it will
close everything"*. The long `<select id="cmp-add">` is gone: **Add conferences** (`#cmp-addbtn`, `aria-expanded`) opens a panel
(`cmpAddPanelHTML`, `#cmp-addp`, `CMP.addOpen`, closed whenever the tool opens): the area buttons across its top (moved into it); under
All a heading for each part of the country (East, Midwest, South, West), else the one area; the conferences in rows (`.cmp-tiles`, two
across on a phone), each a tick (`data-cmp-pick`, `aria-pressed`); his own is not in it; at nine besides his the rest are disabled; a bar
that stays in view with "{n} of 9 chosen", the ◌ thin-calendar key and **Done** (Escape too). A tap updates `CMP.st.others`, saves and
redraws the picker; Done closes it and draws the comparison again (`cmpRender`). `conferences-view` updated (the old list's checks
replaced, the panel's added, EN + ES; failing first on v10.51.0: `Terrain-work/v66/logs/ff-v51-1.log`). Samples:
`~/Downloads/Terrain-v10.51.1-samples/` (`Terrain-work/v66/shots8.mjs`).
- **The main menu** (same release): *"learn from other conferences should be kind of similar to the other icons … 1 2 3 on the top …
  Evangelism Planner and then next would be learn from other conferences the same format as the others and then maybe we can add one more
  later and have six"*. The compare tile is a tile like the others (no `.tool-wide`, no `.twt`); `.hub .tools` is three across from
  760 px (Survey, Gifts, Make the Case; the Planner, Learn from other conferences, a spot left open), one column on a phone
  (`shots9.mjs`: 1366, 1600, 820, 390). Pinned in `conferences-view`.

**v10.51.0 (6 Oct 2026) — the proposal on the page, editable; the bottom of step 3 cleaned up.** The pastor: *"the proposal to
vote on PDF … should show underneath … and it should be editable … a place you can tap edit and every line you can change it"*; *"I
don't know if we really need the how it is being decided"*; *"there's a verse and … a quote from Ellen White so just keep the quote from
Ellen White … Let's clean everything up"*; *"the your church ready to serve probably needs to be at the end and it should have the
spiritual gifts icon, and smaller one with a button that will … send the Pastor to the spiritual gifts page"*; then, of the slide panel
and the buttons: *"Dates … suggest options … I already know the dates what does this actually change? … what's the difference between
ongoing and a series? … restore the original. What is that? … present live should probably be a different color and highlighted and
glowing … see a sample slideshow … keep that just in case … what is your private ask list … how it is to be decided I don't think that
even needs to be there"*.
- **The Proposal to vote on, on the page** (`#cs-pz`, right after `#cs-room`, every view but the whole church and the sample):
  `casePzDraw` draws `caseProposal(model, deck)` line for line in the PDF's order (`casePzHTML`: kicker, title, memo, status, path, the
  motion box, why, the plan, the follow-up plan, the budget (amounts read-only: Adjust sets them), safeguards, review, Action taken with
  its boxes, the small print). **Edit** turns every line into a box; each change is saved as it is typed in `uChurch().propEdits[caseEditKey()]`
  (per church, ministry, group, language), keyed by what the line is (`casePzMap`: kicker, title, memo:<label>, status, path, motion,
  why:<k>, plan:<k>:<i>, fu:<label>, line:<i>, bud:<label>, bnote, safe:<i>, rev:<i>); an emptied line goes back to the app's words;
  **Done**; **Undo my changes** clears them all. `casePzApply` puts them on the Proposal: the page, **Download PDF** (beside Edit;
  `caseProposalPdf`) and the phones' copy (`prPdfSend`), only for the model chosen now (`casePzEditsFor`). `caseProposal` itself is
  unchanged (the goldens). The goal and the slides' words redraw it (`casePzSoon`), never while he edits it.
- **The buttons under the slides** (`caseActsHTML(false)`, `.cs-acts2`): Present live alone on the first row, gold (`--m-hardship`) and
  glowing (`.cs-live`); Share link & QR and Download PDF handout under it; "See a sample slideshow" a quiet link (`.cs-samplel`). The
  Proposal's PDF moved beside its Edit; the private ask list is "Who to ask" / "A quién invitar" (`caseU('askList')`) inside "Your church,
  ready to serve", shown once some results are in. The sample slideshow keeps its own row.
- **The slide panel** (`caseDrawEdit`): only the slide's own words. Dates (`caseTimingHTML`) and Runs as (`caseRunsHTML`) are no longer
  drawn (a choice saved before still counts; the functions stay); "Restore the original" is "Undo my changes" / "Deshacer mis cambios",
  shown only once the slide has his words; no "Saved on this device…" line.
- **Step 3's end:** no "How it is being decided" (`#cs-dec`) in step 3 at all (a decision is still recorded in the presenter view: its
  Decision button and end card); What to say, Questions, then **"Your church, ready to serve"** (`#cs-ready`, a `section`, last):
  `gfReadyPanelMount` draws a small card — the Spiritual Gifts icon (the main menu's own SVG, its ids suffixed: `toolIconSVG`), the name,
  one line (how many have discovered their gifts; the strongest as counts when there are enough), **Open Spiritual Gifts** (`gfU('openGifts')`,
  the landing) and, in Make the Case, "Who to ask" (opens `#cs-ask` under the card). The people / volunteers / leaders rows and the
  Sabbath-slides link are gone from it (the landing has them).
- **The close** (`.cs-close`, all three places): the Ellen White quote only; the Nehemiah verse is gone.
- Tests: `v51-proposal-page` (new, 43; failing-first on v10.50.0: `Terrain-work/v66/logs/ff-v51.log`); updated with comments: case-fixes,
  case-steps, case-screens (the buttons, "Who to ask"), timing-options (the Dates switch mounted by the test), v43-followup (#cs-fu after
  #cs-pz), gifts-first-ui and v45-profile-move (the small card). Samples: `~/Downloads/Terrain-v10.51.0-samples/` (`Terrain-work/v66/shots7.mjs`).

**v10.50.0 (6 Oct 2026) — the needs, clearer; Spiritual Gifts in three steps.** The pastor, from his computer: *"the title could be
neighborhood needs … tap the need and plant the seed"*; *"the categories should be much bolder … same color as the 1 2 3 … glowing"*;
*"instead of having it all shades of … pink use some shades of different colors"*; *"when you click it Ministry ideas … the columns showing
of all the ideas instead of having to click every single thing"*; *"also here make it a continuation 7 8 9 10"*; *"community resources …
two columns"*; and on Spiritual Gifts: *"on the top … steps so people know … fill in your church's information … send out spiritual
gifts survey … analyze the report … take that box away … it has to start with your church … this next part is the spiritual gifts part …
sample report should be below results … why would a member send me a code? Don't need that."*
- Needs: `nsU('h2')` "Neighborhood needs" / "Necesidades del vecindario"; `nsU('lead')` "Tap a need and plant the seed." The also
  cards are needs cards numbered on (`nsHTML` renders `[...needs,...also]` in one `.ns-list`; `nsCardHTML` adds the tag and
  `data-also`; `nsAlsoHTML` unused; show-all counts both). The category line (`.ns-need .ns-cat`) is bold, in the card's colour, glowing.
  Colours by category (`NS_CAT_HUE`, `nsHue`): the five kinds of figure keep theirs; Seniors, Veterans, Work & schedules, Young adults,
  Income, A divided neighborhood have their own (`--m-seniors` … `--m-divided`, both themes).
- Ideas: `nsIdeasHTML` draws `.ns-lcols`, three `.ns-lcol` columns (Light, Moderate, Heavy; heading, count, line, every row), one
  under another below 900 px. v10.46.1's lift buttons are gone (`NS.lift`/`nsLiftOpen` stay, unused).
- Community resources: `#helpslot` two columns from 760 px.
- Spiritual Gifts landing (`gfRenderRoster`): `gfStepsHTML()` (1 Your church → 2 Invite your members → 3 See the results; each scrolls
  to its part, the first opens Your church), Your church (1), `#gf-invite` (2, the two doors), `#gf-results` (3, the results, then
  "See a sample report"). No Gifts-first card on the landing (the hub and the profile keep theirs). No paste-a-code box; a member is
  never asked to send a code: a failed send says the answers are saved on the phone and to tap Send again; with no link, to open the
  church's link again (`gfcopy`/`gfcodebox` gone). "Finish the three steps to save your church."
- Tests: `v47-clean` gains these; updated with comments: v45-needs-ui, v45-review, v45-1-survey (columns), v42-plan-first, gifts-engine,
  email-off, gifts-first-ui, gifts-sample, gifts-landing, gifts-shortlink (paste checks retired), v45-profile-move.
- **Next (asked for):** "Generate new community needs" — Claude studies the tract's figures and proposes more needs, each tied to a
  real number, with ways to meet them checked against what other churches have done (a paid feature; a small cost per use is fine).

**v10.49.0 (5 Oct 2026) — money is stated, not checked; "Your church" in three steps.** The pastor: *"take the money part out
of your church section on the spiritual gifts and add it in the proposal section"*, then *"we don't wanna add a place to fill in
anything there. We just want the proposal to mention how much money they will need not versus available funds — we're gonna save all
that in inputting information into the evangelism planner"*; and *"the boxes for clicking … I don't think it's in the right spot"*.
- "Your church" (`capRender`): three steps (`U_WIZ`: Your church, Your building, Skills; `.u-track` 300%, panels a third, the
  slide `100/panels.length` per step); the Money panel and the summary's Money group are gone; a save keeps fields the form no
  longer has (so an older profile's money stays stored, unread). The description: "People, rooms and skills. The money for a
  ministry is on its proposal."
- Money is not part of what the church has: `capMerged()` and `caseCapFrom()` return `startup:null, monthly:null`; `uCheck` and
  `caseCheckWith` make no money gaps. So no "Left after this", no "Already over budget", no budget row on the capacity slide, no
  "Short by $…". The ask still states To start · Each month, the Ceiling and the Source; the cost answers have a version with no
  budget beside it (`board.cost`/`finance.afford` `aEn3`/`aEs3`); Luke 14:28 is homed on the ask first (`CASE_VERSE_HOME`).
  The conference proposal's budget table has no "From the church budget" row until the Evangelism Planner holds the church's funds.
- The Proposal page states the money in its "What it needs from our church" box; Make the Case itself shows a Money box
  (`caseMoneyHTML`, `#cs-money` at the foot of step 2, only with a ministry chosen): To start, Each month, nothing to fill in.
- Handout PDF: on a full last page the small print drops the Church Manual edition line before the under-18 note.
- "Your building": each room's checkbox, name and + sit inside its box (`.u-facilities>fieldset>legend` floats inside).
- Golden: all 535 keys re-written; `Terrain-work/v64/golden/golden-money.js check index-money-back.html` (the five money changes put
  back) reproduces v10.48.0's file 535/535. v45-survey proves its 32 keys the same way (`MONEY_BACK`). Tests updated with comments:
  case-model, case-fixes, case-review39 (F4 retired), case-pdf, v42-fixes, v42-average-church, v42-core, v41-decks,
  profile-slider, scroll-to-church, church-summary-box, v45-profile-move; `v47-clean` gains the money and room-box checks.

**v10.48.0 (5 Oct 2026) — the Proposal page.** The pastor: *"I don't like make the case I just want it to [say] proposal … this
beautiful thing [the idea's sheet] should be what you see when you press create a proposal for this ministry at the top … big letters
above that says proposal … then … who are you proposing to … the church board … the business session … the finance committee …
do we need all the others"*; the elders: *"keep"*; the schools: *"just take away the schools … we're focusing on the churches"*.
- In the proposal view (`casePropMode()`), the tool bar says "Proposal" / "Propuesta" (`caseMount` sets `#toolname`; Make the Case
  again when another ministry is chosen). `casePropHTML`: "Proposal" in large letters (`.cs-pbig`), then `.cs-pcard` with the idea
  as the sheet shows it (for the need, the name, the lift line, what it is, Why here, How to get started, What it needs from our
  church, the children's line), the One-page PDF (`data-cs-pdf` → `nsPdf`; `nsStatus` writes to the card too), the way back and
  "Choose a different ministry".
- Step 1 there is "Who are you proposing to?": `CASE_PROP_GROUPS` = board, finance, business, elders, one row, no kinds; a
  previously chosen group outside the four is cleared on arrival. "Choose a different ministry" brings back the full view.
- Tests: `v47-clean` gains the Proposal page (failing-first on v10.47.1: `Terrain-work/v64/logs/ff-v48.log`); v45-handoff reads
  the card's new parts.

**v10.47.1 (5 Oct 2026) — the needs a place of their own; "Main menu" at the bottom.** The pastor: *"This is a whole new kind of a
section so I don't want it to look like every other section. There's gotta be a title there … that will let people know that this is
a clickable area"*; of What's next, *"Does that even have to be there?"*; *"I like the top … at the bottom … keep that and then also
… main menu which will bring you to the main menu"*.
- `nsHTML` opens with `.ns-hero`: the label "From survey to ministry" (`nsU('eyebrow')`), the heading (no dot or rule), one line
  (`nsU('lead')`), John 4:35; the panel is framed in mint, set apart from the report.
- What's next is no longer drawn in the survey (`render()`; `uNextHTML` stays, unused there; `uNextRefresh` finds nothing).
- `#tomenu` ("⌂ Main menu", `floatMenu()`): beside "↑ Top", shown with it inside a tool (never on the hub, the first page or a
  member's link); it opens the hub. Its `right` follows Top's measured width (`--totopW`).
- Tests: `v47-clean` gains the panel, What's next and Main menu checks; What's next's UI checks retired in v43-path (with a
  comment); v45-handoff uses `uOpenProposal` directly; connect-client counts twelve `memberLink()` guard sites.

**v10.47.0 (5 Oct 2026) — the proposal first in Make the Case; a clean top to the survey.** The pastor: *"when I click make a
proposal from the community survey, it goes to the middle … this proposal will be front and center at the top and then below …
who it's for … as simple as possible … right now it's really messy"*; *"decide … should be leadership … then Ministry departments …
the three main places to propose … the board, the finance, the business meeting … the elders, not the nominating committee … let's
keep the Deacon and Deaconesses"*; and on the survey: *"focus everything show everything … erase all that and then the census track
area … we just need to know which church … neighborhood town and County … right above the brief … nice and clean"*.
- **The proposal view** (`casePropMode()`: Make the Case, `NS.back` set, its idea still the chosen one, not the buy path):
  `caseMount` draws `#cs-prop` (`casePropHTML`: "Your proposal", the name, one line, lift · people · money chips, "For the need:"
  with its figure, "← Back to the need", "Choose a different ministry" ⇄ "Keep this ministry" via `CASE_ST.propList`), then step 1,
  step 2 (the list, hidden unless asked), step 3 numbered 2 (`caseStepNo`). No path switch (`#cs-switch` hidden), no Gifts-first
  line, no step bar here. `nsLand` opens it at the top, focused; `caseChooseGroup` then scrolls to the slides.
- **Who is it for?** (`caseDraw1`, every view): the four sections as buttons across the top (`.cs-acats`, `data-cs-asec`,
  `CASE_ST.audSec`), the one holding the chosen group open, else Leadership. `CASE_AUD_SECTIONS`: Leadership / Liderazgo,
  Ministry departments / Departamentos de ministerio. `CASE_AUD_LAYOUT`: board, finance, business, elders, deacons; nominating under
  Ministry departments › Other committees (`CASE_AUD_SUBS.other`).
- **The survey's top:** `#place` is the church (`placeChurchHTML`: pin, name, address); Neighborhood · Town · County below it sit
  on the Brief; `#focusbar` and `#focusnote` are not shown (CSS), so with nothing chosen everything shows.
- Tests: `v47-clean` (new, failing-first on v10.46.1); updated with comments: v45-handoff (the proposal view), case-screens,
  case-steps, home-church (the new names and order).

**v10.46.1 (5 Oct 2026) — the needs at the bottom.** The pastor: *"what this neighborhood needs from your church should go after
community resources should be at the bottom"* (v10.45.1 had put it after Churches nearby). `render()` pushes `#ns-slot` after
`SEC_HELP` (with the plan; What's next follows it) and, in the free tier, before the "Beyond the survey" lock. Also: v10.46.0 had
committed a `node_modules` symlink (a worktree's, made in `Terrain-work/v65`; `.gitignore`'s `node_modules/` matches only a
directory); it is untracked again and `.gitignore` says `node_modules`. **Never symlink node_modules inside a worktree that is
committed with `git add -A`.**
- The lifts across the top (same release): *"light lift moderate lift and heavy lift across the top bar … I click light lift it
  essentially opens up … they will all be closed so just those three are seen … more compact"*. `nsIdeasHTML` draws `.ns-ltabs`
  (three `.ns-ltab` buttons, `data-ns-lift`, `aria-expanded`, the count) and one `.ns-lift` panel per lift, hidden unless open;
  `NS.lift={need,L}` holds his choice ('' after closing); `nsLiftOpen()` falls back to the lift of the idea he came back to
  (`nsBack` clears `NS.lift`). One list open at a time; tapping the open one closes it.

**v10.46.0 (5 Oct 2026) — signing in, and the conference bounds the churches mapped.** The pastor: *"every time I try to
sign in it makes me register again. There's no like sign in place"*; *"if you press Pennsylvania … shouldn't you have to click a
California or another conference in order to check those areas … what's the use of clicking Pennsylvania when you can still put any
Church in"*.
- **Signing in:** register.mjs is **register-1.2**: op `signin {email}` → what the first registration said (name, church, role,
  conf, union, news, lang) and, with `TERRAIN_REG_SECRET`, a token; 404 `not-found` otherwise. So signin says whether an address
  is on file (register still never does). It never returns the address, the id (only inside the token), claims or counts, writes
  nothing to the record, and counts every try: 20 an hour per client (`g/sin/<hour>/<tag>`, swept daily by gifts-sweep). The page:
  "Already registered? Sign in" under the first page's sub-line (`#gsignin`, `#signform`, `wireSignIn`, `regSignIn`,
  `regSignInPost`), one field; the record it gets back is kept as this device's registration (`synced:true`), then "Welcome
  back, {first}." and the hub. Hidden while conference codes are on. The help note says to sign in on another device.
  Church information still lives on each device (accounts and sync are later work).
- **The conference bounds addresses:** `CONF_STATES` (the conference registry's "states", embedded; `tests/v46-signin-conf`
  keeps it equal to `tools/conferences/src/registry/*.json`), `myConf()`, `confStatesText()`. `run()` refuses a typed or located
  church outside the signed-in conference's states (`OUTCONF`, before any Census call) with "This church is in {state}, outside
  the {conf} Conference … Wrong conference? Tap Change at the top." A quiet reload of a saved church is not checked; a conference
  with no list (Bermuda, Canada) is not checked; regional conferences use their several states.
- Tests: `v46-signin-conf` (13), sign-in sections in `registration.test.js` and `register-function.test.mjs`, the sweep's
  counters in `gifts-function.test.mjs`; all failing-first on v10.45.1 (`Terrain-work/v65-logs/ff-*.log`).

**v10.45.1 (5 Oct 2026) — the needs follow the report; each need opens on its figures.** The pastor, looking at v10.45.0 live on
his computer: *"it should be right after the community … survey"*; *"you don't need the thing that says your church's information
is on the spiritual gifts page … nothing to fill-in … English only at home, born abroad … don't need to be there either"*; *"what
the community needs is essentially needs to be more robust with information and I really like the circular graphs with the
colors"*; *"there's no differentiation between Ministry ideas to meet the need and what the community needs … it's all mush
together"*; *"when I click down below under also here … it jumps to the top"*; *"the spiritual gifts is always highlighted … nothing
stays highlighted"*; *"I really want the computer to be solid."*
- `#u-needs` moves into `#sections` on each `render()` (a `#ns-slot` after Churches nearby, before Where to look / the free tier's
  lock); the node is kept, so an open need stays open. The chip bar lists it in place (`buildSecNavInner`, `markSection` no longer
  special-case it); the Brief chip is "Resumen" in Spanish.
- Above the needs: the heading and John 4:35 only (`nsStripHTML`, the note and the Gifts link no longer drawn; their `NS_UI`
  strings stay unused). Where people were born sits in the language and newcomer needs (`.ns-born`).
- An opened need: `nsFigsHTML(n)` — up to four of the report's rings (`statRing`, `.stats/.stat`, kind colours, the county as the
  notch, "+9% vs county"), from `NS_FIGS` (rule id → figure keys) and `NS_FIG_DEF` (key → EN, ES, kind; `@lang`, `@langLow`,
  `@teens`, `@occ:<group>`); then "What helps" (`NS_HELP`, the old `STRATEGY` by category, US spelling, with Spanish); then "Where
  to begin" (the steps) and "Ask first". Rings are drawn only for the open need.
- The ideas are their own framed mint section (`.ns-ideasec`, `--k:var(--acc)`), the show button its header.
- `nsOpenCard`: closing the open need above no longer pulls the tapped row to the top (Safari has no scroll anchoring):
  `window.scrollBy(0,after-before)`; `scrollIntoView` only with `o.jump`.
- Hub: the halos and icons no longer breathe in turn (v10.38); all rest at `opacity:.22`; hover or keyboard focus lights one.
  "Your path": `.hp-step.now` no longer glows or breathes (it outlined Spiritual Gifts on every visit once a church was mapped);
  hover lights a step.
- Tests: new `v45-1-survey` (26, failing-first on v10.45.0: `Terrain-work/v64/logs/ff-v45-1-survey.log`); updated with comments:
  v45-handoff, v45-needs, v45-needs-ui, v45-review, v45-profile-move, v43-path, hub-glow, v41-1 and v45-survey (the version checks
  now read "the six agree" instead of a pinned release). `tools/ideas-src/vocab.json` rebuilt for the version.

**v10.45.0 (5 Oct 2026) — the Community Survey says what the neighborhood needs.** His words (3–5 Oct 2026, voice-to-text): *"There's
too much to fill in… no more filling in on community survey."* *"It's gonna give the things the community needs, the top priorities and the
greatest opportunities… in each need there's going to be a place to click and a drop-down with ideas… around 10… light lift, moderate lift
and heavy lift…"* *"…you can print the PDF… a clean and beautiful one-page PDF… then it can say create a proposal for this ministry."* (5 Oct)
*"One thing I really want to make sure is that it's clean and clear and easy to understand."* Design `~/Downloads/Terrain-work/v63/design/DESIGN-SURVEY.md`
(its §9 questions were built on their defaults), mockup `v63/terrain-survey-mockup.html`, the curated map `v63/curation/` (NOTES.md), the
build record `v63/build-work/` (patches, logs, gates); samples `~/Downloads/Terrain-v10.45-samples/` (README.txt there).
- *What it is:* the survey asks nothing. First under the address: **What this neighborhood needs from our church** (`#u-needs`): the
  needs, greatest first, each a card that opens in place (what the community needs, "Ask first") with **Ministry ideas to meet this need**:
  10–24 curated ideas in Light · Moderate · Heavy lift (8 at most a lift). An idea opens a sheet: what it is, why here, how to get started,
  what it needs from our church (general words, no check, no church data), the children's line where children take part; **One-page PDF**
  and **Create a proposal for this ministry** (Make the Case, path "A ministry", the idea chosen; "← Back to the need" reopens the need and
  the sheet). Below: **Also here**, near the line (4 at most) and across the town (4 at most, by score at the town), 8 in all. More than 15
  needs: 12, then "Show all {n} needs". THE BRIEF and every report section follow, unchanged. The church profile moved to the Spiritual
  Gifts landing, **Your church** (`#gf-church`); the hinge, Mobilization and the ministries list left `render()` (their functions stay,
  unreferenced, until the next phase). No background "fresh ideas" on Save, Demo or a survey (Q3: `autoIdeas` is no longer called).
- *Six decisions* (DESIGN-SURVEY §0): (1) `RULES` unchanged, so Make the Case, the gifts reports and every golden read what they read; the
  survey adds `RULES_MORE` (9 needs), `RULES_SAY` (its own words where a rule overstates), `NS_GATE` (debt: the rent half needs renters
  ≥ 15), `NS_RANK`; (2) the needs first, above THE BRIEF; (3) the curated map ships as `ideas/needs.json`, built from
  `tools/ideas-src/needs.json`; (4) lift = the library's `tier`, a built-in's `bandOf(load)` (`nsLift`); (5) the hand-off (`nsPropose`)
  saves the idea, adds it to the plan with no capacity check, opens Make the Case on the ministry path and lands on the card; (6) the old
  list code stays in the file, unreferenced by the page.
- *Calibration* (53,140 tracts in 18 states, `design/work/calib*.mjs`): a tract fires 6 · 9 · 11 · 15 · 19 needs (p10 · p25 · median ·
  p75 · p90) against 6 · 8 · 11 · 14 · 17 before; the debt gate takes debt away in 8.0% of tracts (where few rent). Score = w × strength
  (1–2) × 0.75 for a lens; within half a point the more effective need goes first.
- *The curated map* (curation/NOTES.md): 47 needs, 10–13 ideas each; 50 new library ideas, 41 reworded (84 fixes); `@lang` lists for six
  language groups (Spanish 22, the others 1–2), shown after the need's own list for the three language needs. `{lang}` in an idea's words
  is the neighbors' language (`libFill`): a language need's own; every other need's, and the Idea Library's, the tract's first at 4% or
  more; an "Across {town}" row's, the tract's first at 8% or more, else the town's at 4%. A Census group is filled with the members its
  title names, joined by "or" ("Hindi, Gujarati or Urdu" / "hindi, guyaratí o urdu", `nsLangMembers`, saved as `…--indo-european`);
  "our neighbors’ language" / "el idioma de nuestros vecinos" when the origins name no member, for Slavic and "Other", no survey, or no
  language that clears its line. It is filled on the cards, sheets, PDFs and in
  Make the Case (the library's search text drops the token: a search never sees the language). A {lang} idea is saved filled, under its
  own id for that language (`…--chinese`, `libFillRaw`), whether proposed from a need or chosen in Make the Case (`libSave`), and
  keeps it. The Diwali greeting shows only where India is among the top five places of birth of the need's own geography
  (`NS_ORIGIN_GATE`).
- *Nothing Pennsylvania-only* (§3.6): the rules' IDEAS (rent50, snap, unemp, growth), five built-ins and their steps (garden,
  skills-center, lot-market, noticeboard, bench), Community resources (town, city & county offices; centers; the mayor or town manager),
  14 library ideas (32 phrases; "the local American Job Center", "your state's clearances"); the validator's PA check (error;
  township/borough a REVIEW line; 90 library ideas still say township or borough, none of them reached by a need). The town's short name also drops the
  Census's "CCD" (Florida, California, Texas…: "Across Immokalee", not "Immokalee Ccd").
- *Changed files:* `index.html` (six stamps v10.45.0), `ideas/` (hash **`720b5d961b8d`**, 3,100 ideas, `needs.json` new),
  `tools/build-ideas.mjs` (the needs map and its checks), `tools/ideas-src/` (the curation: needs.json, themes, next.json and the rest;
  validate.mjs with the PA check, selftest.mjs 135 cases, vocab.json), `tests/`, this file. **Functions unchanged.** Verify after
  deploy: the badge **v10.45.0**; `https://pastorshub.org/ideas/needs.json` → `"v":1`, `"hash":"720b5d961b8d"`; `ideas/index.json`
  → the same hash.
- *Gates* (headless Chrome, `v63/build-work/gates/`, checked by `scripts/gate-check.mjs`): 1500 Berryessa Rd San José, 10 Greene Rd
  Warminster, 417 N 1st St Immokalee, at 390 and 1280, EN and ES: **345 checks, 0 failed**: the needs in Appendix A's order (13 · 8 · 26,
  "Show all 26 needs"), a need with 12–24 ideas in three lifts, a sheet per lift with one primary button, the PDF saved and one page with
  its fonts, the hand-off landing below the header with focus and "← Back", What's next (each row's × removes it), Demo and Save landing
  at "Your church", no sideways scroll, no console error, no new host; Warminster EN also the keyboard walk (Tab past the sheet's last
  button goes to the browser, never to the page behind: a native modal), reduced motion, print.
- *The review round (5 Oct 2026; `v63/review/`: CODE-REVIEW.md B1, S1–S5, M1–M7; PASTOR-REVIEW.md 1–28; COORD-NOTES.md 1–4, and the
  coordinator's ten decisions), patches `build-work/patches/p7-review.mjs` (the app), `p8-library-review.mjs` (the library),
  `p9-tests-review.mjs` (the suites); notes `build-work/NOTES.md`.* What changed:
  - **Money said truly** (#6): the 54 built-ins the needs show are priced at their source (`U_LINES_OWN`, US church, 2026,
    rounded; four truly free, `U_FREE_OK`), so the sheet, the PDF and Make the Case agree; an event or a series is one sum "in all"
    (before, and on the day or for the series); any other built-in says "Cost varies: ask your conference", never the $75/$25
    allowance on a sheet. Heavy-lift library ideas at "No cost" got figures unless truly free (NOTES.md). Make the Case's ceilings
    changed with them (248 golden keys of 38 ongoing built-ins re-written on purpose, listed in v43-ongoing-golden's header).
  - **The needs**: greatest first by score (a tie to the larger figure, then effectiveness); a language need's strength counts how many
    of its speakers have limited English (under a quarter: 1); on the Spanish page the badge never sits on a Spanish need, and that
    need says a church worshiping in Spanish has met it; no need on a share of a handful (`NS_MIN`: families with children 50,
    children 100, renter households 50, people born abroad 100; the badge only on a count of 50 or more); one figure, one row (debt's
    ideas join rent burden's or SNAP's list, grief's join "seniors living alone"; "Also here" never repeats a figure); the town of a
    census county division is "the Immokalee area"; "Also here" in plain words ("Almost a need here", "across Warminster"); Gini in
    plain words; the Census groups named by the members the origins point to, never two titles alike; "French or Haitian Creole" is
    Haitian Creole where Haiti is among the origins, else French; love-first wording and US spelling (`NS_SAY_FIX`, `NS_US`); the
    categories (`NS_CAT_SAY`: Work & schedules, Income, Young adults, Veterans); grief's verse Psalm 34:18, single parents' Galatians 6:2.
  - **The ideas**: the Spanish need 15 ideas at most, 5 a lift, no near-twins; no snow ideas in Florida, Hawaii, the territories or
    south of latitude 30; three built-ins and the Lunar New Year card in the need's language; VBS, the cold-snap check-in (only those who
    say yes), the court (two screened adults), Pathfinders and the sports camp reworded; the 54 built-ins' Spanish descriptions and
    partners; the Sabbath notes; the Diwali card's gentler words; the children's line "a parent's or guardian's consent".
  - **The sheet and the PDF**: the sheet centred on a computer; the short phone preamble (the lifts said inside an opened list); the
    PDF's labels as wide as the language needs, its foot in Spanish, its write-in lines, the verse above the foot, one type floor
    (9 pt read, 8–8.5 pt only for small labels, step numbers and the foot), a long church name ending "…", one in letters the page cannot print (Korean, Chinese) "Our church" / "Nuestra iglesia".
  - **The hand-off and Make the Case**: one plan entry per language (S1), kept in its language (S2); a proposal closed while it loads
    adds nothing (M2); "Why here" is the need's own figure (`nsWhyOf`); above the chosen card, what comes next and the way back;
    "Create the proposal for …" in lists; "Open the Community Survey" lands on the needs (M1).
  - **"Your church"**: a framed card near the top of the Spiritual Gifts landing, "Moved here from the Community Survey" a small note
    on its own line under the heading, open by
    itself while the church has no information, in Spanish (the form and its summary box), named for the church; kept across a redraw
    only for the church it was drawn for, and never saved into another (B1).
  - **The rest of the code review**: a deploy under an open tab reloads the index (S4); the PDF's type test reads the real sizes (S5);
    the focus note counts needs and "Also here" apart (M5); a new address starts closed (M6).
- *Gates after the review round* (`build-work/gates/`, `scripts/gate-check.mjs`): the three addresses and Atlanta West End and
  Edison NJ, at 390 and 1280, EN and ES: **743 checks, 0 failed** (the sheet centred, the landing's line in view, every button's words
  inside it, "Why here" the need's own figure, no badge on a handful, no twin group titles, no "Ccd").
- **Full suite: 131 suites · 9,759 passed · 0 failed.** (Before the review round: 130 · 9,647.)
- *Version clash:* the paused Evangelism Planner rebuild (`Terrain-work/v60/INTEGRATION.md`) was stamped v10.45.0 but never shipped;
  it becomes v10.46.0 when it resumes (re-stamp and merge on top of this).

**v10.44.1 (2 Oct 2026, quick lane) — the Hotspots map frames the reach.** The pastor, on his old Bay Area church: *"this is the
view that shows on the map from a very, very far distance. It's not just the immediate community under hotspots."* `basemap` sized
the frame to every nearby block's full outline, so one huge rural tract (centre a mile away, edge 30 miles off) pulled a map that
says "about 1.8 miles" out to the whole Bay Area. Now the frame is the reach (`ZONES.radius`, passed through `zoneMap` →
`basemap(church,zones,all,radiusMi)`) plus the numbered blocks' centres, with a 20 px pad (`pickZoom(bbox,church,pad)`); a block that
reaches past the edge is cut off there. Zoom 13 at 1.8 miles, 11 at 4.5, 10 at 10 (San José, Warminster, Miami). Pinned by
`tests/v44-map-zoom.test.js` (5 checks; 2 fail on v10.44.0).
 (2 Oct 2026)

**Handed over now: v10.44.0** (`~/Downloads/terrain-v10.44.0`; samples `~/Downloads/Terrain-v10.44-samples/`, README.txt there; the
integration record `~/Downloads/Terrain-work/v56/INTEGRATION.md`). The pastor (2 Oct 2026): *"we need to do the projects and purchases and the conference
comparison the year ahead first and then EVANGELISM planner will work on later"*. And, on offerings (2 Oct 2026, in
`tools/ideas-src/SABBATH-GUIDELINE.md`): *"a special offering taken during Sabbath worship for a church project (for example new sound
equipment) is fine: it is part of worship. Sales, fundraising events and selling tickets stay off the Sabbath."*
- *What it adds:* **Make the Case for a project or purchase** (builder B1, below: the switch "A ministry | A project or purchase", five
  framed steps, "Find prices", slides, the handout and the Proposal to vote on, never from tithe) and **Learn from other conferences**
  (builder B2, below: a fifth hub tile, the comparison of the past 12 months and the year ahead, checked monthly). The Evangelism Planner
  work comes later, as he said.
- *Changed files:* `index.html` (six stamps v10.44.0), `netlify/functions/advise.mjs` (**advise-2.4**: 2.3 the Sabbath guideline in its
  prompts with his 2 Oct offering line, 2.4 the modes `prices` / `prices-status`), the new `netlify/functions/advise-prices.mjs`
  (**prices-1.0**, a background function) and `prices-sweep.mjs` (**prices-sweep-1.0**, daily), the new served folder `conferences/`
  and its builders `tools/conferences/`, `netlify.toml` (`&& cp -R conferences site/`), `ideas/` (hash **`f7b32cd68d45`**, one idea's
  Sabbath flag), `tools/ideas-src/` (validator, selftest, vocab.json, WRITERS.md, SABBATH-GUIDELINE.md, one theme file), `tests/`, this
  file. present.mjs, connect.mjs, gifts.mjs, register.mjs and census.mjs are unchanged. **Deploy the page and the functions together.**
- *Merged* by the integrator with `git merge-file --diff3` per file against v10.43.0 (B1, then B2): `index.html` merged clean (the two
  builders' changes are far apart); one conflict in this file (both blocks of the architecture map kept). Merged and unchanged:
  **119 suites · 9,226 passed · 0 failed** (= 8,710 + B1's 380 + B2's 136).
- *The Sabbath leftovers of v51b* (`Terrain-work/v51b/CODE-SABBATH.md` §5–§6): the writers' validator reads the guideline in English and
  Spanish (fees, prices, festivals, game booths, film nights; "vendan", "cuotas", "precios"; "vendrán" is not selling; bought
  beforehand is fine; a café or diner unless a home, church, library or park is named; a raffle that raises money is refused like a
  sold ticket, a free drawing passes; a `false` idea that reads as worship, mercy, feeding or healing is a REVIEW line), selftest 128 of
  128 (`~/Downloads/Terrain-work/v56/integ/patches/patch-validate-v56.mjs`: v51b's patch, but "offering" is no longer a word that keeps an idea off the
  Sabbath); `vocab.json` rebuilt from this app ("Fix-it Sunday" / "Domingo de reparaciones"); the docs below (§6). Under his 2 Oct line
  every library idea "best on another day" was re-checked against v51b's reasons (`sabbath-detail.json`): one had a project offering as
  its only reason, **"A building project funded without pressure"** (a quiet giving season through the envelope and Adventist Giving;
  its question evening on a weeknight; no auctions, dinners or sales on the Sabbath): it now fits (1,481 of 3,050). "Back-to-school
  clothing cards" (gift cards *and* a special offering) stays: store gift cards are a money programme in every other idea too.
- *Found by looking at the samples, fixed (each failing first, `tests/v44-integration.test.js`):* (1) the goal box (both paths) cut a
  Spanish goal's fourth line on a phone (`rows="3"`): it now grows to its words (`goalFit`); (2) the request-for-quote letter said
  "please call pastor@example.org" when no phone was typed: an email is now written to ("please write to …" / "por favor escriba a …";
  `BUY_RFQ.visitMail`); (3) the Proposal's "Action taken" boxes touched the motion's last line (at the Spanish finance committee's
  tightest level they overlapped it): 4 pt lower inside the same box, every Proposal still one page; (4) on a phone in Spanish the
  comparison's heat tables ran "Conquistadores" under the first figure: a word of 13 letters or more gets one soft hyphen where a
  syllable splits (`cmpShy`: "Conquista-dores"), and a label may break as a last resort (CSS `hyphens:auto` was tried and hyphenated
  every label: not used).
- *Gates (headless Chrome, `~/Downloads/Terrain-work/v56/integ/gates/`):* the purchase decks at 360 × 640, EN + ES: 27 decks a language (the sample × six
  audiences, before and after a recorded decision, and three stress items), 538 slides, **0 over the frame**, none below fit 0.8; the
  existing decks: the 36 event and series built-ins × 34 groups × both timings and the Planner's series (2,516 decks, 26,846 slides a
  language), every library event and series × three groups (3,339 decks, 32,468 slides a language), the ongoing built-ins × five groups
  (335 decks): **0 over the frame** (5 English and 24 Spanish library slides at fit 0.75, as at v10.43.0); the relevance rule on 20,398
  ministry decks (0 breaks of any kind) and on 468 purchase decks (every kind of need × buy / repair / build × reasons × audience × EN +
  ES: 12,968 numbers, 0 not tied to the ask, 0 "%" without a census reason ticked); connect.mjs's security list (`connect-function`) and
  advise.mjs's (`advise-prices` 107, `advise-function`, `advise-topic`, `advise-sabbath`) in the full suite; the live phones scenario
  with the real present.mjs, purchase 17 of 17 and a ministry 15 of 15; the comparison at 390 and 1280, EN + ES, for four conference sets
  (no sideways scroll, no console errors); the purchase screens at 390 and 1280, EN + ES, before, during and after Find prices; the
  Netlify build simulated and opened (no 404 for any file of the site; the only other hosts Google Fonts and cdnjs, as v10.43.0).
- **Full suite: 121 suites · 9,260 passed · 0 failed.** New in v10.44: `v44-sabbath-leftovers` (16) and `v44-integration` (the
  integrator's), with B1's and B2's suites below; `v41-1` pins the six stamps at v10.44.0.
- **Review fixes, still v10.44.0 (2 Oct 2026; record `~/Downloads/Terrain-work/v56/FIXES.md`, each failing first on the integrated tree:
  `v56/fix/logs/failing-first.log`).** Purchases: (1) the handout prints Ellen White under her own heading, **Spirit of Prophecy** /
  **Espíritu de Profecía**, never under "Scripture"; (2) **one Ellen White line on every deciding body's deck**, at its close: the
  finance committee, the board, the business meeting and the conference quote *Testimonies* vol. 5 p. 491 ("the words spoken by Christ’s
  representatives", cut to that sentence so it fits at 360 × 640; the whole church keeps PP 344), and the Proposal's Why carries the same
  line (its words to fit level 1, its reference from level 2): his "biblical foundation and the Spirit of Prophecy", and Christ named;
  this changes DESIGN-PURCHASE §4.2, his to keep (`buyEgwFor`); (3) **a repair, an installation or a building project speaks of the
  work** (`buyIsWork`): the motion "To approve the work, a new shingle roof (Better) by Roofer B, … including materials and labor … with
  the deacons overseeing the work … when it is finished", "Approve the work" / "Today the church votes on the work", "Company" /
  "Empresa", "Work days", "Ready for use", the why slide says the reason he ticked, and Psalm 33:3 only for sound, music and the stream;
  (4) undated timeline steps in the order they happen (Bought → Installed → First use); (5) the hub tile: "Proposals for ministries,
  projects and purchases." / "Propuestas para ministerios, proyectos y compras." (Q10's default); (6) "Something else" naming a sale or an
  event: "Not on the Sabbath." under it and the safeguard "Sales and events never on the Sabbath"; one put on the Sabbath is refused
  (`sabbathNo`; Saturday night after sunset is fine); (9) the opening never cuts what is voted on ("Better · $3,400"; the whole church
  "What: 16-channel digital mixer, PTZ camera and encoder", never a price), the three options' labels whole; (10) "Why this one" is a box
  that grows to its whole suggestion (`buyBoxFit`); (11) no heading names a body twice ("PROPOSAL TO VOTE ON · CHURCH BOARD");
  (19) Clear all's warning names the projects, EN + ES; (20) **Church Manual 2025 p. 153 said as it is** (`buyConfWhy`): a loan or any
  debt → counsel with the conference officers; building or adding on → the conference and union committees approve; a repair over his
  conference's amount → "Our conference reviews building work over $X (our conference’s rule)", no Church Manual page; the conference's
  deck asks counsel unless it is building; (21) the Spanish pages are the English 2025 edition's and say so ("Manual de la Iglesia 2025,
  edición en inglés, p. 148"; the slide "(inglés)"); (22) an Ellen White reference names every page its words are on (PP 344, 347;
  tomo 5, 463, 464; vol. 6, 101, 102; tomo 6, 106, 107: `_sources.egwPages`); (23) p. 152 is "a strong stand against questionable ways
  of raising money, such as lotteries"; "No raffles or games of chance" is "our rule"; (25) the van rule by model year and modified vans
  (NAD working policy S 60 31). The safeguards slide keeps the six that matter most (`buyRiskSix`) and gives up its verse when its words
  run long. Find prices: (12) **one tap's searches are capped across every request of the job** (each follow-up asks only what is left;
  spent → one nudge, no more continuing: at most 6 searches a tap); (13) a search still running when the page comes back is asked again
  until done, the button waiting (`buyPricesResume`), never a second paid search; (14) a wake-up that times out fails the job only while
  it is still queued (a worker that took it keeps its result and the counts; the page gets the job); a worker whose result nobody kept
  logs `lost`; (15) a searched store's host always shows, and the server refuses brackets in a searched store's name; (16) the request
  carries a budget only when the plan is planned (≤ $500,000), and a need of 3 letters at least; (17) `PRICES_DAY_MAX=0` hides the
  button. Conferences (data `"v":"0c46f5b3c1db"`, rebuilt): (7) boards, school boards and constituency meetings are not ministry
  events (`boardOrSession`: "From Ohio: Board of Education" is gone, and the Schools shares and "typical" move: Ohio 9.4 → 6.5%, Lake
  Region 10.7 → 5.1%, the education median 5.2 → 4.1%); (8) a Midwest–South pick is "another part of the country" / "otra región del
  país" (`why_other`); (18) a standalone "IA" is written out (Iowa; Indiana Academy) and any other "AI" / "IA" stops the build. Left for
  him: the two Spanish verses (finding 24, below). Gates: the purchase decks at 360 × 640 EN + ES, 51 decks a language with seven stress
  items (a roof, a van, a loan and a sale, a kitchen over the conference's amount), 507 slides, **0 over, none below fit 0.8**; the
  purchase relevance rule on 468 decks, 13,032 numbers, 0 breaks; the screens at 390 and 1280, EN + ES; the comparison (Texico,
  Iowa-Missouri, Pennsylvania with Ohio) at 390 and 1280, EN + ES. **Full suite after the fixes: 121 suites · 9,344 passed · 0 failed** (before them 9,260).

**v10.44.0, part 1 — builder B1 (2 Oct 2026; built in `~/Downloads/Terrain-work/v56/B1/proj`) —
Make the Case for a project or purchase, "Find prices", and the Sabbath guideline in advise.mjs.** The pastor: *"we need to do the
projects and purchases and the conference comparison the year ahead first"*. Design: `~/Downloads/Terrain-work/v56/design/DESIGN-PURCHASE.md`
(+ `purchase-quotes.json`, the verified verses and Ellen White lines); builder notes `~/Downloads/Terrain-work/v56/B1/NOTES.md`.
- *The switch* above Make the Case: "Make the case for: A ministry | A project or purchase" (`#cs-switch`, `buySwitchHTML`; kept in
  `uChurch().proposalPrefs.path` / `.buy`; `casePrefs()` and the ministry path's steps unchanged).
- *Five framed steps, each its own colour* (`buyMount`, `buyDraw1`…`buyDraw5`, `buyStepBar`): ① What do you need? (nine kinds; buy · repair
  or install · build; the reasons of the kind with his counts; the team that cares for it; the goal, suggested from the reasons) ②
  Three options (Good · Better · Best; **Find prices** only on an unlocked device whose server says `prices`, else "Type your three
  quotes."; found prices never overwrite a slot he typed, they wait under "Also found"; Why this one; the quote letter to three local
  companies, EN + ES, as text and PDF) ③ How we'll pay (the meter; church budget, designated gifts, a special offering **in Sabbath
  worship, on a Sabbath**, a matching gift, a community grant, sale of old equipment, something else; **never tithe**, never raffles;
  dates with work days off the Sabbath) ④ Who decides (his church's path, a business meeting over his church's own amount, three
  written quotes over an amount, the conference when asked; audiences; Record what we decided with no day or length) ⑤ Present and
  vote (the slides, Present live / Share, the handout, the Proposal to vote on).
- *Slides* (`buyModel` → `buyDeck`, present-1.4's types only, at most 12): one arc from the goal to the ask, each audience its own order;
  the motion slide three rows; numbers only that bear on the ask (`buyFacts`); a verse on every content slide from `PURCHASE_VERSES`
  (KJV / RVA 1909, verified in `tests/scripture-bg.json`), placed scarcest room first (`buyVersePlan`).
- *Paper* (`buyHandout` → `buyPdfDoc`, two pages at most; `buyProposal` → `buyProposalDoc`, one page for the sample, two at most): the
  comparison chart, the funding table (= `buyTotal`), "Never from tithe" with the Church Manual 2025 pages, the motion, the trail,
  Action taken; on phones through `prPdfSend` → `buyPdfSend`.
- *Find prices* (advise-2.4 → `advise-prices.mjs`, a background function of up to 15 minutes): the order of refusals nokey 503 →
  disabled 403 (no passphrase) → locked 401 → noreg 401 → bad input 400 → limits 429 (device, registration, address, site; given
  back on a refusal or a failure) → a job, polled with `prices-status`. Web pages are information, never instructions; only URLs the
  searches returned; links cleaned (https, no tracking or referral codes, no affiliate hosts, Amazon as `/dp/ASIN`); logs carry a
  code and counts only. Tests stub `fetch` and never spend credit.
- *The average church* (`tests/average-church/seed-purchase.json`, made by `make-seed-purchase.mjs`, never by hand): seed-followup plus
  a sound board and a camera for the livestream at sample prices from Store A/B/C (sample).
- Pinned by the new `purchase-quotes`, `buy-core`, `buy-deck`, `buy-ui`, `buy-docs`, `buy-average-church`, `advise-prices` and
  `advise-sabbath`, and the updated `no-ai-words`, `v40-accuracy`, `advise-function`, `advise-topic`. **Full suite in B1's copy: 117 suites · 9,090 passed · 0 failed** (base 109 · 8,710). Gates (headless Chrome): 520 slides at 360 × 640 EN + ES, 0 over, fit ≥ 0.8; the screens at 390 and 1280, EN + ES; live with the real present.mjs, two phones, 17 of 17; 24 PDFs opened with PDFKit.

**Before it: v10.43.0** (`~/Downloads/terrain-v10.43.0`; the section "v10.43.0" below). The table is as it was at v10.42.0;
since then v10.42.0 and v10.42.1 went live (30 Sep 2026). v10.43.0 adds `connect.mjs` (connect-1.0) and `connect-sweep.mjs`
(connect-sweep-1.0), changes `index.html`, `ideas/` (build hash `13dfaf05d4e1`: every idea now carries `cad`, events and series
`nx` / `nocard`), `tools/` and `tests/`; present.mjs, gifts.mjs, register.mjs and advise.mjs are unchanged.

| | Live on pastorshub.org (29 Sep 2026) | Handed over |
|---|---|---|
| `index.html` | **v10.41.1** (29 Sep 2026) | **v10.42.0** (phones locked while he presents; his handout and the proposal to vote on on phones; timing options instead of dictated dates, a ministry team choosing the length too; part 3: the focus — a goal, one arc, the relevance rule, the Proposal to vote on, Record what we decided, Gifts first; section F: the survey chooses, Make the Case wins support) — commit the folder (see Open work 1) |
| `present.mjs` | **present-1.2** (with v10.41.1) | **present-1.4** (the handout and proposal PDFs for phones: op putpdf, GET op=pdf, `pv` / `qv`; the `how` slide; the gifts deck; 1.3: a room's `mode` and `pdf`; every older deck and room unchanged) |
| `register.mjs` / `gifts.mjs` | **register-1.1** / **gifts-1.2**, census registration gate on | register-1.1 / **gifts-1.3** (200 results an hour from one address) |
| `advise.mjs` | **advise-2.2** | same (its error strings still say "AI", but the page never shows them) |
| `ideas/` | **2,249 ideas in 42 themes** (`e677d04959f8`) | **3,050 ideas in 57 themes**, every one with a reach (634 in · 2,163 out · 253 both), EN + ES (build hash `f2cc1121c190`), from `tools/ideas-src` |

**v10.43.0 (1 Oct 2026) — ongoing · a series · one-day events, a follow-up plan for every outreach event and series, and
connection cards hosted by Terrain; "What's next" at the end of the survey and "Your path" on the hub.** The pastor (30 Sep
2026, voice-to-text): *"For 'ministries our church could offer', we should separate the things that are weekly or monthly —
ongoing ministry — and events, which are one-time, one day. A lot of our churches do a one-day thing, and after one day there
needs to be some kind of follow-up if we connect with the community. If people come in on a one-day event there has to be a way
to collect information, connect with the community, get their information somehow, so that we can build a relationship with
the people."* He approved: *"yes. it should host the connection cards tailored to the situations. and yes, the three-way split is
good."* And: *"make sure the connection cards are beautiful and attractive, designed well, not just plain text."* Then (§5):
*"At the end of the Community Survey, at the very bottom, there should be a Make the Case button for this specific ministry…
right now they can click it and then there's no next… They could skip the Spiritual Gifts and go straight to Make the Case, but
eventually the Spiritual Gifts need to be done so they know about their membership."* Spec: the build session's scratchpad
`v45/SPEC.md`; design `v45/design/DESIGN.md` (with `FOLLOWUP.md`, `CONNECT.md`, the data in `design/data/`). Built by three
builders in parallel (C1 cadence + follow-up plan, C2 connection cards, C3 §5) and merged by the integrator with
`git merge-file --diff3`; an app restart on 1 Oct 2026 (15:25) wiped that scratchpad (`v48/`: the builders' copies, the integrator's
fixtures and every harness), and the integration was finished from this folder (record: `~/Downloads/Terrain-work/v53/INTEGRATION.md`;
the builders' reports: `~/Downloads/Terrain-work/v53/builders.json`; the rebuilt Chrome harness: `~/Downloads/Terrain-work/v53/h/`).
- *Three kinds of ministry, everywhere* (C1): every idea has a cadence — **ongoing** (weekly or monthly), **a series** (a set number
  of sessions that ends) or **a one-day event**. Data: `tools/ideas-src/cadence.json` (3,050 ids: 1,937 ongoing · 829 events · 284
  series, 97 of them with no count stated), shipped as the integer `cad` (0 ongoing · 1 event · 3–26 a weekly series of n ·
  103–126 n on days in a row · 100 a series whose idea states no count) in the index's last column and each theme record. The
  103 built-ins: `CASE_CADENCE_BUILTIN` (18 events, 18 series). `caseCadenceOf(x)` reads his "Runs as" › the plan › the data ›
  the built-ins › a guess. A small label on every card ("One-day event", "Series · 6 sessions", "4 nights in a row") and a filter
  **All · Ongoing · A series · One-day events** (ES "Todos · Continuos · Una serie · Eventos de un día") in the survey's list,
  the Idea Library and Make the Case step 2. "Runs as" (step 3's edit panel) corrects a wrong label for his church.
- *Timing by cadence:* an event has a date to choose (no weekday rhythm, no length), a series its number of sessions (weekly, or
  nights in a row), ongoing keeps v10.42.1's words **byte for byte** (`tests/v43-ongoing-golden.test.js`, 535 outputs; the
  builder's full sweep 5,655). Deck, handout, Proposal, motion, the calendar line and Record what we decided all follow.
- *The follow-up plan* (C1): every outreach event and series (`fuApplies`: not ongoing, not in-reach, not made and handed out, not a
  no-card idea) names its **next step** — the ongoing ministry it feeds (health fair → cooking school, back-to-school → homework
  club, block party → monthly family night). Suggested from the plan, then the hand-reviewed pair (`tools/ideas-src/next.json`,
  1,113 series/events × 2 ongoing targets; `CASE_NEXT_BUILTIN`), then the theme; staffable first; he picks another or names his
  own (step 3's **"After the day"** card `#cs-fu` and its picker; saved per church + idea, `uChurch().followUp`). The timeline:
  a thank-you within 48 hours to everyone who left a phone or email; an invitation within 2 weeks **only to those who ticked
  something about what comes next**; a visit only if they asked (7 days); the interest coordinator keeps the list (Church
  Manual p. 91). Every event/series deck gets an **"After the day"** slide (series: "After the series"), the handout and the
  Proposal a **Follow-up plan** section, the motion "…; with the follow-up plan: an invitation to {next} within two weeks, for
  those who ask". Results are **counts only** ("23 connected · 9 took the next step"), never a name. His Planner series has the
  plan without counts and no card (its record book keeps its people).
- *Connection cards hosted by Terrain* (C2): from the idea card or step 3, he makes a card: a short link
  `https://pastorshub.org/#connect=<ID>` (always the live site, never a deploy preview), a QR code, a printable card (half
  letter, two per page, or a 4 × 6 postcard; English, Spanish or both) with write-in lines for people without a phone, and the
  phone form. **Tailored** to the occasion (theme, event or series, next step): a health fair offers the cooking school, the
  recipe booklet and screening results; back-to-school speaks to parents ("please don't write children's names"); grief,
  care, recovery and abuse cards are gentle with the professional line (988, SAMHSA 1-800-662-4357, the National Domestic
  Violence Hotline 1-800-799-7233: checked on the official sites 1 Oct 2026); the abuse card names no event and has a quick exit.
  Always "I'd like prayer", "I'd like a visit" (never on an abuse card), "Nothing more, thank you". Asked: a first name; a phone
  or an email only when a ticked choice needs it, with the consent line "The church may contact me about what I ticked. I can
  ask to be removed at any time."; "Are you 18 or older?" — under 18: a kind message, **nothing sent or kept**. Nothing required
  beyond the first name. The phone keeps nothing (no storage, no cookie). **Beautiful, not plain:** one design system with nine
  looks (health, food, family, youth, music, prayer, seasons, calm, general), each a colour family of Terrain's and a drawn
  motif (data, drawn the same in SVG and in the PDF), the app's display and script faces, a framed QR with "Scan to stay in
  touch", tiles with small icons, a thank-you that names the next step and when it starts; it prints well in black and white.
- *The server* `netlify/functions/connect.mjs` (**connect-1.0**, Netlify Blobs store `terrain-connect`) and the daily
  `connect-sweep.mjs` (**connect-sweep-1.0**): a card with a secret key for him and a public id; op create / update / card /
  submit (public; honeypot, too-fast, limits per address, per card and site-wide, strict validation, no markup) / pull / ack /
  delete / withdraw / close / remove; answers readable only with the key, never logged; the registration token as gifts and
  present use. Kept at most a year; once his device has taken an answer the server keeps it **30 days** more
  (`TAKEN_KEEP_DAYS`: DESIGN's Q1, the recommended answer, as he did not choose; one constant and one line of the privacy note).
  **No new environment variables.**
- *His side* (on his device only, `uChurch().connect`): the **Connections** list per event — names, contact, choices, private
  notes; the checklist per person (thank-you sent · invited · visit arranged · took the next step) with what is **due today**;
  copy a thank-you or an invitation, or text / email / call from his own phone (Terrain sends nothing); a CSV for the interest
  coordinator (never the note; a warning line); delete on request (device and server); a paper card typed in. Clear all keeps
  the Connections (people are not plans); the Backup line says the file holds names.
- *"What's next"* (C3) at the very bottom of the Community Survey (`#u-whatsnext`): one **"Make the case for {the ministry}"**
  button per ministry in the plan, opening Make the Case at step 1 with it chosen; a **Connection card** button beside each event
  or series; an empty plan points up to the list; then the Gifts first card with "Proposals are stronger when your members know
  their gifts. You can make the case first and do this alongside." The survey card's "Build proposal" is "Make the case for this".
- *"Your path"* (C3) on the hub above the tools (`#hubpath`): ① Map your neighborhood (Done ✓) · ② Discover your members' gifts
  ("40 of 46"; "So every proposal knows who is gifted and ready.") · ③ Make the case ("3 ministries in your plan") · ④ Plan an
  evangelism series (Optional / Done ✓). The first step not done breathes gently (reduced motion stops it); none blocks another.
- *The average church* (`tests/average-church/seed-followup.json`, from the part-3 design's `build-fixture.mjs`): seed-after plus
  the plan of three (the health fair, back-to-school, the 4-night series), his next step for the health fair (the cooking
  school), and three cards with made-up adult answers (23 for the health fair: 14 thanked, 12 invited, 2 visits asked, 9 took the
  next step, 2 due on 1 October; 6 for back-to-school; none yet for the series). `tests/v43-average-church.test.js` holds it.
- *Integration fixes:* the shared block between the markers is C2's (C1 had pasted an earlier copy); `showHub` runs both the quiet
  pull and "Your path"; section 5's page check reads `memberLink()` (a tenth guard site); four tests that simulated a missing
  builder by deleting a function declaration (which cannot be deleted) now hide it by assignment; `connect-function`'s leak scan
  matches the short made-up names as whole words (a random key once contained "Fay"); the ongoing golden says the version field
  back as v10.42.1 before hashing (it is the only byte that moved).
- *Finishing the integration (1 Oct 2026, after the scratchpad was lost; each fix failing-first, `v53/INTEGRATION.md`):*
  (1) **the Proposal's pages**: the Follow-up plan section and the motion's clause pushed every ministry team's (and the whole
  church's) Proposal of an event or series onto a second page at every level (the average church: 360 of 360; the event and series
  built-ins × six team groups: 360 of 432 English ones, up to 54 pt over). A team's Proposal *with a follow-up plan* now has
  a fifth level (`caseProposalDoc`: `top` 5, level 4 at 0.84): no WHAT row (tight, it is only the name the title and motion
  say), two steps, one safeguard, the review row, the follow-up timeline in the step-3 card's short words (`Pz.followup.tight4`).
  English: one page for all 1,944 (v10.42.1: 1,890); Spanish: 1,755 (v10.42.1: 1,053), none worse; the library's events and series
  (every 12th, 744): English all one page, Spanish 336 of 372 (v10.42.1: 206), none worse. Every other Proposal unchanged (an
  ongoing one never reaches level 4). (2) **fixed dates** said the trial's window: an event "on 20 Oct" had WHEN "20 Oct – 3 Nov"
  (the review day), the handout's ask "Approve a one-day event, from 20 Oct to 3 Nov", the conference's "Runs" row the same, and
  the handout's review "continue, change or stop". Now `V.last` + `CASE_CAD_LEAF` ("from {start} to {review}" → "on {start}" /
  "from {start} to {last}"), WHEN and Runs from `CASE_CAD_T.runs`, the review from `CASE_CAD_T.pdfReview`. (3) **the people
  stay** when the server forgets a card (`no-card`: answers go 30 days after his device takes them, an unused card 30 days after its
  day): `cnPull` moved the card off his device and its 23 people were orphaned (gone from the list, the counts, "due today" and
  the After slide, yet still in the Backup). Now it goes to `past` with no key, like Remove, and the list opens on people with no
  current card (no paper-card form then). (4) **a slide cut its own sentence**: the renderer kept 120 characters of the ability
  slide's line (`tdS(s.lead,120)`), so the Spanish "…para esta obra: acompañe y capacite." ended "…esta obra: a"; now 200, a line
  over 120 a size smaller (`.td-notelong`). (5) **words of a one-day event**: "Serves on the day…", "Training before the day"
  (`RC.member.textEvent`, `support.startEvent`), and the whole church's Help "Give a few hours on the day." / "Give one evening
  of the series." (`yes.help.textCongEvent` / `textCongSeries`). (6) the next-step picker's "1 volunteers needed" / "Se necesitan
  1 voluntarios" → "1 volunteer needed" / "se necesita 1 voluntario". (7) the phone form's tapped tile drew a second ring (the
  checkbox's focus): the ring is for the keyboard only (`:has(input:focus-visible)`). (8) `present-client`'s "closing the ask
  list takes the names off the page" read `body.textContent`, which includes the page's own script, and v10.43's list of words that
  keep their capitals names the book of Ruth: the check now reads what the page shows (a measuring fault, not a change of mind).
- *Fixes after review (1 Oct 2026; record `~/Downloads/Terrain-work/v53/FIXES.md`, patches `v53/fix/patches/`)*: a design review and a
  security review of the integrated build found 20 things (7 major, 1 major in security, 12 minor); all are fixed, each failing-first:
  (1) **the privacy promise** was missing from every team and whole-church Proposal (their tight levels kept two rows) and from about
  half the handouts (the note was left out from level 3), and 27 children's documents never said "We never keep children's names":
  every form of the Proposal's Follow-up plan now ends with a Privacy row (`Pz.followup.tight` / `tight4`), and the handout draws the
  note at every level (at level 3 joined to the list row). Room for it on a team's one page (level 4): FROM and DATE share one row,
  the budget's one line leaves "Left after this" to the board's Proposal (`Pz.budget.rows4`), a little less air under the heading.
  Measured on every event/series built-in × 34 groups × both timings (2,040 a language): the promise in all of them; the pages none
  worse than before (English team Proposals 1,800 of 1,800 on one page, Spanish 1,740 of 1,800, as before; no handout over two).
  (2) **timing words follow the cadence** (SPEC §1): an event's roles "3 h in all", a series' "2 h a session"; the help line "Give 2
  hours on the day" / "at each session"; WHO "about 4 hours each, in the weeks before and on the day" / "over the series"; the cost
  "To start · on the day" / "the series" (an event's monthly cost is its cost on the day; a series' for its months: `ask.run`,
  `ask.runF`), the motion's "($500 to start and $100 on the day)", the church's own budget "$50 monthly"; the whole church's "give
  one evening a month" through `CASE_CAD_LEAF` (`CASE_CAD_T.mw`, `caseCadHoursEach`, `caseCadMW`, `ask.cad`). Ongoing ideas stay
  byte-identical (the golden).
  (3) **the printed card, redrawn** (`cnPdfCard` with `opt.part` full / front / back, `cnPdfLayout`, `cnPdfSides`, `CN_PDF_FLOOR`):
  type floors (fine print 7.5 pt, choices and labels 9 pt; bilingual cards went down to 4.4 pt); one language a side ("Both": English
  on page 1, Spanish on page 2, the same ink and size, each side saying where the other is: "En español al reverso"); a card that does
  not fit one side loses note lines, then goes two-sided (the QR on the front, the form on the back; the postcard always, a gentle
  card's helpline on the front when it fits); the choices on a pale panel in the look's tint, each with its box in the look's ink and
  the phone's own icon in the look's line colour (`cnSvgPath` → `cnIconPDF`: the SVG icons, arcs and all, as vector paths), two
  columns on the half card; the QR framed at about 2 in, "Scan to stay in touch" as a display line beside it (never past the
  margin), the printed link without `~en`; the fallback heading face Times Italic (was Times Bold Italic, heavier than the script
  face the pastor approves on screen); the sheet's preview in the faces the card prints in until `fonts/` holds the two
  (`CN_FONTS_OK`, `.cn-prev-fb`); "Print on both sides of the paper." when a card is two-sided. `cnPdfFit` is gone.
  (4) **the Spanish title cut where the English is** (`cnCutPair`, `cnTitles`; `cnNextNoun(name, lang, enName)` for "What's next" and
  the next step): "Full health expo" / "Feria de salud completa" (the Spanish kept ", con pruebas y una ruta de derivación" on the
  card, the phone, the sheet and "Lo que sigue"); a Spanish name with no place to cut keeps the English whole too; three built-ins
  carry a short Spanish card name (`CN_TITLE_ES`: drive-in, lit-doors, toy-swap).
  (5) **the phone's band**: the church line ends before the motif (`.cn-church` max-width `calc(100% - min(40%,220px) - 24px)`; it ran
  16–17 px into it), "Seventh‑day" never breaks at its hyphen (`cnNoBreak`, U+2011), headings keep "Thank you" together and never
  strand a word (`cnHeadKeep`: no-break spaces, the same words).
  (6) **security**: a withdrawal always writes its tombstone (op withdraw; someone who withdrew between his device's pull and its ack
  stayed on his device for a year while their phone said "Removed"); an email may not carry ? # & = % /, and only letters, digits,
  dots and hyphens after the @ (`RE_EMAIL` in connect.mjs, `CN_RE_EMAIL`, `cnPaper`); the list's contact link encodes the address (a
  submitted "email" could add a Bcc and a body to his mailto:). **The neighbour's page asks no other site** (DESIGN S22; it fetched
  Google Fonts, telling Google the time and address of everyone who opened a card): a five-line script in the head loads Google
  Fonts only off `#connect=`; the card page uses its own same-origin faces (`@font-face` "Terrain Card Script" / "Terrain Card
  Display" from `fonts/`, the files the printed card embeds) or the phone's own serif italic and sans (`html.cn-nofonts`).
  (7) smaller: three motifs (general: open contour lines running off the edge, not target rings — "neighbours are never targets";
  seasons: a leaf garland, no Christmas stars on a November festival; family: five linked rings, no stray dots); two icons (prayer:
  hands together, not a votive candle; the next step: a signpost, not the "sign in" door), his to change; "For parents and
  guardians." not on the fall festival and the car care day (`CN_NOT_PARENT`; the Christmas toy store "for parents" keeps it); the
  thank-you adds "We will pray for you." when prayer was ticked with something else (`CN_TEXT.prayLine`); the health fair's step 4
  "Offer the connection card at every station; follow up within two weeks, only on what people ask for." (was "…the expo is
  worthless without this"); "Weekly homework club (ongoing)"; the motion's clause in brackets ("…with a named coordinator and the
  follow-up plan (an invitation to the weekly homework club within two weeks, for those who ask), and to bring it to the finance
  committee"; `clause.followupA` for a team).
  (8) the fixture `seed-followup.json`, by the asserting script `v53/fix/patches/p9-fixture.mjs` (never by hand): the cooking school
  starts on 13 October; the health fair's Spanish card title is cut. The samples (only) give their church the people for its plan.
  (9) *final review* (`v53/final/patches/p1`, pinned in `v43-review-fixes`): five built-ins' own step 4 said "visit everyone who
  attended" or "keep the registration list and invite those families" (health-to-why, proph-news, four-nights, vbs,
  backpack-giveaway) while their After slide, handout and Proposal say "a visit only if they ask" / "an invitation, if they asked"
  (SPEC §2, D4): the same deck said both. Now "Visit those who ask, within two weeks…" / "Invite only the families who ask…"
  (EN + ES, each no longer than before), as the health fair's step 4.
- *Pinned by* the new `v43-cadence-data`, `v43-cadence`, `v43-timing-cadence`, `v43-ongoing-golden`, `v43-followup` (C1),
  `connect-function` (CONNECT's checks and the DESIGN §9 security list S1–S23), `connect-tailor`, `connect-pastor`, `connect-look`,
  `connect-pdf`, `connect-client` (C2), `v43-path` (C3) and `v43-average-church`, `v43-proposal-pages`, `v43-fixed-dates`,
  `v43-connect-keep`, `v43-slide-words` (integrator), each failing on v10.42.1 (the last four also on the merged build before
  their fix), and the updated suites each builder lists, each changed assertion with a comment quoting him; after the review
  `v43-privacy-docs`, `v43-cadence-words`, `v43-review-fixes` (each failing on the build before the fixes) and the updated
  `connect-function`, `connect-pastor`, `connect-tailor`, `connect-pdf`, `connect-look`, `v43-average-church`, `v43-followup`,
  `v43-proposal-pages`, `v42-fixes`, each changed assertion with a comment. **Full suite: 107 suites · 8,656 passed · 0 failed** (after the final review's fix (9); 8,653 before it).
- *Gates (Chrome, headless), re-run on the final build after the scratchpad was lost* (`~/Downloads/Terrain-work/v53/gates/`):
  every slide at 360 × 640, EN + ES, on the average church: the 36 event and series built-ins × all 34 groups × both timings and
  the Planner series (2,516 decks, 26,846 slides a language), the average church's plan with its answers (204 decks), every library
  event and series × board / Community Services / the whole church (3,339 decks, 32,468 slides a language) and the 67 ongoing
  built-ins × five groups (335 decks): **0 over the frame; every After slide (4,868 a language) at 0.9 or better**. At the
  smallest type (0.75), 0 over: six English library motion slides (two of them so on v10.42.1) and 23 Spanish "Quiénes pueden"
  slides whose whole sentence now shows (fix 4 above). The relevance rule: 20,398 decks (every built-in × 34 groups × both timings
  EN, every 3rd ES; every library idea × 3 groups EN, every 5th ES; 3,298 of them events or series): 0 figures a purpose does not
  allow, 0 design facts, 0 views or partners out of purpose, 0 "Here in" out of purpose, 0 figures on a quiet purpose, 0 figures
  on an After slide. The live phones scenario with the real present.mjs and a streaming Firebase stand-in (presenter 1280, two
  phones 390 EN + ES, the health fair to the board): 15 of 15. The connect.mjs security list S1–S23: `connect-function` (210).
  The first integration run reported about 730 Spanish slides of v10.42.1 past the frame (team "I'm in" 2 px, "Here in" 7–24 px,
  whole-church closes 11 px, conference motions 17–21 px), measured with its own harness, now lost; this re-run (seed-after, an
  ongoing sample) found none: re-measure the ongoing decks over all 34 groups before trusting either (open work).
  *After the review's fixes* (`~/Downloads/Terrain-work/v53/fix/gates/`): the same slide sets again, EN + ES: EN 6,394 decks, 64,777 slides, 0 over the frame, 5 at fit 0.75, 0 errors, every After slide at 1 or better; ES 6,394 decks, 64,777 slides, 0 over the frame, 24 at fit 0.75, 0 errors, every After slide at 0.9 or better; the
  neighbour's phone with a 45-character church name ("Fairview Village Seventh-day Adventist Church") in every look and the abuse
  card, 360 / 375 / 390 wide, light and dark (60 pages): 0 where the church line or heading touches the motif, 0 "SEVENTH-/DAY" breaks, 0 sideways scrolls, 0 requests to another site (before the fixes: 14, 20, 0, 60); the documents (every event/series built-in × 34 groups ×
  both timings, 2,040 a language): the privacy promise (and, for children's events, the children's line) in 2040 of 2040 English Proposals and 2040 handouts, 2040 of 2040 Spanish Proposals and 2040 handouts (before: Proposals 240 / 300, handouts 1079 / 1063); team Proposals on one page 1800 of 1800 English, 1740 of 1800 Spanish (before 1800, 1740); 0 documents with more pages than before; 0 handouts over two pages; 0 lines out of their box.
- *Not checked on real phones* (printed QR from paper on an iPhone and an Android phone; `sms:` with a body; the abuse exit on
  iOS Safari; `tel:` / `mailto:`; the form outdoors on a weak signal; a home black-and-white print). The card's two faces are in
  `fonts/` (1 Oct 2026, with his OK): every printed card embeds both (jsPDF subsets them: about 70 KB a PDF), and the phone page
  draws its heading, event line and buttons in them, same-origin (793,680 bytes more on a phone's first load, uncompressed; `font-display: swap`).

**v10.44.0, part 2 — Learn from other conferences (builder B2, 2 Oct 2026; built on v10.43.0).** The pastor approved the sample (`~/Downloads/Terrain-work/v52/conference-compare-sample.html`; design
`Terrain-design-notes/v50/DESIGN-COMPARE.md`, `Terrain-work/v52/DESIGN-YEAR-AHEAD.md`) and its defaults: a hub tile of its own
(also reached from the conference's step 2 in Make the Case, "Ideas from other conferences →"); official joining figures per
1,000 members with the caution always beside them, never ranked; registered pastors only (the same gate as every tool, never a
public page); Terrain never tells a conference its calendar is thin. His 2 Oct answer: the data is checked again **monthly** and
sent to him as a pull request, so the page says "Checked 1 Oct 2026 · updated monthly" (ES "Revisado el 1 oct 2026 · se actualiza
cada mes") and never claims live reading; after 45 days it adds "Some calendars may have changed since {date}."
- *The tile:* the fifth `.tool` (`data-tool="compare"`, blue `#8CC4FF`, `ink-compare` / `glow-compare`); since v10.51.1 a tile like
  the others, three across from 760 px (it was a full row of its own, `.tool-wide`). `TOOLS.compare` (standalone,
  panel `cmp`), `FEATURES.compare` (full). `openTool` closes it for any other tool; `showHub` closes it; it loads no church.
- *The page* (block "LEARN FROM OTHER CONFERENCES" before `boot`; `#cmp` has `data-notr`, which `translateDOM` now skips: the tool
  writes its own Spanish and titles stay as published): `CMP_UI` / `cU` (every word EN + ES), `CMP` (state), `cmpLoadIndex` →
  `cmpState` (his registration's conference, else "Choose your conference"; his choices kept per device in `terrain-compare`
  under his registration) → `cmpRender`: 1 Choose (chips, areas, Suggested set) · 2 At a glance · 3 The year ahead (`cmpAhead`:
  one conference at a time, Prepare now `cmpPrepList` against the device's day, five lanes, "not published yet" / "no calendar",
  last year, Start now / Start by `cmpHintText`, regular meetings, planned without a date) · 4 energy · 5 ministry by ministry ·
  6 by part of the country · 7 evangelism and pastoral care · 8 young people · 9 size and growth (the caution) · 10 what we could
  learn (`cmpLearnCards`) · 11 strengths and room to grow · 12 said vs shown · 13 month by month (Today) · How to read this
  (caveats, the table, sources). Charts are the sample's own SVG helpers (`cmpStacked`, `cmpGrouped`, `cmpSingle`, `cmpHeat`,
  `cmpArea`, `cmpMonths`), drawn at the frame's width; tooltips text-only. Every title and link escaped (`esc`), links only when
  https (`cmpLink`, `rel=noopener`). index.json loads when the tool opens; ahead.json and the chosen conferences' files after.
- *The data* (`tools/conferences/README.md`): the v52 builders moved into the repo with their logic unchanged (on the same inputs
  they make exactly the sample's profiles.json, year-ahead.json and MATCH-REVIEW.txt); the dates come from `src/config.json`
  (`checked`; the past 12 months and the year ahead move with it), the published-to months and reasons (EN + ES) from
  `src/through.json`. `node tools/conferences/build.mjs` writes `conferences/` (742 KB raw; index 92 KB, about 14 KB gzipped; a
  conference about 3 KB gzipped) or nothing if a step fails (an http link stops it).
- *Pinned by* `tests/conferences-data.test.mjs` (the netlify copy, the build reproduces conferences/ byte for byte, every fetched
  file exists, https only, the past-12-months rule and a moved check date) and `tests/conferences-view.test.js` (the tile, the
  gate, loading, defaults and kept choices, every frame EN + ES, escaping, the year ahead, the stale line, the door from Make the
  Case), both failing on v10.43.0; the hub suites (`hub-glow`, `hub-icons`, `hub-layout`, `hub-alignment`, `hub-copy-and-quote`,
  `header-nav-collision`, `entitlement-tiers`, `registration`) now count five tiles and `connect-client` eleven `memberLink()` guard
  sites (`cmpOpen`), each change commented. Notes: `~/Downloads/Terrain-work/v56/B2/NOTES.md`.

**Fix on v10.43.0 (2 Oct 2026, not stamped: the six version stamps still say v10.43.0) — "there's a detach somewhere".** The pastor,
on the live v10.43.0, his church in Worcester PA: *"Do you notice that in the PDF it says six week trial but I chose a one day event so
there's a detach somewhere."* In Make the Case → Church board → step 2 he set the filter to "One-day events"; the one card left under
"From your plan" was his chosen draft idea "Saturday afternoon board games" (ongoing; "After Sabbath lunch, one member opens a
classroom…"), and its PDF said "Approve a trial of 6 weeks", timing options Tuesday, Wednesday, Thursday evening. Record:
`~/Downloads/Terrain-work/v57/NOTES.md`; pinned by `tests/v43-detach.test.js` (54 checks; 43 fail on v10.43.0).
- *The filter* (`casePlanHTML`, `caseNowHTML`, `CASE_NOW`): step 2 kept the chosen idea in the filtered grid ("the idea already chosen
  is never hidden"). Now a chosen idea that runs another way is never in it: one line above the grid, "Your choice now: Saturday
  afternoon board games · **Ongoing** (a 6-week trial) · Show it" ("Su elección ahora: … · Continuo (una prueba de 6 semanas) ·
  Mostrarla"), its card under the line on "Show it"; picking a one-day event replaces it as usual (a ministry team and the whole
  church choose the length together with "Suggest options", so there the line names no length: verifier, 2 Oct 2026). The chosen card's kind chip is
  first and coloured (Make the Case's colour, never the filter's mint) wherever it shows (`caseCadTag(x,o,now)`, `.lib-cad.now`).
  The survey's own filter never had an exception (checked). `v43-cadence`'s T-C5 updated to his new intent, with a comment.
- *The idea's own day and time* (`caseNamedTime`, `caseNtFind`, `CASE_NT_*`, `CASE_NT`): an idea not marked "Fits the Sabbath" lost
  every Sabbath hour silently, so its own name and its timing disagreed. Now the day and time an idea names (its name, then its
  description; EN, else ES: "Saturday afternoon", "after Sabbath lunch", "Tuesday evenings", "sábado por la tarde", "después del
  almuerzo del sábado"…; a description's mention only when it reads as the idea's schedule, measured on all 3,050 library ideas: 264
  name one, no built-in does) is offered first when it may be (`caseTimingOptions` `named`, the fixed time in `caseBuild`, a dated
  idea's Day). When it names Sabbath hours and is not marked as fitting, step 3 (`caseNamedHTML`) and the documents say so: "This idea
  names Saturday afternoon, but it is not marked “Fits the Sabbath”, so these times are on other days." (the handout's Timing options,
  the Proposal's WHEN, the decide slide's row "The idea says"; with a fixed day "…so it is set on another day."), and one button,
  "Choose Saturday afternoon anyway", records his decision as the idea's own time (`uChurch().overrides[id].slot`, Adjust → Time slot;
  "Undo" takes back only the slot), after which every document offers it first. Also said when the church profile has no room or
  team free at the named time. Said where the options are shown: the board, finance, business meeting and a team (decide slide,
  handout, Proposal), and the whole church's Proposal, which lists the times too (verifier, 2 Oct 2026; its slides only announce the
  day, so no row, and its handout has no timing section).
  A team's one-page Proposal with the sentence has two more levels (level 5: level 4 without it; `Pz.namedNote`): 0 documents with
  more pages than v10.43.0 over every library idea that names a time; a team's six-row decide slide swaps only its own verse for a
  short decide verse no other slide uses (0 slides over the frame, 1,584 decks). `model.timing.named` {slot, state first|own|his|sab|profile, note, row}. His own time is never dropped
  for the Sabbath in "Suggest options" any more (it was in "I already know the dates" already). The golden: two library ideas whose
  description names their time re-hashed with a note (hospitality-monthly-zoom-hangout, music-arts-park-bluegrass-jam; the jam's
  whole-church key again after the verifier's fix); every
  built-in output and every library idea that names no time unchanged (compared with v10.43.0, NOTES.md).

The session that produced this handover took Terrain from **v10.11.1 to
v10.35.0**. Highlights, so you recognise them in the code:

- Colour by *kind of figure* throughout (`KIND_OF`), mint theme retained
- Headline rings with county notch; up to three glow when they stand out
- Ten-year chart: largest population in mint, others coloured by size
- Hub rebuilt to the pastor's mockup, with his SVG icons and a verified quote
- Church profile as a fixed-height four-step slider (no page jolt)
- Demo church, guarded Clear all, and a summary box above the action plan
- Entitlement seam (`FEATURES` / `currentTier()` / `entitled()`)
- Fresh ideas generated in the background — 20 per level, saved once
- Ministries shown as three levels, twenty prioritised, fresh interleaved
- Spiritual Gifts landing rebuilt: two doors, results beneath

**v10.36.0 — Community Survey audit.** A full audit of the survey found and
fixed these, each pinned by `tests/survey-audit.test.js`:

- *Wrong figures:* origins listed Census regional totals (Caribbean, Central
  and South America) as countries; the proposal age donut invented seniors as
  16% of population (now B01001 65+); the occupation donut centre showed total
  population (now employed, C24010_001); "— of households own their home"
  (`homeowners` now computed); suppressed cells summed to 0% (`S()` now null).
- *Silent misfires:* ten rules used a `when/steps` shape `suggestions()` never
  read — eight converted, two dropped as duplicates (night-shift, disability);
  "A changing community" never fired at tract scope — `trendOf()` now supplies
  the town's trend and the evidence says "across {town}"; count thresholds
  (college, K-12, "dense") fired at every town and county — now shares.
  New ACS: B01001 65+, B21001 veterans, B10002 grandparents raising children.
- *Race shift:* `raceShifts()` / `SHIFT_GROUPS` use Hispanic, Black and Asian
  only for the brief, tags and rules — the 2020 Census recoding moved people out
  of "White alone" into "Two or more". Charts still show every group, with a
  caveat in the caption.
- *Layout:* an orphaned `.tick{display:flex}` rule had collapsed the
  comparison strip on every card to 0px; ring key was headline-size (`.brief p`
  outranked `.statkey`); rings are now 4 + 4; `balanceGrids()` splits card runs
  evenly (5 → 3 + 2, 6 → 3 + 3, 2 → halves); charts draw at their real width
  (`chartW()`) so text is ~14px on desktop and phone alike.
- *County scope* no longer compares the county with itself.
- *Spanish:* `RULES_ES` (every need), `HELP_ES` (Community resources),
  `SCRIPTURE_ES` (Reina-Valera Antigua 1909, public domain, text from Bible
  Gateway "RVA"), `briefES()` rewritten to mirror `brief()`, `L(en,es)` for
  strings with figures in them, ~125 new `ES` keys, 18 dead keys removed.

**v10.42.0 (29 Sep 2026) — the presenter controls the phones, and the proposal on phones.** The pastor, after presenting
v10.41.1 live (voice-to-text): *"It's pretty good, but I'm able to change the slides on my phone and I don't want that. I
want only the presenter to have the ability to control the slides. We could do both: the presenter can choose — do I want
them to be able to do the slides whenever they want, or do they have to follow my slides. And at the end, on the phone or
whatever device, they should be able to download the proposal right there."* Record: the build session's scratchpad
`v43/BUILD.md`. Pinned by the new `tests/v42-phones.test.js` (86), `tests/v42-handout.test.js` (282) and
`tests/present-phones.test.mjs` (49), and the updated `present-client`, `present-function`, `present-review39`,
`firebase-rules` and `v41-1`, each with a comment.
- *His choice, in the setup* (Present live and Share link & QR share one setup, `prSetup`): **On phones** · "Phones follow my
  slides" (the default) / "Members can swipe through the slides", and "Offer the PDF on phones" (on); Spanish "Los teléfonos
  siguen mis diapositivas" / "Los miembros pueden pasar las diapositivas" / "Ofrecer el PDF en los teléfonos" (`PR_UI`
  `ph*`, `prPhonesHTML`). Kept per church as his last choice (`uChurch().casePhones`, `prPhonesGet` / `prPhonesSave`; the
  sample and a control device never write it). A link already open shows its own way; one opened before v10.42 shows his
  choice and is brought to it on Start (`prPhonesSync` → op mode).
- *Changeable without restarting:* a **Phones** button in the presenter view's strip (a phone icon; the word hides under
  480 px) opens a sheet with the same choice; each change goes at once (op mode, with the key), becomes his last choice, and
  says "Saved. Phones change within a few seconds." (`prPhonesInto`, `prPhonesMark`); the same choice sits on the link
  panel. After the end the sheet keeps the PDF switch alone, and closing it brings the end card back.
- *Follow mode on a phone* (`tdeckRender` `lock` / `ctl.setLock` / `ctl.locked`, `watchLocked`, `watchPhonesApply`): the
  phone shows exactly the presenter's slide; a touch swipe, a drag, the wheel, keys, `ctl.go` and the dots do nothing (the
  row is `overflow-x:hidden` while locked, and the renderer refuses every own move); no pill, no "Back to live". The
  footer says quietly where the church's name was: "Following the presenter" / "Siguiendo al presentador" ("Waiting for the
  presenter" before he starts). Late joiners land on his slide; a failed stream falls back to op state and stays in step; a
  stream silent for 75 s is left for op state (`watchWatchdog`, follow only); 20 s of failed asks unlocks the phone with
  "No connection. Swipe to move through the slides." until it is in touch again. An "I'm in" answer being written holds its
  slide (`holdHere`) until it is sent, then the phone goes to his slide; while held the phone shows "You: 8 · Presenter: 9 |
  Back to live" in place of the footer line, and a hold with nothing touched for a minute lets go by itself (fix after
  verification, below). End lifts the lock: members may look back.
- *Swipe mode* is the behaviour before v10.42, unchanged (swipe away, the pill, "Back to live"). A room with no mode (older)
  is swipe with the PDF on. Without live follow set up, phones swipe whatever the choice (nothing to follow).
- *The proposal on phones* ("Download the proposal (PDF)" / "Descargar la propuesta (PDF)", `CASE_COPY.viewer.downloadPdf`,
  was "the handout"): at the presenter's last slide (it stays once seen) and after End, in both ways, unless he switched it
  off (after End too; a phone hears that on its once-a-minute check). Made ahead as a link to tap (`watchPdfPrep` →
  `casePdfMake` → a blob link with `download`: iPhone Safari, Android Chrome and a desktop all save from a tapped link); if a
  browser cannot make one, the button makes it on the tap (`casePdf`), as before. Always in the deck's own language
  (`casePdfDoc` now draws with `LANG` set to the handout's: a Spanish phone following an English presentation read
  "Preparado el…" and "margen de error" in an English proposal).
- *A member's copy is the whole proposal* (`caseHandout` from the deck alone): it now also has who it is for ("For the
  whole church", `caseGroupFor`) and the ministry, the roles with their hours, the closing words ("To close"), every place
  slide with its figures (the church family, a conference proposal's churches, "Here in {town}"), every risks slide (a
  conference proposal's aims), the capacity, ability, risks and timeline slides' own headlines, the ask's sentence and the
  older "why here" trio. Checked on six decks × EN/ES: every slide's kicker, headline and words and every verse are in it,
  two pages, every line in its box, SAMPLE / MUESTRA on every page of the sample, never a member's name, no key, no answer.
  The pastor's own handout (from the case model) gains none of these parts.
- *Fixed after verification (same version):* (1) **a phone stuck on "I'm in"**: in follow mode a member who tapped an answer
  ("Pray") and went no further stayed on that slide for the rest of the talk, still labelled "Following the presenter", with
  no way back but sending a name or answering "No" to the age question. Now an answer holds the phone only while the member
  is at it (touched within `TD_HOLD_IDLE_MS` = 60 s: a tap, a key, a letter, a field focused, heard by the yes slide's `act`
  and the renderer's `holdOn`); a held phone shows the pill "You: 8 · Presenter: 9 | Back to live" (Spanish "Usted: 8 ·
  Presentador: 9 | Seguir en vivo") and no "Following the presenter"; "Back to live" or a minute untouched takes it to his
  slide (`unhold`, which puts a field's keyboard down only when leaving the slide), and an answer left untouched since then
  never holds it again. The lock itself is unchanged (swipes, keys, wheel and drags still do nothing while held). Swipe mode
  is unchanged. (2) **the phone's PDF left out lines the slides show**: the "who is able" slide's coordinator line
  ("Coordinator: one member is ready. Names stay with the pastor."), a figure slide's count and frequency lines beside its
  headline in the table of figures (the sample's "27 in every 100 are children"), a unit said in words ("34.8" / "years"
  under the number; "5,480 neighbours" in the table), and the capacity slide's "Every need is covered". The "who is able"
  line no longer reads "6 the church profile lists 6 members…" (a label that says its number is not led by it).
  `tests/v42-handout.test.js` now renders each deck's slides and checks that every text a member's slide shows is in the
  PDF (the slide's short "±4.1 pts" is "±4.1" and "margin of error ±4.1 points" there), with and without Spiritual Gifts
  results (39 fails on the page before the fix); `tests/v42-phones.test.js` covers the held phone, "Back to live" and the
  minute (7 fails before). Checked in Chrome too: the verifier's case (Pray tapped, left; presenter to 9, 3, 9), a Spanish
  member writing a name, the minute, a keyboard up at "Back to live", and every slide's text in the PDF of six decks × EN/ES.
- *Server, present-1.3:* the room keeps `mode` ('follow' | 'free') and `pdf` (boolean), set by op open (absent: free, PDF
  on, what an older page gets) and changed by the new **op mode** `{room, key, mode?, pdf?}` (key-checked, POST only, 60 an
  hour per room, not in a room's last minute, allowed after the end); op deck and op state return them (op state the
  room's own, beside the pointer's copy); the pointer carries `{mode, pdf}` so stream phones switch at once. Phones can
  never set them (no op a phone sends reads them). Every limit, every older deck and room unchanged.
  `FIREBASE-SETUP.md` says present-1.3; `FIREBASE-RULES-TERRAIN.txt`'s plain words mention the two new pointer fields (the
  rules themselves are unchanged: no client writes).
- *Checked in headless Chrome* (the harness with the real present.mjs and a Firebase stream stand-in; presenter 1280×800,
  two phones 390×844 as separate devices, EN and ES): follow by default; a late joiner on slide 4; eleven real attempts to
  move the English phone (touch gestures both ways, a finger drag, → PageDown Space End Home, the wheel sideways and down, a
  mouse drag) left it on slide 4, the Spanish phone likewise; switching to swipe mid-presentation (a swipe then showed "You:
  4 · Presenter: 5 · Back to live") and back (both phones snapped to his slide); the last slide showed the proposal link on
  both; both downloads captured and opened with pdf.js (2 pages, English throughout, the church, "for the whole church", the
  verses, no name, no key); End lifted the lock (a swipe and ← moved back); a second presentation in swipe mode from the
  start; the presenter at 390×844 in Spanish (setup, strip, sheet: no sideways overflow, nothing clipped). **Not checked on
  a real iPhone or Android phone** (the lock uses `overflow-x:hidden` and `touch-action:pinch-zoom`; the download is a
  tapped blob link), **nor in the light theme.**

**v10.42.0 (timing part, 29 Sep 2026; merged with the presenter part above into the one v10.42.0) — Make the Case: firm on the what, flexible on the when.** The pastor, of the slides'
"Runs 6 Oct – 18 Nov" and "Review 18 Nov · board meeting": *"it's mandating the dates, which we still have to figure out… a proposal
should give them options; we'll have some discussion about when… they'll come back with 'I don't know if Tuesday evening is good, we
have this going on'… I don't know how long we want to run it, but there has to be a level of authority and a solid plan… instead of
dictating dates which might be conflicting with other things the church does."* No church calendar in Terrain (*"I don't want it to get
too complicated"*). Built beside the presenter part (another builder) and merged; record: the build session's scratchpad `v43/T/NOTES.md`.
Pinned by the new `tests/timing-options.test.js` (94 checks; fails on v10.41.1) and the updated `case-screens`, `case-fixes`,
`idea-library`, `v40-integration` (the board's deck is ten slides by default), each with a comment.
- *The setting* (`CASE_TIMING_DEFAULT`, `caseTimingOf` / `caseTimingSet` / `caseTimingKey`, `caseTimingHTML` / `caseTimingWire`): at the
  top of step 3's edit panel, "Dates: **Suggest options** | I already know the dates" ("Fechas: Sugerir opciones | Ya sé las fechas"),
  saved per church, ministry and group (`uChurch().caseTiming`, only "fixed" stored; not per language). The screens build with it
  (`caseDraw3`, `caseConfRebuild`; the sample slideshow shows the default). `caseModel(…,{timing})`: 'options', or 'fixed'/none =
  today's decks exactly (25,306 decks, their models and handouts compared with v10.41.1 byte for byte).
- *With options* (`caseBuild`: `OPT` / `FLEX` / `PROP`, `timingM` → `model.timing`): no slide names a day of the month. The motion's rows
  (`timingM.motionRows`): When "3 options · to agree together", Starts "{month}, after a calendar check" (`caseMonth`, the year when not
  this year), Length "A {weeks}-week trial or a 4-week pilot" (the pilot only when longer than four weeks; not on the Sabbath deck),
  places, ceiling and funds as before, Review "First board meeting after the trial" (team: team meeting; business meeting: business
  meeting). A board's motion holds five rows (present.mjs): ceiling and funds share one, then When and Starts (also beside a headline
  over 80 characters), with a short verse (`CASE_VERSE_ROOM.motionOpt` / `motionOptLong`, job `motionOpt`: `CASE_VERSE_MOTION_OPT`
  Proverbs 16:3, 1 Corinthians 14:40). The first steps count weeks ("Week 1 · start", "After week 6 · review"); the ask slide's room
  says "day to be agreed"; "Here in {town}" names the room without a day (`CASE_TIMING.bringRoom`); the Sabbath deck's When is
  "Starting soon; we'll announce the day" and its close "We will report back after the trial"; "Prepared by … · September 2026".
  Every template with {start}, {mid} or {review} has date-free words (`CASE_TIMING_ALT`, `caseTimingAlt`: risks, the treasurer's ask,
  the questions, the wins and closes); one that has none is left out (its dates are empty), never shown with a date.
- *"Let's decide together"* (`caseTimingOptions`, `caseDeck` `decideSlide`): an **ask** slide (rows; `part:'decide'`, which
  `caseSlotKeys` keys as "decide:0" so the pastor's words stay on their slide; present.mjs drops the field like any unknown one) before
  the ask on board, business-meeting and officers' decks and before "Will you try it?" on every team's; never the Sabbath deck or the
  conference. Up to three times from the church profile (`cap.slots` in its order, a room of each needed kind free then and big enough,
  the skilled people as `caseCheckWith`): his own time first, then those with no clash, a different weekday each; never Friday evening
  or Saturday afternoon for an idea that does not fit the Sabbath, in either timing mode (`caseSabFits`: library `sabbath`,
  `CASE_SAB_BUILTINS`, 62 built-ins by SABBATH-GUIDELINE.md; `CASE_SAB_SLOTS`), Saturday evening said "after sunset"; with no other
  time, "to be confirmed". A clash only when Terrain knows it: a ministry of the plan
  (`uSelected`) set to that time (Adjust → Time slot), or an evening of his Evangelism Planner series in the weeks this could run (the
  start to a full season after). Rows: "Option 1…3" (the room when the options differ; a long name gives way to "another ministry",
  then the room, within `CASE_TIMING_ROW_MAX` / `ROWS_MAX`), Length "4-week pilot · 6-week trial · a full season", "Check first:
  communion Sabbath, Week of Prayer, camp meeting, holidays, school breaks"; Proverbs 15:22 at its foot (`CASE_VERSE_DECIDE`; Acts
  15:28 when two or more times clash, `CASE_VERSE_ROOM.decide` / `decideClash`; `caseVersePlan`'s `opt.more`).
- *The ask* (`motion.ask`): the board "Tonight we approve the plan, {coordinator} and a ceiling of {ceiling}. The team sets the day and
  start date with the church calendar within two weeks and reports them to the board." (the coordinator he typed under Adjust, else
  "a named coordinator"); the business meeting "Today the church votes on the plan…"; the officers their own ask and that sentence; a
  team its own and "We'll choose the day together tonight."
- *The handout* (`caseHandout` `H.timing`, `casePdfDocAt`): "Timing options" in the first steps' place on the front (both pages were
  full): a box per time with its room and any clash in full ("no known clash"), "Length: …", the calendar sentence, "Agreed day and
  start: ______", then the review ("Review at the first board meeting after the trial: continue, change or stop."). Every options
  handout stays two pages (1,030: every built-in's board, business-meeting, two teams' and Sabbath handouts, EN and ES; about a level tighter than before). A phone's handout (the deck
  alone) takes the ask from the last ask slide and the timing from the one before it (a team's only ask slide is the decide slide).
- *The conference* (`caseConfBuild` `a.timing`): his Planner's dates stay, each labelled proposed ("An evangelism series in {town}:
  proposed opening night {date}", "Proposed {date}, open to adjustment · {nights} nights", "Proposed opening night…: {months} to
  prepare", steps "Now" / "Proposed {date}"); an idea's trial for the conference: Starts and Length, no date. His series on a board's
  deck: "11 Sep – 16 Oct (proposed)".
- *Checked in headless Chrome*, 360 × 640, EN and ES: every slide of 25,306 decks with options (235,764 slides: all 103 built-ins × all
  34 groups, the Planner's series, all 3,050 library ideas × board / Community Services / congregation), with an empty plan, one
  ministry at a time of its own, and three ministries on the weekday evenings with his series on the others: **0 overflow** of any
  motion or decide slide (decide fit 0.8 or better; 208 motion slides draw at 0.75, most Spanish with long library names). The
  only slides naming a day of the month are the conference's proposed dates and eight library ideas named for an observance ("…on
  August 31", "el 4 de julio"). Screens at 390 × 844. **Not checked on a real iPhone, nor in the light theme.** Older and not changed:
  a church with ministries already in its plan draws some Spanish capacity slides 15–34 px past the frame (the gap lines; the
  same in both modes; the v10.41.1 sweep had an empty plan).

**v10.42.0 (the two parts merged, 29 Sep 2026).** The presenter part (this folder) and the timing part were merged file by file
(`git merge-file --diff3` against v10.41.1; record: the build session's scratchpad `v44/MERGE0.md`). Two conflicts, both in the
member's copy of the proposal (`caseHandout`'s deck path and `casePdfDocAt`'s first-steps block); both intents kept. With "Suggest
options" a board's or team's deck has "Let's decide together" *and* its dates slide, and the member's copy (a phone's PDF, the deck
alone) must still hold every slide's words (the presenter part's rule), so:
- the options take the steps' place on the front (the timing part's rule) under the decide slide's own headline (`H.timing.head`);
  the dates slide's headline and steps go on the back, before the risks (only a member's copy has `stepsHead`);
- a member's copy has no "Agreed day and start: ____" line (`H.timing.agreed` empty; `casePdfDocAt` draws the line only when set):
  with it, and the QR code a live deck's join slide gives, copies with Spiritual Gifts results reached the tightest level, where
  the verses lose their words (measured); the pastor's own handout keeps the line;
- when the front is drawn tighter (level 2 and up) and leaves out the ask slide's headline, it is said on the back above the ask's
  rows (`H.askHead`, deck path only; this also closes the same gap for Spanish board decks without options).
The pastor's own handout (the model path) is unchanged by the merge. Pinned by `tests/v42-handout.test.js` (+328: six decks with
options × EN/ES × both fixtures, as present.mjs stores them, with the QR code; fails 82 times on the plain conflict resolution).
Checked in headless Chrome with the real present.mjs: the food pantry to the board with options, two phones (EN, ES) locked on
every slide incl. "Let's decide together" (fit 1, no overflow), both downloaded the two-page proposal (options, calendar check,
the steps, the ask), End frees them, "I already know the dates" drops the decide slide; no page errors. Also added:
`tests/v42-average-church.test.js` + `tests/average-church/` (the made-up average church for part 3; its 170 v10.42 checks print
PENDING until part 3 sets `REQUIRE_V42=1` for it in `run-all.js`). Full suite after the merge: **76 suites · 6,754 passed · 0
failed** (presenter part 74 · 6,008; timing part +1 suite · 94; average church +1 · 324; the member's copy with options +328).

**v10.42.0 (part 3, builder B2, 29 Sep 2026) — phones locked while he presents, his handout on their phones, "Record what we decided", Gifts first.**
The pastor (SPEC-FOCUS A): *"Maybe just have it where it's locked until the presentation is complete; then they can scroll whichever
slide they want and download it as well — a really nice PDF. Will they be able to decide dates and times and have it in the download
as well?"* (E): *"Before, the Spiritual Gifts initiative has to be done for the whole church membership; every member needs to do
it… Easy to understand, easy to work through."* His answers (29 Sep 2026): Q2 phones offer "Download the handout (PDF)" and, for the
finance committee, the church board and the business meeting, also "Download the proposal to vote on (PDF)"; Q5 phones unlock after
30 minutes with no word from the presenter. Design: the build session's scratchpad `v43/design/DESIGN.md` (+ `PROPOSAL.md`,
`GIFTS.md`); builder notes `v44/B2/NOTES.md`. Section A's records (`caseDecisions`, `caseApproval`, `gfReadiness`: B1's core) are
used here, never redefined.
- *No swipe choice any more* (`prPhonesHTML` / `prPhonesGet` / `prPhonesSave` / `prSetup` / `prPhonesInto` / `prPhonesMark`):
  **Present live** always follows (`mode:'follow'`), **Share link & QR** always browses (`free`); a link first shared and then
  presented (its panel's Present live, or his control link) is brought to follow before the first slide change (`prPresent`). The
  setup and the Phones sheet keep only "Offer the PDF on phones" under one line ("Phones follow your slides until you end." /
  "Members look through the slides at their own pace." / after the end "Phones may look through the slides."). Only the PDF switch
  is kept per church (`uChurch().casePhones = {pdf}`; an old `{mode:'free'}` is not read).
- *Exit while phones follow* asks (`prExitAsk`): "Phones are still following your slides." — **End the presentation** (op end, then
  close) · **Leave it running** (as Exit always did; Escape). Not for the sample or a control device.
- *Heartbeat* (`prBeat`, `PR_BEAT_MS` 5 min): with no slide change for five minutes the same slide goes again, straight to op go.
  *Release* on phones (`watchStale`, `WA_STALE_MS` 30 min, `WA.atSeen`: when the pointer's `at` was set, on the phone's clock, from
  the server's `now` (fix after review: before, the phone's own clock when it first saw `at`, so a late phone was locked a fresh 30
  minutes); the 5-second watchdog applies it): unlocked with "The presenter has paused. You may look through the slides." and locked
  again at his next move.
- *His handout on phones* (`prPdfSync` → `prPdfSend` → `prPdfPut`): made as "Download PDF handout" makes it (`caseHandout` of his
  model, counts only), sent in the background with op putpdf when he presents or shares and again when it changes (a copy with the
  same words, `prHash`, is not sent again); for the three bodies that vote also the proposal to vote on (`caseProposal` /
  `caseProposalDoc`, section B's; kind `vote`). Tried again after 5 s and 30 s; a room gone or an older function stops. Never from a
  control device, never for the gifts deck. The Link sheet and link panel say "Handout on phones: ready (N KB)." (`prPdfLine`).
  Phones (`watchPdfPrep`, `watchVotePrep`, `watchPdfGet`): the server's bytes when `WA.pv > 0` (GET op=pdf), else the copy made from
  the slides (the fallback); "Download the handout (PDF)" · "Updated" when a newer one arrives after the member saw it; "Download
  the proposal to vote on (PDF)" beside it when `WA.qv > 0`.
- *Record what we decided* (`CASE_DEC_UI`, `caseDecFormHTML` / `caseDecFormWire`): who decided (the path's bodies, the deck's, any
  recorded; the conference for a conference deck), the date (today, never ahead), the outcome chips of that body (section A's
  `caseDecOutcomes`), the vote (optional), and for a yes the day and start agreed (Not settled yet · the timing builder's options ·
  Something else: day, time, start, length). No note field (the design, X8). "Amended" shows "If the amount changed, change it with
  “Adjust scope and budget”." In the presenter view: the strip's **Decision** button and the end card's first row (never the
  sample, a control device or the gifts deck); saving there rebuilds his slides for the room (op update, then op putpdf), on the slide
  he is on, and every other open link of the ministry (`caseDecPush`: this ministry's rooms only, never the sample's, at most six,
  each in its own audience and language). In step 3 (`caseDecCardMount` into section C's `#cs-dec`): "How it is being decided", the
  path ("In {church}: Ministry team › Finance committee › Church board" · Change), a row per body (check, dot or ring; the deck's
  own row bold, "these slides"), one hint with at most one button ("In {church}, the finance committee sees it first." · Make it for
  …; or "{status}. Next: the church board."), Record what we decided; a recorded row opens its record (Remove, two taps). The path
  editor (`casePathEdit`): the four bodies, always in order, at least one; "The Proposal to vote on opens with" Motion first /
  Explanation first.
- *Gifts first* (`GF_FIRST_UI`, `GF_MINUTES` 15, `gfFirstCardHTML` / `gfFirstWire` / `gfFirstHub` / `gfFirstRefresh`): one card,
  one number ("18 of 46 adults have discovered their gifts", the denominator said on the line under it), one button (**Invite the
  whole church**, `gfInviteChurch`: the setup's share panel, the church's one campaign made only when there is none). On the hub
  below the four tools (`#hubgifts`, once the church is his), on the Spiritual Gifts landing and first in the church profile. A
  quiet sync brings results in when a card is drawn (at most every ten minutes; `gfSync` is now one at a time, `GF_SYNC_P`). Make
  the Case: one line above the step bar below half of the adults (`caseGiftsBanner`, `#cs-gff`; × hides it for two weeks,
  `uChurch().giftsFirst.hideUntil`). Step 3: "Your church, ready to serve" (`gfReadyPanelMount` into section C's folded
  `#cs-ready`). The share panel: "Ready-made announcements" for the bulletin, a text message, WhatsApp and the pulpit, EN + ES
  (`gfAnnounce`; the kind kept per church in `giftsFirst.kind`; `gfInviteMsg` is the WhatsApp one); "about 15 minutes" everywhere.
- *"Discover your gifts"* (`gfdDeck`, `gfdVerse`, `gfRenderSabbath` (`GF_VIEW='sabbath'`), `gfdEnsure`, `gfOpenSabbath`): nine slides
  for the whole church, every verse from the verified tables by id or reference (1 Corinthians 12:27, 1 Peter 4:10, 1 Corinthians
  12:18, Romans 12:6, 1 Peter 5:2, Proverbs 11:13; the close Ellen White's "The church of Christ is organized for service"); slide 8
  "Take it now" (`join` + `gifts:true`) shows the assessment's own QR on the big screen and a **Begin · about 15 minutes** link on
  phones (a new tab; the slides stay locked); phones offer Begin at the end instead of a PDF. No handout, no decision.
- *Server:* **present-1.4** (op putpdf, GET ?op=pdf, `pv`/`pname`/`qv`/`qname` in op deck and op state and `pv`/`qv` in the pointer,
  256 KB a PDF, 400 KB a putpdf body, 60 uploads a room an hour, 600 downloads an address and room an hour (fix after review: was
  120 an address), the server's `now` in op deck and op state and the pointer's `age` in op state, the gifts active-content rule,
  `p/<room>` and `q/<room>` deleted with the room; the `how` slide, `goal` on motion / yes / close, a verse slide's kicker and headline,
  the gifts deck's `gifts {pub}` and its "Take it now" join; every present-1.3 deck stored exactly as before). **present-sweep-1.1**
  deletes the PDFs. **gifts-1.3**: 200 results an hour from one address (one church on one Wi-Fi taking it together).
- Pinned by the new `tests/present-pdf.test.mjs`, `v42-lock.test.js`, `v42-decide-ui.test.js`, `gifts-first-ui.test.js` (each fails
  on the start folder), and the updated `present-function`, `present-phones`, `firebase-rules`, `gifts-function`, `present-client`,
  `present-review39`, `v42-phones`, `gifts-shortlink`, `gifts-engine`, `gifts-journeys`, `hub-alignment`, `hub-copy-and-quote`,
  `case-steps`, `email-off`, each changed assertion with a comment quoting him. Full suite in B2's own copy: 80 suites · 7,059 passed (merged: below).

**v10.42.0 (part 3, builder B1, 29 Sep 2026) — the focus: a goal, one arc from the goal to the appeal, only the facts that
serve it, and a Proposal to vote on.** The pastor (SPEC-FOCUS C): *"What does that have to do with why we want to do a prayer
ministry — a prayer calendar? It's detached from what's going on. The main focus is the specific ministry, and everything should
tie into that, not random analytics… From the beginning to the end it has to have a focus, a beginning and an appeal at the end,
and everything has to line up with what was chosen and what the leader or the pastor would like to see accomplished."* (B):
*"There needs to be a clear proposal that is submitted to the board or the church business meeting. It says exactly what they
want — the motion first and then the explanation, or the explanation first and then the motion… In some churches it has to be
presented to the finance committee first, and then to the board."* His answers (29 Sep 2026): Q1 the suggested goal names the
idea — "{Idea name}, so that {outcome}" (ES "…, para que" + subjunctive); Q3 "Fill in a demo church" is the average church; Q4
keep Acuerdo tomado, Con enmiendas, Remitido, No aprobado, Secretario(a) de la iglesia, Salvaguardas. Design: the build
session's scratchpad `v43/design/DESIGN.md` (+ `NARRATIVE.md`, `relevance.json`, `PROPOSAL.md`, `GIFTS.md`); builder notes
`v44/B1/NOTES.md`.
- *The records* ("THE RECORDS" block, handed to B2 first): `caseDecisions` (one record per body: team, finance, board, business,
  conference; body, date, outcome, vote, agreed timing; no note), `caseApproval` (the path he ticks, "Motion first" /
  "Explanation first"), `caseGoals` (his own words per ministry + group, per language), `gfReadiness`; the profile's two new
  fields (members on the books, adults in worship; "adults > attendance" is refused). Clear all clears the three records.
- *The goal* (step 3's `#cs-goal`, "What would you like this to accomplish?"): suggested from the idea (`CASE_GOAL_THEME`, 58
  themes), editable, saved 600 ms after typing and before every action; a group with none takes the words saved for the same
  ministry for another group (X5). "Our goal" opens and closes every deck, the handout, the Proposal and "What to say".
- *One arc for every audience* (`caseDeck`): opening (the proposal and the goal) → why (a figure only where the purpose allows it,
  else the verse slide "Why {aim}?") → [where, only when place is part of the idea] → **How it works** (the idea's own steps; the
  built-ins' Spanish steps are `CASE_HOW_BUILTIN`, written for this build, 97 built-ins + both languages for the six small groups)
  → who and what it takes → safeguards → exactly one timing slide (Agreed › decide › dates; X3) → the ask → an appeal back to the
  goal ("Will you approve…", "Will you join us to…", "Will you partner with us…"; after the deck's own body said yes: "Approved on
  {date}", X10). The finance committee's deck is finance-first ("The cost" second). 8–11 slides, never padded.
- *The relevance rule* (`CASE_PURPOSES`, `casePurposeOf` → `model.purpose.allowed`, from `relevance.json`): a census figure, a
  "where to look" direction or a partner appears only when it bears on the idea's own purpose; prayer, worship, fellowship and
  other devotional ideas get none. Audit: 0 of 9,459 decks break it (v10.41.1: 7,292).
- *The handout* follows the slides' order (N8), with the status line under "Prepared by", the trail "How it is being decided" and
  the Gifts first box. *The Proposal to vote on (PDF)* (`caseProposal` → `caseProposalDoc`): heading (church, to, from, date,
  subject, the earlier body's status line, the path), THE MOTION in a box, WHY (our goal, the deck's own facts, capacity,
  Scripture), THE PLAN (how it works, who, where, when), BUDGET (never tithe), SAFEGUARDS, REVIEW, the motion again beside **Action
  taken** (filled once his body's decision is recorded). Finance: budget first, "Finance committee recommendation". 1–2 pages.
- *Gifts on proposals* (`caseGiftsSlide`): below half of the adults "The church-wide Spiritual Gifts initiative comes first" (with
  the coverage and the link); at half the whole church counted (fit, free time, leaders; counts only). The private ask list shows
  "Has time" / "Can lead", 30 rows at most.
- *The slide fit* (`caseFitDeck`, `CASE_FIT`, measured in Chrome): the goal-bearing slides, What it takes, How it works and Roles
  are sized for 360 × 640 in both languages together.
- Pinned by `case-focus`, `v42-core`, `v42-proposal`, `gifts-first-decks` (new) and twenty updated suites, each changed
  assertion with a comment quoting him or the design.

**v10.42.0 (section F, builder B3, 29 Sep 2026) — one flow from the survey to Make the Case.** The pastor: *"On the Community
Survey it gives you ideas — ministries your church could offer. Why is there another section in Make the Case giving us another
option for more ministries to do? Is this redundant or necessary?"* (He approved the answer: "YES".) The survey's ministries are
for the neighbourhood (first line "For our community. This is where your church chooses what to do."). An in-reach idea never
shows there (`uForCommunity`; the index loads once when the church keeps library ideas, `uMinistriesAgain`). Make the Case
step 2's line: "This is where you win support for what your church will do." It opens with **From your plan** (the plan, and the
idea already chosen, that fit the group: `casePlanItems` / `casePlanFits`; board, business meeting and finance committee take
all of it: `CASE_PLAN_ANY`; the conference's Planner series first). Then **More ideas for {group}** (the v10.41 list without
what the plan shows). An empty plan: "Choose what your church will do in the Community Survey first, or pick an idea below." +
Open the Community Survey. The board and business meeting's list opens on God's people. Builder notes `v44/B3/NOTES.md`. Pinned
by `tests/v42-plan-first.test.js` (59).

**v10.42.0 (part 3 integrated, 30 Sep 2026).** B1, then B2, then B3 merged into this folder with `git merge-file --diff3` against
the start folder (record: the build session's scratchpad `v44/INTEGRATION.md`). One conflict in `index.html` (`caseDecStatusFor`:
B1's later version kept, as both builders asked), one in `tests/present-client.test.js` (both kept: Present live follows, and the
whole church's close may give up its line of text) and one row of this file. B1's exchange patch (the records) and B2's (the
present-1.4 slide shapes) were already in both copies; `present.mjs` is B2's; the writer's `builtin-how.json` is
`CASE_HOW_BUILTIN` byte for byte. `run-all.js` now runs every suite with `REQUIRE_V42=1`. **Full suite (at integration): 85 suites · 7,486
passed · 0 failed** (after the fixes below and the final check: 86 suites · 7,596 passed · 0 failed). Merge gate: the relevance audit 0 of 9,459 decks; the 360 × 640 sweep of every built-in and every library idea
× board, finance, prayer team, the whole church, the conference × EN + ES, with an empty plan and with three ministries and his
series in the plan: 603,864 slides, 0 over the frame, none below fit 0.8 (and a 200-character goal, the average church's two
seeds, the Agreed slide: 0); the gifts deck 12 × 9 slides, 0 over; live with the real present.mjs: phones locked through eight
attempts to move, both downloads (handout and the proposal to vote on) the server's exact bytes, End frees them, the dates switch
gives one timing slide either way, a recorded decision gives the Agreed slide and "Approved on …", a team deck offers the handout
only; no page errors. Samples for the pastor: `~/Downloads/Terrain-v10.42-samples/` (before and after gifts, one set in Spanish;
the audits 520 pass, 0 fail).

**v10.42.1 (30 Sep 2026).** v10.42.0 plus the team length (a ministry team chooses the length together, as it chooses the day; section "the length" below) and the Sabbath wording (below), joined in one build; the six stamps say v10.42.1.

**v10.42.0 (Sabbath wording, 30 Sep 2026).** Five older built-ins set ordinary work or events on Saturday, the Sabbath (the fall festival, the car care clinic, "Fix-it Saturday", the men's breakfast, "Respite Saturday"). The pastor: "yes move them" — all five now say Sunday, EN + ES ("Fix-it Sunday" / "Domingo de reparaciones"), and the Saturday-night supper says "after sundown". The check is `v42-sunday.test.js` (12). It went live with v10.42.0 (page only, 30 Sep 2026), built from the reviewed samples build; the test file comes into the repo with v10.42.1.

**v10.42.0 (fixes after review, 30 Sep 2026).** Reviewers read the integrated build's samples against his rule (*"everything
has to line up with what was chosen"*) and the phones' code: 25 findings (1 blocker, 11 major, 13 minor), each verified, all
fixed (record: the build session's scratchpad `v44/FIXES.md`).
- *A library idea that is made and handed out* (a calendar, cards, flyers, a newsletter, letters: `LIB_MADE_WORDS` / `libMadeName`,
  never a name that also says an event, `LIB_MADE_EVENT`; `x.made`, set in `libBuild`): timed by its own
  milestones (`caseMilestones`, from its own description and steps, "October · December · Each Monday" under "When each step
  happens"); no places, sessions, host, trial of weeks or pilot; the opening says Starts and Review; its own ask (`CASE_ASK_OWN`:
  "Run … as a team: 5 volunteers, each taking a share of its steps…"); roles without "serves at each session" or Host
  (`RC.member.textMade`); "Training before it starts"; the appeal's Help "Give a few hours to one of its steps." (`textMade`); the
  handout's timing boxes are its milestones ("Agreed start:"); the Proposal "starting in October", WHERE "No room needed". The
  prayer calendar was the case he raised.
- *A group supporting another ministry* keeps the ask written for that ("carry in prayer the team of…"); the group's own idea
  (`caseOwnIdea`: the idea's first theme is the group's) gets its own ask.
- *The finance committee, the board and the business meeting choose the day, never the length:* "Choose the day together" / "Elijamos
  juntos el día", three days and Check first; the Length on the opening and the handout is the motion's own.
- *Steps that named another schedule are reworded:* the food pantry "Set fixed hours and never miss them." (no "first and third
  Sunday", no "every other week"), the Pathfinder club "Set the club's meeting times with the church calendar…". A club that runs by
  term (`CASE_TERM_BUILTINS`: the Pathfinder club) is proposed for "The first term" (13 weeks), unless he set the weeks in Adjust.
- *After the vote* the Proposal prints the motion as moved, word for word (`m.moved`: the model built without this body's record),
  THE PLAN as moved too (WHERE never names the agreed day beside WHEN's options), and the agreed timing on its own line under Action
  taken ("Timing agreed: …" / "Horario acordado: jueves por la noche · …"; `action.timing`; in running Spanish the weekday and the
  length are lower case, `caseDecTimingText(...).line`, the table rows keep their capitals). The run is from the first to the last session; the review is "First
  board meeting after {last session}". `CASE_HOLIDAYS` / `caseHolidays(year)`: six US holidays a church seldom meets on (New Year's
  Day, Memorial Day, Independence Day, Labor Day, Thanksgiving, Christmas); an option or an agreed run with a session on one says so
  (a Note row; the slide names no date; an option is never dropped for it).
- *The finance committee's handout* is headed "Finance committee recommendation · To: Treasurer & finance committee"
  (`CASE_FIN_KIND`); one status line ("To: … · Agreed by Community Services (Dorcas) on … (6 for · 0 against)"); on paper the trail
  says "· this meeting" / "· esta reunión" (never "these slides"), and nothing "still to come" before the body deciding now.
- *The conference:* the motion names the amount ("by granting up to $3,000 (half of the $6,000 cost), with training and counsel");
  the budget is a table that adds up (Total cost · From the church budget · Asked of the conference · Meeting offerings, or still to
  raise; then one "Also asked" row; `CASE_CONF_BUDGET`); "Still to settle" is no longer a reason under WHY; the trail shows the board
  ("Supported") then "Conference · this proposal". The conference's counsel appears only for a series, a proposal to the conference
  or a cost of $2,500 or more (`CASE_CONF_COUNSEL_MIN`), worded as what we will do.
- *After the gifts results:* one denominator (the results counted); the church family's item says "can lead", as the handout's box
  does; none who fit can lead yet is said with the profile's leaders ("3 leaders in the church; none yet among those whose gifts
  fit: pair and train."). Before any result the church family's slide says "0 of 46 adults have discovered their gifts".
- *The food pantry hands out groceries* (`caseGrocery`, `CASE_RISKS.grocery`): the food bank's partner-agency rules, dates checked,
  dignity at sign-in, never a kitchen; its budget says where the food comes from ("Food: from the food bank at partner prices; the
  coordinator costs it before the finance meeting", no invented figure; the $125 ceiling unchanged). "Help never depends on
  attending church" only for ideas that give material help (`CASE_HELP_PURPOSES`). The calendar safeguard says what we do: "Checked
  against the church calendar before a date is set" (it said "with no clash" before any day was chosen).
- *Figures:* the Pathfinder club's handout leads with its own ages, as its deck does (and the Proposal says it once, without
  "(815)"); the "Here in" slide never repeats the lead figure at the town's level; a club's partners are youth organisations only.
- *Smaller:* WHEN "One of: … (chosen together)"; the one-page Proposal keeps CHURCH and the path; "Short by 13 leaders"; "a separate
  budget line" / "una partida aparte"; "Opening night, proposed for …"; the sources "Map: OpenStreetMap", "Census blocks: U.S.
  Census"; Spanish "o un piloto de 4 semanas", "en un plazo de dos semanas", "buscar primero", no time broken across lines.
- *Phones:* the 30-minute release is measured by the server's clock (present-1.4 sends `now` in op deck and op state, and `age` of
  the pointer in op state; `watchSkew` / `watchAtLocal`), so a phone that opens the link late, or reloads, is free at once when he
  has been gone 30 minutes. **Share link & QR** on a link left following frees its phones (op mode free; `prShareStale` /
  `prShareStaleNow`) and says "own pace". PDF downloads are counted per address **and room**, 600 an hour (`MAX_IP_PDFS`; one
  church's Wi-Fi is one address); the phone's copy of a document is keyed by its number only (`room|s<pv>`), so a new deck version
  fetches nothing again; a refused download (429) is tried again after 20 s, 1, 3 and 5 minutes (`WA_PDF_WAIT`, `watchPdfLater`),
  the button waits under the document's own name, and the copy made from the slides is used only when the server has none.
  "· Updated" on the proposal to vote on as on the handout. The sample presented live ends its room at Exit (no question), so a
  phone that joined the demo is freed. `FIREBASE-RULES-TERRAIN.txt`: the pointer's `pv` and `qv` described as two numbers (words
  only; nothing to republish).
- *Final check (30 Sep 2026):* an outreach idea nobody sits at (`x.seats` false: prayer walking every street, an online idea)
  had the session words the made idea lost: "Team member: Serves at each session and welcomes people by name", "Host: Sits with
  anyone who arrives alone", "Training before the first session" (the samples' prayer walking deck). Now it gets the made idea's
  words (`RC.member.textMade`, no Host, "Training before it starts"); an idea people sit at keeps its Host. Measured in Chrome:
  every such library idea (739) × four team groups × EN + ES, 55,290 slides, 0 over the frame, none below fit 0.8.
- Samples regenerated with the same runner (`~/Downloads/Terrain-v10.42-samples/`): now with "0 Discover your gifts", the prayer
  calendar's v10.41.1 slides beside the new ones, prayer walking, and a church with its Spiritual Gifts campaign (the short link and
  QR on the "Gifts first" slides, reading pastorshub.org; the sample's link is made up and opens nothing on the live site).
- Pinned by the new `tests/v42-fixes.test.js` (84) and the updated `present-function`, `present-pdf`, `firebase-rules`,
  `v42-lock`, `v42-phones`, `timing-options`, `v42-proposal`, `case-model`, `case-fixes`, `case-verses`, `gifts-first-decks`,
  `v41-decks`, `v40-accuracy`, `v40-integration` (each changed assertion commented "v10.42.0 fix after review"). **Full suite: 86
  suites · 7,596 passed · 0 failed.** Gates: the relevance audit 0 of 9,459 decks; the 360 × 640 sweep of every built-in (empty plan,
  both average-church seeds, a 200-character goal: 10,322 slides each) and every library idea (291,610 slides): 0 over the frame,
  none below fit 0.8; live with the real present.mjs: the fixes' scenario 12 of 12 (a late phone free at once, Share frees the
  room, "· Updated" on both documents, four 429s then the server's own copies, the sample's Exit), the integration scenario 16 of 16.

**v10.42.0 (fix after review: the length, 30 Sep 2026).** The pastor, reading the samples (a ministry team's motion said "a trial of 6
weeks" while its slide offered "4-week pilot · 6-week trial · a full season"): *"yes, they should be able to choose length."* With
Suggest options a ministry team's deck (`caseBuild`'s `LENC`: a team group, not an idea made and handed out, not a club that runs by
term; `timingM.lenChoose`, `timingM.lengthsRun`; words in `CASE_TIMING_LEN`, `caseLenFree`) names no length as settled. Record: the
build session's scratchpad `v44/FIX-LENGTH.md`.
- *The slides:* the opening's Length is the three lengths, as the decide slide has them ("4-week pilot · 6-week trial · a full
  season"); the decide slide "We'll choose the day and the length tonight" (under its kicker "Let's decide together"; "together" once:
  the longer headline drew 236 English slides with three clashing options at fit 0.75, measured) / "Elegiremos juntos el día y la
  duración esta noche"; an in-reach idea nobody sits at (the greeters' card): "the start and the length".
- *The ask:* "Throughout the trial, …" / "Durante la prueba, …" (Personal Ministries: "Adopt a trial of the length we choose together
  under this council"), then "We'll choose the day and the length together tonight." ("the start and the length").
- *The Proposal:* "To agree to a trial of the length we choose together (a 4-week pilot, a 6-week trial or a full season), on a day and
  start we agree together: …" / "Acordar una prueba de la duración que elijamos juntos (un piloto de 4 semanas, una prueba de 6 semanas
  o una temporada), en el día y con la fecha de inicio que acordemos juntos: …" (the greeters' card: "starting on a date we agree
  together" / "con la fecha de inicio que acordemos juntos"; `CASE_PROP_FIX.m.teamLen` / `teamLenNoDay`); the subject "…: a trial of
  the length we choose together"; WHEN keeps "Length: 4-week pilot · …", left to the motion on a page drawn tight (`lenInMotion`:
  with it, 78 English and 546 Spanish team Proposals of the built-ins went to a second page; now every English one keeps one page, and
  858 Spanish take two, 884 before this fix).
- *The handout:* "Length: 4-week pilot · 6-week trial · a full season." as before; the line to write in "Agreed day, start and length:"
  / "Día, inicio y duración acordados:" ("Agreed start and length:").
- *The Sabbath deck:* "A trial: {ministry}", When "Starting soon; we'll announce the day and the length" (no Length row), "Throughout
  the trial: pray…", its first steps "Week 1 · start" · "Halfway through" · "After the trial · review".
- *A recorded length* (Record what we decided: 4-week pilot, the trial, a full season or other weeks) fills in everywhere, as the day
  does: the Agreed slide, the handout, a phone's copy, the team's ask ("For 4 weeks, …"), a later body's motion ("To approve a trial of
  4 weeks, from …"), and under Action taken "Timing agreed: … · 4-week pilot" (the team's own motion printed as moved).
- *Unchanged, byte for byte* (deck, handout, Proposal and a phone's copy, against the build before this fix): every built-in × all 34
  groups × both modes × EN/ES (8,500 unchanged, 5,508 team and Sabbath decks with options changed) and every second library idea the
  same way (128,560 unchanged, 78,840 changed): "I already know the dates", the finance committee, the board, the business meeting,
  the officers, the conference, every idea made and handed out, the Pathfinder club's term; the samples' finance → board path with
  and without its decisions, EN and ES.
- *Measured at 360 × 640 in headless Chrome:* every built-in × the 26 team groups and the whole church × EN/ES (empty plan, three
  ministries and his series in the plan, the average church after gifts) and every library idea × its own team group (empty plan and
  the clashes) and the whole church: 314,840 slides, 0 over the frame, none below fit 0.8. Every built-in's team handout and phone copy
  two pages, no line outside its box.
- Pinned by `v42-fixes` §13 (28 checks; 21 fail on the build before this fix) and the updated `v42-fixes` §2 §5,
  `timing-options`, `v42-proposal`, `v42-handout`, each commented "fix after review (the length)". **Full suite: 86 suites · 7,625 passed · 0 failed.**
- Samples: the greeters' card, food pantry (Community Services) and prayer walking, before and after gifts, made again with the same
  runner and settings (the same made-up campaign link); README.txt's list has one more line. The other samples are unchanged.

**v10.41.0 — Make the Case in three clear steps, ideas tailored to each group, in-reach and outreach, the Adventist
departments and the conference, no "AI" wording.** The pastor, after using v10.40.0 live (voice-to-text, 29 Sep 2026):
*"I don't want AI to be seen anywhere, because people are scared of it sometimes… When I choose, say, Prayer Ministry or
another ministry, the answer should be tailored to that ministry's focus… the greeters have their own ideas. Greeters can
keep names and information so that when people are missing… they send a card or call… The page is hard to take in: a lot of
words, almost overwhelming. 'Who are you making the case to?' should be first. The three steps must be definable… Board &
officers should be a different colour… Why do I type Prayer under 'What are you proposing?' and get four things, then 84
things underneath? Out of order."* He approved a clickable mockup, then added: *"we can separate ministry ideas by in-reach
or outreach for each one, so they can see: what can I do for God's people, but also what can I do for the community?"*,
*"worship and music for sure, children's Sabbath School, Pathfinders, Adventurers… all the things we would have as a
denomination. We also have an evangelism team"*, and *"we can appeal to the conference leaders for an EVANGELISM proposal.
This has to be done differently, because these are the administrators of the conference, who oversee all the pastors."*
Built by two builders in parallel (page side U, deck side D) and merged; the ideas by a separate writers' workflow;
integration notes in the build session's scratchpad `v42/INTEGRATION.md`.
- *Three framed steps* (`caseMount`): a step bar (`#cs-bar`, `caseStepBar`: done / now / next, a tap jumps) over
  **1 Who is it for?** (`caseDraw1`) → **2 What will you propose?** (`caseDraw2`) → **3 Your slides** (`caseDraw3`); each
  frame a big number, a title and ONE short line (`CASE_STEP_UI`). The lead paragraph, the ranked built-in cards, the
  department link and the "All / Can staff now" toggle are gone; step 3's notes fold under "About these slides".
- *Step 1, the groups in coloured sections* (`CASE_AUD_LAYOUT`, `CASE_AUD_SECTIONS`, `CASE_AUD_SUBS`, `CASE_AUD_NOTE`,
  `caseAudSections`): **Decide** (gold) · **Ministry teams** (violet: Worship & learning · Children & youth · Outreach &
  evangelism · Care & family) · **On Sabbath** (mint) · **The conference** (blue). Tiles are a coloured dot and the name
  (no icons any more), 4 a row / 2 on a phone, equal heights, never hyphenated. A group not in the layout is placed by its
  type ("More teams" for a team). 34 groups (table below).
- *Step 2, one list tailored to the group* (`CASE_GROUP_THEMES` → `caseGroupList` → `libMount('case')` group mode): the
  Idea Library's cards (built-ins as the same cards, `libSigCardHTML`, filed by `LIB_BUILTIN_THEMES`) in two sections,
  **For God's people** / **For our community** ("Para la familia de la iglesia" / "Para la comunidad"), by each idea's reach
  ("both" in both); theme chips; a search box above that still reaches every idea; "Show more"; "More ideas for {town}" per
  section; the card's first button "Choose this". Integration additions: an idea that also belongs to the group's themes on
  the other side ranks first in its section (+100 a theme; +10 for a second theme on its own side; review pass: +50 for the
  group's first-listed theme, and none of it on an "every theme" side; final review: replaced by a fixed order, below), so Prayer ministry opens
  with "Anointing before surgery" and "A phone prayer the night before a member's surgery", and Pathfinder Club with
  Pathfinder ideas on both sides; and where one side is "every theme" (Nominating committee, The whole church) the other
  side keeps to the group's own themes (`G.limit`), not every in-reach idea in the library. (Review pass, below: one
  section at a time behind a two-part switch, lighter cards, church-fit ranking on the board's in-reach side.)
- *In-reach and outreach on every idea:* `reach` = "in" (for God's people: members, the church family, its officers and
  services), "out" (for the community, guests included) or "both". Per idea in the source, else
  `tools/ideas-src/reach.json` (the classifier's file for the 2,249 older ideas: 8 in, 158 both, 2,083 out), else the
  theme's default (an `inside: true` theme → "in", else "out"); `tools/build-ideas.mjs` resolves it and ships it in the
  index for every idea (a bad value stops the build). The page reads it with `libReach` (lists) and `caseReachOf`
  (decks) — tested to agree on every idea and built-in. Built-ins: `LIB_BUILTIN_REACH` / `CASE_REACH_BUILTIN` — all "out"
  but the Pathfinder club ("both"). The survey's library and theme browse are split the same way (a theme tile under its
  own side, and under the other when 10 or more of its ideas face that way).
- *15 new library themes* (writers' workflow, 50+ ideas each, EN + ES): seven inside the church (member-care,
  spiritual-care, deacons, stewardship, involvement, sabbath-school, fellowship) and eight for the Adventist departments
  (worship-music, childrens-ministries, pathfinders, adventurers, ay-youth, interests "Evangelism follow-up & new
  believers", religious-liberty, global-mission) — 57 themes, 3,050 ideas; tile colours by kind in `build-ideas.mjs` `HUE`.
- *In-reach decks argue from the church family* (reach "in", any group but the conference): no Census slide or word; an
  **"Our church family"** slide (drawn as a `place` slide: members from the confirmed profile, volunteers and hours still
  free, gifts that fit — counts only, adults only, anything missing left out); in-reach Scripture on every content slide
  (`CASE_VERSE_PLANS.inreach`); risks led by care-list privacy, consent and confidentiality (`CASE_RISKS.care`); in-reach
  words for groups whose own words speak of neighbours (`CASE_GROUP_IN`); Ellen White MH 470 on the congregation's close,
  DA 678 in the board handout (`CASE_EGW_IN`). "both" and "out" keep the community deck. Handout: "Our church family"
  instead of the need and the place.
- *New groups* (D; Church Manual 2022 pages from research): business (board, "the whole church votes"), worship, childrens,
  adventurers, pathfinders, evangelism, prison, liberty, possibility, stewardship (teams), conference (type `conference`);
  `youth` renamed "Youth ministries (AY)" / "Ministerio Juvenil (JA)"; `congregation` now reads "The whole church" / "Toda la
  iglesia" (the mockup's name). Each with its own cares, fears, frame, role, ask, win, close, questions and verse, EN + ES.
  `CASE_YOUTH_GROUPS` and present.mjs `YOUTH_GROUPS` unchanged and equal (no "I'm in" for under-18 groups). A saved
  Pathfinder choice under `youth` moves to the Pathfinder Club once, with its slide edits and live link (`caseMigrateYouth`).
- *The conference evangelism proposal* (`caseConfBuild`, `CASE_CONF`, `CASE_CONF_SRC`): up to 12 slides — the proposal ·
  "The churches we serve" (only with 2+ churches on the device; members from confirmed profiles) · the need · "Here in
  {town}" · capacity · who is able · the plan and its dates · what we ask · reporting back · the aims it serves · the close
  ("Will you partner with us?", Isaiah 52:7). Scripture on every slide but the join; the 9T 116 line to leaders in the
  handout only. Step 2 for Conference leaders shows evangelism themes only and, when the Evangelism Planner has a plan, **his
  series first** ("Your evangelism series: opening night {date}"). Choosing it chooses the ministry `plan-series`
  (`CASE_PLAN_ID`, `casePlanItem()`: the planner's opening night, nights, workers, leaders, seats, budget; `caseItemOf(id)`
  resolves it), so the timeline is the planner's own 18-month countdown; "Adjust" then opens the Planner. The ask shows only
  what he ticks, amounts only as he types them (edit panel of the ask slide, `uChurch().confAsk`). Aims: only verified ones
  (OneVoice27, All Things New, I Will Go goal 4.1, Church Manual pp. 137–138), each cited in full in the handout;
  Pennsylvania-only facts (faith goal, subsidy policy, report form, "How the subsidy works") only when his registration's
  conference is the Pennsylvania Conference (never guessed from the address). Handout up to 3 pages.
- *Scripture and Ellen White:* `CASE_VERSES` 113 (+53, generated from the verified research file, KJV / RVA 1909 word for
  word, all in `tests/scripture-bg.json`), `CASE_EGW` 11 (+ MH 470 / MC 373, DA 678 / DTG 632, 9T 117 / 9TPI 95); every older
  community deck is byte-for-byte unchanged (`CASE_VERSE_BASE` 60; checked on 9,476 decks). 9T 116 credited pp. 116–117.
- *No "AI" or "IA" anywhere a person can see:* every visible string, tooltip, aria-label, placeholder and PDF text, EN and
  ES — "New idea" / "Idea nueva", "Draft idea", "More ideas for {town}", "More ideas are not available just now…"; the
  server's error words (which name "the AI service") are never shown (`ideasServerNote` logs them). `?ideas=PASSPHRASE`
  unlocks (the old `?ai=` still works). `tests/no-ai-words.test.js` renders every tool in EN and ES and scans the page's code
  outside comments; the only exemption is Iowa's "IA" on the conference map. Code identifiers may keep "ai".
- *The church line* names the church: the profile's name, else the registration's church, only while the device holds one church.
- *Spanish:* the Evangelism Planner is "Plan de evangelismo" everywhere (the hub's name).
- *Integration:* the two plan models were joined on D's (`plan-series`, not U's `proph-news` + flag); U's stand-in counts in
  tests updated to the real 34 groups and 57 themes, each with a comment quoting the pastor; `tests/v41-integration.test.js`
  joins everything against the real library (every idea has a reach and it is its own / reach.json's / its theme's; every
  group's step 2 has a full first page on both sides; the two reach readers agree; a real in-reach deck; the conference
  flow). Checked in headless Chrome (390×844 and 1280×800, EN, ES once): no sideways overflow, no clipped text, no "AI",
  every slide fits (0.9 or better). **Not checked on a real iPhone, nor in the light theme.**

**v10.41.0 (review pass, 29 Sep 2026) — what the independent reviewers found, fixed before delivery.** Record: the build
session's scratchpad `v42/FIXES.md`. Pinned by `tests/v41-review.test.js` (51 checks; it fails on the pre-review page) and the
updated `v41-decks`, `case-steps`, `no-ai-words`.
- *Child safeguarding on the slide (the blocker):* in-reach decks put the care-list rows first and the slide's room cut
  Adventist Screening Verification and the two-adult rule from the children's, Pathfinder, Adventurer and AY decks. Now an
  in-reach idea with children (its kinds, `minors`, or a youth group's deck: `kidsFirst` in `caseBuild`) leads with them
  (board risks and team support), a care-list row after if room remains. Held for all 142 in-reach ideas with minors.
- *Step 2 where he looks first:* the focus bonus never applies on an "every theme" side, and the group's first-listed theme
  gets +50 (final review: it now leads outright, below) (Greeters' page 1: the card after two missed Sabbaths, the greeters' notebook, "Welcome back without a
  spotlight"; Deacons: rides, communion at home). An "every theme" side leads with the themes that face its way (inside
  themes for God's people, outward for the community: the whole church's community list no longer opens with members'
  meals). The board's and business meeting's "For God's people" is ranked by church fit (`libRankIn`: inside themes, "in"
  before "both", `uCheck`, size; the best of each theme first), not the Census. No card sits on page 1 of both sections
  (it keeps the side its theme faces). The meal train and the bereavement rota ("out") are filed under families / grief /
  seniors, no longer wearing "Caring for our members". In Spanish, built-ins (no Spanish description yet) rank after the
  library's cards.
- *Step 2 lighter* (phone: 1,900 px, was 6,300–7,600): a two-part switch (`.cs-tabs`, `data-lib-tab`, `LIB_UI.case.tab`,
  `caseDefaultTab` / `CASE_TAB_OUT`), both sections drawn, one shown; cards in Make the Case clamp the description to three
  lines, fold "Why here", the fit, partner and steps under "More about this idea" (`.lib-more`), and have one button,
  "Choose this" ("Add to our plan" stays in the survey); four cards a page on a phone (`CASE_LIST_PAGE_PHONE`).
- *In-reach decks speak of the church family:* an in-reach library idea with no class, meal or group in its name and no
  rooms of its own seats nobody and books no room (`libBuild`: `x.seats=false`, facilities `[]`), so no "Places", "When",
  room row or host; the first step is "Start · The team begins, as planned", the check-in "What was done, and hours against
  plan", support "Training before it starts"; `CASE_GROUP_IN` gained hospitality, deacons, small groups, prayer, literature,
  worship, health, community, personal, school, nominating and adventurers, and men's / media were rewritten (no "every
  session of", no visitors); success lines count totals, never who came back. "Our church family" says "{n} in worship on an
  average Sabbath" (the profile's field is attendance) and the conference's churches "average Sabbath attendance". The
  in-reach motion verse no longer opens with Hebrews 10:24–25 ("as the manner of some is"), and a group's outward verse
  (Hebrews 13:2, Jeremiah 29:7…: `CASE_VERSE_OUTWARD`) is left off in-reach decks.
- *The business meeting* is a "Church vote" (`CASE_BUSINESS`): its handout kicker, "Review · business meeting", "Business
  meeting review".
- *The conference:* the ask ticks only counsel by default, plus a share of the cost when his Planner series has a budget or
  the church is short of money (`ask.defaults` resolved in `caseConfBuild`, used by the edit panel too); a proposal that is
  not his series reports "after the trial" (no Evangelistic Report Form, no follow-up of new believers); in Pennsylvania the
  third timeline step is the report form at the close of the meetings (a follow-up report three months later in its text).
  Spanish says "evangelismo" throughout (the step-1 tile, the plan card, the Planner, now the deck and handout too).
- *Found in review:* the board's and the deacons' ask vanished for any idea with no room or no leader (a street or online
  idea): `{room}` / `{leaders}` left empty. Now the group's room-free words, then plain ones (`CASE_ASK_PLAIN`).
- *Spanish:* a name that opens with an article is lowered mid-sentence ("Aprobar una prueba de 6 semanas: una tarjeta…");
  the background ideas' notice (`U_GEN_NOTICE`) is Spanish on a Spanish page.
- *Data:* the Thirteenth Sabbath jar (global-mission) no longer calls the offering "overflow"; a quarter of it goes to the
  quarter's projects (re-packaged, hash `f2cc1121c190`).
- *Tests:* `tests/reach-builtins.json` (the classifier's file) is always checked; `no-ai-words` also scans the presenter's
  setup, the presenter view, the share panel, the conference step 2 and the conference proposal's slides and handout.
- *Checked in headless Chrome* (390×844 EN and ES, 1280×800): step 2 for Greeters and the board, the switch, a card's fold;
  the Greeters, business meeting, Pathfinder and children's in-reach decks and the conference deck: every slide fits (0.9 or
  better, 0 overflow), no sideways overflow, no "AI". **Not checked on a real iPhone, nor in the light theme.**

**v10.41.0 (final review, 29 Sep 2026) — four things the last critic found would disappoint the pastor, fixed before
delivery.** Record: the build session's scratchpad `v42/FIXES-2.md` (with a table of page 1 of both sections for all 34
groups). Pinned by the new `tests/v41-final.test.js` (38 checks; 26 fail on the page before this pass) and the updated `v41-review`,
`v41-integration`, `v41-decks`, `v40-review-lib`, `case-slides`, `case-fixes` and `home-church`, each with a comment.
- *Step 2 opens where he looks* (`libDrawList`). The Greeters' "For God's people" opened with "A Sunday picnic where every
  household brings a neighbor" (reach "both": two themes shared with the community side, +200, beat +50 for the first
  theme), and his own example came third (*"send a card if they're missing, or if they don't come one Sabbath… call and say
  we missed you"*). Now every side of every group is ordered: ideas that face only that way ("in" for God's people, "out"
  for the community) before "both" ones; then the group's first-listed theme for that side (filed under it, then
  cross-listed to it); then the earlier tie-breaks; and only then +100 for each theme shared with the other side and +10
  for a second theme of its own side, so a shared theme never outranks the first theme. Greeters: the two-Sabbath card,
  the door notebook, "Welcome back without a spotlight". Because the first theme now leads outright, six groups whose own
  focus is a community theme list it first for God's people too (`CASE_GROUP_THEMES`, every SPEC theme kept): Prayer
  ministry (prayer: anointing before surgery, a phone prayer the night before), Possibility ministries (disability: braille
  hymnals, a ramp to the platform), Personal ministries (personal-evangelism), Young adults, Media, Literature. No "both"
  idea is on page 1 of any of the 68 sides on a phone. In Spanish, built-ins still rank after the library's cards.
- *Children only when the idea is about children* (`caseChildOk(x,gid)`, `CASE_CHILD_THEMES`): its ages children or youth,
  `minors`, a children's or youth theme of its own or cross-listed (children, youth, childrens-ministries, adventurers,
  pathfinders, ay-youth, education, schools, foster-care), or a children's or youth group's deck (`CASE_YOUTH_GROUPS` and
  `childrens`). A census tag never counts, nor ages "families": the picnic's "families" tag gave it "About 1 in 4 people
  around us is a child" beside Mark 10:14, which he called weird. Such an idea also drops the children's needs its tags lend
  (`kids`, `schools`, `child-poverty`) from its lead need, its "where to look first" and the ministries whose gifts fit
  (the picnic was counted against Children's Sabbath School, Adventurers and Pathfinders). Proved on all 3,050 ideas, a
  board and a congregation deck each (EN): the 581 about children keep the children's share; the other 2,469 show no
  children's figure, no children dots and no child verse.
- *Capacity reads what we have first, then what is needed* (`tdCapWords`, `TD_STR` `capShort` / `capOk`; the handout the
  same). It read "Leaders 17 of 7" and "Series budget $12,000 of $2,500" to the conference's administrators. Now each row is
  the label with what we have in bold, then the meter with the words beside it: "Leaders **7** · of the 17 needed",
  "Volunteers **35** · free · 6 needed"; Spanish "de los 17 necesarios", hours feminine ("de las 50 h necesarias"). The meter
  fills with what we have against what is needed; the words share one column (a CSS subgrid), so the meters are equal. On a
  single line the words pushed labels into three or four lines ("Presup/uesto") and Spanish board slides overflowed; the
  two-line row measures fit 0.9 or better with 0 overflow on every board and conference capacity slide, EN and ES (before
  this pass eight Spanish ones drew at 0.85). In the handout the figure shrinks to fit its line, never the row.
- *The conference is asked, not told:* when the gifts results show nobody ready to lead, the conference's ability slide says
  "A coordinator will be named and trained." / "Se nombrará y capacitará a un coordinador." (`CASE_COPY.ability.ready0Conf`),
  not "pair and train"; the other decks keep their words to the pastor.
- *Spanish articles:* after "para" every group takes its article, common nouns in lower case (`CASE_GROUP_ES_FOR`,
  `caseGroupFor`): "Ideas para el Club de Conquistadores", "para los ancianos", "para toda la iglesia"; also "Elegida para…"
  and step 3's "… diapositivas para …". English lowers only a leading "The" ("Ideas for the whole church").
- *Checked in headless Chrome* (390×844 EN and ES, 1280×800): the Greeters' step 2, the picnic's board and congregation
  decks, the conference's capacity and ability slides in both languages, the Spanish step-2 line for all 34 groups; no
  sideways overflow, no page errors. **Not checked on a real iPhone, nor in the light theme.**

**v10.41.1 (29 Sep 2026) — three follow-ups after v10.41.0 was handed over.** Record: the build session's scratchpad
`v42/FIXES-3.md` (with the full 103-row table). Pinned by the new `tests/v41-1.test.js` (37 checks; 14 fail on v10.41.0, and 6 of the 11 that fix 4 added fail without it) and
the updated `case-review39`, `case-steps`, `home-church`, `v41-final`, each with a comment.
- *Children only when the idea is about children, the built-ins too* (`caseIsBuiltin`, `caseBuiltinKids`, `CASE_CHILD_TAGS`,
  `CASE_CHILD_BUILTINS`). The pastor: children framing on ideas that are not about children "sounds a little bit weird".
  v10.41.0 applied the rule to the library only, so every built-in's congregation deck showed "27 in every 100 are children"
  (a grief group, a blood drive, a senior day program); small groups in homes, the recital hall, come-and-see and the film
  night opened with "More than 1 in 4 people around us is a child" beside Mark 10:14, and the meal schedule and the lot market
  carried John 6:9 or Proverbs 22:6. A built-in is about children when it
  is a children's or youth ministry by id, has the kids skill or the CASE_BRIDGE kind "children", or two or more of its own
  need tags count children (many-kids, family-heavy, child-poverty, k12, schools-near; "families" never counts); a children's
  or youth group's deck still may. Such a built-in also drops the children's needs (`kids`, `schools`, `child-poverty`) and
  never falls back to the child share for its need slide; it keeps its own staffing. Proved on all 103 × board, team and
  congregation decks (EN): the 84 not about children show no children's figure, dots or child verse; the 19 keep them.
  | about children (19) | why |
  |---|---|
  | vbs, pathfinders, sports-camp, kids-books, homework-club, story-corner | by id, the kids skill, and children's needs |
  | backpack-giveaway, kids-health, school-supplies, exam-packs | by id, and children's needs |
  | moms-group, parents-study | the kids skill (childcare; parenting), and children's needs |
  | lot-sport, music-academy, sg-parents | kind "children" (a court for the neighbourhood's children; lessons; a crèche next door) |
  | fall-festival, christmas-store, toy-swap, family-life-series | two or more children's needs (a children's evening; toys and uniforms for their children; a parenting series) |

  | not about children (84) | why |
  |---|---|
  | clothing-closet, drive-in, meal-train, sg-homes | one children's tag only (`child-poverty`, `many-kids`, `family-heavy`), each drops it from its needs |
  | lot-market, sanctuary-music, come-and-see (drop `kids`), cooking-school, walking-club, kitchen-study, neighbor-table, open-baptism-class, decision-visit, jar-of-prayer | "families" only |
  | food-pantry, pantry-box (drop `child-poverty`), money-course | child poverty only as a ranking boost |
  | the other 67 | no children's need, skill or kind |
- *A capacity row that needs nothing is left out* (`caseBuild` capRows; the slide, the handout and present.mjs follow): it read
  "$2,500 free · $0 needed". A deck saved before says only what is free (`TD_STR` `capFree`: "$2,500 free" / "$2,500
  disponibles"). Of 3,256 decks checked (the built-ins' board and congregation decks, every library idea's board deck) 659
  carried such a row; now none, and every deck keeps two or more rows.
- *English takes its article too* (`CASE_GROUP_EN_FOR`, `caseGroupFor`): "Ideas for the Pathfinder Club", "for the elders",
  "for the church board", "for the deacons and deaconesses", "for the worship and music team"…; "Community Services (Dorcas)"
  and "Possibility Ministries" keep their own names. Also "Chosen for…" and step 3's "… slides for …".
- *Fix 4: the "Here in" slide beside a figure* (`CASE_PLACE_MAX.nameLineFact` 28, `caseDeck`'s `placeSlide`; record:
  `v42/FIXES-4.md`). The independent check found that dropping the children's figure let a longer one in: 20 of the
  Nominating committee's Spanish "Aquí en Warminster" slides (car-care, glow-racks, lot-market, study-hall, garden,
  skills-center, noticeboard, job-club, meal-train, supper-study, late-room, mens-breakfast, neighbor-table, four-nights,
  open-baptism-class, bench, funeral-teas, noticeboard-jobs, lending-shelf, welcome-newcomers) put "1 de cada 9 hogares …
  tiene un dominio limitado del inglés. Condado: 1 de cada 32." (five lines) beside two food-bank partners, Jeremiah 29:7
  and the sources, and ran 10 px past 360 × 640 at the smallest type (the meal schedule's already did on v10.41.0). Beside a
  figure the partner's name column holds about 28 characters at every type size (its type never goes below 15 px), so there
  a longer name counts as two rows: two partners only when both names fit on one line; the first partner still shows when
  its name is 40 or less, as before. In the survey's data (food bank 30 characters, pantry 39) every board and conference
  "Here in" slide with a figure now names one partner (1,366 decks in each language; the handout lists them all) and draws
  at fit 0.9 or better (0.95 for the 20); nothing else on any place slide changed, and English and Spanish name the same
  partners. Jeremiah 29:7 stays.
- *Checked in headless Chrome* (390×844, EN and ES): small groups in homes (board) and the grief group (congregation) with no
  children's words, VBS keeping its dots, the grief group's capacity slide EN and ES, the English step-2 line for all 34. Every
  slide of 1,410 decks measured at 360×640 (all 103 built-ins × board / team / congregation, all 33 groups × three built-ins,
  the conference series, every 10th library idea's board deck; EN and ES): 0 overflow. Fix 4 then measured every slide of
  25,306 decks at 360×640 (216,972 slides: all 103 built-ins × all 34 groups, the Planner's series for the conference, all
  3,050 library ideas × board / Community Services / congregation; EN and ES): **0 overflow** (v10.41.0: 1; before fix 4:
  20). Fit EN 1 ×82,131 · 0.95 ×20,389 · 0.9 ×5,903 · 0.85 ×4 · 0.8 ×59; ES 1 ×61,356 · 0.95 ×30,482 · 0.9 ×11,521 ·
  0.85 ×4,763 · 0.8 ×212 · 0.75 ×152. The 152 below 0.8 are Spanish and older than this release: 148 dense capacity slides
  (two gap lines: 30 in five built-ins' board and conference decks, 118 in library ideas' board decks) and the motion slides
  of 4 long-named fellowship ideas (v10.41.0: 160, the same kinds and that place slide). Every "Here in" slide draws at 0.8
  or better. **Not checked on a real iPhone, nor in the light theme.**

Groups, sections and their themes (**For God's people** · **For our community**; `*` = every theme, best fit first):

| id | kind | step 1 section | EN · ES | CM 2022 | themes |
|---|---|---|---|---|---|
| board | board | Decide | Church board · Junta directiva de la iglesia | pp. 134–138 | * · * |
| business | board | Decide | Business meeting · Reunión administrativa | pp. 134, 145 | * · * |
| elders | board | Decide | Elders · Ancianos | pp. 77–79 | spiritual-care, member-care, sabbath-school · prayer, personal-evangelism, grief, small-groups |
| deacons | board | Decide | Deacons & deaconesses · Diáconos y diaconisas | pp. 84–86 | deacons, member-care, fellowship · hunger, clothing-practical, seniors, disaster-relief, transport |
| finance | board | Decide | Treasurer & finance committee · Tesorería y comisión de finanzas | pp. 89–90, 138–145 | stewardship, involvement · jobs-money |
| nominating | board | Decide | Nominating committee · Comisión de nombramientos | pp. 116–120 | involvement, spiritual-care, member-care · * |
| worship | team | Worship & learning | Worship & music · Adoración y música | pp. 101, 124, 127–128 | worship-music, fellowship · music-arts |
| sabbathschool | team | Worship & learning | Sabbath School council · Consejo de Escuela Sabática | p. 103 | sabbath-school, member-care, fellowship, global-mission · small-groups, personal-evangelism |
| childrens | team | Worship & learning | Children's Sabbath School & children's ministries · Escuela Sabática de Niños y Ministerios Infantiles | pp. 93–95, 103–105 | childrens-ministries, sabbath-school · children, families |
| school | team | Worship & learning | Church school & education · Escuela de iglesia y educación | pp. 96–97 | sabbath-school · education, schools, children |
| adventurers | team | Children & youth | Adventurer Club · Club de Aventureros | pp. 114, 140 | adventurers · children, families |
| pathfinders | team | Children & youth | Pathfinder Club · Club de Conquistadores | pp. 113, 140 | pathfinders · youth, sports-outdoors, creation-care |
| youth | team | Children & youth | Youth ministries (AY) · Ministerio Juvenil (JA) | pp. 110–115 | ay-youth, fellowship · youth |
| youngadults | team | Children & youth | Young adults · Jóvenes adultos | p. 110 | young-adults, fellowship, involvement · young-adults |
| personal | team | Outreach & evangelism | Personal ministries council · Consejo de Ministerios Personales | pp. 106–107 | personal-evangelism, involvement, spiritual-care, interests · personal-evangelism, public-evangelism, literature, neighbors |
| evangelism | team | Outreach & evangelism | Evangelism team · Equipo de evangelismo | pp. 91, 106–107, 137–138 | interests, spiritual-care · public-evangelism, personal-evangelism, media |
| bibleworkers | team | Outreach & evangelism | Bible workers · Instructores bíblicos | p. 107 | spiritual-care · personal-evangelism, public-evangelism |
| literature | team | Outreach & evangelism | Literature ministry · Ministerio de Publicaciones | p. 102 | literature, involvement · literature |
| community | team | Outreach & evangelism | Community Services (Dorcas) · Servicios Comunitarios Adventistas (Dorcas) | pp. 107–108 | member-care, deacons · hunger, clothing-practical, homeless, disaster-relief |
| health | team | Outreach & evangelism | Health ministries · Ministerios de Salud | p. 100 | member-care · health, mental-health, addiction |
| media | team | Outreach & evangelism | Media & communication · Comunicación y medios | pp. 95–96 | media, fellowship, member-care · media |
| prison | team | Outreach & evangelism | Prison ministry · Ministerio carcelario | p. 107 | member-care · prison |
| liberty | team | Outreach & evangelism | Religious liberty · Libertad religiosa | pp. 101–102 | religious-liberty · religious-liberty |
| possibility | team | Outreach & evangelism | Possibility ministries · Ministerio de las Posibilidades | pp. 92–93 | disability, member-care, worship-music · disability |
| prayer | team | Care & family | Prayer ministry · Ministerio de Oración | p. 79 | prayer, member-care, spiritual-care · prayer |
| hospitality | team | Care & family | Greeters & hospitality · Recepción y hospitalidad | p. 123 | member-care, fellowship · hospitality, neighbors |
| family | team | Care & family | Family ministries · Ministerio de la Familia | p. 98 | fellowship, member-care · families, marriage, single-parents, foster-care |
| womens | team | Care & family | Women's ministries · Ministerio de la Mujer | p. 109 | member-care, fellowship · women, single-parents, abuse-survivors |
| mens | team | Care & family | Men's ministries · Ministerio del Hombre | p. 107 | fellowship, involvement · men, veterans, workplaces |
| seniors | team | Care & family | Senior members · Adultos mayores | — | member-care, fellowship · seniors, grief |
| smallgroups | team | Care & family | Small group leaders · Líderes de grupos pequeños | p. 107 | fellowship, spiritual-care · small-groups, neighbors |
| stewardship | team | Care & family | Stewardship ministries · Ministerio de Mayordomía | pp. 108–109, 142–143 | stewardship · jobs-money |
| congregation | congregation | On Sabbath | The whole church · Toda la iglesia | pp. 127–128 | member-care, fellowship, involvement · * (size "This week" first) |
| conference | conference | The conference | Conference leaders · Dirigentes de la asociación | pp. 32–35, 120–121, 134 | interests, involvement · public-evangelism, personal-evangelism, health, media (evangelism only; his Planner series first) |

**v10.40.0 — Make the Case: remembers the church, shows the departments, swipes sideways, persuades with Scripture and the place.**
The pastor (voice-to-text, 29 Sep 2026), after presenting the v10.39 sample with live follow working on his phone:
*"On Make the Case, I remember before it had all the different departments and now I don't see any departments…
It's even asking for the address. Shouldn't it already have it…? Why would there be two places to put your address?
… I would prefer having the slides swipe left, because that's more natural and easier to control. I really like the
look. It's great to have eight slides, but the slides need to be more persuasive by using Scripture, as well as
making sure it's really giving the unique application to the community that the church is in."*
Built by three builders in parallel and merged (integration notes in the build session's scratchpad `v40/INTEGRATION.md`):
- *One place to type an address.* The survey result lived in memory only, so after any reload every tool showed the
  survey's address box again. Now the church in the church store (`uChurch().address`, already saved by every
  survey) is re-surveyed quietly when Make the Case, the Planner or Spiritual Gifts opens with no survey on screen:
  `run(getGeo,{quiet:true})` (no status text, no scroll, no focus change, Map it never locked, **never `autoIdeas`**,
  so a reload generates and bills nothing); lookups numbered (`RUN_SEQ`), newest wins. Block "THE CHURCH,
  REMEMBERED": `HOME_UI`, `HOME_ST`, `homeEnsure()`, `homeAfterRun()`, `homeLine()` ("{church} · {address} · Change
  church" under the tool bar), `homeFirstHTML()` ("First, map your church's neighbourhood" + Recent chips when never
  mapped), failure = one sentence + Try again + Change church (own sentence for a refused registration). A reload
  inside Make the Case (also the ES/EN button) reopens it. "Use my location" surveys are remembered too since part 2
  (their coordinates and the Census's name for the place; see below).
- *Departments visible.* Step 2 "Who are you making the case to?" shows all 23 `CASE_GROUPS` at once as icon tiles
  (`CASE_AUD_UI`, `CASE_AUD_ICONS`, `caseAudIcon()`) under Board & officers (5) · Ministry teams & departments (17) ·
  The whole church (1), even before a ministry is chosen; one tap = group and kind (`caseSetPrefs`). Desktop 4
  columns, phone 2 (icon above the name), equal heights in EN and ES.
- *Slides move sideways* (every view: presenter, members following, browse, sample, builder preview). `.td-scroller`
  is one row (`scroll-snap-type:x mandatory`); swipe left = next. `tdeckRender` owns the moves: `jump()` sets
  `scrollLeft`; `settle()` on `scrollend` or 140 ms idle (iOS); nothing decided while a finger is down (a presenter's
  move is held, `st.defer`); a deliberate swipe that would spring back on a wide screen is finished
  (`TD_TOUCH_PX` 48 px / 18 %); mouse drag and wheel move one slide; keys → PageDown ↓ Space / ← PageUp ↑
  Shift+Space, Home, End (clickers). Position dots `.td-pager` at the top (current = mint bar; the presenter's slide
  gets a ring when a member is away). Follow / "Back to live" / op go unchanged.
- *Scripture on every content slide* (a verse foot, `tdVerseFoot`, between body and source): `CASE_VERSES` (51, KJV /
  RVA 1909), `CASE_EGW` (8), `CASE_VERSE_PLAN`, byte-identical to `tests/case-quotes.json` (verified research
  file). `caseVersePlan()` chooses by the slide's job and the ministry's need, never twice in a deck, the same verses
  in EN and ES, a verse passed over (never cut) when it does not fit. Ellen White: at most one on the slides (the
  congregation's close, MH 143 "Christ's method alone…" / MC 102); board and team lines go to the handout.
- *The place:* a "Here in {town}" slide (`type:'place'`) in every deck (`casePlaceSnap`, `casePlaceBuild`,
  `TD_BUILD.place`): headline naming the town, where to look first (ZONES; direction + distance only), figures no
  other slide shows (town vs county, "clearly higher" only when significant), who already serves nearby (HELP, named,
  with distance — "we come alongside"), what only this church brings (counts only). Anything missing is left out;
  a HELP / ZONES load for another church is ignored. With no place data the old "why here" trio comes back.
  Board: join · motion · need · place · capacity · ability · ask · risks · timeline (9); congregation now 9.
  HELP and ZONES arrive after the survey: `casePlaceArrived()` rebuilds the slides (not while he types in the edit
  panel — then on leaving the box or before Present / Share / PDF); `caseAct` waits at most 4 s for them.
- *Handout (`casePdf`):* a "Here in {town}" section on the front, "Scripture in this case" + the EGW line on the back.
- *Server:* `present.mjs` → **present-1.1**: optional `verse:{text,ref}` on every content slide, the `place` slide
  (where, facts ≤ 3, partners ≤ 3, bring ≤ 3); every limit kept (≤ 12 slides, ≤ 64 KB, strings ≤ 400, no markup).
- *Integration fixes:* the densest place slide (where + two figures + verse, Spanish board decks) ran 7 px past
  the frame: its where-to-look source is now named in the short form; a flaky present-function test (a "tampered"
  token that was sometimes unchanged) made deterministic; `tests/v40-integration.test.js` joins the three parts
  end to end.
- *Checked in headless Chrome:* 1058 decks + 506 with realistic places at 360×640, 0 overflow (a few dense Spanish
  slides draw at fit 0.75–0.8); screens at 390×844 and 1280×800, EN and ES. **Not yet checked on a real iPhone.**

**v10.40.0 (part 2) — the Idea Library, "More ideas for {town}", and accuracy.** Built by two builders in parallel
and merged (integration notes in the build session's scratchpad `v41/INTEGRATION.md`). The pastor: *"There aren't enough ministry
ideas… I put Prayer and only three came up… if I say Prayer there should be 50 different things for prayer a church can
do… feeding the homeless, so many amazing, unique and new ideas"*, *"with the kids we have to be careful not to be asking
for praying for kids"*, *"sitting at the porch of your church where nobody walks by is not a great idea… make sure we use
social media"*.
- *The library:* 2,234 ideas in 42 themes (50–56 each, EN + ES; 2,249 after the review pass, homeless 71), written by agents against the pastor's words and a
  strict validator, kept in `tools/ideas-src/` (SCHEMA.md, WRITERS.md, themes.json, validate.mjs, themes/*.json).
  `node tools/build-ideas.mjs --src tools/ideas-src` runs their validator and writes `ideas/`; it writes nothing if the
  validator fails (`--skip-invalid` ships only the ideas that pass) and refuses ids/tags that clash with this app.
- *Loading:* nothing until the pastor searches or browses (members on `#gifts=` / `#watch=` never fetch it); the index
  (~640 KB raw) once per session (sessionStorage), a theme's text when its ideas are shown, words.json only for a search
  that names no theme. Offline or missing: one sentence + Try again.
- *Search* in the survey's ministries ("Find a ministry") and Make the Case step 1: theme names and synonyms, EN and ES,
  accents/case/filler folded ("prayer ministry", "oración", "feeding the homeless" → hunger + homeless), then words.
  Built-ins are matched by their names too. *Ranking:* the theme's own ideas first, then cross-listed; 2·need +
  boost (profile tags) + 10 if `uCheck` fits + size bonus; sizes and kinds take turns. Pages of 12; filters size, kind,
  ages, "Fits the Sabbath", "Online or social media". *Browse:* "Idea library" → 42 theme tiles with counts.
- *Cards:* name, description, size/people/cost/where/"Fits the Sabbath" or "Best on another day" (a built-in's card: "Fits the Sabbath"
  when it fits), the four steps, "Why here" only from real figures when a
  need tag fires (the survey's own rule sentence, else one figure), the children's safeguarding line, capacity line;
  "Add to our plan" (same capacity check as built-ins) and "Make the case for this". A chosen idea is saved with the
  church (`uChurch().lib[id]`) and joins `uCatalog()` through `libToCatalog()` (requirements, why, nEs), so uReq /
  uCheck / caseModel / caseDeck / casePdf / Spanish slides all work. Its theme sets Make the Case's kind (`LIB_CASE_KIND`).
- *"More ideas for {town}" (AI):* six at a time from `advise.mjs` mode `topic` in the library's shape and the page's
  language, checked by the library's rules on the server (repaired or rejected), saved once per church + topic
  (`uChurch().fresh`), guarded like `AUTO_RUNNING` (`LIB_AI_RUNNING`), at most 30 per topic, marked "Fresh idea (AI)".
  Locked device: one line on `?ai=`. advise-2.2 also stops sending `temperature` in the moves mode (current models
  refuse sampling parameters with a 400 that read as "model name not accepted").
- *Scripture word for word.* All 90 passages the app quotes were fetched again from Bible Gateway (KJV, RVA 1909) into
  `tests/scripture-bg.json`; every Scripture string in `index.html` (10 tables, 248 texts: `SCRIPTURE` / `_ES`,
  `CASE_QUOTES`, `CASE_VERSES`, `GF_DEEP` / `_ES`, `GF_VERSES` / `_ES`, `GF_VERSE_SET` / `_ES`) is now verbatim with every
  omission marked "…" (the gifts tables' own "..."). 54 were not, e.g. Nehemiah 2:18 "Then said I unto them", the
  Spanish Isaiah 58:7 now the whole verse. `tests/v40-accuracy.test.js` holds each one to the fetched text.
- *Ellen White:* `EGW.faith` ("Our neighbors are not merely our associates…") is **Welfare Ministry, p. 45** (from the
  Review and Herald, 1 Jan 1895), not The Desire of Ages (exact-phrase search on egwwritings.org, 29 Sep 2026); the
  words are unchanged. Spanish: *El Ministerio de la Bondad*, p. 49 (`EGW_ES`, `egwHTML()`).
- *The nine groups' own verses are back* (1 Pet 5:2, 1 Cor 4:2, Acts 6:3, Deut 31:12, Prov 31:20, Prov 27:17, Heb 13:2,
  Eccl 11:6, Rom 16:5): `CASE_VERSES` has 60 (= `tests/case-quotes.json`), and `CASE_VERSE_HOME` lists each group's
  slides in order of preference (the congregation's Nehemiah 2:18 moved to the "I'm in" slide).
- *Who already serves here:* six more `HELP_CATS` (senior centres & care, clinics, social & family services, immigrant &
  language help, youth organisations, libraries & community centres), EN + ES, each with three checked directory links;
  one classifier `helpCatOf()`; still **one** Overpass request at 3 miles (timeout 12 → 15 s). Schools, playgrounds,
  childcare, private or academic libraries and event halls are never listed. Township offices and fire / police
  stations were fetched but dropped before; now they are listed. The place slide ranks partners by relevance, then
  distance (`CASE_PLACE_CAT`, `CASE_PLACE_KIND`), labelled by kind ("Senior centre or care", "Public library"…), with the
  same "Already serving here · we come alongside" wording. Library ideas reach the right partners through their theme.
- *"Use my location" remembered:* the Census coordinates answer carries no point of its own, so `geo.coords` was
  undefined, the church was never remembered and HELP / ZONES never loaded. `geocodePoint()` now keeps the point (5
  decimals, as `#ll=`) and the Census's place name (`label`, "Warminster Township, Bucks County, PA"), used by the church
  line and the quiet reload.
- *The "I'm in" slide:* once a member picks, the two other answers show only their names (still tappable), so the note
  row fits (it clipped by up to 27 px, English and Spanish).
- *Integration (part 2):* one library idea quoted Proverbs 17:22 in Spanish in the Reina-Valera 1960 wording — the source
  now has the RVA 1909 text and the English marks the words left out; the writers' source moved into the repo
  (`tools/ideas-src`) and `idea-library-build.test.mjs` rebuilds from it and compares every shipped file byte for byte;
  advise.mjs moves and prose modes now leave room for thinking (the default model always thinks, and thinking counts
  against `max_tokens` — the old 700 + 550 per idea could cut a list off), ask for effort `low`, keep the whole ideas of
  a list cut off anyway, and say a refusal in one sentence; the survey's "Idea library" button sits on the search box's
  line; the section chips (`#secnav`) no longer make phone pages 4 px wider than the screen.
- *Checked in headless Chrome* (390×844 and 1280×800, EN and ES): "prayer" / "oración" in the survey and Make the Case
  (84 ideas: 55 own + 29 cross-listed), the 42 theme tiles, a theme's list, a card opened, a library idea's whole deck
  (9 slides, 0 overflow), the AI button locked / no key / unlocked (stubbed), place slides with the new partner kinds
  (built-ins and library ideas), the Spanish "I'm in" slide with the note open. **Not yet checked on a real iPhone.**

**v10.40.0 (review pass, 29 Sep 2026) — what three independent reviewers found, fixed before delivery.** Record: the build
session's scratchpad `v41/FIXES.md`. Pinned by `tests/v40-review-lib.test.js` and `tests/v40-review-app.test.js` (each
fix was also undone once to see the suite fail).
- *Library decks led with children and the wrong verse* (the blocker): many library ideas carry only "fits anywhere" tags, so
  `caseBuild` borrowed the group's emphasis or the children's share and `caseVersePlan` followed it ("Suffer the little
  children" for teaching members to pray with a stranger, Isaiah 58:7 for tear-off prayer flyers). Now a library idea or an AI
  draft is argued only from its own figures (else no need slide); an idea not about children (`caseChildOk`) never shows a
  children's figure, the neighbours slide's children dots, Mark 10:14, John 6:9 or Proverbs 22:6 (`CASE_CHILD_VERSES`); its
  deck opens with its theme's verse (`CASE_LIB_THEME_VERSE`, verified verses only: prayer Jeremiah 29:7, literature Habakkuk 2:2,
  small groups Romans 16:5…); `changing` is a need only for the immigrants theme; with no need, "where to look" shows where
  many neighbours live.
- *Search:* synonyms are folded like the query (filler, possessives): all 1,507 now open their own theme (139 did not:
  "children's ministry", "dar de comer", "Signs of the Times"…); "visitation" joins seniors. A theme query matches built-ins by
  name only (the backpack giveaway no longer answers "prayer"); a line under the box, "84 ideas in the Idea Library for
  “prayer” ↓" (`libJump`), jumps to them; the counts beside Make the Case's box are the matches. "Feeding the homeless" ranks
  ideas covering both themes first (`libRank` `rel`), and the homeless theme has 15 new ideas that feed people where they
  are (outreach sack lunches, Code Blue suppers, diner meal cards, Sabbath lunch on the park benches…), cross-listed to hunger.
- *"Why here"* for the ten-year tags never quotes the survey's race-shift sentence (it was on 49 of 84 prayer cards).
- *Place slide:* "the need is greatest right around our church" became "the need runs higher right around our church", and
  only when where-to-look agrees (`zone.home`); "1 member whose gifts fit" (not "1 members").
- *Handout and slides:* library budget lines in Spanish ("estimación de la Biblioteca de ideas"); no made-up "Places 8" for
  ideas nobody sits at (`x.seats`, `LIB_SEAT_WORDS`; the team and youth asks have seat-free wording); file names carry the
  audience and keep hyphens ("…-Tear-off-prayer-flyers-on-community-boards-board-2026-09-29.pdf"); "1 teléfono".
- *Library content (source, re-packaged):* Numbers 6:24 and Psalm 46:1 word for word (KJV / RVA 1909, fetched into
  `scripture-bg.json`; `v40-accuracy` now checks every quoted verse in `tools/ideas-src`); no church-hosted dancing (two
  "prom" ideas); four ideas that waited for passers-by moved to where people are; a crisis line and the reporting policy on the
  anonymous teen questions; two adults and parents' consent in three youth ideas; nothing bought in Sabbath hours; a Part 15
  FM micro-transmitter; two self-contradictions. The built-in "prayer box" now sits where people wait (laundromat, library).
- *AI (advise-2.2):* both prompts forbid quoting Scripture or Ellen White; `quotesScripture` refuses such an idea in the
  topic and the moves modes.
- *Code:* `loadZones` has a request token and a 25 s limit (church A's late blocks were drawn under church B, and a silent
  TIGERweb stalled every Present); a hub reload's own #a= prefill is not "typing another address" (`ADDR_PREFILL`); a kept
  index from an earlier deploy is renewed by a word search too (`libRenew`), and the build hash covers the index and words;
  the Planner's church is the church's name (`planChurchName`); the department tiles share one height (`caseAudEqual`);
  "neighborhood" on the Make the Case screen as in the library below it.
- *Final check (29 Sep 2026):* two prayer ideas for everyone (a street prayer walk, a quiet tent at the county fair) still
  carried the need tag `families`, so `caseChildOk` counted them as about children and their board decks read "About 1 in 4
  people around us is a child" beside Mark 10:14. `families` moved to `boost` in the source (ranking only), re-packaged
  (hash `e677d04959f8`), pinned in `v40-review-lib`. The `present.mjs` header comment now says present-1.1.
- *Last two changes before hand-over:* a library or fresh idea (`x.lib`) no longer needs a census figure to pass `uCheck`
  (he must be able to add a prayer idea he likes; figures still rank it and argue its case; built-ins keep the rule), and
  step 1 of Make the Case links down to the 23 department tiles (`deptJump`, `[data-cs-deptjump]`) until a ministry is
  chosen, because on a phone the tiles sit about three screens down. Tests in `idea-library` and `case-screens`.

**v10.39.0 — Make the Case rebuilt as live phone slideshows** (approved blueprint; the pastor said yes to all five decisions):
- *Build:* pick a ministry (ranked by need, capacity and gifts: `CASE_RANK`, `caseRankAll`, `CASE_BRIDGE`), pick the audience
  (three kinds: board, ministry team, congregation; 23 groups in `CASE_GROUPS`), preview and edit headlines (never
  contenteditable). `caseModel()` → `caseDeck()` (typed slide JSON) → `tdeckRender()` (portrait, one idea per slide).
  Figures against the county with ACS margins of error (`metricMoes`, `compareResult`): "clearly higher" only when
  significant, else "similar"; "about 1 in N"; counts only, never names; minors never counted.
- *Present:* `caseOpenPresenter` → `present.mjs` stores the deck (Blobs) and returns a room; slide 0 has a QR + 6-letter
  code; phones open `#watch=<room|CODE6>`, follow the presenter through a Firebase REST stream (EventSource), can swipe
  back ("Back to live"); fallback polling when no stream. "I'm in" answers (Lead/Help/Pray + first name), minors get a
  kind message; names show on the presenter's screen only after "Show names" (never projected by accident).
- *Leave behind:* PDF handout (`casePdf`, front/back, every figure with MOE and source), private ask list (device only).
- *Sample slideshow* (`caseSample`) for demonstrations: SAMPLE on every slide, 1-day room, writes nothing.
- *Also fixed:* money shows real amounts (no more "$0k"), the survey's hinge banner no longer leaks into Make the Case,
  EGW DA 141 punctuation matches the source, the gifts "lowest two" sentence, "Back to results" on Welcome back.
- *Needs one-time setup for live follow:* FIREBASE-SETUP.md (new project `terrain-live`, paste rules, two Netlify variables).

**v10.38.0 — registration, colour, clearer statements** (all at the pastor's request):
- *Registration instead of access codes.* First page: find your conference (map/search, unchanged), then register
  with name, **email (required)**, church and role, optional news opt-in; no password, no code, no email sent.
  Stored on the device (`terrain-reg`) and on the server (`register.mjs`, Blobs `terrain-registrations`, one
  record per email, email never echoed except to the admin list). Header chip "name · conference · Change".
  The church name fills the church profile when it is still the placeholder. Codes come back only with
  `TERRAIN_REQUIRE_CODE`. With `TERRAIN_REG_SECRET` set, census/gifts require the registration token.
- *Email sending is off* for now: `GF_EMAIL_ENABLED=false` (next to `GF_FN`) hides every email part of the
  gifts tool even if Resend is configured. Download PDF remains.
- *Hub tiles* each have their own colour (survey mint, gifts violet, case amber, planner rose; `--tc`,
  `--tglow`, gradients `ink-*`) and their halos breathe slowly, a beat apart (`toolBreathe`, 6 s);
  reduced motion and print stop it. The pastor asked for this, overriding "nothing animates".
- *Gifts sections coloured by family* (Scripture mint, people pink, leading amber, reaching purple, hands blue;
  `data-gff`, `gfSetBar`): a five-segment progress bar, coloured dots, a calmer section opener (centred verse,
  spaced description), and the colour carried through each section's cards.
- *46 of the 105 statements rewritten* in plainer words, EN and ES, each verified to measure the same gift and
  kind of evidence (`scratchpad` record: statement_changes.json in the build session).
- *Sample report* ("See a sample report" on the gifts landing): a fictional member, clearly marked, screen + PDF,
  no storage or server side effects — for demonstrations.

**v10.37.0 — Spiritual Gifts rebuild** (the pastor approved every item of the
blueprint; spec kept in this file's section below). Built by orchestrated agents
with independent review, adversarial security passes and a completeness critic.
- *Fixes he asked for:* the badge that called answered-but-low gifts "untested"
  (now demonstrated / emerging / untested only after a "no opportunity" answer /
  "less evident"); repeated sentences (a sentence tracker, pinned by a property
  test over hundreds of random profiles, EN and ES).
- *Assessment:* 105 statements (a second fruit statement per gift, key `.4`;
  fruit = mean of keys 2 and 4), 12 heart questions (`GF_HEART`), age question
  (under-18s: parent line, no email, 1-year retention, youth-only ministries
  `GF_YOUTH_MIN` and youth steps `GF_TRY_YOUTH`, youth neighbourhood roles),
  optional email consent for adults, all-high answering flag (`gfFlags`).
- *Confirmation by others:* members invite 2–3 people (`#gifts-confirm=`);
  observer ratings blend into confirmation as (self + 2·others)/3.
- *Report:* one model (`gfReportModel`) → screen (`gfReportHTML`) and PDF
  (`gfReportPDF`, jsPDF 2.5.1 lazy from cdnjs with SRI, US Letter, usually 5
  pages). Gift wheel, evidence bars, family shape, gifts to try, where your
  gifts meet your neighbourhood (`GF_NEEDS` — all 38 survey needs mapped to
  gifts, heart and a one-person role), at your church (heart lifts the order,
  never the %), ministries worth starting, deep readings, growth, all 21,
  first ninety days, "For the pastor" on his copy.
- *Delivery:* `gifts.mjs` (Netlify Blobs): campaigns with a secret key, short
  link `#gifts=<pub>` with the church + survey context stored on the campaign
  (`op ctx`), QR code (qrcode-generator 1.4.4, SRI) and a ready message on the
  setup screen, results pulled with no codes (members' deletions and expiries
  sync to the pastor's device), member delete, retention 2y / 1y minors (daily
  `gifts-sweep.mjs`). Email: a link email first (no attachment); opening it
  verifies the address (`op verify`, token `vtok`); only then can the member
  tap "Email me a PDF copy" (`op emailpdf`, needs the vtok). Limits per record,
  per inbox (hashed), per client, per campaign and site-wide; PDFs with active
  content refused. The long self-contained link and the copy-a-code flow remain
  as the fallback when the server is absent.
- *Congregation view:* "Your congregation against your neighbourhood" grid.
- *Spanish:* the whole gifts tool, member and pastor sides; Scripture in RVA
  1909 verbatim from Bible Gateway, KJV in English.

**Important history:** until v10.26/advise-2.0, the live function had no idea-
generating mode at all. Every "fresh ideas" press silently fell back to the
built-in list. The AI had never produced an idea on the live site. As of
advise-2.1 in the repo, it can — **this has not yet been observed working
end-to-end on the live site with a real key.** Watch the first real run.
advise-2.2 (v10.40.0) found one more reason it may never have worked: the moves
mode sent `temperature: 1`, which the default model refuses with a 400 (shown as
"That model name was not accepted"). It is removed, and every mode now asks for
effort `low` with room for thinking inside `max_tokens`. Still unobserved live.

---

## Working rules

### How changes are made

Every change in this project has been made with an **asserting patch**: a
script that replaces exact text, asserts each replacement matched exactly the
expected number of times, and writes the file **only after every replacement
succeeds**. If any anchor misses, nothing is written. This caught real errors
twice in the last session (an anchor off by two spaces of indentation) — a
half-applied patch to a 990 KB single file looks fine and is not.

Claude Code's own edit tool gives the same guarantee for single edits. For
multi-part changes, keep the all-or-nothing discipline.

After editing, always run `npm test`. It syntax-checks both inline script
blocks and every function first, then runs all 131 suites.

### Versioning

Six places, always together, in the same commit:

1. banner comment, line 3 — `TERRAIN  vX.Y.Z`
2. `<html ... data-version="vX.Y.Z">`
3. `<meta name="terrain-version" content="vX.Y.Z">`
4. `<title>Community Map — Terrain vX.Y.Z</title>`
5. footer `<span id="ver">vX.Y.Z</span>`
6. `const VERSION = 'vX.Y.Z';`

Minor bump for any user-visible change. Commit message starts with the
version: `v10.36.0 — what changed`.

### Tests

`tests/` holds 131 suites and `run-all.js`. They load `../index.html`
and `../netlify/functions/*.mjs` directly, stub `fetch`, and never call a
real API or spend credit. `fixtures.json` is a fabricated high-need tract plus
a small and a medium church. `average-church/` (v10.42) is a made-up average
church (Sampleton SDA (SAMPLE): 80 members, 55 attending, no / 18 / 40 Spiritual
Gifts results) as the app keeps it in localStorage, read by
`v42-average-church.test.js`; it is generated by the part-3 design's
`build-fixture.mjs` (never edit it by hand). `run-all.js` runs every suite with
`REQUIRE_V42=1` (v10.42.0), so none of that suite's part-3 checks may be PENDING: they all count.

- v10.45 added `v45-needs` (61: `nsModel` on the fixture, `RULES` untouched, `NS_GATE`, the ranking, "Also here", the strip),
  `v45-needs-ui` (59: the section, one card open, the lifts, the sheet, focus and keys, Spanish), `v45-needs-data` (35: `needs.json`
  from the build and its checks, `{lang}`, `@lang`, the Diwali gate), `v45-pdf` (27: `nsPdfDoc` in node, one page always, both faces,
  EN + ES), `v45-handoff` (41, the design's own: Create a proposal → Make the Case → Back), `v45-profile-move` (31: the profile on the
  gifts landing, `capMerged()` unchanged) and `v45-survey` (18: the stamps, the Pennsylvania words, the validator's PA check, the golden
  keys changed only by those words, "CCD"); `scroll-to-mobilization` became `scroll-to-church`. Updated to the new intent, each with a
  comment: background-ideas, buy-core, case-fixes, case-steps, church-summary-box, connect-tailor, demo-and-clear, entitlement-tiers,
  gifts-first-ui, home-church, idea-fresh, idea-library-build (the index under 1,000 KB raw and 300 KB gzipped), idea-library,
  near-miss-ordering, no-ai-words, profile-slider, v40-accuracy, v40-review-app, v40-review-lib, v41-1, v42-core, v42-plan-first,
  v43-cadence-data, v43-cadence, v43-path, v44-sabbath-leftovers (the library tests now search Make the Case's library, where the
  survey's went). `v43-ongoing-golden.json`: 18 keys of lot-market, noticeboard and bench re-written (the Pennsylvania words; v45-survey
  puts the old words back and gets v10.44.1's hashes), every other key unchanged.
- v10.45's review round added `v45-review` (92: one or more checks per finding of review/PASTOR-REVIEW.md and CODE-REVIEW.md, EN + ES)
  and grew v45-needs (62), v45-needs-ui (59), v45-pdf (37: the real type sizes, uncompressed; the Spanish labels; the foot; the
  write-in lines; the church's name), v45-profile-move (40: the card near the top, open when empty, in Spanish; B1, two churches) and
  v45-survey (18). Updated to the new intent (`patches/p9-tests-review.mjs`): the prices in case-fixes, case-model, case-review39,
  timing-options, v42-fixes, v42-proposal, v43-cadence-words and v43-timing-cadence; "Create the proposal for …" in v43-path and
  v43-average-church; "Your church" in case-screens and gifts-first-ui; the focus note in rings-and-donuts; the empty plan in
  v42-plan-first; Psalm 34:18 in v40-accuracy (and `scripture-bg.json`). The golden file's 248 re-written keys (38 ongoing built-ins,
  priced at their source and given their Spanish) are listed in v43-ongoing-golden.test.js's header; every other key is v10.44.1's.
- v10.42 part 3 added `case-focus.test.js` (the goal, the arc, the relevance rule: NARRATIVE T1–T10, T12),
  `v42-core.test.js` (the decision records, the approval path, the goal store, `gfReadiness`, the profile's two new
  fields, the average demo church), `v42-proposal.test.js` (the Proposal to vote on) and `gifts-first-decks.test.js`
  (Gifts first on the decks and the ask list, on `average-church/`). The slide fit itself (0 overflow, fit ≥ 0.8) is a
  Chrome check, not a jsdom one: see `caseFitDeck` below.
- v10.42 part 3 also added `present-pdf.test.mjs` (present-1.4: op putpdf / GET op=pdf, the `how` slide, the gifts deck),
  `v42-lock.test.js` (phones locked while he presents), `v42-decide-ui.test.js` (Record what we decided, the step-3 card, the
  path editor), `gifts-first-ui.test.js` (the Gifts first card, announcements, the Sabbath deck) and, for section F,
  `v42-plan-first.test.js` (the survey's list is for the community; step 2 opens with "From your plan").
- v10.43.0 added, for C1, `v43-cadence-data.test.mjs` (the three source files, the index's `cad` column, the theme records' `cad` /
  `nx` / `nocard`, a broken source stops the build), `v43-cadence.test.js` (the reader, labels, the three filters, "Runs as"),
  `v43-timing-cadence.test.js` (an event, a weekly series, nights in a row, a series with no count), `v43-ongoing-golden.test.js` +
  `v43-ongoing-golden.json` (535 ongoing outputs hashed from v10.42.1; the version field is said back as v10.42.1 before hashing)
  and `v43-followup.test.js` (applies, the next step, the picker, the After slide, handout, Proposal, motion, counts, step 3's
  card), with the helper `v43-helpers.js` (not a suite); for C2 `connect-function.test.mjs` (the server and the security list
  S1–S23 of DESIGN §9), `connect-tailor`, `connect-pastor`, `connect-look`, `connect-pdf`, `connect-client` (+ the helper
  `connect-blocks.js`, which loads the two CONNECTION CARDS blocks out of index.html into a VM); for C3 `v43-path.test.js`; and
  the integrator's `v43-average-church.test.js` on `average-church/seed-followup.json`, `v43-proposal-pages` (a team's Proposal keeps
  one page with the follow-up plan: level 4), `v43-fixed-dates` (an event's or a series' own dates and words with dates set, and the
  one-day words), `v43-connect-keep` (the people stay when the server forgets a card; the tile's ring) and `v43-slide-words` (every
  word a deck writes is on its slide; the picker's "1 volunteer"). `run-all.js` sets `REQUIRE_V43=1` too.
  `connect-look` checks the faces in `fonts/` (a NOTE, not a failure, if they are missing); `v43-fonts` (1 Oct 2026, with the fonts)
  checks the folder (exactly the two files and OFL.txt), that index.html's two paths are those files, each file static TrueType, the
  right face and weight, embeddable, unmodified (SHA-256), every character of the card's words and of the library's names in both
  languages, OFL.txt, and that a printed card embeds both faces with every character it draws in them in the face (jsPDF 2.5.1
  leaves out a character its face lacks: an emoji, or a letter outside the face's alphabets, in a typed event name prints as nothing and the rest of the
  line still prints; only a character below U+0100 missing from the face would cut the line short, and Space Grotesk has every
  printable Latin-1 character).
- The review of v10.43 (1 Oct 2026) added `v43-privacy-docs` (the privacy promise and the children's line in every event/series Proposal
  and handout), `v43-cadence-words` (no monthly rhythm in an event's or a series' deck, handout or Proposal; ongoing keeps its words)
  and `v43-review-fixes` (S22's head script, the phone's band, the thank-you's prayer, the parents' line, the icons, the health fair's
  step, the motifs). `gifts-first-decks` takes about 105 s of the runner's 120 s per suite: run the suite on a quiet machine.
- v10.44.0 added, for B1, `purchase-quotes`, `buy-core`, `buy-ui`, `buy-deck`, `buy-docs`, `buy-average-church` (on
  `average-church/seed-purchase.json`, made by `make-seed-purchase.mjs`), `advise-prices` and `advise-sabbath`; for B2
  `conferences-data` (the build reproduces `conferences/` byte for byte; the netlify copy) and `conferences-view`; the integrator's
  `v44-sabbath-leftovers` (the validator EN + ES and its selftest, vocab.json, the offering line in the library and the writers' notes)
  and `v44-integration` (the goal box, the quote letter's contact, the Action taken spacing, the heat tables' long words, both paths
  side by side). The fit of the purchase decks at 360 × 640 is a Chrome check: `~/Downloads/Terrain-work/v56/integ/gates/buyslides.mjs`
  (the review's copy, with seven more stress items: `~/Downloads/Terrain-work/v56/fix/gates/buyslides.mjs`).
- The review of v10.44 (2 Oct 2026) added its checks to the suites they belong to, each failing first: `buy-deck` (one Ellen White line a
  deciding deck, Christ named, the timeline's order, never cut, the roof's words, the Sabbath safeguard, the conference's three cases,
  the van rule), `buy-docs` (Spirit of Prophecy, the Proposal's Ellen White line, the kickers, the Spanish edition, the chance line, the
  roof's motion, p. 153's three cases), `buy-ui` (the "Why this one" box, the sale's rule and `sabbathNo`, step 4's lines, the searched
  host, the request's budget and need, the search picked up again), `buy-core` (Clear all's words), `purchase-quotes` (every page an
  Ellen White line is on), `advise-prices` (the cap across a job's requests, the brackets, `PRICES_DAY_MAX=0`, the late wake-up, `lost`),
  `conferences-data` / `conferences-view` (boards, the Midwest–South words, no "AI" / "IA" in any served word), and the hub suites.
- The fixes after review (30 Sep 2026) added `v42-fixes.test.js` (on `average-church/`: an idea made and handed out, a group's
  own ask, the day but never the length for the bodies that vote, the motion as moved after the vote, the finance handout, the
  conference's amount and budget, one denominator after the gifts results, the club's term and lead figure, smaller words; §13: a
  ministry team chooses the length together, the Sabbath deck announces it, a recorded length fills in).
- A test that fails because the pastor **changed his mind** is stale — update
  it to the new intent and say so in a comment. Several were updated this way
  in the last session (e.g. the quote moved back under the welcome).
- A test that fails because of **your change** is a regression. Fix the code.
- jsdom does no layout. Anything about pixels (alignment, wrapping, overflow)
  must be checked on the live site or in a real browser.

---

## Architecture map

Search for these by name in `index.html`.

**Census & report**
- `run(getGeo)` — geocode, fetch ACS for tract/town/county, compute metrics, render
- `metrics(o,past,origins)` — raw ACS → the figures everything else reads
- `SPEC` — metric key, label, table, format; also drives CSV export and the AI summary
- `render()` — builds the whole report into `#sections`
- `ringsHTML()`, `statRing()`, `standsOut()` — headline rings; at most 3 glow
- `KIND_OF`, `kindHue()` — label → colour family; add a label here and it is coloured everywhere
- `donut()`, `donutOf()`, `chartSlope()`, `chartLollipop()`, `chartGrouped()`, `bars()` — SVG charts sized by `chartW()`
- `balanceGrids()` — runs after `render()`; sets `--sd` / `--sp` spans on survey cards
- Spanish: `ES` (whole-string lookup by `translateDOM()`), `tr()`, `L(en,es)` for built strings, `briefES()`, `HELP_ES`, `SCRIPTURE_ES`

**Community Survey · the needs** (v10.45, DESIGN-SURVEY.md; the block after `RULES_ES`, the page code before `render()`)
- Data: `RULES_MORE` (lang-also, lang-third, teens, near-poor, working-poor, pubassist, family-english, aging-owners, seniors-many) +
  `RULES_MORE_ES`; `RULES_SAY` (the survey's words: grief, debt, seniors-nocar, isolationyoung, lang-primary, lang-second); `NS_GATE`
  (debt); `NS_RANK` {lens, eff, s}; `NS_NEAR` (near the line); `NS_TOPIC`, `NS_CAT_ES`, `NS_KIND_MORE`; `NS_LANG` (the Census's 12
  language names in EN/ES, the two groups and their members); `NS_FALLBACK` (tags/themes topping a short list up to 10), `NS_LANG_NEED`
- `nsModel(M,scope)` → {needs (ranked), also, langs, born, groups, town}; `nsSay`, `nsOn`, `nsScore`, `nsNeedOf`
- The section `#u-needs` (static, under `#focusnote`): `NS` (state), `NSM` (the model drawn), `nsHTML` / `nsDraw` / `nsCardHTML` /
  `nsBodyHTML` / `nsIdeasHTML`; `nsLoad` (the index + `ideas/needs.json`, sessionStorage `terrain-lib-needs`, a new hash renews it);
  `nsIdeasFor(need)` (the curated list, a merged need's four, then `@lang` for lang-primary/also/third; `NS_ORIGIN_GATE` on the need's
  own geography, `NS_SNOW` / `nsSnowless`, `NS_TWINS`; 8 a lift, 5 for the long Spanish list; topped up from `NS_FALLBACK`);
  `nsLift`; `nsView(id)` (one shape for library and built-in ideas; `NS_BUILTIN_LANG`; `priced`); `nsOnce` / `nsTotal` (an event's
  or a series' money and hours "in all", as Make the Case sums them); `{lang}`: `libFill`, `libLangCtx`, `nsLangFill`, `nsNeedLang`,
  `nsLangKey`, `libFillRaw` (a filled copy, its own id); `nsRenewed` (a deploy under an open tab)
- The review round's model parts: `NS_MIN` (the small-group gate), `nsLangS` (a language by limited English), `NS_SAY_FIX` /
  `NS_US` / `nsFixWords` (love first, US spelling), `NS_CAT_SAY` / `NS_KIND_SAY`, `NS_COUNT` (the badge's 50), `nsFigKey` and
  `merged` (one figure, one row), `nsTownWords` (a CCD is "the X area"; `placeTown` on the place line), `NS_GROUP_BY_ORIGIN` /
  `nsGroupMembers` (a group named by its members here), `nsOrigins` / `NS_CTX`
- The sheet `#ns-sheet` (a dialog, `showModal`): `nsSheetOpen` / `nsSheetDraw` / `nsSheetClose`; `nsPropose` (the hand-off) →
  `nsLand`; `nsFromHTML` / `nsChosenNextHTML` / `nsBack` / `nsBackTo` (sessionStorage `terrain-ns-back`); `nsPlanId` (one plan
  entry per language); `nsWhyOf` (`uChurch().whyFrom`: Make the Case's "Why here" for an idea proposed from a need, read by
  `libWhyText` and `uEvidence`); `casePrefs().path` (not enumerable, so the saved choice reads as before)
- The PDF: `nsPdf` → `nsPdfDoc(jsPDF, idea, need, o)` (pure; `v45-pdf` runs it in node) → `nsPdfFit` (levels `NS_PDF_LV`) →
  `nsPdfLayout` (its audit: every string with its size and role); `nsPdfName`; `nsPlaceIn` (the foot in Spanish); `nsVerse` (the
  verified library only; `NS_VERSE_OWN` / `NS_VERSE_NEED`: grief Psalm 34:18, single parents Galatians 6:2)
- The built-ins' prices: `U_LINES_OWN` (the 54 the needs show; an event's two lines, before and on the day) and `U_FREE_OK`; the
  library's {lang} copies found in the index by `libRowOf`; the profile's name `capName`; `gfChurchEmpty` (the card opens by itself)

**Tags, rules, ministries — the engine**
- `profile(m,c,trend)` — census figures → ~40 threshold tags (`poor`, `many-kids`, `no-car`…)
- `trendOf(M,scope)` — the geography carrying ten-year data (the town, at tract scope); `raceShifts()`
- `RULES`, `suggestions()` — needs that fire, with the figure that fired them. Every rule is `{id,cat,w,on,ev,t,do,ask}`; `on/ev` get `(m,c,x)` with `x.tr` the trend and `x.where` / `x.whereEs`
- `RULES_ES` — Spanish words for every rule, keyed by id (tests fail if one is missing)
- `SIGNATURE` — the ~110 built-in ministries, each with `need`/`boost` tags
- `uBase(x)` — a ministry's default requirements (people, leaders, sessions, rooms, cost lines)
- `uReq(x)` — requirements after the pastor's scope edits
- `uCheck(x)` — **the capacity check**: requirements vs `capMerged()` minus what the selected plan already reserves. Returns `{ok, gaps[]}`
- `signatureMoves()` — tag match + fit score + feasibility
- `uCardsHTML()` — one level, priority order, twenty open; fresh ideas **interleaved** with built-ins (a score bonus alone never gets them into the twenty)

**The church**
- `U_STORE` / `uStore()` / `uChurch()` / `uPersist()` — all church data, per church, on the device. When accounts arrive, this store is what syncs.
- `capGet()` / `capSave()` / `capMerged()` — the profile; `capMerged()` is what every check reads
- `capRender()` — the four-step slider (`.u-stage` fixed height, `.u-track` slides); since v10.45 on the Spiritual Gifts landing, "Your church"
  (`#gf-church` → `#capslot`), never in the survey: `gfChurchOpen()` opens the fold, `gfChurchSum()` is its one-line summary
- `DEMO_CHURCH`, `capFillDemo()`, `capClearAll()`, `armThen()` — demo and two-tap clear
- `capSummaryHTML()` — the itemised box, now under the profile in "Your church" (v10.45)
- `capShowSaved()` (the old name `goToMobilization()` is kept as its alias) — instant jump after Save/Demo to "Your church" (never `smooth` — it animated from the bottom)

**Fresh ideas (the model; shown as "New idea" / "Draft idea", never "AI")**
- `GEN_PLAN` — 20 per level, four parallel batches (Serve / Equip / Belong / Invite)
- `autoIdeas()` — no longer called by the page (v10.45, Q3: it fed the survey's ministries list, which is gone, and each run spends credit; "More ideas for {group}" in Make the Case stays). It was the background run after a profile save or survey; **synchronous `AUTO_RUNNING` guard before any await** (without it, two triggers generated and billed twice)
- `genBand()`, `draftFrom()`, `roomReq()` — one level; a draft's cited `metric` is verified against the tract before it counts as evidence
- `autoKey()` — once-only per church + neighborhood + profile

**Paid tier seam**
- `FEATURES` — which tier each feature is in
- `currentTier()` — v10.54.0: 'full' on a member's page and while payments are off; else the plan (`acctFull()`); block "ACCOUNTS AND PLANS"
  (`ACCT`, `acctBoot`, `acctProbe`, `acctRefresh`, `acctFirebase`, `acctFromUser`, `acctBuy`, `acctPortal`, `acctAwaitPlan`, `acctShow`,
  `acctTierCheck` / `acctApplyTier`, `acctLockBtnHTML`, `acctBtnHTML`)
- `entitled(f)` — every paid feature asks this; `lockHTML(f)` draws the lock
- `?tier=free` on the address previews the free experience

**Make the Case** (v10.39–v10.40)
- `caseModel(ministry,{type,group})` → `caseDeck(model)` (typed slide JSON) → `tdeckRender(deck,host,{mode})` (present / follow / browse; sideways row); capacity rows `tdCapWords` (have, then need; final review; v10.41.1: a row that needs nothing is left out, `capFree` for older decks)
- Screens (v10.41): `caseMount` → step bar `caseStepBar` + `caseStepHead`; `caseDraw1` (who: `CASE_GROUPS` placed by `CASE_AUD_LAYOUT` / `CASE_AUD_SECTIONS` / `CASE_AUD_SUBS` / `CASE_AUD_NOTE`, `caseAudSections`, `caseChooseGroup`, `caseAudEqual`), `caseDraw2` (what: `CASE_GROUP_THEMES` → `caseGroupList` (`limit`, `focus`) → `libMount('case')` group mode; the chosen card `caseChosenCardHTML`; the conference's series `casePlanOffer` / `casePlanCardHTML` / `caseChoosePlan`), `caseDraw3` (preview + edit + actions), `caseChoose(id,{plan})`, `caseItemOf(id)`, `caseMigrateYouth`, `casePvMount`, `caseAct`
- Groups: `CASE_GROUPS` (34: 6 board, 26 team, 1 congregation, 1 conference; see the table in the v10.41.0 notes), `CASE_YOUTH_GROUPS` (= present.mjs `YOUTH_GROUPS`)
- In-reach decks (v10.41): `caseReachOf(x)`, `CASE_THEME_REACH`, `CASE_REACH_BUILTIN`, `CASE_THEME_MIN` (the gifts an in-reach theme needs), `CASE_GROUP_IN`, `CASE_RISKS.care`, `CASE_EGW_IN`; the "Our church family" slide is a `place` slide (`CASE_FAMILY`: its words, the neutral start and check-in); review pass: `kidsFirst` (children's safeguarding first), `CASE_VERSE_OUTWARD`, `CASE_ASK_PLAIN` (an ask with no room or leader), `CASE_BUSINESS` (the church vote)
- Step 2's switch and page (v10.41 review): the group after "para" / "for" `caseGroupFor` / `CASE_GROUP_ES_FOR` (final review) / `CASE_GROUP_EN_FOR` (v10.41.1), `caseDefaultTab` / `CASE_TAB_OUT`, `LIB_UI.case.tab`, `CASE_LIST_PAGE` (6) / `CASE_LIST_PAGE_PHONE` (4), `libNarrow`; `caseGroupList().star` (the every-theme sides)
- Step 2 from the plan (v10.42 section F): `#cs-plan` "From your plan" (`casePlanItems`, `casePlanFits`, `CASE_PLAN_ANY`, `casePlanHTML` /
  `casePlanDraw` / `casePlanWire`, `caseToSurvey`), then `#cs-more` "More ideas for {group}" (`libDrawList` leaves out `casePlanShownIds`);
  the survey's list: `uForCommunity`, `uMinistriesAgain`, the first line `.u-choose`
- The conference (v10.41): `caseConfBuild`, `CASE_CONF`, `CASE_CONF_SRC`, `caseDistrict()`, `caseConfOf()` (registration's conference; `pa`), `CASE_PLAN_ID` / `casePlanItem()`, the ask fields `caseConfAskHTML` / `caseConfAskWire` / `caseConfRebuild`
- The church remembered: `homeEnsure()` → `run(getGeo,{quiet:true})` → `homeAfterRun()`; `homeLine()`, `HOME_ST`
- Scripture and the place: `CASE_VERSES` (113; `CASE_VERSE_BASE` 60 = the v10.40 set every community deck still draws on, `CASE_VERSE_SETS`) / `CASE_EGW` (11) / `CASE_VERSE_PLAN` + `CASE_VERSE_PLANS` {inreach, conference} (= `tests/case-quotes.json`), `CASE_VERSE_HOME` (each group's slides, in order of preference), `caseVersePlan()`, `casePlaceBuild()` (partners: `CASE_PLACE_CAT`, `CASE_PLACE_KIND`, relevance then distance), the slide's budget `CASE_PLACE_LAYOUTS` / `CASE_PLACE_ORDER` / `CASE_PLACE_MAX` (v10.41.1 fix 4: `nameLineFact`), `casePlaceArrived()`
- Who already serves (survey + place slide): `HELP_CATS` / `HELP_ES` (12 groups), `helpCatOf(tags)` (one classifier, most specific first), `fetchHelp()` (one Overpass request, 3 miles, 15 s); Ellen White outside the slides: `EGW` / `EGW_ES` / `egwHTML(k)`
- Leave-behind: `caseHandout()` → `casePdfDoc()` (`casePdfMake` makes it, `casePdf` saves it); live: `caseOpenPresenter`, `#watch=` (`watchRender`), `present.mjs`
- How phones move (v10.42, present-1.3): `prPhonesGet` / `prPhonesSave` (`uChurch().casePhones`), `prRoomPhones`, `prPhonesHTML` / `prPhonesWire`, `prPhonesSync` (open link → op mode), `prPhonesInto` (the Phones sheet, the link panel), `prPhonesMark`; on a phone `WA.pmode` / `WA.pdf`, `watchLocked`, `watchPhonesFrom`, `watchPhonesApply`, `watchWatchdog`, `watchBannerPaint`, `watchPdfPrep` / `watchPdfBtn`; the renderer's `lock`, `setLock`, `locked`, `holdHere` / `holdOn` / `unhold` (`TD_HOLD_IDLE_MS`, the yes slide's `act`); a member's copy of the proposal: `caseHandout(null, deck)` (the deck path: `unitW`, `gifts.lead`, `capacity.okLine`; with options `H.timing` from the decide slide, `timing.head`, no write-in line, the dates slide's steps on the back, `askHead`)
- Phones locked, his handout on phones (v10.42 part 3, present-1.4): `prPhonesLine`, `prExitAsk`, `prBeat` (`PR_BEAT_MS`), `prPdfSync` → `prPdfSend` → `prPdfPut` (`PR_PDF_ST`, `PR_VOTE_GROUPS`, `prVoteDeck`, `prGiftsDeck`), `prPdfLine`; on a phone `watchStale` (`WA_STALE_MS`, `WA.atSeen`), `watchPdfGet`, `watchPdfPrep` / `watchVotePrep` / `watchPdfBtns` (`WA.pv` / `WA.qv`), `watchGiftsBtn`, `tdGiftsHref`
- Record what we decided (v10.42 part 3; the records are section A's `caseDecisions` / `caseApproval`): `CASE_DEC_UI` / `cdU`, `caseDecFormHTML` / `caseDecFormWire`, `caseDecCardMount` (step 3's `#cs-dec`), `casePathEdit`, `prDecideOk` / `prDecideInto` / `prDecideSaved`, `caseDecPush`
- Gifts first (v10.42 part 3): `GF_FIRST_UI` / `gfU`, `GF_MINUTES`, `gfFirstCardHTML` / `gfFirstWire` / `gfFirstHub` / `gfFirstRefresh` / `gfFirstQuietSync`, `gfInviteChurch`, `gfAnnounce` (`GF_ANN_KINDS`), `gfFirstPrefs` (`uChurch().giftsFirst`), `caseGiftsBanner` (`#cs-gff`), `gfReadyPanelMount` (`#cs-ready`), `gfSync` one at a time (`GF_SYNC_P`); the Sabbath deck `gfdDeck` / `gfdVerse` / `gfdEnsure` / `gfOpenSabbath` / `gfRenderSabbath` (`GF_VIEW='sabbath'`), `gfdLink`
- Timing (v10.42): `CASE_TIMING` (every word, EN + ES), `CASE_TIMING_ALT` / `caseTimingAlt`, `caseTimingOf` / `caseTimingSet` (per church,
  ministry, group), `caseTimingOptions` (the three times), `caseBuild`'s `OPT` / `FLEX` / `PROP` and `timingM` (`model.timing`), the
  decide slide in `caseDeck` (an ask slide, `part:'decide'`), `caseMonth`, `CASE_SAB_SLOTS` / `CASE_SAB_BUILTINS` / `caseSabFits`, `CASE_VERSE_DECIDE` /
  `CASE_VERSE_MOTION_OPT`; `caseCtx().series` (his Planner series, for its evenings); the length a team chooses (fix after review):
  `CASE_TIMING_LEN`, `caseLenFree`, `caseBuild`'s `LENC` / `TAL` / `TLN`, `timingM.lenChoose` / `lengthsRun`, `CASE_PROP_FIX.subjectLen`
  and `.m.teamLen` / `.m.teamLenNoDay`, the Proposal's WHEN `lenInMotion`

- The focus (v10.42 part 3; the pastor: "everything should tie into that… a focus, a beginning and an appeal at the end"):
  the records block "THE RECORDS" (`CASE_BODIES`, `CASE_DEC`, `caseDecClean` / `caseDecSave` / `caseDecDrop` / `caseDecTrail` /
  `caseDecAgreed` / `caseDecStatus…`, `caseApproval` / `caseApprovalSet`, the goal: `CASE_GOAL`, `CASE_GOAL_THEME`,
  `caseGoalSuggest` / `caseGoalOf` / `caseGoalSet`, `gfReadiness`, `gfShortLink`); the relevance rule (`CASE_PURPOSES`,
  `CASE_THEME_PURPOSE`, `CASE_PURPOSE_BUILTIN`, `casePurposeOf` → `model.purpose.allowed`: a figure, a direction or a partner
  appears only when the idea's purpose allows it); the arc (`CASE_ARC`, `caseHowOf` + `CASE_HOW_BUILTIN` (Spanish steps of the
  built-ins), `caseAppealOf`, `caseGiftsSlide`, the `how` slide, the goal callout `tdGoal`); step 3's goal box `#cs-goal`
  (`caseGoalHTML` / `caseGoalWire`); the Proposal (`caseProposal` → `caseProposalDoc` / `caseProposalPdf`, `caseProposalName`)
- The slide fit (v10.42 part 3): `caseFitDeck(slides, jobs, twin, lang, {g0, g1})` sizes the slides that carry the goal (the
  opening's rows, the answers' words, the close's line), What it takes (the headline without the aim, the shared-room gap's
  short form), How it works and the roles, from `CASE_FIT` (heights and line widths measured in Chrome at 360 × 640, --fit .8;
  `caseWrapN` / `caseWrapW`). It estimates both languages (`model.twin()`, the other language's model) so an English and a
  Spanish deck keep the same rows and verses, and the verse rooms follow the suggested goal, so a goal he types changes the
  opening and the appeal only. After any change to slide copy or the renderer's type, re-run the Chrome sweep (every slide of
  every built-in and every 4th library idea, EN and ES, with a 200-character goal and with ministries in the plan) before
  touching `CASE_FIT`.

**v10.43.0 — cadence, the follow-up plan, connection cards, the path** (blocks just before "THE RECORDS": `/* ==== CONNECTION
CARDS · shared ==== */` (pure: tailoring, looks, the pastor's rules), `/* ==== CONNECTION CARDS · page ==== */` (form, card, sheet,
list), then `v10.43 (C1)`; and `v10.43 (C3, SPEC §5)` after `gfFirstPrefsSave`)
- Cadence: `CASE_CADENCE_BUILTIN`, `caseCadDecode` / `caseCadEncode`, `caseCadGuess` (+ `caseSeriesCount`, drafts only), **`caseCadenceOf(x,o)`**
  → `{c:'ongoing'|'series'|'event', n, row, dated, src}`, `caseCadLabel` / `caseCadTag`, `cadSegHTML` / `cadSegPaint`, `U_CAD` /
  `uCadCounts` (the survey's filter `#u-cadseg`), `libFilter`'s `f.cad`, step 2's `#cs-cad`; "Runs as" `caseRunsHTML` / `caseRunsWire` /
  `caseRunsSet` (`uChurch().cadence`); in `caseBuild` `KC` / `DT`, `caseCadLeaf`, `caseCadMonth`; `caseKidsOf`
- The follow-up plan: `fuApplies`, `fuGet` / `fuSet` / `fuClean` (`uChurch().followUp`), `fuOk`, `fuCandidates` / `fuSuggest` / `fuNextOf`,
  `CASE_NEXT_BUILTIN`, `CASE_NOCARD_BUILTIN`, `fuCounts` (C2's `cnResults` + `cnDueFor`), `fuModel` → `model.followup`, the After slide
  (`part:'after'`, `CASE_VERSE_AFTER`, `CASE_FU_HEAD_RES`), step 3's `#cs-fu` (`fuCardRowHTML`, the picker), `fuIdeaOf`
- Connection cards, pure: `cnKind`, `CN_GENTLE`, `cnParent`, `cnIdea`, `cnTailor`, `cnNextLabel` / `cnNextNoun` / `cnNextAbout` / `cnAboutNp`,
  `CN_TEXT`, `CN_OPT`, `CN_LINES` (helplines), `cnPromise`, `cnThanks`, the looks `CN_LOOK`, `CN_THEME_LOOK`, `CN_BUILTIN_LOOK`, `cnLook`;
  the pastor's rules `CN_KEEP_MS`, `CN_DUE_DAYS`, `CN_INVITE_PICKS`, `cnPersonOf`, `cnMerge`, `cnPrune`, `cnChecklist`, `cnDueToday`,
  `cnCounts`, `cnMsg` / `cnHrefs`, `cnCsv` / `cnCsvName`, `cnPaper`
- Connection cards, page: `CN_SITE` (`https://pastorshub.org`), `CN_FN`, `CONNECT_LINK` + `memberLink()` (every member-link guard),
  `FEATURES.connect`; motifs `CN_MOTIF` / `cnMotifSVG` / `cnMotifPDF`, icons `CN_ICON`, fonts `CN_FONTS` / `cnPdfFontBytes` /
  `cnPdfFonts`; the printed card `cnPdfDoc` / `cnPdfCard` / `cnPdfFit(s)` / `cnPdfName`; the phone form `cnBoot` / `cnFormHTML` /
  `cnFormMount` (`#cnp`); his side `cnStore` (`uChurch().connect`), `cnEligible`, `cnItemOf`, `cnResults`, `cnDueFor`, `cnMake` /
  `cnSave` / `cnClose` / `cnRetire` / `cnRemove` / `cnPull` / `cnQuietPull` / `cnDelete` / `cnPaperAdd` / `cnCsvSave` / `cnPdfSave`,
  the sheet `cnSheetOpen` (`#cn-sheet`; `cnOpenMaker` / `cnOpenList`), `cnIdeaBtnHTML` (the idea card's button via `libActsHTML`),
  `cnBackupNote`; the sheet fires `terrain:connect` on `document` when it closes
- Review fixes (v53 fix): the printed card `cnPdfCard` (`opt.part`), `cnPdfLayout`, `cnPdfSides`, `CN_PDF_FLOOR`, `cnSvgPath` / `cnIconPDF`,
  `CN_TEXT.noPhoneBack` / `otherSide` / `prayLine`; titles `cnCutPair` / `cnTitles` / `CN_TITLE_ES`; `cnHeadKeep`, `cnNoBreak`, `CN_NOT_PARENT`,
  `CN_FONTS_OK`; the head script and `html.cn-nofonts` (S22); `CASE_CAD_T.mw`, `caseCadHoursEach`, `caseCadMW`, `m.ask.cad` / `run` / `runF`,
  `Pz.budget.rows4`, the Proposal's `memoRows` at level 4, the handout's `join3`; `clause.followupA`
- Integration (v53): `caseProposalDoc`'s fifth level (`top`, `Pz.followup.tight4`, level 4 at D 0.84); `V.last` and the fixed-date
  patterns in `CASE_CAD_LEAF`; `RC.member.textEvent`, `CASE_COPY.support.startEvent`, `CASE_COPY.yes.help.textCongEvent` /
  `textCongSeries`; `cnPull`'s `no-card` → `past` (`gone:true`, no key); the sheet's `listOk` and `cnListHTML(…,{noPaper})`;
  `.td-notelong`; the picker's `gapOne`
- Section 5: `NEXT_UI` / `nxU`, `nxPageOk`, `nxPlanItems`, `uNextHTML` / `uNextWire` / `uNextEqual` / `uNextRefresh` (`#u-whatsnext`, the
  survey's last block; `uOpenProposal(id,{at:'s1'})`), `hubPathSteps` / `hubPathHTML` / `hubPath` (`#hubpath`; the hub's children are now
  hubwelcome, egw, rule, hubpath, tools, hubgifts; `@keyframes hpBreathe`)

**Make the Case · projects and purchases** (v10.44; block "MAKE THE CASE · PROJECTS AND PURCHASES" before "MAKE THE CASE: PRESENTING, SHARING, FOLLOWING")
- Words and data: `BUY_UI` / `buyU`, `BUY_CATS`, `BUY_WHY`, `BUY_FUND`, `BUY_TIERS`, `BUY_HOW`, `BUY_RISKS`, `BUY_CM` (Church Manual 2025 pages), `BUY_SL`
  (slides), `BUY_P` (paper), `BUY_RFQ`; `PURCHASE_VERSES` / `PURCHASE_EGW` / `PURCHASE_VERSE_PLAN(S)` (= `tests/purchase-quotes.json`)
- The store `uChurch().caseBuys` (`buyClean` on every read and save: `buyStore`, `buyGet`, `buySave`, `buyDrop`, `buyNew`, `buyRules`), sums
  `buyTotal` / `buyFundSum` / `buyMeter`, the path `buyPathOf`, the facts `buyFacts`, the goal `buyGoalSuggest` / `buyGoal`
- Slides `buyModel` → `buyDeck` (`buyVersePlan`, `buyMotionRoom`, `BUY_VERSE_ROOM`), `buyBuilt` (decisions and live rooms); paper `buyHandout` →
  `buyPdfDoc`, `buyProposal` → `buyProposalDoc`, `buyRfq` / `buyRfqPdf`, `buyPdfSave`, `buyPdfSend`
- Find prices `BUY_PRICES`, `buyPricesProbe`, `buyPricesOn`, `buyPricesFind`, `buyPricesWait`, `buyPricesAccept`, `buyPricesSay`
- Screens `buyMount`, `buySwitchHTML` / `buySwitchWire`, `buyStepBar`, `buyDraw1`…`buyDraw5`, `buyDecOpts` (Record what we decided), `BUY_ST`
- Integration (v10.44): `goalFit` (both paths' goal boxes grow to their words), `BUY_RFQ.visitMail` (an email is written to, a phone called)
- Review (v10.44): `buyEgwFor` (one Ellen White line a deck, at its close), `buyIsWork` (repair / install / build: "the work"), `buyConfWhy`
  (build · debt · review, Church Manual p. 153) and `buyConfAsk`, `buyRiskSix` (a slide's six safeguards), `buyEventNote` / `buyLineRule`
  (a sale or an event under "Something else"), `buyPricesResume`, `buyBoxFit`, `BUY_CM.editionSlide`, `BUY_P.heads.sop`, `BUY_SL.askWork`

**Digital footprint** (v10.60.0; block "v10.60.0 — DIGITAL FOOTPRINT" before "LEARN FROM OTHER CONFERENCES"; the server `digital*.mjs`; v10.62.0: `dfMarks`, `dfState`, `dfSiteOf`, `dfPastorRead`, `dfYtNames`, `dfWeakTitle`, `DF_FIX_ORDER`, the In depth block `DF_DEEP` / `dfDeepKey` / `dfDeepOn` / `dfDeepHTML` / `dfReviewHTML` / `dfDeepPaint` / `dfDeepAuto` / `dfDeepStart`, `dfReportDeep`, `dfCopy`; the server's `reviewInput`, `cleanReview`, `recordSchema`, `REVIEW_SYSTEM`, `runStudy`, `runJob` in digital-review.mjs; the reader's `menuLinks`, `videosIn`, `videoInfo`, `namesIn`, `formsIn`, `picsIn`, `homeOf`, `wordsIn`, `emailOf`, `weakTitle`)
- `DF`, `DF_T`/`dfT`, `dfLoad`, `dfMount` (from `chcRender`), `dfPaint`/`dfWire`, `dfContext`, `dfJudge`, `dfChurchSite`, `dfPersonLike`, `dfCleanName`, `dfSame`, `dfMine`,
  `dfFixes`, `dfWordsFor`, `dfActs`, `dfReportText`/`dfReportHTML`/`dfPdf`, `dfAgain`, `DF_HOW`; server: `CONF_ORG`, `parseEntry`, `website`, `textOf`, `pastorsIn`,
  `robotsRules`/`robotsAllow`, `youtube`, `google`/`pickPlace`, `search`/`sift`, `readChurch`, `runJob`; `start`/`rescue` in digital.mjs; `sweep`

**Your churches** (v10.57.0; block "YOUR CHURCHES" before "LEARN FROM OTHER CONFERENCES")
- `CH_T` / `chT`, `chList`, `chName`, `chTown`; the chip `chChipHTML` / `chChipPaint` (`#chbtn`); the sheet `chSheetOpen` / `chSheetHTML` /
  `chSheetDraw` / `chSheetClose` (`#ch-sheet`, `CH_ST`); the snapshot `chSnapSave` (`CH_SNAP_KEYS`, `uChurch().snap`); the comparison
  `chcOpen` / `chcRender` (`#chc`), `chWith` (another church's figures, nothing saved), `chFacts`, `CH_FIG`, `chStandOut`, `chcRowHTML`, `chcBar`

**Learn from other conferences** (v10.44; block "LEARN FROM OTHER CONFERENCES" before `boot`; `cmpShy`: a soft hyphen in a heat table's long word)
- Data: `conferences/` (generated by `tools/conferences/build.mjs` from `tools/conferences/src`; README there), `CMP_DIR`, `cmpLoadIndex` / `cmpLoadDetail` / `cmpLoadAhead` (`?v=` the index's version)
- `CMP_UI` / `cU`, `CMP`, `cmpReg` / `cmpState` / `cmpSave` (`terrain-compare`), `cmpOpen` / `cmpClose` / `cmpRender` / `cmpDetails`, `cmpPicker`, `cmpCards`, `cmpCharts`,
  `cmpAhead` (`cmpPrepList`, `cmpHintText`, `cmpWhen`, `CMP_LANES`), `cmpLearn` (`cmpLearnCards`), `cmpSW`, `cmpSaid`, `cmpTable`, `cmpSources`, `cmpCaveats`;
  `cmpLink` / `cmpHttps` (https only), `cmpToday` (never before the check date), `CMP_STALE_DAYS`; Make the Case's door `caseCmpDoorHTML` / `caseCmpDoorWire`
- Review (v10.44): `CMP_UI.why_other` ("another part of the country"); in the builders `profiles.mjs` `boardOrSession` and `pack.mjs` `WRITE_OUT` / `noAiWords`
- v10.63.0: the brief and Mission and calendar: `cmpLensState` (one rule), `cmpRadar` / `cmpRadarFig`, `cmpBriefLines`, `cmpBrief`, `cmpMissionBox`,
  `cmpMission`, `cmpMisAreas`, `cmpJoinL`; the data `tools/conferences/missions.mjs` → `mission` and `missionChecked` in index.json
- v10.86.0: the list of sections `cmpFold` / `cmpFoldSet` / `cmpFoldWire` / `cmpGoSec` (`CMP.open`; `cmpCharts(id)` draws one section's charts),
  printing opens them (beforeprint / afterprint); the rings `cmpDonut` (`CMP_GRP`), `cmpCardCols`; OneVoice27 `cmpOvK`, `cmpOvLine`, `cmpOvRows`
  (`#cmp-ovs`); the builders' `unitsOf`, `sameEvent`, `weightsOf`, `emphasisOf` (profiles.mjs) and `sorting.mjs` (`sortFlag`, `sortSweep`,
  `categoryReview` → CATEGORY-REVIEW.txt)
- v10.58.0: `cmpLoadRes`, `cmpResFrames`, `cmpRes`, `cmpResDraw`, `cmpHelpCard`, `cmpResCard`, `cmpMinDraw`, `cmpMinTier` (resources.json, from
  `tools/conferences/resources.mjs`); v10.59.1: `cmpMinBody` (one ministry's details), `CMP_RES_HUE` / `CMP_RES_ICON`, `CMP_MIN_HUE` / `CMP_MIN_ICON`,
  `CMP.minOpen` / `CMP.minItem` (what he has opened)

**Drop-downs** (v10.58.0; block before `boot`): `TS_SEL`, `tsSelOn` (not in jsdom), `tsSelEnhance`, `tsSelOpen`, `tsSelPick`, `tsSelPlace`, `tsSelClose`,
  `tsSelHook` (the select's value setters), `tsSelSync`; `data-native` on a select keeps it native

**Idea Library** (v10.40.0; block "THE IDEA LIBRARY" beside `uCatalog`)
- Data: `LIB` (`libLoadIndex`, `libLoadTheme`, `libLoadWords`; `/ideas/`, generated from `tools/ideas-src`), `libAdopt` (index rows → objects)
- `libFold` / `libCore` (the query and every synonym folded alike), `libSearch(q)` (SCHEMA.md "Search"), `libThemeQuery` + `libQueryMatch` (built-ins by name for a theme query), `libRank` (words mode: themes covered, then words, then score; home first, variety), `libRankIn` (v10.41 review: an every-theme "For God's people" side by church fit), `libFilter`, `libJump` (the line under the box), `libRenew` (a kept index from an earlier deploy)
- `libToCatalog(raw)` / `libLite(row)` / `libCatalog(ch)` / `libSave(raw)`; `libWhyText` + `LIB_TAG_EV` ("Why here"; the ten-year tags never use RULES, `changing-any`); `x.seats` (`LIB_SEAT_WORDS`)
- In Make the Case: `caseChildOk(x,gid)` (final review: `CASE_CHILD_THEMES`, no census tag; v10.41.1: the built-ins by `caseBuiltinKids`, `CASE_CHILD_TAGS`, `CASE_CHILD_BUILTINS`), `CASE_CHILD_VERSES`, `CASE_LIB_THEME_VERSE` (a library idea's theme verses, tag `lib:<theme>` in `caseVersePlan`)
- Screens: `libMount('survey'|'case')` into `#u-lib` / `#cs-lib`, `libDrawTiles` (grouped under the two headings), `libDrawList` (every list in two sections, `.lib-sec`), `libCardHTML`, `libSigCardHTML` (a built-in as a library card), `libWire`; `LIB_UI`
- Reach (v10.41): `libReach` / `libThemeReach` (the index's `reach`; a theme's `inside` / `reach`), `libIn` / `libOut`, `LIB_BUILTIN_THEMES`, `LIB_BUILTIN_REACH`, `libBuiltinsFor`, `libOrder`
- "More ideas for {town}" (never labelled AI on screen): `libAiMore` → advise.mjs `mode:'topic'` (`libCheckIdea`, `TOPIC_SYSTEM` there), `libFreshAccept`, `uChurch().fresh[topic]`; in Make the Case one per section (topic `group:<id>:in|out`); `ideasServerNote` logs the server's words, the page shows its own sentence; unlock `aiClaimPass` (`?ideas=` / `?ai=`). v10.56.0: where the server has the ideas on and the device is unlocked, a group's section studies instead (`cgiDraw` and the `CASE_GI` block)

**Spiritual Gifts**
- `GIFTS` (21, 5 statements each; ES in `GIFTS_ES`), `GF_ORDER` (105 interleaved statements), `gfScores(a, obs)`, `gfProfile()`, `gfFlags()`
- `GF_HEART` (12), `GF_NEEDS` (38 survey needs → gifts/heart/role), `GF_NEEDS_YOUTH`, `GF_YOUTH_MIN`, `GF_TRY` / `GF_TRY_YOUTH`
- `gfReportModel()` → `gfReportHTML()` / `gfReportPDF()`; `gfChurchNeeds()` + `gfRenderChurch()` for the congregation grid
- Server client: `gfStatus`, `gfCampaign`, `gfSubmit`, `gfSync`/`gfPull`, `gfInvite`/`gfPeek`/`gfConfirm`, `gfGet`, `gfEmailReport`, `gfMailPdf`; routes `#gifts=`, `#gifts-confirm=`, `#gifts-report=`
- `gfRenderRoster()` — the pastor's landing: three steps (one door; the results as rows with the three strongest gifts and a small wheel, `gfMiniWheelSVG`, `gfOpenRow`; step 3 holds `gfChurchHTML`), results by themselves (`gfPollTick`)
- `gfEncode()` / `gfDecode()` — the `TG1-` result code members can paste
- `GF_FN` = `/.netlify/functions/gifts` — exists from v10.37.0; without it everything falls back to pasted `TG1-` codes (v1–v4 all decode)

---

## Adding or changing ideas

Never edit `ideas/`. The source is `tools/ideas-src/`; its `SCHEMA.md` gives every field and limit (and the search
rules), `WRITERS.md` the quality bar, the pastor's own words, the children's rules ("never ask for or pray about named
children", no school gates or playgrounds, screened adults and the two-adult rule) and "go where people are" (not the
church porch; cards, prayer walking, social media done as a neighbour).
1. Edit or add ideas in `tools/ideas-src/themes/<theme>.json` (ids `<theme>-<slug>`, never a built-in id). A new theme
   also needs an entry in `themes.json` (id, EN/ES names, scope, `not`, synonyms, tags; `inside: true` for a theme about
   the church's own life), 50+ ideas, and a colour of its kind in `tools/build-ideas.mjs` `HUE`.
   **Reach (v10.41):** every idea is "in" (for God's people), "out" (for the community, guests included) or "both" — its
   own `reach` field, else its line in `tools/ideas-src/reach.json`, else its theme's default (inside → "in"). The build
   ships the resolved value for every idea; `tests/v41-integration.test.js` holds every row to that rule. A new idea in an
   outward theme that is really for the church family must say `"reach": "in"` (or "both").
   **Cadence (v10.43):** every idea is `ongoing`, `event`, `series-N` (n weekly sessions, 3–26), `series-N-row` (n days in a row)
   or `series` / `series-row` (no count stated) — its own `cad` field, else its line in `tools/ideas-src/cadence.json` (which must
   name every shipped id). A new event or series needs two ongoing next steps in `next.json` (each a shipped ongoing idea, not
   itself), or a line in `nocard.json` with the reason when its own words promise no names. Any fault in the three files stops
   the build with nothing written. The index is 0.94 MB raw (238 KB gzipped) under the test's 1,000 KB raw and 300 KB gzipped limits (v10.45).
   **The needs map (v10.45):** `tools/ideas-src/needs.json` = {ruleId: [ids…], "@lang": {group: [ids…]}}, every list in display order
   (light, moderate, heavy; most effective first). The build checks it and writes `ideas/needs.json` (with each idea's one line, `d1`;
   the hash covers it): keys are `RULES` / `RULES_MORE` ids (vocab.json) or `@lang` groups; a need's list 10–24 ids (an `@lang` list
   has no count); every id shipped (library or built-in), none `reach: "in"`; an idea whose name names a language or culture only under
   its own `@lang` (a description doing so is a REVIEW line); no Pennsylvania word (error), and no township or borough in any idea a need
   reaches. `{lang}` in an idea's words is filled with the neighbors' language on the page (the validator counts it as 6 characters).
2. `cd tools/ideas-src && node validate.mjs themes/<theme>.json` (read the REVIEW lines too), then
   `node validate.mjs --all` (unique ids, no near-duplicate names across themes, unambiguous synonyms).
   (The review pass kept the writers' working copy in the build session's scratchpad `ideas/` and packaged it with
   `v41/fix-work/package.sh`: vocab refresh, selftest, `--all`, copy into `tools/ideas-src`, build. Editing
   `tools/ideas-src` directly and running steps 2-4 is the same thing.)
3. From the repo root: `node tools/build-ideas.mjs --src tools/ideas-src` — it writes nothing if anything fails.
4. `npm test`: `idea-library-build.test.mjs` rebuilds from `tools/ideas-src` and fails if `ideas/` differs by one byte
   (and holds `ideas/index.json` under 1,000 KB raw and 300 KB gzipped, v10.45: 0.94 MB at 57 themes and 3,100 ideas, so the next themes
   still need the index slimmed or the limit reconsidered);
   `v40-review-lib.test.js` types every synonym as a query (each must open its own theme, and only it); `v40-accuracy` holds
   every quoted verse near a reference to `scripture-bg.json` (add the passage there, fetched, before quoting it).
5. If `profile()` tags, `U_SKILLS` or `U_FAC` change in `index.html` (or a built-in's name), refresh the validator's copy:
   `node validate.mjs --vocab ../../index.html` (a full path makes vocab.json's `source` name the folder; v10.44 rebuilt it: "Fix-it Sunday").
   The validator reads the Sabbath guideline in English and Spanish (v10.44; REVIEW lines never fail a file).

Scripture inside an idea follows the house rule: KJV / RVA 1909, word for word, omissions marked "…", with the reference
beside it. No church-hosted dancing (Church Manual 2022, p. 155), nothing bought or sold in Sabbath hours, nothing that waits
for passers-by at the building.

**Search** (SCHEMA.md "Search"): the query is folded (case, accents, filler such as "ministry", "ideas para"); a theme
name or synonym in either language opens that theme plus the ideas cross-listed to it (`also`); synonyms are folded the
same way (filler, possessives); synonyms found inside the query open several themes ("feeding the homeless" → hunger +
homeless, ranked by how much of the query each idea covers); otherwise every word must appear in a name or description
(`ideas/words.json`, loaded only then). The build hash covers the theme files, the index and the words.

---

## Design decisions already made

These were reached with the pastor, sometimes after trying the alternative.
Don't relitigate them without a reason he'd accept.

- **Mint is the theme.** Colour is a signal, not decoration.
- **Colour by kind of figure, everywhere:** amber = money & hardship, blue =
  housing, purple = children & families, pink = people, mint = language and the
  theme. Colouring whole *sections* was tried (v10.13) and rejected; all-mint
  was tried (v10.14) and rejected.
- **Headings stay mint;** the data carries the colour. (Exception by his request, v10.38: the hub tiles and the
  Spiritual Gifts sections each carry their own colour. v10.54.1: each lift, Light mint, Moderate blue, Heavy violet, everywhere a lift is shown.)
- **Nothing animates on its own** except the breathing button on the church
  profile — the one control that needs the pastor — and (v10.38, his request) the slow breathing glow of the
  four hub tiles, and (v10.55.1, his request) the survey's "Your church" while something is left to do (its edge turning, its
  glow breathing), and (v10.63.2, his request) Spiritual Gifts' two big buttons glowing slowly. Reduced motion stops them all.
- **Symmetry matters to him.** Equal-height cards, one-line links, two-line
  blurbs. Check wrapping in Spanish too; every string is longer.
- **Twenty ministries per level**, three levels. Not a ten-rung slider.
- **Fresh ideas must be visible**, not buried under built-ins.
- **Instant scroll after Save/Demo**, never smooth.
- **Ellen White quotes are verified against the White Estate before use.** One
  attributed from memory (to *Christ's Object Lessons*) was wrong; it is
  *Testimonies* vol. 4, p. 67. KJV for Scripture.
- **Free tier = the survey only.** Full tier = everything that turns it into a plan.
- **Slides move sideways** (his request, v10.40): swipe left = next, right = previous; portrait 360×640 frame,
  one idea per slide, nothing scrolls inside a slide, nothing moves on its own.
- **One place to type an address: the Community Survey** (his request, v10.40). Other tools reload the remembered
  church quietly and show a slim "{church} · {address} · Change church" line, never a second address box.
- **Every content slide carries one verse** (KJV / RVA 1909, verbatim, from the verified library only), and every
  deck has a "Here in {town}" slide built only from real data (his request, v10.40).
- **Scripture verbatim everywhere** (v10.40): KJV / RVA 1909 exactly as Bible Gateway prints them, every omission marked
  "…" ("..." in the gifts tables), held by `tests/v40-accuracy.test.js` against `tests/scripture-bg.json`. Add a new
  passage to that file (fetched, never typed) before quoting it.
- **A library idea's deck speaks to its own theme** (v10.40 review): its own figures only, its theme's verse first, and never
  children's figures or children's verses when the idea is not about children ("with the kids… it sounds weird"). v10.41.1: the
  103 built-ins by the same rule (their own needs, skills and kind; "families" never counts).
- **Make the Case is three framed steps** (his request, v10.41, the approved mockup): Who is it for? → What will you
  propose? → Your slides; a step bar; one short line per step; nothing else to read unless he opens it.
- **Step 1's sections each have their own colour** (his request, v10.41: "Board & officers should be a different colour"):
  Decide gold, Ministry teams violet (four sub-headings), On Sabbath mint, The conference blue — another exception to
  "headings stay mint", like the hub tiles and the gifts sections.
- **No "AI" (or "IA") anywhere a person can see** (his request, v10.41: "people are scared of it"): "New idea", "Draft
  idea", "More ideas for {town}"; `?ideas=` to unlock; `tests/no-ai-words.test.js` fails on any hit (code identifiers may
  keep "ai"; Iowa's "IA" on the map is the only exemption).
- **Every idea is for God's people, for the community, or both** (his request, v10.41), and every list shows the two apart;
  an in-reach idea argues from the church family (counts only, adults only), never the Census.
- **Step 2 is tailored to the group** (his request, v10.41: "the prayer ministry focuses on prayer"): one list from the
  group's themes (the table in the v10.41.0 notes), the group's own cross-over ideas first, its first-listed theme next; an
  "every theme" side leads with the themes that face its way; the two sections never open with the same card.
- **Step 2 shows one section at a time** (v10.41 review, his "a lot of words, almost overwhelming"): a two-part switch
  ("For God's people 153 | For our community 227"), cards of kind, title, a three-line description, facts and one "Choose
  this"; "Why here", the fit and the steps under one small "More about this idea". The children's safeguarding line stays
  visible on a card.
- **The presenter moves the phones** (his request, v10.42: "I want only the presenter to have the ability to control the
  slides"; part 3: "Maybe just have it where it's locked until the presentation is complete"): Present live always locks the
  phones to his slide, with no swipe choice; Share link & QR always lets members look through at their own pace. Phones are
  free after the end, and after 30 minutes with no word from him (locked again at his next move). His handout (and, for the
  finance committee, the church board and the business meeting, the proposal to vote on) is offered on phones at the last
  slide and after the end unless he switches it off.
- **Firm on the what, flexible on the when** (his request, v10.42): a proposal gives options for the day, the start and the length
  ("Suggest options", the default); places, coordinator, ceiling and funds are decided; the team reports the day and start within
  two weeks. The bodies that vote (finance, board, business meeting) choose the day only: the length is the motion's (fix after
  review). A ministry team chooses the length together, as it chooses the day ("yes, they should be able to choose length"); the
  Sabbath deck announces both. An idea that is made and handed out is timed by its own milestones; a club that runs by term, by "the first term". No church calendar in Terrain; the slides say what to check ("communion Sabbath, Week of Prayer, camp meeting, holidays,
  school breaks"). A clash is shown only when Terrain knows it, never invented. "I already know the dates" keeps the dates.
- **The survey chooses, Make the Case wins support** (his approval, v10.42 section F): the survey's list is for our community;
  step 2 opens with the plan, then more ideas for the group; a card is never shown twice.
- **Three kinds of ministry, everywhere** (his request, v10.43: "separate the things that are weekly or monthly — ongoing ministry —
  and events"): ongoing · a series · one-day events, a label on every card and a filter in the survey, the library and step 2;
  timing follows the kind; ongoing ideas say exactly what they said in v10.42. A filter never shows a card that runs another way, the
  chosen one included ("there's a detach somewhere", 2 Oct 2026): it is named in one line above the list, its kind coloured.
- **The idea's own day and time come first** (2 Oct 2026): the timing never silently contradicts a day or time the idea names; Sabbath
  hours only for ideas that fit, and when one names them and does not fit, the documents say so and he decides ("always lets the
  pastor decide for his church").
- **Every outreach event and series has a follow-up plan; counts only** (his request, v10.43: "after one day there needs to be some
  kind of follow-up"): the next step (an ongoing ministry), a thank-you in 48 hours, an invitation in two weeks only to those who
  asked about what comes next (the consent is "about what I ticked"), a visit only if asked; the After slide, the handout, the
  Proposal and the motion say it; shared things carry two numbers (connected, took the next step), never a name. Ongoing, in-reach,
  made-and-handed-out ideas and the 68 + 6 "no names" ideas get none; his Planner series gets the plan and no card.
- **Connection cards: adults only, nothing kept on the phone, contact only for what was ticked, messages from his own phone**
  (v10.43, "it should host the connection cards tailored to the situations"): nothing required beyond a first name; under 18:
  nothing sent or kept; never children's names; no raffles or "enter to win" on a card; Terrain sends no email or text.
- **One look per kind of occasion** (his words: "beautiful and attractive, designed well, not just plain text"): nine looks, each
  a Terrain colour family and a drawn motif; the same card on the phone and on paper; good in black and white. The neighbour's
  phone page follows the phone's own light or dark setting (the app itself stays dark).
- **A printed card is readable and balanced** (review of v10.43: "a bilingual layout option that stays balanced"): never under 7.5 pt
  (choices 9 pt); one language a side, at the same size and ink; a card too full for one side goes two-sided, never smaller.
- **The neighbour's page asks no other website** (DESIGN S22): no web fonts, scripts or images from elsewhere on `#connect=`.
- **The main menu is very simple** (v10.56.1, his words: "the only thing that should be here is welcome to terrain … the Ellen White
  quote and then … the five icons"): the welcome, the quote, the tools (six since v10.57.0, his "a comparison between churches"), and
  what Terrain is for. Nothing else.
- **Digital footprint sets the bar high** (v10.62.0, his words: "if it's not perfect then don't show that it's perfect"; "I want to set the bar high"): "Current" means a
  site that does its work (every heavy mark and nine in ten of all); every failed mark is said with its fix; Facebook and Instagram, unread, are never
  "Current"; the in-depth review quotes only the pages, names only who the pages name, and never says who is in a picture.
- **Digital footprint never accuses** (v10.60.0, his rule: "make sure we're not missing something so we don't accuse them"): "no website" only after a
  double check, said "we could not find" with what was checked; a refusal or a robots.txt is "Not read"; Facebook and Instagram are never read; Google's
  listing and the website carry the weight (his words); every registered pastor of a conference sees all its churches, the report only for his own.
- **One way to each place, under one name** (v10.61.1, his words: "any redundancy … is unnecessary. We need this app to be efficient"):
  one button for the main menu ("Main menu"), one for changing church (the header's church button), each tool's name once, one theme
  filter. Before adding a button, check nothing on the same screen already does it.
- **Each church is its own, and they are compared, never ranked** (v10.57.0): one button in the header switches; the comparison shows
  differences in plain sentences and counts only.
- **The Planner fits the time left** (v10.65.0, his words: "it has to adjust … the main things to get ready"): a short runway changes
  what the plan asks, not only its dates; the follow-up carries what the preparation could not. Revival meetings prepare members for
  evangelism: every member serving, every member who has drifted and every former Adventist visited.
- **Tester codes are made in Terrain** (v10.70.0, his words: "does it have to be tied to their email?"): he makes a code on his own device and
  gives it to anyone; the first registration to use it keeps it; he sees who used each and turns one off. No Netlify variable, no redeploy.
  A code kept on a device is checked, and one that does not work is dropped, never kept silently.
- **The church box knows the church** (v10.69.0, his words: "it actually knows what church I'm talking about"): the conference's Adventist
  directory first, Google's place search for the rest; picking one maps it and keeps its name. Nothing typed is kept.
- **The app icon is a church lit on a hill** (v10.68.0): the map's open lines below it in the tools' colours, never rings round a point. Every
  icon file is drawn from `tools/icons` by its script. A phone adds Terrain with "Open as Web App" off, so the icon opens where his work is.
- **The main menu is the six tools, then the directory and More tools** (v10.68.0): every tile drawn alike; the extra two centred under the six.
- **The church directory stays on the device** (v10.67.0): the pastor or clerk puts the families in; photos never leave the device; children
  only with a parent's yes; every printed page for members only.
- **Every way to promote, never required** (v10.64.0, his words: "doesn't mean that we can do all of these things, but there should be
  these options out there if the church can"): each dated back from opening night, marked Every church or If your church can; the mail goes
  where the most people live, never everywhere, and the handbill changes with who lives there.
- **Clear next steps** (his request, v10.43 §5; v10.56.1 took "Your path" off the hub at his word): "What's next" at the very bottom of the survey (Make the case for each ministry in
  the plan, a connection card for events and series, Gifts first beside it) and "Your path" on the hub; the gifts never block
  making the case. The path's next step breathes gently: one more exception to "nothing animates on its own" (reduced motion
  stops it).
- **The Sabbath guideline** (the pastor, 1 Oct 2026, `tools/ideas-src/SABBATH-GUIDELINE.md`): "we are not legalistic". Mercy, healing,
  feeding, teaching, worship, visiting and hospitality fit even with real work. Commerce, fundraising events, fairs with games,
  entertainment, sport and routine work go to another day, which a card says as "Best on another day", never as a ban. Free drawings
  and giveaways are fine; a sold raffle is out on every day. (2 Oct 2026) A special offering taken during Sabbath worship for a church
  project is fine (it is part of worship); sales, fundraising events and selling tickets stay off the Sabbath; tithe is never used for
  projects; work days for a purchase are never on the Sabbath.
- **A project or purchase is argued like a ministry** (v10.44): from his goal, with his own counts, three options with where each price
  came from, how we'll pay (never tithe), who decides in his church, and the motion; numbers on a slide only when they bear on the ask.
  Find prices only on his tap, on an unlocked device; Terrain sends nothing to a company (the quote letter is his to send).
- **The Spirit of Prophecy on the deciding bodies' decks** (v10.44 review; his "biblical foundation and the Spirit of Prophecy"): one
  verified Ellen White line a deck, at its close, never beside a verse; Scripture first everywhere (on the Proposal her words give way to
  her reference before a verse's words do).
- **The Church Manual said as it says** (v10.44 review, 2025 p. 153): counsel with the conference officers for any debt; the conference
  and union committees approve buying or building church property; a conference's own review amount is its rule, never the Church
  Manual's. A page number in a Spanish document says which edition it is from.
- **Learn from other conferences, never a league table** (his accepted defaults, v10.44): shares of the past 12 months only, rows in his
  own order, thin calendars marked ◌ and left out of "typical", joining figures per 1,000 with the caution always visible, the year
  ahead for planning and never scored; checked monthly by pull request and said so ("updated monthly"), never "live".
  **Counted honestly, the same for all 50** (v10.86.0, his words: "more honest and consistent as to where each conference really sits"):
  every dated event of the window from every pass, once; the same event in several places once a place, a regular meeting at one place
  once; a second purpose half in each share, the counts whole; one written sorting rule with every judgment call noted; never weighted
  and no fudge factor. An initiative of the world church is shown for a conference only from its own calendar and pages.
- **Many ideas, creative and specific** (his request, v10.40): a search for a topic shows 50+ ideas, never a thin list.
  Ideas go where people are (not the church porch), use social media as a neighbour, never ask for or pray about
  people's children by name, and are data in `tools/ideas-src`, not code.
- **The Community Survey asks nothing** (v10.45, his words: "no more filling in on community survey"). It shows what the neighborhood
  needs, first, above THE BRIEF; the church's numbers live on the Spiritual Gifts landing ("Your church").
- **Lift = the library's tier** (a built-in's `bandOf(load)`), Light · Moderate · Heavy, one rule everywhere (`nsLift`). An idea sheet
  says what the idea needs from our church in general words, with no capacity check: "if we don't have it, then we don't have it."
- **Claude writes around the app's facts, never over his words** (v10.56.0): the slides' facts, order and verses are the app's; Claude's
  headlines, notes and questions only say what the slides say (every number checked twice), never take more lines on a slide, and
  his own edits always win. A changed slide falls back to the app's words until he asks for new ones.
- **One page, always,** for an idea's PDF (`nsPdfFit` steps the type down, then shows the verse as a reference only).
- **The hand-off:** "Create a proposal for this ministry" is the sheet's only primary button; it lands on the chosen idea in Make the Case
  (path "A ministry"), and "← Back to the need" returns. Make the Case is otherwise unchanged.
- **`RULES` is frozen** until the Make the Case phase: the survey's words and its nine new needs live in `RULES_SAY` / `RULES_MORE`.

---

## Open work, prioritised

0000. **v10.45.0 is built** (5 Oct 2026; `~/Downloads/Terrain-work/v63/build`, record `v63/build-work/`). Before any upload: his look at
   `~/Downloads/Terrain-v10.45-samples/` (README.txt there). Then, the next phase, in order:
   - **Make the Case, lift and money:** choosing Light / Moderate / Heavy there (the mockup's toast, Q9); the 43 built-ins the needs do
     not show still carry the planning allowance in Make the Case (a sheet would say "Cost varies"): price them at their source too;
     then delete the survey's old list code (`uMinistriesHTML`, `uCardsHTML`, `uRow`… and their suites, decision 6).
   - Make the Case names the three language built-ins (small group, prophecy seminar, literature) in their general words; the survey's
     sheet names them in the need's language (`NS_BUILTIN_LANG`): carry that over when Make the Case is reworked.
   - Make the Case's slides still say "church profile" in a few places (their words are held by the golden file): "Your church" there too.
   - **Spiritual Gifts, "Your church":** the profile's own redesign (moved as is in v10.45).
   - Fold `RULES_MORE` / `RULES_SAY` into `RULES` (with Make the Case's words and goldens moving together).
   - The library's remaining township / borough sweep (Q6: 90 ideas, none reached by a need; the validator lists them as REVIEW).
   - `GF_NEEDS` `LN`'s "another European language" (the survey now says "another Indo-European language", `NS_LANG`).

000. **v10.44.0 is integrated** (2 Oct 2026; record `~/Downloads/Terrain-work/v56/INTEGRATION.md`). Before any upload: his look at
   `~/Downloads/Terrain-v10.44-samples/` (README.txt there). One release, one pull request: the page, `conferences/`, `ideas/` and the
   three functions together (advise.mjs advise-2.4, advise-prices.mjs, prices-sweep.mjs); verify the badge **v10.44.0**,
   `/.netlify/functions/advise` → `"fn":"advise-2.4"`, `https://pastorshub.org/conferences/index.json` → `"v":"0c46f5b3c1db"`,
   `https://pastorshub.org/ideas/index.json` → `"hash":"f7b32cd68d45"`. Find prices needs `ANTHROPIC_API_KEY` and `TERRAIN_AI_PASS`
   (optional: `PRICES_DAY_MAX`, `PRICES_MODEL`, `PRICES_EFFORT`). Still open:
   - **His 15 questions on purchases** (`~/Downloads/Terrain-work/v56/design/DESIGN-PURCHASE.md` §13): the Church Manual edition (this path cites 2025, the
     ministry path 2022), the business-meeting amount, the Spanish *Patriarcas y Profetas* edition, the model and limits (Opus 5.5 at low
     effort, about $0.15–$0.50 a search estimated, worst day about $20 at the default limits), the refusal fallback (off), the sample's
     store names ("Store B (sample)" also in Spanish), the whole church's tone, fundraising events under "something else", grants, the
     hub tile's line, the three-quotes rule, naming CCLI, blocked sites, the 15-passenger van rule, the rollout to every conference.
     The Spanish Proposals (now all four bodies) and the English one past level 1 stay on one page by showing the verses or Ellen White's
     line as references only (one page, or two with the words?). Answered by the review's defaults, his to change: the hub tile's line
     (Q10's), events under "something else" (kept, off the Sabbath, with the safeguard), the van rule (reworded to NAD working policy).
   - **Review (2 Oct 2026), his to decide** (`~/Downloads/Terrain-work/v56/FIXES.md`): (a) the Ellen White line on the deciding bodies'
     decks changes the agreed §4.2 (keep, move, or take out: `buyEgwFor`); (b) **two Spanish verses** (finding 24): Bible Gateway's RVA
     and Wikisource print "Empero hagáse todo decentemente…" (1 Cor 14:40) and "pondré en ella, mi voluntad" (Hag 1:8); eBible.org's
     spaRV1909 and Blue Letter Bible's RVR09 print "hágase" and "en ella mi voluntad" ("hagáse" is a misplaced accent). Which text is the
     authority? (unchanged: the app, `scripture-bg.json`, `case-quotes.json` and the comment at `GF_DEEP_ES` still follow Bible Gateway);
     (c) which Spanish Church Manual edition (IADPA's or ACES', whose pages are 174, 107, 106, 180, 181), and the ministry path's 2022
     citations; (d) the church profile panel ("Your church’s working capacity", Clear all's note) is English in Spanish (pre-existing).
   - **Find prices has never run against the real service** (every test stubs it): watch the first real searches on his unlocked device
     (time, tokens, searches, how many options survive the link rules; each job record keeps them). The tool versions asked are
     `web_search_20260318` / `web_fetch_20260318`, with one retry on `_20260209` if the API refuses them.
   - **The comparison's data files are public by address** (like `ideas/`): the page is for registered pastors, the JSON is not
     (everything in it is from public pages). Gating the files would need a function that checks the registration token.
   - **The monthly refresh** of the calendars still needs someone to read them and update `tools/conferences/src` (the rebuild is one
     command; README there; since v10.86.0 each new event sorted by the README's rule, its places in `sites` / `places`, OneVoice27's
     lines in `src/emphases.json` read again on each conference's own pages, and CATEGORY-REVIEW.txt read before the pull request); "Some calendars may have changed" after 45 days (the design said 120). Prepare now / Start now are judged
     against the device's day. Spanish: the registry's evangelism-help wording and the grade notes stay English, marked "(en inglés)".
     Pennsylvania's suggested set is the v52 data's (Ohio, Arkansas-Louisiana, Nevada-Utah, Central California).
   - **Not built:** "See all events" for one conference; copying an example event into a plan; a "Send an update" flow; the Evangelism
     Planner's next work (his "later").
   - **The Sabbath:** "Back-to-school clothing cards" keeps "best on another day" (gift cards); the college choir's and the Thanksgiving
     service's offerings were reworded away by v51b before the 2 Oct line (a gift to the school, food for the pantry): he may want the
     offering back. The library still lists "offerings for a project" in the guideline's own "does not fit" list beside his 2 Oct line
     (his document: the 2 Oct line governs). The guideline's 2 Oct line on Bible board games is built by the separate v57 fix
     (`~/Downloads/Terrain-work/v57/`, "there's a detach somewhere"), which is **not** in this release: merge it next.
   - **Real phones and the light theme** were not checked (headless Chrome only), nor printing the comparison.
00. **v10.43.0 is integrated and the review's 20 findings are fixed** (1 Oct 2026; records `~/Downloads/Terrain-work/v53/INTEGRATION.md`,
   `v53/FIXES.md`). Before any upload: his look at
   `~/Downloads/Terrain-v10.43-samples/` (README.txt there). Then deploy the page and the two new functions together; verify the
   badge **v10.43.0**, `/.netlify/functions/connect` → `"fn":"connect-1.0"`, and `https://pastorshub.org/ideas/index.json` →
   `"hash":"13dfaf05d4e1"`. Still open:
   - **Fonts for the card (paper and phone): done 1 Oct 2026** with his OK (`fonts/`: Cormorant Garamond SemiBold Italic v4.002 from
     the Cormorant project, Space Grotesk SemiBold 2.000 from Google Fonts' download of the family, OFL.txt; records in
     `~/Downloads/Terrain-work/v55/`). The samples' cards, phone pictures and card sheet were made again with them. Still to do:
     `fonts/` in PR #2's copy command (below).
   - **After the review (his to decide):** the two new icons (prayer: hands together; the next step: a signpost); the Christmas toy
     store keeps "For parents and guardians." (its name says "for parents"); the printed link is not grouped for reading (it would
     change the link's form); a one-day event's capacity row still says "Hours in the first month"; the samples' church has more
     helpers than the test fixture's (30 volunteers: so its plan can be staffed), and its 4-night series' next step is saved as his
     pick (with more helpers the staffable-first rule would suggest the walk-and-talk study: the kitchen-table study shares the hall).
   - **Real phones** (not possible here): scan a printed QR from paper on an iPhone and an Android phone; `sms:` with a body; the
     abuse card's exit on iOS Safari (Back must not return); `tel:` / `mailto:`; the form outdoors on a weak signal; one card
     printed at home in black and white.
   - **His choices:** Q1 (the server keeps a taken answer 30 days, the recommendation, or a year: `TAKEN_KEEP_DAYS` and one line
     of the privacy note); screening results on by default only for the health expo and the blood-pressure clinic; a second
     device for the list (the key stays on the device that made the card); step ③ of "Your path" done once a decision is
     recorded, step ② at half the adults; "Planifique una serie de evangelismo" (not "evangelización"); the hub tile's "Build a
     proposal →" and the plan's "Proposal" button were left as they are; a brand-new pastor sees no "Your path" (a one-line
     change in `hubPath()`); the neighbour's page follows the phone's light/dark setting. His newer word on drawings (1 Oct 2026,
     `Terrain-design-notes/SABBATH-GUIDELINE.md`: "a connection card may offer a free drawing") is not built: cards still have
     no drawing; the idea validator already allows free drawings (a change made beside this build and kept by the merge).
   - **The index** `ideas/index.json` is 920,093 bytes: 1,507 under the test's 900 KB limit. The next library batch needs the
     limit raised or a column trimmed.
   - **The church Backup button** is drawn only into `#churchbar`, which nothing creates (older than v10.43); the D15 line is wired
     to it and is also the last line of the card sheet's privacy note.
   - **Older Spanish slides past the frame (unconfirmed):** the first integration run reported about 730 Spanish slides of v10.42.1
     itself past 360 × 640 at the smallest type (team "I'm in" 2 px, "Here in" 7–24 px, three whole-church closes 11 px, two
     conference motions 17–21 px); its harness was lost, and the v53 re-run (seed-after, events and series, an ongoing sample) found
     none. Re-measure every ongoing deck × 34 groups with `v53/gates/slides.mjs` before a fit pass (ongoing decks must stay
     byte-identical: a fit pass needs a new golden).
   - **Deploy (PR #2's `netlify.toml`):** `fonts/` must join `index.html` and `ideas/` in the build's copy command (`cp -R fonts site/`).
   - A library idea saved before v10.43 has no `cad` / `nx` / `nocard` of its own: its cadence is guessed until the index loads.
   - With the survey in Spanish, "Show", "Within reach" and "Area of ministry" around the new filter are still English (as before).
   - The fixture generator `build-fixture.mjs` lived in the build session's scratchpad and was **lost** in the 1 Oct restart:
     `tests/average-church/seed-followup.json` is now the only copy (do not edit it by hand; `v43-average-church` checks its story:
     the ticks agree with the timeline, adults only, every name "(sample)").
   - The samples' black-and-white cards are the same PDF drawn with every colour turned to its grey (as a home printer prints it);
     one real home print is still to do.
0. **v10.42 part 3 is integrated and the review's 25 findings are fixed** (B1 the focus, B2 phones / decisions / Gifts first, B3
   section F; 30 Sep 2026; gates passed, see Current state and "fixes after review"). Waiting on the pastor: his look at the
   regenerated `~/Downloads/Terrain-v10.42-samples/` (README.txt there). Things he may want to decide: in the build session's
   `v44/INTEGRATION.md` (Saturday wording in three built-ins, coffee in some built-ins, the Spanish survey list's English lines)
   and `v44/FIXES.md` (the six holidays, US only; "the first term" as 13 weeks; the pantry's food cost left to the coordinator;
   which idea names count as "made"). His answer on the length (a team chooses it) is built (`v44/FIX-LENGTH.md`); still open
   from it: an idea with no room (prayer walking) has no days' line under the Proposal's WHEN, for any body (older: `caseF`
   leaves the line out without a room).

1. **Commit v10.42.0** (v10.41.1 is live). Changed since v10.41.1: `index.html`, `netlify/functions/present.mjs`
   (present-1.4), `netlify/functions/present-sweep.mjs` (present-sweep-1.1), `netlify/functions/gifts.mjs` (gifts-1.3), `FIREBASE-SETUP.md`, `FIREBASE-RULES-TERRAIN.txt` (words only; the rules to paste are unchanged, nothing to
   republish in Firebase), `CLAUDE.md`, and `tests/` (fifteen new suites, with `v42-fixes`, and `tests/average-church/`, `run-all.js` with
   `REQUIRE_V42=1`, and the suites each part updated); `ideas/` and `tools/` are unchanged.
   Deploy the page and the functions together (a v10.42 page against an older present.mjs still presents, but phones swipe and
   no handout is uploaded; phones then make their copy from the slides). Then confirm the badge **v10.42.0**,
   `/.netlify/functions/present` → `"fn":"present-1.4"`, `"live":true`, `"fb":"ok"`, and `/.netlify/functions/gifts` →
   `gifts-1.3`. On his phone and a second phone: Present live (the setup shows "On phones": "Phones follow your slides until you
   end."); the second phone cannot be swiped and says "Following the presenter"; the Link sheet says "Handout on phones: ready
   (N KB)"; on "I'm in" the second phone taps Pray and stops while he moves on: it shows "Back to live"; at the last slide the
   phone offers "Download the handout (PDF)" (a board deck also "Download the proposal to vote on (PDF)"); Exit asks "End the
   presentation" or "Leave it running"; End lets it look through. Record a decision from the strip's Decision button: the
   phone's slides and PDF say it. The hub's Gifts first card and "Invite the whole church"; the Sabbath slides' "Take it now"
   opens the assessment on the phone. After the fixes: leave a presentation running for over 30 minutes, then open its link
   on a phone: it is free at once ("The presenter has paused…"); Share link & QR on that deck: phones browse.
   **Check the lock and the download on a real iPhone (Safari) and an Android phone** (not done: headless Chrome only).
   Earlier, for v10.41.1 (live since 29 Sep 2026): `https://pastorshub.org/ideas/index.json` says `"hash":"f2cc1121c190"` and 3,050 ideas. On his phone: Make the
   Case shows the three steps; tap Greeters & hospitality (both sections), Prayer ministry, Pathfinder Club; choose an idea;
   the slides appear in step 3. Conference leaders with a Planner plan: his series first; its slides and handout. Nothing
   says "AI" anywhere (unlock with `?ideas=`). **Not yet checked on a real iPhone, nor in the light theme.**
   Earlier (v10.40.0) checks still worth doing live: "Use my location" then reload inside Make the Case; a deck's "Here in
   {town}" slide with the live Census and Overpass; the sideways swipe on a real iPhone (iOS has no `scrollend`).
   **Pennsylvania Conference evangelism subsidy requests are due 30 September** (the research found the March 2026
   policy: up to half the cost, board support, the online form) — tell him on 29 Sep 2026.
   Done and verified live on 29 Sep 2026: v10.39.0, present-1.0 with Firebase (`live:true fb:ok`, phones follow),
   register-1.1, gifts-1.2, `TERRAIN_REG_SECRET` set (census gate on). Spark plan caps Firebase at 100
   simultaneous phones across all churches; move to Blaze with a budget alert before wider use. Email stays OFF by the pastor's choice (`GF_EMAIL_ENABLED`);
   when he wants it: Resend account → verify pastorshub.org DNS → `RESEND_API_KEY`, `GIFTS_FROM` → flip the flag.
   **Resolved (29 Sep 2026):** the EGW quote in `EGW.faith` ("Our neighbors are not merely…") was credited to DA 503;
   an exact-phrase search on egwwritings.org finds it in Welfare Ministry p. 45 (also Christian Service, My Life Today
   232, Reflecting Christ 229, RH 1 Jan 1895), not in The Desire of Ages. The credit now reads Welfare Ministry, p. 45
   (Spanish: El Ministerio de la Bondad, p. 49). He may still check it against his own books.
2. **Watch the first real AI run.** Save a profile on the live site with a key
   set; confirm ~60 ideas arrive, each with steps, and that the timing is
   inside Netlify's 60 s per call. If calls time out on Opus, set
   `ADVISE_MODEL=claude-sonnet-5`. advise-2.2 is the first version that sends no
   `temperature` and asks for effort `low`; both the background ideas and "More
   ideas for {town}" (six on one topic; how many the rules reject is unknown)
   are unmeasured with a real key. No server-side refusal fallback is set (it
   would change model routing and billing); a refusal shows one sentence.
3. **A systematic QA pass before going public** — the pastor asked for this.
   Every section, every tool, every button, desktop and phone, with a real
   address and a real profile. Two bugs last session (silent form
   validation; the AI never running) were found only by accident.
4. **~~Spiritual Gifts results function~~ — built in v10.37.0.** Still open around it: a real
   end-to-end run on the live site with Resend; whether under-18s should appear in the
   congregation grid under adult roles (they do, marked and not counted); Community
   Survey "possible team members" only match GF_YOUTH_MIN by exact name. Originally: write `netlify/functions/gifts.mjs`
   (`op: id | submit | list`, matching `gfPubId` / `gfSubmit` / `gfPull`) with
   durable storage, so results arrive without pasted codes. Minors take this
   assessment through youth ministry — decide what is stored and for how long.
5. **Accounts and the paid tier.** Release 1 is v10.54.0 (sign-in, plans, Stripe in test mode, payments off). Next: release 2
   (the server checks the plan where it costs money, readable after cancelling, Terms / Privacy / Refunds), then "turn it on";
   later, sync `U_STORE` to the account, and a conference plan. Terrain's account store has no client writes (Netlify Blobs through
   its own functions), so the Slide Preach rules issue below is not this pattern; still fix it in Slide Preach.
6. **Metering.** Every AI call spends his credit. There is no per-user quota yet.
7. **Web-grounded ideas.** Give the moves prompt Anthropic's web search tool so
   each idea can cite a church that has actually done it. The engine does not
   currently search anything; its ideas come from the model's general knowledge.
8. **~~Spanish for Spiritual Gifts~~** — done in v10.37.0.
   **Spanish for the action plan** — the survey report and the needs list are
   done (v10.36.0); the church profile form, the Mobilization numbers panel
   and the ministry cards below the hinge are still largely English.
9. **Smaller:** ten-year chart legibility when five series converge between
   1–11% (left-hand labels carry no series name); OpenStreetMap church lookups
   occasionally fail (retry UX exists); a real Census run of v10.36.0 has not
   been seen yet — the audit was rendered from fixtures because the live site
   needs an access code.
10. **Make the Case follow-ups (v10.40).** Done in part 2: the nine groups' verses, more kinds of partner, the yes
    slide's note row. Still open: no Ellen White line on board / team slides (no room beside a verse; the handout has
    it). On the place slide a partner whose name is over 40 characters (over 28 beside a figure, v10.41.1 fix 4) takes two
    rows, so a nearer long-named partner can give way to a farther one (the handout lists both). Partners are ranked by relevance before distance, so the
    rows do not always read nearest first (deliberate). Nursing homes and assisted living count as "Senior centre or
    care"; he may want centres only. Only `EGW.faith` has Spanish in the old `EGW` table.
11. **Idea Library follow-ups (v10.40).** Watch the first real "More ideas for {town}" run (item 2). The survey's gap
    sentences are Spanish on library cards only (uRow and the plan are still English). A Spanish fresh AI idea shown in
    an English deck keeps its Spanish name with no note. Where a search spans several themes, fresh AI ideas are filed
    under the first. (The "changing community" reason on generic cards was fixed in the review pass.) Still open from the
    review pass: a library idea with no figure of its own now has no need slide (8 slides, not 9), and its ability slide
    counts gifts by its first census need, which for generic ideas is often "growth"; a theme → gifts map could do better.
    The Scripture on a slide cannot be changed in the edit panel (by design: only verified verses); if he wants a choice,
    offer other verified verses for that slide's job, never free text. The survey's built-in rows still squeeze long names
    on a phone (item 12). Seen in the final check: an idea whose need tags fire nowhere in this survey shows "this survey
    shows no figure behind it here" and a greyed "Add to our plan" whose tooltip blames the church profile (10 of the 84
    "prayer" ideas in the test survey, e.g. the county-fair tent); Make the case still works. On a phone, step 2 (the 23
    department tiles) sits about three screens down, below step 1's ministry list. The library check for quoted
    Scripture needs a reference within 80 characters or an archaic word (LORD, thee, Jehová): a modern-English
    quotation with no reference nearby would still pass unnoticed.
12. **Seen during the v10.40 integration, older than it:** on a phone the built-in ministry rows squeeze the name into
    a narrow column (a long name wraps to five or six lines); the ministerial-councils note in Community resources
    draws "Churches nearby" as a heading in mid-sentence; Spanish pages still show the built-in ministry names in
    English in the survey's list (item 8).
13. **v10.41 follow-ups (the pastor decides).** Church Manual: the app cites the 2022 edition (the SPEC's choice); the
    21st edition (2025) is current and its pages shift by up to 7 (the research file `CHURCH-AND-CONFERENCE.md` in the build
    session has both). Spanish slides give English Manual pages. Spanish names to confirm: "Ministerio Juvenil (JA)" (the
    2015 Manual's term) or "Ministerio Joven"; "Ministerio de las Posibilidades" (unverified for the current edition).
    advise.mjs error strings still say "AI" (never shown; reword with the next advise bump). The 103 built-in ministries have
    no Spanish description: in Spanish step 2 they rank after the library's cards until they are translated. In English a
    library idea's name keeps its capital mid-sentence ("…: Tear-off prayer flyers…"); only "A"/"An" are lowered (Spanish:
    un/una/el/la/los/las…). Which section step 2 opens on is a table (`CASE_TAB_OUT`: the board, the business meeting, the
    outreach and evangelism teams, the conference open on the community); he may want it otherwise. Media and Music & the arts have no in-reach ideas of their own;
    their groups' "For God's people" come from fellowship / member-care. The `index.json` size limit (item 4 of "Adding
    or changing ideas"). Pathfinder motto: not confirmed that it is 2 Corinthians 5:14 — no slide calls it the motto.
14. **v10.41.1 follow-ups (the pastor decides).** Which built-ins are about children is a judgement per ministry (the table in
    the v10.41.1 notes; one id in `CASE_CHILD_BUILTINS` or one tag changes it): the fall festival, the toy swap, the Christmas
    toy store, the parenting series and the music academy count; the film night, the meal schedule, the clothing closet and
    small groups in homes do not. A built-in whose own needs do not fire here still borrows the group's emphasis for its need
    slide, as built-ins always did (the film night's board deck now leads with poverty, small groups in homes with "The median
    age around us is 34.8"); library ideas have no need slide then. A ministry that costs nothing still shows "To start $0" and
    "Ceiling $0" on the ask slide. English group words: five take "team" to read naturally ("the worship and music team"…),
    two keep their names with no article ("Community Services (Dorcas)", "Possibility Ministries"). Fix 4: beside a figure
    the "Here in" slide now names one partner whenever the first name is over 28 characters (every such board deck in the
    survey's data); if he misses the second, one wrapped name beside a one-line one also fits (fit 0.8, measured). Character
    counts only estimate width: two names of 28 characters or less that still wrap (in capitals, or wide letters) beside the
    longest Spanish figure and Jeremiah 29:7 would run 10–29 px over (made-up names, measured; none in the survey's data).
    152 Spanish slides (148 capacity, 4 motion) draw at fit 0.75, as before this release.
15. **v10.42.0 follow-ups (the pastor decides, or a real phone shows).** A link shared ahead in follow mode (Share link &
    QR, then never presented) keeps members on slide 1 ("Waiting for the presenter") until he presents or ends; he can pick
    swipe for such a link. The proposal button stays on a phone once the presenter has reached the last slide, even if he
    steps back. A phone shows the PDF in the presentation's language (a Spanish phone following an English presentation gets
    the English proposal, as its slides are English). A following phone that hears nothing from the stream for 75 s asks the
    server every 3–6 s instead (this assumes Firebase's stream sends a keep-alive well inside 75 s; its REST streaming sends
    keep-alive events, but the interval was not measured here: if they are rarer, following phones poll more, and still
    follow). The lock and the tapped download link are proven in headless Chrome only. A following phone waits on an "I'm
    in" answer for up to a minute after the member last touched it (`TD_HOLD_IDLE_MS`); if members find that too short
    (a slow typist) or too long, that one number changes it.
16. **v10.42 timing follow-ups (the pastor decides).** Which built-ins fit the Sabbath follows SABBATH-GUIDELINE.md (`CASE_SAB_BUILTINS`:
    62 of 103; 27 judgement calls in `Terrain-work/v51b/builtins-sabbath.json` for his yes or no; the library's ideas carry their own). Saturday evening is offered "after sunset" to
    ideas that do not fit the Sabbath. A ministry of the plan clashes only when it has a time of its own (Adjust → Time slot); the
    series' evenings only in the weeks the trial could run (to a full season). "A full season" is not given in weeks. In options mode
    the handout's first steps give way to the timing options, and the handouts run about one level tighter (10 Spanish youth-team
    handouts reach the tightest level: verse references only). The Spanish words ("Santa Cena", "campestre", "choca con") are the
    builder's; he may prefer others.

---

## Security — this repo is public

- **Never commit secrets.** Keys, passphrases, access codes, PINs and Firebase
  write keys belong in Netlify environment variables, never in this repo.
- **Known exposure:** `CENSUS_KEY` is hard-coded in `index.html`. It is a free
  Census API key and low-harm, but it is scraped. Move it behind `census.mjs`.
- **Slide Preach (project `voice-preach`) — rules.** The old `meta/$uid` cascade issue was fixed in
  FIREBASE-RULES v59.7 (per ~/slidepreach/START-HERE.md). **Open issue found 28 Sep 2026:** the
  `rooms/$room` write rule starts `!data.child('owner').exists() ||`, and no code ever writes `owner`, so any
  signed-in account can rewrite any church's live room (current slide, slides, title) mid-service. Viewers also
  download every other viewer's presence heartbeat, and `live/$viewer` is open-write without a cap. Fix in
  Slide Preach separately. Terrain's own live follow (v10.39) uses a separate project with no client writes.

---

## Related project: the treasure-map hub

**joshuamura.netlify.app** — the pastor's personal ministry site (Mine, Spring,
Altar, Watchfire, Trail, Guide's Tent, Treasury), Firebase project `joshuamura`.
Separate codebase. Findings from a review, still open:

- `prayerteam` path is **publicly readable** — returns `null`, not *Permission
  denied*. Anyone with the URL could read prayer requests shared with the team.
- Watchfire "LIVE" invitation left on after a presentation ended.
- Twelve `think:` reflection prompts in the youth studies, never rendered.
- Youth studies collect home addresses from minors without a parent line.
- A PIN and a write key sit in client source.

---

## The pastor

- Voice-to-text; expect typos and run-on sentences. Read for intent.
- Sends screenshots of the live site. **Check the version badge in the
  screenshot** — more than once last session he was looking at an older deploy.
- Wants files he downloads named with the version (`index-v10.40.0.html`); for
  commits, the version goes in the message.
- Prefers big coherent changes over many small ones, but wants to see them
  work. Report what changed, what was tested, and what couldn't be.
- Say plainly when something is broken, including your own mistakes.
