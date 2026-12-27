import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatWeddingDate } from "@/lib/utils";
import DeleteButton from "./DeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const invitations = await prisma.invitation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { rsvps: true } },
      rsvps: { select: { attending: true, guests: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl overflow-x-hidden px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Wedding Invitations</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your digital invitations</p>
        </div>
        <div className="flex shrink-0 gap-2">
        <Link
          href="/admin/templates"
          className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:px-4 sm:py-2 sm:text-sm"
        >
          Templates
        </Link>
        <Link
          href="/admin/new"
          className="whitespace-nowrap rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 sm:px-4 sm:py-2 sm:text-sm"
        >
          + New Invitation
        </Link>
        </div>
      </div>

      {invitations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
          No invitations yet. Create your first one!
        </div>
      ) : (
        <>
        {/* Mobile: stacked cards */}
        <div className="space-y-3 md:hidden">
          {invitations.map((inv) => {
            const attendingGuests = inv.rsvps
              .filter((r) => r.attending)
              .reduce((sum, r) => sum + r.guests, 0);
            return (
              <div
                key={inv.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-slate-800">
                    {inv.brideName} &amp; {inv.groomName}
                  </p>
                  <DeleteButton id={inv.id} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatWeddingDate(inv.weddingDate)}
                </p>
                <Link
                  href={`/invite/${inv.slug}`}
                  target="_blank"
                  className="mt-2 inline-block break-all rounded-md bg-slate-50 px-2 py-1 text-xs text-indigo-600"
                >
                  /invite/{inv.slug}
                </Link>
                <p className="mt-2 text-xs text-slate-500">
                  {inv._count.rsvps} responses · {attendingGuests} guests
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/admin/${inv.id}`}
                    className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/invite/${inv.slug}?preview=1`}
                    target="_blank"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Preview
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop: table */}
        <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Couple</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">RSVPs</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invitations.map((inv) => {
                const attendingGuests = inv.rsvps
                  .filter((r) => r.attending)
                  .reduce((sum, r) => sum + r.guests, 0);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {inv.brideName} &amp; {inv.groomName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatWeddingDate(inv.weddingDate)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/invite/${inv.slug}`}
                        target="_blank"
                        className="text-indigo-600 hover:underline"
                      >
                        /invite/{inv.slug}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {inv._count.rsvps} responses · {attendingGuests} guests
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/${inv.id}`}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/invite/${inv.slug}?preview=1`}
                          target="_blank"
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          Preview
                        </Link>
                        <DeleteButton id={inv.id} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
