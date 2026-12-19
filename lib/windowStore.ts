import type { AppId } from "./portfolioData";

export interface WindowGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowState {
  id: AppId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  geometry: WindowGeometry;
  routeStack: string[];
}

export interface WindowManagerState {
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  topZIndex: number;
  isStartMenuOpen: boolean;
  isRecentsOpen: boolean;
}

export const DEFAULT_WINDOW_SIZE = {
  width: 820,
  height: 520,
} as const;

export const WINDOW_CASCADE_OFFSET = 28;
