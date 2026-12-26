import type { AppId } from "@/lib/portfolioData";

interface AppIconProps {
  id: AppId;
  className?: string;
}

export function AppIcon({ id, className = "h-5 w-5" }: AppIconProps) {
  switch (id) {
    case "about":
      // Fluent-style "This PC / System Info" display icon
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-about-screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60cdff" />
              <stop offset="100%" stopColor="#0067c0" />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="6"
            width="32"
            height="22"
            rx="3"
            fill="url(#win-about-screen)"
            stroke="#90dcff"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <circle cx="20" cy="14" r="3.4" fill="#ffffff" fillOpacity="0.95" />
          <path
            d="M13.5 23.2c1.2-2.6 3.6-4 6.5-4s5.3 1.4 6.5 4"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.95"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="16" y="29" width="8" height="3" rx="1" fill="#8b9ab0" />
          <rect x="12" y="32" width="16" height="2.4" rx="1.2" fill="#cbd5e1" />
        </svg>
      );

    case "reader":
      // Crisp Adobe Acrobat Reader-style red PDF icon (#FA0F00 / #E1251B)
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-acrobat-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fa0f00" />
              <stop offset="100%" stopColor="#c81018" />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="4"
            width="32"
            height="32"
            rx="7"
            fill="url(#win-acrobat-bg)"
          />
          <path
            d="M21 10.5c-1.8 0-2.6 2-2.2 4.6.5 3.1 2.4 6.2 4.9 8.7 1.8-.3 3.7-.3 4.8.4.9.6.8 2-.4 2.4-1.7.6-4.1-.4-6.3-2.1-3.1.8-6.4 2.2-8.7 4-1.7 1.3-3.1 1.4-3.7.5-.7-1 .2-2.8 2.4-4.1 1.5-.9 3.6-1.7 5.9-2.3 1.4-2.2 2.4-4.9 2.9-7.6.3-1.8.2-3.4.4-4.5z"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "projects":
      // Fluent-style golden Windows 11 Explorer Folder
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-folder-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5a93c" />
              <stop offset="100%" stopColor="#c47f17" />
            </linearGradient>
            <linearGradient id="win-folder-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe17d" />
              <stop offset="100%" stopColor="#f5b82e" />
            </linearGradient>
          </defs>
          <path
            d="M4 10a3 3 0 0 1 3-3h8.2l3.2 3.2H33a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"
            fill="url(#win-folder-back)"
          />
          <rect
            x="4"
            y="13"
            width="32"
            height="21"
            rx="3"
            fill="url(#win-folder-front)"
          />
          <path
            d="M6.5 14.5h27"
            stroke="#fff7d6"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "github":
      // Crisp Octocat inside a sleek dark/silver fluent circle
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle
            cx="20"
            cy="20"
            r="16.5"
            fill="#161b22"
            stroke="#e2e8f0"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          <path
            fill="#f8fafc"
            transform="translate(8,8) scale(1)"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      );

    case "terminal":
      // Authentic Windows Terminal icon
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-term-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="6"
            width="32"
            height="28"
            rx="4"
            fill="url(#win-term-bg)"
            stroke="#94a3b8"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <rect
            x="4"
            y="6"
            width="32"
            height="6.5"
            rx="3.5"
            fill="#475569"
            fillOpacity="0.85"
          />
          <polyline
            points="11 19 17 23.5 11 28"
            fill="none"
            stroke="#60cdff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="20"
            y1="28"
            x2="28"
            y2="28"
            stroke="#f8fafc"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "contact":
      // Fluent-style Mail envelope icon
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-mail-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="9"
            width="32"
            height="22"
            rx="3.5"
            fill="url(#win-mail-bg)"
          />
          <path
            d="M5.5 11.5 20 22l14.5-10.5"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 29l9.5-7.5M34 29l-9.5-7.5"
            stroke="#bae6fd"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case "settings":
      // Sleek Windows 11 Settings Fluent gear icon
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-settings-gear" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="win-settings-core" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60cdff" />
              <stop offset="100%" stopColor="#0078d4" />
            </linearGradient>
          </defs>
          <path
            fill="url(#win-settings-gear)"
            stroke="#cbd5e1"
            strokeOpacity="0.35"
            strokeWidth="0.7"
            d="M17.3 4.5h5.4l1 3.7a12 12 0 0 1 2.9 1.2l3.4-1.8 3.8 3.8-1.8 3.4c.5.9.9 1.9 1.2 2.9l3.7 1v5.4l-3.7 1a12 12 0 0 1-1.2 2.9l1.8 3.4-3.8 3.8-3.4-1.8a12 12 0 0 1-2.9 1.2l-1 3.7h-5.4l-1-3.7a12 12 0 0 1-2.9-1.2l-3.4 1.8-3.8-3.8 1.8-3.4a12 12 0 0 1-1.2-2.9l-3.7-1v-5.4l3.7-1a12 12 0 0 1 1.2-2.9l-1.8-3.4 3.8-3.8 3.4 1.8a12 12 0 0 1 2.9-1.2z"
          />
          <circle cx="20" cy="20" r="6.8" fill="url(#win-settings-core)" />
          <circle cx="20" cy="20" r="3.4" fill="#0f172a" fillOpacity="0.82" />
        </svg>
      );
  }
}
