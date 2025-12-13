# 🚀 Quick Reference: Dynamic Pages System

## ✅ What's Working

### For EVERY Unit in Data Files:
- **Detail Page**: `/university/{slug}/unit/{unit-id}`
- **Review Page**: `/university/{slug}/unit/{unit-id}/review`

### Current Data:
- **68+ USYD units** → 136+ pages
- **UOA units** → All have pages
- **UNSW units** → All have pages

---

## 📝 Add a New Unit (Copy-Paste Template)

### 1. Open data file:
```bash
lib/data/usyd-units.ts   # OR uoa-units.ts, unsw-units.ts
```

### 2. Copy this template:
```typescript
{
  id: 'code1234',                    // lowercase, for URL
  code: 'CODE1234',                  // UPPERCASE, for display
  name: 'Unit Name Here',
  university: 'University of Sydney', // or 'University of Auckland', etc.
  universitySlug: 'usyd',            // or 'uoa', 'unsw'
  faculty: 'Faculty Name',           // e.g., 'Faculty of Engineering'
  majors: ['Major 1', 'Major 2'],    // optional
  level: 'Undergraduate'             // or 'Postgraduate'
}
```

### 3. Result:
```
✅ http://localhost:3001/university/usyd/unit/code1234
✅ http://localhost:3001/university/usyd/unit/code1234/review
✅ Appears in all listings
✅ All navigation works
```

**That's it! No code changes needed.**

---

## 🔍 Quick Test

Open these URLs to verify everything works:

### Unit Pages:
- http://localhost:3001/university/usyd/unit/data1001
- http://localhost:3001/university/usyd/unit/math1002
- http://localhost:3001/university/usyd/unit/psyc1001

### Review Pages:
- http://localhost:3001/university/usyd/unit/data1001/review
- http://localhost:3001/university/usyd/unit/math1002/review
- http://localhost:3001/university/usyd/unit/psyc1001/review

All should return **200 OK** ✅

---

## 🎯 Key Features

### Unit Detail Pages Include:
- Unit code, name, faculty
- 10-star rating display
- Good/Bad reviews bar
- 12 component ratings
- Reviews list
- "Other Units" section
- "Write a Review" button

### Review Pages Include:
- 12-component rating system
- Review text area
- Study tips
- Semester/year selection
- Verification options
- Anonymous posting
- Submit button

---

## 📊 System Status

| Component | Status |
|-----------|--------|
| Unit Pages | ✅ Dynamic |
| Review Pages | ✅ Dynamic |
| Compilation | ✅ 0 Errors |
| Server | ✅ Running |
| Tests | ✅ Passing |

---

## 🆘 Troubleshooting

### "Unit Not Found"?
- Check: Is unit in data file?
- Check: Is `id` field lowercase?
- Check: Does `universitySlug` match URL?

### Page not loading?
- Check: Is server running? (`npm run dev`)
- Check: Correct URL format?
- Check: No TypeScript errors?

### Review page blank?
- Check: Unit detail page works first
- Check: Same unit ID in both URLs
- Check: No console errors

---

## 📖 Documentation Files

- `COMPLETE_DYNAMIC_SYSTEM.md` - Full detailed overview
- `DYNAMIC_PAGES_FIX.md` - Unit pages implementation
- `REVIEW_PAGES_DYNAMIC.md` - Review pages implementation
- `QUICK_REFERENCE.md` - This file

---

**Status**: 🟢 **PRODUCTION READY**

**Maintenance**: **ZERO CODE CHANGES NEEDED**

**Just add units to data files and they work instantly!** 🎉
