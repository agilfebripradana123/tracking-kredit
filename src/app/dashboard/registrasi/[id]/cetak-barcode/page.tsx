import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatWIB } from "@/lib/format";
import { CopyRegButton } from "@/components/ui/DataTable";
import { BarcodePrintClient } from "./print-client";

export default async function CetakBarcodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const app = await prisma.creditApplication.findUnique({
    where: { id },
    include: { unit: true, creditType: true },
  });
  if (!app) notFound();
  return (
    <div className="mx-auto max-w-3xl bg-white p-8 shadow-sm print:shadow-none">
      <div className="flex items-start justify-between border-b pb-4">
        <div>
          <h1 className="text-lg font-bold text-[#0D47A1]">PT BPR BANK WONOSOBO (PERSERODA)</h1>
          <p className="text-xs text-slate-500">Blanko Register Pengajuan Kredit</p>
        </div>
        <BarcodePrintClient registrationNumber={app.registrationNumber} />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-1"><b>No. Register:</b> <span>{app.registrationNumber}</span><span className="print:hidden"><CopyRegButton text={app.registrationNumber} /></span></div>
        <div><b>Tanggal:</b> {formatWIB(app.createdAt)}</div>
        <div><b>Nama Debitur:</b> {app.debtorName}</div>
        <div><b>Unit:</b> {app.unit.name}</div>
        <div><b>Jenis Kredit:</b> {app.creditType.name}</div>
        <div><b>Plafon / Tenor:</b> {formatRupiah(Number(app.plafond))} / {app.tenorMonths} bln</div>
      </div>
    </div>
  );
}
