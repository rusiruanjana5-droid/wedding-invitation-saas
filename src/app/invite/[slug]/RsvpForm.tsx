"use client";

import { useState } from "react";

export default function RsvpForm({
  invitationId,
  guestName,
}: {
  invitationId: string;
  guestName?: string;
}) {
  const [name, setName] = useState(guestName ?? "");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || attending === null) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId,
          guestName: name.trim(),
          attending,
          guests: attending ? guests : 0,
          message: message.trim() || null,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-8 text-center">
        <p className="font-display text-2xl">Thank you!</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Your RSVP has been received. We can't wait to celebrate with you.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8"
    >
      <div>
        <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Your Name
        </label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]"
          placeholder="Full name"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Will you attend?
        </label>
        <div className="flex gap-3">
          {[
            { label: "Joyfully Accepts", value: true },
            { label: "Regretfully Declines", value: false },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setAttending(opt.value)}
              className={`flex-1 rounded-lg border px-4 py-3 text-sm transition-colors ${
                attending === opt.value
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--card)]"
                  : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {attending === true && (
        <div>
          <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            Number of Guests
          </label>
          <input
            type="number"
            min={1}
            max={10}
            value={guests}
            onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))}
            className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]"
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Message (optional)
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]"
          placeholder="Dietary needs, well wishes, a song request..."
        />
      </div>

      {status === "error" && (
        <p className="text-sm text-red-500">Something went wrong. Please try again.</p>
      )}

      <button
        type="submit"
        disabled={status === "sending" || attending === null}
        className="w-full rounded-full bg-[var(--accent)] px-8 py-3 text-sm uppercase tracking-[0.25em] text-[var(--card)] transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send RSVP"}
      </button>
    </form>
  );
}
