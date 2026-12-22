import { Role, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SessionPayload } from "@/lib/auth";

const applicationInclude = {
  unit: true,
  creditType: true,
  applicationCategory: true,
  currentStatus: true,
  createdBy: true,
  documents: { orderBy: { createdAt: "asc" as const } },
  histories: {
    orderBy: { createdAt: "asc" as const },
    include: { status: true, user: true, unit: true, documents: true },
  },
};

function scope(_user: SessionPayload): Prisma.CreditApplicationWhereInput {
  return {};
}

export async function getDashboardData(user: SessionPayload) {
  const where = scope(user);
  const [final, rejected, active, applications, units] = await Promise.all([
    prisma.creditApplication.count({ where: { ...where, currentStatus: { isFinal: true } } }),
    prisma.creditApplication.count({ where: { ...where, currentStatus: { code: { in: ["KEPUTUSAN_DITOLAK", "DITOLAK"] } } } }),
    prisma.creditApplication.count({ where: { ...where, currentStatus: { isFinal: false } } }),
    prisma.creditApplication.findMany({
      where: { ...where, currentStatus: { isFinal: false } },
      take: 20,
      orderBy: { lastActionAt: "asc" },
      select: {
        id: true,
        registrationNumber: true,
        debtorName: true,
        plafond: true,
        lastActionAt: true,
        unit: { select: { code: true, name: true } },
        currentStatus: { select: { name: true, badgeColor: true } },
      },
    }),
    prisma.unit.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        name: true,
        _count: { select: { applications: true } },
      },
    }),
  ]);
  return { total: final + active, final, rejected, active, applications, units };
}

export async function listApplications(user: SessionPayload, search?: string, unitId?: string, statusId?: string, createdById?: string) {
  const where: Prisma.CreditApplicationWhereInput = {
    ...scope(user),
    ...(search ? { OR: [{ debtorName: { contains: search } }, { registrationNumber: { contains: search } }] } : {}),
    ...(unitId ? { unitId } : {}),
    ...(statusId ? { currentStatusId: statusId } : {}),
    ...(createdById ? { createdById } : {}),
  };
  return prisma.creditApplication.findMany({ where, orderBy: { createdAt: "desc" }, include: applicationInclude });
}

export async function getApplicationForUser(user: SessionPayload, registrationNumber: string) {
  return prisma.creditApplication.findFirst({ where: { registrationNumber, ...scope(user) }, include: applicationInclude });
}

export async function getPublicApplication(registrationNumber: string) {
  return prisma.creditApplication.findUnique({
    where: { registrationNumber },
    include: {
      currentStatus: true,
      creditType: true,
      applicationCategory: true,
      histories: {
        where: { status: { isPublicVisible: true } },
        orderBy: { createdAt: "asc" },
        include: { status: true, unit: true },
      },
    },
  });
}

export async function getNextRegistrationPreview(unitId: string, unitCode: string) {
  const now = new Date();
  const romanMonths = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const romanMonth = romanMonths[now.getMonth()];
  const last = await prisma.creditApplication.findFirst({
    where: { unitId, regMonth: now.getMonth() + 1, regYear: now.getFullYear() },
    orderBy: { sequenceNumber: "desc" },
    select: { sequenceNumber: true },
  });
  const sequenceNumber = (last?.sequenceNumber ?? 0) + 1;
  return `${String(sequenceNumber).padStart(3, "0")}/600557/${unitCode}/${romanMonth}/${now.getFullYear()}`;
}

export async function createApplication(user: SessionPayload, input: {
  debtorName: string; debtorAddress: string; debtorPhone: string; marketingPhone?: string;
  plafond: number; tenorMonths: number; creditTypeId: string; applicationCategoryId?: string; note?: string;
}) {
  if (user.role !== Role.CUSTOMER_SERVICE && user.role !== Role.SUPER_ADMIN) throw new Error("Role tidak berwenang membuat registrasi.");
  const now = new Date();
  const romanMonths = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const romanMonth = romanMonths[now.getMonth()];
  return prisma.$transaction(
    async (tx) => {
      const unit = await tx.unit.findUniqueOrThrow({ where: { id: user.unitId } });
      const status = await tx.creditStatus.findFirstOrThrow({ where: { code: "REGISTRASI_BARU", isActive: true } });
      const last = await tx.creditApplication.findFirst({ where: { unitId: unit.id, regMonth: now.getMonth() + 1, regYear: now.getFullYear() }, orderBy: { sequenceNumber: "desc" }, select: { sequenceNumber: true } });
      const sequenceNumber = (last?.sequenceNumber ?? 0) + 1;
      const registrationNumber = `${String(sequenceNumber).padStart(3, "0")}/600557/${unit.code}/${romanMonth}/${now.getFullYear()}`;
      const application = await tx.creditApplication.create({ data: { registrationNumber, sequenceNumber, regMonth: now.getMonth() + 1, regYear: now.getFullYear(), debtorName: input.debtorName, debtorAddress: input.debtorAddress, debtorPhone: input.debtorPhone, marketingPhone: input.marketingPhone || "", plafond: input.plafond, tenorMonths: input.tenorMonths, unitId: user.unitId, creditTypeId: input.creditTypeId, applicationCategoryId: input.applicationCategoryId || null, currentStatusId: status.id, handoverReady: true, createdById: user.userId, histories: { create: { statusId: status.id, userId: user.userId, unitId: user.unitId, note: input.note } } }, include: applicationInclude });
      return application;
    },
    { timeout: 30000, maxWait: 10000 },
  );
}

export async function addApplicationNote(user: SessionPayload, applicationId: string, note: string) {
  const cleanNote = note.trim();
  if (!cleanNote) throw new Error("Catatan tidak boleh kosong.");
  const application = await prisma.creditApplication.findFirst({ where: { id: applicationId }, include: { currentStatus: true } });
  if (!application) throw new Error("Pengajuan tidak ditemukan.");
  if (application.handoverReady && application.currentStatus.allowedRole === user.role && user.role !== Role.SUPER_ADMIN) throw new Error("Berkas sudah diserahterimakan. Catatan baru harus ditambahkan oleh bagian penerima.");
  return prisma.$transaction(async (tx) => {
    await tx.creditApplication.update({ where: { id: application.id }, data: { lastActionAt: new Date() } });
    return tx.creditHistory.create({ data: { applicationId: application.id, statusId: application.currentStatusId, userId: user.userId, unitId: user.unitId, note: cleanNote } });
  });
}

export function checkAnalystAndCompliance(
  histories: { status: { code: string; allowedRole: Role } }[],
) {
  const hasAnalyst = histories.some(
    (h) =>
      h.status.allowedRole === Role.STAFF_ANALIS ||
      (h.status.allowedRole === Role.KASUBBAG_ANALIS && h.status.code !== "KEPUTUSAN_DITOLAK"),
  );
  const hasCompliance = histories.some((h) => h.status.allowedRole === Role.PE_KEPATUHAN);
  return { hasAnalyst, hasCompliance, ready: hasAnalyst && hasCompliance };
}

export async function handoverApplication(user: SessionPayload, applicationId: string) {
  const application = await prisma.creditApplication.findFirst({
    where: { id: applicationId },
    include: { currentStatus: true },
  });
  if (!application) throw new Error("Pengajuan tidak ditemukan.");
  if (user.role !== Role.SUPER_ADMIN && application.currentStatus.allowedRole !== user.role) {
    throw new Error("Hanya bagian yang sedang memegang berkas yang dapat menekan Lanjut Proses.");
  }
  if (application.currentStatus.isFinal) {
    throw new Error("Proses kredit sudah selesai (final). Tidak perlu serah terima lagi.");
  }
  if (application.currentStatus.code === "BERKAS_CAIR_DITERIMA_LEGAL") {
    throw new Error("Silakan ubah status ke Pengarsipan terlebih dahulu sebelum menyelesaikan proses.");
  }
  if (application.handoverReady) {
    throw new Error("Berkas sudah diserahkan ke bagian berikutnya.");
  }
  return prisma.$transaction(async (tx) => {
    await tx.creditApplication.update({
      where: { id: application.id },
      data: { handoverReady: true, lastActionAt: new Date() },
    });
    return tx.creditHistory.create({
      data: {
        applicationId: application.id,
        statusId: application.currentStatusId,
        userId: user.userId,
        unitId: user.unitId,
        note: "Serah terima / Lanjut Proses ke bagian berikutnya",
      },
    });
  });
}

export async function updateApplicationStatus(user: SessionPayload, applicationId: string, statusId: string, note?: string) {
  const application = await prisma.creditApplication.findFirst({
    where: { id: applicationId },
    include: { currentStatus: true, histories: { include: { status: true } } },
  });
  if (!application) throw new Error("Pengajuan tidak ditemukan.");
  const status = await prisma.creditStatus.findFirst({ where: { id: statusId, isActive: true } });
  if (!status) throw new Error("Status tidak valid.");
  if (user.role !== Role.SUPER_ADMIN && status.allowedRole !== user.role) throw new Error("Role tidak berwenang memilih status ini.");
  if (
    user.role !== Role.SUPER_ADMIN &&
    application.handoverReady &&
    application.currentStatus.allowedRole === user.role
  ) {
    throw new Error("Berkas sudah diserahterimakan. Status selanjutnya harus diproses oleh bagian penerima.");
  }
  if (
    user.role !== Role.SUPER_ADMIN &&
    application.currentStatus.allowedRole !== user.role &&
    !application.handoverReady
  ) {
    throw new Error("Menunggu serah terima / Lanjut Proses dari bagian sebelumnya.");
  }
  if (status.id === application.currentStatusId) {
    throw new Error("Status sudah aktif. Gunakan Simpan Note Saja jika hanya ingin menambah catatan.");
  }
  if (status.code === "KEPUTUSAN_DITOLAK" && !note?.trim()) {
    throw new Error("Alasan penolakan wajib diisi pada kolom Note.");
  }
  if (status.code === "KEPUTUSAN_DISETUJUI_PERUBAHAN" && !note?.trim()) {
    throw new Error("Konfirmasi perubahan kepada debitur wajib dicatat pada kolom Note.");
  }
  if (["KEPUTUSAN_DISETUJUI", "KEPUTUSAN_DISETUJUI_PERUBAHAN"].includes(status.code)) {
    const gate = checkAnalystAndCompliance(application.histories);
    if (!gate.ready) {
      throw new Error("Keputusan kredit belum dapat dipilih sebelum Usulan Analis dan Assessment Kepatuhan lengkap.");
    }
  }
  if (status.stage >= 2 || ["KEPUTUSAN_DISETUJUI", "KEPUTUSAN_DISETUJUI_PERUBAHAN"].includes(status.code)) {
    const gate = checkAnalystAndCompliance(application.histories);
    if (!gate.ready) {
      throw new Error("Proses kredit belum dapat dilanjutkan karena Usulan Analis dan/atau Assessment Kepatuhan belum lengkap.");
    }
  }
  const autoHandover = !status.isFinal && !["SIAP_CAIR", "BERKAS_CAIR_DITERIMA_LEGAL"].includes(status.code);
  return prisma.$transaction(async (tx) => {
    await tx.creditApplication.update({
      where: { id: application.id },
      data: { currentStatusId: status.id, handoverReady: autoHandover, lastActionAt: new Date() },
    });
    return tx.creditHistory.create({ data: { applicationId: application.id, statusId: status.id, userId: user.userId, unitId: user.unitId, note } });
  });
}

export async function editApplication(
  user: SessionPayload,
  applicationId: string,
  input: {
    debtorName: string;
    debtorAddress: string;
    debtorPhone: string;
    plafond: number;
    tenorMonths: number;
    creditTypeId: string;
    applicationCategoryId?: string | null;
  },
) {
  const application = await prisma.creditApplication.findUnique({
    where: { id: applicationId },
    include: { currentStatus: true },
  });
  if (!application) throw new Error("Pengajuan tidak ditemukan.");
  if (user.role !== Role.SUPER_ADMIN) {
    if (user.role !== Role.CUSTOMER_SERVICE || application.createdById !== user.userId) {
      throw new Error("Anda tidak berwenang mengubah pengajuan ini.");
    }
    if (application.currentStatus.code !== "REGISTRASI_BARU") {
      throw new Error("Pengajuan yang sudah diproses tidak dapat diubah.");
    }
  }
  return prisma.creditApplication.update({
    where: { id: application.id },
    data: {
      debtorName: input.debtorName.trim(),
      debtorAddress: input.debtorAddress.trim(),
      debtorPhone: input.debtorPhone.trim(),
      plafond: input.plafond,
      tenorMonths: input.tenorMonths,
      creditTypeId: input.creditTypeId,
      applicationCategoryId: input.applicationCategoryId || null,
    },
  });
}

export async function deleteApplication(user: SessionPayload, applicationId: string) {
  const application = await prisma.creditApplication.findUnique({
    where: { id: applicationId },
    include: { currentStatus: true },
  });
  if (!application) throw new Error("Pengajuan tidak ditemukan.");
  if (user.role !== Role.SUPER_ADMIN) {
    if (user.role !== Role.CUSTOMER_SERVICE || application.createdById !== user.userId) {
      throw new Error("Anda tidak berwenang menghapus pengajuan ini.");
    }
    if (application.currentStatus.code !== "REGISTRASI_BARU") {
      throw new Error("Pengajuan yang sudah diproses tidak dapat dihapus.");
    }
  }
  await prisma.creditApplication.delete({ where: { id: application.id } });
  return { deleted: true, id: application.id };
}
