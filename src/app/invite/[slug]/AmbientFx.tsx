"use client";

import { useEffect, useState } from "react";

const PETAL_COLORS = ["#e8a0b4", "#d98aa8", "#f0b8c8", "#c97a96", "#eec3d0"];

interface Particle {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  color: string;
  opacity: number;
}

export default function AmbientFx({
  fx,
  accentColor,
}: {
  fx: "off" | "petals" | "sparkles";
  accentColor?: string | null;
}) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (fx === "off") {
      setParticles([]);
      return;
    }
    const count = fx === "petals" ? 16 : 22;
    setParticles(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: fx === "petals" ? 8 + Math.random() * 10 : 6 + Math.random() * 8,
        duration: 9 + Math.random() * 14,
        delay: Math.random() * 12,
        drift: (Math.random() - 0.5) * 160,
        color:
          fx === "petals"
            ? PETAL_COLORS[i % PETAL_COLORS.length]
            : accentColor ?? "#d8c49a",
        opacity: 0.5 + Math.random() * 0.5,
      }))
    );
  }, [fx, accentColor]);

  if (fx === "off" || particles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {particles.map((p) =>
        fx === "petals" ? (
          <span
            key={p.id}
            className="fx-petal"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 1.3,
              background: p.color,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              ["--fx-drift" as string]: `${p.drift}px`,
            }}
          />
        ) : (
          <span
            key={p.id}
            className="fx-sparkle"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              color: p.color,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              ["--fx-drift" as string]: `${p.drift}px`,
            }}
          />
        )
      )}
    </div>
  );
}
