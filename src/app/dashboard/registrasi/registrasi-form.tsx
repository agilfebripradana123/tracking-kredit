"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CopyRegButton } from "@/components/ui/DataTable";

export function RegistrasiForm({
  creditTypes,
  applicationCategories,
  nextRegistrationPreview,
}: {
  creditTypes: { id: string; name: string }[];
  applicationCategories: { id: string; name: string }[];
  nextRegistrationPreview: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [savedNumber, setSavedNumber] = useState("");
  const [savedId, setSavedId] = useState("");
  const [plafondLabel, setPlafondLabel] = useState("");
  const nowLabel = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date()) + " WIB";

  function formatRibuan(value: string) {
    return value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const plafondDigits = String(fd.get("plafond") ?? "").replace(/\D/g, "");
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: fd.get("customerName"),
        address: fd.get("address"),
        plafond: plafondDigits,
        tenorMonths: Number(fd.get("tenorMonths")),
        phoneNumber: fd.get("phoneNumber"),
        creditTypeId: fd.get("creditTypeId"),
        applicationCategoryId: fd.get("applicationCategoryId"),
        initialNote: fd.get("note"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan registrasi");
      setPending(false);
      return;
    }
    setSavedNumber(data.registrationNumber);
    setSavedId(data.id);
    toast.success(`Registrasi tersimpan: ${data.registrationNumber}`);
    form.reset();
    setPlafondLabel("");
    form.querySelector<HTMLInputElement>('input[name="customerName"]')?.focus();
    setPending(false);
    router.refresh();
  }

  const rowCls = "grid grid-cols-1 gap-1.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-center sm:gap-5";
  const labelCls = "text-xs font-extrabold uppercase tracking-wide text-[#0B5394] sm:pt-0";
  const inputCls = "min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#0B5394] focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className={rowCls}>
        <span className={labelCls}>NO. REGIS</span>
        <input readOnly value={savedNumber || nextRegistrationPreview} aria-label="Nomor registrasi berikutnya" className={`${inputCls} bg-slate-100 font-mono font-semibold text-slate-700`} />
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NAMA *</span>
        <input name="customerName" required autoFocus autoComplete="name" placeholder="Nama lengkap debitur" className={inputCls} />
      </label>

      <label className={rowCls}>
        <span className={labelCls}>ALAMAT *</span>
        <textarea name="address" required rows={2} placeholder="Alamat lengkap sesuai KTP / domisili" className={inputCls} />
      </label>

      <div className={rowCls}>
        <label htmlFor="plafond" className={labelCls}>PLAFON *</label>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-700">Rp</span>
          <input
            id="plafond"
            name="plafond"
            inputMode="numeric"
            required
            value={plafondLabel}
            onChange={(e) => setPlafondLabel(formatRibuan(e.target.value))}
            placeholder="Contoh: 25.000.000"
            className={inputCls}
          />
        </div>
      </div>

      <div className={rowCls}>
        <label htmlFor="tenorMonths" className={labelCls}>JANGKA WAKTU *</label>
        <div className="flex items-center gap-2">
          <input id="tenorMonths" name="tenorMonths" type="number" min={1} max={360} required placeholder="24" className={`${inputCls} max-w-[140px]`} />
          <span className="text-xs font-extrabold uppercase text-[#0B5394]">BULAN</span>
        </div>
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NO. HP *</span>
        <input name="phoneNumber" type="tel" inputMode="tel" autoComplete="tel" required placeholder="0812xxxxxxxx" className={inputCls} />
      </label>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-start sm:gap-5">
        <span className={`${labelCls} sm:pt-3`}>KREDIT &amp; STATUS *</span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Jenis Kredit</span>
            <select name="creditTypeId" required className={inputCls}>
              {creditTypes.map((ct) => (
                <option key={ct.id} value={ct.id}>{ct.name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Status</span>
            <select name="applicationCategoryId" required className={inputCls}>
              {applicationCategories.map((ac) => (
                <option key={ac.id} value={ac.id}>{ac.name}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className={rowCls}>
        <span className={labelCls}>TANGGAL</span>
        <input readOnly value={nowLabel} aria-label="Tanggal input otomatis" className={`${inputCls} bg-slate-100 text-slate-600`} />
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NOTE</span>
        <textarea name="note" rows={3} placeholder="Catatan tambahan (opsional)" className={inputCls} />
      </label>

      {savedNumber && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 print:hidden">
          <span>Tersimpan: {savedNumber}</span>
          <CopyRegButton text={savedNumber} />
          {savedId && <Link href={`/dashboard/registrasi/${savedId}/cetak-barcode`} className="font-bold text-[#0B5394] underline">Cetak Barcode</Link>}
        </div>
      )}

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-5 pt-2">
        <div className="hidden sm:block" />
        <button disabled={pending} className="min-h-[46px] w-full rounded-full bg-[#0B5394] px-10 py-2.5 text-sm font-extrabold uppercase text-white shadow-sm transition hover:bg-[#083B6B] disabled:opacity-50 sm:w-fit">
          {pending ? "MENYIMPAN..." : "SIMPAN"}
        </button>
      </div>
    </form>
  );
}
