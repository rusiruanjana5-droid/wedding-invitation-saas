import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getTheme } from "@/lib/themes";
import { formatWeddingDate, formatWeddingTime } from "@/lib/utils";
import EnvelopeIntro from "./EnvelopeIntro";
import MusicPlayer from "./MusicPlayer";
import Countdown from "./Countdown";
import Reveal from "./Reveal";
import RsvpForm from "./RsvpForm";
import AmbientFx from "./AmbientFx";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

const NAME_FONTS: Record<string, string> = {
  playfair: "var(--font-playfair), Georgia, serif",
  "great-vibes": "var(--font-great-vibes), cursive",
  cinzel: "var(--font-cinzel), serif",
  cormorant: "var(--font-cormorant), Georgia, serif",
  inter: "var(--font-inter), system-ui, sans-serif",
};

interface CustomFont {
  name: string;
  kind: "google" | "file";
  src: string;
}

function parseCustomFonts(raw?: string | null): CustomFont[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr)
      ? arr.filter((f) => f && f.name && f.src)
      : [];
  } catch {
    return [];
  }
}

function resolveFont(
  key: string | null | undefined,
  customFonts: CustomFont[]
): string {
  if (!key) return "";
  if (NAME_FONTS[key]) return NAME_FONTS[key];
  const cf = customFonts.find((f) => f.name === key);
  if (cf) return `'${cf.name.replace(/'/g, "")}', Georgia, serif`;
  return "";
}

function googleFontHref(src: string): string {
  if (/^https?:\/\//.test(src)) return src;
  const family = encodeURIComponent(src).replace(/%20/g, "+");
  return `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
}

function fontFaceFormat(url: string): string {
  const ext = url.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "woff2") return "woff2";
  if (ext === "woff") return "woff";
  if (ext === "ttf") return "truetype";
  if (ext === "otf") return "opentype";
  return "woff2";
}

async function getInvitation(slug: string) {
  return prisma.invitation.findUnique({
    where: { slug },
    include: {
      gallery: { orderBy: { sortOrder: "asc" } },
      timeline: { orderBy: { sortOrder: "asc" } },
      rsvps: true,
    },
  });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  let inv;
  try {
    inv = await prisma.invitation.findUnique({
      where: { slug },
      include: { gallery: { take: 1, orderBy: { sortOrder: "asc" } } },
    });
  } catch {
    return { title: "Wedding Invitation" };
  }
  if (!inv) return { title: "Invitation not found" };

  const image =
    inv.coverImageUrl ?? inv.gallery[0]?.url ?? undefined;

  return {
    title: `${inv.brideName} & ${inv.groomName} — Wedding Invitation`,
    description: `${inv.brideName} and ${inv.groomName} invite you to their wedding on ${formatWeddingDate(inv.weddingDate)} at ${inv.venueName}.`,
    openGraph: {
      title: `${inv.brideName} & ${inv.groomName}`,
      description: `You're invited to their wedding — ${formatWeddingDate(inv.weddingDate)}`,
      images: image ? [{ url: image }] : undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${inv.brideName} & ${inv.groomName}`,
      images: image ? [image] : undefined,
    },
  };
}

function InvitationUnavailable({ slug }: { slug: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#faf7f2] px-6 text-center">
      <p className="font-display text-2xl text-[#8a6d3b]">
        We&apos;re having trouble loading this invitation
      </p>
      <p className="mt-3 max-w-sm text-sm text-stone-500">
        The invitation service is temporarily unavailable. Please try again in
        a moment.
      </p>
      <a
        href={`/invite/${slug}`}
        className="mt-8 rounded-full border border-stone-300 bg-white px-8 py-2.5 text-sm font-medium text-stone-700 shadow-sm transition hover:bg-stone-50"
      >
        Try again
      </a>
    </div>
  );
}

export default async function InvitePage({ params, searchParams }: Params & { searchParams: Promise<{ guest?: string }> }) {
  const { slug } = await params;
  const { guest } = await searchParams;
  let inv;
  try {
    inv = await getInvitation(slug);
  } catch {
    return <InvitationUnavailable slug={slug} />;
  }
  if (!inv) notFound();

  const theme = getTheme(inv.theme);
  const v = { ...theme.vars };
  if (inv.textColor) v.ink = inv.textColor;
  if (inv.accentColor) {
    v.accent = inv.accentColor;
    v.accent2 = inv.accentColor;
    v.gold = inv.accentColor;
  }
  if (inv.cardColor) v.card = inv.cardColor;

  const weddingDate = new Date(inv.weddingDate);
  const guestName = guest?.trim() || inv.recipientName?.trim() || null;

  // ---- Background resolution ----
  const bgType = inv.bgType || "color";
  const bgColor = inv.bgColor || v.bg;
  const bgColor2 = inv.bgColor2 || v.bg2;
  const bgPattern = inv.bgPattern || "floral";
  const overlayOpacity = Math.min(100, Math.max(0, inv.bgOverlay ?? 0)) / 100;

  let background: string;
  let patternClass = "";
  if (bgType === "gradient") {
    background = `linear-gradient(160deg, ${bgColor} 0%, ${bgColor2} 100%)`;
  } else if (bgType === "pattern") {
    background = bgColor;
    patternClass = `pattern-${bgPattern}`;
  } else if (bgType === "image" && inv.bgImageUrl) {
    const dim =
      overlayOpacity > 0
        ? `linear-gradient(rgba(0,0,0,${overlayOpacity}), rgba(0,0,0,${overlayOpacity})), `
        : "";
    background = `${dim}url(${inv.bgImageUrl})`;
  } else {
    background = bgColor;
  }

  const customFonts = parseCustomFonts(inv.customFonts);
  const guestFont = resolveFont(inv.guestFont, customFonts);
  const bodyFont = resolveFont(inv.bodyFont, customFonts);
  const cardFont = resolveFont(inv.cardFont, customFonts);

  const style = {
    fontFamily: bodyFont || undefined,
    "--bg": v.bg,
    "--bg2": v.bg2,
    "--card": v.card,
    "--ink": v.ink,
    "--muted": v.muted,
    "--accent": v.accent,
    "--accent2": v.accent2,
    "--line": v.line,
    "--gold": v.gold,
    "--font-names":
      resolveFont(inv.nameFont, customFonts) || NAME_FONTS.playfair,
    background,
    backgroundSize: bgType === "image" ? "cover" : undefined,
    backgroundPosition: bgType === "image" ? "center" : undefined,
  } as React.CSSProperties;

  const fx = (["off", "petals", "sparkles"] as const).includes(inv.fx as never)
    ? (inv.fx as "off" | "petals" | "sparkles")
    : "off";

  return (
    <div
      style={style}
      className={`relative min-h-dvh overflow-x-hidden bg-[var(--bg)] bg-fixed text-[var(--ink)] ${patternClass}`}
    >
      <AmbientFx fx={fx} accentColor={inv.accentColor} />
      {customFonts.map((f) =>
        f.kind === "google" ? (
          <link
            key={f.name}
            rel="stylesheet"
            href={googleFontHref(f.src)}
          />
        ) : (
          <style
            key={f.name}
            dangerouslySetInnerHTML={{
              __html: `@font-face{font-family:'${f.name.replace(/'/g, "")}';src:url('${f.src}') format('${fontFaceFormat(f.src)}');font-display:swap}`,
            }}
          />
        )
      )}
      <EnvelopeIntro
        brideName={inv.brideName}
        groomName={inv.groomName}
        weddingDate={inv.weddingDate.toISOString()}
        venueName={inv.venueName}
        coverImageUrl={inv.coverImageUrl ?? inv.gallery[0]?.url ?? null}
        envelopeColor={inv.envelopeColor}
        waxColor={inv.waxColor}
        waxText={inv.waxText}
        coupleArtUrl={inv.hideCardArt ? null : inv.coupleArtUrl}
        cardTitle={inv.cardTitle}
        cardSubtitle={inv.cardSubtitle}
        showCardNames={inv.showCardNames}
        hideCardArt={inv.hideCardArt}
        cardImageUrl={inv.cardImageUrl}
        guestName={guestName}
        cardMode={inv.cardMode}
        cardAspect={inv.cardAspect}
        cardRadius={inv.cardRadius}
        cardFont={cardFont || null}
      />
      <MusicPlayer src={inv.musicUrl} slug={inv.slug} />

      {/* Hero */}
      <section className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10 text-center sm:px-6">
        {inv.heroBackgroundUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={inv.heroBackgroundUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-black"
              style={{ opacity: (inv.heroBackgroundOpacity ?? 30) / 100 }}
            />
          </>
        ) : (
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background: `radial-gradient(ellipse at top, var(--accent2) 0%, transparent 55%), linear-gradient(180deg, var(--bg) 0%, var(--bg2) 100%)`,
            }}
          />
        )}
        <Reveal className="relative z-10">
          <p className="mb-6 text-sm uppercase tracking-[0.35em] text-[var(--accent)]">
            Together with their families
          </p>
          <h1 className="font-names break-words text-4xl leading-tight sm:text-6xl lg:text-7xl">
            {inv.brideName}
            <span className="mx-3 text-[var(--accent)] sm:mx-5">&amp;</span>
            {inv.groomName}
          </h1>
          <div className="mx-auto mt-8 h-px w-40 bg-[var(--accent)]" />
          {guestName && (
            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
                To
              </p>
              <p
                className="font-names mt-1 text-3xl text-[var(--accent)] sm:text-4xl"
                style={guestFont ? { fontFamily: guestFont } : undefined}
              >
                {guestName}
              </p>
            </div>
          )}
          <p className="mt-6 font-display text-xl sm:text-2xl">
            {formatWeddingDate(weddingDate)}
          </p>
          <p className="mt-1 text-[var(--muted)]">
            {formatWeddingTime(weddingDate)} · {inv.venueName}
          </p>
          {inv.message && (
            <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              {inv.message}
            </p>
          )}
          {inv.showRsvp && (
            <a
              href="#rsvp"
              className="mt-10 inline-block rounded-full border border-[var(--accent)] px-8 py-3 text-sm uppercase tracking-[0.25em] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--card)]"
            >
              RSVP
            </a>
          )}
        </Reveal>
      </section>

      {/* Countdown */}
      {inv.showCountdown && (
        <section className="px-6 py-20">
          <Reveal className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl sm:text-4xl">Counting Down</h2>
            <div className="mt-4 h-px w-24 mx-auto bg-[var(--accent)]" />
            <div className="mt-10">
              <Countdown weddingDate={weddingDate.toISOString()} />
            </div>
          </Reveal>
        </section>
      )}

      {/* Gallery */}
      {inv.showGallery && inv.gallery.length > 0 && (
        <section className="px-6 py-20">
          <Reveal className="mx-auto max-w-5xl">
            <h2 className="text-center font-display text-3xl sm:text-4xl">
              Our Moments
            </h2>
            <div className="mt-4 h-px w-24 mx-auto bg-[var(--accent)]" />
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {inv.gallery.map((photo) => (
                <figure
                  key={photo.id}
                  className="group overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--card)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.caption ?? "Wedding photo"}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <figcaption className="px-3 py-2 text-center text-xs text-[var(--muted)]">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* Timeline */}
      {inv.showTimeline && inv.timeline.length > 0 && (
        <section className="px-6 py-20">
          <Reveal className="mx-auto max-w-2xl">
            <h2 className="text-center font-display text-3xl sm:text-4xl">
              The Celebration
            </h2>
            <div className="mt-4 h-px w-24 mx-auto bg-[var(--accent)]" />
            <ol className="relative mt-12 space-y-10 border-l border-[var(--line)] pl-8">
              {inv.timeline.map((event) => (
                <li key={event.id} className="relative">
                  <span className="absolute -left-[41px] top-1.5 h-3 w-3 rounded-full border-2 border-[var(--accent)] bg-[var(--bg)]" />
                  <div className="rounded-lg border border-[var(--line)] bg-[var(--card)] p-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-lg">{event.title}</h3>
                      {event.time && (
                        <span className="text-sm text-[var(--accent)]">
                          {event.time}
                        </span>
                      )}
                    </div>
                    {event.description && (
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {event.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      )}

      {/* Venue */}
      <section className="px-6 py-20">
        <Reveal className="mx-auto max-w-2xl rounded-2xl border border-[var(--line)] bg-[var(--card)] p-8 text-center sm:p-12">
          <p className="text-sm uppercase tracking-[0.3em] text-[var(--accent)]">
            Venue
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl">
            {inv.venueName}
          </h2>
          {inv.venueAddress && (
            <p className="mt-3 text-[var(--muted)]">{inv.venueAddress}</p>
          )}
          <p className="mt-2 text-[var(--muted)]">
            {formatWeddingDate(weddingDate)} at {formatWeddingTime(weddingDate)}
          </p>
          {inv.mapsUrl && (
            <a
              href={inv.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-[var(--accent)] px-8 py-3 text-sm uppercase tracking-[0.25em] text-[var(--card)] transition-opacity hover:opacity-85"
            >
              Open in Google Maps
            </a>
          )}
        </Reveal>
      </section>

      {/* RSVP */}
      {inv.showRsvp && (
        <section id="rsvp" className="px-6 py-20">
          <Reveal className="mx-auto max-w-xl">
            <h2 className="text-center font-display text-3xl sm:text-4xl">
              Will You Join Us?
            </h2>
            <div className="mt-4 h-px w-24 mx-auto bg-[var(--accent)]" />
            <div className="mt-10">
              <RsvpForm invitationId={inv.id} guestName={guestName ?? undefined} />
            </div>
          </Reveal>
        </section>
      )}

      <footer className="px-6 py-10 text-center text-xs text-[var(--muted)]">
        {inv.brideName} &amp; {inv.groomName} · {formatWeddingDate(weddingDate)}
      </footer>
    </div>
  );
}
