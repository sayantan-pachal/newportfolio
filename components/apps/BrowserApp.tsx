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
  OS_APPS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  RESUME_DOC_ID,
  SOCIALS,
} from "@/lib/portfolioData";
import { useSettings } from "@/lib/settingsStore";
import { useWindowManager, type BrowserTab } from "@/lib/windowStore";
import { useWindowDragHandlers } from "@/components/window/WindowFrame";
import { AppIcon, PdfFileIcon } from "@/components/os/AppIcon";
import { UserAvatar } from "@/components/os/UserAvatar";
import { SiteFavicon } from "@/components/ui/SiteFavicon";

interface ProbeResponse {
  embeddable: "allowed" | "blocked" | "unknown";
  reason?: string;
  title?: string;
  description?: string;
  siteName?: string;
  iconUrl?: string;
  finalUrl: string;
}

type NtpTheme = "midnight" | "solid-dark" | "wallpaper" | "minimal-light";

interface CustomShortcut {
  id: string;
  label: string;
  url: string;
}

const BROWSER_PREFS_KEY = "sayantanos_browser_prefs_v1";

interface BrowserPrefs {
  ntpTheme: NtpTheme;
  showBookmarksBar: boolean;
  customShortcuts: CustomShortcut[];
}

const DEFAULT_PREFS: BrowserPrefs = {
  ntpTheme: "midnight",
  showBookmarksBar: true,
  customShortcuts: [],
};

export function BrowserApp() {
  const dragHandlers = useWindowDragHandlers();
  const { settings, activeWallpaperSrc } = useSettings();
  const {
    browserTabs,
    activeBrowserTabId,
    browserHistory,
    browserBookmarks,
    openApp,
    openDocument,
    toggleSearchPanel,
    newBrowserTab,
    navigateBrowserTab,
    browserBack,
    browserForward,
    reloadBrowserTab,
    closeBrowserTab,
    setActiveBrowserTab,
    toggleBookmark,
    setTabEmbedOverride,
    updateBrowserTabMeta,
    clearBrowserHistory,
  } = useWindowManager();

  const isDark = settings.theme === "dark";
  const activeTab: BrowserTab =
    browserTabs.find((t) => t.id === activeBrowserTabId) ?? browserTabs[0];

  const [prefs, setPrefs] = useState<BrowserPrefs>(DEFAULT_PREFS);
  const [prefsHydrated, setPrefsHydrated] = useState(false);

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

  // Chrome popovers & modals
  const [overflowMenuOpen, setOverflowMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [waffleOpen, setWaffleOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [addShortcutOpen, setAddShortcutOpen] = useState(false);
  const [shortcutName, setShortcutName] = useState("");
  const [shortcutUrl, setShortcutUrl] = useState("");
  const [shortcutError, setShortcutError] = useState<string | null>(null);

  const omniboxRef = useRef<HTMLInputElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const waffleRef = useRef<HTMLDivElement>(null);

  // Load persisted browser UI prefs
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BROWSER_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BrowserPrefs>;
        const next: BrowserPrefs = {
          ntpTheme:
            parsed.ntpTheme &&
            ["midnight", "solid-dark", "wallpaper", "minimal-light"].includes(
              parsed.ntpTheme
            )
              ? parsed.ntpTheme
              : DEFAULT_PREFS.ntpTheme,
          showBookmarksBar:
            typeof parsed.showBookmarksBar === "boolean"
              ? parsed.showBookmarksBar
              : DEFAULT_PREFS.showBookmarksBar,
          customShortcuts: Array.isArray(parsed.customShortcuts)
            ? parsed.customShortcuts.filter(
                (s): s is CustomShortcut =>
                  Boolean(s) &&
                  typeof s.id === "string" &&
                  typeof s.label === "string" &&
                  typeof s.url === "string"
              )
            : [],
        };
        window.setTimeout(() => {
          setPrefs(next);
          setPrefsHydrated(true);
        }, 0);
        return;
      }
    } catch {
      // Ignore corrupt prefs
    }
    window.setTimeout(() => setPrefsHydrated(true), 0);
  }, []);

  useEffect(() => {
    if (!prefsHydrated) return;
    try {
      window.localStorage.setItem(BROWSER_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore quota errors
    }
  }, [prefs, prefsHydrated]);

  // Dismiss menus on outside click
  useEffect(() => {
    if (!overflowMenuOpen && !toolsOpen && !waffleOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (overflowMenuOpen && !overflowRef.current?.contains(target)) {
        setOverflowMenuOpen(false);
      }
      if (toolsOpen && !toolsRef.current?.contains(target)) {
        setToolsOpen(false);
      }
      if (waffleOpen && !waffleRef.current?.contains(target)) {
        setWaffleOpen(false);
      }
    };
    window.addEventListener("mousedown", onMouseDown);
    return () => window.removeEventListener("mousedown", onMouseDown);
  }, [overflowMenuOpen, toolsOpen, waffleOpen]);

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

  // Safe header/metadata probe for "unknown" external URLs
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
    const tabId = activeTab.id;
    const startTimer = window.setTimeout(() => {
      if (!cancelled) setProbingUrl(urlToProbe);
    }, 0);

    fetch(`/api/browser-check?url=${encodeURIComponent(urlToProbe)}`)
      .then((res) => res.json() as Promise<ProbeResponse>)
      .then((data) => {
        if (cancelled) return;
        setProbeCache((prev) => ({ ...prev, [urlToProbe]: data }));
        if (data.title || data.iconUrl || data.siteName) {
          updateBrowserTabMeta(tabId, {
            title: data.title ?? data.siteName,
            siteName: data.siteName,
            iconUrl: data.iconUrl,
          });
        }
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
  }, [parsed, policy, probeCache, activeTab.id, updateBrowserTabMeta]);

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

  const handleAddCustomShortcut = (e: FormEvent) => {
    e.preventDefault();
    setShortcutError(null);
    const label = shortcutName.trim();
    const res = parseOmniboxInput(shortcutUrl.trim());
    if (!label) {
      setShortcutError("Enter a name for the shortcut.");
      return;
    }
    if (res.kind !== "external") {
      setShortcutError("Enter a valid http(s) URL or domain.");
      return;
    }
    const created: CustomShortcut = {
      id: `cs-${Date.now().toString(36)}`,
      label: label.slice(0, 24),
      url: res.url,
    };
    setPrefs((prev) => ({
      ...prev,
      customShortcuts: [...prev.customShortcuts, created].slice(0, 6),
    }));
    setShortcutName("");
    setShortcutUrl("");
    setAddShortcutOpen(false);
  };

  const removeCustomShortcut = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      customShortcuts: prev.customShortcuts.filter((s) => s.id !== id),
    }));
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

  const shouldEmbedIframe =
    parsed.kind === "external" &&
    (!isMobile || mobileInlineAllow) &&
    (Boolean(activeTab.embedOverride) ||
      policy === "allow-embed" ||
      activeProbe?.embeddable === "allowed");

  const iframeSrc =
    parsed.kind === "external" ? parsed.youtubeEmbedUrl ?? parsed.url : "";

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

  const defaultShortcuts = useMemo(() => {
    const featured = PROJECTS.filter((p) => p.liveUrl).slice(0, 3);
    const linkedin = SOCIALS.find((s) => s.social.toLowerCase() === "linkedin");
    return [
      ...featured.map((p) => ({
        key: `proj:${p.slug}`,
        label: p.title,
        url: p.liveUrl!,
        isPdf: false,
        meta: {
          title: p.title,
          description: p.summary,
          thumbnailUrl: p.thumbnailUrl,
        },
      })),
      {
        key: "gh",
        label: "GitHub",
        url: PORTFOLIO_PROFILE.githubUrl,
        isPdf: false,
      },
      ...(linkedin
        ? [
            {
              key: "li",
              label: "LinkedIn",
              url: linkedin.url,
              isPdf: false,
            },
          ]
        : []),
      {
        key: "credly",
        label: "Credly",
        url: PORTFOLIO_PROFILE.credlyUrl,
        isPdf: false,
      },
      {
        key: "resume",
        label: "Resume.pdf",
        url: PORTFOLIO_PROFILE.resumePath,
        isPdf: true,
      },
      {
        key: "llms",
        label: "llms.txt",
        url: "/llms.txt",
        isPdf: false,
      },
    ];
  }, []);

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

  // Authentic Google Chrome Material You surface palette (neutral charcoal dark / crisp white light)
  const chromeTabStripBg = isDark ? "#1f1f1f" : "#d3e3fd";
  const chromeToolbarBg = isDark ? "#35363a" : "#ffffff";
  const chromeOmniboxBg = isDark ? "#202124" : "#f1f3f4";
  const chromeBookmarkBg = isDark ? "#35363a" : "#ffffff";
  const chromeText = isDark ? "#e8eaed" : "#1f1f1f";
  const chromeMuted = isDark ? "#9aa0a6" : "#5f6368";
  const chromeBorder = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  // Curated New Tab Page background
  const ntpLightMode = prefs.ntpTheme === "minimal-light";
  const ntpBgStyle =
    prefs.ntpTheme === "solid-dark"
      ? { backgroundColor: "#202124" }
      : prefs.ntpTheme === "minimal-light"
        ? { backgroundColor: "#f8f9fa" }
        : prefs.ntpTheme === "wallpaper"
          ? {
              backgroundImage: `linear-gradient(rgba(15, 17, 22, 0.56), rgba(15, 17, 22, 0.68)), url(${activeWallpaperSrc})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : {
              // Midnight Glow (default)
              backgroundColor: "#17191f",
              backgroundImage:
                "radial-gradient(65% 58% at 22% 18%, rgba(56, 189, 248, 0.16) 0%, transparent 70%), radial-gradient(58% 55% at 78% 72%, rgba(99, 102, 241, 0.18) 0%, transparent 70%)",
            };

  return (
    <div
      style={{ backgroundColor: chromeToolbarBg, color: chromeText }}
      className="flex h-full flex-col overflow-hidden"
    >
      {/* 1. Chrome Material You Tab Strip (h-10, curved active tab shoulder cutouts) */}
      <div
        onPointerDown={dragHandlers?.onPointerDown}
        onPointerMove={dragHandlers?.onPointerMove}
        onPointerUp={dragHandlers?.onPointerUp}
        onDoubleClick={dragHandlers?.onDoubleClick}
        style={{ backgroundColor: chromeTabStripBg }}
        className="flex h-10 shrink-0 select-none items-end gap-1 pl-2 pt-2 md:pr-[144px]"
      >
        <div className="flex min-w-0 flex-1 items-end overflow-x-auto">
          {browserTabs.map((tab, idx) => {
            const isActive = tab.id === activeTab.id;
            const nextIsActive = browserTabs[idx + 1]?.id === activeTab.id;
            return (
              <div key={tab.id} className="relative flex shrink-0 items-end">
                {/* Left concave shoulder cutout on active tab */}
                {isActive && (
                  <svg
                    viewBox="0 0 10 10"
                    className="pointer-events-none -mr-px h-[10px] w-[10px] shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 0v10H0A10 10 0 0 0 10 0z"
                      fill={chromeToolbarBg}
                    />
                  </svg>
                )}

                <div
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
                  style={
                    isActive
                      ? { backgroundColor: chromeToolbarBg, color: chromeText }
                      : { color: chromeMuted }
                  }
                  className={`group flex h-8 max-w-[216px] min-w-[110px] cursor-default items-center gap-2 rounded-t-[10px] px-3 text-[12px] transition-colors ${
                    isActive
                      ? "z-10 font-medium"
                      : "hover:bg-white/[0.08] hover:text-inherit"
                  }`}
                >
                  {isProbing && tab.url === parsed.url ? (
                    <span
                      className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-[#8ab4f8] border-t-transparent"
                      aria-hidden="true"
                    />
                  ) : (
                    <SiteFavicon url={tab.url} iconUrl={tab.iconUrl} size={15} />
                  )}
                  <span className="min-w-0 flex-1 truncate">{tab.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeBrowserTab(tab.id);
                    }}
                    aria-label={`Close ${tab.title} tab`}
                    className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[13px] opacity-70 transition-colors hover:bg-black/15 hover:opacity-100 dark:hover:bg-white/15"
                  >
                    ×
                  </button>
                </div>

                {/* Right concave shoulder cutout on active tab */}
                {isActive && (
                  <svg
                    viewBox="0 0 10 10"
                    className="pointer-events-none -ml-px h-[10px] w-[10px] shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 0v10h10A10 10 0 0 1 0 0z"
                      fill={chromeToolbarBg}
                    />
                  </svg>
                )}

                {/* Subtle divider between non-adjacent inactive tabs */}
                {!isActive && !nextIsActive && idx < browserTabs.length - 1 && (
                  <span
                    className="mx-0.5 mb-2 h-4 w-px shrink-0"
                    style={{ backgroundColor: chromeBorder }}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => newBrowserTab()}
            title="New tab"
            aria-label="New tab"
            style={{ color: chromeText }}
            className="mb-1 ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[17px] opacity-85 transition-colors hover:bg-black/10 dark:hover:bg-white/12"
          >
            +
          </button>
        </div>

        {/* Optional Quick Open pill before window caption buttons */}
        <button
          type="button"
          onClick={() => toggleSearchPanel()}
          title="Quick Open in SayantanOS"
          className="mb-1.5 hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors lg:flex"
          style={{
            borderColor: chromeBorder,
            backgroundColor: isDark
              ? "rgba(255,255,255,0.08)"
              : "rgba(255,255,255,0.7)",
            color: chromeText,
          }}
        >
          <span>Quick Open</span>
        </button>
      </div>

      {/* 2. Chrome Address Toolbar (h-11, seamless continuation of active tab) */}
      <div
        style={{
          backgroundColor: chromeToolbarBg,
          borderColor: chromeBorder,
        }}
        className={`relative flex h-11 shrink-0 items-center gap-1.5 px-2.5 ${
          prefs.showBookmarksBar ? "" : "border-b"
        }`}
      >
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => browserBack(activeTab.id)}
            disabled={activeTab.backStack.length === 0}
            aria-label="Back"
            title="Back"
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] disabled:opacity-35 dark:hover:bg-white/[0.10]"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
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
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] disabled:opacity-35 dark:hover:bg-white/[0.10]"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="8" x2="12.5" y2="8" />
              <path d="M8.5 4 12.5 8l-4 4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => reloadBrowserTab(activeTab.id)}
            aria-label="Reload"
            title="Reload"
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
          >
            <svg
              viewBox="0 0 16 16"
              className={`h-3.5 w-3.5 fill-none stroke-current ${
                isProbing ? "animate-spin" : ""
              }`}
              strokeWidth="1.6"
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
            className="hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] sm:flex dark:hover:bg-white/[0.10]"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 7 8 2.5 13.5 7v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
            </svg>
          </button>
        </div>

        {/* Plush Chrome Pill Omnibox */}
        <form
          onSubmit={handleOmniboxSubmit}
          style={{ backgroundColor: chromeOmniboxBg }}
          className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full pl-2 pr-2 transition-shadow focus-within:ring-2 focus-within:ring-[#8ab4f8]/60"
        >
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: isDark
                ? "rgba(255,255,255,0.08)"
                : "rgba(0,0,0,0.06)",
            }}
          >
            {parsed.kind === "external" ? (
              <SiteFavicon
                url={parsed.url}
                iconUrl={activeTab.iconUrl}
                size={15}
              />
            ) : (
              <SiteFavicon url={activeTab.url} size={14} />
            )}
          </span>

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
            style={{ color: chromeText }}
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] placeholder:opacity-55 focus:outline-none"
          />

          {isValidBookmarkUrl(activeTab.url) && (
            <button
              type="button"
              onClick={() => toggleBookmark(activeTab.url, activeTab.title)}
              title={isBookmarked ? "Remove bookmark" : "Bookmark this tab"}
              aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10"
            >
              <svg
                viewBox="0 0 16 16"
                className={`h-3.5 w-3.5 ${
                  isBookmarked
                    ? "fill-[#8ab4f8] stroke-[#8ab4f8]"
                    : "fill-none stroke-current opacity-75"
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
              aria-label="Open in real browser tab"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] opacity-75 transition-colors hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10"
            >
              ↗
            </a>
          )}
        </form>

        {/* Right Toolbar Cluster */}
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => navigateBrowserTab(activeTab.id, BROWSER_HISTORY_URL)}
            title="History"
            aria-label="History"
            className="hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] sm:flex dark:hover:bg-white/[0.10]"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="8" cy="8" r="5.5" />
              <path d="M8 4.8V8l2.2 1.4" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() =>
              setPrefs((p) => ({
                ...p,
                showBookmarksBar: !p.showBookmarksBar,
              }))
            }
            title="Toggle bookmarks bar"
            aria-label="Toggle bookmarks bar"
            className="hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] md:flex dark:hover:bg-white/[0.10]"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.5">
              <path d="M4 2.5h8a1 1 0 0 1 1 1V13.5l-5-3-5 3V3.5a1 1 0 0 1 1-1z" />
            </svg>
          </button>

          {/* Extensions / OS Helpers popover */}
          <div ref={toolsRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setOverflowMenuOpen(false);
                setToolsOpen((v) => !v);
              }}
              title="Browser helpers"
              aria-label="Browser helpers"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6.5 3a1.5 1.5 0 0 1 3 0v1H12a1 1 0 0 1 1 1v2.5a1.5 1.5 0 0 0 0 3V13a1 1 0 0 1-1 1H9.5a1.5 1.5 0 0 0-3 0H4a1 1 0 0 1-1-1v-2.5a1.5 1.5 0 0 1 0-3V5a1 1 0 0 1 1-1h2.5z" />
              </svg>
            </button>
            {toolsOpen && (
              <div
                style={{
                  backgroundColor: isDark ? "#292a2d" : "#ffffff",
                  borderColor: chromeBorder,
                  color: chromeText,
                }}
                className="absolute right-0 top-10 z-50 w-[236px] rounded-[12px] border p-2 text-[12px] shadow-2xl"
              >
                <p
                  className="px-2 py-1 text-[11px] font-semibold"
                  style={{ color: chromeMuted }}
                >
                  Active OS helpers
                </p>
                <div className="space-y-1 pt-1">
                  <div className="rounded-[8px] px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <p className="font-medium">Adobe Acrobat PDF Handoff</p>
                    <p className="text-[10.5px]" style={{ color: chromeMuted }}>
                      Routes local .pdf files to Reader
                    </p>
                  </div>
                  <div className="rounded-[8px] px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <p className="font-medium">SSRF Header Probe</p>
                    <p className="text-[10.5px]" style={{ color: chromeMuted }}>
                      Checks X-Frame-Options &amp; CSP
                    </p>
                  </div>
                  <div className="rounded-[8px] px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <p className="font-medium">Smart Embed Policy</p>
                    <p className="text-[10.5px]" style={{ color: chromeMuted }}>
                      Rich preview cards for blocked sites
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => openApp("about")}
            title={PORTFOLIO_PROFILE.name}
            aria-label="Open About Me"
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
          >
            <UserAvatar size={24} />
          </button>

          {/* Chrome 3-dot Overflow Menu */}
          <div ref={overflowRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setToolsOpen(false);
                setOverflowMenuOpen((v) => !v);
              }}
              title="Customize and control browser"
              aria-label="Browser menu"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden="true">
                <circle cx="8" cy="3.2" r="1.25" />
                <circle cx="8" cy="8" r="1.25" />
                <circle cx="8" cy="12.8" r="1.25" />
              </svg>
            </button>
            {overflowMenuOpen && (
              <div
                style={{
                  backgroundColor: isDark ? "#292a2d" : "#ffffff",
                  borderColor: chromeBorder,
                  color: chromeText,
                }}
                className="absolute right-0 top-10 z-50 w-[216px] rounded-[12px] border p-1.5 text-[12.5px] shadow-2xl"
              >
                {[
                  {
                    label: "New tab",
                    action: () => newBrowserTab(),
                  },
                  {
                    label: prefs.showBookmarksBar
                      ? "Hide bookmarks bar"
                      : "Show bookmarks bar",
                    action: () =>
                      setPrefs((p) => ({
                        ...p,
                        showBookmarksBar: !p.showBookmarksBar,
                      })),
                  },
                  {
                    label: "Bookmarks",
                    action: () =>
                      navigateBrowserTab(activeTab.id, BROWSER_BOOKMARKS_URL),
                  },
                  {
                    label: "History",
                    action: () =>
                      navigateBrowserTab(activeTab.id, BROWSER_HISTORY_URL),
                  },
                  {
                    label: "Open Resume.pdf",
                    action: () => openDocument(RESUME_DOC_ID),
                  },
                  {
                    label: "Browser settings",
                    action: () => openApp("settings", "personalization"),
                  },
                  {
                    label: "Clear browsing data",
                    action: () => clearBrowserHistory(),
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setOverflowMenuOpen(false);
                      item.action();
                    }}
                    className="flex w-full items-center rounded-[7px] px-3 py-2 text-left transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Thin indeterminate loading bar */}
        {isProbing && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
            <div className="h-full w-1/3 animate-pulse bg-[#8ab4f8]" />
          </div>
        )}
      </div>

      {/* 3. Compact Bookmarks Bar (toggleable, crisp brand favicons, zero yellow shields) */}
      {prefs.showBookmarksBar && (
        <div
          style={{
            backgroundColor: chromeBookmarkBg,
            borderColor: chromeBorder,
          }}
          className="hidden h-8 shrink-0 items-center gap-1 overflow-x-auto border-b px-2.5 md:flex"
        >
          <button
            type="button"
            onClick={() =>
              navigateBrowserTab(activeTab.id, BROWSER_BOOKMARKS_URL)
            }
            title="All Bookmarks"
            aria-label="Open Bookmarks"
            className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] opacity-80 transition-colors hover:bg-black/[0.06] hover:opacity-100 dark:hover:bg-white/[0.08]"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
              <rect x="2" y="2" width="5" height="5" rx="1" />
              <rect x="9" y="2" width="5" height="5" rx="1" />
              <rect x="2" y="9" width="5" height="5" rx="1" />
              <rect x="9" y="9" width="5" height="5" rx="1" />
            </svg>
          </button>

          {browserBookmarks.map((bm) => (
            <button
              key={bm.url}
              type="button"
              onClick={() =>
                navigateBrowserTab(activeTab.id, bm.url, { title: bm.title })
              }
              className="flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <SiteFavicon url={bm.url} size={14} />
              <span>{bm.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Embedded View Helper Strip */}
      {showHelperStrip && (
        <div
          style={{ borderColor: chromeBorder }}
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-[#0078d4]/15 px-3 py-1.5 text-[11px]"
        >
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
                className="font-medium underline"
              >
                Exit preview
              </button>
            )}
            <a
              href={parsed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#0078d4] px-2.5 py-0.5 font-medium text-white hover:opacity-90"
            >
              Open in Real Tab ↗
            </a>
            <button
              type="button"
              onClick={() =>
                setHelperDismissedFor(`${activeTab.id}:${parsed.url}`)
              }
              aria-label="Dismiss helper banner"
              className="px-1 opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* 4. Main Browser Viewport */}
      <div className="relative min-h-0 flex-1 overflow-auto">
        {/* MODE A1: Authentic Chrome-Inspired New Tab Page */}
        {parsed.kind === "internal" && parsed.page === "newtab" && (
          <div
            style={{
              ...ntpBgStyle,
              color: ntpLightMode ? "#1f1f1f" : "#e8eaed",
            }}
            className="relative flex min-h-full flex-col justify-between p-5"
          >
            {/* NTP Top-Right Utility Bar */}
            <div className="flex items-center justify-end gap-3 text-[12.5px]">
              <button
                type="button"
                onClick={() => openApp("contact")}
                className="hover:underline"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => openDocument(RESUME_DOC_ID)}
                className="hover:underline"
              >
                Resume
              </button>

              {/* 9-Dot Apps Waffle */}
              <div ref={waffleRef} className="relative">
                <button
                  type="button"
                  onClick={() => setWaffleOpen((v) => !v)}
                  title="SayantanOS Apps"
                  aria-label="Open SayantanOS apps"
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                    ntpLightMode
                      ? "hover:bg-black/[0.08]"
                      : "hover:bg-white/[0.12]"
                  }`}
                >
                  <svg viewBox="0 0 18 18" className="h-4 w-4 fill-current" aria-hidden="true">
                    {[3, 9, 15].flatMap((x) =>
                      [3, 9, 15].map((y) => (
                        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.45" />
                      ))
                    )}
                  </svg>
                </button>

                {waffleOpen && (
                  <div
                    style={{
                      backgroundColor: ntpLightMode ? "#ffffff" : "#292a2d",
                      color: ntpLightMode ? "#1f1f1f" : "#e8eaed",
                      borderColor: ntpLightMode
                        ? "rgba(0,0,0,0.08)"
                        : "rgba(255,255,255,0.1)",
                    }}
                    className="absolute right-0 top-11 z-40 grid w-[264px] grid-cols-3 gap-2 rounded-[16px] border p-3 shadow-2xl"
                  >
                    {OS_APPS.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => {
                          setWaffleOpen(false);
                          openApp(app.id);
                        }}
                        className="flex flex-col items-center gap-1.5 rounded-[10px] p-2.5 text-center transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                      >
                        <AppIcon id={app.id} className="h-7 w-7" />
                        <span className="truncate text-[11px]">
                          {app.shortName}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openApp("about")}
                aria-label="Open About Me"
                className="rounded-full"
              >
                <UserAvatar size={30} />
              </button>
            </div>

            {/* Centered Chrome Hero */}
            <div className="mx-auto my-auto flex w-full max-w-[660px] flex-col items-center py-6">
              <h1 className="mb-7 text-center text-[clamp(2rem,4.5vw,3.1rem)] font-semibold tracking-tight">
                {PORTFOLIO_PROFILE.osName} Browser
              </h1>

              {/* Signature Bright Elevated Pill Search Bar */}
              <form
                onSubmit={handleNewTabSubmit}
                className="flex h-12 w-full max-w-[580px] items-center gap-3 rounded-full bg-white pl-4 pr-2 text-[#1f1f1f] shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
              >
                <svg
                  viewBox="0 0 18 18"
                  className="h-[18px] w-[18px] shrink-0 fill-none stroke-[#5f6368]"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="8" r="5" />
                  <line x1="12" y1="12" x2="15.5" y2="15.5" />
                </svg>
                <input
                  type="text"
                  value={newTabSearch}
                  onChange={(e) => setNewTabSearch(e.target.value)}
                  placeholder="Search portfolio or enter web address"
                  aria-label="Search portfolio or enter web address"
                  className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#1f1f1f] placeholder:text-[#5f6368] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f3f4] text-[#1f1f1f] transition-colors hover:bg-[#e2e5e8]"
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="3" y1="8" x2="13" y2="8" />
                    <path d="M9 4l4 4-4 4" />
                  </svg>
                </button>
              </form>

              {/* 3 Compact Pill Action Chips */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => openApp("projects", "home")}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    ntpLightMode
                      ? "bg-black/[0.06] text-[#1f1f1f] hover:bg-black/[0.11]"
                      : "bg-white/[0.12] text-[#e8eaed] hover:bg-white/[0.2]"
                  }`}
                >
                  Search Projects
                </button>
                <button
                  type="button"
                  onClick={() => openDocument(RESUME_DOC_ID)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    ntpLightMode
                      ? "bg-black/[0.06] text-[#1f1f1f] hover:bg-black/[0.11]"
                      : "bg-white/[0.12] text-[#e8eaed] hover:bg-white/[0.2]"
                  }`}
                >
                  View Resume
                </button>
                <button
                  type="button"
                  onClick={() => openApp("terminal")}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    ntpLightMode
                      ? "bg-black/[0.06] text-[#1f1f1f] hover:bg-black/[0.11]"
                      : "bg-white/[0.12] text-[#e8eaed] hover:bg-white/[0.2]"
                  }`}
                >
                  Open Terminal
                </button>
              </div>

              {/* Clean Circular Shortcut Tiles */}
              <div className="mt-8 flex flex-wrap items-start justify-center gap-2">
                {defaultShortcuts.map((tile) => (
                  <button
                    key={tile.key}
                    type="button"
                    onClick={() =>
                      tile.isPdf
                        ? openDocument(RESUME_DOC_ID)
                        : navigateBrowserTab(activeTab.id, tile.url, {
                            title: tile.label,
                            meta: "meta" in tile ? tile.meta : undefined,
                          })
                    }
                    className={`flex w-[88px] flex-col items-center gap-2 rounded-[10px] p-2.5 text-center transition-colors ${
                      ntpLightMode
                        ? "hover:bg-black/[0.06]"
                        : "hover:bg-white/[0.10]"
                    }`}
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full shadow-sm ${
                        ntpLightMode ? "bg-[#e8eaed]" : "bg-[#303134]/95"
                      }`}
                    >
                      <SiteFavicon url={tile.url} size={24} />
                    </span>
                    <span className="w-full truncate text-[12px]">
                      {tile.label}
                    </span>
                  </button>
                ))}

                {prefs.customShortcuts.map((cs) => (
                  <div
                    key={cs.id}
                    className={`group relative flex w-[88px] flex-col items-center gap-2 rounded-[10px] p-2.5 text-center transition-colors ${
                      ntpLightMode
                        ? "hover:bg-black/[0.06]"
                        : "hover:bg-white/[0.10]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => removeCustomShortcut(cs.id)}
                      aria-label={`Remove ${cs.label}`}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/50 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      ×
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigateBrowserTab(activeTab.id, cs.url, {
                          title: cs.label,
                        })
                      }
                      className="flex w-full flex-col items-center gap-2"
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-full shadow-sm ${
                          ntpLightMode ? "bg-[#e8eaed]" : "bg-[#303134]/95"
                        }`}
                      >
                        <SiteFavicon url={cs.url} size={24} />
                      </span>
                      <span className="w-full truncate text-[12px]">
                        {cs.label}
                      </span>
                    </button>
                  </div>
                ))}

                {/* + Add shortcut tile */}
                <button
                  type="button"
                  onClick={() => {
                    setShortcutError(null);
                    setAddShortcutOpen(true);
                  }}
                  className={`flex w-[88px] flex-col items-center gap-2 rounded-[10px] p-2.5 text-center transition-colors ${
                    ntpLightMode
                      ? "hover:bg-black/[0.06]"
                      : "hover:bg-white/[0.10]"
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full text-[22px] shadow-sm ${
                      ntpLightMode ? "bg-[#e8eaed]" : "bg-[#303134]/95"
                    }`}
                  >
                    +
                  </span>
                  <span className="w-full truncate text-[12px]">
                    Add shortcut
                  </span>
                </button>
              </div>
            </div>

            {/* Bottom-right Customize pill */}
            <div className="flex justify-end">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCustomizeOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium shadow-md transition-colors ${
                    ntpLightMode
                      ? "bg-white text-[#1f1f1f] hover:bg-[#f1f3f4]"
                      : "bg-[#303134] text-[#8ab4f8] hover:bg-[#3c4043]"
                  }`}
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5">
                    <path d="M11.2 2.4 13.6 4.8 5.2 13.2 2 14l.8-3.2z" />
                  </svg>
                  <span>Customize</span>
                </button>

                {customizeOpen && (
                  <div
                    style={{
                      backgroundColor: ntpLightMode ? "#ffffff" : "#292a2d",
                      color: ntpLightMode ? "#1f1f1f" : "#e8eaed",
                      borderColor: ntpLightMode
                        ? "rgba(0,0,0,0.08)"
                        : "rgba(255,255,255,0.1)",
                    }}
                    className="absolute bottom-10 right-0 z-40 w-[236px] rounded-[14px] border p-3.5 text-[12px] shadow-2xl"
                  >
                    <p className="mb-2 font-semibold">New Tab background</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          ["midnight", "Midnight Glow"],
                          ["solid-dark", "Solid Dark"],
                          ["wallpaper", "OS Wallpaper"],
                          ["minimal-light", "Minimal Light"],
                        ] as Array<[NtpTheme, string]>
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setPrefs((p) => ({ ...p, ntpTheme: id }))
                          }
                          className={`rounded-[8px] border px-2 py-2 text-[11px] font-medium transition-colors ${
                            prefs.ntpTheme === id
                              ? "border-[#8ab4f8] bg-[#8ab4f8]/20"
                              : "border-transparent bg-black/10 hover:bg-black/15 dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <label className="mt-3 flex cursor-pointer items-center justify-between border-t border-white/10 pt-2.5 text-[11.5px]">
                      <span>Show bookmarks bar</span>
                      <input
                        type="checkbox"
                        checked={prefs.showBookmarksBar}
                        onChange={(e) =>
                          setPrefs((p) => ({
                            ...p,
                            showBookmarksBar: e.target.checked,
                          }))
                        }
                        className="accent-[#8ab4f8]"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* + Add Shortcut Modal */}
            {addShortcutOpen && (
              <div
                className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
                onClick={() => setAddShortcutOpen(false)}
              >
                <form
                  onSubmit={handleAddCustomShortcut}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    backgroundColor: isDark ? "#292a2d" : "#ffffff",
                    color: chromeText,
                    borderColor: chromeBorder,
                  }}
                  className="w-full max-w-sm rounded-[14px] border p-5 shadow-2xl"
                >
                  <h2 className="text-[16px] font-semibold">Add shortcut</h2>
                  {shortcutError && (
                    <p className="mt-2 text-[12px] text-[#f87171]">
                      {shortcutError}
                    </p>
                  )}
                  <label className="mt-3 block text-[12px]">
                    <span className="mb-1 block opacity-75">Name</span>
                    <input
                      type="text"
                      value={shortcutName}
                      onChange={(e) => setShortcutName(e.target.value)}
                      placeholder="Example"
                      style={{ backgroundColor: chromeOmniboxBg }}
                      className="w-full rounded-[8px] px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#8ab4f8]"
                    />
                  </label>
                  <label className="mt-3 block text-[12px]">
                    <span className="mb-1 block opacity-75">URL</span>
                    <input
                      type="text"
                      value={shortcutUrl}
                      onChange={(e) => setShortcutUrl(e.target.value)}
                      placeholder="https://example.com"
                      style={{ backgroundColor: chromeOmniboxBg }}
                      className="w-full rounded-[8px] px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#8ab4f8]"
                    />
                  </label>
                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAddShortcutOpen(false)}
                      className="rounded-full px-4 py-1.5 text-[12px] font-medium hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#8ab4f8] px-4 py-1.5 text-[12px] font-semibold text-[#1f1f1f] hover:opacity-90"
                    >
                      Done
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* MODE A2: Local Search Results */}
        {parsed.kind === "internal" && parsed.page === "search" && (
          <div className="mx-auto max-w-3xl space-y-5 px-6 py-6">
            <div
              style={{ borderColor: chromeBorder }}
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
            >
              <div>
                <h1 className="text-[20px] font-semibold">
                  Results for &ldquo;{searchQuery}&rdquo;
                </h1>
                <p className="text-[12px]" style={{ color: chromeMuted }}>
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
                  className="rounded-full bg-[#8ab4f8] px-3.5 py-1.5 text-[12px] font-semibold text-[#1f1f1f] hover:opacity-90"
                >
                  Search Google ↗
                </a>
                <a
                  href={`https://duckduckgo.com/?q=${encodeURIComponent(
                    searchQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ borderColor: chromeBorder }}
                  className="rounded-full border px-3.5 py-1.5 text-[12px] font-medium hover:bg-white/[0.08]"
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
                      style={{ borderColor: chromeBorder }}
                      className="flex items-center justify-between gap-3 rounded-[10px] border bg-black/5 px-4 py-3 dark:bg-white/[0.04]"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold">{p.title}</p>
                        <p
                          className="truncate text-[11.5px]"
                          style={{ color: chromeMuted }}
                        >
                          {p.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openApp("projects", p.slug)}
                        style={{ borderColor: chromeBorder }}
                        className="shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-medium hover:bg-white/[0.1]"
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
                      style={{ borderColor: chromeBorder }}
                      className="flex items-center justify-between gap-3 rounded-[10px] border bg-black/5 px-4 py-3 dark:bg-white/[0.04]"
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
                        style={{ borderColor: chromeBorder }}
                        className="shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-medium hover:bg-white/[0.1]"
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
                <p
                  className="py-8 text-center text-[13px]"
                  style={{ color: chromeMuted }}
                >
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
            <div
              style={{ borderColor: chromeBorder }}
              className="divide-y divide-white/[0.08] overflow-hidden rounded-[12px] border bg-black/5 dark:bg-white/[0.03]"
            >
              {browserBookmarks.length === 0 ? (
                <p
                  className="px-4 py-8 text-center text-[12px]"
                  style={{ color: chromeMuted }}
                >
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
                      <SiteFavicon url={bm.url} size={18} />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">
                          {bm.title}
                        </p>
                        <p
                          className="truncate text-[11px]"
                          style={{ color: chromeMuted }}
                        >
                          {bm.url}
                        </p>
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(bm.url)}
                        style={{ borderColor: chromeBorder }}
                        className="rounded-full border px-2.5 py-1 text-[11px] hover:bg-white/[0.08]"
                      >
                        {copiedUrl === bm.url ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(bm.url, bm.title)}
                        style={{ borderColor: chromeBorder }}
                        className="rounded-full border px-2.5 py-1 text-[11px] hover:bg-[#c42b1c] hover:text-white"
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
                  style={{ borderColor: chromeBorder }}
                  className="rounded-full border px-3.5 py-1.5 text-[11.5px] font-medium hover:bg-white/[0.08]"
                >
                  Clear history
                </button>
              )}
            </div>
            <div
              style={{ borderColor: chromeBorder }}
              className="divide-y divide-white/[0.08] overflow-hidden rounded-[12px] border bg-black/5 dark:bg-white/[0.03]"
            >
              {browserHistory.length === 0 ? (
                <p
                  className="px-4 py-8 text-center text-[12px]"
                  style={{ color: chromeMuted }}
                >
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
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-black/5 dark:hover:bg-white/[0.06]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <SiteFavicon url={h.url} size={16} />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium">
                          {h.title}
                        </p>
                        <p
                          className="truncate text-[11px]"
                          style={{ color: chromeMuted }}
                        >
                          {h.url}
                        </p>
                      </div>
                    </div>
                    <span
                      className="shrink-0 text-[10.5px]"
                      style={{ color: chromeMuted }}
                    >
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
            <p className="mt-1.5 text-[13px]" style={{ color: chromeMuted }}>
              To avoid nesting the OS inside itself, pick a native app below or
              open the text summary.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => openApp("about")}
                className="rounded-full bg-[#8ab4f8] px-4 py-2 text-[12px] font-semibold text-[#1f1f1f]"
              >
                About Me
              </button>
              <button
                type="button"
                onClick={() => openApp("projects", "home")}
                style={{ borderColor: chromeBorder }}
                className="rounded-full border px-4 py-2 text-[12px] font-medium hover:bg-white/[0.08]"
              >
                File Explorer
              </button>
              <button
                type="button"
                onClick={() => openDocument(RESUME_DOC_ID)}
                style={{ borderColor: chromeBorder }}
                className="rounded-full border px-4 py-2 text-[12px] font-medium hover:bg-white/[0.08]"
              >
                Adobe Acrobat
              </button>
              <button
                type="button"
                onClick={() => navigateBrowserTab(activeTab.id, "/llms.txt")}
                style={{ borderColor: chromeBorder }}
                className="rounded-full border px-4 py-2 text-[12px] font-medium hover:bg-white/[0.08]"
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
            <p className="mt-2 text-[13px]" style={{ color: chromeMuted }}>
              {parsed.reason}
            </p>
            <button
              type="button"
              onClick={() => navigateBrowserTab(activeTab.id, BROWSER_NEW_TAB_URL)}
              className="mt-5 rounded-full bg-[#8ab4f8] px-4 py-2 text-[12px] font-semibold text-[#1f1f1f]"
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
            <div
              style={{
                backgroundColor: isDark ? "#292a2d" : "#ffffff",
                borderColor: chromeBorder,
              }}
              className="w-full overflow-hidden rounded-[16px] border shadow-xl"
            >
              {previewMeta.thumbnailUrl && (
                <div
                  style={{ borderColor: chromeBorder }}
                  className="h-44 w-full overflow-hidden border-b bg-black/25"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewMeta.thumbnailUrl}
                    alt={previewMeta.title ?? ""}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <div
                  className="mb-3 flex items-center gap-2 text-[12px]"
                  style={{ color: chromeMuted }}
                >
                  <SiteFavicon
                    url={parsed.url}
                    iconUrl={activeTab.iconUrl}
                    size={18}
                  />
                  <span className="truncate font-mono">
                    {extractDomain(parsed.url)}
                  </span>
                </div>

                <h1 className="text-[19px] font-semibold leading-snug">
                  {previewMeta.title}
                </h1>

                {previewMeta.description && (
                  <p
                    className="mt-2 text-[13px] leading-relaxed"
                    style={{ color: isDark ? "#bdc1c6" : "#3c4043" }}
                  >
                    {previewMeta.description}
                  </p>
                )}

                <div
                  style={{
                    borderColor: chromeBorder,
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.04)"
                      : "rgba(0,0,0,0.03)",
                    color: chromeMuted,
                  }}
                  className="mt-4 rounded-[10px] border px-3.5 py-2.5 text-[11.5px]"
                >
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

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <a
                    href={parsed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#8ab4f8] px-4 py-2 text-[12.5px] font-semibold text-[#1f1f1f] hover:opacity-90"
                  >
                    <span>Open in New Tab</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(parsed.url)}
                    style={{ borderColor: chromeBorder }}
                    className="rounded-full border px-4 py-2 text-[12.5px] font-medium hover:bg-black/5 dark:hover:bg-white/[0.08]"
                  >
                    {copiedUrl === parsed.url ? "Copied!" : "Copy URL"}
                  </button>

                  {handoff && (
                    <button
                      type="button"
                      onClick={handleHandoffClick}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#8ab4f8]/40 bg-[#8ab4f8]/15 px-4 py-2 text-[12.5px] font-medium hover:bg-[#8ab4f8]/25"
                    >
                      <span>{handoff.label}</span>
                    </button>
                  )}
                </div>

                {isMobile && policy === "allow-embed" && (
                  <button
                    type="button"
                    onClick={() => setMobileInlineAllow(true)}
                    className="mt-4 text-[11.5px] font-medium text-[#8ab4f8] hover:underline"
                  >
                    Try inline preview
                  </button>
                )}

                {!isMobile && policy === "unknown" && !isProbing && (
                  <button
                    type="button"
                    onClick={() => setTabEmbedOverride(activeTab.id, true)}
                    className="mt-4 text-[11.5px] font-medium text-[#8ab4f8] hover:underline"
                  >
                    Try embedding anyway
                  </button>
                )}

                {!isMobile && policy === "blocked" && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedBlocked((v) => !v)}
                      className="text-[11px] hover:underline"
                      style={{ color: chromeMuted }}
                    >
                      {showAdvancedBlocked
                        ? "Hide advanced"
                        : "Advanced options"}
                    </button>
                    {showAdvancedBlocked && (
                      <div
                        className="mt-2 flex flex-wrap items-center gap-2 text-[11px]"
                        style={{ color: chromeMuted }}
                      >
                        <span>
                          {extractDomain(parsed.url)} will usually refuse to
                          render in an iframe.
                        </span>
                        <button
                          type="button"
                          onClick={() => setTabEmbedOverride(activeTab.id, true)}
                          className="font-medium text-[#8ab4f8] hover:underline"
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
