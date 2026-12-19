import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";

interface DesktopHeaderProps {
  initialPath: string;
}

export function DesktopHeader({ initialPath }: DesktopHeaderProps) {
  return (
    <header className="glass-chrome flex h-8 w-full shrink-0 items-center justify-between border-b px-4 text-xs text-[var(--text-secondary)]">
      <div className="flex items-center gap-2.5">
        <span
          className="inline-block h-2 w-2 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_8px_var(--accent-cyan)]"
          aria-hidden="true"
        />
        <span className="font-medium tracking-wide text-[var(--text-primary)]">
          {PORTFOLIO_PROFILE.osName}
        </span>
        <span className="text-[var(--text-muted)]">/</span>
        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
          {initialPath}
        </span>
      </div>

      <div className="flex items-center gap-4 text-[11px]">
        <span>{PORTFOLIO_PROFILE.role}</span>
        <span className="inline-flex items-center gap-1.5 text-[var(--accent-emerald)]">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]"
            aria-hidden="true"
          />
          Online
        </span>
      </div>
    </header>
  );
}
