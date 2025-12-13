# 🗄️ RATEMYUNITS DATABASE - COMPLETE FLOW GUIDE

## 📋 **STEP-BY-STEP SETUP PROCESS**

### **1️⃣ Run the SQL Schema**
1. Go to: https://supabase.com/dashboard
2. Open your project: `lwqrebpvsqbyajuxzqxg`
3. Click **SQL Editor** in sidebar
4. Click **New Query**
5. Copy entire contents of `supabase/clean-schema.sql`
6. Paste into SQL Editor
7. Click **Run** (or press Cmd/Ctrl + Enter)

**Expected Result:**
```
✅ Tables dropped (if existed)
✅ 3 tables created: universities, units, reviews
✅ Trigger created: update_unit_ratings()
✅ RLS policies enabled
✅ 3 universities inserted: USYD, UNSW, UOA
```

---

### **2️⃣ Verify Database Setup**
Run this query in SQL Editor to check:
```sql
SELECT 
  'universities' as table_name, 
  COUNT(*) as row_count 
FROM universities
UNION ALL
SELECT 
  'units' as table_name, 
  COUNT(*) as row_count 
FROM units
UNION ALL
SELECT 
  'reviews' as table_name, 
  COUNT(*) as row_count 
FROM reviews;
```

**Expected Output:**
```
universities | 3
units        | 0    ← Empty at first
reviews      | 0    ← Empty at first
```

---

### **3️⃣ Sync Units to Database**

**Option A: Use Admin Dashboard (Easiest)**
1. Open your site: http://localhost:3000
2. Type `ADMINPAGE` in search box → Press Enter
3. Login with password from `.env.local`
4. In "Quick Sync Units" section:
   - Select "🌍 All Universities"
   - Click "🚀 Sync All Universities"
5. Wait for success message

**Option B: Use API Directly**
```bash
curl -X POST http://localhost:3000/api/admin/sync-units
```

**Expected Result:**
```json
{
  "success": true,
  "message": "All units synced successfully",
  "unitsInserted": 208,
  "summary": [
    { "university": "USYD", "units": 208 }
  ]
}
```

---

### **4️⃣ Verify Units Were Synced**
Run in SQL Editor:
```sql
-- Count units per university
SELECT 
  u.name as university,
  COUNT(un.id) as total_units
FROM universities u
LEFT JOIN units un ON un.university_id = u.id
GROUP BY u.name
ORDER BY u.name;
```

**Expected Output:**
```
University of Sydney         | 208
University of New South Wales | 0
University of Auckland        | 0
```

View some units:
```sql
SELECT code, name FROM units LIMIT 10;
```

---

## 🔄 **HOW THE SYSTEM WORKS**

### **Database Structure:**
```
┌─────────────────────┐
│   UNIVERSITIES      │
│  (3 rows total)     │
├─────────────────────┤
│ id   │ slug │ name │
├─────────────────────┤
│ abc  │ usyd │ ...  │ ───┐
│ def  │ unsw │ ...  │    │
│ ghi  │ uoa  │ ...  │    │
└─────────────────────┘    │
                           │
                           ▼
┌──────────────────────────────────┐
│          UNITS                   │
│      (208+ rows)                 │
├──────────────────────────────────┤
│ id  │ university_id │ code │ name│
├──────────────────────────────────┤
│ xxx │ abc (USYD)    │COMP1511│...│───┐
│ yyy │ abc (USYD)    │BUSS2000│...│   │
│ zzz │ def (UNSW)    │COMP1521│...│   │
└──────────────────────────────────┘   │
                                       │
                                       ▼
┌────────────────────────────────────────────┐
│              REVIEWS                       │
│         (50,000+ rows eventually)          │
├────────────────────────────────────────────┤
│ id│unit_id│overall│clarity│workload│...   │
├────────────────────────────────────────────┤
│ 1 │xxx    │ 4.5  │ 4.0   │ 3.5    │...   │
│ 2 │xxx    │ 3.0  │ 2.5   │ 4.0    │...   │
│ 3 │yyy    │ 5.0  │ 5.0   │ 2.0    │...   │
└────────────────────────────────────────────┘
```

---

## 📊 **REVIEW SUBMISSION FLOW**

### **When a student submits a review for BUSS2000:**

**1. Frontend sends data:**
```json
{
  "unitCode": "BUSS2000",
  "universitySlug": "usyd",
  "ratings": {
    "overall": 4.5,
    "instructional_clarity": 4.0,
    "workload": 3.0,
    ...
  },
  "reviewText": "Great unit!",
  ...
}
```

**2. API finds the unit:**
```sql
SELECT id FROM units 
WHERE code = 'BUSS2000' 
AND university_id = (
  SELECT id FROM universities WHERE slug = 'usyd'
)
-- Returns: unit_id = yyy-222...
```

**3. API inserts review:**
```sql
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  workload,
  review_text,
  status,
  ...
) VALUES (
  'yyy-222...',  -- unit_id
  4.5,
  4.0,
  3.0,
  'Great unit!',
  'pending',
  ...
)
```

**4. Admin approves review:**
```sql
UPDATE reviews 
SET status = 'approved' 
WHERE id = 'review-id';
```

**5. Trigger automatically fires:**
The `update_unit_ratings()` trigger recalculates:
```sql
UPDATE units
SET 
  overall_rating = AVG(all approved reviews),
  instructional_clarity = AVG(all approved reviews),
  workload = AVG(all approved reviews),
  ...
  total_reviews = COUNT(approved reviews)
WHERE id = 'yyy-222...';
```

**6. Unit page shows updated ratings:**
```sql
-- Frontend queries:
SELECT * FROM units WHERE code = 'BUSS2000';
-- Returns pre-calculated averages instantly!
```

---

## 🎯 **KEY CONCEPTS**

### **1. Unit Identifiers**
- `code` = "BUSS2000", "COMP1511" (just text strings)
- `id` = UUID (actual database identifier)
- Reviews reference units by UUID `unit_id`

### **2. One Reviews Table**
- ✅ ALL reviews from ALL universities
- ✅ Filtered by `unit_id` identifier
- ✅ One table scales to millions of rows

### **3. Pre-Calculated Ratings**
- Stored in `units` table
- Auto-updated by database trigger
- Lightning fast page loads

### **4. No Unnecessary Data**
- ❌ No faculty field in database
- ❌ No major field in database
- ✅ Only: university_id, code, name
- ✅ Frontend handles display logic

---

## 🧪 **TESTING THE SYSTEM**

### **Test 1: Check Universities**
```sql
SELECT * FROM universities;
-- Should show: USYD, UNSW, UOA
```

### **Test 2: Check Units**
```sql
SELECT 
  u.slug as university,
  un.code,
  un.name,
  un.total_reviews,
  un.overall_rating
FROM units un
JOIN universities u ON un.university_id = u.id
WHERE u.slug = 'usyd'
LIMIT 5;
-- Should show USYD units with 0 reviews initially
```

### **Test 3: Submit a Test Review**
1. Go to: http://localhost:3000/university/usyd/unit/comp1511/review
2. Fill out review form
3. Submit

### **Test 4: Check Review in Database**
```sql
SELECT 
  r.id,
  u.code as unit_code,
  r.overall_rating,
  r.review_text,
  r.status,
  r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC
LIMIT 5;
-- Should show your test review with status='pending'
```

### **Test 5: Approve Review**
```sql
UPDATE reviews 
SET status = 'approved' 
WHERE id = 'your-review-id-here';
-- Trigger will automatically update unit ratings
```

### **Test 6: Check Updated Ratings**
```sql
SELECT 
  code,
  name,
  overall_rating,
  total_reviews
FROM units 
WHERE code = 'COMP1511';
-- Should show: overall_rating = 4.5, total_reviews = 1
```

---

## ✅ **VERIFICATION CHECKLIST**

After running SQL schema:
- [ ] 3 universities exist (USYD, UNSW, UOA)
- [ ] 0 units exist (will sync next)
- [ ] 0 reviews exist (users will submit)
- [ ] Trigger `update_unit_ratings()` exists

After syncing units:
- [ ] 208 units exist for USYD
- [ ] Each unit has: university_id, code, name
- [ ] All units have 0 reviews initially

After submitting test review:
- [ ] Review appears in database with status='pending'
- [ ] Can query review by unit_id

After approving review:
- [ ] Unit ratings auto-update
- [ ] total_reviews increments
- [ ] Unit page shows new rating

---

## 🚀 **PRODUCTION CHECKLIST**

Before deploying to Netlify:
1. [ ] Run clean-schema.sql in production Supabase
2. [ ] Sync all units via admin dashboard
3. [ ] Test review submission end-to-end
4. [ ] Verify aggregation trigger works
5. [ ] Check RLS policies (public can only see approved)
6. [ ] Set strong admin password in env vars
7. [ ] Test on mobile and desktop

---

## 📞 **TROUBLESHOOTING**

### "Unit not found in database"
→ Units not synced yet. Use admin dashboard to sync.

### "Permission denied for table units"
→ RLS policies missing. Re-run the SQL schema.

### "Cannot insert review"
→ Check that unit exists: `SELECT * FROM units WHERE code = 'UNIT_CODE'`

### Ratings not updating
→ Check trigger exists: `\df update_unit_ratings` in SQL Editor

### No units showing on frontend
→ Check API connection in browser console

---

## 🎉 **YOU'RE DONE!**

Your database is now:
- ✅ **Clean** (minimal, no unnecessary fields)
- ✅ **Efficient** (pre-calculated aggregates)
- ✅ **Scalable** (handles millions of reviews)
- ✅ **Automatic** (trigger updates ratings)
- ✅ **Secure** (RLS policies protect data)

Now just:
1. Run the SQL
2. Sync the units
3. Submit a test review
4. Approve it
5. See the magic happen! ✨
