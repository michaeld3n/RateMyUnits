# Review Code System - Complete Overview

## ✅ What's Implemented

### 1. Code Generation
**Location**: `/app/university/[university]/unit/[unit]/review/page.tsx`

```typescript
const generateReviewCode = () => {
  const baseNumber = 1000000000; // Start from 1 billion
  const timestamp = Date.now() % 900000000;
  const random = Math.floor(Math.random() * 100000000);
  const code = baseNumber + (timestamp + random) % 900000000;
  return code.toString(); // Returns 10-digit number
};
```

**Output**: `1234567890` (10 digits, never starts with 0)

### 2. Database Storage
**Migration**: `/supabase/migrations/add_review_code.sql`

```sql
ALTER TABLE reviews ADD COLUMN review_code TEXT UNIQUE;
CREATE INDEX idx_reviews_code ON reviews(review_code);
```

**Column Details**:
- Table: `reviews`
- Column: `review_code`
- Type: `TEXT`
- Constraint: `UNIQUE`
- Index: Yes (for fast lookups)

### 3. API Integration
**Location**: `/app/api/reviews/submit/route.ts`

- Accepts `reviewCode` in request body
- Stores in database with review
- Returns code in success response

### 4. Email Template
**Location**: `/app/api/send-review-copy/route.ts`

- Displays code in large, monospace font
- Gold background box for emphasis
- Clear raffle instructions

## 🎯 Code Properties

| Property | Value |
|----------|-------|
| Format | 10-digit number |
| Range | 1000000000 - 1899999999 |
| First Digit | Always 1-9 (never 0) |
| Uniqueness | Guaranteed by DB constraint |
| Storage | Permanent in database |
| Use Case | Raffle draws, support, tracking |

## 📝 Setup Checklist

- [x] Code generation function created
- [x] Database migration file created
- [ ] **Run migration in Supabase** (YOU NEED TO DO THIS)
- [x] API updated to accept/store code
- [x] Email template updated
- [ ] **Add Resend API key to .env.local** (YOU NEED TO DO THIS)

## 🚀 How to Complete Setup

### Step 1: Run Database Migration
In Supabase SQL Editor, run:
```sql
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS review_code TEXT UNIQUE;
CREATE INDEX IF NOT EXISTS idx_reviews_code ON reviews(review_code);
```

### Step 2: Add Email API Key
In `.env.local`:
```env
RESEND_API_KEY=re_your_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

### Step 3: Restart Server
```bash
npm run dev
```

## 🎁 Using Review Codes

### For Raffle Draws

#### Get all valid entries:
```sql
SELECT 
  review_code,
  display_name,
  created_at,
  unit_id
FROM reviews 
WHERE status = 'approved' 
  AND review_code IS NOT NULL
ORDER BY created_at DESC;
```

#### Random winner selection:
```sql
SELECT review_code, display_name
FROM reviews
WHERE status = 'approved' AND review_code IS NOT NULL
ORDER BY RANDOM()
LIMIT 1;
```

#### Check specific code:
```sql
SELECT * FROM reviews WHERE review_code = '1234567890';
```

### For Support Queries

Users can provide their review code when contacting support:
- Quick lookup by code
- See all review details
- Verify authenticity
- Track submission history

## 📧 Email Flow

1. User submits review → code generated (`1234567890`)
2. Review saved to database with code
3. If email opted-in → email sent with code
4. User receives beautiful HTML email
5. User saves code for raffle

## 🔒 Security & Uniqueness

**How uniqueness is guaranteed**:
1. Database has UNIQUE constraint on `review_code`
2. If duplicate generated (extremely rare), DB will reject it
3. Generation uses timestamp + random (collision probability ~0)
4. Code range: 900 million possible values

**Why codes don't start with 0**:
- Base number: 1000000000
- Maximum addition: 899999999
- Result range: 1000000000 - 1899999999
- First digit always 1

## 📊 Example Data

After 3 reviews submitted:

| review_code | display_name | unit_code | status | created_at |
|------------|--------------|-----------|--------|------------|
| 1234567890 | John D. | COMP1511 | approved | 2025-12-02 15:30 |
| 1456789012 | Anonymous | MATH1131 | pending | 2025-12-02 15:45 |
| 1789012345 | Sarah K. | PHYS1121 | approved | 2025-12-02 16:00 |

## 🎉 Raffle Example

### Announce the raffle:
"Submit a review by Dec 31st and you'll receive a unique 10-digit code. Save it for our raffle draw on Jan 5th!"

### Draw winner:
1. Run SQL query to get all approved codes
2. Use random number generator or pull from hat
3. Announce winning code
4. Winner contacts you with their code
5. Verify in database

### Prize delivery:
1. Look up review by code
2. Check email (if they opted in)
3. Or request contact info with proof of code

## 🐛 Troubleshooting

**"Duplicate key value violates unique constraint"**
- Very rare (1 in 900 million chance)
- Database will reject, user will be asked to retry
- Consider adding retry logic if this happens

**"Review code not showing in database"**
- Check migration was run
- Verify column exists: `\d reviews` in psql
- Check API is sending reviewCode parameter

**"Email not received"**
- Check RESEND_API_KEY is set
- Verify email address is correct
- Check spam folder
- Review Resend dashboard for logs

## 📚 Related Files

- `/app/university/[university]/unit/[unit]/review/page.tsx` - Code generation
- `/app/api/reviews/submit/route.ts` - Code storage
- `/app/api/send-review-copy/route.ts` - Email with code
- `/supabase/migrations/add_review_code.sql` - Database migration
- `/EMAIL_IMPLEMENTATION.md` - Full email docs
- `/REVIEW_CODE_MIGRATION.md` - Migration guide

## ✨ Future Enhancements

Possible additions:
- Admin panel to view all codes
- Bulk export for raffle draws
- Code validation API endpoint
- User portal to check their codes
- Analytics on code usage

---

**Status**: ✅ Code complete, pending:
1. Database migration
2. Resend API key setup
