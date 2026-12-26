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
        time: now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: "Asia/Kolkata",
        }),
        date: now.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        }),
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
      className="glass-chrome relative z-50 flex h-12 w-full shrink-0 items-center justify-between border-t px-3"
      aria-label="Desktop taskbar"
    >
      <div className="hidden w-36 items-center gap-2 text-[11px] text-[var(--text-muted)] lg:flex">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)]" />
        <span>SayantanOS v1.0</span>
      </div>

      <nav
        className="flex items-center gap-1.5"
        aria-label="Pinned taskbar applications"
      >
        <button
          type="button"
          onClick={toggleStartMenu}
          title="Start Menu"
          aria-label="Start Menu"
          aria-expanded={isStartMenuOpen}
          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-sky)] ${
            isStartMenuOpen
              ? "border-[var(--border-active)] bg-white/15"
              : "border-transparent hover:border-white/10 hover:bg-white/10"
          }`}
        >
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 fill-[var(--accent-sky)]"
            aria-hidden="true"
          >
            <rect x="1" y="1" width="6" height="6" rx="1" />
            <rect x="9" y="1" width="6" height="6" rx="1" />
            <rect x="1" y="9" width="6" height="6" rx="1" />
            <rect x="9" y="9" width="6" height="6" rx="1" />
          </svg>
        </button>

        <span className="mx-1 h-5 w-px bg-white/10" aria-hidden="true" />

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
              className={`group relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-sky)] ${
                isActive
                  ? "border-[var(--border-active)] bg-white/15"
                  : win.isOpen
                    ? "border-white/10 bg-white/5 hover:bg-white/10"
                    : "border-transparent hover:border-white/10 hover:bg-white/10"
              }`}
            >
              <span style={{ color: app.accentColor }}>
                <AppIcon id={app.id} className="h-[18px] w-[18px]" />
              </span>
              {win.isOpen && (
                <span
                  className={`absolute bottom-0.5 h-[3px] rounded-full transition-all ${
                    isActive
                      ? "w-4 bg-[var(--accent-sky)]"
                      : "w-1.5 bg-[var(--text-secondary)]"
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div
        className="flex w-36 flex-col items-end justify-center leading-tight"
        suppressHydrationWarning
      >
        <span className="text-[11px] font-medium text-[var(--text-primary)]">
          {clock ? `${clock.time} IST` : "--:-- IST"}
        </span>
        <span className="text-[10px] text-[var(--text-muted)]">
          {clock ? clock.date : "--/--/----"}
        </span>
      </div>
    </footer>
  );
}
