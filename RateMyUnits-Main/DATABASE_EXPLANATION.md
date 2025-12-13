# 🗄️ Supabase Database Structure Explained

## Overview - The Big Picture

Your database has **4 main tables** that work together:

```
┌─────────────────┐
│  UNIVERSITIES   │  "What schools exist?"
└────────┬────────┘
         │
         │ has many
         ↓
┌─────────────────┐
│     UNITS       │  "What courses/subjects exist at each school?"
└────────┬────────┘
         │
         │ has many
         ↓
┌─────────────────┐
│    REVIEWS      │  "What do students think about each unit?"
└────────┬────────┘
         │
         │ optionally has
         ↓
┌──────────────────────┐
│ VERIFICATION_FILES   │  "Photo proof of enrollment"
└──────────────────────┘
```

---

## 1️⃣ UNIVERSITIES Table

**Purpose:** Stores information about each university

**Example Data:**
```
┌──────────────────────────────────────────────────┐
│ slug: 'usyd'                                     │
│ name: 'University of Sydney'                     │
│ location: 'Sydney, NSW'                          │
│ country: 'Australia'                             │
│ description: 'Est. 1850 • 74,000 students...'   │
│ logo_url: 'https://...'                          │
└──────────────────────────────────────────────────┘
```

**What it does:**
- One row = One university
- `slug` is used in URLs (e.g., `/university/usyd`)
- `name` is displayed to users
- Stores basic info about the school

**Real World Example:**
```
University of Sydney (USYD)
University of Auckland (UOA)
UNSW Sydney (UNSW)
```

---

## 2️⃣ UNITS Table

**Purpose:** Stores information about courses/subjects at each university

**Example Data:**
```
┌──────────────────────────────────────────────────────┐
│ university_id: <UUID of USYD>                        │
│ code: 'COMP1511'                                     │
│ name: 'Programming Fundamentals'                     │
│ level: 'Undergraduate'                               │
│ faculty: 'Engineering'                               │
│ average_rating: 4.2 (out of 5)                       │
│ total_reviews: 15                                    │
│ lecturer_rating: 4.5                                 │
│ difficulty_rating: 3.8                               │
│ workload_rating: 4.0                                 │
│ ... (more ratings)                                   │
└──────────────────────────────────────────────────────┘
```

**Key Fields:**

### **Basic Info:**
- `code` - Unit code (e.g., COMP1511, BUSS1020)
- `name` - Unit name (e.g., "Programming Fundamentals")
- `university_id` - Links to which university (foreign key)
- `level` - "Undergraduate" or "Postgraduate"
- `faculty` - Which faculty (Business, Engineering, etc.)

### **Aggregate Ratings (Calculated automatically):**
- `average_rating` - Overall rating (0-5)
- `total_reviews` - How many reviews approved
- `lecturer_rating` - Average of all "instructional clarity" ratings
- `difficulty_rating` - Average of all "difficulty" ratings
- `workload_rating` - Average of all "workload" ratings
- ... (12 different dimension ratings)

**How Ratings Work:**
```
Student submits review → Admin approves it → 
Database automatically recalculates all averages → 
Unit page shows updated ratings
```

**Real World Example:**
```
USYD has 208 units:
- COMP1511: Programming Fundamentals
- BUSS1020: Quantitative Business Analysis
- LAWS1012: Torts and Contracts
- ... (205 more)
```

---

## 3️⃣ REVIEWS Table

**Purpose:** Individual student reviews for each unit

**Example Data:**
```
┌──────────────────────────────────────────────────────┐
│ unit_id: <UUID of COMP1511>                         │
│ overall_rating: 4.5 (out of 5)                       │
│                                                      │
│ Dimension Ratings (0-5 each):                       │
│   instructional_clarity: 5.0                         │
│   workload: 4.0                                      │
│   difficulty: 3.5                                    │
│   assessment_fairness: 4.5                           │
│   support_access: 4.0                                │
│   value_for_effort: 4.5                              │
│   enjoyment: 5.0                                     │
│   stress: 3.0                                        │
│   career_relevance: 4.0                              │
│   learning_value: 5.0                                │
│   satisfaction: 4.5                                  │
│                                                      │
│ review_text: "Great unit! Really learned a lot..."  │
│ study_tips: "Do the weekly labs, don't fall behind" │
│ semester: 'Semester 1'                               │
│ year: 2024                                           │
│ display_name: 'Anonymous Student'                   │
│ status: 'pending' (or 'approved' or 'rejected')     │
│ verification_type: 'email'                           │
│ verified_email: 'student@uni.edu.au'                │
└──────────────────────────────────────────────────────┘
```

**Key Fields:**

### **Rating Fields:**
- `overall_rating` - Main rating (REQUIRED, 0-5)
- `instructional_clarity` - How clear was teaching? (0-5)
- `workload` - How much work? (0-5)
- `difficulty` - How hard was it? (0-5)
- `assessment_fairness` - Fair grading? (0-5)
- `support_access` - Help available? (0-5)
- `value_for_effort` - Worth it? (0-5)
- `enjoyment` - Fun? (0-5)
- `stress` - Stressful? (0-5)
- `career_relevance` - Useful for career? (0-5)
- `learning_value` - Learned a lot? (0-5)
- `satisfaction` - Overall satisfaction? (0-5)

**Note:** Only `overall_rating` is required. Other ratings are optional (0 = not rated)

### **Written Content:**
- `review_text` - Main review (optional)
- `study_tips` - Tips for future students (optional)

### **Context:**
- `semester` - When they took it (Semester 1, Semester 2)
- `year` - Which year (2024, 2025, etc.)
- `display_name` - What to show publicly
- `is_anonymous` - Hide their identity?

### **Moderation:**
- `status` - 'pending', 'approved', or 'rejected'
- `moderation_notes` - Admin notes
- `moderated_by` - Which admin approved/rejected
- `moderated_at` - When moderated

### **Verification:**
- `verification_type` - 'email', 'photo', or 'skip'
- `verified_email` - Student email (if email verification)
- `verification_file_url` - Photo URL (if photo verification)
- `is_verified` - Verification successful?

**Real World Flow:**
```
1. Student submits review → status = 'pending'
2. Review hidden from public (RLS policy)
3. Admin sees in moderation queue
4. Admin approves → status = 'approved'
5. Review becomes public
6. Unit ratings automatically recalculate
7. Unit page shows new averages
```

---

## 4️⃣ VERIFICATION_FILES Table

**Purpose:** Stores uploaded verification photos (automatically deleted after 7 days)

**Example Data:**
```
┌──────────────────────────────────────────────────────┐
│ review_id: <UUID of the review>                      │
│ file_url: 'https://supabase.co/storage/...'          │
│ file_type: 'image/jpeg'                              │
│ file_size: 245678 (bytes)                            │
│ uploaded_at: 2024-11-12                              │
│ auto_delete_at: 2024-11-19 (7 days later)           │
│ deleted_at: null (or timestamp when deleted)         │
└──────────────────────────────────────────────────────┘
```

**What it does:**
- Stores student enrollment verification photos
- Photos automatically deleted after 7 days (privacy)
- Admins can view during moderation period
- Uses Supabase Storage (separate from database)

---

## 🔄 How They Connect

### **Universities → Units** (One-to-Many)
```
University of Sydney (1)
    ├── COMP1511 (many)
    ├── COMP1521
    ├── BUSS1020
    └── ... 205 more units
```

### **Units → Reviews** (One-to-Many)
```
COMP1511 - Programming Fundamentals (1)
    ├── Review from Student A (many)
    ├── Review from Student B
    ├── Review from Student C
    └── ... more reviews
```

### **Reviews → Verification Files** (One-to-One, optional)
```
Review from Student A (1)
    └── Photo of student card (0 or 1)
```

---

## 📊 How Ratings Are Calculated

### **Individual Review:**
Student submits:
```
Overall: 4.5/5
Clarity: 5.0/5
Workload: 4.0/5
Difficulty: 3.5/5
```

### **Unit Aggregate (after approval):**
Database calculates:
```sql
average_rating = AVG(all approved overall_ratings)
lecturer_rating = AVG(all approved clarity ratings)
difficulty_rating = AVG(all approved difficulty ratings)
total_reviews = COUNT(all approved reviews)
```

**Example:**
```
COMP1511 has 3 approved reviews:
- Review 1: overall=4.5, clarity=5.0, difficulty=3.5
- Review 2: overall=4.0, clarity=4.5, difficulty=3.0
- Review 3: overall=4.8, clarity=5.0, difficulty=4.0

Unit shows:
- Average Rating: (4.5+4.0+4.8)/3 = 4.43
- Lecturer Rating: (5.0+4.5+5.0)/3 = 4.83
- Difficulty Rating: (3.5+3.0+4.0)/3 = 3.5
- Total Reviews: 3
```

---

## 🔐 Row Level Security (RLS)

**What can PUBLIC users see?**

✅ **Universities:** ALL (read-only)
```sql
SELECT * FROM universities; -- Anyone can see
```

✅ **Units:** ALL (read-only)
```sql
SELECT * FROM units; -- Anyone can see
```

✅ **Reviews:** Only APPROVED ones
```sql
SELECT * FROM reviews WHERE status = 'approved'; -- Public sees only approved
```

❌ **Verification Files:** HIDDEN
```sql
-- Public cannot access, only service role (admins)
```

**What can public users DO?**
✅ Submit reviews (anyone can INSERT into reviews)
❌ Cannot edit reviews after submission
❌ Cannot see pending/rejected reviews
❌ Cannot see verification files

---

## 🎯 Real World Example: Full Flow

### **1. Adding a University**
```sql
INSERT INTO universities (slug, name, location, country)
VALUES ('uoa', 'University of Auckland', 'Auckland', 'New Zealand');
```

Result: New university appears on your site!

### **2. Syncing Units (via Admin Dashboard)**
You click "Sync UOA" → TypeScript file data → Database:
```sql
INSERT INTO units (university_id, code, name, level, faculty)
VALUES 
  ('<UOA UUID>', 'COMPSCI101', 'Intro to Computer Science', 'Undergraduate', 'Science'),
  ('<UOA UUID>', 'COMPSCI110', 'Software Development', 'Undergraduate', 'Science'),
  ... (150 more units)
```

Result: 150 UOA units now in database!

### **3. Student Submits Review**
Student fills out form → Clicks submit:
```sql
INSERT INTO reviews (
  unit_id, 
  overall_rating, 
  instructional_clarity, 
  workload, 
  review_text,
  status
) VALUES (
  '<COMPSCI101 UUID>',
  4.5,
  5.0,
  4.0,
  'Great unit! Really enjoyed it.',
  'pending'
);
```

Result: Review saved, waiting for admin approval!

### **4. Admin Approves Review**
Admin clicks "Approve" in moderation:
```sql
UPDATE reviews 
SET status = 'approved', moderated_at = NOW()
WHERE id = '<review UUID>';
```

**Automatic trigger fires:**
```sql
-- Database automatically recalculates:
UPDATE units SET
  total_reviews = total_reviews + 1,
  average_rating = (recalculated average),
  lecturer_rating = (recalculated average),
  ...
WHERE id = '<COMPSCI101 UUID>';
```

Result: Unit page now shows updated ratings!

### **5. Public Views Unit**
User visits `/university/uoa/unit/compsci-101`:
```sql
-- Your app queries:
SELECT * FROM units WHERE code = 'COMPSCI101';
-- Gets: average_rating=4.5, total_reviews=1, etc.

SELECT * FROM reviews WHERE unit_id = '<UUID>' AND status = 'approved';
-- Gets: All approved reviews for display
```

Result: Beautiful unit page with ratings and reviews!

---

## 📝 Summary

**4 Tables:**
1. **Universities** - List of schools
2. **Units** - Courses at each school (with aggregate ratings)
3. **Reviews** - Student reviews (moderated)
4. **Verification Files** - Photo verification (auto-deleted)

**Key Relationships:**
- 1 University → Many Units
- 1 Unit → Many Reviews
- 1 Review → 0 or 1 Verification File

**Rating System:**
- Students rate units on 12 dimensions (0-5)
- Database automatically calculates averages
- Only approved reviews count toward ratings
- Unit pages show aggregate ratings

**Security:**
- Public can see: All universities, all units, approved reviews
- Public cannot see: Pending reviews, rejected reviews, verification files
- Public can: Submit new reviews
- Public cannot: Edit reviews, approve reviews, see admin data

**Your Current State:**
- ✅ Universities: USYD added
- ⏳ Units: Need to sync (208 USYD units ready)
- ⏳ Reviews: None yet (waiting for users)
- ⏳ Verification Files: None yet

**Next Steps:**
1. Run RLS fix SQL (if not done)
2. Sync units via admin dashboard
3. Test review submission
4. Deploy to production!

Your database is **professionally designed** and ready to scale! 🚀
