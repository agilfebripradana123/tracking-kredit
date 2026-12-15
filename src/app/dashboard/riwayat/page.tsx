import { getCurrentUser } from "@/lib/auth";
import { listApplications } from "@/services/application.service";
import { RiwayatTable } from "./riwayat-table";

export default async function RiwayatPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  const rows = await listApplications(user, params.search);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold uppercase tracking-wide text-[#0B5394]">RIWAYAT REGISTER KREDIT</h1>
      <RiwayatTable rows={rows.map((r) => ({ ...r, plafond: Number(r.plafond), createdAt: r.createdAt.toISOString() }))} />
    </div>
  );
}
