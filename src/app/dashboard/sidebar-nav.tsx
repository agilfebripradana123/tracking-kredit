"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Database, FilePlus2, ScanLine, TimerReset } from "lucide-react";

const ICONS = {
  dashboard: BarChart3,
  registrasi: FilePlus2,
  tracking: ScanLine,
  riwayat: TimerReset,
  master: Database,
} as const;

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS };

export function SidebarNav({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
              active
                ? "bg-[#0B5394] text-white shadow-xs"
                : "text-slate-600 hover:bg-blue-50 hover:text-[#0B5394]"
            }`}
          >
            <Icon className={`h-[18px] w-[18px] transition-colors ${active ? "text-white" : "text-slate-400 group-hover:text-[#0B5394]"}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
