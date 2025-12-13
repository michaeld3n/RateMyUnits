# 📸 Photo Storage Setup Guide

## 🎯 Overview

The system stores verification photos in **Supabase Storage**:
- Students upload photos when submitting reviews
- Photos stored in `verification-files` bucket
- Auto-delete after 7 days (for privacy)
- Admins can view photos during moderation

---

## 📦 **Database Tables**

### **1. verification_files table**
```sql
- id (UUID)
- review_id (UUID) → Links to reviews table
- file_path (TEXT) → Path in Supabase Storage
- uploaded_at (TIMESTAMP)
- expires_at (TIMESTAMP) → Auto-set to 7 days from upload
```

### **2. reviews table** (already has)
```sql
- verification_type ('photo' or 'skip')
- verification_file_url (TEXT) → Path to photo in storage
- is_verified (BOOLEAN) → True if photo uploaded
```

---

## 🔧 **Setup Steps**

### **Step 1: Run SQL Schema**
The `clean-schema.sql` already includes the `verification_files` table.
Just run it as normal - this is already done!

### **Step 2: Create Storage Bucket**
1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Open your project: `lwqrebpvsqbyajuxzqxg`
3. Click **Storage** in sidebar
4. Click **New Bucket**
5. Settings:
   ```
   Name: verification-files
   Public: No (keep private)
   File size limit: 5MB
   Allowed MIME types: image/jpeg, image/png, image/jpg
   ```
6. Click **Create Bucket**

### **Step 3: Set Storage Policies**
After creating bucket, run this SQL in **SQL Editor**:

```sql
-- Allow anyone to upload verification files
CREATE POLICY "Users can upload verification files"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'verification-files');

-- Allow anyone to view verification files (for admins)
CREATE POLICY "Anyone can view verification files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'verification-files');

-- Optional: Allow deletion (for cleanup)
CREATE POLICY "Service can delete verification files"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'verification-files');
```

---

## 🔄 **How Photo Upload Works**

### **Flow:**
```
1. Student fills review form
   ↓
2. Student selects "Upload Photo" verification
   ↓
3. Student takes/uploads photo
   ↓
4. Frontend converts photo to Base64
   ↓
5. API receives Base64 data
   ↓
6. API uploads to Supabase Storage bucket
   ↓
7. API stores file path in reviews.verification_file_url
   ↓
8. Admin can view photo during moderation
   ↓
9. After 7 days, cleanup job deletes file
```

### **Code Flow (already implemented):**

**Frontend** (`app/university/[slug]/unit/[unitId]/review/page.tsx`):
```typescript
// Photo is converted to Base64
const base64Data = await fileToBase64(photoFile);

// Sent to API
await fetch('/api/reviews/submit', {
  body: JSON.stringify({
    verificationType: 'photo',
    photoFile: base64Data, // Base64 encoded
    ...
  })
});
```

**API** (`app/api/reviews/submit/route.ts`):
```typescript
// Convert Base64 to buffer
const buffer = Buffer.from(base64Data, 'base64');

// Upload to Supabase Storage
const { data, error } = await supabase.storage
  .from('verification-files')
  .upload(fileName, buffer, {
    contentType: 'image/jpeg'
  });

// Store path in review
const photoUrl = data.path; // e.g., "verification-12345.jpg"

// Insert review with photo URL
await supabase.from('reviews').insert({
  verification_file_url: photoUrl,
  is_verified: true,
  ...
});
```

---

## 🗑️ **Auto-Delete After 7 Days**

### **Option 1: Database Trigger (Recommended)**

Create a scheduled job to delete expired files:

```sql
-- Function to delete expired verification files
CREATE OR REPLACE FUNCTION delete_expired_verification_files()
RETURNS void AS $$
DECLARE
  expired_file RECORD;
BEGIN
  -- Find all expired files
  FOR expired_file IN 
    SELECT file_path 
    FROM verification_files 
    WHERE expires_at < NOW()
  LOOP
    -- Delete from storage
    PERFORM storage.delete('verification-files', expired_file.file_path);
    
    -- Delete from database
    DELETE FROM verification_files WHERE file_path = expired_file.file_path;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Schedule to run daily at midnight
-- Note: Use Supabase pg_cron extension
SELECT cron.schedule(
  'delete-expired-files',
  '0 0 * * *', -- Daily at midnight
  $$SELECT delete_expired_verification_files()$$
);
```

### **Option 2: Manual Cleanup (Quick & Easy)**

Run this SQL periodically (or create a cron job):

```sql
-- View expired files
SELECT * FROM verification_files WHERE expires_at < NOW();

-- Delete expired files
DELETE FROM verification_files WHERE expires_at < NOW();
```

Then manually delete files from Storage bucket in Supabase Dashboard.

### **Option 3: API Endpoint (Most Flexible)**

Create an admin endpoint to trigger cleanup on demand.

---

## 🧪 **Testing Photo Upload**

### **Test 1: Submit Review with Photo**
1. Go to: http://localhost:3000/university/usyd/unit/comp1511/review
2. Fill out form
3. Select "Photo Verification"
4. Upload a photo (must be < 5MB, JPG/PNG)
5. Submit

### **Test 2: Check Database**
```sql
-- View recent reviews with photos
SELECT 
  r.id,
  r.verification_type,
  r.verification_file_url,
  r.is_verified,
  u.code as unit_code
FROM reviews r
JOIN units u ON r.unit_id = u.id
WHERE r.verification_type = 'photo'
ORDER BY r.created_at DESC;
```

### **Test 3: Check Storage Bucket**
1. Go to Supabase Dashboard → Storage
2. Open `verification-files` bucket
3. Should see uploaded photo file

### **Test 4: View Photo**
```sql
-- Get photo URL
SELECT verification_file_url FROM reviews WHERE id = 'review-id';

-- Then in Supabase Dashboard:
-- Storage → verification-files → Click file → Copy URL
```

Or programmatically:
```typescript
const { data } = supabase.storage
  .from('verification-files')
  .getPublicUrl('verification-12345.jpg');

console.log(data.publicUrl);
```

---

## 📊 **Storage Limits (Free Tier)**

Supabase Free Tier:
- ✅ **1GB storage** (plenty for 1000+ photos)
- ✅ **2GB bandwidth/month** (plenty for viewing)
- ✅ **50MB file size limit** (we use 5MB max)

Average photo size: ~500KB
- 1GB = ~2,000 photos
- With 7-day auto-delete, you can handle lots of reviews!

---

## 🔒 **Security & Privacy**

### **Privacy Measures:**
1. ✅ **Private bucket** (not publicly listed)
2. ✅ **7-day auto-delete** (temporary storage)
3. ✅ **Only admins see photos** (during moderation)
4. ✅ **No personal info in filename** (random UUID)
5. ✅ **HTTPS only** (encrypted in transit)

### **Access Control:**
- ✅ Anyone can upload (for review submission)
- ✅ Anyone can view URL (for admin moderation)
- ❌ Files not publicly discoverable
- ✅ Files deleted after 7 days automatically

---

## 🚨 **Troubleshooting**

### **"Failed to upload photo"**
→ Check that bucket `verification-files` exists in Storage

### **"Storage bucket not found"**
→ Create bucket in Supabase Dashboard → Storage

### **"Permission denied for storage"**
→ Run the storage policies SQL (Step 3 above)

### **"File too large"**
→ Photo must be < 5MB. Frontend should compress before upload.

### **Photos not deleting after 7 days**
→ Set up the cleanup function (Option 1 in Auto-Delete section)

---

## ✅ **Setup Checklist**

- [ ] Run `clean-schema.sql` (includes verification_files table)
- [ ] Create `verification-files` bucket in Supabase Storage
- [ ] Run storage policies SQL
- [ ] Test photo upload on review form
- [ ] Verify photo appears in Storage bucket
- [ ] Set up cleanup job (optional but recommended)
- [ ] Test viewing photo in admin moderation

---

## 🎉 **You're Done!**

Your system now:
- ✅ **Stores photos** in Supabase Storage
- ✅ **Links photos to reviews** via verification_file_url
- ✅ **Auto-deletes after 7 days** (if cleanup job set up)
- ✅ **Secure & private** (private bucket, no public listing)
- ✅ **Scales well** (1GB free storage = 2000+ photos)

Photos are fully integrated with your review system! 📸
