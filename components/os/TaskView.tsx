"use client";

import { useEffect } from "react";
import { useWindowManager } from "@/lib/windowStore";
import { OS_APPS } from "@/lib/portfolioData";
import { AppIcon } from "./AppIcon";

interface TaskViewProps {
  onClose: () => void;
}

export function TaskView({ onClose }: TaskViewProps) {
  const {
    windows,
    activeAppId,
    browserTabs,
    activeBrowserTabId,
    focusApp,
    closeApp,
    goHome,
    closeAllApps,
  } = useWindowManager();

  const openApps = OS_APPS.filter((app) => windows[app.id]?.isOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-label="Task View"
      onClick={onClose}
      className="fixed inset-x-0 bottom-12 top-0 z-[58] flex flex-col justify-between bg-black/35 p-6 backdrop-blur-md transition-opacity"
    >
      {/* Header bar */}
      <div
        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="text-[18px] font-semibold text-white drop-shadow">
            Task View
          </h2>
          <p className="text-[12px] text-white/75">
            {openApps.length === 0
              ? "No open windows"
              : `${openApps.length} open ${openApps.length === 1 ? "window" : "windows"}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              goHome();
              onClose();
            }}
            className="rounded-[6px] border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            Show Desktop
          </button>
          {openApps.length > 0 && (
            <button
              type="button"
              onClick={() => {
                closeAllApps();
                onClose();
              }}
              className="rounded-[6px] border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-[#c42b1c]"
            >
              Close all
            </button>
          )}
        </div>
      </div>

      {/* Open windows grid */}
      <div
        className="mx-auto my-auto w-full max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        {openApps.length === 0 ? (
          <div className="win11-flyout mx-auto max-w-sm rounded-[12px] p-8 text-center">
            <p className="text-[14px] font-semibold text-[var(--os-text-primary)]">
              Desktop is clear
            </p>
            <p className="mt-1 text-[12px] text-[var(--os-text-muted)]">
              Launch any app from the taskbar, desktop icons, or Start menu.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {openApps.map((app) => {
              const win = windows[app.id];
              const isFocused = activeAppId === app.id && !win.isMinimized;
              const activeBrowserTab =
                app.id === "browser"
                  ? browserTabs.find((t) => t.id === activeBrowserTabId) ??
                    browserTabs[0]
                  : null;
              const displayTitle = activeBrowserTab
                ? `${activeBrowserTab.title} — SayantanOS Browser`
                : app.name;
              return (
                <div
                  key={app.id}
                  onClick={() => {
                    focusApp(app.id);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      focusApp(app.id);
                      onClose();
                    }
                  }}
                  className={`win11-flyout group relative flex h-[172px] cursor-pointer flex-col overflow-hidden rounded-[10px] border transition-all hover:scale-[1.02] ${
                    isFocused
                      ? "border-[var(--os-accent-ring)] ring-1 ring-[var(--os-accent-ring)]/50"
                      : "border-[var(--os-border-window)] hover:border-[var(--os-accent-ring)]/70"
                  }`}
                >
                  {/* Card header */}
                  <div className="flex h-9 shrink-0 items-center justify-between border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] px-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <AppIcon id={app.id} className="h-4 w-4 shrink-0" />
                      <span className="truncate text-[12px] font-medium text-[var(--os-text-primary)]">
                        {displayTitle}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeApp(app.id);
                      }}
                      aria-label={`Close ${app.name}`}
                      className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[var(--os-text-muted)] transition-colors hover:bg-[#c42b1c] hover:text-white"
                    >
                      ×
                    </button>
                  </div>

                  {/* Preview body */}
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
                    <AppIcon id={app.id} className="h-10 w-10 opacity-90" />
                    <p className="line-clamp-2 text-[11px] leading-snug text-[var(--os-text-muted)]">
                      {app.description}
                    </p>
                    <span className="text-[10px] font-medium text-[var(--os-accent-ring)]">
                      {win.isMinimized
                        ? "Minimized · Click to restore"
                        : isFocused
                          ? "Active window"
                          : "Open · Click to focus"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Desktop pill indicator */}
      <div className="mx-auto flex justify-center">
        <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[11px] text-white/75 backdrop-blur-md">
          Press Esc or click outside to return
        </span>
      </div>
    </div>
  );
}
