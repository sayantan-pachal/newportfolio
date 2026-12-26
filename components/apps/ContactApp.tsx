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
    <div className="mx-auto flex h-full max-w-3xl flex-col gap-5 p-6 text-[#f8fafc]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
        <div>
          <h1 className="text-[17px] font-semibold text-[#f8fafc]">
            Mail / Contact
          </h1>
          <p className="text-xs text-[#cbd5e1]">
            Send a message or copy a direct link below.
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

      {/* Quick Social Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <a
          href={PORTFOLIO_PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="fluent-card fluent-card-interactive rounded-xl p-3.5 text-xs"
        >
          <p className="text-[11px] font-medium text-[#94a3b8]">GitHub</p>
          <p className="mt-0.5 font-semibold text-[#f8fafc]">
            @{PORTFOLIO_PROFILE.githubUsername} ↗
          </p>
        </a>
        <a
          href={PORTFOLIO_PROFILE.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="fluent-card fluent-card-interactive rounded-xl p-3.5 text-xs"
        >
          <p className="text-[11px] font-medium text-[#94a3b8]">LinkedIn</p>
          <p className="mt-0.5 font-semibold text-[#f8fafc]">
            {PORTFOLIO_PROFILE.linkedinUsername} ↗
          </p>
        </a>
        <button
          type="button"
          onClick={() => handleCopy("url", PORTFOLIO_PROFILE.url)}
          className="fluent-card fluent-card-interactive rounded-xl p-3.5 text-left text-xs"
        >
          <p className="text-[11px] font-medium text-[#94a3b8]">Portfolio URL</p>
          <p className="mt-0.5 font-semibold text-[#60cdff]">
            {copied === "url" ? "Copied link!" : "sayantanpachal.me"}
          </p>
        </button>
      </div>

      {/* Mail Composer */}
      {sent ? (
        <div className="rounded-xl border border-[#10b981]/35 bg-[#10b981]/12 p-5 text-sm">
          <p className="font-semibold text-[#34d399]">
            Message validated and queued!
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#cbd5e1]">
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
            className="fluent-btn-secondary mt-3 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            Compose Another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5 pb-4">
          {error && (
            <p className="rounded-lg border border-[#f43f5e]/40 bg-[#f43f5e]/12 px-3 py-2 text-xs text-[#fda4af]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-[#cbd5e1]">
                Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-white/[0.12] bg-[rgba(12,15,22,0.85)] px-3 py-2 text-xs text-[#f8fafc] outline-none placeholder:text-[#94a3b8]/70 focus:border-[#60cdff]"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-[#cbd5e1]">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/[0.12] bg-[rgba(12,15,22,0.85)] px-3 py-2 text-xs text-[#f8fafc] outline-none placeholder:text-[#94a3b8]/70 focus:border-[#60cdff]"
              />
            </label>
          </div>

          <label className="block text-xs">
            <span className="mb-1.5 block font-medium text-[#cbd5e1]">
              Subject (optional)
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Project collaboration, internship, or hello"
              className="w-full rounded-lg border border-white/[0.12] bg-[rgba(12,15,22,0.85)] px-3 py-2 text-xs text-[#f8fafc] outline-none placeholder:text-[#94a3b8]/70 focus:border-[#60cdff]"
            />
          </label>

          <label className="block text-xs">
            <span className="mb-1.5 block font-medium text-[#cbd5e1]">
              Message
            </span>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              className="w-full resize-none rounded-lg border border-white/[0.12] bg-[rgba(12,15,22,0.85)] px-3 py-2 text-xs text-[#f8fafc] outline-none placeholder:text-[#94a3b8]/70 focus:border-[#60cdff]"
            />
          </label>

          <div className="flex justify-end">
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
