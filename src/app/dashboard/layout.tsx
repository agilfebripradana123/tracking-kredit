import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const canRegister = user.role === "CUSTOMER_SERVICE" || user.role === "SUPER_ADMIN";
  const isAdmin = user.role === "SUPER_ADMIN";

  return (
    <div className="flex min-h-screen bg-[#F1F5F9]">
      <aside className="flex w-64 shrink-0 flex-col bg-[#0D47A1] text-white print:hidden">
        <div className="border-b border-white/15 px-5 py-4">
          <div className="text-sm font-bold tracking-wide">TRACKING KREDIT</div>
          <div className="text-xs text-blue-200">PT BPR Bank Wonosobo</div>
        </div>
        <div className="border-b border-white/15 px-5 py-3 text-xs">
          <div className="font-semibold">{user.fullName}</div>
          <div className="text-blue-200">{user.role.replaceAll("_", " ")}</div>
          <div className="text-blue-200">{user.unitName}</div>
        </div>
        <nav className="flex-1 space-y-1 p-3 text-sm">
          <Link href="/dashboard" className="block rounded px-3 py-2 hover:bg-[#1565C0]">
            Monitoring Pimpinan
          </Link>
          {canRegister && (
            <Link href="/dashboard/registrasi" className="block rounded px-3 py-2 hover:bg-[#1565C0]">
              Registrasi Baru
            </Link>
          )}
          <Link href="/dashboard/tracking" className="block rounded px-3 py-2 hover:bg-[#1565C0]">
            Tracking Kredit
          </Link>
          <Link href="/dashboard/riwayat" className="block rounded px-3 py-2 hover:bg-[#1565C0]">
            Riwayat Register Kredit
          </Link>
          {isAdmin && (
            <Link href="/dashboard/master" className="block rounded px-3 py-2 hover:bg-[#1565C0]">
              Master Data
            </Link>
          )}
          <Link href="/dashboard/ganti-password" className="block rounded px-3 py-2 hover:bg-[#1565C0]">
            Ganti Password
          </Link>
        </nav>
        <div className="border-t border-white/15 p-3">
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-6 print:p-0">{children}</main>
    </div>
  );
}
