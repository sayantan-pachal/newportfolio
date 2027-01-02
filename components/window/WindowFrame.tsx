"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AppIcon } from "@/components/os/AppIcon";
import {
  DESKTOP_HEADER_HEIGHT,
  DESKTOP_TASKBAR_HEIGHT,
  useWindowManager,
} from "@/lib/windowStore";
import type { AppId } from "@/lib/portfolioData";

interface WindowDragHandlers {
  onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLDivElement>) => void;
  onDoubleClick: () => void;
}

const WindowDragContext = createContext<WindowDragHandlers | null>(null);

export function useWindowDragHandlers(): WindowDragHandlers | null {
  return useContext(WindowDragContext);
}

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
  const useSeamlessChrome = id === "settings" || id === "browser";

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

  const handleTitlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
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
    },
    [focusApp, id, win.isMaximized, win.position.x, win.position.y]
  );

  const handleTitlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const maxX = Math.max(0, window.innerWidth - 180);
      const maxY = Math.max(
        DESKTOP_HEADER_HEIGHT,
        window.innerHeight - DESKTOP_TASKBAR_HEIGHT - 44
      );

      updatePosition(id, {
        x: Math.min(
          Math.max(-win.size.width + 160, dragRef.current.originX + dx),
          maxX
        ),
        y: Math.min(
          Math.max(DESKTOP_HEADER_HEIGHT, dragRef.current.originY + dy),
          maxY
        ),
      });
    },
    [id, updatePosition, win.size.width]
  );

  const handleTitlePointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      dragRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
    },
    []
  );

  const dragHandlers = useMemo<WindowDragHandlers>(
    () => ({
      onPointerDown: handleTitlePointerDown,
      onPointerMove: handleTitlePointerMove,
      onPointerUp: handleTitlePointerUp,
      onDoubleClick: () => toggleMaximize(id),
    }),
    [
      handleTitlePointerDown,
      handleTitlePointerMove,
      handleTitlePointerUp,
      id,
      toggleMaximize,
    ]
  );

  if (!win.isOpen) return null;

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
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
  };

  const frameStyle = win.isMaximized
    ? {
        top: 0,
        left: 0,
        width: "100vw",
        height: `calc(100vh - ${DESKTOP_TASKBAR_HEIGHT}px)`,
        zIndex: win.zIndex,
        boxShadow: "none",
      }
    : {
        top: `${win.position.y}px`,
        left: `${win.position.x}px`,
        width: `${win.size.width}px`,
        height: `${win.size.height}px`,
        zIndex: win.zIndex,
      };

  const windowSurfaceClass = useSeamlessChrome
    ? isActive
      ? "win11-settings-window"
      : "win11-settings-window-inactive"
    : isActive
      ? "win11-mica-window"
      : "win11-mica-window-inactive";

  const captionButtons = (
    <div
      className="flex h-full shrink-0 items-stretch"
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          minimizeApp(id);
        }}
        aria-label={`Minimize ${app.name}`}
        title="Minimize"
        className="flex h-full w-[46px] items-center justify-center rounded-none text-[var(--os-text-secondary)] transition-colors hover:bg-black/[0.06] hover:text-[var(--os-text-primary)] dark:hover:bg-white/[0.08]"
      >
        <svg
          viewBox="0 0 10 10"
          className="h-[10px] w-[10px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          aria-hidden="true"
        >
          <line x1="0" y1="5" x2="10" y2="5" />
        </svg>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleMaximize(id);
        }}
        aria-label={
          win.isMaximized ? `Restore ${app.name}` : `Maximize ${app.name}`
        }
        title={win.isMaximized ? "Restore Down" : "Maximize"}
        className="flex h-full w-[46px] items-center justify-center rounded-none text-[var(--os-text-secondary)] transition-colors hover:bg-black/[0.06] hover:text-[var(--os-text-primary)] dark:hover:bg-white/[0.08]"
      >
        {win.isMaximized ? (
          <svg
            viewBox="0 0 10 10"
            className="h-[10px] w-[10px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            aria-hidden="true"
          >
            <rect x="2.5" y="0.5" width="7" height="7" />
            <rect
              x="0.5"
              y="2.5"
              width="7"
              height="7"
              style={{
                fill: useSeamlessChrome
                  ? "var(--settings-mica)"
                  : "var(--os-surface-titlebar)",
              }}
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 10 10"
            className="h-[10px] w-[10px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            aria-hidden="true"
          >
            <rect x="0.5" y="0.5" width="9" height="9" />
          </svg>
        )}
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          closeApp(id);
        }}
        aria-label={`Close ${app.name}`}
        title="Close"
        className={`flex h-full w-[46px] items-center justify-center text-[var(--os-text-secondary)] transition-colors hover:bg-[#c42b1c] hover:text-white active:bg-[#a62216] ${
          win.isMaximized ? "rounded-none" : "rounded-none rounded-tr-[8px]"
        }`}
      >
        <svg
          viewBox="0 0 10 10"
          className="h-[10px] w-[10px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          aria-hidden="true"
        >
          <path d="M0.5 0.5 L9.5 9.5 M9.5 0.5 L0.5 9.5" />
        </svg>
      </button>
    </div>
  );

  return (
    <section
      aria-label={`${app.name} window`}
      style={frameStyle}
      onMouseDown={() => focusApp(id)}
      className={`fixed flex-col overflow-hidden transition-[border-radius,opacity] duration-150 ${
        win.isMaximized ? "rounded-none border-0" : "rounded-[8px]"
      } ${win.isMinimized ? "hidden" : "flex"} ${windowSurfaceClass}`}
    >
      {useSeamlessChrome ? (
        /* Seamless Windows 11 Settings chrome: caption buttons float flush top-right with no divider */
        <div className="pointer-events-auto absolute right-0 top-0 z-30 h-9">
          {captionButtons}
        </div>
      ) : (
        /* Default Windows 11 Mica Titlebar (h-9 = 36px, caption buttons flush top-right) */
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

          {captionButtons}
        </div>
      )}

      {/* App Content */}
      <WindowDragContext.Provider value={dragHandlers}>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </WindowDragContext.Provider>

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
