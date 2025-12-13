# Supabase Reviews Implementation Guide

## 🎯 Your Requirements

1. ✅ Store all review data for Units
2. ✅ Calculate average for 12 component ratings
3. ✅ Calculate overall rating (sum of 12 components / 12)
4. ✅ Count total APPROVED reviews per unit
5. ✅ Manual review approval system with unique IDs
6. ✅ Display review text on unit page
7. ✅ Users can like reviews (no replies needed)

---

## 📋 Database Schema

### Table 1: `reviews`
Stores all submitted reviews (approved and pending)

```sql
CREATE TABLE reviews (
  -- Primary Key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Unit Information
  unit_id TEXT NOT NULL,              -- e.g., 'data1001'
  unit_code TEXT NOT NULL,            -- e.g., 'DATA1001'
  unit_name TEXT NOT NULL,            -- e.g., 'Foundations of Data Science'
  university_slug TEXT NOT NULL,      -- e.g., 'usyd'
  
  -- Review Content
  review_text TEXT NOT NULL,
  study_tips TEXT,
  
  -- Academic Ratings (1-5 scale)
  rating_lecturer DECIMAL(2,1) NOT NULL CHECK (rating_lecturer >= 0 AND rating_lecturer <= 5),
  rating_difficulty DECIMAL(2,1) NOT NULL CHECK (rating_difficulty >= 0 AND rating_difficulty <= 5),
  rating_workload DECIMAL(2,1) NOT NULL CHECK (rating_workload >= 0 AND rating_workload <= 5),
  rating_ease_of_grading DECIMAL(2,1) NOT NULL CHECK (rating_ease_of_grading >= 0 AND rating_ease_of_grading <= 5),
  rating_teaching_quality DECIMAL(2,1) NOT NULL CHECK (rating_teaching_quality >= 0 AND rating_teaching_quality <= 5),
  rating_support_availability DECIMAL(2,1) NOT NULL CHECK (rating_support_availability >= 0 AND rating_support_availability <= 5),
  
  -- Student Experience Ratings (1-5 scale)
  rating_enjoyment DECIMAL(2,1) NOT NULL CHECK (rating_enjoyment >= 0 AND rating_enjoyment <= 5),
  rating_stress DECIMAL(2,1) NOT NULL CHECK (rating_stress >= 0 AND rating_stress <= 5),
  rating_value_for_effort DECIMAL(2,1) NOT NULL CHECK (rating_value_for_effort >= 0 AND rating_value_for_effort <= 5),
  rating_career_relevance DECIMAL(2,1) NOT NULL CHECK (rating_career_relevance >= 0 AND rating_career_relevance <= 5),
  rating_learning_value DECIMAL(2,1) NOT NULL CHECK (rating_learning_value >= 0 AND rating_learning_value <= 5),
  rating_satisfaction DECIMAL(2,1) NOT NULL CHECK (rating_satisfaction >= 0 AND rating_satisfaction <= 5),
  
  -- Calculated Overall Rating (average of 12 components)
  rating_overall DECIMAL(3,2) GENERATED ALWAYS AS (
    (rating_lecturer + rating_difficulty + rating_workload + 
     rating_ease_of_grading + rating_teaching_quality + rating_support_availability +
     rating_enjoyment + rating_stress + rating_value_for_effort + 
     rating_career_relevance + rating_learning_value + rating_satisfaction) / 12.0
  ) STORED,
  
  -- Context Information
  semester_taken TEXT,                -- e.g., 'Semester 1'
  year_taken INTEGER,                 -- e.g., 2024
  
  -- User Information (optional)
  display_name TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  user_email TEXT,
  
  -- Verification
  verification_type TEXT CHECK (verification_type IN ('photo', 'email', 'skip')),
  is_verified BOOLEAN DEFAULT false,
  
  -- Moderation
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  moderation_notes TEXT,
  moderated_by TEXT,
  moderated_at TIMESTAMPTZ,
  
  -- Engagement
  likes_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_reviews_unit_id ON reviews(unit_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_unit_status ON reviews(unit_id, status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
```

### Table 2: `review_likes`
Tracks which users liked which reviews

```sql
CREATE TABLE review_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  user_ip TEXT NOT NULL,              -- Anonymous tracking via IP
  user_identifier TEXT,               -- Optional: session ID or user ID
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Prevent duplicate likes from same user/IP
  UNIQUE(review_id, user_ip)
);

-- Index for counting likes
CREATE INDEX idx_review_likes_review_id ON review_likes(review_id);
```

### Table 3: `unit_statistics` (Materialized View)
Pre-calculated statistics for fast loading

```sql
CREATE MATERIALIZED VIEW unit_statistics AS
SELECT
  unit_id,
  unit_code,
  university_slug,
  
  -- Count approved reviews only
  COUNT(*) FILTER (WHERE status = 'approved') as total_approved_reviews,
  
  -- Average ratings (approved reviews only)
  AVG(rating_lecturer) FILTER (WHERE status = 'approved') as avg_rating_lecturer,
  AVG(rating_difficulty) FILTER (WHERE status = 'approved') as avg_rating_difficulty,
  AVG(rating_workload) FILTER (WHERE status = 'approved') as avg_rating_workload,
  AVG(rating_ease_of_grading) FILTER (WHERE status = 'approved') as avg_rating_ease_of_grading,
  AVG(rating_teaching_quality) FILTER (WHERE status = 'approved') as avg_rating_teaching_quality,
  AVG(rating_support_availability) FILTER (WHERE status = 'approved') as avg_rating_support_availability,
  AVG(rating_enjoyment) FILTER (WHERE status = 'approved') as avg_rating_enjoyment,
  AVG(rating_stress) FILTER (WHERE status = 'approved') as avg_rating_stress,
  AVG(rating_value_for_effort) FILTER (WHERE status = 'approved') as avg_rating_value_for_effort,
  AVG(rating_career_relevance) FILTER (WHERE status = 'approved') as avg_rating_career_relevance,
  AVG(rating_learning_value) FILTER (WHERE status = 'approved') as avg_rating_learning_value,
  AVG(rating_satisfaction) FILTER (WHERE status = 'approved') as avg_rating_satisfaction,
  
  -- Overall average (calculated from 12 components)
  AVG(rating_overall) FILTER (WHERE status = 'approved') as avg_rating_overall,
  
  -- Good vs Bad reviews (using 2.5 as threshold on 5-point scale)
  COUNT(*) FILTER (WHERE status = 'approved' AND rating_overall > 2.5) as good_reviews_count,
  COUNT(*) FILTER (WHERE status = 'approved' AND rating_overall <= 2.5) as bad_reviews_count,
  
  -- Last updated
  MAX(created_at) FILTER (WHERE status = 'approved') as last_review_date
  
FROM reviews
GROUP BY unit_id, unit_code, university_slug;

-- Create index on materialized view
CREATE UNIQUE INDEX idx_unit_statistics_unit_id ON unit_statistics(unit_id);

-- Function to refresh stats (call after approving/rejecting reviews)
CREATE OR REPLACE FUNCTION refresh_unit_statistics()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY unit_statistics;
END;
$$ LANGUAGE plpgsql;
```

---

## 🔧 Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_likes ENABLE ROW LEVEL SECURITY;

-- Public can read approved reviews
CREATE POLICY "Anyone can view approved reviews"
  ON reviews FOR SELECT
  USING (status = 'approved');

-- Anyone can submit reviews (they start as pending)
CREATE POLICY "Anyone can insert reviews"
  ON reviews FOR INSERT
  WITH CHECK (true);

-- Only admin can update review status
-- You'll need to set up admin authentication separately

-- Public can read like counts
CREATE POLICY "Anyone can view likes"
  ON review_likes FOR SELECT
  USING (true);

-- Anyone can add likes (with duplicate prevention)
CREATE POLICY "Anyone can add likes"
  ON review_likes FOR INSERT
  WITH CHECK (true);
```

---

## 📁 Implementation Files Structure

```
app/
├── api/
│   ├── reviews/
│   │   ├── submit/
│   │   │   └── route.ts          # Submit new review
│   │   ├── [unitId]/
│   │   │   └── route.ts          # Get reviews for a unit
│   │   └── stats/
│   │       └── route.ts          # Get unit statistics
│   ├── admin/
│   │   ├── reviews/
│   │   │   ├── pending/
│   │   │   │   └── route.ts      # Get pending reviews
│   │   │   ├── approve/
│   │   │   │   └── route.ts      # Approve a review
│   │   │   └── reject/
│   │   │       └── route.ts      # Reject a review
│   └── likes/
│       ├── add/
│       │   └── route.ts          # Add a like
│       └── remove/
│           └── route.ts          # Remove a like
```

---

## 🚀 Step-by-Step Implementation

### Step 1: Set Up Supabase Project

1. Go to https://supabase.com
2. Create a new project
3. Note your:
   - Project URL
   - Anon/Public Key
   - Service Role Key (for admin operations)

### Step 2: Create Database Tables

1. Go to SQL Editor in Supabase Dashboard
2. Copy and run the SQL schema above
3. Verify tables are created

### Step 3: Update Environment Variables

Create/update `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Admin Authentication (simple password for now)
ADMIN_PASSWORD=your-secure-password
```

### Step 4: Update Supabase Client

File: `lib/supabase.ts` (already exists, update it)

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client (server-side only)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
```

### Step 5: Create API Routes

I'll create these in the next files...

---

## 📊 How It Works

### Review Submission Flow:
1. User fills out review form
2. Frontend sends to `/api/reviews/submit`
3. Review saved with `status: 'pending'`
4. Review gets unique UUID automatically

### Admin Approval Flow:
1. Admin logs into `/admin/reviews` (you'll need to create this page)
2. See all pending reviews with their IDs
3. Click "Approve" or "Reject" for each review
4. System updates `status` field
5. System refreshes `unit_statistics` materialized view

### Display on Unit Page:
1. Unit page loads
2. Fetch from `/api/reviews/{unitId}` (only approved reviews)
3. Fetch from `/api/reviews/stats` (pre-calculated averages)
4. Display ratings, review count, good/bad bar
5. Show review cards with like buttons

### Like System:
1. User clicks like button
2. Frontend checks if already liked (by IP)
3. If not liked: POST to `/api/likes/add`
4. If already liked: POST to `/api/likes/remove`
5. Update like count display

---

## 🎨 What You'll Get

### Unit Page Will Show:
- **Overall Rating**: Average of 12 components (e.g., 7.8/10)
- **Total Reviews**: Count of approved reviews only
- **Good/Bad Bar**: Visual bar showing ratio
- **Component Ratings**: All 12 averages displayed
- **Review Cards**: Each with:
  - Review text
  - Study tips
  - Semester/year taken
  - Like button + count
  - Display name or "Anonymous"

### Admin Panel Will Show:
- **Pending Reviews List**: All reviews awaiting approval
- **Each Review Shows**:
  - Review ID (UUID)
  - Unit code/name
  - All 12 ratings
  - Review text
  - Submission date
  - Approve/Reject buttons

---

## 📝 Next Steps

I'll now create:
1. ✅ API route for submitting reviews
2. ✅ API route for fetching reviews
3. ✅ API route for fetching statistics
4. ✅ API route for admin approval
5. ✅ API route for likes system
6. ✅ Update unit page to fetch and display real data
7. ✅ Create admin dashboard page

Ready to proceed with implementation?
