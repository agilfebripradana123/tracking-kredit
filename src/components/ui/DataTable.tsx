"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Copy, Search, SearchX, X } from "lucide-react";
import { toast } from "sonner";
import type { SortDirection } from "@/hooks/useTableControls";
import { copyTextToClipboard } from "@/lib/clipboard";

export function SortableHeader({ label, sortKey, activeKey, direction, onSort, align = "left" }: { label: string; sortKey: string; activeKey: string; direction: SortDirection; onSort: (key: string) => void; align?: "left" | "right" | "center" }) {
  const active = activeKey === sortKey;
  const Icon = active ? (direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th className={`sticky top-0 z-10 bg-slate-100/95 px-4 py-3.5 text-xs font-extrabold uppercase backdrop-blur ${align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"}`}>
      <button type="button" onClick={() => onSort(sortKey)} className={`inline-flex items-center gap-1.5 transition-colors hover:text-[#0B5394] ${active ? "text-[#0B5394]" : "text-slate-600"}`}>
        {label}
        <Icon className="h-3.5 w-3.5" />
      </button>
    </th>
  );
}

export function TableToolbar({ query, onQueryChange, placeholder = "Cari data...", children, hasFilter, onReset }: { query: string; onQueryChange: (v: string) => void; placeholder?: string; children?: React.ReactNode; hasFilter?: boolean; onReset?: () => void }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="relative sm:min-w-[240px] sm:max-w-xs sm:flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder={placeholder} className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm outline-none focus:border-[#0B5394] focus:bg-white" />
        {query && <button type="button" onClick={() => onQueryChange("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"><X className="h-4 w-4" /></button>}
      </div>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
        {children}
        {(hasFilter || query) && onReset && <button type="button" onClick={onReset} className="min-h-[44px] whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100">Reset Filter</button>}
      </div>
    </div>
  );
}

export function CopyRegButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyTextToClipboard(text);
    if (!ok) {
      toast.error("Gagal menyalin No. Register");
      return;
    }
    setCopied(true);
    toast.success(`Disalin: ${text}`);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      title={copied ? "Tersalin" : "Salin No. Register"}
      aria-label={copied ? "Tersalin" : `Salin ${text}`}
      onClick={handleCopy}
      className={`inline-flex min-h-[32px] min-w-[32px] items-center justify-center gap-1 rounded-lg p-1.5 transition-colors ${
        copied ? "bg-emerald-50 text-emerald-600" : "text-slate-400 hover:bg-blue-50 hover:text-[#0B5394]"
      }`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

export function EmptyState({ onReset }: { onReset?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <SearchX className="mb-3 h-10 w-10 text-slate-300" />
      <p className="text-sm font-semibold text-slate-600">Data tidak ditemukan.</p>
      <p className="mt-1 text-xs text-slate-400">Coba ubah kata kunci pencarian atau filter.</p>
      {onReset && <button type="button" onClick={onReset} className="mt-4 min-h-[44px] whitespace-nowrap rounded-xl bg-[#0B5394] px-4 py-2 text-xs font-bold text-white hover:bg-[#083B6B]">Reset Pencarian</button>}
    </div>
  );
}

export function Pagination({ page, totalPages, total, pageSize, onPageChange, onPageSizeChange }: { page: number; totalPages: number; total: number; pageSize: number; onPageChange: (p: number) => void; onPageSizeChange: (s: number) => void }) {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 text-xs text-slate-600 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span>Menampilkan <b>{start}–{end}</b> dari <b>{total}</b> data</span>
        <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-semibold">
          {[10, 25, 50, 100].map((s) => <option key={s} value={s}>{s} / hal</option>)}
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(1)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold disabled:opacity-40">First</button>
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold disabled:opacity-40">Prev</button>
        {pages.map((p, idx) => (
          <span key={p} className="inline-flex items-center gap-1">
            {idx > 0 && p - pages[idx - 1] > 1 && <span className="px-1">...</span>}
            <button type="button" onClick={() => onPageChange(p)} className={`rounded-lg px-2.5 py-1.5 font-bold ${p === page ? "bg-[#0B5394] text-white" : "border border-slate-200 hover:bg-slate-100"}`}>{p}</button>
          </span>
        ))}
        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold disabled:opacity-40">Next</button>
        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(totalPages)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold disabled:opacity-40">Last</button>
      </div>
    </div>
  );
}
