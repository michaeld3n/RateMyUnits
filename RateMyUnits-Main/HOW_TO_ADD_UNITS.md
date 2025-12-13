# How to Add Units - Automated System

## ✨ Overview

This system has been completely revamped to use a **SINGLE SOURCE OF TRUTH** approach. When you add a unit to one file, everything else updates automatically.

## 🎯 Current State

- **Total Units**: 1
- **Total Universities**: 1 (University of Sydney)
- **Total Degrees**: 9 (Commerce, Science, Engineering, Law, Arts & Social Sciences, Architecture, Design, Music, Education)
- **Units by Degree**:
  - **Commerce**: 1 unit (BUSS1000)
  - **Science**: 0 units
  - **Engineering**: 0 units
  - **Law**: 0 units
  - **Arts & Social Sciences**: 0 units
  - **Architecture**: 0 units
  - **Design**: 0 units
  - **Music**: 0 units
  - **Education**: 0 units

## 📝 How to Add a New Unit

### Step 1: Open the Data File
Open `lib/units-data.ts`

### Step 2: Add Your Unit
Add a new object to the `allUnits` array:

```typescript
export const allUnits: Unit[] = [
  { 
    id: 'buss1000', 
    code: 'BUSS1000', 
    name: 'Future of Business', 
    university: 'University of Sydney', 
    universitySlug: 'usyd', 
    level: 'Undergraduate', 
    faculty: 'Degree | Commerce', 
    majors: ['Commerce Core', 'Business'] 
  },
  // ADD YOUR NEW UNIT HERE:
  { 
    id: 'buss1020',  // lowercase unit code
    code: 'BUSS1020',  // uppercase unit code
    name: 'Quantitative Business Analysis',  // full name
    university: 'University of Sydney',  // full university name
    universitySlug: 'usyd',  // university slug
    level: 'Undergraduate',  // or 'Postgraduate'
    faculty: 'Degree | Commerce',  // IMPORTANT: "Degree | {DegreeName}"
    majors: ['Commerce Core', 'Business Analytics']  // array of majors
  },
];
```

### Step 3: Save the File
That's it! The unit will automatically:
- ✅ Appear on its degree page (filtered by faculty)
- ✅ Get its own detail page at `/university/usyd/unit/{id}`
- ✅ Become searchable
- ✅ Show its majors on both the degree page and unit page
- ✅ Be ready for Supabase integration

## 🔑 Important Field Rules

### `id` field
- Must be lowercase
- Must match the unit code (e.g., 'buss1000')
- Must be unique

### `code` field
- Must be uppercase
- Standard unit code format (e.g., 'BUSS1000')

### `faculty` field
**THIS IS CRITICAL** - Must follow this exact format:
```
"Degree | {DegreeName}"
```

Available degree names:
- `Commerce`
- `Science`
- `Engineering`
- `Law`
- `Arts & Social Sciences`
- `Architecture`
- `Design`
- `Music`
- `Education`
- `Medicine & Health`

**Examples**:
- ✅ `"Degree | Commerce"`
- ✅ `"Degree | Science"`
- ✅ `"Degree | Engineering"`
- ❌ `"Commerce"` (missing "Degree | ")
- ❌ `"Degree|Commerce"` (missing spaces)

### `majors` field
- Array of strings
- Can have multiple majors
- Will display as colored badges on the unit card and detail page
- Used for filtering on degree pages

**Examples**:
```typescript
majors: ['Accounting']  // Single major
majors: ['Accounting', 'Finance']  // Multiple majors
majors: ['Commerce Core', 'Business', 'International Business']  // Many majors
```

## 📊 How the Automation Works

### 1. Degree Pages (`/university/usyd/degree/commerce`)
The degree page automatically:
- Calls `getUnitsByDegree('commerce', 'usyd')`
- This filters all units where `faculty` includes `"Degree | Commerce"`
- Displays the count (e.g., "1 Unit")
- Lists all matching units with their majors
- Provides major filtering buttons

### 2. Unit Detail Pages (`/university/usyd/unit/buss1000`)
The unit detail page automatically:
- Looks up the unit by `id` in `allUnits`
- Displays all unit information
- Shows majors as badges
- All ratings are set to 0 (empty)
- Shows "No reviews yet"

### 3. Search Functionality
- Units are automatically searchable by code and name
- Search function is in `lib/units-data.ts`

## 🎨 Example: Adding Multiple Units

```typescript
export const allUnits: Unit[] = [
  // Existing unit
  { 
    id: 'buss1000', 
    code: 'BUSS1000', 
    name: 'Future of Business', 
    university: 'University of Sydney', 
    universitySlug: 'usyd', 
    level: 'Undergraduate', 
    faculty: 'Degree | Commerce', 
    majors: ['Commerce Core', 'Business'] 
  },
  
  // Add Commerce units
  { 
    id: 'acct1006', 
    code: 'ACCT1006', 
    name: 'Accounting and Financial Management', 
    university: 'University of Sydney', 
    universitySlug: 'usyd', 
    level: 'Undergraduate', 
    faculty: 'Degree | Commerce', 
    majors: ['Accounting', 'Finance'] 
  },
  
  // Add Science units
  { 
    id: 'biol1006', 
    code: 'BIOL1006', 
    name: 'Life on Earth', 
    university: 'University of Sydney', 
    universitySlug: 'usyd', 
    level: 'Undergraduate', 
    faculty: 'Degree | Science', 
    majors: ['Biology'] 
  },
  
  // Add Engineering units
  { 
    id: 'info1110', 
    code: 'INFO1110', 
    name: 'Introduction to Programming', 
    university: 'University of Sydney', 
    universitySlug: 'usyd', 
    level: 'Undergraduate', 
    faculty: 'Degree | Engineering', 
    majors: ['Computer Science', 'Software Engineering'] 
  },
];
```

## 🔄 What Updates Automatically

When you add a unit to `lib/units-data.ts`:

1. **Degree Page** (`/university/usyd/degree/{degreeSlug}`)
   - Unit count updates
   - Unit appears in the list
   - Major filter buttons update
   - Search works for the new unit

2. **Unit Detail Page** (`/university/usyd/unit/{unitId}`)
   - Page is automatically created
   - All information displays
   - Majors show as badges
   - Breadcrumb navigation works

3. **Search**
   - Unit is searchable by code and name
   - Appears in search results

4. **Database Structure**
   - Ready for Supabase integration
   - No schema changes needed

## 🚫 What NOT to Edit

**DO NOT** manually edit:
- `/app/university/[slug]/degree/[degreeSlug]/page.tsx` - This pulls from `units-data.ts`
- `/app/university/[slug]/unit/[unitId]/page.tsx` - This pulls from `units-data.ts`

**ONLY** edit:
- `/lib/units-data.ts` - The single source of truth

## ✅ Verification Checklist

After adding a unit, verify:
1. ☐ Go to `/university/usyd/degree/{degreeSlug}` - unit appears in list
2. ☐ Unit count is correct (e.g., "2 Units")
3. ☐ Click on the unit - detail page loads
4. ☐ Majors display correctly
5. ☐ All ratings show 0
6. ☐ "No reviews yet" message shows
7. ☐ Breadcrumb navigation works
8. ☐ Search for the unit by code - it appears

## 🎯 Next Steps: Supabase Integration

When ready to connect Supabase:
1. The data structure is already compatible
2. Replace `allUnits` array with Supabase query
3. Helper functions (`getUnitsByDegree`, etc.) will work the same way
4. No changes needed to page components

## 📚 Reference: All Available Degrees

Degree Slugs → Degree Names:
- `commerce` → Commerce
- `science` → Science
- `engineering` → Engineering
- `law` → Law
- `arts-social-sciences` → Arts & Social Sciences
- `architecture` → Architecture
- `design` → Design
- `music` → Music
- `education` → Education
- `medicine-health` → Medicine & Health

Remember: In the `faculty` field, use the full name with `"Degree | "` prefix!
