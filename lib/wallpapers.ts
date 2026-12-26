export interface WallpaperDefinition {
  id: string;
  name: string;
  src: string;
  description: string;
  tone: "dark" | "light";
  sourceFile: string;
}

// Single source of truth for all Windows 11 wallpapers.
// Swapping file extensions (e.g. .webp <-> .jpg) only requires editing this file.
export const WALLPAPERS: WallpaperDefinition[] = [
  {
    id: "bloom-dark",
    name: "Bloom (Dark)",
    src: "/wallpapers/bloom-dark.webp",
    description: "Official Windows 11 Dark Bloom (img19)",
    tone: "dark",
    sourceFile: "Windows/img19.jpg",
  },
  {
    id: "bloom-light",
    name: "Bloom (Light)",
    src: "/wallpapers/bloom-light.webp",
    description: "Official Windows 11 Light Bloom (img0)",
    tone: "light",
    sourceFile: "Windows/img0.jpg",
  },
  {
    id: "glow",
    name: "Glow",
    src: "/wallpapers/glow.webp",
    description: "Official Windows 11 Glow (img20)",
    tone: "dark",
    sourceFile: "Glow/img20.jpg",
  },
  {
    id: "captured-motion",
    name: "Captured Motion",
    src: "/wallpapers/captured-motion.webp",
    description: "Official Windows 11 Captured Motion (img24)",
    tone: "dark",
    sourceFile: "Captured Motion/img24.jpg",
  },
  {
    id: "sunrise",
    name: "Sunrise",
    src: "/wallpapers/sunrise.webp",
    description: "Official Windows 11 Sunrise (img28)",
    tone: "light",
    sourceFile: "Sunrise/img28.jpg",
  },
  {
    id: "flow",
    name: "Flow",
    src: "/wallpapers/flow.webp",
    description: "Official Windows 11 Flow (img32)",
    tone: "light",
    sourceFile: "Flow/img32.jpg",
  },
];

export const DEFAULT_DARK_WALLPAPER_ID = "bloom-dark";
export const DEFAULT_LIGHT_WALLPAPER_ID = "bloom-light";
