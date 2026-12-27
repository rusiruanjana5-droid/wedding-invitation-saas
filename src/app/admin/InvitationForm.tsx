"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { themeList } from "@/lib/themes";
import {
  defaultDesign,
  slugifyCouple,
  type InvitationInitial,
} from "@/lib/invitation-helpers";
import GuestList from "./[id]/GuestList";

interface CustomFont {
  name: string;
  kind: "google" | "file";
  src: string;
}

interface CardTemplate {
  id: string;
  name: string;
  envelopeColor: string | null;
  cardBgColor: string | null;
  accentColor: string | null;
  waxColor: string | null;
  nameFont: string | null;
  coupleArtStyle: string;
  coupleArtUrl: string | null;
  cardImageUrl?: string | null;
  cardMode?: string | null;
  cardAspect?: string | null;
  cardRadius?: number | null;
}

const emptyForm: InvitationInitial = {
  ...defaultDesign,
  slug: "",
  brideName: "",
  groomName: "",
  weddingDate: "",
  venueName: "",
  venueAddress: "",
  mapsUrl: "",
  theme: "classic-gold",
  musicUrl: "",
  coverImageUrl: "",
  coupleArtUrl: "",
  cardTitle: "",
  cardSubtitle: "",
  showCardNames: true,
  hideCardArt: false,
  cardImageUrl: "",
  heroBackgroundUrl: "",
  heroBackgroundOpacity: 30,
  recipientName: "",
  message: "",
  gallery: [],
  timeline: [],
};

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

function ColorField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1"
        />
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          value={value}
          placeholder={placeholder ?? "#rrggbb (optional)"}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
      <span className="text-sm text-slate-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500";
const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500";

export default function InvitationForm({
  initial,
  invitationId,
}: {
  initial?: InvitationInitial;
  invitationId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<InvitationInitial>(initial ?? emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [templates, setTemplates] = useState<CardTemplate[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    () => Boolean(initial?.slug)
  );
  const [showFontAdder, setShowFontAdder] = useState(false);
  const [googleFontInput, setGoogleFontInput] = useState("");

  const customFontList = useMemo<CustomFont[]>(() => {
    try {
      const arr = JSON.parse(form.customFonts || "[]");
      return Array.isArray(arr) ? arr.filter((f) => f?.name && f?.src) : [];
    } catch {
      return [];
    }
  }, [form.customFonts]);

  function addCustomFont(font: CustomFont) {
    if (customFontList.some((f) => f.name === font.name)) return;
    set(
      "customFonts",
      JSON.stringify([...customFontList, font])
    );
  }

  useEffect(() => {
    fetch("/api/templates")
      .then((r) => r.json())
      .then((data) => setTemplates(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  function applyTemplate(t: CardTemplate) {
    setActiveTemplate(t.id);
    setForm((f) => ({
      ...f,
      envelopeColor: t.envelopeColor ?? f.envelopeColor,
      waxColor: t.waxColor ?? f.waxColor,
      accentColor: t.accentColor ?? f.accentColor,
      cardColor: t.cardBgColor ?? f.cardColor,
      nameFont: t.nameFont ?? f.nameFont,
      coupleArtUrl:
        t.coupleArtStyle === "custom" ? t.coupleArtUrl ?? "" : "",
      cardImageUrl: (t as { cardImageUrl?: string | null }).cardImageUrl ?? f.cardImageUrl,
      cardMode: (t as { cardMode?: string | null }).cardMode ?? f.cardMode,
      cardAspect: (t as { cardAspect?: string | null }).cardAspect ?? f.cardAspect,
      cardRadius: (t as { cardRadius?: number | null }).cardRadius ?? f.cardRadius,
      hideCardArt: t.coupleArtStyle === "none",
    }));
  }

  const set = <K extends keyof InvitationInitial>(key: K, value: InvitationInitial[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function maybeAutoSlug(
    bride: string,
    groom: string,
    date: string,
    force = false
  ) {
    if (slugManuallyEdited && !force) return;
    const slug = slugifyCouple(bride, groom, date);
    if (slug) set("slug", slug);
  }

  function setCoupleField(key: "brideName" | "groomName", value: string) {
    set(key, value);
    maybeAutoSlug(
      key === "brideName" ? value : form.brideName,
      key === "groomName" ? value : form.groomName,
      form.weddingDate
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      slug: form.slug || undefined,
      brideName: form.brideName,
      groomName: form.groomName,
      weddingDate: new Date(form.weddingDate).toISOString(),
      venueName: form.venueName,
      venueAddress: form.venueAddress || null,
      mapsUrl: form.mapsUrl || null,
      theme: form.theme,
      musicUrl: form.musicUrl || null,
      coverImageUrl: form.coverImageUrl || null,
      coupleArtUrl: form.coupleArtUrl || null,
      message: form.message || null,
      bgType: form.bgType,
      bgColor: form.bgColor || null,
      bgColor2: form.bgColor2 || null,
      bgPattern: form.bgPattern || null,
      bgImageUrl: form.bgImageUrl || null,
      bgOverlay: form.bgOverlay,
      envelopeColor: form.envelopeColor || null,
      waxColor: form.waxColor || null,
      waxText: form.waxText || null,
      nameFont: form.nameFont || null,
      guestFont: form.guestFont || null,
      bodyFont: form.bodyFont || null,
      cardFont: form.cardFont || null,
      customFonts: form.customFonts,
      textColor: form.textColor || null,
      accentColor: form.accentColor || null,
      showCountdown: form.showCountdown,
      showGallery: form.showGallery,
      showTimeline: form.showTimeline,
      showRsvp: form.showRsvp,
      fx: form.fx,
      cardColor: form.cardColor || null,
      cardTitle: form.cardTitle || null,
      cardSubtitle: form.cardSubtitle || null,
      showCardNames: form.showCardNames,
      hideCardArt: form.hideCardArt,
      cardImageUrl: form.cardImageUrl || null,
      heroBackgroundUrl: form.heroBackgroundUrl || null,
      heroBackgroundOpacity: form.heroBackgroundOpacity,
      cardMode: form.cardMode,
      cardAspect: form.cardAspect,
      cardRadius: form.cardRadius,
      recipientName: form.recipientName || null,
      gallery: form.gallery.filter((p) => p.url),
      timeline: form.timeline.filter((t) => t.title),
    };
    try {
      const res = await fetch(
        invitationId ? `/api/invitations/${invitationId}` : "/api/invitations",
        {
          method: invitationId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      if (!invitationId) {
        router.push(`/admin/${data.id}`);
      } else {
        window.dispatchEvent(new Event("invitation:updated"));
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      {/* Basic info */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="mb-4 font-semibold text-slate-800">Couple &amp; Date</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Bride Name</label>
            <input required className={inputCls} value={form.brideName}
              onChange={(e) => setCoupleField("brideName", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Groom Name</label>
            <input required className={inputCls} value={form.groomName}
              onChange={(e) => setCoupleField("groomName", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Wedding Date &amp; Time</label>
            <input required type="datetime-local" className={inputCls} value={form.weddingDate}
              onChange={(e) => {
                set("weddingDate", e.target.value);
                maybeAutoSlug(form.brideName, form.groomName, e.target.value);
              }} />
          </div>
          <div>
            <label className={labelCls}>Custom Slug (URL)</label>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              <input className={`${inputCls} w-full min-w-0`} value={form.slug} placeholder="auto-generated"
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  set("slug", e.target.value);
                }} />
              <button
                type="button"
                onClick={() => {
                  maybeAutoSlug(form.brideName, form.groomName, form.weddingDate, true);
                  setSlugManuallyEdited(false);
                }}
                className="shrink-0 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                {slugManuallyEdited ? "Regenerate" : "Auto"}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              /invite/{form.slug || "…"}
            </p>
            {invitationId && initial?.slug && form.slug !== initial.slug && (
              <p className="mt-1 text-xs font-medium text-amber-600">
                Changing the slug will break previously shared invite links.
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Recipient / Guest Name (default)</label>
            <input className={inputCls} value={form.recipientName}
              placeholder="e.g. Mr. & Mrs. Perera — pre-fills personalized share links"
              onChange={(e) => set("recipientName", e.target.value)} />
          </div>
          {invitationId && (
            <div className="sm:col-span-2">
              <GuestList
                invitationId={invitationId}
                slug={form.slug || initial?.slug || ""}
              />
            </div>
          )}
        </div>
      </section>

      {/* Venue */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="mb-4 font-semibold text-slate-800">Venue</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Venue Name</label>
            <input required className={inputCls} value={form.venueName}
              onChange={(e) => set("venueName", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Address</label>
            <input className={inputCls} value={form.venueAddress}
              onChange={(e) => set("venueAddress", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Google Maps Link</label>
            <input className={inputCls} value={form.mapsUrl} placeholder="https://maps.google.com/..."
              onChange={(e) => set("mapsUrl", e.target.value)} />
          </div>
        </div>
      </section>

      {/* Theme & media */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="mb-4 font-semibold text-slate-800">Design &amp; Media</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Theme Preset</label>
            <select className={inputCls} value={form.theme}
              onChange={(e) => set("theme", e.target.value)}>
              {themeList.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-400">
              Base palette — custom colors below override it.
            </p>
          </div>
          <div>
            <label className={labelCls}>Cover Image URL</label>
            <div className="flex gap-2">
              <input className={inputCls} value={form.coverImageUrl} placeholder="/uploads/... or https://"
                onChange={(e) => set("coverImageUrl", e.target.value)} />
              <FileUploadButton label="Upload" accept="image/*"
                onUploaded={(url) => set("coverImageUrl", url)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Card Design Image (optional)</label>
            <div className="flex gap-2">
              <input className={inputCls} value={form.cardImageUrl}
                placeholder="Full custom card background/design — /uploads/... or https://"
                onChange={(e) => set("cardImageUrl", e.target.value)} />
              <FileUploadButton label="Upload" accept="image/*"
                onUploaded={(url) => set("cardImageUrl", url)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Couple Art on Card (optional)</label>
            <div className="flex gap-2">
              <input className={inputCls} value={form.coupleArtUrl}
                placeholder="Custom image/GIF for the card — leave empty for default Kandyan SVG"
                onChange={(e) => set("coupleArtUrl", e.target.value)} />
              <FileUploadButton label="Upload" accept="image/*"
                onUploaded={(url) => set("coupleArtUrl", url)} />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Shown on the invitation card that slides out of the envelope.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Hero Background Image (optional)</label>
            <div className="flex gap-2">
              <input className={inputCls} value={form.heroBackgroundUrl}
                placeholder="Full-bleed photo behind the hero — /uploads/... or https://"
                onChange={(e) => set("heroBackgroundUrl", e.target.value)} />
              <FileUploadButton label="Upload" accept="image/*"
                onUploaded={(url) => set("heroBackgroundUrl", url)} />
              {form.heroBackgroundUrl && (
                <button type="button"
                  onClick={() => {
                    set("heroBackgroundUrl", "");
                    set("heroBackgroundOpacity", 30);
                  }}
                  className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
                  Clear
                </button>
              )}
            </div>
            {form.heroBackgroundUrl && (
              <div className="mt-3">
                <label className={labelCls}>
                  Scrim / Overlay — {form.heroBackgroundOpacity}%
                </label>
                <input type="range" min={0} max={80}
                  value={form.heroBackgroundOpacity}
                  onChange={(e) => set("heroBackgroundOpacity", Number(e.target.value))}
                  className="w-full accent-indigo-600" />
                <p className="mt-1 text-xs text-slate-400">
                  Darkens the photo so names, date &amp; RSVP stay readable.
                </p>
              </div>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Background Music (MP3)</label>
            <div className="flex gap-2">
              <input className={inputCls} value={form.musicUrl} placeholder="/uploads/song.mp3 or https://"
                onChange={(e) => set("musicUrl", e.target.value)} />
              <FileUploadButton label="Upload MP3" accept="audio/*"
                onUploaded={(url) => set("musicUrl", url)} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Personal Message</label>
            <textarea rows={3} className={inputCls} value={form.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="A short note shown on the invitation" />
          </div>
        </div>
      </section>

      {/* ===== Design & Customization ===== */}
      <section className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-6">
        <h2 className="mb-1 font-semibold text-slate-800">Design &amp; Customization</h2>
        <p className="mb-5 text-xs text-slate-500">
          Overrides the theme preset. Leave fields empty to keep theme defaults.
        </p>

        {/* Opening card template selector */}
        {templates.length > 0 && (
          <div className="mb-6">
            <label className={labelCls}>Opening Card Template</label>
            <div className="flex flex-wrap gap-3">
              {templates.map((t) => {
                const env = t.envelopeColor || "#a8842c";
                const card = t.cardBgColor || "#fffdf6";
                const active = activeTemplate === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => applyTemplate(t)}
                    className={`group flex w-28 flex-col items-center gap-1.5 rounded-lg border-2 p-2 transition-all ${
                      active
                        ? "border-indigo-600 bg-indigo-50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    {/* mini envelope thumbnail */}
                    <span
                      className="relative block h-14 w-20 overflow-hidden rounded"
                      style={{ background: env }}
                    >
                      <span
                        className="absolute inset-x-0 top-0"
                        style={{
                          height: "55%",
                          background: `linear-gradient(180deg, ${env}, color-mix(in srgb, ${env} 75%, black))`,
                          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                        }}
                      />
                      <span
                        className="absolute left-1/2 top-4 h-7 w-9 -translate-x-1/2 rounded-sm border border-slate-300"
                        style={{ background: card }}
                      />
                    </span>
                    <span className="text-[11px] font-medium text-slate-700">
                      {t.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Applies the template's colors, font &amp; card art below — tweak freely after.
            </p>
          </div>
        )}

        {/* Names on sliding card */}
        <h3 className="mb-3 text-sm font-semibold text-slate-700">
          Opening Card — Couple Names
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Card Title</label>
            <input className={inputCls} value={form.cardTitle}
              placeholder={`${form.brideName || "Bride"} & ${form.groomName || "Groom"} (auto)`}
              onChange={(e) => set("cardTitle", e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Card Subtitle</label>
            <input className={inputCls} value={form.cardSubtitle}
              placeholder="Are Getting Married (auto)"
              onChange={(e) => set("cardSubtitle", e.target.value)} />
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <ToggleField label="Show names on card" checked={form.showCardNames}
            onChange={(v) => set("showCardNames", v)} />
          <ToggleField label="Hide couple art on card" checked={form.hideCardArt}
            onChange={(v) => set("hideCardArt", v)} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Card Mode</label>
            <select className={inputCls} value={form.cardMode}
              onChange={(e) => set("cardMode", e.target.value)}>
              <option value="overlay">Couple Art + Names Overlay</option>
              <option value="artwork">Artwork Image (Clean Edges)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Card Aspect Ratio</label>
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

        {/* Background */}
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Background</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Background Type</label>
            <select className={inputCls} value={form.bgType}
              onChange={(e) => set("bgType", e.target.value)}>
              <option value="color">Solid Color</option>
              <option value="gradient">Gradient</option>
              <option value="pattern">Preset Pattern</option>
              <option value="image">Custom Image</option>
            </select>
          </div>

          {form.bgType === "color" && (
            <ColorField label="Background Color" value={form.bgColor}
              onChange={(v) => set("bgColor", v)} placeholder="Theme default" />
          )}

          {form.bgType === "gradient" && (
            <>
              <ColorField label="Gradient Start" value={form.bgColor}
                onChange={(v) => set("bgColor", v)} placeholder="Theme default" />
              <ColorField label="Gradient End" value={form.bgColor2}
                onChange={(v) => set("bgColor2", v)} placeholder="Theme default" />
            </>
          )}

          {form.bgType === "pattern" && (
            <>
              <div>
                <label className={labelCls}>Pattern</label>
                <select className={inputCls} value={form.bgPattern}
                  onChange={(e) => set("bgPattern", e.target.value)}>
                  <option value="floral">Floral</option>
                  <option value="marble">Marble</option>
                  <option value="gold-dust">Gold Dust</option>
                </select>
              </div>
              <ColorField label="Base Color" value={form.bgColor}
                onChange={(v) => set("bgColor", v)} placeholder="Theme default" />
            </>
          )}

          {form.bgType === "image" && (
            <>
              <div className="sm:col-span-2">
                <label className={labelCls}>Background Image</label>
                <div className="flex gap-2">
                  <input className={inputCls} value={form.bgImageUrl} placeholder="/uploads/... or https://"
                    onChange={(e) => set("bgImageUrl", e.target.value)} />
                  <FileUploadButton label="Upload" accept="image/*"
                    onUploaded={(url) => set("bgImageUrl", url)} />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>
                  Overlay Darkness — {form.bgOverlay}%
                </label>
                <input type="range" min={0} max={100} value={form.bgOverlay}
                  onChange={(e) => set("bgOverlay", Number(e.target.value))}
                  className="w-full accent-indigo-600" />
                <p className="mt-1 text-xs text-slate-400">
                  Darkens the photo so text stays readable.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Envelope */}
        <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Envelope &amp; Wax Seal</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="Envelope Color" value={form.envelopeColor}
            onChange={(v) => set("envelopeColor", v)} placeholder="Theme accent" />
          <ColorField label="Wax Seal Color" value={form.waxColor}
            onChange={(v) => set("waxColor", v)} placeholder="Theme accent" />
          <div>
            <label className={labelCls}>Seal Initials / Text</label>
            <input className={inputCls} value={form.waxText} maxLength={4}
              placeholder="e.g. AR (auto)" onChange={(e) => set("waxText", e.target.value)} />
          </div>
        </div>

        {/* Typography */}
        <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Typography &amp; Colors</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["nameFont", "Names Font (hero & card titles)"] as const,
              ["guestFont", "Guest / \"To\" Font"] as const,
              ["bodyFont", "Body & Details Font"] as const,
              ["cardFont", "Envelope Card Font"] as const,
            ]
          ).map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <select
                className={inputCls}
                value={form[key]}
                onChange={(e) => set(key, e.target.value)}
              >
                <option value="">Use theme default</option>
                <option value="playfair">Playfair Display</option>
                <option value="great-vibes">Great Vibes (script)</option>
                <option value="cinzel">Cinzel (roman caps)</option>
                <option value="cormorant">Cormorant Garamond</option>
                <option value="inter">Inter (sans)</option>
                {customFontList.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <div />
          <ColorField label="Primary Text Color" value={form.textColor}
            onChange={(v) => set("textColor", v)} placeholder="Theme ink" />
          <ColorField label="Accent / Gold Color" value={form.accentColor}
            onChange={(v) => set("accentColor", v)} placeholder="Theme accent" />
        </div>

        {/* Custom fonts */}
        <div className="mt-5 rounded-lg border border-dashed border-slate-300 p-4">
          <div className="flex items-center justify-between">
            <label className={labelCls + " mb-0"}>Custom Fonts</label>
            <button
              type="button"
              onClick={() => setShowFontAdder((s) => !s)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              {showFontAdder ? "Close" : "+ Add Custom Font"}
            </button>
          </div>
          {customFontList.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {customFontList.map((f) => (
                <span
                  key={f.name}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                >
                  {f.name}
                  <span className="text-slate-400">({f.kind})</span>
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "customFonts",
                        JSON.stringify(
                          customFontList.filter((x) => x.name !== f.name)
                        )
                      )
                    }
                    className="text-slate-400 hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          {showFontAdder && (
            <div className="mt-3 space-y-3">
              <div>
                <label className={labelCls}>
                  Google Fonts family or stylesheet URL
                </label>
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    placeholder="e.g. Noto Sans Sinhala or https://fonts.googleapis.com/css2?..."
                    value={googleFontInput}
                    onChange={(e) => setGoogleFontInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const v = googleFontInput.trim();
                      if (!v) return;
                      const name = v.startsWith("http")
                        ? v
                            .split("family=")[1]
                            ?.split(":")[0]
                            ?.replace(/\+/g, " ") ?? v
                        : v;
                      addCustomFont({ name, kind: "google", src: v });
                      setGoogleFontInput("");
                    }}
                    className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div>
                <label className={labelCls}>
                  Upload font file (.woff2, .woff, .ttf, .otf)
                </label>
                <FileUploadButton
                  label="Choose font file"
                  accept=".woff2,.woff,.ttf,.otf"
                  onUploaded={(url) => {
                    const fname =
                      url.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "Custom";
                    addCustomFont({ name: fname, kind: "file", src: url });
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Sections */}
        <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Sections</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleField label="Countdown Timer" checked={form.showCountdown}
            onChange={(v) => set("showCountdown", v)} />
          <ToggleField label="Photo Gallery" checked={form.showGallery}
            onChange={(v) => set("showGallery", v)} />
          <ToggleField label="Event Timeline" checked={form.showTimeline}
            onChange={(v) => set("showTimeline", v)} />
          <ToggleField label="RSVP Button & Form" checked={form.showRsvp}
            onChange={(v) => set("showRsvp", v)} />
        </div>

        {/* FX */}
        <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Ambient Effects</h3>
        <div className="max-w-xs">
          <label className={labelCls}>Falling Animation</label>
          <select className={inputCls} value={form.fx}
            onChange={(e) => set("fx", e.target.value)}>
            <option value="off">Off</option>
            <option value="petals">Falling Petals</option>
            <option value="sparkles">Gold Sparkles</option>
          </select>
        </div>
      </section>

      {/* Gallery */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Photo Gallery</h2>
          <button type="button"
            onClick={() => set("gallery", [...form.gallery, { url: "", caption: "" }])}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
            + Add Photo
          </button>
        </div>
        <div className="space-y-3">
          {form.gallery.map((photo, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input className={`${inputCls} flex-1 min-w-48`} placeholder="Image URL"
                value={photo.url}
                onChange={(e) => {
                  const g = [...form.gallery];
                  g[i] = { ...g[i], url: e.target.value };
                  set("gallery", g);
                }} />
              <input className={`${inputCls} w-40`} placeholder="Caption"
                value={photo.caption}
                onChange={(e) => {
                  const g = [...form.gallery];
                  g[i] = { ...g[i], caption: e.target.value };
                  set("gallery", g);
                }} />
              <FileUploadButton label="Upload" accept="image/*"
                onUploaded={(url) => {
                  const g = [...form.gallery];
                  g[i] = { ...g[i], url };
                  set("gallery", g);
                }} />
              <button type="button"
                onClick={() => set("gallery", form.gallery.filter((_, j) => j !== i))}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50">
                Remove
              </button>
            </div>
          ))}
          {form.gallery.length === 0 && (
            <p className="text-sm text-slate-400">No photos yet.</p>
          )}
        </div>
      </section>

      {/* Timeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Event Timeline</h2>
          <button type="button"
            onClick={() => set("timeline", [...form.timeline, { title: "", description: "", time: "" }])}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
            + Add Event
          </button>
        </div>
        <div className="space-y-3">
          {form.timeline.map((event, i) => (
            <div key={i} className="grid gap-2 rounded-lg border border-slate-100 p-3 sm:grid-cols-[1fr_140px_2fr_auto]">
              <input className={inputCls} placeholder="Event title" value={event.title}
                onChange={(e) => {
                  const t = [...form.timeline];
                  t[i] = { ...t[i], title: e.target.value };
                  set("timeline", t);
                }} />
              <input className={inputCls} placeholder="Time" value={event.time}
                onChange={(e) => {
                  const t = [...form.timeline];
                  t[i] = { ...t[i], time: e.target.value };
                  set("timeline", t);
                }} />
              <input className={inputCls} placeholder="Description" value={event.description}
                onChange={(e) => {
                  const t = [...form.timeline];
                  t[i] = { ...t[i], description: e.target.value };
                  set("timeline", t);
                }} />
              <button type="button"
                onClick={() => set("timeline", form.timeline.filter((_, j) => j !== i))}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50">
                Remove
              </button>
            </div>
          ))}
          {form.timeline.length === 0 && (
            <p className="text-sm text-slate-400">No events yet.</p>
          )}
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
          {saving ? "Saving..." : invitationId ? "Save Changes" : "Create Invitation"}
        </button>
        <button type="button" onClick={() => router.push("/admin")}
          className="rounded-lg border border-slate-300 px-6 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </form>
  );
}
