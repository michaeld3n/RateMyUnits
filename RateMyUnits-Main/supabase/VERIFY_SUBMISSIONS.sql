-- ============================================================
-- VERIFY REVIEW SUBMISSIONS - Run after testing
-- ============================================================

-- 1️⃣ Check most recent review submission
SELECT 
    r.id,
    u.code as unit_code,
    u.name as unit_name,
    r.overall_rating,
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
    r.display_name,
    r.review_code,
    r.status,
    r.semester,
    r.year,
    r.created_at
FROM reviews r
LEFT JOIN units u ON r.unit_id = u.id
ORDER BY r.created_at DESC
LIMIT 1;

-- 2️⃣ Verify all 12 dimensions are between 0-5
SELECT 
    id,
    CASE 
        WHEN overall_rating BETWEEN 0 AND 5 THEN '✅' 
        ELSE '❌' 
    END as overall_valid,
    CASE 
        WHEN instructional_clarity BETWEEN 0 AND 5 
        AND difficulty BETWEEN 0 AND 5
        AND workload BETWEEN 0 AND 5
        AND assessment_fairness BETWEEN 0 AND 5
        AND content_clarity BETWEEN 0 AND 5
        AND support_access BETWEEN 0 AND 5
        AND value_for_effort BETWEEN 0 AND 5
        AND enjoyment BETWEEN 0 AND 5
        AND stress BETWEEN 0 AND 5
        AND career_relevance BETWEEN 0 AND 5
        AND learning_value BETWEEN 0 AND 5
        AND satisfaction BETWEEN 0 AND 5
        THEN '✅ All Valid' 
        ELSE '❌ Invalid Rating Found' 
    END as dimensions_valid,
    created_at
FROM reviews
ORDER BY created_at DESC
LIMIT 5;

-- 3️⃣ Count reviews by unit
SELECT 
    u.code as unit_code,
    u.name as unit_name,
    COUNT(*) as review_count,
    COUNT(CASE WHEN r.status = 'approved' THEN 1 END) as approved_count,
    COUNT(CASE WHEN r.status = 'pending' THEN 1 END) as pending_count
FROM reviews r
JOIN units u ON r.unit_id = u.id
GROUP BY u.code, u.name
ORDER BY review_count DESC;

-- 4️⃣ Check review codes are unique and 10 digits
SELECT 
    review_code,
    LENGTH(review_code) as code_length,
    COUNT(*) as duplicate_count,
    CASE 
        WHEN LENGTH(review_code) = 10 THEN '✅'
        ELSE '❌ Wrong length'
    END as length_check
FROM reviews
WHERE review_code IS NOT NULL
GROUP BY review_code, LENGTH(review_code)
HAVING COUNT(*) > 1 OR LENGTH(review_code) != 10;
-- If this returns no rows, all review codes are valid!

-- 5️⃣ Verify overall rating = average of dimensions
SELECT 
    id,
    overall_rating,
    ROUND(
        (instructional_clarity + difficulty + workload + assessment_fairness + 
         content_clarity + support_access + value_for_effort + enjoyment + 
         stress + career_relevance + learning_value + satisfaction) / 12.0, 
        1
    ) as calculated_average,
    CASE 
        WHEN ABS(overall_rating - 
            ROUND((instructional_clarity + difficulty + workload + assessment_fairness + 
                   content_clarity + support_access + value_for_effort + enjoyment + 
                   stress + career_relevance + learning_value + satisfaction) / 12.0, 1)
        ) < 0.1 THEN '✅ Correct'
        ELSE '❌ Mismatch'
    END as validation
FROM reviews
ORDER BY created_at DESC
LIMIT 5;

-- 6️⃣ Approve all pending reviews (run this after testing)
-- Uncomment when ready:
-- UPDATE reviews SET status = 'approved' WHERE status = 'pending';
