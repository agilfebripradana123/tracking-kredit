"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { KeyRound, Menu, X } from "lucide-react";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import { LogoutButton } from "./logout-button";

export function MobileNav({
  items,
  unitName,
  fullName,
  roleLabel,
}: {
  items: NavItem[];
  unitName: string;
  fullName: string;
  roleLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka menu navigasi"
        aria-expanded={open}
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex md:hidden" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setOpen(false)} />
            <aside className="relative z-10 flex h-dvh w-72 max-w-[85vw] flex-col overflow-y-auto bg-white p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B5394]">Menu Navigasi</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mb-4 rounded-xl bg-gradient-to-r from-[#0B5394] to-[#1565C0] px-4 py-3 text-white">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-100">Panel Petugas</div>
                <div className="mt-1 text-sm font-bold">{unitName}</div>
              </div>
              <SidebarNav items={items} onNavigate={() => setOpen(false)} />
              <div className="mt-3 border-t border-slate-200 pt-3">
                <div className="mb-3 rounded-xl bg-slate-50 p-3">
                  <div className="text-xs font-bold text-slate-700">{fullName}</div>
                  <div className="mt-1 text-[10px] font-semibold uppercase text-[#0B5394]">{roleLabel}</div>
                </div>
                <Link
                  href="/dashboard/ganti-password"
                  onClick={() => setOpen(false)}
                  className="mb-1 flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-[#0B5394]"
                >
                  <KeyRound className="h-[18px] w-[18px]" />
                  Ganti Password
                </Link>
                <LogoutButton />
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
