# RateMyUnits — Codebase Structure

## Top-Level Layout

```
/
├── app/                  Next.js App Router pages and API routes
├── components/           Reusable React components
├── contexts/             React context providers (theme, background)
├── data/                 Static data files (unit counts)
├── docs/                 Project documentation (this folder)
├── lib/                  Shared utilities, Supabase client, unit data
├── public/               Static assets (images, robots.txt, ads.txt)
├── styles.css            Global styles (supplementary to Tailwind)
├── types/                TypeScript type declarations
├── next.config.ts        Next.js configuration
├── tailwind.config       Tailwind CSS configuration (PostCSS)
└── tsconfig.json         TypeScript configuration
```

---

## `app/` — Pages & API Routes

```
app/
├── layout.tsx            Root layout — Header, Footer, Fonts, GA, AdSense
├── page.tsx              Homepage
├── globals.css           Global CSS (Tailwind base)
├── robots.ts             Dynamic robots.txt generation
├── sitemap.ts            Dynamic sitemap.xml generation
│
├── university/
│   └── [university]/
│       ├── page.tsx                      University profile page
│       ├── degree/
│       │   └── [degreeSlug]/page.tsx     Degree page
│       └── unit/
│           └── [unit]/
│               ├── page.tsx              Unit detail + reviews page
│               └── review/page.tsx       Review submission form
│
├── universities/page.tsx                 All universities directory
├── region/
│   ├── australia/page.tsx                Australia region page
│   └── new-zealand/page.tsx              New Zealand region page
├── search/page.tsx                       Global search
├── statistics/page.tsx                   Platform statistics
├── about/page.tsx
├── faq/page.tsx
├── guidelines/page.tsx
├── how-we-score/page.tsx
├── privacy/page.tsx
├── terms/page.tsx
├── contact/page.tsx
├── announcements/page.tsx
├── admin/                                Admin dashboard
└── api/
    ├── reviews/
    │   ├── submit/route.ts               POST — submit a review
    │   └── [unitCode]/route.ts           GET — fetch reviews for a unit
    ├── analytics/route.ts                Internal analytics events
    ├── search/route.ts                   Search endpoint
    ├── contact/route.ts                  Contact form email
    └── admin/                            Admin API routes
```

---

## `components/` — Reusable Components

| Component | Purpose |
|-----------|---------|
| `Header.tsx` | Site navigation bar |
| `Footer.tsx` | Site footer with links |
| `Hero.tsx` | Homepage hero section |
| `UnitCard.tsx` | Unit listing card (used in degree/university pages) |
| `UniversityCard.tsx` | University card (used in universities directory) |
| `StarRating.tsx` | Star rating display (supports partial stars, gradient) |
| `AdUnit.tsx` | Google AdSense ad slot wrapper |
| `GoogleAnalytics.tsx` | GA4 script loader |
| `CookieConsent.tsx` | Cookie consent banner (currently disabled) |
| `GuidelinesBanner.tsx` | Review guidelines reminder banner |
| `SiteStats.tsx` | Platform statistics display |
| `InteractiveWorldMap.tsx` | Clickable world map (Leaflet) |
| `WorldMap.tsx` | Static world map variant |
| `Carousel.tsx/.jsx` | Image/content carousel |
| `CardSwap.tsx` | Animated card swap component |
| `FAQ.tsx` | FAQ accordion component |
| `About.tsx` | About page content |
| `LogoAnimation.tsx` | Animated logo |
| `Galaxy.jsx` | WebGL galaxy background (OGL) |
| `GridDistortion.tsx` | WebGL grid distortion effect |
| `DecryptedText.tsx/.jsx` | Animated text decryption effect |
| `RotatingText.tsx/.jsx` | Rotating text animation |
| `CountUp.tsx/.jsx` | Animated number counter |
| `MobileNotification.tsx` | Mobile-specific notification component |
| `Analytics.tsx` | Internal analytics event tracker |
| `SimpleAnalytics.tsx` | Simple Analytics script loader |
| `IntroSection.tsx` | Homepage intro section |

---

## `lib/` — Shared Logic

| File | Purpose |
|------|---------|
| `units-data.ts` | Central unit data hub — exports all units, `Unit` interface, `getUnitBySlugSync()` |
| `supabase.ts` | Supabase client + helper functions (`getReviewStats`, `getRecentReviews`) |
| `analytics.ts` | GA4 `pageview` and custom event helpers |
| `utils.ts` | General utility functions |
| `data/usyd-units.ts` | USYD unit/degree/major data |
| `data/unsw-units.ts` | UNSW unit/degree/major data |
| `data/uoa-units.ts` | University of Auckland unit/degree/major data |
| `data/uwa-units.ts` | UWA unit/degree/major data |

---

## `contexts/` — React Context

| Context | Purpose |
|---------|---------|
| `ThemeContext.tsx` | Dark/light mode state — consumed site-wide |
| `BackgroundContext.tsx` | Controls background visual effect (galaxy, etc.) |

---

## `types/` — TypeScript Declarations

| File | Purpose |
|------|---------|
| `gtag.d.ts` | `window.gtag` and `window.dataLayer` type declarations |
