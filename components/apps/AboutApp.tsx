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
    { label: "Availability", value: PORTFOLIO_PROFILE.availability },
    { label: "Email", value: PORTFOLIO_PROFILE.email, copyKey: "email" },
    { label: "Website", value: PORTFOLIO_PROFILE.url, copyKey: "website" },
  ];

  const stats = [
    { label: "Projects", value: PROJECTS.length },
    { label: "Certifications", value: CERTIFICATIONS.length },
    { label: "Credly Badges", value: BADGES.length },
    { label: "Documents", value: DOCUMENTS.length },
  ];

  return (
    <div className="flex h-full flex-col bg-transparent text-[var(--os-text-primary)] md:flex-row">
      {/* Left Navigation Rail */}
      <aside className="flex w-full shrink-0 flex-col gap-3 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3 py-3 md:w-[224px] md:border-b-0 md:border-r md:px-3.5 md:py-4">
        <div className="flex items-center gap-3 px-1.5">
          <UserAvatar size={36} />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[var(--os-text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </p>
            <p className="truncate text-[11px] text-[var(--os-text-muted)]">
              B.Tech CSE · BPPIMT
            </p>
          </div>
        </div>

        <nav
          className="flex gap-1 overflow-x-auto pb-0.5 md:flex-col md:overflow-visible md:pb-0"
          aria-label="About sections"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex h-9 shrink-0 items-center gap-2.5 rounded-[6px] px-3 text-left text-[12.5px] transition-colors ${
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
                <span className={active ? "text-[var(--os-accent-ring)]" : "opacity-80"}>
                  {tab.icon}
                </span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Pane */}
      <div className="min-w-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-5">
          {activeTab === "overview" && (
            <>
              {/* Sleek WinUI 3 Header Card */}
              <div className="settings-card flex flex-col gap-4 rounded-[10px] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <UserAvatar size={64} />
                  <div className="min-w-0">
                    <h1 className="text-[22px] font-semibold leading-tight text-[var(--os-text-primary)]">
                      {PORTFOLIO_PROFILE.name}
                    </h1>
                    <p className="mt-0.5 text-[12.5px] text-[var(--os-text-secondary)]">
                      {PORTFOLIO_PROFILE.role}
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-[var(--os-text-muted)]">
                      <span
                        className="inline-block h-2 w-2 rounded-full bg-[#4ade80]"
                        aria-hidden="true"
                      />
                      <span>{PORTFOLIO_PROFILE.availability}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openDocument(RESUME_DOC_ID)}
                    className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-2 text-[12px] font-semibold text-[var(--os-text-primary)] transition-colors hover:bg-[var(--settings-card-hover)]"
                  >
                    <PdfFileIcon className="h-4 w-3.5 shrink-0" />
                    <span>View Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openApp("projects", "home")}
                    className="fluent-btn-primary rounded-[6px] px-3.5 py-2 text-[12px] font-semibold"
                  >
                    Explore Projects
                  </button>
                </div>
              </div>

              {/* At-a-glance Stats Row (computed strictly from portfolioData lengths) */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="settings-card rounded-[8px] px-4 py-3"
                  >
                    <p className="text-[20px] font-semibold leading-tight text-[var(--os-text-primary)]">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[var(--os-text-muted)]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* About Section */}
              <section className="settings-card rounded-[10px] p-5">
                <h2 className="mb-3 text-[15px] font-semibold text-[var(--os-text-primary)]">
                  About
                </h2>
                <div className="max-w-[68ch] space-y-2.5 text-[13px] leading-[1.65] text-[var(--os-text-secondary)]">
                  {PORTFOLIO_PROFILE.aboutParagraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </div>
              </section>

              {/* System Specifications Card */}
              <section className="settings-card overflow-hidden rounded-[10px]">
                <div className="border-b border-[var(--settings-border)] px-5 py-3.5">
                  <h2 className="text-[15px] font-semibold text-[var(--os-text-primary)]">
                    System specifications
                  </h2>
                </div>
                <dl className="divide-y divide-[var(--settings-border)]">
                  {specs.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-[12.5px]"
                    >
                      <dt className="w-32 shrink-0 text-[var(--os-text-muted)]">
                        {item.label}
                      </dt>
                      <dd className="flex min-w-0 flex-1 items-center justify-between gap-3 font-medium text-[var(--os-text-primary)]">
                        <span className="truncate">{item.value}</span>
                        {item.copyKey && (
                          <button
                            type="button"
                            onClick={() => handleCopy(item.copyKey!, item.value)}
                            aria-label={`Copy ${item.label}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-[5px] border border-[var(--settings-border)] bg-[var(--settings-card)] px-2 py-1 text-[11px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--settings-card-hover)] hover:text-[var(--os-text-primary)]"
                          >
                            {copiedKey === item.copyKey ? (
                              <>
                                <svg
                                  viewBox="0 0 16 16"
                                  className="h-3 w-3 fill-none stroke-[#4ade80]"
                                  strokeWidth="2"
                                  aria-hidden="true"
                                >
                                  <polyline points="3 8.5 6.5 12 13 4.5" />
                                </svg>
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <svg
                                  viewBox="0 0 16 16"
                                  className="h-3 w-3 fill-none stroke-current"
                                  strokeWidth="1.4"
                                  aria-hidden="true"
                                >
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
              <h1 className="text-[24px] font-semibold tracking-tight">
                Education
              </h1>
              <div className="space-y-3">
                {EDUCATION.map((edu) => (
                  <div
                    key={edu.id}
                    className="settings-card flex flex-col justify-between gap-2 rounded-[10px] p-5 sm:flex-row sm:items-start"
                  >
                    <div>
                      <h2 className="text-[14.5px] font-semibold text-[var(--os-text-primary)]">
                        {edu.institution}
                      </h2>
                      <p className="mt-0.5 text-[12.5px] text-[var(--os-text-secondary)]">
                        {edu.degree} — {edu.branch}
                      </p>
                      {edu.details.length > 0 && (
                        <p className="mt-1.5 text-[12px] text-[var(--os-text-muted)]">
                          {edu.details.join(" · ")}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-[5px] border border-[var(--settings-border)] bg-[var(--settings-nav-hover)] px-2.5 py-1 font-mono text-[11px] text-[var(--os-text-secondary)]">
                      {edu.year}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === "certifications" && (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="text-[24px] font-semibold tracking-tight">
                  Certifications
                </h1>
                <span className="text-[12px] text-[var(--os-text-muted)]">
                  {CERTIFICATIONS.length} verified certificates
                </span>
              </div>
              <div className="settings-card divide-y divide-[var(--settings-border)] overflow-hidden rounded-[10px]">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[var(--os-text-primary)]">
                        {cert.name}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[var(--os-text-muted)]">
                        {cert.issuerDetail} · {cert.date}
                        {cert.credentialId ? ` · ID: ${cert.credentialId}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {cert.documentId && (
                        <button
                          type="button"
                          onClick={() => openDocument(cert.documentId!)}
                          className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-2.5 py-1.5 text-[11.5px] font-medium text-[var(--os-text-primary)] transition-colors hover:bg-[var(--settings-card-hover)]"
                        >
                          <PdfFileIcon className="h-3.5 w-3 shrink-0" />
                          <span>View PDF</span>
                        </button>
                      )}
                      <SmartLink
                        href={cert.verifyUrl}
                        browserTitle={cert.name}
                        className="rounded-[5px] border border-[var(--settings-border)] bg-transparent px-2.5 py-1.5 text-[11.5px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-[24px] font-semibold tracking-tight">
                  Badges & Awards
                </h1>
                <SmartLink
                  href={PORTFOLIO_PROFILE.credlyUrl}
                  browserTitle="Credly Profile"
                  className="text-[12px] font-medium text-[var(--os-accent-ring)] hover:underline"
                >
                  Credly Profile ↗
                </SmartLink>
              </div>

              <section>
                <h2 className="mb-2.5 text-[14px] font-semibold text-[var(--os-text-primary)]">
                  Digital badges ({BADGES.length})
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BADGES.map((badge) => (
                    <SmartLink
                      key={badge.id}
                      href={badge.verifyUrl}
                      browserTitle={badge.name}
                      className="settings-card settings-card-interactive flex items-center justify-between gap-3 rounded-[8px] px-4 py-3 text-[12.5px]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--os-text-primary)]">
                          {badge.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--os-text-muted)]">
                          {badge.issuer} · {badge.date}
                        </p>
                      </div>
                      <span className="shrink-0 text-[12px] text-[var(--os-accent-ring)]">
                        ↗
                      </span>
                    </SmartLink>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <section className="settings-card rounded-[10px] p-4">
                  <h2 className="mb-2 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Achievements
                  </h2>
                  {ACHIEVEMENTS.map((ach) => (
                    <p
                      key={ach.id}
                      className="text-[12.5px] leading-relaxed text-[var(--os-text-secondary)]"
                    >
                      <strong className="text-[var(--os-text-primary)]">
                        {ach.name}
                      </strong>{" "}
                      — {ach.award} ({ach.year})
                    </p>
                  ))}
                </section>

                <section className="settings-card rounded-[10px] p-4">
                  <h2 className="mb-2 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Hobbies & interests
                  </h2>
                  <ul className="space-y-1 text-[12.5px] text-[var(--os-text-secondary)]">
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
              <h1 className="text-[24px] font-semibold tracking-tight">
                Skills
              </h1>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                <section className="settings-card rounded-[10px] p-5">
                  <h2 className="mb-3 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Languages
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {PORTFOLIO_PROFILE.skills.languages.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-[5px] border border-[var(--settings-border)] bg-[var(--settings-nav-hover)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--os-text-primary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="settings-card rounded-[10px] p-5">
                  <h2 className="mb-3 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Web & frameworks
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {PORTFOLIO_PROFILE.skills.frameworks.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-[5px] border border-[var(--settings-border)] bg-[var(--settings-nav-hover)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--os-text-primary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="settings-card rounded-[10px] p-5">
                  <h2 className="mb-3 text-[14px] font-semibold text-[var(--os-text-primary)]">
                    Databases, cloud & tools
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {PORTFOLIO_PROFILE.skills.databasesAndCloud.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-[5px] border border-[var(--settings-border)] bg-[var(--settings-nav-hover)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--os-text-primary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
