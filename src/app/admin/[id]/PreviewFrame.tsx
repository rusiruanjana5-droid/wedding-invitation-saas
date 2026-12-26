"use client";

import { useEffect, useState } from "react";

export default function PreviewFrame({ slug }: { slug: string }) {
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const handler = () => setReloadKey((k) => k + 1);
    window.addEventListener("invitation:updated", handler);
    return () => window.removeEventListener("invitation:updated", handler);
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-slate-100">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Live Preview
        </span>
        <button
          onClick={() => setReloadKey((k) => k + 1)}
          className="text-xs text-indigo-600 hover:underline"
        >
          Refresh
        </button>
      </div>
      <iframe
        key={reloadKey}
        src={`/invite/${slug}?preview=1&t=${reloadKey}`}
        title="Invitation preview"
        className="h-[75vh] w-full bg-white"
      />
    </div>
  );
}
