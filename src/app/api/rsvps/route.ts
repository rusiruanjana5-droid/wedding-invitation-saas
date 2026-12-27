import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const invitationId = req.nextUrl.searchParams.get("invitationId");
  if (!invitationId) {
    return NextResponse.json({ error: "invitationId required" }, { status: 400 });
  }
  const rsvps = await prisma.rsvp.findMany({
    where: { invitationId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rsvps);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.invitationId || !body.guestName) {
    return NextResponse.json(
      { error: "invitationId and guestName are required" },
      { status: 400 }
    );
  }

  const invitation = await prisma.invitation.findUnique({
    where: { id: body.invitationId },
    select: { id: true },
  });
  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  const rsvp = await prisma.rsvp.create({
    data: {
      invitationId: body.invitationId,
      guestName: body.guestName,
      attending: Boolean(body.attending),
      guests: body.attending ? Math.max(1, Number(body.guests) || 1) : 0,
      message: body.message || null,
    },
  });

  // Sync matching guest-list entry to accepted/declined
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const target = norm(String(body.guestName));
  const guests = await prisma.guest.findMany({
    where: { invitationId: body.invitationId },
  });
  const match = guests.find((g) => norm(g.name) === target);
  if (match) {
    await prisma.guest.update({
      where: { id: match.id },
      data: {
        status: body.attending ? "accepted" : "declined",
        rsvpId: rsvp.id,
        respondedAt: new Date(),
      },
    });
  }

  return NextResponse.json(rsvp, { status: 201 });
}
