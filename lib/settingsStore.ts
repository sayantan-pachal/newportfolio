"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ACCENT_PRESETS, type AccentColorId } from "./portfolioData";
import {
  DEFAULT_DARK_WALLPAPER_ID,
  DEFAULT_LIGHT_WALLPAPER_ID,
  WALLPAPERS,
} from "./wallpapers";

export type ThemeMode = "dark" | "light";
export type WallpaperFit = "cover" | "contain" | "center";
export type TaskbarAlignment = "center" | "left";
export type SearchBarMode = "pill" | "icon" | "hidden";
export type DesktopIconSize = "small" | "medium" | "large";
export type ClockFormat = "12h" | "24h";

export interface OSSettings {
  theme: ThemeMode;
  wallpaperId: string;
  customWallpaperDataUrl: string | null;
  wallpaperFit: WallpaperFit;
  accentColor: AccentColorId;
  transparencyEnabled: boolean;
  taskbarAlignment: TaskbarAlignment;
  searchBarMode: SearchBarMode;
  desktopIconSize: DesktopIconSize;
  brightness: number;
  nightLightEnabled: boolean;
  autoSwitchWallpaperOnTheme: boolean;
  reducedMotion: boolean;
  clockFormat: ClockFormat;
  osDisplayName: string;
}

export interface SettingsContextValue {
  settings: OSSettings;
  sessionWallpaperUrl: string | null;
  activeWallpaperSrc: string;
  updateSettings: (partial: Partial<OSSettings>) => void;
  setTheme: (theme: ThemeMode) => void;
  setWallpaperId: (wallpaperId: string) => void;
  setCustomWallpaper: (
    dataUrl: string | null,
    sessionUrl?: string | null
  ) => void;
  resetSettings: () => void;
}

export const SETTINGS_STORAGE_KEY = "sayantanos_settings_v1";

export const DEFAULT_SETTINGS: OSSettings = {
  theme: "dark",
  wallpaperId: DEFAULT_DARK_WALLPAPER_ID,
  customWallpaperDataUrl: null,
  wallpaperFit: "cover",
  accentColor: "blue",
  transparencyEnabled: true,
  taskbarAlignment: "center",
  searchBarMode: "pill",
  desktopIconSize: "medium",
  brightness: 100,
  nightLightEnabled: false,
  autoSwitchWallpaperOnTheme: true,
  reducedMotion: false,
  clockFormat: "12h",
  osDisplayName: "SayantanOS",
};

const VALID_CLOCK_FORMATS = new Set<ClockFormat>(["12h", "24h"]);

const VALID_THEMES = new Set<ThemeMode>(["dark", "light"]);
const VALID_FITS = new Set<WallpaperFit>(["cover", "contain", "center"]);
const VALID_ALIGNMENTS = new Set<TaskbarAlignment>(["center", "left"]);
const VALID_SEARCH_MODES = new Set<SearchBarMode>(["pill", "icon", "hidden"]);
const VALID_ICON_SIZES = new Set<DesktopIconSize>(["small", "medium", "large"]);
const VALID_WALLPAPERS = new Set(WALLPAPERS.map((w) => w.id));

function sanitizeSettings(raw: unknown): OSSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SETTINGS };
  const input = raw as Record<string, unknown>;

  const theme =
    typeof input.theme === "string" && VALID_THEMES.has(input.theme as ThemeMode)
      ? (input.theme as ThemeMode)
      : DEFAULT_SETTINGS.theme;

  const wallpaperId =
    typeof input.wallpaperId === "string" &&
    VALID_WALLPAPERS.has(input.wallpaperId)
      ? input.wallpaperId
      : DEFAULT_SETTINGS.wallpaperId;

  const customWallpaperDataUrl =
    typeof input.customWallpaperDataUrl === "string" &&
    input.customWallpaperDataUrl.startsWith("data:image/")
      ? input.customWallpaperDataUrl
      : null;

  const wallpaperFit =
    typeof input.wallpaperFit === "string" &&
    VALID_FITS.has(input.wallpaperFit as WallpaperFit)
      ? (input.wallpaperFit as WallpaperFit)
      : DEFAULT_SETTINGS.wallpaperFit;

  const accentColor =
    typeof input.accentColor === "string" && input.accentColor in ACCENT_PRESETS
      ? (input.accentColor as AccentColorId)
      : DEFAULT_SETTINGS.accentColor;

  const taskbarAlignment =
    typeof input.taskbarAlignment === "string" &&
    VALID_ALIGNMENTS.has(input.taskbarAlignment as TaskbarAlignment)
      ? (input.taskbarAlignment as TaskbarAlignment)
      : DEFAULT_SETTINGS.taskbarAlignment;

  const searchBarMode =
    typeof input.searchBarMode === "string" &&
    VALID_SEARCH_MODES.has(input.searchBarMode as SearchBarMode)
      ? (input.searchBarMode as SearchBarMode)
      : DEFAULT_SETTINGS.searchBarMode;

  const desktopIconSize =
    typeof input.desktopIconSize === "string" &&
    VALID_ICON_SIZES.has(input.desktopIconSize as DesktopIconSize)
      ? (input.desktopIconSize as DesktopIconSize)
      : DEFAULT_SETTINGS.desktopIconSize;

  const brightness =
    typeof input.brightness === "number" && Number.isFinite(input.brightness)
      ? Math.min(100, Math.max(50, Math.round(input.brightness)))
      : DEFAULT_SETTINGS.brightness;

  return {
    theme,
    wallpaperId,
    customWallpaperDataUrl,
    wallpaperFit,
    accentColor,
    transparencyEnabled:
      typeof input.transparencyEnabled === "boolean"
        ? input.transparencyEnabled
        : DEFAULT_SETTINGS.transparencyEnabled,
    taskbarAlignment,
    searchBarMode,
    desktopIconSize,
    brightness,
    nightLightEnabled:
      typeof input.nightLightEnabled === "boolean"
        ? input.nightLightEnabled
        : DEFAULT_SETTINGS.nightLightEnabled,
    autoSwitchWallpaperOnTheme:
      typeof input.autoSwitchWallpaperOnTheme === "boolean"
        ? input.autoSwitchWallpaperOnTheme
        : DEFAULT_SETTINGS.autoSwitchWallpaperOnTheme,
    reducedMotion:
      typeof input.reducedMotion === "boolean"
        ? input.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
    clockFormat:
      typeof input.clockFormat === "string" &&
      VALID_CLOCK_FORMATS.has(input.clockFormat as ClockFormat)
        ? (input.clockFormat as ClockFormat)
        : DEFAULT_SETTINGS.clockFormat,
    osDisplayName:
      typeof input.osDisplayName === "string" && input.osDisplayName.trim()
        ? input.osDisplayName.trim().slice(0, 32)
        : DEFAULT_SETTINGS.osDisplayName,
  };
}

function applySettingsToDom(settings: OSSettings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const preset = ACCENT_PRESETS[settings.accentColor];

  root.setAttribute("data-theme", settings.theme);
  root.setAttribute(
    "data-transparency",
    settings.transparencyEnabled ? "on" : "off"
  );
  root.setAttribute("data-motion", settings.reducedMotion ? "reduce" : "full");
  root.classList.toggle("dark", settings.theme === "dark");

  root.style.setProperty("--os-accent", preset.accent);
  root.style.setProperty("--os-accent-hover", preset.hover);
  root.style.setProperty(
    "--os-accent-soft",
    settings.theme === "dark" ? preset.softDark : preset.softLight
  );
  root.style.setProperty("--os-accent-ring", preset.ring);
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<OSSettings>(() => ({
    ...DEFAULT_SETTINGS,
  }));
  const [sessionWallpaperUrl, setSessionWallpaperUrl] = useState<string | null>(
    null
  );
  const hasHydratedRef = useRef(false);
  const skipPersistRef = useRef(false);

  // Hydrate persisted settings safely after mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizeSettings(JSON.parse(raw));
        setSettings(parsed);
        applySettingsToDom(parsed);
      } else {
        applySettingsToDom(DEFAULT_SETTINGS);
      }
    } catch {
      applySettingsToDom(DEFAULT_SETTINGS);
    }
    hasHydratedRef.current = true;
  }, []);

  // Apply CSS custom properties & persist to localStorage
  useEffect(() => {
    applySettingsToDom(settings);
    if (typeof window === "undefined" || !hasHydratedRef.current) return;
    if (skipPersistRef.current) {
      skipPersistRef.current = false;
      return;
    }
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );
    } catch {
      // Ignore quota errors (e.g., if a very large custom image was set)
    }
  }, [settings]);

  // Clean up object URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (sessionWallpaperUrl && sessionWallpaperUrl.startsWith("blob:")) {
        URL.revokeObjectURL(sessionWallpaperUrl);
      }
    };
  }, [sessionWallpaperUrl]);

  const updateSettings = useCallback((partial: Partial<OSSettings>) => {
    setSettings((prev) => sanitizeSettings({ ...prev, ...partial }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setSettings((prev) => {
      const shouldFlipWallpaper =
        prev.autoSwitchWallpaperOnTheme &&
        !prev.customWallpaperDataUrl &&
        (prev.wallpaperId === DEFAULT_DARK_WALLPAPER_ID ||
          prev.wallpaperId === DEFAULT_LIGHT_WALLPAPER_ID);
      return {
        ...prev,
        theme,
        wallpaperId: shouldFlipWallpaper
          ? theme === "dark"
            ? DEFAULT_DARK_WALLPAPER_ID
            : DEFAULT_LIGHT_WALLPAPER_ID
          : prev.wallpaperId,
      };
    });
  }, []);

  const setWallpaperId = useCallback((wallpaperId: string) => {
    setSessionWallpaperUrl((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return null;
    });
    setSettings((prev) => ({
      ...prev,
      wallpaperId: VALID_WALLPAPERS.has(wallpaperId)
        ? wallpaperId
        : DEFAULT_SETTINGS.wallpaperId,
      customWallpaperDataUrl: null,
    }));
  }, []);

  const setCustomWallpaper = useCallback(
    (dataUrl: string | null, sessionUrl: string | null = null) => {
      setSessionWallpaperUrl((prev) => {
        if (prev && prev.startsWith("blob:") && prev !== sessionUrl) {
          URL.revokeObjectURL(prev);
        }
        return sessionUrl;
      });
      setSettings((prev) => ({
        ...prev,
        customWallpaperDataUrl: dataUrl,
      }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    skipPersistRef.current = true;
    setSessionWallpaperUrl((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return null;
    });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const activeWallpaperSrc = useMemo(() => {
    if (sessionWallpaperUrl) return sessionWallpaperUrl;
    if (settings.customWallpaperDataUrl) return settings.customWallpaperDataUrl;
    return (
      WALLPAPERS.find((w) => w.id === settings.wallpaperId)?.src ??
      WALLPAPERS[0].src
    );
  }, [
    sessionWallpaperUrl,
    settings.customWallpaperDataUrl,
    settings.wallpaperId,
  ]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      sessionWallpaperUrl,
      activeWallpaperSrc,
      updateSettings,
      setTheme,
      setWallpaperId,
      setCustomWallpaper,
      resetSettings,
    }),
    [
      settings,
      sessionWallpaperUrl,
      activeWallpaperSrc,
      updateSettings,
      setTheme,
      setWallpaperId,
      setCustomWallpaper,
      resetSettings,
    ]
  );

  return createElement(SettingsContext.Provider, { value }, children);
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return ctx;
}
