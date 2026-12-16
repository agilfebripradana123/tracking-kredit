import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();
const DEMO_PREFIX = "DEMO-";
const units = ["PUSAT", "WONOSOBO", "MOJOTENGAH", "KALIKAJAR", "KEJAJAR", "LEKSONO", "GARUNG", "KALIWIRO", "KERTEK", "SAPURAN", "SELOMERTO", "WADASLINTANG", "WATUMALANG", "SUKOHARJO", "KEPIL", "KALIBAWANG"];
const roleFor: Record<string, Role> = {
  REGISTRASI_BARU: Role.CUSTOMER_SERVICE, PERMINTAAN_SLIK: Role.MARKETING, SLIK_BERMASALAH: Role.MARKETING,
  VERIFIKASI_KABAG_KREDIT: Role.KABAG_KREDIT, MULAI_ANALISA: Role.KASUBBAG_ANALIS, PROSES_ANALISA: Role.STAFF_ANALIS,
  ASSESSMENT_KEPATUHAN: Role.PE_KEPATUHAN, SELESAI_ASSESSMENT: Role.PE_KEPATUHAN, ANALISA_SELESAI_KOMITE: Role.KASUBBAG_ANALIS,
  KEPUTUSAN_DISETUJUI: Role.KASUBBAG_ANALIS, KEPUTUSAN_DITOLAK: Role.KASUBBAG_ANALIS, PEMERIKSAAN_JAMINAN: Role.ADMIN_JAMINAN,
  DOKUMEN_JAMINAN_LENGKAP: Role.ADMIN_JAMINAN, HITUNG_BIAYA_NOTARIS: Role.ADMIN_LEGAL, POTONGAN_DAN_SPPK: Role.ADMIN_KREDIT,
  KONFIRMASI_SPPK_DEBITUR: Role.MARKETING, DEBITUR_SETUJU_SPPK: Role.ADMIN_KREDIT, PEMERIKSAAN_LEGALITAS: Role.ADMIN_LEGAL,
  VERIFIKASI_KABAG_LEGAL: Role.KABAG_LEGAL, PROSES_TTD_DIREKSI: Role.DIREKSI, TTD_DIREKSI_SELESAI: Role.DIREKSI,
  BERKAS_SIAP_DICAIRKAN: Role.KASUBBAG_PELAYANAN, KONFIRMASI_MARKETING_DOKUMEN: Role.MARKETING,
};
const paths = {
  complete: ["REGISTRASI_BARU", "PERMINTAAN_SLIK", "VERIFIKASI_KABAG_KREDIT", "MULAI_ANALISA", "PROSES_ANALISA", "ASSESSMENT_KEPATUHAN", "SELESAI_ASSESSMENT", "ANALISA_SELESAI_KOMITE", "KEPUTUSAN_DISETUJUI", "PEMERIKSAAN_JAMINAN", "DOKUMEN_JAMINAN_LENGKAP", "HITUNG_BIAYA_NOTARIS", "POTONGAN_DAN_SPPK", "KONFIRMASI_SPPK_DEBITUR", "DEBITUR_SETUJU_SPPK", "PEMERIKSAAN_LEGALITAS", "VERIFIKASI_KABAG_LEGAL", "PROSES_TTD_DIREKSI", "TTD_DIREKSI_SELESAI", "BERKAS_SIAP_DICAIRKAN"],
  normal: ["REGISTRASI_BARU", "PERMINTAAN_SLIK", "VERIFIKASI_KABAG_KREDIT", "MULAI_ANALISA", "PROSES_ANALISA"],
  rejected: ["REGISTRASI_BARU", "PERMINTAAN_SLIK", "VERIFIKASI_KABAG_KREDIT", "MULAI_ANALISA", "PROSES_ANALISA", "ANALISA_SELESAI_KOMITE", "KEPUTUSAN_DITOLAK"],
};
const names = ["Budi Santoso", "Siti Aminah", "Joko Setiawan", "Rina Wulandari", "Agus Haryanto", "Dwi Lestari", "Eko Prabowo", "Novi Andriani", "Wahyu Saputra", "Sri Mulyani", "Teguh Riyadi", "Lilis Kurniasih", "Fajar Nugroho", "Yuni Astuti", "Hendra Wijaya", "Maya Sari", "Rizal Maulana", "Nanik Susanti", "Dedi Irawan", "Fitri Handayani", "Bambang Setiaji", "Wulan Puspita", "Arif Rahman", "Desi Anggraini"];
const kecamatan = ["Kalikajar", "Kertek", "Sapuran", "Kepil", "Kaliwiro", "Wadaslintang", "Leksono", "Sukoharjo", "Selomerto", "Mojotengah", "Garung", "Kejajar", "Watumalang", "Wonosobo", "Kalibawang", "Wonosobo"];

async function main() {
  const statusRows = await prisma.creditStatus.findMany();
  const type = await prisma.creditType.findFirstOrThrow({ where: { code: "UMUM" } });
  const unitRows = await prisma.unit.findMany({ where: { code: { in: units } } });
  const users = await prisma.user.findMany({ where: { unitId: { in: unitRows.map((u) => u.id) } }, include: { unit: true } });
  const status = new Map(statusRows.map((s) => [s.code, s]));
  const unit = new Map(unitRows.map((u) => [u.code, u]));
  const user = (u: string, role: Role) => users.find((x) => x.unit.code === u && x.role === role) ?? users.find((x) => x.unit.code === "PUSAT" && x.role === role) ?? users.find((x) => x.role === role) ?? users[0];
  await prisma.creditDocument.deleteMany({ where: { fileName: { startsWith: DEMO_PREFIX } } });
  await prisma.creditHistory.deleteMany({ where: { application: { registrationNumber: { startsWith: DEMO_PREFIX } } } });
  await prisma.creditApplication.deleteMany({ where: { registrationNumber: { startsWith: DEMO_PREFIX } } });

  const records = Array.from({ length: 24 }, (_, i) => ({
    unit: units[i % units.length], name: names[i], address: `Dusun ${i + 1}, Kecamatan ${kecamatan[i]}, Kabupaten Wonosobo`, plafond: [15000000, 25000000, 50000000, 75000000, 125000000, 250000000, 500000000][i % 7], tenor: [12, 24, 36, 48, 60][i % 5],
    kind: i < 6 ? "complete" : i < 12 ? "stuck" : i < 18 ? "normal" : i < 21 ? "special" : "rejected",
  }));
  for (let i = 0; i < records.length; i++) {
    const r = records[i]; const u = unit.get(r.unit)!; const cs = user(r.unit, Role.CUSTOMER_SERVICE); const list = r.kind === "complete" ? paths.complete : r.kind === "rejected" ? paths.rejected : r.kind === "normal" ? paths.normal : r.kind === "special" ? ["REGISTRASI_BARU", "PERMINTAAN_SLIK", i % 2 ? "KONFIRMASI_MARKETING_DOKUMEN" : "SLIK_BERMASALAH"] : ["REGISTRASI_BARU", "PERMINTAAN_SLIK", "VERIFIKASI_KABAG_KREDIT", ["PROSES_ANALISA", "ASSESSMENT_KEPATUHAN", "PEMERIKSAAN_JAMINAN", "HITUNG_BIAYA_NOTARIS", "VERIFIKASI_KABAG_LEGAL", "PROSES_TTD_DIREKSI"][i % 6]];
    const number = `${DEMO_PREFIX}${String(i + 1).padStart(3, "0")}/${u.code}/600557/12/2026`;
    const createdAt = new Date(Date.now() - (r.kind === "stuck" ? 120 : i + 2) * 3600000);
    const app = await prisma.creditApplication.create({ data: { registrationNumber: number, sequenceNumber: 900 + i, regMonth: 12, regYear: 2026, debtorName: r.name, debtorAddress: r.address, debtorPhone: `0812${String(10000000 + i)}`, marketingPhone: `0813${String(20000000 + i)}`, plafond: r.plafond, tenorMonths: r.tenor, unitId: u.id, creditTypeId: type.id, currentStatusId: status.get(list[list.length - 1])!.id, createdById: cs.id, lastActionAt: new Date(Date.now() - (r.kind === "stuck" ? 120 : 1) * 3600000), createdAt } });
    for (let j = 0; j < list.length; j++) { const s = status.get(list[j])!; const actor = user(r.unit, roleFor[s.code] ?? Role.CUSTOMER_SERVICE); const history = await prisma.creditHistory.create({ data: { applicationId: app.id, statusId: s.id, userId: actor.id, unitId: u.id, note: r.kind === "stuck" && j === list.length - 1 ? ["Menunggu kelengkapan SHM asli dari debitur", "Menunggu jadwal TTD Direktur Operasional", "Menunggu hasil appraisal jaminan"][i % 3] : r.kind === "rejected" && j === list.length - 1 ? "Ditolak karena rasio kemampuan bayar tidak memenuhi ketentuan." : `Verifikasi tahap ${j + 1} selesai oleh ${actor.fullName}.`, createdAt: new Date(createdAt.getTime() + j * 3600000) } }); if (j === 0 || j === list.length - 1 || j % 4 === 0) await prisma.creditDocument.create({ data: { applicationId: app.id, historyId: history.id, docType: j === 1 ? "SLIK" : j > 10 ? "SPPK" : "BERKAS_AWAL", fileName: `${DEMO_PREFIX}${i + 1}-${j + 1}.pdf`, fileUrl: `/uploads/berkas/${DEMO_PREFIX}${i + 1}-${j + 1}.pdf`, uploadedById: actor.id } }); }
  }
  console.log(`Dummy selesai: ${records.length} pengajuan, ${units.length} unit.`);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
