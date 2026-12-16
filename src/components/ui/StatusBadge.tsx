import { getBadgeClass } from "@/lib/format";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  BARU: "border-blue-200 bg-blue-50 text-blue-700",
  "TOP UP": "border-purple-200 bg-purple-50 text-purple-700",
  RESTRUKTURISASI: "border-amber-200 bg-amber-50 text-amber-700",
  "ADENDUM JAMINAN": "border-emerald-200 bg-emerald-50 text-emerald-700",
  "ADENDUM JANGKA WAKTU": "border-slate-300 bg-slate-100 text-slate-700",
};

export function StatusBadge({
  label,
  color = "blue",
  variant = "status",
  className,
}: {
  label: string;
  color?: string;
  variant?: "status" | "category";
  className?: string;
}) {
  const palette = variant === "category"
    ? CATEGORY_COLORS[label.toUpperCase()] || "border-slate-200 bg-slate-100 text-slate-700"
    : getBadgeClass(color);

  return (
    <span
      title={label}
      className={cn(
        "inline-flex max-w-[240px] items-center truncate rounded-full border px-2.5 py-1 text-xs font-semibold",
        palette,
        className,
      )}
    >
      {label}
    </span>
  );
}
