# Fix Unit Page to Display Supabase Reviews

## The Issue:
The unit page function needs to be `async` to use `await fetchReviewsFromSupabase()`.

## Find and Replace:

### Change 1: Make function async
**Find this line (around line 204):**
```typescript
export default function UnitPage({ params }: UnitPageProps) {
```

**Replace with:**
```typescript
export default async function UnitPage({ params }: UnitPageProps) {
```

That's it! Just add the word `async` before `function`.

## After Making This Change:

1. Save the file
2. The page should compile without errors
3. Test by submitting a review and approving it in Supabase

## Verification:
- Go to http://localhost:3002/university/usyd/unit/buss2000/review
- Submit a review (use the template from FINAL_TESTING_GUIDE.md)
- Approve it in Supabase Table Editor
- Visit http://localhost:3002/university/usyd/unit/buss2000
- Your review should appear with all ratings!

The `fetchReviewsFromSupabase` function is already added at the top of the file, and the statistics calculation is ready. Just need that one word `async`! 🎯