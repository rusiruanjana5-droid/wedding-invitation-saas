"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface TemplateData {
  id?: string;
  name: string;
  envelopeColor: string;
  flapStyle: string;
  cardBgColor: string;
  accentColor: string;
  waxColor: string;
  nameFont: string;
  coupleArtStyle: string;
  coupleArtUrl: string;
  cardImageUrl: string;
  cardMode: string;
  cardAspect: string;
  cardRadius: number;
}

const emptyTemplate: TemplateData = {
  name: "",
  envelopeColor: "",
  flapStyle: "classic",
  cardBgColor: "",
  accentColor: "",
  waxColor: "",
  nameFont: "",
  coupleArtStyle: "svg",
  coupleArtUrl: "",
  cardImageUrl: "",
  cardMode: "overlay",
  cardAspect: "3:4",
  cardRadius: 16,
};

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500";
const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500";

function FileUploadButton({
  label,
  onUploaded,
  accept = "image/*",
}: {
  label: string;
  onUploaded: (url: string) => void;
  accept?: string;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) onUploaded(data.url);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <label className="inline-block cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
      {uploading ? "Uploading..." : label}
      <input type="file" accept={accept} className="hidden" onChange={handleFile} />
    </label>
  );
}

export default function TemplateForm({
  initial,
  templateId,
  onSaved,
}: {
  initial?: TemplateData;
  templateId?: string;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState<TemplateData>(initial ?? emptyTemplate);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof TemplateData>(key: K, value: TemplateData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(
        templateId ? `/api/templates/${templateId}` : "/api/templates",
        {
          method: templateId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            envelopeColor: form.envelopeColor || null,
            cardBgColor: form.cardBgColor || null,
            accentColor: form.accentColor || null,
            waxColor: form.waxColor || null,
            nameFont: form.nameFont || null,
            coupleArtUrl: form.coupleArtUrl || null,
            cardImageUrl: form.cardImageUrl || null,
            cardMode: form.cardMode,
            cardAspect: form.cardAspect,
            cardRadius: form.cardRadius,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      if (onSaved) onSaved();
      else router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const env = form.envelopeColor || "#a8842c";
  const card = form.cardBgColor || "#fffdf6";

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelCls}>Template Name</label>
          <input required className={inputCls} value={form.name}
            placeholder="e.g. Classic Gold, Blush Romance"
            onChange={(e) => set("name", e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Envelope Color</label>
          <div className="flex items-center gap-2">
            <input type="color" value={form.envelopeColor || "#a8842c"}
              onChange={(e) => set("envelopeColor", e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1" />
            <input className={inputCls} value={form.envelopeColor}
              placeholder="#rrggbb" onChange={(e) => set("envelopeColor", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Card Background</label>
          <div className="flex items-center gap-2">
            <input type="color" value={form.cardBgColor || "#fffdf6"}
              onChange={(e) => set("cardBgColor", e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1" />
            <input className={inputCls} value={form.cardBgColor}
              placeholder="#rrggbb" onChange={(e) => set("cardBgColor", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Accent Color</label>
          <div className="flex items-center gap-2">
            <input type="color" value={form.accentColor || "#a8842c"}
              onChange={(e) => set("accentColor", e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1" />
            <input className={inputCls} value={form.accentColor}
              placeholder="#rrggbb" onChange={(e) => set("accentColor", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Wax Seal Color</label>
          <div className="flex items-center gap-2">
            <input type="color" value={form.waxColor || "#a8842c"}
              onChange={(e) => set("waxColor", e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1" />
            <input className={inputCls} value={form.waxColor}
              placeholder="#rrggbb" onChange={(e) => set("waxColor", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Names Font</label>
          <select className={inputCls} value={form.nameFont}
            onChange={(e) => set("nameFont", e.target.value)}>
            <option value="">Default (Playfair)</option>
            <option value="playfair">Playfair Display</option>
            <option value="great-vibes">Great Vibes</option>
            <option value="cinzel">Cinzel</option>
            <option value="cormorant">Cormorant Garamond</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Flap Style</label>
          <select className={inputCls} value={form.flapStyle}
            onChange={(e) => set("flapStyle", e.target.value)}>
            <option value="classic">Classic Triangle</option>
            <option value="side-tuck">Side Tuck</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Couple Art Style</label>
          <select className={inputCls} value={form.coupleArtStyle}
            onChange={(e) => set("coupleArtStyle", e.target.value)}>
            <option value="svg">None</option>
            <option value="custom">Custom Image/GIF</option>
            <option value="none">None (names only)</option>
          </select>
        </div>
        {form.coupleArtStyle === "custom" && (
          <div className="sm:col-span-2">
            <label className={labelCls}>Couple Art URL</label>
            <div className="flex gap-2">
              <input className={inputCls} value={form.coupleArtUrl}
                placeholder="/uploads/... or https://"
                onChange={(e) => set("coupleArtUrl", e.target.value)} />
              <FileUploadButton label="Upload" accept="image/*"
                onUploaded={(url) => set("coupleArtUrl", url)} />
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Card Mode</label>
            <select className={inputCls} value={form.cardMode}
              onChange={(e) => set("cardMode", e.target.value)}>
              <option value="overlay">Couple Art + Names</option>
              <option value="artwork">Artwork Image</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Aspect Ratio</label>
            <select className={inputCls} value={form.cardAspect}
              onChange={(e) => set("cardAspect", e.target.value)}>
              <option value="3:4">3:4 Portrait</option>
              <option value="4:5">4:5</option>
              <option value="1:1">1:1 Square</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Corner Radius — {form.cardRadius}px</label>
            <input type="range" min={0} max={32} value={form.cardRadius}
              onChange={(e) => set("cardRadius", Number(e.target.value))}
              className="mt-3 w-full accent-indigo-600" />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Card Background / Template Image</label>
          <div className="flex gap-2">
            <input className={inputCls} value={form.cardImageUrl}
              placeholder="Full custom card design — /uploads/... or https:// (optional)"
              onChange={(e) => set("cardImageUrl", e.target.value)} />
            <FileUploadButton label="Upload" accept="image/*"
              onUploaded={(url) => set("cardImageUrl", url)} />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Shown as the card's backdrop on the opening card &amp; thumbnail.
          </p>
        </div>
      </div>

      {/* live thumbnail */}
      <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <span
          className="relative block h-20 w-28 overflow-hidden rounded-lg border border-slate-300"
          style={{ background: env }}
        >
          <span
            className="absolute inset-x-0 top-0"
            style={{
              height: "72%",
              background: `linear-gradient(180deg, ${env}, color-mix(in srgb, ${env} 75%, black))`,
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            }}
          />
          <span className="absolute left-1/2 top-3 h-9 w-12 -translate-x-1/2 overflow-hidden rounded-sm border border-slate-300"
            style={{ background: card }}>
            {form.cardImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.cardImageUrl} alt="" className="h-full w-full object-cover" />
            )}
          </span>
          <span className="absolute left-1/2 top-[58%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: form.waxColor || env }} />
        </span>
        <p className="text-xs text-slate-500">
          Preview updates as you edit. This template can be applied to any invitation
          from its Design &amp; Customization section.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
          {saving ? "Saving..." : templateId ? "Save Changes" : "Create Template"}
        </button>
      </div>
    </form>
  );
}
