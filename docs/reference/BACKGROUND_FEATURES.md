# 🖼️ Background Features Update

## ✨ What's New

### 1. Background Slideshow on Unit Pages
Unit pages now have the same beautiful background slideshow as the home page and university pages!

**Features:**
- 🎨 **17 University images** cycling every 10 seconds
- 🔄 **Smooth transitions** between images
- 🌓 **Theme-aware overlay** (darker in dark mode, lighter in light mode)
- 📱 **Fully responsive** on all devices

### 2. Background Toggle in Settings
New toggle switch in the settings dropdown to turn backgrounds on/off!

**How to use:**
1. Click the ⚙️ Settings icon in the header
2. Click the "Backgrounds" toggle
3. Backgrounds will show/hide instantly across all pages

## 📍 Where Backgrounds Appear

### ✅ With Backgrounds:
- 🏠 **Home Page** (Hero section)
- 🏛️ **University Pages** (e.g., `/university/usyd`)
- 📚 **Unit Pages** (e.g., `/university/usyd/unit/buss1000`) **← NEW!**

### Settings Control:
- Toggle ON: All pages show cycling backgrounds
- Toggle OFF: All pages show solid gradient backgrounds

## 🎯 Implementation Details

### Unit Page Background
```tsx
{backgroundEnabled && (
  <div className="absolute inset-0 z-0">
    {backgroundImages.map((imageUrl, index) => (
      <div
        key={index}
        className={`absolute inset-0 bg-cover bg-center 
          transition-opacity duration-1000 
          ${index === currentImageIndex ? 'opacity-100' : 'opacity-0'}`}
        style={{
          backgroundImage: `url(${imageUrl})`,
          transform: 'scale(1.1)'
        }}
      ></div>
    ))}
    {/* Overlay for readability */}
    <div className="absolute inset-0 
      ${theme === 'dark' ? 'bg-black/50' : 'bg-white/50'}">
    </div>
  </div>
)}
```

### Settings Toggle
```tsx
{/* Background Toggle Button */}
<button onClick={toggleBackground}>
  <svg><!-- Image icon --></svg>
  <span>Backgrounds</span>
  <div className="toggle-switch">
    <!-- ON/OFF indicator -->
  </div>
</button>
```

## 🎨 Visual Design

### Overlay Opacity:
- **Light Mode**: 50% white overlay for contrast
- **Dark Mode**: 50% black overlay for better readability

### Background Scale:
- Images scaled to 110% to prevent edges showing during transitions
- Smooth cross-fade between images

### Settings Dropdown:
```
┌─────────────────────────────┐
│ Settings                     │
├─────────────────────────────┤
│ ☀️ Theme         [●─────]   │
│ 🖼️ Backgrounds   [─────●]   │
└─────────────────────────────┘
```

## 🔧 Technical Details

### Background Context
- Shared across all pages via `BackgroundContext`
- Global state management
- Automatic cycling every 10 seconds
- Random initial image selection

### Z-Index Layers:
1. **z-0**: Background images
2. **z-10**: Content (cards, text, etc.)
3. **z-[99999]**: Header settings dropdown

### Performance:
- Images preloaded in public folder
- CSS transitions for smooth fading
- Only one image visible at a time (others hidden)

## 📱 Responsive Behavior

### Desktop:
- Full slideshow visible
- Smooth transitions
- Header with settings dropdown

### Mobile:
- Background adapts to screen size
- Overlay ensures text readability
- Touch-friendly toggle controls

## 🎭 Theme Integration

### Light Mode:
- White overlay (50% opacity)
- Clean, bright appearance
- Blue accents for toggles

### Dark Mode:
- Black overlay (50% opacity)
- Dramatic, cinematic look
- Slate colors for toggles

## 🚀 User Experience

### Enabled (Default):
```
User visits page → Random background image loads → 
Every 10s: New image fades in → Continuous cycle
```

### Disabled:
```
User toggles OFF → Backgrounds hidden → 
Solid gradient shown instead → 
Faster loading, simpler look
```

## 📋 Files Modified

### 1. `/app/university/[university]/unit/[unit]/page.tsx`
- ✅ Added `useBackground` hook
- ✅ Added background slideshow HTML
- ✅ Added conditional rendering based on `backgroundEnabled`
- ✅ Wrapped content in relative z-10 div

### 2. `/components/Header.tsx`
- ✅ Already importing `useBackground`
- ✅ Added "Backgrounds" toggle button
- ✅ Added image icon (SVG)
- ✅ Added toggle switch with ON/OFF states

### 3. `/contexts/BackgroundContext.tsx`
- ✅ Already had `backgroundEnabled` state
- ✅ Already had `toggleBackground` function
- ✅ Already providing 17 background images

## 🎯 Benefits

### For Users:
- 🎨 **Beautiful visuals** enhance browsing experience
- ⚡ **Performance control** via toggle
- 🌓 **Theme consistency** across all pages
- 📱 **Mobile-friendly** on all devices

### For Development:
- 🔄 **Reusable context** shared across pages
- 🎯 **Simple toggle** one line of code
- 🛠️ **Easy maintenance** centralized image management
- 📦 **Local storage** for fast loading

## 🧪 Testing

### To Test:
1. **Visit unit page**: http://localhost:3001/university/usyd/unit/buss1000
2. **Check background**: Should see cycling images
3. **Open settings**: Click ⚙️ icon
4. **Toggle backgrounds**: Click switch
5. **Verify change**: Background should hide/show instantly
6. **Test theme**: Switch between light/dark mode
7. **Check overlay**: Verify overlay adapts to theme

### Expected Behavior:
- ✅ Background cycles every 10 seconds
- ✅ Toggle switches between ON/OFF
- ✅ State persists across page navigation
- ✅ Overlay changes with theme
- ✅ Content remains readable
- ✅ No performance issues

## 💡 Tips

### Best Viewing:
- Turn ON backgrounds for visual appeal
- Use dark mode for dramatic effect
- Great for showcasing to users

### Performance Mode:
- Turn OFF backgrounds for faster loading
- Better for slower connections
- Reduces data usage

### Customization:
- Change overlay opacity in code
- Adjust cycle timing (currently 10s)
- Add/remove images from array

## 🎉 Result

Your unit pages now have:
- ✨ Beautiful background slideshows
- 🎛️ User control via settings toggle
- 🌓 Theme integration
- 📱 Mobile optimization
- ⚡ Performance options

Enjoy the enhanced visual experience! 🚀
