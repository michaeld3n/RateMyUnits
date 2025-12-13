-- Simple Analytics Table for RateMyUnits
-- This tracks page views without external services (can't be blocked!)

-- Create analytics table
CREATE TABLE IF NOT EXISTS page_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_url TEXT NOT NULL,
  page_title TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  country TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for fast queries
CREATE INDEX IF NOT EXISTS idx_page_views_url ON page_views(page_url);
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views(created_at);

-- RLS policies (allow anyone to insert, only admins to read)
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert page views
CREATE POLICY "Anyone can insert page views"
ON page_views FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow authenticated users to read (for admin dashboard later)
CREATE POLICY "Authenticated users can read page views"
ON page_views FOR SELECT
TO authenticated
USING (true);

-- Useful queries to get analytics data

-- Total visits
-- SELECT COUNT(*) as total_visits FROM page_views;

-- Visits today
-- SELECT COUNT(*) as today_visits 
-- FROM page_views 
-- WHERE created_at >= NOW() - INTERVAL '24 hours';

-- Most popular pages
-- SELECT page_url, COUNT(*) as visits 
-- FROM page_views 
-- GROUP BY page_url 
-- ORDER BY visits DESC 
-- LIMIT 10;

-- Visits by country
-- SELECT country, COUNT(*) as visits 
-- FROM page_views 
-- WHERE country IS NOT NULL
-- GROUP BY country 
-- ORDER BY visits DESC;

-- Visits per day (last 7 days)
-- SELECT DATE(created_at) as date, COUNT(*) as visits 
-- FROM page_views 
-- WHERE created_at >= NOW() - INTERVAL '7 days'
-- GROUP BY DATE(created_at)
-- ORDER BY date DESC;
