"use client";

import { useEffect, useState } from "react";
import { useMedia } from "@/lib/mediaStore";
import { useSettings } from "@/lib/settingsStore";
import { useWindowManager } from "@/lib/windowStore";
import { FluentSlider } from "@/components/ui/FluentSlider";
import { AppIcon } from "./AppIcon";

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener: (type: "levelchange" | "chargingchange", fn: () => void) => void;
  removeEventListener: (type: "levelchange" | "chargingchange", fn: () => void) => void;
}

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>;
};

function ChevronRight({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`${className} fill-none stroke-current`}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3.5 10.5 8 6 12.5" />
    </svg>
  );
}

/**
 * Authentic Windows 11 24H2 Quick Settings flyout:
 * - Dense Acrylic surface preventing watermark bleed
 * - Optional stacked Now Playing media card above the main panel
 * - Balanced 3×2 monochrome Fluent toggle grid with split-tile chevrons
 * - Icon-led Brightness & Volume sliders using the Windows 11 ring+dot thumb
 * - Recessed footer bar with green battery fill + compact outline gear icon
 */
export function QuickSettings() {
  const { settings, setTheme, updateSettings } = useSettings();
  const {
    currentTrack,
    isPlaying: isMusicPlaying,
    volume,
    isMuted,
    setVolume,
    toggleMute,
    togglePlayPause: toggleMusicPlayPause,
    nextTrack: nextMusicTrack,
    prevTrack: prevMusicTrack,
  } = useMedia();
  const { openApp, closeShellPanels } = useWindowManager();

  const [battery, setBattery] = useState<{ level: number; charging: boolean }>({
    level: 100,
    charging: true,
  });

  useEffect(() => {
    const nav = navigator as NavigatorWithBattery;
    if (typeof nav.getBattery !== "function") return;
    let active = true;
    let mgr: BatteryManagerLike | null = null;
    const sync = () => {
      if (!active || !mgr) return;
      setBattery({
        level: Math.min(100, Math.max(0, Math.round(mgr.level * 100))),
        charging: Boolean(mgr.charging),
      });
    };

    nav
      .getBattery()
      .then((b) => {
        if (!active) return;
        mgr = b;
        sync();
        b.addEventListener("levelchange", sync);
        b.addEventListener("chargingchange", sync);
      })
      .catch(() => {
        // Fallback quietly to 100% charging
      });

    return () => {
      active = false;
      if (mgr) {
        mgr.removeEventListener("levelchange", sync);
        mgr.removeEventListener("chargingchange", sync);
      }
    };
  }, []);

  const isDark = settings.theme === "dark";
  const sliderAccent = isDark ? "#4cc2ff" : "#005fb8";

  const surfaceClass = settings.transparencyEnabled
    ? "bg-[rgba(243,243,245,0.92)] border-black/[0.08] backdrop-blur-[36px] backdrop-saturate-[140%] dark:bg-[rgba(36,36,38,0.92)] dark:border-white/[0.10]"
    : "bg-[#f3f3f5] border-black/[0.10] dark:bg-[#242426] dark:border-white/[0.10]";

  const tileActive =
    "border-transparent bg-[#005fb8] text-white hover:bg-[#0069cc] dark:bg-[#4cc2ff] dark:text-[#0c1118] dark:hover:bg-[#5ec9ff]";
  const tileInactive =
    "border border-black/[0.06] bg-black/[0.04] text-[#1a1a1a] hover:bg-black/[0.08] dark:border-white/[0.06] dark:bg-white/[0.06] dark:text-[#f3f3f5] dark:hover:bg-white/[0.10]";

  const splitDividerActive = "border-l border-white/25 dark:border-black/15";
  const splitDividerInactive = "border-l border-black/10 dark:border-white/10";

  const batteryFillWidth = Math.max(1.5, (battery.level / 100) * 14.5);

  return (
    <div
      role="dialog"
      aria-label="Quick Settings"
      className="fixed bottom-[56px] right-3 z-[70] flex w-[min(360px,calc(100vw-24px))] flex-col"
    >
      {/* Optional Stacked Now Playing Card (separate matching Acrylic card above main panel) */}
      {currentTrack && (
        <div
          className={`mb-2.5 flex items-center gap-3 overflow-hidden rounded-[12px] border p-3 text-[#1a1a1a] shadow-[0_14px_36px_rgba(0,0,0,0.28)] dark:text-[#f3f3f5] dark:shadow-[0_18px_44px_rgba(0,0,0,0.5)] ${surfaceClass}`}
        >
          <button
            type="button"
            onClick={() => {
              closeShellPanels();
              openApp("music");
            }}
            title="Open Music"
            className="flex min-w-0 flex-1 items-center gap-3 text-left"
          >
            {currentTrack.artworkUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentTrack.artworkUrl}
                alt={currentTrack.title}
                className="h-10 w-10 shrink-0 rounded-[6px] object-cover"
              />
            ) : (
              <AppIcon id="music" className="h-10 w-10 shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold leading-snug">
                {currentTrack.title}
              </p>
              <p className="truncate text-[11px] leading-snug text-[#5c5c64] dark:text-[#a6a6ad]">
                {currentTrack.artist}
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={prevMusicTrack}
              aria-label="Previous track"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
            >
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <rect x="3.5" y="4" width="2.2" height="12" rx="0.8" />
                <path d="M16 4.2v11.6L6.6 10z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={toggleMusicPlayPause}
              aria-label={isMusicPlaying ? "Pause music" : "Play music"}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
                {isMusicPlaying ? (
                  <>
                    <rect x="5.5" y="4" width="3" height="12" rx="0.8" />
                    <rect x="11.5" y="4" width="3" height="12" rx="0.8" />
                  </>
                ) : (
                  <path d="M6 3.8v12.4l10-6.2z" />
                )}
              </svg>
            </button>
            <button
              type="button"
              onClick={nextMusicTrack}
              aria-label="Next track"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.10]"
            >
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M4 4.2v11.6L13.4 10z" />
                <rect x="14.3" y="4" width="2.2" height="12" rx="0.8" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Main Windows 11 24H2 Quick Settings Panel */}
      <div
        className={`overflow-hidden rounded-[12px] border text-[#1a1a1a] shadow-[0_20px_54px_rgba(0,0,0,0.34)] dark:text-[#f3f3f5] dark:shadow-[0_24px_64px_rgba(0,0,0,0.62)] ${surfaceClass}`}
      >
        {/* 3 × 2 Monochrome Fluent Toggle Grid */}
        <div className="grid grid-cols-3 gap-x-2.5 gap-y-4 px-5 pb-4 pt-5">
          {/* 1. Dark Mode (split tile: toggle | >) */}
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`flex h-[48px] w-full overflow-hidden rounded-[6px] transition-colors ${
                isDark ? tileActive : tileInactive
              }`}
            >
              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-pressed={isDark}
                aria-label="Toggle Dark Mode"
                className="flex flex-1 items-center justify-center transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.06]"
              >
                {isDark ? (
                  <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16.2 12.1A6.5 6.5 0 0 1 7.9 3.8a6.8 6.8 0 1 0 8.3 8.3z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <circle cx="10" cy="10" r="3.4" />
                    <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  closeShellPanels();
                  openApp("settings", "personalization");
                }}
                aria-label="Open theme settings"
                title="Personalization"
                className={`flex w-[32px] items-center justify-center transition-colors hover:bg-black/[0.08] ${
                  isDark ? splitDividerActive : splitDividerInactive
                }`}
              >
                <ChevronRight />
              </button>
            </div>
            <span className="text-center text-[12px] leading-tight">
              Dark Mode
            </span>
          </div>

          {/* 2. Mica Blur (split tile: toggle | >) */}
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`flex h-[48px] w-full overflow-hidden rounded-[6px] transition-colors ${
                settings.transparencyEnabled ? tileActive : tileInactive
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    transparencyEnabled: !settings.transparencyEnabled,
                  })
                }
                aria-pressed={settings.transparencyEnabled}
                aria-label="Toggle Mica Blur"
                className="flex flex-1 items-center justify-center transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.06]"
              >
                <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3.5" width="9.5" height="9.5" rx="2" />
                  <rect x="7.5" y="7.5" width="9.5" height="9" rx="2" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeShellPanels();
                  openApp("settings", "personalization");
                }}
                aria-label="Open transparency settings"
                title="Personalization"
                className={`flex w-[32px] items-center justify-center transition-colors hover:bg-black/[0.08] ${
                  settings.transparencyEnabled
                    ? splitDividerActive
                    : splitDividerInactive
                }`}
              >
                <ChevronRight />
              </button>
            </div>
            <span className="text-center text-[12px] leading-tight">
              Mica Blur
            </span>
          </div>

          {/* 3. Night Light */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  nightLightEnabled: !settings.nightLightEnabled,
                })
              }
              aria-pressed={settings.nightLightEnabled}
              className={`flex h-[48px] w-full items-center justify-center rounded-[6px] transition-colors ${
                settings.nightLightEnabled ? tileActive : tileInactive
              }`}
            >
              <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5.5 13a4.5 4.5 0 0 1 9 0" />
                <line x1="3" y1="15.5" x2="17" y2="15.5" />
                <line x1="10" y1="3" x2="10" y2="5.2" />
                <line x1="4.7" y1="6.2" x2="6.2" y2="7.7" />
                <line x1="15.3" y1="6.2" x2="13.8" y2="7.7" />
              </svg>
            </button>
            <span className="text-center text-[12px] leading-tight">
              Night Light
            </span>
          </div>

          {/* 4. Accessibility (navigation tile) */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                closeShellPanels();
                openApp("settings", "accessibility");
              }}
              aria-label="Open Accessibility settings"
              className={`flex h-[48px] w-full items-center justify-between rounded-[6px] px-3 transition-colors ${tileInactive}`}
            >
              <span className="flex flex-1 items-center justify-center">
                <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="10" cy="4.2" r="1.4" />
                  <path d="M4.5 7.5h11" />
                  <path d="M10 7.5v4l-2.6 5" />
                  <path d="m10 11.5 2.6 5" />
                </svg>
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
            </button>
            <span className="text-center text-[12px] leading-tight">
              Accessibility
            </span>
          </div>

          {/* 5. Quiet Motion */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateSettings({ reducedMotion: !settings.reducedMotion })
              }
              aria-pressed={settings.reducedMotion}
              className={`flex h-[48px] w-full items-center justify-center rounded-[6px] transition-colors ${
                settings.reducedMotion ? tileActive : tileInactive
              }`}
            >
              <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="10" cy="10" r="6.8" />
                <line x1="7.8" y1="7.2" x2="7.8" y2="12.8" />
                <line x1="12.2" y1="7.2" x2="12.2" y2="12.8" />
              </svg>
            </button>
            <span className="text-center text-[12px] leading-tight">
              Quiet Motion
            </span>
          </div>

          {/* 6. 24-Hour Clock */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  clockFormat: settings.clockFormat === "24h" ? "12h" : "24h",
                })
              }
              aria-pressed={settings.clockFormat === "24h"}
              className={`flex h-[48px] w-full items-center justify-center rounded-[6px] transition-colors ${
                settings.clockFormat === "24h" ? tileActive : tileInactive
              }`}
            >
              <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="10" cy="10" r="6.8" />
                <polyline points="10 6 10 10 13 11.8" />
              </svg>
            </button>
            <span className="text-center text-[12px] leading-tight">
              24-Hour Clock
            </span>
          </div>
        </div>

        {/* Icon-Led Brightness & Volume Sliders */}
        <div className="space-y-2.5 border-t border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
          {/* Row 1: Brightness */}
          <div
            className="flex items-center gap-3"
            onWheel={(e) => {
              e.stopPropagation();
              const dir = e.deltaY < 0 ? 1 : -1;
              updateSettings({
                brightness: Math.min(
                  100,
                  Math.max(50, settings.brightness + dir * 5)
                ),
              });
            }}
          >
            <button
              type="button"
              title="Brightness"
              aria-label="Brightness"
              onClick={() => updateSettings({ brightness: 100 })}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] text-current hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="3.4" />
                <path d="M10 2.5v1.9M10 15.6v1.9M2.5 10h1.9M15.6 10h1.9M4.7 4.7l1.3 1.3M14 14l1.3 1.3M15.3 4.7 14 6M6 14l-1.3 1.3" />
              </svg>
            </button>
            <div className="flex-1">
              <FluentSlider
                value={settings.brightness}
                min={50}
                max={100}
                step={1}
                wheelStep={5}
                accentColor={sliderAccent}
                thumbVariant="windows11"
                showTooltip
                formatTooltip={(v) => `${Math.round(v)}`}
                ariaLabel="Brightness"
                onChange={(val) => updateSettings({ brightness: val })}
              />
            </div>
            {/* Spacer matching volume right mixer button width so tracks align */}
            <span className="h-7 w-7 shrink-0" aria-hidden="true" />
          </div>

          {/* Row 2: Volume */}
          <div
            className="flex items-center gap-3"
            onWheel={(e) => {
              e.stopPropagation();
              const dir = e.deltaY < 0 ? 1 : -1;
              setVolume(Math.min(100, Math.max(0, volume + dir * 5)));
            }}
          >
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute" : "Mute"}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] text-current hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3.2 8H6.4L10.3 4.5v11L6.4 12H3.2z" />
                {isMuted || volume === 0 ? (
                  <path d="M13.3 7.7 16.8 12.3M16.8 7.7l-3.5 4.6" />
                ) : (
                  <>
                    <path d="M13.3 7.6a3.4 3.4 0 0 1 0 4.8" />
                    {volume > 50 && (
                      <path d="M15.6 5.4a6.4 6.4 0 0 1 0 9.2" />
                    )}
                  </>
                )}
              </svg>
            </button>
            <div className="flex-1">
              <FluentSlider
                value={isMuted ? 0 : volume}
                min={0}
                max={100}
                step={1}
                wheelStep={5}
                accentColor={sliderAccent}
                thumbVariant="windows11"
                showTooltip
                formatTooltip={(v) => `${Math.round(v)}`}
                ariaLabel="Volume"
                onChange={(val) => setVolume(val)}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                closeShellPanels();
                openApp("music");
              }}
              title="Open Music mixer"
              aria-label="Open Music app"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] text-current opacity-80 transition-colors hover:bg-black/[0.06] hover:opacity-100 dark:hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
                <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" />
                <circle cx="6" cy="4.5" r="1.4" fill="currentColor" stroke="none" />
                <line x1="2.5" y1="8" x2="13.5" y2="8" />
                <circle cx="10.5" cy="8" r="1.4" fill="currentColor" stroke="none" />
                <line x1="2.5" y1="11.5" x2="13.5" y2="11.5" />
                <circle cx="5" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
              </svg>
            </button>
          </div>
        </div>

        {/* Recessed Windows 11 Footer Bar */}
        <div className="flex items-center justify-between border-t border-black/[0.06] bg-black/[0.04] px-4 py-3 dark:border-white/[0.06] dark:bg-black/25">
          <div className="inline-flex items-center gap-2 font-sans text-[12px] tabular-nums">
            <svg viewBox="0 0 24 12" className="h-3 w-[22px]" aria-hidden="true">
              <rect
                x="0.7"
                y="0.9"
                width="19"
                height="10.2"
                rx="2.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                opacity="0.85"
              />
              <rect
                x="2.8"
                y="2.8"
                width={batteryFillWidth}
                height="6.4"
                rx="1"
                fill="#6ccb5f"
              />
              {battery.charging && (
                <path
                  d="M11 2.2 7.8 6.4h2.1l-.7 3.4 3.2-4.2h-2.1z"
                  fill="#0c1118"
                  fillOpacity="0.85"
                />
              )}
              <rect
                x="20.6"
                y="4"
                width="1.9"
                height="4"
                rx="0.6"
                fill="currentColor"
                opacity="0.75"
              />
            </svg>
            <span>{battery.level}%</span>
          </div>

          <button
            type="button"
            onClick={() => {
              closeShellPanels();
              openApp("settings", "home");
            }}
            title="All settings"
            aria-label="Open Settings"
            className="flex h-7 w-7 items-center justify-center rounded-[4px] text-current opacity-85 transition-colors hover:bg-black/[0.07] hover:opacity-100 dark:hover:bg-white/[0.08]"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4 fill-none stroke-current"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="2.6" />
              <path d="M10 2.6v1.6M10 15.8v1.6M2.6 10h1.6M15.8 10h1.6M4.8 4.8l1.1 1.1M14.1 14.1l1.1 1.1M15.2 4.8l-1.1 1.1M5.9 14.1l-1.1 1.1" />
              <circle cx="10" cy="10" r="5.8" strokeDasharray="2.8 2.4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
