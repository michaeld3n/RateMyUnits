# RateMyUnits v2 site roadmap

**Snapshot · 1 December 2026.** Use this guide when changing v2 or preparing a Netlify preview. It describes the local implementation. Hosted authentication, database migrations and deployment have separate release checks. The earlier site architecture, asset inventory and current implementation checklist provide the history. [Original architecture](websitearchitecture.md) · [Asset and API baseline](REDESIGN_BASELINE.md) · [Karma and rollout checklist](KARMA_ROLLOUT.md)

## Navigation and page layout

The root layout supplies theme, campus backgrounds and account state. The header and route content share a grid with the sidebar. The footer spans the full grid. The header slides out on downward scrolling and returns on upward scrolling or keyboard focus. Its toggle opens a sidebar over the homepage without resizing the hero. Other pages start with a visible sidebar (an icon rail on phones) and expand the reading area as it closes. The browser remembers that preference separately from the homepage overlay. The public navigation links to Home, Explore and About. The U logo links home from the top left of the header. Everyone sees My Uni, My reviews, My saves and My account in the sidebar. Guest clicks open the account creation page with their destination preserved. The homepage drawer covers the header and hero and closes via the header toggle, Escape or the backdrop. Instagram is on the left. The Statistics destination is in the footer. [Layout](../../app/layout.tsx) · [Header](../../components/Header.tsx) · [Footer](../../components/Footer.tsx) · [Theme and responsive styles](../../app/nightdesk.css)

| Destination | What visitors see and where they can go |
| --- | --- |
| `/` | A full-viewport campus slideshow, campus exploration and a smooth-scroll link to student activity that respects reduced motion. Four counters cover visible universities, units, approved reviews and shared resources. Below them are recent activity and illustrated sections for writing reviews, sharing study resources for free and finding a campus. |
| `/explore` | University cards first, then catalogue search and an AU/NZ map. Campus names, markers and accessible links lead to university pages. |
| `/explore?view=universities`, `/universities` | Searchable directory. Each campus card combines a photograph, a university logo, location and catalogue/activity figures. The existing direct directory URL works. |
| `/explore?view=regions`, `/regions` | Australia and New Zealand lead to `/region/australia` and `/region/new-zealand`. Each region links to participating campuses. |
| `/search?q=…` | Results are grouped into universities, degrees, majors and units. A major opens its parent degree with the major selected. Search suggestions overlay the page. Arrow keys, Enter and Escape support keyboard use. |
| `/university/[university]` | Campus identity, social links, degree cards, catalogue totals and a searchable, sortable list with ratings on individual units. My Uni points here after a student selects their university. |
| `/university/[university]/degree/[degreeSlug]` | The degree’s majors and units. Links can preselect a major through the query string. Unit cards open the corresponding unit. |
| `/university/[university]/unit/[unit]` | Breadcrumbs, unit identity, resource and review entry points, approved review totals, average, academic and student-experience dimensions, sorting and review cards. |
| Unit path + `/review` | Guest or signed-in review form. Success goes to `/review-submitted`. Moderation determines when the review becomes public. |
| Unit path + `/resources` | The unit’s approved study resources, category controls, sorting, resource links and the submission entry point. |
| Unit path + `/resources/[id]` | The resource’s title, category, byline, description, available preview, file/download or Drive link, and helpfulness votes. |
| Unit path + `/resources/submit` | Submit a file or Drive link with unit, category, title, byline, optional description/email and guidelines acknowledgement. Success goes to `/resource-submitted`. |
| `/account/create`, `/account`, `/account/reviews`, `/account/saves` | Google registration and sign-in, a Credits explainer, username, one editable university, sign-out, a private Credits breakdown, Member since date, saved units and saved resource links and the owner’s reviews. My reviews links back to the unit and displays moderation status. |
| `/statistics` | Catalogue and approved activity totals, with a breakdown by visible university. |
| `/about`, `/how-we-score`, `/faq` | Project background and the 1 December redesign note at `/about#patch-notes`, scoring explanation and common questions. |
| `/contact`, `/work-with-us` | Contact form and participation opportunities. The footer’s Contact the team link opens the dedicated contact page. |
| `/guidelines`, `/privacy`, `/terms` | Moderation rules, data handling and terms. Privacy and Terms include linked contents. |
| `/robots.txt`, `/sitemap.xml`, `/test-analytics` | Crawler metadata and a diagnostic page. |

## Cards and data

- **Hero.** The carousel uses the 13 original JPEGs, supports previous, next and pause, and respects reduced motion. Catalogue counts come from the local directory. Review and resource totals use their existing HTTP endpoints. [Hero](../../components/nightdesk/HomeBanner.tsx) · [Counters](../../components/nightdesk/LiveTotals.tsx)
- **Home activity.** Up to eight approved reviews and six approved resources are read for the visible campuses. The two lists scroll inside their panels. Review cards show unit, campus, ten star outlines with colour filling only the awarded portion, a numeric score, available text and the chosen byline. Clicking opens the review anchor. Resource cards show title, category and unit and link to the approved detail page. Free hosting and review instructions sit below the feed. [Feed](../../components/nightdesk/HomeFeed.tsx) · [Contribution panels](../../components/nightdesk/HomeContributions.tsx)
- **Campus, degree and major cards.** Visible campuses are Sydney, Western Australia and Auckland. UNSW remains in the source data for future use. Directory photos and logos are local. The map uses local country outlines. Degree and major selection use catalogue slugs, including existing disambiguated unit codes. [Catalogue](../../lib/units-data.ts) · [Search](../../lib/catalogue-search.ts) · [Campus cards](../../components/nightdesk/Catalogue.tsx)
- **Unit and review cards.** Unit cards preserve the code, faculty, name, major labels, review/resource counts and rating dimensions. Displayed ratings convert the five-point stored mean to ten points. Eight out of ten fills eight stars in the existing red–yellow–green scale. Empty ratings have a distinct empty state. On the unit page, review cards support helpfulness votes and sharing; `#review-<uuid>` can open an approved older or ratings-only entry directly. [Unit card](../../components/UnitCard.tsx) · [Shared stars](../../components/nightdesk/ScoreStars.tsx) · [Unit page](<../../app/university/[university]/unit/[unit]/page.tsx>)
- **Resource cards.** The existing file and Drive types retain their previews, attribution, category, votes and direct URLs. A student can host a file free of charge. Accepted file types and the 20 MB limit are enforced by the upload handler. R2 stores file bytes. Supabase stores the resource metadata and moderation state. [Resource list](<../../app/university/[university]/unit/[unit]/resources/page.tsx>) · [Upload handler](../../app/api/resources/submit/route.ts)
- **Account and Credits.** Google authentication uses Supabase Auth. The account owns a case-insensitive unique handle and one campus. A public anonymous byline is compatible with private ownership. My account displays review Credits (+1/−0.5 per helpful/unhelpful vote), resource Credits (+2/−1) and their total. Guest and historical unowned posts carry no personal credit. [Account](../../app/account/page.tsx) · [Karma rules and tests](KARMA_ROLLOUT.md)

## Submission and voting contracts

| Entry point | Contract and result |
| --- | --- |
| `POST /api/reviews/submit` | Existing JSON includes unit identifiers, 12 ratings, study period, review text, optional tips/grade, byline, optional verification photo and review code. The server recomputes the stored mean and writes a pending row. No bearer header is required for a guest. A supplied bearer token must verify. A signed-in submission and its private owner link commit together. Response includes review ID, review code and photo status. |
| `GET /api/reviews/[unitId]` and `GET /api/reviews/stats?unitId=…` | Existing public read routes. The interactive unit page also reads approved reviews and dimensions through `lib/supabase.ts`. |
| `POST /api/reviews/stats/bulk`, `GET /api/reviews/stats/university?slug=…`, `GET /api/reviews/stats/total` | Counts and averages for catalogue cards, campus pages, statistics and Home. |
| `POST /api/resources/submit` | Multipart sends the file and metadata. JSON sends a Drive link and metadata. Guest submissions use the existing insert. Signed-in submissions link the resource and verified owner in a database transaction. Success returns the resource ID with HTTP 201. |
| `POST /api/resources/stats/bulk`, `GET /api/resources/stats/university?slug=…`, `GET /api/resources/stats/total` | Public resource counts for catalogue and campus views. List/detail components also query approved resources. |
| `GET/POST /api/reviews/vote`, `GET/POST /api/resources/vote` | GET reads the caller’s choice and current totals. POST accepts the original target ID and vote type. Voting requires a bearer token. The database serialises changes per target. One account can have one current choice per item. |
| `POST /api/likes/add`, `POST /api/likes/remove` | Older review-like endpoints use the same account vote ledger. Removal undoes the caller’s own like. |
| `POST /api/verification/send-code`, `POST /api/verification/verify-code` | Existing email-code endpoints. Review photo verification uses the Supabase verification bucket, separately from public study files. |
| `POST /api/send-review-copy`, `POST /api/contact` | Resend sends an optional review copy and contact messages respectively. The form on `/contact` submits to the existing contact endpoint. |
| `GET/POST /api/analytics/track`, `GET /api/test` | Existing analytics storage/summary and diagnostic handlers. The shared layout also loads configured analytics and advertising integrations. |

## Operations and release

Netlify hosts the Next.js application. Keep the environment values in the deploy context. Public configuration includes the Supabase URL/anon key, site URL and GA measurement ID. Server-only configuration includes the Supabase service role, Resend keys and Cloudflare R2 credentials/bucket settings. The R2 public URL forms file links. Manual ad placements and AdSense automatic placements have separate controls. [Deployment and environment notes](<../2026-12-01 Today log.md>) · [Asset and ad inventory](REDESIGN_BASELINE.md)

Run `npm run build` and `npm run test:karma` in the v2 checkout. Use staging Supabase, R2 and Resend settings for write tests. Test a guest review, an anonymous signed-in review, file and Drive uploads, approval, vote changes and account isolation before enabling the new account features on Netlify. Existing reviewed content and the two hosted files keep their public URLs. [Release checklist](KARMA_ROLLOUT.md)

### Saving study resources

The unit and resource detail pages let a signed-in student save or remove each item. My saves has separate lists for units and approved resources. The earlier `/account/saved-resources` URL redirects there. Enabling this in a hosted environment requires the [saved-resources migration](../../supabase/migrations/20261201000200_saved_resources.sql) and the [unit bookmark migration](../../supabase/migrations/20261201000400_saved_units.sql) after the account migrations. Saves have no effect on Credits. The existing `my_karma` RPC supplies the Credits total. See the [local account testing guide](LOCAL_ACCOUNT_TESTING.md) for the full migration order and Google sign-in setup.
