import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addApplicationNote, createApplication, getApplicationForUser, getPublicApplication, updateApplicationStatus } from "../src/services/application.service";
import type { SessionPayload } from "../src/lib/auth";

const prisma = new PrismaClient();
const assert = (cond: unknown, msg: string) => { if (!cond) throw new Error(`E2E gagal: ${msg}`); };

function toSession(u: { id: string; username: string; fullName: string; role: SessionPayload["role"]; unitId: string; unit: { code: string; name: string; isHeadOffice: boolean } }): SessionPayload {
  return { userId: u.id, username: u.username, fullName: u.fullName, role: u.role, unitId: u.unitId, unitCode: u.unit.code, unitName: u.unit.name, isHeadOffice: u.unit.isHeadOffice };
}

async function main() {
  const users = await prisma.user.findMany({ include: { unit: true } });
  const units = await prisma.unit.findMany();
  const types = await prisma.creditType.findMany({ where: { isActive: true } });
  const cats = await prisma.applicationCategory.findMany({ where: { isActive: true } });
  const statuses = await prisma.creditStatus.findMany({ where: { isActive: true } });

  assert(users.length === 27, `jumlah user harus 27, dapat ${users.length}`);
  assert(units.length === 16, `jumlah unit harus 16, dapat ${units.length}`);
  assert(types.length === 8, `jenis kredit harus 8, dapat ${types.length}`);
  assert(cats.length === 5, `kategori pengajuan harus 5, dapat ${cats.length}`);
  assert(statuses.length >= 25, `status proses harus >= 25, dapat ${statuses.length}`);

  const requiredUsers = [
    "admin", "cs_pusat", "cs_kalikajar", "kasubbag_analis", "staff_analis_1",
    "pe_kepatuhan", "kasubbag_legal_adm", "staff_jaminan", "staff_berkas_kredit",
    "staff_legal", "kadiv_operasional",
  ];
  for (const name of requiredUsers) assert(users.some((u) => u.username === name), `akun ${name} tidak ada`);
  assert(await bcrypt.compare("12345678", users.find((u) => u.username === "admin")!.passwordHash), "password default admin invalid");

  const statusByCode = new Map(statuses.map((s) => [s.code, s]));
  const userByName = new Map(users.map((u) => [u.username, toSession(u)]));

  const app = await createApplication(userByName.get("cs_kalikajar")!, {
    debtorName: "E2E TEST DEBITUR",
    debtorAddress: "Kalikajar, Wonosobo",
    debtorPhone: "08123456789",
    marketingPhone: "08129876543",
    plafond: 25000000,
    tenorMonths: 24,
    creditTypeId: types[0].id,
    applicationCategoryId: cats[0].id,
    note: "Input CS E2E",
  });

  try {
    assert(/^\d{3}\/600557\/KLKJ\/\d{2}\/\d{4}$/.test(app.registrationNumber), `format register salah: ${app.registrationNumber}`);

    const steps: Array<[string, string]> = [
      ["kasubbag_analis", "MULAI_ANALISA"],
      ["staff_analis_1", "PROSES_ANALISA"],
      ["pe_kepatuhan", "ASSESSMENT_KEPATUHAN"],
      ["kasubbag_analis", "ANALISA_SELESAI_KOMITE"],
      ["staff_jaminan", "PEMERIKSAAN_JAMINAN"],
      ["staff_berkas_kredit", "POTONGAN_DAN_SPPK"],
      ["staff_legal", "PEMERIKSAAN_LEGALITAS"],
      ["kasubbag_legal_adm", "VERIFIKASI_KABAG_LEGAL"],
      ["kadiv_operasional", "TTD_DIREKSI_SELESAI"],
      ["cs_kalikajar", "SIAP_CAIR"],
      ["cs_kalikajar", "SELESAI_PENCAIRAN"],
      ["pe_kepatuhan", "BERKAS_CAIR_DITERIMA"],
      ["pe_kepatuhan", "SELESAI_PENGECEKAN_BERKAS_CAIR"],
      ["kasubbag_legal_adm", "BERKAS_CAIR_DITERIMA_LEGAL"],
      ["kasubbag_legal_adm", "PENGARSIPAN"],
    ];
    for (const [uname, code] of steps) {
      await updateApplicationStatus(userByName.get(uname)!, app.id, statusByCode.get(code)!.id, `Note ${uname}`);
    }

    await addApplicationNote(userByName.get("cs_kalikajar")!, app.id, "Catatan E2E tanpa perubahan status");
    assert((await prisma.creditHistory.count({ where: { applicationId: app.id, note: "Catatan E2E tanpa perubahan status" } })) === 1, "input note-only gagal");

    // Isolasi cabang: CS Wonosobo tidak boleh lihat register Kalikajar
    const blocked = await getApplicationForUser(userByName.get("cs_wonosobo")!, app.registrationNumber);
    assert(blocked === null, "isolasi cabang gagal: CS Wonosobo bisa akses Kalikajar");

    // Tracking publik
    const pub = await getPublicApplication(app.registrationNumber);
    assert(pub && pub.histories.length === steps.length + 2, "linimasa publik tidak lengkap");

    console.log(JSON.stringify({ ok: true, registrationNumber: app.registrationNumber, stepsVerified: steps.length + 1, users: users.length, units: units.length, types: types.length, categories: cats.length }, null, 2));
  } finally {
    await prisma.creditApplication.delete({ where: { id: app.id } });
  }
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
