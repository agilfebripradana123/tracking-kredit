import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(`E2E gagal: ${message}`); };

async function main() {
  const users = await prisma.user.findMany({ include: { unit: true } });
  const accounts = ["admin", "cs_pusat", "cs_kalikajar", "kasubbag_analis_pusat"];
  assert(accounts.every((username) => users.some((u) => u.username === username)), "akun wajib tidak lengkap");
  assert(await bcrypt.compare("12345678", users.find((u) => u.username === "admin")!.passwordHash), "password default admin invalid");
  assert(new Set(users.map((u) => u.unit.code)).size === 16, "16 unit kerja belum lengkap");
  assert(await prisma.creditType.count() >= 4, "master CreditType kurang");
  assert(await prisma.creditStatus.count() >= 20, "master CreditStatus kurang");
  const apps = await prisma.creditApplication.findMany({ where: { registrationNumber: { startsWith: "DEMO-" } }, include: { histories: true, documents: true, unit: true, currentStatus: true } });
  assert(apps.length >= 24, "dummy pengajuan kurang dari 24");
  assert(new Set(apps.map((a) => a.unit.code)).size === 16, "dummy belum tersebar ke 16 unit");
  assert(apps.every((a) => a.histories.length >= 3), "histori dummy tidak lengkap");
  assert(apps.some((a) => a.currentStatus.code === "BERKAS_SIAP_DICAIRKAN"), "dummy selesai tidak ada");
  assert(apps.some((a) => a.currentStatus.code === "KEPUTUSAN_DITOLAK"), "dummy ditolak tidak ada");
  assert(apps.some((a) => a.documents.length > 0), "dokumen dummy tidak ada");
  const center = users.find((u) => u.username === "admin")!;
  const branch = users.find((u) => u.username === "cs_kalikajar")!;
  const outside = apps.find((a) => a.unitId !== branch.unitId)!;
  assert(center.unit.isHeadOffice && !branch.unit.isHeadOffice, "unit RBAC salah");
  assert(outside.unitId !== branch.unitId, "fixture isolasi cabang salah");
  const testCode = "E2E_TEST_TYPE";
  await prisma.creditType.deleteMany({ where: { code: testCode } });
  await prisma.creditType.create({ data: { code: testCode, name: "E2E Test Type", sortOrder: 999 } });
  await prisma.creditType.delete({ where: { code: testCode } });
  console.log(JSON.stringify({ ok: true, units: 16, dummyApplications: apps.length, demoNumbers: apps.slice(0, 6).map((a) => a.registrationNumber), isolationFixture: outside.registrationNumber }, null, 2));
}
main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
