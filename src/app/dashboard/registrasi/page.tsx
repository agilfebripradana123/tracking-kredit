import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RegistrasiForm } from "./registrasi-form";

export default async function RegistrasiPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CUSTOMER_SERVICE" && user.role !== "SUPER_ADMIN")) {
    redirect("/dashboard");
  }
  const creditTypes = await prisma.creditType.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return (
    <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold text-[#0D47A1]">Registrasi Pengajuan Kredit Baru</h1>
      <p className="mb-6 text-sm text-slate-500">Nomor registrasi akan dibuat otomatis saat disimpan.</p>
      <RegistrasiForm creditTypes={creditTypes} />
    </div>
  );
}
