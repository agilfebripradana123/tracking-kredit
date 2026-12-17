"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { uiInputCls, uiLabelCls, uiPrimaryBtnCls, uiReadonlyInputCls, uiSelectCls, uiTextareaCls } from "@/components/ui/FormPrimitives";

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
    toast.success(`Registrasi tersimpan: ${data.registrationNumber}`);
    router.push(`/dashboard/tracking?registration=${encodeURIComponent(data.registrationNumber)}`);
  }

  const rowCls = "grid grid-cols-1 gap-1.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-center sm:gap-5";
  const labelCls = uiLabelCls;
  const inputCls = uiInputCls;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className={rowCls}>
        <span className={labelCls}>NO. REGIS</span>
        <input readOnly value={nextRegistrationPreview} aria-label="Nomor registrasi berikutnya" className={`${uiReadonlyInputCls} font-mono font-semibold`} />
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NAMA *</span>
        <input name="customerName" required autoFocus autoComplete="name" placeholder="Nama lengkap debitur" className={inputCls} />
      </label>

      <label className={rowCls}>
        <span className={labelCls}>ALAMAT *</span>
        <textarea name="address" required rows={2} placeholder="Alamat lengkap sesuai KTP / domisili" className={uiTextareaCls} />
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
            <div className="relative">
              <select name="creditTypeId" required className={uiSelectCls}>
                {creditTypes.map((ct) => (
                  <option key={ct.id} value={ct.id}>{ct.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0B5394]" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase text-slate-500">Status</span>
            <div className="relative">
              <select name="applicationCategoryId" required className={uiSelectCls}>
                {applicationCategories.map((ac) => (
                  <option key={ac.id} value={ac.id}>{ac.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0B5394]" />
            </div>
          </label>
        </div>
      </div>

      <div className={rowCls}>
        <span className={labelCls}>TANGGAL</span>
        <input readOnly value={nowLabel} aria-label="Tanggal input otomatis" className={uiReadonlyInputCls} />
      </div>

      <label className={rowCls}>
        <span className={labelCls}>NOTE</span>
        <textarea name="note" rows={3} placeholder="Catatan tambahan (opsional)" className={uiTextareaCls} />
      </label>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-5 pt-2">
        <div className="hidden sm:block" />
        <button disabled={pending} className={`${uiPrimaryBtnCls} w-full sm:w-fit`}>
          {pending ? "MENYIMPAN..." : "SIMPAN & LANJUT TRACKING"}
        </button>
      </div>
    </form>
  );
}
