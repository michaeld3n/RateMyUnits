# 🎯 QUICK START - DATABASE SETUP

## ⚡ TL;DR - 3 Steps to Get Running

### 1️⃣ **Run SQL in Supabase** (2 minutes)
```
1. Go to: https://supabase.com/dashboard
2. Open project: lwqrebpvsqbyajuxzqxg
3. Click "SQL Editor" → "New Query"
4. Copy ALL of: supabase/clean-schema.sql
5. Paste and click "Run"
6. Should see: ✅ 3 universities created
```

### 2️⃣ **Sync Units** (30 seconds)
```
1. Open: http://localhost:3000
2. Type: ADMINPAGE (in search box)
3. Login with password from .env.local
4. Click: "🚀 Sync All Universities"
5. Should see: ✅ 208 units synced
```

### 3️⃣ **Setup Photo Storage** (2 minutes) - OPTIONAL
```
1. Go to Supabase Dashboard → Storage
2. Click "New Bucket"
3. Name: verification-files
4. Settings: Private, 5MB limit
5. Click "Create"
6. See: PHOTO_STORAGE_SETUP.md for details
```

### 4️⃣ **Test Review Submission** (1 minute)
```
1. Go to any unit page
2. Click "Write a Review"
3. Fill form and submit
4. Check Supabase → reviews table
5. Should see: ✅ Your review with status='pending'
```

---

## 📊 **What This Creates**

### **4 Simple Tables:**

**Universities** (3 rows)
```
usyd → University of Sydney
unsw → University of New South Wales
uoa  → University of Auckland
```

**Units** (208+ rows)
```
COMP1511 → Introduction to Programming
BUSS2000 → Business Analysis
...
```
- Linked to universities by `university_id`
- Only stores: code, name, ratings
- No faculty, major, or other frontend-only data

**Reviews** (unlimited rows)
```
Review #1 → COMP1511 → 4.5 stars → "Great unit!"
Review #2 → COMP1511 → 3.0 stars → "Too hard"
Review #3 → BUSS2000 → 5.0 stars → "Easy A"
...
```
- Linked to units by `unit_id`
- All reviews in ONE table
- Auto-aggregates when approved

**Verification Files** (photo storage)
```
Photo #1 → Review #1 → "verification-abc123.jpg"
Photo #2 → Review #5 → "verification-def456.jpg"
...
```
- Linked to reviews by `review_id`
- Stores photo path in Supabase Storage
- Auto-deletes after 7 days

---

## 🔄 **How It Works**

```
1. Student submits review for BUSS2000
   ↓
2. API finds unit: "WHERE code = 'BUSS2000'"
   ↓
3. API inserts review with status='pending'
   ↓
4. Admin approves review
   ↓
5. Database trigger auto-calculates new ratings
   ↓
6. Unit page shows updated average instantly
```

---

## ✅ **Verification**

After running SQL, check in Supabase SQL Editor:

```sql
-- Should return 3
SELECT COUNT(*) FROM universities;

-- Should return 0 (until you sync)
SELECT COUNT(*) FROM units;

-- Should return 0 (until users submit)
SELECT COUNT(*) FROM reviews;
```

After syncing units:

```sql
-- Should return 208
SELECT COUNT(*) FROM units WHERE university_id = (
  SELECT id FROM universities WHERE slug = 'usyd'
);
```

After submitting test review:

```sql
-- Should show your review
SELECT * FROM reviews ORDER BY created_at DESC LIMIT 1;
```

---

## 🚨 **Important Notes**

1. **No faculty/major in database** - Only code and name. Frontend handles display logic.

2. **One reviews table** - All reviews from all universities in one table. Filtered by `unit_id`.

3. **Auto-aggregation** - When you approve a review, ratings update automatically via trigger.

4. **RLS enabled** - Public can only see approved reviews. API can insert/update.

5. **Identifiers work like this:**
   - University: `slug='usyd'` → Find `id='abc-123...'`
   - Unit: `code='BUSS2000'` + `university_id='abc-123...'` → Find `id='xyz-789...'`
   - Review: Links to unit via `unit_id='xyz-789...'`

---

## 📁 **Files Created**

- `supabase/clean-schema.sql` → Run this in Supabase
- `DATABASE_FLOW.md` → Detailed explanation (read this for deep understanding)
- This file → Quick reference

---

## 🎉 **Ready to Go!**

1. ✅ Keys remain the same (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
2. ✅ Minimal schema (only essentials)
3. ✅ Auto-aggregation (ratings update automatically)
4. ✅ Scalable (handles millions of reviews)
5. ✅ Clean design (no unnecessary data)

**Now go run that SQL and sync those units!** 🚀
