# SayantanOS — Color Grading & UI Design System

## 1. Visual Direction

**Theme:** Deep Midnight Acrylic / Fluent Dark (inspired by Windows 11 Dark Mode with cyan/electric-blue accents matching the wallpaper aura, paired with Material You dark surfaces on Android).

---

## 2. Color Palette & CSS Tokens

```css
:root {
  /* Base Wallpaper & Canvas */
  --bg-obsidian: #07111f;
  --bg-deep-navy: #0d2137;

  /* Acrylic / Glass Surfaces (Desktop Windows & Taskbar) */
  --surface-window: rgba(15, 23, 42, 0.72);
  --surface-window-active: rgba(15, 23, 42, 0.84);
  --surface-taskbar: rgba(10, 15, 28, 0.78);
  --surface-sidebar: rgba(8, 13, 25, 0.65);

  /* Mobile Material Dark Surfaces (Android) */
  --surface-android-bg: #0b1120;
  --surface-android-card: #131c31;
  --surface-android-nav: rgba(7, 11, 20, 0.92);

  /* Borders & Specular Highlights */
  --border-subtle: rgba(148, 163, 184, 0.14);
  --border-active: rgba(56, 189, 248, 0.35);
  --highlight-top: rgba(255, 255, 255, 0.08);

  /* Brand & Accent Grading */
  --accent-cyan: #22d3ee;       /* Primary active states, terminal prompt, links */
  --accent-sky: #38bdf8;        /* Window focus rings, taskbar active pill */
  --accent-indigo: #6366f1;     /* Secondary gradients, folder/badge accents */
  --accent-emerald: #10b981;    /* Run button, online/success status */
  --accent-amber: #f59e0b;      /* Stars, warnings, C++/Java tags */
  --accent-rose: #f43f5e;       /* Close button hover, stderr, unsupported errors */

  /* Typography Colors */
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
}
```

---

## 3. Elevation, Blur & Borders

* **Performance Rule:** Apply `backdrop-filter: blur()` only on active window chrome, the taskbar, and the Start Menu—avoid nesting multiple blurred layers to protect frame rates on mid-range devices.
* **Window Frame:** `backdrop-filter: blur(18px) saturate(140%)`, `1px solid var(--border-subtle)`, top inner highlight `inset 0 1px 0 var(--highlight-top)`, `border-radius: 12px`.
* **Active Window Shadow:** `0 24px 60px rgba(0, 0, 0, 0.55), 0 0 0 1px var(--border-active)`.
* **Taskbar / Dock:** `backdrop-filter: blur(22px)`, height `48px`, floating active indicator pill (`16px × 3px`, `var(--accent-sky)`).
* **Android Cards:** `border-radius: 20px`, crisp `1px solid var(--border-subtle)` without heavy drop shadows.

---

## 4. Typography

* **UI Sans (`--font-sans`):** `Inter` or `Segoe UI Variable` fallback stack (`system-ui, sans-serif`).
* **Code & Terminal Mono (`--font-mono`):** `JetBrains Mono` or `Cascadia Code` with ligatures enabled for `xterm.js` and the Code Runner.
* **Scale:**
  * Window Titlebar / Android App Bar: `13px`–`15px` Medium
  * Body Copy: `14px` Regular (`line-height: 1.6`)
  * Desktop Icon Labels: `12px` Medium with subtle dark text-shadow for wallpaper contrast
  * Terminal / Editor: `13px` Mono (`line-height: 1.5`)

---

## 5. Layout & Responsive Breakpoints

* **Windows Shell:** `>= 768px` (`md:` and up)
  * Desktop Icon Grid: Left-pinned vertical column (`width: 88px`, gap `12px`).
  * Default Window Size: `820px × 520px` centered with staggered cascade offset (`+28px` X/Y per newly opened window).
  * Taskbar Height: `48px` (bottom).
* **Android Shell:** `< 768px` (below `md:`)
  * Status Bar Height: `28px` (time, signal, battery).
  * Bottom 3-Button Nav Height: `52px` (`Back` triangle, `Home` circle, `Recents` square).
  * Home Screen Grid: 4-column icon layout + 4-icon pinned bottom dock.

---

## 6. Motion Guidelines

* **Window Open / Restore:** Scale `0.94 -> 1` + Opacity `0 -> 1`, duration `180ms`, `cubic-bezier(0.16, 1, 0.3, 1)`.
* **Window Minimize:** Scale `1 -> 0.85` + translate toward taskbar, `160ms`.
* **Android Activity Launch:** Slide up `translateY(24px) -> 0` + Opacity `0 -> 1`, `200ms`.
* **Reduced Motion:** Always respect `@media (prefers-reduced-motion: reduce)`.