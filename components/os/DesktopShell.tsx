"use client";

import { useState } from "react";
import { Taskbar } from "./Taskbar";
import { AppIcon } from "./AppIcon";
import { WindowFrame } from "@/components/window/WindowFrame";
import { AppRenderer } from "@/components/apps/AppRenderer";
import { OS_APPS, PORTFOLIO_PROFILE, type AppId } from "@/lib/portfolioData";
import { useWindowManager } from "@/lib/windowStore";

function WindowsBloomBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Layered folded-petal dark Bloom silhouette */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-90"
      >
        <defs>
          <radialGradient id="bloom-petal-1" cx="42%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#00a2ed" stopOpacity="0.62" />
            <stop offset="48%" stopColor="#0067c0" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#060d1f" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bloom-petal-2" cx="62%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#60cdff" stopOpacity="0.48" />
            <stop offset="42%" stopColor="#1a45b0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#060d1f" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bloom-petal-3" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor="#3b1d75" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#1a45b0" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#060d1f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bloom-ribbons" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0067c0" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#00a2ed" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#60cdff" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <ellipse
          cx="620"
          cy="495"
          rx="420"
          ry="240"
          transform="rotate(-18 620 495)"
          fill="url(#bloom-petal-1)"
          className="win11-bloom-petal"
        />
        <ellipse
          cx="820"
          cy="430"
          rx="390"
          ry="230"
          transform="rotate(14 820 430)"
          fill="url(#bloom-petal-2)"
          className="win11-bloom-petal"
        />
        <ellipse
          cx="720"
          cy="560"
          rx="360"
          ry="210"
          fill="url(#bloom-petal-3)"
          className="win11-bloom-petal"
        />

        {/* Crisp luminous center folded ribbon arcs */}
        <path
          d="M420 560 C540 310, 770 290, 960 440 C830 410, 650 430, 520 620 Z"
          fill="url(#bloom-ribbons)"
          opacity="0.42"
        />
        <path
          d="M470 595 C610 420, 810 420, 1020 545 C840 535, 680 560, 540 650 Z"
          fill="#1a45b0"
          opacity="0.38"
        />
        <path
          d="M640 300 C730 390, 790 500, 760 660 C845 550, 865 415, 760 280 Z"
          fill="#00a2ed"
          opacity="0.22"
        />
      </svg>

      {/* Soft vignette for edge depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, transparent 38%, rgba(4, 8, 18, 0.58) 100%)",
        }}
      />
    </div>
  );
}

export function DesktopShell() {
  const { isStartMenuOpen, openApp, closeStartMenu, goHome } =
    useWindowManager();
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);

  return (
    <div className="hidden h-full w-full flex-col md:flex">
      <main
        className="relative flex-1 overflow-hidden p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedIcon(null);
            if (isStartMenuOpen) closeStartMenu();
          }
        }}
      >
        {/* Authentic Windows 11 Dark Bloom wallpaper */}
        <WindowsBloomBackdrop />

        {/* Left-pinned Windows 11 Desktop Shortcut Icons */}
        <div
          className="relative z-10 inline-flex max-h-[calc(100dvh-80px)] flex-col flex-wrap content-start gap-2"
          aria-label="Desktop applications"
        >
          {OS_APPS.map((app) => {
            const isSelected = selectedIcon === app.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  setSelectedIcon(app.id);
                  openApp(app.id);
                }}
                className={`group flex w-[84px] flex-col items-center gap-1.5 rounded-[4px] border px-2 py-2.5 text-center transition-colors focus-visible:outline-none ${
                  isSelected
                    ? "border-white/[0.18] bg-white/[0.12]"
                    : "border-transparent hover:border-white/[0.12] hover:bg-white/[0.08]"
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.55)] transition-transform group-active:scale-95">
                  <AppIcon id={app.id} className="h-9 w-9" />
                </span>
                <span className="win11-icon-label text-[12px] font-normal leading-tight text-white">
                  {app.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle bottom-right watermark */}
        <div className="pointer-events-none absolute bottom-3 right-4 z-0 text-right text-[11px] leading-snug text-white/30">
          <p>{PORTFOLIO_PROFILE.name}</p>
          <p className="text-[10px] text-white/20">Portfolio OS</p>
        </div>

        {/* Floating App Windows */}
        {OS_APPS.map((app) => (
          <WindowFrame key={app.id} id={app.id}>
            <AppRenderer id={app.id} />
          </WindowFrame>
        ))}

        {/* Windows 11 Start Menu Popup */}
        {isStartMenuOpen && (
          <div
            role="dialog"
            aria-label="Start Menu"
            className="absolute bottom-3 left-1/2 z-[60] w-[460px] -translate-x-1/2 overflow-hidden rounded-[10px] border border-white/[0.12] bg-[rgba(28,32,42,0.86)] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-[28px]"
          >
            <div className="mb-4 flex items-center gap-2 rounded-full border border-white/[0.1] bg-[rgba(15,19,28,0.7)] px-3.5 py-2 text-xs text-white/60">
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 fill-none stroke-current"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="4.5" />
                <line x1="10.5" y1="10.5" x2="14" y2="14" />
              </svg>
              <span>Search apps, projects, and skills</span>
            </div>

            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-white/90">Pinned</span>
              <button
                type="button"
                onClick={goHome}
                className="rounded-[4px] border border-white/[0.1] bg-white/[0.06] px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/[0.12]"
              >
                Show desktop
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {OS_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-center gap-2 rounded-[6px] border border-transparent p-3 text-center transition-colors hover:border-white/[0.08] hover:bg-white/[0.08]"
                >
                  <AppIcon id={app.id} className="h-8 w-8" />
                  <span className="text-[11px] font-normal text-white/90">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-white/80">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#60cdff] to-[#0067c0] text-[10px] font-semibold text-white">
                  SP
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-medium text-white">
                    {PORTFOLIO_PROFILE.name}
                  </p>
                  <p className="text-[10px] text-white/50">
                    {PORTFOLIO_PROFILE.university}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-white/70">
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#60cdff]"
                >
                  GitHub ↗
                </a>
                <a
                  href={PORTFOLIO_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#60cdff]"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      <Taskbar />
    </div>
  );
}
