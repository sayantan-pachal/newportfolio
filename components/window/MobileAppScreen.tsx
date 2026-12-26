"use client";

import type { ReactNode } from "react";
import { AppIcon } from "@/components/os/AppIcon";
import { useWindowManager } from "@/lib/windowStore";
import type { AppId } from "@/lib/portfolioData";

interface MobileAppScreenProps {
  id: AppId;
  children: ReactNode;
}

export function MobileAppScreen({ id, children }: MobileAppScreenProps) {
  const { apps, windows, activeAppId, handleBack, closeApp } =
    useWindowManager();
  const app = apps[id];
  const win = windows[id];

  const isVisible = win.isOpen && !win.isMinimized && activeAppId === id;

  if (!win.isOpen) return null;

  return (
    <section
      aria-label={`${app.name} screen`}
      className={`absolute inset-0 z-20 flex flex-col bg-[var(--surface-android-bg)] transition-transform duration-200 ${
        isVisible ? "flex translate-y-0" : "hidden translate-y-6"
      }`}
    >
      {/* Android Material Top App Bar */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-android-card)] px-2">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Back"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-current"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>

          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/5"
            style={{ color: app.accentColor }}
          >
            <AppIcon id={id} className="h-4 w-4" />
          </span>

          <h2 className="ml-1 truncate text-sm font-semibold text-[var(--text-primary)]">
            {app.name}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => closeApp(id)}
          aria-label={`Close ${app.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-white/10 hover:text-[var(--accent-rose)]"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4 stroke-current"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="5" y1="5" x2="15" y2="15" />
            <line x1="15" y1="5" x2="5" y2="15" />
          </svg>
        </button>
      </div>

      {/* App Content */}
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </section>
  );
}
