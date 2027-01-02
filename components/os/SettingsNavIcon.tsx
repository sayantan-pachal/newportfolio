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
  | "moon"
  | "blur"
  | "motion"
  | "reset";

export function SettingsNavIcon({
  id,
  className = "h-[18px] w-[18px]",
}: {
  id: SettingsNavIconId;
  className?: string;
}) {
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M3.5 10.7 12 3.8l8.5 6.9V19a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2z"
            fill="#4cc2ff"
          />
          <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6z" fill="#005fb8" />
          <path
            d="M2.5 11.2 12 3.4l9.5 7.8"
            fill="none"
            stroke="#0078d4"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "system":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="12.5" rx="2" fill="#38bdf8" />
          <rect x="4.5" y="6" width="15" height="9.5" rx="1" fill="#0284c7" />
          <rect x="9.5" y="17" width="5" height="2" fill="#94a3b8" />
          <rect x="7" y="19" width="10" height="1.75" rx="0.85" fill="#cbd5e1" />
        </svg>
      );

    case "personalization":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M12 3a9 9 0 1 0 8.9 10.4c.2-1.4-.9-2.4-2.3-2.4H16a2 2 0 0 1-2-2V6.3C14 4.5 13.4 3 12 3z"
            fill="#c084fc"
          />
          <circle cx="8" cy="11" r="1.4" fill="#fde047" />
          <circle cx="10.5" cy="7.5" r="1.4" fill="#fb7185" />
          <circle cx="8.8" cy="15.5" r="1.4" fill="#34d399" />
          <circle cx="13.5" cy="17.5" r="1.4" fill="#38bdf8" />
        </svg>
      );

    case "apps":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.8" fill="#60cdff" />
          <rect x="13" y="3.5" width="7.5" height="7.5" rx="1.8" fill="#3b82f6" />
          <rect x="3.5" y="13" width="7.5" height="7.5" rx="1.8" fill="#818cf8" />
          <rect x="13" y="13" width="7.5" height="7.5" rx="1.8" fill="#38bdf8" />
        </svg>
      );

    case "accounts":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="12" cy="8.2" r="4" fill="#60cdff" />
          <path d="M4.8 19.5c1.1-3.8 3.9-5.8 7.2-5.8s6.1 2 7.2 5.8z" fill="#0078d4" />
        </svg>
      );

    case "time":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#38bdf8" fillOpacity="0.22" stroke="#38bdf8" strokeWidth="1.6" />
          <path
            d="M12 7v5.2l3.4 2"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "accessibility":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#2563eb" />
          <circle cx="12" cy="7.2" r="1.6" fill="#ffffff" />
          <path
            d="M7.2 10.6h9.6M12 10.6v4.2M9.8 18.2l2.2-3.4 2.2 3.4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "privacy":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M12 2.8 4.8 5.8v5.8c0 4.6 3.1 8.4 7.2 9.7 4.1-1.3 7.2-5.1 7.2-9.7V5.8z"
            fill="#10b981"
          />
          <path
            d="M8.8 12.1 11 14.3l4.3-4.6"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "update":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1"
            fill="none"
            stroke="#34d399"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <polyline
            points="16.8 3.8 17.4 7.4 13.8 7"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "network":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M3 8.8a14.5 14.5 0 0 1 18 0M6.2 12.5a9.8 9.8 0 0 1 11.6 0M9.4 16a5.1 5.1 0 0 1 5.2 0"
            fill="none"
            stroke="#60cdff"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="12" cy="19" r="1.4" fill="#60cdff" />
        </svg>
      );

    case "cloud":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M7.2 18.5h9.6a4.2 4.2 0 0 0 .8-8.3A5.8 5.8 0 0 0 6.5 8.8a4.2 4.2 0 0 0 .7 9.7z"
            fill="#38bdf8"
          />
          <path
            d="M10.5 18.5h6.3a4.2 4.2 0 0 0 .8-8.3 5.2 5.2 0 0 0-3.8 1.5z"
            fill="#0284c7"
            fillOpacity="0.55"
          />
        </svg>
      );

    case "moon":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5a7.8 7.8 0 1 0 10 10z"
            fill="#818cf8"
          />
        </svg>
      );

    case "blur":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="4" y="4" width="11" height="11" rx="2.5" fill="#60cdff" fillOpacity="0.55" />
          <rect x="9" y="9" width="11" height="11" rx="2.5" fill="#0078d4" fillOpacity="0.82" />
        </svg>
      );

    case "motion":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M4 9.5c3-2.5 5 2.5 8 0s5 2.5 8 0M4 14.5c3-2.5 5 2.5 8 0s5 2.5 8 0"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "reset":
      return (
        <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
          <path
            d="M4.8 12a7.2 7.2 0 1 1 2.1 5.1"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polyline
            points="4.2 7.8 4.6 11.4 8.2 10.6"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
