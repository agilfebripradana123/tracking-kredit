import { getCurrentUser } from "@/lib/auth";
import { listApplications } from "@/services/application.service";
import { PageHeader } from "@/components/ui/PageHeader";
import { RiwayatTable } from "./riwayat-table";

export default async function RiwayatPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  const rows = await listApplications(user, params.search);
  return (
    <div className="space-y-6">
      <PageHeader title="Riwayat Register Kredit" description="Daftar seluruh register kredit dan buka linimasa prosesnya." />
      <RiwayatTable rows={rows.map((r) => ({ ...r, plafond: Number(r.plafond), createdAt: r.createdAt.toISOString() }))} />
    </div>
  );
}
