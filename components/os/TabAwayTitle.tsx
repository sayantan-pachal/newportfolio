"use client";

import { useEffect, useRef } from "react";
import {
  getDocumentById,
  getProjectBySlug,
  PORTFOLIO_PROFILE,
  RESUME_DOC_ID,
} from "@/lib/portfolioData";
import { useMedia } from "@/lib/mediaStore";
import { useWindowManager } from "@/lib/windowStore";

const AWAY_DEBOUNCE_MS = 1200;
const MAX_DYNAMIC_LEN = 28;

/**
 * Editable rotating tab-away title pools keyed by active SayantanOS app / state.
 * Never modifies the outer <link rel="icon"> favicon.
 */
export const AWAY_TITLE_POOLS = {
  desktop: [
    "Minimized, not closed — SayantanOS",
    "Desktop left open >_",
    "Your apps are still waiting",
    "Come back when you're ready",
  ],
  about: [
    "Still reading about Sayantan",
    "B.Tech CSE · Open to internships",
    "Come back to About Me",
  ],
  readerResume: [
    "Resume.pdf is still open",
    "Wait—grab the Resume PDF?",
    "Paused on Sayantan's Resume",
  ],
  readerHome: [
    "PDFs waiting in Adobe Acrobat",
    "Quick Access docs still open",
  ],
  github: [
    `Checking out @${PORTFOLIO_PROFILE.githubUsername}`,
    "Repos waiting on GitHub",
    "GitHub tab still open",
  ],
  terminal: [
    "Left a terminal open >_",
    "$ awaiting next command...",
    "Cursor still blinking >_",
  ],
  contact: [
    "Draft still open in Mail",
    "Want to say hello?",
    "Mail composer waiting",
  ],
  browserNewTab: [
    "New Tab waiting in Browser",
    "Paused in SayantanOS Browser",
  ],
  musicEmpty: ["Music Player standing by"],
  videoEmpty: ["Video Player standing by"],
  settings: ["Personalizing SayantanOS...", "Settings window left open"],
} as const;

function truncateLabel(value: string, maxLen = MAX_DYNAMIC_LEN): string {
  const clean = value.trim().replace(/\s+/g, " ");
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function formatFolderName(routeTop: string): string {
  switch (routeTop) {
    case "home":
      return "Home";
    case "this-pc":
      return "This PC";
    case "documents":
      return "Documents";
    case "certifications":
      return "Certifications";
    case "music":
      return "Music";
    case "videos":
      return "Videos";
    default:
      return "Projects";
  }
}

export function TabAwayTitle() {
  const {
    windows,
    activeAppId,
    readerTabs,
    activeReaderTabId,
    browserTabs,
    activeBrowserTabId,
  } = useWindowManager();
  const { currentTrack, isPlaying, allVideos, currentVideoId } = useMedia();

  const baseTitleRef = useRef<string>("");
  const isShowingAwayRef = useRef<boolean>(false);
  const rotationRef = useRef<Record<string, number>>({});
  const timerRef = useRef<number | null>(null);

  // Keep latest live OS state in a ref so the visibilitychange handler always reads fresh context
  const liveStateRef = useRef({
    windows,
    activeAppId,
    readerTabs,
    activeReaderTabId,
    browserTabs,
    activeBrowserTabId,
    currentTrack,
    isPlaying,
    allVideos,
    currentVideoId,
  });

  useEffect(() => {
    liveStateRef.current = {
      windows,
      activeAppId,
      readerTabs,
      activeReaderTabId,
      browserTabs,
      activeBrowserTabId,
      currentTrack,
      isPlaying,
      allVideos,
      currentVideoId,
    };
  }, [
    windows,
    activeAppId,
    readerTabs,
    activeReaderTabId,
    browserTabs,
    activeBrowserTabId,
    currentTrack,
    isPlaying,
    allVideos,
    currentVideoId,
  ]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    baseTitleRef.current = document.title;

    const clearPending = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const pickNext = (poolKey: string, pool: readonly string[]): string => {
      const idx = rotationRef.current[poolKey] ?? 0;
      const msg = pool[idx % pool.length];
      rotationRef.current[poolKey] = (idx + 1) % pool.length;
      return msg;
    };

    const resolveAwayMessage = (): string => {
      const s = liveStateRef.current;
      const focused =
        s.activeAppId &&
        s.windows[s.activeAppId]?.isOpen &&
        !s.windows[s.activeAppId]?.isMinimized
          ? s.activeAppId
          : null;

      if (!focused) {
        if (s.isPlaying && s.currentTrack) {
          const shortTrack = truncateLabel(s.currentTrack.title);
          return pickNext("desktop:music", [
            `♪ ${shortTrack} — still playing`,
            ...AWAY_TITLE_POOLS.desktop,
          ]);
        }
        return pickNext("desktop", AWAY_TITLE_POOLS.desktop);
      }

      switch (focused) {
        case "about":
          return pickNext("about", AWAY_TITLE_POOLS.about);

        case "reader": {
          if (s.activeReaderTabId === "home") {
            return pickNext("reader:home", AWAY_TITLE_POOLS.readerHome);
          }
          if (s.activeReaderTabId === RESUME_DOC_ID) {
            return pickNext("reader:resume", AWAY_TITLE_POOLS.readerResume);
          }
          const tab = s.readerTabs.find((t) => t.docId === s.activeReaderTabId);
          const doc = getDocumentById(s.activeReaderTabId);
          const docTitle = tab?.title ?? doc?.title ?? "PDF";
          const shortDoc = truncateLabel(docTitle);
          return pickNext(`reader:doc:${s.activeReaderTabId}`, [
            `Still open: ${shortDoc}`,
            `Reading ${shortDoc}?`,
            "PDF paused in Acrobat",
          ]);
        }

        case "projects": {
          const stack = s.windows.projects.routeStack;
          const routeTop = stack[stack.length - 1] ?? "";
          const project =
            routeTop &&
            ![
              "home",
              "this-pc",
              "documents",
              "certifications",
              "music",
              "videos",
            ].includes(routeTop)
              ? getProjectBySlug(routeTop)
              : undefined;

          if (project) {
            const shortProject = truncateLabel(project.title);
            return pickNext(`projects:${project.slug}`, [
              `Inspecting ${shortProject}`,
              `Paused inside ${shortProject}`,
              `${shortProject} — File Explorer`,
            ]);
          }

          const shortFolder = truncateLabel(formatFolderName(routeTop));
          return pickNext(`projects:folder:${shortFolder}`, [
            `${shortFolder} folder left open`,
            `Browsing ${shortFolder} — Explorer`,
          ]);
        }

        case "github":
          return pickNext("github", AWAY_TITLE_POOLS.github);

        case "terminal":
          return pickNext("terminal", AWAY_TITLE_POOLS.terminal);

        case "contact":
          return pickNext("contact", AWAY_TITLE_POOLS.contact);

        case "browser": {
          const activeTab =
            s.browserTabs.find((t) => t.id === s.activeBrowserTabId) ??
            s.browserTabs[0];
          const tabTitle = activeTab?.title?.trim() ?? "";
          const isNewTab =
            !activeTab ||
            activeTab.url === "browser://newtab" ||
            tabTitle.toLowerCase() === "new tab";
          if (isNewTab) {
            return pickNext("browser:newtab", AWAY_TITLE_POOLS.browserNewTab);
          }
          const shortTab = truncateLabel(tabTitle);
          return pickNext(`browser:${shortTab}`, [
            `Tab parked: ${shortTab}`,
            `${shortTab} — Browser`,
            `Still open: ${shortTab}`,
          ]);
        }

        case "music": {
          if (s.currentTrack) {
            const shortTrack = truncateLabel(s.currentTrack.title);
            return pickNext(`music:${s.currentTrack.id}`, [
              `♪ ${shortTrack} — ${s.isPlaying ? "playing" : "paused"}`,
              `Still queued: ${shortTrack}`,
            ]);
          }
          return pickNext("music:empty", AWAY_TITLE_POOLS.musicEmpty);
        }

        case "video": {
          const vid =
            s.allVideos.find((v) => v.id === s.currentVideoId) ?? null;
          if (vid) {
            const shortVideo = truncateLabel(vid.title);
            return pickNext(`video:${vid.id}`, [`Paused: ${shortVideo}`]);
          }
          return pickNext("video:empty", AWAY_TITLE_POOLS.videoEmpty);
        }

        case "settings":
          return pickNext("settings", AWAY_TITLE_POOLS.settings);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!isShowingAwayRef.current && document.title) {
          baseTitleRef.current = document.title;
        }
        clearPending();
        timerRef.current = window.setTimeout(() => {
          if (!document.hidden) return;
          isShowingAwayRef.current = true;
          document.title = resolveAwayMessage();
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
