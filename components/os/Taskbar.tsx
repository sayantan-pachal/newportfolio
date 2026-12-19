"use client";

import { useEffect, useState } from "react";
import { OS_APPS, type AppId } from "@/lib/portfolioData";

interface TaskbarProps {
  activeAppId?: AppId | null;
}

function AppGlyph({ id, color }: { id: AppId; color: string }) {
  return (
    <span
      className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-[11px] font-semibold"
      style={{ color }}
      aria-hidden="true"
    >
      {id === "about" && "i"}
      {id === "resume" && "R"}
      {id === "projects" && "P"}
      {id === "github" && "G"}
      {id === "terminal" && ">_"}
      {id === "runner" && "{}"}
      {id === "contact" && "@"}
    </span>
  );
}

export function Taskbar({ activeAppId = null }: TaskbarProps) {
  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null
  );

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock({
        time: now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        date: now.toLocaleDateString([], {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
      });
    };

    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const pinnedApps = OS_APPS.filter((app) => app.pinnedOnTaskbar);

  return (
    <footer
      className="glass-chrome flex h-12 w-full shrink-0 items-center justify-between border-t px-3"
      aria-label="Desktop taskbar"
    >
      <div className="hidden w-32 items-center gap-2 text-[11px] text-[var(--text-muted)] lg:flex">
        <span>Win Shell</span>
      </div>

      <nav
        className="flex items-center gap-1.5"
        aria-label="Pinned taskbar applications"
      >
        <button
          type="button"
          title="Start Menu"
          aria-label="Start Menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent transition-colors hover:border-white/10 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-sky)]"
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

        {pinnedApps.map((app) => {
          const isActive = activeAppId === app.id;
          return (
            <button
              key={app.id}
              type="button"
              title={app.name}
              aria-label={app.name}
              className="group relative flex h-9 w-9 items-center justify-center rounded-lg border border-transparent transition-colors hover:border-white/10 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-sky)]"
            >
              <AppGlyph id={app.id} color={app.accentColor} />
              {isActive && (
                <span
                  className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[var(--accent-sky)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div
        className="flex w-32 flex-col items-end justify-center leading-tight"
        suppressHydrationWarning
      >
        <span className="text-[11px] font-medium text-[var(--text-primary)]">
          {clock ? clock.time : "--:--"}
        </span>
        <span className="text-[10px] text-[var(--text-muted)]">
          {clock ? clock.date : "--/--/----"}
        </span>
      </div>
    </footer>
  );
}
