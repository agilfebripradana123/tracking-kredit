import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/services/application.service";
import { formatDurationHours, formatRupiah, getBadgeClass } from "@/lib/format";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const data = await getDashboardData(user);
  const cards = [
    ["Total Pengajuan", data.total],
    ["Sedang Diproses", data.active],
    ["Selesai / Siap Cair", data.final],
    ["Ditolak / Batal", data.rejected],
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold uppercase tracking-wide text-[#0B5394]">MONITORING PIMPINAN</h1>
      <div className="grid gap-4 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl bg-[#D1D9E6] p-5">
            <div className="text-xs font-extrabold uppercase text-[#0B5394]">{label}</div>
            <div className="mt-2 text-3xl font-extrabold text-[#0B5394]">{value}</div>
          </div>
        ))}
      </div>
      <section className="rounded-2xl bg-[#D1D9E6] p-5">
        <h2 className="mb-4 text-base font-extrabold uppercase text-[#0B5394]">Titik Macet / Bottleneck</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#B8C4D4] text-xs font-extrabold uppercase text-[#0B5394]">
              <tr><th className="p-3">No. Register</th><th className="p-3">Debitur</th><th className="p-3">Unit</th><th className="p-3">Status</th><th className="p-3">Diam</th><th className="p-3">Plafon</th></tr>
            </thead>
            <tbody>
              {data.applications.map((a) => (
                <tr key={a.id} className="border-b border-slate-400 last:border-0">
                  <td className="p-3 font-mono text-xs font-bold">{a.registrationNumber}</td>
                  <td className="p-3 font-bold">{a.debtorName}</td>
                  <td className="p-3">{a.unit.code}</td>
                  <td className="p-3"><span className={`rounded-full border px-2 py-1 text-xs font-bold ${getBadgeClass(a.currentStatus.badgeColor)}`}>{a.currentStatus.name}</span></td>
                  <td className="p-3 font-bold text-amber-800">{formatDurationHours(a.lastActionAt)}</td>
                  <td className="p-3">{formatRupiah(Number(a.plafond))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.applications.length === 0 && <p className="py-8 text-center text-slate-600">Belum ada pengajuan aktif.</p>}
        </div>
      </section>
      <section className="rounded-2xl bg-[#D1D9E6] p-5">
        <h2 className="mb-4 text-base font-extrabold uppercase text-[#0B5394]">Distribusi per Unit</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.units.map((unit) => (
            <div key={unit.id} className="rounded-xl bg-[#E2E8F0] p-3">
              <div className="font-extrabold text-[#0B5394]">{unit.code}</div>
              <div className="text-xs text-slate-600">{unit.name}</div>
              <div className="mt-1 text-xl font-extrabold text-[#0B5394]">{unit._count.applications}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
