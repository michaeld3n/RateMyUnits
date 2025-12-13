-- Add content_clarity column to reviews table
-- This is the 12th dimension rating that was missing from the schema

ALTER TABLE reviews 
ADD COLUMN IF NOT EXISTS content_clarity DECIMAL(2,1) DEFAULT 0 
CHECK (content_clarity >= 0 AND content_clarity <= 5);

-- Add comment for documentation
COMMENT ON COLUMN reviews.content_clarity IS 'Rating for how clear and understandable the unit content/materials are (0 = not rated, 0.5-5.0 = rated)';

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_reviews_content_clarity ON reviews(content_clarity);
