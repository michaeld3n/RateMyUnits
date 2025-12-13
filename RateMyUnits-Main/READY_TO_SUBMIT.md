# 🚀 READY TO SUBMIT - QUICK CHECKLIST

## ✅ **Your System is Already Integrated!**

The review submission is **fully coded and ready**. Just need to set up the database!

---

## 📋 **3-Step Setup (Do This First)**

### **1. Run SQL Schema** ⏱️ 2 minutes
```
✅ Go to: https://supabase.com/dashboard
✅ Open project: lwqrebpvsqbyajuxzqxg
✅ Click: SQL Editor → New Query
✅ Copy ALL of: supabase/clean-schema.sql
✅ Paste and Run
✅ Verify: SELECT COUNT(*) FROM universities; -- Should return 3
```

### **2. Sync Units** ⏱️ 1 minute
```
✅ Open: http://localhost:3000
✅ Type: ADMINPAGE (in search box)
✅ Login with password from .env.local
✅ Click: "🚀 Sync All Universities"
✅ Verify: Should see "208 units synced"
```

### **3. Create Storage Bucket** ⏱️ 2 minutes (OPTIONAL - for photos)
```
✅ Go to: Supabase Dashboard → Storage
✅ Click: New Bucket
✅ Name: verification-files
✅ Settings: Private, 5MB limit
✅ Create
✅ Run storage policies SQL (see PHOTO_STORAGE_SETUP.md)
```

---

## 🧪 **Test Review Submission**

### **Submit a Test Review:**
```
1. Go to: http://localhost:3000/university/usyd/unit/comp1511/review
2. Fill form:
   ✅ Select verification (photo or skip)
   ✅ Rate all 12 dimensions (must rate all)
   ✅ Select semester & year (required)
   ✅ Choose display name or anonymous
   ✅ Accept guidelines checkbox
3. Click "Submit for Review"
4. Redirected to thank you page
```

### **Verify in Supabase:**
```sql
-- Run in Supabase SQL Editor
SELECT 
  r.id,
  u.code,
  uni.slug,
  r.overall_rating,
  r.display_name,
  r.semester,
  r.year,
  r.status,
  r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
JOIN universities uni ON u.university_id = uni.id
ORDER BY r.created_at DESC
LIMIT 1;
```

**Expected Result:**
```
✅ code = "COMP1511"
✅ slug = "usyd"
✅ overall_rating = 4.2 (or whatever you rated)
✅ display_name = "Your Name" or "Anonymous Student"
✅ semester = "Semester 1"
✅ year = 2025
✅ status = "pending"
✅ created_at = (just now)
```

---

## 🎯 **What Gets Automatically Captured**

When you submit from: `/university/usyd/unit/comp1511/review`

The system automatically knows:
```
✅ University = "usyd" (from URL)
✅ Unit ID = "comp1511" (from URL)
✅ Unit Code = "COMP1511" (looked up)
✅ Unit Name = "Introduction to Programming" (looked up)
```

Plus everything from the form:
```
✅ All 12 ratings
✅ Review text
✅ Study tips
✅ Semester & year
✅ Display name
✅ Verification type
✅ Photo (if uploaded)
```

**No manual entry needed for identifiers - it's automatic!** 🎉

---

## ✅ **Current Status**

| Component | Status |
|-----------|--------|
| Review page form | ✅ Fully integrated |
| URL identifier extraction | ✅ Automatic |
| API endpoint | ✅ Ready |
| Database schema | ⏳ Need to run SQL |
| Units in database | ⏳ Need to sync |
| Photo storage | ⏳ Optional - create bucket |

---

## 🎉 **Once Setup Complete:**

You can:
1. ✅ Visit ANY unit review page
2. ✅ Fill out the form
3. ✅ Submit
4. ✅ Review goes to Supabase with ALL identifiers
5. ✅ Approve in Supabase
6. ✅ Watch ratings auto-update
7. ✅ See review on unit page

**Everything is already coded and ready to go!** 🚀

---

## 📞 **If Something Doesn't Work:**

### **"Unit not found in database"**
→ Run Step 2 (Sync Units)

### **"Failed to submit review"**
→ Run Step 1 (SQL Schema)

### **"Photo upload failed"**
→ Run Step 3 (Storage Bucket) - or just select "Skip Verification"

### **Review submitted but not showing**
→ Reviews start as "pending" - need admin approval in Supabase

### **Need to approve review:**
```sql
-- Find your review
SELECT id, review_text, status FROM reviews ORDER BY created_at DESC LIMIT 1;

-- Approve it
UPDATE reviews SET status = 'approved' WHERE id = 'your-review-id-here';

-- Check unit ratings updated
SELECT code, overall_rating, total_reviews FROM units WHERE code = 'COMP1511';
```

---

## 🎯 **Summary**

**Your code is ready!** Just need to:
1. ✅ Run SQL in Supabase (one time)
2. ✅ Sync units (one time)
3. ✅ Submit a test review
4. ✅ Check it in Supabase
5. ✅ Approve it
6. ✅ See it on the site!

**That's it! No code changes needed - everything is already integrated!** 🎊
