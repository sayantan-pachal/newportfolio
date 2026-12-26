"use client";

import { useEffect, useRef, useState } from "react";
import { SETTINGS_STORAGE_KEY, useSettings } from "@/lib/settingsStore";
import {
  SIGNATURE_DRAW_MS,
  SIGNATURE_GLYPHS,
  SIGNATURE_STROKES,
  SIGNATURE_VIEWBOX,
} from "./signatureData";

const PAUSE_AFTER_DRAW_MS = 1150;
const EXIT_DURATION_MS = 700;
const REDUCED_MOTION_PAUSE_MS = 1100;
const APP_READY_FALLBACK_MS = 12000;

// Group mask strokes by target glyph id so crossing flourishes never bleed onto neighboring letters.
const STROKES_BY_GLYPH = SIGNATURE_GLYPHS.map((glyph) => ({
  ...glyph,
  strokes: SIGNATURE_STROKES.filter((stroke) => stroke.glyphId === glyph.id),
}));

function readInitialReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { reducedMotion?: unknown };
    return parsed?.reducedMotion === true;
  } catch {
    return false;
  }
}

export function BootLoader() {
  const { activeWallpaperSrc } = useSettings();
  const [phase, setPhase] = useState<"drawing" | "exiting" | "gone">("drawing");
  const [isAppReady, setIsAppReady] = useState(false);

  const appReadyRef = useRef(false);
  const animDoneRef = useRef(false);
  const hasStartedExitRef = useRef(false);
  const startExitRef = useRef<(() => void) | null>(null);

  // Preload active wallpaper so the desktop behind the loader is ready on reveal
  const [readyWallpaperSrc, setReadyWallpaperSrc] = useState<string | null>(
    null
  );
  useEffect(() => {
    let cancelled = false;
    let settled = false;

    const markReady = () => {
      if (cancelled || settled) return;
      settled = true;
      setReadyWallpaperSrc(activeWallpaperSrc);
    };

    const isDesktop =
      typeof window !== "undefined" &&
      window.matchMedia?.("(min-width: 768px)").matches;
    if (!isDesktop || !activeWallpaperSrc) {
      const t = window.setTimeout(markReady, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(t);
      };
    }

    const img = new window.Image();
    img.onload = markReady;
    img.onerror = markReady;
    img.src = activeWallpaperSrc;

    if (img.complete) {
      const t = window.setTimeout(markReady, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(t);
      };
    }

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [activeWallpaperSrc]);

  // Track window load + fonts + initial paint readiness
  const [assetsReady, setAssetsReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let raf1: number | null = null;
    let raf2: number | null = null;

    const waitForLoad =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            window.addEventListener("load", () => resolve(), { once: true });
          });

    const waitForFonts =
      "fonts" in document && document.fonts?.ready
        ? document.fonts.ready.then(
            () => undefined,
            () => undefined
          )
        : Promise.resolve();

    Promise.all([waitForLoad, waitForFonts]).then(() => {
      if (cancelled) return;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (!cancelled) setAssetsReady(true);
        });
      });
    });

    // Safety fallback so a stalled external resource can never trap the user
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, APP_READY_FALLBACK_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, []);

  // Main boot lifecycle: full animation + scroll lock + ready-gated exit
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const reducedMotion = readInitialReducedMotion();
    const fullAnimationMs = reducedMotion
      ? REDUCED_MOTION_PAUSE_MS
      : SIGNATURE_DRAW_MS + PAUSE_AFTER_DRAW_MS;

    let unmountTimer: number | null = null;

    const startExit = () => {
      if (hasStartedExitRef.current) return;
      hasStartedExitRef.current = true;
      setPhase("exiting");
      document.body.style.overflow = prevOverflow;
      unmountTimer = window.setTimeout(() => {
        setPhase("gone");
      }, EXIT_DURATION_MS);
    };

    startExitRef.current = startExit;

    const animTimer = window.setTimeout(() => {
      animDoneRef.current = true;
      if (appReadyRef.current) {
        startExit();
      }
    }, fullAnimationMs);

    // Fallback in case wallpaper preload stalls indefinitely
    const readyFallback = window.setTimeout(() => {
      if (!appReadyRef.current) {
        appReadyRef.current = true;
        setIsAppReady(true);
        if (animDoneRef.current) {
          startExit();
        }
      }
    }, APP_READY_FALLBACK_MS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && appReadyRef.current) {
        startExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      startExitRef.current = null;
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(animTimer);
      window.clearTimeout(readyFallback);
      if (unmountTimer !== null) window.clearTimeout(unmountTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Mark app as prepared once load, fonts, paint frames, and active wallpaper settle
  useEffect(() => {
    if (
      !assetsReady ||
      readyWallpaperSrc !== activeWallpaperSrc ||
      appReadyRef.current
    ) {
      return;
    }
    appReadyRef.current = true;
    const t = window.setTimeout(() => {
      setIsAppReady(true);
      if (animDoneRef.current) {
        startExitRef.current?.();
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [assetsReady, readyWallpaperSrc, activeWallpaperSrc]);

  if (phase === "gone") return null;

  const isExiting = phase === "exiting";
  const canSkip = isAppReady && phase === "drawing";
  const settleDelaySec = (SIGNATURE_DRAW_MS / 1000).toFixed(3);

  const handleSkip = () => {
    if (!canSkip) return;
    startExitRef.current?.();
  };

  return (
    <div
      role="status"
      aria-busy={phase === "drawing"}
      aria-label="Loading Sayantan Pachal portfolio"
      onClick={canSkip ? handleSkip : undefined}
      className={`sp-sig-overlay${isExiting ? " is-exiting" : ""}${
        canSkip ? " can-skip" : ""
      }`}
    >
      <style>{`
        .sp-sig-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background-color: #020617;
          color: #f8fafc;
          opacity: 1;
          visibility: visible;
          cursor: default;
          transition:
            opacity ${EXIT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1),
            transform ${EXIT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1);
          overflow: hidden;
        }
        .sp-sig-overlay.can-skip {
          cursor: pointer;
        }
        :root[data-theme="light"] .sp-sig-overlay {
          background-color: #f8fafc;
          color: #0f172a;
        }
        .sp-sig-overlay.is-exiting {
          opacity: 0;
          transform: scale(1.015);
          pointer-events: none;
        }
        .sp-sig-stage {
          position: relative;
          width: min(88vw, 680px);
          max-width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition:
            opacity 500ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sp-sig-overlay.is-exiting .sp-sig-stage {
          opacity: 0;
          transform: translateY(-8px) scale(0.99);
        }
        .sp-sig-svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
          filter: drop-shadow(0 0 18px rgba(248, 250, 252, 0.14));
        }
        :root[data-theme="light"] .sp-sig-svg {
          filter: none;
        }
        .sp-sig-skip-text {
          position: absolute;
          bottom: 36px;
          left: 50%;
          transform: translateX(-50%);
          border: none;
          background: transparent;
          padding: 6px 10px;
          font-size: 12px;
          line-height: 1.2;
          letter-spacing: 0.02em;
          white-space: nowrap;
          color: rgba(248, 250, 252, 0.5);
          cursor: pointer;
          opacity: 0;
          animation: sp-sig-skip-in 260ms ease-out forwards;
          transition: color 150ms ease;
        }
        .sp-sig-skip-text:hover {
          color: rgba(248, 250, 252, 0.85);
        }
        .sp-sig-skip-text:focus-visible {
          color: rgba(248, 250, 252, 0.92);
          outline: 1px solid rgba(96, 205, 255, 0.65);
          outline-offset: 4px;
          border-radius: 4px;
        }
        :root[data-theme="light"] .sp-sig-skip-text {
          color: rgba(15, 23, 42, 0.52);
        }
        :root[data-theme="light"] .sp-sig-skip-text:hover {
          color: rgba(15, 23, 42, 0.88);
        }
        :root[data-theme="light"] .sp-sig-skip-text:focus-visible {
          color: #0f172a;
          outline: 1px solid rgba(0, 120, 212, 0.65);
        }
        @keyframes sp-sig-skip-in {
          from {
            opacity: 0;
            transform: translate(-50%, 6px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
        @keyframes sp-sig-write {
          0% {
            stroke-dashoffset: 100;
            opacity: 1;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }
        @keyframes sp-sig-settle {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .sp-sig-stroke {
          fill: none;
          stroke: #ffffff;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          opacity: 0;
          animation-name: sp-sig-write;
          animation-fill-mode: forwards;
        }
        .sp-sig-final {
          opacity: 0;
          animation: sp-sig-settle 180ms ease-out ${settleDelaySec}s forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .sp-sig-stroke {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
          .sp-sig-final {
            animation: none !important;
            opacity: 1 !important;
          }
          .sp-sig-skip-text {
            animation: none !important;
            opacity: 1 !important;
          }
        }
        :root[data-motion="reduce"] .sp-sig-stroke {
          animation: none !important;
          stroke-dashoffset: 0 !important;
          opacity: 1 !important;
        }
        :root[data-motion="reduce"] .sp-sig-final {
          animation: none !important;
          opacity: 1 !important;
        }
        :root[data-motion="reduce"] .sp-sig-skip-text {
          animation: none !important;
          opacity: 1 !important;
        }
      `}</style>

      <div className="sp-sig-stage">
        <svg
          className="sp-sig-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox={SIGNATURE_VIEWBOX}
          role="img"
          aria-label="Sayantan Pachal"
        >
          <defs>
            {STROKES_BY_GLYPH.map((glyph) => (
              <mask
                key={`mask-${glyph.id}`}
                id={`sp-mask-${glyph.id}`}
                maskUnits="userSpaceOnUse"
                x="-40"
                y="-40"
                width="1080"
                height="365"
              >
                <rect x="-40" y="-40" width="1080" height="365" fill="#000" />
                {glyph.strokes.map((stroke) => (
                  <path
                    key={stroke.id}
                    d={stroke.d}
                    pathLength={100}
                    strokeWidth={stroke.sw}
                    className="sp-sig-stroke"
                    style={{
                      animationDuration: `${stroke.dur}s`,
                      animationDelay: `${stroke.delay}s`,
                      animationTimingFunction: stroke.ease,
                    }}
                  />
                ))}
              </mask>
            ))}
          </defs>

          {/* Progressive pen-written signature glyphs */}
          <g fill="currentColor">
            {STROKES_BY_GLYPH.map((glyph) => (
              <path
                key={glyph.id}
                d={glyph.d}
                mask={`url(#sp-mask-${glyph.id})`}
              />
            ))}
          </g>

          {/* Razor-sharp complete glyph settle after the final stroke */}
          <g fill="currentColor" className="sp-sig-final">
            {SIGNATURE_GLYPHS.map((glyph) => (
              <path key={`final-${glyph.id}`} d={glyph.d} />
            ))}
          </g>
        </svg>
      </div>

      {canSkip && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="sp-sig-skip-text"
        >
          Click anywhere or press Esc to skip
        </button>
      )}
    </div>
  );
}
