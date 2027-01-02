"use client";

import { useEffect, useState } from "react";
import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";
import { useSettings } from "@/lib/settingsStore";

export function AndroidStatusBar() {
  const { settings } = useSettings();
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const use24h = settings.clockFormat === "24h";
    const updateTime = () => {
      setTime(
        new Date().toLocaleTimeString(use24h ? "en-GB" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: !use24h,
        })
      );
    };

    updateTime();
    const timer = window.setInterval(updateTime, 30_000);
    return () => window.clearInterval(timer);
  }, [settings.clockFormat]);

  return (
    <header
      className="flex h-7 w-full shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-android-nav)] px-4 text-[11px] font-medium text-[var(--text-primary)]"
      aria-label="Mobile status bar"
    >
      <div className="flex items-center gap-2" suppressHydrationWarning>
        <span>{time ?? "--:--"}</span>
        <span className="text-[10px] text-[var(--text-muted)]">
          {PORTFOLIO_PROFILE.osName}
        </span>
      </div>

      <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
        {/* Signal Icon */}
        <svg
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5 fill-current"
          aria-hidden="true"
        >
          <rect x="1" y="11" width="2.5" height="4" rx="0.5" />
          <rect x="5" y="8" width="2.5" height="7" rx="0.5" />
          <rect x="9" y="5" width="2.5" height="10" rx="0.5" />
          <rect x="13" y="2" width="2.5" height="13" rx="0.5" />
        </svg>

        {/* Wi-Fi Icon */}
        <svg
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5 fill-none stroke-current"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M1.5 6.2a10.5 10.5 0 0 1 13 0" />
          <path d="M4.2 9a6.6 6.6 0 0 1 7.6 0" />
          <circle cx="8" cy="12.2" r="1" className="fill-current stroke-none" />
        </svg>

        {/* Battery Icon */}
        <svg
          viewBox="0 0 22 12"
          className="h-3 w-5"
          aria-hidden="true"
        >
          <rect
            x="0.75"
            y="1.25"
            width="17.5"
            height="9.5"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <rect x="2.75" y="3.25" width="13.5" height="5.5" rx="1" fill="var(--accent-emerald)" />
          <rect x="19.25" y="4" width="2" height="4" rx="0.75" fill="currentColor" />
        </svg>
      </div>
    </header>
  );
}
