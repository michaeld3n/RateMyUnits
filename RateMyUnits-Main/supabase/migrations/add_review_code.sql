-- Add review_code column to reviews table
-- This stores the 10-digit review code for raffle tracking

ALTER TABLE reviews 
ADD COLUMN IF NOT EXISTS review_code TEXT UNIQUE;

-- Add index for quick lookup by review code
CREATE INDEX IF NOT EXISTS idx_reviews_code ON reviews(review_code);

-- Add comment to explain the column
COMMENT ON COLUMN reviews.review_code IS '10-digit unique code for raffle tracking (1000000000-1899999999)';

