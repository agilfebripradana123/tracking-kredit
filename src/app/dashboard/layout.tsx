import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const pathItems = [
    ...(user.role === "CUSTOMER_SERVICE" || user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/registrasi", label: "Registrasi Baru" }] : []),
    { href: "/dashboard/tracking", label: "Tracking Kredit" },
    { href: "/dashboard/riwayat", label: "Riwayat Register Kredit" },
    ...(user.role === "SUPER_ADMIN" ? [{ href: "/dashboard/master", label: "Master Data" }] : []),
  ];
  return <div className="min-h-screen bg-white"><header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 md:px-8"><div><div className="text-lg font-extrabold text-[#0B5394]">TRACKING KREDIT</div><div className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">PT BPR BANK WONOSOBO</div></div><div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-xs font-bold text-[#0B5394]">{user.fullName}</div><div className="text-[10px] uppercase text-slate-500">{user.role.replaceAll("_", " ")} · {user.unitCode}</div></div><Link href="/dashboard/ganti-password" className="rounded-full border border-[#0B5394] px-3 py-1.5 text-xs font-bold text-[#0B5394] hover:bg-[#E2E8F0]">Ganti Password</Link><LogoutButton /></div></header><div className="mx-auto flex max-w-[1500px] gap-6 p-5 md:p-8"><aside className="flex w-64 shrink-0 flex-col rounded-3xl bg-[#D1D9E6] p-4"><Link href="/dashboard" className="mb-5 rounded-full bg-[#0B5394] px-4 py-3 text-center text-sm font-extrabold uppercase tracking-wider text-white hover:bg-[#083B6B]">Dashboard</Link><nav className="space-y-2">{pathItems.map((item) => <Link key={item.href} href={item.href} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm font-extrabold text-[#0B5394] hover:bg-white/60"><span className="h-4 w-4 rounded-sm bg-[#0B5394] group-hover:bg-black" />{item.label}</Link>)}</nav><div className="mt-auto border-t border-slate-400 pt-5"><div className="mb-3 px-2 text-xs font-bold text-slate-700">{user.role.replaceAll("_", " ")}<br />{user.unitName}</div><Link href="/dashboard/ganti-password" className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-bold text-[#0B5394] hover:bg-white/60"><span className="h-4 w-4 rounded-sm bg-[#0B5394]" />Ganti Password</Link><LogoutButton /></div></aside><main className="min-w-0 flex-1">{children}</main></div></div>;
}
