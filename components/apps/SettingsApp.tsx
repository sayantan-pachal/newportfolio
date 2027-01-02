"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import {
  ACCENT_PRESETS,
  OS_APPS,
  PORTFOLIO_PROFILE,
  RESUME_DOC_ID,
  SOCIALS,
  WALLPAPERS,
  type AccentColorId,
} from "@/lib/portfolioData";
import {
  SETTINGS_STORAGE_KEY,
  useSettings,
  type ClockFormat,
  type DesktopIconSize,
  type SearchBarMode,
  type TaskbarAlignment,
  type WallpaperFit,
} from "@/lib/settingsStore";
import { RECENT_SEARCHES_STORAGE_KEY } from "@/lib/osSearch";
import {
  DESKTOP_LAYOUT_STORAGE_KEY,
  READER_STORAGE_KEY,
  TASKBAR_ORDER_STORAGE_KEY,
  useWindowManager,
} from "@/lib/windowStore";
import { AppIcon } from "@/components/os/AppIcon";
import {
  SettingsNavIcon,
  type SettingsNavIconId,
} from "@/components/os/SettingsNavIcon";
import { UserAvatar } from "@/components/os/UserAvatar";
import { FluentSelect } from "@/components/ui/FluentSelect";
import { FluentSlider } from "@/components/ui/FluentSlider";
import { FluentToggle } from "@/components/ui/FluentToggle";
import { SmartLink } from "@/components/ui/SmartLink";
import { useWindowDragHandlers } from "@/components/window/WindowFrame";

type SettingsSection =
  | "home"
  | "system"
  | "personalization"
  | "apps"
  | "accounts"
  | "time"
  | "accessibility"
  | "privacy"
  | "update";

interface NavItem {
  id: SettingsSection;
  label: string;
  icon: SettingsNavIconId;
  keywords: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: "home", keywords: "overview dashboard quick toggles recommended storage" },
  { id: "system", label: "System", icon: "system", keywords: "display brightness about specs hardware storage" },
  {
    id: "personalization",
    label: "Personalization",
    icon: "personalization",
    keywords: "wallpaper background bloom colors theme dark light accent taskbar search icons",
  },
  { id: "apps", label: "Apps", icon: "apps", keywords: "installed launch explorer terminal github acrobat" },
  { id: "accounts", label: "Accounts", icon: "accounts", keywords: "profile email avatar links socials" },
  { id: "time", label: "Time & language", icon: "time", keywords: "clock 12h 24h timezone ist region format" },
  { id: "accessibility", label: "Accessibility", icon: "accessibility", keywords: "transparency motion blur reduced contrast" },
  { id: "privacy", label: "Privacy & security", icon: "privacy", keywords: "localstorage browser data clear privacy tracking" },
  { id: "update", label: "OS Update", icon: "update", keywords: "update version build check sayantanos" },
];

const SEARCH_ENTRIES: Array<{
  id: string;
  section: SettingsSection;
  title: string;
  subtitle: string;
  keywords: string;
}> = [
  ...NAV_ITEMS.map((item) => ({
    id: `nav:${item.id}`,
    section: item.id,
    title: item.label,
    subtitle: "Settings page",
    keywords: `${item.label} ${item.keywords}`.toLowerCase(),
  })),
  {
    id: "opt:wallpaper",
    section: "personalization",
    title: "Background & wallpaper",
    subtitle: "Personalization",
    keywords: "background wallpaper photo image bloom glow sunrise flow captured motion fit",
  },
  {
    id: "opt:colors",
    section: "personalization",
    title: "Colors & mode",
    subtitle: "Personalization",
    keywords: "dark light mode theme accent color swatches bloom auto switch",
  },
  {
    id: "opt:taskbar",
    section: "personalization",
    title: "Taskbar & desktop icons",
    subtitle: "Personalization",
    keywords: "taskbar alignment center left search pill icon size reset",
  },
  {
    id: "opt:clock",
    section: "time",
    title: "Clock format (12h / 24h)",
    subtitle: "Time & language",
    keywords: "clock 12 hour 24 hour time format ist timezone",
  },
  {
    id: "opt:brightness",
    section: "system",
    title: "Display brightness",
    subtitle: "System",
    keywords: "brightness dimming screen display",
  },
  {
    id: "opt:motion",
    section: "accessibility",
    title: "Reduced motion",
    subtitle: "Accessibility",
    keywords: "reduced motion animations quiet",
  },
  {
    id: "opt:storage",
    section: "privacy",
    title: "Browser storage & data",
    subtitle: "Privacy & security",
    keywords: "localstorage storage cache bytes reset clear",
  },
];

const STORAGE_QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MB typical localStorage quota

interface StorageBreakdown {
  settings: number;
  layout: number;
  taskbar: number;
  reader: number;
  searches: number;
  total: number;
}

function readStorageBreakdown(): StorageBreakdown {
  if (typeof window === "undefined") {
    return { settings: 0, layout: 0, taskbar: 0, reader: 0, searches: 0, total: 0 };
  }
  const len = (key: string) => {
    try {
      const val = window.localStorage.getItem(key);
      return val ? new Blob([val]).size : 0;
    } catch {
      return 0;
    }
  };
  const settings = len(SETTINGS_STORAGE_KEY);
  const layout = len(DESKTOP_LAYOUT_STORAGE_KEY);
  const taskbar = len(TASKBAR_ORDER_STORAGE_KEY);
  const reader = len(READER_STORAGE_KEY);
  const searches = len(RECENT_SEARCHES_STORAGE_KEY);
  return {
    settings,
    layout,
    taskbar,
    reader,
    searches,
    total: settings + layout + taskbar + reader + searches,
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function ChevronRight() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0 fill-none stroke-[var(--settings-text-muted)]"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3.5 10.5 8 6 12.5" />
    </svg>
  );
}

export function SettingsApp() {
  const {
    settings,
    activeWallpaperSrc,
    updateSettings,
    setTheme,
    setWallpaperId,
    setCustomWallpaper,
    resetSettings,
  } = useSettings();
  const {
    windows,
    openApp,
    openDocument,
    resetDesktopLayout,
    pushRoute,
  } = useWindowManager();
  const dragHandlers = useWindowDragHandlers();

  const routeTop =
    windows.settings.routeStack[windows.settings.routeStack.length - 1] ?? "";
  const routeSection: SettingsSection = NAV_ITEMS.some(
    (item) => item.id === routeTop
  )
    ? (routeTop as SettingsSection)
    : "home";

  // Internal navigation stack so the seamless title-bar Back arrow steps through visited pages
  const [historyStack, setHistoryStack] = useState<SettingsSection[]>([
    routeSection,
  ]);
  const [lastRouteTop, setLastRouteTop] = useState(routeTop);

  // Sync external route jumps (e.g., from Start/Search/Desktop context menu) into historyStack
  if (routeTop !== lastRouteTop) {
    setLastRouteTop(routeTop);
    const current = historyStack[historyStack.length - 1];
    if (routeSection !== current) {
      setHistoryStack([...historyStack, routeSection]);
    }
  }

  const section = historyStack[historyStack.length - 1] ?? "home";
  const canGoBack = historyStack.length > 1;

  const navigateTo = (next: SettingsSection) => {
    if (next === section) return;
    setHistoryStack((prev) => [...prev, next]);
    setLastRouteTop(next);
    pushRoute("settings", next === "home" ? "" : next);
  };

  const navigateBack = () => {
    if (historyStack.length <= 1) return;
    const nextStack = historyStack.slice(0, -1);
    const target = nextStack[nextStack.length - 1];
    setHistoryStack(nextStack);
    setLastRouteTop(target === "home" ? "" : target);
    pushRoute("settings", target === "home" ? "" : target);
  };

  // Centered search bar state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_ENTRIES.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) || entry.keywords.includes(q)
    ).slice(0, 8);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("mousedown", onMouseDown);
    return () => window.removeEventListener("mousedown", onMouseDown);
  }, [searchOpen]);

  // Rename inline OS display label
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState(settings.osDisplayName);

  // Storage usage breakdown (updated asynchronously to satisfy React 19 lint)
  const [storage, setStorage] = useState<StorageBreakdown>({
    settings: 0,
    layout: 0,
    taskbar: 0,
    reader: 0,
    searches: 0,
    total: 0,
  });
  useEffect(() => {
    const t = window.setTimeout(() => setStorage(readStorageBreakdown()), 0);
    return () => window.clearTimeout(t);
  }, [settings, section]);

  // Live preview clock for Time & language
  const [nowClock, setNowClock] = useState<string>("--:--:--");
  useEffect(() => {
    const tick = () => {
      const use24 = settings.clockFormat === "24h";
      setNowClock(
        new Date()
          .toLocaleTimeString(use24 ? "en-GB" : "en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: !use24,
            timeZone: "Asia/Kolkata",
          })
          .toUpperCase()
      );
    };
    const t0 = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(id);
    };
  }, [settings.clockFormat]);

  // Interactive OS Update check
  const [updateStatus, setUpdateStatus] = useState<
    "idle" | "checking" | "current"
  >("current");
  const [lastCheckedLabel, setLastCheckedLabel] = useState("just now");

  const runUpdateCheck = () => {
    if (updateStatus === "checking") return;
    setUpdateStatus("checking");
    window.setTimeout(() => {
      setUpdateStatus("current");
      setLastCheckedLabel(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: settings.clockFormat === "12h",
          timeZone: "Asia/Kolkata",
        })
      );
    }, 900);
  };

  // Wallpaper upload
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadNotice(null);

    if (!file.type.startsWith("image/")) {
      setUploadNotice("Please select a valid image file (JPEG, PNG, or WebP).");
      return;
    }

    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB <= 2.2) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCustomWallpaper(reader.result, null);
          setUploadNotice(
            `Applied "${file.name}" (${sizeMB.toFixed(2)} MB) and saved to this browser.`
          );
        }
      };
      reader.readAsDataURL(file);
    } else {
      const objectUrl = URL.createObjectURL(file);
      setCustomWallpaper(null, objectUrl);
      setUploadNotice(
        `Applied "${file.name}" (${sizeMB.toFixed(1)} MB) for this session only.`
      );
    }
    e.target.value = "";
  };

  const clearAllBrowserData = () => {
    try {
      window.localStorage.removeItem(READER_STORAGE_KEY);
      window.localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    resetSettings();
    resetDesktopLayout();
    window.setTimeout(() => setStorage(readStorageBreakdown()), 50);
  };

  const commitRename = () => {
    const cleaned = renameDraft.trim().slice(0, 32);
    if (cleaned) {
      updateSettings({ osDisplayName: cleaned });
    }
    setIsRenaming(false);
  };

  const accentIds = Object.keys(ACCENT_PRESETS) as AccentColorId[];
  const storagePct = Math.min(100, (storage.total / STORAGE_QUOTA_BYTES) * 100);
  const storagePctText =
    storagePct > 0 && storagePct < 1 ? "<1%" : `${Math.round(storagePct)}%`;

  const currentWallpaperIdx = WALLPAPERS.findIndex(
    (w) => w.id === settings.wallpaperId
  );

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setSearchOpen(false);
      return;
    }
    if (e.key === "Enter" && searchResults[0]) {
      navigateTo(searchResults[0].section);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <div className="flex h-full flex-col bg-transparent text-[var(--settings-text)]">
      {/* Seamless Windows 11 Title Bar + Centered Search (no bottom border divider, no title-bar gear icon) */}
      <header
        onPointerDown={dragHandlers?.onPointerDown}
        onPointerMove={dragHandlers?.onPointerMove}
        onPointerUp={dragHandlers?.onPointerUp}
        onDoubleClick={dragHandlers?.onDoubleClick}
        className="relative flex h-11 shrink-0 select-none items-center justify-between gap-3 px-2 md:pr-[148px]"
      >
        {/* Left: Back arrow + subtle "Settings" label */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={navigateBack}
            disabled={!canGoBack}
            aria-label="Back"
            title="Back"
            className={`flex h-8 w-8 items-center justify-center rounded-[5px] transition-colors ${
              canGoBack
                ? "text-[var(--settings-text)] hover:bg-[var(--settings-nav-hover)]"
                : "cursor-default text-[var(--settings-text-muted)]/40"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 fill-none stroke-current"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="13" y1="8" x2="3.5" y2="8" />
              <path d="M7.5 4 3.5 8l4 4" />
            </svg>
          </button>
          <span className="text-[12px] font-medium text-[var(--settings-text)]">
            Settings
          </span>
        </div>

        {/* Center: Full-pill Windows 11 "Find a setting" search bar with left icon & subtle bottom accent line */}
        <div
          ref={searchWrapRef}
          className="relative mx-auto w-full max-w-[430px]"
        >
          <div className="flex h-[32px] items-center gap-2.5 rounded-full border border-[var(--settings-border-strong)] border-b-[var(--os-accent-ring)]/70 bg-[var(--settings-input)] px-3.5 transition-colors focus-within:border-[var(--os-accent-ring)] focus-within:bg-[var(--settings-card-hover)]">
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 shrink-0 fill-none stroke-[var(--settings-text-muted)]"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.5" />
              <line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Find a setting"
              aria-label="Find a setting"
              className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--settings-text)] placeholder:text-[var(--settings-text-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchOpen(false);
                }}
                aria-label="Clear search"
                className="text-[12px] text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
              >
                ×
              </button>
            )}
          </div>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="win11-flyout absolute left-0 right-0 top-[36px] z-50 max-h-64 overflow-y-auto rounded-[8px] p-1.5">
              {searchResults.length > 0 ? (
                searchResults.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      navigateTo(entry.section);
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex w-full items-center justify-between rounded-[5px] px-2.5 py-2 text-left text-[12px] transition-colors hover:bg-[var(--os-hover-strong)]"
                  >
                    <span className="truncate font-medium text-[var(--settings-text)]">
                      {entry.title}
                    </span>
                    <span className="ml-2 shrink-0 text-[10px] text-[var(--settings-text-muted)]">
                      {entry.subtitle}
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-3 text-center text-[11px] text-[var(--settings-text-muted)]">
                  No matching settings found
                </p>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Body: Left Navigation Rail + Right Scrollable Content */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Left Navigation Sidebar */}
        <aside className="flex w-full shrink-0 flex-col gap-3 px-3 pb-3 pt-2 md:w-[258px] md:px-3.5 md:pt-3">
          {/* Larger Real Profile Account Header */}
          <button
            type="button"
            onClick={() => navigateTo("accounts")}
            className="flex items-center gap-3 rounded-[8px] px-2 py-2 text-left transition-colors hover:bg-[var(--settings-nav-hover)]"
          >
            <UserAvatar size={46} />
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold text-[var(--settings-text)]">
                {PORTFOLIO_PROFILE.name}
              </p>
              <p className="truncate text-[11.5px] text-[var(--settings-text-muted)]">
                {PORTFOLIO_PROFILE.email}
              </p>
            </div>
          </button>

          {/* 9 Colorful Fluent Nav Items */}
          <nav
            className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-y-auto md:pb-0"
            aria-label="Settings sections"
          >
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative flex h-9 shrink-0 items-center gap-3 rounded-[6px] px-3 text-left text-[13px] transition-colors ${
                    active
                      ? "bg-[var(--settings-nav-active)] font-medium text-[var(--settings-text)]"
                      : "text-[var(--settings-text)]/85 hover:bg-[var(--settings-nav-hover)]"
                  }`}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 hidden h-4 w-[3px] -translate-y-1/2 rounded-full bg-[var(--os-accent)] md:block"
                      aria-hidden="true"
                    />
                  )}
                  <SettingsNavIcon id={item.icon} className="h-[18px] w-[18px]" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Scrollable Settings Content */}
        <main className="min-w-0 flex-1 overflow-y-auto px-5 pb-8 pt-2 sm:px-7">
          {/* ========================================================= */}
          {/* HOME DASHBOARD (DEFAULT TAB)                              */}
          {/* ========================================================= */}
          {section === "home" && (
            <div className="mx-auto flex max-w-[920px] flex-col gap-5">
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--settings-text)]">
                Home
              </h1>

              {/* Top Device Summary Row (exact Windows 11 proportions) */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-[68px] w-[124px] shrink-0 overflow-hidden rounded-[6px] border-2 border-[#3f3f46]/80 bg-black/40 shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeWallpaperSrc}
                      alt="Active desktop wallpaper"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    {isRenaming ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={renameDraft}
                          autoFocus
                          maxLength={32}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRename();
                            if (e.key === "Escape") setIsRenaming(false);
                          }}
                          aria-label="OS display name"
                          className="h-7 w-44 rounded-[5px] border border-[var(--os-accent-ring)] bg-[var(--settings-input)] px-2 text-[14px] font-semibold focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={commitRename}
                          style={{
                            backgroundColor: "var(--settings-cta-bg)",
                            color: "var(--settings-cta-text)",
                          }}
                          className="rounded-[5px] px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <h2 className="text-[20px] font-semibold leading-tight text-[var(--settings-text)]">
                        {settings.osDisplayName}
                      </h2>
                    )}
                    <p className="mt-0.5 text-[12px] text-[var(--settings-text-muted)]">
                      Web OS · B.Tech CSE
                    </p>
                    {!isRenaming && (
                      <button
                        type="button"
                        onClick={() => {
                          setRenameDraft(settings.osDisplayName);
                          setIsRenaming(true);
                        }}
                        className="mt-0.5 text-[12px] font-medium text-[#0067c0] hover:underline dark:text-[#4cc2ff]"
                      >
                        Rename
                      </button>
                    )}
                  </div>
                </div>

                {/* Two flat side-by-side status indicators matching real Windows 11 */}
                <div className="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => openApp("github")}
                    className="flex items-center gap-2.5 rounded-[6px] px-2 py-1.5 text-left transition-colors hover:bg-[var(--settings-nav-hover)]"
                  >
                    <SettingsNavIcon id="network" className="h-5 w-5" />
                    <div className="leading-tight">
                      <p className="text-[12.5px] font-semibold text-[var(--settings-text)]">
                        Online
                      </p>
                      <p className="text-[11px] text-[var(--settings-text-muted)]">
                        Connected
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo("update")}
                    className="flex items-center gap-2.5 rounded-[6px] px-2 py-1.5 text-left transition-colors hover:bg-[var(--settings-nav-hover)]"
                  >
                    <SettingsNavIcon id="update" className="h-5 w-5" />
                    <div className="leading-tight">
                      <p className="text-[12.5px] font-semibold text-[var(--settings-text)]">
                        OS Update
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-[var(--settings-text-muted)]">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
                        <span>Up to date</span>
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Balanced 2x2 Bento Grid matching screenshot structure */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* 1. Recommended settings (monochrome outline row icons + chevrons) */}
                <section className="settings-card flex flex-col overflow-hidden rounded-[8px]">
                  <div className="px-5 pb-3 pt-4">
                    <h3 className="text-[18px] font-semibold text-[var(--settings-text)]">
                      Recommended settings
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[var(--settings-text-muted)]">
                      Recent and commonly used settings
                    </p>
                  </div>

                  <div className="flex flex-col divide-y divide-[var(--settings-border)]">
                    <button
                      type="button"
                      onClick={() => navigateTo("personalization")}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[var(--settings-nav-hover)]"
                    >
                      <span className="flex items-center gap-3.5 text-[var(--settings-text)]">
                        <SettingsNavIcon id="outline-wallpaper" className="h-[18px] w-[18px] opacity-85" />
                        <span className="text-[13px] font-medium">
                          Background & wallpaper
                        </span>
                      </span>
                      <ChevronRight />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo("personalization")}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[var(--settings-nav-hover)]"
                    >
                      <span className="flex items-center gap-3.5 text-[var(--settings-text)]">
                        <SettingsNavIcon id="outline-palette" className="h-[18px] w-[18px] opacity-85" />
                        <span className="text-[13px] font-medium">
                          Colors & mode
                        </span>
                      </span>
                      <ChevronRight />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo("time")}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[var(--settings-nav-hover)]"
                    >
                      <span className="flex items-center gap-3.5 text-[var(--settings-text)]">
                        <SettingsNavIcon id="outline-clock" className="h-[18px] w-[18px] opacity-85" />
                        <span className="text-[13px] font-medium">
                          Taskbar & clock
                        </span>
                      </span>
                      <ChevronRight />
                    </button>
                  </div>
                </section>

                {/* 2. Spotlight Card (exact Windows 11 order: 4-square -> title -> desc -> icon strip -> cyan CTA) */}
                <section className="settings-card flex flex-col justify-between rounded-[8px] p-5">
                  <div>
                    <SettingsNavIcon id="win-brand" className="mb-3 h-5 w-5" />
                    <h3 className="text-[18px] font-semibold text-[var(--settings-text)]">
                      Explore {settings.osDisplayName}
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--settings-text-muted)]">
                      Full-stack web apps, 3D systems, PDF documents, and an
                      interactive developer terminal — all right inside your browser.
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      {OS_APPS.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          title={app.name}
                          aria-label={app.name}
                          onClick={() => openApp(app.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-[5px] transition-transform hover:scale-110"
                        >
                          <AppIcon id={app.id} className="h-[22px] w-[22px]" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openApp("projects", "home")}
                      style={{
                        backgroundColor: "var(--settings-cta-bg)",
                        color: "var(--settings-cta-text)",
                      }}
                      className="rounded-[5px] px-4 py-1.5 text-[12.5px] font-semibold transition-opacity hover:opacity-90"
                    >
                      Open File Explorer
                    </button>
                    <button
                      type="button"
                      onClick={() => openDocument(RESUME_DOC_ID)}
                      className="rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--settings-text)] transition-colors hover:bg-[var(--settings-card-hover)]"
                    >
                      Resume
                    </button>
                  </div>
                </section>

                {/* 3. Quick toggles card (matching Bluetooth devices structure + monochrome icons) */}
                <section className="settings-card flex flex-col overflow-hidden rounded-[8px]">
                  <div className="px-5 pb-3 pt-4">
                    <h3 className="text-[18px] font-semibold text-[var(--settings-text)]">
                      Quick toggles
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[var(--settings-text-muted)]">
                      Adjust core OS preferences
                    </p>
                  </div>

                  <div className="flex flex-col divide-y divide-[var(--settings-border)]">
                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <SettingsNavIcon id="outline-moon" className="h-[18px] w-[18px] opacity-85" />
                        <div>
                          <p className="text-[13px] font-medium">Dark mode</p>
                          <p className="text-[11.5px] text-[var(--settings-text-muted)]">
                            {settings.theme === "dark"
                              ? "Dark mode is turned on"
                              : "Dark mode is turned off"}
                          </p>
                        </div>
                      </div>
                      <FluentToggle
                        checked={settings.theme === "dark"}
                        onChange={(checked) =>
                          setTheme(checked ? "dark" : "light")
                        }
                        label="Dark mode"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <SettingsNavIcon id="outline-blur" className="h-[18px] w-[18px] opacity-85" />
                        <div>
                          <p className="text-[13px] font-medium">
                            Transparency effects
                          </p>
                          <p className="text-[11.5px] text-[var(--settings-text-muted)]">
                            {settings.transparencyEnabled
                              ? "Mica blur is enabled"
                              : "Mica blur is turned off"}
                          </p>
                        </div>
                      </div>
                      <FluentToggle
                        checked={settings.transparencyEnabled}
                        onChange={(val) =>
                          updateSettings({ transparencyEnabled: val })
                        }
                        label="Transparency effects"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <SettingsNavIcon id="outline-motion" className="h-[18px] w-[18px] opacity-85" />
                        <div>
                          <p className="text-[13px] font-medium">
                            Reduced motion
                          </p>
                          <p className="text-[11.5px] text-[var(--settings-text-muted)]">
                            {settings.reducedMotion
                              ? "Quiet transitions enabled"
                              : "Standard animations active"}
                          </p>
                        </div>
                      </div>
                      <FluentToggle
                        checked={settings.reducedMotion}
                        onChange={(val) =>
                          updateSettings({ reducedMotion: val })
                        }
                        label="Reduced motion"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <SettingsNavIcon id="outline-grid" className="h-[18px] w-[18px] opacity-85" />
                        <div>
                          <p className="text-[13px] font-medium">
                            Desktop layout
                          </p>
                          <p className="text-[11.5px] text-[var(--settings-text-muted)]">
                            Saved icon & taskbar order
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={resetDesktopLayout}
                        className="rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--settings-text)] transition-colors hover:bg-[var(--settings-card-hover)]"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </section>

                {/* 4. Browser storage card (matching Cloud storage structure) */}
                <section className="settings-card flex flex-col justify-between rounded-[8px] p-5">
                  <div>
                    <SettingsNavIcon id="cloud" className="mb-3 h-7 w-7" />
                    <h3 className="text-[18px] font-semibold text-[var(--settings-text)]">
                      Browser storage
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--settings-text-muted)]">
                      With available localStorage, {settings.osDisplayName} saves
                      your wallpaper, theme, layout, and Acrobat tabs right in
                      your browser.
                    </p>

                    <div className="mt-5">
                      <p className="mb-2 text-[12px] text-[var(--settings-text-muted)]">
                        <strong className="font-semibold text-[var(--settings-text)]">
                          {formatBytes(storage.total)}
                        </strong>{" "}
                        used of 5 MB ({storagePctText})
                      </p>
                      <div className="h-[3px] w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/20">
                        <div
                          className="h-full rounded-full bg-[#4cc2ff] transition-all"
                          style={{ width: `${Math.max(2, storagePct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => navigateTo("privacy")}
                      className="rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-4 py-1.5 text-[12.5px] font-medium text-[var(--settings-text)] transition-colors hover:bg-[var(--settings-card-hover)]"
                    >
                      Manage storage
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SYSTEM                                                    */}
          {/* ========================================================= */}
          {section === "system" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                System
              </h1>

              <div className="settings-card rounded-[8px] p-4">
                <h2 className="mb-3 text-[13px] font-semibold">Display</h2>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[12.5px] font-medium">Brightness</p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Adjust desktop overlay dimming ({settings.brightness}%)
                    </p>
                  </div>
                  <div className="w-48">
                    <FluentSlider
                      value={settings.brightness}
                      min={50}
                      max={100}
                      step={1}
                      wheelStep={5}
                      ariaLabel="Brightness"
                      showTooltip
                      formatTooltip={(v) => `${Math.round(v)}%`}
                      onChange={(val) => updateSettings({ brightness: val })}
                    />
                  </div>
                </div>

                <div className="my-3 h-px bg-[var(--settings-border)]" />

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[12.5px] font-medium">
                      Transparency effects
                    </p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Enable Mica and Acrylic blur on windows and taskbar
                    </p>
                  </div>
                  <FluentToggle
                    checked={settings.transparencyEnabled}
                    onChange={(val) =>
                      updateSettings({ transparencyEnabled: val })
                    }
                    label="Transparency effects"
                  />
                </div>
              </div>

              <div className="settings-card rounded-[8px] p-4">
                <h2 className="mb-3 text-[13px] font-semibold">About</h2>
                <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-[12px] sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] text-[var(--settings-text-muted)]">
                      Owner
                    </dt>
                    <dd className="font-medium">{PORTFOLIO_PROFILE.name}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[var(--settings-text-muted)]">
                      OS Edition
                    </dt>
                    <dd className="font-medium">
                      {settings.osDisplayName} {PORTFOLIO_PROFILE.osBuild}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[var(--settings-text-muted)]">
                      Degree
                    </dt>
                    <dd className="font-medium">
                      {PORTFOLIO_PROFILE.education}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[var(--settings-text-muted)]">
                      Institution
                    </dt>
                    <dd className="font-medium">
                      BPPIMT, {PORTFOLIO_PROFILE.university} (
                      {PORTFOLIO_PROFILE.duration})
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="settings-card flex flex-wrap items-center justify-between gap-3 rounded-[8px] p-4">
                <div>
                  <h2 className="text-[13px] font-semibold">Storage</h2>
                  <p className="mt-0.5 text-[11px] text-[var(--settings-text-muted)]">
                    Settings: {formatBytes(storage.settings)} · Layout:{" "}
                    {formatBytes(storage.layout + storage.taskbar)} saved locally
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo("privacy")}
                  className="rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3 py-1.5 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
                >
                  Manage storage
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* PERSONALIZATION                                           */}
          {/* ========================================================= */}
          {section === "personalization" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                Personalization
              </h1>

              {/* Live Mini Desktop Preview Banner + Clickable Carousel Dots */}
              <div>
                <div className="relative h-40 w-full overflow-hidden rounded-[8px] border border-[var(--settings-border-strong)] bg-black/40 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeWallpaperSrc}
                    alt="Active wallpaper preview"
                    className={`h-full w-full transition-all duration-300 ${
                      settings.wallpaperFit === "contain"
                        ? "object-contain"
                        : settings.wallpaperFit === "center"
                          ? "object-none"
                          : "object-cover"
                    }`}
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: `rgba(0,0,0,${(100 - settings.brightness) / 100})`,
                    }}
                  />
                  <div className="win11-settings-window absolute bottom-8 right-6 h-16 w-28 rounded-[6px] p-2">
                    <div className="h-1.5 w-10 rounded-full bg-[var(--os-accent)]" />
                    <div className="mt-2 h-1 w-16 rounded-full bg-[var(--settings-text-muted)]/40" />
                    <div className="mt-1 h-1 w-12 rounded-full bg-[var(--settings-text-muted)]/30" />
                  </div>
                  <div
                    className={`win11-taskbar absolute bottom-0 left-0 right-0 flex h-5 items-center px-2 ${
                      settings.taskbarAlignment === "center"
                        ? "justify-center"
                        : "justify-start"
                    }`}
                  >
                    <div className="flex gap-1">
                      <span className="h-2 w-2 rounded-[2px] bg-[#60cdff]" />
                      <span className="h-2 w-2 rounded-[2px] bg-[#f5b82e]" />
                      <span className="h-2 w-2 rounded-[2px] bg-[#cbd5e1]" />
                    </div>
                  </div>
                </div>

                {/* Clickable Wallpaper Carousel Dots */}
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  {WALLPAPERS.map((wp, idx) => {
                    const active =
                      !settings.customWallpaperDataUrl &&
                      idx === currentWallpaperIdx;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        aria-label={`Switch wallpaper to ${wp.name}`}
                        title={wp.name}
                        onClick={() => {
                          setUploadNotice(null);
                          setWallpaperId(wp.id);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          active
                            ? "w-5 bg-[var(--os-accent)]"
                            : "w-1.5 bg-[var(--settings-text-muted)]/45 hover:bg-[var(--settings-text-muted)]"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Background Picker — Balanced 3x2 grid for all 6 wallpapers */}
              <div className="settings-card rounded-[8px] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[13px] font-semibold">Background</h2>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Choose a built-in wallpaper or upload your own photo
                    </p>
                  </div>

                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3 py-1.5 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
                    >
                      Browse photos
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {WALLPAPERS.map((wp) => {
                    const isActive =
                      !settings.customWallpaperDataUrl &&
                      settings.wallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => {
                          setUploadNotice(null);
                          setWallpaperId(wp.id);
                        }}
                        title={wp.name}
                        className={`group overflow-hidden rounded-[6px] border-2 text-left transition-all ${
                          isActive
                            ? "border-[var(--os-accent)] shadow-[0_0_0_2px_var(--os-accent-soft)]"
                            : "border-transparent hover:border-[var(--settings-border-strong)]"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={wp.src}
                          alt={wp.name}
                          className="aspect-video w-full object-cover"
                        />
                        <span className="block truncate bg-[var(--settings-nav-hover)] px-2 py-1 text-[11px] text-[var(--settings-text-muted)] group-hover:text-[var(--settings-text)]">
                          {wp.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {uploadNotice && (
                  <p className="mt-2.5 text-[11px] text-[var(--settings-text-muted)]">
                    {uploadNotice}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--settings-border)] pt-3 text-[12px]">
                  <span className="text-[var(--settings-text-muted)]">
                    Choose a fit for your desktop image
                  </span>
                  <FluentSelect<WallpaperFit>
                    value={settings.wallpaperFit}
                    onChange={(val) => updateSettings({ wallpaperFit: val })}
                    ariaLabel="Choose wallpaper fit"
                    size="sm"
                    className="min-w-[116px]"
                    options={[
                      { value: "cover", label: "Fill" },
                      { value: "contain", label: "Fit" },
                      { value: "center", label: "Center" },
                    ]}
                  />
                </div>
              </div>

              {/* Colors & Mode */}
              <div className="settings-card rounded-[8px] p-4">
                <h2 className="mb-3 text-[13px] font-semibold">
                  Colors & Mode
                </h2>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`flex items-center gap-3 rounded-[7px] border p-2.5 text-left transition-colors ${
                      settings.theme === "dark"
                        ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)]"
                        : "border-[var(--settings-border)] bg-[var(--settings-card)] hover:bg-[var(--settings-card-hover)]"
                    }`}
                  >
                    <span className="relative h-9 w-14 shrink-0 overflow-hidden rounded-[4px] border border-white/15 bg-[#1b1f2a]">
                      <span className="absolute bottom-1.5 right-1.5 h-4 w-7 rounded-[2px] bg-[#2f3545]" />
                      <span className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#0f131b]" />
                    </span>
                    <span className="text-[12px] font-medium">Dark</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`flex items-center gap-3 rounded-[7px] border p-2.5 text-left transition-colors ${
                      settings.theme === "light"
                        ? "border-[var(--os-accent)] bg-[var(--os-accent-soft)]"
                        : "border-[var(--settings-border)] bg-[var(--settings-card)] hover:bg-[var(--settings-card-hover)]"
                    }`}
                  >
                    <span className="relative h-9 w-14 shrink-0 overflow-hidden rounded-[4px] border border-black/15 bg-[#dbeafe]">
                      <span className="absolute bottom-1.5 right-1.5 h-4 w-7 rounded-[2px] bg-white shadow-sm" />
                      <span className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#e2e8f0]" />
                    </span>
                    <span className="text-[12px] font-medium">Light</span>
                  </button>
                </div>

                <div className="my-3 h-px bg-[var(--settings-border)]" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-medium">
                      Auto-switch Bloom wallpaper
                    </p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Flip between Bloom Dark and Bloom Light when changing mode
                    </p>
                  </div>
                  <FluentToggle
                    checked={settings.autoSwitchWallpaperOnTheme}
                    onChange={(val) =>
                      updateSettings({ autoSwitchWallpaperOnTheme: val })
                    }
                    label="Auto-switch Bloom wallpaper"
                  />
                </div>

                <div className="my-3 h-px bg-[var(--settings-border)]" />

                <div>
                  <p className="mb-2 text-[12.5px] font-medium">Accent color</p>
                  <div className="flex flex-wrap gap-2">
                    {accentIds.map((id) => {
                      const preset = ACCENT_PRESETS[id];
                      const selected = settings.accentColor === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          title={preset.label}
                          aria-label={preset.label}
                          onClick={() => updateSettings({ accentColor: id })}
                          style={{ backgroundColor: preset.accent }}
                          className={`flex h-8 w-8 items-center justify-center rounded-[6px] border-2 transition-transform hover:scale-105 ${
                            selected
                              ? "border-[var(--settings-text)] shadow-md"
                              : "border-transparent"
                          }`}
                        >
                          {selected && (
                            <svg
                              viewBox="0 0 16 16"
                              className="h-3.5 w-3.5 stroke-white"
                              strokeWidth="2.2"
                              fill="none"
                              aria-hidden="true"
                            >
                              <polyline points="3 8.5 6.5 12 13 4.5" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="my-3 h-px bg-[var(--settings-border)]" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-medium">
                      Transparency effects
                    </p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Toggle translucent Mica and Acrylic blur
                    </p>
                  </div>
                  <FluentToggle
                    checked={settings.transparencyEnabled}
                    onChange={(val) =>
                      updateSettings({ transparencyEnabled: val })
                    }
                    label="Transparency effects"
                  />
                </div>
              </div>

              {/* Taskbar & Desktop Icons */}
              <div className="settings-card rounded-[8px] p-4">
                <h2 className="mb-3 text-[13px] font-semibold">
                  Taskbar & Desktop Icons
                </h2>

                <div className="space-y-3 text-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[var(--settings-text-muted)]">
                      Taskbar alignment
                    </span>
                    <FluentSelect<TaskbarAlignment>
                      value={settings.taskbarAlignment}
                      onChange={(val) =>
                        updateSettings({ taskbarAlignment: val })
                      }
                      ariaLabel="Taskbar alignment"
                      size="sm"
                      className="min-w-[128px]"
                      options={[
                        { value: "center", label: "Center" },
                        { value: "left", label: "Left" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[var(--settings-text-muted)]">
                      Search on taskbar
                    </span>
                    <FluentSelect<SearchBarMode>
                      value={settings.searchBarMode}
                      onChange={(val) => updateSettings({ searchBarMode: val })}
                      ariaLabel="Search on taskbar"
                      size="sm"
                      className="min-w-[152px]"
                      options={[
                        { value: "pill", label: "Search box" },
                        { value: "icon", label: "Search icon only" },
                        { value: "hidden", label: "Hide" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[var(--settings-text-muted)]">
                      Desktop icon size
                    </span>
                    <FluentSelect<DesktopIconSize>
                      value={settings.desktopIconSize}
                      onChange={(val) =>
                        updateSettings({ desktopIconSize: val })
                      }
                      ariaLabel="Desktop icon size"
                      size="sm"
                      className="min-w-[128px]"
                      options={[
                        { value: "small", label: "Small" },
                        { value: "medium", label: "Medium" },
                        { value: "large", label: "Large" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--settings-border)] pt-3">
                    <span className="text-[var(--settings-text-muted)]">
                      Desktop icon grid & taskbar order
                    </span>
                    <button
                      type="button"
                      onClick={resetDesktopLayout}
                      className="rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3 py-1 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
                    >
                      Reset icon layout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* APPS                                                      */}
          {/* ========================================================= */}
          {section === "apps" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                Apps
              </h1>
              <div className="space-y-2">
                {OS_APPS.map((app) => (
                  <div
                    key={app.id}
                    className="settings-card settings-card-interactive flex items-center justify-between gap-3 rounded-[8px] p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AppIcon id={app.id} className="h-8 w-8 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold">{app.name}</p>
                        <p className="truncate text-[11px] text-[var(--settings-text-muted)]">
                          {app.description}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openApp(app.id)}
                      className="shrink-0 rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3 py-1.5 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
                    >
                      Launch
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* ACCOUNTS                                                  */}
          {/* ========================================================= */}
          {section === "accounts" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                Accounts
              </h1>

              <div className="settings-card flex flex-wrap items-center justify-between gap-4 rounded-[8px] p-5">
                <div className="flex items-center gap-4">
                  <UserAvatar size={64} />
                  <div className="min-w-0">
                    <h2 className="text-[18px] font-semibold">
                      {PORTFOLIO_PROFILE.name}
                    </h2>
                    <p className="truncate text-[12px] text-[var(--settings-text-muted)]">
                      {PORTFOLIO_PROFILE.email}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--settings-text-muted)]">
                      {PORTFOLIO_PROFILE.institution}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openApp("about")}
                  className="fluent-btn-primary rounded-[5px] px-3.5 py-1.5 text-[12px] font-medium"
                >
                  Open About Me
                </button>
              </div>

              <div className="settings-card overflow-hidden rounded-[8px]">
                <div className="px-4 py-3">
                  <h3 className="text-[13px] font-semibold">Linked profiles</h3>
                  <p className="text-[11px] text-[var(--settings-text-muted)]">
                    Public developer links from your portfolio profile
                  </p>
                </div>
                <div className="divide-y divide-[var(--settings-border)]">
                  {SOCIALS.map((social) => (
                    <SmartLink
                      key={social.id}
                      href={social.url}
                      browserTitle={`${social.social} — ${social.username}`}
                      className="flex items-center justify-between px-4 py-2.5 text-[12px] transition-colors hover:bg-[var(--settings-nav-hover)]"
                    >
                      <span className="font-medium">{social.social}</span>
                      <span className="text-[11px] text-[var(--settings-text-muted)]">
                        {social.label} ↗
                      </span>
                    </SmartLink>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TIME & LANGUAGE                                           */}
          {/* ========================================================= */}
          {section === "time" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                Time & language
              </h1>

              <div className="settings-card rounded-[8px] p-4">
                <p className="text-[11px] text-[var(--settings-text-muted)]">
                  Current time (IST)
                </p>
                <p
                  className="mt-1 font-mono text-[28px] font-semibold tabular-nums tracking-tight"
                  suppressHydrationWarning
                >
                  {nowClock}
                </p>
                <p className="mt-1 text-[12px] text-[var(--settings-text-muted)]">
                  Timezone: (UTC+05:30) Asia/Kolkata · Locale: en-IN
                </p>
              </div>

              <div className="settings-card divide-y divide-[var(--settings-border)] rounded-[8px]">
                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="text-[12.5px] font-medium">
                      Use 24-hour clock
                    </p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Updates taskbar and mobile status bar clocks immediately
                    </p>
                  </div>
                  <FluentToggle
                    checked={settings.clockFormat === "24h"}
                    onChange={(checked) =>
                      updateSettings({ clockFormat: checked ? "24h" : "12h" })
                    }
                    label="Use 24-hour clock"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-[12px]">
                  <span className="text-[var(--settings-text-muted)]">
                    Clock display format
                  </span>
                  <FluentSelect<ClockFormat>
                    value={settings.clockFormat}
                    onChange={(val) => updateSettings({ clockFormat: val })}
                    ariaLabel="Clock display format"
                    size="sm"
                    className="min-w-[144px]"
                    options={[
                      { value: "12h", label: "12-hour (AM/PM)" },
                      { value: "24h", label: "24-hour" },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* ACCESSIBILITY                                             */}
          {/* ========================================================= */}
          {section === "accessibility" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                Accessibility
              </h1>
              <div className="settings-card divide-y divide-[var(--settings-border)] rounded-[8px]">
                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="text-[12.5px] font-medium">
                      Transparency effects
                    </p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Turn off to render solid opaque surfaces for higher contrast
                    </p>
                  </div>
                  <FluentToggle
                    checked={settings.transparencyEnabled}
                    onChange={(val) =>
                      updateSettings({ transparencyEnabled: val })
                    }
                    label="Transparency effects"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="text-[12.5px] font-medium">Reduced motion</p>
                    <p className="text-[11px] text-[var(--settings-text-muted)]">
                      Minimize window transitions and visual animations
                    </p>
                  </div>
                  <FluentToggle
                    checked={settings.reducedMotion}
                    onChange={(val) => updateSettings({ reducedMotion: val })}
                    label="Reduced motion"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* PRIVACY & SECURITY                                        */}
          {/* ========================================================= */}
          {section === "privacy" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                Privacy & security
              </h1>

              <div className="settings-card rounded-[8px] p-4">
                <h2 className="text-[13px] font-semibold">
                  Local-only browser data
                </h2>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--settings-text-muted)]">
                  {settings.osDisplayName} does not run third-party tracking
                  scripts or send your preferences to a server. Everything you
                  customize stays in your browser&apos;s localStorage.
                </p>

                <dl className="mt-4 divide-y divide-[var(--settings-border)] text-[12px]">
                  {[
                    ["Appearance & settings", storage.settings],
                    ["Desktop icon layout", storage.layout],
                    ["Taskbar icon order", storage.taskbar],
                    ["Adobe Acrobat tabs & recents", storage.reader],
                    ["Recent searches", storage.searches],
                  ].map(([label, size]) => (
                    <div
                      key={label as string}
                      className="flex items-center justify-between py-2"
                    >
                      <dt className="text-[var(--settings-text-muted)]">
                        {label}
                      </dt>
                      <dd className="font-mono text-[11px]">
                        {formatBytes(size as number)}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2.5 font-semibold">
                    <dt>Total stored</dt>
                    <dd className="font-mono text-[11px]">
                      {formatBytes(storage.total)} ({storagePctText} of 5 MB)
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={clearAllBrowserData}
                  className="mt-4 rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-3.5 py-1.5 text-[12px] font-medium hover:bg-[var(--settings-card-hover)]"
                >
                  Clear saved browser data
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* OS UPDATE                                                 */}
          {/* ========================================================= */}
          {section === "update" && (
            <div className="mx-auto flex max-w-[780px] flex-col gap-3.5">
              <h1 className="mb-1 text-[26px] font-semibold tracking-tight">
                OS Update
              </h1>

              <div className="settings-card flex flex-wrap items-center justify-between gap-4 rounded-[8px] p-5">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)]">
                    <SettingsNavIcon id="update" className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="text-[17px] font-semibold">
                      {updateStatus === "checking"
                        ? "Checking for updates..."
                        : "You're up to date"}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[var(--settings-text-muted)]">
                      {settings.osDisplayName} {PORTFOLIO_PROFILE.osBuild} · Last
                      checked: {lastCheckedLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={runUpdateCheck}
                  disabled={updateStatus === "checking"}
                  className="fluent-btn-primary rounded-[5px] px-4 py-1.5 text-[12px] font-medium disabled:opacity-60"
                >
                  {updateStatus === "checking"
                    ? "Checking..."
                    : "Check for updates"}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
