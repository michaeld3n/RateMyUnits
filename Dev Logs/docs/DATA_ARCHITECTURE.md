# RateMyUnits — Data Architecture

## Overview

Unit data (names, codes, faculties, degrees) is **static TypeScript** — no database query needed. Review data (ratings, text, counts) is **dynamic from Supabase**.

---

## Static Unit Data

### File Structure

```
lib/data/
├── usyd-units.ts     University of Sydney
├── unsw-units.ts     University of New South Wales
├── uoa-units.ts      University of Auckland
└── uwa-units.ts      University of Western Australia
```

### Each file exports:

```ts
export const [uni]Degrees: Degree[]            // Degree list
export const [uni]MajorsByDegree: Record<string, string[]>  // Majors per degree
export const [uni]Units: Unit[]                // All units
```

### Unit Interface

```ts
interface Unit {
  id: string;           // Lowercase slug, e.g. 'acct1006'
  code: string;         // Unit code, e.g. 'ACCT1006' (may have -UWA suffix for deduplication)
  displayCode?: string; // Human-readable code shown in UI (strips university suffix)
  name: string;         // Full unit name
  university: string;   // University full name
  universitySlug: string; // e.g. 'usyd'
  faculty: string;      // Faculty name
  level?: string;       // Unit level
  majors?: string[];    // Majors this unit belongs to
}
```

### Unit Code Deduplication

Some unit codes exist at multiple universities (e.g. `PHYS1001` at both USYD and UWA). To avoid Supabase lookup collisions, conflicting UWA codes are suffixed:

| Stored code (`unit.code`) | Displayed code (`unit.displayCode`) |
|--------------------------|-------------------------------------|
| `PHYS1001-UWA` | `PHYS1001` |
| `CHEM1001-UWA` | `CHEM1001` |
| `ECON1101-UWA` | `ECON1101` |
| `ECON1102-UWA` | `ECON1102` |
| `NURS1001-UWA` | `NURS1001` |
| `NURS1003-UWA` | `NURS1003` |
| `NURS1005-UWA` | `NURS1005` |
| `MATH1014-UWA` | `MATH1014` |
| `MATH2021-UWA` | `MATH2021` |

In all UI components, display using: `unit.displayCode ?? unit.code`

---

## Central Data Hub — `lib/units-data.ts`

Aggregates all four university data files into a single export:

```ts
export const allUnits: Unit[]           // Every unit across all universities
export const allDegrees: Degree[]       // Every degree
export const degreeMapsByUni            // { usyd: usydDegrees, unsw: ..., ... }
export const majorMapsByUni             // { usyd: usydMajorsByDegree, ... }

export function getUnitBySlugSync(universitySlug: string, unitSlug: string): Unit | null
// Looks up by universitySlug + id — no ambiguity, safe across universities
```

---

## Supabase Schema

### `universities` table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| slug | TEXT | e.g. `'usyd'` |
| name | TEXT | Full name |

### `units` table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| code | TEXT | Unit code (unique per university, may have `-UWA` suffix) |
| name | TEXT | Unit name |
| university_id | UUID | FK → universities |

### `reviews` table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| unit_code | TEXT | References units.code |
| overall_rating | FLOAT | Average of all 12 ratings |
| instructional_clarity | INT | 1–5 |
| difficulty | INT | 1–5 |
| workload | INT | 1–5 |
| assessment_fairness | INT | 1–5 |
| content_clarity | INT | 1–5 |
| support_access | INT | 1–5 |
| enjoyment | INT | 1–5 |
| stress | INT | 1–5 |
| value_for_effort | INT | 1–5 |
| career_relevance | INT | 1–5 |
| learning_value | INT | 1–5 |
| satisfaction | INT | 1–5 |
| review_text | TEXT | Written review |
| study_tips | TEXT | Study tips |
| semester | TEXT | e.g. `'S1'` |
| year | TEXT | e.g. `'2025'` |
| display_name | TEXT | Reviewer name or anonymous |
| created_at | TIMESTAMPTZ | |

---

## How Pages Load Data

### University page (`/university/[slug]`)
1. `allUnits.filter(u => u.universitySlug === slug)` — static, instant
2. Supabase query for review stats on all unit codes — dynamic

### Unit page (`/university/[slug]/unit/[unitSlug]`)
1. `getUnitBySlugSync(slug, unitSlug)` — static, instant
2. Supabase `getRecentReviews(unitCode)` — dynamic
3. Supabase `getReviewStats(unitCode)` — dynamic

### Degree page (`/university/[slug]/degree/[degreeSlug]`)
1. Filter `allUnits` by `universitySlug` + `majors` array — static
2. Supabase batch query for stats on all units in the degree — dynamic
