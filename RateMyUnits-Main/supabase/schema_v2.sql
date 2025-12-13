-- ============================================
-- RateMyUnits Database Schema v2.0
-- Updated: November 2025
-- Changes: Added university_id to units table, updated to 12 rating dimensions
-- ============================================

-- ============================================
-- 🧹 CLEAN SLATE: Drop Everything (Optional - uncomment if needed)
-- ============================================
-- Run this FIRST if you want to completely reset your database
-- Uncomment the lines below by removing the -- at the start

DROP TABLE IF EXISTS verification_files CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS units CASCADE;
DROP TABLE IF EXISTS universities CASCADE;
DROP FUNCTION IF EXISTS calculate_overall_rating CASCADE;
DROP FUNCTION IF EXISTS set_overall_rating CASCADE;
DROP FUNCTION IF EXISTS update_unit_aggregates CASCADE;
DROP FUNCTION IF EXISTS auto_delete_old_verification_files CASCADE;
DELETE FROM storage.buckets WHERE id = 'verification-files';

-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- UNIVERSITIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS universities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  location TEXT,
  country TEXT,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE universities IS 'Stores university information';
COMMENT ON COLUMN universities.slug IS 'URL-friendly identifier (e.g., usyd, uoa, unsw)';

-- ============================================
-- UNITS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id UUID REFERENCES universities(id) ON DELETE CASCADE NOT NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  
  -- Aggregated ratings (computed from approved reviews)
  average_rating DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  
  -- 12 Component rating averages (from approved reviews)
  -- ACADEMICS (6)
  instructional_quality_avg DECIMAL(3,2) DEFAULT 0,
  difficulty_avg DECIMAL(3,2) DEFAULT 0,
  workload_avg DECIMAL(3,2) DEFAULT 0,
  assessment_fairness_avg DECIMAL(3,2) DEFAULT 0,
  course_organization_avg DECIMAL(3,2) DEFAULT 0,
  support_availability_avg DECIMAL(3,2) DEFAULT 0,
  -- STUDENT EXPERIENCE (6)
  enjoyment_avg DECIMAL(3,2) DEFAULT 0,
  stress_avg DECIMAL(3,2) DEFAULT 0,
  value_for_effort_avg DECIMAL(3,2) DEFAULT 0,
  career_relevance_avg DECIMAL(3,2) DEFAULT 0,
  learning_value_avg DECIMAL(3,2) DEFAULT 0,
  satisfaction_avg DECIMAL(3,2) DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- IMPORTANT: Unique constraint on university_id + code
  -- This allows MATH1001 at USYD to be different from MATH1001 at UOA
  UNIQUE(university_id, code)
);

COMMENT ON TABLE units IS 'Stores unit/course information with aggregated ratings';
COMMENT ON COLUMN units.university_id IS 'Foreign key to universities - ensures unit codes are unique per university';
COMMENT ON CONSTRAINT units_university_id_code_key ON units IS 'Ensures unit codes are unique within each university (e.g., MATH1001 can exist at multiple universities)';

-- ============================================
-- REVIEWS TABLE (Updated with 12 dimensions)
-- ============================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id UUID REFERENCES units(id) ON DELETE CASCADE NOT NULL,
  
  -- Overall rating (calculated from dimensions, 0.5 to 5.0 in 0.5 increments)
  overall_rating DECIMAL(2,1) NOT NULL CHECK (overall_rating >= 0.5 AND overall_rating <= 5.0),
  
  -- ===== 12 DIMENSION RATINGS (1-5 stars) =====
  -- All ratings are 1.0 to 5.0 in 1.0 increments
  -- Higher rating = more favorable/positive outcome
  
  -- ACADEMICS (6 dimensions)
  instructional_clarity DECIMAL(2,1) NOT NULL CHECK (instructional_clarity >= 1 AND instructional_clarity <= 5),
  difficulty DECIMAL(2,1) NOT NULL CHECK (difficulty >= 1 AND difficulty <= 5),
  workload DECIMAL(2,1) NOT NULL CHECK (workload >= 1 AND workload <= 5),
  assessment_fairness DECIMAL(2,1) NOT NULL CHECK (assessment_fairness >= 1 AND assessment_fairness <= 5),
  content_clarity DECIMAL(2,1) NOT NULL CHECK (content_clarity >= 1 AND content_clarity <= 5),
  support_access DECIMAL(2,1) NOT NULL CHECK (support_access >= 1 AND support_access <= 5),
  
  -- STUDENT EXPERIENCE (6 dimensions)
  enjoyment DECIMAL(2,1) NOT NULL CHECK (enjoyment >= 1 AND enjoyment <= 5),
  stress DECIMAL(2,1) NOT NULL CHECK (stress >= 1 AND stress <= 5),
  value_for_effort DECIMAL(2,1) NOT NULL CHECK (value_for_effort >= 1 AND value_for_effort <= 5),
  career_relevance DECIMAL(2,1) NOT NULL CHECK (career_relevance >= 1 AND career_relevance <= 5),
  learning_value DECIMAL(2,1) NOT NULL CHECK (learning_value >= 1 AND learning_value <= 5),
  satisfaction DECIMAL(2,1) NOT NULL CHECK (satisfaction >= 1 AND satisfaction <= 5),
  
  -- Review content
  review_text TEXT,
  study_tips TEXT,
  
  -- Semester/Year information
  semester TEXT, -- 'Semester 1', 'Semester 2', 'Summer', 'Winter'
  year INTEGER CHECK (year >= 2000 AND year <= 2100),
  
  -- Display information
  display_name TEXT NOT NULL DEFAULT 'Anonymous Student',
  is_anonymous BOOLEAN DEFAULT FALSE,
  
  -- Verification
  verification_type TEXT CHECK (verification_type IN ('email', 'photo', 'skip')),
  verification_file_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  
  -- Moderation
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  moderation_notes TEXT,
  moderated_by UUID,
  moderated_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE reviews IS 'Stores individual student reviews with 12 rating dimensions';
COMMENT ON COLUMN reviews.overall_rating IS 'Average of all 12 dimension ratings (calculated)';
COMMENT ON COLUMN reviews.instructional_clarity IS 'How effective was the teaching and instruction? (1-5, higher = better)';
COMMENT ON COLUMN reviews.difficulty IS 'How manageable was the difficulty level? (1-5, higher = more manageable)';
COMMENT ON COLUMN reviews.workload IS 'How reasonable was the workload? (1-5, higher = more reasonable)';
COMMENT ON COLUMN reviews.assessment_fairness IS 'How fair and transparent was the assessment? (1-5, higher = fairer)';
COMMENT ON COLUMN reviews.content_clarity IS 'How well-organized was the course structure? (1-5, higher = better organized)';
COMMENT ON COLUMN reviews.support_access IS 'How available was support when needed? (1-5, higher = more available)';
COMMENT ON COLUMN reviews.enjoyment IS 'How enjoyable was this unit? (1-5, higher = more enjoyable)';
COMMENT ON COLUMN reviews.stress IS 'How manageable were the stress levels? (1-5, higher = more manageable/lower stress)';
COMMENT ON COLUMN reviews.value_for_effort IS 'How worthwhile was the effort invested? (1-5, higher = more worthwhile)';
COMMENT ON COLUMN reviews.career_relevance IS 'How relevant is this to your career? (1-5, higher = more relevant)';
COMMENT ON COLUMN reviews.learning_value IS 'How much did you learn? (1-5, higher = learned more)';
COMMENT ON COLUMN reviews.satisfaction IS 'How satisfied were you with the overall experience? (1-5, higher = more satisfied)';

-- ============================================
-- VERIFICATION_FILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS verification_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  auto_delete_at TIMESTAMP WITH TIME ZONE NOT NULL, -- 7 days from upload
  deleted_at TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE verification_files IS 'Stores verification file uploads with automatic 7-day deletion';

-- ============================================
-- INDEXES for Performance
-- ============================================
CREATE INDEX idx_units_university_id ON units(university_id);
CREATE INDEX idx_units_code ON units(code);
CREATE INDEX idx_units_university_code ON units(university_id, code);
CREATE INDEX idx_reviews_unit_id ON reviews(unit_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX idx_reviews_unit_status ON reviews(unit_id, status);
CREATE INDEX idx_verification_files_auto_delete ON verification_files(auto_delete_at) WHERE deleted_at IS NULL;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_files ENABLE ROW LEVEL SECURITY;

-- Public read access for universities
CREATE POLICY "Public read universities" ON universities FOR SELECT USING (true);

-- Public read access for units
CREATE POLICY "Public read units" ON units FOR SELECT USING (true);

-- Allow API to insert and update units (needed for sync)
CREATE POLICY "API can insert units" ON units FOR INSERT WITH CHECK (true);
CREATE POLICY "API can update units" ON units FOR UPDATE USING (true) WITH CHECK (true);

-- Reviews: Public can read approved reviews only
CREATE POLICY "Public read approved reviews" ON reviews 
  FOR SELECT USING (status = 'approved');

-- Reviews: Anyone can submit (insert)
CREATE POLICY "Anyone can submit reviews" ON reviews 
  FOR INSERT WITH CHECK (true);

-- Reviews: Only authenticated admins can update/moderate
-- (You'll need to set up admin authentication separately)
CREATE POLICY "Admins can update reviews" ON reviews
  FOR UPDATE USING (auth.role() = 'authenticated');

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to calculate overall rating from 12 dimensions
CREATE OR REPLACE FUNCTION calculate_overall_rating(
  p_instructional_clarity DECIMAL,
  p_difficulty DECIMAL,
  p_workload DECIMAL,
  p_assessment_fairness DECIMAL,
  p_content_clarity DECIMAL,
  p_support_access DECIMAL,
  p_enjoyment DECIMAL,
  p_stress DECIMAL,
  p_value_for_effort DECIMAL,
  p_career_relevance DECIMAL,
  p_learning_value DECIMAL,
  p_satisfaction DECIMAL
) RETURNS DECIMAL AS $$
BEGIN
  -- Average of all 12 dimensions, rounded to nearest 0.5
  RETURN ROUND(
    (p_instructional_clarity + p_difficulty + p_workload + p_assessment_fairness +
     p_content_clarity + p_support_access + p_enjoyment + p_stress +
     p_value_for_effort + p_career_relevance + p_learning_value + p_satisfaction) / 12.0 * 2
  ) / 2.0;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Trigger function to auto-calculate overall_rating before insert
CREATE OR REPLACE FUNCTION set_overall_rating()
RETURNS TRIGGER AS $$
BEGIN
  NEW.overall_rating := calculate_overall_rating(
    NEW.instructional_clarity, NEW.difficulty, NEW.workload, NEW.assessment_fairness,
    NEW.content_clarity, NEW.support_access, NEW.enjoyment, NEW.stress,
    NEW.value_for_effort, NEW.career_relevance, NEW.learning_value, NEW.satisfaction
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to reviews table
DROP TRIGGER IF EXISTS trigger_set_overall_rating ON reviews;
CREATE TRIGGER trigger_set_overall_rating
  BEFORE INSERT OR UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION set_overall_rating();

-- Function to update unit aggregate ratings when review is approved
CREATE OR REPLACE FUNCTION update_unit_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  -- Only update if status changed to 'approved'
  IF NEW.status = 'approved' AND (OLD IS NULL OR OLD.status != 'approved') THEN
    UPDATE units
    SET 
      total_reviews = (
        SELECT COUNT(*) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      average_rating = (
        SELECT ROUND(AVG(overall_rating)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      -- ACADEMICS (6)
      instructional_quality_avg = (
        SELECT ROUND(AVG(instructional_clarity)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      difficulty_avg = (
        SELECT ROUND(AVG(difficulty)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      workload_avg = (
        SELECT ROUND(AVG(workload)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      assessment_fairness_avg = (
        SELECT ROUND(AVG(assessment_fairness)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      course_organization_avg = (
        SELECT ROUND(AVG(content_clarity)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      support_availability_avg = (
        SELECT ROUND(AVG(support_access)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      -- STUDENT EXPERIENCE (6)
      enjoyment_avg = (
        SELECT ROUND(AVG(enjoyment)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      stress_avg = (
        SELECT ROUND(AVG(stress)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      value_for_effort_avg = (
        SELECT ROUND(AVG(value_for_effort)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      career_relevance_avg = (
        SELECT ROUND(AVG(career_relevance)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      learning_value_avg = (
        SELECT ROUND(AVG(learning_value)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      satisfaction_avg = (
        SELECT ROUND(AVG(satisfaction)::numeric, 2) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      updated_at = NOW()
    WHERE id = NEW.unit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update unit aggregates when review status changes
DROP TRIGGER IF EXISTS trigger_update_unit_aggregates ON reviews;
CREATE TRIGGER trigger_update_unit_aggregates
  AFTER INSERT OR UPDATE OF status ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_unit_aggregates();

-- Function to auto-delete verification files after 7 days
CREATE OR REPLACE FUNCTION auto_delete_old_verification_files()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  UPDATE verification_files
  SET deleted_at = NOW()
  WHERE auto_delete_at <= NOW() AND deleted_at IS NULL;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION auto_delete_old_verification_files IS 'Marks verification files as deleted after 7 days. Run this via a cron job.';

-- ============================================
-- SEED DATA
-- ============================================

-- Insert universities
INSERT INTO universities (slug, name, location, country, description, logo_url) VALUES
  ('usyd', 'University of Sydney', 'Sydney, NSW', 'Australia', 
   'Est. 1850 • 74,000 students • QS World Ranking: #18 (2024)',
   'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg'),
  ('uoa', 'University of Auckland', 'Auckland', 'New Zealand',
   'Est. 1883 • 43,000 students • QS World Ranking: #68 (2024)',
   'https://yt3.googleusercontent.com/RbbFtqxq1ZuxSTLipvnFYpI8eGclhRenzmj-KFJ9-c2_2gSZ9YTzHRkzgIu1aQw3PsCswppA=s900-c-k-c0x00ffffff-no-rj'),
  ('unsw', 'University of New South Wales', 'Sydney, NSW', 'Australia',
   'Est. 1949 • 59,000 students • QS World Ranking: #19 (2024)',
   'https://yt3.googleusercontent.com/X-KOdLUueDG3TjTYG04ZBEHPSrZqJ13tz6arnGPPhDbAaSXiAEFBdv2xfsedPV7fCFN0zHkG=s900-c-k-c0x00ffffff-no-rj')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  location = EXCLUDED.location,
  country = EXCLUDED.country,
  description = EXCLUDED.description,
  logo_url = EXCLUDED.logo_url,
  updated_at = NOW();

-- ============================================
-- HELPFUL QUERIES FOR ADMINS
-- ============================================

-- View all pending reviews
-- SELECT r.*, u.code, u.name, uni.name as university 
-- FROM reviews r
-- JOIN units u ON r.unit_id = u.id
-- JOIN universities uni ON u.university_id = uni.id
-- WHERE r.status = 'pending'
-- ORDER BY r.created_at DESC;

-- Approve a review
-- UPDATE reviews SET status = 'approved', moderated_at = NOW() WHERE id = '<review_id>';

-- Get unit statistics
-- SELECT 
--   uni.name as university,
--   u.code,
--   u.name,
--   u.total_reviews,
--   u.average_rating,
--   u.instructional_quality_avg,
--   u.satisfaction_avg
-- FROM units u
-- JOIN universities uni ON u.university_id = uni.id
-- WHERE u.total_reviews > 0
-- ORDER BY u.total_reviews DESC;
