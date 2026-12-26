"use client";

import { useMemo, useState } from "react";
import {
  DOCUMENTS,
  getProjectBySlug,
  PROJECTS,
  RESUME_DOC_ID,
  type DocumentItem,
  type ProjectCategory,
  type ProjectSummary,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";
import { AppIcon } from "@/components/os/AppIcon";

type ViewMode = "details" | "tiles";
type SortMode = "featured" | "name" | "category";
type ExplorerSection =
  | "All"
  | ProjectCategory
  | "Documents"
  | "Certifications";

const PROJECT_CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Full-Stack",
  "Systems & 3D",
  "Hackathons",
  "Mini-Apps",
];

function FolderGlyph({
  color = "#f5b82e",
  className = "h-5 w-5",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M2.5 6.5A2 2 0 0 1 4.5 4.5h4.8l2 2h8.2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z"
        fill={color}
        fillOpacity="0.92"
      />
      <rect x="2.5" y="9" width="19" height="10.5" rx="2" fill={color} />
      <line
        x1="4.5"
        y1="10.4"
        x2="19.5"
        y2="10.4"
        stroke="#ffffff"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
    </svg>
  );
}

function PdfGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#E1251B] px-1 font-mono text-[8px] font-bold text-white ${className}`}
      aria-hidden="true"
    >
      PDF
    </span>
  );
}

function projectAccentColor(category: ProjectCategory): string {
  if (category === "Systems & 3D") return "#38bdf8";
  if (category === "Hackathons") return "#a78bfa";
  if (category === "Mini-Apps") return "#34d399";
  return "#f5b82e";
}

export function ProjectsApp() {
  const { windows, pushRoute, handleBack, openApp, openDocument, goHome } =
    useWindowManager();
  const routeStack = windows.projects.routeStack;
  const activeSlug = routeStack[routeStack.length - 1] ?? "";
  const selectedCaseStudy = activeSlug ? getProjectBySlug(activeSlug) : undefined;

  const [section, setSection] = useState<ExplorerSection>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("details");
  const [showPreview, setShowPreview] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>(PROJECTS[0].slug);
  const [selectedDocId, setSelectedDocId] = useState<string>(RESUME_DOC_ID);
  const [forwardStack, setForwardStack] = useState<string[]>([]);
  const [refreshTick, setRefreshTick] = useState(0);

  const isDocSection = section === "Documents" || section === "Certifications";

  const filteredProjects = useMemo(() => {
    if (isDocSection) return [];
    const q = searchQuery.trim().toLowerCase();
    let list =
      section === "All"
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === section);

    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          (p.code?.toLowerCase().includes(q) ?? false) ||
          p.stack.some((t) => t.toLowerCase().includes(q))
      );
    }

    const sorted = [...list];
    if (sortBy === "name") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "category") {
      sorted.sort((a, b) => a.category.localeCompare(b.category));
    }
    return sorted;
  }, [isDocSection, section, searchQuery, sortBy]);

  const filteredDocs = useMemo(() => {
    if (!isDocSection) return [];
    const q = searchQuery.trim().toLowerCase();
    let list =
      section === "Certifications"
        ? DOCUMENTS.filter((d) => d.category === "certification")
        : DOCUMENTS;

    if (q) {
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q) ||
          (d.issuer?.toLowerCase().includes(q) ?? false)
      );
    }
    return list;
  }, [isDocSection, section, searchQuery]);

  const activePreview: ProjectSummary | undefined = useMemo(() => {
    if (isDocSection) return undefined;
    if (selectedCaseStudy) return selectedCaseStudy;
    return (
      filteredProjects.find((p) => p.slug === selectedSlug) ??
      filteredProjects[0]
    );
  }, [filteredProjects, isDocSection, selectedCaseStudy, selectedSlug]);

  const activeDocPreview: DocumentItem | undefined = useMemo(() => {
    if (!isDocSection) return undefined;
    return (
      filteredDocs.find((d) => d.id === selectedDocId) ?? filteredDocs[0]
    );
  }, [filteredDocs, isDocSection, selectedDocId]);

  const openCaseStudy = (slug: string) => {
    setForwardStack([]);
    setSelectedSlug(slug);
    pushRoute("projects", slug);
  };

  const navigateBack = () => {
    if (selectedCaseStudy) {
      setForwardStack((prev) => [selectedCaseStudy.slug, ...prev]);
      handleBack();
    } else if (section !== "All") {
      setSection("All");
    }
  };

  const navigateForward = () => {
    if (forwardStack.length === 0) return;
    const [next, ...rest] = forwardStack;
    setForwardStack(rest);
    pushRoute("projects", next);
  };

  const canGoBack = Boolean(selectedCaseStudy) || section !== "All";
  const canGoForward = forwardStack.length > 0;
  const itemCount = isDocSection ? filteredDocs.length : filteredProjects.length;

  return (
    <div className="flex h-full flex-col bg-[var(--os-surface-content)] text-[var(--os-text-primary)]">
      {/* Top Explorer Tab Strip */}
      <div className="flex h-9 shrink-0 items-end gap-1 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] px-2 pt-1.5">
        <div className="flex h-full min-w-[155px] max-w-[220px] items-center gap-2 rounded-t-[7px] border border-b-0 border-[var(--os-border)] bg-[var(--os-surface-content)] px-3 text-[12px] font-medium text-[var(--os-text-primary)]">
          <FolderGlyph
            color={isDocSection ? "#FA0F00" : "#f5b82e"}
            className="h-3.5 w-3.5 shrink-0"
          />
          <span className="truncate">
            {selectedCaseStudy
              ? selectedCaseStudy.title
              : section === "All"
                ? "Projects"
                : section}
          </span>
        </div>

        <button
          type="button"
          onClick={() => openApp("github")}
          title="Open GitHub"
          aria-label="New tab — Open GitHub"
          className="mb-1 flex h-6 w-6 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
        >
          +
        </button>

        <button
          type="button"
          onClick={() => openApp("reader")}
          className="mb-1 hidden items-center gap-1.5 rounded-[5px] px-2.5 py-0.5 text-[11px] text-[var(--os-text-muted)] transition-colors hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)] sm:inline-flex"
        >
          <AppIcon id="reader" className="h-3.5 w-3.5" />
          <span>Acrobat Reader</span>
        </button>
      </div>

      {/* Navigation & Address Bar */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-2.5 py-1.5">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={navigateBack}
            disabled={!canGoBack}
            aria-label="Back"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] disabled:opacity-35"
          >
            ←
          </button>
          <button
            type="button"
            onClick={navigateForward}
            disabled={!canGoForward}
            aria-label="Forward"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] disabled:opacity-35"
          >
            →
          </button>
          <button
            type="button"
            onClick={navigateBack}
            disabled={!canGoBack}
            aria-label="Up"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] disabled:opacity-35"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            aria-label="Refresh"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)]"
          >
            ↻
          </button>
        </div>

        {/* Breadcrumb Address Bar */}
        <div className="fluent-input flex h-7 min-w-[180px] flex-1 items-center gap-1 overflow-x-auto rounded-[6px] px-2.5 text-[11px]">
          <button
            type="button"
            onClick={() => openApp("about")}
            className="shrink-0 text-[var(--os-text-muted)] hover:text-[var(--os-text-primary)]"
          >
            This PC
          </button>
          <span className="text-[var(--os-text-muted)]">›</span>
          <span className="shrink-0 text-[var(--os-text-muted)]">Portfolio</span>
          <span className="text-[var(--os-text-muted)]">›</span>
          <button
            type="button"
            onClick={() => {
              if (selectedCaseStudy) handleBack();
              setSection("All");
            }}
            className="shrink-0 font-medium text-[var(--os-text-primary)] hover:underline"
          >
            {isDocSection ? section : "Projects"}
          </button>
          {section !== "All" && !isDocSection && !selectedCaseStudy && (
            <>
              <span className="text-[var(--os-text-muted)]">›</span>
              <span className="shrink-0 font-medium text-[var(--os-accent)]">
                {section}
              </span>
            </>
          )}
          {selectedCaseStudy && (
            <>
              <span className="text-[var(--os-text-muted)]">›</span>
              <span className="shrink-0 font-medium text-[var(--os-accent)]">
                {selectedCaseStudy.title}
              </span>
            </>
          )}
        </div>

        <div className="relative flex w-44 shrink-0 items-center sm:w-52">
          <svg
            viewBox="0 0 16 16"
            className="pointer-events-none absolute left-2.5 h-3 w-3 fill-none stroke-[var(--os-text-muted)]"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isDocSection ? "Search Documents" : "Search Projects"}
            aria-label="Search Explorer"
            className="fluent-input h-7 w-full rounded-[6px] pl-7 pr-2.5 text-[11px]"
          />
        </div>
      </div>

      {/* Command Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3 py-1.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          {!isDocSection && (
            <label className="inline-flex items-center gap-1.5 text-[var(--os-text-secondary)]">
              <span className="hidden sm:inline">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="fluent-input rounded-[5px] px-2 py-1 text-[11px]"
              >
                <option value="featured">Featured</option>
                <option value="name">Name</option>
                <option value="category">Category</option>
              </select>
            </label>
          )}

          <div className="inline-flex items-center rounded-[5px] border border-[var(--os-border)] bg-[var(--os-surface-card)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("details")}
              className={`rounded-[4px] px-2 py-0.5 font-medium transition-colors ${
                viewMode === "details"
                  ? "bg-[var(--os-accent)] text-white"
                  : "text-[var(--os-text-secondary)] hover:text-[var(--os-text-primary)]"
              }`}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => setViewMode("tiles")}
              className={`rounded-[4px] px-2 py-0.5 font-medium transition-colors ${
                viewMode === "tiles"
                  ? "bg-[var(--os-accent)] text-white"
                  : "text-[var(--os-text-secondary)] hover:text-[var(--os-text-primary)]"
              }`}
            >
              Tiles
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 md:hidden">
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  if (selectedCaseStudy) handleBack();
                  setSection(cat);
                }}
                className={`rounded-[5px] border px-2 py-0.5 text-[10px] font-medium ${
                  section === cat
                    ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)]"
                    : "border-transparent text-[var(--os-text-secondary)]"
                }`}
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSection("Documents")}
              className={`rounded-[5px] border px-2 py-0.5 text-[10px] font-medium ${
                isDocSection
                  ? "border-[#FA0F00]/50 bg-[#FA0F00]/15"
                  : "border-transparent text-[var(--os-text-secondary)]"
              }`}
            >
              PDFs
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className={`hidden items-center gap-1.5 rounded-[5px] border px-2.5 py-1 text-[11px] font-medium transition-colors lg:inline-flex ${
            showPreview
              ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)] text-[var(--os-text-primary)]"
              : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-secondary)]"
          }`}
        >
          <span>Preview</span>
        </button>
      </div>

      {/* 3-Pane Explorer Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Navigation Rail */}
        <aside className="hidden w-[192px] shrink-0 flex-col gap-3 overflow-auto border-r border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-2.5 text-[12px] md:flex">
          <div>
            <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
              Quick access
            </p>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={goHome}
                className="flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center text-[11px]">
                  🖥
                </span>
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => openDocument(RESUME_DOC_ID)}
                className="flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
              >
                <PdfGlyph className="h-4 text-[7px]" />
                <span>Resume.pdf</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedCaseStudy) handleBack();
                  setSection("Documents");
                }}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  section === "Documents"
                    ? "border-[#FA0F00]/40 bg-[#FA0F00]/12 font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#FA0F00" className="h-4 w-4 shrink-0" />
                <span>Documents ({DOCUMENTS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedCaseStudy) handleBack();
                  setSection("Certifications");
                }}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  section === "Certifications"
                    ? "border-[#FA0F00]/40 bg-[#FA0F00]/12 font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#e11d48" className="h-4 w-4 shrink-0" />
                <span>Certifications</span>
              </button>
            </div>
          </div>

          <div className="h-px bg-[var(--os-border-subtle)]" />

          <div>
            <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
              Projects
            </p>
            <div className="space-y-0.5">
              {PROJECT_CATEGORIES.map((cat) => {
                const active = !selectedCaseStudy && section === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      if (selectedCaseStudy) handleBack();
                      setSection(cat);
                    }}
                    className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left transition-colors ${
                      active
                        ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                        : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                    }`}
                  >
                    <FolderGlyph
                      color={
                        cat === "All"
                          ? "#f5b82e"
                          : projectAccentColor(cat as ProjectCategory)
                      }
                      className="h-4 w-4 shrink-0"
                    />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-[var(--os-border-subtle)]" />

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => openApp("about")}
              className="flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
            >
              <AppIcon id="about" className="h-4 w-4 shrink-0" />
              <span>This PC</span>
            </button>
            <button
              type="button"
              onClick={() => openApp("github")}
              className="flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
            >
              <AppIcon id="github" className="h-4 w-4 shrink-0" />
              <span>GitHub</span>
            </button>
          </div>
        </aside>

        {/* Center Main Content Pane */}
        <div
          key={refreshTick}
          className="min-w-0 flex-1 overflow-auto p-3 sm:p-4"
        >
          {isDocSection ? (
            /* Documents & Certifications PDFs View */
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--os-border-subtle)] text-[11px] font-medium text-[var(--os-text-muted)]">
                    <th className="py-1.5 pl-2 pr-3 font-medium">Name</th>
                    <th className="hidden py-1.5 pr-3 font-medium sm:table-cell">
                      Issuer
                    </th>
                    <th className="hidden py-1.5 pr-3 font-medium md:table-cell">
                      Date
                    </th>
                    <th className="py-1.5 pr-2 font-medium">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--os-border-subtle)]/60">
                  {filteredDocs.map((doc) => {
                    const isSelected = activeDocPreview?.id === doc.id;
                    return (
                      <tr
                        key={doc.id}
                        tabIndex={0}
                        onClick={() => setSelectedDocId(doc.id)}
                        onDoubleClick={() => openDocument(doc.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") openDocument(doc.id);
                        }}
                        className={`cursor-pointer select-none outline-none transition-colors ${
                          isSelected
                            ? "bg-[#FA0F00]/15 text-[var(--os-text-primary)]"
                            : "hover:bg-[var(--os-hover)]"
                        }`}
                      >
                        <td className="py-2 pl-2 pr-3">
                          <div className="flex items-center gap-2.5">
                            <PdfGlyph className="h-5 text-[8px]" />
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {doc.title}
                              </p>
                              <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                                {doc.fileName}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden whitespace-nowrap py-2 pr-3 text-[var(--os-text-secondary)] sm:table-cell">
                          {doc.issuer ?? "—"}
                        </td>
                        <td className="hidden whitespace-nowrap py-2 pr-3 text-[var(--os-text-muted)] md:table-cell">
                          {doc.date ?? "—"}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-2 font-mono text-[11px] text-[var(--os-text-muted)]">
                          {doc.sizeLabel ?? "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 px-2 text-[11px] text-[var(--os-text-muted)]">
                Double-click any PDF (or click Open in Adobe Acrobat) to open it as a tab inside Acrobat Reader.
              </p>
            </div>
          ) : selectedCaseStudy ? (
            /* Case Study View */
            <div className="mx-auto flex max-w-3xl flex-col gap-5 py-1">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--os-border)] pb-3">
                <button
                  type="button"
                  onClick={navigateBack}
                  className="fluent-btn-secondary rounded-[6px] px-3 py-1.5 text-xs font-medium"
                >
                  ← Back to Projects
                </button>
                <span className="font-mono text-[11px] text-[var(--os-text-muted)]">
                  /projects/{selectedCaseStudy.slug}
                </span>
              </div>

              {selectedCaseStudy.thumbnailUrl && (
                <div className="overflow-hidden rounded-[10px] border border-[var(--os-border)] bg-black/20">
                  <img
                    src={selectedCaseStudy.thumbnailUrl}
                    alt={selectedCaseStudy.title}
                    className="max-h-64 w-full object-cover object-top"
                  />
                </div>
              )}

              <div className="flex items-start gap-3">
                <FolderGlyph
                  color={projectAccentColor(selectedCaseStudy.category)}
                  className="h-10 w-10 shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold">
                      {selectedCaseStudy.category}
                    </span>
                    <span className="fluent-pill rounded-full px-2.5 py-0.5 font-mono">
                      {selectedCaseStudy.status}
                    </span>
                  </div>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight">
                    {selectedCaseStudy.title}
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--os-text-secondary)]">
                    {selectedCaseStudy.summary}
                  </p>
                </div>
              </div>

              <div className="fluent-card rounded-[10px] p-5">
                <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
                  Details
                </h2>
                <ul className="space-y-2 text-sm leading-relaxed text-[var(--os-text-secondary)]">
                  {selectedCaseStudy.details.map((line) => (
                    <li key={line} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--os-accent)]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selectedCaseStudy.stack.map((tech) => (
                  <span
                    key={tech}
                    className="fluent-pill rounded-[5px] px-2.5 py-1"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pb-4">
                {selectedCaseStudy.liveUrl && (
                  <a
                    href={selectedCaseStudy.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="fluent-btn-primary rounded-[6px] px-4 py-2 text-xs font-semibold"
                  >
                    Visit Live App ↗
                  </a>
                )}
                {selectedCaseStudy.githubUrl && (
                  <a
                    href={selectedCaseStudy.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="fluent-btn-secondary rounded-[6px] px-4 py-2 text-xs font-medium"
                  >
                    View Source Repo ↗
                  </a>
                )}
              </div>
            </div>
          ) : viewMode === "details" ? (
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--os-border-subtle)] text-[11px] font-medium text-[var(--os-text-muted)]">
                    <th className="py-1.5 pl-2 pr-3 font-medium">Name</th>
                    <th className="py-1.5 pr-3 font-medium">Category</th>
                    <th className="hidden py-1.5 pr-3 font-medium sm:table-cell">
                      Primary Stack
                    </th>
                    <th className="hidden py-1.5 pr-2 font-medium lg:table-cell">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--os-border-subtle)]/60">
                  {filteredProjects.map((project) => {
                    const isSelected = activePreview?.slug === project.slug;
                    return (
                      <tr
                        key={project.slug}
                        tabIndex={0}
                        onClick={() => setSelectedSlug(project.slug)}
                        onDoubleClick={() => openCaseStudy(project.slug)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") openCaseStudy(project.slug);
                        }}
                        className={`cursor-pointer select-none outline-none transition-colors ${
                          isSelected
                            ? "bg-[var(--os-accent-soft)] text-[var(--os-text-primary)]"
                            : "hover:bg-[var(--os-hover)]"
                        }`}
                      >
                        <td className="py-2 pl-2 pr-3">
                          <div className="flex items-center gap-2.5">
                            <FolderGlyph
                              color={projectAccentColor(project.category)}
                              className="h-5 w-5 shrink-0"
                            />
                            <span className="truncate font-medium">
                              {project.title}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 text-[var(--os-text-secondary)]">
                          {project.category}
                        </td>
                        <td className="hidden py-2 pr-3 font-mono text-[11px] text-[var(--os-text-secondary)] sm:table-cell">
                          {project.stack.slice(0, 3).join(", ")}
                        </td>
                        <td className="hidden whitespace-nowrap py-2 pr-2 text-[11px] text-[var(--os-text-muted)] lg:table-cell">
                          {project.status}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredProjects.map((project) => {
                const isSelected = activePreview?.slug === project.slug;
                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => setSelectedSlug(project.slug)}
                    onDoubleClick={() => openCaseStudy(project.slug)}
                    className={`flex items-start gap-3 rounded-[8px] border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)]"
                        : "border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] hover:bg-[var(--os-hover)]"
                    }`}
                  >
                    {project.thumbnailUrl ? (
                      <img
                        src={project.thumbnailUrl}
                        alt=""
                        className="h-12 w-16 shrink-0 rounded-[5px] border border-[var(--os-border-subtle)] object-cover"
                      />
                    ) : (
                      <FolderGlyph
                        color={projectAccentColor(project.category)}
                        className="h-10 w-10 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold">
                        {project.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--os-text-secondary)]">
                        {project.summary}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-[var(--os-text-muted)]">
                        {project.category} · {project.status}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Details / Preview Pane */}
        {showPreview && !selectedCaseStudy && (activePreview || activeDocPreview) && (
          <aside className="hidden w-[256px] shrink-0 flex-col gap-3.5 overflow-auto border-l border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-4 lg:flex">
            {isDocSection && activeDocPreview ? (
              <>
                <div className="flex flex-col items-center gap-2 border-b border-[var(--os-border-subtle)] pb-3.5 text-center">
                  <PdfGlyph className="h-12 w-12 rounded-[10px] text-xs" />
                  <div>
                    <h2 className="text-[13px] font-semibold leading-snug">
                      {activeDocPreview.title}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[var(--os-text-muted)]">
                      {activeDocPreview.sizeLabel} · {activeDocPreview.issuer}
                    </p>
                  </div>
                </div>
                {activeDocPreview.description && (
                  <p className="text-[12px] leading-relaxed text-[var(--os-text-secondary)]">
                    {activeDocPreview.description}
                  </p>
                )}
                {activeDocPreview.credentialId && (
                  <div className="text-[11px]">
                    <span className="text-[var(--os-text-muted)]">
                      Credential ID:
                    </span>{" "}
                    <span className="font-mono">
                      {activeDocPreview.credentialId}
                    </span>
                  </div>
                )}
                <div className="mt-auto flex flex-col gap-1.5 border-t border-[var(--os-border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => openDocument(activeDocPreview.id)}
                    className="w-full rounded-[6px] bg-[#FA0F00] py-1.5 text-center text-[11px] font-semibold text-white hover:bg-[#d80e00]"
                  >
                    Open in Adobe Acrobat
                  </button>
                  {activeDocPreview.verifyUrl && (
                    <a
                      href={activeDocPreview.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fluent-btn-secondary w-full rounded-[6px] py-1.5 text-center text-[11px] font-medium"
                    >
                      Verify Credential ↗
                    </a>
                  )}
                </div>
              </>
            ) : activePreview ? (
              <>
                <div className="flex flex-col items-center gap-2 border-b border-[var(--os-border-subtle)] pb-3.5 text-center">
                  {activePreview.thumbnailUrl ? (
                    <img
                      src={activePreview.thumbnailUrl}
                      alt={activePreview.title}
                      className="h-28 w-full rounded-[6px] border border-[var(--os-border)] object-cover object-top"
                    />
                  ) : (
                    <FolderGlyph
                      color={projectAccentColor(activePreview.category)}
                      className="h-14 w-14"
                    />
                  )}
                  <div>
                    <h2 className="text-[14px] font-semibold">
                      {activePreview.title}
                    </h2>
                    <p className="text-[11px] text-[var(--os-text-muted)]">
                      {activePreview.status}
                    </p>
                  </div>
                </div>
                <p className="text-[12px] leading-relaxed text-[var(--os-text-secondary)]">
                  {activePreview.summary}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activePreview.stack.map((tech) => (
                    <span
                      key={tech}
                      className="fluent-pill rounded-[4px] px-1.5 py-0.5 text-[10px]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex flex-col gap-1.5 border-t border-[var(--os-border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => openCaseStudy(activePreview.slug)}
                    className="fluent-btn-primary w-full rounded-[6px] py-1.5 text-center text-[11px] font-semibold"
                  >
                    Open Case Study
                  </button>
                  {activePreview.liveUrl && (
                    <a
                      href={activePreview.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fluent-btn-secondary w-full rounded-[6px] py-1.5 text-center text-[11px] font-medium"
                    >
                      Live Site ↗
                    </a>
                  )}
                  {activePreview.githubUrl && (
                    <a
                      href={activePreview.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fluent-btn-secondary w-full rounded-[6px] py-1.5 text-center text-[11px] font-medium"
                    >
                      GitHub Repo ↗
                    </a>
                  )}
                </div>
              </>
            ) : null}
          </aside>
        )}
      </div>

      {/* Bottom File Explorer Status Bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] px-3 text-[11px] text-[var(--os-text-muted)]">
        <div className="flex items-center gap-2">
          <span>
            {itemCount} item{itemCount === 1 ? "" : "s"}
          </span>
          {!selectedCaseStudy && (activePreview || activeDocPreview) && (
            <>
              <span>|</span>
              <span>1 item selected</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewMode("details")}
            title="Details view"
            aria-label="Details view"
            className={`flex h-5 w-6 items-center justify-center rounded-[3px] ${
              viewMode === "details"
                ? "bg-[var(--os-accent-soft)] text-[var(--os-text-primary)]"
                : "hover:bg-[var(--os-hover-strong)]"
            }`}
          >
            ≡
          </button>
          <button
            type="button"
            onClick={() => setViewMode("tiles")}
            title="Tiles view"
            aria-label="Tiles view"
            className={`flex h-5 w-6 items-center justify-center rounded-[3px] ${
              viewMode === "tiles"
                ? "bg-[var(--os-accent-soft)] text-[var(--os-text-primary)]"
                : "hover:bg-[var(--os-hover-strong)]"
            }`}
          >
            ⊞
          </button>
        </div>
      </div>
    </div>
  );
}
