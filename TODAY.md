# RateMyUnits v2 · 30 November 2026

- [x] Create a sibling checkout including uncommitted source and ignored local environment configuration.
- [x] Apply the Night Desk shell, mobile navigation and theme across existing routes.
- [x] Build Home at / and a university-first Explore hub with campus imagery, directory and regions tabs and the interactive map.
- [x] Link URL-based catalogue searches to university, degree, major and unit pages.
- [x] Add a site-wide footer with the live contact form and existing support links.
- [x] Add Google sign-in, unique handles, one editable university, My Uni and private My Reviews.
- [x] Gate review submission server-side while retaining ratings, verification, moderation and legacy records.
- [x] Verify production build, mobile navigation, route compatibility and live read APIs.
- [ ] Activate and validate account schema and OAuth redirects in a staging project, then test real authenticated writes, email and uploads.
- [ ] Review the Netlify release and AdSense account settings before production rollout.

## Home, navigation and votes

- [x] Restore the four homepage figures (universities, units, approved reviews and shared resources). Surface recent reviews and published resources with direct links to their unit or file detail page.
- [x] Add shareable links to individual approved reviews, including ratings-only entries and older reviews outside the initial list.
- [x] Move Explore, Statistics and About into Browse. Show personal navigation for signed-in students. Use a brief desktop entrance on Home and immediate access for keyboard focus, reduced motion and mobile.
- [x] Move the directory and region browser inside Explore, retain their existing URLs, frame Australia and New Zealand in the map and add keyboard-accessible campus links.
- [x] Use the three visible campuses in search, campus photography, directory, totals, statistics, profile choices and sitemap. Preserve the stored UNSW catalogue for later.
- [x] Make catalogue suggestions a keyboard-navigable overlay. Group footer links and add a contact button and Instagram link on the left. Restyle all footer destinations and add linked contents to the policy pages.
- [x] Replace deferred IP votes with immediate account votes on reviews and resources. Duplicate requests are idempotent, switching choices moves one vote, and existing counts carry forward.
- [ ] Apply [the votes migration](supabase/migrations/20261130000100_account_votes.sql) alongside the account migration in staging. Verify two real sessions and test the Netlify preview before promoting it.
- [ ] Before launch, reconcile the original About page’s “ZERO personal information” statement with Google sign-in. The footer-page copy was retained as requested.

## Configuration and release checks

The original project is the sibling folder **RateMyUnits**. This checkout uses branch `codex/night-desk-v2` and the copied local environment. Local preview requests reach the configured hosted Supabase, Resend and R2 services. Use independent staging values for write tests.

1. Apply the pending migrations in the [local account testing guide](docs/LOCAL_ACCOUNT_TESTING.md). Start with [the accounts migration](supabase/migrations/20261130_night_desk_accounts.sql). It adds owner-only profiles and a private ownership table. New reviews and their ownership links commit together. Legacy reviews keep their original IDs, names, votes, verification and moderation status. Review the existing project's grants, triggers, review-code column and voting dependencies before a production migration.
2. In Google Cloud create a Web OAuth client. Add the app origin and register the exact callback URL shown by the Supabase Google provider. Store the client ID and secret in **Supabase Authentication → Providers → Google**. In Supabase URL configuration allow the frontend callback, e.g. `http://127.0.0.1:4317/account` locally and the staging site's `/account` on Netlify. The client uses PKCE and a separate student session. [Supabase Google sign-in guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
3. Set Netlify's environment for each deploy context. The application needs the original Supabase, R2, analytics and site URL variables. Keep the Supabase service role server-side. Contact delivery uses `RESEND_CONTACT_API_KEY` with `RESEND_API_KEY` as a fallback. The local copy preserves the existing contact credential in ignored environment configuration. Set its replacement in Netlify and rotate the credential previously committed in v1. Review-copy email uses `RESEND_API_KEY`.
4. Verify two real Google accounts in staging. Check first login, handle collisions, changing university, signed and anonymous bylines, pending and approved reviews, sign-out and cross-account isolation. Test votes, contact delivery, optional review-copy delivery and both R2 uploads and Drive links with staging data.
5. Keep the manual AdSense placements and publisher ID while evaluating the new layout. Auto ads, frequency and exclusions are dashboard settings. Preview disabling automatic insertion on review, resource-submission and account routes and compare with reserved display slots. Confirm production domain, Netlify publish branch and deployment before release.

## Verification record

- The configured Supabase Auth settings reported Google disabled. Its Data API reported that student_profiles is absent. The migration was tested in a disposable PostgreSQL runtime with a representative schema. Tests covered legacy row preservation, a case-insensitive handle collision, owner-only profiles, blocked anonymous/direct posting, service-only insertion and private history for anonymous reviews.
- The production build and TypeScript check passed. Local read-only smoke tests returned 200 for Home, Explore, search, university directory, degree/major, unit, resource, region, contact, account, review and social-preview image routes. The two live aggregate endpoints returned 82 approved reviews and 2 approved resources during verification. An unauthenticated review POST returned 401.
- Chrome checks at 1366px and 375px covered campus photography, university-first ordering, responsive navigation, the footer form, major search deep links and the signed-out review gate. Real email delivery, account creation and production data writes are reserved for the staging pass.
- The revised Home and Explore passed Chrome checks at 1366px and 375px. Checks covered the eight-review feed, the two live uploaded resource detail pages, overlay bounds during typing, header results, a ratings-only review deep link, three interactive map markers and footer destinations. The public counters returned 82 approved reviews and 2 approved resources.
- A local PostgreSQL test started with existing counts and two independent accounts. Duplicate upvotes, switching sides, legacy like removal, private ledger access, guest denial and unapproved targets all passed. The four original vote POST URLs returned 401 for a guest. The upload API has no changes in the v2 diff.
- The source checkout and GitHub HEAD matched at commit `3484c9d` during this pass. The redesign is local to the v2 checkout.

## 1 December 2026 · Home and university browsing

- [x] Restore the original 13-photo homepage rotation. The original JPEG files match v1 byte for byte. The AU/NZ directory retains its campus-specific photos. The hero loads the current, incoming and preceding slides, and includes previous, next and pause controls.
- [x] Make Home fill the first viewport with the four animated totals. Keep the Statistics destination in the footer. Place recent reviews and resources in compact, independently scrollable panels below the hero.
- [x] Replace the timed sidebar entrance with an animated left-edge navigation drawer on Home. Support touch and keyboard opening. Keep navigation visible on other routes, using an icon rail on phones.
- [x] Widen header search, remove the duplicate wordmark and provide a visible hover state for the theme switch.
- [x] Put university logos over campus photographs. Present campus and unit averages with coloured stars and ten-point scores while preserving the five-point API data. The campus score weights each unit average by its approved review count.
- [x] Align the university, unit, review and resource breadcrumbs with the page content.
- Verification passed with a production build and Chrome at 1440px and 390px. Browser checks covered all four counter values, the photo controls, reduced motion, hover and keyboard navigation, the fixed-height review list, all three logo positions, ten-point scores and the MGMT1135 breadcrumb.

## Guest reviews, karma and the site roadmap

The current policy allows guest review writing. Earlier login-gate checklist entries document a previous iteration. Voting still requires an account. See the [v2 site roadmap](docs/V2_SITE_ROADMAP.md) for current routes and cards, and the [karma checklist](docs/KARMA_ROLLOUT.md) for the data model, tests and remaining staging work.

The production build and karma regression check passed. Isolated handler tests covered guest and signed-in review, file and Drive submissions, response IDs, five-point storage and invalid credentials. Chrome checks at 1440px and 390px covered guest byline editing, the promotional sections, ten-star feed ratings, the header scrolling away and full-width footer placement. Hosted write and email tests remain in the staging checklist.

## 1 December 2026 · Homepage, navigation and contact update

- [x] Give Latest reviews a smooth anchor transition with reduced-motion support. Show ten individual star outlines with the awarded score in colour.
- [x] Introduce student reviews, free study-resource hosting and campus discovery in separate photographic sections.
- [x] Start each route with the sidebar visible for new visitors. Remember each visitor’s collapse setting.
- [x] Balance footer link columns and point Contact the team to `/contact`.
- [x] Reformat About, retain its original copy apart from the requested heading change and add a dated redesign note.
- [x] Remove the campus-wide average. Individual unit scores still use the existing rating data.
- [x] Check the homepage, sidebar, About text, contact submission and university presentation in Chrome at desktop and phone widths. The contact handler returned success after Resend accepted a message to its delivery simulator using the configured key.

## 1 December 2026 · Personal navigation and Credits

- [x] Move the U home link to the header. Extend the homepage drawer over the header and hero.
- [x] Show personal navigation to guests and signed-in students. Send guests to `/account/create` and preserve the destination through Google sign-in and profile setup.
- [x] Rename the student-facing score to Credits and explain the review and resource weights at registration.
- [x] Add account-private saved resources, including save and remove on a resource page and a personal reading list.
- [ ] Enable Google in the hosted Supabase project, apply the account and bookmark migrations in staging, and run a real sign-in before release.

## My saves and membership

- [x] Keep guest posting open for reviews and resources. Explain team approval and optional student verification on the homepage.
- [x] Show the authenticated account's registration date, username, campus and Credits on My account.
- [x] Save units and individual approved resources under My saves. The previous saved-resources URL redirects there.
- [ ] Apply the six pending migrations as applicable and test Google accounts in staging using the [setup guide](docs/LOCAL_ACCOUNT_TESTING.md).
