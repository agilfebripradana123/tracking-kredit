"use client";
import { useState } from "react";
import { formatRupiah, formatWIB, getBadgeClass } from "@/lib/format";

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

  const inputCls = "mt-1 w-full rounded-lg border-2 border-[#1E293B] bg-[#E2E8F0] px-3 py-2 text-sm outline-none";
  const labelCls = "block text-xs font-extrabold uppercase text-[#0B5394]";

  return (
    <div className="space-y-6">
      <h1 className="text-center text-2xl font-extrabold uppercase tracking-wide text-[#0B5394]">
        PELACAKAN KREDIT
      </h1>
      <form onSubmit={search} className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row">
        <input
          autoFocus
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Nomor Registrasi"
          className="min-h-[44px] flex-1 rounded-xl border-2 border-[#1E293B] bg-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#0B5394]"
        />
        <button className="min-h-[44px] w-full rounded-full bg-[#0B5394] px-6 py-2.5 font-bold uppercase text-white hover:bg-[#083B6B] sm:w-auto">
          Lacak Kredit
        </button>
      </form>
      {error && <p className="text-center text-sm font-semibold text-red-700">{error}</p>}
      {message && <p className="text-center text-sm font-semibold text-emerald-700">{message}</p>}
      {app && (
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl bg-[#D1D9E6] p-4 sm:p-6 lg:col-span-2">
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
          </section>
          <section className="rounded-2xl bg-[#D1D9E6] p-4 sm:p-6">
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
              <button onClick={saveNoteOnly} className="min-h-[44px] w-full rounded-full border-2 border-[#0B5394] bg-white py-2.5 text-sm font-extrabold uppercase text-[#0B5394] hover:bg-blue-50">
                INPUT NOTE
              </button>
              <button onClick={save} className="min-h-[44px] w-full rounded-full bg-[#0B5394] py-2.5 text-sm font-extrabold uppercase text-white hover:bg-[#083B6B]">
                SIMPAN STATUS / SELESAI
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
