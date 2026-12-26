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
    <div className="mx-auto flex h-full max-w-4xl flex-col gap-5 p-6 text-[#f8fafc]">
      {/* Header Card */}
      <div className="fluent-card flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#60cdff]/35 bg-gradient-to-br from-[#0078d4]/45 to-[#4f46e5]/40 text-xl font-bold text-[#f8fafc] shadow-[0_0_24px_rgba(0,120,212,0.28)]">
            SP
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
              System Properties / About Device
            </p>
            <h1 className="text-xl font-semibold text-[#f8fafc]">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="text-xs text-[#cbd5e1]">{PORTFOLIO_PROFILE.role}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openApp("resume")}
            className="fluent-btn-primary rounded-lg px-3.5 py-1.5 text-xs font-semibold"
          >
            View Resume
          </button>
          <button
            type="button"
            onClick={() => openApp("projects")}
            className="fluent-btn-secondary rounded-lg px-3.5 py-1.5 text-xs font-medium"
          >
            Explore Projects
          </button>
        </div>
      </div>

      {/* Bio */}
      <div className="fluent-card rounded-xl p-5">
        <h2 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
          Summary
        </h2>
        <p className="text-[13px] leading-relaxed text-[#cbd5e1]">
          {PORTFOLIO_PROFILE.bio}
        </p>
      </div>

      {/* Specifications Table */}
      <div className="fluent-card rounded-xl p-5">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
          Device Specifications
        </h2>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {specs.map((item) => (
            <div
              key={item.label}
              className="flex flex-col border-b border-white/[0.07] pb-2"
            >
              <dt className="text-[11px] font-medium text-[#94a3b8]">
                {item.label}
              </dt>
              <dd className="mt-0.5 text-[13px] font-medium text-[#f8fafc]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Skills Matrix */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="fluent-card rounded-xl p-4">
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
            Languages
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_PROFILE.skills.languages.map((skill) => (
              <span key={skill} className="fluent-pill rounded-md px-2 py-0.5">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="fluent-card rounded-xl p-4">
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
            Frameworks & 3D
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_PROFILE.skills.frameworks.map((skill) => (
              <span key={skill} className="fluent-pill rounded-md px-2 py-0.5">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="fluent-card rounded-xl p-4">
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#60cdff]">
            Data & Tooling
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_PROFILE.skills.databasesAndCloud.map((skill) => (
              <span key={skill} className="fluent-pill rounded-md px-2 py-0.5">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="flex flex-wrap items-center gap-2.5 pb-3 text-xs">
        <a
          href={PORTFOLIO_PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="fluent-btn-secondary rounded-lg px-3 py-1.5 font-medium"
        >
          GitHub: @{PORTFOLIO_PROFILE.githubUsername} ↗
        </a>
        <a
          href={PORTFOLIO_PROFILE.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="fluent-btn-secondary rounded-lg px-3 py-1.5 font-medium"
        >
          LinkedIn: {PORTFOLIO_PROFILE.linkedinUsername} ↗
        </a>
        <button
          type="button"
          onClick={() => openApp("contact")}
          className="fluent-btn-secondary rounded-lg px-3 py-1.5 font-medium"
        >
          Open Mail →
        </button>
      </div>
    </div>
  );
}
