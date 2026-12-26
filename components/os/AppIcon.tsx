import type { AppId } from "@/lib/portfolioData";

interface AppIconProps {
  id: AppId;
  className?: string;
}

/**
 * Distinct Windows document file-type icon for `.pdf` files
 * (white dog-eared page with red Acrobat bar & PDF mark),
 * visually separate from the solid red Adobe Acrobat app launcher.
 */
export function PdfFileIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pdf-file-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eef2f6" />
        </linearGradient>
      </defs>
      <path
        d="M5 1.5h15.5L28 9v23a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 32V4A2.5 2.5 0 0 1 5 1.5z"
        fill="url(#pdf-file-page)"
        stroke="#cbd5e1"
        strokeWidth="1"
      />
      <path d="M20.5 1.5V7a2 2 0 0 0 2 2H28z" fill="#e2e8f0" />
      <rect x="2.5" y="19" width="25.5" height="9.5" fill="#e1251b" />
      <text
        x="15.2"
        y="26.2"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="8.2"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.4"
      >
        PDF
      </text>
      <line x1="7" y1="9" x2="17" y2="9" stroke="#cbd5e1" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="7" y1="13.5" x2="21" y2="13.5" stroke="#cbd5e1" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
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
      // Authentic solid red Adobe Acrobat Reader badge with white trefoil/ribbon mark
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-acrobat-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fa0f00" />
              <stop offset="100%" stopColor="#d40b00" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="34" height="34" rx="7.5" fill="url(#win-acrobat-bg)" />
          <path
            d="M21.4 9.5c-1.5 0-2.1 1.7-1.6 4 .5 2.4 1.9 5.5 4.2 8.1 2.2-.3 4.6-.2 5.6.5.9.6.7 2-.4 2.4-1.6.5-4-.4-6.3-2.2-3.4.7-7.1 2.2-9.6 4.1-1.9 1.4-3.3 1.5-3.9.6-.6-.9.2-2.7 2.4-4 1.7-1 4.1-1.9 6.6-2.5 1.3-2.3 2.3-5.1 2.7-7.8.2-1.4.2-2.5.3-3.2z"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.4" cy="11.4" r="1.2" fill="#ffffff" opacity="0.25" />
        </svg>
      );

    case "projects":
      // Authentic Windows 11 File Explorer layered yellow folder + signature blue stand bar
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-fe-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5a93c" />
              <stop offset="100%" stopColor="#c47f17" />
            </linearGradient>
            <linearGradient id="win-fe-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe688" />
              <stop offset="100%" stopColor="#f4b626" />
            </linearGradient>
            <linearGradient id="win-fe-blue" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0078d4" />
              <stop offset="50%" stopColor="#35a6f7" />
              <stop offset="100%" stopColor="#0067c0" />
            </linearGradient>
          </defs>
          <path
            d="M4 9.5a2.8 2.8 0 0 1 2.8-2.8h8.1l3.1 3.1h15.2a2.8 2.8 0 0 1 2.8 2.8v17.8a2.8 2.8 0 0 1-2.8 2.8H6.8A2.8 2.8 0 0 1 4 30.4z"
            fill="url(#win-fe-back)"
          />
          <rect
            x="4"
            y="12.5"
            width="32"
            height="19.5"
            rx="2.6"
            fill="url(#win-fe-front)"
          />
          <rect x="6" y="13.8" width="28" height="1" rx="0.5" fill="#fff7d6" fillOpacity="0.7" />
          {/* Signature Windows 11 File Explorer blue bottom holder bar */}
          <path
            d="M11 26.5h18a1.5 1.5 0 0 1 1.5 1.5v5.8a1.2 1.2 0 0 1-1.2 1.2H10.7a1.2 1.2 0 0 1-1.2-1.2V28a1.5 1.5 0 0 1 1.5-1.5z"
            fill="url(#win-fe-blue)"
          />
          <rect x="13" y="29" width="14" height="1.5" rx="0.75" fill="#b3e5ff" fillOpacity="0.85" />
        </svg>
      );

    case "github":
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle
            cx="20"
            cy="20"
            r="16.5"
            fill="#161b22"
            stroke="#cbd5e1"
            strokeOpacity="0.4"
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
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-mail-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60cdff" />
              <stop offset="100%" stopColor="#0078d4" />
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
      // Layered metallic/cool-blue Microsoft Windows 11 Fluent Settings gear
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="win-set-outer" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="50%" stopColor="#7b8ea3" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="win-set-inner" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="55%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
          </defs>
          <path
            fill="url(#win-set-outer)"
            d="M16.8 3.5h6.4l1.1 4.2a12.8 12.8 0 0 1 3 1.2l3.8-2.2 4.5 4.5-2.2 3.8c.5.9 1 1.9 1.2 3l4.2 1.1v6.4l-4.2 1.1c-.3 1-.7 2-1.2 3l2.2 3.8-4.5 4.5-3.8-2.2c-.9.5-1.9 1-3 1.2l-1.1 4.2h-6.4l-1.1-4.2a12.8 12.8 0 0 1-3-1.2l-3.8 2.2-4.5-4.5 2.2-3.8a12.8 12.8 0 0 1-1.2-3L3.2 23.2v-6.4l4.2-1.1c.3-1 .7-2 1.2-3L6.4 8.9l4.5-4.5 3.8 2.2c.9-.5 1.9-1 3-1.2z"
          />
          <circle cx="20" cy="20" r="10.2" fill="#334155" fillOpacity="0.45" />
          <circle cx="20" cy="20" r="8.2" fill="url(#win-set-inner)" />
          <circle cx="20" cy="20" r="4.1" fill="#0f172a" fillOpacity="0.88" />
        </svg>
      );
  }
}
