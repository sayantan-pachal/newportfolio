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

export type RepeatMode = "off" | "all" | "one";

export interface MediaState {
  currentTrackId: string | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  customTracks: MusicTrack[];
  customVideos: VideoItem[];
  currentVideoId: string | null;
  embedBlockedIds: string[];
  autoSkipBlocked: boolean;
  playNonce: number;
  toggleNonce: number;
}

export interface MediaContextValue extends MediaState {
  allTracks: MusicTrack[];
  allVideos: VideoItem[];
  currentTrack: MusicTrack | null;
  playTrack: (trackId: string) => void;
  setPlaying: (playing: boolean) => void;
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
}

const MEDIA_STORAGE_KEY = "sayantanos_media_v1";

const DEFAULT_STATE: MediaState = {
  currentTrackId: null,
  isPlaying: false,
  volume: 75,
  isMuted: false,
  shuffle: false,
  repeatMode: "all",
  customTracks: [],
  customVideos: [],
  currentVideoId: null,
  embedBlockedIds: [],
  autoSkipBlocked: false,
  playNonce: 0,
  toggleNonce: 0,
};

const MediaContext = createContext<MediaContextValue | null>(null);

export function MediaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MediaState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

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

  const currentTrack = useMemo(
    () => allTracks.find((t) => t.id === state.currentTrackId) ?? null,
    [allTracks, state.currentTrackId]
  );

  const playTrack = useCallback((trackId: string) => {
    setState((prev) => ({
      ...prev,
      currentTrackId: trackId,
      isPlaying: true,
      playNonce: prev.playNonce + 1,
    }));
  }, []);

  const setPlaying = useCallback((playing: boolean) => {
    setState((prev) =>
      prev.isPlaying === playing ? prev : { ...prev, isPlaying: playing }
    );
  }, []);

  const togglePlayPause = useCallback(() => {
    setState((prev) => {
      if (!prev.currentTrackId) {
        const first = DEFAULT_MUSIC_TRACKS[0];
        if (!first) return prev;
        return {
          ...prev,
          currentTrackId: first.id,
          isPlaying: true,
          playNonce: prev.playNonce + 1,
        };
      }
      return {
        ...prev,
        isPlaying: !prev.isPlaying,
        toggleNonce: prev.toggleNonce + 1,
      };
    });
  }, []);

  const nextTrack = useCallback(() => {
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
          playNonce: prev.playNonce + 1,
        };
      }
      const idx = list.findIndex((t) => t.id === prev.currentTrackId);
      const next = list[(idx + 1) % list.length];
      return {
        ...prev,
        currentTrackId: next.id,
        isPlaying: true,
        playNonce: prev.playNonce + 1,
      };
    });
  }, []);

  const prevTrack = useCallback(() => {
    setState((prev) => {
      const list = [...DEFAULT_MUSIC_TRACKS, ...prev.customTracks];
      if (list.length === 0) return prev;
      const idx = list.findIndex((t) => t.id === prev.currentTrackId);
      const nextIdx = idx <= 0 ? list.length - 1 : idx - 1;
      return {
        ...prev,
        currentTrackId: list[nextIdx].id,
        isPlaying: true,
        playNonce: prev.playNonce + 1,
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
    setState((prev) => ({ ...prev, currentVideoId: videoId }));
  }, []);

  const value = useMemo<MediaContextValue>(
    () => ({
      ...state,
      allTracks,
      allVideos,
      currentTrack,
      playTrack,
      setPlaying,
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
    }),
    [
      state,
      allTracks,
      allVideos,
      currentTrack,
      playTrack,
      setPlaying,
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
