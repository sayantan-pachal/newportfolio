"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
} from "react";

export interface FluentSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  wheelStep?: number;
  disabled?: boolean;
  accentColor?: string;
  ariaLabel: string;
  formatTooltip?: (val: number) => string;
  showTooltip?: boolean;
  showThumbOnHover?: boolean;
  trackHeight?: number;
  hoverTrackHeight?: number;
  thumbSize?: number;
  thumbVariant?: "solid" | "accent" | "ring" | "windows11";
  className?: string;
  onChangeStart?: () => void;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Rock-solid WinUI 3 / YouTube Music range slider:
 * - Generous 24px hit area with native <input type="range"> on top for click, drag & keyboard accessibility
 * - Stops propagation on pointer/mouse/touch start so OS window dragging never hijacks input
 * - Buffers draft value while dragging so external polling (e.g. YouTube getCurrentTime) never snaps thumb back
 * - Non-passive wheel listener so hovering & scrolling adjusts smoothly without scrolling parent panes
 */
export function FluentSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  wheelStep = 5,
  disabled = false,
  accentColor = "var(--os-accent)",
  ariaLabel,
  formatTooltip,
  showTooltip = false,
  showThumbOnHover = false,
  trackHeight = 4,
  hoverTrackHeight,
  thumbSize = 12,
  thumbVariant = "solid",
  className = "",
  onChangeStart,
  onChange,
  onChangeEnd,
}: FluentSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [draft, setDraft] = useState(value);

  const safeMax = max > min ? max : min + 1;
  const displayed = dragging ? draft : clamp(value, min, safeMax);
  const pct = clamp(((displayed - min) / (safeMax - min)) * 100, 0, 100);

  // Refs so native non-passive wheel listener always sees fresh values without re-attaching
  const latestRef = useRef({
    value: displayed,
    min,
    max: safeMax,
    wheelStep,
    disabled,
    onChange,
    onChangeEnd,
  });
  useEffect(() => {
    latestRef.current = {
      value: displayed,
      min,
      max: safeMax,
      wheelStep,
      disabled,
      onChange,
      onChangeEnd,
    };
  }, [displayed, min, safeMax, wheelStep, disabled, onChange, onChangeEnd]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: globalThis.WheelEvent) => {
      const cur = latestRef.current;
      if (cur.disabled || cur.wheelStep <= 0) return;
      e.preventDefault();
      e.stopPropagation();
      const dir = e.deltaY < 0 ? 1 : -1;
      const next = clamp(cur.value + dir * cur.wheelStep, cur.min, cur.max);
      cur.onChange(next);
      cur.onChangeEnd?.(next);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  const stopBubble = (
    e:
      | PointerEvent<HTMLElement>
      | MouseEvent<HTMLElement>
      | TouchEvent<HTMLElement>
  ) => {
    e.stopPropagation();
  };

  const handlePointerDown = (e: PointerEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (disabled) return;
    setDraft(clamp(value, min, safeMax));
    setDragging(true);
    onChangeStart?.();
  };

  const commitEnd = (nextVal: number) => {
    if (!dragging) return;
    setDragging(false);
    onChangeEnd?.(nextVal);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = clamp(Number(e.target.value), min, safeMax);
    setDraft(next);
    onChange(next);
  };

  const handleKeyUp = (e: KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      onChangeEnd?.(clamp(Number(e.currentTarget.value), min, safeMax));
    }
  };

  const tooltipVisible = showTooltip && !disabled && (hovering || dragging);
  const tooltipText = formatTooltip
    ? formatTooltip(displayed)
    : `${Math.round(displayed)}`;

  const resolvedTrackHeight =
    hoverTrackHeight && (hovering || dragging) ? hoverTrackHeight : trackHeight;

  const thumbBg =
    thumbVariant === "solid"
      ? undefined
      : accentColor;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onPointerDown={stopBubble}
      onMouseDown={stopBubble}
      onTouchStart={stopBubble}
      className={`group relative flex h-6 w-full touch-none select-none items-center ${
        disabled ? "cursor-default opacity-45" : "cursor-pointer"
      } ${className}`}
    >
      {/* Visual Track */}
      <span
        aria-hidden="true"
        style={{ height: `${resolvedTrackHeight}px` }}
        className="pointer-events-none relative w-full overflow-hidden rounded-full bg-black/[0.16] transition-[height] duration-100 dark:bg-white/[0.20]"
      >
        <span
          style={{
            width: `${pct}%`,
            backgroundColor: accentColor,
          }}
          className="block h-full rounded-full"
        />
      </span>

      {/* Visual Thumb */}
      {thumbVariant === "windows11" ? (
        <span
          aria-hidden="true"
          style={{ left: `${pct}%` }}
          className={`pointer-events-none absolute top-1/2 flex h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-white shadow-[0_1px_5px_rgba(0,0,0,0.4)] transition-transform duration-100 dark:border-white/20 dark:bg-[#3a3a3e] ${
            dragging ? "scale-105" : "scale-100"
          }`}
        >
          <span
            style={{ backgroundColor: accentColor }}
            className={`h-[10px] w-[10px] rounded-full transition-transform duration-100 ${
              dragging
                ? "scale-90"
                : hovering
                  ? "scale-115"
                  : "scale-100"
            }`}
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          style={{
            left: `${pct}%`,
            width: `${thumbSize}px`,
            height: `${thumbSize}px`,
            ...(thumbBg ? { backgroundColor: thumbBg } : {}),
          }}
          className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-[transform,opacity] duration-100 ${
            thumbVariant === "solid"
              ? "bg-[#111115] dark:bg-white"
              : thumbVariant === "ring"
                ? "border-2 border-white"
                : ""
          } ${
            showThumbOnHover
              ? dragging || hovering
                ? "scale-115 opacity-100"
                : "scale-90 opacity-0"
              : dragging
                ? "scale-120 opacity-100"
                : "scale-100 opacity-100 group-hover:scale-115"
          }`}
        />
      )}

      {/* Optional Floating Tooltip */}
      {tooltipVisible && (
        <span
          aria-hidden="true"
          style={{ left: `${pct}%` }}
          className="pointer-events-none absolute -top-6 -translate-x-1/2 whitespace-nowrap rounded-[5px] border border-white/15 bg-[#18181d] px-1.5 py-0.5 font-sans text-[10.5px] font-medium tabular-nums text-white shadow-lg"
        >
          {tooltipText}
        </span>
      )}

      {/* Top Interactive Native Range Layer */}
      <input
        type="range"
        min={min}
        max={safeMax}
        step={step}
        disabled={disabled}
        value={displayed}
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerUp={(e) =>
          commitEnd(clamp(Number(e.currentTarget.value), min, safeMax))
        }
        onPointerCancel={(e) =>
          commitEnd(clamp(Number(e.currentTarget.value), min, safeMax))
        }
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        onChange={handleChange}
        onKeyUp={handleKeyUp}
        onBlur={(e) =>
          commitEnd(clamp(Number(e.currentTarget.value), min, safeMax))
        }
        className="absolute inset-0 z-10 m-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-default"
      />
    </div>
  );
}
