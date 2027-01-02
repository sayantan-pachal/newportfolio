"use client";

import { useEffect, useRef } from "react";

/**
 * Editable list of recruiter-friendly OS-themed tab titles shown while
 * the visitor has switched away to another browser tab.
 */
export const AWAY_TITLES: readonly string[] = [
  "Minimized, not closed — SayantanOS",
  "Still running in the background...",
  "Left a terminal open here >_",
  "Come back, your tabs are safe",
  "Wait—check the Resume tab?",
];

const AWAY_DEBOUNCE_MS = 1200;

export function TabAwayTitle() {
  const baseTitleRef = useRef<string>("");
  const isShowingAwayRef = useRef<boolean>(false);
  const nextIndexRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;

    baseTitleRef.current = document.title;

    const clearPending = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Capture latest route title before switching away (if not already showing an away line)
        if (!isShowingAwayRef.current && document.title) {
          baseTitleRef.current = document.title;
        }
        clearPending();
        timerRef.current = window.setTimeout(() => {
          if (!document.hidden || AWAY_TITLES.length === 0) return;
          const message = AWAY_TITLES[nextIndexRef.current % AWAY_TITLES.length];
          nextIndexRef.current =
            (nextIndexRef.current + 1) % AWAY_TITLES.length;
          isShowingAwayRef.current = true;
          document.title = message;
        }, AWAY_DEBOUNCE_MS);
      } else {
        clearPending();
        if (isShowingAwayRef.current && baseTitleRef.current) {
          document.title = baseTitleRef.current;
          isShowingAwayRef.current = false;
        } else if (document.title) {
          baseTitleRef.current = document.title;
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearPending();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (isShowingAwayRef.current && baseTitleRef.current) {
        document.title = baseTitleRef.current;
        isShowingAwayRef.current = false;
      }
    };
  }, []);

  return null;
}
