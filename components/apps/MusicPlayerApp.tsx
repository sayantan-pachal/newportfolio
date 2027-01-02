"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  extractYouTubeId,
  ytThumb,
  type MusicCategory,
  type MusicTrack,
} from "@/lib/mediaData";
import {
  useIsMediaShellActive,
  useMedia,
  type MediaShell,
} from "@/lib/mediaStore";
import { AppIcon } from "@/components/os/AppIcon";
import { FluentSelect } from "@/components/ui/FluentSelect";
import { FluentSlider } from "@/components/ui/FluentSlider";
import { FluentToggle } from "@/components/ui/FluentToggle";

type SidebarView = "home" | "search" | "queue" | MusicCategory;

const ACCENT = "#ff4e45";

const PRIMARY_NAV: Array<{ id: SidebarView; label: string }> = [
  { id: "home", label: "Home" },
  { id: "search", label: "Search" },
  { id: "queue", label: "Queue" },
];

const LIBRARY_NAV: Array<{ id: MusicCategory; label: string }> = [
  { id: "Bengali", label: "Bengali" },
  { id: "Hindi", label: "Hindi" },
  { id: "English", label: "English" },
  { id: "Focus", label: "Focus" },
  { id: "Local", label: "Local files" },
];

interface SearchResponse {
  source: "youtube" | "unconfigured" | "error";
  results: MusicTrack[];
  message?: string;
}

interface YTPlayerInstance {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR"));
  }
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube API missing"));
    };

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error("Failed to load YouTube API"));
      };
      document.head.appendChild(script);
    }
  });
  return ytApiPromise;
}

const CATEGORY_GLOW: Record<string, string> = {
  Bengali: "rgba(255, 78, 69, 0.22)",
  Hindi: "rgba(249, 115, 22, 0.20)",
  English: "rgba(236, 72, 153, 0.20)",
  Focus: "rgba(99, 102, 241, 0.22)",
  Local: "rgba(16, 185, 129, 0.20)",
};

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const total = Math.round(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function NavIcon({ id }: { id: SidebarView }): ReactNode {
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9.2 10 3l7 6.2V16a1 1 0 0 1-1 1h-3.8v-4.5H7.8V17H4a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="9" cy="9" r="5.5" />
          <line x1="13.2" y1="13.2" x2="17" y2="17" />
        </svg>
      );
    case "queue":
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round">
          <line x1="3" y1="5" x2="17" y2="5" />
          <line x1="3" y1="10" x2="13" y2="10" />
          <line x1="3" y1="15" x2="10" y2="15" />
          <path d="M14 11.5v5l3.5-2.5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Local":
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h3.6l1.7 1.8h5.7A1.5 1.5 0 0 1 17 7.3V14.5A1.5 1.5 0 0 1 15.5 16h-11A1.5 1.5 0 0 1 3 14.5z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 14.5V5l8-1.5v9.5" />
          <circle cx="5.8" cy="14.5" r="2.2" />
          <circle cx="13.8" cy="13" r="2.2" />
        </svg>
      );
  }
}

function TrackThumb({
  src,
  alt,
  className = "h-[42px] w-[42px]",
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-[5px] bg-gradient-to-br from-[#ff4e45]/30 to-[#27272a] text-white/80 ${className}`}
      >
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V6l11-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </svg>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-[5px] object-cover ${className}`}
    />
  );
}

function EqualizerBars({ playing }: { playing: boolean }) {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {[7, 13, 9, 14].map((h, i) => (
        <span
          key={i}
          style={{
            height: playing ? `${h}px` : "3px",
            backgroundColor: ACCENT,
          }}
          className="w-[2.5px] rounded-full transition-all duration-300"
        />
      ))}
    </span>
  );
}

export function MusicPlayerApp({ shell }: { shell?: MediaShell }) {
  const isShellActive = useIsMediaShellActive(shell);
  const {
    allTracks,
    currentTrack,
    isPlaying,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    embedBlockedIds,
    autoSkipBlocked,
    playNonce,
    toggleNonce,
    stopNonce,
    playTrack,
    playTransientTrack,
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
    savePlaybackTime,
    getSavedPlaybackTime,
  } = useMedia();

  const [view, setView] = useState<SidebarView>("home");
  const [query, setQuery] = useState("");
  const [showVideo, setShowVideo] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [ytReady, setYtReady] = useState(false);

  // Live YouTube search state (explicit Enter / button submit only)
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResp, setSearchResp] = useState<SearchResponse | null>(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState("");

  // Add track modal fields
  const [addUrl, setAddUrl] = useState("");
  const [addTitle, setAddTitle] = useState("");
  const [addArtist, setAddArtist] = useState("");
  const [addCategory, setAddCategory] = useState<MusicCategory>("Hindi");
  const [addError, setAddError] = useState<string | null>(null);

  const ytMountRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytLoadedIdRef = useRef<string | null>(null);
  const initialPlayNonceRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const repeatRef = useRef(repeatMode);
  const autoSkipRef = useRef(autoSkipBlocked);
  const nextTrackRef = useRef(nextTrack);
  const currentTrackRef = useRef(currentTrack);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const playNonceRef = useRef(playNonce);
  const isSeekingRef = useRef(isSeeking);
  const savePlaybackTimeRef = useRef(savePlaybackTime);
  const getSavedPlaybackTimeRef = useRef(getSavedPlaybackTime);

  useEffect(() => {
    repeatRef.current = repeatMode;
    autoSkipRef.current = autoSkipBlocked;
    nextTrackRef.current = nextTrack;
    currentTrackRef.current = currentTrack;
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
    playNonceRef.current = playNonce;
    isSeekingRef.current = isSeeking;
    savePlaybackTimeRef.current = savePlaybackTime;
    getSavedPlaybackTimeRef.current = getSavedPlaybackTime;
  }, [
    repeatMode,
    autoSkipBlocked,
    nextTrack,
    currentTrack,
    volume,
    isMuted,
    playNonce,
    isSeeking,
    savePlaybackTime,
    getSavedPlaybackTime,
  ]);

  // Reset displayed timer when switching tracks
  const prevTrackIdRef = useRef<string | null>(currentTrack?.id ?? null);
  useEffect(() => {
    const nextId = currentTrack?.id ?? null;
    if (prevTrackIdRef.current !== nextId) {
      prevTrackIdRef.current = nextId;
      const timer = window.setTimeout(() => {
        setElapsed(0);
        setDuration(0);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [currentTrack?.id]);

  // Strictly ONE YouTube IFrame API player for the entire Music app
  const activeYtId =
    currentTrack?.sourceType === "youtube" ? currentTrack.youtubeId : undefined;
  const shouldMountYt = isShellActive && Boolean(activeYtId);

  useEffect(() => {
    const container = ytMountRef.current;
    if (!shouldMountYt || !container) return;

    let cancelled = false;
    let instance: YTPlayerInstance | null = null;
    const mountNode = document.createElement("div");
    mountNode.style.width = "100%";
    mountNode.style.height = "100%";
    container.innerHTML = "";
    container.appendChild(mountNode);

    const initialVideoId =
      currentTrackRef.current?.sourceType === "youtube"
        ? currentTrackRef.current.youtubeId
        : undefined;
    if (!initialVideoId) return;

    initialPlayNonceRef.current = playNonceRef.current;
    const resumeAt = getSavedPlaybackTimeRef.current();

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        ytLoadedIdRef.current = initialVideoId;
        instance = new YT.Player(mountNode, {
          width: "100%",
          height: "100%",
          videoId: initialVideoId,
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            ...(resumeAt > 1 ? { start: Math.floor(resumeAt) } : {}),
          },
          events: {
            onReady: () => {
              if (cancelled || !instance) return;
              setYtReady(true);
              try {
                instance.setVolume(volumeRef.current);
                if (isMutedRef.current) instance.mute();
                else instance.unMute();
                const latestId =
                  currentTrackRef.current?.sourceType === "youtube"
                    ? currentTrackRef.current.youtubeId
                    : undefined;
                if (latestId && latestId !== initialVideoId) {
                  ytLoadedIdRef.current = latestId;
                  instance.loadVideoById(latestId);
                } else {
                  instance.playVideo();
                }
              } catch {
                // Ignore mobile autoplay restriction
              }
            },
            onStateChange: (e) => {
              if (cancelled || !instance) return;
              if (e.data === YT.PlayerState.PLAYING) {
                setPlaying(true);
              } else if (e.data === YT.PlayerState.PAUSED) {
                setPlaying(false);
              } else if (e.data === YT.PlayerState.BUFFERING) {
                // Keep UI steady while buffering
              } else if (e.data === YT.PlayerState.ENDED) {
                savePlaybackTimeRef.current(0);
                if (repeatRef.current === "one") {
                  instance.seekTo(0, true);
                  instance.playVideo();
                } else {
                  nextTrackRef.current();
                }
              }
            },
            onError: (e) => {
              if (cancelled) return;
              const code = e.data;
              if (code === 101 || code === 150 || code === 2 || code === 5) {
                const track = currentTrackRef.current;
                if (track) {
                  markEmbedBlocked(track.id);
                  if (autoSkipRef.current) {
                    window.setTimeout(() => nextTrackRef.current(), 350);
                  }
                }
              }
            },
          },
        });
        ytPlayerRef.current = instance;
      })
      .catch(() => {
        if (!cancelled && currentTrackRef.current) {
          markEmbedBlocked(currentTrackRef.current.id);
        }
      });

    return () => {
      cancelled = true;
      setYtReady(false);
      ytLoadedIdRef.current = null;
      initialPlayNonceRef.current = null;
      if (instance) {
        try {
          const t = instance.getCurrentTime?.();
          if (Number.isFinite(t) && t > 0) savePlaybackTimeRef.current(t);
          instance.destroy();
        } catch {
          // Ignore destroy errors
        }
      }
      if (ytPlayerRef.current === instance) {
        ytPlayerRef.current = null;
      }
      container.innerHTML = "";
    };
  }, [shouldMountYt, markEmbedBlocked, setPlaying]);

  // Load subsequent YouTube tracks into the existing single YT.Player instance
  useEffect(() => {
    if (!shouldMountYt || !activeYtId || !ytReady || !ytPlayerRef.current) {
      return;
    }
    if (
      ytLoadedIdRef.current === activeYtId &&
      initialPlayNonceRef.current === playNonce
    ) {
      return;
    }
    initialPlayNonceRef.current = playNonce;
    ytLoadedIdRef.current = activeYtId;
    savePlaybackTimeRef.current(0);
    try {
      ytPlayerRef.current.loadVideoById(activeYtId);
    } catch {
      // Ignore if settling
    }
  }, [shouldMountYt, activeYtId, ytReady, playNonce]);

  // Explicit stop signal on window Close (×)
  const prevStopRef = useRef(stopNonce);
  useEffect(() => {
    if (stopNonce === prevStopRef.current) return;
    prevStopRef.current = stopNonce;
    try {
      ytPlayerRef.current?.pauseVideo();
    } catch {
      // Ignore
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [stopNonce]);

  // Sync Play/Pause toggles across bottom bar, mobile sheet, and Quick Settings
  const prevToggleRef = useRef(toggleNonce);
  useEffect(() => {
    if (toggleNonce === prevToggleRef.current) return;
    prevToggleRef.current = toggleNonce;
    if (!isShellActive) return;

    if (currentTrack?.sourceType === "youtube" && ytPlayerRef.current) {
      try {
        if (isPlaying) ytPlayerRef.current.playVideo();
        else ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore
      }
    } else if (currentTrack?.sourceType === "local" && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isShellActive, toggleNonce, isPlaying, currentTrack, setPlaying]);

  // Strict mutual exclusion for local HTML5 <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isShellActive || currentTrack?.sourceType !== "local") {
      audio.pause();
      if (audio.currentTime > 0) audio.currentTime = 0;
      return;
    }
    if (currentTrack.localUrl) {
      if (audio.src !== currentTrack.localUrl) {
        audio.src = currentTrack.localUrl;
        const resumeAt = getSavedPlaybackTimeRef.current();
        if (resumeAt > 1) audio.currentTime = resumeAt;
      }
      audio.volume = isMuted ? 0 : volume / 100;
      if (isPlaying) audio.play().catch(() => setPlaying(false));
      else audio.pause();
    }
  }, [isShellActive, currentTrack, isPlaying, isMuted, volume, setPlaying]);

  // Sync volume & mute to both engines
  useEffect(() => {
    if (!isShellActive) return;
    if (ytPlayerRef.current && ytReady) {
      try {
        ytPlayerRef.current.setVolume(volume);
        if (isMuted) ytPlayerRef.current.mute();
        else ytPlayerRef.current.unMute();
      } catch {
        // Ignore
      }
    }
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [isShellActive, volume, isMuted, ytReady]);

  // Poll YouTube time lightly ONLY while actively playing AND NOT scrubbing
  useEffect(() => {
    if (
      !isShellActive ||
      !isPlaying ||
      currentTrack?.sourceType !== "youtube" ||
      !ytReady
    ) {
      return;
    }
    const id = window.setInterval(() => {
      if (isSeekingRef.current) return;
      try {
        const p = ytPlayerRef.current;
        if (!p) return;
        const c = p.getCurrentTime();
        const d = p.getDuration();
        if (Number.isFinite(c)) {
          setElapsed(c);
          savePlaybackTimeRef.current(c);
        }
        if (Number.isFinite(d) && d > 0) setDuration(d);
      } catch {
        // Ignore
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [isShellActive, isPlaying, currentTrack, ytReady]);

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    let ordered = allTracks;
    if (view === "queue" && currentTrack) {
      const idx = allTracks.findIndex((t) => t.id === currentTrack.id);
      if (idx >= 0) {
        ordered = [...allTracks.slice(idx), ...allTracks.slice(0, idx)];
      }
    }
    return ordered.filter((track) => {
      if (
        view !== "home" &&
        view !== "search" &&
        view !== "queue" &&
        track.category !== view
      ) {
        return false;
      }
      if (!q) return true;
      return `${track.title} ${track.artist} ${track.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [allTracks, view, query, currentTrack]);

  const pastedYtId = useMemo(() => extractYouTubeId(query), [query]);
  const isCurrentBlocked = currentTrack
    ? embedBlockedIds.includes(currentTrack.id)
    : false;

  const commitSeek = (val: number) => {
    setIsSeeking(false);
    setElapsed(val);
    savePlaybackTime(val);
    if (currentTrack?.sourceType === "youtube" && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.seekTo(val, true);
      } catch {
        // Ignore
      }
    } else if (currentTrack?.sourceType === "local" && audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const runYouTubeSearch = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setView("search");

    // If user pasted a direct YouTube URL/ID, let them play immediately without calling API
    const directId = extractYouTubeId(trimmed);
    if (directId) {
      playTransientTrack({
        id: `search-${directId}`,
        title: `YouTube Track (${directId})`,
        artist: "Direct link",
        category: "English",
        durationLabel: "—",
        sourceType: "youtube",
        youtubeId: directId,
        artworkUrl: ytThumb(directId),
      });
      return;
    }

    setSearchLoading(true);
    setLastSearchedQuery(trimmed);
    try {
      const res = await fetch(
        `/api/youtube-search?q=${encodeURIComponent(trimmed)}&maxResults=12`
      );
      const data = (await res.json()) as SearchResponse;
      setSearchResp(data);
    } catch {
      setSearchResp({
        source: "error",
        results: [],
        message: "Could not reach YouTube search right now.",
      });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleAddYouTubeTrack = (e: FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const id = extractYouTubeId(addUrl);
    if (!id) {
      setAddError("Paste a valid YouTube / YouTube Music URL or 11-char ID.");
      return;
    }
    const newTrack: MusicTrack = {
      id: `yt-${id}-${Date.now().toString(36)}`,
      title: addTitle.trim() || `YouTube Track (${id})`,
      artist: addArtist.trim() || "Added by you",
      category: addCategory,
      durationLabel: "—",
      sourceType: "youtube",
      youtubeId: id,
      artworkUrl: ytThumb(id),
    };
    addCustomTrack(newTrack);
    setAddUrl("");
    setAddTitle("");
    setAddArtist("");
    setShowAddModal(false);
    playTrack(newTrack.id);
  };

  const addLocalFiles = (files: File[]) => {
    let lastId: string | null = null;
    files.forEach((file) => {
      if (
        !file.type.startsWith("audio/") &&
        !/\.(mp3|m4a|wav|ogg|flac|aac|opus)$/i.test(file.name)
      ) {
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const track: MusicTrack = {
        id: `local-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
        title: file.name.replace(/\.[^.]+$/, ""),
        artist: "Local audio file",
        category: "Local",
        durationLabel: "Local",
        sourceType: "local",
        localUrl: objectUrl,
      };
      addCustomTrack(track);
      lastId = track.id;
    });
    if (lastId) playTrack(lastId);
  };

  const handleLocalFiles = (e: ChangeEvent<HTMLInputElement>) => {
    addLocalFiles(Array.from(e.target.files ?? []));
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    addLocalFiles(Array.from(e.dataTransfer.files ?? []));
  };

  const saveSearchTrack = (track: MusicTrack) => {
    if (!track.youtubeId) return;
    const savedId = `yt-${track.youtubeId}`;
    if (allTracks.some((t) => t.youtubeId === track.youtubeId)) return;
    addCustomTrack({ ...track, id: savedId });
  };

  const isCustomTrack = (id: string) =>
    id.startsWith("yt-") || id.startsWith("local-");

  const handlePlayAll = () => {
    if (filteredTracks.length > 0) playTrack(filteredTracks[0].id);
  };

  const handleShufflePlay = () => {
    if (filteredTracks.length === 0) return;
    if (!shuffle) toggleShuffle();
    const pick =
      filteredTracks[Math.floor(Math.random() * filteredTracks.length)];
    playTrack(pick.id);
  };

  const handleVolumeWheel = (deltaY: number) => {
    const dir = deltaY < 0 ? 1 : -1;
    setVolume(Math.min(100, Math.max(0, volume + dir * 5)));
  };

  const viewTitle =
    view === "home"
      ? "Your Library"
      : view === "search"
        ? "Search"
        : view === "queue"
          ? "Up Next"
          : view === "Local"
            ? "Local files"
            : view;

  const safeDuration = Math.max(duration, 1);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={handleDrop}
      className={`flex h-full flex-col bg-[#f6f6f8] text-[#111115] dark:bg-[#0f0f12] dark:text-[#f5f5f5] ${
        isDraggingFile ? "ring-2 ring-inset ring-[#ff4e45]" : ""
      }`}
    >
      {/* Single HTML5 audio element for local files — preload="none" avoids eager downloads on / */}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => {
          if (currentTrack?.sourceType === "local") setPlaying(false);
        }}
        onTimeUpdate={(e) => {
          if (isSeeking) return;
          const t = e.currentTarget.currentTime;
          setElapsed(t);
          savePlaybackTime(t);
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          savePlaybackTime(0);
          if (repeatMode === "one" && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => undefined);
          } else {
            nextTrack();
          }
        }}
        className="hidden"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={handleLocalFiles}
        className="hidden"
      />

      {/* Body: Sidebar + Main Canvas */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-[208px] shrink-0 flex-col border-r border-black/[0.07] bg-white p-3 dark:border-white/[0.07] dark:bg-[#18181d] md:flex">
          <div className="mb-3 flex items-center gap-2 px-2.5 pt-0.5">
            <AppIcon id="music" className="h-6 w-6 shrink-0" />
            <span className="text-[13.5px] font-semibold tracking-tight">
              Music
            </span>
          </div>

          <nav className="flex flex-col gap-0.5">
            {PRIMARY_NAV.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setView(item.id);
                    if (item.id === "search") {
                      window.setTimeout(() => searchInputRef.current?.focus(), 0);
                    }
                  }}
                  className={`relative flex h-9 items-center gap-2.5 rounded-[7px] px-3 text-left text-[12.5px] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4e45] ${
                    active
                      ? "bg-black/[0.07] font-semibold text-[#111115] dark:bg-white/[0.08] dark:text-white"
                      : "text-[#52525b] hover:bg-black/[0.04] dark:text-[#a1a1aa] dark:hover:bg-white/[0.05] dark:hover:text-[#f5f5f5]"
                  }`}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full"
                      style={{ backgroundColor: ACCENT }}
                    />
                  )}
                  <NavIcon id={item.id} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="my-2.5 h-px bg-black/[0.07] dark:bg-white/[0.07]" />

          <p className="mb-1 px-3 text-[10.5px] font-medium uppercase tracking-wider text-[#71717a]">
            Collections
          </p>
          <nav className="flex flex-col gap-0.5">
            {LIBRARY_NAV.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative flex h-8 items-center gap-2.5 rounded-[7px] px-3 text-left text-[12.5px] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4e45] ${
                    active
                      ? "bg-black/[0.07] font-semibold text-[#111115] dark:bg-white/[0.08] dark:text-white"
                      : "bg-transparent text-[#52525b] hover:bg-black/[0.04] dark:text-[#a1a1aa] dark:hover:bg-white/[0.05] dark:hover:text-[#f5f5f5]"
                  }`}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 h-3.5 w-[3px] -translate-y-1/2 rounded-full"
                      style={{ backgroundColor: ACCENT }}
                    />
                  )}
                  <NavIcon id={item.id} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-0.5 border-t border-black/[0.07] pt-3 dark:border-white/[0.07]">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex h-8 w-full items-center gap-2 rounded-[7px] px-3 text-left text-[12px] text-[#52525b] transition-colors hover:bg-black/[0.05] hover:text-[#111115] dark:text-[#a1a1aa] dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <span className="text-[14px] leading-none">+</span>
              <span>Add YouTube URL</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-8 w-full items-center gap-2 rounded-[7px] px-3 text-left text-[12px] text-[#52525b] transition-colors hover:bg-black/[0.05] hover:text-[#111115] dark:text-[#a1a1aa] dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 10V2.5" />
                <polyline points="5 5.5 8 2.5 11 5.5" />
                <path d="M2.5 11v1.5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5V11" />
              </svg>
              <span>Import audio file</span>
            </button>
          </div>
        </aside>

        {/* Main Scrollable Content */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile filter strip */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-black/[0.07] bg-white px-3 py-2 dark:border-white/[0.07] dark:bg-[#18181d] md:hidden">
            {[...PRIMARY_NAV, ...LIBRARY_NAV].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors ${
                  view === item.id
                    ? "bg-[#111115] text-white dark:bg-white dark:text-[#111115]"
                    : "bg-black/[0.05] text-[#52525b] dark:bg-white/[0.08] dark:text-[#d4d4d8]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]">
            {/* Subtle ambient wash clipped strictly inside overflow-x-hidden wrapper */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
            >
              {currentTrack?.artworkUrl && (
                <div
                  style={{
                    backgroundImage: `url(${currentTrack.artworkUrl})`,
                  }}
                  className="h-full w-full scale-110 bg-cover bg-center opacity-[0.14] blur-3xl dark:opacity-[0.20]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#f6f6f8]/70 to-[#f6f6f8] dark:via-[#0f0f12]/70 dark:to-[#0f0f12]" />
            </div>

            <div className="relative z-10 w-full px-4 py-4 sm:px-5">
              {/* Top Bar: Compact View Heading + Sleek Search Pill with embedded submit */}
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-2.5">
                  <h1 className="text-[20px] font-bold tracking-tight sm:text-[22px]">
                    {viewTitle}
                  </h1>
                  <span className="font-sans text-[12px] tabular-nums text-[#71717a] dark:text-[#a1a1aa]">
                    {view === "search"
                      ? "Library & YouTube"
                      : `${filteredTracks.length} ${
                          filteredTracks.length === 1 ? "track" : "tracks"
                        }`}
                  </span>
                </div>

                <form
                  onSubmit={runYouTubeSearch}
                  className="relative flex w-full items-center sm:w-72"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="pointer-events-none absolute left-3 h-3.5 w-3.5 fill-none stroke-[#71717a]"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  >
                    <circle cx="7" cy="7" r="4.5" />
                    <line x1="10.4" y1="10.4" x2="14" y2="14" />
                  </svg>
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter or search YouTube..."
                    aria-label="Filter library or search YouTube"
                    className="h-8 w-full rounded-full border border-black/[0.1] bg-white/85 pl-8 pr-14 text-[12px] text-[#111115] placeholder:text-[#71717a] focus:border-[#ff4e45] focus:outline-none dark:border-white/[0.1] dark:bg-white/[0.07] dark:text-[#f5f5f5] dark:placeholder:text-[#71717a]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setSearchResp(null);
                        setLastSearchedQuery("");
                      }}
                      aria-label="Clear search"
                      className="absolute right-7 flex h-5 w-5 items-center justify-center rounded-full text-[13px] text-[#71717a] hover:bg-black/[0.08] hover:text-[#111115] dark:hover:bg-white/[0.14] dark:hover:text-white"
                    >
                      ×
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={query.trim().length < 2 || searchLoading}
                    title={pastedYtId ? "Play pasted URL" : "Search YouTube"}
                    aria-label={pastedYtId ? "Play pasted URL" : "Search YouTube"}
                    className="absolute right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[#71717a] transition-colors hover:bg-black/[0.08] hover:text-[#111115] disabled:opacity-35 dark:hover:bg-white/[0.15] dark:hover:text-white"
                  >
                    {searchLoading ? (
                      <span className="h-2.5 w-2.5 animate-spin rounded-full border border-current border-t-transparent" />
                    ) : (
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8h10" />
                        <path d="M9 4l4 4-4 4" />
                      </svg>
                    )}
                  </button>
                </form>
              </div>

              {/* Embed-blocked honest fallback banner */}
              {isCurrentBlocked && currentTrack && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-amber-500/30 bg-amber-500/10 p-3.5 text-[12px]">
                  <div className="min-w-0">
                    <p className="font-semibold text-amber-600 dark:text-amber-300">
                      Embedding is restricted for &ldquo;{currentTrack.title}
                      &rdquo;
                    </p>
                    <p className="text-[11px] text-[#52525b] dark:text-[#d4d4d8]">
                      Open directly on YouTube Music or skip to the next track.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {currentTrack.youtubeId && (
                      <>
                        <a
                          href={`https://music.youtube.com/watch?v=${currentTrack.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                          style={{ backgroundColor: ACCENT }}
                        >
                          YouTube Music ↗
                        </a>
                        <a
                          href={`https://www.youtube.com/watch?v=${currentTrack.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-black/15 px-3 py-1 text-[11px] font-medium dark:border-white/20"
                        >
                          YouTube ↗
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={nextTrack}
                      className="rounded-full border border-black/15 px-3 py-1 text-[11px] font-medium dark:border-white/20"
                    >
                      Next
                    </button>
                    <FluentToggle
                      checked={autoSkipBlocked}
                      onChange={setAutoSkipBlocked}
                      label="Auto-skip restricted tracks"
                    />
                  </div>
                </div>
              )}

              {/* Full-Width Hero Now Playing Banner — ambient gradient fills 100% of card; YT.Player sits flush right in Audio Focus & full width in Show Video */}
              {currentTrack ? (
                <div
                  className={`relative mb-4 w-full overflow-hidden rounded-[12px] border border-black/[0.08] bg-white/75 p-5 shadow-[0_6px_22px_rgba(0,0,0,0.08)] backdrop-blur-md transition-[background-color,border-color] dark:border-white/[0.09] dark:bg-[#17171c]/90 dark:shadow-[0_10px_28px_rgba(0,0,0,0.34)] ${
                    showVideo && currentTrack.sourceType === "youtube"
                      ? "flex flex-col gap-3"
                      : "flex min-h-[156px] w-full flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  }`}
                >
                  {/* Full-width ambient playing gradient (artwork blur + dual category-tinted radial glows) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
                  >
                    {currentTrack.artworkUrl && (
                      <div
                        style={{
                          backgroundImage: `url(${currentTrack.artworkUrl})`,
                        }}
                        className="absolute inset-0 scale-125 bg-cover bg-center opacity-[0.14] blur-3xl dark:opacity-[0.22]"
                      />
                    )}
                    <div
                      style={{
                        backgroundImage: `radial-gradient(55% 110% at 12% 50%, ${
                          CATEGORY_GLOW[currentTrack.category] ??
                          CATEGORY_GLOW.Bengali
                        } 0%, transparent 72%), radial-gradient(50% 110% at 88% 50%, rgba(255, 78, 69, 0.14) 0%, transparent 72%)`,
                      }}
                      className="absolute inset-0 h-full w-full"
                    />
                  </div>

                  {!(showVideo && currentTrack.sourceType === "youtube") && (
                    <div className="relative z-10 flex min-w-0 flex-1 items-center gap-5">
                      <TrackThumb
                        src={currentTrack.artworkUrl}
                        alt={currentTrack.title}
                        className="h-24 w-24 shrink-0 rounded-[8px] shadow-[0_10px_24px_rgba(0,0,0,0.38)]"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#52525b] dark:text-[#b4b4bc]">
                          <EqualizerBars playing={isPlaying} />
                          <span>
                            {isPlaying ? "Now playing" : "Paused"} ·{" "}
                            {currentTrack.category}
                          </span>
                        </div>
                        <h2 className="truncate text-[19px] font-bold leading-snug tracking-tight sm:text-[21px]">
                          {currentTrack.title}
                        </h2>
                        <p className="truncate text-[13px] leading-snug text-[#52525b] dark:text-[#a1a1aa]">
                          {currentTrack.artist}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handlePlayAll}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#111115] px-4 py-1.5 text-[12px] font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95 dark:bg-white dark:text-[#111115]"
                          >
                            <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current">
                              <path d="M4.5 2.8v10.4l8.5-5.2z" />
                            </svg>
                            <span>Play all</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleShufflePlay}
                            className="rounded-full border border-black/[0.12] bg-black/[0.04] px-3.5 py-1.5 text-[12px] font-medium transition-colors hover:bg-black/[0.09] dark:border-white/[0.14] dark:bg-white/[0.08] dark:hover:bg-white/[0.15]"
                          >
                            Shuffle
                          </button>
                          {currentTrack.sourceType === "youtube" && (
                            <button
                              type="button"
                              onClick={() => setShowVideo((v) => !v)}
                              className="rounded-full border border-black/[0.12] bg-black/[0.04] px-3.5 py-1.5 text-[12px] font-medium transition-colors hover:bg-black/[0.09] dark:border-white/[0.14] dark:bg-white/[0.08] dark:hover:bg-white/[0.15]"
                            >
                              Show Video
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentTrack.sourceType === "youtube" && (
                    <div
                      className={
                        showVideo
                          ? "relative z-10 flex w-full min-w-0 flex-col gap-2.5"
                          : "relative z-10 ml-auto flex shrink-0 flex-col sm:w-[268px]"
                      }
                    >
                      {showVideo && (
                        <div className="flex items-center justify-between gap-2 pb-0.5">
                          <div className="min-w-0">
                            <p className="truncate text-[15px] font-semibold leading-snug">
                              {currentTrack.title}
                            </p>
                            <p className="truncate text-[12px] text-[#52525b] dark:text-[#a1a1aa]">
                              {currentTrack.artist} · {currentTrack.category}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowVideo(false)}
                            className="shrink-0 rounded-full border border-black/[0.12] bg-black/[0.04] px-3.5 py-1 text-[11.5px] font-medium hover:bg-black/[0.09] dark:border-white/[0.14] dark:bg-white/[0.08] dark:hover:bg-white/[0.16]"
                          >
                            Audio Focus
                          </button>
                        </div>
                      )}
                      <div
                        className={
                          showVideo
                            ? "aspect-video w-full max-w-full overflow-hidden rounded-[10px] border border-white/[0.12] bg-black shadow-lg"
                            : "aspect-video w-full overflow-hidden rounded-[10px] border border-black/[0.1] bg-black shadow-md dark:border-white/[0.12]"
                        }
                      >
                        <div ref={ytMountRef} className="h-full w-full" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-black/[0.07] bg-white/60 p-5 dark:border-white/[0.07] dark:bg-white/[0.035]">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717a]">
                      Curated playlist · {allTracks.length} tracks
                    </p>
                    <h2 className="mt-1 text-[20px] font-bold tracking-tight">
                      Pick a song to start listening
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#52525b] dark:text-[#a1a1aa]">
                      Bengali, Hindi, English, Focus — or drop local audio files
                      right into this window.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePlayAll}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#111115] px-4 py-2 text-[12.5px] font-semibold text-white hover:scale-[1.02] dark:bg-white dark:text-[#111115]"
                    >
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
                        <path d="M4.5 2.8v10.4l8.5-5.2z" />
                      </svg>
                      <span>Play all</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShufflePlay}
                      className="rounded-full border border-black/[0.12] bg-black/[0.04] px-4 py-2 text-[12.5px] font-medium hover:bg-black/[0.09] dark:border-white/[0.12] dark:bg-white/[0.07] dark:hover:bg-white/[0.14]"
                    >
                      Shuffle
                    </button>
                  </div>
                </div>
              )}

              {/* Direct Pasted YouTube URL Quick Card */}
              {pastedYtId && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/[0.08] bg-white/80 p-3 dark:border-white/[0.1] dark:bg-white/[0.05]">
                  <div className="flex min-w-0 items-center gap-3">
                    <TrackThumb
                      src={ytThumb(pastedYtId)}
                      alt="Pasted YouTube track"
                      className="h-11 w-11"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold">
                        YouTube link detected ({pastedYtId})
                      </p>
                      <p className="text-[11px] text-[#71717a] dark:text-[#a1a1aa]">
                        Play immediately or save to your library
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        playTransientTrack({
                          id: `search-${pastedYtId}`,
                          title: `YouTube Track (${pastedYtId})`,
                          artist: "Direct link",
                          category: "English",
                          durationLabel: "—",
                          sourceType: "youtube",
                          youtubeId: pastedYtId,
                          artworkUrl: ytThumb(pastedYtId),
                        })
                      }
                      className="rounded-full bg-[#111115] px-3.5 py-1.5 text-[12px] font-semibold text-white dark:bg-white dark:text-[#111115]"
                    >
                      Play this track
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddUrl(query.trim());
                        setShowAddModal(true);
                      }}
                      className="rounded-full border border-black/[0.12] px-3 py-1.5 text-[12px] font-medium dark:border-white/[0.14]"
                    >
                      + Save to library
                    </button>
                  </div>
                </div>
              )}

              {/* Live YouTube Search Results / Graceful Unconfigured Fallback */}
              {view === "search" && (searchLoading || searchResp) && (
                <section className="mb-6">
                  <h3 className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-[#71717a]">
                    YouTube Search Results
                  </h3>

                  {searchLoading ? (
                    <p className="py-4 text-[12.5px] text-[#71717a]">
                      Searching YouTube for &ldquo;{lastSearchedQuery}&rdquo;...
                    </p>
                  ) : searchResp?.source === "youtube" ? (
                    searchResp.results.length === 0 ? (
                      <p className="py-4 text-[12.5px] text-[#71717a]">
                        No embeddable music videos found for &ldquo;
                        {lastSearchedQuery}&rdquo;.
                      </p>
                    ) : (
                      <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                        {searchResp.results.map((track) => {
                          const alreadySaved = allTracks.some(
                            (t) => t.youtubeId === track.youtubeId
                          );
                          return (
                            <div
                              key={track.id}
                              onClick={() => playTransientTrack(track)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") playTransientTrack(track);
                              }}
                              className="group flex cursor-pointer items-center gap-3 rounded-[6px] px-2.5 py-2 transition-colors hover:bg-black/[0.045] dark:hover:bg-white/[0.06]"
                            >
                              <TrackThumb
                                src={track.artworkUrl}
                                alt={track.title}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-medium">
                                  {track.title}
                                </p>
                                <p className="truncate text-[11.5px] text-[#71717a] dark:text-[#a1a1aa]">
                                  {track.artist}
                                </p>
                              </div>
                              <span className="w-12 shrink-0 text-right font-sans text-[11.5px] tabular-nums text-[#71717a]">
                                {track.durationLabel}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  saveSearchTrack(track);
                                }}
                                disabled={alreadySaved}
                                className="shrink-0 rounded-full border border-black/[0.12] px-2.5 py-1 text-[11px] font-medium hover:bg-black/[0.08] disabled:opacity-45 dark:border-white/[0.15] dark:hover:bg-white/[0.12]"
                              >
                                {alreadySaved ? "Saved" : "+ Save"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )
                  ) : (
                    <div className="rounded-[10px] border border-black/[0.07] bg-white/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.04]">
                      <p className="text-[13px] font-medium">
                        {searchResp?.source === "unconfigured"
                          ? "Live in-app YouTube search isn't configured yet"
                          : searchResp?.message ?? "YouTube search unavailable"}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#71717a] dark:text-[#a1a1aa]">
                        You can search directly on YouTube Music, paste any
                        YouTube URL above to play instantly, or set{" "}
                        <code className="font-mono">YOUTUBE_API_KEY</code> in{" "}
                        <code className="font-mono">.env.local</code> / Vercel
                        env vars to enable live results here.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href={`https://music.youtube.com/search?q=${encodeURIComponent(
                            lastSearchedQuery || query
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-[#111115] px-3.5 py-1.5 text-[11.5px] font-semibold text-white dark:bg-white dark:text-[#111115]"
                        >
                          Search on YouTube Music ↗
                        </a>
                        <a
                          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                            lastSearchedQuery || query
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-black/[0.12] px-3.5 py-1.5 text-[11.5px] font-medium dark:border-white/[0.15]"
                        >
                          Search on YouTube ↗
                        </a>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Clean Flat Track Table — sticky 40px header, 54px rows, zero horizontal overflow */}
              <div className="w-full min-w-0 pb-3">
                <div className="sticky top-0 z-10 grid h-10 w-full grid-cols-[36px_minmax(0,1fr)_64px] items-center gap-3 border-b border-black/[0.08] bg-[#f6f6f8]/90 px-4 text-[11px] font-medium uppercase tracking-wider text-[#71717a] backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0f0f12]/90 md:grid-cols-[36px_minmax(0,1.6fr)_minmax(0,1fr)_64px] lg:grid-cols-[36px_minmax(0,1.6fr)_minmax(0,1fr)_96px_64px]">
                  <span className="text-center">#</span>
                  <span>Title</span>
                  <span className="hidden md:block">Artist</span>
                  <span className="hidden lg:block">Category</span>
                  <span className="text-right">Time</span>
                </div>

                <div className="flex flex-col gap-0.5 pt-1">
                  {filteredTracks.map((track, idx) => {
                    const active = currentTrack?.id === track.id;
                    const blocked = embedBlockedIds.includes(track.id);
                    return (
                      <div
                        key={track.id}
                        onClick={() => playTrack(track.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            playTrack(track.id);
                          }
                        }}
                        className={`group relative grid min-h-[54px] w-full cursor-pointer grid-cols-[36px_minmax(0,1fr)_64px] items-center gap-3 rounded-[6px] px-4 py-2 text-[13px] transition-colors md:grid-cols-[36px_minmax(0,1.6fr)_minmax(0,1fr)_64px] lg:grid-cols-[36px_minmax(0,1.6fr)_minmax(0,1fr)_96px_64px] ${
                          active
                            ? "bg-black/[0.07] dark:bg-white/[0.08]"
                            : "hover:bg-black/[0.045] dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="flex items-center justify-center font-sans text-[12px] tabular-nums text-[#71717a]">
                          {active && isPlaying ? (
                            <EqualizerBars playing />
                          ) : (
                            idx + 1
                          )}
                        </span>

                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative shrink-0">
                            <TrackThumb
                              src={track.artworkUrl}
                              alt={track.title}
                              className="h-[34px] w-[60px] rounded-[4px]"
                            />
                            <span className="absolute inset-0 flex items-center justify-center rounded-[4px] bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
                              <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current">
                                {active && isPlaying ? (
                                  <>
                                    <rect x="4" y="3" width="2.8" height="10" rx="0.6" />
                                    <rect x="9.2" y="3" width="2.8" height="10" rx="0.6" />
                                  </>
                                ) : (
                                  <path d="M5 3v10l8-5z" />
                                )}
                              </svg>
                            </span>
                          </div>

                          <div className="min-w-0">
                            <p
                              className="truncate font-medium leading-snug"
                              style={active ? { color: ACCENT } : undefined}
                            >
                              {track.title}
                            </p>
                            <p className="truncate text-[11.5px] leading-snug text-[#71717a] dark:text-[#a1a1aa] md:hidden">
                              {track.artist}
                              {blocked ? " · Restricted" : ""}
                            </p>
                          </div>
                        </div>

                        <span className="hidden min-w-0 truncate text-[12.5px] text-[#71717a] dark:text-[#a1a1aa] md:block">
                          {track.artist}
                          {blocked ? " · Restricted" : ""}
                        </span>

                        <span className="hidden min-w-0 truncate text-[12px] text-[#71717a] dark:text-[#a1a1aa] lg:block">
                          {track.category}
                        </span>

                        <div className="relative flex items-center justify-end">
                          <span className="font-sans text-[12px] tabular-nums text-[#71717a] transition-opacity group-hover:opacity-0 dark:text-[#a1a1aa]">
                            {track.durationLabel}
                          </span>

                          {/* Hover actions overlay inside the fixed right column so scroll width never grows */}
                          <div className="absolute right-0 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                            {track.youtubeId && (
                              <a
                                href={`https://music.youtube.com/watch?v=${track.youtubeId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                title="Open in YouTube Music"
                                aria-label={`Open ${track.title} in YouTube Music`}
                                className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[11px] text-[#52525b] hover:bg-black/[0.09] hover:text-[#111115] dark:text-[#d4d4d8] dark:hover:bg-white/[0.14] dark:hover:text-white"
                              >
                                ↗
                              </a>
                            )}
                            {isCustomTrack(track.id) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeCustomTrack(track.id);
                                }}
                                aria-label={`Remove ${track.title}`}
                                className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[13px] text-[#52525b] hover:bg-[#c42b1c] hover:text-white dark:text-[#d4d4d8]"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredTracks.length === 0 && (
                    <p className="py-10 text-center text-[12.5px] text-[#71717a]">
                      No local tracks match &ldquo;{query}&rdquo;. Press Enter
                      to search YouTube.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Bottom Transport Bar (h-[80px]) — true 3-column grid so controls sit dead center */}
      <div className="relative z-20 flex h-[80px] shrink-0 flex-col overflow-visible border-t border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#18181d]">
        {/* Edge-to-edge top scrub bar — fully visible unclipped thumb centered over top border */}
        <div className="absolute -top-[12px] left-0 right-0 z-30 w-full">
          <FluentSlider
            value={Math.min(elapsed, safeDuration)}
            min={0}
            max={safeDuration}
            step={0.5}
            wheelStep={5}
            disabled={!currentTrack}
            accentColor={ACCENT}
            trackHeight={3}
            hoverTrackHeight={5}
            thumbSize={11}
            thumbVariant="accent"
            showTooltip
            formatTooltip={formatTime}
            ariaLabel="Track progress"
            onChangeStart={() => setIsSeeking(true)}
            onChange={(val) => setElapsed(val)}
            onChangeEnd={commitSeek}
          />
        </div>

        <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          {/* Column 1: Track Info (flush left) */}
          <button
            type="button"
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="flex w-full min-w-0 items-center gap-3 justify-self-start text-left md:pointer-events-none"
          >
            <TrackThumb
              src={currentTrack?.artworkUrl}
              alt={currentTrack?.title ?? "No track"}
              className="h-[46px] w-[46px] shrink-0 rounded-[6px]"
            />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold leading-snug">
                {currentTrack?.title ?? "Select a track"}
              </p>
              <p className="truncate text-[11.5px] leading-snug text-[#71717a] dark:text-[#a1a1aa]">
                {currentTrack
                  ? `${currentTrack.sourceType === "youtube" ? "YouTube" : "Local"} · ${currentTrack.artist}`
                  : "SayantanOS Music"}
              </p>
            </div>
          </button>

          {/* Column 2: Playback Controls (mathematically dead center) */}
          <div className="flex items-center justify-center gap-3 justify-self-center">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Shuffle"
              title="Shuffle"
              className={`relative hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08] sm:flex ${
                shuffle ? "" : "text-[#71717a]/80 dark:text-[#71717a]"
              }`}
              style={shuffle ? { color: ACCENT } : undefined}
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3h3v3" />
                <path d="M3 15 17 3" />
                <path d="M14 17h3v-3" />
                <path d="M3 5l4 3.5" />
                <path d="M11 11.5 17 17" />
              </svg>
              {shuffle && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full"
                  style={{ backgroundColor: ACCENT }}
                />
              )}
            </button>

            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              title="Previous"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current">
                <rect x="3.5" y="4" width="2.2" height="12" rx="0.8" />
                <path d="M16 4.2v11.6L6.6 10z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111115] text-white shadow-md transition-transform hover:scale-105 active:scale-95 dark:bg-white dark:text-[#111115]"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current">
                {isPlaying ? (
                  <>
                    <rect x="5.5" y="4" width="3.2" height="12" rx="1" />
                    <rect x="11.3" y="4" width="3.2" height="12" rx="1" />
                  </>
                ) : (
                  <path d="M6 3.8v12.4l10-6.2z" />
                )}
              </svg>
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              title="Next"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current">
                <path d="M4 4.2v11.6L13.4 10z" />
                <rect x="14.3" y="4" width="2.2" height="12" rx="0.8" />
              </svg>
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat: ${repeatMode}`}
              title={`Repeat: ${repeatMode}`}
              className={`relative hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08] sm:flex ${
                repeatMode !== "off"
                  ? ""
                  : "text-[#71717a]/80 dark:text-[#71717a]"
              }`}
              style={repeatMode !== "off" ? { color: ACCENT } : undefined}
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 3l2.5 2.5L14 8" />
                <path d="M3.5 9V7.5a2 2 0 0 1 2-2h11" />
                <path d="M6 17l-2.5-2.5L6 12" />
                <path d="M16.5 11v1.5a2 2 0 0 1-2 2h-11" />
              </svg>
              {repeatMode === "one" && (
                <span className="absolute right-0.5 top-0.5 font-sans text-[8px] font-bold">
                  1
                </span>
              )}
              {repeatMode !== "off" && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full"
                  style={{ backgroundColor: ACCENT }}
                />
              )}
            </button>
          </div>

          {/* Column 3: Timestamp, Video Toggle, Queue, Volume (flush right) */}
          <div className="hidden items-center justify-end gap-3 justify-self-end md:flex">
            <span className="whitespace-nowrap font-sans text-[11.5px] tabular-nums text-[#71717a] dark:text-[#a1a1aa]">
              {formatTime(elapsed)} /{" "}
              {duration > 0
                ? formatTime(duration)
                : currentTrack?.durationLabel ?? "0:00"}
            </span>

            {currentTrack?.sourceType === "youtube" && (
              <button
                type="button"
                onClick={() => setShowVideo((v) => !v)}
                title={showVideo ? "Audio Focus" : "Show Video"}
                aria-label={showVideo ? "Audio Focus" : "Show Video"}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08] ${
                  showVideo ? "" : "text-[#71717a] dark:text-[#a1a1aa]"
                }`}
                style={showVideo ? { color: ACCENT } : undefined}
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinejoin="round">
                  <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
                  <path d="M8.5 7.7v4.6l4-2.3z" fill="currentColor" stroke="none" />
                </svg>
              </button>
            )}

            <button
              type="button"
              onClick={() => setView((v) => (v === "queue" ? "home" : "queue"))}
              title="Queue"
              aria-label="Queue"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08] ${
                view === "queue" ? "" : "text-[#71717a] dark:text-[#a1a1aa]"
              }`}
              style={view === "queue" ? { color: ACCENT } : undefined}
            >
              <NavIcon id="queue" />
            </button>

            <div
              onWheel={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleVolumeWheel(e.deltaY);
              }}
              className="flex items-center gap-1.5 pl-1"
            >
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#52525b] transition-colors hover:bg-black/[0.06] dark:text-[#d4d4d8] dark:hover:bg-white/[0.08]"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8H6.5L10.5 4.5v11L6.5 12H3.5z" />
                  {isMuted || volume === 0 ? (
                    <path d="M13.5 7.5 17 12.5M17 7.5l-3.5 5" />
                  ) : (
                    <>
                      <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5" />
                      {volume > 50 && (
                        <path d="M15.8 5.2a6.5 6.5 0 0 1 0 9.6" />
                      )}
                    </>
                  )}
                </svg>
              </button>
              <div className="w-24">
                <FluentSlider
                  value={isMuted ? 0 : volume}
                  min={0}
                  max={100}
                  step={1}
                  wheelStep={5}
                  thumbSize={12}
                  thumbVariant="solid"
                  accentColor={ACCENT}
                  ariaLabel="Volume"
                  showTooltip
                  formatTooltip={(v) => `${Math.round(v)}%`}
                  onChange={(val) => setVolume(val)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add YouTube URL Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddYouTubeTrack}
            onClick={(e) => e.stopPropagation()}
            className="win11-flyout w-full max-w-sm space-y-3 rounded-[12px] p-5"
          >
            <h2 className="text-[15px] font-semibold">Add YouTube URL</h2>
            {addError && <p className="text-[11.5px] text-[#f87171]">{addError}</p>}
            <input
              type="text"
              value={addUrl}
              onChange={(e) => setAddUrl(e.target.value)}
              placeholder="https://music.youtube.com/watch?v=..."
              className="fluent-input w-full rounded-[6px] px-3 py-2 text-[12px]"
            />
            <input
              type="text"
              value={addTitle}
              onChange={(e) => setAddTitle(e.target.value)}
              placeholder="Track title (optional)"
              className="fluent-input w-full rounded-[6px] px-3 py-2 text-[12px]"
            />
            <input
              type="text"
              value={addArtist}
              onChange={(e) => setAddArtist(e.target.value)}
              placeholder="Artist (optional)"
              className="fluent-input w-full rounded-[6px] px-3 py-2 text-[12px]"
            />
            <FluentSelect<MusicCategory>
              value={addCategory}
              onChange={setAddCategory}
              ariaLabel="Track category"
              options={[
                { value: "Bengali", label: "Bengali" },
                { value: "Hindi", label: "Hindi" },
                { value: "English", label: "English" },
                { value: "Focus", label: "Focus" },
              ]}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full border border-black/[0.12] px-3.5 py-1.5 text-[12px] dark:border-white/[0.15]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#111115] px-4 py-1.5 text-[12px] font-semibold text-white dark:bg-white dark:text-[#111115]"
              >
                Add &amp; Play
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Now Playing Expanded Sheet (syncs to single engine, no duplicate iframe) */}
      {mobileSheetOpen && currentTrack && (
        <div className="fixed inset-0 z-[75] flex flex-col justify-between bg-[#f6f6f8] p-6 dark:bg-[#0f0f12] md:hidden">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(false)}
            className="self-start rounded-full border border-black/[0.12] px-3 py-1 text-[12px] dark:border-white/[0.15]"
          >
            ↓ Close
          </button>

          <div className="flex flex-col items-center gap-4 text-center">
            <TrackThumb
              src={currentTrack.artworkUrl}
              alt={currentTrack.title}
              className="h-52 w-52 rounded-[14px] shadow-2xl"
            />
            <div className="max-w-xs">
              <p className="truncate text-[18px] font-bold">
                {currentTrack.title}
              </p>
              <p className="truncate text-[13px] text-[#71717a] dark:text-[#a1a1aa]">
                {currentTrack.artist}
              </p>
            </div>

            <div className="w-full max-w-xs space-y-1">
              <FluentSlider
                value={Math.min(elapsed, safeDuration)}
                min={0}
                max={safeDuration}
                step={0.5}
                wheelStep={5}
                accentColor={ACCENT}
                ariaLabel="Mobile track progress"
                onChangeStart={() => setIsSeeking(true)}
                onChange={(val) => setElapsed(val)}
                onChangeEnd={commitSeek}
              />
              <div className="flex justify-between font-sans text-[11px] tabular-nums text-[#71717a]">
                <span>{formatTime(elapsed)}</span>
                <span>
                  {duration > 0
                    ? formatTime(duration)
                    : currentTrack.durationLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 pb-8">
            <button type="button" onClick={prevTrack} className="text-xl">
              ⏮
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#111115] text-lg text-white dark:bg-white dark:text-[#111115]"
            >
              {isPlaying ? "❚❚" : "▶"}
            </button>
            <button type="button" onClick={nextTrack} className="text-xl">
              ⏭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
