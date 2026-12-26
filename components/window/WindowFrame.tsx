"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { AppIcon } from "@/components/os/AppIcon";
import {
  DESKTOP_HEADER_HEIGHT,
  DESKTOP_TASKBAR_HEIGHT,
  useWindowManager,
} from "@/lib/windowStore";
import type { AppId } from "@/lib/portfolioData";

interface WindowFrameProps {
  id: AppId;
  children: ReactNode;
}

const MIN_WIDTH = 420;
const MIN_HEIGHT = 280;

export function WindowFrame({ id, children }: WindowFrameProps) {
  const {
    apps,
    windows,
    activeAppId,
    focusApp,
    minimizeApp,
    toggleMaximize,
    closeApp,
    updatePosition,
    updateSize,
  } = useWindowManager();

  const app = apps[id];
  const win = windows[id];
  const isActive = activeAppId === id;

  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const resizeRef = useRef<{
    startX: number;
    startY: number;
    originW: number;
    originH: number;
  } | null>(null);

  if (!win.isOpen) return null;

  const handleTitlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (win.isMaximized) return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;

    focusApp(id);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: win.position.x,
      originY: win.position.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxX = Math.max(0, window.innerWidth - 180);
    const maxY = Math.max(
      DESKTOP_HEADER_HEIGHT,
      window.innerHeight - DESKTOP_TASKBAR_HEIGHT - 44
    );

    updatePosition(id, {
      x: Math.min(Math.max(-win.size.width + 160, dragRef.current.originX + dx), maxX),
      y: Math.min(Math.max(DESKTOP_HEADER_HEIGHT, dragRef.current.originY + dy), maxY),
    });
  };

  const handleTitlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleResizePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (win.isMaximized) return;
    e.stopPropagation();
    focusApp(id);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originW: win.size.width,
      originH: win.size.height,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    const dx = e.clientX - resizeRef.current.startX;
    const dy = e.clientY - resizeRef.current.startY;
    updateSize(id, {
      width: Math.max(MIN_WIDTH, resizeRef.current.originW + dx),
      height: Math.max(MIN_HEIGHT, resizeRef.current.originH + dy),
    });
  };

  const handleResizePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    resizeRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const frameStyle = win.isMaximized
    ? {
        top: 0,
        left: 0,
        width: "100vw",
        height: `calc(100vh - ${DESKTOP_TASKBAR_HEIGHT}px)`,
        zIndex: win.zIndex,
      }
    : {
        top: `${win.position.y}px`,
        left: `${win.position.x}px`,
        width: `${win.size.width}px`,
        height: `${win.size.height}px`,
        zIndex: win.zIndex,
      };

  return (
    <section
      aria-label={`${app.name} window`}
      style={frameStyle}
      onMouseDown={() => focusApp(id)}
      className={`fixed flex-col overflow-hidden transition-[opacity,transform] duration-150 ${
        win.isMaximized ? "rounded-none" : "rounded-[8px]"
      } ${win.isMinimized ? "hidden" : "flex"} ${
        isActive ? "win11-mica-window" : "win11-mica-window-inactive"
      }`}
    >
      {/* Windows 11 Mica Titlebar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={() => toggleMaximize(id)}
        className="flex h-9 shrink-0 cursor-default select-none items-center justify-between border-b border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] pl-3"
      >
        <div className="flex min-w-0 items-center gap-2">
          <AppIcon id={id} className="h-4 w-4 shrink-0" />
          <span className="truncate text-[12px] font-medium text-[var(--os-text-primary)]">
            {app.name}
          </span>
        </div>

        {/* Classic Windows 11 caption buttons */}
        <div className="flex h-full items-stretch">
          <button
            type="button"
            onClick={() => minimizeApp(id)}
            aria-label={`Minimize ${app.name}`}
            title="Minimize"
            className="flex w-11 items-center justify-center text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
          >
            <span className="block h-[1px] w-2.5 bg-current" />
          </button>

          <button
            type="button"
            onClick={() => toggleMaximize(id)}
            aria-label={
              win.isMaximized ? `Restore ${app.name}` : `Maximize ${app.name}`
            }
            title={win.isMaximized ? "Restore" : "Maximize"}
            className="flex w-11 items-center justify-center text-[var(--os-text-secondary)] transition-colors hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
          >
            <span className="block h-2.5 w-2.5 rounded-[1px] border border-current" />
          </button>

          <button
            type="button"
            onClick={() => closeApp(id)}
            aria-label={`Close ${app.name}`}
            title="Close"
            className="flex w-11 items-center justify-center text-[var(--os-text-secondary)] transition-colors hover:bg-[#c42b1c] hover:text-white"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-2.5 w-2.5 stroke-current"
              strokeWidth="1.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="1.5" y1="1.5" x2="10.5" y2="10.5" />
              <line x1="10.5" y1="1.5" x2="1.5" y2="10.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* App Content */}
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>

      {/* Bottom-right resize handle */}
      {!win.isMaximized && (
        <div
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-full w-full text-[var(--os-text-muted)] opacity-50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <line x1="6" y1="14" x2="14" y2="6" />
            <line x1="10" y1="14" x2="14" y2="10" />
          </svg>
        </div>
      )}
    </section>
  );
}
