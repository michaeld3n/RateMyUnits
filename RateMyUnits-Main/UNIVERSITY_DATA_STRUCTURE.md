# University Data Structure - Complete Guide

## ✅ New Self-Contained Structure

Each university now has **ALL its data in ONE file**:
- Degrees (faculties/schools)
- Majors per degree  
- Units

---

## 📁 File Organization

```
lib/
  units-data.ts              # Combines all universities + helper functions
  data/
    usyd-units.ts            # USYD: degrees + majors + units
    uoa-units.ts             # UOA: degrees + majors + units (empty for now)
    unsw-units.ts            # UNSW: degrees + majors + units (empty for now)
```

---

## 🎯 Structure of Each University File

### **Example: lib/data/usyd-units.ts**

```typescript
// 1. DEGREES
export const usydDegrees: Record<string, string> = {
  'commerce': 'Commerce',
  'science': 'Science',
  'engineering': 'Engineering',
  // ... all USYD degrees
};

// 2. MAJORS BY DEGREE
export const usydMajorsByDegree: Record<string, string[]> = {
  'commerce': ['Accounting', 'Finance', 'Marketing', ...],
  'science': ['Computer Science', 'Mathematics', ...],
  // ... all majors for each degree
};

// 3. UNITS
export const usydUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [
  { 
    id: 'buss1000', 
    code: 'BUSS1000', 
    name: 'Future of Business',
    level: 'Undergraduate',
    faculty: 'Degree | Commerce',
    majors: ['Commerce Core']
  },
  // ... all USYD units
];
```

---

## 🚀 How It Works

### **1. Each University is Self-Contained**
- **USYD file** = USYD degrees + USYD majors + USYD units
- **UOA file** = UOA degrees + UOA majors + UOA units  
- **UNSW file** = UNSW degrees + UNSW majors + UNSW units

### **2. Main File Combines Everything**
`lib/units-data.ts` imports from all university files:

```typescript
import { usydUnits, usydDegrees, usydMajorsByDegree } from './data/usyd-units';
import { uoaUnits, uoaDegrees, uoaMajorsByDegree } from './data/uoa-units';
import { unswUnits, unswDegrees, unswMajorsByDegree } from './data/unsw-units';

// Combined data
export const allUnits = [...usydUnits, ...uoaUnits, ...unswUnits];
export const allMajorsByDegree = { usyd: usydMajors, uoa: uoaMajors, unsw: unswMajors };
```

### **3. Frontend Stays Universal**
- Same UnitCard component for all universities ✅
- Same degree pages for all universities ✅
- Same unit pages for all universities ✅
- Only the **data** is different per university!

---

## 📝 Adding Data to a University

### **For USYD (Already Complete):**

**File:** `lib/data/usyd-units.ts`

**Has:**
- ✅ 8 degrees defined
- ✅ All majors for each degree defined
- ✅ 2 units (BUSS1000, MTRX1701)

**To add more units:**
1. Open `lib/data/usyd-units.ts`
2. Add to `usydUnits` array
3. Done! Everything updates automatically

---

### **For UOA (Empty, Ready for Data):**

**File:** `lib/data/uoa-units.ts`

**Needs:**
1. **Define degrees** in `uoaDegrees`:
```typescript
export const uoaDegrees: Record<string, string> = {
  'commerce': 'Commerce',
  'science': 'Science',
  'engineering': 'Engineering',
  // ... add all UOA degrees
};
```

2. **Define majors** in `uoaMajorsByDegree`:
```typescript
export const uoaMajorsByDegree: Record<string, string[]> = {
  'commerce': ['Accounting', 'Finance', 'Marketing'],
  'science': ['Computer Science', 'Mathematics', 'Physics'],
  // ... add all majors for each degree
};
```

3. **Add units** to `uoaUnits`:
```typescript
export const uoaUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [
  { 
    id: 'compsci101', 
    code: 'COMPSCI101', 
    name: 'Principles of Programming',
    level: 'Undergraduate',
    faculty: 'Degree | Science',
    majors: ['Computer Science']
  },
  // ... add all UOA units
];
```

---

### **For UNSW (Empty, Ready for Data):**

**File:** `lib/data/unsw-units.ts`

Same process as UOA:
1. Define `unswDegrees`
2. Define `unswMajorsByDegree`
3. Add units to `unswUnits`

---

## 💡 Benefits of This Structure

### **✅ Clear Separation**
- All USYD data in one file
- All UOA data in one file
- All UNSW data in one file
- No mixing or confusion!

### **✅ Easy to Understand**
- Want to see USYD's majors? → Check `usyd-units.ts`
- Want to add UOA degree? → Edit `uoa-units.ts`
- Everything related to one university is together

### **✅ Easy to Maintain**
- Change USYD structure → Only edit `usyd-units.ts`
- Add UOA unit → Only edit `uoa-units.ts`
- No risk of breaking other universities

### **✅ Version Control Friendly**
- Different people can work on different universities
- No merge conflicts between universities
- Git shows exactly which university was changed

### **✅ Scalable**
- Each file can have thousands of units
- Clear organization as data grows
- Easy to find what you need

### **✅ Frontend Stays Universal**
- Same UnitCard for all universities
- Same pages for all universities
- Just plug in different data!

---

## 🔧 How Frontend Uses This Data

### **Example: Degree Page**

The degree page (`app/university/[slug]/degree/[degreeSlug]/page.tsx`) works for ALL universities:

```typescript
// Gets units for ANY university's degree
const units = getUnitsByDegree(degreeSlug, universitySlug);

// Gets majors for ANY university's degree  
const majors = getAllPossibleMajorsByDegree(degreeSlug, universitySlug);

// Displays using UnitCard (same for all)
units.map(unit => <UnitCard unit={unit} universitySlug={universitySlug} />)
```

**The page doesn't care which university!** It just uses the slug to get the right data.

---

## 📊 Current State

| University | Degrees | Majors | Units | Status |
|------------|---------|--------|-------|--------|
| **USYD** | 8 ✅ | ~100+ ✅ | 2 ✅ | Ready for more units |
| **UOA** | 0 ⏳ | 0 ⏳ | 0 ⏳ | Needs configuration |
| **UNSW** | 0 ⏳ | 0 ⏳ | 0 ⏳ | Needs configuration |

---

## 🎯 Next Steps

### **To Add UOA:**
1. Research UOA faculties/schools → add to `uoaDegrees`
2. Research majors per faculty → add to `uoaMajorsByDegree`
3. Add units → add to `uoaUnits`

### **To Add UNSW:**
1. Research UNSW faculties/schools → add to `unswDegrees`
2. Research majors per faculty → add to `unswMajorsByDegree`
3. Add units → add to `unswUnits`

### **To Add More USYD Units:**
1. Open `lib/data/usyd-units.ts`
2. Add to `usydUnits` array
3. Done!

---

## ✨ Key Principle

> **One University = One File**
> 
> Everything about USYD in `usyd-units.ts`
> Everything about UOA in `uoa-units.ts`
> Everything about UNSW in `unsw-units.ts`
>
> Frontend stays the same for all! 🚀

---

## 🔍 Quick Reference

**Want to see USYD's degrees?**
→ `lib/data/usyd-units.ts` → `usydDegrees`

**Want to see UOA's majors?**
→ `lib/data/uoa-units.ts` → `uoaMajorsByDegree`

**Want to add UNSW unit?**
→ `lib/data/unsw-units.ts` → `unswUnits` array

**Want to see how it's combined?**
→ `lib/units-data.ts` → imports and combines everything

---

## 🎉 Summary

✅ **Self-contained university files** (degrees + majors + units)
✅ **Universal frontend** (same components for all)
✅ **Clear separation** (no mixing between universities)
✅ **Easy to maintain** (one file per university)
✅ **Ready to scale** (just add data to the files)

**The system is perfectly organized and ready for expansion!** 🚀
