# RateMyUnits — Site Overview

RateMyUnits is a student-driven unit review platform for university students in Australia and New Zealand. Students can browse universities, degrees, and individual units, read peer reviews, and submit their own.

---

## What the Site Does

- **Browse** universities, degrees, and units across 4 universities (USYD, UNSW, UoA, UWA)
- **Read reviews** written by real students — ratings across academics, difficulty, workload, enjoyment, and more
- **Submit reviews** for any unit with a structured rating system
- **Search** units and universities globally
- **Explore by region** (Australia / New Zealand) via an interactive world map
- **Statistics page** showing platform-wide review counts and averages

---

## URL Structure

```
/                                        Homepage
/universities                            All universities directory
/university/[slug]                       University profile page
/university/[slug]/degree/[degreeSlug]   Degree page with unit listings
/university/[slug]/unit/[unitSlug]       Individual unit page with reviews
/university/[slug]/unit/[unitSlug]/review  Review submission form
/region/australia                        Australia region page
/region/new-zealand                      New Zealand region page
/search                                  Global search
/statistics                              Platform stats
/about                                   About page
/faq                                     FAQ
/guidelines                              Review guidelines
/how-we-score                            Scoring methodology
/privacy                                 Privacy policy
/terms                                   Terms of service
/contact                                 Contact form
/announcements                           Announcements
/admin                                   Admin dashboard (protected)
```

---

## Supported Universities

| Slug | Name | Location |
|------|------|----------|
| `usyd` | University of Sydney | Sydney, AU |
| `unsw` | University of New South Wales | Sydney, AU |
| `uoa` | University of Auckland | Auckland, NZ |
| `uwa` | University of Western Australia | Perth, AU |

---

## Review Rating System

Each review scores a unit across **12 dimensions** grouped into two categories:

**Academic (6 ratings):**
- Instructional Clarity
- Difficulty
- Workload
- Assessment Fairness
- Content Clarity
- Support Access

**Student Experience (6 ratings):**
- Enjoyment
- Stress
- Value for Effort
- Career Relevance
- Learning Value
- Satisfaction

An **Overall** score is computed as the average of all 12 ratings.

---

## Data Flow

```
Static unit data (lib/data/*.ts)
    ↓
lib/units-data.ts  (central aggregation)
    ↓
Page components    (university, degree, unit pages)
    ↓
Supabase           (reviews, stats, analytics — fetched client-side)
```

Static unit metadata (names, codes, faculties, majors) lives in TypeScript files. Review data, ratings, and view counts live in Supabase.
