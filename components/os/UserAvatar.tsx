"use client";

import { useState } from "react";
import { PORTFOLIO_PROFILE } from "@/lib/portfolioData";

interface UserAvatarProps {
  size?: number;
  className?: string;
}

export function UserAvatar({ size = 32, className = "" }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizeStyle = { width: `${size}px`, height: `${size}px` };

  if (failed) {
    return (
      <span
        style={sizeStyle}
        aria-label={PORTFOLIO_PROFILE.name}
        className={`flex shrink-0 select-none items-center justify-center rounded-full bg-gradient-to-br from-[#60cdff] to-[#0078d4] text-[11px] font-semibold text-white ring-1 ring-[var(--os-border-window)] ${className}`}
      >
        SP
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={PORTFOLIO_PROFILE.profilePhoto}
      alt={PORTFOLIO_PROFILE.name}
      style={sizeStyle}
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full object-cover object-top ring-1 ring-[var(--os-border-window)] ${className}`}
    />
  );
}
