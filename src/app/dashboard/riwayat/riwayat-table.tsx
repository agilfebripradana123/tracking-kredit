"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTableControls } from "@/hooks/useTableControls";
import { CopyRegButton, EmptyState, Pagination, SortableHeader, TableToolbar } from "@/components/ui/DataTable";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { formatRupiah, getBadgeClass } from "@/lib/format";

type Row = {
  id: string;
  registrationNumber: string;
  debtorName: string;
  debtorAddress: string;
  plafond: string | number;
  createdAt: string | Date;
  createdById: string;
  currentStatus: { code: string; name: string; badgeColor: string };
};

export function RiwayatTable({
  rows,
  currentUserId,
  currentUserRole,
}: {
  rows: Row[];
  currentUserId: string;
  currentUserRole: string;
}) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);

  const table = useTableControls(
    rows,
    (r, k) =>
      ({
        registrationNumber: r.registrationNumber,
        debtorName: r.debtorName,
        debtorAddress: r.debtorAddress,
        plafond: Number(r.plafond),
        status: r.currentStatus.name,
        createdAt: new Date(r.createdAt).getTime(),
      })[k],
    "createdAt",
    "desc",
  );

  function canDelete(r: Row) {
    if (currentUserRole === "SUPER_ADMIN") return true;
    return currentUserRole === "CUSTOMER_SERVICE" && r.createdById === currentUserId && r.currentStatus.code === "REGISTRASI_BARU";
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/applications/${deleteTarget.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Gagal menghapus pengajuan.");
        return;
      }
      toast.success(`Pengajuan ${deleteTarget.registrationNumber} berhasil dihapus.`);
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm">
      <TableToolbar
        query={table.query}
        onQueryChange={table.setSearch}
        placeholder="Cari nama / nomor register..."
        hasFilter={!!table.query}
        onReset={table.reset}
      />
      <div className="w-full overflow-x-auto rounded-xl border-2 border-slate-300">
        <table className="w-full min-w-[820px] divide-y-2 divide-slate-200 text-left text-sm">
          <thead>
            <tr>
              <SortableHeader label="No. Register" sortKey="registrationNumber" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Nama" sortKey="debtorName" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Alamat" sortKey="debtorAddress" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Plafon" sortKey="plafond" align="right" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Status Kredit" sortKey="status" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Tanggal" sortKey="createdAt" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <th className="sticky top-0 z-10 bg-slate-100/95 px-4 py-3.5 text-center text-xs font-extrabold uppercase text-slate-600">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {table.visible.map((a) => (
              <tr key={a.id} className="even:bg-slate-50/60 hover:bg-blue-50/60 transition-colors">
                <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0B5394]">
                  <span className="inline-flex items-center gap-1">
                    {a.registrationNumber}
                    <CopyRegButton text={a.registrationNumber} />
                  </span>
                </td>
                <td className="px-4 py-3.5 font-semibold">{a.debtorName}</td>
                <td title={a.debtorAddress} className="max-w-xs px-4 py-3.5">
                  <div className="line-clamp-2">{a.debtorAddress}</div>
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums">{formatRupiah(Number(a.plafond))}</td>
                <td className="px-4 py-3.5">
                  <span title={a.currentStatus.name} className={`inline-flex max-w-[220px] items-center truncate rounded-full border px-2.5 py-1 text-xs font-semibold ${getBadgeClass(a.currentStatus.badgeColor)}`}>
                    {a.currentStatus.name}
                  </span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">{new Date(a.createdAt).toLocaleDateString("id-ID")}</td>
                <td className="px-4 py-3.5 text-center">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      href={`/dashboard/riwayat/${a.id}`}
                      className="inline-flex h-8 items-center rounded-lg bg-[#0B5394] px-3 text-xs font-bold text-white hover:bg-[#083B6B] whitespace-nowrap"
                    >
                      Riwayat
                    </Link>
                    {canDelete(a) && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        title="Hapus pengajuan"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 text-xs font-bold text-red-700 hover:bg-red-100 whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.visible.length === 0 && <EmptyState onReset={table.reset} />}
      <Pagination page={table.page} totalPages={table.totalPages} total={table.total} pageSize={table.pageSize} onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />
      <ConfirmModal
        open={!!deleteTarget}
        title="Hapus Pengajuan?"
        description={deleteTarget ? `Pengajuan ${deleteTarget.registrationNumber} (${deleteTarget.debtorName}) akan dihapus permanen.` : ""}
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
