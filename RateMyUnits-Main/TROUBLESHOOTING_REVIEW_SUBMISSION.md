# Review Submission Troubleshooting Guide

## Current Issue: Empty Error Response

**Symptom**: Console shows `API Error Response: {}`

This means the API is failing but not returning proper error details.

## Step-by-Step Debugging

### 1. Check Server Console (Terminal)
The most important step! Look at your terminal where `npm run dev` is running.

**What to look for:**
```
📥 Review submission API called
📝 Review data received: { unitCode: 'COMP1511', reviewCode: '1234567890', ... }
💾 Inserting review into database...
```

**If you see an error like:**
```
❌ Supabase error: { ... }
column "review_code" of relation "reviews" does not exist
```

→ **Solution**: Run the database migration (see below)

### 2. Check if Supabase is Configured

**Verify `.env.local` exists and has:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

**Test**:
```bash
# Check if file exists
cat .env.local
```

### 3. Run Database Migration

The `review_code` column needs to be added to your database.

**Option A: Via Supabase Dashboard** (Recommended)
1. Go to https://app.supabase.com
2. Select your project
3. Click **SQL Editor** in left sidebar
4. Click **New Query**
5. Copy and paste this SQL:

```sql
-- Add review_code column to reviews table
ALTER TABLE reviews 
ADD COLUMN IF NOT EXISTS review_code TEXT UNIQUE;

-- Add index for quick lookup by review code
CREATE INDEX IF NOT EXISTS idx_reviews_code ON reviews(review_code);

-- Add comment to explain the column
COMMENT ON COLUMN reviews.review_code IS '10-digit unique code for raffle tracking (1000000000-1899999999)';
```

6. Click **Run** (or press Cmd/Ctrl + Enter)
7. Should see: "Success. No rows returned"

**Option B: Check if Column Already Exists**

Run this query to check:
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'reviews' AND column_name = 'review_code';
```

If it returns a row, the column exists!
If it returns nothing, you need to run the migration.

### 4. Check Unit Exists in Database

The unit you're trying to review must exist in the database.

**Check with SQL:**
```sql
SELECT id, code, name FROM units WHERE code = 'COMP1511';
```

**If not found:**
- Add the unit to your `lib/data/{university}-units.ts` file
- Run the sync-units API to import it

### 5. Check Review Permissions (RLS)

Your Supabase might have Row Level Security enabled.

**Quick fix in Supabase:**
```sql
-- Allow anyone to insert reviews (for testing)
CREATE POLICY "Allow public inserts" ON reviews
  FOR INSERT TO anon
  WITH CHECK (true);
```

### 6. Common Errors and Solutions

| Error | Solution |
|-------|----------|
| `column "review_code" ... does not exist` | Run migration (Step 3) |
| `Database not configured` | Check `.env.local` (Step 2) |
| `Unit not found in database` | Add unit and sync (Step 4) |
| `new row violates row-level security policy` | Fix RLS policies (Step 5) |
| `duplicate key value violates unique constraint` | Review code collision (extremely rare, try again) |

### 7. Test with Simple Review

Try submitting a minimal review:
- Fill all 12 ratings
- Enter review text
- Skip verification (choose "Skip Verification")
- Don't send email copy
- Submit

This eliminates email/verification issues.

### 8. Enable Debug Mode

I've added detailed logging to the API. Check your server terminal for:

```
📥 Review submission API called
📝 Review data received: {...}
💾 Inserting review into database...
✅ Review inserted successfully: abc-123-def
```

Or error messages:
```
❌ Supabase error: {...}
Error details: {...}
```

## Quick Fix Checklist

Run these in order:

- [ ] Check `.env.local` has Supabase credentials
- [ ] Restart dev server: `npm run dev`
- [ ] Run database migration in Supabase SQL Editor
- [ ] Try submitting review again
- [ ] Check server terminal for detailed error
- [ ] If still failing, share the full error from terminal

## Still Not Working?

### Get Detailed Error Info

1. **Browser Console** (F12): Look for the full error message
2. **Server Terminal**: This has the real error details
3. **Supabase Dashboard** → Logs: Shows database errors

### Share This Info:

When asking for help, include:
1. Full error from browser console
2. Full error from server terminal
3. Result of this SQL query:
```sql
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'reviews';
```

## Testing Database Connection

Quick test in Supabase SQL Editor:

```sql
-- Test 1: Can you query units?
SELECT COUNT(*) FROM units;

-- Test 2: Can you query reviews?
SELECT COUNT(*) FROM reviews;

-- Test 3: Does review_code column exist?
SELECT review_code FROM reviews LIMIT 1;
```

If Test 3 fails with "column does not exist", run the migration!

---

## Most Likely Fix

**95% of the time, the issue is:**
1. Missing `review_code` column → Run migration
2. Missing `.env.local` credentials → Add them
3. Unit doesn't exist → Sync units

Run the migration SQL in Supabase dashboard and try again! 🚀
