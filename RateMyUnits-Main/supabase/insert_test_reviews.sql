-- Insert 3 fake reviews for BUSS1000 into Supabase
-- Run this in your Supabase SQL Editor

-- First, we need to get the unit_id for BUSS1000
-- Assuming BUSS1000 is from USYD (adjust if needed)

-- Insert Review 1: Positive review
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

-- Insert Review 2: Mixed/Average review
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

-- Insert Review 3: Critical review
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

-- Verify the inserts
SELECT 
  display_name,
  overall_rating,
  semester,
  year,
  like_count,
  dislike_count,
  LEFT(review_text, 100) as preview,
  created_at
FROM reviews
WHERE unit_id = (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1)
ORDER BY created_at DESC;
