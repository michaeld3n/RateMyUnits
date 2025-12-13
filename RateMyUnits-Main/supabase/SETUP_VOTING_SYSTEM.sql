-- ============================================================
-- SETUP LIKE/DISLIKE VOTING SYSTEM
-- Run this in Supabase SQL Editor if not already done
-- ============================================================

-- 1️⃣ Create review_votes table
CREATE TABLE IF NOT EXISTS review_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
  
  -- Vote type
  vote_type TEXT NOT NULL CHECK (vote_type IN ('like', 'dislike')),
  
  -- User identification (to prevent duplicate votes)
  user_fingerprint TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure one vote per user per review
  UNIQUE(review_id, user_fingerprint)
);

-- 2️⃣ Add like/dislike counts to reviews table (if not exists)
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS dislike_count INTEGER DEFAULT 0;

-- 3️⃣ Create indexes
CREATE INDEX IF NOT EXISTS idx_review_votes_review ON review_votes(review_id);
CREATE INDEX IF NOT EXISTS idx_review_votes_fingerprint ON review_votes(user_fingerprint);

-- 4️⃣ Enable Row Level Security
ALTER TABLE review_votes ENABLE ROW LEVEL SECURITY;

-- 5️⃣ Create RLS Policies
DROP POLICY IF EXISTS "Public read votes" ON review_votes;
CREATE POLICY "Public read votes" ON review_votes 
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can vote" ON review_votes;
CREATE POLICY "Anyone can vote" ON review_votes 
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Can delete own votes" ON review_votes;
CREATE POLICY "Can delete own votes" ON review_votes 
  FOR DELETE USING (true);

DROP POLICY IF EXISTS "Can update own votes" ON review_votes;
CREATE POLICY "Can update own votes" ON review_votes 
  FOR UPDATE USING (true);

-- 6️⃣ Create function to update vote counts
CREATE OR REPLACE FUNCTION update_review_vote_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Increment the appropriate count
    IF NEW.vote_type = 'like' THEN
      UPDATE reviews SET like_count = like_count + 1 WHERE id = NEW.review_id;
    ELSE
      UPDATE reviews SET dislike_count = dislike_count + 1 WHERE id = NEW.review_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Decrement the appropriate count
    IF OLD.vote_type = 'like' THEN
      UPDATE reviews SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.review_id;
    ELSE
      UPDATE reviews SET dislike_count = GREATEST(dislike_count - 1, 0) WHERE id = OLD.review_id;
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Update counts when vote type changes
    IF OLD.vote_type = 'like' THEN
      UPDATE reviews SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.review_id;
    ELSE
      UPDATE reviews SET dislike_count = GREATEST(dislike_count - 1, 0) WHERE id = OLD.review_id;
    END IF;
    
    IF NEW.vote_type = 'like' THEN
      UPDATE reviews SET like_count = like_count + 1 WHERE id = NEW.review_id;
    ELSE
      UPDATE reviews SET dislike_count = dislike_count + 1 WHERE id = NEW.review_id;
    END IF;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- 7️⃣ Create trigger to auto-update vote counts
DROP TRIGGER IF EXISTS review_votes_count_trigger ON review_votes;
CREATE TRIGGER review_votes_count_trigger
AFTER INSERT OR UPDATE OR DELETE ON review_votes
FOR EACH ROW
EXECUTE FUNCTION update_review_vote_counts();

-- 8️⃣ Initialize vote counts for existing reviews (if needed)
UPDATE reviews SET 
  like_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_votes.review_id = reviews.id 
    AND vote_type = 'like'
  ),
  dislike_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_votes.review_id = reviews.id 
    AND vote_type = 'dislike'
  );

-- ============================================================
-- VERIFY SETUP
-- ============================================================

-- Check if table exists
SELECT 'review_votes table exists' as status
FROM information_schema.tables 
WHERE table_name = 'review_votes';

-- Check if columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'reviews' 
AND column_name IN ('like_count', 'dislike_count');

-- Test vote counts
SELECT 
  id,
  like_count,
  dislike_count,
  (like_count + dislike_count) as total_votes
FROM reviews
LIMIT 5;
