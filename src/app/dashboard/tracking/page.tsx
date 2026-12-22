"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah, formatWIB, getBadgeClass } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { CopyRegButton } from "@/components/ui/DataTable";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { uiInputCls, uiLabelCls, uiPrimaryBtnCls, uiSecondaryBtnCls, uiSelectCls, uiTextareaCls } from "@/components/ui/FormPrimitives";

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
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);


  async function search(e?: React.FormEvent, overrideNumber?: string) {
    e?.preventDefault();
    const target = (overrideNumber ?? number).trim();
    if (!target) return;
    const res = await fetch(`/api/applications/search?registration=${encodeURIComponent(target)}`);
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) { setApp(null); toast.error(data.error || "Tidak ditemukan"); return; }
    setApp(data.application);
    setStatuses(data.statuses);
    setStatusId(data.statuses[0]?.id || "");
    setGate(data.gate || { hasAnalyst: false, hasCompliance: false, ready: false });
    setCanProcess(Boolean(data.canProcess));
  }

  useEffect(() => {
    if (!initialReg) return;
    let active = true;
    fetch(`/api/applications/search?registration=${encodeURIComponent(initialReg)}`)
      .then(async (res) => {
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        if (!active) return;
        if (!res.ok) { setApp(null); toast.error(data.error || "Tidak ditemukan"); return; }
        setApp(data.application);
        setStatuses(data.statuses);
        setStatusId(data.statuses[0]?.id || "");
        setGate(data.gate || { hasAnalyst: false, hasCompliance: false, ready: false });
        setCanProcess(Boolean(data.canProcess));
      });
    return () => { active = false; };
  }, [initialReg]);

  const selectedStatus = statuses.find((s) => s.id === statusId);
  const blockedByGate = Boolean(selectedStatus && selectedStatus.stage >= 2 && !gate.ready);

  async function saveNoteOnly() {
    if (!app || submitting || !note.trim()) {
      if (!note.trim()) toast.error("Catatan tidak boleh kosong.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "addNote", note: note.trim() }),
      });
      const data = await res.json().catch(() => ({ error: "Server tidak mengembalikan respons yang valid." }));
      if (!res.ok) { toast.error(data.error || "Catatan gagal disimpan."); return; }
      toast.success("Catatan berhasil disimpan tanpa meneruskan berkas.");
      await search();
      setNote("");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitStatus(targetStatusId: string, requireNote = false) {
    if (!app || !targetStatusId || submitting) return;
    if (requireNote && !note.trim()) {
      toast.error("Alasan penolakan wajib diisi pada kolom Note.");
      return;
    }
    setConfirmSave(false);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusId: targetStatusId, note }),
      });
      const data = await res.json().catch(() => ({ error: "Server tidak mengembalikan respons yang valid." }));
      if (!res.ok) { toast.error(data.error || "Status gagal disimpan."); return; }
      toast.success("Status & catatan berhasil disimpan.");
      await search();
      setNote("");
    } finally {
      setSubmitting(false);
    }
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
          className={`${inputCls} min-w-[0]`}
        />
        <button className={`${uiPrimaryBtnCls} w-full shrink-0 whitespace-nowrap sm:w-auto`}>
          Lacak Kredit
        </button>
      </form>
      {app && (
        <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-3">
          <SectionCard className="min-w-0 lg:col-span-2">
            <div className="mb-4 flex flex-col items-start justify-between gap-2.5 border-b border-slate-200 pb-3 sm:flex-row sm:flex-wrap">
              <div className="min-w-0 w-full sm:w-auto">
                <h2 className="break-words text-lg font-extrabold text-[#0B5394]">{app.debtorName}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <p className="break-all font-mono text-xs font-semibold text-slate-700">{app.registrationNumber}</p>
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
              <span className={`max-w-full break-words rounded-full border px-3 py-1 text-xs font-bold ${getBadgeClass(app.currentStatus.badgeColor)}`}>
                {app.currentStatus.name}
              </span>
            </div>
            <div className="grid gap-3 break-words text-sm md:grid-cols-2">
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
          <SectionCard className="min-w-0 lg:sticky lg:top-6">
            <h2 className="mb-1 text-sm font-extrabold uppercase text-[#0B5394]">PERBARUI STATUS PROSES</h2>
            <p className="mb-4 text-xs leading-relaxed text-slate-600">
              Isi catatan bila perlu. Klik <b>Simpan Catatan</b> untuk mencatat tanpa meneruskan, atau <b>Lanjutkan Proses</b> untuk mengganti status dan meneruskan berkas.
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
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={submitting || !note.trim() || !canProcess || app.currentStatus.isFinal}
                onClick={saveNoteOnly}
                className={uiSecondaryBtnCls}
              >
                {submitting ? "Menyimpan..." : "Simpan Catatan"}
              </button>
              <button
                type="button"
                disabled={submitting || !canProcess || blockedByGate || !statusId || statusId === app.currentStatus.id}
                onClick={() => setConfirmSave(true)}
                className={uiPrimaryBtnCls}
              >
                {submitting ? "Memproses..." : "Lanjutkan Proses"}
              </button>
            </div>
          </SectionCard>
        </div>
      )}
      <ConfirmModal
        open={confirmSave}
        title="Lanjutkan proses ke bagian berikutnya?"
        description={`Status akan diubah ke "${selectedStatus?.name ?? ""}"${note.trim() ? ` dengan catatan: "${note.trim()}"` : ""}. Berkas akan diteruskan ke petugas berikutnya dan bagian Anda tidak dapat mengubahnya lagi.`}
        confirmLabel="Ya, Lanjutkan"
        loading={submitting}
        onConfirm={() => submitStatus(statusId)}
        onCancel={() => setConfirmSave(false)}
      />
    </div>
  );
}
