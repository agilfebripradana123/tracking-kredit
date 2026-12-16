import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getNextRegistrationPreview } from "@/services/application.service";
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
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-5 text-center text-2xl font-extrabold uppercase tracking-wide text-[#0B5394]">
        REGISTER KREDIT BARU
      </h1>
      <div className="rounded-2xl bg-[#D1D9E6] p-4 sm:p-6 md:p-8">
        <RegistrasiForm
          creditTypes={creditTypes}
          applicationCategories={applicationCategories}
          nextRegistrationPreview={nextRegistrationPreview}
        />
      </div>
    </div>
  );
}
