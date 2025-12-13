-- ============================================
-- 🚀 RUN THIS IN SUPABASE SQL EDITOR - Complete Setup
-- ============================================
--
-- Instructions:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Copy this ENTIRE file
-- 3. Paste and Run
-- 4. Visit: http://localhost:3000/university/usyd/unit/buss1000
--
-- What this does:
-- ✅ Creates vote system tables (if not exists)
-- ✅ Creates USYD university
-- ✅ Creates BUSS1000 unit
-- ✅ Inserts 3 test reviews with likes/dislikes
-- ✅ Shows you the results
--
-- ============================================
-- STEP 1: CREATE VOTE SYSTEM (schema_votes.sql)
-- ============================================

-- Create review_votes table
CREATE TABLE IF NOT EXISTS review_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('like', 'dislike')),
  user_fingerprint TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(review_id, user_fingerprint)
);

-- Add like/dislike counts to reviews table
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS dislike_count INTEGER DEFAULT 0;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_review_votes_review ON review_votes(review_id);
CREATE INDEX IF NOT EXISTS idx_review_votes_fingerprint ON review_votes(user_fingerprint);

-- Enable RLS
ALTER TABLE review_votes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public read votes" ON review_votes;
DROP POLICY IF EXISTS "Anyone can vote" ON review_votes;
DROP POLICY IF EXISTS "Can delete own votes" ON review_votes;

-- Create policies
CREATE POLICY "Public read votes" ON review_votes FOR SELECT USING (true);
CREATE POLICY "Anyone can vote" ON review_votes FOR INSERT WITH CHECK (true);
CREATE POLICY "Can delete own votes" ON review_votes FOR DELETE USING (true);

-- Drop existing function if exists
DROP FUNCTION IF EXISTS update_review_vote_counts();

-- Create function to update vote counts
CREATE OR REPLACE FUNCTION update_review_vote_counts()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE reviews
  SET like_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_id = COALESCE(NEW.review_id, OLD.review_id) AND vote_type = 'like'
  ),
  dislike_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_id = COALESCE(NEW.review_id, OLD.review_id) AND vote_type = 'dislike'
  )
  WHERE id = COALESCE(NEW.review_id, OLD.review_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_update_review_votes_insert ON review_votes;
DROP TRIGGER IF EXISTS trigger_update_review_votes_delete ON review_votes;
DROP TRIGGER IF EXISTS trigger_update_review_votes_update ON review_votes;

-- Create triggers
CREATE TRIGGER trigger_update_review_votes_insert
AFTER INSERT ON review_votes
FOR EACH ROW
EXECUTE FUNCTION update_review_vote_counts();

CREATE TRIGGER trigger_update_review_votes_delete
AFTER DELETE ON review_votes
FOR EACH ROW
EXECUTE FUNCTION update_review_vote_counts();

CREATE TRIGGER trigger_update_review_votes_update
AFTER UPDATE ON review_votes
FOR EACH ROW
EXECUTE FUNCTION update_review_vote_counts();

-- ============================================
-- STEP 2: CREATE TEST DATA
-- ============================================

-- Insert USYD university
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

-- Insert BUSS1000 unit (using only required columns)
INSERT INTO units (university_id, code, name)
VALUES (
  (SELECT id FROM universities WHERE slug = 'usyd'),
  'BUSS1000',
  'Future of Business'
)
ON CONFLICT (university_id, code) DO NOTHING;

-- ============================================
-- STEP 3: INSERT 3 TEST REVIEWS
-- ============================================

-- Review 1: Alex M. (4.5 stars) - Positive
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  difficulty,
  workload,
  assessment_fairness,
  content_clarity,
  support_access,
  enjoyment,
  stress,
  value_for_effort,
  career_relevance,
  learning_value,
  satisfaction,
  review_text,
  study_tips,
  semester,
  year,
  display_name,
  status,
  created_at
) VALUES (
  (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1),
  4.5,
  4.5,
  3.0,
  3.5,
  4.0,
  4.0,
  4.5,
  4.0,
  4.0,
  4.5,
  5.0,
  4.5,
  4.5,
  'This unit provides an excellent introduction to business fundamentals. The lecturers are engaging and the content is very relevant to real-world applications. The workload is manageable if you stay on top of weekly readings. Group project was well-structured and taught valuable teamwork skills.',
  'Start the group project early and communicate regularly with your team. Make sure to attend tutorials as they really help clarify the lecture content. The textbook is useful but you can get by with lecture slides if budget is tight.',
  'Semester 1',
  2024,
  'Alex M.',
  'approved',
  NOW() - INTERVAL '15 days'
);

-- Review 2: Jordan K. (3.0 stars) - Mixed
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  difficulty,
  workload,
  assessment_fairness,
  content_clarity,
  support_access,
  enjoyment,
  stress,
  value_for_effort,
  career_relevance,
  learning_value,
  satisfaction,
  review_text,
  study_tips,
  semester,
  year,
  display_name,
  status,
  created_at
) VALUES (
  (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1),
  3.0,
  3.0,
  3.5,
  2.5,
  3.0,
  3.0,
  2.5,
  2.5,
  3.0,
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
  NOW() - INTERVAL '8 days'
);

-- Review 3: Sam T. (2.5 stars) - Critical
INSERT INTO reviews (
  unit_id,
  overall_rating,
  instructional_clarity,
  difficulty,
  workload,
  assessment_fairness,
  content_clarity,
  support_access,
  enjoyment,
  stress,
  value_for_effort,
  career_relevance,
  learning_value,
  satisfaction,
  review_text,
  study_tips,
  semester,
  year,
  display_name,
  status,
  created_at
) VALUES (
  (SELECT id FROM units WHERE code = 'BUSS1000' LIMIT 1),
  2.5,
  2.0,
  4.0,
  2.0,
  2.5,
  2.5,
  2.0,
  2.0,
  2.5,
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
  NOW() - INTERVAL '3 days'
);

-- ============================================
-- STEP 4: VERIFY THE RESULTS
-- ============================================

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

-- ============================================
-- ✅ SUCCESS!
-- ============================================
-- You should see 3 reviews above
-- Now visit: http://localhost:3000/university/usyd/unit/buss1000
-- ============================================
