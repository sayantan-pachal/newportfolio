"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  BROWSER_BOOKMARKS_URL,
  BROWSER_HISTORY_URL,
  BROWSER_NEW_TAB_URL,
  extractDomain,
  getEmbedPolicy,
  isValidBookmarkUrl,
  matchNativeHandoff,
  parseOmniboxInput,
  type BrowserLinkMeta,
} from "@/lib/browserUtils";
import {
  CERTIFICATIONS,
  DOCUMENTS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
  SOCIALS,
} from "@/lib/portfolioData";
import { useWindowManager, type BrowserTab } from "@/lib/windowStore";
import { useWindowDragHandlers } from "@/components/window/WindowFrame";
import { AppIcon, PdfFileIcon } from "@/components/os/AppIcon";

interface ProbeResponse {
  embeddable: "allowed" | "blocked" | "unknown";
  reason?: string;
  title?: string;
  description?: string;
  finalUrl: string;
}

function TabIcon({ url }: { url: string }) {
  if (url.startsWith("browser://")) {
    return (
      <svg
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0 fill-none stroke-[var(--os-accent-ring)]"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="6" />
        <path d="M2.5 8h11M8 2a9 9 0 0 1 0 12M8 2a9 9 0 0 0 0 12" />
      </svg>
    );
  }
  const policy = getEmbedPolicy(url);
  if (policy === "blocked") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0 fill-none stroke-amber-400"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <path d="M8 1.8 2.8 3.9v4.2c0 3.1 2.1 5.4 5.2 6.3 3.1-.9 5.2-3.2 5.2-6.3V3.9z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0 fill-none stroke-[var(--os-text-muted)]"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6" />
      <path d="M2.5 8h11M8 2a9 9 0 0 1 0 12M8 2a9 9 0 0 0 0 12" />
    </svg>
  );
}

export function BrowserApp() {
  const dragHandlers = useWindowDragHandlers();
  const {
    browserTabs,
    activeBrowserTabId,
    browserHistory,
    browserBookmarks,
    openApp,
    openDocument,
    newBrowserTab,
    navigateBrowserTab,
    browserBack,
    browserForward,
    reloadBrowserTab,
    closeBrowserTab,
    setActiveBrowserTab,
    toggleBookmark,
    setTabEmbedOverride,
    clearBrowserHistory,
  } = useWindowManager();

  const activeTab: BrowserTab =
    browserTabs.find((t) => t.id === activeBrowserTabId) ?? browserTabs[0];

  const [omniboxValue, setOmniboxValue] = useState(
    activeTab.url === BROWSER_NEW_TAB_URL ? "" : activeTab.url
  );
  const [newTabSearch, setNewTabSearch] = useState("");
  const [helperDismissedFor, setHelperDismissedFor] = useState<string | null>(
    null
  );
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [showAdvancedBlocked, setShowAdvancedBlocked] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileInlineAllow, setMobileInlineAllow] = useState(false);
  const [probeCache, setProbeCache] = useState<Record<string, ProbeResponse>>(
    {}
  );
  const [probingUrl, setProbingUrl] = useState<string | null>(null);
  const omniboxRef = useRef<HTMLInputElement>(null);

  // Sync omnibox text when switching tabs or navigating
  const [syncedTabKey, setSyncedTabKey] = useState(
    `${activeTab.id}:${activeTab.url}`
  );
  const currentTabKey = `${activeTab.id}:${activeTab.url}`;
  if (currentTabKey !== syncedTabKey) {
    setSyncedTabKey(currentTabKey);
    setOmniboxValue(
      activeTab.url === BROWSER_NEW_TAB_URL ? "" : activeTab.url
    );
    setShowAdvancedBlocked(false);
    setMobileInlineAllow(false);
  }

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    const t = window.setTimeout(update, 0);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener("change", update);
    };
  }, []);

  const parsed = useMemo(
    () => parseOmniboxInput(activeTab.url),
    [activeTab.url]
  );

  const policy = useMemo(
    () =>
      parsed.kind === "external" ? getEmbedPolicy(parsed.url) : "unknown",
    [parsed]
  );

  const handoff = useMemo(
    () => (parsed.kind === "external" ? matchNativeHandoff(parsed.url) : null),
    [parsed]
  );

  // Run safe server-side header/metadata probe ONLY for "unknown" external URLs
  useEffect(() => {
    if (
      parsed.kind !== "external" ||
      parsed.url.startsWith("/") ||
      policy !== "unknown" ||
      probeCache[parsed.url]
    ) {
      return;
    }

    let cancelled = false;
    const urlToProbe = parsed.url;
    const startTimer = window.setTimeout(() => {
      if (!cancelled) setProbingUrl(urlToProbe);
    }, 0);

    fetch(`/api/browser-check?url=${encodeURIComponent(urlToProbe)}`)
      .then((res) => res.json() as Promise<ProbeResponse>)
      .then((data) => {
        if (cancelled) return;
        setProbeCache((prev) => ({ ...prev, [urlToProbe]: data }));
      })
      .catch(() => {
        if (cancelled) return;
        setProbeCache((prev) => ({
          ...prev,
          [urlToProbe]: {
            embeddable: "unknown",
            reason: "Could not verify framing headers",
            finalUrl: urlToProbe,
          },
        }));
      })
      .finally(() => {
        if (!cancelled) setProbingUrl(null);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
    };
  }, [parsed, policy, probeCache]);

  const activeProbe =
    parsed.kind === "external" ? probeCache[parsed.url] : undefined;
  const isProbing =
    parsed.kind === "external" && probingUrl === parsed.url && !activeProbe;

  const isBookmarked =
    isValidBookmarkUrl(activeTab.url) &&
    browserBookmarks.some((b) => b.url === activeTab.url);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrl(text);
      window.setTimeout(() => setCopiedUrl(null), 1600);
    } catch {
      setCopiedUrl(null);
    }
  };

  const handleOmniboxSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateBrowserTab(activeTab.id, omniboxValue);
    omniboxRef.current?.blur();
  };

  const handleNewTabSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTabSearch.trim()) return;
    navigateBrowserTab(activeTab.id, newTabSearch);
    setNewTabSearch("");
  };

  const handleHandoffClick = () => {
    if (!handoff) return;
    if (handoff.kind === "cert" && handoff.docId) {
      openDocument(handoff.docId);
      return;
    }
    if (handoff.appId) {
      openApp(handoff.appId, handoff.subPath);
    }
  };

  // Determine exact rendering mode
  const shouldEmbedIframe =
    parsed.kind === "external" &&
    (!isMobile || mobileInlineAllow) &&
    (Boolean(activeTab.embedOverride) ||
      policy === "allow-embed" ||
      activeProbe?.embeddable === "allowed");

  const iframeSrc =
    parsed.kind === "external"
      ? parsed.youtubeEmbedUrl ?? parsed.url
      : "";

  const previewMeta: BrowserLinkMeta = {
    title:
      activeTab.meta?.title ??
      handoff?.title ??
      activeProbe?.title ??
      extractDomain(activeTab.url),
    description:
      activeTab.meta?.description ??
      handoff?.description ??
      activeProbe?.description,
    thumbnailUrl: activeTab.meta?.thumbnailUrl ?? handoff?.thumbnailUrl,
  };

  const quickAccessLinks = useMemo(() => {
    const featured = PROJECTS.filter((p) => p.liveUrl).slice(0, 3);
    const linkedin = SOCIALS.find((s) => s.social.toLowerCase() === "linkedin");
    return [
      ...featured.map((p) => ({
        key: `proj:${p.slug}`,
        label: p.title,
        url: p.liveUrl!,
        subtitle: p.category,
        kind: "external" as const,
        meta: {
          title: p.title,
          description: p.summary,
          thumbnailUrl: p.thumbnailUrl,
        },
      })),
      {
        key: "gh",
        label: "GitHub Profile",
        url: PORTFOLIO_PROFILE.githubUrl,
        subtitle: `@${PORTFOLIO_PROFILE.githubUsername}`,
        kind: "external" as const,
      },
      ...(linkedin
        ? [
            {
              key: "li",
              label: "LinkedIn",
              url: linkedin.url,
              subtitle: linkedin.username,
              kind: "external" as const,
            },
          ]
        : []),
      {
        key: "credly",
        label: "Credly Badges",
        url: PORTFOLIO_PROFILE.credlyUrl,
        subtitle: "Verified badges",
        kind: "external" as const,
      },
      {
        key: "resume",
        label: "Resume.pdf",
        url: PORTFOLIO_PROFILE.resumePath,
        subtitle: "Opens Acrobat",
        kind: "pdf" as const,
      },
      {
        key: "llms",
        label: "llms.txt",
        url: "/llms.txt",
        subtitle: "AI text summary",
        kind: "external" as const,
      },
    ];
  }, []);

  // Local search results for browser://search?q=...
  const searchQuery =
    parsed.kind === "internal" && parsed.page === "search"
      ? parsed.query ?? ""
      : "";
  const localSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { projects: [], certs: [], docs: [], socials: [] };
    return {
      projects: PROJECTS.filter((p) =>
        `${p.title} ${p.summary} ${p.category} ${p.stack.join(" ")}`
          .toLowerCase()
          .includes(q)
      ).slice(0, 6),
      certs: CERTIFICATIONS.filter((c) =>
        `${c.name} ${c.issuerDetail} ${c.date}`.toLowerCase().includes(q)
      ).slice(0, 5),
      docs: DOCUMENTS.filter((d) =>
        `${d.title} ${d.fileName} ${d.category}`.toLowerCase().includes(q)
      ).slice(0, 5),
      socials: SOCIALS.filter((s) =>
        `${s.social} ${s.username} ${s.url}`.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery]);

  const showHelperStrip =
    shouldEmbedIframe &&
    parsed.kind === "external" &&
    !parsed.url.startsWith("/") &&
    helperDismissedFor !== `${activeTab.id}:${parsed.url}`;

  return (
    <div className="flex h-full flex-col bg-transparent text-[var(--os-text-primary)]">
      {/* Seamless Edge-inspired Tab Strip (draggable on desktop, clears right caption buttons) */}
      <div
        onPointerDown={dragHandlers?.onPointerDown}
        onPointerMove={dragHandlers?.onPointerMove}
        onPointerUp={dragHandlers?.onPointerUp}
        onDoubleClick={dragHandlers?.onDoubleClick}
        className="flex h-9 shrink-0 select-none items-end gap-1 bg-[var(--os-surface-sidebar)] pl-2 pt-1.5 md:pr-[144px]"
      >
        <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto">
          {browserTabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveBrowserTab(tab.id)}
                role="tab"
                tabIndex={0}
                aria-selected={isActive}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveBrowserTab(tab.id);
                  }
                }}
                className={`group flex h-[30px] max-w-[196px] min-w-[96px] shrink-0 cursor-default items-center gap-2 rounded-t-[7px] px-2.5 text-[11.5px] transition-colors ${
                  isActive
                    ? "bg-[var(--settings-mica)] font-medium text-[var(--os-text-primary)] shadow-[0_-1px_0_rgba(255,255,255,0.08)]"
                    : "text-[var(--os-text-muted)] hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
                }`}
              >
                <TabIcon url={tab.url} />
                <span className="min-w-0 flex-1 truncate">{tab.title}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeBrowserTab(tab.id);
                  }}
                  aria-label={`Close ${tab.title} tab`}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] text-[12px] opacity-60 transition-opacity hover:bg-black/15 hover:opacity-100 dark:hover:bg-white/15"
                >
                  ×
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => newBrowserTab()}
            title="New tab"
            aria-label="New tab"
            className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] text-[16px] text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
          >
            +
          </button>
        </div>
      </div>

      {/* Navigation & Omnibox Toolbar */}
      <div className="relative flex h-11 shrink-0 items-center gap-1.5 border-b border-[var(--settings-border)] bg-[var(--settings-mica)] px-2.5">
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => browserBack(activeTab.id)}
            disabled={activeTab.backStack.length === 0}
            aria-label="Back"
            title="Back"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--os-text-primary)] transition-colors hover:bg-[var(--settings-nav-hover)] disabled:opacity-35"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <line x1="13" y1="8" x2="3.5" y2="8" />
              <path d="M7.5 4 3.5 8l4 4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => browserForward(activeTab.id)}
            disabled={activeTab.forwardStack.length === 0}
            aria-label="Forward"
            title="Forward"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--os-text-primary)] transition-colors hover:bg-[var(--settings-nav-hover)] disabled:opacity-35"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="8" x2="12.5" y2="8" />
              <path d="M8.5 4 12.5 8l-4 4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => reloadBrowserTab(activeTab.id)}
            aria-label="Reload"
            title="Reload"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--os-text-primary)] transition-colors hover:bg-[var(--settings-nav-hover)]"
          >
            <svg
              viewBox="0 0 16 16"
              className={`h-3.5 w-3.5 fill-none stroke-current ${
                isProbing ? "animate-spin" : ""
              }`}
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M13 8a5 5 0 1 1-1.35-3.4" />
              <polyline points="12.2 2 12.2 4.8 9.4 4.8" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => navigateBrowserTab(activeTab.id, BROWSER_NEW_TAB_URL)}
            aria-label="Home"
            title="New Tab"
            className="hidden h-8 w-8 items-center justify-center rounded-[5px] text-[var(--os-text-primary)] transition-colors hover:bg-[var(--settings-nav-hover)] sm:flex"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 7 8 2.5 13.5 7v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
            </svg>
          </button>
        </div>

        {/* Omnibox Pill */}
        <form
          onSubmit={handleOmniboxSubmit}
          className="flex h-[32px] min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--settings-border-strong)] bg-[var(--settings-input)] px-3 transition-colors focus-within:border-[var(--os-accent-ring)] focus-within:bg-[var(--settings-card-hover)]"
        >
          {/* Left Security / Mode Icon */}
          {parsed.kind === "external" && shouldEmbedIframe ? (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 fill-none stroke-[#4ade80]" strokeWidth="1.5" aria-hidden="true">
              <rect x="3.5" y="7" width="9" height="6.5" rx="1.4" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
          ) : parsed.kind === "external" && policy === "blocked" ? (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 fill-none stroke-amber-400" strokeWidth="1.5" aria-hidden="true">
              <path d="M8 1.8 2.8 3.9v4.2c0 3.1 2.1 5.4 5.2 6.3 3.1-.9 5.2-3.2 5.2-6.3V3.9z" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 fill-none stroke-[var(--os-text-muted)]" strokeWidth="1.5" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" />
              <line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
          )}

          <input
            ref={omniboxRef}
            type="text"
            value={omniboxValue}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setOmniboxValue(e.target.value)}
            placeholder="Search portfolio or enter a URL"
            aria-label="Address and search bar"
            spellCheck={false}
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] focus:outline-none"
          />

          {isValidBookmarkUrl(activeTab.url) && (
            <button
              type="button"
              onClick={() => toggleBookmark(activeTab.url, activeTab.title)}
              title={isBookmarked ? "Remove bookmark" : "Bookmark this page"}
              aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-[var(--settings-nav-hover)]"
            >
              <svg
                viewBox="0 0 16 16"
                className={`h-3.5 w-3.5 ${
                  isBookmarked
                    ? "fill-[#facc15] stroke-[#eab308]"
                    : "fill-none stroke-[var(--os-text-muted)]"
                }`}
                strokeWidth="1.4"
              >
                <path d="M8 2 9.8 5.7 14 6.3 11 9.2l.7 4.1L8 11.4 4.3 13.3 5 9.2 2 6.3l4.2-.6z" />
              </svg>
            </button>
          )}

          {parsed.kind === "external" && (
            <a
              href={parsed.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in real browser tab"
              aria-label="Open in new tab"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] text-[var(--os-text-muted)] hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
            >
              ↗
            </a>
          )}
        </form>

        <div className="hidden shrink-0 items-center gap-0.5 sm:flex">
          <button
            type="button"
            onClick={() => navigateBrowserTab(activeTab.id, BROWSER_BOOKMARKS_URL)}
            title="Bookmarks"
            aria-label="Bookmarks"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5">
              <path d="M4 2.5h8a1 1 0 0 1 1 1V13.5l-5-3-5 3V3.5a1 1 0 0 1 1-1z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => navigateBrowserTab(activeTab.id, BROWSER_HISTORY_URL)}
            title="History"
            aria-label="History"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--os-text-secondary)] hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="8" cy="8" r="5.5" />
              <path d="M8 4.8V8l2.2 1.4" />
            </svg>
          </button>
        </div>

        {/* Thin 2px indeterminate accent loading bar */}
        {isProbing && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-transparent">
            <div className="h-full w-1/3 animate-pulse bg-[var(--os-accent-ring)]" />
          </div>
        )}
      </div>

      {/* Compact Bookmarks Bar (desktop) */}
      <div className="hidden h-7 shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--settings-border)] bg-[var(--os-surface-sidebar)] px-2.5 md:flex">
        {browserBookmarks.map((bm) => (
          <button
            key={bm.url}
            type="button"
            onClick={() =>
              navigateBrowserTab(activeTab.id, bm.url, { title: bm.title })
            }
            className="flex shrink-0 items-center gap-1.5 rounded-[4px] px-2 py-0.5 text-[11px] text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--settings-nav-hover)] hover:text-[var(--os-text-primary)]"
          >
            <TabIcon url={bm.url} />
            <span>{bm.title}</span>
          </button>
        ))}
      </div>

      {/* Embedded View Helper Strip */}
      {showHelperStrip && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--settings-border)] bg-[var(--os-accent-soft)]/50 px-3 py-1.5 text-[11px] text-[var(--os-text-secondary)]">
          <span>
            {isMobile
              ? "Inline preview active. Open externally for smoother scrolling."
              : "Embedded view · Some sites block iframes or restrict cookies. Having trouble?"}
          </span>
          <div className="flex items-center gap-2">
            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileInlineAllow(false)}
                className="font-medium text-[var(--os-text-primary)] underline"
              >
                Exit preview
              </button>
            )}
            <a
              href={parsed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[4px] bg-[var(--os-accent)] px-2 py-0.5 font-medium text-white hover:opacity-90"
            >
              Open in Real Tab ↗
            </a>
            <button
              type="button"
              onClick={() =>
                setHelperDismissedFor(`${activeTab.id}:${parsed.url}`)
              }
              aria-label="Dismiss helper banner"
              className="px-1 text-[var(--os-text-muted)] hover:text-[var(--os-text-primary)]"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      <div className="min-h-0 flex-1 overflow-auto">
        {/* MODE A1: New Tab */}
        {parsed.kind === "internal" && parsed.page === "newtab" && (
          <div className="mx-auto flex h-full max-w-3xl flex-col items-center justify-center px-6 py-10">
            <div className="mb-6 flex items-center gap-3">
              <AppIcon id="browser" className="h-10 w-10" />
              <div>
                <h1 className="text-[20px] font-semibold leading-tight">
                  {PORTFOLIO_PROFILE.osName} Browser
                </h1>
                <p className="text-[12px] text-[var(--os-text-muted)]">
                  Search projects, open live demos, or preview external links
                </p>
              </div>
            </div>

            <form
              onSubmit={handleNewTabSubmit}
              className="mb-8 flex h-11 w-full max-w-xl items-center gap-2.5 rounded-full border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-4 shadow-sm transition-colors focus-within:border-[var(--os-accent-ring)]"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 fill-none stroke-[var(--os-accent-ring)]" strokeWidth="1.6">
                <circle cx="7" cy="7" r="4.5" />
                <line x1="10.5" y1="10.5" x2="14" y2="14" />
              </svg>
              <input
                type="text"
                value={newTabSearch}
                onChange={(e) => setNewTabSearch(e.target.value)}
                placeholder="Search portfolio or enter web address..."
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[var(--os-text-primary)] placeholder:text-[var(--os-text-muted)] focus:outline-none"
              />
            </form>

            <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
              {quickAccessLinks.map((tile) => (
                <button
                  key={tile.key}
                  type="button"
                  onClick={() =>
                    tile.kind === "pdf"
                      ? openDocument(RESUME_DOC_ID)
                      : navigateBrowserTab(activeTab.id, tile.url, {
                          title: tile.label,
                          meta: "meta" in tile ? tile.meta : undefined,
                        })
                  }
                  className="settings-card settings-card-interactive flex flex-col items-center gap-1.5 rounded-[10px] p-3.5 text-center"
                >
                  {tile.kind === "pdf" ? (
                    <PdfFileIcon className="h-7 w-6" />
                  ) : (
                    <TabIcon url={tile.url} />
                  )}
                  <span className="w-full truncate text-[12px] font-medium">
                    {tile.label}
                  </span>
                  <span className="w-full truncate text-[10.5px] text-[var(--os-text-muted)]">
                    {tile.subtitle}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-8 text-center text-[11px] text-[var(--os-text-muted)]">
              Cross-origin sites that block embedding open as preview cards with
              one-click launch.
            </p>
          </div>
        )}

        {/* MODE A2: Local Search Results */}
        {parsed.kind === "internal" && parsed.page === "search" && (
          <div className="mx-auto max-w-3xl space-y-5 px-6 py-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--settings-border)] pb-4">
              <div>
                <h1 className="text-[20px] font-semibold">
                  Results for &ldquo;{searchQuery}&rdquo;
                </h1>
                <p className="text-[12px] text-[var(--os-text-muted)]">
                  Searching {PORTFOLIO_PROFILE.osName} locally
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    searchQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fluent-btn-primary rounded-[6px] px-3 py-1.5 text-[11.5px] font-medium"
                >
                  Search Google ↗
                </a>
                <a
                  href={`https://duckduckgo.com/?q=${encodeURIComponent(
                    searchQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3 py-1.5 text-[11.5px] font-medium hover:bg-[var(--settings-card-hover)]"
                >
                  DuckDuckGo ↗
                </a>
              </div>
            </div>

            {localSearchResults.projects.length > 0 && (
              <section>
                <h2 className="mb-2 text-[13px] font-semibold">Projects</h2>
                <div className="space-y-2">
                  {localSearchResults.projects.map((p) => (
                    <div
                      key={p.slug}
                      className="settings-card flex items-center justify-between gap-3 rounded-[8px] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold">{p.title}</p>
                        <p className="truncate text-[11.5px] text-[var(--os-text-muted)]">
                          {p.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openApp("projects", p.slug)}
                        className="shrink-0 rounded-[5px] border border-[var(--settings-border-strong)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
                      >
                        Open
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {localSearchResults.docs.length > 0 && (
              <section>
                <h2 className="mb-2 text-[13px] font-semibold">Documents</h2>
                <div className="space-y-2">
                  {localSearchResults.docs.map((d) => (
                    <div
                      key={d.id}
                      className="settings-card flex items-center justify-between gap-3 rounded-[8px] px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PdfFileIcon className="h-5 w-4 shrink-0" />
                        <span className="truncate text-[13px] font-medium">
                          {d.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDocument(d.id)}
                        className="shrink-0 rounded-[5px] border border-[var(--settings-border-strong)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
                      >
                        View PDF
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {localSearchResults.certs.length === 0 &&
              localSearchResults.projects.length === 0 &&
              localSearchResults.docs.length === 0 &&
              localSearchResults.socials.length === 0 && (
                <p className="py-8 text-center text-[13px] text-[var(--os-text-muted)]">
                  No local matches found. Use Google or DuckDuckGo above to
                  search the web.
                </p>
              )}
          </div>
        )}

        {/* MODE A3: Bookmarks */}
        {parsed.kind === "internal" && parsed.page === "bookmarks" && (
          <div className="mx-auto max-w-3xl px-6 py-6">
            <h1 className="mb-4 text-[22px] font-semibold">Bookmarks</h1>
            <div className="settings-card divide-y divide-[var(--settings-border)] overflow-hidden rounded-[10px]">
              {browserBookmarks.length === 0 ? (
                <p className="px-4 py-8 text-center text-[12px] text-[var(--os-text-muted)]">
                  No bookmarks saved yet.
                </p>
              ) : (
                browserBookmarks.map((bm) => (
                  <div
                    key={bm.url}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigateBrowserTab(activeTab.id, bm.url, {
                          title: bm.title,
                        })
                      }
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <TabIcon url={bm.url} />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">
                          {bm.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--os-text-muted)]">
                          {bm.url}
                        </p>
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(bm.url)}
                        className="rounded-[5px] border border-[var(--settings-border)] px-2 py-1 text-[11px] hover:bg-[var(--settings-card-hover)]"
                      >
                        {copiedUrl === bm.url ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(bm.url, bm.title)}
                        className="rounded-[5px] border border-[var(--settings-border)] px-2 py-1 text-[11px] text-[var(--os-text-muted)] hover:bg-[#c42b1c] hover:text-white"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* MODE A4: History */}
        {parsed.kind === "internal" && parsed.page === "history" && (
          <div className="mx-auto max-w-3xl px-6 py-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h1 className="text-[22px] font-semibold">History</h1>
              {browserHistory.length > 0 && (
                <button
                  type="button"
                  onClick={clearBrowserHistory}
                  className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3 py-1.5 text-[11.5px] font-medium hover:bg-[var(--settings-card-hover)]"
                >
                  Clear history
                </button>
              )}
            </div>
            <div className="settings-card divide-y divide-[var(--settings-border)] overflow-hidden rounded-[10px]">
              {browserHistory.length === 0 ? (
                <p className="px-4 py-8 text-center text-[12px] text-[var(--os-text-muted)]">
                  Browsing history is empty.
                </p>
              ) : (
                browserHistory.map((h) => (
                  <button
                    key={`${h.url}:${h.visitedAt}`}
                    type="button"
                    onClick={() =>
                      navigateBrowserTab(activeTab.id, h.url, {
                        title: h.title,
                      })
                    }
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--settings-nav-hover)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <TabIcon url={h.url} />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium">
                          {h.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--os-text-muted)]">
                          {h.url}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[10.5px] text-[var(--os-text-muted)]">
                      {new Date(h.visitedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* SELF-RECURSION GUARD */}
        {parsed.kind === "self" && (
          <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center px-6 text-center">
            <AppIcon id="browser" className="mb-4 h-12 w-12" />
            <h1 className="text-[20px] font-semibold">
              You&apos;re already inside {PORTFOLIO_PROFILE.osName}
            </h1>
            <p className="mt-1.5 text-[13px] text-[var(--os-text-muted)]">
              To avoid nesting the OS inside itself, pick a native app below or
              open the text summary.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => openApp("about")}
                className="fluent-btn-primary rounded-[6px] px-3.5 py-2 text-[12px] font-medium"
              >
                About Me
              </button>
              <button
                type="button"
                onClick={() => openApp("projects", "home")}
                className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-2 text-[12px] font-medium hover:bg-[var(--settings-card-hover)]"
              >
                File Explorer
              </button>
              <button
                type="button"
                onClick={() => openDocument(RESUME_DOC_ID)}
                className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-2 text-[12px] font-medium hover:bg-[var(--settings-card-hover)]"
              >
                Adobe Acrobat
              </button>
              <button
                type="button"
                onClick={() => navigateBrowserTab(activeTab.id, "/llms.txt")}
                className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-2 text-[12px] font-medium hover:bg-[var(--settings-card-hover)]"
              >
                Open /llms.txt
              </button>
            </div>
          </div>
        )}

        {/* INVALID / UNSAFE SCHEME ERROR */}
        {parsed.kind === "error" && (
          <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center px-6 text-center">
            <h1 className="text-[19px] font-semibold text-[#f87171]">
              Unable to open address
            </h1>
            <p className="mt-2 text-[13px] text-[var(--os-text-muted)]">
              {parsed.reason}
            </p>
            <button
              type="button"
              onClick={() => navigateBrowserTab(activeTab.id, BROWSER_NEW_TAB_URL)}
              className="fluent-btn-primary mt-5 rounded-[6px] px-4 py-2 text-[12px] font-medium"
            >
              Return to New Tab
            </button>
          </div>
        )}

        {/* MODE B: Embedded Live Iframe */}
        {parsed.kind === "external" && shouldEmbedIframe && (
          <iframe
            key={`${activeTab.id}:${iframeSrc}:${activeTab.reloadNonce}`}
            src={iframeSrc}
            title={activeTab.title}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer"
            className="h-full w-full border-0 bg-white"
          />
        )}

        {/* MODE C: Smart Link Shield / Preview Card */}
        {parsed.kind === "external" && !shouldEmbedIframe && (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center px-6 py-8">
            <div className="settings-card w-full overflow-hidden rounded-[12px]">
              {previewMeta.thumbnailUrl && (
                <div className="h-44 w-full overflow-hidden border-b border-[var(--settings-border)] bg-black/25">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewMeta.thumbnailUrl}
                    alt={previewMeta.title ?? ""}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="mb-3 flex items-center gap-2 text-[11.5px] text-[var(--os-text-muted)]">
                  <TabIcon url={parsed.url} />
                  <span className="truncate font-mono">
                    {extractDomain(parsed.url)}
                  </span>
                </div>

                <h1 className="text-[19px] font-semibold leading-snug text-[var(--os-text-primary)]">
                  {previewMeta.title}
                </h1>

                {previewMeta.description && (
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--os-text-secondary)]">
                    {previewMeta.description}
                  </p>
                )}

                {/* Honest status badge */}
                <div className="mt-4 rounded-[8px] border border-[var(--settings-border)] bg-[var(--settings-nav-hover)] px-3.5 py-2.5 text-[11.5px] text-[var(--os-text-muted)]">
                  {isMobile
                    ? "Mobile devices open external sites outside nested frames for smoother scrolling."
                    : policy === "blocked"
                      ? `Embedded view blocked by ${extractDomain(
                          parsed.url
                        )} security headers.`
                      : isProbing
                        ? "Checking if this site allows inline embedding..."
                        : activeProbe?.reason ??
                          "This site may restrict inline iframe embedding."}
                </div>

                {/* Primary & Handoff Buttons */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <a
                    href={parsed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fluent-btn-primary inline-flex items-center gap-1.5 rounded-[6px] px-4 py-2 text-[12.5px] font-semibold"
                  >
                    <span>Open in New Tab</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(parsed.url)}
                    className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-2 text-[12.5px] font-medium hover:bg-[var(--settings-card-hover)]"
                  >
                    {copiedUrl === parsed.url ? "Copied!" : "Copy URL"}
                  </button>

                  {handoff && (
                    <button
                      type="button"
                      onClick={handleHandoffClick}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--os-accent-ring)]/40 bg-[var(--os-accent-soft)] px-3.5 py-2 text-[12.5px] font-medium text-[var(--os-text-primary)] hover:opacity-90"
                    >
                      <span>{handoff.label}</span>
                    </button>
                  )}
                </div>

                {/* Optional inline preview trigger */}
                {isMobile && policy === "allow-embed" && (
                  <button
                    type="button"
                    onClick={() => setMobileInlineAllow(true)}
                    className="mt-4 text-[11.5px] font-medium text-[var(--os-accent-ring)] hover:underline"
                  >
                    Try inline preview
                  </button>
                )}

                {!isMobile && policy === "unknown" && !isProbing && (
                  <button
                    type="button"
                    onClick={() => setTabEmbedOverride(activeTab.id, true)}
                    className="mt-4 text-[11.5px] font-medium text-[var(--os-accent-ring)] hover:underline"
                  >
                    Try embedding anyway
                  </button>
                )}

                {!isMobile && policy === "blocked" && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedBlocked((v) => !v)}
                      className="text-[11px] text-[var(--os-text-muted)] hover:underline"
                    >
                      {showAdvancedBlocked ? "Hide advanced" : "Advanced options"}
                    </button>
                    {showAdvancedBlocked && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[var(--os-text-muted)]">
                        <span>
                          {extractDomain(parsed.url)} will usually refuse to render
                          in an iframe.
                        </span>
                        <button
                          type="button"
                          onClick={() => setTabEmbedOverride(activeTab.id, true)}
                          className="font-medium text-[var(--os-accent-ring)] hover:underline"
                        >
                          Try embedding anyway
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
