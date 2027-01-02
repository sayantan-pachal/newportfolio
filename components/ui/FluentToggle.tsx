"use client";

interface FluentToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  showStatusLabel?: boolean;
}

/**
 * Shared WinUI 3 pill toggle switch with optional "On" / "Off" status text
 * immediately to the left of the switch track.
 */
export function FluentToggle({
  checked,
  onChange,
  label,
  showStatusLabel = true,
}: FluentToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="group inline-flex shrink-0 cursor-pointer items-center gap-2.5 focus-visible:outline-none"
    >
      {showStatusLabel && (
        <span className="w-[22px] text-right text-[12px] text-[var(--settings-text)]">
          {checked ? "On" : "Off"}
        </span>
      )}
      <span
        className={`relative flex h-[20px] w-[40px] items-center rounded-full border transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[var(--os-accent-ring)] group-focus-visible:ring-offset-1 group-focus-visible:ring-offset-transparent ${
          checked
            ? "border-transparent bg-[var(--os-accent)]"
            : "border-[var(--settings-text-muted)]/60 bg-transparent group-hover:bg-[var(--settings-nav-hover)]"
        }`}
      >
        <span
          className={`h-[12px] w-[12px] rounded-full transition-all ${
            checked
              ? "translate-x-[23px] bg-white"
              : "translate-x-[3px] bg-[var(--settings-text-muted)] group-hover:h-[13px] group-hover:w-[13px]"
          }`}
        />
      </span>
    </button>
  );
}
