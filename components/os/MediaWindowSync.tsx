"use client";

import { useEffect, useRef } from "react";
import { useMedia } from "@/lib/mediaStore";
import { useWindowManager } from "@/lib/windowStore";

/**
 * Stops Music playback ONLY when the Music window is explicitly closed (×),
 * while keeping playback alive when minimized (_) or resized across 768px.
 */
export function MediaWindowSync() {
  const { windows } = useWindowManager();
  const { stopMusic, setVideoPlaying } = useMedia();
  const prevMusicOpenRef = useRef(windows.music.isOpen);
  const prevVideoOpenRef = useRef(windows.video.isOpen);

  useEffect(() => {
    const wasOpen = prevMusicOpenRef.current;
    const isOpen = windows.music.isOpen;
    prevMusicOpenRef.current = isOpen;

    if (wasOpen && !isOpen) {
      stopMusic();
    }
  }, [windows.music.isOpen, stopMusic]);

  useEffect(() => {
    const wasOpen = prevVideoOpenRef.current;
    const isOpen = windows.video.isOpen;
    prevVideoOpenRef.current = isOpen;

    if (wasOpen && !isOpen) {
      setVideoPlaying(false);
    }
  }, [windows.video.isOpen, setVideoPlaying]);

  return null;
}
