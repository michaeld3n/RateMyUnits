# 📂 Supabase Schema Files

## 🗂️ Available Files

### ✅ `schema_v2.sql` - **RECOMMENDED (Current Version)**
**The latest and most complete schema with all updates**

**Features:**
- ✅ 12 rating dimensions (6 Academic + 6 Student Experience)
- ✅ Updated dimension names matching frontend
- ✅ `university_id` properly utilized with UNIQUE constraint
- ✅ All aggregate fields correctly named
- ✅ Trigger functions with proper mappings
- ✅ Row Level Security (RLS) policies
- ✅ Storage bucket for verification files
- ✅ Auto-deletion for verification files (7 days)
- ✅ Comprehensive comments and documentation
- ✅ Built-in clean slate section (commented out)

**12 Rating Dimensions:**
- **Academic (6):**
  1. `instructional_clarity` - How effective was the teaching?
  2. `difficulty` - How manageable was the difficulty level?
  3. `workload` - How reasonable was the workload?
  4. `assessment_fairness` - How fair was the assessment?
  5. `content_clarity` - How well-organized was the course?
  6. `support_access` - How available was support?

- **Student Experience (6):**
  7. `enjoyment` - How enjoyable was this unit?
  8. `stress` - How manageable were stress levels?
  9. `value_for_effort` - How worthwhile was the effort?
  10. `career_relevance` - How relevant to your career?
  11. `learning_value` - How much did you learn?
  12. `satisfaction` - Overall student experience satisfaction

**Usage:**
1. Open Supabase SQL Editor
2. Copy entire contents of `schema_v2.sql`
3. If starting fresh, uncomment the "Clean Slate" section at the top
4. Run the SQL
5. Your database is ready!

---

### 📦 `schema.sql` - **OLD VERSION (Keep for Reference)**
**The previous schema - do NOT use for new deployments**

**Issues:**
- ❌ Only 11 dimensions (missing `content_clarity`)
- ❌ Old aggregate field names (`lecturer_rating`, `clarity_rating`, etc.)
- ❌ Trigger function uses wrong mappings
- ❌ Not aligned with current frontend

**Keep this file only as a reference** for migration or historical purposes.

---

## 🚀 Quick Start

### For New Deployments:
```sql
-- 1. Use schema_v2.sql
-- 2. Uncomment the "Clean Slate" section if you want to start fresh
-- 3. Run the entire file in Supabase SQL Editor
-- 4. Done! Your database is ready.
```

### For Existing Databases:
```sql
-- Option A: Clean slate (destroys all data)
-- Uncomment the "Clean Slate" section in schema_v2.sql and run it

-- Option B: Migration (preserves data - requires custom migration script)
-- Contact developer for migration assistance
```

---

## 🔗 Related Files

- **Frontend Review Form:** `app/university/[university]/unit/[unit]/review/page.tsx`
- **Unit Display Page:** `app/university/[university]/unit/[unit]/page.tsx`
- **Review Stats Interface:** `lib/supabase.ts`
- **Sync API Endpoint:** `app/api/admin/sync-units/route.ts`
- **Admin Dashboard:** `app/admin/page.tsx`

---

## 📋 Sync Workflow

After running the schema:

1. **Add universities** (already in schema_v2.sql):
   - University of Sydney (usyd)
   - University of Auckland (uoa)
   - UNSW (unsw)

2. **Sync units** via Admin Dashboard:
   - Go to: `http://localhost:3000/admin`
   - Login with admin password
   - Click "🔄 Quick Sync Units"
   - Select university or "All Universities"
   - Click "Sync" button

3. **Verify sync**:
   - Check "Units Status" section shows matching counts
   - Example: `208/208 ✓` means all units synced

---

## 🔐 Environment Variables Required

Make sure these are set in your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_ADMIN_PASSWORD=your-admin-password
```

---

## 🆘 Troubleshooting

### "RLS policy violation" errors
- **Cause:** Row Level Security blocks the operation
- **Fix:** Check `schema_v2.sql` RLS policies section, ensure anon key has correct permissions

### Units not syncing
- **Cause:** Duplicate unit codes in data files
- **Fix:** Use "Duplicate Checker" in Admin Dashboard to find and remove duplicates

### Old dimension names appearing
- **Cause:** Using `schema.sql` instead of `schema_v2.sql`
- **Fix:** Drop everything and run `schema_v2.sql`

---

## 📞 Support

For issues or questions:
1. Check this README
2. Review `schema_v2.sql` comments
3. Check Admin Dashboard sync status
4. Verify all environment variables are set

---

**Last Updated:** November 13, 2025  
**Version:** 2.0  
**Status:** ✅ Production Ready
