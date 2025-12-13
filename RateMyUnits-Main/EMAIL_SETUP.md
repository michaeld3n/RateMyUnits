# Email Setup Guide - Resend Integration

This document explains how to set up the email functionality for sending review copies to users.

## Overview

When a user submits a review and opts to receive an email copy, the system will:
1. Generate a unique review code (e.g., `RMU-LRQXYZ-ABC123`)
2. Send a beautifully formatted email with:
   - Their review code (for raffle entry)
   - Complete review details
   - All component ratings
   - Timestamp
   - Next steps information

## Setup Instructions

### 1. Create a Resend Account

1. Go to [resend.com](https://resend.com)
2. Sign up for a free account (includes 100 emails/day, 3,000/month)
3. Verify your email address

### 2. Get Your API Key

1. Log in to your Resend dashboard
2. Navigate to **API Keys** section
3. Click **Create API Key**
4. Name it "RateMyUnits Production"
5. Copy the API key (starts with `re_`)

### 3. Add to Environment Variables

Add this to your `.env.local` file:

```env
RESEND_API_KEY=re_your_api_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

For production, update `NEXT_PUBLIC_SITE_URL` to your actual domain.

### 4. Verify Your Domain (Optional but Recommended)

By default, emails will be sent from `onboarding@resend.dev`. To use your own domain:

1. In Resend dashboard, go to **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `ratemyunits.com`)
4. Add the DNS records provided to your domain registrar
5. Wait for verification (usually 5-30 minutes)
6. Update the `from` field in `/app/api/send-review-copy/route.ts`:

```typescript
from: 'RateMyUnits <noreply@yourdomain.com>',
```

### 5. Test the Email

1. Restart your Next.js development server
2. Go to any unit review page
3. Fill out a review
4. Check "Yes, send me a copy of my review"
5. Enter your email address
6. Submit the review
7. Check your inbox (and spam folder)

## Review Code Format

Review codes are generated in this format:
- `RMU-{TIMESTAMP}-{RANDOM}`
- Example: `RMU-LRQXY3Z-A7B9C2`

Each code is unique and can be used to:
- Identify reviews in your database
- Track raffle entries
- Provide customer support

## Email Template Features

The email includes:
- ✅ Gradient header with RateMyUnits branding
- ✅ Prominent review code display in gold box
- ✅ Complete unit and semester information
- ✅ Overall rating with star visualization
- ✅ Full review text and study tips
- ✅ All 12 component ratings organized by category
- ✅ Timestamp of submission
- ✅ Information about moderation and raffle
- ✅ Call-to-action button
- ✅ Mobile-responsive design

## Troubleshooting

### Email not sending?
1. Check that `RESEND_API_KEY` is set in `.env.local`
2. Restart your Next.js server after adding the key
3. Check the console for error messages
4. Verify your Resend account has remaining quota

### Emails going to spam?
1. Verify your domain in Resend (see step 4)
2. Add SPF, DKIM, and DMARC records
3. Start with a low volume to build sender reputation

### Want to customize the email?
Edit `/app/api/send-review-copy/route.ts` and modify the `emailHtml` template.

## Free Tier Limits

Resend Free Tier includes:
- 100 emails per day
- 3,000 emails per month
- Unlimited domains
- Full API access

For higher volumes, check Resend pricing plans.

## Security Notes

- The API key is server-side only (not exposed to clients)
- User emails are only used for sending, not stored
- Review codes are generated with timestamp + random data for uniqueness
- No sensitive information is logged

## Next Steps

Once set up, users who submit reviews will:
1. See their review code on the thank you page
2. Receive a professional email with their review details
3. Be automatically entered in the raffle
4. Have a record of their submission

The review code can be used for:
- Raffle draw selection
- Support queries
- Review tracking
- Analytics

---

**Support:** If you encounter issues, check the Resend documentation at [resend.com/docs](https://resend.com/docs)
