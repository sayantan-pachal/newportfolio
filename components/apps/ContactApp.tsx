"use client";

import { useState, type FormEvent } from "react";
import { PORTFOLIO_PROFILE, SOCIALS } from "@/lib/portfolioData";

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
    <div className="mx-auto flex h-full max-w-3xl flex-col gap-5 p-6 text-[var(--os-text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--os-border-subtle)] pb-3.5">
        <div>
          <h1 className="text-[17px] font-semibold">Mail / Contact</h1>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {PORTFOLIO_PROFILE.availability} · {PORTFOLIO_PROFILE.location}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleCopy("email", PORTFOLIO_PROFILE.email)}
          className="fluent-btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
        >
          {copied === "email"
            ? "Copied email!"
            : `Copy ${PORTFOLIO_PROFILE.email}`}
        </button>
      </div>

      {/* Real Social Links Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {SOCIALS.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="fluent-card fluent-card-interactive rounded-xl p-3 text-xs"
          >
            <p className="text-[10px] font-medium text-[var(--os-text-muted)]">
              {s.social}
            </p>
            <p className="mt-0.5 truncate font-semibold text-[var(--os-text-primary)]">
              {s.username} ↗
            </p>
          </a>
        ))}
      </div>

      {/* Mail Composer */}
      {sent ? (
        <div className="rounded-xl border border-[#10b981]/35 bg-[#10b981]/12 p-5 text-sm">
          <p className="font-semibold text-[#059669] dark:text-[#34d399]">
            Message validated!
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--os-text-secondary)]">
            Thanks, {name}. You can also email me directly at{" "}
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              className="font-medium text-[var(--os-accent)] underline"
            >
              {PORTFOLIO_PROFILE.email}
            </a>
            .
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
            className="fluent-btn-secondary mt-3 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            Compose Another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5 pb-4">
          {error && (
            <p className="rounded-lg border border-[#f43f5e]/40 bg-[#f43f5e]/12 px-3 py-2 text-xs text-[#be123c] dark:text-[#fda4af]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-[var(--os-text-secondary)]">
                Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="fluent-input w-full rounded-lg px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-[var(--os-text-secondary)]">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="fluent-input w-full rounded-lg px-3 py-2 text-xs"
              />
            </label>
          </div>

          <label className="block text-xs">
            <span className="mb-1.5 block font-medium text-[var(--os-text-secondary)]">
              Subject (optional)
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Internship, collaboration, or question"
              className="fluent-input w-full rounded-lg px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs">
            <span className="mb-1.5 block font-medium text-[var(--os-text-secondary)]">
              Message
            </span>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              className="fluent-input w-full resize-none rounded-lg px-3 py-2 text-xs"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              className="text-xs text-[var(--os-text-muted)] hover:text-[var(--os-accent)]"
            >
              Or open your default mail app ↗
            </a>
            <button
              type="submit"
              className="fluent-btn-primary rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Send Message
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
