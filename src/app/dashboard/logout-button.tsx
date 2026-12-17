"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  async function handleLogout() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout gagal.");
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={
          compact
            ? "inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-bold text-red-600 transition-all hover:bg-red-100"
            : "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 transition-all hover:bg-red-50"
        }
      >
        <LogOut className="h-4 w-4" />
        Keluar
      </button>
      <ConfirmModal
        open={confirming}
        title="Keluar dari aplikasi?"
        description="Sesi login Anda akan diakhiri dan Anda harus masuk kembali untuk mengakses dashboard."
        confirmLabel="Ya, Keluar"
        danger
        loading={loading}
        onConfirm={handleLogout}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
