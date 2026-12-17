"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Printer } from "lucide-react";
import { formatRupiah, formatWIB, getBadgeClass } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { CopyRegButton } from "@/components/ui/DataTable";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { uiDangerBtnCls, uiInputCls, uiLabelCls, uiPrimaryBtnCls, uiSecondaryBtnCls, uiSelectCls, uiSuccessBtnCls, uiTextareaCls } from "@/components/ui/FormPrimitives";

type Application = {
  id: string; registrationNumber: string; debtorName: string; debtorAddress: string;
  debtorPhone: string; marketingPhone: string; plafond: string | number; tenorMonths: number;
  handoverReady: boolean;
  unit: { name: string }; creditType: { name: string }; applicationCategory?: { name: string } | null;
  currentStatus: { id: string; code: string; name: string; stage: number; badgeColor: string; allowedRole: string; isFinal: boolean };
  histories: { id: string; createdAt: string; note: string | null; status: { name: string }; user: { fullName: string; role: string }; unit: { name: string } }[];
  documents: { id: string; fileName: string; fileUrl: string }[];
};
type Status = { id: string; code: string; name: string; stage: number };
type GateInfo = { hasAnalyst: boolean; hasCompliance: boolean; ready: boolean };

export default function TrackingPage() {
  return (
    <Suspense fallback={null}>
      <TrackingPageContent />
    </Suspense>
  );
}

function TrackingPageContent() {
  const searchParams = useSearchParams();
  const initialReg = searchParams.get("registration") || "";
  const [number, setNumber] = useState(initialReg);
  const [app, setApp] = useState<Application | null>(null);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [statusId, setStatusId] = useState("");
  const [gate, setGate] = useState<GateInfo>({ hasAnalyst: false, hasCompliance: false, ready: false });
  const [canProcess, setCanProcess] = useState(true);
  const [canHandover, setCanHandover] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmHandover, setConfirmHandover] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function search(e?: React.FormEvent, overrideNumber?: string) {
    e?.preventDefault();
    const target = (overrideNumber ?? number).trim();
    if (!target) return;
    setError(""); setMessage("");
    const res = await fetch(`/api/applications/search?registration=${encodeURIComponent(target)}`);
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) { setApp(null); setError(data.error || "Tidak ditemukan"); return; }
    setApp(data.application);
    setStatuses(data.statuses);
    setStatusId(data.statuses[0]?.id || "");
    setGate(data.gate || { hasAnalyst: false, hasCompliance: false, ready: false });
    setCanProcess(Boolean(data.canProcess));
    setCanHandover(Boolean(data.canHandover));
    setUserRole(data.userRole || "");
  }

  useEffect(() => {
    if (initialReg) {
      setNumber(initialReg);
      void search(undefined, initialReg);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialReg]);

  const selectedStatus = statuses.find((s) => s.id === statusId);
  const blockedByGate = Boolean(selectedStatus && selectedStatus.stage >= 2 && !gate.ready);

  async function submitStatus(targetStatusId: string, requireNote = false) {
    if (!app || !targetStatusId || submitting) return;
    if (requireNote && !note.trim()) {
      setError("Alasan penolakan wajib diisi pada kolom Note.");
      return;
    }
    setSubmitting(true);
    setError(""); setMessage("");
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusId: targetStatusId, note }),
      });
      const data = await res.json().catch(() => ({ error: "Server tidak mengembalikan respons yang valid." }));
      if (!res.ok) { setError(data.error || "Status gagal disimpan."); return; }
      setMessage("Status berhasil diperbarui dan dicatat ke linimasa.");
      await search();
      setNote("");
    } finally {
      setSubmitting(false);
    }
  }

  async function saveNoteOnly() {
    if (!app || submitting) return;
    const trimmed = note.trim();
    if (!trimmed) {
      setError("Catatan tidak boleh kosong.");
      return;
    }
    setSubmitting(true);
    setError(""); setMessage("");
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "addNote", note: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setMessage("Catatan berhasil disimpan tanpa mengubah status.");
      await search();
      setNote("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleHandover() {
    if (!app || submitting) return;
    if (!canHandover) {
      setError("Tidak dapat menyeraht terimakan berkas ini.");
      return;
    }
    setConfirmHandover(true);
  }

  async function doHandover() {
    if (!app || submitting) return;
    setConfirmHandover(false);
    setSubmitting(true);
    setError(""); setMessage("");
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "handover" }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setMessage("Serah terima / Lanjut Proses berhasil dicatat.");
      await search();
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = uiInputCls;
  const labelCls = uiLabelCls;
  const kasubbagLanjut = statuses.find((s) => s.code === "LANJUT_ASSESSMENT_KEPATUHAN");
  const kasubbagTolak = statuses.find((s) => s.code === "KEPUTUSAN_DITOLAK");

  return (
    <div className="space-y-6">
      <PageHeader title="Tracking Berkas Kredit" description="Cari nomor registrasi untuk melihat timeline, berkas, dan memperbarui proses." />
      <form onSubmit={search} className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row">
        <input
          autoFocus
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Nomor Registrasi"
          className={`${inputCls} min-w-[0]`}
        />
        <button className={`${uiPrimaryBtnCls} shrink-0 whitespace-nowrap`}>
          Lacak Kredit
        </button>
      </form>
      {error && <p className="text-center text-sm font-semibold text-red-700">{error}</p>}
      {message && <p className="text-center text-sm font-semibold text-emerald-700">{message}</p>}
      {app && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <SectionCard className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B5394]">{app.debtorName}</h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <p className="font-mono text-xs font-semibold text-slate-700">{app.registrationNumber}</p>
                  <CopyRegButton text={app.registrationNumber} />
                  <Link
                    href={`/dashboard/registrasi/${app.id}/cetak-barcode`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold text-[#0B5394] transition hover:bg-slate-100"
                  >
                    <Printer className="h-3 w-3" />
                    Cetak Barcode
                  </Link>
                </div>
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
              {app.marketingPhone && <p><b>HP MARKETING:</b> {app.marketingPhone}</p>}
            </div>
            <h3 className="mt-6 mb-3 text-xs font-extrabold uppercase text-[#0B5394]">◷ LINIMASA</h3>
            <ol className="relative border-l-2 border-[#65A30D] pl-5">
              {app.histories.map((h, i) => {
                const prevStatus = i > 0 ? app.histories[i - 1].status.name : null;
                const isHandover = h.note?.startsWith("Serah terima / Lanjut Proses");
                const isNoteOnly = !isHandover && prevStatus === h.status.name;
                return (
                  <li key={h.id} className="relative pb-5 last:pb-0">
                    <span className="absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#65A30D]" />
                    <div className="flex flex-wrap items-center gap-2">
                      {isHandover ? (
                        <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          Serah Terima
                        </span>
                      ) : isNoteOnly ? (
                        <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                          Catatan
                        </span>
                      ) : (
                        <div className="text-sm font-bold text-slate-900">{h.status.name}</div>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">{formatWIB(h.createdAt)} · {h.user.fullName} ({h.unit.name})</div>
                    {h.note && (
                      <div className="mt-2 w-full max-w-full overflow-hidden rounded-lg border-2 border-slate-300 bg-slate-50 p-3">
                        <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-xs text-slate-700">{h.note}</p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </SectionCard>
          <SectionCard className="lg:sticky lg:top-6">
            <h2 className="mb-1 text-sm font-extrabold uppercase text-[#0B5394]">PERBARUI STATUS PROSES</h2>
            <p className="mb-4 text-xs leading-relaxed text-slate-600">
              Perbarui tahapan berkas, tambahkan catatan bila perlu, lalu simpan perubahan. Setelah selesai di bagian Anda, klik <b>Lanjut Proses</b> agar berkas dapat diproses petugas berikutnya.
            </p>
            {!canProcess && (
              <div className="mb-4 rounded-lg border-2 border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                {app.currentStatus.isFinal
                  ? "Proses kredit sudah selesai (Pengarsipan). Status & catatan dikunci."
                  : app.handoverReady
                  ? "Berkas sudah diserahterimakan ke bagian berikutnya. Perubahan status & catatan dikunci untuk bagian Anda."
                  : "Menunggu serah terima / Lanjut Proses dari bagian sebelumnya. Tombol simpan dikunci sampai serah terima dilakukan."}
              </div>
            )}
            {blockedByGate && (
              <div className="mb-4 rounded-lg border-2 border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-700">
                Proses kredit belum dapat dilanjutkan karena Usulan Analis dan/atau Assessment Kepatuhan belum lengkap.
              </div>
            )}
            {statuses.length === 0 && (
              <div className="mb-4 rounded-lg border-2 border-slate-300 bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                Tidak ada pilihan status untuk role Anda pada tahap ini. Anda masih dapat menambahkan Note atau melihat linimasa.
              </div>
            )}
            <label className={labelCls}>
              Status Berikutnya
              <select value={statusId} onChange={(e) => setStatusId(e.target.value)} disabled={statuses.length === 0} className={uiSelectCls}>
                {statuses.length === 0 ? (
                  <option value="">Tidak ada status tersedia</option>
                ) : (
                  statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)
                )}
              </select>
            </label>
            <label className={`${labelCls} mt-4 block`}>
              Catatan (Note)
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
                placeholder="Tulis catatan proses atau alasan penolakan..."
                className={uiTextareaCls}
              />
            </label>
            <div className="mt-5 grid gap-2.5">
              <button
                type="button"
                disabled={submitting || !canProcess || blockedByGate || !statusId || statusId === app.currentStatus.id}
                onClick={() => submitStatus(statusId)}
                className={uiPrimaryBtnCls}
              >
                {submitting ? "Menyimpan Perubahan..." : "Simpan Perubahan Status"}
              </button>
              <button
                type="button"
                disabled={submitting || !note.trim() || app.handoverReady}
                onClick={saveNoteOnly}
                className={uiSecondaryBtnCls}
              >
                {submitting ? "Menyimpan..." : "Simpan Note Saja"}
              </button>
              {canHandover && !app.handoverReady && !app.currentStatus.isFinal && (
                <div className="mt-2 rounded-lg border-2 border-slate-300 bg-slate-50 p-3">
                  <p className="mb-2 text-xs text-slate-600">
                    Tahap selesai? Klik <b>Lanjut Proses</b> untuk serah terima ke bagian berikutnya.
                  </p>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleHandover}
                    className={`${uiPrimaryBtnCls} w-full`}
                  >
                    Lanjut Proses (Serah Terima)
                  </button>
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      )}
      <ConfirmModal
        open={confirmHandover}
        title="Serahkan berkas ke bagian berikutnya?"
        description="Pastikan status dan catatan sudah benar. Setelah diserahkan, bagian Anda tidak dapat mengubah status atau catatan lagi."
        confirmLabel="Ya, Serahkan"
        loading={submitting}
        onConfirm={doHandover}
        onCancel={() => setConfirmHandover(false)}
      />
    </div>
  );
}
