"use client";
import { useState } from "react";

export default function GantiPasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setMessage(null);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
    const data = await res.json();
    setPending(false);
    if (!res.ok) {
      setMessage({ type: "err", text: data.error || "Gagal mengubah password" });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage({ type: "ok", text: "Password berhasil diperbarui." });
  }

  return (
    <div className="mx-auto max-w-lg rounded-xl bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-bold text-[#0D47A1]">Ganti Password</h1>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">
          Password Lama
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Password Baru
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Konfirmasi Password Baru
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2"
          />
        </label>
        {message && (
          <p className={`text-sm ${message.type === "ok" ? "text-emerald-700" : "text-red-600"}`}>
            {message.text}
          </p>
        )}
        <button
          disabled={pending}
          className="rounded bg-[#1565C0] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Simpan Password Baru"}
        </button>
      </form>
    </div>
  );
}
