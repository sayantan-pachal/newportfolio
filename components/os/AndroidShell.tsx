"use client";

import { AndroidStatusBar } from "./AndroidStatusBar";
import { AndroidNavBar } from "./AndroidNavBar";
import { AppIcon } from "./AppIcon";
import { MobileAppScreen } from "@/components/window/MobileAppScreen";
import { AppRenderer } from "@/components/apps/AppRenderer";
import { OS_APPS, PORTFOLIO_PROFILE } from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

export function AndroidShell() {
  const { windows, isRecentsOpen, openApp, closeApp, closeAllApps, focusApp, toggleRecents } =
    useWindowManager();

  const openApps = OS_APPS.filter((app) => windows[app.id].isOpen);
  const dockApps = OS_APPS.filter((app) => app.pinnedOnDock);

  return (
    <div className="flex h-full w-full flex-col bg-[var(--surface-android-bg)]/90 md:hidden">
      <AndroidStatusBar />

      <main className="relative flex flex-1 flex-col justify-between overflow-hidden p-5">
        {/* Android Home Screen Hero Card */}
        <section
          aria-label="Mobile home screen"
          className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-android-card)]/90 p-5"
        >
          <span className="inline-block rounded-full border border-[var(--border-active)] bg-[var(--accent-cyan)]/10 px-2.5 py-0.5 text-[10px] font-medium text-[var(--accent-cyan)]">
            {PORTFOLIO_PROFILE.osName} Mobile
          </span>
          <h2 className="mt-2.5 text-lg font-semibold text-[var(--text-primary)]">
            {PORTFOLIO_PROFILE.name}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {PORTFOLIO_PROFILE.role} • {PORTFOLIO_PROFILE.location}
          </p>
        </section>

        {/* Home App Grid */}
        <div
          className="my-auto grid grid-cols-3 gap-4 py-6"
          aria-label="Mobile applications"
        >
          {OS_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => openApp(app.id)}
              className="flex flex-col items-center gap-2 text-center active:scale-95"
            >
              <span
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[var(--surface-android-card)] shadow-md"
                style={{ color: app.accentColor }}
              >
                <AppIcon id={app.id} className="h-6 w-6" />
              </span>
              <span className="text-[11px] font-medium text-[var(--text-primary)]">
                {app.shortName}
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Dock */}
        <div
          className="grid grid-cols-4 gap-3 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-android-card)]/85 p-3"
          aria-label="Pinned mobile apps"
        >
          {dockApps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => openApp(app.id)}
              className="flex flex-col items-center gap-1 text-center active:scale-95"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5"
                style={{ color: app.accentColor }}
              >
                <AppIcon id={app.id} className="h-5 w-5" />
              </span>
              <span className="text-[10px] text-[var(--text-secondary)]">
                {app.shortName}
              </span>
            </button>
          ))}
        </div>

        {/* Full-Screen App Activities */}
        {OS_APPS.map((app) => (
          <MobileAppScreen key={app.id} id={app.id}>
            <AppRenderer id={app.id} shell="mobile" />
          </MobileAppScreen>
        ))}

        {/* Recents Card Switcher Overlay */}
        {isRecentsOpen && (
          <div
            role="dialog"
            aria-label="Recent apps"
            className="absolute inset-0 z-40 flex flex-col bg-[#060b14]/95 p-5 backdrop-blur-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent Apps ({openApps.length})
              </h2>
              <button
                type="button"
                onClick={toggleRecents}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[var(--text-secondary)]"
              >
                Done
              </button>
            </div>

            {openApps.length === 0 ? (
              <div className="flex flex-1 items-center justify-center text-xs text-[var(--text-muted)]">
                No recent apps open.
              </div>
            ) : (
              <>
                <div className="flex flex-1 flex-col gap-3 overflow-auto">
                  {openApps.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-android-card)] p-4"
                    >
                      <button
                        type="button"
                        onClick={() => focusApp(app.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5"
                          style={{ color: app.accentColor }}
                        >
                          <AppIcon id={app.id} className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {app.name}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {app.route}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => closeApp(app.id)}
                        aria-label={`Close ${app.name}`}
                        className="ml-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[var(--accent-rose)]"
                      >
                        Close
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={closeAllApps}
                  className="mt-4 w-full rounded-xl border border-white/15 bg-white/10 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  Clear all
                </button>
              </>
            )}
          </div>
        )}
      </main>

      <AndroidNavBar />
    </div>
  );
}
