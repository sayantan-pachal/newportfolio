"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  buildSearchCatalog,
  getSeededRecentItems,
  RECENT_SEARCHES_STORAGE_KEY,
  searchOSItems,
  type SearchFilterKind,
  type SearchItem,
} from "@/lib/osSearch";
import { looksLikeUrl, parseOmniboxInput } from "@/lib/browserUtils";
import { useSettings } from "@/lib/settingsStore";
import { useWindowManager } from "@/lib/windowStore";
import { AppIcon, PdfFileIcon } from "./AppIcon";
import { UserAvatar } from "./UserAvatar";

const FILTER_CYCLE: SearchFilterKind[] = ["all", "app", "doc", "project"];
const FILTER_LABEL: Record<SearchFilterKind, string> = {
  all: "All",
  app: "Apps",
  doc: "Docs",
  project: "Projects",
  setting: "Settings",
};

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

function SearchItemIcon({ item, size = "md" }: { item: SearchItem; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-8 w-8" : "h-6 w-6";
  if (item.kind === "doc") {
    return <PdfFileIcon className={size === "lg" ? "h-8 w-7 shrink-0" : "h-6 w-5 shrink-0"} />;
  }
  if (item.kind === "project") {
    return <FolderGlyph className={`${box} shrink-0`} />;
  }
  if (item.kind === "setting") {
    return <AppIcon id="settings" className={`${box} shrink-0`} />;
  }
  return <AppIcon id={item.appId ?? "about"} className={`${box} shrink-0`} />;
}

export function SearchPanel() {
  const { settings } = useSettings();
  const {
    searchSeedQuery,
    clearSearchSeedQuery,
    openApp,
    openDocument,
    openInBrowser,
    closeShellPanels,
  } = useWindowManager();

  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(searchSeedQuery);
  const [filter, setFilter] = useState<SearchFilterKind>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const catalog = useMemo(() => buildSearchCatalog(), []);

  // Load persisted recent searches
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((id): id is string => typeof id === "string");
          if (valid.length > 0) {
            setTimeout(() => setRecentIds(valid.slice(0, 8)), 0);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Pick up typed query handed off from Start Menu and focus input
  useEffect(() => {
    if (searchSeedQuery) {
      setTimeout(() => {
        setQuery(searchSeedQuery);
        setActiveIndex(0);
        clearSearchSeedQuery();
      }, 0);
    }
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      const len = inputRef.current?.value.length ?? 0;
      inputRef.current?.setSelectionRange(len, len);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [searchSeedQuery, clearSearchSeedQuery]);

  const recentItems = useMemo(() => {
    const map = new Map(catalog.map((i) => [i.id, i]));
    const loaded = recentIds
      .map((id) => map.get(id))
      .filter((i): i is SearchItem => Boolean(i));
    const base = loaded.length > 0 ? loaded : getSeededRecentItems(catalog);
    return filter === "all" ? base : base.filter((i) => i.kind === filter);
  }, [catalog, recentIds, filter]);

  const { bestMatch, matches } = useMemo(() => {
    const base = searchOSItems(catalog, query, filter);
    if (query.trim() && looksLikeUrl(query)) {
      const parsed = parseOmniboxInput(query);
      if (parsed.kind === "external") {
        const urlItem: SearchItem = {
          id: `url:${parsed.url}`,
          title: `Open ${parsed.url} in Browser`,
          subtitle: "Browser",
          kind: "app",
          appId: "browser",
          keywords: parsed.url,
          recencyLabel: "Web link",
        };
        return {
          bestMatch: urlItem,
          matches: [
            ...(base.bestMatch ? [base.bestMatch] : []),
            ...base.matches,
          ].slice(0, 12),
        };
      }
    }
    return base;
  }, [catalog, query, filter]);

  const activeList = useMemo<SearchItem[]>(() => {
    if (!query.trim()) return recentItems;
    return bestMatch ? [bestMatch, ...matches] : matches;
  }, [query, recentItems, bestMatch, matches]);

  const persistRecent = (id: string) => {
    const next = [id, ...recentIds.filter((x) => x !== id)].slice(0, 8);
    setRecentIds(next);
    try {
      window.localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const launchItem = (item: SearchItem) => {
    if (item.id.startsWith("url:")) {
      const url = item.id.slice(4);
      openInBrowser(url);
      return;
    }
    persistRecent(item.id);
    if (item.kind === "doc" && item.docId) {
      openDocument(item.docId);
    } else if (item.appId) {
      openApp(item.appId, item.subPath);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeShellPanels();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        activeList.length === 0 ? 0 : (prev + 1) % activeList.length
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        activeList.length === 0
          ? 0
          : (prev - 1 + activeList.length) % activeList.length
      );
      return;
    }
    if (e.key === "Enter" && activeList[activeIndex]) {
      e.preventDefault();
      launchItem(activeList[activeIndex]);
    }
  };

  const cycleFilter = () => {
    const idx = FILTER_CYCLE.indexOf(filter);
    const next = FILTER_CYCLE[(idx + 1) % FILTER_CYCLE.length];
    setFilter(next);
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const alignClass =
    settings.taskbarAlignment === "left"
      ? "left-3"
      : "left-1/2 -translate-x-1/2";

  const hasQuery = query.trim().length > 0;

  return (
    <div
      role="dialog"
      aria-label="Search"
      onClick={(e) => e.stopPropagation()}
      className={`win11-flyout absolute bottom-3 z-[60] flex max-h-[calc(100vh-72px)] w-[min(624px,calc(100vw-24px))] flex-col overflow-hidden rounded-[10px] ${alignClass}`}
    >
      {/* Top Search Input Pill */}
      <div className="px-5 pt-5 pb-3">
        <div className="fluent-input flex h-10 items-center gap-2.5 rounded-full border-[var(--os-accent)] px-3.5 ring-1 ring-[var(--os-accent)]/50">
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-none stroke-[var(--os-accent-ring)]"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type here to search apps, documents, projects..."
            aria-label="Search SayantanOS"
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--os-text-muted)] hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
        {!hasQuery ? (
          <>
            {/* Empty Query Header Row: Recent searches + Profile / Filter / Settings cluster */}
            <div className="mb-2.5 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h2 className="text-[13px] font-semibold text-[var(--os-text-primary)]">
                  Recent searches
                </h2>
                {filter !== "all" && (
                  <span className="rounded-full bg-[var(--os-accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--os-accent-ring)]">
                    {FILTER_LABEL[filter]}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openApp("about")}
                  title="About Me"
                  aria-label="Open About Me"
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--os-hover)]"
                >
                  <UserAvatar size={26} />
                </button>
                <button
                  type="button"
                  onClick={cycleFilter}
                  title={`Filter: ${FILTER_LABEL[filter]} (click to cycle)`}
                  aria-label={`Cycle search filter, current: ${FILTER_LABEL[filter]}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-[6px] transition-colors ${
                    filter !== "all"
                      ? "bg-[var(--os-accent-soft)] text-[var(--os-accent-ring)]"
                      : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
                  }`}
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4 fill-none stroke-current"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 3.5h12L9.5 8.6v3.7l-3-1.5V8.6z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => openApp("settings", "personalization")}
                  title="Settings"
                  aria-label="Open Settings"
                  className="flex h-8 w-8 items-center justify-center rounded-[6px] transition-colors hover:bg-[var(--os-hover)]"
                >
                  <AppIcon id="settings" className="h-[18px] w-[18px]" />
                </button>
              </div>
            </div>

            {/* Clean Single-Column Vertical Recent Searches List */}
            {recentItems.length > 0 ? (
              <div className="flex flex-col gap-0.5">
                {recentItems.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => launchItem(item)}
                      className={`flex w-full items-center gap-3 rounded-[6px] px-3 py-2 text-left transition-colors ${
                        selected
                          ? "bg-[var(--os-hover-strong)]"
                          : "hover:bg-[var(--os-hover)]"
                      }`}
                    >
                      <SearchItemIcon item={item} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-[var(--os-text-primary)]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--os-text-muted)]">
                          {item.subtitle}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[var(--os-text-muted)]">
                        {item.recencyLabel ?? "Recently opened"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="px-3 py-6 text-center text-[12px] text-[var(--os-text-muted)]">
                No recent items match the current filter.
              </p>
            )}
          </>
        ) : activeList.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[13px] font-medium text-[var(--os-text-primary)]">
              No results found for &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-[11px] text-[var(--os-text-muted)]">
              Try searching for Resume, Polar Twin, React, Settings, or Terminal.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Best Match */}
            {bestMatch && (
              <div>
                <h2 className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--os-text-muted)]">
                  Best match
                </h2>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(0)}
                  onClick={() => launchItem(bestMatch)}
                  className={`flex w-full items-center gap-3.5 rounded-[8px] border px-3.5 py-3 text-left transition-colors ${
                    activeIndex === 0
                      ? "border-[var(--os-accent)]/60 bg-[var(--os-accent-soft)]"
                      : "border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] hover:bg-[var(--os-hover-strong)]"
                  }`}
                >
                  <SearchItemIcon item={bestMatch} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[var(--os-text-primary)]">
                      {bestMatch.title}
                    </p>
                    <p className="truncate text-[11px] text-[var(--os-text-secondary)]">
                      {bestMatch.subtitle}
                      {bestMatch.recencyLabel ? ` · ${bestMatch.recencyLabel}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-[var(--os-accent-ring)]">
                    Open ↵
                  </span>
                </button>
              </div>
            )}

            {/* Additional Results */}
            {matches.length > 0 && (
              <div>
                <h2 className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--os-text-muted)]">
                  Results
                </h2>
                <div className="flex flex-col gap-0.5">
                  {matches.map((item, offset) => {
                    const idx = offset + 1;
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => launchItem(item)}
                        className={`flex w-full items-center gap-3 rounded-[6px] px-3 py-2 text-left transition-colors ${
                          selected
                            ? "bg-[var(--os-hover-strong)]"
                            : "hover:bg-[var(--os-hover)]"
                        }`}
                      >
                        <SearchItemIcon item={item} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-[var(--os-text-primary)]">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] text-[var(--os-text-muted)]">
                            {item.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] text-[var(--os-text-muted)]">
                          {item.recencyLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
