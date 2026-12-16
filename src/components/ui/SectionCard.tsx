import { cn } from "@/lib/utils";

export function SectionCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border-2 border-slate-300 bg-white p-4 shadow-sm sm:p-6", className)}>
      {children}
    </section>
  );
}
