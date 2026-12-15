"use client";
import { useMemo, useState } from "react";

export type SortDirection = "asc" | "desc";
export type SortType = "string" | "number" | "date";

export function useTableControls<T>(rows: T[], getValue: (row: T, key: string) => unknown, initialKey = "", initialDirection: SortDirection = "asc") {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState(initialKey);
  const [direction, setDirection] = useState<SortDirection>(initialDirection);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const setSearch = (value: string) => { setQuery(value); setPage(1); };
  const sort = (key: string) => { if (sortKey === key) setDirection((d) => d === "asc" ? "desc" : "asc"); else { setSortKey(key); setDirection("asc"); } setPage(1); };
  const sorted = useMemo(() => [...rows].filter((row) => !query || Object.values(row as object).some((value) => String(value ?? "").toLowerCase().includes(query.toLowerCase()))).sort((a, b) => {
    if (!sortKey) return 0; const av = getValue(a, sortKey); const bv = getValue(b, sortKey); const an = typeof av === "number" ? av : Date.parse(String(av)) || String(av ?? "").toLowerCase(); const bn = typeof bv === "number" ? bv : Date.parse(String(bv)) || String(bv ?? "").toLowerCase(); const result = an < bn ? -1 : an > bn ? 1 : 0; return direction === "asc" ? result : -result;
  }), [rows, query, sortKey, direction, getValue]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);
  return { query, setSearch, sortKey, direction, sort, page: safePage, setPage, pageSize, setPageSize: (n: number) => { setPageSize(n); setPage(1); }, total: sorted.length, totalPages, visible, reset: () => { setQuery(""); setSortKey(initialKey); setDirection(initialDirection); setPage(1); } };
}
