-- ============================================================
-- CREATE READABLE VIEWS FOR REVIEW MANAGEMENT
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1️⃣ Create a readable view for reviews (joins with units table)
CREATE OR REPLACE VIEW reviews_readable AS
SELECT 
    r.id,
    
    -- Unit information (readable)
    u.code as unit_code,
    u.name as unit_name,
    
    -- Rating info
    r.overall_rating,
    
    -- Review content (preview)
    CASE 
        WHEN LENGTH(r.review_text) > 100 
        THEN LEFT(r.review_text, 100) || '...'
        ELSE r.review_text
    END as review_preview,
    
    r.review_text as full_review_text,
    r.study_tips,
    
    -- Author info
    r.display_name,
    r.is_anonymous,
    
    -- Status
    r.status,
    
    -- Engagement metrics
    r.like_count,
    r.dislike_count,
    
    -- Semester/Year
    r.semester,
    r.year,
    
    -- Review code
    r.review_code,
    
    -- Verification
    r.verification_type,
    r.is_verified,
    
    -- Timestamps
    r.created_at,
    r.updated_at,
    
    -- All 12 dimension ratings
    r.instructional_clarity,
    r.difficulty,
    r.workload,
    r.assessment_fairness,
    r.content_clarity,
    r.support_access,
    r.value_for_effort,
    r.enjoyment,
    r.stress,
    r.career_relevance,
    r.learning_value,
    r.satisfaction,
    
    -- Original unit_id (if needed)
    r.unit_id
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC;

-- 2️⃣ Create a view for pending reviews (for moderation)
CREATE OR REPLACE VIEW reviews_pending AS
SELECT 
    r.id,
    u.code as unit_code,
    u.name as unit_name,
    r.overall_rating,
    r.display_name,
    LEFT(r.review_text, 150) as review_preview,
    r.created_at
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
WHERE r.status = 'pending'
ORDER BY r.created_at ASC;

-- 3️⃣ Create a view for approved reviews
CREATE OR REPLACE VIEW reviews_approved AS
SELECT 
    r.id,
    u.code as unit_code,
    u.name as unit_name,
    r.overall_rating,
    r.display_name,
    LEFT(r.review_text, 150) as review_preview,
    r.like_count,
    r.dislike_count,
    r.created_at
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
WHERE r.status = 'approved'
ORDER BY r.created_at DESC;

-- ============================================================
-- USAGE:
-- ============================================================

-- View all reviews in readable format:
-- SELECT * FROM reviews_readable;

-- View only pending reviews:
-- SELECT * FROM reviews_pending;

-- View only approved reviews:
-- SELECT * FROM reviews_approved;

-- Search for specific unit's reviews:
-- SELECT * FROM reviews_readable WHERE unit_code = 'BUSS1000';

-- ============================================================
-- QUICK QUERIES FOR DAILY USE
-- ============================================================

-- See all reviews with key info
SELECT 
    unit_code,
    unit_name,
    overall_rating,
    display_name,
    review_preview,
    status,
    created_at
FROM reviews_readable
ORDER BY created_at DESC;

-- Count reviews by status
SELECT 
    status,
    COUNT(*) as count
FROM reviews
GROUP BY status;

-- See pending reviews that need approval
SELECT * FROM reviews_pending;
