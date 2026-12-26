"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { AppId } from "@/lib/portfolioData";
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
// Button width (36px) + gap (4px) = 40px horizontal slot stride
const TASKBAR_SLOT_STEP = 40;

export function Taskbar() {
  const {
    apps,
    windows,
    activeAppId,
    isStartMenuOpen,
    taskbarOrder,
    openApp,
    focusApp,
    minimizeApp,
    toggleStartMenu,
    reorderTaskbar,
  } = useWindowManager();

  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null
  );
  const dragRef = useRef<TaskbarDragState | null>(null);
  const [dragState, setDragState] = useState<TaskbarDragState | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock({
        time: now
          .toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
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
  }, []);

  const activateTaskbarApp = (id: AppId) => {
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

  return (
    <footer
      className="win11-taskbar relative z-50 grid h-12 w-full shrink-0 grid-cols-[1fr_auto_1fr] items-center px-3"
      aria-label="Desktop taskbar"
    >
      {/* Left spacer kept intentionally clean (real Windows 11 style) */}
      <div />

      {/* Center cluster: fixed Start + Search pill + drag-to-reorder App Icons */}
      <nav
        className="flex items-center gap-1"
        aria-label="Pinned taskbar applications"
      >
        <button
          type="button"
          onClick={toggleStartMenu}
          title="Start"
          aria-label="Start"
          aria-expanded={isStartMenuOpen}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
            isStartMenuOpen ? "bg-white/15" : "hover:bg-white/10"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[22px] w-[22px]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="win11-start-grad"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#60cdff" />
                <stop offset="100%" stopColor="#0078d4" />
              </linearGradient>
            </defs>
            <rect
              x="2"
              y="2"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
            <rect
              x="12.8"
              y="2"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
            <rect
              x="2"
              y="12.8"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
            <rect
              x="12.8"
              y="12.8"
              width="9.2"
              height="9.2"
              rx="1.2"
              fill="url(#win11-start-grad)"
            />
          </svg>
        </button>

        {/* Compact Windows 11 Search Pill */}
        <button
          type="button"
          onClick={toggleStartMenu}
          title="Search"
          aria-label="Search"
          className="mx-1 hidden h-8 shrink-0 items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.08] px-3 text-[12px] text-white/70 transition-colors hover:bg-white/[0.12] lg:flex"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" />
          </svg>
          <span className="pr-4">Search</span>
        </button>

        {/* Reorderable Taskbar App Icons */}
        <div
          className="relative flex items-center gap-1"
          data-taskbar-reorder-group="true"
        >
          {taskbarOrder.map((appId, index) => {
            const app = apps[appId];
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
                  // Keyboard activation (Enter/Space); pointer clicks handled in onPointerUp
                  if (e.detail === 0) {
                    activateTaskbarApp(appId);
                  }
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
                    ? "z-20 cursor-grabbing bg-white/[0.18] opacity-85 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                    : `transition-[transform,background-color] duration-150 ${
                        isActive
                          ? "bg-white/[0.12] hover:bg-white/[0.16]"
                          : "hover:bg-white/10"
                      }`
                }`}
              >
                <span className="pointer-events-none flex items-center justify-center">
                  <AppIcon id={appId} className="h-[22px] w-[22px]" />
                </span>
                {win.isOpen && (
                  <span
                    className={`pointer-events-none absolute bottom-[2px] h-[3px] rounded-full transition-all ${
                      isActive ? "w-4 bg-[#60cdff]" : "w-1.5 bg-white/45"
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Right System Tray: Wi-Fi, Volume, Battery + Stacked Clock */}
      <div className="flex items-center justify-end gap-2.5 text-white/85">
        <div
          className="flex items-center gap-2 rounded-[6px] px-2 py-1.5 transition-colors hover:bg-white/10"
          aria-hidden="true"
        >
          {/* Wi-Fi */}
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth="1.4"
            strokeLinecap="round"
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
          >
            <path d="M2.5 6.2H5l3.2-2.7v9L5 9.8H2.5z" />
            <path d="M10.8 5.6a3.5 3.5 0 0 1 0 4.8" />
            <path d="M12.6 3.9a6 6 0 0 1 0 8.2" />
          </svg>
          {/* Battery */}
          <svg viewBox="0 0 22 12" className="h-3 w-5">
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
            <rect
              x="2.75"
              y="3.25"
              width="12.5"
              height="5.5"
              rx="1"
              fill="currentColor"
            />
            <rect
              x="19.25"
              y="4"
              width="1.8"
              height="4"
              rx="0.6"
              fill="currentColor"
            />
          </svg>
        </div>

        <div
          className="flex flex-col items-end justify-center rounded-[6px] px-2 py-1 text-right leading-[1.2] tabular-nums transition-colors hover:bg-white/10"
          suppressHydrationWarning
        >
          <span className="text-[11px] font-medium text-[#f8fafc]">
            {clock ? clock.time : "--:--"}
          </span>
          <span className="text-[11px] text-[#cbd5e1]">
            {clock ? clock.date : "--/--/----"}
          </span>
        </div>
      </div>
    </footer>
  );
}
