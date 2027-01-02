"use client";

export type SettingsNavIconId =
  | "home"
  | "system"
  | "personalization"
  | "apps"
  | "accounts"
  | "time"
  | "accessibility"
  | "privacy"
  | "update"
  | "network"
  | "cloud"
  | "outline-wallpaper"
  | "outline-palette"
  | "outline-clock"
  | "outline-moon"
  | "outline-blur"
  | "outline-motion"
  | "outline-grid"
  | "win-brand";

export function SettingsNavIcon({
  id,
  className = "h-[18px] w-[18px]",
}: {
  id: SettingsNavIconId;
  className?: string;
}) {
  switch (id) {
    /* Colorful Windows 11 sidebar icons matching real OS artwork */
    case "home":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path d="M5 10.8V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-8.2L12 5z" fill="#e2e8f0" />
          <path d="M9.8 20.5v-5.2a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v5.2z" fill="#38bdf8" />
          <path
            d="M3 11.4 12 4l9 7.4"
            fill="none"
            stroke="#f06f47"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="16.2" y="5" width="2.2" height="3.8" rx="0.4" fill="#d95c38" />
        </svg>
      );

    case "system":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="12.5" rx="2" fill="#94a3b8" />
          <rect x="4.3" y="5.8" width="15.4" height="9.9" rx="1" fill="#0ea5e9" />
          <path d="M4.3 15.7c3-4 6.5-5.6 15.4-1.8v1.8z" fill="#38bdf8" fillOpacity="0.6" />
          <path d="M1.8 18.2h20.4a.8.8 0 0 1-.8 1.2H2.6a.8.8 0 0 1-.8-1.2z" fill="#cbd5e1" />
        </svg>
      );

    case "personalization":
      /* Angled Windows 11 paintbrush */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path d="M18.6 3.2c1.2-.2 2.4 1 2.2 2.2l-7.1 7.6-2.7-2.7z" fill="#f59e0b" />
          <path d="M11 10.3 13.7 13l-2.1 2.2-2.7-2.7z" fill="#cbd5e1" />
          <path
            d="M8.9 12.5c-2.8.2-4.7 2-4.9 4.5-.2 1.2-.8 2.2-1.8 2.9 2.3.5 5.2.3 7.2-1.6 1.3-1.2 2-2.5 2.2-3.1z"
            fill="#38bdf8"
          />
          <path
            d="M5.5 16.5c.3-1.2 1.3-2 2.6-2.1l1.2 1.2c-.5 1.3-1.7 2.2-3.3 2.5.1-.5-.2-.9-.5-1.6z"
            fill="#7dd3fc"
            fillOpacity="0.7"
          />
        </svg>
      );

    case "apps":
      /* Windows 11 Apps stacked grid with tilted cyan tile */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="3" y="4.5" width="7" height="7" rx="1.4" fill="#94a3b8" />
          <rect x="3" y="13.2" width="7" height="7" rx="1.4" fill="#64748b" />
          <rect x="11.7" y="13.2" width="7" height="7" rx="1.4" fill="#38bdf8" />
          <rect
            x="12.2"
            y="3.6"
            width="7"
            height="7"
            rx="1.4"
            fill="#4cc2ff"
            transform="rotate(14 15.7 7.1)"
          />
        </svg>
      );

    case "accounts":
      /* Teal-emerald Windows 11 account silhouette */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="12" cy="7.8" r="4.1" fill="#2dd4bf" />
          <path
            d="M4.2 19.8c0-3.8 3.5-6.2 7.8-6.2s7.8 2.4 7.8 6.2a1 1 0 0 1-1 1H5.2a1 1 0 0 1-1-1z"
            fill="#14b8a6"
          />
        </svg>
      );

    case "time":
      /* Half blue globe + overlapping white clock dial */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="10.2" cy="10.6" r="7.2" fill="#0ea5e9" />
          <path
            d="M10.2 3.4c-1.8 1.9-2.8 4.5-2.8 7.2s1 5.3 2.8 7.2M3.2 10.6h14"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.2"
          />
          <circle cx="15.8" cy="15.8" r="5.5" fill="#f1f5f9" stroke="#334155" strokeWidth="1" />
          <path
            d="M15.8 12.8v3.1l2.2 1.4"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "accessibility":
      /* Sky-blue Windows 11 accessibility figure */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="12" cy="5.4" r="2.2" fill="#38bdf8" />
          <path
            d="M4.8 9.2h14.4M12 9.4v5.2M12 14.6l-3.4 6M12 14.6l3.4 6"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "privacy":
      /* Two-tone metallic silver-white shield */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M12 2.8 4.6 5.9v5.9c0 4.8 3.2 8.7 7.4 10 4.2-1.3 7.4-5.2 7.4-10V5.9z"
            fill="#94a3b8"
          />
          <path
            d="M12 2.8 4.6 5.9v5.9c0 4.8 3.2 8.7 7.4 10z"
            fill="#e2e8f0"
          />
        </svg>
      );

    case "update":
      /* Twin curved cyan-blue circular sync arrows */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M5.2 10.6A7.2 7.2 0 0 1 17.8 6.4"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <polyline
            points="17.8 3.2 18.2 6.8 14.6 6.8"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.8 13.4A7.2 7.2 0 0 1 6.2 17.6"
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <polyline
            points="6.2 20.8 5.8 17.2 9.4 17.2"
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "network":
      /* Clean outline blue monitor/ethernet indicator */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect
            x="3"
            y="4.5"
            width="18"
            height="12.5"
            rx="2"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.7"
          />
          <line x1="8.5" y1="20" x2="15.5" y2="20" stroke="#38bdf8" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="12" y1="17" x2="12" y2="20" stroke="#38bdf8" strokeWidth="1.7" />
        </svg>
      );

    case "cloud":
      /* Layered blue Windows 11 cloud storage icon */
      return (
        <svg viewBox="0 0 28 22" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M6.8 19.2h14.4a5 5 0 0 0 .9-9.9A7.1 7.1 0 0 0 8.5 7.4a5.9 5.9 0 0 0-1.7 11.8z"
            fill="#0284c7"
          />
          <path
            d="M6.8 19.2h10.4a4.5 4.5 0 0 0-2.6-8.2 5.6 5.6 0 0 0-7.8 8.2z"
            fill="#38bdf8"
          />
          <path
            d="M14.2 19.2h7a5 5 0 0 0 .9-9.9 5.6 5.6 0 0 0-7.9 9.9z"
            fill="#7dd3fc"
            fillOpacity="0.45"
          />
        </svg>
      );

    case "win-brand":
      /* Crisp 4-pane brand mark matching Spotlight top icon */
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="2" y="2" width="9.2" height="9.2" rx="1" fill="#f25022" />
          <rect x="12.8" y="2" width="9.2" height="9.2" rx="1" fill="#7fba00" />
          <rect x="2" y="12.8" width="9.2" height="9.2" rx="1" fill="#00a4ef" />
          <rect x="12.8" y="12.8" width="9.2" height="9.2" rx="1" fill="#ffb900" />
        </svg>
      );

    /* Crisp thin monochrome outline icons for Home bento rows */
    case "outline-wallpaper":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="15" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.4" />
          <path d="m21 15-4.5-4.5L7 19.5" />
        </svg>
      );

    case "outline-palette":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="1" />
          <circle cx="13.5" cy="8.2" r="1" />
          <circle cx="16" cy="12" r="1" />
          <path d="M12 21c2 0 3.2-1.2 3.2-2.7 0-1.1-.8-1.8-.8-2.6 0-.7.6-1.2 1.4-1.2h2.8" />
        </svg>
      );

    case "outline-clock":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5.2l3.4 2" />
        </svg>
      );

    case "outline-moon":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19.5 14.2A7.8 7.8 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7z" />
        </svg>
      );

    case "outline-blur":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="11" height="11" rx="2" />
          <rect x="9" y="9" width="11" height="11" rx="2" />
        </svg>
      );

    case "outline-motion":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5c3-2.5 5 2.5 8 0s5 2.5 8 0M4 14.5c3-2.5 5 2.5 8 0s5 2.5 8 0" />
        </svg>
      );

    case "outline-grid":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
        </svg>
      );
  }
}
