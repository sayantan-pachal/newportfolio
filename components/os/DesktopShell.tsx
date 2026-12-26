"use client";

import { DesktopHeader } from "./DesktopHeader";
import { Taskbar } from "./Taskbar";
import { AppIcon } from "./AppIcon";
import { WindowFrame } from "@/components/window/WindowFrame";
import { AppRenderer } from "@/components/apps/AppRenderer";
import { OS_APPS, PORTFOLIO_PROFILE } from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

export function DesktopShell() {
  const {
    activeAppId,
    windows,
    isStartMenuOpen,
    openApp,
    closeStartMenu,
    goHome,
  } = useWindowManager();

  const headerPath = activeAppId
    ? (() => {
        const stack = windows[activeAppId].routeStack;
        const top = stack[stack.length - 1] ?? "";
        return top ? `/${activeAppId}/${top}` : `/${activeAppId}`;
      })()
    : "/";

  return (
    <div className="hidden h-full w-full flex-col md:flex">
      <DesktopHeader initialPath={headerPath} />

      <main
        className="relative flex-1 overflow-hidden p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget && isStartMenuOpen) {
            closeStartMenu();
          }
        }}
      >
        {/* Subtle centered desktop welcome badge (visible when no windows cover it) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="flex max-w-md flex-col items-center gap-2 text-center opacity-85">
            <span className="rounded-full border border-[var(--border-active)] bg-[var(--accent-cyan)]/10 px-3 py-1 text-[11px] font-medium tracking-wide text-[var(--accent-cyan)]">
              {PORTFOLIO_PROFILE.osName}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] drop-shadow">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {PORTFOLIO_PROFILE.role} • {PORTFOLIO_PROFILE.institution}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Double-click or click any desktop icon to launch an app
            </p>
          </div>
        </div>

        {/* Left-pinned Desktop Icon Column */}
        <div
          className="relative z-10 flex w-[92px] flex-col gap-3"
          aria-label="Desktop applications"
        >
          {OS_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => openApp(app.id)}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-transparent p-2 text-center transition-colors hover:border-white/15 hover:bg-white/10 focus-visible:border-[var(--border-active)] focus-visible:bg-white/10 focus-visible:outline-none"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0b1526]/80 shadow-lg transition-transform group-hover:scale-105"
                style={{ color: app.accentColor }}
              >
                <AppIcon id={app.id} className="h-5 w-5" />
              </span>
              <span className="text-[12px] font-medium leading-tight text-[var(--text-primary)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {app.name}
              </span>
            </button>
          ))}
        </div>

        {/* Floating App Windows */}
        {OS_APPS.map((app) => (
          <WindowFrame key={app.id} id={app.id}>
            <AppRenderer id={app.id} />
          </WindowFrame>
        ))}

        {/* Start Menu Popup */}
        {isStartMenuOpen && (
          <div
            role="dialog"
            aria-label="Start Menu"
            className="glass-window absolute bottom-3 left-1/2 z-[60] w-[420px] -translate-x-1/2 overflow-hidden rounded-2xl p-4"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {PORTFOLIO_PROFILE.osName}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {PORTFOLIO_PROFILE.name} • {PORTFOLIO_PROFILE.university}
                </p>
              </div>
              <button
                type="button"
                onClick={goHome}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
              >
                Show Desktop
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {OS_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-2 rounded-xl border border-transparent bg-white/[0.03] p-3 text-center transition-colors hover:border-[var(--border-active)] hover:bg-white/10"
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5"
                    style={{ color: app.accentColor }}
                  >
                    <AppIcon id={app.id} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-[11px] font-medium text-[var(--text-primary)]">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
              <div className="flex gap-3">
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--accent-cyan)]"
                >
                  GitHub ↗
                </a>
                <a
                  href={PORTFOLIO_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--accent-cyan)]"
                >
                  LinkedIn ↗
                </a>
              </div>
              <button
                type="button"
                onClick={closeStartMenu}
                className="text-[var(--text-muted)] hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </main>

      <Taskbar />
    </div>
  );
}
