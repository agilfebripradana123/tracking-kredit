import { redirect } from "next/navigation";
import Link from "next/link";
import { BarChart3, KeyRound, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";
import { SidebarNav, type NavItem } from "./sidebar-nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const pathItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    ...(user.role === "CUSTOMER_SERVICE" || user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/registrasi", label: "Registrasi Baru", icon: "registrasi" as const }] : []),
    { href: "/dashboard/tracking", label: "Tracking Kredit", icon: "tracking" },
    { href: "/dashboard/riwayat", label: "Riwayat Register", icon: "riwayat" },
    ...(user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/master", label: "Master Data", icon: "master" as const }] : []),
  ];
  return <div className="min-h-screen bg-[#F8FAFC]"><header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-5 py-3 shadow-xs backdrop-blur md:px-8"><Link href="/dashboard" className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B5394] to-[#1565C0] text-white shadow-xs"><BarChart3 className="h-5 w-5" /></div><div><div className="text-base font-extrabold tracking-wide text-[#0B5394]">TRACKING KREDIT</div><div className="text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">PT BPR BANK WONOSOBO</div></div></Link><div className="flex items-center gap-2.5"><div className="hidden items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 sm:flex"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B5394]/10 text-[#0B5394]"><UserRound className="h-4 w-4" /></div><div className="leading-tight"><div className="text-xs font-bold text-slate-800">{user.fullName}</div><div className="text-[10px] font-semibold uppercase text-[#0B5394]">{user.role.replaceAll("_", " ")} · {user.unitCode}</div></div></div><Link href="/dashboard/ganti-password" className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B5394] transition-all hover:bg-blue-50 sm:inline-flex"><KeyRound className="h-3.5 w-3.5" />Ganti Password</Link><LogoutButton compact /></div></header><div className="mx-auto flex max-w-[1500px] gap-6 p-4 md:p-7"><aside className="flex w-64 shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm md:sticky md:top-20 md:h-[calc(100vh-6.5rem)]"><div className="mb-4 rounded-xl bg-gradient-to-r from-[#0B5394] to-[#1565C0] px-4 py-4 text-white"><div className="text-[10px] font-bold uppercase tracking-wider text-blue-100">Panel Petugas</div><div className="mt-1 text-sm font-bold">{user.unitName}</div></div><SidebarNav items={pathItems} /><div className="mt-3 border-t border-slate-200 pt-3"><div className="mb-3 rounded-xl bg-slate-50 p-3"><div className="text-xs font-bold text-slate-700">{user.fullName}</div><div className="mt-1 text-[10px] font-semibold uppercase text-[#0B5394]">{user.role.replaceAll("_", " ")}</div></div><Link href="/dashboard/ganti-password" className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-[#0B5394]"><KeyRound className="h-[18px] w-[18px]" />Ganti Password</Link><LogoutButton /></div></aside><main className="min-w-0 flex-1">{children}</main></div></div>;
}
