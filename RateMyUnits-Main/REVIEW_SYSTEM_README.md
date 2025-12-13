# Review System - Dynamic Review Breakdown

## ✅ Updated Unit Card Design

The Unit Card now shows a **dynamic review breakdown** with positive/negative counts.

---

## 📊 New Middle Section Layout

### **Before:**
```
0
reviews
```

### **After:**
```
X Reviews

👍 X Positive
👎 X Negative
```

---

## 🎯 How It Works (100% Dynamic)

### **Review Classification:**
- **Positive Review** = `overallRating > 5.0` stars
- **Negative Review** = `overallRating ≤ 5.0` stars

### **Calculations:**
```typescript
const totalReviews = reviews.length;
const positiveReviews = reviews.filter(review => review.overallRating > 5.0).length;
const negativeReviews = reviews.filter(review => review.overallRating <= 5.0).length;
```

### **Display Logic:**
- Shows `0 Reviews` when no reviews exist
- Shows `1 Review` (singular) when exactly 1 review
- Shows `X Reviews` (plural) when 2+ reviews
- Thumbs up 👍 for positive count
- Thumbs down 👎 for negative count

---

## 🔧 Component Interface (Supabase-Ready)

### **Review Interface:**
```typescript
interface Review {
  id: string;
  overallRating: number;
  // Add other review fields as needed for future Supabase integration
}
```

### **UnitCard Props:**
```typescript
interface UnitCardProps {
  unit: {
    id: string;
    code: string;
    name: string;
    faculty: string;
    majors?: string[];
  };
  universitySlug: string;
  reviews?: Review[]; // Optional - defaults to empty array
}
```

---

## 📝 Examples

### **Example 1: No Reviews (Current State)**
```tsx
<UnitCard 
  unit={unit} 
  universitySlug="usyd"
  // reviews prop omitted (defaults to [])
/>
```

**Shows:**
```
0 Reviews

👍 0 Positive
👎 0 Negative
```

---

### **Example 2: Mixed Reviews**
```tsx
const reviews = [
  { id: '1', overallRating: 8.5 },  // Positive
  { id: '2', overallRating: 7.2 },  // Positive
  { id: '3', overallRating: 4.5 },  // Negative
  { id: '4', overallRating: 9.0 },  // Positive
  { id: '5', overallRating: 3.0 },  // Negative
];

<UnitCard 
  unit={unit} 
  universitySlug="usyd"
  reviews={reviews}
/>
```

**Shows:**
```
5 Reviews

👍 3 Positive
👎 2 Negative
```

---

### **Example 3: All Positive**
```tsx
const reviews = [
  { id: '1', overallRating: 8.0 },
  { id: '2', overallRating: 9.5 },
  { id: '3', overallRating: 7.0 },
];

<UnitCard 
  unit={unit} 
  universitySlug="usyd"
  reviews={reviews}
/>
```

**Shows:**
```
3 Reviews

👍 3 Positive
👎 0 Negative
```

---

### **Example 4: All Negative**
```tsx
const reviews = [
  { id: '1', overallRating: 2.0 },
  { id: '2', overallRating: 3.5 },
  { id: '3', overallRating: 4.0 },
];

<UnitCard 
  unit={unit} 
  universitySlug="usyd"
  reviews={reviews}
/>
```

**Shows:**
```
3 Reviews

👍 0 Positive
👎 3 Negative
```

---

### **Example 5: Exactly 5.0 Rating (Edge Case)**
```tsx
const reviews = [
  { id: '1', overallRating: 5.0 },  // Negative (≤ 5.0)
  { id: '2', overallRating: 5.1 },  // Positive (> 5.0)
];

<UnitCard 
  unit={unit} 
  universitySlug="usyd"
  reviews={reviews}
/>
```

**Shows:**
```
2 Reviews

👍 1 Positive
👎 1 Negative
```

---

## 🗄️ Supabase Integration Plan

### **Current State:**
- ✅ Component accepts `reviews` prop
- ✅ Reviews default to empty array `[]`
- ✅ All calculations are dynamic
- ✅ No hardcoded data
- ✅ Ready for database connection

### **When Supabase is Connected:**

1. **Fetch reviews from database:**
```typescript
// In the parent component (University page, Degree page, etc.)
const { data: reviews } = await supabase
  .from('reviews')
  .select('id, overallRating')
  .eq('unitId', unit.id);
```

2. **Pass to UnitCard:**
```tsx
<UnitCard 
  unit={unit} 
  universitySlug="usyd"
  reviews={reviews || []}
/>
```

3. **That's it!** The component will automatically:
   - Count total reviews
   - Calculate positive reviews (> 5.0)
   - Calculate negative reviews (≤ 5.0)
   - Display the correct numbers

---

## 📍 Where Unit Cards Are Used

The UnitCard component appears in:

1. **University Page** (`app/university/[slug]/page.tsx`)
   - Shows top 8 units
   - Need to fetch reviews for each unit

2. **Degree Page** (`app/university/[slug]/degree/[degreeSlug]/page.tsx`)
   - Shows all units for that degree
   - Need to fetch reviews for each unit

---

## 🚀 Next Steps for Supabase

### **Step 1: Update University Page**
Add review fetching:
```typescript
// Fetch reviews for all units shown
const unitIds = unitsByDegree.map(u => u.id);
const { data: allReviews } = await supabase
  .from('reviews')
  .select('id, unitId, overallRating')
  .in('unitId', unitIds);

// Group reviews by unit
const reviewsByUnit = allReviews.reduce((acc, review) => {
  if (!acc[review.unitId]) acc[review.unitId] = [];
  acc[review.unitId].push(review);
  return acc;
}, {});
```

### **Step 2: Update Degree Page**
Same as above, but for degree-specific units.

### **Step 3: Pass Reviews to UnitCard**
```tsx
<UnitCard 
  unit={unit} 
  universitySlug={universitySlug}
  reviews={reviewsByUnit[unit.id] || []}
/>
```

---

## 💡 Benefits of This Approach

### ✅ **Fully Dynamic**
- No hardcoded review counts
- Everything calculated from real data

### ✅ **Supabase-Ready**
- Just pass the reviews array
- No component changes needed

### ✅ **Clear Visual Feedback**
- Thumbs up/down emojis are intuitive
- Easy to see positive vs negative at a glance

### ✅ **Accurate Classification**
- 5.0 stars = 50% rating
- Anything above 50% (> 5.0) = Positive
- Anything at or below 50% (≤ 5.0) = Negative

### ✅ **Flexible**
- Can easily change the threshold later (e.g., 6.0 instead of 5.0)
- Can add more fields to Review interface as needed

---

## 🎨 Visual Changes

### **Spacing:**
- Middle section now has `min-w-[140px]` for consistent width
- Proper spacing between elements
- Aligned emojis with text

### **Text Sizes:**
- Total reviews: `text-sm font-semibold`
- Positive/Negative: `text-xs`
- Emojis: `text-base` for good visibility

### **Dark Mode:**
- All text respects theme context
- Proper contrast in both light and dark modes

---

## 📊 Rating Scale Reference

**Out of 10 stars:**
- 10.0 - 9.0: Excellent (Positive)
- 8.9 - 7.0: Very Good (Positive)
- 6.9 - 5.1: Good (Positive)
- **5.0: Midpoint** ← Dividing line
- 4.9 - 3.0: Below Average (Negative)
- 2.9 - 1.0: Poor (Negative)
- 0.0: No rating (Negative)

**Classification:**
- `rating > 5.0` = **Positive** 👍
- `rating ≤ 5.0` = **Negative** 👎

---

## ✨ Summary

✅ **Unit Card middle section updated**
- Shows total reviews
- Shows positive count (> 5.0 stars) with 👍
- Shows negative count (≤ 5.0 stars) with 👎

✅ **100% Dynamic**
- All counts calculated from reviews array
- No hardcoded values

✅ **Supabase-Ready**
- Just pass reviews from database
- Component handles all calculations

✅ **Clean Visual Design**
- Intuitive emojis
- Clear text labels
- Proper spacing

**The system is ready! When you connect Supabase, just fetch the reviews and pass them to the UnitCard component.** 🚀
