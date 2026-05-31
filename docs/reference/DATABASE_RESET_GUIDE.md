# 🔄 Database Reset & Update Guide

## What Changed
- ✅ Removed email verification completely
- ✅ Only Photo OR Skip verification
- ✅ Updated rating component names to match your current UI
- ✅ Cleaner schema with better documentation
- ✅ No verification_codes table needed

---

## 🚀 Step-by-Step Instructions

### Step 1: Backup (Optional but Recommended)
If you have any test data you want to keep:
1. Go to Supabase Dashboard → Table Editor
2. Click "reviews" table
3. Export to CSV (if needed)

### Step 2: Drop All Tables
1. Go to: https://supabase.com/dashboard/project/moyzkmqfwbpvffpkvggu
2. Click **SQL Editor** → **New Query**
3. Copy content from: `supabase/drop-all-tables.sql`
4. Paste and click **Run**
5. Verify you see: "All tables dropped successfully!"

### Step 3: Create New Schema
1. Stay in SQL Editor
2. Click **New Query**
3. Copy content from: `supabase/schema-clean.sql`
4. Paste and click **Run**
5. Wait for completion (~5-10 seconds)
6. Verify you see: "Reviews table created successfully!"

### Step 4: Test Connection
```bash
./test-supabase.sh
```

Expected output:
```
✅ Connected successfully
✅ INSERT works!
✅ SELECT works!
🎉 SUCCESS!
```

---

## 📊 New Database Structure

### Reviews Table
- **12 Rating Components:**
  - Academic (6): Lecturer, Difficulty, Workload, Ease of Grading, Teaching Quality, Support Availability
  - Student Experience (6): Enjoyment, Stress, Value for Effort, Career Relevance, Learning Value, Satisfaction
- **Verification:** Photo OR Skip (no email)
- **Auto-calculated:** Overall rating (average of 12)
- **Auto-cleanup:** Photos deleted when approved

### No Other Tables Needed
- ❌ No verification_codes table
- ❌ No units table
- ❌ No universities table
- ✅ Just reviews table + views

---

## 🔍 Verification Options

### Option 1: Photo Verification
- Student uploads photo of student ID
- Stored temporarily in `verification-photos` bucket
- Auto-deleted when review approved
- Sets `is_verified = true`

### Option 2: Skip Verification
- No photo required
- User can submit immediately
- Sets `is_verified = false`
- Still gets moderated before approval

---

## 📝 Rating Components Mapping

### Frontend → Database:
```
Lecturer Quality         → rating_lecturer
Difficulty              → rating_difficulty
Workload                → rating_workload
Ease of Grading         → rating_ease_of_grading
Teaching Quality        → rating_teaching_quality
Support Availability    → rating_support_availability
Enjoyment               → rating_enjoyment
Deadlines & Stress      → rating_stress
Value for Effort        → rating_value_for_effort
Career Relevance        → rating_career_relevance
Learning Value          → rating_learning_value
Overall Student Exp.    → rating_satisfaction
```

All on 0-5 scale (0.5 increments allowed)

---

## 🎯 After Reset

### What Works Now:
1. ✅ Submit reviews with 12 ratings
2. ✅ Upload student ID photo OR skip
3. ✅ View approved reviews
4. ✅ Auto-calculate overall rating
5. ✅ Moderation workflow

### What's Different:
1. ❌ No email verification
2. ❌ No verification codes
3. ✅ Simpler, cleaner database
4. ✅ Faster submissions

---

## 🆘 Troubleshooting

### Error: "permission denied for schema public"
- Your user doesn't have permission
- Contact Supabase support or use project owner account

### Error: "relation still exists"
- Some tables didn't drop
- Run drop-all-tables.sql again
- Or manually delete from Table Editor

### Test script fails
- Make sure you ran schema-clean.sql
- Check policies were created
- Verify storage bucket exists

---

## ✅ Verification Checklist

After running both SQL files:

- [ ] Go to Supabase → Table Editor
- [ ] See "reviews" table with all columns
- [ ] No "verification_codes" table (good!)
- [ ] Go to Storage → See "verification-photos" bucket
- [ ] Run `./test-supabase.sh` → See SUCCESS
- [ ] Try submitting review on website
- [ ] Check Supabase → reviews table → See new row

---

## 📋 Files Summary

1. **supabase/drop-all-tables.sql** - Run FIRST to clear database
2. **supabase/schema-clean.sql** - Run SECOND to create new schema
3. **test-supabase.sh** - Run to verify everything works

**Total time: 5 minutes**

---

## 🎉 You're Done!

Your database is now:
- ✅ Clean and updated
- ✅ Matches your current UI
- ✅ No email verification complexity
- ✅ Ready to accept reviews

Test it by submitting a review on your website!
