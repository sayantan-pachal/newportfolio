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
import {
  DOCUMENTS,
  OS_APPS,
  PORTFOLIO_PROFILE,
  RESUME_DOC_ID,
  type AppId,
} from "@/lib/portfolioData";
import { useSettings, type DesktopIconSize } from "@/lib/settingsStore";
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

const ICON_SIZE_METRICS: Record<
  DesktopIconSize,
  { iconClass: string; boxClass: string; labelClass: string }
> = {
  small: {
    iconClass: "h-7 w-7",
    boxClass: "h-8 w-8",
    labelClass: "text-[11px]",
  },
  medium: {
    iconClass: "h-9 w-9",
    boxClass: "h-10 w-10",
    labelClass: "text-[12px]",
  },
  large: {
    iconClass: "h-11 w-11",
    boxClass: "h-12 w-12",
    labelClass: "text-[12px]",
  },
};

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

export function DesktopShell() {
  const { settings, activeWallpaperSrc, updateSettings } = useSettings();
  const {
    isStartMenuOpen,
    desktopIconPositions,
    openApp,
    openDocument,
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
  const [showViewSubmenu, setShowViewSubmenu] = useState(false);
  const [refreshFade, setRefreshFade] = useState(false);
  const [displayedWallpaper, setDisplayedWallpaper] = useState(activeWallpaperSrc);
  const [wallpaperVisible, setWallpaperVisible] = useState(true);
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

  // Smooth crossfade whenever active wallpaper changes
  useEffect(() => {
    if (activeWallpaperSrc === displayedWallpaper) return;
    setWallpaperVisible(false);
    const t = window.setTimeout(() => {
      setDisplayedWallpaper(activeWallpaperSrc);
      setWallpaperVisible(true);
    }, 120);
    return () => window.clearTimeout(t);
  }, [activeWallpaperSrc, displayedWallpaper]);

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
      if (e.key === "Escape") {
        setContextMenu(null);
        setShowViewSubmenu(false);
      }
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
    setShowViewSubmenu(false);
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
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    if (isStartMenuOpen) closeStartMenu();
    setShowViewSubmenu(false);

    const menuW = 224;
    const menuH = 264;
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

  const triggerDesktopRefresh = () => {
    setContextMenu(null);
    setRefreshFade(true);
    window.setTimeout(() => setRefreshFade(false), 180);
  };

  const desktopApps = OS_APPS.filter((app) => app.showOnDesktop);
  const ghostPx = dragState?.moved ? cellToPx(dragState.snapCell) : null;
  const iconMetrics = ICON_SIZE_METRICS[settings.desktopIconSize];
  const fitClass =
    settings.wallpaperFit === "contain"
      ? "object-contain"
      : settings.wallpaperFit === "center"
        ? "object-none"
        : "object-cover";

  return (
    <div className="hidden h-full w-full flex-col md:flex">
      <main
        ref={mainRef}
        className="relative flex-1 overflow-hidden pl-3 pt-3"
        onContextMenu={handleDesktopContextMenu}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedIcon(null);
            setContextMenu(null);
            setShowViewSubmenu(false);
            if (isStartMenuOpen) closeStartMenu();
          }
        }}
      >
        {/* Full-bleed local raster wallpaper with crossfade */}
        <img
          src={displayedWallpaper}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full select-none transition-opacity duration-300 ${fitClass} ${
            wallpaperVisible ? "opacity-100" : "opacity-40"
          }`}
        />

        {/* Lightweight brightness dimming overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] transition-colors duration-150"
          style={{
            backgroundColor: `rgba(0, 0, 0, ${Math.max(
              0,
              (100 - settings.brightness) / 100
            )})`,
          }}
        />

        {/* Snap-to-grid target ghost preview while dragging an icon */}
        {dragState?.moved && ghostPx && (
          <div
            aria-hidden="true"
            style={{
              width: `${DESKTOP_CELL_WIDTH - 8}px`,
              height: `${DESKTOP_CELL_HEIGHT - 8}px`,
              transform: `translate3d(${ghostPx.x + 4}px, ${ghostPx.y + 4}px, 0)`,
            }}
            className="pointer-events-none absolute left-0 top-0 z-10 rounded-[6px] border border-dashed border-[var(--os-accent-ring)] bg-[var(--os-accent-soft)] transition-transform duration-75"
          />
        )}

        {/* Freeform Snap-to-Grid Windows 11 Desktop Icons */}
        <div
          className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-150 ${
            refreshFade ? "opacity-0" : "opacity-100"
          }`}
          aria-label="Desktop applications"
        >
          {desktopApps.map((app) => {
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
                className={`pointer-events-auto group absolute left-0 top-0 flex touch-none select-none flex-col items-center gap-1 rounded-[4px] border px-1.5 py-1.5 text-center focus-visible:outline-none ${
                  isDraggingThis
                    ? "z-30 cursor-grabbing border-[var(--os-accent-ring)] bg-[var(--os-accent-soft)] opacity-90 shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                    : `cursor-default transition-[transform,background-color,border-color] duration-150 ${
                        isSelected
                          ? "border-[var(--os-accent-ring)]/60 bg-[var(--os-accent-soft)]"
                          : "border-transparent hover:border-[var(--os-border-window)] hover:bg-[var(--os-hover)]"
                      }`
                }`}
              >
                <span
                  className={`pointer-events-none flex items-center justify-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)] ${iconMetrics.boxClass}`}
                >
                  <AppIcon id={app.id} className={iconMetrics.iconClass} />
                </span>
                <span
                  className={`pointer-events-none win11-icon-label font-normal leading-tight ${iconMetrics.labelClass}`}
                >
                  {app.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle bottom-right watermark */}
        <div className="win11-icon-label pointer-events-none absolute bottom-3 right-4 z-[2] text-right text-[11px] leading-snug opacity-55">
          <p>{PORTFOLIO_PROFILE.name}</p>
          <p className="text-[10px] opacity-75">
            {PORTFOLIO_PROFILE.osName} {PORTFOLIO_PROFILE.osBuild}
          </p>
        </div>

        {/* Floating App Windows */}
        {OS_APPS.map((app) => (
          <WindowFrame key={app.id} id={app.id}>
            <AppRenderer id={app.id} />
          </WindowFrame>
        ))}

        {/* Windows 11 Desktop Right-Click Context Menu */}
        {contextMenu && (
          <div
            role="menu"
            aria-label="Desktop options"
            style={{
              left: `${contextMenu.x}px`,
              top: `${contextMenu.y}px`,
            }}
            className="win11-flyout absolute z-[65] w-[224px] rounded-[8px] p-1.5 text-[12px]"
          >
            {/* View submenu */}
            <div className="relative">
              <button
                type="button"
                role="menuitem"
                onClick={() => setShowViewSubmenu((v) => !v)}
                className="flex w-full items-center justify-between rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
              >
                <span>View</span>
                <span className="text-[10px] text-[var(--os-text-muted)]">
                  {settings.desktopIconSize} ›
                </span>
              </button>

              {showViewSubmenu && (
                <div className="mt-1 space-y-0.5 rounded-[6px] border border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-1">
                  {(["large", "medium", "small"] as DesktopIconSize[]).map(
                    (size) => (
                      <button
                        key={size}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          updateSettings({ desktopIconSize: size });
                          setContextMenu(null);
                          setShowViewSubmenu(false);
                        }}
                        className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1 text-left text-[11px] capitalize hover:bg-[var(--os-hover-strong)]"
                      >
                        <span>{size} icons</span>
                        {settings.desktopIconSize === size && (
                          <span className="text-[var(--os-accent)]">•</span>
                        )}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={triggerDesktopRefresh}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
            >
              <span>Refresh</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                resetDesktopLayout();
                setSelectedIcon(null);
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
            >
              <span>Reset icon layout</span>
            </button>

            <div className="my-1 h-px bg-[var(--os-border-subtle)]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                openApp("settings", "system");
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
            >
              <span>Display settings</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                openApp("settings", "personalization");
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
            >
              <span>Personalize</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                openApp("terminal");
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-[5px] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--os-hover-strong)]"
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
            className={`win11-flyout absolute bottom-3 z-[60] w-[468px] overflow-hidden rounded-[10px] p-5 ${
              settings.taskbarAlignment === "left"
                ? "left-3"
                : "left-1/2 -translate-x-1/2"
            }`}
          >
            <div className="fluent-input mb-4 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs text-[var(--os-text-muted)]">
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="4.5" />
                <line x1="10.5" y1="10.5" x2="14" y2="14" />
              </svg>
              <span>Search apps, projects, and settings</span>
            </div>

            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-[var(--os-text-primary)]">
                Pinned
              </span>
              <button
                type="button"
                onClick={goHome}
                className="fluent-btn-secondary rounded-[4px] px-2.5 py-1 text-[11px]"
              >
                Show desktop
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {OS_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-1.5 rounded-[6px] border border-transparent p-2.5 text-center transition-colors hover:border-[var(--os-border-subtle)] hover:bg-[var(--os-hover)]"
                >
                  <AppIcon id={app.id} className="h-8 w-8" />
                  <span className="text-[11px] font-normal text-[var(--os-text-primary)]">
                    {app.shortName}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-3.5 border-t border-[var(--os-border-subtle)] pt-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-[var(--os-text-primary)]">
                  Quick Access PDFs
                </span>
                <button
                  type="button"
                  onClick={() => openApp("reader")}
                  className="text-[10px] text-[var(--os-accent)] hover:underline"
                >
                  Open Acrobat ›
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {DOCUMENTS.slice(0, 4).map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() =>
                      openDocument(doc.id === RESUME_DOC_ID ? RESUME_DOC_ID : doc.id)
                    }
                    className="flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-left text-[11px] text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
                  >
                    <span className="inline-flex h-5 w-7 shrink-0 items-center justify-center rounded-[3px] bg-[#E1251B] font-mono text-[8px] font-bold text-white">
                      PDF
                    </span>
                    <span className="truncate">{doc.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--os-border-subtle)] pt-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#60cdff] to-[#0078d4] text-[10px] font-semibold text-white">
                  SP
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-medium text-[var(--os-text-primary)]">
                    {PORTFOLIO_PROFILE.name}
                  </p>
                  <p className="text-[10px] text-[var(--os-text-muted)]">
                    {PORTFOLIO_PROFILE.university}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-text-secondary)]">
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[5px] px-2 py-1 hover:bg-[var(--os-hover-strong)] hover:text-[var(--os-text-primary)]"
                >
                  GitHub ↗
                </a>
                <button
                  type="button"
                  onClick={() => openApp("settings", "personalization")}
                  title="Settings"
                  aria-label="Open Settings"
                  className="flex h-8 w-8 items-center justify-center rounded-[5px] hover:bg-[var(--os-hover-strong)]"
                >
                  <AppIcon id="settings" className="h-[18px] w-[18px]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Taskbar />
    </div>
  );
}
