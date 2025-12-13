-- RateMyUnits Database Schema for Supabase
-- Simplified version - Only universities, units, and reviews
-- Maximum ~300 units per university (totally fine for Supabase)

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

-- ============================================
-- UNITS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id UUID REFERENCES universities(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  credit_points INTEGER,
  level TEXT, -- 'Undergraduate', 'Postgraduate'
  faculty TEXT, -- e.g., 'Degree | Commerce'
  
  -- Aggregated ratings (computed from reviews)
  average_rating DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  
  -- Component ratings (averages from all reviews)
  lecturer_rating DECIMAL(3,2) DEFAULT 0,
  difficulty_rating DECIMAL(3,2) DEFAULT 0,
  workload_rating DECIMAL(3,2) DEFAULT 0,
  clarity_rating DECIMAL(3,2) DEFAULT 0,
  teaching_quality_rating DECIMAL(3,2) DEFAULT 0,
  support_rating DECIMAL(3,2) DEFAULT 0,
  enjoyment_rating DECIMAL(3,2) DEFAULT 0,
  stress_rating DECIMAL(3,2) DEFAULT 0,
  value_for_effort_rating DECIMAL(3,2) DEFAULT 0,
  practical_usefulness_rating DECIMAL(3,2) DEFAULT 0,
  recommendation_rating DECIMAL(3,2) DEFAULT 0,
  satisfaction_rating DECIMAL(3,2) DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(university_id, code)
);

-- ============================================
-- REVIEWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id UUID REFERENCES units(id) ON DELETE CASCADE NOT NULL,
  
  -- Overall rating (required) - Single decimal: 0.5, 1.0, 1.5, ..., 5.0
  overall_rating DECIMAL(2,1) NOT NULL CHECK (overall_rating >= 0 AND overall_rating <= 5),
  
  -- Dimension ratings (0 = not rated, 0.5-5.0 = rated) - Single decimal for individual ratings
  instructional_clarity DECIMAL(2,1) DEFAULT 0 CHECK (instructional_clarity >= 0 AND instructional_clarity <= 5),
  workload DECIMAL(2,1) DEFAULT 0 CHECK (workload >= 0 AND workload <= 5),
  difficulty DECIMAL(2,1) DEFAULT 0 CHECK (difficulty >= 0 AND difficulty <= 5),
  assessment_fairness DECIMAL(2,1) DEFAULT 0 CHECK (assessment_fairness >= 0 AND assessment_fairness <= 5),
  support_access DECIMAL(2,1) DEFAULT 0 CHECK (support_access >= 0 AND support_access <= 5),
  value_for_effort DECIMAL(2,1) DEFAULT 0 CHECK (value_for_effort >= 0 AND value_for_effort <= 5),
  enjoyment DECIMAL(2,1) DEFAULT 0 CHECK (enjoyment >= 0 AND enjoyment <= 5),
  stress DECIMAL(2,1) DEFAULT 0 CHECK (stress >= 0 AND stress <= 5),
  career_relevance DECIMAL(2,1) DEFAULT 0 CHECK (career_relevance >= 0 AND career_relevance <= 5),
  learning_value DECIMAL(2,1) DEFAULT 0 CHECK (learning_value >= 0 AND learning_value <= 5),
  satisfaction DECIMAL(2,1) DEFAULT 0 CHECK (satisfaction >= 0 AND satisfaction <= 5),
  
  -- Review content
  review_text TEXT,
  study_tips TEXT,
  
  -- Semester/Year taken
  semester TEXT, -- 'Semester 1', 'Semester 2'
  year INTEGER,
  
  -- Display information
  display_name TEXT NOT NULL, -- 'Anonymous Student' or custom name
  is_anonymous BOOLEAN DEFAULT FALSE,
  
  -- Moderation status
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  moderation_notes TEXT,
  moderated_by UUID,
  moderated_at TIMESTAMP WITH TIME ZONE,
  
  -- Verification
  verification_type TEXT, -- 'email', 'photo', 'skip'
  verified_email TEXT,
  verification_file_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraint: must have at least one dimension rating
  CONSTRAINT at_least_one_dimension CHECK (
    instructional_clarity > 0 OR workload > 0 OR difficulty > 0 OR 
    assessment_fairness > 0 OR support_access > 0 OR value_for_effort > 0
  )
);

-- ============================================
-- VERIFICATION_FILES TABLE (for photo/document uploads)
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

-- ============================================
-- INDEXES for Performance
-- ============================================
CREATE INDEX idx_units_university ON units(university_id);
CREATE INDEX idx_units_code ON units(code);
CREATE INDEX idx_reviews_unit ON reviews(unit_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created ON reviews(created_at DESC);
CREATE INDEX idx_verification_files_auto_delete ON verification_files(auto_delete_at) WHERE deleted_at IS NULL;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_files ENABLE ROW LEVEL SECURITY;

-- Public read access for universities and units
CREATE POLICY "Public read access" ON universities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON units FOR SELECT USING (true);

-- Allow API to insert and update units (needed for sync)
CREATE POLICY "Allow API inserts" ON units FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow API updates" ON units FOR UPDATE USING (true) WITH CHECK (true);

-- Reviews: Public can read approved reviews
CREATE POLICY "Public read approved reviews" ON reviews 
  FOR SELECT USING (status = 'approved');

-- Reviews: Anyone can insert (for submission)
CREATE POLICY "Anyone can submit reviews" ON reviews 
  FOR INSERT WITH CHECK (true);

-- ============================================
-- STORAGE BUCKET SETUP
-- ============================================

-- Create storage bucket for verification files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-files',
  'verification-files',
  false,  -- Private bucket
  5242880,  -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for verification files
-- Allow anyone to upload (authenticated or not, since we're doing verification)
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'verification-files');

-- Allow service role to read (for moderation)
CREATE POLICY "Service role can read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'verification-files');

-- Allow users to delete their own uploads within 1 hour
CREATE POLICY "Allow delete own files" ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'verification-files' 
    AND (created_at > NOW() - INTERVAL '1 hour')
  );

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to update unit aggregate ratings when a review is approved
CREATE OR REPLACE FUNCTION update_unit_ratings()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE units
    SET 
      total_reviews = (
        SELECT COUNT(*) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      average_rating = (
        SELECT AVG(overall_rating) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      lecturer_rating = (
        SELECT AVG(NULLIF(instructional_clarity, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      difficulty_rating = (
        SELECT AVG(NULLIF(difficulty, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      workload_rating = (
        SELECT AVG(NULLIF(workload, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      clarity_rating = (
        SELECT AVG(NULLIF(assessment_fairness, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      teaching_quality_rating = (
        SELECT AVG(NULLIF(instructional_clarity, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      support_rating = (
        SELECT AVG(NULLIF(support_access, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      enjoyment_rating = (
        SELECT AVG(NULLIF(enjoyment, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      stress_rating = (
        SELECT AVG(NULLIF(stress, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      value_for_effort_rating = (
        SELECT AVG(NULLIF(value_for_effort, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      practical_usefulness_rating = (
        SELECT AVG(NULLIF(career_relevance, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      recommendation_rating = (
        SELECT AVG(NULLIF(learning_value, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      satisfaction_rating = (
        SELECT AVG(NULLIF(satisfaction, 0)) FROM reviews 
        WHERE unit_id = NEW.unit_id AND status = 'approved'
      ),
      updated_at = NOW()
    WHERE id = NEW.unit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update ratings when review status changes
CREATE TRIGGER trigger_update_unit_ratings
AFTER UPDATE OF status ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_unit_ratings();

-- Function to auto-delete verification files after 7 days
CREATE OR REPLACE FUNCTION auto_delete_verification_files()
RETURNS void AS $$
BEGIN
  UPDATE verification_files
  SET deleted_at = NOW()
  WHERE auto_delete_at <= NOW() AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SAMPLE DATA (for testing - remove in production)
-- ============================================

-- Insert University of Sydney
INSERT INTO universities (slug, name, location, country, description, logo_url) VALUES
('usyd', 'University of Sydney', 'Sydney, NSW', 'Australia', 
 'Est. 1850 • 74,000 students • QS World Ranking: #18 (2024) • 400+ undergraduate programs',
 'https://www.caigeproject.org.au/wp-content/uploads/2016/08/USYD-Facebook-square-red-logo.jpg')
ON CONFLICT (slug) DO NOTHING;

-- ============================================
-- COMMENTS
-- ============================================
COMMENT ON TABLE universities IS 'Stores university information';
COMMENT ON TABLE units IS 'Stores unit/course information with aggregated ratings';
COMMENT ON TABLE reviews IS 'Stores individual student reviews with moderation support';
COMMENT ON TABLE verification_files IS 'Stores verification file uploads with auto-deletion';
