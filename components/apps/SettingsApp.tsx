"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  ACCENT_PRESETS,
  OS_APPS,
  PORTFOLIO_PROFILE,
  WALLPAPERS,
  type AccentColorId,
} from "@/lib/portfolioData";
import {
  SETTINGS_STORAGE_KEY,
  useSettings,
  type DesktopIconSize,
  type SearchBarMode,
  type TaskbarAlignment,
  type WallpaperFit,
} from "@/lib/settingsStore";
import {
  DESKTOP_LAYOUT_STORAGE_KEY,
  TASKBAR_ORDER_STORAGE_KEY,
  useWindowManager,
} from "@/lib/windowStore";
import { AppIcon } from "@/components/os/AppIcon";
import { FluentSelect } from "@/components/ui/FluentSelect";

type SettingsSection =
  | "system"
  | "personalization"
  | "apps"
  | "accessibility"
  | "reset";

const NAV_ITEMS: { id: SettingsSection; label: string; keywords: string }[] = [
  { id: "system", label: "System", keywords: "display brightness about storage specs" },
  {
    id: "personalization",
    label: "Personalization",
    keywords: "wallpaper background colors theme dark light accent taskbar search icons",
  },
  { id: "apps", label: "Apps", keywords: "installed launch explorer terminal github" },
  { id: "accessibility", label: "Accessibility", keywords: "transparency motion blur reduced" },
  { id: "reset", label: "Reset", keywords: "defaults restore clear localstorage" },
];

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative flex h-5 w-10 shrink-0 items-center rounded-full border transition-colors ${
        checked
          ? "border-transparent bg-[var(--os-accent)]"
          : "border-[var(--os-border-window)] bg-[var(--os-surface-input)]"
      }`}
    >
      <span
        className={`h-3.5 w-3.5 rounded-full transition-transform ${
          checked
            ? "translate-x-[22px] bg-white"
            : "translate-x-[3px] bg-[var(--os-text-secondary)]"
        }`}
      />
    </button>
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
  const { windows, openApp, resetDesktopLayout, pushRoute } =
    useWindowManager();

  const routeTop =
    windows.settings.routeStack[windows.settings.routeStack.length - 1] ?? "";
  const initialSection: SettingsSection = NAV_ITEMS.some(
    (item) => item.id === routeTop
  )
    ? (routeTop as SettingsSection)
    : "personalization";

  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [storageStats, setStorageStats] = useState<{
    settingsBytes: number;
    layoutBytes: number;
  }>({ settingsBytes: 0, layoutBytes: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (NAV_ITEMS.some((item) => item.id === routeTop)) {
      setSection(routeTop as SettingsSection);
    }
  }, [routeTop]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const s = window.localStorage.getItem(SETTINGS_STORAGE_KEY)?.length ?? 0;
      const d =
        window.localStorage.getItem(DESKTOP_LAYOUT_STORAGE_KEY)?.length ?? 0;
      const t =
        window.localStorage.getItem(TASKBAR_ORDER_STORAGE_KEY)?.length ?? 0;
      setStorageStats({ settingsBytes: s, layoutBytes: d + t });
    } catch {
      // Ignore storage errors
    }
  }, [settings, section]);

  const selectSection = (id: SettingsSection) => {
    setSection(id);
    pushRoute("settings", id);
  };

  const filteredNav = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [searchQuery]);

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
        `Applied "${file.name}" (${sizeMB.toFixed(1)} MB) for this session only (files over 2.2 MB aren't stored in localStorage).`
      );
    }
    e.target.value = "";
  };

  const accentIds = Object.keys(ACCENT_PRESETS) as AccentColorId[];

  return (
    <div className="flex h-full flex-col bg-[var(--os-surface-content)] text-[var(--os-text-primary)] md:flex-row">
      {/* Left Settings Navigation Rail */}
      <aside className="flex w-full shrink-0 flex-col gap-3 border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-3 md:w-[228px] md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#60cdff] to-[#0078d4] text-xs font-bold text-white">
            SP
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[var(--os-text-primary)]">
              {PORTFOLIO_PROFILE.name}
            </p>
            <p className="truncate text-[11px] text-[var(--os-text-muted)]">
              Local Account
            </p>
          </div>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Find a setting"
          aria-label="Find a setting"
          className="fluent-input h-8 w-full rounded-[6px] px-3 text-[12px]"
        />

        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {filteredNav.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                className={`relative flex shrink-0 items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-[12px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--os-hover-strong)] text-[var(--os-text-primary)]"
                    : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
                }`}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 hidden h-4 w-[3px] -translate-y-1/2 rounded-full bg-[var(--os-accent)] md:block"
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Content Pane */}
      <div className="min-w-0 flex-1 overflow-auto p-5 sm:p-6">
        {section === "system" && (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <h1 className="text-xl font-semibold">System</h1>

            {/* Display */}
            <div className="fluent-card rounded-[10px] p-4">
              <h2 className="mb-3 text-[13px] font-semibold">Display</h2>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-medium">Brightness</p>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
                    Adjust desktop overlay dimming ({settings.brightness}%)
                  </p>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={settings.brightness}
                  onChange={(e) =>
                    updateSettings({ brightness: Number(e.target.value) })
                  }
                  aria-label="Brightness"
                  className="h-1.5 w-40 cursor-pointer accent-[var(--os-accent)]"
                />
              </div>

              <div className="my-3 h-px bg-[var(--os-border-subtle)]" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-medium">
                    Transparency effects
                  </p>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
                    Enable Mica and Acrylic blur on windows and taskbar
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.transparencyEnabled}
                  onChange={(val) =>
                    updateSettings({ transparencyEnabled: val })
                  }
                  label="Transparency effects"
                />
              </div>
            </div>

            {/* About */}
            <div className="fluent-card rounded-[10px] p-4">
              <h2 className="mb-3 text-[13px] font-semibold">About</h2>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-[12px] sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-[var(--os-text-muted)]">
                    Owner
                  </dt>
                  <dd className="font-medium">{PORTFOLIO_PROFILE.name}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[var(--os-text-muted)]">
                    OS Edition
                  </dt>
                  <dd className="font-medium">
                    {PORTFOLIO_PROFILE.osName} {PORTFOLIO_PROFILE.osBuild}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[var(--os-text-muted)]">
                    Degree
                  </dt>
                  <dd className="font-medium">{PORTFOLIO_PROFILE.education}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[var(--os-text-muted)]">
                    Institution
                  </dt>
                  <dd className="font-medium">
                    BPPIMT, {PORTFOLIO_PROFILE.university} ({PORTFOLIO_PROFILE.duration})
                  </dd>
                </div>
              </dl>
            </div>

            {/* Storage */}
            <div className="fluent-card rounded-[10px] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[13px] font-semibold">Storage</h2>
                  <p className="mt-0.5 text-[11px] text-[var(--os-text-muted)]">
                    Settings: {(storageStats.settingsBytes / 1024).toFixed(2)} KB · Layout: {(storageStats.layoutBytes / 1024).toFixed(2)} KB saved in localStorage
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetSettings();
                    resetDesktopLayout();
                  }}
                  className="fluent-btn-secondary rounded-[6px] px-3 py-1.5 text-[11px] font-medium"
                >
                  Reset saved data
                </button>
              </div>
            </div>
          </div>
        )}

        {section === "personalization" && (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <h1 className="text-xl font-semibold">Personalization</h1>

            {/* Live Mini Desktop Preview */}
            <div className="relative h-36 w-full overflow-hidden rounded-[10px] border border-[var(--os-border-window)] bg-[var(--bg-obsidian)] shadow-inner">
              <img
                src={activeWallpaperSrc}
                alt="Active wallpaper preview"
                className={`h-full w-full ${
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
              <div
                className="win11-mica-window absolute bottom-7 right-6 h-16 w-28 rounded-[6px] p-2 text-[9px]"
              >
                <div className="h-1.5 w-10 rounded-full bg-[var(--os-accent)]" />
                <div className="mt-2 h-1 w-16 rounded-full bg-[var(--os-text-muted)]/40" />
                <div className="mt-1 h-1 w-12 rounded-full bg-[var(--os-text-muted)]/30" />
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

            {/* Background Picker */}
            <div className="fluent-card rounded-[10px] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[13px] font-semibold">Background</h2>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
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
                    className="fluent-btn-secondary rounded-[6px] px-3 py-1.5 text-[11px] font-medium"
                  >
                    Browse photos
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
                      className={`group overflow-hidden rounded-[6px] border-2 transition-all ${
                        isActive
                          ? "border-[var(--os-accent)] shadow-[0_0_0_2px_var(--os-accent-soft)]"
                          : "border-transparent hover:border-[var(--os-border-window)]"
                      }`}
                    >
                      <img
                        src={wp.src}
                        alt={wp.name}
                        className="aspect-video w-full object-cover"
                      />
                      <span className="block truncate bg-[var(--os-surface-sidebar)] px-1.5 py-1 text-[10px] text-[var(--os-text-secondary)]">
                        {wp.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {uploadNotice && (
                <p className="mt-2.5 text-[11px] text-[var(--os-text-secondary)]">
                  {uploadNotice}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--os-border-subtle)] pt-3 text-[12px]">
                <span className="text-[var(--os-text-secondary)]">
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

            {/* Colors & Theme */}
            <div className="fluent-card rounded-[10px] p-4">
              <h2 className="mb-3 text-[13px] font-semibold">Colors & Mode</h2>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[12px] text-[var(--os-text-secondary)]">
                  Choose your mode
                </span>
                <div className="inline-flex rounded-[6px] border border-[var(--os-border)] bg-[var(--os-surface-input)] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`rounded-[5px] px-3 py-1 font-medium transition-colors ${
                      settings.theme === "dark"
                        ? "bg-[var(--os-accent)] text-white"
                        : "text-[var(--os-text-secondary)] hover:text-[var(--os-text-primary)]"
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`rounded-[5px] px-3 py-1 font-medium transition-colors ${
                      settings.theme === "light"
                        ? "bg-[var(--os-accent)] text-white"
                        : "text-[var(--os-text-secondary)] hover:text-[var(--os-text-primary)]"
                    }`}
                  >
                    Light
                  </button>
                </div>
              </div>

              <div className="my-3 h-px bg-[var(--os-border-subtle)]" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] font-medium">
                    Auto-switch Bloom wallpaper
                  </p>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
                    Flip between Bloom Dark and Bloom Light when changing mode
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.autoSwitchWallpaperOnTheme}
                  onChange={(val) =>
                    updateSettings({ autoSwitchWallpaperOnTheme: val })
                  }
                  label="Auto-switch Bloom wallpaper"
                />
              </div>

              <div className="my-3 h-px bg-[var(--os-border-subtle)]" />

              <div>
                <p className="mb-2 text-[12px] font-medium">Accent color</p>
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
                            ? "border-[var(--os-text-primary)] shadow-md"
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

              <div className="my-3 h-px bg-[var(--os-border-subtle)]" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] font-medium">
                    Transparency effects
                  </p>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
                    Toggle translucent Mica and Acrylic blur
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.transparencyEnabled}
                  onChange={(val) =>
                    updateSettings({ transparencyEnabled: val })
                  }
                  label="Transparency effects"
                />
              </div>
            </div>

            {/* Taskbar & Desktop Icons */}
            <div className="fluent-card rounded-[10px] p-4">
              <h2 className="mb-3 text-[13px] font-semibold">
                Taskbar & Desktop Icons
              </h2>

              <div className="space-y-3 text-[12px]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[var(--os-text-secondary)]">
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
                  <span className="text-[var(--os-text-secondary)]">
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
                  <span className="text-[var(--os-text-secondary)]">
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--os-border-subtle)] pt-3">
                  <span className="text-[var(--os-text-secondary)]">
                    Desktop icon grid & taskbar order
                  </span>
                  <button
                    type="button"
                    onClick={resetDesktopLayout}
                    className="fluent-btn-secondary rounded-[6px] px-3 py-1 text-[11px] font-medium"
                  >
                    Reset icon layout
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {section === "apps" && (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <h1 className="text-xl font-semibold">Installed Apps</h1>
            <div className="space-y-2">
              {OS_APPS.map((app) => (
                <div
                  key={app.id}
                  className="fluent-card flex items-center justify-between gap-3 rounded-[10px] p-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <AppIcon id={app.id} className="h-8 w-8 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold">{app.name}</p>
                      <p className="truncate text-[11px] text-[var(--os-text-muted)]">
                        {app.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openApp(app.id)}
                    className="fluent-btn-secondary shrink-0 rounded-[6px] px-3 py-1.5 text-[11px] font-medium"
                  >
                    Launch
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === "accessibility" && (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <h1 className="text-xl font-semibold">Accessibility</h1>
            <div className="fluent-card space-y-4 rounded-[10px] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-medium">
                    Transparency effects
                  </p>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
                    Turn off to render solid opaque surfaces for higher contrast
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.transparencyEnabled}
                  onChange={(val) =>
                    updateSettings({ transparencyEnabled: val })
                  }
                  label="Transparency effects"
                />
              </div>

              <div className="h-px bg-[var(--os-border-subtle)]" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-medium">Reduced motion</p>
                  <p className="text-[11px] text-[var(--os-text-muted)]">
                    Minimize window transitions and visual animations
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.reducedMotion}
                  onChange={(val) => updateSettings({ reducedMotion: val })}
                  label="Reduced motion"
                />
              </div>
            </div>
          </div>
        )}

        {section === "reset" && (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <h1 className="text-xl font-semibold">Reset & Restore Defaults</h1>
            <div className="fluent-card rounded-[10px] p-5">
              <p className="text-[13px] font-medium">
                Restore default SayantanOS appearance & layout
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[var(--os-text-secondary)]">
                Clears saved wallpaper, theme mode, accent color, brightness,
                transparency, taskbar alignment, icon size, taskbar order, and
                desktop icon positions from localStorage.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetSettings();
                  resetDesktopLayout();
                }}
                className="fluent-btn-primary mt-4 rounded-[6px] px-4 py-2 text-xs font-semibold"
              >
                Restore all defaults
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
