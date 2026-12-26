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
  isValidAppId,
  OS_APPS,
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

export interface WindowManagerState {
  apps: Record<AppId, OSAppDefinition>;
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  topZIndex: number;
  isStartMenuOpen: boolean;
  isRecentsOpen: boolean;
  desktopIconPositions: DesktopIconPositions;
  taskbarOrder: AppId[];
}

export interface WindowManagerContextValue extends WindowManagerState {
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
  closeStartMenu: () => void;
  toggleRecents: () => void;
  closeAllApps: () => void;
  moveDesktopIcon: (
    id: AppId,
    target: DesktopIconCell,
    bounds: { maxCols: number; maxRows: number }
  ) => void;
  reorderTaskbar: (nextOrder: AppId[]) => void;
  resetDesktopLayout: () => void;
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

export const DESKTOP_LAYOUT_STORAGE_KEY = "sayantan_os_desktop_icons_v1";
export const TASKBAR_ORDER_STORAGE_KEY = "sayantan_os_taskbar_order_v1";

export const DEFAULT_TASKBAR_ORDER: AppId[] = OS_APPS.map((app) => app.id);

export function getDefaultIconPositions(): DesktopIconPositions {
  const positions = {} as DesktopIconPositions;
  OS_APPS.forEach((app, index) => {
    positions[app.id] = { col: 0, row: index };
  });
  return positions;
}

export function findNearestFreeCell(
  target: DesktopIconCell,
  iconId: AppId,
  positions: DesktopIconPositions,
  maxCols: number,
  maxRows: number
): DesktopIconCell {
  const safeMaxCols = Math.max(1, maxCols);
  const safeMaxRows = Math.max(1, maxRows);
  const startCol = Math.min(Math.max(0, target.col), safeMaxCols - 1);
  const startRow = Math.min(Math.max(0, target.row), safeMaxRows - 1);

  const occupied = new Set<string>();
  for (const [id, cell] of Object.entries(positions) as [AppId, DesktopIconCell][]) {
    if (id === iconId) continue;
    occupied.add(`${cell.col},${cell.row}`);
  }

  if (!occupied.has(`${startCol},${startRow}`)) {
    return { col: startCol, row: startRow };
  }

  // BFS outward preferring closest cell (Windows-style nearest free slot)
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

  return { col: startCol, row: startRow };
}

function sanitizeDesktopPositions(raw: unknown): DesktopIconPositions | null {
  if (!raw || typeof raw !== "object") return null;
  const defaults = getDefaultIconPositions();
  const obj = raw as Record<string, unknown>;
  const result = { ...defaults };

  for (const app of OS_APPS) {
    const entry = obj[app.id];
    if (
      entry &&
      typeof entry === "object" &&
      typeof (entry as DesktopIconCell).col === "number" &&
      typeof (entry as DesktopIconCell).row === "number" &&
      Number.isFinite((entry as DesktopIconCell).col) &&
      Number.isFinite((entry as DesktopIconCell).row)
    ) {
      result[app.id] = {
        col: Math.max(0, Math.round((entry as DesktopIconCell).col)),
        row: Math.max(0, Math.round((entry as DesktopIconCell).row)),
      };
    }
  }

  return result;
}

function sanitizeTaskbarOrder(raw: unknown): AppId[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<AppId>();
  const order: AppId[] = [];
  for (const item of raw) {
    if (typeof item === "string" && isValidAppId(item) && !seen.has(item)) {
      seen.add(item);
      order.push(item);
    }
  }
  // Ensure any missing registered app is appended cleanly
  for (const id of DEFAULT_TASKBAR_ORDER) {
    if (!seen.has(id)) {
      order.push(id);
    }
  }
  return order;
}

function parsePath(path: string): { appId: AppId | null; subPath: string } {
  const clean = path.replace(/^\/+|\/+$/g, "");
  if (!clean) return { appId: null, subPath: "" };
  const parts = clean.split("/");
  const first = parts[0];
  if (isValidAppId(first)) {
    return { appId: first, subPath: parts.slice(1).join("/") };
  }
  return { appId: null, subPath: "" };
}

function buildUrlForApp(id: AppId | null, routeStack: string[]): string {
  if (!id) return "/";
  const top = routeStack[routeStack.length - 1] ?? "";
  return top ? `/${id}/${top}` : `/${id}`;
}

function createInitialWindows(initialPath: string): {
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  topZIndex: number;
} {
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

  return {
    windows,
    activeAppId: parsed.appId,
    topZIndex: parsed.appId ? 20 : 10,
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
  | { type: "CLOSE_START_MENU" }
  | { type: "TOGGLE_RECENTS" }
  | { type: "CLOSE_ALL_APPS" }
  | { type: "SYNC_FROM_URL"; path: string }
  | {
      type: "HYDRATE_LAYOUT";
      desktopIconPositions?: DesktopIconPositions | null;
      taskbarOrder?: AppId[] | null;
    }
  | {
      type: "MOVE_DESKTOP_ICON";
      id: AppId;
      target: DesktopIconCell;
      bounds: { maxCols: number; maxRows: number };
    }
  | { type: "REORDER_TASKBAR"; nextOrder: AppId[] }
  | { type: "RESET_DESKTOP_LAYOUT" };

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
        isStartMenuOpen: false,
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
        isStartMenuOpen: false,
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
        return { ...state, isStartMenuOpen: false, isRecentsOpen: false };
      }
      const nextZ = state.topZIndex + 1;
      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: action.id,
        isStartMenuOpen: false,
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
      if (state.isStartMenuOpen) {
        return { ...state, isStartMenuOpen: false };
      }
      if (!state.activeAppId) return state;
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
        isStartMenuOpen: false,
        isRecentsOpen: false,
      };
    }

    case "TOGGLE_START_MENU":
      return {
        ...state,
        isStartMenuOpen: !state.isStartMenuOpen,
        isRecentsOpen: false,
      };

    case "CLOSE_START_MENU":
      if (!state.isStartMenuOpen) return state;
      return { ...state, isStartMenuOpen: false };

    case "TOGGLE_RECENTS":
      return {
        ...state,
        isRecentsOpen: !state.isRecentsOpen,
        isStartMenuOpen: false,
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
        isStartMenuOpen: false,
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
          isStartMenuOpen: false,
          isRecentsOpen: false,
        };
      }
      const nextZ = state.topZIndex + 1;
      const existing = state.windows[parsed.appId];
      return {
        ...state,
        topZIndex: nextZ,
        activeAppId: parsed.appId,
        isStartMenuOpen: false,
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

    case "HYDRATE_LAYOUT":
      return {
        ...state,
        desktopIconPositions:
          action.desktopIconPositions ?? state.desktopIconPositions,
        taskbarOrder: action.taskbarOrder ?? state.taskbarOrder,
      };

    case "MOVE_DESKTOP_ICON": {
      const resolved = findNearestFreeCell(
        action.target,
        action.id,
        state.desktopIconPositions,
        action.bounds.maxCols,
        action.bounds.maxRows
      );
      const current = state.desktopIconPositions[action.id];
      if (current.col === resolved.col && current.row === resolved.row) {
        return state;
      }
      return {
        ...state,
        desktopIconPositions: {
          ...state.desktopIconPositions,
          [action.id]: resolved,
        },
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
    (path): WindowManagerState => {
      const init = createInitialWindows(path);
      return {
        apps: APP_REGISTRY,
        windows: init.windows,
        activeAppId: init.activeAppId,
        topZIndex: init.topZIndex,
        isStartMenuOpen: false,
        isRecentsOpen: false,
        desktopIconPositions: getDefaultIconPositions(),
        taskbarOrder: [...DEFAULT_TASKBAR_ORDER],
      };
    }
  );

  const isPopStateRef = useRef(false);
  const hasMountedRef = useRef(false);
  const hasHydratedLayoutRef = useRef(false);
  const skipNextPosPersistRef = useRef(false);
  const skipNextOrderPersistRef = useRef(false);

  // Hydrate persisted icon positions & taskbar order after mount (hydration-safe)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let savedPositions: DesktopIconPositions | null = null;
    let savedOrder: AppId[] | null = null;

    try {
      const rawPos = window.localStorage.getItem(DESKTOP_LAYOUT_STORAGE_KEY);
      if (rawPos) {
        savedPositions = sanitizeDesktopPositions(JSON.parse(rawPos));
      }
      const rawOrder = window.localStorage.getItem(TASKBAR_ORDER_STORAGE_KEY);
      if (rawOrder) {
        savedOrder = sanitizeTaskbarOrder(JSON.parse(rawOrder));
      }
    } catch {
      // Ignore corrupt storage entries
    }

    if (savedPositions || savedOrder) {
      dispatch({
        type: "HYDRATE_LAYOUT",
        desktopIconPositions: savedPositions,
        taskbarOrder: savedOrder,
      });
    }
    hasHydratedLayoutRef.current = true;
  }, []);

  // Persist desktop icon positions when updated after hydration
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
      // Ignore storage quota errors
    }
  }, [state.desktopIconPositions]);

  // Persist taskbar order when updated after hydration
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
      // Ignore storage quota errors
    }
  }, [state.taskbarOrder]);

  // Sync URL cleanly whenever active app or its top routeStack entry changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      const initialUrl = state.activeAppId
        ? buildUrlForApp(
            state.activeAppId,
            state.windows[state.activeAppId].routeStack
          )
        : "/";
      if (window.location.pathname !== initialUrl) {
        window.history.replaceState(null, "", initialUrl);
      }
      return;
    }
    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      return;
    }
    const targetUrl = state.activeAppId
      ? buildUrlForApp(
          state.activeAppId,
          state.windows[state.activeAppId].routeStack
        )
      : "/";
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, "", targetUrl);
    }
  }, [state.activeAppId, state.windows]);

  // Listen to browser / mobile hardware Back & Forward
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

  const closeStartMenu = useCallback(() => {
    dispatch({ type: "CLOSE_START_MENU" });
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

  const value = useMemo<WindowManagerContextValue>(
    () => ({
      ...state,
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
      closeStartMenu,
      toggleRecents,
      closeAllApps,
      moveDesktopIcon,
      reorderTaskbar,
      resetDesktopLayout,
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
      closeStartMenu,
      toggleRecents,
      closeAllApps,
      moveDesktopIcon,
      reorderTaskbar,
      resetDesktopLayout,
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
