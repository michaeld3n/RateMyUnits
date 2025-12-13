# Separate Files Per University - Complete Guide

## ✅ New File Structure

```
lib/
  units-data.ts          # Main file - combines all universities
  data/
    usyd-units.ts        # University of Sydney units
    uoa-units.ts         # University of Auckland units
    unsw-units.ts        # University of New South Wales units
```

---

## 📁 File Details

### **1. lib/data/usyd-units.ts**
Contains all USYD units (currently 2):
- BUSS1000 - Future of Business
- MTRX1701 - Introduction to Mechatronic Engineering

### **2. lib/data/uoa-units.ts**
Empty, ready for UOA units

### **3. lib/data/unsw-units.ts**
Empty, ready for UNSW units

### **4. lib/units-data.ts**
- Imports from all 3 files
- Combines into `allUnits` array
- Automatically adds `university` and `universitySlug` fields
- Contains all helper functions (unchanged)

---

## 🎯 How to Add a New Unit

### **Example: Add COMP2123 to USYD**

1. **Open:** `lib/data/usyd-units.ts`

2. **Add to the array:**
```typescript
export const usydUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [
  { 
    id: 'buss1000', 
    code: 'BUSS1000', 
    name: 'Future of Business', 
    level: 'Undergraduate', 
    faculty: 'Degree | Commerce', 
    majors: ['Commerce Core'] 
  },
  { 
    id: 'mtrx1701', 
    code: 'MTRX1701', 
    name: 'Introduction to Mechatronic Engineering', 
    level: 'Undergraduate', 
    faculty: 'Degree | Engineering', 
    majors: ['Mechatronic Engineering'] 
  },
  { 
    id: 'comp2123',              // ← NEW UNIT
    code: 'COMP2123', 
    name: 'Data Structures and Algorithms', 
    level: 'Undergraduate', 
    faculty: 'Degree | Science',   // Will appear on Science degree page
    majors: ['Computer Science']   // Will show in Computer Science major filter
  },
];
```

3. **Save the file**

4. **That's it!** Everything updates automatically:
   - ✅ Front page: "2 Units" → "3 Units"
   - ✅ USYD page: "2 units" → "3 units"
   - ✅ Science degree page: "0 Units" → "1 Unit"
   - ✅ Computer Science major filter: "(0)" → "(1)"
   - ✅ Unit page created: `/university/usyd/unit/comp2123`
   - ✅ Search: Type "COMP2123" → finds it
   - ✅ Unit card appears in listings

---

## 🌍 Same Page Structure for All Universities

### **All universities use the SAME pages:**

| Page Type | File Path | Works For |
|-----------|-----------|-----------|
| **Main Page** | `app/page.tsx` | Shows all 3 universities |
| **University Page** | `app/university/[slug]/page.tsx` | USYD, UOA, UNSW |
| **Degree Page** | `app/university/[slug]/degree/[degreeSlug]/page.tsx` | All degrees, all unis |
| **Unit Page** | `app/university/[slug]/unit/[unitId]/page.tsx` | All units, all unis |
| **Review Page** | `app/university/[slug]/unit/[unitId]/review/page.tsx` | All reviews, all unis |

**How it works:**
- `[slug]` = university (usyd, uoa, unsw)
- `[degreeSlug]` = degree (commerce, science, engineering, etc.)
- `[unitId]` = unit (buss1000, mtrx1701, etc.)

The pages are **dynamic** - they automatically load the right data based on the URL!

---

## 🚀 What Happens Automatically When You Add a Unit

### **1. Unit Page Created ✅**
URL: `/university/{universitySlug}/unit/{id}`
- Shows unit code, name, faculty, majors
- Shows empty ratings (if no reviews)
- Has "Write a Review" button

### **2. All Counts Update ✅**
- Front page total count
- University page total count
- Degree page unit count
- Major filter count

### **3. Appears in Listings ✅**
- University page unit listings (top 8)
- Degree page unit listings (all)
- Unit cards with empty ratings

### **4. Major Filter Updates ✅**
- If major exists in predefined list: count updates from (0) to (1)
- If major is new: appears in filter (you need to add to `allMajorsByDegree`)

### **5. Search Works ✅**
- Global search in header
- University page search
- Degree page search

### **6. Unit Card Displays ✅**
- Code and name
- Faculty badge (purple)
- Major badges (teal)
- Empty ratings (gray stars)
- Review count: 0

---

## 📊 Current State

### **Total Units: 2**

**USYD (2 units):**
- BUSS1000 - Commerce
- MTRX1701 - Engineering

**UOA (0 units):**
- Empty

**UNSW (0 units):**
- Empty

---

## 🔧 Adding Units to Other Universities

### **For UOA:**
Edit `lib/data/uoa-units.ts`:

```typescript
export const uoaUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [
  { 
    id: 'compsci101', 
    code: 'COMPSCI101', 
    name: 'Principles of Programming', 
    level: 'Undergraduate', 
    faculty: 'Degree | Science',  // Use UOA's degree names
    majors: ['Computer Science'] 
  },
];
```

**Note:** You'll need to:
1. Configure UOA degrees in `app/university/[slug]/page.tsx`
2. Add degree configurations in `app/university/[slug]/degree/[degreeSlug]/page.tsx`
3. Add majors to `allMajorsByDegree` in `lib/units-data.ts`

### **For UNSW:**
Same process as UOA, but edit `lib/data/unsw-units.ts`

---

## ✨ Benefits of This Structure

### **✅ Clear Separation**
- USYD data is only in `usyd-units.ts`
- Easy to see what belongs to which university

### **✅ No ID Conflicts**
- Can have same ID in different files
- Example: Both USYD and UOA can have `comp1001`

### **✅ Easy Maintenance**
- Work on each university independently
- No mixing of data

### **✅ Easy to Import/Export**
- Export USYD data to CSV? Just read `usyd-units.ts`
- Import from spreadsheet? Just update one file

### **✅ Version Control Friendly**
- See changes per university in git
- Multiple people can work on different unis without conflicts

### **✅ Scalable**
- Can have thousands of units per university
- Files stay manageable

### **✅ Backward Compatible**
- All existing functions still work
- Components don't need any changes
- `allUnits` array is still available

---

## 🎯 Quick Reference

### **To add a USYD unit:**
→ Edit `lib/data/usyd-units.ts`

### **To add a UOA unit:**
→ Edit `lib/data/uoa-units.ts`

### **To add a UNSW unit:**
→ Edit `lib/data/unsw-units.ts`

### **To see all units:**
→ Check `lib/units-data.ts` (auto-combined)

### **To add a new major:**
→ Add to `allMajorsByDegree` in `lib/units-data.ts`

---

## 🚀 Example Workflow

### **Adding 100 USYD Units:**

1. Open `lib/data/usyd-units.ts`
2. Copy-paste this template 100 times:
```typescript
{ 
  id: 'unit-code-lowercase', 
  code: 'UNIT CODE', 
  name: 'Unit Name', 
  level: 'Undergraduate', 
  faculty: 'Degree | DegreeName', 
  majors: ['Major Name'] 
},
```
3. Fill in the details
4. Save
5. **Done!** All 100 units are now:
   - Searchable
   - Have their own pages
   - Show in listings
   - Update all counts
   - Work in major filters

**No other code changes needed!**

---

## 💡 Pro Tips

### **Tip 1: Use consistent formatting**
Keep the same structure in all university files for easy reading.

### **Tip 2: Keep majors consistent**
Make sure major names match what's in `allMajorsByDegree`.

### **Tip 3: Use lowercase IDs**
Always use lowercase for unit IDs (e.g., 'buss1000', not 'BUSS1000').

### **Tip 4: Update total counts**
The comment at the top of each file shows total units - update it when adding units:
```typescript
// Total USYD units: 2  →  // Total USYD units: 3
```

### **Tip 5: Test after adding**
Visit the unit page to make sure it works:
`/university/usyd/unit/{your-unit-id}`

---

## 🎉 Summary

You now have:
- ✅ Separate files per university (clean organization)
- ✅ USYD has 2 units
- ✅ UOA ready for units
- ✅ UNSW ready for units
- ✅ All pages work for all universities
- ✅ Everything updates automatically when you add units
- ✅ No code changes needed - just edit data files!

**The system is 100% dynamic and ready to scale!** 🚀
