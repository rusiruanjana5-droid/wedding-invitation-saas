"use client";

import { useEffect, useState } from "react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function Countdown({ weddingDate }: { weddingDate: string }) {
  const target = new Date(weddingDate).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) {
    return <div className="h-28" />;
  }

  const diff = target - now;

  if (diff <= 0) {
    return (
      <p className="font-display text-3xl text-[var(--accent)]">
        Just Married!
      </p>
    );
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  const units = [
    { label: "Days", value: days },
    { label: "Hours", value: hours },
    { label: "Minutes", value: minutes },
    { label: "Seconds", value: seconds },
  ];

  return (
    <div className="flex justify-center gap-4 sm:gap-8">
      {units.map((u) => (
        <div
          key={u.label}
          className="flex min-w-20 flex-col items-center rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-5 sm:min-w-24"
        >
          <span className="font-display text-3xl sm:text-4xl">
            {u.label === "Days" ? u.value : pad(u.value)}
          </span>
          <span className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
