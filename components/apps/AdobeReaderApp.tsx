"use client";

import { useMemo, useRef, useState } from "react";
import {
  CERTIFICATIONS,
  DOCUMENTS,
  EDUCATION,
  getDocumentById,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
  type DocumentCategory,
  type DocumentItem,
} from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

type HomeFilter = "home" | "starred" | "recent" | "all" | DocumentCategory;

function PdfBadge({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#E1251B] font-mono text-[8px] font-bold tracking-tight text-white shadow-sm ${className}`}
      aria-hidden="true"
    >
      PDF
    </span>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`h-3.5 w-3.5 ${
        filled
          ? "fill-[#f59e0b] stroke-[#f59e0b]"
          : "fill-none stroke-current opacity-60 hover:opacity-100"
      }`}
      strokeWidth="1.4"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="8,1.5 10.1,5.7 14.7,6.3 11.3,9.5 12.1,14.1 8,11.9 3.9,14.1 4.7,9.5 1.3,6.3 5.9,5.7" />
    </svg>
  );
}

function categoryLabel(cat: DocumentCategory): string {
  switch (cat) {
    case "resume":
      return "Resume";
    case "certification":
      return "Certification";
    case "experience":
      return "Experience";
    case "project":
      return "Project";
    default:
      return "Document";
  }
}

export function AdobeReaderApp() {
  const {
    readerTabs,
    activeReaderTabId,
    recentDocIds,
    starredDocIds,
    openDocument,
    closeReaderTab,
    setActiveReaderTab,
    toggleStarDocument,
  } = useWindowManager();

  const [homeFilter, setHomeFilter] = useState<HomeFilter>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [showInfoRail, setShowInfoRail] = useState(true);
  const [resumeSummaryMode, setResumeSummaryMode] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeDoc: DocumentItem | undefined =
    activeReaderTabId === "home"
      ? undefined
      : getDocumentById(activeReaderTabId);

  const quickAccessDocs = useMemo(
    () =>
      starredDocIds
        .map((id) => getDocumentById(id))
        .filter((d): d is DocumentItem => Boolean(d)),
    [starredDocIds]
  );

  const recentDocs = useMemo(
    () =>
      recentDocIds
        .map((id) => getDocumentById(id))
        .filter((d): d is DocumentItem => Boolean(d)),
    [recentDocIds]
  );

  const filteredTableDocs = useMemo(() => {
    let base: DocumentItem[];
    if (homeFilter === "starred") {
      base = quickAccessDocs;
    } else if (homeFilter === "recent" || homeFilter === "home") {
      const seen = new Set<string>();
      base = [...recentDocs, ...DOCUMENTS].filter((d) => {
        if (seen.has(d.id)) return false;
        seen.add(d.id);
        return true;
      });
    } else if (homeFilter === "all") {
      base = DOCUMENTS;
    } else {
      base = DOCUMENTS.filter((d) => d.category === homeFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        (d.issuer?.toLowerCase().includes(q) ?? false) ||
        d.category.toLowerCase().includes(q)
    );
  }, [homeFilter, quickAccessDocs, recentDocs, searchQuery]);

  const handlePrint = () => {
    if (!activeDoc) return;
    try {
      iframeRef.current?.contentWindow?.focus();
      iframeRef.current?.contentWindow?.print();
    } catch {
      window.open(activeDoc.url, "_blank", "noopener,noreferrer");
    }
  };

  const navButtons: { id: HomeFilter; label: string; count?: number }[] = [
    { id: "home", label: "Home" },
    { id: "starred", label: "Quick Access", count: quickAccessDocs.length },
    { id: "recent", label: "Recent", count: recentDocs.length },
    { id: "all", label: "All Documents", count: DOCUMENTS.length },
  ];

  const categoryFilters: { id: DocumentCategory; label: string }[] = [
    { id: "resume", label: "Resume" },
    { id: "certification", label: "Certifications" },
    { id: "experience", label: "Experience" },
    { id: "project", label: "Projects" },
  ];

  return (
    <div className="flex h-full flex-col bg-[var(--os-surface-content)] text-[var(--os-text-primary)]">
      {/* Adobe Acrobat Multi-Tab Strip */}
      <div className="flex h-9 shrink-0 items-end gap-1 overflow-x-auto border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] px-2 pt-1.5">
        <button
          type="button"
          onClick={() => setActiveReaderTab("home")}
          className={`flex h-full shrink-0 items-center gap-1.5 rounded-t-[6px] border border-b-0 px-3 text-[12px] font-medium transition-colors ${
            activeReaderTabId === "home"
              ? "border-[var(--os-border)] border-t-2 border-t-[#FA0F00] bg-[var(--os-surface-content)] text-[var(--os-text-primary)]"
              : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
          }`}
        >
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M2.5 7.2 8 2.5l5.5 4.7V13a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
          </svg>
          <span>Home</span>
        </button>

        {readerTabs.map((tab) => {
          const isActive = activeReaderTabId === tab.docId;
          return (
            <div
              key={tab.docId}
              className={`group flex h-full max-w-[200px] shrink-0 items-center gap-1.5 rounded-t-[6px] border border-b-0 pl-2.5 pr-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? "border-[var(--os-border)] border-t-2 border-t-[#FA0F00] bg-[var(--os-surface-content)] text-[var(--os-text-primary)]"
                  : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setResumeSummaryMode(false);
                  setActiveReaderTab(tab.docId);
                }}
                className="flex min-w-0 items-center gap-1.5 truncate py-1"
                title={tab.title}
              >
                <PdfBadge className="h-4 px-1 text-[7px]" />
                <span className="truncate">{tab.title}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeReaderTab(tab.docId);
                }}
                aria-label={`Close ${tab.title}`}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] text-[var(--os-text-muted)] hover:bg-[#FA0F00] hover:text-white"
              >
                ×
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveReaderTab("home")}
          title="Open another document"
          aria-label="Open another document"
          className="mb-1 ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
        >
          +
        </button>
      </div>

      {/* Main Content Area: Home vs Active PDF Viewer */}
      {!activeDoc ? (
        /* HOME VIEW — Quick Access + Recent Documents */
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
          {/* Compact Left Sidebar */}
          <aside className="flex w-full shrink-0 gap-1 overflow-x-auto border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-2.5 text-[12px] md:w-[198px] md:flex-col md:overflow-auto md:border-b-0 md:border-r">
            <div className="flex gap-1 md:flex-col">
              {navButtons.map((btn) => {
                const active = homeFilter === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setHomeFilter(btn.id)}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? "bg-[#FA0F00]/15 font-medium text-[var(--os-text-primary)]"
                        : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
                    }`}
                  >
                    <span className="truncate">{btn.label}</span>
                    {typeof btn.count === "number" && (
                      <span className="text-[10px] text-[var(--os-text-muted)]">
                        {btn.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="my-2 hidden h-px bg-[var(--os-border-subtle)] md:block" />

            <p className="hidden px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)] md:block">
              Categories
            </p>
            <div className="flex gap-1 md:flex-col">
              {categoryFilters.map((cat) => {
                const active = homeFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setHomeFilter(cat.id)}
                    className={`flex shrink-0 items-center gap-2 rounded-[6px] px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? "bg-[#FA0F00]/15 font-medium text-[var(--os-text-primary)]"
                        : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-auto hidden rounded-[8px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] p-2.5 text-[11px] text-[var(--os-text-muted)] md:block">
              <p className="font-semibold text-[var(--os-text-primary)]">
                Adobe Acrobat
              </p>
              <p className="mt-0.5">
                {DOCUMENTS.length} PDF documents loaded locally.
              </p>
            </div>
          </aside>

          {/* Right Workspace */}
          <div className="min-w-0 flex-1 overflow-auto p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-semibold text-[var(--os-text-primary)]">
                  {homeFilter === "starred"
                    ? "Quick Access"
                    : homeFilter === "recent"
                      ? "Recent Documents"
                      : homeFilter === "all"
                        ? "All Documents"
                        : homeFilter === "home"
                          ? "Welcome to Acrobat Reader"
                          : categoryLabel(homeFilter)}
                </h1>
                <p className="text-xs text-[var(--os-text-muted)]">
                  Click any PDF to open it as a tab in this window.
                </p>
              </div>

              <div className="relative w-full sm:w-60">
                <svg
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 fill-none stroke-[var(--os-text-muted)]"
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
                  placeholder="Search documents..."
                  aria-label="Search documents"
                  className="fluent-input h-8 w-full rounded-[6px] pl-8 pr-3 text-xs"
                />
              </div>
            </div>

            {/* Quick Access / Starred Strip */}
            {(homeFilter === "home" || homeFilter === "starred") &&
              quickAccessDocs.length > 0 &&
              !searchQuery.trim() && (
                <section className="mb-5">
                  <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                    Quick Access · Starred
                  </h2>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                    {quickAccessDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="fluent-card group relative flex flex-col justify-between rounded-[8px] p-3 transition-colors hover:border-[#FA0F00]/45"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openDocument(doc.id)}
                            className="flex min-w-0 flex-1 flex-col items-start text-left"
                          >
                            <PdfBadge className="h-6 px-1.5 text-[9px]" />
                            <p className="mt-2 line-clamp-2 text-[12px] font-semibold leading-snug text-[var(--os-text-primary)] group-hover:text-[#FA0F00]">
                              {doc.title}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleStarDocument(doc.id)}
                            aria-label={`Unstar ${doc.title}`}
                            title="Remove from Quick Access"
                            className="rounded p-1 hover:bg-[var(--os-hover)]"
                          >
                            <StarIcon filled />
                          </button>
                        </div>
                        <p className="mt-2 truncate text-[10px] text-[var(--os-text-muted)]">
                          {doc.issuer || categoryLabel(doc.category)} ·{" "}
                          {doc.sizeLabel}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

            {/* Recent & Filtered Documents Table */}
            <section>
              <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                {homeFilter === "home" ? "Recent & All PDFs" : "Documents"}
              </h2>

              {filteredTableDocs.length === 0 ? (
                <div className="fluent-card rounded-[8px] p-6 text-center text-xs text-[var(--os-text-muted)]">
                  No documents found matching your filter.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[8px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-card)]">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-[var(--os-border-subtle)] text-[11px] font-medium text-[var(--os-text-muted)]">
                        <th className="py-2 pl-3 pr-2 font-medium">Name</th>
                        <th className="hidden py-2 pr-2 font-medium sm:table-cell">
                          Category
                        </th>
                        <th className="hidden py-2 pr-2 font-medium md:table-cell">
                          Issuer / Date
                        </th>
                        <th className="py-2 pr-2 font-medium">Size</th>
                        <th className="py-2 pr-3 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--os-border-subtle)]/70">
                      {filteredTableDocs.map((doc) => {
                        const starred = starredDocIds.includes(doc.id);
                        return (
                          <tr
                            key={doc.id}
                            className="transition-colors hover:bg-[var(--os-hover)]"
                          >
                            <td className="py-2 pl-3 pr-2">
                              <button
                                type="button"
                                onClick={() => openDocument(doc.id)}
                                className="flex min-w-0 items-center gap-2.5 text-left"
                              >
                                <PdfBadge className="h-5 px-1 text-[8px]" />
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-[var(--os-text-primary)] hover:text-[#FA0F00]">
                                    {doc.title}
                                  </p>
                                  <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                                    {doc.fileName}
                                  </p>
                                </div>
                              </button>
                            </td>
                            <td className="hidden whitespace-nowrap py-2 pr-2 text-[var(--os-text-secondary)] sm:table-cell">
                              {categoryLabel(doc.category)}
                            </td>
                            <td className="hidden py-2 pr-2 text-[11px] text-[var(--os-text-secondary)] md:table-cell">
                              {doc.issuer || "—"}
                              {doc.date ? (
                                <span className="ml-1 text-[var(--os-text-muted)]">
                                  · {doc.date}
                                </span>
                              ) : null}
                            </td>
                            <td className="whitespace-nowrap py-2 pr-2 font-mono text-[11px] text-[var(--os-text-muted)]">
                              {doc.sizeLabel ?? "—"}
                            </td>
                            <td className="whitespace-nowrap py-2 pr-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => toggleStarDocument(doc.id)}
                                  aria-label={
                                    starred
                                      ? `Unstar ${doc.title}`
                                      : `Star ${doc.title}`
                                  }
                                  title={
                                    starred
                                      ? "Remove from Quick Access"
                                      : "Pin to Quick Access"
                                  }
                                  className="rounded p-1.5 text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)]"
                                >
                                  <StarIcon filled={starred} />
                                </button>
                                <a
                                  href={doc.url}
                                  download={doc.fileName}
                                  title={`Download ${doc.fileName}`}
                                  aria-label={`Download ${doc.fileName}`}
                                  className="rounded-[5px] border border-[var(--os-border)] bg-[var(--os-surface-sidebar)] px-2 py-1 text-[10px] font-medium text-[var(--os-text-secondary)] hover:text-[var(--os-text-primary)]"
                                >
                                  Download
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      ) : (
        /* DOCUMENT VIEWER VIEW */
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Slim Acrobat Toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3 py-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setShowInfoRail((v) => !v)}
                className={`hidden rounded-[5px] border px-2 py-1 font-medium md:inline-flex ${
                  showInfoRail
                    ? "border-[#FA0F00]/40 bg-[#FA0F00]/12 text-[var(--os-text-primary)]"
                    : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-secondary)]"
                }`}
              >
                Info
              </button>

              <span className="mx-1 hidden h-4 w-px bg-[var(--os-border)] md:inline-block" />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(60, z - 10))}
                aria-label="Zoom out"
                className="fluent-btn-secondary rounded-[5px] px-2 py-1"
              >
                −
              </button>
              <span className="min-w-11 text-center font-mono text-[11px]">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(180, z + 10))}
                aria-label="Zoom in"
                className="fluent-btn-secondary rounded-[5px] px-2 py-1"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(100);
                  setRotation(0);
                }}
                className="fluent-btn-secondary hidden rounded-[5px] px-2 py-1 sm:inline-flex"
              >
                Fit Width
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                title="Rotate clockwise"
                aria-label="Rotate clockwise"
                className="fluent-btn-secondary hidden rounded-[5px] px-2 py-1 sm:inline-flex"
              >
                ↻
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="fluent-btn-secondary hidden rounded-[5px] px-2 py-1 sm:inline-flex"
              >
                Print
              </button>

              {activeDoc.id === RESUME_DOC_ID && (
                <button
                  type="button"
                  onClick={() => setResumeSummaryMode((v) => !v)}
                  className={`ml-1 rounded-[5px] border px-2.5 py-1 font-medium transition-colors ${
                    resumeSummaryMode
                      ? "border-transparent bg-[#FA0F00] text-white"
                      : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-secondary)] hover:text-[var(--os-text-primary)]"
                  }`}
                >
                  {resumeSummaryMode ? "View Raw PDF" : "Summary View"}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleStarDocument(activeDoc.id)}
                title={
                  starredDocIds.includes(activeDoc.id)
                    ? "Remove from Quick Access"
                    : "Pin to Quick Access"
                }
                className="fluent-btn-secondary inline-flex items-center gap-1 rounded-[5px] px-2 py-1"
              >
                <StarIcon filled={starredDocIds.includes(activeDoc.id)} />
                <span className="hidden sm:inline">
                  {starredDocIds.includes(activeDoc.id) ? "Starred" : "Star"}
                </span>
              </button>

              <a
                href={activeDoc.url}
                target="_blank"
                rel="noreferrer"
                className="fluent-btn-secondary rounded-[5px] px-2.5 py-1"
              >
                Open ↗
              </a>

              <a
                href={activeDoc.url}
                download={activeDoc.fileName}
                className="rounded-[5px] bg-[#FA0F00] px-3 py-1 font-semibold text-white transition-colors hover:bg-[#d80e00]"
              >
                Download PDF
              </a>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* Collapsible Left Rail */}
            {showInfoRail && (
              <aside className="hidden w-[228px] shrink-0 flex-col gap-4 overflow-auto border-r border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-3.5 text-xs md:flex">
                <div className="fluent-card space-y-2 rounded-[8px] p-3">
                  <div className="flex items-center gap-2">
                    <PdfBadge className="h-5 px-1 text-[8px]" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                      {categoryLabel(activeDoc.category)}
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold leading-snug text-[var(--os-text-primary)]">
                    {activeDoc.title}
                  </p>
                  {activeDoc.description && (
                    <p className="text-[11px] leading-relaxed text-[var(--os-text-secondary)]">
                      {activeDoc.description}
                    </p>
                  )}

                  <dl className="space-y-1.5 border-t border-[var(--os-border-subtle)] pt-2 text-[11px]">
                    {activeDoc.issuer && (
                      <div>
                        <dt className="text-[var(--os-text-muted)]">Issuer</dt>
                        <dd className="font-medium">{activeDoc.issuer}</dd>
                      </div>
                    )}
                    {activeDoc.date && (
                      <div>
                        <dt className="text-[var(--os-text-muted)]">Date</dt>
                        <dd className="font-medium">{activeDoc.date}</dd>
                      </div>
                    )}
                    {activeDoc.credentialId && (
                      <div>
                        <dt className="text-[var(--os-text-muted)]">
                          Credential ID
                        </dt>
                        <dd className="break-all font-mono text-[10px]">
                          {activeDoc.credentialId}
                        </dd>
                      </div>
                    )}
                    {activeDoc.sizeLabel && (
                      <div>
                        <dt className="text-[var(--os-text-muted)]">Size</dt>
                        <dd className="font-mono">{activeDoc.sizeLabel}</dd>
                      </div>
                    )}
                  </dl>

                  {activeDoc.verifyUrl && (
                    <a
                      href={activeDoc.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fluent-btn-secondary mt-1 block w-full rounded-[5px] py-1.5 text-center text-[11px] font-medium"
                    >
                      Verify Credential ↗
                    </a>
                  )}
                </div>

                {/* Quick Access Jump List */}
                <div>
                  <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                    Quick Access
                  </p>
                  <div className="space-y-0.5">
                    {quickAccessDocs.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setResumeSummaryMode(false);
                          openDocument(doc.id);
                        }}
                        className={`flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-[11px] transition-colors ${
                          activeDoc.id === doc.id
                            ? "bg-[#FA0F00]/15 font-medium text-[var(--os-text-primary)]"
                            : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                        }`}
                      >
                        <PdfBadge className="h-4 px-1 text-[7px]" />
                        <span className="truncate">{doc.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            )}

            {/* Main PDF Canvas */}
            <div className="relative flex min-w-0 flex-1 flex-col overflow-auto bg-[#2a2e38]/70 dark:bg-[#14171f]">
              {activeDoc.id === RESUME_DOC_ID && resumeSummaryMode ? (
                /* Interactive HTML Summary View for Resume */
                <div className="flex-1 overflow-auto bg-[var(--os-surface-content)] p-5 sm:p-6">
                  <article className="fluent-card mx-auto max-w-2xl rounded-xl p-6 sm:p-8">
                    <header className="border-b border-[var(--os-border)] pb-4">
                      <h1 className="text-2xl font-bold tracking-tight">
                        {PORTFOLIO_PROFILE.name}
                      </h1>
                      <p className="mt-1 text-sm font-medium text-[var(--os-accent)]">
                        {PORTFOLIO_PROFILE.role}
                      </p>
                      <p className="mt-2 text-xs text-[var(--os-text-secondary)]">
                        {PORTFOLIO_PROFILE.location} · {PORTFOLIO_PROFILE.email}
                      </p>
                    </header>

                    <section className="mt-4">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
                        Education
                      </h2>
                      <div className="mt-2 space-y-2 text-xs">
                        {EDUCATION.map((edu) => (
                          <div key={edu.id} className="flex justify-between gap-3">
                            <div>
                              <p className="font-semibold">{edu.institution}</p>
                              <p className="text-[var(--os-text-secondary)]">
                                {edu.degree} — {edu.branch}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--os-text-muted)]">
                              {edu.year}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="mt-4">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
                        Skills
                      </h2>
                      <div className="mt-2 space-y-1 text-xs text-[var(--os-text-secondary)]">
                        <p>
                          <strong className="text-[var(--os-text-primary)]">Languages:</strong>{" "}
                          {PORTFOLIO_PROFILE.skills.languages.join(", ")}
                        </p>
                        <p>
                          <strong className="text-[var(--os-text-primary)]">Frameworks:</strong>{" "}
                          {PORTFOLIO_PROFILE.skills.frameworks.join(", ")}
                        </p>
                        <p>
                          <strong className="text-[var(--os-text-primary)]">Tools & DB:</strong>{" "}
                          {PORTFOLIO_PROFILE.skills.databasesAndCloud.join(", ")}
                        </p>
                      </div>
                    </section>

                    <section className="mt-4">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
                        Selected Projects
                      </h2>
                      <div className="mt-2 space-y-2.5 text-xs">
                        {PROJECTS.filter((p) => p.featured).map((p) => (
                          <div key={p.slug}>
                            <p className="font-semibold">{p.title}</p>
                            <p className="text-[var(--os-text-secondary)]">{p.summary}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="mt-4">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-accent)]">
                        Certifications ({CERTIFICATIONS.length})
                      </h2>
                      <ul className="mt-2 space-y-1 text-xs text-[var(--os-text-secondary)]">
                        {CERTIFICATIONS.map((c) => (
                          <li key={c.id} className="flex justify-between gap-2">
                            <span>{c.shortName}</span>
                            <span className="shrink-0 text-[var(--os-text-muted)]">{c.date}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </article>
                </div>
              ) : (
                <>
                  {/* Native iframe PDF embed (reliable in Next.js + Vercel without react-pdf SSR crashes) */}
                  <div
                    className="hidden h-full w-full items-start justify-center overflow-auto p-3 md:flex"
                  >
                    <div
                      style={{
                        width: `${zoom}%`,
                        minWidth: "100%",
                        height: `${Math.max(100, zoom)}%`,
                        transform: rotation ? `rotate(${rotation}deg)` : undefined,
                        transformOrigin: "center top",
                      }}
                      className="h-full transition-transform duration-150"
                    >
                      <iframe
                        ref={iframeRef}
                        src={`${activeDoc.url}#view=FitH&toolbar=0&navpanes=0`}
                        title={activeDoc.title}
                        className="h-full min-h-[520px] w-full rounded-[6px] border border-white/10 bg-white shadow-xl"
                      />
                    </div>
                  </div>

                  {/* Mobile-friendly PDF fallback card (Android browsers often refuse inline PDF iframes) */}
                  <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[var(--os-surface-content)] p-6 text-center md:hidden">
                    <PdfBadge className="h-14 w-14 rounded-xl text-base" />
                    <div className="max-w-sm">
                      <h2 className="text-base font-semibold text-[var(--os-text-primary)]">
                        {activeDoc.title}
                      </h2>
                      <p className="mt-1 text-xs text-[var(--os-text-secondary)]">
                        {activeDoc.issuer ? `${activeDoc.issuer} · ` : ""}
                        {activeDoc.sizeLabel ?? "PDF Document"}
                      </p>
                      {activeDoc.description && (
                        <p className="mt-2 text-xs leading-relaxed text-[var(--os-text-muted)]">
                          {activeDoc.description}
                        </p>
                      )}
                    </div>
                    <div className="flex w-full max-w-xs flex-col gap-2">
                      <a
                        href={activeDoc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-[8px] bg-[#FA0F00] px-4 py-2.5 text-xs font-semibold text-white"
                      >
                        Open PDF in Browser ↗
                      </a>
                      <a
                        href={activeDoc.url}
                        download={activeDoc.fileName}
                        className="fluent-btn-secondary rounded-[8px] px-4 py-2.5 text-xs font-medium"
                      >
                        Download {activeDoc.fileName}
                      </a>
                      {activeDoc.id === RESUME_DOC_ID && (
                        <button
                          type="button"
                          onClick={() => setResumeSummaryMode(true)}
                          className="fluent-btn-secondary rounded-[8px] px-4 py-2.5 text-xs font-medium"
                        >
                          Read Interactive Summary
                        </button>
                      )}
                      {activeDoc.verifyUrl && (
                        <a
                          href={activeDoc.verifyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium text-[var(--os-accent)] underline underline-offset-2"
                        >
                          Verify Credential ↗
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
