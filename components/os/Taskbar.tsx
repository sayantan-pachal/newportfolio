"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import type { AppId } from "@/lib/portfolioData";
import { useSettings } from "@/lib/settingsStore";
import { useWindowManager } from "@/lib/windowStore";
import { AppIcon } from "./AppIcon";

interface TaskbarDragState {
  id: AppId;
  pointerId: number;
  startX: number;
  dx: number;
  originIndex: number;
  hoverIndex: number;
  moved: boolean;
}

const DRAG_THRESHOLD_PX = 5;
const TASKBAR_SLOT_STEP = 40;

export function Taskbar() {
  const startGradId = `win11-start-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { settings, setTheme, updateSettings } = useSettings();
  const {
    apps,
    windows,
    activeAppId,
    isStartMenuOpen,
    isSearchOpen,
    isQuickSettingsOpen,
    taskbarOrder,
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
    if (!isStartMenuOpen && !isSearchOpen && !isQuickSettingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeShellPanels();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isStartMenuOpen, isSearchOpen, isQuickSettingsOpen, closeShellPanels]);

  const activateTaskbarApp = (id: AppId) => {
    closeShellPanels();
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

  const settingsWindowOpen = windows.settings.isOpen;
  const settingsActive =
    activeAppId === "settings" && !windows.settings.isMinimized;

  return (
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

      {/* Main taskbar cluster: fixed Start + Search + drag-to-reorder App Icons */}
      <nav
        className="flex items-center gap-1"
        aria-label="Pinned taskbar applications"
      >
        <button
          type="button"
          onClick={() => toggleStartMenu()}
          title="Start"
          aria-label="Start"
          aria-expanded={isStartMenuOpen}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
            isStartMenuOpen
              ? "bg-[var(--os-hover-strong)] ring-1 ring-[var(--os-border-window)]"
              : "hover:bg-[var(--os-hover)]"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[22px] w-[22px]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={startGradId}
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#60cdff" />
                <stop offset="100%" stopColor="#0078d4" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="9.2" height="9.2" rx="1.2" fill={`url(#${startGradId})`} />
            <rect x="12.8" y="2" width="9.2" height="9.2" rx="1.2" fill={`url(#${startGradId})`} />
            <rect x="2" y="12.8" width="9.2" height="9.2" rx="1.2" fill={`url(#${startGradId})`} />
            <rect x="12.8" y="12.8" width="9.2" height="9.2" rx="1.2" fill={`url(#${startGradId})`} />
          </svg>
        </button>

        {/* Taskbar Search respecting searchBarMode — vibrant Fluent Blue while Search Flyout is open */}
        {settings.searchBarMode === "pill" && (
          <button
            type="button"
            onClick={() => toggleSearchPanel()}
            title="Search"
            aria-label="Search"
            aria-expanded={isSearchOpen}
            className={`mx-1 hidden h-8 shrink-0 items-center gap-2 rounded-full border px-3 text-[12px] transition-all lg:flex ${
              isSearchOpen
                ? "border-transparent bg-gradient-to-r from-[#0078d4] to-[#1a88e0] text-white shadow-[0_0_14px_rgba(0,120,212,0.45)]"
                : "border-[var(--os-border)] bg-[var(--os-surface-card)] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.5" />
              <line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
            <span className="pr-4 font-medium">Search</span>
          </button>
        )}

        {settings.searchBarMode === "icon" && (
          <button
            type="button"
            onClick={() => toggleSearchPanel()}
            title="Search"
            aria-label="Search"
            aria-expanded={isSearchOpen}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
              isSearchOpen
                ? "bg-[var(--os-accent)] text-white shadow-[0_0_12px_rgba(0,120,212,0.4)]"
                : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4 fill-none stroke-current"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.5" />
              <line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
          </button>
        )}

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
                title={app.name}
                aria-label={app.name}
                className={`relative flex h-9 w-9 shrink-0 touch-none select-none items-center justify-center rounded-[6px] ${
                  isDraggingThis
                    ? "z-20 cursor-grabbing bg-[var(--os-hover-strong)] opacity-85 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                    : `transition-[transform,background-color] duration-150 ${
                        isActive
                          ? "bg-[var(--os-hover-strong)]"
                          : "hover:bg-[var(--os-hover)]"
                      }`
                }`}
              >
                <span className="pointer-events-none flex items-center justify-center">
                  <AppIcon id={appId} className="h-[22px] w-[22px]" />
                </span>
                {win.isOpen && (
                  <span
                    className={`pointer-events-none absolute bottom-[2px] h-[3px] rounded-full transition-all ${
                      isActive
                        ? "w-4 bg-[var(--os-accent-ring)]"
                        : "w-1.5 bg-[var(--os-text-muted)]"
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Transient Settings taskbar button when Settings window is open */}
        {settingsWindowOpen && (
          <button
            type="button"
            onClick={() => activateTaskbarApp("settings")}
            title="Settings"
            aria-label="Settings"
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
              settingsActive
                ? "bg-[var(--os-hover-strong)]"
                : "hover:bg-[var(--os-hover)]"
            }`}
          >
            <AppIcon id="settings" className="h-[22px] w-[22px]" />
            <span
              className={`absolute bottom-[2px] h-[3px] rounded-full transition-all ${
                settingsActive
                  ? "w-4 bg-[var(--os-accent-ring)]"
                  : "w-1.5 bg-[var(--os-text-muted)]"
              }`}
              aria-hidden="true"
            />
          </button>
        )}
      </nav>

      {/* Right System Tray: Clickable Quick Settings Cluster + Stacked Clock */}
      <div className="flex items-center justify-end gap-1.5 text-[var(--os-text-primary)]">
        <button
          type="button"
          onClick={() => toggleQuickSettings()}
          title="Quick Settings"
          aria-label="Quick Settings"
          aria-expanded={isQuickSettingsOpen}
          className={`flex items-center gap-2 rounded-[6px] px-2.5 py-1.5 transition-colors ${
            isQuickSettingsOpen
              ? "bg-[var(--os-hover-strong)]"
              : "hover:bg-[var(--os-hover)]"
          }`}
        >
          {/* Wi-Fi */}
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M1.5 5.8a10.2 10.2 0 0 1 13 0" />
            <path d="M4.2 8.7a6.4 6.4 0 0 1 7.6 0" />
            <circle cx="8" cy="12" r="1" className="fill-current stroke-none" />
          </svg>
          {/* Volume */}
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 6.2H5l3.2-2.7v9L5 9.8H2.5z" />
            <path d="M10.8 5.6a3.5 3.5 0 0 1 0 4.8" />
            <path d="M12.6 3.9a6 6 0 0 1 0 8.2" />
          </svg>
          {/* Battery */}
          <svg viewBox="0 0 22 12" className="h-3 w-5" aria-hidden="true">
            <rect
              x="0.75"
              y="1.25"
              width="17.5"
              height="9.5"
              rx="2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <rect x="2.75" y="3.25" width="12.5" height="5.5" rx="1" fill="currentColor" />
            <rect x="19.25" y="4" width="1.8" height="4" rx="0.6" fill="currentColor" />
          </svg>
        </button>

        <div
          className="flex flex-col items-end justify-center rounded-[6px] px-2 py-1 text-right leading-[1.2] tabular-nums transition-colors hover:bg-[var(--os-hover)]"
          suppressHydrationWarning
        >
          <span className="text-[11px] font-medium text-[var(--os-text-primary)]">
            {clock ? clock.time : "--:--"}
          </span>
          <span className="text-[11px] text-[var(--os-text-secondary)]">
            {clock ? clock.date : "--/--/----"}
          </span>
        </div>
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

          {/* Brightness Slider */}
          <div className="mt-4 space-y-2 border-t border-[var(--os-border-subtle)] pt-3.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-[var(--os-text-secondary)]">
                Brightness
              </span>
              <span className="font-mono text-[var(--os-text-muted)]">
                {settings.brightness}%
              </span>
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
              className="h-1.5 w-full cursor-pointer accent-[var(--os-accent)]"
            />
          </div>

          {/* Footer */}
          <div className="mt-4 flex items-center justify-between border-t border-[var(--os-border-subtle)] pt-3 text-[11px]">
            <span className="inline-flex items-center gap-2 text-[var(--os-text-secondary)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#10b981]" />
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
  );
}
