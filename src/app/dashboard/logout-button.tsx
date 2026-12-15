"use client";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <button
      onClick={handleLogout}
      className="w-full rounded bg-white/10 px-3 py-2 text-left text-sm font-medium hover:bg-red-600"
    >
      Logout
    </button>
  );
}
