"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DOCUMENTS,
  getDocumentById,
  OS_APPS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
} from "@/lib/portfolioData";
import { useSettings } from "@/lib/settingsStore";
import { useWindowManager } from "@/lib/windowStore";
import { FluentSelect } from "@/components/ui/FluentSelect";
import { AppIcon, PdfFileIcon } from "./AppIcon";
import { UserAvatar } from "./UserAvatar";

const PHONE_CARD_STORAGE_KEY = "sayantanos_start_phone_card_v1";

type AllViewMode = "category" | "list";

function FolderGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4.1l2 2h6.9A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"
        fill="#f4b626"
      />
      <path
        d="M3 9h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"
        fill="#ffe074"
      />
    </svg>
  );
}

export function StartMenu() {
  const { settings } = useSettings();
  const {
    recentDocIds,
    openApp,
    openDocument,
    openSearchWithQuery,
    resetDesktopLayout,
    requestLockScreen,
    closeShellPanels,
  } = useWindowManager();

  const [pinnedExpanded, setPinnedExpanded] = useState(false);
  const [allViewMode, setAllViewMode] = useState<AllViewMode>("category");
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);
  const [phoneCardOpen, setPhoneCardOpen] = useState(false);
  const [hydratedPhonePref, setHydratedPhonePref] = useState(false);
  const powerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PHONE_CARD_STORAGE_KEY);
      if (saved === "1") {
        setTimeout(() => setPhoneCardOpen(true), 0);
      }
    } catch {
      // Ignore storage errors
    }
    setTimeout(() => setHydratedPhonePref(true), 0);
  }, []);

  useEffect(() => {
    if (!hydratedPhonePref) return;
    try {
      window.localStorage.setItem(
        PHONE_CARD_STORAGE_KEY,
        phoneCardOpen ? "1" : "0"
      );
    } catch {
      // Ignore storage errors
    }
  }, [phoneCardOpen, hydratedPhonePref]);

  useEffect(() => {
    if (!powerMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (powerRef.current && !powerRef.current.contains(e.target as Node)) {
        setPowerMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [powerMenuOpen]);

  // Balanced Pinned items (core apps + expandable shortcuts)
  const pinnedDocs = useMemo(
    () =>
      pinnedExpanded
        ? DOCUMENTS.slice(0, 5)
        : [],
    [pinnedExpanded]
  );

  // Recent items: real recent PDFs from recentDocIds + featured project folders
  const recentEntries = useMemo(() => {
    const entries: Array<
      | {
          key: string;
          type: "doc";
          docId: string;
          title: string;
          subtitle: string;
        }
      | {
          key: string;
          type: "project";
          slug: string;
          title: string;
          subtitle: string;
        }
    > = [];

    const seenDocs = new Set<string>();
    const orderedDocIds = [
      ...recentDocIds,
      RESUME_DOC_ID,
      ...DOCUMENTS.map((d) => d.id),
    ];

    for (const id of orderedDocIds) {
      if (entries.length >= 4) break;
      if (seenDocs.has(id)) continue;
      const doc = getDocumentById(id);
      if (!doc) continue;
      seenDocs.add(id);
      entries.push({
        key: `doc:${doc.id}`,
        type: "doc",
        docId: doc.id,
        title: doc.title,
        subtitle: doc.sizeLabel ? `PDF · ${doc.sizeLabel}` : "Recently opened",
      });
    }

    for (const project of PROJECTS.slice(0, 2)) {
      entries.push({
        key: `project:${project.slug}`,
        type: "project",
        slug: project.slug,
        title: project.title,
        subtitle: `Project · ${project.category}`,
      });
    }

    return entries.slice(0, 6);
  }, [recentDocIds]);

  const sortedAllApps = useMemo(
    () => [...OS_APPS].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const groupedAllApps = useMemo(
    () => [
      {
        label: "Core & System",
        apps: OS_APPS.filter((a) =>
          ["about", "projects", "settings", "terminal"].includes(a.id)
        ),
      },
      {
        label: "Documents & Web",
        apps: OS_APPS.filter((a) =>
          ["reader", "browser", "github", "contact"].includes(a.id)
        ),
      },
      {
        label: "Media",
        apps: OS_APPS.filter((a) => ["music", "video"].includes(a.id)),
      },
    ],
    []
  );

  const alignClass =
    settings.taskbarAlignment === "left"
      ? "left-3"
      : "left-1/2 -translate-x-1/2";

  return (
    <div
      className={`absolute bottom-3 z-[60] flex items-end gap-3 ${alignClass}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Main Windows 11 Start Menu */}
      <div
        role="dialog"
        aria-label="Start Menu"
        className="win11-flyout flex max-h-[calc(100vh-72px)] w-[min(624px,calc(100vw-24px))] flex-col overflow-hidden rounded-[10px]"
      >
        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-5">
          {/* Top Search Pill (typing seamlessly opens dedicated SearchPanel) */}
          <div className="fluent-input mb-5 flex h-9 items-center gap-2.5 rounded-full pl-3.5 pr-1.5 transition-colors focus-within:border-[var(--os-accent)] focus-within:ring-1 focus-within:ring-[var(--os-accent)]">
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 shrink-0 fill-none stroke-[var(--os-accent-ring)]"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.5" />
              <line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
            <input
              type="text"
              value=""
              onChange={(e) => openSearchWithQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  openSearchWithQuery("");
                }
              }}
              placeholder="Search for apps, settings, and documents"
              aria-label="Search for apps, settings, and documents"
              className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] focus:outline-none"
            />
            {/* Companion Mobile / Device side panel toggle */}
            <button
              type="button"
              onClick={() => setPhoneCardOpen((v) => !v)}
              title={phoneCardOpen ? "Hide mobile panel" : "Show mobile panel"}
              aria-label="Toggle mobile companion panel"
              aria-pressed={phoneCardOpen}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                phoneCardOpen
                  ? "bg-[var(--os-accent-soft)] text-[var(--os-accent-ring)]"
                  : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
              }`}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 fill-none stroke-current"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4.5" y="1.75" width="7" height="12.5" rx="1.5" />
                <line x1="7" y1="11.75" x2="9" y2="11.75" />
              </svg>
            </button>
          </div>

          {/* Pinned Section */}
          <section className="mb-5">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="text-[13px] font-semibold text-[var(--os-text-primary)]">
                Pinned
              </h2>
              <button
                type="button"
                onClick={() => setPinnedExpanded((v) => !v)}
                className="inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
              >
                <span>{pinnedExpanded ? "Show less" : "Show all"}</span>
                <svg
                  viewBox="0 0 12 12"
                  className={`h-2.5 w-2.5 fill-none stroke-current transition-transform ${
                    pinnedExpanded ? "rotate-180" : ""
                  }`}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1 sm:grid-cols-6">
              {OS_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-1.5 rounded-[6px] border border-transparent px-2 py-2.5 text-center transition-colors hover:border-[var(--os-border-subtle)] hover:bg-[var(--os-hover)]"
                >
                  <AppIcon id={app.id} className="h-8 w-8" />
                  <span className="line-clamp-2 text-[11px] leading-tight text-[var(--os-text-primary)]">
                    {app.name}
                  </span>
                </button>
              ))}

              {pinnedDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => openDocument(doc.id)}
                  className="flex flex-col items-center gap-1.5 rounded-[6px] border border-transparent px-2 py-2.5 text-center transition-colors hover:border-[var(--os-border-subtle)] hover:bg-[var(--os-hover)]"
                >
                  <PdfFileIcon className="h-8 w-7" />
                  <span className="line-clamp-2 text-[11px] leading-tight text-[var(--os-text-primary)]">
                    {doc.fileName}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Section */}
          <section className="mb-5">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="text-[13px] font-semibold text-[var(--os-text-primary)]">
                Recent
              </h2>
              <button
                type="button"
                onClick={() => openApp("projects", "documents")}
                className="inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-medium text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
              >
                <span>Show all</span>
                <svg
                  viewBox="0 0 12 12"
                  className="h-2.5 w-2.5 fill-none stroke-current"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4.5 2.5 8 6l-3.5 3.5" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {recentEntries.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() =>
                    entry.type === "doc"
                      ? openDocument(entry.docId)
                      : openApp("projects", entry.slug)
                  }
                  className="flex items-center gap-3 rounded-[6px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--os-hover)]"
                >
                  {entry.type === "doc" ? (
                    <PdfFileIcon className="h-7 w-6 shrink-0" />
                  ) : (
                    <FolderGlyph className="h-7 w-7 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-[var(--os-text-primary)]">
                      {entry.title}
                    </p>
                    <p className="truncate text-[11px] text-[var(--os-text-muted)]">
                      {entry.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* All Section */}
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-[13px] font-semibold text-[var(--os-text-primary)]">
                All
              </h2>
              <div className="w-[144px]">
                <FluentSelect
                  value={allViewMode}
                  onChange={(v) => setAllViewMode(v as AllViewMode)}
                  ariaLabel="All apps view mode"
                  size="sm"
                  options={[
                    { value: "category", label: "View: Category" },
                    { value: "list", label: "View: List" },
                  ]}
                />
              </div>
            </div>

            {allViewMode === "category" ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {groupedAllApps.map((group) => (
                  <div
                    key={group.label}
                    className={`rounded-[8px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] p-2.5 ${
                      group.label === "Media" ? "sm:col-span-2" : ""
                    }`}
                  >
                    <div
                      className={
                        group.label === "Media"
                          ? "flex flex-wrap gap-2"
                          : "grid grid-cols-4 gap-1.5"
                      }
                    >
                      {group.apps.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => openApp(app.id)}
                          title={app.name}
                          className={
                            group.label === "Media"
                              ? "flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-[12px] transition-colors hover:bg-[var(--os-hover-strong)]"
                              : "flex items-center justify-center rounded-[5px] p-1.5 transition-colors hover:bg-[var(--os-hover-strong)]"
                          }
                        >
                          <AppIcon id={app.id} className="h-6 w-6" />
                          {group.label === "Media" && <span>{app.name}</span>}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 px-1 text-[11px] font-medium text-[var(--os-text-secondary)]">
                      {group.label}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                {sortedAllApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => openApp(app.id)}
                    className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 text-left text-[12px] text-[var(--os-text-primary)] transition-colors hover:bg-[var(--os-hover)]"
                  >
                    <AppIcon id={app.id} className="h-5 w-5 shrink-0" />
                    <span className="truncate">{app.name}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Distinct recessed bottom footer bar */}
        <footer className="flex h-[58px] shrink-0 items-center justify-between border-t border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-6">
          <button
            type="button"
            onClick={() => openApp("about")}
            className="flex items-center gap-3 rounded-[6px] px-2 py-1.5 transition-colors hover:bg-[var(--os-hover)]"
          >
            <UserAvatar size={32} />
            <span className="text-[12px] font-medium text-[var(--os-text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </span>
          </button>

          {/* Single Power button with popup menu */}
          <div ref={powerRef} className="relative">
            <button
              type="button"
              onClick={() => setPowerMenuOpen((v) => !v)}
              title="Power"
              aria-label="Power options"
              aria-expanded={powerMenuOpen}
              className={`flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--os-text-primary)] transition-colors ${
                powerMenuOpen
                  ? "bg-[var(--os-hover-strong)]"
                  : "hover:bg-[var(--os-hover-strong)]"
              }`}
            >
              <svg
                viewBox="0 0 20 20"
                className="h-[18px] w-[18px] fill-none stroke-current"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="10" y1="2.75" x2="10" y2="9.25" />
                <path d="M5.7 5.2a6.2 6.2 0 1 0 8.6 0" />
              </svg>
            </button>

            {powerMenuOpen && (
              <div
                role="menu"
                aria-label="Power menu"
                className="win11-flyout absolute bottom-11 right-0 z-[70] w-[176px] rounded-[8px] p-1 text-[12px]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPowerMenuOpen(false);
                    requestLockScreen();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 fill-none stroke-current"
                    strokeWidth="1.4"
                    aria-hidden="true"
                  >
                    <rect x="3" y="7" width="10" height="6.5" rx="1.5" />
                    <path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" />
                  </svg>
                  <span>Lock Screen</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPowerMenuOpen(false);
                    closeShellPanels();
                    window.location.reload();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 fill-none stroke-current"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.55" />
                    <polyline points="12.2 2 12.2 5 9.2 5" />
                  </svg>
                  <span>Restart OS</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPowerMenuOpen(false);
                    resetDesktopLayout();
                    closeShellPanels();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 fill-none stroke-current"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1" />
                    <rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1" />
                    <rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1" />
                    <rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1" />
                  </svg>
                  <span>Reset Layout</span>
                </button>
              </div>
            )}
          </div>
        </footer>
      </div>

      {/* Optional Companion Mobile / Device Side Card (hidden on < 1024px) */}
      {phoneCardOpen && (
        <aside
          aria-label="Mobile companion panel"
          className="win11-flyout hidden max-h-[calc(100vh-72px)] w-[260px] flex-col overflow-hidden rounded-[10px] p-4 lg:flex"
        >
          <div className="flex items-center justify-between border-b border-[var(--os-border-subtle)] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--os-accent-soft)] text-[var(--os-accent-ring)]">
                <svg
                  viewBox="0 0 16 16"
                  className="h-4 w-4 fill-none stroke-current"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <rect x="4.5" y="1.75" width="7" height="12.5" rx="1.5" />
                  <line x1="7" y1="11.75" x2="9" y2="11.75" />
                </svg>
              </span>
              <div className="leading-tight">
                <p className="text-[12px] font-semibold text-[var(--os-text-primary)]">
                  Android Shell
                </p>
                <p className="text-[11px] text-[var(--os-text-muted)]">
                  {PORTFOLIO_PROFILE.name}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhoneCardOpen(false)}
              aria-label="Close mobile panel"
              className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[var(--os-text-muted)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
            >
              ×
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => openApp("contact")}
              className="fluent-card fluent-card-interactive flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-left"
            >
              <AppIcon id="contact" className="h-6 w-6 shrink-0" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium">Messages</p>
                <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                  Send a note or copy email
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => openApp("reader")}
              className="fluent-card fluent-card-interactive flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-left"
            >
              <AppIcon id="reader" className="h-6 w-6 shrink-0" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium">Documents</p>
                <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                  {DOCUMENTS.length} PDFs in Acrobat
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => openApp("github")}
              className="fluent-card fluent-card-interactive flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-left"
            >
              <AppIcon id="github" className="h-6 w-6 shrink-0" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium">Repos</p>
                <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                  @{PORTFOLIO_PROFILE.githubUsername}
                </p>
              </div>
            </button>
          </div>

          <div className="mt-4 rounded-[8px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] p-3 text-[11px] leading-relaxed text-[var(--os-text-secondary)]">
            <p className="font-medium text-[var(--os-text-primary)]">
              Adaptive mobile view
            </p>
            <p className="mt-1">
              Open{" "}
              <a
                href={PORTFOLIO_PROFILE.url}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--os-accent-ring)] hover:underline"
              >
                sayantanpachal.me
              </a>{" "}
              on a phone (or resize below 768px) to use the Android shell.
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}
