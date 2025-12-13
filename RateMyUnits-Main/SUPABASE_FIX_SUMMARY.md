# 🎯 SUPABASE CONNECTION - FINAL ANSWER

## The Problem
Your Supabase **IS connected correctly**, but Row Level Security (RLS) policies are blocking data operations.

## The Solution
Run **ONE SQL file** to fix everything: `supabase/policies.sql`

---

## 📋 Step-by-Step Fix

### 1. Go to Supabase Dashboard
https://supabase.com/dashboard/project/moyzkmqfwbpvffpkvggu

### 2. Open SQL Editor
- Click **SQL Editor** in left sidebar
- Click **New Query**

### 3. Copy & Run Policies
- Open file: `supabase/policies.sql`
- Copy entire content
- Paste in SQL Editor
- Click **Run**

### 4. Done! ✅

---

## 🧪 Test After Setup

Run this command to verify:
```bash
./test-supabase.sh
```

Expected output:
```
✅ Connected successfully
✅ INSERT works!
✅ SELECT works!
✅ Test data cleaned up
🎉 SUCCESS! All tests passed!
```

---

## 📊 What's Currently Set Up

### ✅ Working:
- Connection to Supabase
- Database tables with correct schema
- Photo verification columns
- Storage bucket "verification-photos"
- Environment variables

### ⚠️ Missing (Fix with policies.sql):
- INSERT policy for reviews
- SELECT policy for reviews
- Verification codes policies
- Storage bucket policies

---

## 🤔 Which Schema File?

**Answer: You DON'T need to run any schema file!**

Your database already has:
- ✅ All tables created
- ✅ Photo verification support
- ✅ Correct structure

You **already ran `schema-final.sql`** (or equivalent). 
Now you just need the **policies** to unlock it.

---

## 📁 File Summary

### Files You Have:
1. ✅ `supabase/schema-final.sql` - Your current DB structure (already applied)
2. ✅ `supabase/schema.sql` - Older version (ignore this)
3. ✅ `supabase/policies.sql` - **RUN THIS NOW**
4. ✅ `test-supabase.sh` - Test script (use after policies)

### What to Run:
**ONLY `supabase/policies.sql`** in SQL Editor

---

## 🚀 After Setup Works

Once policies are applied, you can:
1. Submit reviews through your website
2. View reviews on unit pages
3. Upload student ID photos
4. Send verification emails (needs SendGrid/Resend API key)

---

## 🆘 If Something Goes Wrong

### Error: "Policy already exists"
```sql
-- Run this first to remove old policies:
DROP POLICY IF EXISTS "Allow public insert on reviews" ON reviews;
DROP POLICY IF EXISTS "Allow public read on reviews" ON reviews;
-- Then run policies.sql again
```

### Error: "Permission denied"
- Make sure you're logged into the correct Supabase project
- Verify project URL: moyzkmqfwbpvffpkvggu

### Test keeps failing
1. Check Supabase Dashboard → Authentication → Policies
2. Verify policies exist for `reviews` table
3. Try refreshing the page
4. Run `./test-supabase.sh` again

---

## ✅ Summary

**Current Status:** Connection works, but blocked by missing policies

**Fix:** Run `supabase/policies.sql` (2 minutes)

**Then:** Run `./test-supabase.sh` to verify

**Result:** Fully functional review system! 🎉
