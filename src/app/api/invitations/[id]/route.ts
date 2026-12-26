import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const invitation = await prisma.invitation.findUnique({
    where: { id },
    include: {
      gallery: { orderBy: { sortOrder: "asc" } },
      timeline: { orderBy: { sortOrder: "asc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!invitation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(invitation);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  const scalarFields = [
    "brideName", "groomName", "venueName", "venueAddress", "mapsUrl",
    "theme", "musicUrl", "coverImageUrl", "coupleArtUrl", "message",
    "cardColor", "cardTitle", "cardSubtitle", "cardImageUrl", "recipientName",
    "heroBackgroundUrl",
    "cardMode", "cardAspect",
    "bgType", "bgColor", "bgColor2", "bgPattern", "bgImageUrl",
    "envelopeColor", "waxColor", "waxText", "nameFont", "textColor",
    "guestFont", "bodyFont", "cardFont", "customFonts",
    "accentColor", "fx",
  ];
  for (const f of scalarFields) {
    if (body[f] !== undefined) data[f] = body[f] || null;
  }
  if (body.bgOverlay !== undefined) data.bgOverlay = Number(body.bgOverlay) || 0;
  if (body.cardRadius !== undefined) data.cardRadius = Number(body.cardRadius) || 16;
  if (body.heroBackgroundOpacity !== undefined)
    data.heroBackgroundOpacity = Math.min(80, Math.max(0, Number(body.heroBackgroundOpacity) || 0));
  for (const f of ["showCountdown", "showGallery", "showTimeline", "showRsvp", "showCardNames", "hideCardArt"]) {
    if (body[f] !== undefined) data[f] = Boolean(body[f]);
  }
  if (body.weddingDate) data.weddingDate = new Date(body.weddingDate);
  if (body.slug) {
    const slug = slugify(body.slug);
    const conflict = await prisma.invitation.findFirst({
      where: { slug, NOT: { id } },
    });
    if (conflict) {
      return NextResponse.json({ error: "Slug already in use" }, { status: 400 });
    }
    data.slug = slug;
  }

  const invitation = await prisma.$transaction(async (tx) => {
    if (body.gallery) {
      await tx.galleryPhoto.deleteMany({ where: { invitationId: id } });
      data.gallery = {
        create: body.gallery.map((p: { url: string; caption?: string }, i: number) => ({
          url: p.url,
          caption: p.caption || null,
          sortOrder: i,
        })),
      };
    }
    if (body.timeline) {
      await tx.timelineEvent.deleteMany({ where: { invitationId: id } });
      data.timeline = {
        create: body.timeline.map(
          (t: { title: string; description?: string; time?: string }, i: number) => ({
            title: t.title,
            description: t.description || null,
            time: t.time || null,
            sortOrder: i,
          })
        ),
      };
    }
    return tx.invitation.update({
      where: { id },
      data,
      include: { gallery: true, timeline: true },
    });
  });

  return NextResponse.json(invitation);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.invitation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
