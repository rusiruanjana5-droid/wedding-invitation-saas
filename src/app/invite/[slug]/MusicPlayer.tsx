"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TARGET_VOLUME = 0.4;
const FADE_MS = 1200;
const FADE_STEP_MS = 50;

export const MUSIC_START_EVENT = "invite:music:start";

export default function MusicPlayer({
  src,
  slug,
}: {
  src: string | null;
  slug: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const mutedRef = useRef(false);
  const storageKey = `invite-muted-${slug}`;

  const url = src || "/audio/default.mp3";

  useEffect(() => {
    try {
      mutedRef.current = localStorage.getItem(storageKey) === "1";
      setMuted(mutedRef.current);
    } catch {}
  }, [storageKey]);

  const stopFade = () => {
    if (fadeTimer.current) {
      clearInterval(fadeTimer.current);
      fadeTimer.current = null;
    }
  };

  const fadeIn = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    stopFade();
    audio.volume = 0;
    const step = (TARGET_VOLUME * FADE_STEP_MS) / FADE_MS;
    fadeTimer.current = setInterval(() => {
      const a = audioRef.current;
      if (!a) return stopFade();
      a.volume = Math.min(TARGET_VOLUME, a.volume + step);
      if (a.volume >= TARGET_VOLUME) stopFade();
    }, FADE_STEP_MS);
  }, []);

  const startPlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || mutedRef.current) return;
    audio
      .play()
      .then(() => {
        setPlaying(true);
        fadeIn();
      })
      .catch(() => {
        // Autoplay blocked or bad source — stay silent, never break the page
      });
  }, [fadeIn]);

  // Auto-start when the envelope's TAP gesture fires
  useEffect(() => {
    const onStart = () => startPlayback();
    window.addEventListener(MUSIC_START_EVENT, onStart);
    return () => window.removeEventListener(MUSIC_START_EVENT, onStart);
  }, [startPlayback]);

  useEffect(() => stopFade, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (mutedRef.current) {
      mutedRef.current = false;
      setMuted(false);
      try {
        localStorage.setItem(storageKey, "0");
      } catch {}
      startPlayback();
    } else {
      mutedRef.current = true;
      setMuted(true);
      try {
        localStorage.setItem(storageKey, "1");
      } catch {}
      stopFade();
      audio.pause();
      setPlaying(false);
    }
  };

  if (failed) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src={url}
        loop
        preload="none"
        onError={() => setFailed(true)}
        className="hidden"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? "Unmute music" : "Mute music"}
        title={muted ? "Unmute music" : "Mute music"}
        className="fixed bottom-5 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur transition-transform hover:scale-105 sm:bottom-6 sm:right-6 sm:h-11 sm:w-11"
        style={{
          background: "color-mix(in srgb, var(--card, #fff) 90%, transparent)",
          borderColor: "var(--line, #e7e0d4)",
          color: "var(--accent, #8a6d3b)",
        }}
      >
        {muted ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </svg>
        )}
        {playing && !muted && (
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
        )}
      </button>
    </>
  );
}
