-- ============================================================
-- VERIFY VOTING SYSTEM IS READY
-- Run this to check if everything is set up correctly
-- ============================================================

-- 1️⃣ Check if review_votes table exists
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_name = 'review_votes'
        ) THEN '✅ review_votes table exists'
        ELSE '❌ review_votes table NOT FOUND'
    END as table_status;

-- 2️⃣ Check if like_count and dislike_count columns exist in reviews
SELECT 
    column_name,
    data_type,
    column_default
FROM information_schema.columns 
WHERE table_name = 'reviews' 
AND column_name IN ('like_count', 'dislike_count')
ORDER BY column_name;

-- 3️⃣ Check RLS policies on review_votes
SELECT 
    policyname,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'review_votes';

-- 4️⃣ View current vote counts on reviews
SELECT 
    r.id,
    u.code as unit_code,
    r.display_name,
    r.like_count,
    r.dislike_count,
    (r.like_count + r.dislike_count) as total_votes,
    r.created_at
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC
LIMIT 10;

-- 5️⃣ Check if any votes exist yet
SELECT 
    COUNT(*) as total_votes,
    COUNT(CASE WHEN vote_type = 'like' THEN 1 END) as likes,
    COUNT(CASE WHEN vote_type = 'dislike' THEN 1 END) as dislikes
FROM review_votes;

-- 6️⃣ See recent votes (if any)
SELECT 
    rv.id,
    r.display_name as review_author,
    rv.vote_type,
    rv.created_at,
    rv.user_fingerprint
FROM review_votes rv
JOIN reviews r ON rv.review_id = r.id
ORDER BY rv.created_at DESC
LIMIT 10;

-- ============================================================
-- RESULT INTERPRETATION:
-- ============================================================
-- If you see:
-- ✅ All queries return data = System is fully set up and working!
-- ❌ Table not found = Need to run SETUP_VOTING_SYSTEM.sql
-- ❌ Columns missing = Run ALTER TABLE commands
-- ❌ No policies = Run CREATE POLICY commands
