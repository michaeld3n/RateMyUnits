# 🎯 Final Steps to Connect Reviews to Supabase

## ✅ What's Already Done:
1. Supabase connection configured
2. API routes ready
3. Review submission page ready
4. Fetch function added to unit page

## 🔧 What You Need to Do:

### Step 1: Update the UnitPage Component

Find this line in `app/university/[slug]/unit/[unitId]/page.tsx` (around line 200-220):

```typescript
const reviews: Review[] = [];
```

**Replace it with:**

```typescript
const reviews = await fetchReviewsFromSupabase(unitId, slug);

// Calculate actual statistics from reviews
const totalReviews = reviews.length;
const averageRating = totalReviews > 0 
  ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
  : 0;
const goodReviews = reviews.filter(r => r.rating > 5).length;
const badReviews = reviews.filter(r => r.rating <= 5).length;
const positiveRatio = totalReviews > 0 ? (goodReviews / totalReviews) * 100 : 0;
```

### Step 2: Reset Your Database

1. Go to [Supabase SQL Editor](https://supabase.com/dashboard/project/moyzkmqfwbpvffpkvggu/sql)
2. Run `supabase/drop-all-tables.sql` (clears everything)
3. Run `supabase/schema-clean.sql` (creates clean schema)

### Step 3: Test with BUSS2000 Review

1. Go to: http://localhost:3002/university/usyd/unit/buss2000/review
2. Fill out this template review:

**Ratings (move sliders to these positions):**
- Lecturer Quality: 4.5/5 (9/10)
- Difficulty: 3.5/5 (7/10)
- Workload: 3.0/5 (6/10)
- Ease of Grading: 4.0/5 (8/10)
- Teaching Quality: 4.5/5 (9/10)
- Support: 4.0/5 (8/10)
- Enjoyment: 4.5/5 (9/10)
- Stress: 3.0/5 (6/10)
- Value for Effort: 4.5/5 (9/10)
- Career Relevance: 5.0/5 (10/10)
- Learning Value: 4.5/5 (9/10)
- Overall Student Experience: 4.5/5 (9/10)

**Review Text:**
```
BUSS2000 was an excellent unit that really challenged me to think critically about leadership and influence. The group project was particularly valuable as it gave me real-world experience in managing team dynamics and leading under pressure.

The lectures were engaging and the professor used current business case studies which made the content relevant. The assessment structure was fair - 40% group project, 30% individual essay, and 30% final exam.

Tips for success: Start your group project early and make sure everyone is on the same page from day one. The readings are dense but necessary for the essay. Would highly recommend this unit for anyone interested in management or leadership roles.
```

**Study Tips:**
```
Form your group early, attend all tutorials, do the weekly readings before class, and use real-world examples in your assignments. The textbook is expensive but the library has copies.
```

**Other Fields:**
- Display Name: "Business Student 2024"
- Semester: Semester 2
- Year: 2024
- Verification: Skip Verification

3. Click Submit

### Step 4: Approve in Supabase

1. Go to [Table Editor](https://supabase.com/dashboard/project/moyzkmqfwbpvffpkvggu/editor)
2. Click `reviews` table
3. Find your review (status = 'pending')
4. Click the row
5. Change `status` from 'pending' to 'approved'
6. Click Save

### Step 5: View on Unit Page

Visit: http://localhost:3002/university/usyd/unit/buss2000

You should see:
- ✅ Overall Rating: 8.2/10
- ✅ 1 REVIEW
- ✅ Green ratio bar (100% positive)
- ✅ All 12 component ratings displayed
- ✅ Your review text
- ✅ Study tips
- ✅ Author: "Business Student 2024"
- ✅ Semester 2 2024

---

## 📊 Expected Visual Result:

```
┌─────────────────────────────────────────────┐
│  Overall Rating                             │
│     ⭐ 8.2 / 10.0                          │
│                                             │
│  1 REVIEW                                   │
│                                             │
│  Ratio of Positive/Negative Reviews        │
│  [████████████████████████████████████]     │
│  100%                            0%         │
└─────────────────────────────────────────────┘

Component Ratings:
━━━━━━━━━━━━━━━━━━━━
Lecturer Quality     [████████████████████]  9.0/10
Difficulty           [██████████████]        7.0/10
Workload             [████████████]          6.0/10
...and so on

Reviews:
━━━━━━━━━━━━━━━━━━━━
👤 Business Student 2024  ⭐ 8.2/10  📅 Semester 2 2024

"BUSS2000 was an excellent unit that really challenged me..."

💡 Study Tips:
"Form your group early, attend all tutorials..."
```

---

## ✅ Confirmation Checklist:

Before you submit the review, make sure:
- [  ] Database has been reset (drop + schema-clean)
- [  ] Dev server is running (`npm run dev`)
- [  ] Supabase bucket `verification-photos` exists
- [  ] `.env.local` has correct credentials
- [  ] Unit page has been updated with fetch function

After you submit:
- [  ] Review appears in Supabase with status='pending'
- [  ] You can approve it in Table Editor
- [  ] Review appears on http://localhost:3002/university/usyd/unit/buss2000
- [  ] All ratings display correctly
- [  ] Green ratio bar shows 100%

---

**Ready to test! Everything is set up - just need to make that one code change and submit a review!** 🚀