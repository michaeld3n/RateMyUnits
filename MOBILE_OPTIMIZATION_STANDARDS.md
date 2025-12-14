# Mobile Optimization Standards - RateMyUnits

## Comprehensive Page Optimization Complete ✅

All pages have been optimized with consistent, ultra-small mobile sizes while maintaining desktop readability.

---

## Standard Size Guidelines

### Top Padding (All Pages)
- Mobile: `pt-16 md:pt-28` or `pt-20 md:pt-28`
- Bottom: `pb-6 md:pb-16` or `pb-6 md:pb-20`
- Side: `px-2 md:px-6`

### Page Headings (H1)
- Mobile: `text-lg` (18px)
- Tablet: `md:text-3xl` or `md:text-4xl`
- Desktop: `lg:text-4xl xl:text-5xl`

### Section Headings (H2)
- Mobile: `text-xs` (12px)
- Desktop: `md:text-lg lg:text-xl xl:text-2xl`

### Body Text
- Mobile: `text-[10px]` (10px)
- Desktop: `md:text-sm lg:text-base`
- Line height: `leading-tight md:leading-normal`

### Small Text / Labels
- Mobile: `text-[8px]` or `text-[9px]`
- Desktop: `md:text-xs md:text-sm`

### Card Padding
- Mobile: `p-2` or `p-2.5`
- Tablet: `md:p-4` or `md:p-6`
- Desktop: `lg:p-8`

### Spacing
- Margins: `mb-1 md:mb-2`, `mb-2 md:mb-4`, `mb-3 md:mb-6`
- Gaps: `gap-1 md:gap-2`, `gap-1.5 md:gap-4`, `gap-2 md:gap-6`
- Space-y: `space-y-1.5 md:space-y-4`, `space-y-2 md:space-y-8`

### Buttons
- Padding: `px-2 md:px-5 py-1 md:py-2.5`
- Text: `text-[9px] md:text-sm`

### Icons/Emojis
- Mobile: `text-base` (16px)
- Desktop: `md:text-2xl lg:text-3xl`

---

## Optimized Pages (All ✅)

### Core Pages
1. ✅ **Home** (`app/page.tsx`)
   - SiteStats component with 2-column cards
   - "Want to Help Us Grow" - `text-base md:text-3xl`
   
2. ✅ **Header** (`components/Header.tsx`)
   - Mobile logo: `text-sm`
   - Desktop logo: `text-xl md:text-2xl`
   - Icons: `w-3.5 h-3.5` mobile, `w-4 h-4 md:w-5 md:h-5` desktop
   - Height: `py-2 md:py-3` (reduced)

3. ✅ **Footer** (`components/Footer.tsx`)
   - Height reduced 50%: `py-3 md:py-8`
   - All text ultra-small: `text-[9px]`, `text-[10px]` on mobile
   - Instagram centered

### Information Pages
4. ✅ **About** (`app/about/page.tsx`)
   - Title: `text-lg md:text-4xl`
   - Padding: `p-2.5 md:p-6`
   - Spacing: `mb-2 md:mb-4`, `space-y-3 md:space-y-8`

5. ✅ **FAQ** (`app/faq/page.tsx`)
   - Questions: `text-[10px] md:text-base`
   - Answers: `text-[10px] md:text-sm`
   - Padding: `p-2.5 md:p-6`

6. ✅ **Guidelines** (`app/guidelines/page.tsx`)
   - Headings: `text-xs md:text-xl`
   - Text: `text-[9px] md:text-sm`
   - Padding: `p-2.5 md:p-6`

7. ✅ **How We Score** (`app/how-we-score/page.tsx`)
   - Headings: `text-xs md:text-lg`
   - Text: `text-[10px] md:text-sm`
   - Lists: ultra-compact spacing

8. ✅ **Privacy** (`app/privacy/page.tsx`)
   - Title: `text-lg md:text-3xl`
   - Content: `text-[10px] md:text-sm`
   - Spacing: `space-y-2 md:space-y-8`

9. ✅ **Terms** (`app/terms/page.tsx`)
   - Title: `text-lg md:text-3xl`
   - Content: `text-[10px] md:text-sm`
   - Lists: `space-y-0.5 md:space-y-2`

### Action Pages
10. ✅ **Contact** (`app/contact/page.tsx`)
    - Title: `text-lg md:text-4xl`
    - Form labels: `text-[9px] md:text-sm`
    - Inputs: `text-[10px] md:text-sm`, `px-2 md:px-4`

11. ✅ **Announcements** (`app/announcements/page.tsx`)
    - Cards: `p-2.5 md:p-6`
    - Titles: `text-xs md:text-lg`
    - Badges: `text-[8px] md:text-xs`

12. ✅ **Work With Us** (`app/work-with-us/page.tsx`)
    - Title: `text-lg md:text-4xl`
    - Icons: `text-base md:text-3xl`
    - Content: `text-[10px] md:text-base`

### Data Pages
13. ✅ **Search** (`app/search/page.tsx`)
    - Header: `text-base md:text-3xl`
    - Input: `text-xs md:text-lg`, `px-3 md:px-6`

14. ✅ **Statistics** (`app/statistics/page.tsx`)
    - Header: `text-lg md:text-3xl`
    - Stats cards: `p-2.5 md:p-6`
    - Mobile cards: `text-xs` titles, `text-[8px]` labels

15. ✅ **Regions** (`app/regions/page.tsx`)
    - Top padding: `pt-20 md:pt-28`

16. ✅ **Universities** (`app/universities/page.tsx`)
    - Card grid optimized
    - 2-per-row on mobile

17. ✅ **University Detail** (`app/university/[university]/page.tsx`)
    - Header: `h-28 md:h-48`
    - Statistics: 4-per-row on large screens, 2 on mobile
    - Degree stats: `text-[7px]`, `text-[9px]`

18. ✅ **Degree Page** (`app/university/[university]/degree/[degree]/page.tsx`)
    - Majors section ultra-compressed
    - Unit cards: 2-per-row mobile

19. ✅ **Review Submitted** (`app/review-submitted/page.tsx`)
    - Icon: `w-12 h-12 md:w-20 md:h-20`
    - Padding: `p-4 md:p-10`

### Components
20. ✅ **UnitCard** (`components/UnitCard.tsx`)
    - Mobile shows only overall rating
    - Text: `text-xs`, `text-[10px]`, `text-[8px]`
    - 2-per-row layout

21. ✅ **Maps** (`components/WorldMap.tsx`, `components/InteractiveWorldMap.tsx`)
    - Legend: `text-[8px] md:text-sm`
    - Position: `bottom-2 left-2`
    - Boxes: `w-2 h-2 md:w-4 md:h-4`

---

## Consistent Patterns Applied

### Mobile-First Philosophy
- Everything starts ultra-small on mobile
- Progressive enhancement for larger screens
- No horizontal scrolling
- Touch-friendly targets

### Text Size Scale (Mobile)
- `text-[7px]` - Ultra-micro labels
- `text-[8px]` - Tiny secondary text
- `text-[9px]` - Small labels
- `text-[10px]` - Standard body text
- `text-xs` (12px) - Headings/emphasis
- `text-sm` (14px) - Large headings
- `text-base` (16px) - Main page titles
- `text-lg` (18px) - Hero titles

### Spacing Scale (Mobile)
- `p-1.5` - Minimal padding
- `p-2` - Compact padding
- `p-2.5` - Standard padding
- `gap-1`, `gap-1.5`, `gap-2` - Tight gaps
- `mb-1`, `mb-1.5`, `mb-2` - Compact margins

### Grid Patterns
- 2 columns for cards: `grid-cols-2`
- 2 then 4 for stats: `grid-cols-2 lg:grid-cols-4`
- 2 then 2 for units: `grid-cols-2 md:grid-cols-2`

---

## Browser Testing Recommended
- Mobile: iPhone SE (375px), iPhone 12 (390px), iPhone 14 Pro (393px)
- Tablet: iPad (768px), iPad Pro (1024px)
- Desktop: Standard (1280px+)

---

## Future Maintenance
When adding new pages:
1. Use `text-lg md:text-3xl` for page titles
2. Use `text-[10px] md:text-sm` for body text
3. Use `p-2.5 md:p-6` for cards
4. Use `space-y-2 md:space-y-6` for sections
5. Use `leading-tight md:leading-normal` for readability

---

**Last Updated:** December 14, 2025
**Total Pages Optimized:** 20+
**Reduction:** ~50-60% smaller on mobile while maintaining readability
