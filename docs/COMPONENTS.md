# RateMyUnits — Components Reference

A description of every component in `components/`.

---

## Layout / Navigation

### `Header.tsx`
Site navigation bar. Includes logo, nav links (Home, Universities, Search, About), and mobile hamburger menu. Reads `ThemeContext` for dark/light mode toggle.

### `Footer.tsx`
Site footer. Contains nav links, social links, legal links (Privacy, Terms), and copyright.

---

## Page Content Components

### `Hero.tsx`
Homepage hero section. Displays site tagline, search prompt, and animated background. Includes `LogoAnimation` and `RotatingText`.

### `IntroSection.tsx`
Homepage intro section below the hero. Explains the platform's purpose in brief copy and highlights key stats.

### `SiteStats.tsx`
Displays platform-wide statistics: total reviews, units covered, universities, and average rating. Fetches from Supabase on mount. Uses `CountUp` for animated numbers.

### `About.tsx`
About page content component. Describes the team and mission.

### `FAQ.tsx`
Accordion-style FAQ. Questions and answers are hardcoded. Uses Motion for expand/collapse animation.

### `GuidelinesBanner.tsx`
Sticky banner shown on the review submission page reminding users to follow review guidelines.

---

## Unit / University Display

### `UnitCard.tsx`
Card component used in unit listings (degree pages, search results). Shows unit code, name, star rating, and review count. Accepts a `unit` prop of type `Unit` plus optional review stats.

**Key prop:** `unit.displayCode ?? unit.code` is used for display to handle `-UWA` suffixed codes.

### `UniversityCard.tsx`
Card component for the universities directory. Shows university name, location, and overview stats.

### `StarRating.tsx`
Reusable star rating display. Supports fractional ratings (e.g. 3.7 → 3 full stars + partial star). Uses CSS gradient clip for partial fill. Accepts `rating` (0–5) and optional `size`.

---

## Interactive / Map

### `InteractiveWorldMap.tsx`
Leaflet-based interactive world map. Countries are highlighted on hover; clicking Australia or New Zealand navigates to the respective region page. Used on the homepage and region pages.

### `WorldMap.tsx`
Simpler, non-interactive world map variant.

---

## Analytics & Monetisation

### `GoogleAnalytics.tsx`
Loads the GA4 `gtag.js` script unconditionally. Uses `NEXT_PUBLIC_GA_MEASUREMENT_ID` env var. No consent gate — fires for all visitors.

### `Analytics.tsx`
Internal analytics component. Tracks custom events (page views, interactions) and posts to `/api/analytics` for Supabase storage.

### `SimpleAnalytics.tsx`
Loads the Simple Analytics script (cookie-free, privacy-first analytics fallback).

### `GoogleAdSense.tsx`
Loads the Google AdSense script tag. Requires `ca-pub-5441503750649492`.

### `AdUnit.tsx`
Individual ad slot wrapper component. Renders a `<ins class="adsbygoogle" ...>` block for a specific ad slot ID. Used in page layouts where ads are displayed.

### `CookieConsent.tsx`
Cookie consent banner. **Currently commented out in `app/layout.tsx`.** Would present an accept/reject choice and update GA consent mode. Not active — GA fires unconditionally.

---

## Visual Effects / Animation

### `LogoAnimation.tsx`
Animated site logo using Three.js/WebGL. Displayed in the hero section.

### `Galaxy.jsx` / `Galaxy.css`
Full-screen WebGL galaxy particle background using OGL. Rendered behind page content when enabled. Controlled by `BackgroundContext`.

### `GridDistortion.tsx` / `GridDistortion.css`
WebGL grid distortion shader effect. Used as a decorative background on specific pages.

### `Carousel.tsx` / `Carousel.jsx` / `Carousel.css`
Image or content carousel with swipe/click navigation.

### `CardSwap.tsx` / `CardSwap.css`
Animated card swap effect — cards visually cycle/swap on interaction.

### `DecryptedText.tsx` / `DecryptedText.jsx`
Text animation that "decrypts" characters from random to final text. Uses GSAP or requestAnimationFrame.

### `RotatingText.tsx` / `RotatingText.jsx` / `RotatingText.css` / `RotatingText.d.ts`
Cycling text animation — rotates through a list of words/phrases.

### `CountUp.tsx` / `CountUp.jsx`
Animated number counter that counts up from 0 to a target value. Used in `SiteStats`.

---

## Notification

### `MobileNotification.tsx`
Notification banner shown specifically on mobile viewports. Used to surface mobile-specific messages or prompts.
