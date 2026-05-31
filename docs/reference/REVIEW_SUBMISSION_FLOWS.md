# Review Submission System - Complete Flow Analysis

## Overview
The review submission system allows users to submit reviews for university units. Reviews go through validation, optional photo verification, and approval workflow.

---

## 🎯 **MAIN USER FLOWS**

### **Flow 1: Successful Review Submission (Verified with Photo)**
1. User navigates to `/university/[slug]/unit/[unitId]/review`
2. User fills in all 12 dimension ratings (0.5-5.0 scale)
3. User enters review text (required)
4. User optionally enters study tips
5. User selects semester (S1/S2/Summer) and year
6. User chooses "Upload Photo" verification
7. User uploads transcript/results photo
8. User enters display name (or chooses anonymous)
9. User optionally requests email copy
10. User accepts guidelines checkbox
11. User clicks "Submit Review"
12. **Backend Process:**
    - Validates all 12 ratings (0-5 range)
    - Validates overall rating
    - Uploads photo to Supabase Storage (`verification-files` bucket)
    - Generates 10-digit review code (1000000000-1899999999)
    - Checks if unit exists in database
    - If not exists, calls auto-sync API to create unit
    - Inserts review with `status='pending'`
    - Sets `is_verified=true` (because photo uploaded)
13. **Response:** Success with reviewId and reviewCode
14. User redirected to `/review-submitted` page
15. If email requested, sends review copy with raffle code

**Expected Outcome:** ✅ Review created, pending approval, verified

---

### **Flow 2: Successful Review Submission (Skip Verification)**
1-5. Same as Flow 1
6. User chooses "Skip Verification"
7-11. Same as Flow 1
12. **Backend Process:**
    - Same validation as Flow 1
    - No photo upload
    - Sets `is_verified=false`
    - Sets `verification_type='skip'`
13-15. Same as Flow 1

**Expected Outcome:** ✅ Review created, pending approval, unverified

---

### **Flow 3: Anonymous Review Submission**
1-5. Same as Flow 1
6-7. Either photo or skip
8. User checks "Post Anonymously" checkbox
9. Display name field disabled
10-11. Same as Flow 1
12. **Backend Process:**
    - Sets `display_name='Anonymous Student'`
    - Sets `is_anonymous=true`
13-15. Same as Flow 1

**Expected Outcome:** ✅ Anonymous review created, pending approval

---

### **Flow 4: Review Submission with Email Copy**
1-8. Same as Flow 1
9. User checks "Email me a copy"
10. User enters email address
11-12. Same as Flow 1
13. Success response returned
14. **Email Process:**
    - Calls `/api/send-review-copy` endpoint
    - Sends HTML email with:
      - Review code in gold box
      - All 12 dimension ratings
      - Review text and study tips
      - Semester/year info
    - Uses Resend API (requires RESEND_API_KEY env variable)
15. User redirected to success page

**Expected Outcome:** ✅ Review created + email sent with raffle code

---

## ❌ **ERROR FLOWS**

### **Error Flow 1: Missing Required Fields**
- **Trigger:** User clicks submit without filling required fields
- **Validation Checks:**
  - Overall rating (0-5)
  - All 12 dimension ratings (0-5)
  - Review text (not empty)
  - Display name (if not anonymous)
  - Unit ID and university slug
  - Guidelines checkbox accepted
- **Response:** 400 Bad Request with specific error message
- **User sees:** Error message highlighting missing field
- **Recovery:** User fills in missing fields and resubmits

---

### **Error Flow 2: Invalid Rating Values**
- **Trigger:** Rating outside 0-5 range
- **Backend Validation:**
  ```typescript
  if (rating < 0 || rating > 5) {
    return { error: 'Invalid rating. Must be between 0 and 5.' }
  }
  ```
- **Response:** 400 Bad Request
- **Recovery:** Frontend should prevent this with UI constraints

---

### **Error Flow 3: Unit Not Found**
- **Trigger:** User submits review for unit not in database
- **Backend Process:**
  1. Looks up unit by code in `units` table
  2. If not found, calls `/api/admin/auto-sync-unit`
  3. Auto-sync attempts to create unit from `lib/data/[university]-units.ts`
  4. **If auto-sync fails:** Returns 404 error
- **Response:** 404 with message: "Unit not found in database. Please add it to lib/data/[university]-units.ts first"
- **Recovery:** Admin must add unit to data file and run sync

---

### **Error Flow 4: Photo Upload Failure**
- **Trigger:** Photo upload to Supabase Storage fails
- **Backend Process:**
  - Catches photo upload error
  - **Does NOT fail entire submission**
  - Continues with review submission
  - Sets `verification_file_url=null`
  - Sets `is_verified=false`
- **Response:** 200 Success with `photoUploaded: false`
- **User sees:** Review submitted successfully (even without photo)

---

### **Error Flow 5: Database Insert Failure**
- **Trigger:** Supabase insert fails (RLS policy, constraint violation, etc.)
- **Backend Process:**
  - Catches insert error
  - If photo was uploaded, deletes it from storage (cleanup)
  - Logs full error details to console
- **Response:** 500 Internal Server Error with error details
- **Common Causes:**
  - RLS policy blocking insert
  - Missing required column in schema
  - Constraint violation (e.g., duplicate review_code)
- **Recovery:** Check database schema and RLS policies

---

### **Error Flow 6: Email Send Failure**
- **Trigger:** RESEND_API_KEY not configured or API error
- **Backend Process:**
  - Review submission succeeds
  - Email sending fails gracefully
  - Returns error but doesn't block review
- **Response:** Review created successfully, email not sent
- **Recovery:** Admin configures RESEND_API_KEY

---

### **Error Flow 7: Supabase Not Configured**
- **Trigger:** Missing env variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
- **Backend Check:**
  ```typescript
  if (!supabase) {
    return { error: 'Database not configured', status: 500 }
  }
  ```
- **Response:** 500 Internal Server Error
- **Recovery:** Add env variables to .env.local and Netlify

---

## 📊 **DATABASE SCHEMA REQUIREMENTS**

### Reviews Table Columns
```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id UUID REFERENCES units(id) NOT NULL,
  
  -- Overall rating
  overall_rating DECIMAL(2,1) NOT NULL CHECK (overall_rating >= 0 AND overall_rating <= 5),
  
  -- 12 Dimension ratings
  instructional_clarity DECIMAL(2,1) CHECK (instructional_clarity >= 0 AND instructional_clarity <= 5),
  difficulty DECIMAL(2,1) CHECK (difficulty >= 0 AND difficulty <= 5),
  workload DECIMAL(2,1) CHECK (workload >= 0 AND workload <= 5),
  assessment_fairness DECIMAL(2,1) CHECK (assessment_fairness >= 0 AND assessment_fairness <= 5),
  content_clarity DECIMAL(2,1) CHECK (content_clarity >= 0 AND content_clarity <= 5),
  support_access DECIMAL(2,1) CHECK (support_access >= 0 AND support_access <= 5),
  value_for_effort DECIMAL(2,1) CHECK (value_for_effort >= 0 AND value_for_effort <= 5),
  enjoyment DECIMAL(2,1) CHECK (enjoyment >= 0 AND enjoyment <= 5),
  stress DECIMAL(2,1) CHECK (stress >= 0 AND stress <= 5),
  career_relevance DECIMAL(2,1) CHECK (career_relevance >= 0 AND career_relevance <= 5),
  learning_value DECIMAL(2,1) CHECK (learning_value >= 0 AND learning_value <= 5),
  satisfaction DECIMAL(2,1) CHECK (satisfaction >= 0 AND satisfaction <= 5),
  
  -- Review content
  review_text TEXT NOT NULL,
  study_tips TEXT,
  
  -- Semester info
  semester VARCHAR(10), -- 'S1', 'S2', 'Summer'
  year INTEGER,
  
  -- Display info
  display_name VARCHAR(100) NOT NULL,
  is_anonymous BOOLEAN DEFAULT false,
  
  -- Verification
  verification_type VARCHAR(10), -- 'photo' or 'skip'
  verification_file_url TEXT,
  is_verified BOOLEAN DEFAULT false,
  
  -- Approval workflow
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  
  -- Voting
  like_count INTEGER DEFAULT 0,
  dislike_count INTEGER DEFAULT 0,
  
  -- Raffle
  review_code TEXT UNIQUE,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Required RLS Policies
```sql
-- Allow anyone to insert reviews
CREATE POLICY "Anyone can insert reviews"
ON reviews FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow anyone to view approved reviews
CREATE POLICY "Anyone can view approved reviews"
ON reviews FOR SELECT
TO anon, authenticated
USING (status = 'approved');
```

---

## 🔐 **SECURITY & VALIDATION**

### Frontend Validation
- ✅ All 12 ratings required (0.5-5.0 scale)
- ✅ Review text required (min length)
- ✅ Display name required (unless anonymous)
- ✅ Guidelines checkbox must be accepted
- ✅ Email format validation (if requesting copy)
- ✅ Photo file size limit (frontend)

### Backend Validation
- ✅ Unit ID and university slug required
- ✅ Overall rating 0-5 range
- ✅ All 12 dimension ratings 0-5 range
- ✅ Display name required if not anonymous
- ✅ Unit exists in database (or can be auto-created)
- ✅ Review code uniqueness (database constraint)

### Security Measures
- ✅ RLS policies prevent unauthorized access
- ✅ Reviews start as 'pending' (require approval)
- ✅ Photo uploads to private Supabase bucket
- ✅ No direct database access from frontend
- ✅ API routes handle all database operations

---

## 📝 **REVIEW APPROVAL WORKFLOW**

### Status Transitions
1. **pending** → Initial status on submission
2. **approved** → Admin approves review (shows on site)
3. **rejected** → Admin rejects review (hidden from site)

### Admin Actions Required
- Check pending reviews: `SELECT * FROM reviews WHERE status = 'pending'`
- Approve review: `UPDATE reviews SET status = 'approved' WHERE id = 'xxx'`
- Reject review: `UPDATE reviews SET status = 'rejected' WHERE id = 'xxx'`

### Current Limitation
- ❌ No admin panel UI yet
- ✅ Must use SQL queries or Supabase dashboard
- 🔜 Future: Build admin panel at `/admin`

---

## 🧪 **TESTING CHECKLIST**

### Functional Tests
- [ ] Submit review with all fields filled
- [ ] Submit anonymous review
- [ ] Submit with photo verification
- [ ] Submit without photo (skip verification)
- [ ] Request email copy
- [ ] Try invalid ratings (should fail)
- [ ] Try empty required fields (should fail)
- [ ] Submit for non-existent unit (auto-sync should create)
- [ ] Check review appears in database with status='pending'
- [ ] Approve review in database
- [ ] Verify approved review shows on unit page
- [ ] Test voting on approved review

### Edge Cases
- [ ] Submit with all ratings at 0 (should fail)
- [ ] Submit with ratings above 5 (should fail)
- [ ] Submit without accepting guidelines (should fail)
- [ ] Upload oversized photo
- [ ] Upload invalid file type
- [ ] Submit while Supabase down
- [ ] Submit with missing env variables
- [ ] Duplicate review code (should fail gracefully)

---

## 🐛 **KNOWN ISSUES & FIXES**

### Issue 1: Reviews Not Appearing After Submission
**Cause:** Status is 'pending', not 'approved'
**Fix:** Admin must approve: `UPDATE reviews SET status = 'approved' WHERE id = 'xxx'`

### Issue 2: Unit Not Found Error
**Cause:** Unit not in database
**Fix:** Add unit to `lib/data/[university]-units.ts` and run sync, or let auto-sync handle it

### Issue 3: Email Not Sending
**Cause:** RESEND_API_KEY not configured
**Fix:** Add API key to .env.local and Netlify env variables

### Issue 4: Photo Upload Fails
**Cause:** Supabase Storage bucket not configured
**Fix:** Create 'verification-files' bucket in Supabase dashboard with proper policies

### Issue 5: RLS Policy Blocking Insert
**Cause:** No policy allowing anon users to insert
**Fix:** Run RLS policy creation SQL from SUPABASE_SETUP.md

---

## 🚀 **DEPLOYMENT CHECKLIST**

### Environment Variables (Netlify)
- [x] NEXT_PUBLIC_SUPABASE_URL
- [x] NEXT_PUBLIC_SUPABASE_ANON_KEY
- [ ] RESEND_API_KEY (for email functionality)
- [x] NEXT_PUBLIC_SITE_URL

### Database Setup
- [x] reviews table created with all columns
- [x] content_clarity column added (migration)
- [x] review_code column added (migration)
- [x] RLS policies configured
- [x] Storage bucket created ('verification-files')

### Code Verification
- [x] All 12 dimension ratings implemented
- [x] Review submission API working
- [x] Auto-sync API working
- [x] Email API implemented (needs API key)
- [x] Voting system working
- [ ] Admin panel (not yet built)

---

## 📞 **SUPPORT & DEBUGGING**

### Check Review Submission
```sql
-- View all pending reviews
SELECT id, unit_id, overall_rating, display_name, status, created_at 
FROM reviews 
WHERE status = 'pending' 
ORDER BY created_at DESC;

-- View all reviews for a specific unit
SELECT r.*, u.code as unit_code
FROM reviews r
JOIN units u ON r.unit_id = u.id
WHERE u.code = 'BUSS1000'
ORDER BY r.created_at DESC;

-- Approve a review
UPDATE reviews SET status = 'approved' WHERE id = 'YOUR_REVIEW_ID';
```

### Check Database Logs
- Look for console logs: `📥 Review submission API called`
- Check for validation errors: `❌ Supabase error:`
- Verify photo upload: `Photo upload error:` or `✅ Review inserted successfully`

### Common Debug Steps
1. Check browser console for errors
2. Check terminal (npm run dev) for server logs
3. Check Supabase dashboard for database records
4. Verify env variables are set
5. Check RLS policies in Supabase
6. Test with curl or Postman

---

## ✅ **SYSTEM STATUS**

### Working Features
- ✅ 12-dimension rating system
- ✅ Review text and study tips
- ✅ Semester and year selection
- ✅ Photo verification (upload working)
- ✅ Anonymous posting
- ✅ Review code generation (10-digit)
- ✅ Auto-unit creation
- ✅ Pending approval workflow
- ✅ Voting system (like/dislike)
- ✅ Vote persistence in database

### Pending Features
- ⏳ Email functionality (needs RESEND_API_KEY)
- ⏳ Admin approval panel
- ⏳ Review moderation tools
- ⏳ Bulk review actions

### Known Limitations
- Reviews must be manually approved via SQL
- No UI for admin actions yet
- Email sending not configured (API key missing)
- Photo verification manual review required

---

## 🎯 **NEXT STEPS**

1. **Test Review Submission**
   - Submit test review on localhost
   - Verify it appears in Supabase with status='pending'
   - Approve it manually
   - Check it appears on unit page

2. **Configure Email**
   - Get Resend API key
   - Add to .env.local and Netlify
   - Test email sending

3. **Build Admin Panel**
   - Create `/admin` route
   - List pending reviews
   - Add approve/reject buttons
   - Add bulk actions

4. **Deploy & Test**
   - Push to GitHub
   - Verify Netlify build
   - Test on production
   - Monitor for errors

5. **Add More Units**
   - Expand unit data files
   - Run sync across all universities
   - Test review submission for new units
