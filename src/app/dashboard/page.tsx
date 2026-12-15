import { AlertTriangle, CheckCircle2, Clock3, FileStack } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/services/application.service";
import { formatDurationHours, formatRupiah, getBadgeClass } from "@/lib/format";
import { UnitChart } from "./unit-chart";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const data = await getDashboardData(user);
  const cards = [
    { label: "Total Pengajuan", value: data.total, icon: FileStack, color: "text-[#0B5394] bg-blue-50" },
    { label: "Sedang Diproses", value: data.active, icon: Clock3, color: "text-amber-700 bg-amber-50" },
    { label: "Selesai / Siap Cair", value: data.final, icon: CheckCircle2, color: "text-emerald-700 bg-emerald-50" },
    { label: "Ditolak / Batal", value: data.rejected, icon: AlertTriangle, color: "text-red-700 bg-red-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0B5394]">Monitoring Pimpinan</h1>
        <p className="text-sm text-slate-500">Ringkasan pengajuan kredit, distribusi unit, dan deteksi titik macet.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div>
                <div className="text-xs font-bold uppercase text-slate-400">{c.label}</div>
                <div className="mt-1 text-3xl font-extrabold text-slate-900">{c.value}</div>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold uppercase tracking-wide text-[#0B5394]">
          Distribusi Pengajuan per Unit
        </h2>
        <UnitChart data={data.units.map((u) => ({ code: u.code, count: u._count.applications }))} />
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold uppercase tracking-wide text-[#0B5394]">
          Titik Macet / Bottleneck
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="p-3">No. Register</th>
                <th className="p-3">Debitur</th>
                <th className="p-3">Unit</th>
                <th className="p-3">Status</th>
                <th className="p-3">Durasi Diam</th>
                <th className="p-3">Plafon</th>
              </tr>
            </thead>
            <tbody>
              {data.applications.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                  <td className="p-3 font-mono text-xs font-bold text-[#0B5394]">{a.registrationNumber}</td>
                  <td className="p-3 font-semibold text-slate-800">{a.debtorName}</td>
                  <td className="p-3 text-slate-600">{a.unit.code}</td>
                  <td className="p-3">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getBadgeClass(a.currentStatus.badgeColor)}`}>
                      {a.currentStatus.name}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-amber-700">{formatDurationHours(a.lastActionAt)}</td>
                  <td className="p-3 text-slate-700">{formatRupiah(Number(a.plafond))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.applications.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">Belum ada pengajuan aktif.</p>
          )}
        </div>
      </section>
    </div>
  );
}
