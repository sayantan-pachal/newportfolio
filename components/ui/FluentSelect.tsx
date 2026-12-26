"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

export interface FluentSelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface FluentSelectProps<T extends string = string> {
  value: T;
  options: FluentSelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
  size?: "sm" | "md";
}

interface MenuCoords {
  top: number;
  left: number;
  minWidth: number;
  openUpward: boolean;
}

export function FluentSelect<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  size = "md",
}: FluentSelectProps<T>) {
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [coords, setCoords] = useState<MenuCoords>({
    top: 0,
    left: 0,
    minWidth: 140,
    openUpward: false,
  });

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const selectedOption = options[selectedIndex];

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const estimatedHeight = Math.min(260, options.length * 34 + 12);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const minWidth = Math.max(rect.width, 136);
    const maxLeft = Math.max(8, window.innerWidth - minWidth - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    const top = openUpward ? Math.max(8, rect.top - estimatedHeight - 4) : rect.bottom + 4;

    setCoords({ top, left, minWidth, openUpward });
  }, [options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleReposition = () => updatePosition();
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open, updatePosition]);

  const toggleOpen = () => {
    if (!open) {
      setActiveIndex(selectedIndex);
    }
    setOpen((prev) => !prev);
  };

  const selectOption = (nextVal: T) => {
    onChange(nextVal);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex(selectedIndex);
        setOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const chosen = options[activeIndex];
      if (chosen) selectOption(chosen.value);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  const sizeClass =
    size === "sm" ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-[12px]";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={`fluent-btn-secondary inline-flex items-center justify-between gap-2.5 rounded-[4px] font-normal text-[var(--os-text-primary)] ${sizeClass} ${className}`}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <svg
          viewBox="0 0 12 12"
          className={`h-3 w-3 shrink-0 fill-none stroke-[var(--os-text-secondary)] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="2.5 4.25 6 7.75 9.5 4.25" />
        </svg>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              minWidth: `${coords.minWidth}px`,
              zIndex: 9999,
            }}
            className="win11-flyout max-h-[260px] overflow-auto rounded-[8px] border border-[var(--os-border-window)] p-1 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectOption(opt.value)}
                  className={`relative flex w-full items-center gap-2 rounded-[4px] py-1.5 pl-3 pr-3 text-left text-[12px] transition-colors ${
                    isSelected
                      ? "bg-[var(--os-hover-strong)] font-medium text-[var(--os-text-primary)]"
                      : isFocused
                        ? "bg-[var(--os-hover)] text-[var(--os-text-primary)]"
                        : "text-[var(--os-text-secondary)] hover:bg-[var(--os-hover)] hover:text-[var(--os-text-primary)]"
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1 top-1/2 h-3.5 w-[3px] -translate-y-1/2 rounded-full bg-[var(--os-accent)]"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
