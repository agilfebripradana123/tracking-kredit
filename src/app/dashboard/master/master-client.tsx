"use client";
import { useEffect, useState } from "react";
import { useTableControls } from "@/hooks/useTableControls";
import { EmptyState, Pagination, SortableHeader, TableToolbar } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { uiInputCls, uiLabelCls, uiPrimaryBtnCls, uiSecondaryBtnCls } from "@/components/ui/FormPrimitives";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pencil, Trash2, X } from "lucide-react";

type Row = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { applications: number };
};
type MasterData = {
  creditTypes: Row[];
  applicationCategories: Row[];
  creditStatuses: { id: string; code: string; name: string; stage: number; allowedRole: string; badgeColor: string; isFinal: boolean; sortOrder: number; slaHours?: number }[];
  units: { id: string; code: string; name: string }[];
  users: { id: string; username: string; fullName: string; role: string; isActive: boolean; unit: { name: string } }[];
};
type Tab = "types" | "categories" | "statuses" | "users";

export function MasterClient() {
  const [tab, setTab] = useState<Tab>("types");
  const [data, setData] = useState<MasterData | null>(null);
  const [msg, setMsg] = useState("");

  // Edit modal state
  const [editing, setEditing] = useState(false);
  const [editRow, setEditRow] = useState<Row | null>(null);
  const [editForm, setEditForm] = useState({ code: "", name: "", description: "", sortOrder: "10", isActive: true });
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Delete confirm state
  const [delTarget, setDelTarget] = useState<{ id: string; name: string; kind: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    const res = await fetch("/api/master");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  const rows = tab === "types" ? data?.creditTypes ?? [] : data?.applicationCategories ?? [];
  const kindLabel = tab === "types" ? "Jenis Kredit" : "Kategori Pengajuan";
  const endpoint = tab === "types" ? "/api/master/credit-types" : "/api/master/application-categories";

  const t = useTableControls(rows, (r, k) => ({
    code: r.code,
    name: r.name,
    sortOrder: r.sortOrder,
    status: r.isActive ? "Aktif" : "Nonaktif",
    usage: String(r._count?.applications ?? 0),
  })[k], "sortOrder");
  const statusTable = useTableControls(data?.creditStatuses ?? [], (r, k) => ({
    stage: r.stage,
    sortOrder: r.sortOrder,
    code: r.code,
    name: r.name,
    allowedRole: r.allowedRole,
    sla: r.slaHours ?? 0,
  })[k], "sortOrder");
  const userTable = useTableControls(data?.users ?? [], (r, k) => ({
    username: r.username,
    fullName: r.fullName,
    role: r.role,
    unit: r.unit.name,
    status: r.isActive ? "Aktif" : "Nonaktif",
  })[k], "username");

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const code = String(f.get("code")).trim();
    const name = String(f.get("name")).trim();
    const description = String(f.get("description")).trim();
    const sortOrder = Number(f.get("sortOrder") || 0);
    if (!code) { setMsg("Kode wajib diisi."); return; }
    if (!name) { setMsg("Nama wajib diisi."); return; }
    setMsg("");
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, name, description: description || null, sortOrder, isActive: true }),
    });
    if (res.ok) {
      form.reset();
      await load();
      setMsg(`${kindLabel} ditambahkan.`);
    } else {
      const err = await res.json().catch(() => ({}));
      setMsg(err.error || `Gagal menambahkan ${kindLabel.toLowerCase()}.`);
    }
  }

  function openEdit(r: Row) {
    setEditRow(r);
    setEditForm({ code: r.code, name: r.name, description: r.description ?? "", sortOrder: String(r.sortOrder), isActive: r.isActive });
    setEditErrors({});
    setEditing(true);
  }

  async function handleSaveEdit() {
    if (!editRow) return;
    const { code, name, description, sortOrder, isActive } = editForm;
    const errors: Record<string, string> = {};
    if (!code.trim()) errors.code = "Kode wajib diisi.";
    if (!name.trim()) errors.name = "Nama wajib diisi.";
    setEditErrors(errors);
    if (Object.keys(errors).length) return;
    setSaving(true);
    try {
      const res = await fetch(`${endpoint}/${editRow.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), name: name.trim(), description: description.trim() || null, sortOrder: Number(sortOrder || 0), isActive }),
      });
      if (res.ok) {
        setEditing(false);
        await load();
        setMsg(`${kindLabel} diperbarui.`);
      } else {
        const err = await res.json().catch(() => ({}));
        const msgL = String(err.error || "").toLowerCase();
        if (msgL.includes("kode")) setEditErrors({ code: err.error });
        else setMsg(err.error || `Gagal memperbarui ${kindLabel.toLowerCase()}.`);
      }
    } finally {
      setSaving(false);
    }
  }

  function openDelete(r: Row) {
    setDelTarget({ id: r.id, name: r.name, kind: kindLabel });
    setDeleting(false);
  }

  async function handleDelete() {
    if (!delTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`${endpoint}/${delTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDelTarget(null);
        await load();
        setMsg(`${delTarget.kind} "${delTarget.name}" dihapus.`);
      } else {
        const err = await res.json().catch(() => ({}));
        setMsg(err.error || `Gagal menghapus ${delTarget.kind.toLowerCase()}.`);
        setDeleting(false);
      }
    } catch {
      setDeleting(false);
    }
  }

  function statusBadge(active: boolean) {
    return active
      ? "inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"
      : "inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700";
  }

  if (!data) return <p className="text-sm text-slate-500">Memuat master data...</p>;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Master Data"
        description="Kelola jenis kredit, kategori pengajuan, status proses, dan akun user."
        actions={msg ? <span className="text-sm font-medium text-emerald-700">{msg}</span> : undefined}
      />
      <div className="flex flex-wrap gap-2">
        {(["types", "categories", "statuses", "users"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={tab === t ? uiPrimaryBtnCls : uiSecondaryBtnCls}
          >
            {t === "types" ? "Jenis Kredit" : t === "categories" ? "Kategori Pengajuan" : t === "statuses" ? "Status Kredit" : "User & Unit"}
          </button>
        ))}
      </div>

      {tab === "types" && (
        <SectionCard>
          <form onSubmit={handleCreate} className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap items-end">
            <input name="code" placeholder="Kode" required className={`${uiInputCls} sm:w-32`} />
            <input name="name" placeholder={`Nama ${kindLabel}`} required className={`${uiInputCls} flex-1`} />
            <input name="description" placeholder="Deskripsi (opsional)" className={`${uiInputCls} sm:w-48`} />
            <input name="sortOrder" type="number" min={0} defaultValue={10} placeholder="Urutan" className={`${uiInputCls} sm:w-24`} />
            <button className={uiPrimaryBtnCls}>Tambah</button>
          </form>
          <TableToolbar query={t.query} onQueryChange={t.setSearch} placeholder={`Cari kode / nama ${kindLabel.toLowerCase()}...`} hasFilter={!!t.query} onReset={t.reset} />
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr>
                  <SortableHeader label="Kode" sortKey="code" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Nama" sortKey="name" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Deskripsi" sortKey="description" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Urutan" sortKey="sortOrder" align="right" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Status" sortKey="status" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <th className="px-4 py-3.5 text-right tabular-nums text-xs font-extrabold uppercase text-slate-600">Pengajuan</th>
                  <th className="px-4 py-3.5 text-center text-xs font-extrabold uppercase text-slate-600">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {t.visible.map((r) => (
                  <tr key={r.id} className="even:bg-slate-50/60 hover:bg-blue-50/60 transition-colors">
                    <td className="px-4 py-3.5 font-mono">{r.code}</td>
                    <td className="px-4 py-3.5 font-semibold">{r.name}</td>
                    <td className="px-4 py-3.5 text-slate-500">{r.description ?? "—"}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{r.sortOrder}</td>
                    <td className="px-4 py-3.5">{r.isActive ? <span className={statusBadge(true)}>Aktif</span> : <span className={statusBadge(false)}>Nonaktif</span>}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{r._count?.applications ?? 0}</td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(r)}
                          disabled={saving}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0B5394]/30 px-2.5 text-xs font-bold text-[#0B5394] hover:bg-blue-50 whitespace-nowrap"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(r)}
                          disabled={saving || deleting}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0B5394]/30 px-2.5 text-xs font-bold text-[#0B5394] hover:bg-blue-50 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => fetch(`${endpoint}/${r.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !r.isActive, code: r.code, name: r.name, description: r.description ?? null, sortOrder: r.sortOrder }) }).then(async (res) => { if (res.ok) await load(); setMsg(`${kindLabel} ${res.ok ? (r.isActive ? "dinonaktifkan" : "diaktifkan") : "gagal diubah status."}`); })}
                          disabled={saving || deleting}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0B5394]/30 px-2 text-xs font-bold text-[#0B5394] hover:bg-blue-50 whitespace-nowrap"
                        >
                          {r.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!t.visible.length && <EmptyState onReset={t.reset} />}
          <Pagination page={t.page} totalPages={t.totalPages} total={t.total} pageSize={t.pageSize} onPageChange={t.setPage} onPageSizeChange={t.setPageSize} />
        </SectionCard>
      )}

      {tab === "categories" && (
        <SectionCard>
          <form onSubmit={handleCreate} className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap items-end">
            <input name="code" placeholder="Kode" required className={`${uiInputCls} sm:w-32`} />
            <input name="name" placeholder={`Nama ${kindLabel}`} required className={`${uiInputCls} flex-1`} />
            <input name="description" placeholder="Deskripsi (opsional)" className={`${uiInputCls} sm:w-48`} />
            <input name="sortOrder" type="number" min={0} defaultValue={10} placeholder="Urutan" className={`${uiInputCls} sm:w-24`} />
            <button className={uiPrimaryBtnCls}>Tambah</button>
          </form>
          <TableToolbar query={t.query} onQueryChange={t.setSearch} placeholder={`Cari kode / nama ${kindLabel.toLowerCase()}...`} hasFilter={!!t.query} onReset={t.reset} />
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr>
                  <SortableHeader label="Kode" sortKey="code" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Nama" sortKey="name" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Deskripsi" sortKey="description" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Urutan" sortKey="sortOrder" align="right" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <SortableHeader label="Status" sortKey="status" activeKey={t.sortKey} direction={t.direction} onSort={t.sort} />
                  <th className="px-4 py-3.5 text-right tabular-nums text-xs font-extrabold uppercase text-slate-600">Pengajuan</th>
                  <th className="px-4 py-3.5 text-center text-xs font-extrabold uppercase text-slate-600">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {t.visible.map((r) => (
                  <tr key={r.id} className="even:bg-slate-50/60 hover:bg-blue-50/60 transition-colors">
                    <td className="px-4 py-3.5 font-mono">{r.code}</td>
                    <td className="px-4 py-3.5 font-semibold">{r.name}</td>
                    <td className="px-4 py-3.5 text-slate-500">{r.description ?? "—"}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{r.sortOrder}</td>
                    <td className="px-4 py-3.5">{r.isActive ? <span className={statusBadge(true)}>Aktif</span> : <span className={statusBadge(false)}>Nonaktif</span>}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{r._count?.applications ?? 0}</td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(r)}
                          disabled={saving}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0B5394]/30 px-2.5 text-xs font-bold text-[#0B5394] hover:bg-blue-50 whitespace-nowrap"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(r)}
                          disabled={saving || deleting}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0B5394]/30 px-2.5 text-xs font-bold text-[#0B5394] hover:bg-blue-50 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => fetch(`${endpoint}/${r.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !r.isActive, code: r.code, name: r.name, description: r.description ?? null, sortOrder: r.sortOrder }) }).then(async (res) => { if (res.ok) await load(); setMsg(`${kindLabel} ${res.ok ? (r.isActive ? "dinonaktifkan" : "diaktifkan") : "gagal diubah status."}`); })}
                          disabled={saving || deleting}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0B5394]/30 px-2 text-xs font-bold text-[#0B5394] hover:bg-blue-50 whitespace-nowrap"
                        >
                          {r.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!t.visible.length && <EmptyState onReset={t.reset} />}
          <Pagination page={t.page} totalPages={t.totalPages} total={t.total} pageSize={t.pageSize} onPageChange={t.setPage} onPageSizeChange={t.setPageSize} />
        </SectionCard>
      )}

      {tab === "statuses" && (
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <TableToolbar query={statusTable.query} onQueryChange={statusTable.setSearch} placeholder="Cari status / kode / role..." hasFilter={!!statusTable.query} onReset={statusTable.reset} />
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr>
                  <SortableHeader label="Urutan" sortKey="sortOrder" activeKey={statusTable.sortKey} direction={statusTable.direction} onSort={statusTable.sort} />
                  <SortableHeader label="Tahap" sortKey="stage" activeKey={statusTable.sortKey} direction={statusTable.direction} onSort={statusTable.sort} />
                  <SortableHeader label="Kode" sortKey="code" activeKey={statusTable.sortKey} direction={statusTable.direction} onSort={statusTable.sort} />
                  <SortableHeader label="Nama" sortKey="name" activeKey={statusTable.sortKey} direction={statusTable.direction} onSort={statusTable.sort} />
                  <SortableHeader label="Role" sortKey="allowedRole" activeKey={statusTable.sortKey} direction={statusTable.direction} onSort={statusTable.sort} />
                  <SortableHeader label="SLA (Jam)" sortKey="sla" align="right" activeKey={statusTable.sortKey} direction={statusTable.direction} onSort={statusTable.sort} />
                </tr>
              </thead>
              <tbody>
                {statusTable.visible.map((s) => (
                  <tr key={s.id} className="even:bg-slate-50/60 hover:bg-blue-50/60">
                    <td className="px-4 py-3.5">{s.sortOrder}</td>
                    <td className="px-4 py-3.5">{s.stage}</td>
                    <td className="px-4 py-3.5 font-mono text-xs">{s.code}</td>
                    <td className="px-4 py-3.5">{s.name}</td>
                    <td className="px-4 py-3.5 text-xs">{s.allowedRole}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{s.slaHours ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!statusTable.visible.length && <EmptyState onReset={statusTable.reset} />}
          <Pagination page={statusTable.page} totalPages={statusTable.totalPages} total={statusTable.total} pageSize={statusTable.pageSize} onPageChange={statusTable.setPage} onPageSizeChange={statusTable.setPageSize} />
        </div>
      )}

      {tab === "users" && (
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="mb-3 text-xs text-slate-500">Keterangan: tombol <b>Reset Password</b> mengatur ulang password user menjadi <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-bold text-[#0B5394]">12345678</code>.</p>
          <TableToolbar query={userTable.query} onQueryChange={userTable.setSearch} placeholder="Cari username / nama / unit..." hasFilter={!!userTable.query} onReset={userTable.reset} />
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr>
                  <SortableHeader label="Username" sortKey="username" activeKey={userTable.sortKey} direction={userTable.direction} onSort={userTable.sort} />
                  <SortableHeader label="Nama" sortKey="fullName" activeKey={userTable.sortKey} direction={userTable.direction} onSort={userTable.sort} />
                  <SortableHeader label="Role" sortKey="role" activeKey={userTable.sortKey} direction={userTable.direction} onSort={userTable.sort} />
                  <SortableHeader label="Unit" sortKey="unit" activeKey={userTable.sortKey} direction={userTable.direction} onSort={userTable.sort} />
                  <SortableHeader label="Status" sortKey="status" activeKey={userTable.sortKey} direction={userTable.direction} onSort={userTable.sort} />
                  <th className="px-4 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {userTable.visible.map((u) => (
                  <tr key={u.id} className="even:bg-slate-50/60 hover:bg-blue-50/60">
                    <td className="px-4 py-3.5 font-mono">{u.username}</td>
                    <td className="px-4 py-3.5">{u.fullName}</td>
                    <td className="px-4 py-3.5 text-xs">{u.role}</td>
                    <td className="px-4 py-3.5">{u.unit?.name ?? "-"}</td>
                    <td className="px-4 py-3.5">{u.isActive ? "Aktif" : "Nonaktif"}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button title="Reset password ke 12345678" onClick={() => fetch("/api/master", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resetPassword", userId: u.id }) }).then(async (res) => { if (res.ok) setMsg("Password direset ke: 12345678"); })} className="inline-flex items-center whitespace-nowrap rounded-lg border border-[#0B5394]/30 px-2.5 py-1 text-xs font-bold text-[#0B5394] hover:bg-blue-50">Reset Password</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!userTable.visible.length && <EmptyState onReset={userTable.reset} />}
          <Pagination page={userTable.page} totalPages={userTable.totalPages} total={userTable.total} pageSize={userTable.pageSize} onPageChange={userTable.setPage} onPageSizeChange={userTable.setPageSize} />
        </div>
      )}

      {/* Edit Modal */}
      {editing && editRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0B5394]">Edit {kindLabel}</h3>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-500">{editRow.code}</p>
              </div>
              <button type="button" disabled={saving} onClick={() => setEditing(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleSaveEdit(); }} className="mt-4 space-y-3">
              <div>
                <label className={uiLabelCls}>Kode</label>
                <input required value={editForm.code} onChange={(e) => setEditForm({ ...editForm, code: e.target.value })} className={uiInputCls} />
                {editErrors.code && <p className="mt-1 text-xs text-rose-600">{editErrors.code}</p>}
              </div>
              <div>
                <label className={uiLabelCls}>Nama</label>
                <input required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className={uiInputCls} />
                {editErrors.name && <p className="mt-1 text-xs text-rose-600">{editErrors.name}</p>}
              </div>
              <div>
                <label className={uiLabelCls}>Deskripsi</label>
                <input value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className={uiInputCls} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={uiLabelCls}>Urutan</label>
                  <input type="number" min={0} value={editForm.sortOrder} onChange={(e) => setEditForm({ ...editForm, sortOrder: e.target.value })} className={uiInputCls} />
                </div>
                <div className="flex items-end pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editForm.isActive}
                      onChange={() => setEditForm({ ...editForm, isActive: !editForm.isActive })}
                      className="rounded border-slate-300 text-[#0B5394] focus:ring-[#0B5394]"
                    />
                    Aktif
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" disabled={saving} onClick={() => setEditing(false)} className={uiSecondaryBtnCls}>Batal</button>
                <button type="submit" disabled={saving} className={uiPrimaryBtnCls}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmModal
        open={!!delTarget}
        title={`Hapus ${kindLabel}?`}
        description={delTarget ? `Data "${delTarget.name}" akan dihapus permanen.` : ""}
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        danger
        loading={deleting}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
