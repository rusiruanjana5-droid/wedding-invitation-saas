"use client";

import { useEffect, useState } from "react";

interface Guest {
  id: string;
  name: string;
  phone: string | null;
  note: string | null;
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  viewed: "bg-blue-100 text-blue-700",
  accepted: "bg-emerald-100 text-emerald-700",
  declined: "bg-red-100 text-red-600",
  maybe: "bg-purple-100 text-purple-700",
};

function parseBulk(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const parts = l.split(",").map((p) => p.trim());
      return {
        name: parts[0] ?? "",
        phone: parts[1] || null,
        note: parts.slice(2).join(", ") || null,
      };
    })
    .filter((g) => g.name);
}

export default function GuestList({
  invitationId,
  slug,
}: {
  invitationId: string;
  slug: string;
}) {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [name, setName] = useState("");
  const [bulk, setBulk] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch(`/api/invitations/${invitationId}/guests`)
      .then((r) => r.json())
      .then((d) => setGuests(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, [invitationId]);

  const linkFor = (g: Guest) =>
    `${origin}/invite/${slug}?guest=${encodeURIComponent(g.name)}`;

  async function refresh() {
    const r = await fetch(`/api/invitations/${invitationId}/guests`);
    setGuests(await r.json());
  }

  async function addSingle() {
    if (!name.trim()) return;
    await fetch(`/api/invitations/${invitationId}/guests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setName("");
    refresh();
  }

  async function addBulk() {
    const items = parseBulk(bulk);
    if (items.length === 0) return;
    await fetch(`/api/invitations/${invitationId}/guests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guests: items }),
    });
    setBulk("");
    setShowBulk(false);
    refresh();
  }

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      if (key === "all") {
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 1500);
      } else {
        setCopiedId(key);
        setTimeout(() => setCopiedId(null), 1500);
      }
    } catch {}
  }

  async function setStatus(id: string, status: string) {
    setGuests((gs) => gs.map((g) => (g.id === id ? { ...g, status } : g)));
    await fetch(`/api/invitations/${invitationId}/guests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function remove(id: string) {
    setGuests((gs) => gs.filter((g) => g.id !== id));
    await fetch(`/api/invitations/${invitationId}/guests/${id}`, {
      method: "DELETE",
    });
  }

  const allLinks = guests
    .map((g) => `${g.name}: ${linkFor(g)}`)
    .join("\n");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="whitespace-nowrap font-semibold text-slate-800">
          Guest List / Bulk Invites ({guests.length})
        </h2>
        <button
          type="button"
          onClick={() => setShowBulk((s) => !s)}
          className="shrink-0 whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          {showBulk ? "Close" : "+ Bulk Add"}
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSingle()}
          placeholder="Guest name"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          onClick={addSingle}
          className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          Add
        </button>
      </div>

      {showBulk && (
        <div className="mt-3">
          <textarea
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            rows={5}
            placeholder={"One per line: Name, Phone, Optional note\nKasun, +9477..., Family\nNimal"}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={addBulk}
            className="mt-2 w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
          >
            Import {parseBulk(bulk).length || ""} guests
          </button>
        </div>
      )}

      {guests.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => copy(allLinks, "all")}
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            {copiedAll ? "Copied!" : "Copy All Links"}
          </button>
          <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
            {guests.map((g) => (
              <div
                key={g.id}
                className="rounded-lg border border-slate-100 p-3 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800">{g.name}</span>
                  <select
                    value={g.status}
                    onChange={(e) => setStatus(g.id, e.target.value)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium outline-none ${STATUS_STYLES[g.status] ?? STATUS_STYLES.pending}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="viewed">Viewed</option>
                    <option value="accepted">Accepted</option>
                    <option value="declined">Declined</option>
                    <option value="maybe">Maybe</option>
                  </select>
                </div>
                {g.phone && (
                  <p className="mt-0.5 text-xs text-slate-400">{g.phone}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => copy(linkFor(g), g.id)}
                    className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
                  >
                    {copiedId === g.id ? "Copied!" : "Copy Link"}
                  </button>
                  <a
                    href={`https://wa.me/${(g.phone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(`You're invited! ${linkFor(g)}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100"
                  >
                    WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => remove(g.id)}
                    className="rounded-md px-2 py-1 text-[11px] font-medium text-red-500 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
