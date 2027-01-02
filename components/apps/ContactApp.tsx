"use client";

import { useRef, useState, type FormEvent } from "react";
import { PORTFOLIO_PROFILE, SOCIALS } from "@/lib/portfolioData";
import { UserAvatar } from "@/components/os/UserAvatar";
import { SmartLink } from "@/components/ui/SmartLink";

function SocialBrandIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  if (key.includes("github")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12.02c0 4.42 2.87 8.18 6.84 9.5.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10.02 10.02 0 0 0 22 12.02C22 6.48 17.52 2 12 2z" />
      </svg>
    );
  }
  if (key.includes("linkedin")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#38bdf8]" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (key.includes("twitter") || key === "x") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true">
        <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24H16.17l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25H8.08l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" />
      </svg>
    );
  }
  if (key.includes("instagram")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-none stroke-[#f472b6]" strokeWidth="1.9" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" className="fill-[#f472b6] stroke-none" />
      </svg>
    );
  }
  if (key.includes("facebook")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#60a5fa]" aria-hidden="true">
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12z" />
      </svg>
    );
  }
  if (key.includes("discord")) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#818cf8]" aria-hidden="true">
        <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.1 16.1 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-none stroke-current" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function formatSocialLabel(social: string): string {
  return social.toLowerCase() === "twitter" ? "X" : social;
}

export function ContactApp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const buildMailtoHref = () => {
    const s = subject.trim() || `Message from ${name.trim() || "Visitor"}`;
    const bodyParts = [
      message.trim(),
      "",
      name.trim() || email.trim()
        ? `— ${[name.trim(), email.trim()].filter(Boolean).join(" · ")}`
        : "",
    ].filter((line, idx, arr) => line !== "" || (idx === 1 && arr[2] !== ""));
    return `mailto:${PORTFOLIO_PROFILE.email}?subject=${encodeURIComponent(
      s
    )}&body=${encodeURIComponent(bodyParts.join("\n"))}`;
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const resetComposer = () => {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setError(null);
    setNotice(null);
    nameInputRef.current?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email address, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    window.open(buildMailtoHref(), "_self");
    setNotice(
      "Draft prepared in your email app. You can also copy the draft below."
    );
  };

  const handleCopyDraft = () => {
    const draft = [
      `To: ${PORTFOLIO_PROFILE.email}`,
      name.trim() || email.trim()
        ? `From: ${[name.trim(), email.trim()].filter(Boolean).join(" <")}${
            email.trim() && name.trim() ? ">" : ""
          }`
        : "",
      `Subject: ${subject.trim() || "(No subject)"}`,
      "",
      message.trim(),
    ]
      .filter(Boolean)
      .join("\n");
    handleCopy("draft", draft);
  };

  return (
    <div className="flex h-full flex-col bg-transparent text-[var(--os-text-primary)] md:flex-row">
      {/* Left Directory / Account Rail — compact spacing fits all 6 links cleanly */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-3 md:w-[252px] md:border-b-0 md:border-r">
        {/* Quiet secondary action so Send remains the single bright primary button */}
        <button
          type="button"
          onClick={resetComposer}
          className="mb-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] border border-black/[0.12] bg-black/[0.03] text-[12px] font-medium text-[var(--os-text-primary)] transition-colors hover:bg-black/[0.07] dark:border-white/[0.14] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="8" y1="3" x2="8" y2="13" />
            <line x1="3" y1="8" x2="13" y2="8" />
          </svg>
          <span>New message</span>
        </button>

        {/* Account Summary */}
        <div className="mb-3 flex items-start gap-2.5 px-1.5 py-1">
          <UserAvatar size={36} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-[var(--os-text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[11px] text-[var(--os-text-muted)]">
                {PORTFOLIO_PROFILE.email}
              </span>
              <button
                type="button"
                onClick={() => handleCopy("email", PORTFOLIO_PROFILE.email)}
                title="Copy email"
                aria-label="Copy email address"
                className="shrink-0 text-[var(--os-text-muted)] hover:text-[var(--os-text-primary)]"
              >
                {copiedKey === "email" ? (
                  <svg viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-[#4ade80]" strokeWidth="2" aria-hidden="true">
                    <polyline points="3 8.5 6.5 12 13 4.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-current" strokeWidth="1.4" aria-hidden="true">
                    <rect x="5" y="5" width="8" height="8" rx="1.2" />
                    <path d="M3 10.5V4a1 1 0 0 1 1-1h6.5" />
                  </svg>
                )}
              </button>
            </div>
            <p className="mt-1 flex items-start gap-2 text-[11px] leading-snug text-[var(--os-text-muted)]">
              <span
                className="mt-[5px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#4ade80]"
                aria-hidden="true"
              />
              <span>Open to internships</span>
            </p>
          </div>
        </div>

        {/* Links (all 6 visible at default window height; thin scrollbar if resized short) */}
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
            Links
          </p>
          <nav className="flex flex-col gap-0.5" aria-label="Links">
            {SOCIALS.map((s) => {
              const label = formatSocialLabel(s.social);
              return (
                <SmartLink
                  key={s.id}
                  href={s.url}
                  browserTitle={`${label} — ${s.username}`}
                  className="group flex items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-[12px] transition-colors hover:bg-[var(--settings-nav-hover)]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <SocialBrandIcon name={s.social} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium leading-tight text-[var(--os-text-primary)]">
                        {label}
                      </span>
                      <span className="block truncate text-[10.5px] leading-tight text-[var(--os-text-muted)]">
                        {s.username}
                      </span>
                    </span>
                  </span>
                  <span className="text-[11px] text-[var(--os-text-muted)] opacity-0 transition-opacity group-hover:opacity-100">
                    ↗
                  </span>
                </SmartLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-2 border-t border-[var(--os-border-subtle)] px-2 pt-2 text-[11px] text-[var(--os-text-muted)]">
          {PORTFOLIO_PROFILE.location}
        </div>
      </aside>

      {/* Right Pane: Desktop Mail Composer */}
      <form onSubmit={handleSubmit} className="flex min-w-0 flex-1 flex-col">
        {/* Command Toolbar — Send is the single bright primary action */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--settings-border)] px-4 py-2.5">
          <button
            type="submit"
            className="fluent-btn-primary inline-flex h-8 items-center gap-1.5 rounded-[6px] px-4 text-[12.5px] font-semibold"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2 7 9" />
              <path d="M14 2 9.5 14 7 9 2 6.5z" />
            </svg>
            <span>Send</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy("email", PORTFOLIO_PROFILE.email)}
            className="inline-flex h-8 items-center rounded-[6px] border border-black/[0.1] bg-black/[0.04] px-3 text-[12px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-black/[0.08] hover:text-[var(--os-text-primary)] dark:border-white/[0.12] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
          >
            {copiedKey === "email" ? "Copied!" : "Copy email"}
          </button>

          <a
            href={buildMailtoHref()}
            className="inline-flex h-8 items-center rounded-[6px] px-2.5 text-[12px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
          >
            Open in Mail app ↗
          </a>

          <div className="flex-1" />

          <button
            type="button"
            onClick={resetComposer}
            className="inline-flex h-8 items-center rounded-[6px] px-2.5 text-[12px] font-medium text-[var(--os-text-muted)] transition-colors hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
          >
            Clear
          </button>
        </div>

        {/* Validation / Honest Status Banner */}
        {error && (
          <div className="border-b border-[#f43f5e]/30 bg-[#f43f5e]/12 px-5 py-2 text-[12px] text-[#be123c] dark:text-[#fda4af]">
            {error}
          </div>
        )}
        {notice && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#10b981]/30 bg-[#10b981]/12 px-5 py-2 text-[12px] text-[#047857] dark:text-[#6ee7b7]">
            <span>{notice}</span>
            <button
              type="button"
              onClick={handleCopyDraft}
              className="rounded-[4px] bg-black/[0.08] px-2.5 py-0.5 text-[11px] font-medium hover:bg-black/[0.14] dark:bg-white/[0.12] dark:hover:bg-white/[0.2]"
            >
              {copiedKey === "draft" ? "Draft copied!" : "Copy draft"}
            </button>
          </div>
        )}

        {/* Hairline-Divided Header Rows */}
        <div className="divide-y divide-[var(--settings-border)] border-b border-[var(--settings-border)] text-[12.5px]">
          <div className="flex items-center gap-3 px-5 py-2.5">
            <span className="w-16 shrink-0 text-[var(--os-text-muted)]">To</span>
            <span className="inline-flex items-center gap-2 rounded-full border-0 bg-black/[0.06] py-0.5 pl-1 pr-2.5 text-[12px] font-medium text-[var(--os-text-primary)] dark:bg-white/[0.07]">
              <UserAvatar size={18} />
              <span>{PORTFOLIO_PROFILE.email}</span>
            </span>
          </div>

          <div className="flex flex-col gap-2 px-5 py-2.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="w-16 shrink-0 text-[var(--os-text-muted)]">
              From
            </span>
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                aria-label="Your name"
                className="min-w-0 bg-transparent py-0.5 text-[12.5px] text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Your email"
                className="min-w-0 bg-transparent py-0.5 text-[12.5px] text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] focus:outline-none sm:border-l sm:border-[var(--settings-border)] sm:pl-3"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 px-5 py-2.5">
            <span className="w-16 shrink-0 text-[var(--os-text-muted)]">
              Subject
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              aria-label="Subject"
              className="min-w-0 flex-1 bg-transparent py-0.5 text-[12.5px] font-medium text-[var(--os-text-primary)] placeholder:font-normal placeholder:text-[var(--os-text-muted)] focus:outline-none"
            />
          </div>
        </div>

        {/* Full-Height Compose Canvas */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message..."
          aria-label="Message body"
          className="min-h-[180px] flex-1 resize-none bg-transparent px-5 py-4 text-[13px] leading-relaxed text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] [scrollbar-width:thin] focus:outline-none"
        />

        {/* Slim Composer Footer */}
        <div className="flex shrink-0 items-center justify-between border-t border-[var(--settings-border)] px-5 py-2 text-[11px] text-[var(--os-text-muted)]">
          <span>Opens your email app with this draft</span>
          <span className="font-sans tabular-nums">{message.length} chars</span>
        </div>
      </form>
    </div>
  );
}
