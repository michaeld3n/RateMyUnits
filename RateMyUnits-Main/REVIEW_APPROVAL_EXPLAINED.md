# Review Approval System - How It Works

## 📋 Current Review Workflow

### 1. **Review Submission**
When a student submits a review:
```
User fills form → Submit button → API processes → Saves to database with status = 'pending'
```

### 2. **Review States**
Reviews can have 3 statuses:
- **`pending`** - Just submitted, waiting for admin approval (NOT visible on site)
- **`approved`** - Reviewed by admin, visible on site ✅
- **`rejected`** - Rejected by admin, hidden from site ❌

### 3. **What's Visible to Public**
```javascript
// Only approved reviews are shown on the website
.eq('status', 'approved')
```

**This means:**
- ✅ Approved reviews → Show on unit pages
- ❌ Pending reviews → Hidden (awaiting approval)
- ❌ Rejected reviews → Hidden permanently

---

## 🔧 How to Approve Reviews (Current Method)

### Option 1: Approve ALL pending reviews
```sql
UPDATE reviews 
SET status = 'approved' 
WHERE status = 'pending';
```

### Option 2: Approve specific review
```sql
-- First, see what's pending:
SELECT id, display_name, review_text, overall_rating 
FROM reviews 
WHERE status = 'pending';

-- Then approve by ID:
UPDATE reviews 
SET status = 'approved' 
WHERE id = 'paste-review-id-here';
```

### Option 3: Reject a review
```sql
UPDATE reviews 
SET status = 'rejected' 
WHERE id = 'paste-review-id-here';
```

---

## 🎯 Recommended Workflow

### For Testing (Right Now):
1. Submit test reviews through the form
2. Go to Supabase SQL Editor
3. Run: `UPDATE reviews SET status = 'approved' WHERE status = 'pending';`
4. Refresh website → Reviews appear!

### For Production (Future):
You'll want an admin panel at `/admin` where you can:
- See all pending reviews in a table
- Click "Approve" or "Reject" buttons
- Add moderation notes
- Filter by university/unit
- Bulk approve/reject

---

## 🔍 Check Current Status

Run this in Supabase SQL Editor:
```sql
-- See counts by status
SELECT 
    status,
    COUNT(*) as count
FROM reviews
GROUP BY status;

-- See details of pending reviews
SELECT 
    r.id,
    u.code as unit_code,
    r.display_name,
    LEFT(r.review_text, 100) as preview,
    r.overall_rating,
    r.created_at
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
WHERE r.status = 'pending'
ORDER BY r.created_at DESC;
```

---

## ⚠️ Important Notes

1. **Test reviews might be pending** - If you inserted test data without setting status, they default to 'pending'
2. **New submissions are pending** - Any review submitted through the form starts as 'pending'
3. **You must manually approve** - Until you build an admin panel, use SQL to approve
4. **Environment variables** - Make sure Netlify has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set

---

## 🚀 Quick Fix for BUSS1000 Reviews

If BUSS1000 reviews aren't showing, run this:
```sql
-- Approve all BUSS1000 reviews
UPDATE reviews 
SET status = 'approved' 
WHERE unit_id IN (
    SELECT id FROM units WHERE code = 'BUSS1000'
);
```

Then refresh your website - they should appear immediately!
