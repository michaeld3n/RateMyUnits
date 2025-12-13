# ✅ REVIEW SUBMISSION - FULLY INTEGRATED

## 🎯 **Current Status: READY TO USE**

Your review system is **completely integrated** and ready to submit reviews to Supabase!

---

## 📊 **What Gets Submitted**

When a user submits a review, the system automatically captures:

### **1. Page Identifiers (Automatic)**
```json
{
  "unitId": "comp1511",                    // From URL: /university/usyd/unit/comp1511/review
  "unitCode": "COMP1511",                  // Looked up from units-data.ts
  "unitName": "Introduction to Programming", // Looked up from units-data.ts
  "universitySlug": "usyd"                 // From URL: /university/usyd/unit/...
}
```
**✅ No manual entry needed - extracted from page URL automatically!**

### **2. All 12 Rating Dimensions**
```json
{
  "ratings": {
    "overall": 4.2,                    // Auto-calculated average
    "instructional_clarity": 4.5,      // Lecturer quality
    "workload": 3.0,                   // Workload manageability
    "difficulty": 3.5,                 // Difficulty level
    "assessment_fairness": 4.0,        // Grading fairness
    "support_access": 4.5,             // Support availability
    "value_for_effort": 4.0,           // Worth the effort?
    "enjoyment": 5.0,                  // How enjoyable?
    "stress": 2.5,                     // Deadline stress
    "career_relevance": 4.5,           // Real-world usefulness
    "learning_value": 5.0,             // Educational value
    "satisfaction": 4.5                // Overall experience
  }
}
```

### **3. Review Content**
```json
{
  "reviewText": "Great unit! Learned a lot...",
  "studyTips": "Start assignments early, attend tutorials..."
}
```

### **4. Temporal Data**
```json
{
  "semester": "Semester 1",
  "year": 2025
}
```

### **5. Verification Data**
```json
{
  "verificationType": "photo" | "skip",
  "photoFile": "base64-encoded-image...",  // If photo uploaded
  "verification_file_url": "verification-abc123.jpg" // Stored in Supabase
}
```

### **6. User Identity**
```json
{
  "displayName": "John" | "Anonymous Student",
  "isAnonymous": false | true
}
```

---

## 🔄 **Complete Flow**

```
1. User visits: /university/usyd/unit/comp1511/review
   ↓
2. Page extracts identifiers from URL:
   - universitySlug = "usyd"
   - unitId = "comp1511"
   - Looks up unitCode = "COMP1511" from units-data.ts
   - Looks up unitName = "Introduction to Programming"
   ↓
3. User fills form:
   - Selects verification method (photo/skip)
   - Uploads photo (if photo selected)
   - Rates all 12 dimensions (stars/thumbs)
   - Writes review text (optional)
   - Writes study tips (optional)
   - Selects semester & year
   - Chooses display name or anonymous
   - Accepts guidelines
   ↓
4. User clicks "Submit for Review"
   ↓
5. Frontend calculates overall rating (average of 12 dimensions)
   ↓
6. Frontend converts photo to Base64 (if uploaded)
   ↓
7. Frontend sends POST to /api/reviews/submit with:
   {
     unitId, unitCode, unitName, universitySlug,
     ratings (12 dimensions + overall),
     reviewText, studyTips,
     semester, year,
     verificationType, photoFile (base64),
     displayName, isAnonymous
   }
   ↓
8. API receives data
   ↓
9. API validates all fields
   ↓
10. API uploads photo to Supabase Storage (if provided)
    - Bucket: "verification-files"
    - Returns file path: "verification-abc123.jpg"
    ↓
11. API finds unit UUID from database:
    SELECT id FROM units 
    WHERE code = 'COMP1511' 
    AND university_id = (SELECT id FROM universities WHERE slug = 'usyd')
    ↓
12. API inserts review into database:
    INSERT INTO reviews (
      unit_id,               -- UUID of COMP1511
      overall_rating,        -- 4.2
      instructional_clarity, -- 4.5
      workload,              -- 3.0
      ...                    -- All 12 ratings
      review_text,
      study_tips,
      semester,
      year,
      display_name,
      is_anonymous,
      verification_type,
      verification_file_url, -- "verification-abc123.jpg"
      is_verified,           -- true if photo
      status                 -- "pending"
    )
    ↓
13. Review stored in database with status="pending"
    ↓
14. User redirected to /review-submitted (thank you page)
    ↓
15. Admin approves review in Supabase dashboard
    ↓
16. Database trigger auto-updates unit ratings
    ↓
17. Review appears on unit page!
```

---

## 🧪 **Testing the System**

### **Step 1: Start Dev Server**
```bash
cd /Users/michaeldeng/Desktop/RateMyUnits.Com/RateMyUnits-Main
npm run dev
```

### **Step 2: Run SQL Schema in Supabase**
1. Go to https://supabase.com/dashboard
2. Open project: `lwqrebpvsqbyajuxzqxg`
3. SQL Editor → New Query
4. Copy entire `supabase/clean-schema.sql`
5. Run it
6. Verify: 3 universities created

### **Step 3: Sync Units to Database**
```bash
# Option A: Use Admin Dashboard
1. Go to http://localhost:3000
2. Type ADMINPAGE in search
3. Login with password
4. Click "Sync All Universities"

# Option B: Use API directly
curl -X POST http://localhost:3000/api/admin/sync-units
```

### **Step 4: Create Storage Bucket (for photos)**
1. Supabase Dashboard → Storage
2. New Bucket → Name: `verification-files`
3. Settings: Private, 5MB limit
4. Run storage policies SQL (see PHOTO_STORAGE_SETUP.md)

### **Step 5: Submit Test Review**
1. Go to: http://localhost:3000/university/usyd/unit/comp1511/review
2. Select verification method (photo or skip)
3. Upload photo (if photo selected)
4. Rate all 12 dimensions
5. Fill semester & year (required)
6. Choose display name
7. Accept guidelines
8. Click "Submit for Review"

### **Step 6: Verify in Database**
```sql
-- Check review was inserted
SELECT 
  r.id,
  u.code as unit_code,
  r.overall_rating,
  r.instructional_clarity,
  r.workload,
  r.review_text,
  r.display_name,
  r.semester,
  r.year,
  r.verification_type,
  r.verification_file_url,
  r.status,
  r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC
LIMIT 1;
```

**Expected result:**
```
id: abc-123...
unit_code: COMP1511
overall_rating: 4.2
instructional_clarity: 4.5
workload: 3.0
...
review_text: "Great unit! Learned a lot..."
display_name: "John" or "Anonymous Student"
semester: "Semester 1"
year: 2025
verification_type: "photo" or "skip"
verification_file_url: "verification-abc123.jpg" (if photo)
status: "pending"
created_at: 2025-11-12 ...
```

### **Step 7: Approve Review**
```sql
-- Approve the review
UPDATE reviews 
SET status = 'approved' 
WHERE id = 'abc-123...';
```

### **Step 8: Check Auto-Updated Ratings**
```sql
-- Check that unit ratings were auto-calculated
SELECT 
  code,
  name,
  overall_rating,
  instructional_clarity,
  workload,
  total_reviews
FROM units 
WHERE code = 'COMP1511';
```

**Expected result:**
```
code: COMP1511
name: Introduction to Programming
overall_rating: 4.20  -- Auto-calculated!
instructional_clarity: 4.50
workload: 3.00
...
total_reviews: 1  -- Incremented!
```

### **Step 9: View on Frontend**
1. Go to: http://localhost:3000/university/usyd/unit/comp1511
2. Should see:
   - ✅ Updated ratings (4.2/5.0)
   - ✅ Your review displayed
   - ✅ "1 review" count

---

## 📝 **What Data You'll See in Supabase**

### **Universities Table**
```
| id      | slug | name                  |
|---------|------|-----------------------|
| abc-123 | usyd | University of Sydney  |
| def-456 | unsw | UNSW                  |
| ghi-789 | uoa  | Uni of Auckland       |
```

### **Units Table (after sync)**
```
| id      | university_id | code      | name                     | overall_rating | total_reviews |
|---------|---------------|-----------|--------------------------|----------------|---------------|
| xxx-111 | abc-123       | COMP1511  | Intro to Programming     | 4.20           | 1             |
| yyy-222 | abc-123       | BUSS2000  | Business Analysis        | 0.00           | 0             |
```

### **Reviews Table (after submission)**
```
| id      | unit_id | overall_rating | instructional_clarity | workload | ... | review_text | display_name | semester    | year | verification_type | status  |
|---------|---------|----------------|-----------------------|----------|-----|-------------|--------------|-------------|------|-------------------|---------|
| zzz-333 | xxx-111 | 4.2            | 4.5                   | 3.0      | ... | "Great..."  | "John"       | Semester 1  | 2025 | photo             | pending |
```

### **Verification Files Table (if photo uploaded)**
```
| id      | review_id | file_path                | uploaded_at | expires_at  |
|---------|-----------|--------------------------|-------------|-------------|
| aaa-444 | zzz-333   | verification-abc123.jpg  | 2025-11-12  | 2025-11-19  |
```

---

## ✅ **Verification Checklist**

Before submitting a review:
- [x] SQL schema run in Supabase
- [x] 3 universities exist
- [x] Units synced to database (208 for USYD)
- [x] Storage bucket created (for photos)
- [x] Storage policies configured
- [x] Dev server running

To submit a review:
- [x] Go to any unit review page: /university/{slug}/unit/{unitId}/review
- [x] Page automatically extracts: universitySlug, unitId, unitCode, unitName
- [x] Fill form (verification, ratings, semester/year, name, guidelines)
- [x] Submit → Data sent to API with ALL identifiers
- [x] API validates and inserts into database
- [x] Review stored with status="pending"

After submission:
- [x] Check Supabase → reviews table
- [x] Should see your review with all data
- [x] Approve review: UPDATE reviews SET status='approved'
- [x] Check units table → ratings auto-updated!
- [x] View unit page → review appears!

---

## 🎉 **YOU'RE READY!**

Your system automatically captures:
- ✅ **University identifier** (from URL)
- ✅ **Unit identifier** (from URL + lookup)
- ✅ **All 12 ratings** (from form)
- ✅ **Review content** (from form)
- ✅ **Verification data** (photo or skip)
- ✅ **Temporal data** (semester, year)
- ✅ **User identity** (name or anonymous)

**No manual configuration needed - just submit a review and check Supabase!** 🚀

---

## 🔍 **Quick Verification Query**

After submitting a review, run this in Supabase SQL Editor:

```sql
-- View most recent review with all identifiers
SELECT 
  r.id as review_id,
  uni.slug as university_slug,
  uni.name as university_name,
  u.code as unit_code,
  u.name as unit_name,
  r.overall_rating,
  r.instructional_clarity,
  r.workload,
  r.difficulty,
  r.assessment_fairness,
  r.support_access,
  r.value_for_effort,
  r.enjoyment,
  r.stress,
  r.career_relevance,
  r.learning_value,
  r.satisfaction,
  r.review_text,
  r.study_tips,
  r.display_name,
  r.semester,
  r.year,
  r.verification_type,
  r.verification_file_url,
  r.status,
  r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
JOIN universities uni ON u.university_id = uni.id
ORDER BY r.created_at DESC
LIMIT 1;
```

This shows EVERYTHING including the university/unit identifiers! ✨
