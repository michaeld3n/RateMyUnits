# How to Insert Test Reviews and Test the System

## Overview
The like/dislike data is stored in **2 places** in Supabase:

1. **`reviews` table** - Has `like_count` and `dislike_count` columns (aggregated totals)
2. **`review_votes` table** - Stores individual votes with user fingerprints to prevent duplicates

## Step-by-Step Instructions

### Step 1: Set up the Vote System Schema
1. Open your **Supabase Dashboard**
2. Go to **SQL Editor**
3. Open and run: `supabase/schema_votes.sql`
   - This creates the `review_votes` table
   - Sets up triggers to auto-update like/dislike counts
   - Configures RLS policies

### Step 2: Insert Test Reviews
1. In **Supabase SQL Editor**
2. Open and run: `supabase/INSERT_TEST_REVIEWS_HERE.sql`
   - Creates USYD university (if not exists)
   - Creates BUSS1000 unit (if not exists)
   - Inserts 3 fake reviews with different ratings

### Step 3: View the Results
1. Start your dev server: `npm run dev`
2. Visit: http://localhost:3000/university/usyd/unit/buss1000
3. You should see **3 reviews** displayed with:
   - ⭐ Overall rating
   - 👤 Display name (Alex M., Jordan K., Sam T.)
   - 📅 Date published
   - 📝 Review text
   - 💡 Study tips
   - 📊 Component ratings grid
   - 👍 Like button with count (24, 12, 7)
   - 👎 Dislike button with count (2, 8, 15)

## The 3 Test Reviews

### Review 1: Alex M. (4.5 stars) ⭐⭐⭐⭐⭐
- **Likes:** 24 | **Dislikes:** 2
- **Semester:** Semester 1 2024
- **Review:** Positive experience, engaging lecturers, manageable workload
- **Tips:** Start group project early, attend tutorials

### Review 2: Jordan K. (3.0 stars) ⭐⭐⭐
- **Likes:** 12 | **Dislikes:** 8
- **Semester:** Semester 2 2024
- **Review:** Decent but nothing spectacular, challenging final exam
- **Tips:** Form group early, use past papers for exam prep

### Review 3: Sam T. (2.5 stars) ⭐⭐
- **Likes:** 7 | **Dislikes:** 15
- **Semester:** Semester 1 2024
- **Review:** Disappointing, disorganized lectures, heavy workload
- **Tips:** Find good group members, utilize consultation hours

## Testing the Like/Dislike System

### What happens when you click Like/Dislike:

1. **First click (Like):** 
   - Adds your vote to `review_votes` table
   - Increments `like_count` by 1
   - Button turns green

2. **Click Like again:**
   - Removes your vote from `review_votes`
   - Decrements `like_count` by 1
   - Button returns to normal state

3. **Click Dislike after Like:**
   - Updates your vote in `review_votes` 
   - Decrements `like_count` by 1
   - Increments `dislike_count` by 1
   - Dislike button turns red

### User Fingerprinting (No Login Required)
- System uses **IP Address + User Agent** hash
- Prevents duplicate votes without requiring user accounts
- Each user can only have 1 vote per review (like OR dislike)
- Votes can be changed or removed

## Database Structure

```sql
-- reviews table (aggregated counts)
reviews (
  id UUID,
  unit_id UUID,
  overall_rating DECIMAL,
  review_text TEXT,
  like_count INTEGER,      -- ← Aggregated total
  dislike_count INTEGER,   -- ← Aggregated total
  ...
)

-- review_votes table (individual votes)
review_votes (
  id UUID,
  review_id UUID,
  vote_type TEXT,           -- 'like' or 'dislike'
  user_fingerprint TEXT,    -- SHA256 hash of IP + User Agent
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP
)
```

## API Endpoints

### POST /api/reviews/vote
Submit, update, or remove a vote
```json
{
  "reviewId": "uuid",
  "voteType": "like" // or "dislike"
}
```

### GET /api/reviews/vote?reviewId=uuid
Get current user's vote status for a review

## Troubleshooting

### Reviews not showing?
- Check reviews are marked as `status = 'approved'` in database
- Verify unit_id matches the BUSS1000 unit

### Like/dislike not working?
- Make sure `schema_votes.sql` was run
- Check browser console for errors
- Verify API routes are accessible

### Counts not updating?
- Check triggers were created properly
- Verify RLS policies allow public reads

## Next Steps

After testing with these fake reviews, you can:
1. Add more reviews through the review submission form
2. Test the voting system by clicking like/dislike
3. Check that vote counts update in real-time
4. Verify fingerprinting prevents duplicate votes
5. Test switching between like and dislike
