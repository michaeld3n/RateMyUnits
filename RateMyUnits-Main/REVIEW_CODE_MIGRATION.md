# Adding Review Code Column to Database

## What This Does
Adds a `review_code` column to the `reviews` table to store the 10-digit review code for raffle tracking.

## Run the Migration

### Option 1: Via Supabase Dashboard (Recommended)
1. Go to your Supabase dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the contents of `/supabase/migrations/add_review_code.sql`
5. Click **Run**

### Option 2: Via Supabase CLI
If you have Supabase CLI installed:
```bash
supabase db push
```

### Option 3: Manual SQL
Run this SQL in your Supabase SQL Editor:

```sql
-- Add review_code column to reviews table
ALTER TABLE reviews 
ADD COLUMN IF NOT EXISTS review_code TEXT UNIQUE;

-- Add index for quick lookup by review code
CREATE INDEX IF NOT EXISTS idx_reviews_code ON reviews(review_code);

-- Add comment to explain the column
COMMENT ON COLUMN reviews.review_code IS '10-digit unique code for raffle tracking (1000000000-1899999999)';
```

## Verify Migration
After running, you can verify with:

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'reviews' AND column_name = 'review_code';
```

## What Review Codes Look Like
- **Format**: 10-digit number
- **Range**: 1000000000 to 1899999999
- **Examples**: 
  - 1234567890
  - 1456789012
  - 1789012345

## Where Review Codes Are Stored
- **Database**: `reviews.review_code` column
- **Email**: Sent to users in beautiful HTML email
- **API Response**: Returned when review is submitted

## Using Review Codes

### Query Reviews by Code
```sql
SELECT * FROM reviews WHERE review_code = '1234567890';
```

### Get All Review Codes for Raffle
```sql
SELECT review_code, display_name, created_at 
FROM reviews 
WHERE status = 'approved' 
  AND review_code IS NOT NULL
ORDER BY created_at DESC;
```

### Count Total Raffle Entries
```sql
SELECT COUNT(*) as total_entries 
FROM reviews 
WHERE status = 'approved' 
  AND review_code IS NOT NULL;
```

## Notes
- Review codes are unique (database constraint)
- They never start with 0 (always 1-9)
- They're generated client-side but stored server-side
- Perfect for raffle draws and support queries
