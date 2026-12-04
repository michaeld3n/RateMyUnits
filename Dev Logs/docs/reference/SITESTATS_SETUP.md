# Setting up SiteStats with Supabase

The `SiteStats` component is now live and will display real-time statistics from your Supabase database!

## Setup Instructions

1. **Create a `.env.local` file** in the root of your project (if you haven't already):
   ```bash
   cp .env.example .env.local
   ```

2. **Add your Supabase credentials** to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
   ```

3. **Find your Supabase credentials**:
   - Go to your Supabase project dashboard
   - Navigate to **Settings** → **API**
   - Copy the **Project URL** and **anon/public** key

## What it does

The `SiteStats` component automatically fetches and displays:
- ✅ **Approved Reviews**: Count of all reviews with `status = 'approved'`
- 📚 **Units Covered**: Total number of units in your database
- 🎓 **Universities**: Total number of universities in your database

## Graceful Fallback

If Supabase is not configured or there's a connection issue, the component will display `0` for all stats without crashing.

## Location

The component is rendered on the homepage below the `IntroSection` component.
