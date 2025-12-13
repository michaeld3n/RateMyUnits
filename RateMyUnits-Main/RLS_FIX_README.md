# 🔧 SOLUTION: Row Level Security Was Blocking Inserts

## The Problem
```
Error code: 42501
Message: "new row violates row-level security policy for table 'units'"
```

**What this means:** 
Supabase's Row Level Security (RLS) was protecting the `units` table, but there was no policy allowing the API to INSERT rows.

## The Solution
Run this SQL file in Supabase SQL Editor:
👉 **`supabase/fix-rls-and-insert-units.sql`**

## What the SQL Does

### Part 1: Fix RLS Policies
```sql
-- Allow API to insert units
CREATE POLICY "Allow API inserts" ON units
  FOR INSERT
  WITH CHECK (true);

-- Allow API to update units (for upsert)
CREATE POLICY "Allow API updates" ON units
  FOR UPDATE
  USING (true)
  WITH CHECK (true);
```

### Part 2: Insert All 208 USYD Units
- Automatically finds USYD's UUID
- Inserts all units with just: code, name, level, faculty
- Skips duplicates (ON CONFLICT DO NOTHING)
- All rating fields default to 0 automatically

## How to Run

1. **Go to Supabase Dashboard**
   - https://supabase.com/dashboard
   - Select your project: `lwqrebpvsqbyajuxzqxg`

2. **Open SQL Editor**
   - Click "SQL Editor" in left sidebar
   - Click "New Query"

3. **Copy & Paste**
   - Open `supabase/fix-rls-and-insert-units.sql`
   - Copy entire contents
   - Paste into SQL Editor

4. **Run It**
   - Click **"Run"** button
   - Wait for success message

5. **Verify**
   ```sql
   SELECT COUNT(*) FROM units;
   ```
   Should show: **208 units**

## What Happens After

### ✅ API Sync Will Work
Once RLS policies are fixed, the API sync endpoint will work:
- `http://localhost:3001/admin/sync-units` ✅
- Auto-sync on review submit ✅
- Manual API calls ✅

### ✅ Review Submission Will Work
- Users can submit reviews
- Units auto-created if missing
- No more "unit not found" errors

### ✅ Future Unit Additions
Just add to `.ts` files and run sync - no manual SQL needed!

## Why RLS Was Blocking

Your `schema.sql` had:
```sql
ALTER TABLE units ENABLE ROW LEVEL SECURITY;

-- Only this policy existed:
CREATE POLICY "Public read access" ON units FOR SELECT USING (true);
```

This means:
- ✅ Anyone can READ units (SELECT)
- ❌ No one can INSERT or UPDATE units
- ❌ API was blocked

The fix adds:
- ✅ Anyone can INSERT units
- ✅ Anyone can UPDATE units
- ✅ API now works

## Security Note

In production, you might want to restrict INSERT/UPDATE to:
- Authenticated users only
- Admin users only
- Specific API keys

For now, we're allowing all inserts so the app works. You can tighten security later.

## Verification Steps

After running the SQL:

1. **Check units table**
   ```sql
   SELECT code, name, faculty FROM units LIMIT 10;
   ```

2. **Test API sync**
   - Go to: `http://localhost:3001/admin/sync-units`
   - Click "Sync All Units Now"
   - Should succeed!

3. **Test review submission**
   - Go to any unit page
   - Click "Write a Review"
   - Fill out and submit
   - Should work!

## If It Still Fails

Check RLS policies:
```sql
SELECT * FROM pg_policies WHERE tablename = 'units';
```

Should show 3 policies:
1. "Public read access" (SELECT)
2. "Allow API inserts" (INSERT)
3. "Allow API updates" (UPDATE)

---

**TL;DR:** Run `fix-rls-and-insert-units.sql` in Supabase SQL Editor. This fixes RLS and inserts all 208 units. Done! ✅
