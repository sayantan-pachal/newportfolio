"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  APP_REGISTRY,
  DOCUMENTS,
  getDocumentById,
  isValidAppId,
  OS_APPS,
  RESUME_DOC_ID,
  type AppId,
  type OSAppDefinition,
} from "./portfolioData";

export interface WindowPosition {
  x: number;
  y: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

export interface DesktopIconCell {
  col: number;
  row: number;
}

export type DesktopIconPositions = Record<AppId, DesktopIconCell>;

export interface ReaderTab {
  docId: string;
  title: string;
}

export interface WindowState {
  id: AppId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: WindowPosition;
  size: WindowSize;
  routeStack: string[];
}

export type ShellPanel = "none" | "start" | "search" | "quickSettings";

export interface WindowManagerState {
  apps: Record<AppId, OSAppDefinition>;
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  topZIndex: number;
  activeShellPanel: ShellPanel;
  searchSeedQuery: string;
  lockRequestNonce: number;
  isRecentsOpen: boolean;
  desktopIconPositions: DesktopIconPositions;
  taskbarOrder: AppId[];
  readerTabs: ReaderTab[];
  activeReaderTabId: string | "home";
  recentDocIds: string[];
  starredDocIds: string[];
}

export interface WindowManagerContextValue extends WindowManagerState {
  isStartMenuOpen: boolean;
  isSearchOpen: boolean;
  isQuickSettingsOpen: boolean;
  openApp: (id: AppId, initialSubPath?: string) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  focusApp: (id: AppId) => void;
  updatePosition: (id: AppId, pos: WindowPosition) => void;
  updateSize: (id: AppId, size: WindowSize) => void;
  pushRoute: (id: AppId, subPath: string) => void;
  handleBack: () => void;
  goHome: () => void;
  toggleStartMenu: () => void;
  toggleSearchPanel: () => void;
  toggleQuickSettings: () => void;
  openSearchWithQuery: (query?: string) => void;
  clearSearchSeedQuery: () => void;
  closeStartMenu: () => void;
  closeShellPanels: () => void;
  requestLockScreen: () => void;
  toggleRecents: () => void;
  closeAllApps: () => void;
  moveDesktopIcon: (
    id: AppId,
    target: DesktopIconCell,
    bounds: { maxCols: number; maxRows: number }
  ) => void;
  reorderTaskbar: (nextOrder: AppId[]) => void;
  resetDesktopLayout: () => void;
  openDocument: (docId: string) => void;
  closeReaderTab: (docId: string) => void;
  setActiveReaderTab: (tabId: string | "home") => void;
  toggleStarDocument: (docId: string) => void;
}

export const DEFAULT_WINDOW_SIZE: WindowSize = {
  width: 820,
  height: 520,
};

export const WINDOW_CASCADE_OFFSET = 28;
export const DESKTOP_TASKBAR_HEIGHT = 48;
export const DESKTOP_HEADER_HEIGHT = 0;

export const DESKTOP_GRID_PADDING = 16;
export const DESKTOP_CELL_WIDTH = 88;
export const DESKTOP_CELL_HEIGHT = 96;

export const DESKTOP_LAYOUT_STORAGE_KEY = "sayantanos_desktop_layout_v2";
export const TASKBAR_ORDER_STORAGE_KEY = "sayantan_os_taskbar_order_v1";
export const READER_STORAGE_KEY = "sayantanos_reader_v1";

const MAX_RECENT_DOCS = 12;
const DEFAULT_MAX_ROWS_PER_COL = 5;

export const DEFAULT_TASKBAR_ORDER: AppId[] = OS_APPS.filter(
  (app) => app.pinnedOnTaskbar
).map((app) => app.id);

export const DEFAULT_STARRED_DOC_IDS: string[] = DOCUMENTS.filter(
  (doc) => doc.pinnedToQuickAccess
).map((doc) => doc.id);

/**
 * Exact canonical default desktop icon grid:
 * Col 0: About Me (0,0), Adobe Acrobat (0,1), File Explorer (0,2), GitHub (0,3), Terminal (0,4)
 * Col 1: Contact (1,0)
 */
export function getDefaultIconPositions(): DesktopIconPositions {
  return {
    about: { col: 0, row: 0 },
    reader: { col: 0, row: 1 },
    projects: { col: 0, row: 2 },
    github: { col: 0, row: 3 },
    terminal: { col: 0, row: 4 },
    contact: { col: 1, row: 0 },
    settings: { col: 1, row: 1 },
  };
}

function findFreeCellInSet(
  target: DesktopIconCell,
  occupied: Set<string>,
  maxCols: number,
  maxRows: number
): DesktopIconCell {
  const safeMaxCols = Math.max(1, maxCols);
  const safeMaxRows = Math.max(1, maxRows);
  const startCol = Math.min(Math.max(0, target.col), safeMaxCols - 1);
  const startRow = Math.min(Math.max(0, target.row), safeMaxRows - 1);

  if (!occupied.has(`${startCol},${startRow}`)) {
    return { col: startCol, row: startRow };
  }

  // BFS outward preferring nearest free cell within viewport bounds
  const queue: DesktopIconCell[] = [{ col: startCol, row: startRow }];
  const visited = new Set<string>([`${startCol},${startRow}`]);
  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const [dc, dr] of dirs) {
      const nc = current.col + dc;
      const nr = current.row + dr;
      if (nc < 0 || nr < 0 || nc >= safeMaxCols || nr >= safeMaxRows) continue;
      const key = `${nc},${nr}`;
      if (visited.has(key)) continue;
      if (!occupied.has(key)) {
        return { col: nc, row: nr };
      }
      visited.add(key);
      queue.push({ col: nc, row: nr });
    }
  }

  // Fallback: column-major scan outside tight initial area
  for (let c = 0; c < safeMaxCols + 4; c++) {
    for (let r = 0; r < safeMaxRows; r++) {
      if (!occupied.has(`${c},${r}`)) return { col: c, row: r };
    }
  }

  return { col: startCol, row: startRow };
}

/**
 * Strict unique-cell invariant sanitizer:
 * - Ignores unknown/stale app IDs
 * - Clamps every {col, row} inside [0..maxCols-1] x [0..maxRows-1]
 * - Guarantees NO two desktop icons ever share the same cell
 */
export function normalizeDesktopLayout(
  raw: Partial<Record<string, unknown>> | DesktopIconPositions | null | undefined,
  maxCols = 14,
  maxRows = DEFAULT_MAX_ROWS_PER_COL
): DesktopIconPositions {
  const defaults = getDefaultIconPositions();
  const safeMaxCols = Math.max(1, maxCols);
  const safeMaxRows = Math.max(1, maxRows);
  const occupied = new Set<string>();
  const result = { ...defaults };

  const desktopApps = OS_APPS.filter((app) => app.showOnDesktop);
  for (const app of desktopApps) {
    const candidate = raw ? (raw as Record<string, unknown>)[app.id] : undefined;
    let desired: DesktopIconCell = defaults[app.id];
    if (
      candidate &&
      typeof candidate === "object" &&
      typeof (candidate as DesktopIconCell).col === "number" &&
      typeof (candidate as DesktopIconCell).row === "number" &&
      Number.isFinite((candidate as DesktopIconCell).col) &&
      Number.isFinite((candidate as DesktopIconCell).row)
    ) {
      desired = {
        col: Math.max(0, Math.round((candidate as DesktopIconCell).col)),
        row: Math.max(0, Math.round((candidate as DesktopIconCell).row)),
      };
    }

    const assigned = findFreeCellInSet(desired, occupied, safeMaxCols, safeMaxRows);
    occupied.add(`${assigned.col},${assigned.row}`);
    result[app.id] = assigned;
  }

  return result;
}

export function findNearestFreeCell(
  target: DesktopIconCell,
  iconId: AppId,
  positions: DesktopIconPositions,
  maxCols: number,
  maxRows: number
): DesktopIconCell {
  const occupied = new Set<string>();
  for (const [id, cell] of Object.entries(positions) as [AppId, DesktopIconCell][]) {
    if (id === iconId || !APP_REGISTRY[id]?.showOnDesktop) continue;
    occupied.add(`${cell.col},${cell.row}`);
  }
  return findFreeCellInSet(target, occupied, maxCols, maxRows);
}

function sanitizeDesktopPositions(raw: unknown): DesktopIconPositions | null {
  if (!raw || typeof raw !== "object") return null;
  // Preserve valid high-row drops for tall monitors while enforcing unique cells;
  // DesktopShell clamps dynamically to the actual measured viewport bounds.
  return normalizeDesktopLayout(raw as Record<string, unknown>, 40, 20);
}

function sanitizeTaskbarOrder(raw: unknown): AppId[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<AppId>();
  const order: AppId[] = [];
  for (const item of raw) {
    if (
      typeof item === "string" &&
      isValidAppId(item) &&
      APP_REGISTRY[item].pinnedOnTaskbar &&
      !seen.has(item)
    ) {
      seen.add(item);
      order.push(item);
    }
  }
  for (const id of DEFAULT_TASKBAR_ORDER) {
    if (!seen.has(id)) {
      order.push(id);
    }
  }
  return order;
}

function sanitizeReaderState(raw: unknown): {
  readerTabs: ReaderTab[];
  activeReaderTabId: string | "home";
  recentDocIds: string[];
  starredDocIds: string[];
} | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  const readerTabs: ReaderTab[] = [];
  if (Array.isArray(obj.readerTabs)) {
    const seen = new Set<string>();
    for (const item of obj.readerTabs) {
      if (item && typeof item === "object") {
        const docId = (item as ReaderTab).docId;
        const doc = typeof docId === "string" ? getDocumentById(docId) : undefined;
        if (doc && !seen.has(doc.id)) {
          seen.add(doc.id);
          readerTabs.push({ docId: doc.id, title: doc.fileName });
        }
      }
    }
  }

  const recentDocIds: string[] = [];
  if (Array.isArray(obj.recentDocIds)) {
    const seen = new Set<string>();
    for (const id of obj.recentDocIds) {
      if (typeof id === "string" && getDocumentById(id) && !seen.has(id)) {
        seen.add(id);
        recentDocIds.push(id);
      }
    }
  }

  const starredDocIds: string[] = [];
  if (Array.isArray(obj.starredDocIds)) {
    const seen = new Set<string>();
    for (const id of obj.starredDocIds) {
      if (typeof id === "string" && getDocumentById(id) && !seen.has(id)) {
        seen.add(id);
        starredDocIds.push(id);
      }
    }
  } else {
    starredDocIds.push(...DEFAULT_STARRED_DOC_IDS);
  }

  const rawActive = obj.activeReaderTabId;
  const activeReaderTabId: string | "home" =
    rawActive === "home"
      ? "home"
      : typeof rawActive === "string" &&
          readerTabs.some((t) => t.docId === rawActive)
        ? rawActive
        : "home";

  return {
    readerTabs,
    activeReaderTabId,
    recentDocIds: recentDocIds.slice(0, MAX_RECENT_DOCS),
    starredDocIds,
  };
}

function parsePath(path: string): {
  appId: AppId | null;
  subPath: string;
  docId?: string;
} {
  const clean = path.replace(/^\/+|\/+$/g, "");
  if (!clean) return { appId: null, subPath: "" };
  const parts = clean.split("/");
  const first = parts[0].toLowerCase();

  // /resume aliases directly to Adobe Acrobat with Resume PDF open
  if (first === "resume") {
    return { appId: "reader", subPath: RESUME_DOC_ID, docId: RESUME_DOC_ID };
  }

  // /explorer opens File Explorer at Home / Quick Access
  if (first === "explorer") {
    return { appId: "projects", subPath: "home" };
  }

  // /documents (without docId) opens File Explorer at This PC > Documents
  if (first === "documents" && !parts[1]) {
    return { appId: "projects", subPath: "documents" };
  }

  // /documents/<docId> opens that PDF directly in Adobe Acrobat
  if (first === "documents" && parts[1]) {
    const targetDoc = getDocumentById(parts[1]);
    return {
      appId: "reader",
      subPath: targetDoc ? targetDoc.id : "",
      docId: targetDoc?.id,
    };
  }

  // /reader or /reader/<docId>
  if (first === "reader") {
    const targetDoc = parts[1] ? getDocumentById(parts[1]) : undefined;
    return {
      appId: "reader",
      subPath: targetDoc ? targetDoc.id : "",
      docId: targetDoc?.id,
    };
  }

  if (isValidAppId(first)) {
    return { appId: first, subPath: parts.slice(1).join("/") };
  }

  return { appId: null, subPath: "" };
}

function buildUrlForState(state: WindowManagerState): string {
  const id = state.activeAppId;
  if (!id) return "/";

  if (id === "reader") {
    if (state.activeReaderTabId === "home") return "/reader";
    if (state.activeReaderTabId === RESUME_DOC_ID) return "/resume";
    return `/reader/${state.activeReaderTabId}`;
  }

  if (id === "projects") {
    const stack = state.windows.projects.routeStack;
    const top = stack[stack.length - 1] ?? "";
    if (top === "home") return "/explorer";
    if (top === "documents") return "/documents";
    if (top === "certifications") return "/explorer";
    if (top === "this-pc") return "/explorer";
    return top ? `/projects/${top}` : "/projects";
  }

  const stack = state.windows[id].routeStack;
  const top = stack[stack.length - 1] ?? "";
  return top ? `/${id}/${top}` : `/${id}`;
}

function createInitialState(initialPath: string): WindowManagerState {
  const parsed = parsePath(initialPath);
  const windows = {} as Record<AppId, WindowState>;

  OS_APPS.forEach((app, index) => {
    const isInitial = parsed.appId === app.id;
    const offset = (index % 4) * WINDOW_CASCADE_OFFSET;
    windows[app.id] = {
      id: app.id,
      isOpen: isInitial,
      isMinimized: false,
      isMaximized: false,
      zIndex: isInitial ? 20 : 10,
      position: {
        x: app.defaultPosition.x + (isInitial ? 0 : offset * 0.25),
        y: app.defaultPosition.y,
      },
      size: { ...app.defaultSize },
      routeStack: isInitial && parsed.subPath ? ["", parsed.subPath] : [""],
    };
  });

  const initialDoc = parsed.docId ? getDocumentById(parsed.docId) : undefined;
  const readerTabs: ReaderTab[] = initialDoc
    ? [{ docId: initialDoc.id, title: initialDoc.fileName }]
    : [];
  const activeReaderTabId: string | "home" = initialDoc ? initialDoc.id : "home";
  const recentDocIds: string[] = initialDoc ? [initialDoc.id] : [RESUME_DOC_ID];

  return {
    apps: APP_REGISTRY,
    windows,
    activeAppId: parsed.appId,
    topZIndex: parsed.appId ? 20 : 10,
    activeShellPanel: "none",
    searchSeedQuery: "",
    lockRequestNonce: 0,
    isRecentsOpen: false,
    desktopIconPositions: getDefaultIconPositions(),
    taskbarOrder: [...DEFAULT_TASKBAR_ORDER],
    readerTabs,
    activeReaderTabId,
    recentDocIds,
    starredDocIds: [...DEFAULT_STARRED_DOC_IDS],
  };
}

function findNextVisibleApp(
  windows: Record<AppId, WindowState>,
  excludeId?: AppId
): AppId | null {
  let candidate: WindowState | null = null;
  for (const win of Object.values(windows)) {
    if (win.id === excludeId) continue;
    if (!win.isOpen || win.isMinimized) continue;
    if (!candidate || win.zIndex > candidate.zIndex) {
      candidate = win;
    }
  }
  return candidate ? candidate.id : null;
}

type Action =
  | { type: "OPEN_APP"; id: AppId; initialSubPath?: string }
  | { type: "CLOSE_APP"; id: AppId }
  | { type: "MINIMIZE_APP"; id: AppId }
  | { type: "TOGGLE_MAXIMIZE"; id: AppId }
  | { type: "FOCUS_APP"; id: AppId }
  | { type: "UPDATE_POSITION"; id: AppId; pos: WindowPosition }
  | { type: "UPDATE_SIZE"; id: AppId; size: WindowSize }
  | { type: "PUSH_ROUTE"; id: AppId; subPath: string }
  | { type: "HANDLE_BACK" }
  | { type: "GO_HOME" }
  | { type: "TOGGLE_START_MENU" }
  | { type: "TOGGLE_SEARCH_PANEL" }
  | { type: "TOGGLE_QUICK_SETTINGS" }
  | { type: "OPEN_SEARCH_WITH_QUERY"; query?: string }
  | { type: "CLEAR_SEARCH_SEED_QUERY" }
  | { type: "CLOSE_SHELL_PANELS" }
  | { type: "REQUEST_LOCK_SCREEN" }
  | { type: "TOGGLE_RECENTS" }
  | { type: "CLOSE_ALL_APPS" }
  | { type: "SYNC_FROM_URL"; path: string }
  | {
      type: "HYDRATE_LAYOUT";
      desktopIconPositions?: DesktopIconPositions | null;
      taskbarOrder?: AppId[] | null;
      reader?: {
        readerTabs: ReaderTab[];
        activeReaderTabId: string | "home";
        recentDocIds: string[];
        starredDocIds: string[];
      } | null;
    }
  | {
      type: "MOVE_DESKTOP_ICON";
      id: AppId;
      target: DesktopIconCell;
      bounds: { maxCols: number; maxRows: number };
    }
  | { type: "REORDER_TASKBAR"; nextOrder: AppId[] }
  | { type: "RESET_DESKTOP_LAYOUT" }
  | { type: "OPEN_DOCUMENT"; docId: string }
  | { type: "CLOSE_READER_TAB"; docId: string }
  | { type: "SET_ACTIVE_READER_TAB"; tabId: string | "home" }
  | { type: "TOGGLE_STAR_DOCUMENT"; docId: string };

function reducer(state: WindowManagerState, action: Action): WindowManagerState {
  switch (action.type) {
    case "OPEN_APP": {
      const nextZ = state.topZIndex + 1;
      const existing = state.windows[action.id];
      const nextStack =
        typeof action.initialSubPath === "string"
          ? action.initialSubPath
            ? ["", action.initialSubPath]
            : [""]
          : existing.routeStack.length > 0
            ? existing.routeStack
            : [""];

      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: action.id,
        activeShellPanel: "none",
        searchSeedQuery: "",
        isRecentsOpen: false,
        windows: {
          ...state.windows,
          [action.id]: {
            ...existing,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
            routeStack: nextStack,
          },
        },
      };
    }

    case "OPEN_DOCUMENT": {
      const doc = getDocumentById(action.docId);
      if (!doc) return state;
      const nextZ = state.topZIndex + 1;
      const existingWin = state.windows.reader;
      const alreadyOpen = state.readerTabs.some((t) => t.docId === doc.id);
      const nextTabs = alreadyOpen
        ? state.readerTabs
        : [...state.readerTabs, { docId: doc.id, title: doc.fileName }];
      const nextRecent = [
        doc.id,
        ...state.recentDocIds.filter((id) => id !== doc.id),
      ].slice(0, MAX_RECENT_DOCS);

      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: "reader",
        activeShellPanel: "none",
        searchSeedQuery: "",
        isRecentsOpen: false,
        readerTabs: nextTabs,
        activeReaderTabId: doc.id,
        recentDocIds: nextRecent,
        windows: {
          ...state.windows,
          reader: {
            ...existingWin,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
            routeStack: ["", doc.id],
          },
        },
      };
    }

    case "CLOSE_READER_TAB": {
      const idx = state.readerTabs.findIndex((t) => t.docId === action.docId);
      if (idx === -1) return state;
      const nextTabs = state.readerTabs.filter((t) => t.docId !== action.docId);
      let nextActive: string | "home" = state.activeReaderTabId;
      if (state.activeReaderTabId === action.docId) {
        if (nextTabs.length === 0) {
          nextActive = "home";
        } else {
          const fallbackIdx = Math.min(idx, nextTabs.length - 1);
          nextActive = nextTabs[fallbackIdx].docId;
        }
      }
      return {
        ...state,
        readerTabs: nextTabs,
        activeReaderTabId: nextActive,
        windows: {
          ...state.windows,
          reader: {
            ...state.windows.reader,
            routeStack: nextActive === "home" ? [""] : ["", nextActive],
          },
        },
      };
    }

    case "SET_ACTIVE_READER_TAB": {
      if (
        action.tabId !== "home" &&
        !state.readerTabs.some((t) => t.docId === action.tabId)
      ) {
        return state;
      }
      const nextRecent =
        action.tabId !== "home"
          ? [
              action.tabId,
              ...state.recentDocIds.filter((id) => id !== action.tabId),
            ].slice(0, MAX_RECENT_DOCS)
          : state.recentDocIds;
      return {
        ...state,
        activeReaderTabId: action.tabId,
        recentDocIds: nextRecent,
        windows: {
          ...state.windows,
          reader: {
            ...state.windows.reader,
            routeStack: action.tabId === "home" ? [""] : ["", action.tabId],
          },
        },
      };
    }

    case "TOGGLE_STAR_DOCUMENT": {
      if (!getDocumentById(action.docId)) return state;
      const isStarred = state.starredDocIds.includes(action.docId);
      const nextStarred = isStarred
        ? state.starredDocIds.filter((id) => id !== action.docId)
        : [action.docId, ...state.starredDocIds];
      return {
        ...state,
        starredDocIds: nextStarred,
      };
    }

    case "CLOSE_APP": {
      const updatedWindows: Record<AppId, WindowState> = {
        ...state.windows,
        [action.id]: {
          ...state.windows[action.id],
          isOpen: false,
          isMinimized: false,
          isMaximized: false,
          routeStack: [""],
        },
      };
      const nextActive =
        state.activeAppId === action.id
          ? findNextVisibleApp(updatedWindows, action.id)
          : state.activeAppId;

      return {
        ...state,
        windows: updatedWindows,
        activeAppId: nextActive,
        activeShellPanel: "none",
      };
    }

    case "MINIMIZE_APP": {
      const updatedWindows: Record<AppId, WindowState> = {
        ...state.windows,
        [action.id]: {
          ...state.windows[action.id],
          isMinimized: true,
        },
      };
      const nextActive =
        state.activeAppId === action.id
          ? findNextVisibleApp(updatedWindows, action.id)
          : state.activeAppId;

      return {
        ...state,
        windows: updatedWindows,
        activeAppId: nextActive,
      };
    }

    case "TOGGLE_MAXIMIZE": {
      const existing = state.windows[action.id];
      const nextZ = state.topZIndex + 1;
      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: action.id,
        windows: {
          ...state.windows,
          [action.id]: {
            ...existing,
            isMaximized: !existing.isMaximized,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
      };
    }

    case "FOCUS_APP": {
      const existing = state.windows[action.id];
      if (!existing.isOpen) return state;
      if (state.activeAppId === action.id && !existing.isMinimized) {
        return { ...state, activeShellPanel: "none", isRecentsOpen: false };
      }
      const nextZ = state.topZIndex + 1;
      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: action.id,
        activeShellPanel: "none",
        isRecentsOpen: false,
        windows: {
          ...state.windows,
          [action.id]: {
            ...existing,
            isMinimized: false,
            zIndex: nextZ,
          },
        },
      };
    }

    case "UPDATE_POSITION": {
      return {
        ...state,
        windows: {
          ...state.windows,
          [action.id]: {
            ...state.windows[action.id],
            position: action.pos,
          },
        },
      };
    }

    case "UPDATE_SIZE": {
      return {
        ...state,
        windows: {
          ...state.windows,
          [action.id]: {
            ...state.windows[action.id],
            size: action.size,
          },
        },
      };
    }

    case "PUSH_ROUTE": {
      const existing = state.windows[action.id];
      const normalized = action.subPath.replace(/^\/+|\/+$/g, "");
      const currentTop = existing.routeStack[existing.routeStack.length - 1] ?? "";
      if (currentTop === normalized) return state;
      return {
        ...state,
        windows: {
          ...state.windows,
          [action.id]: {
            ...existing,
            routeStack: [...existing.routeStack, normalized],
          },
        },
      };
    }

    case "HANDLE_BACK": {
      if (state.isRecentsOpen) {
        return { ...state, isRecentsOpen: false };
      }
      if (state.activeShellPanel !== "none") {
        return { ...state, activeShellPanel: "none", searchSeedQuery: "" };
      }
      if (!state.activeAppId) return state;

      // Inside Adobe Acrobat, Back returns from an open PDF tab to Home / Quick Access first
      if (state.activeAppId === "reader" && state.activeReaderTabId !== "home") {
        return {
          ...state,
          activeReaderTabId: "home",
          windows: {
            ...state.windows,
            reader: {
              ...state.windows.reader,
              routeStack: [""],
            },
          },
        };
      }

      const activeWin = state.windows[state.activeAppId];
      if (activeWin.routeStack.length > 1) {
        return {
          ...state,
          windows: {
            ...state.windows,
            [state.activeAppId]: {
              ...activeWin,
              routeStack: activeWin.routeStack.slice(0, -1),
            },
          },
        };
      }
      const updatedWindows: Record<AppId, WindowState> = {
        ...state.windows,
        [state.activeAppId]: {
          ...activeWin,
          isMinimized: true,
        },
      };
      return {
        ...state,
        windows: updatedWindows,
        activeAppId: findNextVisibleApp(updatedWindows, state.activeAppId),
      };
    }

    case "GO_HOME": {
      const updatedWindows = { ...state.windows };
      for (const id of Object.keys(updatedWindows) as AppId[]) {
        if (updatedWindows[id].isOpen) {
          updatedWindows[id] = {
            ...updatedWindows[id],
            isMinimized: true,
          };
        }
      }
      return {
        ...state,
        windows: updatedWindows,
        activeAppId: null,
        activeShellPanel: "none",
        searchSeedQuery: "",
        isRecentsOpen: false,
      };
    }

    case "TOGGLE_START_MENU":
      return {
        ...state,
        activeShellPanel:
          state.activeShellPanel === "start" ? "none" : "start",
        searchSeedQuery: "",
        isRecentsOpen: false,
      };

    case "TOGGLE_SEARCH_PANEL":
      return {
        ...state,
        activeShellPanel:
          state.activeShellPanel === "search" ? "none" : "search",
        searchSeedQuery: "",
        isRecentsOpen: false,
      };

    case "TOGGLE_QUICK_SETTINGS":
      return {
        ...state,
        activeShellPanel:
          state.activeShellPanel === "quickSettings" ? "none" : "quickSettings",
        searchSeedQuery: "",
        isRecentsOpen: false,
      };

    case "OPEN_SEARCH_WITH_QUERY":
      return {
        ...state,
        activeShellPanel: "search",
        searchSeedQuery: action.query ?? "",
        isRecentsOpen: false,
      };

    case "CLEAR_SEARCH_SEED_QUERY":
      if (!state.searchSeedQuery) return state;
      return { ...state, searchSeedQuery: "" };

    case "CLOSE_SHELL_PANELS":
      if (state.activeShellPanel === "none" && !state.searchSeedQuery) {
        return state;
      }
      return { ...state, activeShellPanel: "none", searchSeedQuery: "" };

    case "REQUEST_LOCK_SCREEN":
      return {
        ...state,
        activeShellPanel: "none",
        searchSeedQuery: "",
        isRecentsOpen: false,
        lockRequestNonce: state.lockRequestNonce + 1,
      };

    case "TOGGLE_RECENTS":
      return {
        ...state,
        isRecentsOpen: !state.isRecentsOpen,
        activeShellPanel: "none",
        searchSeedQuery: "",
      };

    case "CLOSE_ALL_APPS": {
      const updatedWindows = { ...state.windows };
      for (const id of Object.keys(updatedWindows) as AppId[]) {
        updatedWindows[id] = {
          ...updatedWindows[id],
          isOpen: false,
          isMinimized: false,
          isMaximized: false,
          routeStack: [""],
        };
      }
      return {
        ...state,
        windows: updatedWindows,
        activeAppId: null,
        activeShellPanel: "none",
        searchSeedQuery: "",
        isRecentsOpen: false,
      };
    }

    case "SYNC_FROM_URL": {
      const parsed = parsePath(action.path);
      if (!parsed.appId) {
        const updatedWindows = { ...state.windows };
        for (const id of Object.keys(updatedWindows) as AppId[]) {
          if (updatedWindows[id].isOpen) {
            updatedWindows[id] = { ...updatedWindows[id], isMinimized: true };
          }
        }
        return {
          ...state,
          windows: updatedWindows,
          activeAppId: null,
          activeShellPanel: "none",
          isRecentsOpen: false,
        };
      }

      if (parsed.appId === "reader") {
        const nextZ = state.topZIndex + 1;
        const doc = parsed.docId ? getDocumentById(parsed.docId) : undefined;
        const nextTabs =
          doc && !state.readerTabs.some((t) => t.docId === doc.id)
            ? [...state.readerTabs, { docId: doc.id, title: doc.fileName }]
            : state.readerTabs;
        return {
          ...state,
          topZIndex: nextZ,
          activeAppId: "reader",
          activeShellPanel: "none",
          isRecentsOpen: false,
          readerTabs: nextTabs,
          activeReaderTabId: doc ? doc.id : "home",
          windows: {
            ...state.windows,
            reader: {
              ...state.windows.reader,
              isOpen: true,
              isMinimized: false,
              zIndex: nextZ,
              routeStack: doc ? ["", doc.id] : [""],
            },
          },
        };
      }

      const nextZ = state.topZIndex + 1;
      const existing = state.windows[parsed.appId];
      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: parsed.appId,
        activeShellPanel: "none",
        isRecentsOpen: false,
        windows: {
          ...state.windows,
          [parsed.appId]: {
            ...existing,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
            routeStack: parsed.subPath ? ["", parsed.subPath] : [""],
          },
        },
      };
    }

    case "HYDRATE_LAYOUT": {
      let readerTabs = action.reader?.readerTabs ?? state.readerTabs;
      let activeReaderTabId =
        action.reader?.activeReaderTabId ?? state.activeReaderTabId;
      let recentDocIds = action.reader?.recentDocIds ?? state.recentDocIds;
      const starredDocIds =
        action.reader?.starredDocIds ?? state.starredDocIds;

      // Preserve deep-linked PDF tab if the page was opened directly via /resume or /reader/<docId>
      if (state.activeAppId === "reader" && state.activeReaderTabId !== "home") {
        const deepDoc = getDocumentById(state.activeReaderTabId);
        if (deepDoc) {
          if (!readerTabs.some((t) => t.docId === deepDoc.id)) {
            readerTabs = [
              ...readerTabs,
              { docId: deepDoc.id, title: deepDoc.fileName },
            ];
          }
          activeReaderTabId = deepDoc.id;
          recentDocIds = [
            deepDoc.id,
            ...recentDocIds.filter((id) => id !== deepDoc.id),
          ].slice(0, MAX_RECENT_DOCS);
        }
      }

      return {
        ...state,
        desktopIconPositions:
          action.desktopIconPositions ?? state.desktopIconPositions,
        taskbarOrder: action.taskbarOrder ?? state.taskbarOrder,
        readerTabs,
        activeReaderTabId,
        recentDocIds,
        starredDocIds,
      };
    }

    case "MOVE_DESKTOP_ICON": {
      const resolved = findNearestFreeCell(
        action.target,
        action.id,
        state.desktopIconPositions,
        action.bounds.maxCols,
        action.bounds.maxRows
      );
      const updated = normalizeDesktopLayout(
        {
          ...state.desktopIconPositions,
          [action.id]: resolved,
        },
        action.bounds.maxCols,
        action.bounds.maxRows
      );
      return {
        ...state,
        desktopIconPositions: updated,
      };
    }

    case "REORDER_TASKBAR": {
      const sanitized = sanitizeTaskbarOrder(action.nextOrder);
      if (!sanitized) return state;
      return {
        ...state,
        taskbarOrder: sanitized,
      };
    }

    case "RESET_DESKTOP_LAYOUT":
      return {
        ...state,
        desktopIconPositions: getDefaultIconPositions(),
        taskbarOrder: [...DEFAULT_TASKBAR_ORDER],
      };

    default:
      return state;
  }
}

const WindowManagerContext = createContext<WindowManagerContextValue | null>(
  null
);

export function WindowManagerProvider({
  initialPath = "/",
  children,
}: {
  initialPath?: string;
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(
    reducer,
    initialPath,
    createInitialState
  );

  const isPopStateRef = useRef(false);
  const hasMountedRef = useRef(false);
  const hasHydratedLayoutRef = useRef(false);
  const skipNextPosPersistRef = useRef(false);
  const skipNextOrderPersistRef = useRef(false);

  // Hydrate persisted desktop layout, taskbar order, and Acrobat Reader state after mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    let savedPositions: DesktopIconPositions | null = null;
    let savedOrder: AppId[] | null = null;
    let savedReader: ReturnType<typeof sanitizeReaderState> = null;

    try {
      const rawPos = window.localStorage.getItem(DESKTOP_LAYOUT_STORAGE_KEY);
      if (rawPos) {
        savedPositions = sanitizeDesktopPositions(JSON.parse(rawPos));
      }
      const rawOrder = window.localStorage.getItem(TASKBAR_ORDER_STORAGE_KEY);
      if (rawOrder) {
        savedOrder = sanitizeTaskbarOrder(JSON.parse(rawOrder));
      }
      const rawReader = window.localStorage.getItem(READER_STORAGE_KEY);
      if (rawReader) {
        savedReader = sanitizeReaderState(JSON.parse(rawReader));
      }
    } catch {
      // Ignore corrupt storage entries
    }

    if (savedPositions || savedOrder || savedReader) {
      dispatch({
        type: "HYDRATE_LAYOUT",
        desktopIconPositions: savedPositions,
        taskbarOrder: savedOrder,
        reader: savedReader,
      });
    }
    hasHydratedLayoutRef.current = true;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedLayoutRef.current) return;
    if (skipNextPosPersistRef.current) {
      skipNextPosPersistRef.current = false;
      return;
    }
    try {
      window.localStorage.setItem(
        DESKTOP_LAYOUT_STORAGE_KEY,
        JSON.stringify(state.desktopIconPositions)
      );
    } catch {
      // Ignore quota errors
    }
  }, [state.desktopIconPositions]);

  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedLayoutRef.current) return;
    if (skipNextOrderPersistRef.current) {
      skipNextOrderPersistRef.current = false;
      return;
    }
    try {
      window.localStorage.setItem(
        TASKBAR_ORDER_STORAGE_KEY,
        JSON.stringify(state.taskbarOrder)
      );
    } catch {
      // Ignore quota errors
    }
  }, [state.taskbarOrder]);

  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedLayoutRef.current) return;
    try {
      window.localStorage.setItem(
        READER_STORAGE_KEY,
        JSON.stringify({
          readerTabs: state.readerTabs,
          activeReaderTabId: state.activeReaderTabId,
          recentDocIds: state.recentDocIds,
          starredDocIds: state.starredDocIds,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    state.readerTabs,
    state.activeReaderTabId,
    state.recentDocIds,
    state.starredDocIds,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const targetUrl = buildUrlForState(state);
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (window.location.pathname !== targetUrl) {
        window.history.replaceState(null, "", targetUrl);
      }
      return;
    }
    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      return;
    }
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, "", targetUrl);
    }
  }, [state]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      isPopStateRef.current = true;
      dispatch({ type: "SYNC_FROM_URL", path: window.location.pathname });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openApp = useCallback((id: AppId, initialSubPath?: string) => {
    dispatch({ type: "OPEN_APP", id, initialSubPath });
  }, []);

  const closeApp = useCallback((id: AppId) => {
    dispatch({ type: "CLOSE_APP", id });
  }, []);

  const minimizeApp = useCallback((id: AppId) => {
    dispatch({ type: "MINIMIZE_APP", id });
  }, []);

  const toggleMaximize = useCallback((id: AppId) => {
    dispatch({ type: "TOGGLE_MAXIMIZE", id });
  }, []);

  const focusApp = useCallback((id: AppId) => {
    dispatch({ type: "FOCUS_APP", id });
  }, []);

  const updatePosition = useCallback((id: AppId, pos: WindowPosition) => {
    dispatch({ type: "UPDATE_POSITION", id, pos });
  }, []);

  const updateSize = useCallback((id: AppId, size: WindowSize) => {
    dispatch({ type: "UPDATE_SIZE", id, size });
  }, []);

  const pushRoute = useCallback((id: AppId, subPath: string) => {
    dispatch({ type: "PUSH_ROUTE", id, subPath });
  }, []);

  const handleBack = useCallback(() => {
    dispatch({ type: "HANDLE_BACK" });
  }, []);

  const goHome = useCallback(() => {
    dispatch({ type: "GO_HOME" });
  }, []);

  const toggleStartMenu = useCallback(() => {
    dispatch({ type: "TOGGLE_START_MENU" });
  }, []);

  const toggleSearchPanel = useCallback(() => {
    dispatch({ type: "TOGGLE_SEARCH_PANEL" });
  }, []);

  const toggleQuickSettings = useCallback(() => {
    dispatch({ type: "TOGGLE_QUICK_SETTINGS" });
  }, []);

  const openSearchWithQuery = useCallback((query?: string) => {
    dispatch({ type: "OPEN_SEARCH_WITH_QUERY", query });
  }, []);

  const clearSearchSeedQuery = useCallback(() => {
    dispatch({ type: "CLEAR_SEARCH_SEED_QUERY" });
  }, []);

  const closeShellPanels = useCallback(() => {
    dispatch({ type: "CLOSE_SHELL_PANELS" });
  }, []);

  const closeStartMenu = closeShellPanels;

  const requestLockScreen = useCallback(() => {
    dispatch({ type: "REQUEST_LOCK_SCREEN" });
  }, []);

  const toggleRecents = useCallback(() => {
    dispatch({ type: "TOGGLE_RECENTS" });
  }, []);

  const closeAllApps = useCallback(() => {
    dispatch({ type: "CLOSE_ALL_APPS" });
  }, []);

  const moveDesktopIcon = useCallback(
    (
      id: AppId,
      target: DesktopIconCell,
      bounds: { maxCols: number; maxRows: number }
    ) => {
      dispatch({ type: "MOVE_DESKTOP_ICON", id, target, bounds });
    },
    []
  );

  const reorderTaskbar = useCallback((nextOrder: AppId[]) => {
    dispatch({ type: "REORDER_TASKBAR", nextOrder });
  }, []);

  const resetDesktopLayout = useCallback(() => {
    skipNextPosPersistRef.current = true;
    skipNextOrderPersistRef.current = true;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(DESKTOP_LAYOUT_STORAGE_KEY);
        window.localStorage.removeItem(TASKBAR_ORDER_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    dispatch({ type: "RESET_DESKTOP_LAYOUT" });
  }, []);

  const openDocument = useCallback((docId: string) => {
    dispatch({ type: "OPEN_DOCUMENT", docId });
  }, []);

  const closeReaderTab = useCallback((docId: string) => {
    dispatch({ type: "CLOSE_READER_TAB", docId });
  }, []);

  const setActiveReaderTab = useCallback((tabId: string | "home") => {
    dispatch({ type: "SET_ACTIVE_READER_TAB", tabId });
  }, []);

  const toggleStarDocument = useCallback((docId: string) => {
    dispatch({ type: "TOGGLE_STAR_DOCUMENT", docId });
  }, []);

  const value = useMemo<WindowManagerContextValue>(
    () => ({
      ...state,
      isStartMenuOpen: state.activeShellPanel === "start",
      isSearchOpen: state.activeShellPanel === "search",
      isQuickSettingsOpen: state.activeShellPanel === "quickSettings",
      openApp,
      closeApp,
      minimizeApp,
      toggleMaximize,
      focusApp,
      updatePosition,
      updateSize,
      pushRoute,
      handleBack,
      goHome,
      toggleStartMenu,
      toggleSearchPanel,
      toggleQuickSettings,
      openSearchWithQuery,
      clearSearchSeedQuery,
      closeStartMenu,
      closeShellPanels,
      requestLockScreen,
      toggleRecents,
      closeAllApps,
      moveDesktopIcon,
      reorderTaskbar,
      resetDesktopLayout,
      openDocument,
      closeReaderTab,
      setActiveReaderTab,
      toggleStarDocument,
    }),
    [
      state,
      openApp,
      closeApp,
      minimizeApp,
      toggleMaximize,
      focusApp,
      updatePosition,
      updateSize,
      pushRoute,
      handleBack,
      goHome,
      toggleStartMenu,
      toggleSearchPanel,
      toggleQuickSettings,
      openSearchWithQuery,
      clearSearchSeedQuery,
      closeStartMenu,
      closeShellPanels,
      requestLockScreen,
      toggleRecents,
      closeAllApps,
      moveDesktopIcon,
      reorderTaskbar,
      resetDesktopLayout,
      openDocument,
      closeReaderTab,
      setActiveReaderTab,
      toggleStarDocument,
    ]
  );

  return createElement(WindowManagerContext.Provider, { value }, children);
}

export function useWindowManager(): WindowManagerContextValue {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) {
    throw new Error(
      "useWindowManager must be used within a WindowManagerProvider"
    );
  }
  return ctx;
}
