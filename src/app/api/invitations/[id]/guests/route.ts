import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const [guests, rsvps] = await Promise.all([
    prisma.guest.findMany({
      where: { invitationId: id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.rsvp.findMany({ where: { invitationId: id } }),
  ]);

  // Reconcile: derive status from matching RSVPs for guests still pending/viewed
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const rsvpByName = new Map(rsvps.map((r) => [norm(r.guestName), r]));
  const reconciled = guests.map((g) => {
    const rsvp = rsvpByName.get(norm(g.name));
    if (rsvp && (g.status === "pending" || g.status === "viewed" || g.status === "rsvpd")) {
      return {
        ...g,
        status: rsvp.attending ? "accepted" : "declined",
        rsvpId: rsvp.id,
        respondedAt: rsvp.createdAt,
      };
    }
    return g;
  });

  return NextResponse.json(reconciled);
}

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const inv = await prisma.invitation.findUnique({ where: { id } });
  if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Bulk: { guests: [{name, phone?, note?}, ...] } or single { name, phone?, note? }
  const items: { name: string; phone?: string; note?: string }[] = Array.isArray(
    body.guests
  )
    ? body.guests
    : [{ name: body.name, phone: body.phone, note: body.note }];

  const cleaned = items
    .map((g) => ({
      name: String(g.name ?? "").trim(),
      phone: g.phone ? String(g.phone).trim() : null,
      note: g.note ? String(g.note).trim() : null,
    }))
    .filter((g) => g.name);

  if (cleaned.length === 0) {
    return NextResponse.json({ error: "No guest names provided" }, { status: 400 });
  }

  const created = await prisma.guest.createMany({
    data: cleaned.map((g) => ({ ...g, invitationId: id })),
  });

  return NextResponse.json({ created: created.count }, { status: 201 });
}
