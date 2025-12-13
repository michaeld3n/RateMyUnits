# Per-University Sync Guide

## Overview

The admin sync page now supports syncing units **per university** or all at once. This makes it easy to add new universities incrementally without re-syncing everything.

## Features

### 1. **Select University Dropdown**
- Choose a specific university (e.g., USYD, UOA, UNSW)
- Or select "All Universities" to sync everything

### 2. **Smart Sync Button**
- Changes text based on selection:
  - "🚀 Sync All Universities" (when "All" selected)
  - "🚀 Sync USYD Units" (when USYD selected)
  - "🚀 Sync UOA Units" (when UOA selected)

### 3. **Status Breakdown**
- Shows units count for each university
- Displays "⚠️ Needs sync" if counts don't match
- Updates automatically after sync

## How to Use

### First Time Setup (Database is Empty)

1. **Option A: Run the Fix Script**
   ```sql
   -- Run this in Supabase SQL Editor
   -- File: supabase/fix-rls-and-insert-units.sql
   ```
   This will:
   - Add missing RLS policies
   - Insert all 208 USYD units

2. **Option B: Recreate Database**
   ```sql
   -- Drop all tables
   -- Then run: supabase/schema.sql
   ```
   The updated schema.sql now includes RLS policies, so sync will work automatically.

### Adding Units for New University

1. Create new file: `lib/data/uoa-units.ts`
   ```typescript
   export const uoaUnits = [
     {
       id: 'uoa-001',
       code: 'COMPSCI101',
       name: 'Intro to Computer Science',
       faculty: 'Science',
       majors: []
     },
     // ... more units
   ];
   ```

2. Add to `lib/units-data.ts`:
   ```typescript
   import { uoaUnits } from './data/uoa-units';
   
   export const allUnits = [
     ...usydUnits.map(u => ({ ...u, universitySlug: 'usyd' })),
     ...uoaUnits.map(u => ({ ...u, universitySlug: 'uoa' })),
   ];
   ```

3. Add university to Supabase `universities` table:
   ```sql
   INSERT INTO universities (slug, name, location)
   VALUES ('uoa', 'University of Auckland', 'Auckland, New Zealand');
   ```

4. Go to admin page: `http://localhost:3001/admin/sync-units`

5. Click "Check Status" to verify new university appears

6. Select "University of Auckland" from dropdown

7. Click "🚀 Sync UOA Units"

8. Done! ✅

### Updating Existing Units

1. Edit the unit in TypeScript file (e.g., change name, faculty)

2. Go to admin page

3. Select the university or "All Universities"

4. Click sync button

5. The `upsert` operation will update existing units automatically

## API Usage

### Sync All Universities
```bash
curl -X POST http://localhost:3001/api/admin/sync-units
```

### Sync Specific University
```bash
curl -X POST http://localhost:3001/api/admin/sync-units?university=usyd
curl -X POST http://localhost:3001/api/admin/sync-units?university=uoa
curl -X POST http://localhost:3001/api/admin/sync-units?university=unsw
```

### Check Status
```bash
curl http://localhost:3001/api/admin/sync-units
```

## Technical Details

### Duplicate Handling
- Uses `ON CONFLICT (university_id, code) DO UPDATE`
- Safe to run multiple times
- Updates existing units if they changed

### Batch Processing
- Processes 50 units per batch
- Prevents timeout on large datasets
- Continues even if one batch fails

### RLS Policies Required
The database needs these policies on the `units` table:
```sql
-- Allow API to insert units
CREATE POLICY "Allow API inserts" ON units
  FOR INSERT WITH CHECK (true);

-- Allow API to update units
CREATE POLICY "Allow API updates" ON units
  FOR UPDATE USING (true) WITH CHECK (true);

-- Allow public to read units
CREATE POLICY "Public read access" ON units
  FOR SELECT USING (true);
```

These are now included in `schema.sql` by default.

## Troubleshooting

### Error: "new row violates row-level security policy"
**Solution:** Run `fix-rls-and-insert-units.sql` or recreate database with updated `schema.sql`

### Error: "No university found for slug"
**Solution:** Make sure the university exists in the `universities` table first

### Error: "Failed to insert any units"
**Solution:** 
1. Check that `schema.sql` has been run
2. Verify `universities` table has at least one row
3. Check that RLS policies exist (run fix script)

### Units show "Needs sync" after syncing
**Solution:** Refresh the page or click "Check Status" again

## Best Practices

1. **Always sync after adding units** to TypeScript files
2. **Sync per university** when adding new schools (faster, cleaner logs)
3. **Sync all** when doing major updates across multiple universities
4. **Check status first** to see what needs syncing
5. **Keep university slugs consistent** (lowercase, no spaces)

## Files Modified

- ✅ `app/admin/sync-units/page.tsx` - Added university selector dropdown
- ✅ `app/api/admin/sync-units/route.ts` - Added `?university=slug` parameter support
- ✅ `supabase/schema.sql` - Added RLS policies for INSERT/UPDATE
- ✅ `supabase/fix-rls-and-insert-units.sql` - One-time fix for existing databases

## Next Steps

Once you've fixed the RLS issue (run either fix script or recreate database), you can:
1. ✅ Sync USYD units via admin page
2. ✅ Add new universities incrementally
3. ✅ Update units without manual SQL
4. ✅ Scale to dozens of universities easily

Enjoy automatic unit syncing! 🎉
