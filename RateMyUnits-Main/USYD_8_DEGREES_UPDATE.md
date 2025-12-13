# USYD Degree Structure Update

## ✅ Updated to 8 Faculties/Schools

### **Previous Structure (10 degrees):**
1. Commerce
2. Science
3. Engineering
4. Arts & Social Sciences
5. Law
6. Medicine/Health
7. Architecture
8. Design
9. Music
10. Education

### **New Structure (8 degrees):**

#### **Faculties:**
1. **Arts and Social Sciences**
   - Faculty: Faculty of Arts and Social Sciences
   - Slug: `arts-social-sciences`

2. **Engineering**
   - Faculty: Faculty of Engineering
   - Slug: `engineering`

3. **Medicine and Health**
   - Faculty: Faculty of Medicine and Health
   - Slug: `medicine-health`

4. **Science**
   - Faculty: Faculty of Science
   - Slug: `science`

#### **University Schools:**
5. **Commerce**
   - School: University of Sydney Business School
   - Slug: `commerce`

6. **Law**
   - School: University of Sydney Law School
   - Slug: `law`

7. **Architecture, Design and Planning**
   - School: University of Sydney School of Architecture, Design and Planning
   - Slug: `architecture-design-planning`
   - **Combined** from previous Architecture + Design degrees

8. **Music**
   - School: Sydney Conservatorium of Music
   - Slug: `music`

---

## 📝 Key Changes:

### **1. Removed Education** ❌
- Removed "Education" degree
- Removed all Education majors

### **2. Combined Architecture & Design** ✅
- Merged into single degree: "Architecture, Design and Planning"
- Combined all majors from both:
  - Architecture majors: Architectural Design, Architectural History & Theory, etc.
  - Design majors: Design Core, Digital Media, Graphic Design, etc.
- Total: 14 majors combined

### **3. Updated Name Formatting** ✅
- "Arts & Social Sciences" → "Arts and Social Sciences"
- "Medicine/Health" → "Medicine and Health"

### **4. Updated Faculty Names** ✅
- Commerce: "Business School" → "University of Sydney Business School"
- Law: "Sydney Law School" → "University of Sydney Law School"
- Architecture: Combined into "University of Sydney School of Architecture, Design and Planning"

---

## 🎯 Combined Architecture, Design and Planning Majors (14 total):

### From Architecture:
1. Architectural Design
2. Architectural History & Theory
3. Architectural Technology
4. Architecture Core
5. Building Construction
6. Digital Architecture
7. Urban Design

### From Design:
8. Design Core
9. Digital Media
10. Graphic Design
11. Interaction Design
12. Product Design
13. Visual Communication

### Shared:
14. Sustainable Design

---

## 📊 Degree Order (as displayed):

### On University Page:
1. Arts and Social Sciences
2. Engineering
3. Medicine and Health
4. Science
5. Commerce
6. Law
7. Architecture, Design and Planning
8. Music

---

## 🔧 Technical Updates:

### Files Updated:
1. **app/university/[slug]/page.tsx**
   - Updated `degreesByUniversity` for USYD (8 degrees)
   - Updated `degreeSlugMap` with new names

2. **app/university/[slug]/degree/[degreeSlug]/page.tsx**
   - Updated all 8 degree configurations
   - Updated faculty names to full official names
   - Combined Architecture + Design into one entry

3. **lib/units-data.ts**
   - Updated `degreeMap` in `getUnitsByDegree()`
   - Updated `allMajorsByDegree` - combined Architecture & Design majors
   - Removed Education majors
   - Updated `getUnitCountByDegree()` mapping
   - Updated `getDegreeCountsByUniversity()` mapping

---

## ✨ Result:

USYD now has **8 degrees** instead of 10:
- ✅ Cleaner structure
- ✅ Matches official faculty/school organization
- ✅ Combined related disciplines (Architecture, Design and Planning)
- ✅ Removed Education
- ✅ All faculty names use official full names

All changes are fully dynamic and integrated across the entire system! 🎓
