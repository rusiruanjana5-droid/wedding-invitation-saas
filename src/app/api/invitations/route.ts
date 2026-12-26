import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

async function uniqueSlug(base: string): Promise<string> {
  let slug = base || "invite";
  let i = 1;
  while (await prisma.invitation.findUnique({ where: { slug } })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function GET() {
  const invitations = await prisma.invitation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { rsvps: true } },
      rsvps: { where: { attending: true }, select: { guests: true } },
    },
  });
  return NextResponse.json(invitations);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const required = ["brideName", "groomName", "weddingDate", "venueName"];
  for (const field of required) {
    if (!body[field]) {
      return NextResponse.json({ error: `Missing field: ${field}` }, { status: 400 });
    }
  }

  const baseSlug = body.slug ? slugify(body.slug) : slugify(`${body.brideName}-${body.groomName}`);
  const slug = await uniqueSlug(baseSlug);

  const invitation = await prisma.invitation.create({
    data: {
      slug,
      brideName: body.brideName,
      groomName: body.groomName,
      weddingDate: new Date(body.weddingDate),
      venueName: body.venueName,
      venueAddress: body.venueAddress || null,
      mapsUrl: body.mapsUrl || null,
      theme: body.theme || "classic-gold",
      musicUrl: body.musicUrl || null,
      coverImageUrl: body.coverImageUrl || null,
      coupleArtUrl: body.coupleArtUrl || null,
      cardColor: body.cardColor || null,
      cardTitle: body.cardTitle || null,
      cardSubtitle: body.cardSubtitle || null,
      showCardNames: body.showCardNames ?? true,
      hideCardArt: body.hideCardArt ?? false,
      cardImageUrl: body.cardImageUrl || null,
      heroBackgroundUrl: body.heroBackgroundUrl || null,
      heroBackgroundOpacity: body.heroBackgroundOpacity ?? 30,
      cardMode: body.cardMode || "overlay",
      cardAspect: body.cardAspect || "3:4",
      cardRadius: body.cardRadius ?? 16,
      recipientName: body.recipientName || null,
      message: body.message || null,
      bgType: body.bgType || "color",
      bgColor: body.bgColor || null,
      bgColor2: body.bgColor2 || null,
      bgPattern: body.bgPattern || null,
      bgImageUrl: body.bgImageUrl || null,
      bgOverlay: body.bgOverlay ?? 0,
      envelopeColor: body.envelopeColor || null,
      waxColor: body.waxColor || null,
      waxText: body.waxText || null,
      nameFont: body.nameFont || null,
      guestFont: body.guestFont || null,
      bodyFont: body.bodyFont || null,
      cardFont: body.cardFont || null,
      customFonts: body.customFonts || "[]",
      textColor: body.textColor || null,
      accentColor: body.accentColor || null,
      showCountdown: body.showCountdown ?? true,
      showGallery: body.showGallery ?? true,
      showTimeline: body.showTimeline ?? true,
      showRsvp: body.showRsvp ?? true,
      fx: body.fx || "off",
      gallery: { create: body.gallery ?? [] },
      timeline: { create: body.timeline ?? [] },
    },
    include: { gallery: true, timeline: true },
  });

  return NextResponse.json(invitation, { status: 201 });
}
