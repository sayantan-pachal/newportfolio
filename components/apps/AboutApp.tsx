"use client";

import {
  ACHIEVEMENTS,
  BADGES,
  CERTIFICATIONS,
  EDUCATION,
  PORTFOLIO_PROFILE,
  RESUME_DOC_ID,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

export function AboutApp() {
  const { openApp, openDocument } = useWindowManager();

  const specs = [
    {
      label: "Owner",
      value: `${PORTFOLIO_PROFILE.name} (${PORTFOLIO_PROFILE.nickname})`,
    },
    {
      label: "System",
      value: `${PORTFOLIO_PROFILE.osName} ${PORTFOLIO_PROFILE.osBuild}`,
    },
    { label: "Location", value: PORTFOLIO_PROFILE.location },
    { label: "Availability", value: PORTFOLIO_PROFILE.availability },
    { label: "Email", value: PORTFOLIO_PROFILE.email },
    { label: "Website", value: PORTFOLIO_PROFILE.url },
  ];

  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col gap-5 p-6 text-[var(--os-text-primary)]">
      {/* Header Card with real profile photo */}
      <div className="fluent-card flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={PORTFOLIO_PROFILE.profilePhoto}
            alt={PORTFOLIO_PROFILE.name}
            className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--os-accent)]/40 object-cover object-top"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
              System Properties · About Device
            </p>
            <h1 className="text-xl font-semibold text-[var(--os-text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="text-xs text-[var(--os-text-secondary)]">
              {PORTFOLIO_PROFILE.role}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openDocument(RESUME_DOC_ID)}
            className="rounded-lg bg-[#FA0F00] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#d80e00]"
          >
            Open Resume.pdf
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

      {/* About Paragraphs */}
      <div className="fluent-card space-y-2.5 rounded-xl p-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
          About
        </h2>
        {PORTFOLIO_PROFILE.aboutParagraphs.map((paragraph) => (
          <p
            key={paragraph.slice(0, 24)}
            className="text-[13px] leading-relaxed text-[var(--os-text-secondary)]"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {/* Specifications Table */}
      <div className="fluent-card rounded-xl p-5">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
          Device Specifications
        </h2>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {specs.map((item) => (
            <div
              key={item.label}
              className="flex flex-col border-b border-[var(--os-border-subtle)] pb-2"
            >
              <dt className="text-[11px] font-medium text-[var(--os-text-muted)]">
                {item.label}
              </dt>
              <dd className="mt-0.5 text-[13px] font-medium text-[var(--os-text-primary)]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Education Timeline */}
      <div className="fluent-card rounded-xl p-5">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
          Education
        </h2>
        <div className="space-y-3.5">
          {EDUCATION.map((edu) => (
            <div
              key={edu.id}
              className="flex flex-col justify-between gap-1 border-b border-[var(--os-border-subtle)] pb-3 last:border-b-0 last:pb-0 sm:flex-row"
            >
              <div>
                <p className="text-[13px] font-semibold">{edu.institution}</p>
                <p className="text-xs text-[var(--os-text-secondary)]">
                  {edu.degree} — {edu.branch}
                </p>
                {edu.details.length > 0 && (
                  <p className="mt-0.5 text-[11px] text-[var(--os-text-muted)]">
                    {edu.details.join(" · ")}
                  </p>
                )}
              </div>
              <span className="shrink-0 font-mono text-[11px] text-[var(--os-text-muted)]">
                {edu.year}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications (wired to Adobe Acrobat) */}
      <div className="fluent-card rounded-xl p-5">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
          Certifications ({CERTIFICATIONS.length})
        </h2>
        <div className="space-y-2.5">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[var(--os-text-primary)]">
                  {cert.name}
                </p>
                <p className="text-[11px] text-[var(--os-text-muted)]">
                  {cert.issuerDetail} · {cert.date}
                  {cert.credentialId ? ` · ID: ${cert.credentialId}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {cert.documentId && (
                  <button
                    type="button"
                    onClick={() => openDocument(cert.documentId!)}
                    className="rounded-md bg-[#FA0F00] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#d80e00]"
                  >
                    View PDF
                  </button>
                )}
                <a
                  href={cert.verifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="fluent-btn-secondary rounded-md px-2.5 py-1 text-[11px] font-medium"
                >
                  Verify ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Credly Badges */}
      <div className="fluent-card rounded-xl p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
            Digital Badges ({BADGES.length})
          </h2>
          <a
            href={PORTFOLIO_PROFILE.credlyUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-medium text-[var(--os-accent)] hover:underline"
          >
            Credly Profile ↗
          </a>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {BADGES.map((badge) => (
            <a
              key={badge.id}
              href={badge.verifyUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3 py-2 text-xs transition-colors hover:border-[var(--os-accent)]"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{badge.name}</p>
                <p className="text-[10px] text-[var(--os-text-muted)]">
                  {badge.issuer} · {badge.date}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-[var(--os-accent)]">
                ↗
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Skills Matrix */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="fluent-card rounded-xl p-4">
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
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
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
            Web & Frameworks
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
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
            Tools & DB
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

      {/* Achievements & Hobbies */}
      <div className="grid grid-cols-1 gap-3.5 pb-4 sm:grid-cols-2">
        <div className="fluent-card rounded-xl p-4">
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
            Achievements
          </h3>
          {ACHIEVEMENTS.map((ach) => (
            <p key={ach.id} className="text-xs text-[var(--os-text-secondary)]">
              <strong className="text-[var(--os-text-primary)]">{ach.name}</strong>{" "}
              — {ach.award} ({ach.year})
            </p>
          ))}
        </div>

        <div className="fluent-card rounded-xl p-4">
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
            Hobbies & Interests
          </h3>
          <ul className="space-y-1 text-xs text-[var(--os-text-secondary)]">
            {PORTFOLIO_PROFILE.hobbies.map((hobby) => (
              <li key={hobby}>• {hobby}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
