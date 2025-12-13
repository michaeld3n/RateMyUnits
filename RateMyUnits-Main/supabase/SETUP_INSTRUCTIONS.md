# Supabase Setup Instructions

## ⚠️ Current Issue
**Error:** "Unit not found in database"

**Cause:** The `units` table in your Supabase database is empty. You need to populate it with unit data.

## 🔧 Solution: Run SQL Scripts in Order

### Step 1: Verify Schema is Set Up
1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project (lwqrebpvsqbyajuxzqxg)
3. Go to **SQL Editor**
4. Check if you have these tables (go to **Table Editor**):
   - ✅ `universities` (should have 1 row: USYD)
   - ✅ `units` (currently empty - **this is the problem!**)
   - ✅ `reviews` (empty)
   - ✅ `verification_files` (empty)

### Step 2: Insert USYD Units
1. Open the file: `supabase/insert-usyd-units.sql`
2. Copy the entire contents
3. Go to **SQL Editor** in Supabase
4. Click **New Query**
5. Paste the SQL
6. Click **Run**
7. You should see: "Successfully inserted USYD units!"

### Step 3: Verify Units Were Inserted
1. Go to **Table Editor** → `units` table
2. You should now see **101 units** for USYD
3. Check that INFO1111 exists (the test unit)

### Step 4: Test Review Submission
1. Go to your app: http://localhost:3001
2. Navigate to any unit (e.g., INFO1111)
3. Click "Write a Review"
4. Fill out the form completely:
   - ✅ Select verification method (Photo or Skip)
   - ✅ Upload photo if choosing photo verification
   - ✅ Choose display name or anonymous
   - ✅ Rate ALL 12 rating components
   - ✅ Select semester and year
   - ✅ Accept guidelines
5. Click "Submit for Review"
6. Should redirect to `/review-submitted` page

### Step 5: Check Review Was Saved
1. Go to Supabase **Table Editor** → `reviews` table
2. You should see your review with:
   - `status: 'pending'`
   - All your ratings saved
   - `unit_id` pointing to the correct unit
   - `verification_file_url` if you uploaded a photo

## 📊 What Happens When You Submit a Review

1. **Frontend** (`review/page.tsx`):
   - Collects all form data
   - Converts photo to base64 (if applicable)
   - Calculates overall rating from 12 dimensions
   - Sends POST to `/api/reviews/submit`

2. **API Route** (`/api/reviews/submit/route.ts`):
   - Looks up unit UUID by code (e.g., INFO1111)
   - **THIS IS WHERE IT FAILS IF UNITS TABLE IS EMPTY**
   - Uploads photo to `verification-files` bucket
   - Inserts review into `reviews` table
   - Returns success/error

3. **Database** (Supabase):
   - Stores review with `status='pending'`
   - Awaits manual moderation/approval
   - When approved, triggers update to unit aggregate ratings

## 🎯 After Setup

Once units are inserted:
- ✅ Review submissions will work
- ✅ Reviews saved to database with pending status
- ✅ Verification photos uploaded to storage
- ✅ Unit pages will show "0 reviews" until you approve them
- ✅ You can manually approve reviews in Supabase Table Editor by changing `status` to 'approved'

## 🔐 Environment Variables

Make sure your `.env.local` has:
```
NEXT_PUBLIC_SUPABASE_URL=https://lwqrebpvsqbyajuxzqxg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3cXJlYnB2c3FieWFqdXh6cXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5MDU1MzYsImV4cCI6MjA3ODQ4MTUzNn0.YkFDohJTHpqtOyiO1HTaCQyMwY5D6-wL5KMBW_ZC-JI
```

These are already set correctly!

## 🚀 Quick Test Command

After inserting units, you can test with this SQL query in Supabase:
```sql
SELECT code, name FROM units WHERE code = 'INFO1111';
```

Should return:
```
code      | name
INFO1111  | Computing 1A Professionalism
```

If this works, your review submission will work too!
