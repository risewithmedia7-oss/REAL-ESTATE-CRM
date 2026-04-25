# 🎨 Luxury Real Estate Design System
## Estate Luxe Glow - Premium UI & Typography

This design system enforces the premium, minimalist aesthetic shown in the Grandview Realty reference design.

---

## 📐 Typography Hierarchy

### **Headings (Playfair Display - Serif)**

| Level | Size | Weight | Usage |
|-------|------|--------|-------|
| **H1 (Hero)** | 80px | 700 | Main hero titles |
| **H1 (Page)** | 60px | 600-700 | Page titles, major sections |
| **H2** | 44px | 600 | Section headers |
| **H3** | 32px | 600 | Subsection headers |
| **H4** | 24px | 600 | Card titles, module headers |
| **H5** | 20px | 500-600 | Smaller card titles |
| **H6** | 16px | 500 | Mini headers, labels |

### **Body Text (DM Sans - Sans-serif)**

| Type | Size | Weight | Line Height | Usage |
|------|------|--------|-------------|-------|
| **Body Large** | 16px | 400-500 | 1.6 | Main body copy |
| **Body** | 15px | 400 | 1.6 | Standard body text |
| **Body Small** | 14px | 400 | 1.6 | Secondary text |
| **Caption** | 12px | 400-500 | 1.5 | Captions, metadata |
| **Label** | 13px | 500-600 | 1.4 | Form labels, badges |

---

## 🎯 Color Palette

### **Primary Colors**
- **Foreground (Near Black)**: #1A1A1A `hsl(0 0% 10%)`
- **Background (Off-white)**: #F5F3F0 `hsl(42 30% 97%)`
- **White**: #FFFFFF

### **Accent Colors**
- **Gold**: #B8956A `hsl(38 48% 48%)`
- **Gold Light**: #C9A376 (hover states)
- **Muted Gray**: #6B6B6B `hsl(0 0% 42%)`

### **Semantic**
- **Border**: #DCDAD5 `hsl(42 16% 88%)`
- **Input Background**: #F5F3F0
- **Surface**: #FFFFFF
- **Overlay Dark**: rgba(0, 0, 0, 0.42-0.72) (hero gradient)

---

## ✨ Key Design Principles

### 1. **Minimalist Luxury**
- Clean, uncluttered layouts with generous whitespace
- Emphasis on quality over quantity
- Premium imagery as primary visual element
- Subtle, refined animations

### 2. **High Contrast**
- Strong black-on-white or white-on-black contrasts
- Gold accents for CTAs and highlights
- Muted grays for secondary content

### 3. **Typography-First**
- Large, bold headlines that command attention
- Generous letter-spacing for elegance
- Serif fonts for premium feel, sans-serif for clarity

### 4. **Spacious Layouts**
- Minimum 2rem (32px) padding in sections
- 1.5rem+ gaps between component groups
- Breathing room around images

### 5. **Refined Interactions**
- Smooth 300-500ms transitions
- Subtle hover states (scale 1.02-1.05, shadow enhance)
- No jarring animations
- Overlay effects are sophisticated

---

## 🧩 Component Guidelines

### **Hero Section**
```
- Full viewport height (100vh min-height: 700px)
- Large hero image as background
- Sophisticated overlay gradient (0.08 → 0.42 → 0.72 opacity)
- Headline: 80px bold serif in white
- Eyebrow text: 12px uppercase, white 70% opacity
- Search box: White background, 24px border radius, shadow
- Generous vertical spacing (10+ px between elements)
```

### **Navigation**
```
- Fixed header, transparent on homepage
- Logo: 20px serif bold + 10px sans subtitle
- Links: 14px uppercase with tracking (0.05em)
- Hover: Smooth color transition, underline or opacity change
- Mobile: Clean hamburger, full-screen overlay
- Scrolled state: White/frosted glass background with shadow
```

### **Property Cards**
```
- Aspect ratio: 4:3 for images
- Image: Zoom on hover (scale 1.05)
- Price badge: Top-left, white background, bold sans
- Title: 20px serif, semibold
- Location: 14px sans, gray, with icon
- Specs: 12px sans, flex row with icons
- Padding: 20px card padding, 5px title spacing
```

### **Filters & Search**
```
- Filter label: 13px uppercase, tracking
- Options: 14px regular text
- Active state: Bold gold accent, maybe background
- Dropdowns: Clean white background with subtle shadow
- Spacing: 16px between filter groups
```

### **Buttons & CTAs**
```
- Large CTA: 16px + padding (12px 32px)
- Text color: White on black background
- Hover: Subtle scale (1.02), shadow enhance
- Secondary: Gold text on transparent, gold border
- Loading: Spinner animation, disabled opacity
```

### **Footer**
```
- Dark background (#1A1A1A or similar)
- Light text
- Organized columns with clear hierarchy
- Links: 14px, white/75% opacity, hover to gold
```

---

## 🎬 Animation Guidelines

### **Transitions**
- Standard: 300ms ease-out
- Hero elements: 600-800ms staggered
- Hover states: 200-300ms
- Page transitions: 500ms

### **Keyframes**
- Fade-in: 0% opacity, +10-30px translate
- Slide-up: From bottom with fade
- Scale: Subtle 0.95 → 1 or 1 → 1.05

---

## 📦 Spacing System

| Scale | Pixels | Usage |
|-------|--------|-------|
| **xs** | 4px | Tiny gaps, icon spacing |
| **sm** | 8px | Small padding, tight groups |
| **md** | 12px | Default gap between items |
| **lg** | 16px | Padding inside containers |
| **xl** | 24px | Section gaps |
| **2xl** | 32px | Major section padding |
| **3xl** | 48px | Between page sections |

---

## 🖼️ Image Handling

- **Hero**: Full width, 16:9 or similar, subtle dark overlay
- **Property cards**: 4:3 ratio, object-cover, zoom on hover
- **Featured sections**: Full bleed with text overlay
- **All images**: High quality, professional real estate photography
- **Loading**: Skeleton or gradient placeholder

---

## ✅ Implementation Checklist

- [ ] Tailwind config updated with full typography scale
- [ ] index.css refactored with new component classes
- [ ] Navbar polish & consistency
- [ ] Hero section enhanced
- [ ] Property cards refined
- [ ] Featured properties styled
- [ ] Filter UI updated
- [ ] Footer redesigned
- [ ] Buttons & CTAs polished
- [ ] Dark mode variants (if needed)
- [ ] Responsive design refined for mobile
- [ ] Animation library updated
- [ ] Performance optimized (image lazy load, CSS compression)

---

## 🎯 Design References
- **Inspiration**: Grandview Realty luxury real estate website
- **Aesthetic**: Minimalist luxury, high-end editorial
- **Target**: Premium, sophisticated, professional
