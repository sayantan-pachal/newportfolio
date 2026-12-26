"use client";

import { useWindowManager } from "@/lib/windowStore";

export function AndroidNavBar() {
  const { handleBack, goHome, toggleRecents, isRecentsOpen } =
    useWindowManager();

  return (
    <footer
      className="relative z-50 flex h-[52px] w-full shrink-0 items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--surface-android-nav)] px-6"
      aria-label="Android navigation bar"
    >
      <button
        type="button"
        onClick={handleBack}
        aria-label="Back"
        className="flex h-10 w-14 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] active:bg-white/15"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-none stroke-current"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="16,5 6,12 16,19" />
        </svg>
      </button>

      <button
        type="button"
        onClick={goHome}
        aria-label="Home"
        className="flex h-10 w-14 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] active:bg-white/15"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-none stroke-current"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="7" />
        </svg>
      </button>

      <button
        type="button"
        onClick={toggleRecents}
        aria-label="Recents"
        aria-expanded={isRecentsOpen}
        className={`flex h-10 w-14 items-center justify-center rounded-full transition-colors ${
          isRecentsOpen
            ? "bg-white/15 text-[var(--accent-cyan)]"
            : "text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-none stroke-current"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      </button>
    </footer>
  );
}
