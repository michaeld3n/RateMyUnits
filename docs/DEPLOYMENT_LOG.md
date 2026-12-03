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
3. Coordinate the six migrations with publication because the voting migration changes legacy write grants. Follow the order in [local account testing](LOCAL_ACCOUNT_TESTING.md).
4. On ratemyunits.com, open Sign in, complete Google consent, verify the return to the account page and sign out. Compare approved reviews and both original resources against the pre-release baseline.
5. Record the deploy ID, commit, migration result and browser test outcome here. If release checks fail, use the previous deploy and its matching grants. Preserve new submissions.

[Maintainer handoff and verified legacy counts](../CLAUDE.md)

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
