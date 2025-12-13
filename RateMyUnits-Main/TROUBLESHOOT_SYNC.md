# 🔧 Troubleshooting Units Sync Failure

## Error: "Failed to insert any units"

This error means the units sync couldn't insert data into Supabase. Here's how to fix it:

---

## ✅ **Solution: 3-Step Fix**

### **Step 1: Run SQL Schema in Supabase** ⏱️ 2 minutes

This creates the tables and inserts the 3 universities (USYD, UNSW, UOA).

1. Go to: https://supabase.com/dashboard
2. Open your project: `lwqrebpvsqbyajuxzqxg`
3. Click **SQL Editor** in left sidebar
4. Click **New Query**
5. Copy **entire contents** of `supabase/clean-schema.sql`
6. Paste into SQL Editor
7. Click **Run** (or press Cmd/Ctrl + Enter)

**Expected Output:**
```
✅ Tables created: universities, units, reviews, verification_files
✅ 3 universities inserted: USYD, UNSW, UOA
✅ Trigger created: update_unit_ratings()
✅ RLS policies enabled
```

### **Step 2: Verify Universities Exist**

Run this in Supabase SQL Editor:

```sql
SELECT * FROM universities;
```

**Expected Output:**
```
| slug | name                          |
|------|-------------------------------|
| usyd | University of Sydney          |
| unsw | University of New South Wales |
| uoa  | University of Auckland        |
```

**If you see 0 rows:** The schema wasn't run correctly. Go back to Step 1.

### **Step 3: Try Sync Again**

Now the sync should work:

1. Go to: http://localhost:3000
2. Type: `ADMINPAGE` in search
3. Login with password from `.env.local`
4. Select: "🌍 All Universities"
5. Click: "🚀 Sync All Universities"

**Expected Result:**
```
✅ 208 units synced successfully
Summary:
- USYD: 208 units
```

---

## 🔍 **Why This Happens**

The units sync fails because:

```
1. Sync tries to insert units
   ↓
2. Each unit needs a university_id (Foreign Key)
   ↓
3. Looks up: SELECT id FROM universities WHERE slug = 'usyd'
   ↓
4. If universities table is empty → NO university_id found
   ↓
5. Cannot insert unit without university_id
   ↓
6. Result: "Failed to insert any units"
```

**Solution:** Run the SQL schema first to create universities!

---

## 🧪 **Detailed Diagnostics**

### **Check 1: Are tables created?**

```sql
-- Run in Supabase SQL Editor
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('universities', 'units', 'reviews', 'verification_files');
```

**Expected:** 4 rows (all 4 tables listed)
**If 0 rows:** Tables don't exist - run `clean-schema.sql`

### **Check 2: Are universities populated?**

```sql
SELECT COUNT(*) as university_count FROM universities;
```

**Expected:** 3
**If 0:** Universities not inserted - run `clean-schema.sql`

### **Check 3: Are RLS policies correct?**

```sql
-- Check if units table allows INSERT
SELECT * FROM pg_policies WHERE tablename = 'units';
```

**Expected:** Should see policies including `"API can insert units"`
**If no policies:** RLS not set up - run `clean-schema.sql`

### **Check 4: Test manual insert**

Try inserting a test unit:

```sql
-- Get a university ID first
SELECT id, slug FROM universities WHERE slug = 'usyd';

-- Try to insert a test unit (replace 'your-university-id-here')
INSERT INTO units (university_id, code, name)
VALUES ('your-university-id-here', 'TEST1234', 'Test Unit');

-- Check if it worked
SELECT * FROM units WHERE code = 'TEST1234';
```

**If insert fails:** Check error message for specific issue

---

## 📊 **Common Error Messages**

### **"No university found for slug: usyd"**
→ Universities table is empty
→ **Fix:** Run `clean-schema.sql`

### **"Permission denied for table units"**
→ RLS policies not set up correctly
→ **Fix:** Run `clean-schema.sql` (includes RLS policies)

### **"null value in column 'university_id' violates not-null constraint"**
→ University lookup failed
→ **Fix:** Make sure universities exist in database

### **"Failed to fetch universities"**
→ API can't connect to Supabase
→ **Fix:** Check `.env.local` has correct credentials

---

## 🚀 **Quick Fix Commands**

If you just want to fix it quickly:

```bash
# 1. Make sure dev server is running
cd /Users/michaeldeng/Desktop/RateMyUnits.Com/RateMyUnits-Main
npm run dev

# 2. In another terminal, check API status
curl -s http://localhost:3000/api/admin/sync-units | python3 -m json.tool
```

**If response shows:**
```json
{
  "error": "Failed to fetch universities"
}
```
→ Universities table is empty - run SQL schema!

---

## ✅ **Success Indicators**

After running `clean-schema.sql` and syncing, you should see:

### **In Supabase (SQL Editor):**
```sql
SELECT 
  (SELECT COUNT(*) FROM universities) as universities,
  (SELECT COUNT(*) FROM units) as units,
  (SELECT COUNT(*) FROM reviews) as reviews;
```

**Expected:**
```
universities | units | reviews
-------------|-------|--------
3            | 208   | 0
```

### **In Admin Dashboard:**
After sync, should show:
```
✅ 208 units synced successfully

Summary:
- USYD: 208 units

Status:
University of Sydney: In files: 208 | In database: 208 ✅ Synced
```

---

## 🎯 **TL;DR - The Fix**

```
Problem: "Failed to insert any units"
Cause:   Universities table is empty (units need university_id)
Fix:     Run supabase/clean-schema.sql in Supabase SQL Editor
Result:  Creates tables + inserts 3 universities → Sync will work!
```

**90% of sync failures are fixed by running the SQL schema!** 🎉
