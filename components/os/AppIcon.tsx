"use client";

import { useId } from "react";
import type { AppId } from "@/lib/portfolioData";

interface AppIconProps {
  id: AppId;
  className?: string;
}

const SETTINGS_GEAR_OUTER_PATH =
  "M20.67 8.76 L20.82 2.23 L27.18 2.23 L27.33 8.76 L32.42 10.87 L37.15 6.36 L41.64 10.85 L37.13 15.58 L39.24 20.67 L45.77 20.82 L45.77 27.18 L39.24 27.33 L37.13 32.42 L41.64 37.15 L37.15 41.64 L32.42 37.13 L27.33 39.24 L27.18 45.77 L20.82 45.77 L20.67 39.24 L15.58 37.13 L10.85 41.64 L6.36 37.15 L10.87 32.42 L8.76 27.33 L2.23 27.18 L2.23 20.82 L8.76 20.67 L10.87 15.58 L6.36 10.85 L10.85 6.36 L15.58 10.87 Z";

// Same outer gear plus inner hole punched via evenodd so background shows through cleanly
const SETTINGS_GEAR_CUTOUT_PATH = `${SETTINGS_GEAR_OUTER_PATH} M24 17.5 a6.5 6.5 0 1 0 0 13 a6.5 6.5 0 1 0 0 -13 Z`;

function useSafeSvgId(prefix: string): string {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/**
 * Distinct Windows document file-type icon for `.pdf` files
 * (white dog-eared page with red Acrobat bar & PDF mark),
 * visually separate from the solid red Adobe Acrobat app launcher.
 */
export function PdfFileIcon({ className = "h-5 w-5" }: { className?: string }) {
  const gradId = useSafeSvgId("pdf-page");
  return (
    <svg viewBox="0 0 32 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eef2f6" />
        </linearGradient>
      </defs>
      <path
        d="M5 1.5h15.5L28 9v23a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 32V4A2.5 2.5 0 0 1 5 1.5z"
        fill={`url(#${gradId})`}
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
      <line
        x1="7"
        y1="9"
        x2="17"
        y2="9"
        stroke="#cbd5e1"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="13.5"
        x2="21"
        y2="13.5"
        stroke="#cbd5e1"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Authentic Windows 11 bottom-left shortcut arrow overlay badge.
 * Render ONLY on desktop app shortcuts (never in Taskbar, Start, Search, or title bars).
 */
export function ShortcutBadge({
  className = "h-3 w-3",
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none flex items-center justify-center rounded-[2px] border border-black/25 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${className}`}
    >
      <svg viewBox="0 0 12 12" className="h-[80%] w-[80%]" fill="none">
        <path
          d="M2.2 9.4C2.2 6.3 4.2 4.3 7.3 4.3H9.2"
          stroke="#0078d4"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <polyline
          points="6.6 2 9.5 4.3 6.6 6.6"
          stroke="#0078d4"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function AppIcon({ id, className = "h-5 w-5" }: AppIconProps) {
  const uid = useSafeSvgId(`app-${id}`);

  switch (id) {
    case "about": {
      // Crisp Windows 11 "This PC" flat blue-cyan display on silver stand
      const screenId = `${uid}-screen`;
      const standId = `${uid}-stand`;
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={screenId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60cdff" />
              <stop offset="55%" stopColor="#0088e8" />
              <stop offset="100%" stopColor="#005fb8" />
            </linearGradient>
            <linearGradient id={standId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          <rect
            x="3"
            y="5.5"
            width="34"
            height="23"
            rx="2.6"
            fill="#475569"
          />
          <rect
            x="4.5"
            y="7"
            width="31"
            height="20"
            rx="1.6"
            fill={`url(#${screenId})`}
          />
          {/* Subtle diagonal screen highlight */}
          <path
            d="M4.5 22.5 21 7h14.5v4.5L13.5 27H4.5z"
            fill="#bae6fd"
            fillOpacity="0.18"
          />
          <rect x="16.5" y="28.5" width="7" height="3.8" fill={`url(#${standId})`} />
          <rect x="11" y="32" width="18" height="2.6" rx="1.3" fill="#cbd5e1" />
        </svg>
      );
    }

    case "reader": {
      // Bold solid red Adobe Acrobat Reader badge with centered crisp white trefoil mark
      const bgId = `${uid}-bg`;
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fa0f00" />
              <stop offset="100%" stopColor="#cc0e04" />
            </linearGradient>
          </defs>
          <rect x="2.5" y="2.5" width="35" height="35" rx="7" fill={`url(#${bgId})`} />
          <path
            d="M20.6 9c-1.4 0-1.9 1.6-1.4 4 .5 2.4 1.9 5.5 4.2 8.2 2.2-.3 4.6-.2 5.6.5.9.6.7 2.1-.4 2.5-1.6.5-4-.4-6.3-2.2-3.4.7-7.1 2.2-9.6 4.1-1.9 1.4-3.3 1.5-3.9.6-.6-.9.2-2.7 2.4-4 1.7-1 4.1-1.9 6.6-2.5 1.3-2.3 2.3-5.2 2.7-7.9.2-1.4.1-2.6.1-3.3z"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    case "projects": {
      const backId = `${uid}-back`;
      const frontId = `${uid}-front`;
      const blueId = `${uid}-blue`;
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={backId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5a93c" />
              <stop offset="100%" stopColor="#c47f17" />
            </linearGradient>
            <linearGradient id={frontId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe688" />
              <stop offset="100%" stopColor="#f4b626" />
            </linearGradient>
            <linearGradient id={blueId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0078d4" />
              <stop offset="50%" stopColor="#35a6f7" />
              <stop offset="100%" stopColor="#0067c0" />
            </linearGradient>
          </defs>
          <path
            d="M4 9.5a2.8 2.8 0 0 1 2.8-2.8h8.1l3.1 3.1h15.2a2.8 2.8 0 0 1 2.8 2.8v17.8a2.8 2.8 0 0 1-2.8 2.8H6.8A2.8 2.8 0 0 1 4 30.4z"
            fill={`url(#${backId})`}
          />
          <rect
            x="4"
            y="12.5"
            width="32"
            height="19.5"
            rx="2.6"
            fill={`url(#${frontId})`}
          />
          <rect
            x="6"
            y="13.8"
            width="28"
            height="1"
            rx="0.5"
            fill="#fff7d6"
            fillOpacity="0.7"
          />
          <path
            d="M11 26.5h18a1.5 1.5 0 0 1 1.5 1.5v5.8a1.2 1.2 0 0 1-1.2 1.2H10.7a1.2 1.2 0 0 1-1.2-1.2V28a1.5 1.5 0 0 1 1.5-1.5z"
            fill={`url(#${blueId})`}
          />
          <rect
            x="13"
            y="29"
            width="14"
            height="1.5"
            rx="0.75"
            fill="#b3e5ff"
            fillOpacity="0.85"
          />
        </svg>
      );
    }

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

    case "terminal": {
      const bgId = `${uid}-bg`;
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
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
            fill={`url(#${bgId})`}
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
    }

    case "browser": {
      // Crisp Google Chrome-inspired multi-color circular icon (viewBox 0 0 48 48)
      const clipId = `${uid}-clip`;
      const redId = `${uid}-red`;
      const yellowId = `${uid}-yellow`;
      const greenId = `${uid}-green`;
      const blueId = `${uid}-blue`;
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <circle cx="24" cy="24" r="20" />
            </clipPath>
            <linearGradient id={redId} x1="6" y1="4" x2="42" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ea4335" />
              <stop offset="100%" stopColor="#d93025" />
            </linearGradient>
            <linearGradient id={yellowId} x1="28" y1="14" x2="36" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fbbc05" />
              <stop offset="100%" stopColor="#f9ab00" />
            </linearGradient>
            <linearGradient id={greenId} x1="6" y1="18" x2="26" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34a853" />
              <stop offset="100%" stopColor="#1e8e3e" />
            </linearGradient>
            <linearGradient id={blueId} x1="16" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4c9aff" />
              <stop offset="55%" stopColor="#4285f4" />
              <stop offset="100%" stopColor="#1a73e8" />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            {/* Red top sector (exact 120° tangent arm to right edge) */}
            <path
              d="M4.82 11.98 L14.82 29.3 L24 13.4 L44 13.4 L44 4 L4 4 Z"
              fill={`url(#${redId})`}
            />
            {/* Yellow right/bottom-right sector (exact 120° tangent arm to bottom edge) */}
            <path
              d="M44 13.4 L24 13.4 L33.18 29.3 L23.18 46.62 L44 46.62 Z"
              fill={`url(#${yellowId})`}
            />
            {/* Green left/bottom-left sector (exact 120° tangent arm to top-left edge) */}
            <path
              d="M4.82 11.98 L14.82 29.3 A10.6 10.6 0 0 0 33.18 29.3 L23.18 46.62 L4 46.62 Z"
              fill={`url(#${greenId})`}
            />
          </g>
          {/* Crisp white separator ring */}
          <circle cx="24" cy="24" r="10.8" fill="#ffffff" />
          {/* Glossy blue center circle */}
          <circle cx="24" cy="24" r="8.7" fill={`url(#${blueId})`} />
          <circle cx="21.5" cy="21" r="3" fill="#ffffff" fillOpacity="0.16" />
        </svg>
      );
    }

    case "contact": {
      // Crisp Windows 11 New Outlook-inspired layered envelope + bottom-left "O" badge
      const backId = `${uid}-back`;
      const sheetId = `${uid}-sheet`;
      const leftId = `${uid}-left`;
      const rightId = `${uid}-right`;
      const badgeId = `${uid}-badge`;
      const shadowId = `${uid}-shadow`;
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={backId} x1="12" y1="6" x2="40" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0f6cbd" />
              <stop offset="100%" stopColor="#004e98" />
            </linearGradient>
            <linearGradient id={sheetId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8fbff" />
              <stop offset="100%" stopColor="#e3eefb" />
            </linearGradient>
            <linearGradient id={leftId} x1="10" y1="18" x2="36" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#28a8ea" />
              <stop offset="100%" stopColor="#0078d4" />
            </linearGradient>
            <linearGradient id={rightId} x1="22" y1="18" x2="44" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0078d4" />
              <stop offset="100%" stopColor="#005a9e" />
            </linearGradient>
            <linearGradient id={badgeId} x1="4" y1="18" x2="26" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1479d4" />
              <stop offset="100%" stopColor="#034e9c" />
            </linearGradient>
            <filter id={shadowId} x="-15%" y="-15%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#000000" floodOpacity="0.3" />
            </filter>
          </defs>
          {/* Back rounded envelope flap/body */}
          <path
            d="M11 18.5 27.5 6.8a2.5 2.5 0 0 1 2.9 0L44 16.5V37a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z"
            fill={`url(#${backId})`}
          />
          {/* Rising crisp letter sheet */}
          <rect
            x="16.5"
            y="8.5"
            width="23.5"
            height="20"
            rx="2"
            fill={`url(#${sheetId})`}
            stroke="#c5dbf2"
            strokeWidth="0.6"
          />
          <line x1="20.5" y1="13" x2="31" y2="13" stroke="#9ec0e0" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="20.5" y1="17" x2="36" y2="17" stroke="#b5d0ea" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="20.5" y1="21" x2="34" y2="21" stroke="#b5d0ea" strokeWidth="1.7" strokeLinecap="round" />
          {/* Layered front envelope body & diagonal folds */}
          <path
            d="M12 20.5 28 31 44 20.5V37a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"
            fill={`url(#${leftId})`}
          />
          <path
            d="M44 20.5 28 31l14.6 9.3A3.9 3.9 0 0 0 44 37z"
            fill={`url(#${rightId})`}
          />
          <path
            d="M13.2 39.8 28 30.2l14.8 9.6A4 4 0 0 1 40 41H16a4 4 0 0 1-2.8-1.2z"
            fill="#50c4ff"
            fillOpacity="0.28"
          />
          {/* Overlapping bottom-left rounded square Outlook badge with crisp white O */}
          <g filter={`url(#${shadowId})`}>
            <rect
              x="4"
              y="19"
              width="21"
              height="21"
              rx="4.2"
              fill={`url(#${badgeId})`}
            />
            <ellipse
              cx="14.5"
              cy="29.5"
              rx="5.4"
              ry="6"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.8"
            />
          </g>
        </svg>
      );
    }

    case "music": {
      // Crisp YouTube Music-inspired red circular play badge matching the sidebar header logo
      const bgId = `${uid}-bg`;
      const ringId = `${uid}-ring`;
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff5f56" />
              <stop offset="55%" stopColor="#ff4e45" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id={ringId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="20" r="16.5" fill={`url(#${bgId})`} />
          <circle
            cx="20"
            cy="20"
            r="12"
            fill="none"
            stroke={`url(#${ringId})`}
            strokeWidth="1.2"
          />
          <path
            d="M16.6 13.8a1.1 1.1 0 0 1 1.66-.95l10.2 6.2a1.1 1.1 0 0 1 0 1.9l-10.2 6.2a1.1 1.1 0 0 1-1.66-.95z"
            fill="#ffffff"
          />
        </svg>
      );
    }

    case "video": {
      // Crisp Windows 11 Fluent Videos cyan/indigo-to-violet clapper & play icon
      const bodyId = `${uid}-body`;
      const topId = `${uid}-top`;
      const playId = `${uid}-play`;
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={bodyId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="48%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
            <linearGradient id={topId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <linearGradient id={playId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e0e7ff" />
            </linearGradient>
          </defs>
          <rect
            x="4"
            y="8.5"
            width="32"
            height="24"
            rx="4.2"
            fill={`url(#${bodyId})`}
          />
          <path
            d="M4 12.7A4.2 4.2 0 0 1 8.2 8.5h23.6A4.2 4.2 0 0 1 36 12.7v2.3H4z"
            fill={`url(#${topId})`}
            fillOpacity="0.9"
          />
          <path d="M11 8.5h4l-2.5 6.5h-4z" fill="#ffffff" fillOpacity="0.28" />
          <path d="M19.5 8.5h4L21 15h-4z" fill="#ffffff" fillOpacity="0.28" />
          <path d="M28 8.5h4L29.5 15h-4z" fill="#ffffff" fillOpacity="0.28" />
          <path
            d="M16.8 19.6a1.1 1.1 0 0 1 1.65-.95l7.2 4.15a1.1 1.1 0 0 1 0 1.9l-7.2 4.15a1.1 1.1 0 0 1-1.65-.95z"
            fill={`url(#${playId})`}
          />
        </svg>
      );
    }

    case "settings": {
      // Crisp 8-tooth Windows 11 Fluent metallic silver-slate gear with unique per-instance gradient IDs
      const outerId = `${uid}-outer`;
      const ringId = `${uid}-ring`;
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={outerId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="48%" stopColor="#9aa8ba" />
              <stop offset="100%" stopColor="#6b7a8f" />
            </linearGradient>
            <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <path
            d={SETTINGS_GEAR_CUTOUT_PATH}
            fill={`url(#${outerId})`}
            fillRule="evenodd"
            stroke="#e2e8f0"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <circle
            cx="24"
            cy="24"
            r="10.2"
            fill="none"
            stroke={`url(#${ringId})`}
            strokeWidth="3.4"
          />
          <circle
            cx="24"
            cy="24"
            r="6.6"
            fill="none"
            stroke="#f1f5f9"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        </svg>
      );
    }
  }
}
