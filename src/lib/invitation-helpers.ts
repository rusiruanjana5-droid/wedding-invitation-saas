export interface PhotoItem {
  url: string;
  caption: string;
}
export interface TimelineItem {
  title: string;
  description: string;
  time: string;
}

export interface DesignFields {
  bgType: string;
  bgColor: string;
  bgColor2: string;
  bgPattern: string;
  bgImageUrl: string;
  bgOverlay: number;
  envelopeColor: string;
  waxColor: string;
  waxText: string;
  nameFont: string;
  guestFont: string;
  bodyFont: string;
  cardFont: string;
  customFonts: string;
  textColor: string;
  accentColor: string;
  showCountdown: boolean;
  showGallery: boolean;
  showTimeline: boolean;
  showRsvp: boolean;
  fx: string;
  cardColor: string;
  cardMode: string;
  cardAspect: string;
  cardRadius: number;
}

export interface InvitationInitial extends DesignFields {
  id?: string;
  slug: string;
  brideName: string;
  groomName: string;
  weddingDate: string; // datetime-local format
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  theme: string;
  musicUrl: string;
  coverImageUrl: string;
  coupleArtUrl: string;
  cardTitle: string;
  cardSubtitle: string;
  showCardNames: boolean;
  hideCardArt: boolean;
  cardImageUrl: string;
  heroBackgroundUrl: string;
  heroBackgroundOpacity: number;
  recipientName: string;
  message: string;
  gallery: PhotoItem[];
  timeline: TimelineItem[];
}

export function slugifyCouple(
  brideName: string,
  groomName: string,
  weddingDate?: string
): string {
  const clean = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const base = [clean(brideName), clean(groomName)].filter(Boolean).join("-");
  if (!base) return "";
  const year = weddingDate ? new Date(weddingDate).getFullYear() : NaN;
  return Number.isFinite(year) ? `${base}-${year}` : base;
}

export const defaultDesign: DesignFields = {
  bgType: "color",
  bgColor: "",
  bgColor2: "",
  bgPattern: "floral",
  bgImageUrl: "",
  bgOverlay: 40,
  envelopeColor: "",
  waxColor: "",
  waxText: "",
  nameFont: "",
  guestFont: "",
  bodyFont: "",
  cardFont: "",
  customFonts: "[]",
  textColor: "",
  accentColor: "",
  showCountdown: true,
  showGallery: true,
  showTimeline: true,
  showRsvp: true,
  fx: "off",
  cardColor: "",
  cardMode: "overlay",
  cardAspect: "3:4",
  cardRadius: 16,
};

function toLocalInput(date: Date | string): string {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function invitationToForm(inv: {
  slug: string;
  brideName: string;
  groomName: string;
  weddingDate: Date;
  venueName: string;
  venueAddress: string | null;
  mapsUrl: string | null;
  theme: string;
  musicUrl: string | null;
  coverImageUrl: string | null;
  coupleArtUrl?: string | null;
  cardColor?: string | null;
  cardTitle?: string | null;
  cardSubtitle?: string | null;
  showCardNames?: boolean | null;
  hideCardArt?: boolean | null;
  cardImageUrl?: string | null;
  cardMode?: string | null;
  cardAspect?: string | null;
  cardRadius?: number | null;
  heroBackgroundUrl?: string | null;
  heroBackgroundOpacity?: number | null;
  recipientName?: string | null;
  message: string | null;
  bgType?: string | null;
  bgColor?: string | null;
  bgColor2?: string | null;
  bgPattern?: string | null;
  bgImageUrl?: string | null;
  bgOverlay?: number | null;
  envelopeColor?: string | null;
  waxColor?: string | null;
  waxText?: string | null;
  nameFont?: string | null;
  guestFont?: string | null;
  bodyFont?: string | null;
  cardFont?: string | null;
  customFonts?: string | null;
  textColor?: string | null;
  accentColor?: string | null;
  showCountdown?: boolean | null;
  showGallery?: boolean | null;
  showTimeline?: boolean | null;
  showRsvp?: boolean | null;
  fx?: string | null;
  gallery: { url: string; caption: string | null }[];
  timeline: { title: string; description: string | null; time: string | null }[];
}): InvitationInitial {
  return {
    slug: inv.slug,
    brideName: inv.brideName,
    groomName: inv.groomName,
    weddingDate: toLocalInput(inv.weddingDate),
    venueName: inv.venueName,
    venueAddress: inv.venueAddress ?? "",
    mapsUrl: inv.mapsUrl ?? "",
    theme: inv.theme,
    musicUrl: inv.musicUrl ?? "",
    coverImageUrl: inv.coverImageUrl ?? "",
    coupleArtUrl: inv.coupleArtUrl ?? "",
    cardTitle: inv.cardTitle ?? "",
    cardSubtitle: inv.cardSubtitle ?? "",
    showCardNames: inv.showCardNames ?? true,
    hideCardArt: inv.hideCardArt ?? false,
    cardImageUrl: inv.cardImageUrl ?? "",
    heroBackgroundUrl: inv.heroBackgroundUrl ?? "",
    heroBackgroundOpacity: inv.heroBackgroundOpacity ?? 30,
    recipientName: inv.recipientName ?? "",
    message: inv.message ?? "",
    ...defaultDesign,
    bgType: inv.bgType ?? defaultDesign.bgType,
    bgColor: inv.bgColor ?? "",
    bgColor2: inv.bgColor2 ?? "",
    bgPattern: inv.bgPattern ?? defaultDesign.bgPattern,
    bgImageUrl: inv.bgImageUrl ?? "",
    bgOverlay: inv.bgOverlay ?? defaultDesign.bgOverlay,
    envelopeColor: inv.envelopeColor ?? "",
    waxColor: inv.waxColor ?? "",
    waxText: inv.waxText ?? "",
    nameFont: inv.nameFont ?? "",
    guestFont: inv.guestFont ?? "",
    bodyFont: inv.bodyFont ?? "",
    cardFont: inv.cardFont ?? "",
    customFonts: inv.customFonts ?? "[]",
    textColor: inv.textColor ?? "",
    accentColor: inv.accentColor ?? "",
    showCountdown: inv.showCountdown ?? true,
    showGallery: inv.showGallery ?? true,
    showTimeline: inv.showTimeline ?? true,
    showRsvp: inv.showRsvp ?? true,
    fx: inv.fx ?? "off",
    cardColor: inv.cardColor ?? "",
    cardMode: inv.cardMode ?? "overlay",
    cardAspect: inv.cardAspect ?? "3:4",
    cardRadius: inv.cardRadius ?? 16,
    gallery: inv.gallery.map((p) => ({ url: p.url, caption: p.caption ?? "" })),
    timeline: inv.timeline.map((t) => ({
      title: t.title,
      description: t.description ?? "",
      time: t.time ?? "",
    })),
  };
}
