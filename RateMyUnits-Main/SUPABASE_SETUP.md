# Supabase Integration Guide - RateMyUnits

This guide explains how to set up and integrate Supabase with RateMyUnits for production deployment.

## Table of Contents
1. [Database Setup](#database-setup)
2. [Environment Variables](#environment-variables)
3. [Storage Configuration](#storage-configuration)
4. [Email Configuration](#email-configuration)
5. [Scheduled Functions](#scheduled-functions)
6. [Testing](#testing)
7. [Deployment](#deployment)

---

## Database Setup

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note down your:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (for client-side)
   - **Service Role Key** (for server-side - keep secure!)

### 2. Run the Schema
1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Copy the contents of `/supabase/schema.sql`
4. Paste and run the SQL script
5. Verify all tables are created:
   - universities
   - degrees
   - majors
   - units
   - unit_degrees
   - unit_majors
   - reviews
   - verification_codes
   - verification_files

### 3. Enable Row Level Security (RLS)
The schema automatically enables RLS with these policies:
- ✅ Public can read universities, degrees, majors, and units
- ✅ Public can read approved reviews only
- ✅ Anyone can submit reviews (status defaults to 'pending')
- ❌ No public access to verification codes

### 4. Verify Triggers and Functions
Check that these functions are created:
- `update_unit_ratings()` - Auto-updates unit aggregate ratings when reviews are approved
- `auto_delete_verification_files()` - Deletes verification files after 7 days
- `clean_expired_verification_codes()` - Removes expired verification codes

---

## Environment Variables

Create a `.env.local` file in your project root:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Email Service (choose one)
# SendGrid
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# OR AWS SES
AWS_SES_REGION=us-east-1
AWS_SES_ACCESS_KEY=your-aws-access-key
AWS_SES_SECRET_KEY=your-aws-secret-key
AWS_SES_FROM_EMAIL=noreply@yourdomain.com

# OR Resend
RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=noreply@yourdomain.com

# Application Settings
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

**Security Note:** Never commit `.env.local` to version control!

---

## Storage Configuration

### 1. Create Storage Bucket for Verification Files
1. Go to **Storage** in Supabase dashboard
2. Create a new bucket named `verification-files`
3. Set bucket to **Private** (not public)
4. Configure policies:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'verification-files');

-- Allow service role to read verification files
CREATE POLICY "Service role can read"
ON storage.objects FOR SELECT
TO service_role
USING (bucket_id = 'verification-files');
```

### 2. Configure File Size Limits
In Supabase dashboard → Storage → Settings:
- Maximum file size: **5MB**
- Allowed MIME types: `image/jpeg`, `image/png`, `image/jpg`, `application/pdf`

---

## Email Configuration

### Option A: SendGrid (Recommended)
1. Sign up at [sendgrid.com](https://sendgrid.com)
2. Create API key with Mail Send permissions
3. Verify sender email address
4. Add API key to `.env.local`

Install SendGrid SDK:
```bash
npm install @sendgrid/mail
```

### Option B: AWS SES
1. Set up AWS SES in AWS Console
2. Verify domain or email addresses
3. Create IAM user with SES permissions
4. Add credentials to `.env.local`

Install AWS SDK:
```bash
npm install @aws-sdk/client-ses
```

### Option C: Resend (Simple & Modern)
1. Sign up at [resend.com](https://resend.com)
2. Get API key
3. Verify domain
4. Add to `.env.local`

Install Resend:
```bash
npm install resend
```

---

## Scheduled Functions

Set up Supabase Edge Functions or use a cron service for:

### 1. Auto-Delete Verification Files (Daily)
```sql
-- Run this daily via cron or Supabase scheduled function
SELECT auto_delete_verification_files();
```

### 2. Clean Expired Verification Codes (Hourly)
```sql
-- Run this hourly
SELECT clean_expired_verification_codes();
```

### Setup with Supabase Edge Functions:
```bash
# Install Supabase CLI
npm install -g supabase

# Create edge function
supabase functions new cleanup-expired-data

# Deploy
supabase functions deploy cleanup-expired-data --project-ref your-project-ref
```

Example Edge Function:
```typescript
// supabase/functions/cleanup-expired-data/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  // Clean expired codes
  await supabase.rpc('clean_expired_verification_codes')
  
  // Delete old files
  await supabase.rpc('auto_delete_verification_files')

  return new Response('Cleanup completed', { status: 200 })
})
```

Set up cron trigger in Supabase dashboard.

---

## Testing

### 1. Test Database Connectivity
```bash
# Install Supabase client
npm install @supabase/supabase-js

# Test in Node.js
node -e "
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
supabase.from('universities').select('*').then(console.log);
"
```

### 2. Test Review Submission
1. Start development server: `npm run dev`
2. Navigate to any unit page
3. Click "Write Review"
4. Fill out form with test data
5. Submit review
6. Check Supabase dashboard → Table Editor → reviews
7. Verify review has `status = 'pending'`

### 3. Test Email Verification
1. Use a real university email address
2. Request verification code
3. Check email service logs for sent email
4. Verify code in app
5. Check `verification_codes` table in Supabase

---

## Deployment

### 1. Enable API Routes
Uncomment the Supabase client creation in these files:
- `/app/api/reviews/submit/route.ts`
- `/app/api/verification/send-code/route.ts`
- `/app/api/verification/verify-code/route.ts`

### 2. Update Review Submission Page
In `/app/university/[slug]/unit/[unitId]/review/page.tsx`:

Replace the `handleSendVerificationEmail` function:
```typescript
const handleSendVerificationEmail = async () => {
  if (!schoolEmail || !isValidSchoolEmail(schoolEmail)) {
    alert('Please enter a valid school email address');
    return;
  }

  try {
    const response = await fetch('/api/verification/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email: schoolEmail, 
        unitId, 
        universitySlug: slug 
      })
    });

    if (!response.ok) {
      throw new Error('Failed to send verification email');
    }

    setIsEmailSent(true);
    alert(`Verification code sent to ${schoolEmail}. Please check your inbox.`);
  } catch (error) {
    alert('Failed to send verification email. Please try again.');
  }
};
```

Replace `handleVerifyCode`:
```typescript
const handleVerifyCode = async () => {
  if (!verificationCode) {
    alert('Please enter the verification code');
    return;
  }

  try {
    const response = await fetch('/api/verification/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email: schoolEmail, 
        code: verificationCode 
      })
    });

    if (!response.ok) {
      throw new Error('Verification failed');
    }

    setIsEmailVerified(true);
    alert('Email verified successfully!');
  } catch (error) {
    alert('Invalid verification code. Please try again.');
  }
};
```

Replace `handleSubmit`:
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);

  try {
    const response = await fetch('/api/reviews/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        unitId,
        universitySlug: slug,
        ratings,
        reviewText,
        studyTips,
        semester,
        year,
        verificationType,
        verifiedEmail: verificationType === 'email' ? schoolEmail : null,
        photoFile: photoFile ? await fileToBase64(photoFile) : null,
        displayName: useAnonymous ? 'Anonymous Student' : displayName,
        useAnonymous,
        sendEmailCopy,
        copyEmail: sendEmailCopy ? copyEmail : null
      })
    });

    if (!response.ok) {
      throw new Error('Failed to submit review');
    }

    const data = await response.json();
    console.log('Review submitted:', data);

    router.push('/review-submitted');
  } catch (error) {
    console.error('Submission error:', error);
    alert('Failed to submit review. Please try again.');
  } finally {
    setIsSubmitting(false);
  }
};

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};
```

### 3. Deploy to Vercel/Netlify
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Add environment variables in deployment settings
4. Deploy!

### 4. Post-Deployment Checklist
- [ ] Test review submission in production
- [ ] Verify email sending works
- [ ] Check file uploads work
- [ ] Test moderation workflow
- [ ] Set up scheduled cleanup functions
- [ ] Monitor error logs
- [ ] Test RLS policies

---

## Data Migration

### Importing Existing Units
Create a script to migrate mock data to Supabase:

```typescript
// scripts/migrate-units.ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function migrateUnits() {
  // Get USYD ID
  const { data: usyd } = await supabase
    .from('universities')
    .select('id')
    .eq('slug', 'usyd')
    .single();

  if (!usyd) {
    console.error('University not found');
    return;
  }

  // Example: Insert units
  const units = [
    {
      university_id: usyd.id,
      code: 'BUSS1000',
      name: 'Future of Business',
      description: '...',
      credit_points: 6,
      level: 'Undergraduate',
      faculty: 'Degree | Commerce'
    },
    // Add more units...
  ];

  const { error } = await supabase
    .from('units')
    .insert(units);

  if (error) {
    console.error('Error inserting units:', error);
  } else {
    console.log('Units migrated successfully');
  }
}

migrateUnits();
```

Run with:
```bash
npx tsx scripts/migrate-units.ts
```

---

## Moderation Dashboard (Future Enhancement)

Create an admin panel to moderate reviews:

```typescript
// app/admin/moderation/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function ModerationPage() {
  const [pendingReviews, setPendingReviews] = useState([]);

  useEffect(() => {
    loadPendingReviews();
  }, []);

  async function loadPendingReviews() {
    const { data } = await supabase
      .from('reviews')
      .select(`
        *,
        units (code, name)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    setPendingReviews(data || []);
  }

  async function approveReview(reviewId: string) {
    await supabase
      .from('reviews')
      .update({ 
        status: 'approved',
        moderated_at: new Date().toISOString()
      })
      .eq('id', reviewId);

    loadPendingReviews();
  }

  async function rejectReview(reviewId: string, reason: string) {
    await supabase
      .from('reviews')
      .update({ 
        status: 'rejected',
        moderation_notes: reason,
        moderated_at: new Date().toISOString()
      })
      .eq('id', reviewId);

    loadPendingReviews();
  }

  // Render moderation interface...
}
```

---

## Support

For issues or questions:
1. Check Supabase logs in dashboard
2. Review API route console logs
3. Verify environment variables
4. Check Row Level Security policies
5. Test with Postman/curl for API debugging

---

## Security Best Practices

1. **Never expose Service Role Key** - Only use in server-side code
2. **Validate all inputs** - Check email formats, rating ranges, etc.
3. **Rate limit API routes** - Prevent spam submissions
4. **Sanitize user content** - Clean review text before display
5. **Monitor for abuse** - Set up alerts for suspicious activity
6. **Regular backups** - Enable Supabase automated backups
7. **Keep dependencies updated** - Regularly update npm packages

---

## Next Steps

After Supabase is set up:
1. Create unit data in database (migrate from mock data)
2. Test full review submission flow
3. Implement admin moderation panel
4. Add email templates
5. Set up monitoring and analytics
6. Implement caching for performance
7. Add search functionality
8. Create API rate limiting

Good luck! 🚀
