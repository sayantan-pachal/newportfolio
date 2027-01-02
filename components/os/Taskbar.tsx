"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { PORTFOLIO_PROFILE, type AppId } from "@/lib/portfolioData";
import { useMedia } from "@/lib/mediaStore";
import { useSettings } from "@/lib/settingsStore";
import { useWindowManager } from "@/lib/windowStore";
import { FluentSlider } from "@/components/ui/FluentSlider";
import { AppIcon } from "./AppIcon";
import { TaskView } from "./TaskView";

interface TaskbarDragState {
  id: AppId;
  pointerId: number;
  startX: number;
  dx: number;
  originIndex: number;
  hoverIndex: number;
  moved: boolean;
}

type TrayFlyout = "none" | "overflow" | "locale";

const DRAG_THRESHOLD_PX = 5;
const TASKBAR_SLOT_STEP = 44; // w-10 (40px) + gap-1 (4px)

export function Taskbar() {
  const startGradId = `win11-start-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { settings, setTheme, updateSettings } = useSettings();
  const {
    currentTrack,
    isPlaying: isMusicPlaying,
    togglePlayPause: toggleMusicPlayPause,
    nextTrack: nextMusicTrack,
    prevTrack: prevMusicTrack,
  } = useMedia();
  const {
    apps,
    windows,
    activeAppId,
    isStartMenuOpen,
    isSearchOpen,
    isQuickSettingsOpen,
    taskbarOrder,
    readerTabs,
    browserTabs,
    activeBrowserTabId,
    openApp,
    focusApp,
    minimizeApp,
    toggleStartMenu,
    toggleSearchPanel,
    toggleQuickSettings,
    closeShellPanels,
    reorderTaskbar,
  } = useWindowManager();

  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null
  );
  const [taskViewOpen, setTaskViewOpen] = useState(false);
  const [trayFlyout, setTrayFlyout] = useState<TrayFlyout>("none");
  const dragRef = useRef<TaskbarDragState | null>(null);
  const [dragState, setDragState] = useState<TaskbarDragState | null>(null);

  useEffect(() => {
    const use24h = settings.clockFormat === "24h";
    const updateClock = () => {
      const now = new Date();
      setClock({
        time: now
          .toLocaleTimeString(use24h ? "en-GB" : "en-US", {
            hour: use24h ? "2-digit" : "numeric",
            minute: "2-digit",
            hour12: !use24h,
            timeZone: "Asia/Kolkata",
          })
          .toUpperCase(),
        date: now
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Asia/Kolkata",
          })
          .replaceAll("/", "-"),
      });
    };

    updateClock();
    const timer = window.setInterval(updateClock, 15_000);
    return () => window.clearInterval(timer);
  }, [settings.clockFormat]);

  useEffect(() => {
    if (
      !isStartMenuOpen &&
      !isSearchOpen &&
      !isQuickSettingsOpen &&
      trayFlyout === "none"
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeShellPanels();
        setTrayFlyout("none");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isStartMenuOpen,
    isSearchOpen,
    isQuickSettingsOpen,
    trayFlyout,
    closeShellPanels,
  ]);

  const closeTransientMenus = () => {
    setTrayFlyout("none");
    setTaskViewOpen(false);
  };

  const activateTaskbarApp = (id: AppId) => {
    closeShellPanels();
    closeTransientMenus();
    const win = windows[id];
    if (!win.isOpen) {
      openApp(id);
    } else if (activeAppId === id && !win.isMinimized) {
      minimizeApp(id);
    } else {
      focusApp(id);
    }
  };

  const handlePointerDown = (
    e: PointerEvent<HTMLButtonElement>,
    id: AppId,
    index: number
  ) => {
    if (e.button !== 0) return;
    const state: TaskbarDragState = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      dx: 0,
      originIndex: index,
      hoverIndex: index,
      moved: false,
    };
    dragRef.current = state;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;

    const dx = e.clientX - active.startX;
    const moved = active.moved || Math.abs(dx) >= DRAG_THRESHOLD_PX;
    if (!moved) return;

    const minDx = -active.originIndex * TASKBAR_SLOT_STEP;
    const maxDx =
      (taskbarOrder.length - 1 - active.originIndex) * TASKBAR_SLOT_STEP;
    const clampedDx = Math.min(Math.max(minDx, dx), maxDx);
    const shiftSteps = Math.round(clampedDx / TASKBAR_SLOT_STEP);
    const hoverIndex = Math.min(
      Math.max(0, active.originIndex + shiftSteps),
      taskbarOrder.length - 1
    );

    const updated: TaskbarDragState = {
      ...active,
      dx: clampedDx,
      hoverIndex,
      moved: true,
    };
    dragRef.current = updated;
    setDragState(updated);
  };

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already ended
    }

    dragRef.current = null;
    setDragState(null);

    if (active.moved) {
      if (active.hoverIndex !== active.originIndex) {
        const nextOrder = [...taskbarOrder];
        const [movedItem] = nextOrder.splice(active.originIndex, 1);
        nextOrder.splice(active.hoverIndex, 0, movedItem);
        reorderTaskbar(nextOrder);
      }
    } else {
      activateTaskbarApp(active.id);
    }
  };

  const handlePointerCancel = (e: PointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragState(null);
  };

  const getNeighborOffset = (index: number): number => {
    if (!dragState || !dragState.moved) return 0;
    const { originIndex, hoverIndex } = dragState;
    if (index === originIndex) return 0;
    if (originIndex < hoverIndex && index > originIndex && index <= hoverIndex) {
      return -TASKBAR_SLOT_STEP;
    }
    if (originIndex > hoverIndex && index >= hoverIndex && index < originIndex) {
      return TASKBAR_SLOT_STEP;
    }
    return 0;
  };

  const openWindowCount = Object.values(windows).filter((w) => w.isOpen).length;
  const transientAppIds: AppId[] = (["settings", "music", "video"] as AppId[]).filter(
    (id) => !taskbarOrder.includes(id) && windows[id]?.isOpen
  );

  return (
    <>
      {taskViewOpen && <TaskView onClose={() => setTaskViewOpen(false)} />}

      <footer
        className={`win11-taskbar relative z-50 grid h-12 w-full shrink-0 items-center px-3 ${
          settings.taskbarAlignment === "left"
            ? "grid-cols-[auto_1fr]"
            : "grid-cols-[1fr_auto_1fr]"
        }`}
        aria-label="Desktop taskbar"
      >
        {/* Left spacer kept clean when centered */}
        {settings.taskbarAlignment === "center" && <div />}

        {/* Main taskbar cluster: fixed Start + Search + Task View + drag-to-reorder App Icons */}
        <nav
          className="flex items-center gap-1"
          aria-label="Pinned taskbar applications"
        >
          {/* Start Button (40x40 hit box, crisp 24px 4-pane logo) */}
          <button
            type="button"
            onClick={() => {
              closeTransientMenus();
              toggleStartMenu();
            }}
            title="Start"
            aria-label="Start"
            aria-expanded={isStartMenuOpen}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
              isStartMenuOpen
                ? "border-black/[0.06] bg-black/[0.07] dark:border-white/[0.07] dark:bg-white/[0.10]"
                : "border-transparent hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <defs>
                <linearGradient id={startGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#60cdff" />
                  <stop offset="100%" stopColor="#0078d4" />
                </linearGradient>
              </defs>
              <rect
                x="1.5"
                y="1.5"
                width="9.6"
                height="9.6"
                rx="1.2"
                fill={`url(#${startGradId})`}
              />
              <rect
                x="12.9"
                y="1.5"
                width="9.6"
                height="9.6"
                rx="1.2"
                fill={`url(#${startGradId})`}
              />
              <rect
                x="1.5"
                y="12.9"
                width="9.6"
                height="9.6"
                rx="1.2"
                fill={`url(#${startGradId})`}
              />
              <rect
                x="12.9"
                y="12.9"
                width="9.6"
                height="9.6"
                rx="1.2"
                fill={`url(#${startGradId})`}
              />
            </svg>
          </button>

          {/* Plush Translucent Windows 11 Search Pill */}
          {settings.searchBarMode === "pill" && (
            <button
              type="button"
              onClick={() => {
                closeTransientMenus();
                toggleSearchPanel();
              }}
              title="Search"
              aria-label="Search"
              aria-expanded={isSearchOpen}
              className={`mx-1 hidden h-8 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-all lg:flex ${
                isSearchOpen
                  ? "border-transparent bg-gradient-to-r from-[#0078d4] to-[#1a88e0] text-white shadow-[0_0_14px_rgba(0,120,212,0.45)]"
                  : "border-black/[0.08] bg-black/[0.06] text-[var(--os-text-primary)] hover:bg-black/[0.10] dark:border-white/[0.12] dark:bg-white/[0.12] dark:hover:bg-white/[0.17]"
              }`}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
                strokeWidth="1.9"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="4.5" />
                <line x1="10.4" y1="10.4" x2="14" y2="14" />
              </svg>
              <span className="pr-5 font-medium">Search</span>
            </button>
          )}

          {settings.searchBarMode === "icon" && (
            <button
              type="button"
              onClick={() => {
                closeTransientMenus();
                toggleSearchPanel();
              }}
              title="Search"
              aria-label="Search"
              aria-expanded={isSearchOpen}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
                isSearchOpen
                  ? "bg-[var(--os-accent)] text-white shadow-[0_0_12px_rgba(0,120,212,0.4)]"
                  : "text-[var(--os-text-primary)] hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
              }`}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-[18px] w-[18px] fill-none stroke-current"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="4.5" />
                <line x1="10.4" y1="10.4" x2="14" y2="14" />
              </svg>
            </button>
          )}

          {/* Windows 11 Task View button (two overlapping rounded squares) */}
          <button
            type="button"
            onClick={() => {
              closeShellPanels();
              setTrayFlyout("none");
              setTaskViewOpen((v) => !v);
            }}
            title="Task View"
            aria-label="Task View"
            aria-expanded={taskViewOpen}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
              taskViewOpen
                ? "border-black/[0.06] bg-black/[0.07] dark:border-white/[0.07] dark:bg-white/[0.10]"
                : "border-transparent hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden="true">
              <rect
                x="3.5"
                y="9"
                width="11.5"
                height="11"
                rx="2"
                className="fill-[#64748b] dark:fill-[#7c8594]"
              />
              <rect
                x="9"
                y="4"
                width="11.5"
                height="11"
                rx="2"
                className="fill-[#1e293b]/80 dark:fill-[#f1f5f9]"
              />
            </svg>
          </button>

          {/* Reorderable Taskbar App Icons */}
          <div
            className="relative flex items-center gap-1"
            data-taskbar-reorder-group="true"
          >
            {taskbarOrder.map((appId, index) => {
              const app = apps[appId];
              if (!app) return null;
              const win = windows[appId];
              const isActive = activeAppId === appId && !win.isMinimized;
              const activeBrowserTab =
                appId === "browser" && win.isOpen
                  ? browserTabs.find((t) => t.id === activeBrowserTabId) ??
                    browserTabs[0]
                  : null;
              const tooltipLabel = activeBrowserTab
                ? `${activeBrowserTab.title} — SayantanOS Browser`
                : app.name;
              const isDraggingThis =
                dragState?.id === appId && dragState.moved;
              const shiftX = isDraggingThis
                ? dragState.dx
                : getNeighborOffset(index);

              return (
                <button
                  key={appId}
                  type="button"
                  data-taskbar-app={appId}
                  onPointerDown={(e) => handlePointerDown(e, appId, index)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  onClick={(e) => {
                    if (e.detail === 0) activateTaskbarApp(appId);
                  }}
                  style={{
                    transform: `translate3d(${shiftX}px, 0, 0)${
                      isDraggingThis ? " scale(1.08)" : ""
                    }`,
                  }}
                  title={tooltipLabel}
                  aria-label={tooltipLabel}
                  className={`relative flex h-10 w-10 shrink-0 touch-none select-none items-center justify-center rounded-[6px] border ${
                    isDraggingThis
                      ? "z-20 cursor-grabbing border-white/[0.15] bg-white/[0.16] opacity-90 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                      : `transition-[transform,background-color,border-color] duration-150 ${
                          isActive
                            ? "border-black/[0.06] bg-black/[0.07] dark:border-white/[0.07] dark:bg-white/[0.10]"
                            : "border-transparent hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                        }`
                  }`}
                >
                  <span className="pointer-events-none flex items-center justify-center">
                    <AppIcon id={appId} className="h-[23px] w-[23px]" />
                  </span>
                  {win.isOpen && (
                    <span
                      className={`pointer-events-none absolute bottom-[3px] h-[3px] rounded-full transition-all ${
                        isActive
                          ? "w-4 bg-[#4cc2ff] dark:bg-[#4cc2ff]"
                          : "w-1.5 bg-black/45 dark:bg-white/50"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Transient taskbar buttons for open non-pinned apps (Settings, Music, Videos) */}
          {transientAppIds.map((tId) => {
            const tApp = apps[tId];
            if (!tApp) return null;
            const tActive = activeAppId === tId && !windows[tId].isMinimized;
            const showPlayingDot = tId === "music" && isMusicPlaying;
            return (
              <button
                key={tId}
                type="button"
                onClick={() => activateTaskbarApp(tId)}
                title={
                  tId === "music" && currentTrack
                    ? `${currentTrack.title} — ${tApp.name}`
                    : tApp.name
                }
                aria-label={tApp.name}
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                  tActive
                    ? "border-black/[0.06] bg-black/[0.07] dark:border-white/[0.07] dark:bg-white/[0.10]"
                    : "border-transparent hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                }`}
              >
                <AppIcon id={tId} className="h-[23px] w-[23px]" />
                {showPlayingDot && (
                  <span
                    className="absolute right-[5px] top-[5px] h-[7px] w-[7px] rounded-full bg-[#ec4899] ring-1 ring-[#1c1c22]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`absolute bottom-[3px] h-[3px] rounded-full transition-all ${
                    tActive
                      ? "w-4 bg-[#4cc2ff]"
                      : "w-1.5 bg-black/45 dark:bg-white/50"
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>

        {/* Upgraded Right-Side System Tray */}
        <div className="relative flex items-center justify-end gap-0.5 text-[var(--os-text-primary)]">
          {/* 1. Overflow chevron (^) */}
          <button
            type="button"
            onClick={() => {
              closeShellPanels();
              setTaskViewOpen(false);
              setTrayFlyout((prev) =>
                prev === "overflow" ? "none" : "overflow"
              );
            }}
            title="Show hidden icons"
            aria-label="Show hidden icons"
            aria-expanded={trayFlyout === "overflow"}
            className={`hidden h-9 w-7 items-center justify-center rounded-[5px] transition-colors sm:flex ${
              trayFlyout === "overflow"
                ? "bg-black/[0.07] dark:bg-white/[0.10]"
                : "hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              className={`h-3.5 w-3.5 fill-none stroke-current transition-transform ${
                trayFlyout === "overflow" ? "rotate-180" : ""
              }`}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m4 10 4-4 4 4" />
            </svg>
          </button>

          {/* 2. OS Update / Status icon with subtle amber dot */}
          <button
            type="button"
            onClick={() => {
              closeTransientMenus();
              closeShellPanels();
              openApp("settings", "update");
            }}
            title="OS Update"
            aria-label="Open OS Update"
            className="relative hidden h-9 w-8 items-center justify-center rounded-[5px] transition-colors hover:bg-black/[0.05] sm:flex dark:hover:bg-white/[0.08]"
          >
            <svg
              viewBox="0 0 18 18"
              className="h-[15px] w-[15px] fill-none stroke-current"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3.5 8A5.6 5.6 0 0 1 13.6 5" />
              <polyline points="13.6 2.5 14 5.4 11.1 5.4" />
              <path d="M14.5 10A5.6 5.6 0 0 1 4.4 13" />
              <polyline points="4.4 15.5 4 12.6 6.9 12.6" />
            </svg>
            <span
              className="absolute bottom-[7px] right-[6px] h-[6px] w-[6px] rounded-full bg-[#f59e0b] ring-1 ring-[#1c1c22]"
              aria-hidden="true"
            />
          </button>

          {/* 3. Keyboard / Locale indicator (ENG / IN) */}
          <button
            type="button"
            onClick={() => {
              closeShellPanels();
              setTaskViewOpen(false);
              setTrayFlyout((prev) => (prev === "locale" ? "none" : "locale"));
            }}
            title="English (India) · IST"
            aria-label="Language and timezone"
            aria-expanded={trayFlyout === "locale"}
            className={`hidden h-9 flex-col items-center justify-center rounded-[5px] px-2 text-center text-[11px] font-medium leading-[1.1] transition-colors md:flex ${
              trayFlyout === "locale"
                ? "bg-black/[0.07] dark:bg-white/[0.10]"
                : "hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
            }`}
          >
            <span>ENG</span>
            <span className="text-[10px] opacity-90">IN</span>
          </button>

          {/* 4. Quick Settings Cluster (Wi-Fi, Volume, Green-filled Battery) */}
          <button
            type="button"
            onClick={() => {
              closeTransientMenus();
              toggleQuickSettings();
            }}
            title="Quick Settings"
            aria-label="Quick Settings"
            aria-expanded={isQuickSettingsOpen}
            className={`flex h-9 items-center gap-2 rounded-[5px] px-2.5 transition-colors ${
              isQuickSettingsOpen
                ? "bg-black/[0.07] dark:bg-white/[0.10]"
                : "hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
            }`}
          >
            {/* Wi-Fi */}
            <svg
              viewBox="0 0 16 16"
              className="h-[15px] w-[15px] fill-none stroke-current"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M1.4 5.8a10.4 10.4 0 0 1 13.2 0" />
              <path d="M4.1 8.8a6.5 6.5 0 0 1 7.8 0" />
              <circle cx="8" cy="12.2" r="1.05" className="fill-current stroke-none" />
            </svg>
            {/* Speaker / Volume */}
            <svg
              viewBox="0 0 16 16"
              className="h-[15px] w-[15px] fill-none stroke-current"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2.2 6.2H5l3.2-2.7v9L5 9.8H2.2z" />
              <path d="M10.9 5.5a3.5 3.5 0 0 1 0 5" />
              <path d="M12.8 3.8a6.2 6.2 0 0 1 0 8.4" />
            </svg>
            {/* Battery with crisp green inner charge fill */}
            <svg viewBox="0 0 24 13" className="h-[13px] w-[23px]" aria-hidden="true">
              <rect
                x="0.8"
                y="1.2"
                width="19"
                height="10.6"
                rx="2.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
              />
              <rect
                x="2.8"
                y="3.1"
                width="14.2"
                height="6.8"
                rx="1.1"
                fill="#4ade80"
              />
              <rect
                x="20.7"
                y="4.3"
                width="2"
                height="4.4"
                rx="0.7"
                fill="currentColor"
              />
            </svg>
          </button>

          {/* 5. High-Contrast Clock & Date */}
          <button
            type="button"
            onClick={() => {
              closeTransientMenus();
              closeShellPanels();
              openApp("settings", "time");
            }}
            title="Time & language settings"
            className="flex h-9 flex-col items-end justify-center rounded-[5px] px-2.5 text-right leading-[1.2] tabular-nums transition-colors hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
            suppressHydrationWarning
          >
            <span className="text-[12px] font-medium text-[#1a1a1a] dark:text-[#f8fafc]">
              {clock ? clock.time : "--:--"}
            </span>
            <span className="text-[11px] text-[#3c3c43] dark:text-[#e2e8f0]">
              {clock ? clock.date : "--/--/----"}
            </span>
          </button>

          {/* Overflow Tray Popup (^) */}
          {trayFlyout === "overflow" && (
            <div
              role="dialog"
              aria-label="System tray status"
              className="win11-flyout absolute bottom-14 right-16 z-[70] w-[236px] rounded-[10px] p-3 text-[12px]"
            >
              <p className="mb-2 text-[11px] font-semibold text-[var(--os-text-muted)]">
                {settings.osDisplayName} {PORTFOLIO_PROFILE.osBuild}
              </p>
              <div className="space-y-1.5 text-[11.5px]">
                <div className="flex items-center justify-between rounded-[6px] bg-[var(--os-surface-card)] px-2.5 py-1.5">
                  <span className="text-[var(--os-text-muted)]">Open windows</span>
                  <span className="font-semibold">{openWindowCount}</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] bg-[var(--os-surface-card)] px-2.5 py-1.5">
                  <span className="text-[var(--os-text-muted)]">Acrobat PDF tabs</span>
                  <span className="font-semibold">{readerTabs.length}</span>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[var(--os-border-subtle)] pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setTrayFlyout("none");
                    openApp("settings", "home");
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-[5px] bg-[var(--os-surface-card)] py-1.5 text-[11px] font-medium hover:bg-[var(--os-hover-strong)]"
                >
                  <AppIcon id="settings" className="h-3.5 w-3.5" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTrayFlyout("none");
                    openApp("terminal");
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-[5px] bg-[var(--os-surface-card)] py-1.5 text-[11px] font-medium hover:bg-[var(--os-hover-strong)]"
                >
                  <AppIcon id="terminal" className="h-3.5 w-3.5" />
                  <span>Terminal</span>
                </button>
              </div>
            </div>
          )}

          {/* Locale Popup (ENG / IN) */}
          {trayFlyout === "locale" && (
            <div
              role="dialog"
              aria-label="Keyboard and region"
              className="win11-flyout absolute bottom-14 right-12 z-[70] w-[212px] rounded-[10px] p-3 text-[12px]"
            >
              <div className="rounded-[6px] border border-[var(--os-accent-ring)]/40 bg-[var(--os-accent-soft)] px-2.5 py-2">
                <p className="font-semibold text-[var(--os-text-primary)]">
                  English (India)
                </p>
                <p className="text-[11px] text-[var(--os-text-muted)]">
                  IST (UTC+05:30) · en-IN
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTrayFlyout("none");
                  openApp("settings", "time");
                }}
                className="mt-2 w-full rounded-[5px] py-1.5 text-center text-[11px] font-medium text-[var(--os-accent-ring)] hover:bg-[var(--os-hover)]"
              >
                More keyboard & time settings
              </button>
            </div>
          )}
        </div>

        {/* Windows 11 Quick Settings Flyout */}
        {isQuickSettingsOpen && (
          <div
            role="dialog"
            aria-label="Quick Settings"
            className="win11-flyout absolute bottom-14 right-3 z-[70] w-[320px] overflow-hidden rounded-[10px] p-4"
          >
            {/* Toggle Tiles */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  setTheme(settings.theme === "dark" ? "light" : "dark")
                }
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className={`flex h-12 w-full items-center justify-center rounded-[6px] border text-sm transition-colors ${
                    settings.theme === "dark"
                      ? "border-transparent bg-[var(--os-accent)] text-white"
                      : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-primary)]"
                  }`}
                >
                  {settings.theme === "dark" ? "🌙" : "☀️"}
                </span>
                <span className="text-[11px] text-[var(--os-text-secondary)]">
                  {settings.theme === "dark" ? "Dark Mode" : "Light Mode"}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    transparencyEnabled: !settings.transparencyEnabled,
                  })
                }
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className={`flex h-12 w-full items-center justify-center rounded-[6px] border text-sm transition-colors ${
                    settings.transparencyEnabled
                      ? "border-transparent bg-[var(--os-accent)] text-white"
                      : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-primary)]"
                  }`}
                >
                  ✦
                </span>
                <span className="text-[11px] text-[var(--os-text-secondary)]">
                  Mica Blur
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  updateSettings({ reducedMotion: !settings.reducedMotion })
                }
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className={`flex h-12 w-full items-center justify-center rounded-[6px] border text-sm transition-colors ${
                    settings.reducedMotion
                      ? "border-transparent bg-[var(--os-accent)] text-white"
                      : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-primary)]"
                  }`}
                >
                  ≈
                </span>
                <span className="text-[11px] text-[var(--os-text-secondary)]">
                  Quiet Motion
                </span>
              </button>
            </div>

            {/* Now Playing Media Strip */}
            {currentTrack && (
              <div className="mt-4 flex items-center gap-2.5 rounded-[8px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-card)] p-2.5">
                <button
                  type="button"
                  onClick={() => {
                    closeShellPanels();
                    openApp("music");
                  }}
                  title="Open Music"
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  {currentTrack.artworkUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentTrack.artworkUrl}
                      alt={currentTrack.title}
                      className="h-9 w-9 shrink-0 rounded-[5px] object-cover"
                    />
                  ) : (
                    <AppIcon id="music" className="h-9 w-9 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-[var(--os-text-primary)]">
                      {currentTrack.title}
                    </p>
                    <p className="truncate text-[10.5px] text-[var(--os-text-muted)]">
                      {currentTrack.artist}
                    </p>
                  </div>
                </button>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={prevMusicTrack}
                    aria-label="Previous track"
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[12px] hover:bg-[var(--os-hover-strong)]"
                  >
                    ⏮
                  </button>
                  <button
                    type="button"
                    onClick={toggleMusicPlayPause}
                    aria-label={isMusicPlaying ? "Pause music" : "Play music"}
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#ec4899]/20 text-[12px] text-[#f472b6] hover:bg-[#ec4899]/30"
                  >
                    {isMusicPlaying ? "❚❚" : "▶"}
                  </button>
                  <button
                    type="button"
                    onClick={nextMusicTrack}
                    aria-label="Next track"
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[12px] hover:bg-[var(--os-hover-strong)]"
                  >
                    ⏭
                  </button>
                </div>
              </div>
            )}

            {/* Brightness Slider */}
            <div
              className="mt-4 space-y-1.5 border-t border-[var(--os-border-subtle)] pt-3.5"
              onWheel={(e) => {
                e.stopPropagation();
                const dir = e.deltaY < 0 ? 1 : -1;
                const next = Math.min(
                  100,
                  Math.max(50, settings.brightness + dir * 5)
                );
                updateSettings({ brightness: next });
              }}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[var(--os-text-secondary)]">
                  Brightness
                </span>
                <span className="font-mono text-[var(--os-text-muted)]">
                  {settings.brightness}%
                </span>
              </div>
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

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between border-t border-[var(--os-border-subtle)] pt-3 text-[11px]">
              <span className="inline-flex items-center gap-2 text-[var(--os-text-secondary)]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#4ade80]" />
                100% charged
              </span>
              <button
                type="button"
                onClick={() => {
                  closeShellPanels();
                  openApp("settings", "personalization");
                }}
                className="inline-flex items-center gap-1.5 rounded-[5px] px-2 py-1 text-[var(--os-text-primary)] hover:bg-[var(--os-hover-strong)]"
              >
                <AppIcon id="settings" className="h-4 w-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        )}
      </footer>
    </>
  );
}
