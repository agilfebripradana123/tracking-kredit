import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { listApplications } from "@/services/application.service";
import { PageHeader } from "@/components/ui/PageHeader";
import { RegistrasiSayaClient } from "./registrasi-saya-client";

export default async function RegistrasiSayaPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CUSTOMER_SERVICE" && user.role !== "SUPER_ADMIN")) {
    redirect("/dashboard");
  }
  const [rows, creditTypes, applicationCategories] = await Promise.all([
    listApplications(user, undefined, undefined, undefined, user.role === "SUPER_ADMIN" ? undefined : user.userId),
    prisma.creditType.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.applicationCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.role === "SUPER_ADMIN" ? "Kelola Registrasi" : "Registrasi Saya"}
        description={
          user.role === "SUPER_ADMIN"
            ? "Kelola seluruh pengajuan kredit. Admin dapat mengedit atau menghapus pengajuan."
            : "Daftar pengajuan kredit yang Anda buat. Anda dapat mengedit atau menghapus selama status masih Registrasi Baru."
        }
      />
      <RegistrasiSayaClient
        rows={rows.map((r) => ({
          id: r.id,
          registrationNumber: r.registrationNumber,
          debtorName: r.debtorName,
          debtorAddress: r.debtorAddress,
          debtorPhone: r.debtorPhone,
          plafond: Number(r.plafond),
          tenorMonths: r.tenorMonths,
          creditTypeId: r.creditTypeId,
          applicationCategoryId: r.applicationCategoryId,
          createdAt: r.createdAt.toISOString(),
          currentStatus: { code: r.currentStatus.code, name: r.currentStatus.name, badgeColor: r.currentStatus.badgeColor },
        }))}
        creditTypes={creditTypes.map((c) => ({ id: c.id, name: c.name }))}
        applicationCategories={applicationCategories.map((c) => ({ id: c.id, name: c.name }))}
        userRole={user.role}
      />
    </div>
  );
}
