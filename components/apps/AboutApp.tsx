"use client";

import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

export function AboutApp() {
  const { openApp } = useWindowManager();

  const specs = [
    { label: "Owner", value: PORTFOLIO_PROFILE.name },
    { label: "System Name", value: `${PORTFOLIO_PROFILE.osName} v1.0` },
    { label: "Degree", value: PORTFOLIO_PROFILE.education },
    {
      label: "Institution",
      value: `${PORTFOLIO_PROFILE.institution}, ${PORTFOLIO_PROFILE.university}`,
    },
    { label: "Batch", value: PORTFOLIO_PROFILE.duration },
    { label: "Location", value: PORTFOLIO_PROFILE.location },
    { label: "Website", value: PORTFOLIO_PROFILE.url },
  ];

  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col gap-5 p-5 text-[var(--text-primary)]">
      {/* Header Card */}
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-active)] bg-gradient-to-br from-[var(--accent-cyan)]/25 to-[var(--accent-indigo)]/25 text-xl font-bold text-[var(--accent-cyan)]">
            SP
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--accent-cyan)]">
              System Properties / About Device
            </p>
            <h1 className="text-xl font-semibold">{PORTFOLIO_PROFILE.name}</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {PORTFOLIO_PROFILE.role}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openApp("resume")}
            className="rounded-lg border border-[var(--border-active)] bg-[var(--accent-cyan)]/15 px-3 py-1.5 text-xs font-medium text-[var(--accent-cyan)] transition-colors hover:bg-[var(--accent-cyan)]/25"
          >
            View Resume
          </button>
          <button
            type="button"
            onClick={() => openApp("projects")}
            className="rounded-lg border border-[var(--border-subtle)] bg-white/5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-white/10"
          >
            Explore Projects
          </button>
        </div>
      </div>

      {/* Bio */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-4">
        <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Summary
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {PORTFOLIO_PROFILE.bio}
        </p>
      </div>

      {/* Specifications Table */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Device Specifications
        </h2>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
          {specs.map((item) => (
            <div
              key={item.label}
              className="flex flex-col border-b border-white/5 pb-2"
            >
              <dt className="text-[11px] text-[var(--text-muted)]">
                {item.label}
              </dt>
              <dd className="font-medium text-[var(--text-primary)]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Skills Matrix */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-4">
          <h3 className="mb-2.5 text-xs font-semibold text-[var(--accent-sky)]">
            Languages
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_PROFILE.skills.languages.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-4">
          <h3 className="mb-2.5 text-xs font-semibold text-[var(--accent-indigo)]">
            Frameworks & 3D
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_PROFILE.skills.frameworks.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-4">
          <h3 className="mb-2.5 text-xs font-semibold text-[var(--accent-emerald)]">
            Data & Tooling
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_PROFILE.skills.databasesAndCloud.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="flex flex-wrap items-center gap-3 pb-2 text-xs">
        <a
          href={PORTFOLIO_PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-[var(--border-subtle)] bg-white/5 px-3 py-1.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
        >
          GitHub: @{PORTFOLIO_PROFILE.githubUsername} ↗
        </a>
        <a
          href={PORTFOLIO_PROFILE.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-[var(--border-subtle)] bg-white/5 px-3 py-1.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
        >
          LinkedIn: {PORTFOLIO_PROFILE.linkedinUsername} ↗
        </a>
        <button
          type="button"
          onClick={() => openApp("contact")}
          className="rounded-lg border border-[var(--border-subtle)] bg-white/5 px-3 py-1.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
        >
          Open Mail →
        </button>
      </div>
    </div>
  );
}
