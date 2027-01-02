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
import { useMedia } from "@/lib/mediaStore";
import { useWindowManager } from "@/lib/windowStore";
import { AppIcon, PdfFileIcon } from "@/components/os/AppIcon";
import { SmartLink } from "@/components/ui/SmartLink";
import { FluentSelect } from "@/components/ui/FluentSelect";

type ViewMode = "details" | "tiles";
type SortMode = "featured" | "name" | "category";
type ExplorerFolder =
  | "home"
  | "this-pc"
  | "projects"
  | ProjectCategory
  | "documents"
  | "certifications"
  | "music"
  | "videos";

const PROJECT_CATEGORIES: ProjectCategory[] = [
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

function projectAccentColor(category: ProjectCategory): string {
  if (category === "Systems & 3D") return "#38bdf8";
  if (category === "Hackathons") return "#a78bfa";
  if (category === "Mini-Apps") return "#34d399";
  return "#f5b82e";
}

function folderLabel(folder: ExplorerFolder): string {
  switch (folder) {
    case "home":
      return "Home";
    case "this-pc":
      return "This PC";
    case "projects":
      return "Projects";
    case "documents":
      return "Documents";
    case "certifications":
      return "Certifications";
    case "music":
      return "Music";
    case "videos":
      return "Videos";
    default:
      return folder;
  }
}

export function ProjectsApp() {
  const { windows, pushRoute, handleBack, openApp, openDocument } =
    useWindowManager();
  const { allTracks, allVideos, playTrack, openVideo } = useMedia();
  const routeStack = windows.projects.routeStack;
  const routeTop = routeStack[routeStack.length - 1] ?? "";
  const selectedCaseStudy =
    routeTop &&
    !["home", "this-pc", "documents", "certifications", "music", "videos"].includes(
      routeTop
    )
      ? getProjectBySlug(routeTop)
      : undefined;

  const initialFolder: ExplorerFolder =
    routeTop === "home"
      ? "home"
      : routeTop === "documents"
        ? "documents"
        : routeTop === "certifications"
          ? "certifications"
          : routeTop === "this-pc"
            ? "this-pc"
            : routeTop === "music"
              ? "music"
              : routeTop === "videos"
                ? "videos"
                : "projects";

  const [folder, setFolder] = useState<ExplorerFolder>(initialFolder);
  const [prevRouteTop, setPrevRouteTop] = useState<string>(routeTop);
  const [folderHistory, setFolderHistory] = useState<ExplorerFolder[]>([
    initialFolder,
  ]);
  const [forwardStack, setForwardStack] = useState<
    Array<{ kind: "folder"; folder: ExplorerFolder } | { kind: "project"; slug: string }>
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("details");
  const [showPreview, setShowPreview] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>(PROJECTS[0].slug);
  const [selectedDocId, setSelectedDocId] = useState<string>(RESUME_DOC_ID);
  const [refreshTick, setRefreshTick] = useState(0);

  // Keep folder in sync when navigated externally via /explorer, /documents, /projects
  if (routeTop !== prevRouteTop) {
    setPrevRouteTop(routeTop);
    if (
      routeTop === "home" ||
      routeTop === "documents" ||
      routeTop === "certifications" ||
      routeTop === "this-pc" ||
      routeTop === "music" ||
      routeTop === "videos"
    ) {
      setFolder(routeTop);
    } else if (routeTop === "" && (folder === "home" || folder === "documents")) {
      setFolder("projects");
    }
  }

  const isDocFolder = folder === "documents" || folder === "certifications";
  const isMediaFolder = folder === "music" || folder === "videos";
  const isProjectFolder =
    folder === "projects" || PROJECT_CATEGORIES.includes(folder as ProjectCategory);

  const navigateFolder = (next: ExplorerFolder) => {
    if (selectedCaseStudy) {
      handleBack();
    }
    setForwardStack([]);
    setFolder(next);
    setFolderHistory((prev) =>
      prev[prev.length - 1] === next ? prev : [...prev, next]
    );
    if (next === "home") pushRoute("projects", "home");
    else if (next === "documents") pushRoute("projects", "documents");
    else if (next === "certifications") pushRoute("projects", "certifications");
    else if (next === "this-pc") pushRoute("projects", "this-pc");
    else if (next === "music") pushRoute("projects", "music");
    else if (next === "videos") pushRoute("projects", "videos");
    else pushRoute("projects", "");
  };

  const openCaseStudy = (slug: string) => {
    setForwardStack([]);
    setSelectedSlug(slug);
    pushRoute("projects", slug);
  };

  const navigateBack = () => {
    if (selectedCaseStudy) {
      setForwardStack((prev) => [
        { kind: "project", slug: selectedCaseStudy.slug },
        ...prev,
      ]);
      handleBack();
      return;
    }
    if (folderHistory.length > 1) {
      const current = folderHistory[folderHistory.length - 1];
      const previous = folderHistory[folderHistory.length - 2];
      setForwardStack((prev) => [{ kind: "folder", folder: current }, ...prev]);
      setFolderHistory((prev) => prev.slice(0, -1));
      setFolder(previous);
    }
  };

  const navigateForward = () => {
    if (forwardStack.length === 0) return;
    const [next, ...rest] = forwardStack;
    setForwardStack(rest);
    if (next.kind === "project") {
      setSelectedSlug(next.slug);
      pushRoute("projects", next.slug);
    } else {
      setFolder(next.folder);
      setFolderHistory((prev) => [...prev, next.folder]);
    }
  };

  const navigateUp = () => {
    if (selectedCaseStudy) {
      handleBack();
      return;
    }
    if (PROJECT_CATEGORIES.includes(folder as ProjectCategory)) {
      navigateFolder("projects");
    } else if (
      folder === "projects" ||
      folder === "documents" ||
      folder === "certifications" ||
      folder === "music" ||
      folder === "videos"
    ) {
      navigateFolder("this-pc");
    } else if (folder === "this-pc") {
      navigateFolder("home");
    }
  };

  const filteredProjects = useMemo(() => {
    if (!isProjectFolder) return [];
    const q = searchQuery.trim().toLowerCase();
    let list =
      folder === "projects"
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === folder);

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
  }, [isProjectFolder, folder, searchQuery, sortBy]);

  const filteredDocs = useMemo(() => {
    if (!isDocFolder) return [];
    const q = searchQuery.trim().toLowerCase();
    let list =
      folder === "certifications"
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
  }, [isDocFolder, folder, searchQuery]);

  const filteredTracks = useMemo(() => {
    if (folder !== "music") return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allTracks;
    return allTracks.filter((t) =>
      `${t.title} ${t.artist} ${t.category}`.toLowerCase().includes(q)
    );
  }, [folder, allTracks, searchQuery]);

  const filteredVideos = useMemo(() => {
    if (folder !== "videos") return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allVideos;
    return allVideos.filter((v) =>
      `${v.title} ${v.category}`.toLowerCase().includes(q)
    );
  }, [folder, allVideos, searchQuery]);

  const homeFolders: Array<{ id: ExplorerFolder; title: string; meta: string; color: string }> = [
    { id: "projects", title: "Projects", meta: `${PROJECTS.length} items`, color: "#f5b82e" },
    { id: "documents", title: "Documents", meta: `${DOCUMENTS.length} PDF files`, color: "#38bdf8" },
    {
      id: "certifications",
      title: "Certifications",
      meta: `${DOCUMENTS.filter((d) => d.category === "certification").length} certificates`,
      color: "#a78bfa",
    },
    { id: "music", title: "Music", meta: `${allTracks.length} tracks`, color: "#ec4899" },
    { id: "videos", title: "Videos", meta: `${allVideos.length} videos`, color: "#6366f1" },
    { id: "this-pc", title: "This PC", meta: "Portfolio folders & specs", color: "#60cdff" },
  ];

  const activePreview: ProjectSummary | undefined = useMemo(() => {
    if (!isProjectFolder || selectedCaseStudy) return undefined;
    return (
      filteredProjects.find((p) => p.slug === selectedSlug) ??
      filteredProjects[0]
    );
  }, [filteredProjects, isProjectFolder, selectedCaseStudy, selectedSlug]);

  const activeDocPreview: DocumentItem | undefined = useMemo(() => {
    if (!isDocFolder) return undefined;
    return filteredDocs.find((d) => d.id === selectedDocId) ?? filteredDocs[0];
  }, [filteredDocs, isDocFolder, selectedDocId]);

  const canGoBack = Boolean(selectedCaseStudy) || folderHistory.length > 1;
  const canGoForward = forwardStack.length > 0;
  const canGoUp = Boolean(selectedCaseStudy) || folder !== "home";

  const statusCount = selectedCaseStudy
    ? 1
    : folder === "home"
      ? homeFolders.length + DOCUMENTS.slice(0, 4).length
      : folder === "this-pc"
        ? 5
        : isDocFolder
          ? filteredDocs.length
          : folder === "music"
            ? filteredTracks.length
            : folder === "videos"
              ? filteredVideos.length
              : filteredProjects.length;

  const activeTabTitle = selectedCaseStudy
    ? selectedCaseStudy.title
    : folderLabel(folder);

  return (
    <div className="flex h-full flex-col bg-[var(--os-surface-content)] text-[var(--os-text-primary)]">
      {/* Top Windows 11 File Explorer Tab Strip */}
      <div className="flex h-9 shrink-0 items-end gap-1 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] px-2 pt-1.5">
        <div className="flex h-full min-w-[155px] max-w-[230px] items-center gap-2 rounded-t-[7px] border border-b-0 border-[var(--os-border)] bg-[var(--os-surface-content)] px-3 text-[12px] font-medium text-[var(--os-text-primary)]">
          <FolderGlyph className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{activeTabTitle}</span>
        </div>

        <button
          type="button"
          onClick={() => navigateFolder("home")}
          title="Open Home"
          aria-label="New tab — Home"
          className="mb-1 flex h-6 w-6 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
        >
          <svg viewBox="0 0 12 12" className="h-3 w-3 stroke-current" strokeWidth="1.4" aria-hidden="true">
            <line x1="6" y1="1.5" x2="6" y2="10.5" />
            <line x1="1.5" y1="6" x2="10.5" y2="6" />
          </svg>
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
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="13" y1="8" x2="3" y2="8" />
              <polyline points="7 4 3 8 7 12" />
            </svg>
          </button>
          <button
            type="button"
            onClick={navigateForward}
            disabled={!canGoForward}
            aria-label="Forward"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] disabled:opacity-35"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="3" y1="8" x2="13" y2="8" />
              <polyline points="9 4 13 8 9 12" />
            </svg>
          </button>
          <button
            type="button"
            onClick={navigateUp}
            disabled={!canGoUp}
            aria-label="Up"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] disabled:opacity-35"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="8" y1="13" x2="8" y2="3" />
              <polyline points="4 7 8 3 12 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            aria-label="Refresh"
            className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)]"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.5-3.5" />
              <polyline points="11.5 2 11.5 4.8 8.7 4.8" />
            </svg>
          </button>
        </div>

        {/* Clickable Breadcrumb Address Bar */}
        <div className="fluent-input flex h-7 min-w-[180px] flex-1 items-center gap-1 overflow-x-auto rounded-[6px] px-2.5 text-[11px]">
          <button
            type="button"
            onClick={() => navigateFolder("home")}
            className="shrink-0 text-[var(--os-text-muted)] hover:text-[var(--os-text-primary)]"
          >
            Home
          </button>
          {folder !== "home" && (
            <>
              <span className="text-[var(--os-text-muted)]">›</span>
              <button
                type="button"
                onClick={() => navigateFolder("this-pc")}
                className="shrink-0 text-[var(--os-text-muted)] hover:text-[var(--os-text-primary)]"
              >
                This PC
              </button>
            </>
          )}
          {folder !== "home" && folder !== "this-pc" && (
            <>
              <span className="text-[var(--os-text-muted)]">›</span>
              <button
                type="button"
                onClick={() =>
                  navigateFolder(
                    PROJECT_CATEGORIES.includes(folder as ProjectCategory)
                      ? "projects"
                      : folder
                  )
                }
                className="shrink-0 font-medium text-[var(--os-text-primary)] hover:underline"
              >
                {PROJECT_CATEGORIES.includes(folder as ProjectCategory)
                  ? "Projects"
                  : folderLabel(folder)}
              </button>
            </>
          )}
          {PROJECT_CATEGORIES.includes(folder as ProjectCategory) &&
            !selectedCaseStudy && (
              <>
                <span className="text-[var(--os-text-muted)]">›</span>
                <span className="shrink-0 font-medium text-[var(--os-accent)]">
                  {folder}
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

        {/* Search Input */}
        <div className="relative flex w-44 shrink-0 items-center sm:w-52">
          <svg
            viewBox="0 0 16 16"
            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 fill-none stroke-[var(--os-text-muted)]"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${folderLabel(folder)}`}
            aria-label="Search File Explorer"
            className="fluent-input h-7 w-full rounded-[6px] pl-8 pr-2.5 text-[11px]"
          />
        </div>
      </div>

      {/* Command Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] px-3 py-1.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          {isProjectFolder && !selectedCaseStudy && (
            <div className="inline-flex items-center gap-1.5 text-[var(--os-text-secondary)]">
              <span className="hidden sm:inline">Sort</span>
              <FluentSelect<SortMode>
                value={sortBy}
                onChange={setSortBy}
                ariaLabel="Sort projects"
                size="sm"
                className="min-w-[112px]"
                options={[
                  { value: "featured", label: "Featured" },
                  { value: "name", label: "Name" },
                  { value: "category", label: "Category" },
                ]}
              />
            </div>
          )}

          {(isProjectFolder || isDocFolder) && !selectedCaseStudy && (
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
          )}

          {/* Mobile horizontal folder switcher */}
          <div className="flex flex-wrap items-center gap-1 md:hidden">
            {(
              [
                "home",
                "projects",
                "documents",
                "certifications",
                "music",
                "videos",
              ] as ExplorerFolder[]
            ).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => navigateFolder(f)}
                className={`rounded-[5px] border px-2 py-0.5 text-[10px] font-medium ${
                  folder === f
                    ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)]"
                    : "border-transparent text-[var(--os-text-secondary)]"
                }`}
              >
                {folderLabel(f)}
              </button>
            ))}
          </div>
        </div>

        {(isProjectFolder || isDocFolder) && !selectedCaseStudy && (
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
        )}
      </div>

      {/* 3-Pane Explorer Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Navigation Sidebar */}
        <aside className="hidden w-[192px] shrink-0 flex-col gap-3 overflow-auto border-r border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-2.5 text-[12px] md:flex">
          <div className="space-y-0.5">
            {(["home", "this-pc"] as ExplorerFolder[]).map((f) => {
              const active = !selectedCaseStudy && folder === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => navigateFolder(f)}
                  className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left transition-colors ${
                    active
                      ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                      : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                  }`}
                >
                  {f === "this-pc" ? (
                    <AppIcon id="about" className="h-4 w-4 shrink-0" />
                  ) : (
                    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 fill-none stroke-[#60cdff]" strokeWidth="1.4" aria-hidden="true">
                      <path d="M2 7.2 8 2.2l6 5v6.1a.9.9 0 0 1-.9.9H2.9a.9.9 0 0 1-.9-.9z" />
                    </svg>
                  )}
                  <span>{folderLabel(f)}</span>
                </button>
              );
            })}
          </div>

          <div className="h-px bg-[var(--os-border-subtle)]" />

          <div>
            <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
              Folders
            </p>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => navigateFolder("projects")}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  !selectedCaseStudy && folder === "projects"
                    ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#f5b82e" className="h-4 w-4 shrink-0" />
                <span>Projects</span>
              </button>

              {PROJECT_CATEGORIES.map((cat) => {
                const active = !selectedCaseStudy && folder === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => navigateFolder(cat)}
                    className={`flex w-full items-center gap-2 rounded-[5px] border py-1.5 pl-5 pr-2 text-left text-[11.5px] transition-colors ${
                      active
                        ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                        : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                    }`}
                  >
                    <FolderGlyph
                      color={projectAccentColor(cat)}
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => navigateFolder("documents")}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  !selectedCaseStudy && folder === "documents"
                    ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#38bdf8" className="h-4 w-4 shrink-0" />
                <span>Documents</span>
              </button>

              <button
                type="button"
                onClick={() => navigateFolder("certifications")}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  !selectedCaseStudy && folder === "certifications"
                    ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#a78bfa" className="h-4 w-4 shrink-0" />
                <span>Certifications</span>
              </button>

              <button
                type="button"
                onClick={() => navigateFolder("music")}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  !selectedCaseStudy && folder === "music"
                    ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#ec4899" className="h-4 w-4 shrink-0" />
                <span>Music</span>
              </button>

              <button
                type="button"
                onClick={() => navigateFolder("videos")}
                className={`flex w-full items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left ${
                  !selectedCaseStudy && folder === "videos"
                    ? "border-[var(--os-accent)]/40 bg-[var(--os-accent-soft)] font-medium text-[var(--os-text-primary)]"
                    : "border-transparent text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)]"
                }`}
              >
                <FolderGlyph color="#6366f1" className="h-4 w-4 shrink-0" />
                <span>Videos</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Center Content Pane */}
        <div
          key={`${folder}-${refreshTick}`}
          className="min-w-0 flex-1 overflow-auto p-3 sm:p-4"
        >
          {selectedCaseStudy ? (
            /* Case Study View inside File Explorer */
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
                  <SmartLink
                    href={selectedCaseStudy.liveUrl}
                    browserTitle={selectedCaseStudy.title}
                    browserMeta={{
                      title: selectedCaseStudy.title,
                      description: selectedCaseStudy.summary,
                      thumbnailUrl: selectedCaseStudy.thumbnailUrl,
                    }}
                    className="fluent-btn-primary rounded-[6px] px-4 py-2 text-xs font-semibold"
                  >
                    Visit Live App ↗
                  </SmartLink>
                )}
                {selectedCaseStudy.githubUrl && (
                  <SmartLink
                    href={selectedCaseStudy.githubUrl}
                    browserTitle={`${selectedCaseStudy.title} — Repository`}
                    browserMeta={{
                      title: selectedCaseStudy.title,
                      description: selectedCaseStudy.summary,
                      thumbnailUrl: selectedCaseStudy.thumbnailUrl,
                    }}
                    className="fluent-btn-secondary rounded-[6px] px-4 py-2 text-xs font-medium"
                  >
                    View Source Repo ↗
                  </SmartLink>
                )}
              </div>
            </div>
          ) : folder === "home" ? (
            /* Home View: Quick Access folders + Recent PDF files */
            <div className="space-y-5">
              <section>
                <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                  Quick Access Folders
                </h2>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {homeFolders.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateFolder(item.id)}
                      className="fluent-card flex items-center gap-3 rounded-[8px] p-3 text-left transition-colors hover:border-[var(--os-accent)] hover:bg-[var(--os-hover)]"
                    >
                      <FolderGlyph
                        color={item.color}
                        className="h-8 w-8 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold">
                          {item.title}
                        </p>
                        <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                          {item.meta}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                  Recent PDF Documents
                </h2>
                <div className="overflow-x-auto rounded-[8px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-card)]">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-[var(--os-border-subtle)] text-[11px] text-[var(--os-text-muted)]">
                        <th className="py-1.5 pl-3 pr-3 font-medium">Name</th>
                        <th className="hidden py-1.5 pr-3 font-medium sm:table-cell">
                          Type
                        </th>
                        <th className="py-1.5 pr-3 font-medium">Size</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--os-border-subtle)]/60">
                      {DOCUMENTS.slice(0, 4).map((doc) => (
                        <tr
                          key={doc.id}
                          onClick={() => {
                            if (window.innerWidth < 768) openDocument(doc.id);
                          }}
                          onDoubleClick={() => openDocument(doc.id)}
                          className="cursor-pointer transition-colors hover:bg-[var(--os-hover)]"
                        >
                          <td className="py-2 pl-3 pr-3">
                            <div className="flex items-center gap-2.5">
                              <PdfFileIcon className="h-5 w-4 shrink-0" />
                              <span className="truncate font-medium">
                                {doc.fileName}
                              </span>
                            </div>
                          </td>
                          <td className="hidden py-2 pr-3 text-[11px] text-[var(--os-text-secondary)] sm:table-cell">
                            Adobe Acrobat Document
                          </td>
                          <td className="py-2 pr-3 font-mono text-[11px] text-[var(--os-text-muted)]">
                            {doc.sizeLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : folder === "this-pc" ? (
            /* This PC View: Portfolio virtual folders */
            <div className="space-y-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-text-muted)]">
                Folders ({homeFolders.filter((f) => f.id !== "this-pc").length})
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {homeFolders
                  .filter((f) => f.id !== "this-pc")
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateFolder(item.id)}
                      className="fluent-card flex items-center gap-3.5 rounded-[8px] p-4 text-left transition-colors hover:border-[var(--os-accent)]"
                    >
                      <FolderGlyph
                        color={item.color}
                        className="h-10 w-10 shrink-0"
                      />
                      <div>
                        <p className="text-[13px] font-semibold">{item.title}</p>
                        <p className="text-[11px] text-[var(--os-text-muted)]">
                          {item.meta}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => openApp("about")}
                  className="fluent-btn-secondary rounded-[6px] px-3 py-1.5 text-xs font-medium"
                >
                  Open System Properties (About Me)
                </button>
              </div>
            </div>
          ) : isMediaFolder ? (
            folder === "music" ? (
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[var(--os-border-subtle)] text-[11px] font-medium text-[var(--os-text-muted)]">
                      <th className="py-1.5 pl-2 pr-3 font-medium">Title</th>
                      <th className="hidden py-1.5 pr-3 font-medium sm:table-cell">
                        Artist
                      </th>
                      <th className="hidden py-1.5 pr-3 font-medium md:table-cell">
                        Category
                      </th>
                      <th className="py-1.5 pr-2 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--os-border-subtle)]/60">
                    {filteredTracks.map((track) => (
                      <tr
                        key={track.id}
                        tabIndex={0}
                        onClick={() => {
                          if (window.innerWidth < 768) {
                            openApp("music");
                            playTrack(track.id);
                          }
                        }}
                        onDoubleClick={() => {
                          openApp("music");
                          playTrack(track.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            openApp("music");
                            playTrack(track.id);
                          }
                        }}
                        className="cursor-pointer select-none outline-none transition-colors hover:bg-[var(--os-hover)]"
                      >
                        <td className="py-2 pl-2 pr-3">
                          <div className="flex items-center gap-2.5">
                            <AppIcon id="music" className="h-5 w-5 shrink-0" />
                            <span className="truncate font-medium">
                              {track.title}
                            </span>
                          </div>
                        </td>
                        <td className="hidden whitespace-nowrap py-2 pr-3 text-[11px] text-[var(--os-text-secondary)] sm:table-cell">
                          {track.artist}
                        </td>
                        <td className="hidden whitespace-nowrap py-2 pr-3 text-[11px] text-[var(--os-text-muted)] md:table-cell">
                          {track.category}
                          {track.fileSizeLabel ? ` · ${track.fileSizeLabel}` : ""}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-2 font-sans text-[11px] tabular-nums text-[var(--os-text-muted)]">
                          {track.durationLabel}
                        </td>
                      </tr>
                    ))}
                    {filteredTracks.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-[12px] text-[var(--os-text-muted)]"
                        >
                          No tracks match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : filteredVideos.length === 0 ? (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 text-center">
                <AppIcon id="video" className="h-12 w-12" />
                <div>
                  <p className="text-[13px] font-semibold">
                    No videos in library yet
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[var(--os-text-muted)]">
                    Drop video files or paste YouTube links inside the Videos app.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openApp("video")}
                  className="fluent-btn-primary rounded-[6px] px-3.5 py-1.5 text-[11.5px] font-semibold"
                >
                  Open Videos app
                </button>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[var(--os-border-subtle)] text-[11px] font-medium text-[var(--os-text-muted)]">
                      <th className="py-1.5 pl-2 pr-3 font-medium">Name</th>
                      <th className="hidden py-1.5 pr-3 font-medium sm:table-cell">
                        Source
                      </th>
                      <th className="py-1.5 pr-2 font-medium">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--os-border-subtle)]/60">
                    {filteredVideos.map((vid) => (
                      <tr
                        key={vid.id}
                        tabIndex={0}
                        onClick={() => {
                          if (window.innerWidth < 768) {
                            openVideo(vid.id);
                            openApp("video");
                          }
                        }}
                        onDoubleClick={() => {
                          openVideo(vid.id);
                          openApp("video");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            openVideo(vid.id);
                            openApp("video");
                          }
                        }}
                        className="cursor-pointer select-none outline-none transition-colors hover:bg-[var(--os-hover)]"
                      >
                        <td className="py-2 pl-2 pr-3">
                          <div className="flex items-center gap-2.5">
                            <AppIcon id="video" className="h-5 w-5 shrink-0" />
                            <span className="truncate font-medium">
                              {vid.title}
                            </span>
                          </div>
                        </td>
                        <td className="hidden whitespace-nowrap py-2 pr-3 text-[11px] text-[var(--os-text-secondary)] sm:table-cell">
                          {vid.sourceType === "youtube"
                            ? "YouTube"
                            : `Local${vid.fileSizeLabel ? ` · ${vid.fileSizeLabel}` : ""}`}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-2 text-[11px] text-[var(--os-text-muted)]">
                          {vid.category}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : isDocFolder ? (
            /* Documents & Certifications PDFs View */
            viewMode === "details" ? (
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[var(--os-border-subtle)] text-[11px] font-medium text-[var(--os-text-muted)]">
                      <th className="py-1.5 pl-2 pr-3 font-medium">Name</th>
                      <th className="hidden py-1.5 pr-3 font-medium sm:table-cell">
                        Type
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
                          onClick={() => {
                            setSelectedDocId(doc.id);
                            if (window.innerWidth < 768) openDocument(doc.id);
                          }}
                          onDoubleClick={() => openDocument(doc.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") openDocument(doc.id);
                          }}
                          className={`cursor-pointer select-none outline-none transition-colors ${
                            isSelected
                              ? "bg-[var(--os-accent-soft)] text-[var(--os-text-primary)]"
                              : "hover:bg-[var(--os-hover)]"
                          }`}
                        >
                          <td className="py-2 pl-2 pr-3">
                            <div className="flex items-center gap-2.5">
                              <PdfFileIcon className="h-5 w-4 shrink-0" />
                              <div className="min-w-0">
                                <p className="truncate font-medium">
                                  {doc.fileName}
                                </p>
                                <p className="truncate text-[10px] text-[var(--os-text-muted)]">
                                  {doc.title}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="hidden whitespace-nowrap py-2 pr-3 text-[11px] text-[var(--os-text-secondary)] sm:table-cell">
                            Adobe Acrobat Document
                          </td>
                          <td className="hidden whitespace-nowrap py-2 pr-3 text-[11px] text-[var(--os-text-muted)] md:table-cell">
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
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {filteredDocs.map((doc) => {
                  const isSelected = activeDocPreview?.id === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        setSelectedDocId(doc.id);
                        if (window.innerWidth < 768) openDocument(doc.id);
                      }}
                      onDoubleClick={() => openDocument(doc.id)}
                      className={`flex flex-col items-center gap-2 rounded-[8px] border p-3 text-center transition-colors ${
                        isSelected
                          ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)]"
                          : "border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] hover:bg-[var(--os-hover)]"
                      }`}
                    >
                      <PdfFileIcon className="h-11 w-9" />
                      <div className="w-full min-w-0">
                        <p className="truncate text-[12px] font-medium">
                          {doc.fileName}
                        </p>
                        <p className="text-[10px] text-[var(--os-text-muted)]">
                          {doc.sizeLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )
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
                        onClick={() => {
                          setSelectedSlug(project.slug);
                          if (window.innerWidth < 768) openCaseStudy(project.slug);
                        }}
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
                    onClick={() => {
                      setSelectedSlug(project.slug);
                      if (window.innerWidth < 768) openCaseStudy(project.slug);
                    }}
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
        {showPreview &&
          !selectedCaseStudy &&
          (isProjectFolder || isDocFolder) &&
          (activePreview || activeDocPreview) && (
            <aside className="hidden w-[256px] shrink-0 flex-col gap-3.5 overflow-auto border-l border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-4 lg:flex">
              {isDocFolder && activeDocPreview ? (
                <>
                  <div className="flex flex-col items-center gap-2 border-b border-[var(--os-border-subtle)] pb-3.5 text-center">
                    <PdfFileIcon className="h-14 w-12" />
                    <div>
                      <h2 className="text-[13px] font-semibold leading-snug">
                        {activeDocPreview.fileName}
                      </h2>
                      <p className="mt-0.5 text-[11px] text-[var(--os-text-muted)]">
                        Adobe Acrobat Document · {activeDocPreview.sizeLabel}
                      </p>
                    </div>
                  </div>
                  <p className="text-[12px] font-medium">
                    {activeDocPreview.title}
                  </p>
                  {activeDocPreview.description && (
                    <p className="text-[11px] leading-relaxed text-[var(--os-text-secondary)]">
                      {activeDocPreview.description}
                    </p>
                  )}
                  <div className="mt-auto flex flex-col gap-1.5 border-t border-[var(--os-border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() => openDocument(activeDocPreview.id)}
                      className="fluent-btn-primary w-full rounded-[6px] py-1.5 text-center text-[11px] font-semibold"
                    >
                      Open
                    </button>
                    {activeDocPreview.verifyUrl && (
                      <SmartLink
                        href={activeDocPreview.verifyUrl}
                        browserTitle={activeDocPreview.title}
                        className="fluent-btn-secondary w-full rounded-[6px] py-1.5 text-center text-[11px] font-medium"
                      >
                        Verify Credential ↗
                      </SmartLink>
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
                      <SmartLink
                        href={activePreview.liveUrl}
                        browserTitle={activePreview.title}
                        browserMeta={{
                          title: activePreview.title,
                          description: activePreview.summary,
                          thumbnailUrl: activePreview.thumbnailUrl,
                        }}
                        className="fluent-btn-secondary w-full rounded-[6px] py-1.5 text-center text-[11px] font-medium"
                      >
                        Live Site ↗
                      </SmartLink>
                    )}
                    {activePreview.githubUrl && (
                      <SmartLink
                        href={activePreview.githubUrl}
                        browserTitle={`${activePreview.title} — Repository`}
                        browserMeta={{
                          title: activePreview.title,
                          description: activePreview.summary,
                          thumbnailUrl: activePreview.thumbnailUrl,
                        }}
                        className="fluent-btn-secondary w-full rounded-[6px] py-1.5 text-center text-[11px] font-medium"
                      >
                        GitHub Repo ↗
                      </SmartLink>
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
            {statusCount} item{statusCount === 1 ? "" : "s"}
          </span>
          {(isProjectFolder || isDocFolder) &&
            !selectedCaseStudy &&
            (activePreview || activeDocPreview) && (
              <>
                <span>|</span>
                <span>1 item selected</span>
              </>
            )}
        </div>

        {(isProjectFolder || isDocFolder) && !selectedCaseStudy && (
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
              <svg viewBox="0 0 16 16" className="h-3 w-3 stroke-current" strokeWidth="1.4" aria-hidden="true">
                <line x1="2" y1="4" x2="14" y2="4" />
                <line x1="2" y1="8" x2="14" y2="8" />
                <line x1="2" y1="12" x2="14" y2="12" />
              </svg>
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
              <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current" aria-hidden="true">
                <rect x="2" y="2" width="5" height="5" rx="0.8" />
                <rect x="9" y="2" width="5" height="5" rx="0.8" />
                <rect x="2" y="9" width="5" height="5" rx="0.8" />
                <rect x="9" y="9" width="5" height="5" rx="0.8" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
