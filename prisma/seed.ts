import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const UNITS = [
  { unitCodeNumber: "01", code: "PUSAT", name: "Kantor Pusat", isHeadOffice: true },
  { unitCodeNumber: "02", code: "WONOSOBO", name: "Cabang Wonosobo", isHeadOffice: false },
  { unitCodeNumber: "03", code: "MOJOTENGAH", name: "Cabang Mojotengah", isHeadOffice: false },
  { unitCodeNumber: "04", code: "KALIKAJAR", name: "Cabang Kalikajar", isHeadOffice: false },
  { unitCodeNumber: "05", code: "KEJAJAR", name: "Cabang Kejajar", isHeadOffice: false },
  { unitCodeNumber: "06", code: "LEKSONO", name: "Cabang Leksono", isHeadOffice: false },
  { unitCodeNumber: "07", code: "GARUNG", name: "Cabang Garung", isHeadOffice: false },
  { unitCodeNumber: "08", code: "KALIWIRO", name: "Cabang Kaliwiro", isHeadOffice: false },
  { unitCodeNumber: "09", code: "KERTEK", name: "Cabang Kertek", isHeadOffice: false },
  { unitCodeNumber: "10", code: "SAPURAN", name: "Cabang Sapuran", isHeadOffice: false },
  { unitCodeNumber: "11", code: "SELOMERTO", name: "Cabang Selomerto", isHeadOffice: false },
  { unitCodeNumber: "12", code: "WADASLINTANG", name: "Cabang Wadaslintang", isHeadOffice: false },
  { unitCodeNumber: "17", code: "WATUMALANG", name: "Cabang Watumalang", isHeadOffice: false },
  { unitCodeNumber: "18", code: "SUKOHARJO", name: "Cabang Sukoharjo", isHeadOffice: false },
  { unitCodeNumber: "19", code: "KEPIL", name: "Cabang Kepil", isHeadOffice: false },
  { unitCodeNumber: "20", code: "KALIBAWANG", name: "Cabang Kalibawang", isHeadOffice: false },
] as const;

const CREDIT_TYPES = [
  { code: "UMUM", name: "UMUM", description: "Kredit Umum.", sortOrder: 1 },
  { code: "KELOMPOK", name: "KELOMPOK", description: "Kredit Kelompok.", sortOrder: 2 },
  { code: "PEGAWAI", name: "PEGAWAI", description: "Kredit Pegawai.", sortOrder: 3 },
  { code: "PERANGKAT_DESA", name: "PERANGKAT DESA", description: "Kredit Perangkat Desa.", sortOrder: 4 },
  { code: "KKB", name: "KKB", description: "Kredit Kendaraan Bermotor.", sortOrder: 5 },
  { code: "KRETAMAS", name: "KRETAMAS", description: "Kredit Kretamas.", sortOrder: 6 },
  { code: "YARNEN", name: "YARNEN", description: "Kredit Yarnen (Bayar Panen).", sortOrder: 7 },
  { code: "BERUMROH", name: "BERUMROH", description: "Kredit Berumroh.", sortOrder: 8 },
];

const APPLICATION_CATEGORIES = [
  { code: "BARU", name: "BARU", description: "Pengajuan kredit baru.", sortOrder: 1 },
  { code: "TOP_UP", name: "TOP UP", description: "Penambahan plafon kredit berjalan.", sortOrder: 2 },
  { code: "RESTRUKTURISASI", name: "RESTRUKTURISASI", description: "Restrukturisasi fasilitas kredit.", sortOrder: 3 },
  { code: "ADENDUM_JAMINAN", name: "ADENDUM JAMINAN", description: "Perubahan/adendum agunan kredit.", sortOrder: 4 },
  { code: "ADENDUM_JANGKA_WAKTU", name: "ADENDUM JANGKA WAKTU", description: "Perubahan/adendum jangka waktu kredit.", sortOrder: 5 },
];

const CREDIT_STATUSES: Array<{
  code: string;
  name: string;
  stage: number;
  allowedRole: Role;
  badgeColor: string;
  isFinal: boolean;
  sortOrder: number;
}> = [
  // Tahap 1
  {
    code: "REGISTRASI_BARU",
    name: "Registrasi Baru (CS)",
    stage: 1,
    allowedRole: Role.CUSTOMER_SERVICE,
    badgeColor: "blue",
    isFinal: false,
    sortOrder: 10,
  },
  {
    code: "PERMINTAAN_SLIK",
    name: "Permintaan & Upload SLIK (Marketing)",
    stage: 1,
    allowedRole: Role.MARKETING,
    badgeColor: "blue",
    isFinal: false,
    sortOrder: 20,
  },
  {
    code: "SLIK_BERMASALAH",
    name: "SLIK Bermasalah - Konfirmasi Debitur",
    stage: 1,
    allowedRole: Role.MARKETING,
    badgeColor: "amber",
    isFinal: false,
    sortOrder: 30,
  },
  {
    code: "VERIFIKASI_KABAG_KREDIT",
    name: "Verifikasi Berkas (Kabag Kredit)",
    stage: 1,
    allowedRole: Role.KABAG_KREDIT,
    badgeColor: "blue",
    isFinal: false,
    sortOrder: 40,
  },
  {
    code: "MULAI_ANALISA",
    name: "Mulai Proses Analisa (Kasubbag Analis)",
    stage: 1,
    allowedRole: Role.KASUBBAG_ANALIS,
    badgeColor: "purple",
    isFinal: false,
    sortOrder: 50,
  },
  {
    code: "PROSES_ANALISA",
    name: "Proses Analisa Kredit (Staff Analis)",
    stage: 1,
    allowedRole: Role.STAFF_ANALIS,
    badgeColor: "purple",
    isFinal: false,
    sortOrder: 60,
  },
  {
    code: "ASSESSMENT_KEPATUHAN",
    name: "Proses Assessment Kepatuhan / Manrisk (PE Kepatuhan)",
    stage: 1,
    allowedRole: Role.PE_KEPATUHAN,
    badgeColor: "amber",
    isFinal: false,
    sortOrder: 70,
  },
  {
    code: "SELESAI_ASSESSMENT",
    name: "Selesai Assessment (PE Kepatuhan)",
    stage: 1,
    allowedRole: Role.PE_KEPATUHAN,
    badgeColor: "emerald",
    isFinal: false,
    sortOrder: 80,
  },
  {
    code: "ANALISA_SELESAI_KOMITE",
    name: "Proses Analisa Selesai / Komite (Kasubbag Analis)",
    stage: 1,
    allowedRole: Role.KASUBBAG_ANALIS,
    badgeColor: "purple",
    isFinal: false,
    sortOrder: 90,
  },
  {
    code: "KEPUTUSAN_DISETUJUI",
    name: "Keputusan: Disetujui",
    stage: 1,
    allowedRole: Role.KASUBBAG_ANALIS,
    badgeColor: "emerald",
    isFinal: false,
    sortOrder: 100,
  },
  {
    code: "KEPUTUSAN_DISETUJUI_PERUBAHAN",
    name: "Keputusan: Disetujui Dengan Perubahan",
    stage: 1,
    allowedRole: Role.KASUBBAG_ANALIS,
    badgeColor: "amber",
    isFinal: false,
    sortOrder: 110,
  },
  {
    code: "KEPUTUSAN_DITOLAK",
    name: "Keputusan: Ditolak",
    stage: 1,
    allowedRole: Role.KASUBBAG_ANALIS,
    badgeColor: "red",
    isFinal: true,
    sortOrder: 120,
  },

  // Tahap 2
  {
    code: "PEMERIKSAAN_JAMINAN",
    name: "Pemeriksaan Dokumen & Jaminan (Admin Jaminan)",
    stage: 2,
    allowedRole: Role.ADMIN_JAMINAN,
    badgeColor: "blue",
    isFinal: false,
    sortOrder: 200,
  },
  {
    code: "KONFIRMASI_MARKETING_DOKUMEN",
    name: "Menunggu Konfirmasi Marketing (Dokumen Tidak Lengkap)",
    stage: 2,
    allowedRole: Role.MARKETING,
    badgeColor: "amber",
    isFinal: false,
    sortOrder: 210,
  },
  {
    code: "DOKUMEN_JAMINAN_LENGKAP",
    name: "Dokumen Jaminan Lengkap (Admin Jaminan)",
    stage: 2,
    allowedRole: Role.ADMIN_JAMINAN,
    badgeColor: "emerald",
    isFinal: false,
    sortOrder: 220,
  },
  {
    code: "HITUNG_BIAYA_NOTARIS",
    name: "Hitung Biaya Notaris (Admin Legal)",
    stage: 2,
    allowedRole: Role.ADMIN_LEGAL,
    badgeColor: "blue",
    isFinal: false,
    sortOrder: 230,
  },
  {
    code: "POTONGAN_DAN_SPPK",
    name: "Pembuatan Rincian Potongan & Upload SPPK (Admin Kredit)",
    stage: 2,
    allowedRole: Role.ADMIN_KREDIT,
    badgeColor: "purple",
    isFinal: false,
    sortOrder: 240,
  },
  {
    code: "KONFIRMASI_SPPK_DEBITUR",
    name: "Konfirmasi SPPK ke Debitur (Marketing)",
    stage: 2,
    allowedRole: Role.MARKETING,
    badgeColor: "amber",
    isFinal: false,
    sortOrder: 250,
  },
  {
    code: "DEBITUR_SETUJU_SPPK",
    name: "Debitur Setuju SPPK - Input Master Pinjaman (Admin Kredit)",
    stage: 2,
    allowedRole: Role.ADMIN_KREDIT,
    badgeColor: "emerald",
    isFinal: false,
    sortOrder: 260,
  },

  // Tahap 3
  {
    code: "PEMERIKSAAN_LEGALITAS",
    name: "Pemeriksaan Dokumen Legalitas (Admin Legal)",
    stage: 3,
    allowedRole: Role.ADMIN_LEGAL,
    badgeColor: "blue",
    isFinal: false,
    sortOrder: 300,
  },
  {
    code: "VERIFIKASI_KABAG_LEGAL",
    name: "Verifikasi Dokumen & Master Pinjaman (Kabag Legal)",
    stage: 3,
    allowedRole: Role.KABAG_LEGAL,
    badgeColor: "purple",
    isFinal: false,
    sortOrder: 310,
  },
  {
    code: "DIKEMBALIKAN_KOREKSI_LEGAL",
    name: "Dikembalikan Untuk Koreksi (Kabag Legal)",
    stage: 3,
    allowedRole: Role.KABAG_LEGAL,
    badgeColor: "red",
    isFinal: false,
    sortOrder: 320,
  },
  {
    code: "PROSES_TTD_DIREKSI",
    name: "Proses Tanda Tangan Direksi (Kabag Legal / Direksi)",
    stage: 3,
    allowedRole: Role.DIREKSI,
    badgeColor: "amber",
    isFinal: false,
    sortOrder: 330,
  },
  {
    code: "TTD_DIREKSI_SELESAI",
    name: "Tanda Tangan Direksi Selesai",
    stage: 3,
    allowedRole: Role.DIREKSI,
    badgeColor: "emerald",
    isFinal: false,
    sortOrder: 340,
  },
  {
    code: "BERKAS_SIAP_DICAIRKAN",
    name: "Berkas Siap Dicairkan (Kasubbag Pelayanan)",
    stage: 3,
    allowedRole: Role.KASUBBAG_PELAYANAN,
    badgeColor: "emerald",
    isFinal: true,
    sortOrder: 350,
  },
];

async function main() {
  const passwordHash = await bcrypt.hash("12345678", 10);

  // 1. Seed 16 Units
  const unitMap = new Map<string, string>();
  for (const unit of UNITS) {
    const upserted = await prisma.unit.upsert({
      where: { code: unit.code },
      update: {
        unitCodeNumber: unit.unitCodeNumber,
        name: unit.name,
        bankCode: "600557",
        isHeadOffice: unit.isHeadOffice,
        isActive: true,
      },
      create: {
        unitCodeNumber: unit.unitCodeNumber,
        code: unit.code,
        name: unit.name,
        bankCode: "600557",
        isHeadOffice: unit.isHeadOffice,
        isActive: true,
      },
    });
    unitMap.set(unit.code, upserted.id);
  }

  const pusatId = unitMap.get("PUSAT")!;

  const OFFICIAL_USERS: Array<{ username: string; fullName: string; role: Role; unitCode: string }> = [
    ...UNITS.map((u) => ({
      username: `cs_${u.code.toLowerCase()}`,
      fullName: `CS ${u.code}`,
      role: Role.CUSTOMER_SERVICE,
      unitCode: u.code,
    })),
    { username: "kasubbag_analis", fullName: "KASUBBAG ANALIS", role: Role.KASUBBAG_ANALIS, unitCode: "PUSAT" },
    { username: "staff_analis_1", fullName: "STAFF ANALIS 1", role: Role.STAFF_ANALIS, unitCode: "PUSAT" },
    { username: "staff_analis_2", fullName: "STAFF ANALIS 2", role: Role.STAFF_ANALIS, unitCode: "PUSAT" },
    { username: "staff_analis_3", fullName: "STAFF ANALIS 3", role: Role.STAFF_ANALIS, unitCode: "PUSAT" },
    { username: "pe_kepatuhan", fullName: "PE KEPATUHAN", role: Role.PE_KEPATUHAN, unitCode: "PUSAT" },
    { username: "kasubbag_legal_adm", fullName: "KASUBBAG LEGAL DAN ADM", role: Role.KABAG_LEGAL, unitCode: "PUSAT" },
    { username: "staff_jaminan", fullName: "STAFF JAMINAN", role: Role.ADMIN_JAMINAN, unitCode: "PUSAT" },
    { username: "staff_berkas_kredit", fullName: "STAFF BERKAS KREDIT", role: Role.ADMIN_KREDIT, unitCode: "PUSAT" },
    { username: "staff_legal", fullName: "STAFF LEGAL", role: Role.ADMIN_LEGAL, unitCode: "PUSAT" },
    { username: "kadiv_operasional", fullName: "KEPALA DIVISI OPERASIONAL", role: Role.DIREKSI, unitCode: "PUSAT" },
    { username: "admin", fullName: "ADMINISTRATOR", role: Role.SUPER_ADMIN, unitCode: "PUSAT" },
  ];

  for (const u of OFFICIAL_USERS) {
    const unitId = unitMap.get(u.unitCode) ?? pusatId;
    await prisma.user.upsert({
      where: { username: u.username },
      update: { fullName: u.fullName, role: u.role, unitId, isActive: true },
      create: { username: u.username, passwordHash, fullName: u.fullName, role: u.role, unitId, isActive: true },
    });
  }

  const officialUsernames = OFFICIAL_USERS.map((u) => u.username);
  await prisma.user.deleteMany({ where: { username: { notIn: officialUsernames } } }).catch(async () => {
    await prisma.user.updateMany({ where: { username: { notIn: officialUsernames } }, data: { isActive: false } });
  });

  // 4. Seed CreditTypes
  for (const ct of CREDIT_TYPES) {
    await prisma.creditType.upsert({
      where: { code: ct.code },
      update: { name: ct.name, description: ct.description, sortOrder: ct.sortOrder, isActive: true },
      create: { code: ct.code, name: ct.name, description: ct.description, sortOrder: ct.sortOrder, isActive: true },
    });
  }
  const ctCodes = CREDIT_TYPES.map((c) => c.code);
  await prisma.creditType.deleteMany({ where: { code: { notIn: ctCodes } } }).catch(async () => {
    await prisma.creditType.updateMany({ where: { code: { notIn: ctCodes } }, data: { isActive: false } });
  });

  // 4b. Seed ApplicationCategories
  for (const ac of APPLICATION_CATEGORIES) {
    await prisma.applicationCategory.upsert({
      where: { code: ac.code },
      update: { name: ac.name, description: ac.description, sortOrder: ac.sortOrder, isActive: true },
      create: { code: ac.code, name: ac.name, description: ac.description, sortOrder: ac.sortOrder, isActive: true },
    });
  }

  // 5. Seed CreditStatuses
  for (const cs of CREDIT_STATUSES) {
    await prisma.creditStatus.upsert({
      where: { code: cs.code },
      update: {
        name: cs.name,
        stage: cs.stage,
        allowedRole: cs.allowedRole,
        badgeColor: cs.badgeColor,
        isFinal: cs.isFinal,
        sortOrder: cs.sortOrder,
        isActive: true,
      },
      create: {
        code: cs.code,
        name: cs.name,
        stage: cs.stage,
        allowedRole: cs.allowedRole,
        badgeColor: cs.badgeColor,
        isFinal: cs.isFinal,
        sortOrder: cs.sortOrder,
        isActive: true,
      },
    });
  }

  console.log(`Seed produksi selesai: ${UNITS.length} unit, ${OFFICIAL_USERS.length} akun resmi, ${CREDIT_TYPES.length} jenis kredit, ${APPLICATION_CATEGORIES.length} kategori pengajuan, ${CREDIT_STATUSES.length} status. Default password: 12345678`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
