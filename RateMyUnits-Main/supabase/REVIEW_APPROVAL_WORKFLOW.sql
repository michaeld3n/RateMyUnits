-- ============================================================
-- REVIEW STATUS CHECK AND APPROVAL SCRIPT
-- Run these queries in Supabase SQL Editor
-- ============================================================

-- 1️⃣ CHECK: How many reviews exist in total?
SELECT 
    COUNT(*) as total_reviews,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_count,
    COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_count
FROM reviews;

-- 2️⃣ VIEW: See all pending reviews (waiting for approval)
SELECT 
    r.id,
    u.code as unit_code,
    u.name as unit_name,
    r.overall_rating,
    r.display_name,
    r.review_text,
    r.status,
    r.created_at
FROM 
    reviews r
LEFT JOIN 
    units u ON r.unit_id = u.id
WHERE 
    r.status = 'pending'
ORDER BY 
    r.created_at DESC;

-- 3️⃣ APPROVE: Approve ALL pending reviews
-- Uncomment and run this when you're ready to approve them:
-- UPDATE reviews SET status = 'approved' WHERE status = 'pending';

-- 4️⃣ APPROVE: Approve specific review by ID
-- Replace 'review-id-here' with actual review ID from query #2:
-- UPDATE reviews SET status = 'approved' WHERE id = 'review-id-here';

-- 5️⃣ VERIFY: Check if BUSS1000 has approved reviews
SELECT 
    COUNT(*) as approved_reviews_for_buss1000
FROM 
    reviews r
JOIN 
    units u ON r.unit_id = u.id
WHERE 
    u.code = 'BUSS1000' 
    AND r.status = 'approved';
