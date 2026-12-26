import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  for (const f of [
    "name", "envelopeColor", "flapStyle", "cardBgColor", "accentColor",
    "waxColor", "nameFont", "coupleArtStyle", "coupleArtUrl", "cardImageUrl",
    "cardMode", "cardAspect",
  ]) {
    if (body[f] !== undefined)
      data[f] =
        body[f] ||
        (f === "flapStyle" ? "classic" : f === "coupleArtStyle" ? "svg" : null);
  }
  if (body.cardRadius !== undefined)
    data.cardRadius = Number(body.cardRadius) || 16;
  const template = await prisma.cardTemplate.update({ where: { id }, data });
  return NextResponse.json(template);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.cardTemplate.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
