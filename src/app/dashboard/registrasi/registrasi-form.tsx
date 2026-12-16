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
    setPending(false);
    router.refresh();
  }

  const rowCls = "grid grid-cols-1 items-center gap-1 sm:grid-cols-[160px_1fr] sm:gap-3";
  const labelCls = "text-xs font-extrabold uppercase text-[#0B5394]";
  const inputCls = "min-h-[44px] w-full rounded-lg border-2 border-[#1E293B] bg-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0B5394]";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className={rowCls}>
        <span className={labelCls}>NO. REGIS</span>
        <input readOnly value={savedNumber || nextRegistrationPreview} aria-label="Nomor registrasi berikutnya" className={`${inputCls} font-mono text-slate-700`} />
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NAMA</span>
        <input name="customerName" required className={inputCls} />
      </label>

      <label className={rowCls}>
        <span className={labelCls}>ALAMAT</span>
        <textarea name="address" required rows={2} className={inputCls} />
      </label>

      <div className={rowCls}>
        <label htmlFor="plafond" className={labelCls}>PLAFON</label>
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
        <label htmlFor="tenorMonths" className={labelCls}>JANGKA WAKTU</label>
        <div className="flex items-center gap-2">
          <input id="tenorMonths" name="tenorMonths" type="number" min={1} required className={`${inputCls} max-w-[140px]`} />
          <span className="text-xs font-extrabold uppercase text-[#0B5394]">BULAN</span>
        </div>
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NO. HP</span>
        <input name="phoneNumber" type="tel" required className={inputCls} />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={`${labelCls} mb-1.5 block`}>JENIS KREDIT</span>
          <select name="creditTypeId" required className={inputCls}>
            {creditTypes.map((ct) => (
              <option key={ct.id} value={ct.id}>{ct.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={`${labelCls} mb-1.5 block`}>STATUS</span>
          <select name="applicationCategoryId" required className={inputCls}>
            {applicationCategories.map((ac) => (
              <option key={ac.id} value={ac.id}>{ac.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className={rowCls}>
        <span className={labelCls}>TANGGAL</span>
        <input readOnly value={nowLabel} aria-label="Tanggal input otomatis" className={`${inputCls} text-slate-600`} />
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NOTE</span>
        <textarea name="note" rows={3} className={inputCls} />
      </label>

      {savedNumber && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 print:hidden">
          <span>Tersimpan: {savedNumber}</span>
          <CopyRegButton text={savedNumber} />
          {savedId && <Link href={`/dashboard/registrasi/${savedId}/cetak-barcode`} className="font-bold text-[#0B5394] underline">Cetak Barcode</Link>}
        </div>
      )}

      {error && <p className="text-sm font-semibold text-red-700">{error}</p>}

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <button disabled={pending} className="min-h-[44px] w-full rounded-full bg-[#0B5394] px-8 py-2.5 text-sm font-extrabold uppercase text-white hover:bg-[#083B6B] disabled:opacity-50 sm:w-auto">
          {pending ? "MENYIMPAN..." : "SIMPAN"}
        </button>
        <Link href="/dashboard" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-[#0B5394] bg-white px-8 py-2.5 text-sm font-extrabold uppercase text-[#0B5394] hover:bg-blue-50 sm:w-auto">
          SELESAI
        </Link>
      </div>
    </form>
  );
}
