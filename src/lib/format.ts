export function formatRupiah(value: number | string) {
  const num = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(num) ? num : 0);
}

export function formatWIB(dateInput: Date | string) {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const formatted = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${formatted.replace(",", "")} WIB`;
}

export function formatDurationHours(from: Date | string) {
  const start = typeof from === "string" ? new Date(from) : from;
  const diffMs = Math.max(0, Date.now() - start.getTime());
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 24) return `${hours} jam`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return `${days} hari ${remHours} jam`;
}

export function getBadgeClass(color: string) {
  const map: Record<string, string> = {
    blue: "bg-blue-100 text-blue-800 border-blue-200",
    amber: "bg-amber-100 text-amber-800 border-amber-200",
    purple: "bg-purple-100 text-purple-800 border-purple-200",
    emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
    red: "bg-red-100 text-red-800 border-red-200",
    slate: "bg-slate-100 text-slate-800 border-slate-200",
  };
  return map[color] ?? map.blue;
}
