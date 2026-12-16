"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileDropzone, validateFiles } from "@/components/ui/FileDropzone";

export function RegistrasiForm({
  creditTypes,
  applicationCategories,
  initialStatusName,
}: {
  creditTypes: { id: string; name: string }[];
  applicationCategories: { id: string; name: string }[];
  initialStatusName: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const nowLabel = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date()) + " WIB";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fileError = validateFiles(files);
    if (fileError) {
      setError(fileError);
      return;
    }
    setPending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        debtorName: fd.get("debtorName"),
        debtorAddress: fd.get("debtorAddress"),
        debtorPhone: fd.get("debtorPhone"),
        marketingPhone: fd.get("marketingPhone"),
        plafond: Number(fd.get("plafond")),
        tenorMonths: Number(fd.get("tenorMonths")),
        creditTypeId: fd.get("creditTypeId"),
        applicationCategoryId: fd.get("applicationCategoryId"),
        note: fd.get("note"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan registrasi");
      setPending(false);
      return;
    }
    if (files.length > 0) {
      const up = new FormData();
      up.append("applicationId", data.id);
      up.append("historyId", data.histories?.[0]?.id || "");
      up.append("docType", "BERKAS_AWAL");
      files.forEach((f) => up.append("files", f));
      await fetch("/api/uploads", { method: "POST", body: up });
    }
    router.push(`/dashboard/registrasi/${data.id}/cetak-barcode`);
  }

  const inputCls = "mt-1 w-full rounded-lg border-2 border-[#1E293B] bg-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0B5394]";
  const labelCls = "block text-xs font-extrabold uppercase text-[#0B5394]";

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
      <label className={`${labelCls} md:col-span-2`}>
        NO. REGIS
        <input readOnly value="AUTO-GENERATE SAAT SIMPAN" className={`${inputCls} font-mono text-slate-500`} />
      </label>
      <label className={`${labelCls} md:col-span-2`}>
        NAMA
        <input name="debtorName" required className={inputCls} />
      </label>
      <label className={`${labelCls} md:col-span-2`}>
        ALAMAT
        <textarea name="debtorAddress" required rows={2} className={inputCls} />
      </label>
      <label className={labelCls}>
        PLAFON (RP)
        <input name="plafond" type="number" min={100000} required className={inputCls} />
      </label>
      <label className={labelCls}>
        JANGKA WAKTU
        <div className="mt-1 flex items-center gap-2">
          <input name="tenorMonths" type="number" min={1} required className="w-full rounded-lg border-2 border-[#1E293B] bg-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0B5394]" />
          <span className="text-xs font-extrabold uppercase text-[#0B5394]">BULAN</span>
        </div>
      </label>
      <label className={labelCls}>
        NO. HP DEBITUR
        <input name="debtorPhone" required className={inputCls} />
      </label>
      <label className={labelCls}>
        NO. HP MARKETING
        <input name="marketingPhone" required className={inputCls} />
      </label>
      <label className={labelCls}>
        JENIS KREDIT
        <select name="creditTypeId" required className={inputCls}>
          {creditTypes.map((ct) => (
            <option key={ct.id} value={ct.id}>{ct.name}</option>
          ))}
        </select>
      </label>
      <label className={labelCls}>
        KATEGORI PENGAJUAN
        <select name="applicationCategoryId" required className={inputCls}>
          {applicationCategories.map((ac) => (
            <option key={ac.id} value={ac.id}>{ac.name}</option>
          ))}
        </select>
      </label>
      <label className={labelCls}>
        TANGGAL
        <input readOnly value={nowLabel} className={`${inputCls} text-slate-600`} />
      </label>
      <div className={`${labelCls} md:col-span-2`}>
        <span className="mb-1.5 block">BERKAS KREDIT (PDF/JPG/PNG)</span>
        <FileDropzone
          files={files}
          onChange={setFiles}
          onRemove={(i) => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
          onReset={() => setFiles([])}
        />
      </div>
      <label className={`${labelCls} md:col-span-2`}>
        NOTE
        <textarea name="note" rows={2} className={inputCls} />
      </label>
      <label className={`${labelCls} md:col-span-2`}>
        STATUS
        <input readOnly value={initialStatusName} className={`${inputCls} text-slate-600`} />
      </label>
      {error && <p className="text-sm font-semibold text-red-700 md:col-span-2">{error}</p>}
      <div className="flex flex-wrap gap-3 pt-2 md:col-span-2">
        <button disabled={pending} className="min-h-[44px] w-full rounded-full bg-[#0B5394] px-8 py-2.5 text-sm font-extrabold uppercase text-white hover:bg-[#083B6B] disabled:opacity-50 sm:w-auto">
          {pending ? "MENYIMPAN..." : "SIMPAN & CETAK BARCODE"}
        </button>
      </div>
    </form>
  );
}
