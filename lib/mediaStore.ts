"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_MUSIC_TRACKS,
  DEFAULT_VIDEOS,
  type MusicTrack,
  type VideoItem,
} from "./mediaData";

export type MediaShell = "desktop" | "mobile";

/**
 * Ensures only the currently visible responsive OS shell (Desktop >= 768px or Android < 768px)
 * mounts live audio/video/YouTube iframe players. Prevents duplicate simultaneous playback
 * while keeping both shells in the SSR HTML for SEO.
 */
export function useIsMediaShellActive(shell?: MediaShell): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (!shell) return isDesktop !== null;
  if (isDesktop === null) return false;
  return shell === "desktop" ? isDesktop : !isDesktop;
}

export type RepeatMode = "off" | "all" | "one";

export interface MediaState {
  currentTrackId: string | null;
  isPlaying: boolean;
  isVideoPlaying: boolean;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  customTracks: MusicTrack[];
  transientTrack: MusicTrack | null;
  customVideos: VideoItem[];
  currentVideoId: string | null;
  embedBlockedIds: string[];
  autoSkipBlocked: boolean;
  playNonce: number;
  toggleNonce: number;
  stopNonce: number;
  videoPauseNonce: number;
}

export interface MediaContextValue extends MediaState {
  allTracks: MusicTrack[];
  allVideos: VideoItem[];
  currentTrack: MusicTrack | null;
  playTrack: (trackId: string) => void;
  playTransientTrack: (track: MusicTrack) => void;
  stopMusic: () => void;
  setPlaying: (playing: boolean) => void;
  setVideoPlaying: (playing: boolean) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setAutoSkipBlocked: (val: boolean) => void;
  markEmbedBlocked: (trackId: string) => void;
  addCustomTrack: (track: MusicTrack) => void;
  removeCustomTrack: (trackId: string) => void;
  addCustomVideo: (video: VideoItem) => void;
  removeCustomVideo: (videoId: string) => void;
  openVideo: (videoId: string | null) => void;
  savePlaybackTime: (seconds: number) => void;
  getSavedPlaybackTime: () => number;
}

const MEDIA_STORAGE_KEY = "sayantanos_media_v1";

// Module-level non-rendered playback position cache (survives viewport shell switches across 768px)
let savedPlaybackTimeSec = 0;

const DEFAULT_STATE: MediaState = {
  currentTrackId: null,
  isPlaying: false,
  isVideoPlaying: false,
  volume: 75,
  isMuted: false,
  shuffle: false,
  repeatMode: "all",
  customTracks: [],
  transientTrack: null,
  customVideos: [],
  currentVideoId: null,
  embedBlockedIds: [],
  autoSkipBlocked: false,
  playNonce: 0,
  toggleNonce: 0,
  stopNonce: 0,
  videoPauseNonce: 0,
};

const MediaContext = createContext<MediaContextValue | null>(null);

export function MediaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MediaState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  const savePlaybackTime = useCallback((seconds: number) => {
    if (Number.isFinite(seconds) && seconds >= 0) {
      savedPlaybackTimeSec = seconds;
    }
  }, []);

  const getSavedPlaybackTime = useCallback(() => savedPlaybackTimeSec, []);

  // Hydrate user prefs, custom YouTube tracks, and custom YouTube videos from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MEDIA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MediaState>;
        const customTracks = Array.isArray(parsed.customTracks)
          ? parsed.customTracks.filter(
              (t): t is MusicTrack =>
                Boolean(t) &&
                typeof t.id === "string" &&
                typeof t.title === "string" &&
                t.sourceType === "youtube"
            )
          : [];
        const customVideos = Array.isArray(parsed.customVideos)
          ? parsed.customVideos.filter(
              (v): v is VideoItem =>
                Boolean(v) &&
                typeof v.id === "string" &&
                typeof v.title === "string" &&
                v.sourceType === "youtube"
            )
          : [];
        const volume =
          typeof parsed.volume === "number" && Number.isFinite(parsed.volume)
            ? Math.min(100, Math.max(0, Math.round(parsed.volume)))
            : DEFAULT_STATE.volume;
        const repeatMode: RepeatMode =
          parsed.repeatMode === "off" ||
          parsed.repeatMode === "all" ||
          parsed.repeatMode === "one"
            ? parsed.repeatMode
            : DEFAULT_STATE.repeatMode;

        window.setTimeout(() => {
          setState((prev) => ({
            ...prev,
            volume,
            isMuted: parsed.isMuted === true,
            shuffle: parsed.shuffle === true,
            repeatMode,
            autoSkipBlocked: parsed.autoSkipBlocked === true,
            customTracks,
            customVideos,
          }));
          setHydrated(true);
        }, 0);
        return;
      }
    } catch {
      // Ignore corrupt storage
    }
    window.setTimeout(() => setHydrated(true), 0);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        MEDIA_STORAGE_KEY,
        JSON.stringify({
          volume: state.volume,
          isMuted: state.isMuted,
          shuffle: state.shuffle,
          repeatMode: state.repeatMode,
          autoSkipBlocked: state.autoSkipBlocked,
          // Persist only durable YouTube entries (blob ObjectURLs expire across sessions)
          customTracks: state.customTracks.filter(
            (t) => t.sourceType === "youtube"
          ),
          customVideos: state.customVideos.filter(
            (v) => v.sourceType === "youtube"
          ),
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    state.volume,
    state.isMuted,
    state.shuffle,
    state.repeatMode,
    state.autoSkipBlocked,
    state.customTracks,
    state.customVideos,
  ]);

  const allTracks = useMemo(
    () => [...DEFAULT_MUSIC_TRACKS, ...state.customTracks],
    [state.customTracks]
  );

  const allVideos = useMemo(
    () => [...DEFAULT_VIDEOS, ...state.customVideos],
    [state.customVideos]
  );

  const currentTrack = useMemo(() => {
    if (
      state.transientTrack &&
      state.transientTrack.id === state.currentTrackId
    ) {
      return state.transientTrack;
    }
    return allTracks.find((t) => t.id === state.currentTrackId) ?? null;
  }, [allTracks, state.currentTrackId, state.transientTrack]);

  const playTrack = useCallback((trackId: string) => {
    savedPlaybackTimeSec = 0;
    setState((prev) => ({
      ...prev,
      currentTrackId: trackId,
      transientTrack:
        prev.transientTrack?.id === trackId ? prev.transientTrack : null,
      isPlaying: true,
      isVideoPlaying: false,
      playNonce: prev.playNonce + 1,
      videoPauseNonce: prev.videoPauseNonce + 1,
    }));
  }, []);

  const playTransientTrack = useCallback((track: MusicTrack) => {
    savedPlaybackTimeSec = 0;
    setState((prev) => ({
      ...prev,
      currentTrackId: track.id,
      transientTrack: track,
      isPlaying: true,
      isVideoPlaying: false,
      playNonce: prev.playNonce + 1,
      videoPauseNonce: prev.videoPauseNonce + 1,
    }));
  }, []);

  const stopMusic = useCallback(() => {
    savedPlaybackTimeSec = 0;
    setState((prev) => ({
      ...prev,
      currentTrackId: null,
      transientTrack: null,
      isPlaying: false,
      stopNonce: prev.stopNonce + 1,
    }));
  }, []);

  const setPlaying = useCallback((playing: boolean) => {
    setState((prev) => {
      if (prev.isPlaying === playing) return prev;
      return {
        ...prev,
        isPlaying: playing,
        ...(playing
          ? { isVideoPlaying: false, videoPauseNonce: prev.videoPauseNonce + 1 }
          : {}),
      };
    });
  }, []);

  const setVideoPlaying = useCallback((playing: boolean) => {
    setState((prev) => ({
      ...prev,
      isVideoPlaying: playing,
      ...(playing && prev.isPlaying
        ? { isPlaying: false, toggleNonce: prev.toggleNonce + 1 }
        : {}),
    }));
  }, []);

  const togglePlayPause = useCallback(() => {
    setState((prev) => {
      if (!prev.currentTrackId) {
        const first = DEFAULT_MUSIC_TRACKS[0];
        if (!first) return prev;
        savedPlaybackTimeSec = 0;
        return {
          ...prev,
          currentTrackId: first.id,
          isPlaying: true,
          isVideoPlaying: false,
          playNonce: prev.playNonce + 1,
          videoPauseNonce: prev.videoPauseNonce + 1,
        };
      }
      const nextPlaying = !prev.isPlaying;
      return {
        ...prev,
        isPlaying: nextPlaying,
        toggleNonce: prev.toggleNonce + 1,
        ...(nextPlaying
          ? { isVideoPlaying: false, videoPauseNonce: prev.videoPauseNonce + 1 }
          : {}),
      };
    });
  }, []);

  const nextTrack = useCallback(() => {
    savedPlaybackTimeSec = 0;
    setState((prev) => {
      const list = [...DEFAULT_MUSIC_TRACKS, ...prev.customTracks];
      if (list.length === 0) return prev;
      if (prev.shuffle && list.length > 1) {
        const candidates = list.filter((t) => t.id !== prev.currentTrackId);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        return {
          ...prev,
          currentTrackId: pick.id,
          isPlaying: true,
          isVideoPlaying: false,
          playNonce: prev.playNonce + 1,
          videoPauseNonce: prev.videoPauseNonce + 1,
        };
      }
      const idx = list.findIndex((t) => t.id === prev.currentTrackId);
      const next = list[(idx + 1) % list.length];
      return {
        ...prev,
        currentTrackId: next.id,
        isPlaying: true,
        isVideoPlaying: false,
        playNonce: prev.playNonce + 1,
        videoPauseNonce: prev.videoPauseNonce + 1,
      };
    });
  }, []);

  const prevTrack = useCallback(() => {
    savedPlaybackTimeSec = 0;
    setState((prev) => {
      const list = [...DEFAULT_MUSIC_TRACKS, ...prev.customTracks];
      if (list.length === 0) return prev;
      const idx = list.findIndex((t) => t.id === prev.currentTrackId);
      const nextIdx = idx <= 0 ? list.length - 1 : idx - 1;
      return {
        ...prev,
        currentTrackId: list[nextIdx].id,
        isPlaying: true,
        isVideoPlaying: false,
        playNonce: prev.playNonce + 1,
        videoPauseNonce: prev.videoPauseNonce + 1,
      };
    });
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(vol)));
    setState((prev) => ({
      ...prev,
      volume: clamped,
      isMuted: clamped === 0 ? true : false,
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, shuffle: !prev.shuffle }));
  }, []);

  const cycleRepeat = useCallback(() => {
    setState((prev) => {
      const next: RepeatMode =
        prev.repeatMode === "off"
          ? "all"
          : prev.repeatMode === "all"
            ? "one"
            : "off";
      return { ...prev, repeatMode: next };
    });
  }, []);

  const setAutoSkipBlocked = useCallback((val: boolean) => {
    setState((prev) => ({ ...prev, autoSkipBlocked: val }));
  }, []);

  const markEmbedBlocked = useCallback((trackId: string) => {
    setState((prev) =>
      prev.embedBlockedIds.includes(trackId)
        ? prev
        : {
            ...prev,
            embedBlockedIds: [...prev.embedBlockedIds, trackId],
            isPlaying: false,
          }
    );
  }, []);

  const addCustomTrack = useCallback((track: MusicTrack) => {
    setState((prev) => ({
      ...prev,
      customTracks: [...prev.customTracks, track],
    }));
  }, []);

  const removeCustomTrack = useCallback((trackId: string) => {
    setState((prev) => {
      const target = prev.customTracks.find((t) => t.id === trackId);
      if (target?.localUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(target.localUrl);
      }
      return {
        ...prev,
        customTracks: prev.customTracks.filter((t) => t.id !== trackId),
        currentTrackId:
          prev.currentTrackId === trackId ? null : prev.currentTrackId,
        isPlaying: prev.currentTrackId === trackId ? false : prev.isPlaying,
      };
    });
  }, []);

  const addCustomVideo = useCallback((video: VideoItem) => {
    setState((prev) => ({
      ...prev,
      customVideos: [...prev.customVideos, video],
      currentVideoId: video.id,
    }));
  }, []);

  const removeCustomVideo = useCallback((videoId: string) => {
    setState((prev) => {
      const target = prev.customVideos.find((v) => v.id === videoId);
      if (target?.localUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(target.localUrl);
      }
      return {
        ...prev,
        customVideos: prev.customVideos.filter((v) => v.id !== videoId),
        currentVideoId:
          prev.currentVideoId === videoId ? null : prev.currentVideoId,
      };
    });
  }, []);

  const openVideo = useCallback((videoId: string | null) => {
    setState((prev) => ({
      ...prev,
      currentVideoId: videoId,
      isVideoPlaying: Boolean(videoId),
      ...(videoId && prev.isPlaying
        ? { isPlaying: false, toggleNonce: prev.toggleNonce + 1 }
        : {}),
    }));
  }, []);

  const value = useMemo<MediaContextValue>(
    () => ({
      ...state,
      allTracks,
      allVideos,
      currentTrack,
      playTrack,
      playTransientTrack,
      stopMusic,
      setPlaying,
      setVideoPlaying,
      togglePlayPause,
      nextTrack,
      prevTrack,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      setAutoSkipBlocked,
      markEmbedBlocked,
      addCustomTrack,
      removeCustomTrack,
      addCustomVideo,
      removeCustomVideo,
      openVideo,
      savePlaybackTime,
      getSavedPlaybackTime,
    }),
    [
      state,
      allTracks,
      allVideos,
      currentTrack,
      playTrack,
      playTransientTrack,
      stopMusic,
      setPlaying,
      setVideoPlaying,
      togglePlayPause,
      nextTrack,
      prevTrack,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      setAutoSkipBlocked,
      markEmbedBlocked,
      addCustomTrack,
      removeCustomTrack,
      addCustomVideo,
      removeCustomVideo,
      openVideo,
      savePlaybackTime,
      getSavedPlaybackTime,
    ]
  );

  return createElement(MediaContext.Provider, { value }, children);
}

export function useMedia(): MediaContextValue {
  const ctx = useContext(MediaContext);
  if (!ctx) {
    throw new Error("useMedia must be used within a MediaProvider");
  }
  return ctx;
}
