# 📊 Google Analytics Setup Guide (Netlify)

## Overview

Your RateMyUnits site already has **Google Analytics fully implemented**! You just need to:
1. Get your Google Analytics Measurement ID
2. Add it to Netlify environment variables
3. Deploy!

## Already Implemented ✅

The following files are already set up in your codebase:
- ✅ `components/GoogleAnalytics.tsx` - GA tracking component
- ✅ `lib/analytics.ts` - GA utility functions
- ✅ `app/layout.tsx` - GA integrated into root layout

## Step-by-Step Setup

### Step 1: Create Google Analytics Account (5 minutes)

1. **Go to Google Analytics:**
   - Visit [analytics.google.com](https://analytics.google.com)
   - Sign in with your Google account

2. **Create Account:**
   - Click "Start measuring"
   - Account name: `RateMyUnits`
   - Click "Next"

3. **Create Property:**
   - Property name: `RateMyUnits.com`
   - Reporting time zone: Select your timezone
   - Currency: Select your currency
   - Click "Next"

4. **Business Details:**
   - Industry: Education
   - Business size: Small (1-10 employees)
   - Click "Next"

5. **Business Objectives:**
   - Select: "Examine user behavior"
   - Click "Create"

6. **Accept Terms:**
   - Check both boxes
   - Click "I Accept"

7. **Set Up Data Stream:**
   - Choose "Web"
   - Website URL: `https://yourdomain.com` (or netlify URL for now)
   - Stream name: `RateMyUnits Website`
   - Click "Create stream"

8. **Get Your Measurement ID:**
   - You'll see: `Measurement ID: G-XXXXXXXXXX`
   - **Copy this ID** - you'll need it next!

### Step 2: Add to Netlify Environment Variables (2 minutes)

1. **Go to Netlify Dashboard:**
   - Visit [app.netlify.com](https://app.netlify.com)
   - Select your RateMyUnits site

2. **Navigate to Environment Variables:**
   - Click "Site configuration" (left sidebar)
   - Click "Environment variables"
   - Click "Add a variable"

3. **Add Google Analytics ID:**
   - Key: `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   - Value: `G-XXXXXXXXXX` (your actual ID from Step 1)
   - Scopes: All
   - Click "Create variable"

4. **Add Admin Password (while you're here):**
   - Click "Add a variable"
   - Key: `ADMIN_PASSWORD`
   - Value: `YourSecurePassword123!` (change from default)
   - Scopes: All
   - Click "Create variable"

5. **Add Supabase Variables (if not already added):**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 3: Deploy to Netlify (1 minute)

1. **Trigger Redeploy:**
   - Go to "Deploys" tab
   - Click "Trigger deploy" → "Deploy site"
   - Or push to GitHub (auto-deploy)

2. **Wait for Build:**
   - Takes 1-3 minutes
   - Status will show "Published"

3. **Verify:**
   - Visit your site
   - Google Analytics will start tracking immediately!

### Step 4: Verify Tracking Works (5 minutes)

1. **Go to Google Analytics:**
   - [analytics.google.com](https://analytics.google.com)
   - Select your property

2. **Check Real-Time Data:**
   - Click "Reports" → "Realtime"
   - Open your website in a new tab
   - You should see yourself as a visitor!

3. **Wait 24-48 Hours:**
   - Full reports take time to populate
   - Check back tomorrow for detailed data

## What Gets Tracked

Google Analytics automatically tracks:
- ✅ **Page views** - Every page visit
- ✅ **Unique visitors** - Number of different users
- ✅ **Session duration** - How long users stay
- ✅ **Bounce rate** - Users who leave immediately
- ✅ **Traffic sources** - Where visitors come from
- ✅ **Geographic data** - Country, city of visitors
- ✅ **Device data** - Desktop, mobile, tablet
- ✅ **Browser data** - Chrome, Safari, Firefox, etc.

## Accessing Analytics

### Method 1: Google Analytics Dashboard
- Go to [analytics.google.com](https://analytics.google.com)
- See detailed reports, charts, and insights
- **Most comprehensive option**

### Method 2: Admin Dashboard Quick Link
- Type `ADMINPAGE` in search → Login
- Click "Traffic Analytics" → "Google Analytics"
- Opens Google Analytics in new tab

## Key Reports to Check

### 1. **Realtime Overview**
- See who's on your site RIGHT NOW
- What pages they're viewing
- Where they're from

### 2. **Acquisition Overview**
- Where your traffic comes from
- Direct, social media, search engines, referrals

### 3. **Pages and Screens**
- Most popular pages
- Which units get most views
- Which universities are popular

### 4. **User Demographics**
- Age, gender, interests
- Helpful for understanding your audience

### 5. **Tech Details**
- Devices used (mobile vs desktop)
- Browsers
- Screen resolutions

## Netlify-Specific Tips

### Environment Variables Deployment
```bash
# Netlify automatically injects environment variables
# No need to rebuild - just redeploy after adding variables

# Variables are available at build time and runtime
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX  # Exposed to browser
ADMIN_PASSWORD=SecurePass123!               # Server-side only
```

### Build Settings
Your `netlify.toml` (if you create one):
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NEXT_PRIVATE_TARGET = "server"
```

### Deploy Previews
- Google Analytics works on preview deploys too!
- Each branch gets its own preview URL
- All tracked in same GA property

## Privacy & GDPR Compliance

### Cookie Consent (Optional but Recommended)

For EU visitors, you should add a cookie consent banner:

1. **Simple Option - Use CookieYes:**
   - Sign up at [cookieyes.com](https://www.cookieyes.com)
   - Free plan available
   - Get banner code
   - Add to your site

2. **Custom Banner:**
   - Create a component that shows on first visit
   - User clicks "Accept" before GA loads
   - Store consent in localStorage

3. **Update Analytics Code:**
```typescript
// In lib/analytics.ts, add consent check
export const hasConsent = () => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('cookie_consent') === 'true';
};

// Only track if consent given
if (hasConsent()) {
  gtag('config', GA_MEASUREMENT_ID);
}
```

### Data Retention Settings
- Go to GA Admin → Data Settings → Data Retention
- Set to 14 months (default) or less
- Complies with GDPR automatically

## Troubleshooting

### Analytics Not Showing Data
**Check:**
1. ✅ Environment variable added to Netlify?
2. ✅ Site redeployed after adding variable?
3. ✅ Measurement ID correct (starts with G-)?
4. ✅ Waited at least 10 minutes?
5. ✅ Not using ad blocker on test visit?

**Debug:**
- Open browser console (F12)
- Look for `gtag` errors
- Check Network tab for `analytics.js` request

### Shows "Development" in Console
This is normal! GA doesn't load in `npm run dev` to avoid polluting data.

**To test locally:**
```bash
# Build and serve production version
npm run build
npm start
```

### Realtime Shows 0 Users
- Wait 10-15 minutes after deploy
- Disable ad blocker
- Use incognito window
- Try different browser

## Advanced Features (Optional)

### Custom Events Tracking

Already implemented in `lib/analytics.ts`! Use it to track:

```typescript
import { event } from '@/lib/analytics';

// Track review submissions
event({
  action: 'submit_review',
  category: 'engagement',
  label: 'USYD - COMP1511',
  value: 1
});

// Track unit searches
event({
  action: 'search_unit',
  category: 'search',
  label: searchQuery,
});

// Track university views
event({
  action: 'view_university',
  category: 'navigation',
  label: 'University of Sydney',
});
```

### Enhanced Ecommerce (Future)
If you add paid features later, you can track:
- Subscriptions
- Premium reviews
- Sponsored listings

## Netlify Analytics vs Google Analytics

| Feature | Netlify Analytics | Google Analytics |
|---------|------------------|------------------|
| Cost | $9/month | FREE |
| Setup | Instant | 5 minutes |
| Privacy | Server-side | Client-side |
| Detail Level | Basic | Comprehensive |
| Ad blockers | Bypasses | Blocked by some |
| GDPR | Compliant | Needs consent |

**Recommendation:** Use Google Analytics (free + detailed)

## Summary Checklist

- [ ] Create Google Analytics account
- [ ] Get Measurement ID (G-XXXXXXXXXX)
- [ ] Add `NEXT_PUBLIC_GA_MEASUREMENT_ID` to Netlify
- [ ] Add `ADMIN_PASSWORD` to Netlify
- [ ] Redeploy site
- [ ] Visit site to test tracking
- [ ] Check Realtime report in GA dashboard
- [ ] Wait 24 hours for full reports
- [ ] Bookmark GA dashboard for daily checks
- [ ] (Optional) Add cookie consent banner

## Your Current Setup

✅ **Already Done:**
- Google Analytics component created
- Analytics utilities implemented
- Integrated into root layout
- Page view tracking enabled
- Custom event functions ready

⏳ **You Need To Do:**
1. Get Google Analytics Measurement ID
2. Add to Netlify environment variables
3. Redeploy

That's it! Your analytics will be live! 🎉

## Quick Reference

**Google Analytics Dashboard:**
- [analytics.google.com](https://analytics.google.com)

**Netlify Dashboard:**
- [app.netlify.com](https://app.netlify.com)

**Your Admin Dashboard:**
- Type `ADMINPAGE` in search
- Click "Traffic Analytics" → "Google Analytics"

**Environment Variable Format:**
```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**Need Help?**
- [GA Documentation](https://support.google.com/analytics)
- [Netlify Docs](https://docs.netlify.com)

---

**Implementation Status:**
- ✅ Google Analytics code: Implemented
- ✅ Analytics utilities: Implemented  
- ✅ Root layout integration: Implemented
- ⏳ Measurement ID: Needs your GA account
- ⏳ Netlify environment variable: Needs setup
- ⏳ Deploy: After adding variable

Total setup time: **10-15 minutes** 🚀
