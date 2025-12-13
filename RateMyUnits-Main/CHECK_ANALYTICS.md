# 🔍 Google Analytics Verification Checklist

## ✅ Current Configuration Status

Your Google Analytics is **properly configured**:

- **Measurement ID**: `G-LCPPQKKLBX`
- **GoogleAnalytics Component**: ✅ Installed
- **Analytics Tracking**: ✅ Route change tracking enabled
- **Root Layout Integration**: ✅ Components included
- **Environment Variable**: ✅ Set in `.env.local`

## 🧪 Quick Tests to Run

### Test 1: Network Request Check (30 seconds)

1. **Open your deployed site** (e.g., `https://your-site.netlify.app`)
2. **Open DevTools** → Press `F12` or `Cmd+Option+I` (Mac)
3. **Go to Network tab**
4. **Refresh the page** → `Cmd+R` or `Ctrl+R`
5. **Filter by "gtag"** or "google-analytics"

**✅ Expected Results:**
```
✓ Request to: www.googletagmanager.com/gtag/js?id=G-LCPPQKKLBX
✓ Request to: www.google-analytics.com/g/collect?...
✓ Status: 200 OK
```

### Test 2: Console Verification (10 seconds)

1. **Open Console tab** in DevTools
2. **If you see a warning about pasting:**
   - Type `allow pasting` and press Enter
   - This is a security feature - it's safe for this code!
3. **Paste and run:**
```javascript
console.log('GA Loaded:', typeof window.gtag === 'function' ? '✅' : '❌');
console.log('DataLayer:', window.dataLayer?.length > 0 ? '✅' : '❌');
console.log('Measurement ID:', 'G-LCPPQKKLBX');
```

**✅ Expected Output:**
```
GA Loaded: ✅
DataLayer: ✅
Measurement ID: G-LCPPQKKLBX
```

### Test 3: Google Analytics Realtime (Real-time)

1. **Go to** [Google Analytics](https://analytics.google.com/)
2. **Select your property** (RateMyUnits)
3. **Navigate to**: Reports → Realtime
4. **Open your site** in another tab/window
5. **Browse around** - click different pages

**✅ Expected Results:**
- See "1 user" active
- Page views incrementing
- Page titles appearing
- Events showing up

### Test 4: Manual Event Test (Advanced)

1. **On your site**, open Console
2. **Run this:**
```javascript
gtag('event', 'manual_test', {
  event_category: 'testing',
  event_label: 'verification_test',
  value: 1
});
```
3. **Check GA Realtime** → Events by Event name
4. **Look for** "manual_test" event

## 🔧 Troubleshooting

### ❌ Not Seeing Network Requests?

**Possible causes:**
1. **Ad blocker is on** → Turn off uBlock, AdBlock, Privacy Badger
2. **Environment variable not set on Netlify**
   - Go to Netlify Dashboard
   - Site settings → Environment variables
   - Add: `NEXT_PUBLIC_GA_MEASUREMENT_ID` = `G-LCPPQKKLBX`
   - Redeploy site
3. **Browser extensions blocking** → Try incognito/private mode

### ❌ Console Shows `gtag is not a function`?

**Solution:**
- The GA script might not have loaded yet
- Wait a few seconds and try again
- Check Network tab for failed requests to googletagmanager.com

### ❌ Not Seeing Data in GA Realtime?

**Check these:**
1. **Correct property selected** in GA dashboard?
2. **Measurement ID matches**: `G-LCPPQKKLBX`
3. **Ad blockers disabled**
4. **Wait 30 seconds** - sometimes there's a delay

## 📊 What Gets Tracked Automatically

Your setup tracks:
- ✅ **Page views** - Every page navigation
- ✅ **Route changes** - SPA navigation (Next.js routing)
- ✅ **User sessions** - Automatic session tracking
- ✅ **User location** - Country, city (anonymized)
- ✅ **Device info** - Browser, OS, screen size
- ✅ **Traffic sources** - Where users come from

## 🎯 How to Track Custom Events (Optional)

If you want to track custom events (e.g., "Submit Review", "Search Unit"):

```typescript
import { event } from '@/lib/analytics';

// Example: Track review submission
event({
  action: 'submit_review',
  category: 'engagement',
  label: unit.code,
  value: 1
});

// Example: Track search
event({
  action: 'search_unit',
  category: 'search',
  label: searchQuery
});
```

## ✅ Verification Checklist

Run through this before confirming it works:

- [ ] Network requests show gtag.js loading (200 OK)
- [ ] Network shows collect requests to google-analytics.com
- [ ] Console shows `window.gtag` is a function
- [ ] Console shows `window.dataLayer` has data
- [ ] GA Realtime shows active user when browsing site
- [ ] GA Realtime shows page views updating
- [ ] No errors in Console related to GA
- [ ] Works in incognito mode (rules out extensions)

## 🚀 Netlify Environment Variable (IMPORTANT!)

**If you haven't set this on Netlify yet:**

1. **Go to Netlify Dashboard**
2. **Select your site**
3. **Site settings** → **Environment variables**
4. **Add variable:**
   - **Key**: `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   - **Value**: `G-LCPPQKKLBX`
   - **Scopes**: Check all (Production, Deploy Previews, Branch deploys)
5. **Trigger redeploy** or push a new commit

Without this, GA won't work on your deployed site (only on localhost).

## 📱 Testing on Mobile

GA works on mobile too:
1. Open your site on your phone
2. Browse around for 30 seconds
3. Check GA Realtime on desktop
4. You should see the mobile user

---

## 🎉 Your Setup is Correct!

Your code has all the right pieces:
- ✅ GoogleAnalytics component loads the script
- ✅ Analytics component tracks page changes
- ✅ lib/analytics.ts has utility functions
- ✅ Measurement ID is configured
- ✅ Components are in root layout

**Just verify it works on your deployed site using the tests above!**
