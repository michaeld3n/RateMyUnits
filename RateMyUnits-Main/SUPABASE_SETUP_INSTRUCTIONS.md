# 🔧 Supabase Setup Guide - COMPLETE INSTRUCTIONS

## ✅ Current Status

**Good News:** Your Supabase is connected and has the correct schema with photo verification support!

**Issue Found:** Row Level Security (RLS) policies are missing, which blocks review submissions.
yay
---

## 🚀 Quick Fix (5 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to: https://supabase.com/dashboard/project/moyzkmqfwbpvffpkvggu
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**

### Step 2: Run the Policies Script
1. Open the file: `supabase/policies.sql`
2. Copy ALL the content
3. Paste into the SQL Editor
4. Click **Run** (or press Cmd/Ctrl + Enter)

### Step 3: Verify It Worked
You should see output showing:
- ✅ Multiple policies created
- ✅ List of policies for `reviews` and `verification_codes` tables
- ✅ RLS status showing `rowsecurity = true`

---

## 🧪 Test the Connection

After running the policies, test your connection:

```bash
node test-review-submission.js
```

You should see:
```
✅ Review inserted successfully!
✅ Test review deleted
🎉 SUCCESS! Your Supabase connection is working perfectly!
```

---

## 📋 What Each Policy Does

### Reviews Table:
- **Insert Policy**: Allows anyone to submit reviews (anonymous or logged in)
- **Select Policy**: Allows anyone to view reviews on unit pages
- **Update Policy**: Allows users to edit pending reviews
- **Delete Policy**: Allows users to delete pending reviews

### Verification Codes Table:
- Allows creating and checking verification codes for email verification

### Storage Bucket (verification-photos):
- Allows uploading student ID photos
- Allows reading uploaded photos
- Allows deleting photos after approval

---

## 🔍 Understanding the Issue

**What is Row Level Security (RLS)?**
- Supabase enables RLS by default on all tables
- RLS blocks ALL access unless you create specific policies
- Policies define WHO can do WHAT on which rows

**Your Situation:**
- ✅ Tables exist with correct structure
- ✅ Connection works
- ❌ No policies = No access
- ✅ Running `policies.sql` fixes this instantly

---

## 📊 After Setup - What You Can Do

Once policies are in place, your application can:
1. ✅ Accept review submissions from students
2. ✅ Display reviews on unit pages
3. ✅ Send verification emails
4. ✅ Upload student ID photos
5. ✅ Store data securely in Supabase

---

## 🎯 Next Steps After This Fix

### Immediate (Required):
1. ✅ Run `supabase/policies.sql` in SQL Editor
2. ✅ Test with `test-review-submission.js`
3. ✅ Try submitting a real review through your website

### Soon (Recommended):
1. Set up email service (SendGrid/Resend) for verification emails
2. Test photo upload functionality
3. Set up admin panel for moderating reviews

### Later (Optional):
1. Add more sophisticated policies (rate limiting, spam prevention)
2. Set up backup procedures
3. Monitor usage and quotas

---

## ❓ FAQ

**Q: Will running policies.sql break anything?**
A: No! It only ADDS permissions. Your data is safe.

**Q: Is this secure?**
A: Yes! The policies allow public review submission but pending reviews can be moderated before approval.

**Q: Do I need to run schema-final.sql?**
A: No! Your database already has the correct schema. You only need policies.sql.

**Q: What about the storage bucket?**
A: Great! You already created `verification-photos`. The policies will enable file uploads.

---

## 🐛 Troubleshooting

### If policies fail to create:
```sql
-- First, check if they already exist:
SELECT policyname FROM pg_policies WHERE tablename = 'reviews';

-- If they exist, drop them first:
DROP POLICY IF EXISTS "Allow public insert on reviews" ON reviews;
DROP POLICY IF EXISTS "Allow public read on reviews" ON reviews;
-- ... then run policies.sql again
```

### If test still fails after running policies:
1. Refresh your Supabase dashboard
2. Check the "Policies" tab under "Authentication" → "Policies"
3. Verify you see policies for `reviews` table
4. Try running the test again

---

## 📞 Summary

**Action Required (NOW):**
1. Go to Supabase SQL Editor
2. Run `supabase/policies.sql`
3. Done! ✅

**Time Required:** 2 minutes

**Your connection is working - you just need these policies to unlock it!** 🚀
