# 🔧 Troubleshooting: "Failed to Insert Units"

## Quick Diagnosis

### Step 1: Test Your Supabase Connection
Visit: `http://localhost:3001/api/admin/test-connection`

This will show you:
- ✅ Is Supabase configured?
- ✅ Can you read from `universities` table?
- ✅ Can you read from `units` table?
- ✅ Can you insert a test unit?

## Common Issues & Solutions

### Issue 1: "Table 'universities' does not exist"
**Cause:** Schema.sql hasn't been run yet

**Solution:**
1. Go to Supabase Dashboard → SQL Editor
2. Open `supabase/schema.sql` from your project
3. Copy the entire contents
4. Paste into SQL Editor
5. Click **Run**
6. Verify tables exist in Table Editor

### Issue 2: "University with slug 'usyd' not found"
**Cause:** Universities table is empty

**Solution:**
The schema.sql already includes USYD. If it's not there:
```sql
INSERT INTO universities (slug, name, location, country, description, logo_url) VALUES
('usyd', 'University of Sydney', 'Sydney, NSW', 'Australia', 
 'Est. 1850 • 74,000 students • QS World Ranking: #18 (2024) • 400+ undergraduate programs',
 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg')
ON CONFLICT (slug) DO NOTHING;
```

### Issue 3: "Supabase not configured"
**Cause:** Environment variables missing

**Solution:**
Check `.env.local` has:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://lwqrebpvsqbyajuxzqxg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Restart dev server after changing .env.local:
```bash
npm run dev
```

### Issue 4: "onConflict error" or "violates unique constraint"
**Cause:** Trying to insert duplicate units

**Solution:**
This is actually OK! The upsert will update existing units. Check if units are already in the database:
```sql
SELECT COUNT(*) FROM units;
```

If you have units, the sync is working. The error might be from a few problematic entries.

### Issue 5: RLS (Row Level Security) Policy Error
**Cause:** Your API key doesn't have permission to insert

**Solution:**
Make sure you're using the **anon** key (not service_role key) and that the schema.sql includes this policy:
```sql
-- Allow service role to do everything (for API routes)
CREATE POLICY "Service role full access" ON units
  FOR ALL
  USING (auth.role() = 'service_role');
```

Actually, for inserts from API routes, you might need to use service_role key instead of anon key.

### Issue 6: Units table has wrong columns
**Cause:** Old schema or manual table creation

**Solution:**
Drop and recreate:
```sql
-- Use drop-everything.sql first
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS units CASCADE;
DROP TABLE IF EXISTS universities CASCADE;

-- Then run schema.sql again
```

## 🔍 Manual Check Steps

### 1. Check if tables exist
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

Should show:
- universities
- units  
- reviews
- verification_files

### 2. Check universities table
```sql
SELECT * FROM universities;
```

Should show at least:
- slug: usyd
- name: University of Sydney

### 3. Check units table structure
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'units';
```

Must have:
- id (uuid)
- university_id (uuid)
- code (text)
- name (text)
- average_rating (numeric)
- ... and all the other rating columns

### 4. Try manual insert
```sql
INSERT INTO units (university_id, code, name, level, average_rating, total_reviews)
VALUES (
  (SELECT id FROM universities WHERE slug = 'usyd'),
  'TEST1234',
  'Test Unit',
  'Undergraduate',
  0,
  0
);
```

If this works, your schema is fine and the issue is in the API code.
If this fails, your schema needs to be fixed.

## 🚀 Starting Fresh

If everything is broken, here's the clean slate approach:

### 1. Drop Everything
Go to Supabase SQL Editor and run `drop-everything.sql`

### 2. Run Schema
Run `schema.sql` in SQL Editor

### 3. Verify Tables
Check Table Editor - you should have 4 tables

### 4. Test Connection
Visit: `http://localhost:3001/api/admin/test-connection`

### 5. Run Sync
Visit: `http://localhost:3001/admin/sync-units`

## 📞 Still Not Working?

Check the browser console (F12) when you visit the sync page. Look for the actual error message from Supabase.

Check your terminal (where `npm run dev` is running) for server-side errors.

Copy the exact error message and we can debug from there!

## ✅ Success Indicators

When it's working, you should see:
- `http://localhost:3001/api/admin/test-connection` → All tests pass
- `http://localhost:3001/admin/sync-units` → "Units synced successfully"
- Supabase Table Editor → `units` table has hundreds of rows
- Review submission → Works without "unit not found" errors
