import Link from "next/link";
import { prisma } from "@/lib/prisma";
import TemplateForm, { type TemplateData } from "./TemplateForm";
import TemplateDeleteButton from "./TemplateDeleteButton";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const templates = await prisma.cardTemplate.findMany({
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <Link href="/admin" className="text-sm text-indigo-600 hover:underline">
          ← Back to Invitations
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Card Templates
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Reusable opening-card designs. Apply them from any invitation's
          Design &amp; Customization section.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Existing templates */}
        <div className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Saved Templates ({templates.length})
          </h2>
          <div className="space-y-3">
            {templates.length === 0 && (
              <p className="text-sm text-slate-400">No templates yet.</p>
            )}
            {templates.map((t) => {
              const env = t.envelopeColor || "#a8842c";
              const card = t.cardBgColor || "#fffdf6";
              return (
                <details
                  key={t.id}
                  className="rounded-xl border border-slate-200 bg-white"
                >
                  <summary className="flex cursor-pointer items-center gap-3 p-4">
                    <span
                      className="relative block h-10 w-14 shrink-0 overflow-hidden rounded"
                      style={{ background: env }}
                    >
                      <span
                        className="absolute inset-x-0 top-0"
                        style={{
                          height: "60%",
                          background: env,
                          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                        }}
                      />
                      <span
                        className="absolute left-1/2 top-2.5 h-5 w-7 -translate-x-1/2 rounded-sm border border-slate-300"
                        style={{ background: card }}
                      />
                    </span>
                    <span className="flex-1 text-sm font-medium text-slate-800">
                      {t.name}
                    </span>
                    <TemplateDeleteButton id={t.id} />
                  </summary>
                  <div className="border-t border-slate-100 p-4">
                    <TemplateForm
                      templateId={t.id}
                      initial={t as TemplateData}
                    />
                  </div>
                </details>
              );
            })}
          </div>
        </div>

        {/* New template */}
        <div className="lg:col-span-3">
          <div className="rounded-xl border border-indigo-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-slate-800">New Template</h2>
            <TemplateForm />
          </div>
        </div>
      </div>
    </div>
  );
}
