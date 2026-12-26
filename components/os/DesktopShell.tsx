"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { Taskbar } from "./Taskbar";
import { AppIcon } from "./AppIcon";
import { WindowFrame } from "@/components/window/WindowFrame";
import { AppRenderer } from "@/components/apps/AppRenderer";
import { OS_APPS, PORTFOLIO_PROFILE, type AppId } from "@/lib/portfolioData";
import {
  DESKTOP_CELL_HEIGHT,
  DESKTOP_CELL_WIDTH,
  DESKTOP_GRID_PADDING,
  findNearestFreeCell,
  useWindowManager,
  type DesktopIconCell,
} from "@/lib/windowStore";

interface DragState {
  id: AppId;
  pointerId: number;
  startX: number;
  startY: number;
  originPxX: number;
  originPxY: number;
  currentPxX: number;
  currentPxY: number;
  moved: boolean;
  snapCell: DesktopIconCell;
}

interface ContextMenuState {
  x: number;
  y: number;
}

const DRAG_THRESHOLD_PX = 5;

function cellToPx(cell: DesktopIconCell): { x: number; y: number } {
  return {
    x: DESKTOP_GRID_PADDING + cell.col * DESKTOP_CELL_WIDTH,
    y: DESKTOP_GRID_PADDING + cell.row * DESKTOP_CELL_HEIGHT,
  };
}

function pxToCell(
  x: number,
  y: number,
  maxCols: number,
  maxRows: number
): DesktopIconCell {
  const col = Math.round((x - DESKTOP_GRID_PADDING) / DESKTOP_CELL_WIDTH);
  const row = Math.round((y - DESKTOP_GRID_PADDING) / DESKTOP_CELL_HEIGHT);
  return {
    col: Math.min(Math.max(0, col), Math.max(0, maxCols - 1)),
    row: Math.min(Math.max(0, row), Math.max(0, maxRows - 1)),
  };
}

function WindowsBloomBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Luminous layered folded-petal Windows 11 Bloom silhouette */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id="bloom-petal-1" cx="40%" cy="54%" r="55%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.58" />
            <stop offset="45%" stopColor="#0078d4" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#071126" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bloom-petal-2" cx="62%" cy="44%" r="52%">
            <stop offset="0%" stopColor="#60cdff" stopOpacity="0.48" />
            <stop offset="40%" stopColor="#4f46e5" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#071126" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bloom-petal-3" cx="52%" cy="66%" r="50%">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#4f46e5" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#071126" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bloom-ribbons" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0078d4" stopOpacity="0.65" />
            <stop offset="48%" stopColor="#38bdf8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        <ellipse
          cx="580"
          cy="495"
          rx="460"
          ry="270"
          transform="rotate(-18 580 495)"
          fill="url(#bloom-petal-1)"
          className="win11-bloom-petal"
        />
        <ellipse
          cx="860"
          cy="415"
          rx="440"
          ry="255"
          transform="rotate(14 860 415)"
          fill="url(#bloom-petal-2)"
          className="win11-bloom-petal"
        />
        <ellipse
          cx="730"
          cy="600"
          rx="420"
          ry="230"
          fill="url(#bloom-petal-3)"
          className="win11-bloom-petal"
        />

        {/* Crisp luminous folded center petals */}
        <path
          d="M360 590 C510 295, 765 270, 995 435 C845 405, 650 435, 490 645 Z"
          fill="url(#bloom-ribbons)"
          opacity="0.58"
        />
        <path
          d="M445 620 C600 410, 825 405, 1065 545 C875 535, 695 570, 535 675 Z"
          fill="#4f46e5"
          opacity="0.42"
        />
        <path
          d="M620 275 C735 385, 810 515, 775 690 C880 560, 900 410, 770 255 Z"
          fill="#38bdf8"
          opacity="0.28"
        />
        <path
          d="M520 510 C610 385, 745 365, 885 430 C775 430, 665 465, 585 565 Z"
          fill="#60cdff"
          opacity="0.26"
        />
      </svg>

      {/* Gentle vignette so the Bloom stays vivid behind Mica windows */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, transparent 45%, rgba(5, 10, 24, 0.42) 100%)",
        }}
      />
    </div>
  );
}

export function DesktopShell() {
  const {
    isStartMenuOpen,
    desktopIconPositions,
    openApp,
    closeStartMenu,
    goHome,
    moveDesktopIcon,
    resetDesktopLayout,
  } = useWindowManager();

  const mainRef = useRef<HTMLElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [bounds, setBounds] = useState<{
    width: number;
    height: number;
    maxCols: number;
    maxRows: number;
  }>({
    width: 1280,
    height: 720,
    maxCols: 14,
    maxRows: 7,
  });

  // Track desktop workspace dimensions to compute grid bounds & clamp icons
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const usableW = Math.max(
        DESKTOP_CELL_WIDTH,
        rect.width - DESKTOP_GRID_PADDING * 2
      );
      const usableH = Math.max(
        DESKTOP_CELL_HEIGHT,
        rect.height - DESKTOP_GRID_PADDING * 2
      );
      setBounds({
        width: rect.width,
        height: rect.height,
        maxCols: Math.max(1, Math.floor(usableW / DESKTOP_CELL_WIDTH)),
        maxRows: Math.max(1, Math.floor(usableH / DESKTOP_CELL_HEIGHT)),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Dismiss context menu on Escape
  useEffect(() => {
    if (!contextMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contextMenu]);

  const getClampedCell = (cell: DesktopIconCell): DesktopIconCell => ({
    col: Math.min(Math.max(0, cell.col), Math.max(0, bounds.maxCols - 1)),
    row: Math.min(Math.max(0, cell.row), Math.max(0, bounds.maxRows - 1)),
  });

  const handleIconPointerDown = (
    e: PointerEvent<HTMLButtonElement>,
    id: AppId
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setContextMenu(null);
    if (isStartMenuOpen) closeStartMenu();

    const cell = getClampedCell(desktopIconPositions[id]);
    const origin = cellToPx(cell);
    const state: DragState = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originPxX: origin.x,
      originPxY: origin.y,
      currentPxX: origin.x,
      currentPxY: origin.y,
      moved: false,
      snapCell: cell,
    };

    dragRef.current = state;
    setSelectedIcon(id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleIconPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;

    const dx = e.clientX - active.startX;
    const dy = e.clientY - active.startY;
    const moved = active.moved || Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX;
    if (!moved) return;

    const maxPxX = Math.max(
      DESKTOP_GRID_PADDING,
      bounds.width - DESKTOP_GRID_PADDING - DESKTOP_CELL_WIDTH
    );
    const maxPxY = Math.max(
      DESKTOP_GRID_PADDING,
      bounds.height - DESKTOP_GRID_PADDING - DESKTOP_CELL_HEIGHT
    );

    const nextX = Math.min(
      Math.max(DESKTOP_GRID_PADDING, active.originPxX + dx),
      maxPxX
    );
    const nextY = Math.min(
      Math.max(DESKTOP_GRID_PADDING, active.originPxY + dy),
      maxPxY
    );

    const rawCell = pxToCell(nextX, nextY, bounds.maxCols, bounds.maxRows);
    const snapCell = findNearestFreeCell(
      rawCell,
      active.id,
      desktopIconPositions,
      bounds.maxCols,
      bounds.maxRows
    );

    const updated: DragState = {
      ...active,
      currentPxX: nextX,
      currentPxY: nextY,
      moved: true,
      snapCell,
    };
    dragRef.current = updated;
    setDragState(updated);
  };

  const handleIconPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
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
      moveDesktopIcon(active.id, active.snapCell, {
        maxCols: bounds.maxCols,
        maxRows: bounds.maxRows,
      });
    } else {
      openApp(active.id);
    }
  };

  const handleIconPointerCancel = (e: PointerEvent<HTMLButtonElement>) => {
    const active = dragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragState(null);
  };

  const handleDesktopContextMenu = (e: MouseEvent<HTMLElement>) => {
    // Only open context menu on empty desktop wallpaper (not inside windows, icons, or menus)
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    if (isStartMenuOpen) closeStartMenu();

    const menuW = 210;
    const menuH = 132;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(
      Math.max(8, e.clientX - rect.left),
      Math.max(8, rect.width - menuW - 8)
    );
    const y = Math.min(
      Math.max(8, e.clientY - rect.top),
      Math.max(8, rect.height - menuH - 8)
    );
    setContextMenu({ x, y });
  };

  const ghostPx = dragState?.moved ? cellToPx(dragState.snapCell) : null;

  return (
    <div className="hidden h-full w-full flex-col md:flex">
      <main
        ref={mainRef}
        className="relative flex-1 overflow-hidden"
        onContextMenu={handleDesktopContextMenu}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedIcon(null);
            setContextMenu(null);
            if (isStartMenuOpen) closeStartMenu();
          }
        }}
      >
        {/* Authentic Windows 11 Dark Bloom wallpaper */}
        <WindowsBloomBackdrop />

        {/* Snap-to-grid target ghost preview while dragging an icon */}
        {dragState?.moved && ghostPx && (
          <div
            aria-hidden="true"
            style={{
              width: `${DESKTOP_CELL_WIDTH - 8}px`,
              height: `${DESKTOP_CELL_HEIGHT - 8}px`,
              transform: `translate3d(${ghostPx.x + 4}px, ${ghostPx.y + 4}px, 0)`,
            }}
            className="pointer-events-none absolute left-0 top-0 z-10 rounded-[6px] border border-dashed border-[#60cdff]/55 bg-[#60cdff]/10 transition-transform duration-75"
          />
        )}

        {/* Freeform Snap-to-Grid Windows 11 Desktop Icons */}
        <div
          className="pointer-events-none absolute inset-0 z-10"
          aria-label="Desktop applications"
        >
          {OS_APPS.map((app) => {
            const isSelected = selectedIcon === app.id;
            const isDraggingThis =
              dragState?.id === app.id && dragState.moved;
            const clamped = getClampedCell(desktopIconPositions[app.id]);
            const restPx = cellToPx(clamped);
            const renderX = isDraggingThis ? dragState.currentPxX : restPx.x;
            const renderY = isDraggingThis ? dragState.currentPxY : restPx.y;

            return (
              <button
                key={app.id}
                type="button"
                data-desktop-icon={app.id}
                onPointerDown={(e) => handleIconPointerDown(e, app.id)}
                onPointerMove={handleIconPointerMove}
                onPointerUp={handleIconPointerUp}
                onPointerCancel={handleIconPointerCancel}
                onClick={(e) => {
                  // Keyboard activation (Enter/Space); pointer clicks are handled in onPointerUp
                  if (e.detail === 0) {
                    setSelectedIcon(app.id);
                    openApp(app.id);
                  }
                }}
                style={{
                  width: `${DESKTOP_CELL_WIDTH - 8}px`,
                  transform: `translate3d(${renderX + 4}px, ${renderY + 4}px, 0)${
                    isDraggingThis ? " scale(1.06)" : ""
                  }`,
                }}
                className={`pointer-events-auto group absolute left-0 top-0 flex touch-none select-none flex-col items-center gap-1 rounded-[4px] border px-2 py-1.5 text-center focus-visible:outline-none ${
                  isDraggingThis
                    ? "z-30 cursor-grabbing border-[#60cdff]/45 bg-white/[0.14] opacity-85 shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                    : `cursor-default transition-[transform,background-color,border-color] duration-150 ${
                        isSelected
                          ? "border-white/[0.18] bg-white/[0.10]"
                          : "border-transparent hover:border-white/[0.14] hover:bg-white/[0.08]"
                      }`
                }`}
              >
                <span className="pointer-events-none flex h-10 w-10 items-center justify-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.55)]">
                  <AppIcon id={app.id} className="h-9 w-9" />
                </span>
                <span className="pointer-events-none win11-icon-label text-[12px] font-normal leading-tight text-white">
                  {app.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle bottom-right watermark */}
        <div className="pointer-events-none absolute bottom-3 right-4 z-0 text-right text-[11px] leading-snug text-white/30">
          <p>{PORTFOLIO_PROFILE.name}</p>
          <p className="text-[10px] text-white/20">Portfolio OS</p>
        </div>

        {/* Floating App Windows */}
        {OS_APPS.map((app) => (
          <WindowFrame key={app.id} id={app.id}>
            <AppRenderer id={app.id} />
          </WindowFrame>
        ))}

        {/* Desktop Right-Click Context Menu */}
        {contextMenu && (
          <div
            role="menu"
            aria-label="Desktop options"
            style={{
              left: `${contextMenu.x}px`,
              top: `${contextMenu.y}px`,
            }}
            className="win11-mica-window absolute z-[65] w-[210px] overflow-hidden rounded-[8px] p-1.5 text-xs text-[#f8fafc]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                resetDesktopLayout();
                setSelectedIcon(null);
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-3 py-2 text-left transition-colors hover:bg-white/[0.1]"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 fill-none stroke-[#60cdff]"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2.5 8a5.5 5.5 0 1 1 1.6 3.9" />
                <polyline points="2.5 4.5 2.5 8 6 8" />
              </svg>
              <span>Reset icon layout</span>
            </button>

            <div className="my-1 h-px bg-white/[0.08]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                goHome();
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-3 py-2 text-left text-[#cbd5e1] transition-colors hover:bg-white/[0.1] hover:text-white"
            >
              <span>Show desktop</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                openApp("terminal");
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-3 py-2 text-left text-[#cbd5e1] transition-colors hover:bg-white/[0.1] hover:text-white"
            >
              <span>Open in Terminal</span>
            </button>
          </div>
        )}

        {/* Windows 11 Start Menu Popup */}
        {isStartMenuOpen && (
          <div
            role="dialog"
            aria-label="Start Menu"
            className="win11-mica-window absolute bottom-3 left-1/2 z-[60] w-[460px] -translate-x-1/2 overflow-hidden rounded-[10px] p-5"
          >
            <div className="mb-4 flex items-center gap-2 rounded-full border border-white/[0.1] bg-[rgba(15,19,28,0.7)] px-3.5 py-2 text-xs text-white/60">
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="4.5" />
                <line x1="10.5" y1="10.5" x2="14" y2="14" />
              </svg>
              <span>Search apps, projects, and skills</span>
            </div>

            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-white/90">
                Pinned
              </span>
              <button
                type="button"
                onClick={goHome}
                className="rounded-[4px] border border-white/[0.1] bg-white/[0.06] px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/[0.12]"
              >
                Show desktop
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {OS_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-2 rounded-[6px] border border-transparent p-3 text-center transition-colors hover:border-white/[0.08] hover:bg-white/[0.08]"
                >
                  <AppIcon id={app.id} className="h-8 w-8" />
                  <span className="text-[11px] font-normal text-white/90">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-white/80">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#60cdff] to-[#0067c0] text-[10px] font-semibold text-white">
                  SP
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-medium text-white">
                    {PORTFOLIO_PROFILE.name}
                  </p>
                  <p className="text-[10px] text-white/50">
                    {PORTFOLIO_PROFILE.university}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-white/70">
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#60cdff]"
                >
                  GitHub ↗
                </a>
                <a
                  href={PORTFOLIO_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#60cdff]"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      <Taskbar />
    </div>
  );
}
