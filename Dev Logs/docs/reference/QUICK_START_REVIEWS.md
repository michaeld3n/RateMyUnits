# Quick Start: See Reviews on Your Site

## The Issue
Your site can't display reviews because:
1. The vote system tables don't exist yet in Supabase
2. No test reviews have been inserted into the database

## Solution: Run These 2 SQL Scripts

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar

### Step 2: Run the Vote System Schema
1. Click **New Query**
2. Copy the entire contents of: `supabase/schema_votes.sql`
3. Paste into the SQL editor
4. Click **Run** (or press Cmd/Ctrl + Enter)
5. You should see: "Success. No rows returned"

### Step 3: Insert Test Reviews
1. Click **New Query** again
2. Copy the entire contents of: `supabase/INSERT_TEST_REVIEWS_HERE.sql`
3. Paste into the SQL editor
4. Click **Run**
5. You should see a table with 3 reviews returned

### Step 4: View on Your Site
1. Make sure your dev server is running: `npm run dev`
2. Visit: http://localhost:3000/university/usyd/unit/buss1000
3. You should now see **3 reviews** with like/dislike buttons!

## Troubleshooting

### "relation 'reviews' does not exist"
- You need to run the main schema first: `supabase/schema.sql`
- This creates the base tables (universities, units, reviews)

### "No reviews showing on the page"
- Check that reviews have `status = 'approved'` in the database
- Verify the unit code matches exactly ('BUSS1000')

### "Cannot connect to Supabase"
- Check your `.env.local` file has the correct credentials:
  ```
  NEXT_PUBLIC_SUPABASE_URL=your_project_url
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
  ```

### "Like/dislike buttons not working"
- Make sure you ran `schema_votes.sql` first
- Check browser console for API errors

## What You'll See

After running the scripts, BUSS1000 will have:
- ⭐ **Average Rating**: 3.3/5.0 (calculated from 3 reviews)
- 📊 **Total Reviews**: 3
- **Component ratings** updated with averages

### The 3 Reviews:
1. **Alex M.** - 4.5★ (24 likes, 2 dislikes) - Positive review
2. **Jordan K.** - 3.0★ (12 likes, 8 dislikes) - Mixed review
3. **Sam T.** - 2.5★ (7 likes, 15 dislikes) - Critical review

Each review displays:
- Name and date
- Full review text
- Study tips
- All component ratings
- Working like/dislike buttons
