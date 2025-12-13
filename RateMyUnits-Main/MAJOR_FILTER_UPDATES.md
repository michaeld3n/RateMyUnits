# Major Filter UI Updates

## ✅ Completed Changes

### 1. **Removed "All Majors" Button** ✅
**Before:**
- Had an "All Majors" button that showed all units
- Required clicking to see all units

**After:**
- No "All Majors" button
- By default, shows ALL units (no filtering)
- Only filters when you click on specific majors

---

### 2. **New Teal Color Scheme** ✅

**Default State (Unselected):**
- Light mode: Teal green background (`bg-teal-100 text-teal-800`)
- Dark mode: Dark teal background (`bg-teal-800 text-teal-200`)
- Hover effect: Slightly darker teal

**Selected State:**
- Light & Dark mode: Blue background (`bg-blue-600 text-white`)
- Clear visual distinction when a major is selected

**Cursor:**
- All major buttons now have `cursor-pointer` class
- Hover state shows pointer cursor

---

### 3. **Show More/Show Less Feature** ✅

**Initial Display:**
- Shows only **2 rows** of majors (approximately 12 majors)
- Calculated dynamically: `6 majors per row × 2 rows = 12 majors`

**Show More Button:**
- Appears when there are more than 12 majors
- Shows count: "▼ Show More (X more)"
- Example for Commerce: "▼ Show More (0 more)" (since only 11 majors)
- Example for Science: "▼ Show More (16 more)" (since 28 majors total)

**Show Less Button:**
- Appears after clicking "Show More"
- Text: "▲ Show Less"
- Collapses back to 2 rows

**Button Styling:**
- Gray background, matches theme
- Centered below the major buttons
- Smooth hover transition

---

### 4. **Multi-Select Functionality** ✅

**New Behavior:**
- Can select **multiple majors** at once
- Clicking a major toggles it on/off
- Units are shown if they belong to ANY selected major (OR logic)

**Filter Header:**
- Shows: "Filter by Major" when nothing selected
- Shows: "Filter by Major (X selected)" when majors are selected

**Clear Filters:**
- "Clear All Filters" button appears when majors are selected
- Red color to indicate clearing action
- Resets all selected majors

---

## 🎨 Visual Examples

### Commerce Degree (11 majors - shows all in 2 rows):
```
Filter by Major

[Accounting (0)]  [Business Analytics (0)]  [Business Information Systems (0)]
[Business Law (0)]  [Commerce Core (1)]  [Economics (0)]  [Finance (0)]
[Industrial Relations & HR (0)]  [International Business (0)]
[Management (0)]  [Marketing (0)]

(No "Show More" button since all fit in 2 rows)
```

### Science Degree (28 majors - shows 12 initially):
```
Filter by Major

[Anatomy & Histology (0)]  [Animal & Veterinary Bioscience (0)]
[Biochemistry & Molecular Biology (0)]  [Biology (0)]
[Cell & Developmental Biology (0)]  [Chemistry (0)]
[Computer Science (0)]  [Data Science (0)]
[Environmental Studies (0)]  [Financial Mathematics (0)]
[Genetics & Genomics (0)]  [Geography (0)]

[▼ Show More (16 more)]
```

### After Selecting Majors:
```
Filter by Major (2 selected)

[Accounting (0)]  [Business Analytics (0)]  [Business Information Systems (0)]
[Business Law (0)]  [Commerce Core (1)]  [Economics (0)]  [Finance (0)]
            ^^^BLUE^^^                  ^^^BLUE^^^
            (selected)                  (selected)

[Clear All Filters]
   ^^^RED^^^
```

---

## 🎯 Color Scheme

### Unselected Majors:
**Light Mode:**
- Background: `bg-teal-100` (light teal)
- Text: `text-teal-800` (dark teal)
- Hover: `bg-teal-200` (slightly darker teal)

**Dark Mode:**
- Background: `bg-teal-800` (dark teal)
- Text: `text-teal-200` (light teal)
- Hover: `bg-teal-700` (slightly lighter teal)

### Selected Majors:
**Both Modes:**
- Background: `bg-blue-600` (blue)
- Text: `text-white` (white)

### Show More/Less Button:
**Light Mode:**
- Background: `bg-gray-100`
- Text: `text-gray-700`
- Hover: `bg-gray-200`

**Dark Mode:**
- Background: `bg-slate-800`
- Text: `text-gray-300`
- Hover: `bg-slate-700`

### Clear Filters Button:
**Light Mode:**
- Background: `bg-red-100`
- Text: `text-red-800`
- Hover: `bg-red-200`

**Dark Mode:**
- Background: `bg-red-900`
- Text: `text-red-200`
- Hover: `bg-red-800`

---

## 🔧 Technical Implementation

### State Management:
```typescript
const [selectedMajors, setSelectedMajors] = useState<string[]>([]);
const [showAllMajors, setShowAllMajors] = useState(false);
```

### Toggle Function:
```typescript
const toggleMajor = (major: string) => {
  setSelectedMajors(prev => 
    prev.includes(major) 
      ? prev.filter(m => m !== major)  // Remove if already selected
      : [...prev, major]                // Add if not selected
  );
};
```

### Filtering Logic:
```typescript
// Only filter if majors are selected, otherwise show all
if (selectedMajors.length > 0) {
  filtered = filtered.filter(unit => 
    unit.majors && unit.majors.some(major => selectedMajors.includes(major))
  );
}
```

### Display Logic:
```typescript
const majorsPerRow = 6;
const rowsToShow = 2;
const initialMajorsCount = majorsPerRow * rowsToShow; // = 12
const displayedMajors = showAllMajors 
  ? availableMajors 
  : availableMajors.slice(0, initialMajorsCount);
```

---

## ✨ User Experience Benefits

✅ **Less Clutter** - Only 2 rows visible initially
✅ **Clear Visual State** - Teal = unselected, Blue = selected
✅ **Multi-Filter** - Can combine multiple majors
✅ **Pointer Cursor** - Clear indication of clickable items
✅ **Easy Reset** - Clear all filters with one click
✅ **Expandable** - Show more majors when needed
✅ **No Default Filter** - Shows all units by default

---

## 📊 Examples by Degree

| Degree | Total Majors | Initial Display | Show More? |
|--------|--------------|-----------------|------------|
| Commerce | 11 | All 11 | No |
| Science | 28 | First 12 | Yes (+16) |
| Engineering | 12 | All 12 | No |
| Arts & Social Sciences | 40 | First 12 | Yes (+28) |
| Law | 16 | First 12 | Yes (+4) |
| Medicine/Health | 21 | First 12 | Yes (+9) |
| Architecture | 8 | All 8 | No |
| Design | 7 | All 7 | No |
| Music | 8 | All 8 | No |
| Education | 10 | All 10 | No |

---

## 🚀 Testing

Visit any degree page to see the new filter:
- http://localhost:3001/university/usyd/degree/commerce (11 majors, all visible)
- http://localhost:3001/university/usyd/degree/science (28 majors, 12 visible + show more)
- http://localhost:3001/university/usyd/degree/arts-social-sciences (40 majors, 12 visible + show more)

Try:
1. ✅ Click a major - turns blue
2. ✅ Click another - both blue
3. ✅ Click "Show More" - see all majors
4. ✅ Click "Show Less" - back to 2 rows
5. ✅ Click "Clear All Filters" - deselect all
6. ✅ Hover over majors - see pointer cursor and color change

All working perfectly! 🎉
