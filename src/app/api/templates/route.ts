import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const templates = await prisma.cardTemplate.findMany({
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(templates);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const template = await prisma.cardTemplate.create({
    data: {
      name: body.name,
      envelopeColor: body.envelopeColor || null,
      flapStyle: body.flapStyle || "classic",
      cardBgColor: body.cardBgColor || null,
      accentColor: body.accentColor || null,
      waxColor: body.waxColor || null,
      nameFont: body.nameFont || null,
      coupleArtStyle: body.coupleArtStyle || "svg",
      coupleArtUrl: body.coupleArtUrl || null,
      cardImageUrl: body.cardImageUrl || null,
      cardMode: body.cardMode || "overlay",
      cardAspect: body.cardAspect || "3:4",
      cardRadius: body.cardRadius ?? 16,
    },
  });
  return NextResponse.json(template, { status: 201 });
}
