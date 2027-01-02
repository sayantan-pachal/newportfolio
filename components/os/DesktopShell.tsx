"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { Taskbar } from "./Taskbar";
import { AppIcon, ShortcutBadge } from "./AppIcon";
import { StartMenu } from "./StartMenu";
import { SearchPanel } from "./SearchPanel";
import { WindowFrame } from "@/components/window/WindowFrame";
import { AppRenderer } from "@/components/apps/AppRenderer";
import {
  OS_APPS,
  PORTFOLIO_PROFILE,
  type AppId,
} from "@/lib/portfolioData";
import { useSettings, type DesktopIconSize } from "@/lib/settingsStore";
import {
  DESKTOP_CELL_HEIGHT,
  DESKTOP_CELL_WIDTH,
  DESKTOP_GRID_PADDING,
  findNearestFreeCell,
  normalizeDesktopLayout,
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
  {
    cellW: number;
    cellH: number;
    iconClass: string;
    boxClass: string;
    badgeClass: string;
    labelClass: string;
  }
> = {
  small: {
    cellW: 70,
    cellH: 84,
    iconClass: "h-8 w-8",
    boxClass: "h-8 w-8",
    badgeClass: "h-2.5 w-2.5",
    labelClass: "text-[11px]",
  },
  medium: {
    cellW: DESKTOP_CELL_WIDTH, // 78px
    cellH: DESKTOP_CELL_HEIGHT, // 94px
    iconClass: "h-10 w-10",
    boxClass: "h-10 w-10",
    badgeClass: "h-3 w-3",
    labelClass: "text-[11.5px]",
  },
  large: {
    cellW: 96,
    cellH: 112,
    iconClass: "h-[52px] w-[52px]",
    boxClass: "h-[52px] w-[52px]",
    badgeClass: "h-3.5 w-3.5",
    labelClass: "text-[12px]",
  },
};

// System shell icons (This PC / File Explorer) omit the shortcut arrow badge
const SYSTEM_SHELL_ICONS = new Set<AppId>(["about", "projects"]);

function cellToPx(
  cell: DesktopIconCell,
  cellW: number,
  cellH: number
): { x: number; y: number } {
  return {
    x: DESKTOP_GRID_PADDING + cell.col * cellW,
    y: DESKTOP_GRID_PADDING + cell.row * cellH,
  };
}

function pxToCell(
  x: number,
  y: number,
  maxCols: number,
  maxRows: number,
  cellW: number,
  cellH: number
): DesktopIconCell {
  const col = Math.round((x - DESKTOP_GRID_PADDING) / cellW);
  const row = Math.round((y - DESKTOP_GRID_PADDING) / cellH);
  return {
    col: Math.min(Math.max(0, col), Math.max(0, maxCols - 1)),
    row: Math.min(Math.max(0, row), Math.max(0, maxRows - 1)),
  };
}

export function DesktopShell() {
  const { settings, activeWallpaperSrc, updateSettings } = useSettings();
  const {
    activeShellPanel,
    isStartMenuOpen,
    isSearchOpen,
    desktopIconPositions,
    openApp,
    closeShellPanels,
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
    height: 560,
    maxCols: 14,
    maxRows: 5,
  });

  // Strict unique-cell normalization on every render / resize / hydration
  const normalizedPositions = useMemo(
    () =>
      normalizeDesktopLayout(
        desktopIconPositions,
        bounds.maxCols,
        bounds.maxRows
      ),
    [desktopIconPositions, bounds.maxCols, bounds.maxRows]
  );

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

  const iconMetrics = ICON_SIZE_METRICS[settings.desktopIconSize];
  const activeCellW = iconMetrics.cellW;
  const activeCellH = iconMetrics.cellH;

  // Track desktop workspace dimensions to compute grid bounds & clamp icons
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const usableW = Math.max(
        activeCellW,
        rect.width - DESKTOP_GRID_PADDING * 2
      );
      const usableH = Math.max(
        activeCellH,
        rect.height - DESKTOP_GRID_PADDING * 2
      );
      setBounds({
        width: rect.width,
        height: rect.height,
        maxCols: Math.max(1, Math.floor(usableW / activeCellW)),
        maxRows: Math.max(1, Math.floor(usableH / activeCellH)),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeCellW, activeCellH]);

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

  const handleIconPointerDown = (
    e: PointerEvent<HTMLButtonElement>,
    id: AppId
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setContextMenu(null);
    setShowViewSubmenu(false);
    if (activeShellPanel !== "none") closeShellPanels();

    const cell = normalizedPositions[id];
    const origin = cellToPx(cell, activeCellW, activeCellH);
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
      bounds.width - DESKTOP_GRID_PADDING - activeCellW
    );
    const maxPxY = Math.max(
      DESKTOP_GRID_PADDING,
      bounds.height - DESKTOP_GRID_PADDING - activeCellH
    );

    const nextX = Math.min(
      Math.max(DESKTOP_GRID_PADDING, active.originPxX + dx),
      maxPxX
    );
    const nextY = Math.min(
      Math.max(DESKTOP_GRID_PADDING, active.originPxY + dy),
      maxPxY
    );

    const rawCell = pxToCell(
      nextX,
      nextY,
      bounds.maxCols,
      bounds.maxRows,
      activeCellW,
      activeCellH
    );
    const snapCell = findNearestFreeCell(
      rawCell,
      active.id,
      normalizedPositions,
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
    if (activeShellPanel !== "none") closeShellPanels();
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
  const ghostPx = dragState?.moved
    ? cellToPx(dragState.snapCell, activeCellW, activeCellH)
    : null;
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
        className="relative flex-1 overflow-hidden"
        onContextMenu={handleDesktopContextMenu}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedIcon(null);
            setContextMenu(null);
            setShowViewSubmenu(false);
            if (activeShellPanel !== "none") closeShellPanels();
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
              width: `${activeCellW - 4}px`,
              height: `${activeCellH - 4}px`,
              transform: `translate3d(${ghostPx.x + 2}px, ${ghostPx.y + 2}px, 0)`,
            }}
            className="pointer-events-none absolute left-0 top-0 z-10 rounded-[3px] border border-dashed border-[var(--os-accent-ring)] bg-white/[0.10] transition-transform duration-75"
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
            const cell = normalizedPositions[app.id];
            const restPx = cellToPx(cell, activeCellW, activeCellH);
            const renderX = isDraggingThis ? dragState.currentPxX : restPx.x;
            const renderY = isDraggingThis ? dragState.currentPxY : restPx.y;
            const showShortcut = !SYSTEM_SHELL_ICONS.has(app.id);

            return (
              <button
                key={app.id}
                type="button"
                data-desktop-icon={app.id}
                title={app.name}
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
                  width: `${activeCellW - 4}px`,
                  transform: `translate3d(${renderX + 2}px, ${renderY + 2}px, 0)${
                    isDraggingThis ? " scale(1.04)" : ""
                  }`,
                }}
                className={`pointer-events-auto group absolute left-0 top-0 flex touch-none select-none flex-col items-center rounded-[3px] border px-1 py-1.5 text-center focus-visible:border-white/[0.28] focus-visible:bg-white/[0.08] focus-visible:outline-none ${
                  isDraggingThis
                    ? "z-30 cursor-grabbing border-white/[0.3] bg-white/[0.16] opacity-90 shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
                    : `cursor-default transition-[transform,background-color,border-color] duration-150 ${
                        isSelected
                          ? "border-white/[0.28] bg-white/[0.16]"
                          : "border-transparent hover:border-white/[0.18] hover:bg-white/[0.10]"
                      }`
                }`}
              >
                <span
                  className={`pointer-events-none relative flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] ${iconMetrics.boxClass}`}
                >
                  <AppIcon id={app.id} className={iconMetrics.iconClass} />
                  {showShortcut && (
                    <ShortcutBadge
                      className={`absolute bottom-[1px] left-[1px] ${iconMetrics.badgeClass}`}
                    />
                  )}
                </span>
                <span
                  className={`pointer-events-none win11-icon-label mt-[3px] line-clamp-2 break-words font-normal leading-[1.28] ${iconMetrics.labelClass}`}
                >
                  {app.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle bottom-right watermark with real brand logo */}
        <div className="win11-icon-label pointer-events-none absolute bottom-3 right-4 z-[2] flex items-center gap-2 text-right text-[11px] leading-snug opacity-65">
          <div>
            <p>{PORTFOLIO_PROFILE.name}</p>
            <p className="text-[10px] opacity-80">
              {PORTFOLIO_PROFILE.osName} {PORTFOLIO_PROFILE.osBuild}
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/logo.svg"
            alt=""
            aria-hidden="true"
            className="h-5 w-6 object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
          />
        </div>

        {/* Floating App Windows */}
        {OS_APPS.map((app) => (
          <WindowFrame key={app.id} id={app.id}>
            <AppRenderer id={app.id} shell="desktop" />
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

        {/* Windows 11 Start Menu & Search Flyouts */}
        {isStartMenuOpen && <StartMenu />}
        {isSearchOpen && <SearchPanel />}
      </main>

      <Taskbar />
    </div>
  );
}
