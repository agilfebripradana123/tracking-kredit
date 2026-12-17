import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkAnalystAndCompliance, getApplicationForUser } from "@/services/application.service";
import { prisma } from "@/lib/prisma";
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
        ...(user.role === "SUPER_ADMIN" ? {} : { allowedRole: user.role }),
        ...(user.role === "KASUBBAG_ANALIS"
          ? {
              code:
                application.currentStatus.code === "REGISTRASI_BARU"
                  ? "MULAI_ANALISA"
                  : application.currentStatus.code === "SELESAI_ASSESSMENT"
                    ? { in: ["ANALISA_SELESAI_KOMITE", "KEPUTUSAN_DISETUJUI", "KEPUTUSAN_DISETUJUI_PERUBAHAN", "KEPUTUSAN_DITOLAK"] }
                    : application.currentStatus.code === "ANALISA_SELESAI_KOMITE"
                      ? { in: ["KEPUTUSAN_DISETUJUI", "KEPUTUSAN_DISETUJUI_PERUBAHAN", "KEPUTUSAN_DITOLAK"] }
                      : undefined,
            }
          : {}),
        ...(user.role === "KABAG_LEGAL"
          ? {
              code:
                application.currentStatus.code === "KEPUTUSAN_DISETUJUI" ||
                application.currentStatus.code === "KEPUTUSAN_DISETUJUI_PERUBAHAN"
                  ? { in: ["VERIFIKASI_KABAG_LEGAL", "DIKEMBALIKAN_KOREKSI_LEGAL"] }
                  : application.currentStatus.code === "BERKAS_CAIR_DITERIMA_LEGAL"
                    ? "PENGARSIPAN"
                    : { in: ["BERKAS_CAIR_DITERIMA_LEGAL", "PENGARSIPAN"] },
            }
          : {}),
        ...(user.role === "PE_KEPATUHAN"
          ? {
              code:
                application.currentStatus.code === "PROSES_ANALISA"
                  ? "ASSESSMENT_KEPATUHAN"
                  : application.currentStatus.code === "ASSESSMENT_KEPATUHAN"
                    ? "SELESAI_ASSESSMENT"
                    : application.currentStatus.code === "BERKAS_CAIR_DITERIMA"
                      ? "SELESAI_PENGECEKAN_BERKAS_CAIR"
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
