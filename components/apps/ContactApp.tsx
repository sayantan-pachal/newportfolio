"use client";

import { useState, type FormEvent } from "react";
import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";

export function ContactApp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email address, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSent(true);
  };

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col gap-5 p-5 text-[var(--text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h1 className="text-base font-semibold">Mail / Contact</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Send a message or copy a direct link below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleCopy("email", PORTFOLIO_PROFILE.email)}
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-white"
        >
          {copied === "email"
            ? "Copied email!"
            : `Copy ${PORTFOLIO_PROFILE.email}`}
        </button>
      </div>

      {/* Quick Social Cards */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <a
          href={PORTFOLIO_PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-3 text-xs transition-colors hover:border-[var(--border-active)]"
        >
          <p className="text-[10px] text-[var(--text-muted)]">GitHub</p>
          <p className="mt-0.5 font-medium text-[var(--text-primary)]">
            @{PORTFOLIO_PROFILE.githubUsername} ↗
          </p>
        </a>
        <a
          href={PORTFOLIO_PROFILE.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-3 text-xs transition-colors hover:border-[var(--border-active)]"
        >
          <p className="text-[10px] text-[var(--text-muted)]">LinkedIn</p>
          <p className="mt-0.5 font-medium text-[var(--text-primary)]">
            {PORTFOLIO_PROFILE.linkedinUsername} ↗
          </p>
        </a>
        <button
          type="button"
          onClick={() => handleCopy("url", PORTFOLIO_PROFILE.url)}
          className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-3 text-left text-xs transition-colors hover:border-[var(--border-active)]"
        >
          <p className="text-[10px] text-[var(--text-muted)]">Portfolio URL</p>
          <p className="mt-0.5 font-medium text-[var(--accent-cyan)]">
            {copied === "url" ? "Copied link!" : "sayantanpachal.me"}
          </p>
        </button>
      </div>

      {/* Mail Composer */}
      {sent ? (
        <div className="rounded-xl border border-[var(--accent-emerald)]/30 bg-[var(--accent-emerald)]/10 p-5 text-sm">
          <p className="font-semibold text-[var(--accent-emerald)]">
            Message validated and queued!
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Thanks, {name}. Connect this form to your preferred email API route
            (e.g. Resend / EmailJS) when deploying to deliver live emails.
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setName("");
              setEmail("");
              setSubject("");
              setMessage("");
            }}
            className="mt-3 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[var(--text-primary)] hover:bg-white/10"
          >
            Compose Another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 pb-4">
          {error && (
            <p className="rounded-lg border border-[var(--accent-rose)]/40 bg-[var(--accent-rose)]/10 px-3 py-2 text-xs text-[var(--accent-rose)]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="mb-1 block text-[var(--text-muted)]">Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[#060b14] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-sky)]"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block text-[var(--text-muted)]">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[#060b14] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-sky)]"
              />
            </label>
          </div>

          <label className="block text-xs">
            <span className="mb-1 block text-[var(--text-muted)]">
              Subject (optional)
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Project collaboration, internship, or hello"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[#060b14] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-sky)]"
            />
          </label>

          <label className="block text-xs">
            <span className="mb-1 block text-[var(--text-muted)]">Message</span>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[#060b14] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-sky)]"
            />
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg border border-[var(--border-active)] bg-[var(--accent-cyan)]/20 px-4 py-2 text-xs font-semibold text-[var(--accent-cyan)] transition-colors hover:bg-[var(--accent-cyan)]/30"
            >
              Send Message
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
