# RateMyUnits – Tech Stack

## Core Framework
| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | **Next.js** (App Router) | 16.x |
| Runtime | **React** | 19.x |
| Language | **TypeScript** | 5.x |
| Bundler | **Turbopack** | (built into Next.js) |

## Styling
| Tool | Purpose |
|------|---------|
| **Tailwind CSS v4** | Utility-first CSS; configured via PostCSS |
| `tw-animate-css` | Tailwind animation utilities |
| `tailwind-merge` | Safely merges Tailwind class strings |
| `class-variance-authority` | Type-safe component variants |
| `clsx` | Conditional class name helper |

## Database & Backend
| Tool | Purpose |
|------|---------|
| **Supabase** | Hosted PostgreSQL database + auth + storage |
| `@supabase/supabase-js` | Official JS client |
| **Next.js API Routes** (`/app/api/`) | Server-side endpoints (reviews, analytics, search, contact, admin) |
| **Resend** | Transactional email (contact form, notifications) |

## Animation & 3D
| Library | Purpose |
|---------|---------|
| **GSAP** | High-performance timeline animations |
| **Motion** (Framer Motion v12) | React animation primitives |
| **Three.js** | 3D WebGL rendering (logo, hero effects) |
| **OGL** | Lightweight WebGL (Galaxy background component) |

## Maps & Geolocation
| Library | Purpose |
|---------|---------|
| **Leaflet** | Open-source interactive maps |
| **React Leaflet** | React bindings for Leaflet |
| `@types/leaflet` / `@types/geojson` | TypeScript definitions |

## UI Components & Icons
| Library | Purpose |
|---------|---------|
| **Lucide React** | Clean SVG icon set |
| **React Icons** | Wide collection of icon packs |

## Analytics
| Service | Purpose |
|---------|---------|
| **Google Analytics 4** (GA4) | Page views, user behaviour, custom events |
| **Umami** | Privacy-friendly open-source analytics (self-hosted cloud) |
| **Simple Analytics** | Cookie-free analytics fallback |
| Custom `/api/analytics` routes | Internal event tracking stored in Supabase |

## Monetisation
| Service | Purpose |
|---------|---------|
| **Google AdSense** (`ca-pub-5441503750649492`) | Display advertising |

## Fonts
| Font | Usage |
|------|-------|
| **Geist Sans** | Primary UI font (loaded via `next/font/google`) |
| **Geist Mono** | Monospace/code contexts |

## SEO & Crawling
| Feature | Implementation |
|---------|---------------|
| Metadata / Open Graph / Twitter Card | `app/layout.tsx` + per-page `metadata` exports |
| Sitemap | `app/sitemap.ts` (dynamic, auto-generated) |
| Robots | `app/robots.ts` + `public/robots.txt` |
| Structured data | JSON-LD on key pages |
| Image optimisation | `next/image` with remote pattern allowlist |

## Infrastructure & Deployment
| Tool | Purpose |
|------|---------|
| **Vercel** | Hosting and CI/CD (inferred from Next.js + standard deployment) |
| **GitHub** | Source control (`github.com/michaeld3n/RateMyUnits`) |
| Environment variables | Supabase URL/key, GA4 ID, AdSense ID managed via `.env.local` / Vercel dashboard |

## State & Context
| Pattern | Purpose |
|---------|---------|
| `ThemeContext` | Global dark/light mode (persisted to `localStorage`) |
| `BackgroundContext` | Cycling hero background images |
| React `useState` / `useEffect` | Local component state throughout |

## Project Structure (App Router)
```
app/
  layout.tsx          — Root layout (fonts, scripts, providers)
  page.tsx            — Home page
  university/[university]/[unit]/
  search/
  regions/
  region/[region]/
  api/                — Server-side API routes
  admin/              — Protected admin dashboard
components/           — Shared UI components
contexts/             — React context providers
lib/                  — Supabase client, utility helpers, unit data
data/                 — Static JSON/TS data files
public/               — Static assets (images, robots.txt, ads.txt)
types/                — Global TypeScript type declarations
```
