-- APPROVED ALL PENDING REVIEWS
-- This script updates all reviews with 'pending' status to 'approved'
-- and then updates the unit statistics to reflect the new approvals.

BEGIN;

-- 1. Approve all pending reviews
UPDATE reviews
SET 
  status = 'approved',
  moderated_at = NOW(),
  moderated_by = '00000000-0000-0000-0000-000000000000'::uuid -- Simulating system auto-approval
WHERE 
  status = 'pending';

-- 2. Recalculate average ratings for all units that had pending reviews
-- This finds all units, then updates their stats based on ALL approved reviews (including the ones just approved)
UPDATE units u
SET
  total_reviews = (
    SELECT COUNT(*) 
    FROM reviews r 
    WHERE r.unit_id = u.id AND r.status = 'approved'
  ),
  average_rating = (
    SELECT COALESCE(AVG(overall_rating), 0)
    FROM reviews r 
    WHERE r.unit_id = u.id AND r.status = 'approved'
  ),
  -- Update all 12 dimension ratings
  lecturer_rating = (SELECT COALESCE(AVG(NULLIF(instructional_clarity, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  difficulty_rating = (SELECT COALESCE(AVG(NULLIF(difficulty, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  workload_rating = (SELECT COALESCE(AVG(NULLIF(workload, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  -- Mapped fields based on schema knowledge from UPDATE_RATINGS_EXACT.sql
  clarity_rating = (SELECT COALESCE(AVG(NULLIF(content_clarity, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'), 
  teaching_quality_rating = (SELECT COALESCE(AVG(NULLIF(assessment_fairness, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'), 
  support_rating = (SELECT COALESCE(AVG(NULLIF(support_access, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  enjoyment_rating = (SELECT COALESCE(AVG(NULLIF(enjoyment, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  stress_rating = (SELECT COALESCE(AVG(NULLIF(stress, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  value_for_effort_rating = (SELECT COALESCE(AVG(NULLIF(value_for_effort, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  practical_usefulness_rating = (SELECT COALESCE(AVG(NULLIF(career_relevance, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  recommendation_rating = (SELECT COALESCE(AVG(NULLIF(learning_value, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved'),
  satisfaction_rating = (SELECT COALESCE(AVG(NULLIF(satisfaction, 0)), 0) FROM reviews r WHERE r.unit_id = u.id AND r.status = 'approved')
WHERE id IN (
  SELECT DISTINCT unit_id FROM reviews
);

COMMIT;

-- Verify the result
SELECT 
  COUNT(*) as approved_count,
  (SELECT COUNT(*) FROM reviews WHERE status = 'pending') as remaining_pending
FROM reviews 
WHERE status = 'approved';
