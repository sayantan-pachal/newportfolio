# SayantanOS Portfolio — Product Requirements Document (PRD)

## 1. Vision & Core Concept

Transform the personal portfolio into an adaptive, dual-shell **Web OS** interface that renders natively to the visitor's device without breaking usability, performance, or SEO:

* **Desktop (`>= 768px`):** Custom dark-mode **Windows 11-inspired** desktop with floating, draggable, resizable multi-window workspaces, a bottom taskbar, Start Menu, and system tray.
* **Mobile (`< 768px`):** Custom **Android-inspired** home screen with a status bar, app grid, bottom dock, full-screen app activities, and a 3-button navigation bar (`Back`, `Home`, `Recents`).
* **Deployment Strategy:** Built in a separate repository/subdomain first so the live portfolio stays uninterrupted until DNS swap.

---

## 2. Core App Ecosystem

All apps consume a single shared data layer (`portfolioData.ts`) and run inside shell-specific wrappers (`WindowFrame` on desktop, `MobileAppScreen` on mobile).

| App ID | Name | Core Functionality |
| :--- | :--- | :--- |
| `about` | **About Me** | Styled as **Windows System Properties** (desktop) / **About Phone** (mobile). Shows B.Tech CSE specs, focus areas, and bio. |
| `resume` | **Resume** | Instant in-OS document viewer with zoom controls and a one-click **Download PDF** button. |
| `github` | **GitHub** | Live GitHub REST API client (with `sessionStorage` caching + static JSON fallback). Displays pinned repos, stars, primary language, and README previews. |
| `projects` | **Projects / Files** | Folder-categorized case studies (`Full-Stack`, `Systems & Low-Level`, `Hackathons`) with architecture notes and live links. |
| `terminal` | **Terminal** | `xterm.js` powered CLI (`PowerShell` chrome on desktop, `Termux` style on mobile) with a virtual file system (`vfs.ts`) and OS-level app launchers (`start resume`, `open github`). |
| `runner` | **Code Runner** | Lightweight scratchpad strictly supporting **5 runtimes**: `C`, `C++`, `Java`, `Python`, `JavaScript`. Includes pre-loaded showcase snippets. |
| `contact` | **Contact / Mail** | Functional message form connected to email/backend API without leaving the OS. |

---

## 3. Terminal & Code Runner Constraints

* **No Linux VM iframe:** Keeps the Windows illusion intact and avoids 30–50MB WASM boot delays.
* **Supported Runtimes (Strict):** `C` (`gcc`), `C++` (`g++`), `Java` (`javac`), `Python` (`python3`), `JavaScript` (`node`).
* **Unsupported Runtime Intercept:** Any attempt to run another language (`.go`, `.rs`, `.php`, `.rb`, `cargo`) returns a crisp OS-style error:

  > `'go' is not recognized as an internal or external runtime. Installed runtimes: gcc, g++, javac, python3, node.`
* **Safety Guardrails:** Max \~100 lines / 3,000 chars per snippet, 3–5s hard execution timeout, and 2s run-button debounce.
* **Execution Routing:**
  * `JavaScript`: Sandboxed client-side Web Worker (0ms network latency).
  * `C`, `C++`, `Java`, `Python`: Proxied through `/api/execute` to a lightweight execution API (Judge0 / Codapi) so API keys stay server-side.

---

## 4. Navigation, Routing & UX Guardrails

* **Zero-Hunt Navigation:** Core apps (`About Me`, `Resume`, `Projects`, `GitHub`, `Terminal`, `Code Runner`) must be pinned directly to the desktop/taskbar and mobile home screen.
* **No Boot Fatigue:** No forced multi-second BIOS animation; load straight to desktop or keep transitions under `600ms` with a skip option.
* **Clean URLs:** Support direct links like `/resume`, `/github`, `/projects/polar-twin`, and `/terminal` via Next.js catch-all routes and `history.pushState` / `replaceState` sync.
* **Android 3-Button Behavior:**
  * **Back:** Pops the active app's internal `routeStack`; returns to home screen only when at root. Syncs with browser `popstate`.
  * **Home:** Minimizes active app (keeps component mounted and state intact).
  * **Recents:** Opens card switcher for all `isOpen === true` apps with swipe-to-close and "Clear all".

---

## 5. SEO, Performance & AI Discoverability

* **Framework:** Next.js (App Router) so initial requests return pre-rendered HTML instead of an empty `<div id="root">`.
* **No Empty First Paint:** Never return `null` while waiting for `window.innerWidth`. Use CSS responsive visibility (`hidden md:block` / `md:hidden`) for first paint.
* **Dynamic OG Previews:** Generate `1200×630` PNG cards per route using `ImageResponse` at `app/api/og/route.tsx`.
* **Structured Data:** Include `Person` and `WebSite` JSON-LD in `RootLayout`, plus `sitemap.xml`, `robots.txt`, and `llms.txt` generated from `portfolioData.ts`.