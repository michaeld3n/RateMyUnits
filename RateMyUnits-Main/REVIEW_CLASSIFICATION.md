# Quick Reference: Review Classification

## 🎯 How Reviews Are Classified

### **Rating Scale: 0-10 stars**

**Positive Review (👍):**
- Rating **> 5.0** stars
- Examples: 5.1, 6.0, 7.5, 8.0, 9.5, 10.0

**Negative Review (👎):**
- Rating **≤ 5.0** stars  
- Examples: 5.0, 4.5, 3.0, 2.0, 1.0, 0.0

---

## 💻 Code Implementation

```typescript
// In components/UnitCard.tsx

const totalReviews = reviews.length;
const positiveReviews = reviews.filter(review => review.overallRating > 5.0).length;
const negativeReviews = reviews.filter(review => review.overallRating <= 5.0).length;
```

---

## 📊 Visual Display

```
X Reviews

👍 Y Positive
👎 Z Negative
```

Where:
- `X = total reviews`
- `Y = count of reviews with rating > 5.0`
- `Z = count of reviews with rating ≤ 5.0`
- `X = Y + Z` (always)

---

## ✅ Current State

**No reviews yet:**
```
0 Reviews

👍 0 Positive
👎 0 Negative
```

**When Supabase is connected, it will update automatically!**
