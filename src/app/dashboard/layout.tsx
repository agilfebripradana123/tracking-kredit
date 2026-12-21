import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { KeyRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import { MobileNav } from "./mobile-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const pathItems: NavItem[] = [
    { href: "/dashboard", label: user.role === "CUSTOMER_SERVICE" ? "Dashboard" : "Register Masuk", icon: "dashboard" },
    ...(user.role === "CUSTOMER_SERVICE" || user.role === "SUPER_ADMIN"
      ? [
          { href: "/dashboard/registrasi", label: "Register Baru", icon: "registrasi" as const },
          { href: "/dashboard/registrasi-saya", label: user.role === "SUPER_ADMIN" ? "Kelola Registrasi" : "Registrasi Saya", icon: "registrasi" as const },
        ]
      : []),
    { href: "/dashboard/tracking", label: "Tracking Berkas Kredit", icon: "tracking" },
    { href: "/dashboard/riwayat", label: "Riwayat Register Kredit", icon: "riwayat" },
    ...(user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/master", label: "Master Data", icon: "master" as const }] : []),
  ];
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <aside className="hidden flex-col justify-between border-2 border-slate-300 bg-white p-3 shadow-sm md:fixed md:inset-y-3 md:left-4 md:z-30 md:flex md:h-[calc(100dvh-1.5rem)] md:w-64 md:rounded-2xl">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Link href="/dashboard" className="mb-3 flex items-center justify-center px-1 py-1">
            <Image src="/logo.webp" alt="Tracking Kredit PT BPR Bank Wonosobo" width={520} height={138} className="h-12 w-auto object-contain" priority />
          </Link>
          <div className="mb-4 rounded-xl bg-gradient-to-r from-[#0B5394] to-[#1565C0] px-4 py-3.5 text-white">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-100">Panel Petugas</div>
            <div className="mt-1 text-sm font-bold">{user.unitName}</div>
          </div>
          <SidebarNav items={pathItems} />
        </div>
        <div className="mt-3 border-t-2 border-slate-300 pt-3">
          <div className="mb-2.5 rounded-xl bg-slate-50 p-3">
            <div className="text-xs font-bold text-slate-700">{user.fullName}</div>
            <div className="mt-1 text-[10px] font-semibold uppercase text-[#0B5394]">{user.role.replaceAll("_", " ")}</div>
          </div>
          <Link href="/dashboard/ganti-password" className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-[#0B5394]">
            <KeyRound className="h-[18px] w-[18px]" />Ganti Password
          </Link>
          <LogoutButton />
        </div>
      </aside>
      <div className="md:pl-72">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b-2 border-slate-300 bg-white/95 px-3 py-2.5 shadow-xs backdrop-blur md:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <MobileNav items={pathItems} unitName={user.unitName} fullName={user.fullName} roleLabel={user.role.replaceAll("_", " ")} />
            <Link href="/dashboard" className="flex min-w-0 items-center">
              <Image src="/logo.webp" alt="Tracking Kredit PT BPR Bank Wonosobo" width={520} height={138} className="h-12 w-auto object-contain sm:h-14" priority />
            </Link>
          </div>
          <LogoutButton compact />
        </header>
        <main className="mx-auto max-w-[1500px] min-w-0 p-3 sm:p-4 md:p-7">{children}</main>
      </div>
    </div>
  );
}
