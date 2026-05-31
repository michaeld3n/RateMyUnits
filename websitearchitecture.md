# RateMyUnits — Full Site Architecture

> Written for an incoming developer who has never seen this codebase. Read this before touching anything.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript, Turbopack) |
| Styling | Tailwind CSS v4 |
| Database | Supabase (PostgreSQL) |
| File Storage | Cloudflare R2 (S3-compatible) |
| Email | Resend |
| Deployment | Netlify (auto-deploys from `main` branch) |
| Fonts | Geist Sans + Geist Mono (Google Fonts) |
| Animation libs | GSAP, Motion (Framer Motion), Three.js, OGL |

All pages are `'use client'` components — there is no server-side rendering being used for page content. API routes under `app/api/` are server-side.

---

## 2. Project Structure

```
app/                      Next.js App Router pages + API routes
  page.tsx                Home page
  layout.tsx              Root layout — wraps everything in ThemeProvider + BackgroundProvider
  api/                    Server-side API routes (see Section 7)
  university/
    [university]/         Dynamic: slug e.g. "usyd", "uoa", "unsw", "uwa"
      page.tsx            University landing page
      degree/[degreeSlug] Degree overview page
      unit/[unit]/        Dynamic: unit slug e.g. "buss1030"
        page.tsx          Unit detail page (reviews list + stats)
        review/page.tsx   Write a review form
        resources/
          page.tsx        Resources list for this unit
          submit/page.tsx Submit a resource form
          [id]/page.tsx   Individual resource detail page
  universities/page.tsx   All universities listing
  regions/page.tsx        Region selector
  region/australia/       Australia region page
  region/new-zealand/     New Zealand region page
  search/page.tsx         Global search
  statistics/page.tsx     Site-wide stats
  review-submitted/       Thank you page after review
  resource-submitted/     Thank you page after resource submission
  about/ contact/ faq/ guidelines/ how-we-score/ privacy/ terms/ work-with-us/
    Static informational pages

components/               Reusable UI components
  Header.tsx              Top nav + theme toggle
  Footer.tsx              Site footer
  StarRating.tsx          Interactive star rating input
  UnitCard.tsx            Card used on university/degree pages
  UniversityCard.tsx      Card used on universities listing
  SiteStats.tsx           Animated site-wide statistics display
  GuidelinesBanner.tsx    Review guidelines banner
  AdUnit.tsx              Google AdSense wrapper
  CookieConsent.tsx       GDPR cookie banner
  ... (various animation components: Hero, CardSwap, Carousel, Galaxy, etc.)

contexts/
  ThemeContext.tsx         Global dark/light theme state
  BackgroundContext.tsx    Rotating background image state (home page)

lib/
  supabase.ts             Supabase client (anon key) + ReviewStats helpers
  units-data.ts           Combines all university unit data, exports helpers
  data/
    usyd-units.ts         All USYD units, degrees, majors
    uoa-units.ts          All UOA units
    unsw-units.ts         All UNSW units
    uwa-units.ts          All UWA units
  utils.ts                Shared utility functions

data/
  unitCounts.ts           Static unit counts per degree (used before DB integration)
```

---

## 3. Unit & University Data (Static)

**This is important to understand first.** Units are NOT stored in Supabase — they live in static TypeScript files.

```
lib/data/usyd-units.ts    → exports usydUnits[], usydDegrees[], usydMajorsByDegree
lib/data/uoa-units.ts     → exports uoaUnits[], uoaDegrees[], ...
lib/data/unsw-units.ts
lib/data/uwa-units.ts
```

`lib/units-data.ts` combines all four and exports:
- `allUnits: Unit[]` — every unit across all universities
- `allUniversities: University[]` — the 4 supported universities
- `universities: Record<slug, UniversityData>` — keyed by slug, contains units + degrees
- `getUnitBySlugSync(universitySlug, unitSlug)` — the main lookup function used on almost every page

### Unit Slug Format
Unit slugs are lowercased unit codes, e.g. `BUSS1030` → `buss1030`. The URL `/university/usyd/unit/buss1030` resolves via `getUnitBySlugSync('usyd', 'buss1030')`.

When there's a `displayCode` field on a unit, that is shown in the UI instead of `code`. This handles edge cases where two universities share the same unit code.

### Supported Universities
| Slug | Name |
|---|---|
| `usyd` | University of Sydney |
| `uoa` | University of Auckland |
| `unsw` | University of New South Wales |
| `uwa` | University of Western Australia |

To add a new university, create `lib/data/[slug]-units.ts` and import it in `lib/units-data.ts`.

---

## 4. Theming (Dark / Light Mode)

`ThemeContext.tsx` wraps the entire app. It:
- Defaults to `'dark'`
- Persists preference to `localStorage`
- Exposes `{ theme, toggleTheme }` via `useTheme()` hook

**Every page and component uses this.** The pattern throughout the codebase is:
```tsx
const { theme } = useTheme();
// then in JSX:
className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'}
```

There is no global CSS variable system — it's all inline conditional Tailwind classes. Be consistent when adding new UI.

---

## 5. The Reviews System

### 5a. Supabase Schema (reviews table)
```sql
reviews (
  id               UUID PRIMARY KEY,
  unit_id          UUID → references units.id,
  unit_code        TEXT,
  university_slug  TEXT,
  status           TEXT  -- 'pending' | 'approved' | 'rejected'
  overall          NUMERIC,  -- 0–10
  -- 12 dimension ratings (all 0–5):
  instructional_clarity, workload, difficulty, assessment_fairness,
  content_clarity, support_access, value_for_effort, enjoyment,
  stress, career_relevance, learning_value, satisfaction,
  review_text      TEXT,
  study_tips       TEXT,
  grade_received   TEXT,
  semester         TEXT,
  year             INTEGER,
  display_name     TEXT,
  is_anonymous     BOOLEAN,
  verification_type TEXT,  -- 'photo' | 'skip'
  photo_url        TEXT,   -- if user uploaded proof photo
  like_count       INTEGER DEFAULT 0,
  dislike_count    INTEGER DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT now()
)
```

### 5b. Writing a Review — User Flow
1. User visits `/university/[uni]/unit/[unit]` and clicks "Write a Review"
2. Lands on `/university/[uni]/unit/[unit]/review`
3. Fills out the form:
   - **12 sliders** (0–5 half-steps) across two groups:
     - *Academic*: Instructional Clarity, Difficulty, Workload, Assessment Fairness, Content Clarity, Support Access
     - *Student Experience*: Enjoyment, Stress, Value for Effort, Career Relevance, Learning Value, Satisfaction
   - **Overall rating** (0–10, derived or set manually)
   - Review text (free-form)
   - Optional: study tips, grade received, semester/year
   - Display name or anonymous toggle
   - Verification: upload photo proof (student portal screenshot, etc.) or skip
4. Submits to `POST /api/reviews/submit`
5. Redirected to `/review-submitted` thank you page

### 5c. Review Submission API (`/api/reviews/submit`)
- Validates all 12 dimension ratings are 0–5
- Validates overall rating is 0–10
- Handles optional Base64 photo upload (uploads to Supabase Storage)
- Inserts into `reviews` with `status: 'pending'`
- Uses the **anon key** (RLS allows inserts from anyone)
- Sends a copy email to the reviewer via Resend (optional)

### 5d. Review Moderation
Reviews start with `status = 'pending'` and are not visible to other users until approved. Moderation is done directly in the Supabase dashboard — filter the `reviews` table by `status = 'pending'` and set approved rows to `status = 'approved'`.

### 5e. Viewing Reviews (Unit Page)
`/university/[uni]/unit/[unit]` fetches approved reviews from Supabase via the anon client:
```ts
supabase.from('reviews').select('*').eq('unit_code', unit.code).eq('status', 'approved')
```

Review stats (averages per dimension, rating distribution) are computed via `getReviewStats()` in `lib/supabase.ts`.

### 5f. Review Voting (Helpful / Not Helpful)
Each review card has 👍 Helpful / 👎 Not Helpful buttons.
- Clicking calls `POST /api/reviews/vote` with `{ reviewId, voteType: 'like' | 'dislike' }`
- The API fetches current counts, increments by 1, updates the row
- Vote state is stored in component `useState` only — **there is no per-user vote tracking** (same user can vote multiple times; this is a known limitation)

---

## 6. The Resources System

### 6a. Supabase Schema (resources table)
```sql
resources (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_code        TEXT NOT NULL,
  university_slug  TEXT NOT NULL,
  title            TEXT NOT NULL,
  description      TEXT,
  resource_type    TEXT CHECK (resource_type IN ('google_drive', 'file')),
  resource_category TEXT CHECK (resource_category IN ('assignments', 'exams', 'quizzes', 'practicals', 'general_notes')),
  content          TEXT,   -- Google Drive URL (for google_drive type)
  file_name        TEXT,   -- original filename (for file type)
  file_url         TEXT,   -- Cloudflare R2 public URL (for file type)
  submitter_name   TEXT NOT NULL DEFAULT 'Anonymous Student',
  submitter_email  TEXT,
  like_count       INTEGER DEFAULT 0,
  dislike_count    INTEGER DEFAULT 0,
  is_approved      BOOLEAN DEFAULT false,  -- must be true to appear publicly
  created_at       TIMESTAMPTZ DEFAULT now()
)
```

RLS is enabled on this table:
- `SELECT`: only rows where `is_approved = true`
- `INSERT`: allowed from anyone
- `UPDATE`: allowed (for vote count increments)

### 6b. Submitting a Resource — User Flow
1. User visits the resources list page and clicks "Submit a Resource"
2. Lands on `/university/[uni]/unit/[unit]/resources/submit`
3. Fills out the form:
   - Title (required)
   - Description (optional)
   - Category: Assignments / Exams / Quizzes / Practicals / General Notes
   - **Resource type** (radio):
     - *Google Drive link*: paste a Google Drive URL → stored as `content`
     - *File upload*: drag-and-drop or click → PDF, Word, PowerPoint, Excel, images (max 20MB)
   - Name (optional, defaults to Anonymous Student)
   - Email (optional, for promotions/giveaways)
   - Agreement checkbox
4. Submits to `POST /api/resources/submit`
5. Redirected to `/resource-submitted` thank you page

### 6c. Resource Submission API (`/api/resources/submit`)
This is a **server-side API route** that uses the **service role key** to bypass RLS for inserts (anon key inserts were blocked by RLS).

Two code paths depending on `Content-Type`:
- **`multipart/form-data`** (file upload):
  1. Validates MIME type against allowlist (pdf, jpg, png, pptx, ppt, docx, doc, xlsx, xls)
  2. Validates file size ≤ 20MB
  3. Uploads file to **Cloudflare R2** via AWS SDK S3Client
  4. Sets `file_url` = `R2_PUBLIC_URL/filename`, `resource_type = 'file'`
  5. Inserts row into Supabase with `is_approved = false`

- **`application/json`** (Google Drive):
  1. Validates the Google Drive URL
  2. Inserts directly into Supabase with `resource_type = 'google_drive'`, `is_approved = false`

The `getSupabaseAdmin()` function creates a client with the service role key + `{ autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }` to prevent it from behaving like a user session client.

### 6d. Cloudflare R2
- Bucket: `ratemyunits-resources`
- Public URL: `https://pub-13a13c0c3ade4fe3a4eac9b6c3eb7da4.r2.dev`
- Files are stored as `{unitCode}-{timestamp}-{safeFilename}`
- Access is fully public (no signed URLs needed for reading)

### 6e. Resources List Page (`/resources`)
- Fetches all approved resources for the unit from Supabase
- Shows top 5 by default, with a "Show more (N remaining)" button that loads 5 more at a time
  - This is important for performance — PDF iframes are heavy (50–200MB RAM each)
- **Filtering** by category (dropdown)
- **Sorting** by likes or date (asc/desc)
- When filter/sort changes, visible count resets to 5

**Resource card layout:**
- Top row: title on left, "View Resource →" button on right (for file/text types only)
- Below title: type badge (Google Drive / Text — file badge is hidden), category badge, "Uploaded by Name · Date"
- Description (if provided)
- PDF preview: 670×300px, uses CSS transform scale trick (see below)
- Google Drive: embedded iframe preview
- Like/Dislike buttons at the bottom

**PDF Preview Trick (list page):**
```
Container: 670px × 300px, overflow: hidden
iframe: width=357% of container, height=1072px, scale(0.28), transformOrigin='top left'
```
The math: `357% × 0.28 ≈ 100%` of container width. Shows the top portion of the first PDF page scaled down without the browser's PDF toolbar.

### 6f. Resource Detail Page (`/resources/[id]`)
- URL: `/university/[uni]/unit/[unit]/resources/[id]`
- Breadcrumb: Universities → University Name → UNIT_CODE → Resources → Category
- Shows full resource details
- For file PDFs: full-width iframe at 500px tall with `view=FitH` (browser's native PDF viewer, shows full first page)
- For Google Drive: embedded iframe
- For text type: shows the raw text content in a styled box
- File attachment bar with "Open ↗" button (links to R2 URL in new tab)
- Like/Dislike voting (same pattern as reviews — no per-user deduplication)

### 6g. Resource Moderation
Resources start with `is_approved = false`. They are not visible publicly until manually approved.

There is currently no dedicated admin UI for approving resources — you need to do it directly in the Supabase dashboard:
```sql
UPDATE resources SET is_approved = true WHERE id = '...';
```

---

## 7. API Routes Reference

### Reviews
| Route | Method | Purpose |
|---|---|---|
| `/api/reviews/submit` | POST | Submit a new review |
| `/api/reviews/[unitId]` | GET | Fetch approved reviews for a unit |
| `/api/reviews/stats` | GET | Review stats for a unit |
| `/api/reviews/stats/bulk` | POST | Stats for multiple units at once |
| `/api/reviews/stats/total` | GET | Total review count site-wide |
| `/api/reviews/stats/university` | GET | Stats aggregated by university |
| `/api/reviews/vote` | POST | Increment like/dislike on a review |
| `/api/send-review-copy` | POST | Email reviewer a copy of their review |

### Resources
| Route | Method | Purpose |
|---|---|---|
| `/api/resources/submit` | POST | Submit a resource (file or Google Drive) |
| `/api/resources/vote` | POST | Increment like/dislike on a resource |
| `/api/resources/stats/bulk` | POST | Resource counts for multiple units |
| `/api/resources/stats/university` | GET | Resource stats aggregated by university |

### Other
| Route | Method | Purpose |
|---|---|---|
| `/api/verification/send-code` | POST | Send email verification code (stubbed) |
| `/api/verification/verify-code` | POST | Verify a code (stubbed) |
| `/api/contact` | POST | Contact form submission |
| `/api/analytics/track` | POST | Custom analytics event tracking |
| `/api/likes/add` | POST | Legacy like endpoint |
| `/api/likes/remove` | POST | Legacy unlike endpoint |

---

## 8. Verification System (Partially Stubbed)

When submitting a review, users can optionally upload a photo (student portal screenshot) as proof of enrolment. The routes `send-code` and `verify-code` exist but the email-sending logic is commented out pending full implementation.

The form collects `verificationType: 'photo' | 'skip'`. If a photo is provided, it's uploaded as Base64 to Supabase Storage and the URL is stored on the review row. It does not gate submission — any review can be submitted with or without verification.

---

## 9. Environment Variables

### Required locally (`.env.local`)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=          ← server-only, used in resources/submit
CLOUDFLARE_R2_ACCOUNT_ID=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_BUCKET_NAME=ratemyunits-resources
CLOUDFLARE_R2_PUBLIC_URL=https://pub-13a13c0c3ade4fe3a4eac9b6c3eb7da4.r2.dev
RESEND_API_KEY=                     ← for contact form / review copy emails
```

All of these also need to be set in **Netlify → Site configuration → Environment variables** for production. `.env.local` is gitignored and only works locally.

---

## 10. Deployment

- Host: **Netlify**
- Branch: auto-deploys on push to `main`
- Build command: `npm run build` (Next.js static + SSR export)
- The `SUPABASE_SERVICE_ROLE_KEY` and other server env vars **must be added in the Netlify dashboard** — they are not deployed from `.env.local`

---

## 11. Analytics

Three analytics systems run in parallel (all in `app/layout.tsx`):
1. **Google Analytics** (`GoogleAnalytics.tsx`) — via gtag
2. **Simple Analytics** (`SimpleAnalytics.tsx`) — privacy-friendly, no cookies
3. **Custom Analytics** (`Analytics.tsx`) — posts events to `/api/analytics/track`, stored in Supabase

Cookie consent banner (`CookieConsent.tsx`) gates GA loading. Simple Analytics and the custom tracker run regardless.

---

## 12. Known Limitations & TODOs

- **Vote deduplication**: No per-user vote tracking. Users can vote multiple times on reviews and resources. Would need cookies or Supabase Auth to fix.
- **Email verification**: The send/verify code routes are stubbed. The validation logic (university email domain check) exists but emails are never actually sent.
- **UOA/UNSW/UWA data**: Unit data files exist but many have zero or minimal unit entries compared to USYD which is the most complete.
- **Degree pages**: `app/university/[university]/degree/[degreeSlug]/` has a `page_new.tsx` alongside `page.tsx` — the `_new` file appears to be a work-in-progress replacement, not currently active.
- **`data/unitCounts.ts`**: Contains hardcoded unit counts. This was a pre-DB workaround and should eventually be replaced with a live Supabase query.
