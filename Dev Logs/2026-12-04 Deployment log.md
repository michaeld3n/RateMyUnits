# RateMyUnits v2 release log

## Current step · 2 December 2026

Verified Netlify project rmutest serves ratemyunits.com from michaeld3n/RateMyUnits main. Previous production deploy 6a1c312d2ac0b30009172cc5 used commit 3484c9d. Exported all rows from the six baseline public tables into a private directory on Michael’s Mac. Counts were 82 reviews, 3 resources including unpublished rows, 491 units, 4 universities, zero review_votes and zero verification_files. Netlify published v2 commit 74c2834 in [deploy 6b0fde8e8a0b857d1dc3dbd7](https://app.netlify.com/projects/rmutest/deploys/6b0fde8e8a0b857d1dc3dbd7). The six production migrations completed together in one transaction. The final SQL result was true.

**Production sign-in passed.** From /account/create on ratemyunits.com the owner selected Continue with Google, selected their Google account, approved access and returned to /account. The page showed Member since, profile setup and Sign out. Signing out restored the guest header. The owner can choose their own permanent username and university on a later sign-in.

**Legacy data verified.** All six baseline tables had identical row counts after release. Every original row matched its backup by ID and every field. Both public resource detail pages and their original hosted files returned HTTP 200. Production guest submission, mail delivery and upload writes were outside this sign-in smoke test. The prior deploy and the release sequence below remain available for maintainers.

## Access for maintainers

| Service | Where and why |
| --- | --- |
| GitHub | michaeld3n/RateMyUnits contains the source. Use the release branch for review. Local Git passed a push dry run. |
| Netlify | Open the existing project serving ratemyunits.com. Check its linked branch, previous production deploy and environment before promoting v2. |
| Supabase | Use the existing production project lwqrebpvsqbyajuxzqxg for the release. The separate staging project etkcnuidytzntvexfgno has the six migrations and its own test accounts. |
| Google Cloud | RateMyUnits Production owns the published OAuth client. RateMyUnits Staging owns the local test client. Both providers have been configured. |
| Google account | Use the browser account picker for the final sign-in test. Ordinary students only need their Google account. |
| Resend and Cloudflare R2 | Contact mail and study file hosting use the existing integrations. Their dashboards are needed only for delivery or storage troubleshooting. |

## Release sequence

1. Record the existing Netlify deploy and verify the production backup and migration state. Keep the original project, row IDs, file URLs and keys.
2. Build the v2 release branch on Netlify and verify its preview, including the existing review and resource URLs.
3. Coordinate the six migrations with publication because the voting migration changes legacy write grants. Follow the order in [local account testing](docs/LOCAL_ACCOUNT_TESTING.md).
4. On ratemyunits.com, open Sign in, complete Google consent, verify the return to the account page and sign out. Compare approved reviews and both original resources against the pre-release baseline.
5. Record the deploy ID, commit, migration result and browser test outcome here. If release checks fail, use the previous deploy and its matching grants. Preserve new submissions.

[Maintainer handoff and verified legacy counts](Handoff.md)

## Homepage and privacy follow-up · 2 December

Google’s hosted PageSpeed Insights baseline scored 84 on mobile and 92 on desktop. The largest visible element painted at 3.0 s and 0.7 s respectively. No field data was available. The mobile report estimated 2,752 KiB of image savings. The updated header, footer, hero and icons use a 64,268-byte derivative of the original 2,658,706-byte logo. The next performance check should compare another hosted run, then inspect render-blocking requests and unused JavaScript. [Baseline report](https://pagespeed.web.dev/analysis/https-ratemyunits-com/f9lbip7sl5m4yw6thyf1b4?form_factor=mobile)

Updated the hero to “Choose your next unit”, the browse action to “Choose your university” and the home feed category labels to start with a capital letter. Updated the footer privacy page for account data, public files, advertising and contact delivery. Resource pages request only display fields. A production HEAD request with the public client key and zero requested rows returned 200 for resources.submitter_email and reviews.verification_file_url. No field values were retrieved. Changing the client projection alone does not restrict the Data API. Follow up with database column grants and an audit of existing wildcard queries, legacy views and storage policies before claiming these fields are private.

AdSense has a publisher script, an ads.txt entry and explicit unit placements in the source. Publisher account approval and impressions remain unverified. The verified login test covered Google consent, redirect, profile setup screen and sign-out. Completing a new profile on mobile is still untested in production. The interrupted submission check remains unverified.

## Privacy and sign-in fixes · 2 December (Claude, commit d7c07ef)

The public endpoint `/api/reviews/[unitId]` used `select('*')`. A live check that read field names only showed that it returned `review_code`, `verification_file_url`, `verification_type`, `moderation_notes`, `moderated_by` and `moderated_at` for approved reviews. `review_code` was set on every review checked. The `verification-files` bucket is not public, so the photos themselves were not exposed. The endpoint and `getReviewStats` now request explicit columns via `PUBLIC_REVIEW_FIELDS` in `lib/supabase.ts`. `/api/test` no longer reads `review_code`, and the resource total uses `select('id')`.

The new migration `20261202000100_public_column_grants.sql` limits anon and authenticated reads to displayed columns. It hides `resources.submitter_email` and the review fields above from the Data API. Deploy the app change first, then apply the migration in staging and check pages, then apply it in production. The file contains its own checks and a rollback statement.

`GoogleAccountButton` now detects in-app browsers (Instagram, TikTok, Facebook and similar) and asks the student to open the page in Safari or Chrome. Google rejects OAuth in those webviews with error 403 disallowed_useragent.

Typecheck passed. The full build and browser checks were not run, to keep load low on the Mac.

**Live verification after d7c07ef:** `/api/reviews/[unitId]` on ratemyunits.com no longer returns any of the private fields. Only field names were checked.

## Public Credits, extra universities, home page · 2 December (Claude, commits 42bf080 and later)

- Unit-page reviews show the author's Credits. Named reviews show the exact total and anonymous reviews show a rounded tier. Guest and legacy reviews show nothing. Copy on `/account/create` and `/privacy` now describes Credits as public.
- Profile setup has a main university plus optional extra universities. First-time setup redirects to `/university/<main>#units`.
- The home feed shows full university names from the local catalogue. The hero headline ending rotates (next unit, electives, major, university, study notes) and stays fixed under reduced motion.
- Migrations 7 and 8 are **not yet applied**. `npm run test:karma` passes, including new checks for column grants, public Credits and extra universities.

**PageSpeed, mobile (8:40 pm run):** Performance 84, Accessibility 100, Best Practices 100, SEO 100. FCP 1.0 s, LCP 2.7 s, TBT 340 ms, CLS 0.062, Speed Index 5.1 s. Top opportunities: render-blocking requests (~1.25 s), unused JavaScript (~281 KiB), JavaScript execution 1.6 s, and images without width and height. Suggested fixes, in order:
1. Stop bundling the full unit catalogue into every page. `Header` imports `allUniversities` from `lib/units-data.ts`, which imports all four campus data files (~120 KB of source), and `CatalogueSearch` imports it as well. Move the university list into a small module and load search data with `import()` the first time the search box is focused.
2. Load the Supabase auth client only when it's needed. `AccountProvider` runs on every page, so consider deferring `@supabase/supabase-js` until after first paint.
3. Add `width` and `height` to plain `<img>` tags, including the hero logo, to reduce CLS.
4. Check that the AdSense script runs only on pages with ad slots, once AdSense is approved.
Re-run PageSpeed after each step. Don't run a local bundle analyser on Michael's Mac, because heavy local builds caused a crash earlier.

## Full live smoke test · 2 December (Claude)

**Pages:** all 529 sitemap URLs returned 200, the slowest in 1.2 s. The 26 non-sitemap routes (account, contact, policies, search, resource list/detail/upload, review form) returned 200. `/account/saved-resources` returns 307 to `/account/saves`. An unknown path returns 404. Unit pages are client-rendered, so an unknown unit code still returns 200 with "Unit Not Found" (soft 404).

**Read APIs:** review and resource totals (82 and 2), university stats (`?slug=`), per-unit reviews, both bulk stats endpoints and `/api/test` all returned 200 with data. `/api/reviews/stats` returns `stats:null`, because it reads a `unit_statistics` view that doesn't exist and falls back to old column names. Nothing in the app calls it.

**Write APIs (validation only, nothing saved):** review submit 400 and bogus bearer 401; resource submit 400; review, resource and like votes 401 for guests; verification endpoints 400.

**Interrupted RMU-QA-F4C7 test:** it left one pending review (`a4262768…`) and one unapproved file resource (`616f5af6…`). The resource's R2 file URL returns 200 `image/png`, which shows guest review insert, R2 upload and public file hosting all work in production. **Delete or reject both test rows in Supabase.**

**Broken in production: email.** `/api/contact` returned 503 and `/api/send-review-copy` returned "Email service not configured". Netlify has neither `RESEND_CONTACT_API_KEY` nor `RESEND_API_KEY`. Add the keys in Netlify's environment variables and redeploy. The contact API now validates input first and logs the missing key.

**Bug fixed:** unit lookup was case-sensitive (`/unit/BUSS1030` showed "Unit Not Found", while `/unit/buss1030` worked). It is now case-insensitive.

**AdSense is live:** an anchor ad, vignette (interstitial) ads and intent-driven in-text links ("Tour Colleges", "Enroll in Classes") all appear. The intent-driven links inject into page text, including reviews. Turn them off under AdSense → Ads → Auto ads → Intent-driven formats.

**Dead code:** `/api/verification/send-code` and `verify-code` are unused stubs, and `/test-analytics` and `/api/test` are public debug routes. Candidates for removal.

## Local batch awaiting approval · 2 December (Claude, NOT pushed)

Michael asked that nothing is pushed until he approves it. This batch was checked on `localhost:4318` against **staging**: desktop 1440 px, phone 375 px, dark and light themes, and Next's issue overlay showing none.

- Home: "Discover your …" headline, "Find your university" and "Share notes free" actions, new subline about free cheatsheets and notes.
- Explore: overview only (the University directory and Regions tabs are removed, and old `?view=` links land on the overview), plus a "Don't see your university or unit?" panel. `/universities` and `/regions` still work as standalone pages. The footer swaps Universities/Regions for "Request a university" and "Request a unit".
- Contact: quick topic cards (Add my university, Add a unit, Report a problem, Suggest an idea), `?topic=` preselect, University and Unit fields for requests, an Instagram DM link. The API accepts and emails `university` and `unitCode`.
- About: new "Why RateMyUnits exists" section covering unit reviews versus rating named staff, and free resource sharing compared with paid note sites.
- University and degree pages: per-university data moved to `lib/university-profiles.ts`, with a shared `UniversityHero` header and themed degree grid, controls, unit grid, skeletons and statistics. Content is unchanged. The description is clamped to 4 lines on phones.
- Not checked locally: staging has no review or resource data, so counts show 0 or "—". Email still needs Resend keys in Netlify.

## Width standard and full API run · 2 December (Claude, NOT pushed)

- One desktop content width: 1024 px (`--page-max` in `app/nightdesk.css`), matching the unit page. The space either side is reserved for ad rails. Measured at 1440 px on the unit, university, review form, resources, Explore, FAQ, Statistics and Privacy pages: all 1024 px wide at the same offsets. The home hero stays full-bleed.
- API run on localhost against production data. All read endpoints returned 200 with live data (totals 82 and 2, per-university stats, per-unit reviews, bulk stats). All write endpoints rejected invalid input (400/401) without saving. **Failing:** `/api/send-review-copy` returns "Email service not configured" until `RESEND_API_KEY` is set. Notes: `/api/reviews/stats` returns `stats:null` (it reads a missing `unit_statistics` view and nothing uses it), and `/api/analytics/track` reports 0 visits (the `page_views` table is unused; GA4 handles analytics).
- Statistics is dynamic. Review and resource counts come from four `force-dynamic` APIs on every visit, and the per-university resource counts cover all five categories. Units, degrees and majors come from the catalogue in `lib/data`.

## Release · 2 December, evening (Claude)

Everything below was checked on `localhost:4319` against production data (`node scripts/dev-live.mjs`, launch config `ratemyunits-live-data`) before this push. Michael approved the push.

### Already live (pushed as 9357751)
- **Home:** "Discover your …" headline with a rotating ending, "Find your university" and "Share notes free" buttons, and the new subline. The **Most helpful reviews** card sits beside the headline: the 20 approved reviews with text and the most helpful votes. It shows one card at a time, slides up to the next, and shows controls only on hover or focus. On phones it swipes, with its controls below the card. File sharing leads the story sections, with selling points.
- **Explore:** overview only, plus the "Don't see your university or unit?" panel. **Contact:** themed topic cards (add a university, add a unit, report a problem, suggest an idea), `?topic=` preselect, university and unit fields, Instagram DM. **About:** "Why RateMyUnits exists" (unit reviews versus rating named staff, and free resource sharing).
- **Account create page:** explains the benefits and Credits and says an account is optional.
- **University and degree pages:** shared `UniversityHero` header, profiles moved to `lib/university-profiles.ts`.
- **Themed pages:** How we score, Guidelines, Terms and Privacy rebuilt with shared `guide-*` classes and unchanged text. FAQ, Statistics, Universities, Regions, Australia, New Zealand and Work with us got left-aligned headers.
- **Unit card:** rating-coloured edge, code tag, icon counts. **Review form:** numbered sections turn green with a ✓ when complete (existing completion logic), and a sticky section bar marks finished steps.
- **Email:** review copies fall back to `RESEND_CONTACT_API_KEY`, the sender is configurable with `RESEND_FROM`, and review-copy input is validated.

### This push
- **Ratings out of 10 everywhere:** unit review category scores (were /5), the review-copy email (was /5) and the How we score wording ("each half star is one point"). Storage remains five-point; display doubles it.
- **Layout:** the home page and footer are full width again (a site-wide 1024px rule had squeezed them). **1024px applies only to unit pages** (unit, review form, resources list, resource, upload; class `unit-scope`), leaving ad gutters. Explore, university, degree and info pages keep their original widths. Checked at 1440px: the footer spans the full width and reaches the bottom of short pages, and the sidebar fills the full height while scrolling and meets the footer.
- **Phone text:** the root font size is 14px below 600px, with smaller headings, feeds, stories, footer and guide cards. The hero keeps its own sizes.
- **Ads (slot IDs in `lib/ads.ts`):**
  - Display 1 `2190904160` (horizontal): unit page between ratings and reviews; resources list after the list; university page between degrees and units; degree page between majors and units; Explore between search and map; end of Statistics, FAQ and About.
  - Display 2 `8251161464` (vertical): `AdRails`, sticky 160px rails in both unit-page gutters, mounted only on screens ≥1600px so no ad is requested into a hidden box.
  - Multiplex `8900616896`: end of the unit, resource and degree pages, and near the bottom of the home page.
  - The older `9606330226` stays at the bottom of Explore, university, Universities and Regions.
  - No manual ads on forms, account, contact, thank-you or policy pages, or in the footer (AdSense rules on low-content pages and accidental clicks).
  - The AdSense script loads on every page (including home, for overlay formats), and `google-adsense-account` meta is set.

### AdSense dashboard settings (Michael)
Ads → By site → ratemyunits.com → Edit: Auto ads **on**; Overlay formats **Anchor on, Vignette on, Side rail off** (manual rails cover unit-page gutters); In-page formats **Banner off, Multiplex off**; Intent-driven formats **off**. Overlay formats exist only in Auto ads. Optional: Ads → Page exclusions → `ratemyunits.com/` → "Remove in-page ads" (this also removes the home Multiplex).

### Still open
- Netlify needs `RESEND_CONTACT_API_KEY` (same value as local) for the contact form and review copies. Review copies to students also need ratemyunits.com verified in Resend and `RESEND_FROM` set.
- Migrations 7 and 8 not applied (staging first).
- Delete the two RMU-QA-F4C7 test rows.
- The unit page, review form and resource pages still use older inner markup with theme CSS (◐ in the page audit).

## Guest voting, vignette guard, full click-through test · 2 December, late (Claude)

### Changes
- **Guest helpful/unhelpful votes** (migration 9, `20261202000300_guest_votes.sql`, **not yet applied**). Guests get one current vote per IP per review or resource. The API (`lib/account-vote.ts`) stores a salted SHA-256 hash of the IP (Netlify `x-nf-client-connection-ip`; salt `VOTE_HASH_SALT`, falling back to the service key), never the raw IP. `guest_vote()` mirrors `account_vote()` and can only be called by the server. Guest and account votes share `like_count` / `dislike_count`, so Credits include both. Until migration 9 runs, guests still see "Sign in to vote". `npm run test:karma` passes, including the new guest-vote checks. Caveat: students on the same campus Wi-Fi or mobile carrier can share one public IP, so only one of them can vote on a given item as a guest. Signing in avoids this.
- **Vignette guard** (`components/AdSenseScript.tsx`): links to `/account…`, `/contact…`, `…/review` and `…/resources/submit` get `data-google-vignette="false"`, so full-screen ads never interrupt sign-in or forms. The AdSense script does not load on a direct visit to `/account…`.

### Click-through test (localhost on production data, plus live checks)
- 60 internal links collected from rendered pages of every type (home, explore, university, degree, unit, review form, resources list, resource, upload, universities, regions, Australia, New Zealand, footer and sidebar) all return 200. The 9 external links are the university socials, Instagram and the R2 file.
- Guest flows: vote buttons show "Sign in to vote" with a return link to the review (until migration 9). Save unit links to sign-in with a return path. Catalogue search suggests units and links to the right pages. Review form Submit stays disabled until all sections are complete. The contact form blocks empty submissions in the browser and the API validates as well.
- Supabase production: `account_vote`, `my_karma`, `my_unit_reviews`, `my_saved_units`, `my_saved_resources`, `set_unit_saved`, `set_resource_saved`, `insert_student_review` and `insert_student_resource` exist and reject anonymous calls. `review_author_credits` (migration 8) and `guest_vote` (migration 9) are not applied yet.
- Google sign-in: Supabase reports Google enabled with sign-ups allowed. A PKCE authorize request (the same request the button makes) redirects 302 to accounts.google.com with redirect URI `https://lwqrebpvsqbyajuxzqxg.supabase.co/auth/v1/callback` and the email/profile scopes.
- **Incident:** while testing the live sign-in button, a vignette ad opened under the cursor and the test browser clicked through to an advertiser. That is one invalid click from an automated session. Michael can report it with AdSense's invalid-clicks form if he wants. Testing no longer clicks on the live site while ads run. The vignette guard above addresses the underlying UX problem.

### Open
- Apply migrations 7, 8 and 9 (staging first).
- Optional: set `VOTE_HASH_SALT` in Netlify (any long random string) so the vote hash doesn't depend on the service key.
- AdSense → Page exclusions: `ratemyunits.com/account/*` → "Remove all ads".

## 3 December (Claude, local commits, NOT pushed: one batched push later)

- **Production migrations 7–9 applied by Michael**, verified read-only: private review/resource columns are blocked from the public key, `review_author_credits` works, and guest voting is live (`GET /api/reviews/vote` returns 200 for guests).
- **Resend:** `RESEND_CONTACT_API_KEY` added in Netlify (a new key) and redeployed. `/api/send-review-copy` now passes the key check. No real email has been sent yet.
- **Test reviews:** two `[TEST]` ELEC2104 reviews were submitted through the real form (localhost on production data) and are pending: `c083dbd5…` (RMU Test, named) and `f4eaa0ec…` (Anonymous Student). Michael will delete them. `a4262768…` (the old QA review) is still pending.
- **Moderation SQL** saved in `supabase/admin/moderation.sql` (see pending, delete by ID or `[TEST]`, approve all / all except tests / by ID, approve resources).
- **Confirmation pages:** `/review-submitted` and `/resource-submitted` use a shared themed `SubmittedCard` (same content). The old fade-in could leave them nearly invisible.
- **Unit pages are server-rendered** (`page.tsx` server, `UnitPageClient.tsx` client). The HTML includes the overall rating, component ratings and the newest reviews. Unknown units return a real 404 (new themed `app/not-found.tsx`). One schema.org `Course` block with `aggregateRating` out of 10 (the layout's duplicate Course block was removed). `revalidate = 60`.
- **Smaller downloads:** university names moved to `lib/universities.ts`, so the header, account and home counters no longer import the 491-unit catalogue. The home unit count is passed from the server. Header search loads `lib/catalogue-search` with `import()` on focus or typing. Next's dev server preloads that chunk, so confirm on the live site with PageSpeed after the push.
- **Report button** on each review and on resource pages (`lib/report-link.ts`) opens `/contact?topic=report` with the unit, a direct link, the byline and an excerpt prefilled. The contact form and API know the "report" topic.
- **Score rounding (migration 10, not applied):** a database trigger outside this repo rounds `overall_rating` to the nearest 0.5 (76 of 85 reviews differ from the true average, e.g. 7.7 stored as 8.0). `20261203000100_exact_overall_rating.sql` adds a final `zz_exact_overall_rating` BEFORE trigger that stores the exact average to 3 decimals and recalculates existing rows. Tested in `npm run test:karma` against a simulated half-star trigger.
- **Migration 10 applied** by Michael (3 Dec). Verified: all 85 reviews now equal the exact average of their 12 ratings (0 mismatches), and scores show one decimal (e.g. 6.1, 7.7).
- **Home story sections:** themed SVG illustrations (`components/nightdesk/StoryArt.tsx`) replace the campus photos in the file-sharing and reviews sections. Campus discovery is removed, and two new sections are added: **Credits** (earn Credits from helpful votes, shown on your reviews) and **Share a review** (every review has its own link).

## Speed batch · 3 December (Claude)

- **University page:** `page.tsx` (server) sends only that university's degrees, majors and unit counts. `UniversityPageClient` fetches the unit list from `/api/catalogue/units?university=…` when the Units section comes within ~800px of the screen (`lib/use-catalogue-units.ts`). Bulk review and resource stats are fetched once after the units load (previously re-fetched on every search keystroke and every "Show more").
- **Degree page:** server sends the degree name, majors, unit count and `?major=`; the client fetches only that degree's units (`&degree=…`). Unknown universities and degrees return 404.
- **Review form, resources list, resource page, upload form:** server pages look up the single unit and return 404 if it's missing. The client components no longer import the 491-unit catalogue.
- `/api/catalogue/units` is cached (`max-age=3600, s-maxage=86400, stale-while-revalidate=604800`).
- **Removed:** `/test-analytics`, `/api/test`, `/api/verification/*` (unused email-code stubs), and unused v1 components Hero, FAQ, Carousel, GridDistortion, LogoAnimation, plus the old `degree/page_new.tsx`.
- **Still importing the catalogue in the browser** (low traffic): Statistics, Universities directory, Australia/NZ region pages, My reviews and My saves.

## Live speed check · 3 December, after push `9c873e2` (Claude)

- **Contact delivery test:** `POST https://ratemyunits.com/api/contact` (General feedback, subject "Contact form delivery test") returned `{"success":true}`. Michael to confirm it reached the team inbox.
- **PageSpeed mobile, home:** Performance 86 (was 84), FCP 1.1 s, LCP 3.0 s, TBT 190 ms (was 340 ms), CLS 0.002, Speed Index 6.0 s. Accessibility 100, Best Practices 81, SEO 100.
- **PageSpeed mobile, unit page (`/university/usyd/unit/buss1030`):** Performance 66, FCP 0.8 s, **LCP 9.8 s**, TBT 120 ms, Speed Index 8.4 s. The LCP element is the unit name, and the filmstrip is blank until the whole page arrives.
- **Cause:** server response time. `curl` measured 2.9–3.2 s TTFB on every request with `Cache-Control: private, no-store`. Dynamic routes without `generateStaticParams` are rendered on every request, so `revalidate = 60` was ignored, and each render makes several sequential Supabase lookups.
- **Fix (local, NOT pushed):** an empty `generateStaticParams()` on the university page, unit page, review form, resources list, resource detail and resource upload pages. The build now marks them ● (cached after the first visit) instead of ƒ. Local `next start`: first unit-page request 1.47 s, repeat 0.004 s (`x-nextjs-cache: HIT`). Unit data refreshes at most once a minute; unknown units and universities still return 404. The degree page stays dynamic because it reads `?major=` (no database calls, ~0.6 s TTFB live).

## Fixes and features batch · 3 December evening (Claude, local, NOT pushed)

**Bug: every university page showed UWA's units.** `/api/catalogue/units?university=usyd` returned UWA's 153 units (confirmed with curl on the live site: `cache-status: Netlify Edge; hit` for all three universities). Netlify's CDN cached the first response and ignored the query string, so the wrong units, names, review counts and links (for example a USYD PHYS1001 card showing UWA's unit) appeared everywhere, including degree pages. PHYS1001 is a real USYD unit (Physics 1 Regular); only its displayed data was wrong.
- Fix: the API is now `/api/catalogue/units/<university>[/<degree>]` (path, not query). Locally: usyd 218, uoa 120, uwa 153 units, each with only its own campus.
- Review stats used to be looked up by unit code alone. Codes are unique across the visible campuses (only 4 overlap with hidden UNSW), but stats are now looked up by university as well.
- Unrated units now sort after rated ones in both directions of "Highest rating".

**Stored statistics (migration 11, pending: apply in staging, then production).** `20261203000200_stored_statistics.sql` adds `unit_review_stats`, `unit_resource_stats` and `university_stats`, kept current by triggers on reviews (status/score/unit changes only, not votes) and resources. Public read-only, refresh functions private. Tested in `npm run test:karma` (backfill, approval, moving a review, deletion, resource categories, votes ignored, public can't write).
- `lib/site-stats.ts` reads them (one-row lookups) and falls back to live counting until the migration is applied, so the push is safe before the SQL.
- Home counters, Statistics, Universities directory, university pages and degree pages now get their numbers in the page HTML (cached, refreshed at most once a minute) instead of separate browser requests. The bulk stats endpoints were removed; the total/university endpoints remain and read the same data.
- Degree pages read `?major=` in the browser, so they're cached too.

**Saves:** overview with previews plus full `/account/saves/units` and `/account/saves/resources` pages, remove with Undo, university filter, category and "Saved N days ago". Guests see an example list and a sign-in button. Not yet exercised with a real signed-in account.

**Account page:** redesigned (logo cards for the main university, chips for up to three extra universities, Save only when something changed, Undo changes, inline confirmation, separate sign-out panel). Saving no longer re-subscribes to Auth, which used to flash the whole page to "Loading…" and rebuild the form. Header and My Uni update immediately.

**Resource appeal:** `ResourceAppeal` pop-up on a unit's resources page and single resource pages, at most once a day per browser: asks students to share a file, with "Not today, take me to the resource". Share links keep `data-google-vignette="false"`.

**Copy:** "Open by default" home section and two new About pillars (unit results should be public; free and volunteer-run). Credits described as mostly for fun, with leaderboards or giveaways possible later (account page, create-account page, home).

**Buttons:** the rounded gradient "Submit a Resource", "Access … Resources", "Write a Review" and "View Resource" buttons now use the site's 8px button style (`.unit-cta`, `.unit-cta-ghost`). A "Share a resource" button sits next to the unit code on resources pages.

**Header:** the search box is centred between the logo and the account buttons (max 640px).

**SEO:**
- Unit titles lead with the code: "BUSS1030 Student Reviews & Free Study Notes · Accounting for Decision Making (USYD)". Resources: "BUSS1030 Free Study Notes, Past Exams & Resources · …". Descriptions name the university in full.
- Review and share forms are `noindex`; single resources get their own title and canonical.
- The sitemap listed unit URLs by code, which 404'd for 9 UWA units (e.g. `ECON1101-UWA`) and didn't match the lowercase canonical for every USYD unit. It now uses the canonical lowercase id, skips hidden UNSW, and adds each unit's resources page (982 unit URLs).
- The unit layout's "ReviewNewsArticle" structured data was removed (the page isn't a news article); breadcrumbs remain and the Course rating block stays in page.tsx.
- University titles mention free study notes. Account pages are `noindex`.

**Checks:** `npm run build` passed (university, degree and unit routes cached ●; home, statistics and universities refresh every minute). `npm run test:karma` passed. Local production build on live data: correct units per campus, search, sort and `?major=` preselect work; Statistics shows 71/7/4 reviews and 2 resources; pop-up opens centred and "Not today" closes it; no console errors.

**Next:** Michael to apply migration 11 (staging, then production) and run `select * from university_stats;`. After the push, re-run PageSpeed on a unit page (it was 66 on mobile from a 3 s server response).

## Pushed b199578 · 3 December evening

- Pushed `27dab91` and `b199578` to `codex/night-desk-v2` and `main` with Michael's approval. Netlify was live within about 50 s.
- Live checks: `/api/catalogue/units/usyd|uoa|uwa` return 218/120/153 units, each only its own campus. Key pages return 200, unknown unit 404. Sitemap has 1,021 URLs including `unit/econ1101` (previously the 404 `ECON1101-UWA`). `/api/reviews/stats/total` = 82.
- Unit page served from Netlify's cache: TTFB 0.3 s on a hit (was 2.9–3.2 s every request). The first visit after each minute still renders on the server (~3 s while migration 11 is unapplied).
- **PageSpeed mobile, unit page (BUSS1030): 94** (was 66). FCP 0.9 s, LCP 0.9 s (was 9.8 s), TBT 140 ms, CLS 0.045, Speed Index 5.5 s.
- Still to do: Michael applies migration 11 (staging, then production); signed-in check of saves and account pages with a real account.

## Page audit and polish · 3 December night (Claude, local, NOT pushed)

- **Full page check** (local production build on live data, read-only): all 1,021 sitemap URLs return 200 with a title and exactly one `<h1>`, and every unit/resources title contains its unit code. The sitemap is 491 unit pages + 491 resources pages + 23 degrees + 3 universities + 13 fixed pages. All 491 unit pages show their own catalogue name. No degree list contains another university's units.
- **Degree membership unified:** the university page counted a unit for a degree if its faculty *or* a major matched; the degree page and API used majors only (UoA Arts & Education showed 16 vs 14, Engineering 43 vs 42). One helper, `unitsInDegree()` in `lib/units-data.ts`, now drives the counts, the degree page and `/api/catalogue/units/<uni>/<degree>`. 0 mismatches after the change.
- **Data gap (not a code bug):** UoA *Creative Arts & Industries* and *Medical & Health Sciences* have no units in the catalogue. Their pages now say so and link to "Tell us which units to add first".
- **Title sizes:** measured every page type at 1280px and 375px. Unit pages were inconsistent (unit page 30px desktop / 15.75px mobile, resources 54px, review form 36px / 17.5px). All unit-family pages now use 44px desktop / 26px mobile, with the unit name at 23px / 17px. Create-account matches the standard (58px max, 26px mobile). Other pages were already 56px / 26px.
- **Hero search:** the full catalogue search now sits in the home hero under the intro (suggestions tested). The header search is on every page (checked on 8 page types at both widths); it slides away with the header when scrolling down. Placeholder shortened to "Unit code, degree or university".
- **Unit cards:** stars 13→16px, scores 16px, labels/majors 14px, title up to 24px (smaller steps on mobile).
- `npm run build` passed.

## Votes, usernames and page polish · 3 December late night (Claude, local, NOT pushed)

**Current step:** changes built and checked on localhost (production build, read-only). Waiting for Michael's OK to push, and for migrations 12 and 13 to be applied.

### Why signed-in votes said "Your vote could not be saved"
- `account_vote()` and `guest_vote()` run with `search_path = ''`. Updating a review or resource also runs that table's triggers, and they inherit the empty path. A trigger from the original site that calls a helper without `public.` then fails, so the whole vote rolls back and the API returns 503. The PGlite test reproduces this with a legacy-style trigger.
- Fix: **migration 12** `20261203000300_vote_search_path.sql` sets both functions to `search_path = public, pg_temp`. Everything inside them is already schema-qualified, so nothing else changes.
- `lib/account-vote.ts` now logs the database code and message (no user data) when a vote fails, so the cause shows in the Netlify function log next time.
- A direct test vote against production was not run (writing to live data was blocked). Optional read-only check in the SQL editor: `select tgname, pg_get_triggerdef(oid) from pg_trigger where tgrelid in ('public.reviews'::regclass,'public.resources'::regclass) and not tgisinternal;`
- Vote buttons now show the words **Helpful** and **Not helpful** next to the thumbs, with the count after a divider.

### Usernames (migration 13 `20261203000400_username_changes.sql`)
- A username can change at most once every 14 days. The lock is a database trigger, so it holds whatever the browser sends; `username_changed_at` is set only by the trigger (students have no grant on it). Existing profiles count from their account creation date.
- When a username changes, the student's own **named** reviews switch to the new byline (ownership from `review_owners` only). Anonymous, guest and legacy reviews, including ones with a matching name, are never touched.
- `username_available(candidate)` (signed-in only) powers live green "available" / red "already taken" text while typing, on first setup and in the new **Username** panel on My account. Until migration 13 is applied the check stays silent and the panel says changes aren't switched on yet.
- `npm run test:karma` covers the lock, the server-set timestamp, availability (case-insensitive, own name free) and owned-bylines-only.

### Home
- Removed the "Reviewed by the RateMyUnits team" moderation note.
- "Open by default" now explains unit of study surveys: universities collect them every semester, keep the results internal, and the next cohort enrols without seeing them.
- Latest reviews and Shared study resources are taller fixed-height cards (380–600px) that scroll inside; an empty card keeps its space. Each now loads up to 14 items.

### University and degree pages
- Logo is much bigger (96–156px) on a rainbow ring with a gentle float (off for reduced motion). Stat tiles have coloured accents. Hero description text is smaller (14.5px, 13px on phones).
- Gap between Supported degrees and Units & reviews cut from ~140px to ~17px; empty (unfilled) ad slots now collapse.
- New themed show-more bar (`components/nightdesk/ShowMoreBar.tsx`): progress meter, "Showing 6 of 218 units", Show 6 more / Show all / Show less. Used on university and degree pages.
- Degree hero is compact (shorter cover, smaller logo, no placeholder description) and livelier: Most reviewed and Best rated unit cards, plus Units, Majors, Reviews and Resources tiles.
- Majors card scrolls inside (no show more/less), shows the count and the selected major with a Clear link.

### Forms and popup
- Share-a-resource form now uses the review form's look: progress nav (Verification, Byline, Details, Drive link/File, Agreement), numbered section cards that turn green when complete, themed inputs. Both forms' submit buttons use the accent colour.
- Resource appeal popup: the upload icon in "Share a resource" is now aligned with its text (any `.nd-primary` with an icon gets `align-items:center; gap:8px`).

### Checks
- `npm run test:karma` passed (all suites, including the two new ones). `npm run build` passed.
- Localhost production build: home feeds 599px tall with inner scroll; USYD logo 148px; description 14.5px; degrees→units gap 17px; Science degree majors list 168px visible of 280px; highlights MATH1061 (4 reviews) and MATH2921 (8.8/10); resource form has five numbered sections; vote buttons read "Helpful 10 · Not helpful 2".
- Not checked: the signed-in vote and username flows against a real database (need migrations 12 and 13 applied first).

### Next actions (Michael)
1. In the Supabase SQL editor, staging then production: apply migration 11 (if not yet), **12** and **13**, in order.
2. Sign in on the live site and vote on a review; it should save. Try changing your username (it will say when you can, based on your account date).
3. OK the push of the local commits.

## Bottom spacing on every page · 3 December late night (Claude, local, NOT pushed)
- **Cause (contact page and every short page):** the sticky sidebar was `100dvh` tall, so the content row was always at least a full window high and the footer landed a whole screen below short pages. Contact was 1578px tall with ~500px of blank space; account, saves, My reviews and the 404 page had the same problem.
- **Fix:** the sidebar no longer sizes the row (`contain:size`) and fills whatever height the page has (`max-height:100%`). Short pages now end with the footer at the bottom of the screen; contact fits in one screen (1175px window). Long pages keep the sticky sidebar exactly as before.
- **Stacked bottom padding** (page padding + card padding + card margin) varied from 39px to 149px. Every page now ends 28–44px below its last content; old `min-h-screen` wrappers no longer force full-screen heights.
- Scan of 26 page types on the local production build before and after. The only larger gaps left are ad slots (live ads; empty slots collapse) and very short pages (signed-out account, 404), where the footer sits at the bottom of the screen.

## Pushed 4dc8680 · 3 December late night
- Michael approved the push. `codex/night-desk-v2` and `main` moved b199578 → 4dc8680 (commits 3b7adc0, e47b18d, 903641e, 4dc8680). Netlify served the new home copy about 60s later.
- Read-only live checks: home, contact, USYD/UWA/UoA, Science degree, BUSS1030 unit and share form, account all 200; unknown page 404. Catalogue API still per university (218/153/120). Live CSS contains the sidebar fix, show-more bar, username check and vote labels. Second requests to university, degree and unit pages 0.35–0.57s (cached).
- **Still needed (Michael, Supabase SQL editor, staging then production):** migrations 11 (if not yet), 12 (vote fix) and 13 (usernames). Until 12 is applied signed-in votes can still fail; until 13 is applied the Username panel says changes aren't switched on yet.

## Migrations 11–13 applied, live checks, smaller explanation text · 3 December late night (Claude)
- Michael applied migrations 11, 12 and 13 (via `supabase/admin/apply-migrations-11-13.sql`, staging then production).
- **Live checks:** `university_stats` reads USYD 71, UoA 7, UWA 4 reviews and 2 resources (matches the baseline); 48 units hold the 82 reviews in `unit_review_stats`. `username_available` exists and refuses guests (signed-in only); `student_profiles` stays private.
- **Vote fix confirmed on production:** one guest Helpful vote on review 35fabae9… through the live API took likes 1 → 2 (HTTP 200), then removing it took them back to 1. Before migration 12 this path returned 503. Signed-in votes use the same fix; Michael to confirm by voting while signed in.
- **Smaller explanation text** (local, not pushed): Credits explanation 14px muted (the "leaderboards later" line 13px), account panel notes, saves empty states and university-picker hints 14px, page intros 15px, create-account page 14.5px, university/degree descriptions 14px, statistics and universities hints 14.5px; phones a step smaller. Review and resource content are unchanged.

## Full student walkthrough, theme sweep and spacing rhythm · 3 December night (Claude, local, NOT pushed)
- **Theme sweep:** leftover pre-redesign colours (blue/purple text and backgrounds, gradient cards and CTA buttons, slate panels, borders and inputs, Leaflet map controls, the yellow overall rating on unit pages) now use the theme variables (`--accent`, `--surface`, `--raised`, `--edge`, `--canvas`). Colour scan of 29 pages in dark 1280px, light 1280px and dark 390px: the only off-palette colours left are intentional (white text on photos, the green Verified chip, the PDF preview, decorative photo gradients).
- **Spacing rhythm:** header → first content is 33px on desktop and 16px on phones on every inner page; section gaps are 24px desktop / 16px phone; no stacked first-child margins. Exceptions by design: home and About cover images, the create-account card, the centred 404.
- **Fixes found while testing:** the resource appeal pop-up had been pinned to the top by the new first-child rule (now excluded, centred again); "Show less" after "Show all" now collapses to the first 6 and scrolls the list heading to just below the header (was 212 units and an off-screen jump).
- **Walkthrough on the local production build (read-only, production data):** search with keyboard, sidebar and theme toggles, phone icon rail, university sort/search/show more/less, degree major filter, unit page, resources and the once-a-day appeal, review and resource forms (progress and disabled submit, nothing submitted), contact topics, guest saves example, create-account Google button, 404 links. 51 internal links return 200; no horizontal overflow at 390px; no page errors on 10 main pages.
- `npm run build` passed.

## Pushed 4482110 · 3 December night
- Michael approved the push. `codex/night-desk-v2` and `main` moved 4dc8680 → 4482110 (commits dee68ae, 22bb81c, 4482110).
- Read-only live checks: home, explore, contact, USYD, BUSS1000 and account return 200; unknown page 404. Live CSS contains the spacing rhythm (`explore-body`, `guide-head p`) and the sidebar fix.
- **Still to do (Michael):** vote while signed in and try the Username panel on the live site; delete the test reviews and resource.

## Live ad review · 3 December night (Claude, read-only, no ad clicks)
- Built-in browser, no ad blocker, desktop 1440–1726px and phone 375px. Scrolling only.
- **Manual slots:** unit-page side rails fill (vertical, white). Multiplex fills on home (8 tiles, ~600px, white, low-quality clickbait advertisers) and at the end of unit pages. Display 1 (`2190904160`) mostly returns `unfill-optimized`: Google shows a white "Discover more" box of related searches (Tour Colleges, Enroll in Classes, education) rather than leaving it blank. Legacy `9606330226` fills on explore and university pages.
- **Auto/overlay formats:** desktop bottom anchor (728×90) covers the hero counters on load. On phones the anchor sits at the **top** and expands to about 317px (≈40% of the screen) over the header. A floating "Tour Colleges" bar sits bottom-right/bottom on every page, and intent links ("Enroll in Classes", "Tour Colleges") are inserted into the hero text, unit descriptions and footer. A vignette was triggered (`#google_vignette`) on phone.
- Not changed yet; options and settings are listed in the chat summary for Michael.

## About page: "The idea" · 3 December night (Claude, local, NOT pushed)
- Michael decided to leave all ads as Google places them (no ad changes).
- About: "The Origin" and "The Vision" are one section, **The idea**, with their text unchanged. A new paragraph after the origin explains that end-of-unit surveys stay private with the faculty, so each new cohort starts a unit without knowing what to expect. The "Unit results should be public" card below is unchanged.
- `npm run build` passed; checked on the local production build (four paragraphs, 14px apart).
- About headings ("The idea", Privacy & Legal, Get in Touch) now sit above their text, matching "Why RateMyUnits exists"; text uses the full width (951px at 1280px, was about two thirds).
- About cover: "About RateMyUnits" 16 → 20.5px (17px phone); "The purpose of RateMyUnits" 77 → 61px (34px phone), still two lines.
- Home "Share a review" phone illustration: the first message now reads "how are you prepping for ELEC2104 this sem?" (two lines) instead of "is ELEC2104 hard?".
- My account (/account) uses the full content width like My reviews and Contact (was an 800px centred column). No ad is placed in code on account pages; Google Auto ads may still add overlays.

## Save units from unit cards · 4 December (Claude, local, NOT pushed)
- **Signed-in students** see a bookmark corner on every unit card (university and degree pages). Filled = saved. Pressing it saves or removes the unit and shows a toast "BUSS1000 saved · View My saves" linking to `/account/saves/units`. Guests see no corner (they still have Save unit on the unit page, which leads to sign-in).
- One `my_saved_units()` call per page fills every card (`lib/saved-units.ts`); the unit page's Save unit button updates the same list.
- **No Supabase change needed:** `nightdesk_private.saved_units` (migration `20261201000400`, already live) keys saves by `student_id = auth.uid()`, the Supabase Auth user ID tied to the Google sign-in; `saved_resources` works the same way. The browser never sends a user ID, username or email, and the table is not readable directly.
- Checked on the local production build: signed-out cards unchanged (2 columns desktop, 1 on phones, no overflow); button placement and toast checked with injected markup. A real signed-in save is still to be tried on the live site.
- **Unit cards size to their own width** (container queries) instead of the window, so a narrow window or open sidebar no longer leaves big text in a squeezed card. Two columns only while each card gets 320px+, else one column. "Student experience" is now "Experience"; Academics and Experience always share a line (Overall on its own line on narrower cards, all three on one line from 520px). Review/resource counts 15px. Checked at 390/800/1000/1280/1600px on the science degree page: no overflow, every card keeps Academics and Experience on one line; card height at 800px window 284 → 217px.
