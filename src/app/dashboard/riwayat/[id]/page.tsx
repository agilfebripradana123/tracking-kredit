import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatWIB, getBadgeClass } from "@/lib/format";

export default async function TimelinePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { id } = await params;
  const app = await prisma.creditApplication.findFirst({
    where: { id, ...(user.isHeadOffice || user.role === "SUPER_ADMIN" || user.role === "DIREKSI" ? {} : { unitId: user.unitId }) },
    include: {
      histories: { orderBy: { createdAt: "asc" }, include: { status: true, user: true, unit: true, documents: true } },
      currentStatus: true,
      creditType: true,
      applicationCategory: true,
    },
  });
  if (!app) notFound();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl bg-[#D1D9E6] p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold uppercase text-[#0B5394]">◷ LINIMASA</h1>
        <p className="mt-1 font-mono text-sm font-bold text-slate-800">{app.registrationNumber}</p>
        <p className="text-sm font-semibold text-slate-700">{app.debtorName} · {formatRupiah(Number(app.plafond))}</p>
        <p className="mt-1 text-sm text-slate-700">
          Jenis Kredit: <span className="font-bold">{app.creditType.name}</span>
          {" · "}Kategori Pengajuan: <span className="font-bold">{app.applicationCategory?.name ?? "-"}</span>
        </p>
      </div>
      <div className="rounded-2xl bg-[#D1D9E6] p-6">
        <ol className="relative border-l-2 border-[#65A30D] pl-6">
          {app.histories.map((h, i) => (
            <li key={h.id} className="relative pb-8 last:pb-0">
              <span className="absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-white bg-[#65A30D]" />
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getBadgeClass(h.status.badgeColor)}`}>
                  {h.status.name}
                </span>
                <span className="text-xs font-semibold text-slate-600">{formatWIB(h.createdAt)}</span>
              </div>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {h.user.fullName} · {h.user.role.replaceAll("_", " ")} · {h.unit.name}
              </p>
              {h.note && <div className="mt-2 w-full max-w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-3"><p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm text-slate-700">{h.note}</p></div>}
              {h.documents.length > 0 && (
                <div className="mt-2 text-xs font-semibold text-[#0B5394]">
                  Lampiran:
                  {h.documents.map((d) => (
                    <a key={d.id} href={d.fileUrl} target="_blank" className="ml-2 underline">{d.fileName}</a>
                  ))}
                </div>
              )}
              {i < app.histories.length - 1 && <span className="absolute -bottom-1 -left-[25px] text-[#65A30D]">▼</span>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
