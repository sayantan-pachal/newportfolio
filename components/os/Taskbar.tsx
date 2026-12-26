"use client";

import { useEffect, useState } from "react";
import { OS_APPS } from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";
import { AppIcon } from "./AppIcon";

export function Taskbar() {
  const {
    windows,
    activeAppId,
    isStartMenuOpen,
    openApp,
    focusApp,
    minimizeApp,
    toggleStartMenu,
  } = useWindowManager();

  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null
  );

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock({
        time: now
          .toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "Asia/Kolkata",
          })
          .toUpperCase(),
        date: now
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Asia/Kolkata",
          })
          .replaceAll("/", "-"),
      });
    };

    updateClock();
    const timer = window.setInterval(updateClock, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleTaskbarAppClick = (id: (typeof OS_APPS)[number]["id"]) => {
    const win = windows[id];
    if (!win.isOpen) {
      openApp(id);
    } else if (activeAppId === id && !win.isMinimized) {
      minimizeApp(id);
    } else {
      focusApp(id);
    }
  };

  return (
    <footer
      className="win11-taskbar relative z-50 grid h-12 w-full shrink-0 grid-cols-[1fr_auto_1fr] items-center px-3"
      aria-label="Desktop taskbar"
    >
      {/* Left spacer kept intentionally clean (real Windows 11 style) */}
      <div />

      {/* Center cluster: Start + Search pill + Pinned Apps */}
      <nav
        className="flex items-center gap-1"
        aria-label="Pinned taskbar applications"
      >
        <button
          type="button"
          onClick={toggleStartMenu}
          title="Start"
          aria-label="Start"
          aria-expanded={isStartMenuOpen}
          className={`flex h-9 w-9 items-center justify-center rounded-[6px] transition-colors ${
            isStartMenuOpen ? "bg-white/15" : "hover:bg-white/10"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden="true">
            <defs>
              <linearGradient id="win11-start-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#60cdff" />
                <stop offset="100%" stopColor="#0078d4" />
              </linearGradient>
            </defs>
            <rect
              x="2"
              y="2"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
            <rect
              x="12.8"
              y="2"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
            <rect
              x="2"
              y="12.8"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
            <rect
              x="12.8"
              y="12.8"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
          </svg>
        </button>

        {/* Compact Windows 11 Search Pill */}
        <button
          type="button"
          onClick={toggleStartMenu}
          title="Search"
          aria-label="Search"
          className="mx-1 hidden h-8 items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.08] px-3 text-[12px] text-white/65 transition-colors hover:bg-white/[0.12] lg:flex"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" />
          </svg>
          <span className="pr-4">Search</span>
        </button>

        {OS_APPS.map((app) => {
          const win = windows[app.id];
          const isActive = activeAppId === app.id && !win.isMinimized;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => handleTaskbarAppClick(app.id)}
              title={app.name}
              aria-label={app.name}
              className={`relative flex h-9 w-9 items-center justify-center rounded-[6px] transition-colors ${
                isActive
                  ? "bg-white/[0.12] hover:bg-white/[0.16]"
                  : "hover:bg-white/10"
              }`}
            >
              <AppIcon id={app.id} className="h-[22px] w-[22px]" />
              {win.isOpen && (
                <span
                  className={`absolute bottom-[2px] h-[3px] rounded-full transition-all ${
                    isActive ? "w-4 bg-[#60cdff]" : "w-1.5 bg-white/40"
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right System Tray: Wi-Fi, Volume, Battery + Stacked Clock */}
      <div className="flex items-center justify-end gap-2.5 text-white/85">
        <div
          className="flex items-center gap-2 rounded-[6px] px-2 py-1.5 transition-colors hover:bg-white/10"
          aria-hidden="true"
        >
          {/* Wi-Fi */}
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <path d="M1.5 5.8a10.2 10.2 0 0 1 13 0" />
            <path d="M4.2 8.7a6.4 6.4 0 0 1 7.6 0" />
            <circle cx="8" cy="12" r="1" className="fill-current stroke-none" />
          </svg>
          {/* Volume */}
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2.5 6.2H5l3.2-2.7v9L5 9.8H2.5z" />
            <path d="M10.8 5.6a3.5 3.5 0 0 1 0 4.8" />
            <path d="M12.6 3.9a6 6 0 0 1 0 8.2" />
          </svg>
          {/* Battery */}
          <svg viewBox="0 0 22 12" className="h-3 w-5">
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
            <rect x="2.75" y="3.25" width="12.5" height="5.5" rx="1" fill="currentColor" />
            <rect x="19.25" y="4" width="1.8" height="4" rx="0.6" fill="currentColor" />
          </svg>
        </div>

        <div
          className="flex flex-col items-end justify-center rounded-[6px] px-2 py-1 text-right leading-[1.2] tabular-nums transition-colors hover:bg-white/10"
          suppressHydrationWarning
        >
          <span className="text-[11px] font-medium text-white/95">
            {clock ? clock.time : "--:--"}
          </span>
          <span className="text-[11px] text-white/70">
            {clock ? clock.date : "--/--/----"}
          </span>
        </div>
      </div>
    </footer>
  );
}
