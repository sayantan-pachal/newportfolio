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
}

export const DEFAULT_WINDOW_SIZE: WindowSize = {
  width: 820,
  height: 520,
};

export const WINDOW_CASCADE_OFFSET = 28;
export const DESKTOP_TASKBAR_HEIGHT = 48;
export const DESKTOP_HEADER_HEIGHT = 32;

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
  | { type: "SYNC_FROM_URL"; path: string };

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
      };
    }
  );

  const isPopStateRef = useRef(false);
  const hasMountedRef = useRef(false);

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
