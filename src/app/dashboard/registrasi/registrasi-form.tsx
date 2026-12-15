"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function RegistrasiForm({ creditTypes }: { creditTypes: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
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
        note: fd.get("note"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan registrasi");
      setPending(false);
      return;
    }
    if (files && files.length > 0) {
      const up = new FormData();
      up.append("applicationId", data.id);
      up.append("historyId", data.histories?.[0]?.id || "");
      up.append("docType", "BERKAS_AWAL");
      Array.from(files).forEach((f) => up.append("files", f));
      await fetch("/api/uploads", { method: "POST", body: up });
    }
    router.push(`/dashboard/registrasi/${data.id}/cetak-barcode`);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
      <label className="text-sm font-medium md:col-span-2">
        Nama Debitur
        <input name="debtorName" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium md:col-span-2">
        Alamat
        <textarea name="debtorAddress" required rows={2} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium">
        Plafon (Rp)
        <input name="plafond" type="number" min={100000} required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium">
        Jangka Waktu (Bulan)
        <input name="tenorMonths" type="number" min={1} required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium">
        No. HP Debitur
        <input name="debtorPhone" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium">
        No. HP Marketing
        <input name="marketingPhone" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium md:col-span-2">
        Jenis Kredit
        <select name="creditTypeId" required className="mt-1 w-full rounded border px-3 py-2">
          {creditTypes.map((ct) => (
            <option key={ct.id} value={ct.id}>{ct.name}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium md:col-span-2">
        Upload Berkas Kredit (PDF/JPG/PNG)
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFiles(e.target.files)} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="text-sm font-medium md:col-span-2">
        Catatan (Note)
        <textarea name="note" rows={2} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}
      <div className="md:col-span-2">
        <button disabled={pending} className="rounded bg-[#1565C0] px-6 py-2.5 font-semibold text-white disabled:opacity-50">
          {pending ? "Menyimpan..." : "Simpan & Cetak Barcode"}
        </button>
      </div>
    </form>
  );
}
