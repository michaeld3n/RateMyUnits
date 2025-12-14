-- ============================================================
-- UPDATE VIEWS TO CALCULATE OVERALL RATING ON THE FLY
-- ============================================================

-- 1. Drop existing views
DROP VIEW IF EXISTS reviews_approved_by_time;
DROP VIEW IF EXISTS reviews_approved;
DROP VIEW IF EXISTS reviews_pending;

-- 2. Recreate reviews_pending view with calculated overall_rating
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
    
    -- CALCULATED OVERALL RATING (0-10 scale)
    ROUND(
      (
        (
          COALESCE(r.instructional_clarity, 0) +
          COALESCE(r.workload, 0) +
          COALESCE(r.difficulty, 0) +
          COALESCE(r.assessment_fairness, 0) +
          COALESCE(r.content_clarity, 0) +
          COALESCE(r.support_access, 0) +
          COALESCE(r.value_for_effort, 0) +
          COALESCE(r.enjoyment, 0) +
          COALESCE(r.stress, 0) +
          COALESCE(r.career_relevance, 0) +
          COALESCE(r.learning_value, 0) +
          COALESCE(r.satisfaction, 0)
        ) / 12.0
      ) * 2, 
      3
    ) as overall_rating,
    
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

-- 3. Recreate reviews_approved view with calculated overall_rating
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
    
    -- CALCULATED OVERALL RATING (0-10 scale)
    ROUND(
      (
        (
          COALESCE(r.instructional_clarity, 0) +
          COALESCE(r.workload, 0) +
          COALESCE(r.difficulty, 0) +
          COALESCE(r.assessment_fairness, 0) +
          COALESCE(r.content_clarity, 0) +
          COALESCE(r.support_access, 0) +
          COALESCE(r.value_for_effort, 0) +
          COALESCE(r.enjoyment, 0) +
          COALESCE(r.stress, 0) +
          COALESCE(r.career_relevance, 0) +
          COALESCE(r.learning_value, 0) +
          COALESCE(r.satisfaction, 0)
        ) / 12.0
      ) * 2, 
      3
    ) as overall_rating,
    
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

-- 4. Recreate reviews_approved_by_time view with calculated overall_rating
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
    
    -- CALCULATED OVERALL RATING (0-10 scale)
    ROUND(
      (
        (
          COALESCE(r.instructional_clarity, 0) +
          COALESCE(r.workload, 0) +
          COALESCE(r.difficulty, 0) +
          COALESCE(r.assessment_fairness, 0) +
          COALESCE(r.content_clarity, 0) +
          COALESCE(r.support_access, 0) +
          COALESCE(r.value_for_effort, 0) +
          COALESCE(r.enjoyment, 0) +
          COALESCE(r.stress, 0) +
          COALESCE(r.career_relevance, 0) +
          COALESCE(r.learning_value, 0) +
          COALESCE(r.satisfaction, 0)
        ) / 12.0
      ) * 2, 
      3
    ) as overall_rating,
    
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
