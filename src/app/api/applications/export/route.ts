import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getCurrentUser } from "@/lib/auth";
import { listApplications } from "@/services/application.service";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const rows = await listApplications(user, url.searchParams.get("search") || undefined, url.searchParams.get("unitId") || undefined, url.searchParams.get("statusId") || undefined);
  const data = rows.map((r, index) => ({
    No: index + 1,
    "No. Register": r.registrationNumber,
    "Tanggal Input": r.createdAt.toISOString(),
    "Unit / Cabang": r.unit.name,
    "Nama Nasabah": r.debtorName,
    Alamat: r.debtorAddress,
    "No. HP": r.debtorPhone,
    "Jenis Kredit": r.creditType.name,
    "Kategori Pengajuan": r.applicationCategory?.name || "",
    "Plafon (Rp)": Number(r.plafond),
    "Jangka Waktu (Bulan)": r.tenorMonths,
    "Tahap Saat Ini": r.currentStatus.stage,
    "Status Terakhir": r.currentStatus.name,
    "Posisi Bagian": r.currentStatus.allowedRole,
    "Catatan Terakhir": [...r.histories].reverse().find((h) => h.note?.trim())?.note || "",
  }));
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Register");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Daftar-Register-Kredit-BPR-Wonosobo-${date}.xlsx"`,
    },
  });
}
