"use client";

import { useState, type ReactNode } from "react";
import {
  ACHIEVEMENTS,
  BADGES,
  CERTIFICATIONS,
  DOCUMENTS,
  EDUCATION,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";
import { UserAvatar } from "@/components/os/UserAvatar";
import { PdfFileIcon } from "@/components/os/AppIcon";
import { SmartLink } from "@/components/ui/SmartLink";

type AboutTab = "overview" | "education" | "certifications" | "badges" | "skills";

const NAV_TABS: Array<{ id: AboutTab; label: string; icon: ReactNode }> = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="10" cy="7" r="3" />
        <path d="M4.2 16.5c.8-2.9 3-4.5 5.8-4.5s5 1.6 5.8 4.5" />
      </svg>
    ),
  },
  {
    id: "education",
    label: "Education",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 7.5 10 4l7.5 3.5L10 11z" />
        <path d="M5.5 9.2v4.3c0 1.2 2 2.2 4.5 2.2s4.5-1 4.5-2.2V9.2" />
      </svg>
    ),
  },
  {
    id: "certifications",
    label: "Certifications",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3.5" width="14" height="10" rx="1.5" />
        <circle cx="10" cy="8.5" r="2" />
        <path d="m8 13.5-.8 3.5L10 15.5l2.8 1.5-.8-3.5" />
      </svg>
    ),
  },
  {
    id: "badges",
    label: "Badges & Awards",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 2.5 12.2 7l4.8.7-3.5 3.4.8 4.9L10 13.6 5.7 16l.8-4.9L3 7.7 7.8 7z" />
      </svg>
    ),
  },
  {
    id: "skills",
    label: "Skills",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6.5 6.5 3 10l3.5 3.5M13.5 6.5 17 10l-3.5 3.5M11.5 4.5l-3 11" />
      </svg>
    ),
  },
];

const DIVIDER = "border-black/[0.08] dark:border-white/[0.08]";

export function AboutApp() {
  const { openApp, openDocument } = useWindowManager();
  const [activeTab, setActiveTab] = useState<AboutTab>("overview");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const specs: Array<{ label: string; value: string; copyKey?: string }> = [
    {
      label: "Owner",
      value: `${PORTFOLIO_PROFILE.name} (${PORTFOLIO_PROFILE.nickname})`,
    },
    {
      label: "System",
      value: `${PORTFOLIO_PROFILE.osName} ${PORTFOLIO_PROFILE.osBuild}`,
    },
    { label: "Location", value: PORTFOLIO_PROFILE.location },
    { label: "Availability", value: "Open to internships" },
    { label: "Email", value: PORTFOLIO_PROFILE.email, copyKey: "email" },
    { label: "Website", value: PORTFOLIO_PROFILE.url, copyKey: "website" },
  ];

  const stats: Array<{ label: string; value: number; onClick: () => void }> = [
    {
      label: "Projects",
      value: PROJECTS.length,
      onClick: () => openApp("projects", "home"),
    },
    {
      label: "Certifications",
      value: CERTIFICATIONS.length,
      onClick: () => setActiveTab("certifications"),
    },
    {
      label: "Badges",
      value: BADGES.length,
      onClick: () => setActiveTab("badges"),
    },
    {
      label: "Documents",
      value: DOCUMENTS.length,
      onClick: () => openApp("reader"),
    },
  ];

  const skillRows: Array<{ category: string; items: readonly string[] }> = [
    { category: "Languages", items: PORTFOLIO_PROFILE.skills.languages },
    { category: "Web & frameworks", items: PORTFOLIO_PROFILE.skills.frameworks },
    {
      category: "Databases, cloud & tools",
      items: PORTFOLIO_PROFILE.skills.databasesAndCloud,
    },
  ];

  return (
    <div className="flex h-full flex-col bg-transparent text-[var(--os-text-primary)] md:flex-row">
      {/* Clean Navigation-First Left Rail (no duplicated photo/name alongside Overview hero) */}
      <aside className="flex w-full shrink-0 flex-col gap-2 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3 py-3 md:w-[216px] md:border-b-0 md:border-r md:px-3 md:py-4">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
          About
        </p>

        <nav
          className="flex gap-1 overflow-x-auto pb-0.5 [scrollbar-width:thin] md:flex-col md:overflow-visible md:pb-0"
          aria-label="About sections"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex h-9 shrink-0 items-center gap-2.5 rounded-[6px] px-3 text-left text-[12.5px] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--os-accent-ring)] ${
                  active
                    ? "bg-[var(--settings-nav-active)] font-medium text-[var(--os-text-primary)]"
                    : "text-[var(--os-text-secondary)] hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
                }`}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 hidden h-4 w-[3px] -translate-y-1/2 rounded-full bg-[var(--os-accent)] md:block"
                    aria-hidden="true"
                  />
                )}
                <span className={active ? "text-[var(--os-accent-ring)]" : "opacity-75"}>
                  {tab.icon}
                </span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden px-3 pt-4 text-[11px] text-[var(--os-text-muted)] md:block">
          B.Tech CSE · BPPIMT
        </div>
      </aside>

      {/* Main Content Pane — Flat Mica Canvas, Zero Box-Inside-Box Nesting */}
      <div className="min-w-0 flex-1 overflow-y-auto px-5 py-6 [scrollbar-width:thin] sm:px-8 sm:py-7">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          {activeTab === "overview" && (
            <>
              {/* Flat Profile Hero directly on Mica canvas with single bottom hairline */}
              <header
                className={`flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-center sm:justify-between ${DIVIDER}`}
              >
                <div className="flex items-center gap-4">
                  <UserAvatar size={68} />
                  <div className="min-w-0">
                    <h1 className="text-[24px] font-semibold leading-tight tracking-tight text-[var(--os-text-primary)]">
                      {PORTFOLIO_PROFILE.name}
                    </h1>
                    <p className="mt-0.5 text-[13px] text-[var(--os-text-secondary)]">
                      B.Tech CSE · Full-Stack Developer
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-2 text-[12px] text-[var(--os-text-muted)]">
                      <span
                        className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#4ade80]"
                        aria-hidden="true"
                      />
                      <span>Open to internships</span>
                    </p>
                  </div>
                </div>

                {/* High-contrast, balanced top-level CTAs */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openDocument(RESUME_DOC_ID)}
                    className="inline-flex items-center gap-2 rounded-[6px] bg-[#111827] px-4 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1f2937] dark:bg-[#f8fafc] dark:text-[#0f172a] dark:hover:bg-white"
                  >
                    <PdfFileIcon className="h-4 w-3.5 shrink-0" />
                    <span>View Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openApp("projects", "home")}
                    className="fluent-btn-primary inline-flex items-center gap-1.5 rounded-[6px] px-4 py-2 text-[12.5px] font-semibold"
                  >
                    <span>Explore Projects</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </header>

              {/* Clickable Borderless Horizontal Summary Strip */}
              <div
                className={`grid grid-cols-2 gap-y-4 border-b pb-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x ${DIVIDER} divide-black/[0.08] dark:divide-white/[0.08]`}
              >
                {stats.map((stat, idx) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={stat.onClick}
                    className={`group flex flex-col items-start text-left transition-colors ${
                      idx === 0 ? "sm:pr-5" : "sm:px-5"
                    }`}
                  >
                    <span className="font-sans text-[22px] font-semibold leading-none tabular-nums text-[var(--os-text-primary)] group-hover:text-[var(--os-accent-ring)]">
                      {stat.value}
                    </span>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-[var(--os-text-muted)] group-hover:text-[var(--os-text-primary)] group-hover:underline">
                      <span>{stat.label}</span>
                      <span
                        aria-hidden="true"
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        →
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              {/* Unboxed About Narrative */}
              <section className={`border-b pb-6 ${DIVIDER}`}>
                <h2 className="mb-3 text-[15px] font-semibold text-[var(--os-text-primary)]">
                  About
                </h2>
                <div className="max-w-[68ch] space-y-2.5 text-[13.5px] leading-[1.65] text-[var(--os-text-secondary)]">
                  {PORTFOLIO_PROFILE.aboutParagraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </div>
              </section>

              {/* Flat Hairline-Divided Device Specifications */}
              <section>
                <h2 className="mb-2 text-[15px] font-semibold text-[var(--os-text-primary)]">
                  Device specifications
                </h2>
                <dl className="divide-y divide-black/[0.07] dark:divide-white/[0.07]">
                  {specs.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[13px]"
                    >
                      <dt className="w-36 shrink-0 text-[var(--os-text-muted)]">
                        {item.label}
                      </dt>
                      <dd className="flex min-w-0 flex-1 items-center justify-between gap-3 font-medium text-[var(--os-text-primary)]">
                        <span className="truncate">{item.value}</span>
                        {item.copyKey && (
                          <button
                            type="button"
                            onClick={() => handleCopy(item.copyKey!, item.value)}
                            aria-label={`Copy ${item.label}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-[5px] px-2 py-1 text-[11.5px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-black/[0.06] hover:text-[var(--os-text-primary)] dark:hover:bg-white/[0.08]"
                          >
                            {copiedKey === item.copyKey ? (
                              <>
                                <svg viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-[#4ade80]" strokeWidth="2" aria-hidden="true">
                                  <polyline points="3 8.5 6.5 12 13 4.5" />
                                </svg>
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <svg viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-current" strokeWidth="1.4" aria-hidden="true">
                                  <rect x="5" y="5" width="8" height="8" rx="1.2" />
                                  <path d="M3 10.5V4a1 1 0 0 1 1-1h6.5" />
                                </svg>
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </>
          )}

          {activeTab === "education" && (
            <>
              <header className={`border-b pb-3 ${DIVIDER}`}>
                <h1 className="text-[24px] font-semibold tracking-tight">
                  Education
                </h1>
              </header>
              <div className="divide-y divide-black/[0.07] dark:divide-white/[0.07]">
                {EDUCATION.map((edu) => (
                  <div
                    key={edu.id}
                    className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-start"
                  >
                    <div>
                      <h2 className="text-[15px] font-semibold text-[var(--os-text-primary)]">
                        {edu.institution}
                      </h2>
                      <p className="mt-0.5 text-[13px] text-[var(--os-text-secondary)]">
                        {edu.degree} — {edu.branch}
                      </p>
                      {edu.details.length > 0 && (
                        <p className="mt-1.5 text-[12px] text-[var(--os-text-muted)]">
                          {edu.details.join(" · ")}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-[5px] bg-black/[0.05] px-2.5 py-1 font-sans text-[11.5px] font-medium tabular-nums text-[var(--os-text-secondary)] dark:bg-white/[0.07]">
                      {edu.year}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === "certifications" && (
            <>
              <header className={`flex flex-wrap items-baseline justify-between gap-2 border-b pb-3 ${DIVIDER}`}>
                <h1 className="text-[24px] font-semibold tracking-tight">
                  Certifications
                </h1>
                <span className="text-[12px] text-[var(--os-text-muted)]">
                  {CERTIFICATIONS.length} verified
                </span>
              </header>
              <div className="divide-y divide-black/[0.07] dark:divide-white/[0.07]">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[var(--os-text-primary)]">
                        {cert.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[var(--os-text-muted)]">
                        {cert.issuerDetail} · {cert.date}
                        {cert.credentialId ? ` · ID: ${cert.credentialId}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {cert.documentId && (
                        <button
                          type="button"
                          onClick={() => openDocument(cert.documentId!)}
                          className="inline-flex items-center gap-1.5 rounded-[5px] bg-black/[0.06] px-3 py-1.5 text-[12px] font-medium text-[var(--os-text-primary)] transition-colors hover:bg-black/[0.11] dark:bg-white/[0.09] dark:hover:bg-white/[0.15]"
                        >
                          <PdfFileIcon className="h-3.5 w-3 shrink-0" />
                          <span>View PDF</span>
                        </button>
                      )}
                      <SmartLink
                        href={cert.verifyUrl}
                        browserTitle={cert.name}
                        className="rounded-[5px] px-2.5 py-1.5 text-[12px] font-medium text-[var(--os-accent-ring)] transition-colors hover:bg-[var(--os-accent-soft)] hover:underline"
                      >
                        Verify ↗
                      </SmartLink>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === "badges" && (
            <>
              <header className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${DIVIDER}`}>
                <h1 className="text-[24px] font-semibold tracking-tight">
                  Badges & Awards
                </h1>
                <SmartLink
                  href={PORTFOLIO_PROFILE.credlyUrl}
                  browserTitle="Credly Profile"
                  className="text-[12.5px] font-medium text-[var(--os-accent-ring)] hover:underline"
                >
                  Credly Profile ↗
                </SmartLink>
              </header>

              <section className={`border-b pb-5 ${DIVIDER}`}>
                <h2 className="mb-2 text-[14px] font-semibold text-[var(--os-text-primary)]">
                  Credly badges ({BADGES.length})
                </h2>
                <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
                  {BADGES.map((badge) => (
                    <SmartLink
                      key={badge.id}
                      href={badge.verifyUrl}
                      browserTitle={badge.name}
                      className="group flex items-center justify-between gap-3 rounded-[6px] px-2.5 py-2.5 text-[13px] transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.06]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--os-text-primary)]">
                          {badge.name}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[var(--os-text-muted)]">
                          {badge.issuer} · {badge.date}
                        </p>
                      </div>
                      <span className="shrink-0 text-[12px] text-[var(--os-accent-ring)] opacity-75 transition-opacity group-hover:opacity-100">
                        ↗
                      </span>
                    </SmartLink>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <section>
                  <h2 className="mb-2 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Achievements
                  </h2>
                  <div className="space-y-2 text-[13px] leading-relaxed text-[var(--os-text-secondary)]">
                    {ACHIEVEMENTS.map((ach) => (
                      <p key={ach.id}>
                        <strong className="font-semibold text-[var(--os-text-primary)]">
                          {ach.name}
                        </strong>{" "}
                        — {ach.award} ({ach.year})
                      </p>
                    ))}
                  </div>
                </section>

                <section>
                  <h2 className="mb-2 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Interests
                  </h2>
                  <ul className="space-y-1.5 text-[13px] text-[var(--os-text-secondary)]">
                    {PORTFOLIO_PROFILE.hobbies.map((hobby) => (
                      <li key={hobby}>• {hobby}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </>
          )}

          {activeTab === "skills" && (
            <>
              <header className={`border-b pb-3 ${DIVIDER}`}>
                <h1 className="text-[24px] font-semibold tracking-tight">
                  Skills
                </h1>
              </header>

              {/* Flat Editorial Rows — ZERO outer card borders and ZERO chip borders */}
              <div className="divide-y divide-black/[0.07] dark:divide-white/[0.07]">
                {skillRows.map((row) => (
                  <section
                    key={row.category}
                    className="grid grid-cols-1 gap-3 py-5 md:grid-cols-[210px_minmax(0,1fr)] md:items-start md:gap-6"
                  >
                    <h2 className="text-[14px] font-semibold text-[var(--os-text-primary)] md:pt-1">
                      {row.category}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {row.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-[5px] border-0 bg-black/[0.05] px-3 py-1.5 text-[13px] font-medium text-[#1f2937] transition-colors hover:bg-black/[0.09] dark:bg-white/[0.06] dark:text-[#e5e7eb] dark:hover:bg-white/[0.11]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
