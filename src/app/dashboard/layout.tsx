import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { KeyRound, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import { MobileNav } from "./mobile-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const pathItems: NavItem[] = [
    { href: "/dashboard", label: user.role === "CUSTOMER_SERVICE" ? "Dashboard" : "Register Masuk", icon: "dashboard" },
    ...(user.role === "CUSTOMER_SERVICE" || user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/registrasi", label: "Register Baru", icon: "registrasi" as const }] : []),
    { href: "/dashboard/tracking", label: "Tracking Berkas Kredit", icon: "tracking" },
    { href: "/dashboard/riwayat", label: "Riwayat Register Kredit", icon: "riwayat" },
    ...(user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/master", label: "Master Data", icon: "master" as const }] : []),
  ];
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <aside className="hidden h-dvh flex-col justify-between border-r border-slate-200/80 bg-white p-3 shadow-sm md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64">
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
        <div className="mt-3 border-t border-slate-200 pt-3">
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
      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white/95 px-3 py-2.5 shadow-xs backdrop-blur sm:gap-4 sm:px-5 sm:py-3 md:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <MobileNav items={pathItems} unitName={user.unitName} fullName={user.fullName} roleLabel={user.role.replaceAll("_", " ")} />
            <Link href="/dashboard" className="flex min-w-0 items-center md:hidden">
              <Image src="/logo.webp" alt="Tracking Kredit PT BPR Bank Wonosobo" width={520} height={138} className="h-12 w-auto object-contain sm:h-16" priority />
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B5394]/10 text-[#0B5394]">
                <UserRound className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-slate-800">{user.fullName}</div>
                <div className="text-[10px] font-semibold uppercase text-[#0B5394]">{user.role.replaceAll("_", " ")} · {user.unitCode}</div>
              </div>
            </div>
            <Link href="/dashboard/ganti-password" className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B5394] transition-all hover:bg-blue-50 sm:inline-flex">
              <KeyRound className="h-3.5 w-3.5" />Ganti Password
            </Link>
            <LogoutButton compact />
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] min-w-0 p-3 sm:p-4 md:p-7">{children}</main>
      </div>
    </div>
  );
}
