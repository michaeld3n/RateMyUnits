# Unit Counts Data Management

## Overview
This directory contains the central source of truth for unit counts across all degrees and universities.

## Files

### `unitCounts.ts`
Contains the definitive count of units per degree for each university.

**Current Counts (as of latest update):**

#### University of Sydney (USYD) - 157 units
- Commerce: 32 units
- Science: 52 units
- Engineering: 33 units
- Arts & Social Sciences: 4 units
- Law: 8 units
- Medicine/Health: 0 units
- Architecture: 5 units
- Design: 3 units
- Music: 7 units
- Education: 13 units

#### University of Auckland (UOA) - 0 units
- Data to be added

#### University of New South Wales (UNSW) - 0 units
- Data to be added

**Total Across All Universities: 157 units**

## Usage

### Homepage (components/SiteStats.tsx)
Displays total units across ALL universities:
```typescript
import { getTotalUnits } from '@/data/unitCounts';

const totalUnits = getTotalUnits(); // Returns 157 (sum of all universities)
```

### University Page (app/university/[slug]/page.tsx)
Displays unit counts for a specific university:
```typescript
import { getUnitCountByDegree, getTotalUnitsByUniversity } from '@/data/unitCounts';

const commerceCount = getUnitCountByDegree('commerce', 'usyd'); // Returns 32
const usydTotal = getTotalUnitsByUniversity('usyd'); // Returns 157
```

### Degree Page (app/university/[slug]/degree/[degreeSlug]/page.tsx)
The degree page contains the actual unit data. Use `units.length` to get the count dynamically.

## Updating Counts

When units are added or removed from any university's degree page:

1. Update the counts in `data/unitCounts.ts` under the appropriate university
2. The changes will automatically propagate to:
   - Homepage total unit count (sum of all universities)
   - University page "Units by Degree" section
   - University page total count

## Adding New Universities

To add data for UOA or UNSW:
1. Count units per degree in their respective degree pages
2. Update the counts in `unitCountsByUniversity.uoa` or `unitCountsByUniversity.unsw`
3. The homepage total will automatically update

## Future: Supabase Integration

Once Supabase is integrated, this file will be replaced with database queries:
- `getTotalUnits()` → SQL: `SELECT COUNT(*) FROM units`
- `getTotalUnitsByUniversity(slug)` → SQL: `SELECT COUNT(*) FROM units WHERE university_slug = $1`
- `getUnitCountByDegree(degree, uni)` → SQL: `SELECT COUNT(*) FROM units WHERE degree_slug = $1 AND university_slug = $2`

The current implementation serves as a temporary solution to ensure consistency across all pages.
