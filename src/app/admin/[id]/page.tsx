import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatWeddingDate } from "@/lib/utils";
import InvitationForm from "../InvitationForm";
import { invitationToForm } from "@/lib/invitation-helpers";
import DeleteButton from "../DeleteButton";
import PreviewFrame from "./PreviewFrame";
import SharePanel from "./SharePanel";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export default async function EditInvitationPage({ params }: Params) {
  const { id } = await params;
  const inv = await prisma.invitation.findUnique({
    where: { id },
    include: {
      gallery: { orderBy: { sortOrder: "asc" } },
      timeline: { orderBy: { sortOrder: "asc" } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!inv) notFound();

  const attendingCount = inv.rsvps.filter((r) => r.attending).length;
  const totalGuests = inv.rsvps
    .filter((r) => r.attending)
    .reduce((sum, r) => sum + r.guests, 0);
  const shareUrl = `/invite/${inv.slug}`;

  return (
    <div className="mx-auto max-w-5xl overflow-x-hidden px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/admin"
        className="mb-4 inline-block text-sm text-indigo-600 hover:underline"
      >
        ← Back to Invitations
      </Link>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-slate-900">
            {inv.brideName} &amp; {inv.groomName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {formatWeddingDate(inv.weddingDate)} ·{" "}
            <Link href={shareUrl} target="_blank" className="break-all text-indigo-600 hover:underline">
              {shareUrl}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${shareUrl}?preview=1`}
            target="_blank"
            className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:px-4 sm:py-2 sm:text-sm"
          >
            Preview
          </Link>
          <Link
            href={shareUrl}
            target="_blank"
            className="whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 sm:px-4 sm:py-2 sm:text-sm"
          >
            Open Invite
          </Link>
          <DeleteButton id={inv.id} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <InvitationForm initial={invitationToForm(inv)} invitationId={inv.id} />
        </div>

        {/* Share + Guest list + RSVP panel */}
        <aside className="space-y-6 lg:col-span-1">
          <SharePanel slug={inv.slug} defaultRecipient={inv.recipientName} />
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-800">RSVP Summary</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-2xl font-bold text-slate-900">{inv.rsvps.length}</p>
                <p className="text-xs text-slate-500">Responses</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="text-2xl font-bold text-emerald-700">{attendingCount}</p>
                <p className="text-xs text-slate-500">Attending</p>
              </div>
              <div className="col-span-2 rounded-lg bg-indigo-50 p-3">
                <p className="text-2xl font-bold text-indigo-700">{totalGuests}</p>
                <p className="text-xs text-slate-500">Total Headcount</p>
              </div>
            </div>

            <h3 className="mt-6 text-sm font-semibold text-slate-700">Responses</h3>
            <div className="mt-3 max-h-96 space-y-3 overflow-y-auto pr-1">
              {inv.rsvps.length === 0 && (
                <p className="text-sm text-slate-400">No RSVPs yet.</p>
              )}
              {inv.rsvps.map((r) => (
                <div key={r.id} className="rounded-lg border border-slate-100 p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">{r.guestName}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.attending
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {r.attending ? `Yes · ${r.guests}` : "No"}
                    </span>
                  </div>
                  {r.message && (
                    <p className="mt-1 text-xs text-slate-500">{r.message}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-10">
        <PreviewFrame slug={inv.slug} />
      </div>
    </div>
  );
}
