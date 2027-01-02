"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  extractYouTubeId,
  ytThumb,
  type VideoCategory,
  type VideoItem,
} from "@/lib/mediaData";
import {
  useIsMediaShellActive,
  useMedia,
  type MediaShell,
} from "@/lib/mediaStore";
import { AppIcon } from "@/components/os/AppIcon";
import { FluentSelect } from "@/components/ui/FluentSelect";
import { FluentSlider } from "@/components/ui/FluentSlider";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const t = Math.floor(sec);
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function VideoPlayerApp({ shell }: { shell?: MediaShell }) {
  const isShellActive = useIsMediaShellActive(shell);
  const {
    allVideos,
    currentVideoId,
    isPlaying: isMusicPlaying,
    videoPauseNonce,
    setVideoPlaying,
    openVideo,
    addCustomVideo,
    removeCustomVideo,
  } = useMedia();

  const activeVideo =
    allVideos.find((v) => v.id === currentVideoId) ?? allVideos[0] ?? null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [showLibrary, setShowLibrary] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<"All" | VideoCategory>(
    "All"
  );
  const [showAddYt, setShowAddYt] = useState(false);
  const [ytInput, setYtInput] = useState("");
  const [ytTitle, setYtTitle] = useState("");
  const [ytError, setYtError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState("1");

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = Number(speed);
    }
  }, [speed]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = muted ? 0 : volume / 100;
    }
  }, [volume, muted]);

  // Pause local video when Music starts playing or hidden shell becomes inactive
  const prevPauseNonceRef = useRef(videoPauseNonce);
  useEffect(() => {
    const musicStarted = videoPauseNonce !== prevPauseNonceRef.current;
    prevPauseNonceRef.current = videoPauseNonce;
    if (
      (musicStarted || !isShellActive || isMusicPlaying) &&
      videoRef.current &&
      !videoRef.current.paused
    ) {
      videoRef.current.pause();
    }
  }, [isShellActive, isMusicPlaying, videoPauseNonce]);

  const addLocalVideoFile = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    const item: VideoItem = {
      id: `lvid-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      category: "Local",
      sourceType: "local",
      localUrl: objectUrl,
    };
    addCustomVideo(item);
    openVideo(item.id);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) addLocalVideoFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("video/")) {
      addLocalVideoFile(file);
    }
  };

  const handleAddYouTube = (e: FormEvent) => {
    e.preventDefault();
    setYtError(null);
    const id = extractYouTubeId(ytInput);
    if (!id) {
      setYtError("Paste a valid YouTube URL or 11-character video ID.");
      return;
    }
    const item: VideoItem = {
      id: `ytvid-${id}-${Date.now().toString(36)}`,
      title: ytTitle.trim() || `YouTube Video (${id})`,
      category: "Personal",
      sourceType: "youtube",
      youtubeId: id,
      thumbnailUrl: ytThumb(id),
    };
    addCustomVideo(item);
    openVideo(item.id);
    setYtInput("");
    setYtTitle("");
    setShowAddYt(false);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => undefined);
    } else {
      v.pause();
    }
  };

  const seekBy = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(0, v.currentTime + delta), v.duration || 0);
  };

  const togglePiP = async () => {
    const v = videoRef.current;
    if (!v || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await v.requestPictureInPicture();
      }
    } catch {
      // Ignore
    }
  };

  const toggleFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else {
      v.requestFullscreen?.().catch(() => undefined);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (activeVideo?.sourceType !== "local") return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === " " || e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekBy(-10);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekBy(10);
    } else if (e.key.toLowerCase() === "m") {
      setMuted((m) => !m);
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    }
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`relative flex h-full flex-col bg-transparent text-[var(--os-text-primary)] outline-none md:flex-row ${
        isDragging ? "ring-2 ring-inset ring-[var(--os-accent-ring)]" : ""
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/ogg,video/quicktime"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Main Player Surface */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {!showLibrary && (
          <button
            type="button"
            onClick={() => setShowLibrary(true)}
            aria-label="Show library"
            className="absolute right-3 top-3 z-20 rounded-[6px] border border-white/20 bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/85"
          >
            Show Library
          </button>
        )}
        {!activeVideo ? (
          /* Clean Empty Library State */
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <AppIcon id="video" className="mb-4 h-14 w-14" />
            <h1 className="text-[20px] font-semibold">
              No videos in your library yet
            </h1>
            <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-[var(--os-text-muted)]">
              Drag and drop an <code>.mp4</code> or <code>.webm</code> file right
              onto this window, open a local video, or paste a YouTube URL.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="fluent-btn-primary rounded-[6px] px-4 py-2 text-[12.5px] font-semibold"
              >
                Open local video file
              </button>
              <button
                type="button"
                onClick={() => setShowAddYt((v) => !v)}
                className="rounded-[6px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] px-4 py-2 text-[12.5px] font-medium hover:bg-[var(--settings-card-hover)]"
              >
                Add YouTube video URL
              </button>
            </div>

            {showAddYt && (
              <form
                onSubmit={handleAddYouTube}
                className="settings-card mt-5 w-full max-w-md space-y-2.5 rounded-[10px] p-4 text-left"
              >
                {ytError && (
                  <p className="text-[11.5px] text-[#f87171]">{ytError}</p>
                )}
                <input
                  type="text"
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="fluent-input w-full rounded-[6px] px-3 py-2 text-[12px]"
                />
                <input
                  type="text"
                  value={ytTitle}
                  onChange={(e) => setYtTitle(e.target.value)}
                  placeholder="Video title (optional)"
                  className="fluent-input w-full rounded-[6px] px-3 py-2 text-[12px]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddYt(false)}
                    className="rounded-[5px] px-3 py-1 text-[11.5px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="fluent-btn-primary rounded-[5px] px-3 py-1 text-[11.5px] font-semibold"
                  >
                    Add Video
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : activeVideo.sourceType === "youtube" && activeVideo.youtubeId ? (
          <div className="flex min-h-0 flex-1 flex-col bg-black">
            <div className="min-h-0 flex-1">
              {!isShellActive ? (
                <div className="flex h-full w-full items-center justify-center text-[12px] text-white/60">
                  Video active in other viewport
                </div>
              ) : isMusicPlaying ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
                  <p className="text-[13px] font-medium">
                    Paused while Music is playing
                  </p>
                  <button
                    type="button"
                    onClick={() => setVideoPlaying(true)}
                    className="rounded-full bg-[#6366f1] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#4f46e5]"
                  >
                    Pause Music &amp; Resume Video
                  </button>
                </div>
              ) : (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                  title={activeVideo.title}
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[var(--os-border-subtle)] bg-[var(--os-surface-titlebar)] px-4 py-2 text-[12px]">
              <span className="truncate font-medium">{activeVideo.title}</span>
              <a
                href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 font-medium text-[var(--os-accent-ring)] hover:underline"
              >
                Open on YouTube ↗
              </a>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col bg-black">
            <div className="relative flex min-h-0 flex-1 items-center justify-center">
              <video
                ref={videoRef}
                src={activeVideo.localUrl}
                poster={activeVideo.posterUrl}
                preload="metadata"
                onClick={togglePlay}
                onPlay={() => {
                  setIsPlaying(true);
                  setVideoPlaying(true);
                }}
                onPause={() => {
                  setIsPlaying(false);
                  setVideoPlaying(false);
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  setVideoPlaying(false);
                }}
                onTimeUpdate={(e) => {
                  if (!isSeeking) setElapsed(e.currentTarget.currentTime);
                }}
                onLoadedMetadata={(e) =>
                  setDuration(e.currentTarget.duration || 0)
                }
                className="max-h-full max-w-full"
              />
            </div>

            {/* Custom Fluent Overlay Controls */}
            <div className="space-y-2 border-t border-white/10 bg-[#18191e] px-4 py-2.5 text-white">
              <div className="flex items-center gap-2 text-[11px] tabular-nums">
                <span className="w-9 text-right">{formatTime(elapsed)}</span>
                <FluentSlider
                  value={Math.min(elapsed, Math.max(1, duration))}
                  min={0}
                  max={Math.max(1, duration)}
                  step={0.5}
                  wheelStep={5}
                  accentColor="#6366f1"
                  ariaLabel="Seek video"
                  showTooltip
                  formatTooltip={formatTime}
                  onChangeStart={() => setIsSeeking(true)}
                  onChange={(val) => setElapsed(val)}
                  onChangeEnd={(val) => {
                    setIsSeeking(false);
                    if (videoRef.current) {
                      videoRef.current.currentTime = val;
                    }
                  }}
                />
                <span className="w-9">{formatTime(duration)}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => seekBy(-10)}
                    className="rounded-[5px] px-2 py-1 text-[11px] hover:bg-white/10"
                  >
                    -10s
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6366f1] text-[12px] font-bold"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? "❚❚" : "▶"}
                  </button>
                  <button
                    type="button"
                    onClick={() => seekBy(10)}
                    className="rounded-[5px] px-2 py-1 text-[11px] hover:bg-white/10"
                  >
                    +10s
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="px-1 text-[12px]"
                  >
                    {muted || volume === 0 ? "🔇" : "🔊"}
                  </button>
                  <div className="hidden w-24 sm:block">
                    <FluentSlider
                      value={muted ? 0 : volume}
                      min={0}
                      max={100}
                      step={1}
                      wheelStep={5}
                      accentColor="#6366f1"
                      ariaLabel="Video volume"
                      showTooltip
                      formatTooltip={(v) => `${Math.round(v)}%`}
                      onChange={(v) => {
                        setVolume(v);
                        setMuted(v === 0);
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-[82px]">
                    <FluentSelect
                      value={speed}
                      onChange={setSpeed}
                      ariaLabel="Playback speed"
                      size="sm"
                      options={[
                        { value: "0.5", label: "0.5×" },
                        { value: "0.75", label: "0.75×" },
                        { value: "1", label: "1×" },
                        { value: "1.25", label: "1.25×" },
                        { value: "1.5", label: "1.5×" },
                        { value: "2", label: "2×" },
                      ]}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={togglePiP}
                    className="hidden rounded-[5px] border border-white/15 px-2 py-1 text-[11px] hover:bg-white/10 sm:inline"
                  >
                    PiP
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="rounded-[5px] border border-white/15 px-2 py-1 text-[11px] hover:bg-white/10"
                  >
                    Fullscreen
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Library Sidebar */}
      {showLibrary && (
        <aside className="flex w-full shrink-0 flex-col border-t border-[var(--os-border-subtle)] bg-[var(--os-surface-sidebar)] p-3 md:w-[240px] md:border-l md:border-t-0">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[12px] font-semibold">Library</span>
            <button
              type="button"
              onClick={() => setShowLibrary(false)}
              className="text-[11px] text-[var(--os-text-muted)] hover:underline"
            >
              Cinema
            </button>
          </div>
          <div className="mb-2.5 flex gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] py-1 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
            >
              + File
            </button>
            <button
              type="button"
              onClick={() => setShowAddYt((v) => !v)}
              className="flex-1 rounded-[5px] border border-[var(--settings-border-strong)] bg-[var(--settings-card)] py-1 text-[11px] font-medium hover:bg-[var(--settings-card-hover)]"
            >
              + YouTube
            </button>
          </div>
          <div className="mb-2 flex flex-wrap gap-1">
            {(
              [
                "All",
                "Music Videos",
                "Projects",
                "Demos",
                "Personal",
                "Local",
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  categoryFilter === cat
                    ? "bg-[var(--os-accent)] text-white"
                    : "bg-[var(--settings-card)] text-[var(--os-text-muted)] hover:text-[var(--os-text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex-1 space-y-1.5 overflow-y-auto [scrollbar-width:thin]">
            {allVideos
              .filter(
                (v) =>
                  categoryFilter === "All" || v.category === categoryFilter
              )
              .map((vid) => {
                const isCustom =
                  vid.id.startsWith("lvid-") || vid.id.startsWith("ytvid-");
                return (
                  <div
                    key={vid.id}
                    onClick={() => openVideo(vid.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") openVideo(vid.id);
                    }}
                    className={`flex cursor-pointer items-center gap-2 rounded-[6px] p-1.5 text-[11.5px] transition-colors ${
                      activeVideo?.id === vid.id
                        ? "bg-[var(--settings-nav-active)] font-medium"
                        : "hover:bg-[var(--settings-nav-hover)]"
                    }`}
                  >
                    {vid.posterUrl || vid.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={vid.posterUrl ?? vid.thumbnailUrl}
                        alt=""
                        loading="lazy"
                        className="h-8 w-12 shrink-0 rounded-[4px] object-cover"
                      />
                    ) : (
                      <AppIcon id="video" className="h-7 w-7 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{vid.title}</p>
                      <p className="truncate font-sans text-[10px] tabular-nums text-[var(--os-text-muted)]">
                        {[vid.durationLabel, vid.fileSizeLabel]
                          .filter(Boolean)
                          .join(" · ") || vid.category}
                      </p>
                    </div>
                    {isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCustomVideo(vid.id);
                        }}
                        aria-label={`Remove ${vid.title}`}
                        className="shrink-0 px-1 text-[var(--os-text-muted)] hover:text-[#f87171]"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            {allVideos.filter(
              (v) => categoryFilter === "All" || v.category === categoryFilter
            ).length === 0 && (
              <p className="py-4 text-center text-[11px] text-[var(--os-text-muted)]">
                No videos in this category
              </p>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
