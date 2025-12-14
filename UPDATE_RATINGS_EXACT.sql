-- ============================================================
-- UPDATE RATINGS TO EXACT MEAN (0-10 SCALE)
-- ============================================================

-- 1. Drop dependent views FIRST
-- We must drop these because they depend on the 'overall_rating' column
-- and Postgres won't let us change the column type while views use it.
DROP VIEW IF EXISTS reviews_approved_by_time;
DROP VIEW IF EXISTS reviews_approved;
DROP VIEW IF EXISTS reviews_pending;

-- 2. Update the schema to allow ratings up to 10 and with more precision
-- First drop the old constraint that limited it to 5
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_overall_rating_check;

-- Change type to DECIMAL(4,2) to allow values like 10.00 and 8.33
-- This prevents rounding to just 1 decimal place or 0.5 steps
ALTER TABLE reviews ALTER COLUMN overall_rating TYPE DECIMAL(4,2);

-- Add new constraint for 0-10 range
ALTER TABLE reviews ADD CONSTRAINT reviews_overall_rating_check CHECK (overall_rating >= 0 AND overall_rating <= 10);

-- 3. Recalculate all existing ratings
-- Formula: (Sum of 12 components / 12) * 2
UPDATE reviews
SET overall_rating = (
  (
    COALESCE(instructional_clarity, 0) +
    COALESCE(workload, 0) +
    COALESCE(difficulty, 0) +
    COALESCE(assessment_fairness, 0) +
    COALESCE(content_clarity, 0) +
    COALESCE(support_access, 0) +
    COALESCE(value_for_effort, 0) +
    COALESCE(enjoyment, 0) +
    COALESCE(stress, 0) +
    COALESCE(career_relevance, 0) +
    COALESCE(learning_value, 0) +
    COALESCE(satisfaction, 0)
  ) / 12.0
) * 2;

-- 4. Recreate the views
-- Recreate reviews_pending view
CREATE OR REPLACE VIEW reviews_pending AS
SELECT 
    r.id,
    r.review_code,
    uni.name as university_name,
    uni.slug as university_slug,
    u.code as unit_code,
    u.name as unit_name,
    u.faculty as degree,
    r.display_name,
    r.is_anonymous,
    r.semester,
    r.year,
    r.overall_rating,
    r.instructional_clarity,
    r.difficulty,
    r.workload,
    r.assessment_fairness,
    r.content_clarity,
    r.support_access,
    r.enjoyment,
    r.stress,
    r.value_for_effort,
    r.career_relevance,
    r.learning_value,
    r.satisfaction,
    r.review_text as text_review,
    r.study_tips as tips_review,
    r.verification_type,
    r.is_verified,
    r.status,
    r.created_at,
    r.updated_at,
    r.unit_id
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
LEFT JOIN universities uni ON u.university_id = uni.id
WHERE r.status = 'pending'
ORDER BY r.created_at ASC;

-- Recreate reviews_approved view
CREATE OR REPLACE VIEW reviews_approved AS
SELECT 
    r.id,
    r.review_code,
    uni.name as university_name,
    uni.slug as university_slug,
    u.code as unit_code,
    u.name as unit_name,
    u.faculty as degree,
    r.display_name,
    r.is_anonymous,
    r.semester,
    r.year,
    r.overall_rating,
    r.instructional_clarity,
    r.difficulty,
    r.workload,
    r.assessment_fairness,
    r.content_clarity,
    r.support_access,
    r.enjoyment,
    r.stress,
    r.value_for_effort,
    r.career_relevance,
    r.learning_value,
    r.satisfaction,
    r.review_text as text_review,
    r.study_tips as tips_review,
    r.verification_type,
    r.is_verified,
    r.like_count,
    r.dislike_count,
    r.status,
    r.created_at,
    r.updated_at,
    r.unit_id
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
LEFT JOIN universities uni ON u.university_id = uni.id
WHERE r.status = 'approved'
ORDER BY r.created_at DESC;

-- Recreate reviews_approved_by_time view
CREATE OR REPLACE VIEW reviews_approved_by_time AS
SELECT 
    r.id,
    r.review_code,
    uni.name as university_name,
    uni.slug as university_slug,
    u.code as unit_code,
    u.name as unit_name,
    u.faculty as degree,
    r.display_name,
    r.is_anonymous,
    r.semester,
    r.year,
    r.overall_rating,
    r.instructional_clarity,
    r.difficulty,
    r.workload,
    r.assessment_fairness,
    r.content_clarity,
    r.support_access,
    r.enjoyment,
    r.stress,
    r.value_for_effort,
    r.career_relevance,
    r.learning_value,
    r.satisfaction,
    r.review_text as text_review,
    r.study_tips as tips_review,
    r.verification_type,
    r.is_verified,
    r.like_count,
    r.dislike_count,
    r.status,
    r.created_at,
    r.updated_at,
    r.unit_id
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
LEFT JOIN universities uni ON u.university_id = uni.id
WHERE r.status = 'approved'
ORDER BY r.updated_at DESC, r.created_at DESC;

-- 5. Verify the results
SELECT 
  id, 
  overall_rating, 
  (
    instructional_clarity + workload + difficulty + assessment_fairness + 
    content_clarity + support_access + value_for_effort + enjoyment + 
    stress + career_relevance + learning_value + satisfaction
  ) as sum_components
FROM reviews
LIMIT 10;
