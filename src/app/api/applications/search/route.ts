import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkAnalystAndCompliance, getApplicationForUser } from "@/services/application.service";
import { prisma } from "@/lib/prisma";
const WORKFLOW_STATUS_CODES = [
  "REGISTRASI_BARU",
  "MULAI_ANALISA",
  "PROSES_ANALISA",
  "ASSESSMENT_KEPATUHAN",
  "ANALISA_SELESAI_KOMITE",
  "PEMERIKSAAN_JAMINAN",
  "POTONGAN_DAN_SPPK",
  "PEMERIKSAAN_LEGALITAS",
  "VERIFIKASI_KABAG_LEGAL",
  "TTD_DIREKSI_SELESAI",
  "SELESAI_PENGECEKAN_TTD",
  "SIAP_CAIR",
  "SELESAI_PENCAIRAN",
  "SELESAI_PENGECEKAN_BERKAS_CAIR",
  "PENGARSIPAN",
];

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const registration = new URL(request.url).searchParams.get("registration") || "";
    const application = await getApplicationForUser(user, registration);
    if (!application) return NextResponse.json({ error: "Nomor registrasi tidak ditemukan atau bukan milik unit Anda." }, { status: 404 });
    const statuses = await prisma.creditStatus.findMany({
      where: {
        isActive: true,
        ...(user.role === "SUPER_ADMIN" ? { code: { in: WORKFLOW_STATUS_CODES } } : { allowedRole: user.role }),
        ...(user.role === "CUSTOMER_SERVICE"
          ? {
              code:
                application.currentStatus.code === "TTD_DIREKSI_SELESAI" ||
                application.currentStatus.code === "SELESAI_PENGECEKAN_TTD"
                  ? "SIAP_CAIR"
                  : application.currentStatus.code === "SIAP_CAIR"
                    ? "SELESAI_PENCAIRAN"
                    : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "KASUBBAG_ANALIS"
          ? {
              code:
                application.currentStatus.code === "REGISTRASI_BARU"
                  ? "MULAI_ANALISA"
                  : application.currentStatus.code === "ASSESSMENT_KEPATUHAN" ||
                    application.currentStatus.code === "SELESAI_ASSESSMENT"
                    ? "ANALISA_SELESAI_KOMITE"
                    : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "KABAG_LEGAL"
          ? {
              code:
                application.currentStatus.code === "ANALISA_SELESAI_KOMITE" ||
                application.currentStatus.code === "PEMERIKSAAN_JAMINAN" ||
                application.currentStatus.code === "POTONGAN_DAN_SPPK" ||
                application.currentStatus.code === "PEMERIKSAAN_LEGALITAS"
                  ? "VERIFIKASI_KABAG_LEGAL"
                  : application.currentStatus.code === "TTD_DIREKSI_SELESAI"
                    ? "SELESAI_PENGECEKAN_TTD"
                    : application.currentStatus.code === "SELESAI_PENGECEKAN_BERKAS_CAIR" ||
                      application.currentStatus.code === "BERKAS_CAIR_DITERIMA"
                      ? "PENGARSIPAN"
                      : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "PE_KEPATUHAN"
          ? {
              code:
                application.currentStatus.code === "PROSES_ANALISA"
                  ? "ASSESSMENT_KEPATUHAN"
                  : application.currentStatus.code === "SELESAI_PENCAIRAN"
                    ? "SELESAI_PENGECEKAN_BERKAS_CAIR"
                    : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "STAFF_ANALIS"
          ? {
              code:
                application.currentStatus.code === "MULAI_ANALISA"
                  ? "PROSES_ANALISA"
                  : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "ADMIN_JAMINAN"
          ? {
              code:
                application.currentStatus.code === "ANALISA_SELESAI_KOMITE"
                  ? "PEMERIKSAAN_JAMINAN"
                  : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "ADMIN_KREDIT"
          ? {
              code:
                application.currentStatus.code === "ANALISA_SELESAI_KOMITE" ||
                application.currentStatus.code === "PEMERIKSAAN_JAMINAN"
                  ? "POTONGAN_DAN_SPPK"
                  : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "ADMIN_LEGAL"
          ? {
              code:
                application.currentStatus.code === "ANALISA_SELESAI_KOMITE" ||
                application.currentStatus.code === "POTONGAN_DAN_SPPK"
                  ? "PEMERIKSAAN_LEGALITAS"
                  : { in: [] as string[] },
            }
          : {}),
        ...(user.role === "DIREKSI"
          ? {
              code:
                application.currentStatus.code === "VERIFIKASI_KABAG_LEGAL"
                  ? "TTD_DIREKSI_SELESAI"
                  : { in: [] as string[] },
            }
          : {}),
      },
      orderBy: { sortOrder: "asc" },
    });
    const gate = checkAnalystAndCompliance(application.histories);
    const canProcess =
      !application.currentStatus.isFinal &&
      (user.role === "SUPER_ADMIN" ||
        (application.handoverReady
          ? application.currentStatus.allowedRole !== user.role
          : application.currentStatus.allowedRole === user.role));
    const canHandover =
      !application.currentStatus.isFinal &&
      application.currentStatus.code !== "BERKAS_CAIR_DITERIMA_LEGAL" &&
      (user.role === "SUPER_ADMIN" ||
        (!application.handoverReady && application.currentStatus.allowedRole === user.role));
    return NextResponse.json({ application, statuses, gate, canProcess, canHandover, userRole: user.role });
  } catch (error) {
    console.error("Application search failed:", error);
    return NextResponse.json({ error: "Database tidak dapat dihubungi. Periksa koneksi MySQL VPS lalu coba lagi." }, { status: 503 });
  }
}
