# Analytics Setup Guide

## ⚠️ Problem with Google Analytics

**Google Analytics has issues:**
- ❌ Blocked by ad blockers (uBlock Origin, AdBlock Plus, Brave)
- ❌ Blocked by privacy browsers (Firefox Enhanced Tracking Protection)
- ❌ Your friends can't see their visits if they block it
- ❌ Heavy script (45KB+)
- ❌ Complex dashboard

---

## ✅ Better Alternative: Custom Supabase Analytics

Since you already have Supabase, I can build a simple analytics system that:

- ✅ **Can't be blocked** (server-side tracking)
- ✅ **100% free** (you own the data)
- ✅ **Real-time** tracking
- ✅ **Page-level stats** (see which units are popular)
- ✅ **Simple dashboard** to view stats
- ✅ **No configuration** needed

**I can implement this in 10 minutes!** Just say yes and I'll add it.

---

## Option 1: Custom Supabase Analytics (RECOMMENDED)

### What You Get:
```
Total Site Visits: 1,234
Today: 45

Most Visited Pages:
1. /university/usyd/unit/buss1000 - 234 visits
2. /university/usyd/unit/info1003 - 156 visits
3. /universities - 98 visits

Countries:
🇦🇺 Australia - 567 visits
🇺🇸 USA - 234 visits
🇬🇧 UK - 123 visits
```

### How It Works:
- Every page view tracked in Supabase
- Simple SQL query to see stats
- Optional: Build admin dashboard

---

## Option 2: Google Analytics 4 (Current Setup)

### Step 1: Create a Google Analytics 4 Property

1. Go to [Google Analytics](https://analytics.google.com/)
2. Click **Admin** (gear icon in bottom left)
3. Click **Create Property**
4. Fill in your property details:
   - Property name: "RateMyUnits"
   - Time zone: Your time zone
   - Currency: Your currency
5. Click **Next** and complete the setup

## Step 2: Get Your Measurement ID

1. In Admin → Property column → Click **Data Streams**
2. Click **Add stream** → **Web**
3. Enter your website URL: `https://yourdomain.com`
4. Click **Create stream**
5. Copy your **Measurement ID** (format: G-XXXXXXXXXX)

## Step 3: Add to Your Project

1. Create a `.env.local` file in your project root (if it doesn't exist)
2. Add your Measurement ID:
   ```
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```
3. Replace `G-XXXXXXXXXX` with your actual Measurement ID

## Step 4: Deploy

When deploying to Netlify:
1. Go to Netlify Dashboard → Your site → Site settings → Environment variables
2. Add a new variable:
   - Key: `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   - Value: Your G-XXXXXXXXXX measurement ID
3. Redeploy your site

## What Data You'll Get

Google Analytics 4 tracks:

### Automatic Tracking:
- **Page views** - Every page visit
- **Location** - Country, city, region
- **Device info** - Desktop/mobile/tablet, screen size
- **Browser** - Chrome, Safari, Firefox, etc.
- **Traffic sources** - Direct, Google search, social media, etc.
- **User engagement** - Time on page, bounce rate
- **Real-time users** - Live visitor count

### Reports Available:
1. **Real-time**: Current active users
2. **Acquisition**: How users find your site
3. **Engagement**: What pages they view, how long they stay
4. **Demographics**: Age, gender, interests (if available)
5. **Tech**: Device, browser, OS
6. **Location**: Geographic data

### Custom Events:
You can track custom events like:
- Review submissions
- Search queries
- Button clicks
- Form interactions

Use the `event()` function from `@/lib/analytics`:

```tsx
import { event } from '@/lib/analytics';

// Track a review submission
event({
  action: 'submit_review',
  category: 'engagement',
  label: 'unit_review',
  value: 1
});

// Track search
event({
  action: 'search',
  category: 'engagement',
  label: searchQuery,
});
```

## Privacy Compliance

Google Analytics is GDPR/CCPA compliant when configured properly. Consider:
- Adding a cookie consent banner
- Updating your privacy policy
- Enabling IP anonymization (already done in the code)

## Viewing Your Dashboard

1. Go to [analytics.google.com](https://analytics.google.com/)
2. Select your RateMyUnits property
3. Explore reports in the left sidebar

Data typically appears within 24-48 hours initially, then in real-time after that.
