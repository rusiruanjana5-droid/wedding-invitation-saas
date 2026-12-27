import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string; guestId: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { guestId } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  for (const f of ["name", "phone", "note", "status"]) {
    if (body[f] !== undefined) data[f] = body[f] || null;
  }
  const guest = await prisma.guest.update({ where: { id: guestId }, data });
  return NextResponse.json(guest);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { guestId } = await params;
  await prisma.guest.delete({ where: { id: guestId } });
  return NextResponse.json({ ok: true });
}
