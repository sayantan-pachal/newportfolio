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
        top: `${DESKTOP_HEADER_HEIGHT}px`,
        left: 0,
        width: "100vw",
        height: `calc(100vh - ${DESKTOP_HEADER_HEIGHT + DESKTOP_TASKBAR_HEIGHT}px)`,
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
      className={`fixed flex flex-col overflow-hidden transition-[opacity,transform] duration-150 ${
        win.isMaximized ? "rounded-none" : "rounded-xl"
      } ${win.isMinimized ? "hidden" : "flex"} ${
        isActive
          ? "border border-[var(--border-active)] bg-[var(--surface-window-active)] shadow-[0_24px_60px_rgba(0,0,0,0.6),0_0_0_1px_rgba(56,189,248,0.2)]"
          : "border border-[var(--border-subtle)] bg-[var(--surface-window)] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
      } backdrop-blur-[18px]`}
    >
      {/* Window Titlebar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={() => toggleMaximize(id)}
        className="flex h-10 shrink-0 cursor-grab select-none items-center justify-between border-b border-[var(--border-subtle)] bg-white/[0.03] pl-3.5 pr-1.5 active:cursor-grabbing"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/5"
            style={{ color: app.accentColor }}
          >
            <AppIcon id={id} className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-[13px] font-medium text-[var(--text-primary)]">
            {app.name}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => minimizeApp(id)}
            aria-label={`Minimize ${app.name}`}
            title="Minimize"
            className="flex h-7 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)]"
          >
            <span className="block h-[1.5px] w-3 bg-current" />
          </button>

          <button
            type="button"
            onClick={() => toggleMaximize(id)}
            aria-label={win.isMaximized ? `Restore ${app.name}` : `Maximize ${app.name}`}
            title={win.isMaximized ? "Restore" : "Maximize"}
            className="flex h-7 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)]"
          >
            <span className="block h-2.5 w-2.5 rounded-[1px] border border-current" />
          </button>

          <button
            type="button"
            onClick={() => closeApp(id)}
            aria-label={`Close ${app.name}`}
            title="Close"
            className="flex h-7 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--accent-rose)] hover:text-white"
          >
            <svg
              viewBox="0 0 12 12"
              className="h-3 w-3 stroke-current"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="2" y1="2" x2="10" y2="10" />
              <line x1="10" y1="2" x2="2" y2="10" />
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
            className="h-full w-full text-white/25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <line x1="6" y1="14" x2="14" y2="6" />
            <line x1="10" y1="14" x2="14" y2="10" />
          </svg>
        </div>
      )}
    </section>
  );
}
