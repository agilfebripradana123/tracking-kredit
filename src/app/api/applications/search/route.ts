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
  "KEPUTUSAN_DISETUJUI",
  "KEPUTUSAN_DISETUJUI_PERUBAHAN",
  "KEPUTUSAN_DITOLAK",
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
    if (!application) return NextResponse.json({ error: "Nomor registrasi tidak ditemukan." }, { status: 404 });
    const gate = checkAnalystAndCompliance(application.histories);
    const statuses = await prisma.creditStatus.findMany({
      where: {
        isActive: true,
        code: { in: WORKFLOW_STATUS_CODES },
        ...(user.role === "SUPER_ADMIN" ? {} : { allowedRole: user.role }),
      },
      orderBy: { sortOrder: "asc" },
    });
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
