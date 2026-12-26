"use client";

import { useEffect, useState } from "react";

export default function SharePanel({
  slug,
  defaultRecipient,
}: {
  slug: string;
  defaultRecipient?: string | null;
}) {
  const [name, setName] = useState(defaultRecipient ?? "");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const guestParam = name.trim() ? `?guest=${encodeURIComponent(name.trim())}` : "";
  const shareUrl = `${origin}/invite/${slug}${guestParam}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `You're invited! ${shareUrl}`
  )}`;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-800">Share Invitation</h2>
      <p className="mt-1 text-xs text-slate-500">
        Enter a recipient name to generate a personalized link.
      </p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Mr. & Mrs. Perera"
        className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
      />
      <div className="mt-2 break-all rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
        {shareUrl}
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={copy}
          className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          {copied ? "Copied!" : "Copy Link"}
        </button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-center text-xs font-medium text-white hover:bg-emerald-700"
        >
          Send via WhatsApp
        </a>
      </div>
    </div>
  );
}
