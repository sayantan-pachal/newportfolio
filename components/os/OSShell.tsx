import { DesktopHeader } from "@/components/os/DesktopHeader";
import { Taskbar } from "@/components/os/Taskbar";
import { AndroidStatusBar } from "@/components/os/AndroidStatusBar";
import { AndroidNavBar } from "@/components/os/AndroidNavBar";
import { OS_APPS, PORTFOLIO_PROFILE } from "@/lib/portfolioData";

interface OSShellProps {
  initialPath?: string;
}

export function OSShell({ initialPath = "/" }: OSShellProps) {
  return (
    <div className="os-wallpaper relative h-dvh w-screen overflow-hidden text-[var(--text-primary)]">
      {/* Desktop Shell (Windows-inspired, >= 768px) */}
      <div className="hidden h-full w-full flex-col md:flex">
        <DesktopHeader initialPath={initialPath} />

        <main className="relative flex flex-1 items-center justify-center p-6">
          <section
            aria-label="Desktop workspace"
            className="glass-window flex max-w-lg flex-col items-center gap-3 rounded-xl px-8 py-7 text-center"
          >
            <span className="rounded-full border border-[var(--border-active)] bg-[var(--accent-cyan)]/10 px-3 py-1 text-[11px] font-medium tracking-wide text-[var(--accent-cyan)]">
              {PORTFOLIO_PROFILE.osName} • Desktop Shell Ready
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {PORTFOLIO_PROFILE.bio}
            </p>
            <p className="font-mono text-[11px] text-[var(--text-muted)]">
              Active route: {initialPath}
            </p>
          </section>
        </main>

        <Taskbar />
      </div>

      {/* Mobile Shell (Android-inspired, < 768px) */}
      <div className="flex h-full w-full flex-col bg-[var(--surface-android-bg)]/85 md:hidden">
        <AndroidStatusBar />

        <main className="flex flex-1 flex-col justify-between p-5">
          <section
            aria-label="Mobile home screen"
            className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-android-card)]/85 p-5"
          >
            <span className="inline-block rounded-full border border-[var(--border-active)] bg-[var(--accent-cyan)]/10 px-2.5 py-0.5 text-[10px] font-medium text-[var(--accent-cyan)]">
              Android Shell Ready
            </span>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {PORTFOLIO_PROFILE.role}
            </p>
            <p className="mt-2 font-mono text-[10px] text-[var(--text-muted)]">
              Route: {initialPath}
            </p>
          </section>

          <div
            className="grid grid-cols-4 gap-3 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-android-card)]/70 p-3"
            aria-label="Pinned mobile apps"
          >
            {OS_APPS.filter((app) => app.pinnedOnDock).map((app) => (
              <div
                key={app.id}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-sm font-semibold"
                  style={{ color: app.accentColor }}
                  aria-hidden="true"
                >
                  {app.shortName[0]}
                </span>
                <span className="text-[10px] text-[var(--text-secondary)]">
                  {app.shortName}
                </span>
              </div>
            ))}
          </div>
        </main>

        <AndroidNavBar />
      </div>
    </div>
  );
}
