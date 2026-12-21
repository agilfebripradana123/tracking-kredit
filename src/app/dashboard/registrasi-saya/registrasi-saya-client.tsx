"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useTableControls } from "@/hooks/useTableControls";
import { CopyRegButton, EmptyState, Pagination, SortableHeader, TableToolbar } from "@/components/ui/DataTable";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { uiInputCls, uiLabelCls, uiPrimaryBtnCls, uiSecondaryBtnCls, uiSelectCls } from "@/components/ui/FormPrimitives";
import { formatRupiah, getBadgeClass } from "@/lib/format";

type Row = {
  id: string;
  registrationNumber: string;
  debtorName: string;
  debtorAddress: string;
  debtorPhone: string;
  plafond: number;
  tenorMonths: number;
  creditTypeId: string;
  applicationCategoryId: string | null;
  createdAt: string;
  currentStatus: { code: string; name: string; badgeColor: string };
};

type Option = { id: string; name: string };

export function RegistrasiSayaClient({
  rows,
  creditTypes,
  applicationCategories,
  userRole,
}: {
  rows: Row[];
  creditTypes: Option[];
  applicationCategories: Option[];
  userRole: string;
}) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [debtorName, setDebtorName] = useState("");
  const [debtorAddress, setDebtorAddress] = useState("");
  const [debtorPhone, setDebtorPhone] = useState("");
  const [plafond, setPlafond] = useState("");
  const [tenorMonths, setTenorMonths] = useState("");
  const [creditTypeId, setCreditTypeId] = useState("");
  const [applicationCategoryId, setApplicationCategoryId] = useState("");

  const table = useTableControls(
    rows,
    (r, k) =>
      ({
        registrationNumber: r.registrationNumber,
        debtorName: r.debtorName,
        plafond: r.plafond,
        status: r.currentStatus.name,
        createdAt: new Date(r.createdAt).getTime(),
      })[k],
    "createdAt",
    "desc",
  );

  function canModify(r: Row) {
    return userRole === "SUPER_ADMIN" || r.currentStatus.code === "REGISTRASI_BARU";
  }

  function openEdit(r: Row) {
    setEditTarget(r);
    setDebtorName(r.debtorName);
    setDebtorAddress(r.debtorAddress);
    setDebtorPhone(r.debtorPhone);
    setPlafond(new Intl.NumberFormat("id-ID").format(r.plafond));
    setTenorMonths(String(r.tenorMonths));
    setCreditTypeId(r.creditTypeId);
    setApplicationCategoryId(r.applicationCategoryId || "");
  }

  function handlePlafondChange(val: string) {
    const digits = val.replace(/\D/g, "");
    setPlafond(digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "");
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/applications/${editTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          debtorName,
          debtorAddress,
          debtorPhone,
          plafond: Number(plafond.replace(/\D/g, "")),
          tenorMonths: Number(tenorMonths),
          creditTypeId,
          applicationCategoryId: applicationCategoryId || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Gagal memperbarui pengajuan.");
        return;
      }
      toast.success(`Pengajuan ${editTarget.registrationNumber} berhasil diperbarui.`);
      setEditTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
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
        <table className="w-full min-w-[780px] divide-y-2 divide-slate-200 text-left text-sm">
          <thead>
            <tr>
              <SortableHeader label="No. Register" sortKey="registrationNumber" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Nama" sortKey="debtorName" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Plafon" sortKey="plafond" align="right" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
              <SortableHeader label="Status" sortKey="status" activeKey={table.sortKey} direction={table.direction} onSort={table.sort} />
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
                <td className="px-4 py-3.5 text-right tabular-nums">{formatRupiah(a.plafond)}</td>
                <td className="px-4 py-3.5">
                  <span title={a.currentStatus.name} className={`inline-flex max-w-[220px] items-center truncate rounded-full border px-2.5 py-1 text-xs font-semibold ${getBadgeClass(a.currentStatus.badgeColor)}`}>
                    {a.currentStatus.name}
                  </span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">{new Date(a.createdAt).toLocaleDateString("id-ID")}</td>
                <td className="px-4 py-3.5 text-center">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      href={`/dashboard/tracking?registration=${encodeURIComponent(a.registrationNumber)}`}
                      className="inline-flex h-8 items-center rounded-lg bg-[#0B5394] px-3 text-xs font-bold text-white hover:bg-[#083B6B] whitespace-nowrap"
                    >
                      Lacak
                    </Link>
                    {canModify(a) && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(a)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(a)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 text-xs font-bold text-red-700 hover:bg-red-100 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      </>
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

      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0B5394]">Edit Pengajuan</h3>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-500">{editTarget.registrationNumber}</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <div>
                <label className={uiLabelCls}>Nama Debitur</label>
                <input required value={debtorName} onChange={(e) => setDebtorName(e.target.value)} placeholder="Nama lengkap debitur" className={uiInputCls} />
              </div>
              <div>
                <label className={uiLabelCls}>Alamat</label>
                <input required value={debtorAddress} onChange={(e) => setDebtorAddress(e.target.value)} placeholder="Alamat lengkap debitur" className={uiInputCls} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={uiLabelCls}>No. HP Debitur</label>
                  <input required type="tel" value={debtorPhone} onChange={(e) => setDebtorPhone(e.target.value)} placeholder="08xxxxxxxxxx" className={uiInputCls} />
                </div>
                <div>
                  <label className={uiLabelCls}>Plafon</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-bold text-slate-500">Rp</span>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      value={plafond}
                      onChange={(e) => handlePlafondChange(e.target.value)}
                      placeholder="50.000.000"
                      className={`${uiInputCls} pl-10 tabular-nums`}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={uiLabelCls}>Jangka Waktu</label>
                  <div className="relative">
                    <input
                      required
                      type="number"
                      min={1}
                      value={tenorMonths}
                      onChange={(e) => setTenorMonths(e.target.value)}
                      placeholder="12"
                      className={`${uiInputCls} pr-16 tabular-nums`}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-extrabold uppercase text-slate-400">Bulan</span>
                  </div>
                </div>
                <div>
                  <label className={uiLabelCls}>Jenis Kredit</label>
                  <select required value={creditTypeId} onChange={(e) => setCreditTypeId(e.target.value)} className={uiSelectCls}>
                    {creditTypes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={uiLabelCls}>Kategori Pengajuan</label>
                <select value={applicationCategoryId} onChange={(e) => setApplicationCategoryId(e.target.value)} className={uiSelectCls}>
                  <option value="">-- Pilih Kategori --</option>
                  {applicationCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" disabled={saving} onClick={() => setEditTarget(null)} className={uiSecondaryBtnCls}>Batal</button>
                <button type="submit" disabled={saving} className={uiPrimaryBtnCls}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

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
