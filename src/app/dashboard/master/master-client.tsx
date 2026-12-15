"use client";
import { useEffect, useState } from "react";

type MasterData = {
  creditTypes: { id: string; code: string; name: string; sortOrder: number; isActive: boolean }[];
  creditStatuses: { id: string; code: string; name: string; stage: number; allowedRole: string; badgeColor: string; isFinal: boolean; sortOrder: number }[];
  units: { id: string; code: string; name: string }[];
  users: { id: string; username: string; fullName: string; role: string; isActive: boolean; unit: { name: string } }[];
};

export function MasterClient() {
  const [tab, setTab] = useState<"types" | "statuses" | "users">("types");
  const [data, setData] = useState<MasterData | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/master");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function post(payload: Record<string, unknown>) {
    setMsg("");
    const res = await fetch("/api/master", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (res.ok) { setMsg("Berhasil disimpan."); await load(); }
  }

  if (!data) return <p className="text-sm text-slate-500">Memuat master data...</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0D47A1]">Master Data</h1>
        {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
      </div>
      <div className="flex gap-2">
        {(["types", "statuses", "users"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded px-4 py-2 text-sm font-semibold ${tab === t ? "bg-[#0D47A1] text-white" : "bg-white text-slate-700"}`}>
            {t === "types" ? "Jenis Kredit" : t === "statuses" ? "Status Kredit" : "User & Unit"}
          </button>
        ))}
      </div>

      {tab === "types" && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); post({ action: "createCreditType", code: f.get("code"), name: f.get("name"), sortOrder: f.get("sortOrder") }); e.currentTarget.reset(); }} className="mb-4 flex flex-wrap gap-2">
            <input name="code" placeholder="Kode (mis. KPR)" required className="rounded border px-3 py-2 text-sm" />
            <input name="name" placeholder="Nama Jenis Kredit" required className="flex-1 rounded border px-3 py-2 text-sm" />
            <input name="sortOrder" type="number" defaultValue={10} className="w-24 rounded border px-3 py-2 text-sm" />
            <button className="rounded bg-[#1565C0] px-4 py-2 text-sm font-semibold text-white">Tambah</button>
          </form>
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b text-xs text-slate-500"><th className="p-2">Kode</th><th className="p-2">Nama</th><th className="p-2">Urutan</th><th className="p-2">Status</th></tr></thead>
            <tbody>{data.creditTypes.map((ct) => (
              <tr key={ct.id} className="border-b"><td className="p-2 font-mono">{ct.code}</td><td className="p-2">{ct.name}</td><td className="p-2">{ct.sortOrder}</td><td className="p-2"><button onClick={() => post({ action: "toggleCreditType", id: ct.id, isActive: !ct.isActive })} className="text-xs text-blue-700 underline">{ct.isActive ? "Aktif" : "Nonaktif"}</button></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {tab === "statuses" && (
        <div className="rounded-xl bg-white p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b text-xs text-slate-500"><th className="p-2">Urutan</th><th className="p-2">Tahap</th><th className="p-2">Kode</th><th className="p-2">Nama</th><th className="p-2">Role</th><th className="p-2">Final</th></tr></thead>
            <tbody>{data.creditStatuses.map((s) => (
              <tr key={s.id} className="border-b"><td className="p-2">{s.sortOrder}</td><td className="p-2">{s.stage}</td><td className="p-2 font-mono text-xs">{s.code}</td><td className="p-2">{s.name}</td><td className="p-2 text-xs">{s.allowedRole}</td><td className="p-2">{s.isFinal ? "Ya" : "-"}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="rounded-xl bg-white p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b text-xs text-slate-500"><th className="p-2">Username</th><th className="p-2">Nama</th><th className="p-2">Role</th><th className="p-2">Unit</th><th className="p-2">Aksi</th></tr></thead>
            <tbody>{data.users.map((u) => (
              <tr key={u.id} className="border-b"><td className="p-2 font-mono">{u.username}</td><td className="p-2">{u.fullName}</td><td className="p-2 text-xs">{u.role}</td><td className="p-2">{u.unit.name}</td><td className="p-2"><button onClick={() => post({ action: "resetPassword", userId: u.id })} className="text-xs text-blue-700 underline">Reset Password (12345678)</button></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
