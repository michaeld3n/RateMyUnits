# 🔌 Supabase Connection Diagnostic

## Quick Test

**Step 1: Open this URL in your browser:**
```
http://localhost:3000/api/admin/test-connection
```

(Replace 3000 with whatever port your dev server is on)

**Step 2: Check the results**

You should see a JSON response showing:
- ✅ Environment variables status
- ✅ Supabase client creation
- ✅ Database connection
- ✅ Universities count
- ✅ Units count
- ✅ Insert permission test

---

## Example Good Response

```json
{
  "timestamp": "2025-01-11T12:00:00.000Z",
  "checks": [
    {
      "name": "Environment Variables",
      "status": "PASS",
      "details": {
        "urlSet": true,
        "keySet": true,
        "url": "https://lwqrebpvsqbyajuxzqxg..."
      }
    },
    {
      "name": "Supabase Client Creation",
      "status": "PASS"
    },
    {
      "name": "Database Connection",
      "status": "PASS",
      "details": {
        "universitiesFound": 1
      }
    },
    {
      "name": "Universities Table",
      "status": "PASS",
      "details": {
        "count": 3,
        "universities": ["usyd", "unsw", "uoa"]
      }
    },
    {
      "name": "Units Table",
      "status": "PASS",
      "details": {
        "count": 0
      }
    },
    {
      "name": "Insert Permission",
      "status": "PASS",
      "details": "RLS policies allow insert"
    }
  ],
  "overall": "PASS",
  "summary": "6/6 checks passed"
}
```

---

## Common Issues & Solutions

### ❌ Issue: "Environment Variables FAIL"
**Cause:** `.env.local` not configured
**Fix:**
1. Check file exists: `/Users/michaeldeng/Desktop/RateMyUnits.Com/RateMyUnits-main/.env.local`
2. Must contain:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://lwqrebpvsqbyajuxzqxg.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   ```
3. Restart dev server: `npm run dev`

---

### ❌ Issue: "Database Connection FAIL"
**Cause:** Wrong URL or network issue
**Fix:**
1. Check Supabase URL is correct
2. Try opening `https://lwqrebpvsqbyajuxzqxg.supabase.co` in browser
3. Should see "Welcome to Supabase" or similar
4. Check firewall/VPN not blocking

---

### ❌ Issue: "Universities Table" shows 0 count
**Cause:** Schema not run yet
**Fix:**
1. Go to Supabase Dashboard
2. SQL Editor
3. Run `supabase/clean-schema.sql`
4. Should insert 3 universities

---

### ❌ Issue: "Insert Permission FAIL" - RLS policy blocking
**Cause:** RLS policies not set correctly
**Fix:**
1. Re-run `supabase/clean-schema.sql`
2. Specifically check these lines ran:
   ```sql
   CREATE POLICY "API can insert units"
     ON units FOR INSERT
     TO public
     WITH CHECK (true);
   ```

---

## After Diagnosis

Once all checks pass, try the sync again:
1. Go to admin dashboard
2. Click "Sync All Universities"
3. Should work now!

---

## Still Having Issues?

Run sync with terminal open and look for these logs:
```
🔄 Starting unit sync...
📊 Supabase URL: https://lwqrebpvsqbyajuxzqxg...
🔑 Supabase Key: eyJhbGci...
🔌 Testing Supabase connection...
✅ Connection successful! Found universities: [...]
```

If you see:
- "Connection test failed" → Check URL/key
- "University not found" → Run schema.sql
- "Policy violation" → Check RLS policies
- "HTTP 500" → Check terminal logs for exact error
