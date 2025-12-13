# Review Submission Testing Guide

## ✅ What We've Verified:

### 1. **Form Structure** ✅
- Form captures all 12 dimension ratings
- Calculates overall rating as average
- Generates 10-digit review code
- Captures review text, study tips, semester, year
- Handles anonymous/named submissions
- Handles photo verification

### 2. **API Endpoint** ✅
- Receives review data correctly
- Validates all fields
- Inserts into database with `status = 'pending'`
- Returns success/error properly
- Stores review_code for raffle tracking

### 3. **Database Schema** ✅
- All 12 dimension rating columns exist
- `content_clarity` column added
- `review_code` column exists
- Status field for approval workflow

---

## 🧪 Testing Checklist

### Test 1: Submit a Review from BUSS1000
**URL:** `https://your-site.netlify.app/university/usyd/unit/buss1000/review`

**Steps:**
1. Fill out all 12 rating sliders (drag them around)
2. Enter review text (at least 50 characters)
3. Add study tips (optional)
4. Select semester and year
5. Choose verification method (Skip for now)
6. Enter display name or check "Post anonymously"
7. Click **Submit Review**

**Expected Result:**
- ✅ Success message appears
- ✅ Shows 10-digit review code
- ✅ Redirected to success page

**Verify in Supabase:**
```sql
-- Check if review was inserted
SELECT 
    u.code as unit_code,
    r.overall_rating,
    r.status,
    r.display_name,
    r.review_code,
    r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC
LIMIT 1;
```

Should show:
- `unit_code = 'BUSS1000'`
- `status = 'pending'`
- `review_code` = 10-digit number
- All 12 dimension ratings populated

---

### Test 2: Submit from Different Unit
**URL:** `https://your-site.netlify.app/university/usyd/unit/[any-other-unit]/review`

**Steps:**
1. Pick a different unit (e.g., COMP1511, ECON1001)
2. Submit a review with different ratings
3. Use different display name

**Expected Result:**
- ✅ Review submitted successfully
- ✅ Different review code generated
- ✅ Unit code matches the unit you submitted for

**Verify:**
```sql
-- See last 3 reviews
SELECT 
    u.code as unit_code,
    r.overall_rating,
    r.display_name,
    r.status,
    r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC
LIMIT 3;
```

---

### Test 3: Approve and View on Site

**Approve the reviews:**
```sql
UPDATE reviews 
SET status = 'approved' 
WHERE status = 'pending';
```

**Then visit:**
- `https://your-site.netlify.app/university/usyd/unit/buss1000`

**Expected Result:**
- ✅ All approved reviews appear on the page
- ✅ Star ratings match what you submitted
- ✅ Review text displays correctly
- ✅ Display name shows (or "Anonymous Student")
- ✅ Date shows correctly

---

## 🔍 Data Validation Checklist

After submitting reviews, verify in Supabase:

```sql
-- Check all dimension ratings are populated
SELECT 
    overall_rating,
    instructional_clarity,
    difficulty,
    workload,
    assessment_fairness,
    content_clarity,
    support_access,
    value_for_effort,
    enjoyment,
    stress,
    career_relevance,
    learning_value,
    satisfaction,
    review_code
FROM reviews
ORDER BY created_at DESC
LIMIT 1;
```

**All values should be:**
- Between 0 and 5
- Decimal format (e.g., 3.5, 4.0)
- Overall rating = average of 12 dimensions
- review_code = 10-digit number starting with 1-9

---

## ⚠️ Common Issues to Check

### Issue 1: "Failed to submit review"
**Cause:** Missing Supabase env variables
**Fix:** Check Netlify env variables are set correctly

### Issue 2: Review submits but doesn't appear
**Cause:** Status is 'pending', not 'approved'
**Fix:** Run SQL: `UPDATE reviews SET status = 'approved' WHERE status = 'pending';`

### Issue 3: Unit not found error
**Cause:** Unit doesn't exist in database
**Fix:** API will auto-create unit via sync endpoint

### Issue 4: Validation error on ratings
**Cause:** Ratings must be 0-5 (half-star increments)
**Fix:** Form should prevent invalid values

---

## 📊 Success Metrics

Your review system is working if:

✅ Reviews submit from any unit page
✅ All 12 dimensions are saved to database
✅ Review codes are unique 10-digit numbers
✅ Status starts as 'pending'
✅ Approved reviews appear on unit pages
✅ Star ratings display correctly
✅ Review text and study tips save properly
✅ Anonymous submissions work
✅ Semester/year captured correctly

---

## 🚀 Next Steps After Testing

1. **Test on multiple units** - Try 5-10 different units
2. **Test anonymous submissions** - Make sure names hide
3. **Test different browsers** - Chrome, Safari, Firefox
4. **Test on mobile** - Make sure sliders work on touch screens
5. **Load test** - Submit 20+ reviews to see performance

Once all tests pass, you're ready for production! 🎉
