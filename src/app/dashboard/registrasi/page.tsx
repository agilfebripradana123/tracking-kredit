import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getNextRegistrationPreview } from "@/services/application.service";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/SectionCard";
import { RegistrasiForm } from "./registrasi-form";

export default async function RegistrasiPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CUSTOMER_SERVICE" && user.role !== "SUPER_ADMIN")) {
    redirect("/dashboard");
  }
  const [creditTypes, applicationCategories, nextRegistrationPreview] = await Promise.all([
    prisma.creditType.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.applicationCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    getNextRegistrationPreview(user.unitId, user.unitCode),
  ]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Register Kredit Baru"
        description="Input pengajuan kredit baru sesuai unit kerja dan cetak barcode register."
      />
      <SectionCard>
        <RegistrasiForm
          creditTypes={creditTypes}
          applicationCategories={applicationCategories}
          nextRegistrationPreview={nextRegistrationPreview}
        />
      </SectionCard>
    </div>
  );
}
