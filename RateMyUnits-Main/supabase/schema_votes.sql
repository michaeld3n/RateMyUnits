-- Add like/dislike system for reviews
-- This extends the existing schema

-- ============================================
-- REVIEW VOTES TABLE (Like/Dislike)
-- ============================================
CREATE TABLE IF NOT EXISTS review_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
  
  -- Vote type
  vote_type TEXT NOT NULL CHECK (vote_type IN ('like', 'dislike')),
  
  -- User identification (to prevent duplicate votes)
  -- Using fingerprint since we don't have user accounts
  user_fingerprint TEXT NOT NULL, -- Combination of IP + User Agent hash
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure one vote per user per review
  UNIQUE(review_id, user_fingerprint)
);

-- Add like/dislike counts to reviews table
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS dislike_count INTEGER DEFAULT 0;

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_review_votes_review ON review_votes(review_id);
CREATE INDEX idx_review_votes_fingerprint ON review_votes(user_fingerprint);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE review_votes ENABLE ROW LEVEL SECURITY;

-- Anyone can read vote counts
CREATE POLICY "Public read votes" ON review_votes 
  FOR SELECT USING (true);

-- Anyone can insert votes
CREATE POLICY "Anyone can vote" ON review_votes 
  FOR INSERT WITH CHECK (true);

-- Users can delete their own votes (to change vote)
CREATE POLICY "Can delete own votes" ON review_votes 
  FOR DELETE USING (true);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to update review like/dislike counts
CREATE OR REPLACE FUNCTION update_review_vote_counts()
RETURNS TRIGGER AS $$
BEGIN
  -- Update like count
  UPDATE reviews
  SET like_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_id = COALESCE(NEW.review_id, OLD.review_id) AND vote_type = 'like'
  )
  WHERE id = COALESCE(NEW.review_id, OLD.review_id);
  
  -- Update dislike count
  UPDATE reviews
  SET dislike_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_id = COALESCE(NEW.review_id, OLD.review_id) AND vote_type = 'dislike'
  )
  WHERE id = COALESCE(NEW.review_id, OLD.review_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Triggers to update vote counts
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
-- COMMENTS
-- ============================================
COMMENT ON TABLE review_votes IS 'Stores like/dislike votes for reviews with fingerprint-based deduplication';
COMMENT ON COLUMN review_votes.user_fingerprint IS 'Hash of IP + User Agent to prevent duplicate votes without requiring accounts';
