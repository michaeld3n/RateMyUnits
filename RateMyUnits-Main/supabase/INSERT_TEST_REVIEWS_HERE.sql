-- ============================================================================
-- INSERT 3 TEST REVIEWS FOR BUSS1000
-- Copy and paste this entire script into your Supabase SQL Editor
-- ============================================================================

-- Step 1: Make sure USYD university exists
INSERT INTO universities (slug, name, location, country, description, logo_url) 
VALUES (
  'usyd', 
  'University of Sydney', 
  'Sydney, NSW', 
  'Australia', 
  'Est. 1850 • 74,000 students',
  'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg'
)
ON CONFLICT (slug) DO NOTHING;

-- Step 2: Make sure BUSS1000 unit exists
INSERT INTO units (university_id, code, name, faculty, level, credit_points)
VALUES (
  (SELECT id FROM universities WHERE slug = 'usyd'),
  'BUSS1000',
  'Future of Business',
  'Business School',
  'Undergraduate',
  6
)
ON CONFLICT (university_id, code) DO NOTHING;

-- Step 3: Insert Review 1 - Positive Review (4.5 stars)
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  workload,
  difficulty,
  assessment_fairness,
  support_access,
  value_for_effort,
  enjoyment,
  stress,
  career_relevance,
  learning_value,
  satisfaction,
  review_text,
  study_tips,
  semester,
  year,
  display_name,
  status,
  like_count,
  dislike_count,
  created_at
) VALUES (
  (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1),
  4.5,
  4.5,
  3.5,
  3.0,
  4.0,
  4.5,
  4.5,
  4.0,
  4.0,
  5.0,
  4.5,
  4.5,
  'This unit provides an excellent introduction to business fundamentals. The lecturers are engaging and the content is very relevant to real-world applications. The workload is manageable if you stay on top of weekly readings. Group project was well-structured and taught valuable teamwork skills.',
  'Start the group project early and communicate regularly with your team. Make sure to attend tutorials as they really help clarify the lecture content. The textbook is useful but you can get by with lecture slides if budget is tight.',
  'Semester 1',
  2024,
  'Alex M.',
  'approved',
  24,
  2,
  NOW() - INTERVAL '15 days'
);

-- Step 4: Insert Review 2 - Mixed Review (3.0 stars)
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  workload,
  difficulty,
  assessment_fairness,
  support_access,
  value_for_effort,
  enjoyment,
  stress,
  career_relevance,
  learning_value,
  satisfaction,
  review_text,
  study_tips,
  semester,
  year,
  display_name,
  status,
  like_count,
  dislike_count,
  created_at
) VALUES (
  (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1),
  3.0,
  3.0,
  2.5,
  3.5,
  3.0,
  2.5,
  3.0,
  2.5,
  3.0,
  3.5,
  3.5,
  3.0,
  'Decent introductory unit but nothing spectacular. Some lectures were interesting while others felt a bit dry. The group project can be hit or miss depending on your team. Assessments were fair but the final exam was quite challenging. Overall, it''s a necessary unit for the major but don''t expect to be blown away.',
  'Form your group early with people you trust. Don''t leave the case study analysis until the last minute - it takes longer than you think. Past papers are your best friend for exam prep.',
  'Semester 2',
  2024,
  'Jordan K.',
  'approved',
  12,
  8,
  NOW() - INTERVAL '8 days'
);

-- Step 5: Insert Review 3 - Critical Review (2.5 stars)
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  workload,
  difficulty,
  assessment_fairness,
  support_access,
  value_for_effort,
  enjoyment,
  stress,
  career_relevance,
  learning_value,
  satisfaction,
  review_text,
  study_tips,
  semester,
  year,
  display_name,
  status,
  like_count,
  dislike_count,
  created_at
) VALUES (
  (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1),
  2.5,
  2.0,
  2.0,
  4.0,
  2.5,
  2.0,
  2.5,
  2.0,
  2.5,
  3.0,
  3.0,
  2.5,
  'Honestly found this unit quite disappointing. The lectures were often disorganized and the tutors seemed unprepared. Heavy workload with unclear expectations for assignments. The group project was frustrating due to poor coordination guidelines. Some useful content but delivery could be much better.',
  'Try to find good group members early - this makes or breaks the experience. Utilize consultation hours even though they''re limited. Read ahead before lectures as they move quite fast.',
  'Semester 1',
  2024,
  'Sam T.',
  'approved',
  7,
  15,
  NOW() - INTERVAL '3 days'
);

-- Step 6: Verify the reviews were inserted
SELECT 
  r.id,
  r.display_name,
  r.overall_rating,
  r.semester,
  r.year,
  r.like_count,
  r.dislike_count,
  LEFT(r.review_text, 80) as review_preview,
  r.created_at
FROM reviews r
JOIN units u ON r.unit_id = u.id
WHERE u.code = 'BUSS1000'
ORDER BY r.created_at DESC;

-- ============================================================================
-- RESULT: You should see 3 reviews for BUSS1000
-- ============================================================================
-- Like/Dislike data is stored in:
-- 1. reviews.like_count and reviews.dislike_count (aggregated counts)
-- 2. review_votes table (individual vote records)
--
-- To test the system, you need to also run the schema_votes.sql if you haven't:
-- 1. First run: supabase/schema_votes.sql (to create the review_votes table)
-- 2. Then run: this file (to insert test reviews)
--
-- After running this, visit: http://localhost:3000/university/usyd/unit/buss1000
-- ============================================================================
