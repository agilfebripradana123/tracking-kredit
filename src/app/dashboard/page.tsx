import { AlertTriangle, CheckCircle2, Clock3, FileStack } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/services/application.service";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { UnitChart } from "./unit-chart";
import { DashboardTables } from "./dashboard-tables";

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
      <PageHeader
        title={user.role === "CUSTOMER_SERVICE" ? "Dashboard" : "Register Masuk"}
        description="Ringkasan pengajuan kredit, distribusi unit, dan deteksi titik macet."
      />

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

      <SectionCard>
        <h2 className="mb-4 text-base font-extrabold uppercase tracking-wide text-[#0B5394]">Distribusi Pengajuan per Unit</h2>
        <UnitChart data={data.units.map((u) => ({ code: u.code, count: u._count.applications }))} />
      </SectionCard>

      <DashboardTables
        applications={data.applications.map((a) => ({ ...a, plafond: Number(a.plafond), lastActionAt: a.lastActionAt.toISOString() }))}
        units={data.units}
      />
    </div>
  );
}
