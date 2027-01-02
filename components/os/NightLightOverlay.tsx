"use client";

import { useSettings } from "@/lib/settingsStore";

/**
 * Lightweight OS-wide warm tint overlay driven by Quick Settings -> Night Light.
 */
export function NightLightOverlay() {
  const { settings } = useSettings();
  if (!settings.nightLightEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[999] transition-opacity duration-300"
      style={{
        backgroundColor: "rgba(255, 152, 48, 0.14)",
      }}
    />
  );
}
