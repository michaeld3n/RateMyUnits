# RateMyUnits — Announcements & Changelog

> Historical record of all updates, features, and patch notes. Previously hosted at `/announcements`.

---

## 31 May 2026 — Resources Feature Launch, UI Overhaul & Admin Removal

**Type:** Major Update | **Badge:** Major

### Resources System — Full Launch

The single biggest feature added to RateMyUnits since launch. Students can now upload and browse free study resources directly on unit pages.

**What's included:**

- **Resources List Page** (`/university/[uni]/unit/[unit]/resources`): Each unit now has a dedicated resources tab. Resources are filterable by category (Assignments, Exams, Quizzes, Practicals, General Notes) and sortable by likes or date. Pagination shows 5 resources at a time with a "Show more (N remaining)" button to avoid loading dozens of heavy PDF iframes at once.

- **Resource Detail Page** (`/university/[uni]/unit/[unit]/resources/[id]`): A full-page view for each resource. Shows a native PDF preview (full-width iframe at 500px height, `view=FitH`), breadcrumb navigation (Universities / University Name / UNIT_CODE / Resources / Category), and like/dislike voting.

- **Submit a Resource** (`/university/[uni]/unit/[unit]/resources/submit`): Students can submit:
  - **File uploads**: PDF, Word (.docx/.doc), PowerPoint (.pptx/.ppt), Excel (.xlsx/.xls), or images (JPEG, PNG). Max 20MB. Files are stored in Cloudflare R2 (`ratemyunits-resources` bucket).
  - **Google Drive links**: Paste a Drive URL and it gets stored directly.
  - Fields: Title, Description (optional), Category, Name (optional, defaults to Anonymous Student), Email (optional).
  - On success, redirects to `/resource-submitted` thank-you page.

- **Resource submission API** (`/api/resources/submit`): Server-side route using the Supabase service role key to bypass RLS. Handles both `multipart/form-data` (file uploads) and `application/json` (Google Drive). Validates MIME types and file size server-side.

- **Voting API** (`/api/resources/vote`): Increments like/dislike count on resources. Same pattern as review voting.

- **Resource stats APIs**:
  - `/api/resources/stats/bulk`: Resource counts for multiple units at once (used on university pages).
  - `/api/resources/stats/university`: Resource stats aggregated by university.
  - `/api/resources/stats/total`: Total count of approved resources site-wide (new, added today for the hero stats card).

- **Moderation**: Resources are approved via the Supabase dashboard (set `is_approved = true`). They are not visible publicly until approved.

- **PDF Preview on list page**: Uses a CSS transform-scale trick. Container is 670×300px; the iframe is rendered at 357% width and 1072px height, then scaled to 0.28 — `357% × 0.28 ≈ 100%` of container width. This shows the top of the first page without the browser's PDF toolbar.

---

### Hero Section Overhaul

- **Logo animation removed**: The GSAP-powered intro animation that played on every page load has been permanently disabled. The hero now shows the final static state immediately (logo on left, "RateMyUnits.com" on right). This improves perceived load time significantly.

- **Units / University toggle redesigned**: The pill-shaped toggle with a blue-to-indigo gradient and glow effect has been replaced with a clean rectangular toggle (`rounded-lg`/`rounded-md`), single solid `bg-blue-600` active color, no glow, no gradient. Container uses `overflow-hidden` so the active indicator never bleeds outside. Buttons are evenly split 50/50 using `flex-1` in a fixed-width container (`w-64 md:w-72`).

- **Resources Shared stat card added**: The hero stats row previously showed 3 cards (Universities, Units Covered, Student Reviews). A 4th card — **📂 Resources Shared** — has been added on the right. The grid is now `grid-cols-2 md:grid-cols-4` (2×2 on mobile, 4-in-a-row on desktop). Container widened from `max-w-3xl` to `max-w-4xl`. The count is fetched live from `/api/resources/stats/total`.

- **Logo position**: Added negative margin (`-mt-6 md:-mt-10 lg:-mt-16`) to the main heading block to shift the logo group slightly upward within the centered layout, without changing overall hero dimensions.

---

### Home Page — "New Feature! Resources" Section

Added a new marketing section on the home page (`IntroSection.tsx`) directly below the existing "How it works" block:

- **Heading**: "New Feature! Free Study Resources, Shared by Students"
- **Subtitle**: "Access past papers, lecture notes, cheat sheets and more. All uploaded by students, and completely free."
- **Three feature cards** (matching the How it works card style):
  1. 📂 **Browse for free** — "Past exams, assignment guides, lecture notes, practicals; there's no paywall and no signup required."
  2. 📤 **Upload your own** — "Help future students by sharing your notes or resources after you've finished a unit."
  3. ⭐ **Community rated** — "Helpful votes surface the best resources to the top, so you always find quality first."
- **Browse Resources CTA** in emerald green.
- **Distinct background shade**: `bg-slate-800/60` (dark) / `bg-slate-100` (light), extending full-width with `-mx` negative margins.
- Outer wrapper changed from `py-` to `pt-` to eliminate the extra shaded strip below the section.

---

### Admin System — Fully Removed

The entire admin dashboard has been deleted from the codebase:

- Deleted: `app/admin/page.tsx`, `app/admin/sync-units/page.tsx`
- Deleted: `app/api/admin/auth/route.ts`, `app/api/admin/auto-sync-unit/route.ts`, `app/api/admin/check-duplicates/route.ts`, `app/api/admin/count-units/route.ts`, `app/api/admin/debug-units/route.ts`, `app/api/admin/reviews/approve/route.ts`, `app/api/admin/reviews/pending/route.ts`, `app/api/admin/reviews/reject/route.ts`, `app/api/admin/sync-units/route.ts`, `app/api/admin/test-connection/route.ts`
- Removed `ADMIN_PASSWORD` and `NEXT_PUBLIC_ADMIN_PASSWORD` environment variables from documentation.
- Review and resource moderation is now done directly via the Supabase dashboard.
- `websitearchitecture.md` updated to remove all admin references.

---

### Em Dash Cleanup

All em dashes (`—`) in user-facing text replaced with contextually appropriate punctuation (commas, semicolons, colons) across: `IntroSection.tsx`, `GuidelinesBanner.tsx`, `FAQ.tsx`, `app/university/[university]/page.tsx`, `app/university/[university]/unit/[unit]/review/page.tsx`.

---

### Work With Us — Hidden

The Work With Us page (`app/work-with-us/`) has been removed from all navigation (header desktop nav, header mobile menu, footer). The page code is retained but not linked.

---

### Architecture Documentation (`websitearchitecture.md`)

Created a comprehensive developer handoff document covering: tech stack, project structure, unit data system, theming, reviews system, resources system, all API routes, verification system, environment variables, deployment, analytics, and known limitations.

---

## 10 Jan 2026 — Back from Vacation - Mobile Refinements & About Page Updates

**Type:** Update | **Badge:** Updated

Happy New Year. Just got back from vacation and resumed work on improving the site.

**What's New:**

- **Region Pages Mobile Optimization**: The Australia and New Zealand region pages are now ultra-compact for mobile. Everything you see on desktop is now miniaturized to fit perfectly on your phone - 3-column grids, tiny university cards, the whole package. It's dense but readable.

- **About Page Vision Update**: Rewrote "The Vision" section to better explain why RateMyUnits is different. Focused on our 12 comprehensive rating components and the fact that we review units, not lecturers. This distinction matters for understanding your actual study experience.

- **Button & Text Centering**: Fixed a bunch of small alignment issues on the region pages. All those "View Units" and "Suggest a University" buttons now have properly centered text.

Uni 2026 starts soon and we will begin a marketing push very soon. Ads have now launched but is fully managed by google adsense (crawler bot placement) as of now. Will plan better ad placement and restrict the amount of them soon. Our main aim now is to increase the natural traffic, SEO and the amount of reviews on the site.

---

## 14 Dec 2025 — Mobile Optimization Complete

**Type:** Update | **Badge:** Updated

Comprehensive mobile optimization across the entire site is now complete. All pages have been refined for mobile devices with consistent sizing, improved layouts, and better touch interactions on any screen size.

---

## 12 Dec 2025 — Complete Platform Revamp: Search, Mobile & Infrastructure

**Type:** Major Update | **Badge:** Major

I've just deployed the largest update to RateMyUnits yet. This isn't just a facelift; it's a complete revamp of the platform's core.

**Global Search & Navigation:**
Finally added a powerful global search bar. You can now search for both Units and Universities instantly. I've also added visual themes for each university (Orange for USYD, Gold for UNSW, Blue for UoA) to make navigation intuitive.

**Mobile Experience:**
The site is now semi-optimized for mobile. I've rebuilt the header, footer, and unit cards to work better on your phone, but there are still a lot of errors and edge cases I'm working through. Bear with me!

**Review Quality:**
I've updated the display logic to filter out "empty" reviews. You'll now only see reviews that actually have text or tips, keeping the feed high-quality and helpful.

**Under the Hood:**
Massive database optimization, security patches, and better analytics. I also wrote about 5 new documentation guides to help keep development moving fast.

**Long Term Plans:**
Looking ahead, I'm planning for full mobile integration and potentially an account system to make managing your reviews easier.

This sets the stage for the final push before the holidays. Enjoy the new look!

---

## 5 Dec 2025 — University of Auckland Units Now Available

**Type:** Feature | **Badge:** New

The University of Auckland is now fully integrated into RateMyUnits with 147+ units across all major faculties!

**Coverage:**
- Engineering (48 units): Mechanical, Electrical, Civil, Computer Systems, Software, Mechatronics
- Business (36 units): Accounting, Economics, Marketing, Finance, Information Systems
- Science (31 units): Computer Science, Mathematics, Statistics, Physics, Chemistry
- Arts & Education (22 units): English, History, Philosophy, Media, Communication
- Law (10 units): Criminal, Torts, Contract, Property, Equity, Evidence

Complete with 7 faculties, 107 majors/subjects, and full search integration. All unit pages are live and ready for reviews!

---

## 5 Dec 2025 — Major UI/UX Improvements & Backend Infrastructure Updates

**Type:** Update | **Badge:** Updated

Comprehensive platform update addressing critical UI/UX improvements, backend integrations, and infrastructure enhancements.

**Frontend Improvements:**
- **Dynamic Background System**: Implemented rotating background images across all pages with optimized performance and smooth transitions
- **Navigation Enhancement**: Refined "Show More/Less/All Units" button logic with improved state management and user control
- **Review Voting System**: Deployed helpful/unhelpful voting mechanism to surface high-quality reviews and improve content curation
- **Loading States**: Integrated loading animations throughout the platform for better user feedback during data operations
- **Typography Refinement**: Removed gradient text from review headings and optimized readability across all components
- **Bug Resolution**: Fixed scroll behavior inconsistencies, navigation issues, and various UI edge cases
- **Consistent Design Language**: Applied unified background system to contact page and other auxiliary pages

**Backend & Analytics:**
- **Umami Analytics Integration**: Deployed privacy-focused analytics system for tracking user engagement and site performance
- **Database Schema Optimization**: Finalized review data structure and voting system architecture in preparation for SUPABASE connection
- **Performance Monitoring**: Implemented tracking for page load times and user interaction patterns

These updates represent significant progress toward platform stability and production readiness. Further backend integration and performance optimization ongoing.

---

## 25 Nov 2025 — Development Timeline & Launch Plans

**Type:** Dev Note | **Badge:** Important

I just finished final exams so I finally have time to fully work on the site.

Shell and core of the site is done, SUPABASE not yet connected as I want to make sure of the data structure before beginning to start allowing reviews, but final fixes and deploys should be done soon.

Leaving for holiday on 18/12/2025 - before then:
- Final bug fixes and performance optimizations
- Backend integration completion
- Review moderation system finalization
- Additional UI/UX refinements

Also got a bunch of friends to commit to being marketing fodder for me.

---

## 28 Oct 2025 — New Information Resources: FAQ & Scoring Guide

**Type:** Feature | **Badge:** New

To address confusion on the workings of the site, two major information resources have been added to the platform. The comprehensive FAQ section addresses common questions about review submission, moderation policies, and platform functionality. A dedicated "How We Score" page provides detailed explanations of the 12-category rating system: six Academic categories and six Student Experience categories. For now, these categories will stay, I believe they encompass most of the things that students need to know (can rate on) for a unit of study.

Both resources are accessible via the footer navigation (where the announcement page is found).

---

## 26 Oct 2025 — Community Guidelines & Review Quality Standards

**Type:** Feature | **Badge:** Important

A comprehensive community guideline has been implemented to maintain review quality and platform integrity. The guideline establishes clear standards for constructive, respectful, and honest feedback while explicitly prohibiting personal attacks, spam, and discriminatory content.

All reviewers must now acknowledge these guidelines via a mandatory checkbox before submission. This requirement complements the existing moderation process, ensuring all published reviews meet established quality standards.

All reviews are (as of now) manually reviewed, thus reviews against the guidelines will be rejected.

Also note that as of now, the backend is not yet connected, so all this is for future planning.

---

## 24 Oct 2025 — Expanded Contact Options & Unit Suggestions

**Type:** Feature | **Badge:** New

Because the demand of Units are not very easily calculable, a "Suggest a Unit" option has been added to the contact form to facilitate platform expansion. Students can submit requests for missing units that they want to review, or in the future, read reviews on. All submissions are reviewed and prioritized based on demand. The contact form continues to handle bug reports, feature requests, and general inquiries as part of the platform's community-driven development approach.

---

## 16 Oct 2025 — Beta v0.9 UI Testing Release

**Type:** Dev Note | **Badge:** Launch

The RateMyUnits Beta v0.9 has launched with support for three universities (Uni Sydney, Uni Auckland, and UNSW) covering approximately 60+ units. Right now, the site will only incorporate these three universities (as I have friends at them, and I attend one of them).

The current stage of the beta release is mostly focused on UI and UX development and feedback, because the backend (SUPABASE) is not yet connected (although it is almost done).

Looking for feedback on the 'Rating Components' (the 12 components of rating for each unit). Just making sure that these 12 components encompass most if not all there is to rate a unit on. Also feedback on the review process (it should be optimized and satisfying such that people are motivated to leave reviews, and not make it feel like a chore).

Please leave feedback through the contact us form!!!
