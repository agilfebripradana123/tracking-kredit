"use client";
import { useState } from "react";
import { formatRupiah, formatWIB, getBadgeClass } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { uiInputCls, uiLabelCls, uiPrimaryBtnCls, uiSecondaryBtnCls } from "@/components/ui/FormPrimitives";

type Application = {
  id: string; registrationNumber: string; debtorName: string; debtorAddress: string;
  debtorPhone: string; marketingPhone: string; plafond: string | number; tenorMonths: number;
  unit: { name: string }; creditType: { name: string }; applicationCategory?: { name: string } | null;
  currentStatus: { id: string; name: string; badgeColor: string };
  histories: { id: string; createdAt: string; note: string | null; status: { name: string }; user: { fullName: string; role: string }; unit: { name: string } }[];
  documents: { id: string; fileName: string; fileUrl: string }[];
};
type Status = { id: string; name: string };

export default function TrackingPage() {
  const [number, setNumber] = useState("");
  const [app, setApp] = useState<Application | null>(null);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [statusId, setStatusId] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    setError(""); setMessage("");
    const res = await fetch(`/api/applications/search?registration=${encodeURIComponent(number)}`);
    const data = await res.json();
    if (!res.ok) { setApp(null); setError(data.error || "Tidak ditemukan"); return; }
    setApp(data.application); setStatuses(data.statuses); setStatusId(data.statuses[0]?.id || "");
  }

  async function save() {
    if (!app || !statusId) return;
    const res = await fetch(`/api/applications/${app.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusId, note }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setMessage("Status berhasil diperbarui.");
    await search();
    setNote("");
  }

  async function saveNoteOnly() {
    if (!app || !note.trim()) { setError("Isi catatan terlebih dahulu."); return; }
    const res = await fetch(`/api/applications/${app.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "addNote", note }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setMessage("Catatan berhasil disimpan tanpa mengubah status.");
    await search();
    setNote("");
  }

  const inputCls = uiInputCls;
  const labelCls = uiLabelCls;

  return (
    <div className="space-y-6">
      <PageHeader title="Tracking Berkas Kredit" description="Cari nomor registrasi untuk melihat timeline, berkas, dan memperbarui proses." />
      <form onSubmit={search} className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row">
        <input
          autoFocus
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Nomor Registrasi"
          className={inputCls}
        />
        <button className={uiPrimaryBtnCls}>
          Lacak Kredit
        </button>
      </form>
      {error && <p className="text-center text-sm font-semibold text-red-700">{error}</p>}
      {message && <p className="text-center text-sm font-semibold text-emerald-700">{message}</p>}
      {app && (
        <div className="grid gap-6 lg:grid-cols-3">
          <SectionCard className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-slate-400 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B5394]">{app.debtorName}</h2>
                <p className="font-mono text-xs text-slate-700">{app.registrationNumber}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getBadgeClass(app.currentStatus.badgeColor)}`}>
                {app.currentStatus.name}
              </span>
            </div>
            <div className="grid gap-3 text-sm md:grid-cols-2">
              <p><b>ALAMAT:</b> {app.debtorAddress}</p>
              <p><b>PLAFON:</b> {formatRupiah(Number(app.plafond))}</p>
              <p><b>JANGKA WAKTU:</b> {app.tenorMonths} BULAN</p>
              <p><b>JENIS KREDIT:</b> {app.creditType.name}</p>
              <p><b>KATEGORI PENGAJUAN:</b> {app.applicationCategory?.name ?? "-"}</p>
              <p><b>HP DEBITUR:</b> {app.debtorPhone}</p>
              <p><b>HP MARKETING:</b> {app.marketingPhone}</p>
            </div>
            <h3 className="mt-5 mb-2 text-xs font-extrabold uppercase text-[#0B5394]">BERKAS KREDIT</h3>
            <ul className="space-y-1 text-sm">
              {app.documents.map((d) => (
                <li key={d.id}><a className="font-semibold text-[#0B5394] underline" href={d.fileUrl} target="_blank">{d.fileName}</a></li>
              ))}
            </ul>
            <h3 className="mt-6 mb-3 text-xs font-extrabold uppercase text-[#0B5394]">◷ LINIMASA</h3>
            <ol className="relative border-l-2 border-[#65A30D] pl-5">
              {app.histories.map((h) => (
                <li key={h.id} className="relative pb-5 last:pb-0">
                  <span className="absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#65A30D]" />
                  <div className="text-sm font-bold text-slate-900">{h.status.name}</div>
                  <div className="text-xs text-slate-600">{formatWIB(h.createdAt)} · {h.user.fullName} ({h.unit.name})</div>
                  {h.note && <div className="mt-1 text-xs text-slate-700">{h.note}</div>}
                </li>
              ))}
            </ol>
          </SectionCard>
          <SectionCard>
            <h2 className="mb-4 text-sm font-extrabold uppercase text-[#0B5394]">UPDATE PROSES / ACC</h2>
            <label className={labelCls}>
              STATUS
              <select value={statusId} onChange={(e) => setStatusId(e.target.value)} className={inputCls}>
                {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <label className={`${labelCls} mt-4`}>
              NOTE
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={5} className={inputCls} />
            </label>
            <div className="mt-5 grid gap-2">
              <button onClick={saveNoteOnly} className={uiSecondaryBtnCls}>
                INPUT NOTE
              </button>
              <button onClick={save} className={uiPrimaryBtnCls}>
                SIMPAN STATUS / SELESAI
              </button>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
}
