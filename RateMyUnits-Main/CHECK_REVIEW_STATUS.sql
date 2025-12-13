-- Check the status of reviews for BUSS1000
-- Run this in Supabase SQL Editor to see why reviews aren't showing

-- 1. Check if BUSS1000 unit exists
SELECT id, code, name FROM units WHERE code = 'BUSS1000';

-- 2. Check all reviews for BUSS1000 (regardless of status)
SELECT 
    r.id,
    r.overall_rating,
    r.status,
    r.display_name,
    r.created_at,
    u.code as unit_code
FROM 
    reviews r
JOIN 
    units u ON r.unit_id = u.id
WHERE 
    u.code = 'BUSS1000'
ORDER BY 
    r.created_at DESC;

-- 3. Count reviews by status
SELECT 
    status,
    COUNT(*) as count
FROM 
    reviews r
JOIN 
    units u ON r.unit_id = u.id
WHERE 
    u.code = 'BUSS1000'
GROUP BY 
    status;

-- 4. If reviews are 'pending', approve them with this command:
-- UPDATE reviews 
-- SET status = 'approved' 
-- WHERE unit_id IN (SELECT id FROM units WHERE code = 'BUSS1000');
