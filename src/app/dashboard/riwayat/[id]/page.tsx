import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown, Printer } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatWIB, getBadgeClass } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { CopyRegButton } from "@/components/ui/DataTable";
import { uiSecondaryBtnCls } from "@/components/ui/FormPrimitives";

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
    <div className="space-y-6">
      <PageHeader
        title="Linimasa Register Kredit"
        description={`${app.debtorName} · ${formatRupiah(Number(app.plafond))}`}
        actions={
          <Link href="/dashboard/riwayat" className={uiSecondaryBtnCls}>
            <ArrowLeft className="h-4 w-4 shrink-0" />
            Kembali ke Riwayat
          </Link>
        }
      />

      <SectionCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-sm font-bold text-[#0B5394]">{app.registrationNumber}</span>
              <CopyRegButton text={app.registrationNumber} />
              <Link
                href={`/dashboard/registrasi/${app.id}/cetak-barcode`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-bold text-[#0B5394] transition hover:bg-slate-100"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak Barcode
              </Link>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Jenis Kredit: <span className="font-semibold text-slate-900">{app.creditType.name}</span>
              {" · "}Kategori Pengajuan: <span className="font-semibold text-slate-900">{app.applicationCategory?.name ?? "-"}</span>
            </p>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getBadgeClass(app.currentStatus.badgeColor)}`}>
            {app.currentStatus.name}
          </span>
        </div>
      </SectionCard>

      <SectionCard>
        <h2 className="mb-4 text-xs font-extrabold uppercase tracking-wider text-[#0B5394]">◷ Linimasa Proses</h2>
        <ol className="relative border-l-2 border-[#65A30D] pl-6">
          {app.histories.map((h, i) => {
            const prevStatus = i > 0 ? app.histories[i - 1].status.name : null;
            const isHandover = h.note?.startsWith("Serah terima / Lanjut Proses");
            const isNoteOnly = !isHandover && prevStatus === h.status.name;
            return (
              <li key={h.id} className="relative pb-7 last:pb-0">
                <span className="absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-white bg-[#65A30D]" />
                <div className="flex flex-wrap items-center gap-2">
                  {isHandover ? (
                    <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      Serah Terima
                    </span>
                  ) : isNoteOnly ? (
                    <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                      Catatan
                    </span>
                  ) : (
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getBadgeClass(h.status.badgeColor)}`}>
                      {h.status.name}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500">{formatWIB(h.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {h.user.fullName} · {h.user.role.replaceAll("_", " ")} · {h.unit.name}
                </p>
                {h.note && (
                  <div className="mt-2 w-full max-w-full overflow-hidden rounded-lg border-2 border-slate-300 bg-slate-50 p-3">
                    <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm text-slate-700">{h.note}</p>
                  </div>
                )}
                {h.documents.length > 0 && (
                  <div className="mt-2 text-xs font-semibold text-[#0B5394]">
                    Lampiran:
                    {h.documents.map((d) => (
                      <a key={d.id} href={d.fileUrl} target="_blank" className="ml-2 underline">{d.fileName}</a>
                    ))}
                  </div>
                )}
                {i < app.histories.length - 1 && (
                  <ChevronDown className="absolute -bottom-1 -left-[9px] h-4 w-4 rounded-full bg-white text-[#65A30D]" />
                )}
              </li>
            );
          })}
        </ol>
      </SectionCard>
    </div>
  );
}
