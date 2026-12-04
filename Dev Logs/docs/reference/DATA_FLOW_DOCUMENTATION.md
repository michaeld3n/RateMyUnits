# Complete Data Flow - NO HARDCODED DATA

## 📊 Data Architecture

```
┌─────────────────────────────────────────┐
│     lib/units-data.ts (SINGLE SOURCE)   │
│                                         │
│  export const allUnits: Unit[] = [...]  │
│           ↓ ONE PLACE TO UPDATE ↓       │
└─────────────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        ↓           ↓           ↓
   ┌────────┐  ┌────────┐  ┌────────┐
   │  Hero  │  │  Univ  │  │ Degree │
   │  Page  │  │  Page  │  │  Page  │
   └────────┘  └────────┘  └────────┘
```

---

## 🔄 Dynamic Functions (All in `lib/units-data.ts`)

### 1. **getTotalUnits()** - Used by Front Page
```typescript
export function getTotalUnits(): number {
  return allUnits.length;
}
```
**Returns:** Total count across ALL universities
**Used in:** `components/Hero.tsx` (front page stats)

---

### 2. **getUnitCountByUniversity()** - Used by University Page
```typescript
export function getUnitCountByUniversity(universitySlug: string): number {
  return allUnits.filter(unit => unit.universitySlug === universitySlug).length;
}
```
**Returns:** Total units for ONE university
**Used in:** `app/university/[slug]/page.tsx`

---

### 3. **getUnitCountByDegree()** - Used by University Page
```typescript
export function getUnitCountByDegree(degreeSlug: string, universitySlug: string): number {
  const degreeMap = { 'commerce': 'Commerce', 'science': 'Science', ... };
  const degreeName = degreeMap[degreeSlug];
  
  return allUnits.filter(unit => 
    unit.universitySlug === universitySlug && 
    unit.faculty.includes(`Degree | ${degreeName}`)
  ).length;
}
```
**Returns:** Unit count for specific degree at specific university
**Used in:** `app/university/[slug]/page.tsx` (degree stats section)

---

### 4. **getUnitsByDegree()** - Used by Degree Page
```typescript
export function getUnitsByDegree(degreeSlug: string, universitySlug: string): Unit[] {
  const degreeMap = { 'commerce': 'Commerce', 'science': 'Science', ... };
  const degreeName = degreeMap[degreeSlug];
  
  return allUnits.filter(unit => 
    unit.universitySlug === universitySlug && 
    unit.faculty.includes(`Degree | ${degreeName}`)
  );
}
```
**Returns:** Array of units for degree (for displaying cards)
**Used in:** `app/university/[slug]/degree/[degreeSlug]/page.tsx`

---

### 5. **getDegreesByUniversity()** - Auto-Discovery
```typescript
export function getDegreesByUniversity(universitySlug: string): string[] {
  const degrees = allUnits
    .filter(unit => unit.universitySlug === universitySlug)
    .map(unit => {
      const match = unit.faculty.match(/Degree \| (.+)/);
      return match ? match[1] : null;
    })
    .filter((degree): degree is string => degree !== null);
  
  return [...new Set(degrees)];
}
```
**Returns:** Unique list of degree names for university
**Used in:** `app/university/[slug]/page.tsx` (auto-discovers degrees)

---

### 6. **getMajorsByDegree()** - Auto-Discovery
```typescript
export function getMajorsByDegree(degreeSlug: string, universitySlug: string): string[] {
  const units = getUnitsByDegree(degreeSlug, universitySlug);
  const majors = units.flatMap(unit => unit.majors || []);
  return [...new Set(majors)].sort();
}
```
**Returns:** Unique list of majors for degree
**Used in:** `app/university/[slug]/degree/[degreeSlug]/page.tsx` (major filters)

---

## 🎯 How Each Page Uses Dynamic Data

### Front Page (`app/page.tsx` → `components/Hero.tsx`)
```typescript
import { getTotalUnits } from '@/lib/units-data';

// In stats display:
{ number: getTotalUnits().toString(), emoji: '📚', label: 'Units Covered' }
```
**Result:** Shows "1 Units Covered" (because `allUnits.length === 1`)

---

### University Page (`app/university/[slug]/page.tsx`)
```typescript
import { 
  allUnits, 
  getDegreesByUniversity, 
  getUnitCountByUniversity,
  getUnitCountByDegree 
} from '@/lib/units-data';

// Get units for this university
const universityUnits = allUnits.filter(unit => unit.universitySlug === slug);

// Get degrees automatically
const degreeNames = getDegreesByUniversity(slug);

// Get total count
const totalUnits = getUnitCountByUniversity(slug);

// For each degree card:
const unitCount = getUnitCountByDegree(degree.slug, slug);
```
**Result:** 
- Shows "1 unit available"
- Commerce = 1, Science = 0, etc.
- Only BUSS1000 card appears

---

### Degree Page (`app/university/[slug]/degree/[degreeSlug]/page.tsx`)
```typescript
import { getUnitsByDegree, getMajorsByDegree } from '@/lib/units-data';

// Get all units for this degree
const allUnitsForDegree = getUnitsByDegree(degreeSlug, slug);

// Get majors automatically
const availableMajors = getMajorsByDegree(degreeSlug, slug);
```
**Result:**
- Commerce degree shows 1 unit (BUSS1000)
- Science degree shows 0 units
- Majors auto-populated from unit data

---

## 🧪 Test Scenario: Add New Unit

### Step 1: Add to `lib/units-data.ts`
```typescript
export const allUnits: Unit[] = [
  { id: 'buss1000', code: 'BUSS1000', ... }, // Existing
  { 
    id: 'math1021', 
    code: 'MATH1021', 
    name: 'Calculus Of One Variable',
    university: 'University of Sydney',
    universitySlug: 'usyd',
    level: 'Undergraduate',
    faculty: 'Degree | Science',
    majors: ['Mathematics']
  }
];
```

### Step 2: Automatic Updates (NO CODE CHANGES NEEDED)

| Page | Before | After | Function Used |
|------|--------|-------|---------------|
| **Front Page** | "1 Units Covered" | "2 Units Covered" | `getTotalUnits()` |
| **USYD Page** | "1 unit available" | "2 units available" | `getUnitCountByUniversity()` |
| **Commerce Stats** | 1 | 1 | `getUnitCountByDegree()` |
| **Science Stats** | 0 | 1 | `getUnitCountByDegree()` |
| **Science Degree** | 0 units shown | MATH1021 card | `getUnitsByDegree()` |
| **Major Filters** | None | "Mathematics" | `getMajorsByDegree()` |

---

## 📋 Current Data State

### `allUnits` Array:
```typescript
[
  {
    id: 'buss1000',
    code: 'BUSS1000',
    name: 'Future of Business',
    university: 'University of Sydney',
    universitySlug: 'usyd',
    level: 'Undergraduate',
    faculty: 'Degree | Commerce',
    majors: ['Commerce Core', 'Business']
  }
]
```

### Calculated Results:
- `getTotalUnits()` → **1**
- `getUnitCountByUniversity('usyd')` → **1**
- `getUnitCountByDegree('commerce', 'usyd')` → **1**
- `getUnitCountByDegree('science', 'usyd')` → **0**
- `getDegreesByUniversity('usyd')` → **['Commerce']**
- `getMajorsByDegree('commerce', 'usyd')` → **['Business', 'Commerce Core']**

---

## ✅ Verification Checklist

- [x] Front page shows dynamic unit count
- [x] University page shows dynamic unit count
- [x] University page shows dynamic degree counts
- [x] Only existing units show as cards
- [x] Degrees auto-discovered from unit data
- [x] Majors auto-discovered from unit data
- [x] NO imports from `data/unitCounts.ts`
- [x] ALL calculations use `lib/units-data.ts`

---

## 🎉 Summary

**ONE file to update:** `lib/units-data.ts`
**EVERYTHING else updates automatically!**

No hardcoded numbers anywhere. The entire system is now fully dynamic and data-driven.
