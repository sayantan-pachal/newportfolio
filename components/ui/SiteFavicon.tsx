"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/portfolioData";
import { matchPdfDocId } from "@/lib/browserUtils";
import { PdfFileIcon } from "@/components/os/AppIcon";

interface SiteFaviconProps {
  url: string;
  iconUrl?: string;
  size?: number;
  className?: string;
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function SiteFavicon({
  url,
  iconUrl,
  size = 16,
  className = "",
}: SiteFaviconProps) {
  const [probedFailed, setProbedFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const style = { width: `${size}px`, height: `${size}px` };

  // 1. Internal SayantanOS browser pages
  if (!url || url.startsWith("browser://")) {
    if (url.startsWith("browser://search")) {
      return (
        <svg viewBox="0 0 24 24" style={style} className={`shrink-0 fill-none stroke-[#8ab4f8] ${className}`} strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" />
        </svg>
      );
    }
    if (url.startsWith("browser://bookmarks")) {
      return (
        <svg viewBox="0 0 24 24" style={style} className={`shrink-0 fill-[#facc15] stroke-[#eab308] ${className}`} strokeWidth="1.5" aria-hidden="true">
          <path d="M12 3l2.6 5.6 6.2.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1-4.5-4.3 6.2-.8z" />
        </svg>
      );
    }
    if (url.startsWith("browser://history")) {
      return (
        <svg viewBox="0 0 24 24" style={style} className={`shrink-0 fill-none stroke-[#8ab4f8] ${className}`} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5.2l3.5 2" />
        </svg>
      );
    }
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" fill="#0ea5e9" />
        <path
          d="M3.2 9.2C4.8 4.9 8.9 2 13.6 2c5.3 0 8.6 3.9 8.4 8.7-.2 3.2-2.2 5-4.7 4.9-2.8-.1-4.5-2.2-3.7-4.5.7-1.9 2.4-2.4 3.8-2-.8-2.5-3.2-4-6-3.7-3.1.4-5.3 3.1-5.3 6.2 0 .6.1 1.2.2 1.8C4 12.7 2.9 11 3.2 9.2z"
          fill="#38bdf8"
        />
        <path
          d="M6.2 16.5c1.5 3.1 4.6 5.2 8.2 5.1 3.1-.1 5.8-1.7 7.2-4.2-2 1.3-4.6 1.7-7.3 1.2-3.5-.7-6.3-2.8-7.7-5.5-.5 1.1-.7 2.3-.4 3.4z"
          fill="#a5f3fc"
        />
      </svg>
    );
  }

  // Local PDFs
  if (matchPdfDocId(url) && !/^https?:\/\//i.test(url)) {
    return <PdfFileIcon className={`shrink-0 ${className}`} />;
  }

  // Local text summary (llms.txt)
  if (url === "/llms.txt") {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="4" y="2.5" width="16" height="19" rx="2.5" fill="#e2e8f0" />
        <line x1="7.5" y1="8" x2="16.5" y2="8" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="7.5" y1="12" x2="16.5" y2="12" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="7.5" y1="16" x2="13" y2="16" stroke="#0078d4" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  const host = getHostname(url);

  // Real SayantanOS / portfolio brand logo for sayantanpachal.me links
  if (host === "sayantanpachal.me" || host === "www.sayantanpachal.me") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/images/brand/logo.svg"
        alt="SayantanOS"
        style={style}
        className={`shrink-0 object-contain ${className}`}
      />
    );
  }

  // Known brand SVG favicons (zero network dependency, crisp at 16px & 24px)
  if (host === "github.com" || host.endsWith(".github.com")) {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="11" fill="#18181b" />
        <path
          fill="#f8fafc"
          transform="translate(3,3) scale(0.75)"
          d="M12 2C6.48 2 2 6.48 2 12.02c0 4.42 2.87 8.18 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10.02 10.02 0 0 0 22 12.02C22 6.48 17.52 2 12 2z"
        />
      </svg>
    );
  }

  if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="21" height="21" rx="4.5" fill="#0A66C2" />
        <text
          x="12"
          y="16.8"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="13.5"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          in
        </text>
      </svg>
    );
  }

  if (host === "credly.com" || host.endsWith(".credly.com")) {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#FF6B00" />
        <circle cx="12" cy="10.2" r="4.2" fill="none" stroke="#ffffff" strokeWidth="2" />
        <path d="M9.6 14 8.5 19.5l3.5-2 3.5 2L14.4 14" fill="#ffffff" />
      </svg>
    );
  }

  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtu.be"
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#FF0000" />
        <polygon points="10,8.5 16.5,12 10,15.5" fill="#ffffff" />
      </svg>
    );
  }

  if (host === "x.com" || host === "twitter.com") {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#0f0f10" />
        <path
          fill="#ffffff"
          transform="translate(4,4) scale(0.67)"
          d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24H16.17l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25H8.08l4.71 6.23 5.45-6.23z"
        />
      </svg>
    );
  }

  if (host === "instagram.com") {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="#d946ef" />
        <rect x="5.5" y="5.5" width="13" height="13" rx="3.5" fill="none" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="15.8" cy="8.2" r="1" fill="#ffffff" />
      </svg>
    );
  }

  if (host === "facebook.com") {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#1877F2" />
        <path
          d="M15.2 12.6l.5-3h-2.8V7.8c0-.8.4-1.6 1.7-1.6h1.3V3.6s-1.2-.2-2.3-.2c-2.3 0-3.8 1.4-3.8 4v2.2H7.2v3h2.6v7.8h3.1v-7.8z"
          fill="#ffffff"
        />
      </svg>
    );
  }

  if (host === "discord.com" || host === "discord.gg") {
    return (
      <svg
        viewBox="0 0 24 24"
        style={style}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#5865F2" />
        <path
          fill="#ffffff"
          transform="translate(3.5,3.5) scale(0.71)"
          d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.1.1 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.1 16.1 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33C1.83 9.7 1.1 14 1.47 18.23c1.8 1.32 3.53 2.12 5.24 2.65l1.07-1.74a10.4 10.4 0 0 1-1.64-.78l.33-.25c3.44 1.57 7.15 1.57 10.55 0l.33.25c-.52.31-1.07.56-1.64.78l1.07 1.74c1.72-.53 3.45-1.33 5.25-2.65.44-4.53-.73-8.46-3.1-11.95zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12z"
        />
      </svg>
    );
  }

  // Match portfolio projects for distinct tasteful icons
  const lowerUrl = url.toLowerCase().replace(/\/+$/, "");
  const matchedProject = PROJECTS.find(
    (p) => p.liveUrl && p.liveUrl.toLowerCase().replace(/\/+$/, "") === lowerUrl
  );
  if (matchedProject) {
    if (matchedProject.slug === "polar-twin") {
      return (
        <svg viewBox="0 0 24 24" style={style} className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#0369a1" />
          <polygon points="12,4 19,11.5 12,19 5,11.5" fill="#7dd3fc" />
          <polygon points="12,4 19,11.5 12,12" fill="#e0f2fe" />
        </svg>
      );
    }
    if (matchedProject.slug === "smartkrishi") {
      return (
        <svg viewBox="0 0 24 24" style={style} className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#15803d" />
          <path d="M7 16.5c0-6 4.2-9.5 10.5-9.5-.2 6.3-3.7 10.5-10.5 9.5z" fill="#86efac" />
        </svg>
      );
    }
    if (matchedProject.slug.includes("paradise") || matchedProject.slug.includes("nursery")) {
      return (
        <svg viewBox="0 0 24 24" style={style} className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#059669" />
          <path d="M12 18V9M12 13c-3 0-5-2-5-5 3 0 5 2 5 5zm0-2c3 0 5-2 5-5-3 0-5 2-5 5z" fill="#a7f3d0" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" style={style} className={`shrink-0 ${className}`} aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#2563eb" />
        <text
          x="12"
          y="16"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          {matchedProject.title.charAt(0).toUpperCase()}
        </text>
      </svg>
    );
  }

  // 5. Probed iconUrl returned by /api/browser-check (strictly http/https)
  if (iconUrl && /^https?:\/\//i.test(iconUrl) && !probedFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={iconUrl}
        alt=""
        style={style}
        onError={() => setProbedFailed(true)}
        className={`shrink-0 rounded-[3px] object-contain ${className}`}
      />
    );
  }

  // 6. Fallback external domain favicon via Google S2 service with neutral globe onError
  if (host && !imgFailed && /^https?:\/\//i.test(url)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(
          host
        )}&sz=64`}
        alt=""
        style={style}
        onError={() => setImgFailed(true)}
        className={`shrink-0 rounded-[3px] object-contain ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      style={style}
      className={`shrink-0 fill-none stroke-[#94a3b8] ${className}`}
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19M12 2.5a14 14 0 0 1 0 19M12 2.5a14 14 0 0 0 0 19" />
    </svg>
  );
}
