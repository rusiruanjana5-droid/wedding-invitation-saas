"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "sealed" | "opening" | "revealed" | "done";

const ENVELOPE_H = 340;
const WRAP_H = 860; // envelope + reveal space above it

const ASPECT_MAP: Record<string, string> = {
  "3:4": "3 / 4",
  "4:5": "4 / 5",
  "1:1": "1 / 1",
};

export default function EnvelopeIntro({
  brideName,
  groomName,
  weddingDate,
  venueName,
  musicUrl,
  coverImageUrl,
  envelopeColor,
  waxColor,
  waxText,
  coupleArtUrl,
  cardTitle,
  cardSubtitle,
  showCardNames,
  hideCardArt,
  cardImageUrl,
  guestName,
  cardMode,
  cardAspect,
  cardRadius,
  cardFont,
}: {
  brideName: string;
  groomName: string;
  weddingDate: string;
  venueName: string;
  musicUrl: string | null;
  coverImageUrl: string | null;
  envelopeColor?: string | null;
  waxColor?: string | null;
  waxText?: string | null;
  coupleArtUrl?: string | null;
  cardTitle?: string | null;
  cardSubtitle?: string | null;
  showCardNames?: boolean;
  hideCardArt?: boolean;
  cardImageUrl?: string | null;
  guestName?: string | null;
  cardMode?: string | null;
  cardAspect?: string | null;
  cardRadius?: number | null;
  cardFont?: string | null;
}) {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const openingRef = useRef(false);

  const startMusic = useCallback(() => {
    if (!musicUrl || audioRef.current) return;
    try {
      const audio = new Audio(musicUrl);
      audio.loop = true;
      audio.volume = 0.6;
      audioRef.current = audio;
      audio.play().catch(() => {});
    } catch {
      // Audio blocked or invalid URL — never block the envelope animation
    }
  }, [musicUrl]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (muted) {
      audio.play().catch(() => {});
      setMuted(false);
    } else {
      audio.pause();
      setMuted(true);
    }
  };

  const open = () => {
    if (openingRef.current || phase !== "sealed") return;
    openingRef.current = true;
    startMusic();
    setPhase("opening");
    // Card finishes sliding out ~2.3s in, then reveal the TAP button
    setTimeout(() => setPhase("revealed"), 2500);
  };

  const enter = () => {
    if (phase === "revealed") setPhase("done");
  };

  const visible = phase !== "done";
  const env = envelopeColor || "var(--accent)";
  const envDark = `color-mix(in srgb, ${env} 60%, black)`;
  const wax = waxColor || "var(--accent)";
  const sealText = waxText?.trim() || `${brideName[0] ?? ""}${groomName[0] ?? ""}`;

  // Couple art fallback chain: coupleArtUrl -> coverImageUrl -> cardImageUrl
  const artCandidates = [coupleArtUrl, coverImageUrl, cardImageUrl].filter(
    (u): u is string => Boolean(u)
  );
  const [artIndex, setArtIndex] = useState(0);
  const imageSrc = artCandidates[Math.min(artIndex, artCandidates.length - 1)];

  // Viewport-aware stage sizing so the card never clips on short screens
  const [vp, setVp] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const onResize = () =>
      setVp({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const wrapH = Math.max(480, Math.min(WRAP_H, vp.h - 32));
  const wrapW = Math.min(vp.w * 0.92, 480);
  // Sleek ~16/10 landscape envelope proportion
  const envH = Math.max(200, Math.round(wrapW * 0.62));
  const rim = wrapH - envH;
  const RATIO_WH: Record<string, number> = {
    "3:4": 4 / 3,
    "4:5": 5 / 4,
    "1:1": 1,
  };
  const ratioWH = RATIO_WH[cardAspect ?? "3:4"] ?? 4 / 3;
  // Max card height that keeps the names strip above the rim with top margin
  const availH = Math.max(200, rim + envH * 0.3 - 24);
  let cardFrac = 0.78;
  let cardHPx = wrapW * cardFrac * ratioWH;
  if (cardHPx > availH) {
    cardFrac *= availH / cardHPx;
    cardHPx = availH;
  }

  // Card slides from hidden inside the pocket (y:560) to half-out (y:0).
  const cardTarget = phase === "sealed" ? 750 : 0;

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-[var(--bg)] px-4 py-4 ${
              phase === "sealed" ? "cursor-pointer select-none" : ""
            }`}
            style={{ touchAction: "manipulation" }}
            onClick={phase === "sealed" ? open : undefined}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            role={phase === "sealed" ? "button" : undefined}
            aria-label={phase === "sealed" ? "Open invitation" : undefined}
          >
            <div
              className="relative my-auto w-[min(92vw,480px)]"
              style={{ height: wrapH }}
            >
              {/* ============ ENVELOPE (bottom-anchored) ============ */}
              <div
                className="absolute inset-x-0 bottom-0"
                style={{ height: envH, perspective: 1400 }}
              >
                {/* LAYER 1 — back of envelope */}
                <div
                  className="absolute inset-0 rounded-xl border border-[var(--line)]"
                  style={{ background: envDark, zIndex: 0 }}
                />

                {/* LAYER 2 — invitation card (slides up from inside) */}
                <motion.div
                  className="absolute z-10"
                  style={{
                    left: `${(100 - cardFrac * 100) / 2}%`,
                    width: `${cardFrac * 100}%`,
                    bottom: envH * 0.7,
                    aspectRatio: ASPECT_MAP[cardAspect ?? "3:4"] ?? "3 / 4",
                    minHeight: Math.min(560, cardHPx),
                    maxHeight: cardHPx,
                  }}
                  initial={{ y: 750, opacity: 0 }}
                  animate={
                    phase === "sealed"
                      ? { y: 750, opacity: 0 }
                      : { y: cardTarget, opacity: 1 }
                  }
                  transition={
                    phase === "sealed"
                      ? { duration: 0 }
                      : { delay: 0.7, duration: 1.5, ease: [0.22, 1, 0.36, 1] }
                  }
                >
                  {cardMode === "artwork" && cardImageUrl ? (
                    // Full-card artwork: clean edges, no text overlay
                    <div
                      className="h-full w-full overflow-hidden border border-[var(--line)] bg-[var(--card)] shadow-2xl"
                      style={{
                        borderRadius: cardRadius ?? 16,
                        backgroundImage: `url(${cardImageUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    />
                  ) : (
                    <div
                      className="relative flex h-full flex-col overflow-hidden border border-[var(--line)] bg-[var(--card)] shadow-2xl"
                      style={{ borderRadius: cardRadius ?? 16 }}
                    >
                      {/* Child 1 — full-bleed cover image, zero text inside */}
                      {imageSrc ? (
                        <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-[#f4f1ea]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imageSrc}
                            alt={`${brideName} & ${groomName}`}
                            className="block h-full w-full object-cover object-top"
                            onError={() => setArtIndex((i) => i + 1)}
                          />
                        </div>
                      ) : (
                        <div className="min-h-0 w-full flex-1 bg-[#f4f1ea]" />
                      )}

                      {/* Child 2 — names footer, strictly below image */}
                      <div className="w-full shrink-0 px-4 py-3 text-center">
                        <p
                          className="font-names whitespace-nowrap text-lg leading-tight sm:text-2xl"
                          style={cardFont ? { fontFamily: cardFont } : undefined}
                        >
                          {cardTitle || `${brideName} & ${groomName}`}
                        </p>
                      </div>

                      {/* Bottom spacer — stays tucked inside the pocket */}
                      <div className="h-[110px] w-full shrink-0" />
                    </div>
                  )}
                </motion.div>

                {/* LAYER 3 — front pocket (covers card's lower half) */}
                <div
                  className="absolute inset-0 rounded-xl"
                  style={{
                    zIndex: 20,
                    background: `linear-gradient(160deg, ${env} 0%, color-mix(in srgb, ${env} 72%, black) 100%)`,
                    clipPath:
                      "polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)",
                  }}
                />

                {/* LAYER 4 — top flap (opens upward, folds back behind card) */}
                <motion.div
                  className="absolute left-0 right-0 top-0 rounded-t-xl"
                  style={{
                    height: "72%",
                    zIndex: phase === "sealed" ? 30 : 5,
                    background: `linear-gradient(180deg, ${env} 0%, color-mix(in srgb, ${env} 78%, black) 100%)`,
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    transformOrigin: "top center",
                  }}
                  initial={{ rotateX: 0 }}
                  animate={
                    phase === "sealed" ? { rotateX: 0 } : { rotateX: 180 }
                  }
                  transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
                />

                {/* Wax seal */}
                <motion.div
                  className="absolute left-1/2 top-[56%] z-40 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${wax} 70%, white) 0%, ${wax} 70%)`,
                    boxShadow:
                      "0 4px 14px rgba(0,0,0,0.35), inset 0 2px 6px rgba(255,255,255,0.25)",
                  }}
                  animate={
                    phase === "sealed"
                      ? { scale: 1, rotate: 0, opacity: 1 }
                      : { scale: 0, rotate: 40, opacity: 0 }
                  }
                  transition={{ duration: 0.45, ease: "easeIn" }}
                >
                  <span className="font-display text-xl text-[var(--card)]">
                    {sealText}
                  </span>
                </motion.div>
              </div>

              {/* TAP button — appears once card is half out */}
              <AnimatePresence>
                {phase === "revealed" && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      enter();
                    }}
                    className="tap-pulse absolute left-1/2 z-50 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-[var(--card)] bg-[var(--accent)] text-[var(--card)] shadow-2xl sm:h-20 sm:w-20"
                    style={{ top: `calc(100% - ${envH / 2}px)` }}
                    aria-label="Enter invitation"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                  >
                    <span className="text-sm font-bold tracking-[0.2em]">TAP</span>
                    <span className="text-[9px] uppercase tracking-widest opacity-80">
                      to enter
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Personal guest line below envelope */}
            {guestName && (
              <p className="pointer-events-none mt-3 font-display text-sm italic tracking-wide text-[var(--accent)]">
                Specially invited: {guestName}
              </p>
            )}

            {/* Hint below envelope */}
            {phase === "sealed" && (
              <motion.p
                className="pointer-events-none mt-8 text-sm uppercase tracking-[0.35em] text-[var(--muted)]"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              >
                Tap the seal to open
              </motion.p>
            )}
            {phase === "revealed" && (
              <motion.p
                className="pointer-events-none mt-6 text-xs uppercase tracking-[0.3em] text-[var(--muted)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                {brideName} &amp; {groomName}
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating music toggle */}
      <AnimatePresence>
        {(phase === "opening" || phase === "revealed" || phase === "done") && musicUrl && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleMute}
            className="fixed bottom-6 right-6 z-[60] flex h-12 w-12 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)]/90 text-lg shadow-lg backdrop-blur transition-transform hover:scale-105"
            aria-label={muted ? "Unmute music" : "Mute music"}
          >
            {muted ? "🔇" : "🎵"}
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
