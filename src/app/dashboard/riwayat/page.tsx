import { FileSpreadsheet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listApplications } from "@/services/application.service";
import { PageHeader } from "@/components/ui/PageHeader";
import { uiSuccessBtnCls } from "@/components/ui/FormPrimitives";
import { RiwayatTable } from "./riwayat-table";

export default async function RiwayatPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  const rows = await listApplications(user, params.search);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Register Kredit"
        description="Daftar seluruh register kredit dan buka linimasa prosesnya."
        actions={
          <a href="/api/applications/export" download className={uiSuccessBtnCls}>
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            Export Excel (.xlsx)
          </a>
        }
      />
      <RiwayatTable
        rows={rows.map((r) => ({ ...r, plafond: Number(r.plafond), createdAt: r.createdAt.toISOString() }))}
        currentUserId={user.userId}
        currentUserRole={user.role}
      />
    </div>
  );
}
