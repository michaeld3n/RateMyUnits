# RateMyUnits redesign baseline

30 November 2026 · GitHub main at `3484c9d` plus the existing uncommitted working tree · Netlify production at `ratemyunits.com`.

## Theme selection

Open the [theme gallery](../themeselectiondisposable/index.html) in a browser. Each design uses the existing logo and a photo from the campus collection. Try desktop and phone widths. Search for MKTG1001, open its unit card, then complete the short sample review. Browse Universities → University of Sydney to try the second pathway. The sample form keeps its input in browser memory and discards it on navigation.

| Demo | Design choice to evaluate |
| --- | --- |
| [Campus Folio](../themeselectiondisposable/folio/index.html) | A serif headline and a separate portrait keep the search readable. A ruled catalogue leaves space for long unit names. |
| [The Grove](../themeselectiondisposable/grove/index.html) | A shaded photograph anchors a large search box. Rounded cards and clear spacing carry through to the form. |
| [Noticeboard](../themeselectiondisposable/notice/index.html) | Blue and yellow surfaces, strong borders and a pinned photograph make the actions conspicuous. |
| [Night Desk](../themeselectiondisposable/desk/index.html) | A desktop sidebar keeps navigation in place. Compact unit rows become stacked entries on a phone. |
| [Campus Atlas](../themeselectiondisposable/atlas/index.html) | The home page leads with a panorama and university directory. Unit search is available alongside the heading. |

**How to carry one theme through the build.** Once a theme is selected, make its design system part of the repository. Record typography, semantic colours, spacing, borders, photo treatment, mobile layouts, focus indicators, error states and light/dark variants in a design guide. Implement those values once as CSS variables (“design tokens”). Have the homepage, directory, unit cards and review forms reuse shared controls and layouts. A short root `AGENTS.md` can direct future coding sessions to the approved guide, tokens and reference screens. The selected theme would supply the starting point for those files.

## Image audit

All 27 tracked public images, including five standalone SVGs, matched the bytes served by the live domain (SHA-256). All 13 entries in the campus background rotation exist. Gaps in the numbered filenames are expected because the rotation contains an explicit list.

Two image references returned **HTTP 404**. The working tree points social sharing metadata to `/og-image.png`, which is missing locally and on the live domain. The external Unsplash background on the Regions “Coming to YOU!” contact card also fails. For a later repair, make a social card from the existing brand assets and choose an existing campus photograph for the Regions card. Its destination is `/contact`.

External checks used GET, followed redirects and decoded the image bytes. The four university logos and three campus hero sources also passed through the live Next.js image optimiser at width 640. UNSW uses its logo as the hero fallback. The map check sampled one tile per style and parsed the country boundary dataset. Student uploads, private verification photos, Drive embeds and rotating third-party ad creatives depend on individual records and permissions. They are outside the static asset inventory.

### Local files

| File | Decoded live image | Role in the checkout |
| --- | --- | --- |
| [RMULogo.png](../../public/RMULogo.png) | PNG 500×500 | Available public asset. No literal reference found in the app source. |
| [RMULogoFinale.png](../../public/RMULogoFinale.png) | PNG 1563×1563 | Homepage brand mark and explicit favicon/touch icon |
| [RMULogoT.png](../../public/RMULogoT.png) | PNG 1563×1563 | Available public asset. No literal reference found in the app source. |
| [RMULogoTe.png](../../public/RMULogoTe.png) | PNG 1563×1563 | Available public asset. No literal reference found in the app source. |
| [apple-icon.png](../../public/apple-icon.png) | PNG 180×180 | Available public asset. No literal reference found in the app source. |
| [favicon.ico](../../public/favicon.ico) | PNG 32×32 | Default favicon URL. File contains PNG bytes. |
| [file.svg](../../public/file.svg) | SVG OK | Available public asset. No literal reference found in the app source. |
| [globe.svg](../../public/globe.svg) | SVG OK | Available public asset. No literal reference found in the app source. |
| [icon-192.png](../../public/icon-192.png) | PNG 192×192 | Available public asset. No literal reference found in the app source. |
| [icon-512.png](../../public/icon-512.png) | PNG 512×512 | Available public asset. No literal reference found in the app source. |
| [icon.png](../../public/icon.png) | PNG 32×32 | Available public asset. No literal reference found in the app source. |
| [images/universities/img-1.jpg](../../public/images/universities/img-1.jpg) | JPEG 1280×960 | Background rotation |
| [images/universities/img-11.jpg](../../public/images/universities/img-11.jpg) | JPEG 2880×1920 | Background rotation |
| [images/universities/img-12.jpg](../../public/images/universities/img-12.jpg) | JPEG 1200×800 | Background rotation |
| [images/universities/img-13.jpg](../../public/images/universities/img-13.jpg) | JPEG 1200×900 | Background rotation |
| [images/universities/img-14.jpg](../../public/images/universities/img-14.jpg) | JPEG 1400×802 | Background rotation |
| [images/universities/img-15.jpg](../../public/images/universities/img-15.jpg) | JPEG 2592×1944 | Background rotation |
| [images/universities/img-17.jpg](../../public/images/universities/img-17.jpg) | JPEG 1200×711 | Background rotation |
| [images/universities/img-2.jpg](../../public/images/universities/img-2.jpg) | JPEG 2250×1500 | Background rotation |
| [images/universities/img-4.jpg](../../public/images/universities/img-4.jpg) | JPEG 5472×3648 | Background rotation |
| [images/universities/img-5.jpg](../../public/images/universities/img-5.jpg) | JPEG 1920×1280 | Background rotation |
| [images/universities/img-7.jpg](../../public/images/universities/img-7.jpg) | JPEG 2880×1920 | Background rotation |
| [images/universities/img-8.jpg](../../public/images/universities/img-8.jpg) | JPEG 2000×699 | Background rotation |
| [images/universities/img-9.jpg](../../public/images/universities/img-9.jpg) | JPEG 2880×1495 | Background rotation |
| [next.svg](../../public/next.svg) | SVG OK | Available public asset. No literal reference found in the app source. |
| [vercel.svg](../../public/vercel.svg) | SVG OK | Available public asset. No literal reference found in the app source. |
| [window.svg](../../public/window.svg) | SVG OK | Available public asset. No literal reference found in the app source. |

### External images and map sources

Links retain the exact query parameters in the source. The map links open the sampled tile.

| Source | Used for | Direct check | Netlify image optimiser |
| --- | --- | --- | --- |
| [photo-1595434971780-79d5c20c5090](<https://images.unsplash.com/photo-1595434971780-79d5c20c5090?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064>) | Regions slideshow | JPEG 2064×1161 | — |
| [premium_photo-1733292027787-6463fb0f9925](<https://plus.unsplash.com/premium_photo-1733292027787-6463fb0f9925?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1548>) | Regions slideshow | JPEG 1548×1161 | — |
| [premium_photo-1733317231152-4018bb2ad04a](<https://plus.unsplash.com/premium_photo-1733317231152-4018bb2ad04a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1160 | — |
| [photo-1506973035872-a4ec16b8e8d9](<https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1160 | — |
| [photo-1546268060-2592ff93ee24](<https://images.unsplash.com/photo-1546268060-2592ff93ee24?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1160 | — |
| [premium_photo-1697730221799-f2aa87ab2c5d](<https://plus.unsplash.com/premium_photo-1697730221799-f2aa87ab2c5d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1548>) | Regions slideshow | JPEG 1548×1160 | — |
| [photo-1624138784614-87fd1b6528f8](<https://images.unsplash.com/photo-1624138784614-87fd1b6528f8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2066>) | Regions slideshow | JPEG 2066×1161 | — |
| [photo-1612953293239-4befdc359b72](<https://images.unsplash.com/photo-1612953293239-4befdc359b72?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1160 | — |
| [premium_photo-1697730252622-0e1cec87d8c4](<https://plus.unsplash.com/premium_photo-1697730252622-0e1cec87d8c4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1161 | — |
| [photo-1507699622108-4be3abd695ad](<https://images.unsplash.com/photo-1507699622108-4be3abd695ad?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1742>) | Regions slideshow | JPEG 1742×1161 | — |
| [photo-1547314283-befb6cc5cf29](<https://images.unsplash.com/photo-1547314283-befb6cc5cf29?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064>) | Regions slideshow | JPEG 2064×1161 | — |
| [photo-1595125990323-885cec5217ff](<https://images.unsplash.com/photo-1595125990323-885cec5217ff?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1160 | — |
| [premium_photo-1661963939186-973fd7a5c452](<https://plus.unsplash.com/premium_photo-1661963939186-973fd7a5c452?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1161 | — |
| [photo-1574791326400-feb1a7a4527b](<https://images.unsplash.com/photo-1574791326400-feb1a7a4527b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1742>) | Regions slideshow | JPEG 1742×1161 | — |
| [photo-1616894671635-e591fec8ef1e](<https://images.unsplash.com/photo-1616894671635-e591fec8ef1e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740>) | Regions slideshow | JPEG 1740×1160 | — |
| [photo-1613186656588-15bde9f1c493](<https://images.unsplash.com/photo-1613186656588-15bde9f1c493?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2064>) | Regions slideshow | JPEG 2064×1161 | — |
| [photo-1523050854058-8df90110c9f1](<https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.1.0&auto=format&fit=crop&q=80&w=1740>) | Regions contact card | HTTP 404 | — |
| [Sydney · www.caigeproject.org.au](<https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg>) | University logo | JPEG 600×600 | 200 JPEG |
| [Auckland · yt3.googleusercontent.com](<https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj>) | University logo | JPEG 900×900 | 200 JPEG |
| [UWA · coursera-university-assets.s3.amazonaws.com](<https://coursera-university-assets.s3.amazonaws.com/fa/e5fc20724e11e5bf36bff635f1f3bb/UWA-Full-Ver-CMYK3.png>) | University logo | PNG 468×468 | 200 PNG |
| [UNSW · yt3.googleusercontent.com](<https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj>) | University logo | JPEG 900×900 | 200 JPEG |
| [Sydney · images.unsplash.com](<https://images.unsplash.com/photo-1668720548027-5562c4374eb0?q=80&w=2236&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D>) | University hero | JPEG 2236×1161 | 200 AVIF |
| [Auckland · www.psbedu.paris](<https://www.psbedu.paris/sites/default/files/styles/1_80_1920x1065/public/2025-09/UoA%20-%20Clock%20Tower.jpg.webp?itok=Fys0m9IY>) | University hero | WEBP 1920×1065 | 200 WEBP |
| [UWA · www.assethub.uwa.edu.au](<https://www.assethub.uwa.edu.au/api/public/content/9e1796e52c1247739fbba90a2c51b771?v=d9afcfb7>) | University hero | WEBP 1776×568 | 200 WEBP |
| [Country polygons](<https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json>) | Map country boundaries | Map data OK | — |
| [dark_nolabels](<https://a.basemaps.cartocdn.com/dark_nolabels/2/3/2.png>) | Map tiles | PNG 256×256 | — |
| [light_nolabels](<https://a.basemaps.cartocdn.com/light_nolabels/2/3/2.png>) | Map tiles | PNG 256×256 | — |

### Graphics generated by code

The header, toggles, rating and voting controls, social icons and confirmation screens include inline SVG. Lucide and React Icons supply component-rendered vectors. Leaflet draws map overlays and bundles its own stylesheet and image dependencies. The animation components can generate canvas or WebGL graphics. These travel with the source or package dependencies. Preserve accessible names, hit areas, orientation and selected state when styling them.

- **Inline SVG** — [app/faq/page.tsx](../../app/faq/page.tsx), [app/resource-submitted/page.tsx](../../app/resource-submitted/page.tsx), [app/review-submitted/page.tsx](../../app/review-submitted/page.tsx), [app/universities/page.tsx](../../app/universities/page.tsx), [app/university/[university]/degree/[degreeSlug]/page.tsx](<../../app/university/[university]/degree/[degreeSlug]/page.tsx>), [app/university/[university]/page.tsx](<../../app/university/[university]/page.tsx>), [app/university/[university]/unit/[unit]/resources/page.tsx](<../../app/university/[university]/unit/[unit]/resources/page.tsx>), [app/university/[university]/unit/[unit]/resources/submit/page.tsx](<../../app/university/[university]/unit/[unit]/resources/submit/page.tsx>), [app/university/[university]/unit/[unit]/review/page.tsx](<../../app/university/[university]/unit/[unit]/review/page.tsx>), [app/work-with-us/page.tsx](../../app/work-with-us/page.tsx), [components/Footer.tsx](../../components/Footer.tsx), [components/Header.tsx](../../components/Header.tsx), [components/MobileNotification.tsx](../../components/MobileNotification.tsx).
- **Lucide imports** — [app/search/page.tsx](../../app/search/page.tsx), [components/Header.tsx](../../components/Header.tsx).
- **React Icons imports** — [components/Carousel.jsx](../../components/Carousel.jsx), [components/Carousel.tsx](<../components/Carousel.tsx>).

## Page inventory

These are Next.js page entry points, including direct-entry and confirmation screens. Route parameters, query strings, breadcrumbs, link destinations, back navigation and mobile actions belong to the baseline.

- `/about` — [app/about/page.tsx](../../app/about/page.tsx)
- `/contact` — [app/contact/page.tsx](../../app/contact/page.tsx)
- `/faq` — [app/faq/page.tsx](../../app/faq/page.tsx)
- `/guidelines` — [app/guidelines/page.tsx](../../app/guidelines/page.tsx)
- `/how-we-score` — [app/how-we-score/page.tsx](../../app/how-we-score/page.tsx)
- `/` — [app/page.tsx](../../app/page.tsx)
- `/privacy` — [app/privacy/page.tsx](../../app/privacy/page.tsx)
- `/region/australia` — [app/region/australia/page.tsx](../../app/region/australia/page.tsx)
- `/region/new-zealand` — [app/region/new-zealand/page.tsx](../../app/region/new-zealand/page.tsx)
- `/regions` — [app/regions/page.tsx](../../app/regions/page.tsx)
- `/resource-submitted` — [app/resource-submitted/page.tsx](../../app/resource-submitted/page.tsx)
- `/review-submitted` — [app/review-submitted/page.tsx](../../app/review-submitted/page.tsx)
- `/search` — [app/search/page.tsx](../../app/search/page.tsx)
- `/statistics` — [app/statistics/page.tsx](../../app/statistics/page.tsx)
- `/terms` — [app/terms/page.tsx](../../app/terms/page.tsx)
- `/test-analytics` — [app/test-analytics/page.tsx](<../app/test-analytics/page.tsx>)
- `/universities` — [app/universities/page.tsx](../../app/universities/page.tsx)
- `/university/[university]/degree/[degreeSlug]` — [app/university/[university]/degree/[degreeSlug]/page.tsx](<../../app/university/[university]/degree/[degreeSlug]/page.tsx>)
- `/university/[university]` — [app/university/[university]/page.tsx](<../../app/university/[university]/page.tsx>)
- `/university/[university]/unit/[unit]` — [app/university/[university]/unit/[unit]/page.tsx](<../../app/university/[university]/unit/[unit]/page.tsx>)
- `/university/[university]/unit/[unit]/resources/[id]` — [app/university/[university]/unit/[unit]/resources/[id]/page.tsx](<../../app/university/[university]/unit/[unit]/resources/[id]/page.tsx>)
- `/university/[university]/unit/[unit]/resources` — [app/university/[university]/unit/[unit]/resources/page.tsx](<../../app/university/[university]/unit/[unit]/resources/page.tsx>)
- `/university/[university]/unit/[unit]/resources/submit` — [app/university/[university]/unit/[unit]/resources/submit/page.tsx](<../../app/university/[university]/unit/[unit]/resources/submit/page.tsx>)
- `/university/[university]/unit/[unit]/review` — [app/university/[university]/unit/[unit]/review/page.tsx](<../../app/university/[university]/unit/[unit]/review/page.tsx>)
- `/work-with-us` — [app/work-with-us/page.tsx](../../app/work-with-us/page.tsx)

## API inventory

The linked handler defines the request shape, validation, response fields and status codes. Preserve the existing client call sites, redirects and timing when restyling.

| Methods | Endpoint | Input or purpose |
| --- | --- | --- |
| POST, GET | [/api/analytics/track](../../app/api/analytics/track/route.ts) | Record pageUrl, pageTitle, referrer and userAgent. GET reads totals. |
| POST | [/api/contact](../../app/api/contact/route.ts) | name, email, subject, message, feedbackType |
| POST | [/api/likes/add](../../app/api/likes/add/route.ts) | reviewId |
| POST | [/api/likes/remove](../../app/api/likes/remove/route.ts) | reviewId |
| POST | [/api/resources/stats/bulk](<../app/api/resources/stats/bulk/route.ts>) | universitySlug and unitCodes |
| GET | [/api/resources/stats/total](../../app/api/resources/stats/total/route.ts) | Approved resource count |
| GET | [/api/resources/stats/university](../../app/api/resources/stats/university/route.ts) | Query slug |
| POST | [/api/resources/submit](../../app/api/resources/submit/route.ts) | File multipart or Drive JSON, detailed below |
| POST | [/api/resources/vote](../../app/api/resources/vote/route.ts) | resourceId and voteType |
| GET | [/api/reviews/[unitId]](<../../app/api/reviews/[unitId]/route.ts>) | Approved reviews for path unitId |
| POST | [/api/reviews/stats/bulk](<../app/api/reviews/stats/bulk/route.ts>) | unitCodes |
| GET | [/api/reviews/stats](../../app/api/reviews/stats/route.ts) | Query unitId |
| GET | [/api/reviews/stats/total](../../app/api/reviews/stats/total/route.ts) | Approved review count |
| GET | [/api/reviews/stats/university](../../app/api/reviews/stats/university/route.ts) | Query slug |
| POST | [/api/reviews/submit](../../app/api/reviews/submit/route.ts) | Review JSON, detailed below |
| POST | [/api/reviews/vote](../../app/api/reviews/vote/route.ts) | reviewId and voteType |
| POST | [/api/send-review-copy](../../app/api/send-review-copy/route.ts) | Optional Resend email copy |
| GET | [/api/test](<../app/api/test/route.ts>) | Diagnostic route |
| POST | [/api/verification/send-code](<../app/api/verification/send-code/route.ts>) | email, unitId and universitySlug |
| POST | [/api/verification/verify-code](<../app/api/verification/verify-code/route.ts>) | email and code |

### Data and interaction details

- **Catalogue and search.** Unit names, IDs, stored codes, display codes, degrees and majors come from the TypeScript catalogue. Keep university-specific codes where subjects share a display code. The public directory features Sydney, Auckland and Western Australia. Global search currently indexes Sydney, Auckland and UNSW. Keep that distinction visible in redesign comparisons.
- **Review submission.** JSON contains `unitId`, `unitCode`, `unitName`, `universitySlug`, `reviewCode`, `ratings`, `reviewText`, `studyTips`, optional `gradeReceived`, `semester`, numeric `year`, `verificationType`, optional base64 `photoFile`, `displayName` and `isAnonymous`. Keep the existing grade parsing, rounding, empty strings and omitted optional fields. Successful submission goes to `/review-submitted`.
- **Ratings.** Preserve `instructional_clarity`, `difficulty`, `workload`, `assessment_fairness`, `content_clarity`, `support_access`, `enjoyment`, `stress`, `value_for_effort`, `career_relevance`, `learning_value` and `satisfaction`. The client computes `overall` as their mean rounded to one decimal. The demo's single slider is a visual sample.
- **Email.** The owner reports that Resend works. Preserve contact delivery, the optional copy checkbox and the existing copy payload (recipient, review code, names, scores, review text, tips, semester, year, display name and timestamp). The contact handler and archived documentation contain a committed credential. Credential rotation and deployment configuration are separate maintenance work.
- **Resources.** Preserve `unitCode`, `universitySlug`, `title`, `description`, `resourceType`, `resourceCategory`, `submitterName` and `submitterEmail`. A file uses multipart FormData with `file` and the browser-generated boundary. A Drive link uses JSON with `content`. Keep file restrictions, approval, previews, sorting, paging, votes and the `/resource-submitted` redirect. Supabase holds records, Cloudflare R2 holds uploaded resources, and Supabase Storage handles review verification files.
- **Existing votes and counts.** The current checkout includes a local change to the review-vote handler introducing an IP-based duplicate check. Existing client code includes deferred vote delivery. Keep the current work intact and review that behavior separately before deploying it. Compare clicks per user action, network requests and stored count deltas in preview.
- **Analytics and preferences.** Preserve GA4 initial and subsequent page views, Umami, the first-party page-view endpoint and cookie controls. Keep the saved light/dark setting under `theme`, background preferences and mobile navigation. Compare event names, paths, query strings, titles, referrers and duplicate hits across the same journey.
- **Environment.** The application references `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `RESEND_API_KEY` and `CLOUDFLARE_R2_{ACCOUNT_ID,ACCESS_KEY_ID,SECRET_ACCESS_KEY,BUCKET_NAME,PUBLIC_URL}`. Private Netlify settings and live email delivery were outside this read-only pass. Treat the working handlers as the reference when older setup documents differ.

## Ad placement for a later decision

The root layout loads the AdSense script site-wide. The owner reports that Auto ads are enabled. The exact formats, exclusions and frequency live in the AdSense account. The code also renders one explicit responsive display slot, `9606330226`, on search, regions, universities, university detail and unit detail. The shared component reserves a 90px minimum height and collapses if it detects an ad blocker. [Layout](../../app/layout.tsx) · [Manual ad component](../../components/AdUnit.tsx) · [Publisher record](../../public/ads.txt)

A layout worth comparing in preview would put a clearly labelled slot after a group of search results or after the review list. Reserve its space before it loads. Keep review forms, file selection, rating controls and primary navigation clear of ads. Test small screens, empty results, blocked ads and unfilled slots. Compare layout shift, accidental taps, review completion and ad revenue against the current setup before changing account settings. All five demos run without ad or analytics scripts.

## Acceptance before production

Use the selected design to reskin the existing components. Capture the same journeys on the current site and a Netlify preview. Compare link targets, form validation, JSON keys and types, multipart parts, vote delivery, rating calculations, success/error states and analytics events. Exercise writes against isolated test data. Compare keyboard and touch navigation at narrow widths. Include light and dark modes, long unit names, missing images and empty reviews. Preserve live catalogue identifiers, Supabase records, R2 object keys, existing Netlify configuration and historical analytics.

The five local demos were exercised in Chrome at 1280px and 375px widths for search, directory navigation, unit detail and local form completion. Those checks apply to the disposable previews.
