import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentUser, canAccessAllUnits } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXT = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp", ".doc", ".docx", ".xls", ".xlsx"]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const formData = await request.formData();
  const applicationId = String(formData.get("applicationId") || "");
  const historyId = formData.get("historyId") ? String(formData.get("historyId")) : null;
  const docType = String(formData.get("docType") || "BERKAS_AWAL");
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!applicationId || files.length === 0) return NextResponse.json({ ok: true, count: 0 });

  const app = await prisma.creditApplication.findFirst({
    where: { id: applicationId, ...(canAccessAllUnits(user) ? {} : { unitId: user.unitId }) },
    select: { id: true },
  });
  if (!app) return NextResponse.json({ error: "Pengajuan tidak ditemukan atau di luar unit Anda." }, { status: 403 });

  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: `Ukuran file ${file.name} melebihi batas 10MB.` }, { status: 400 });
    }
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json({ error: `Tipe file ${ext || "tidak dikenal"} tidak diizinkan.` }, { status: 400 });
    }
  }

  const dir = path.join(process.cwd(), "public", "uploads", "berkas");
  await mkdir(dir, { recursive: true });
  for (const file of files) {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    await writeFile(path.join(dir, safeName), bytes);
    await prisma.creditDocument.create({
      data: {
        applicationId,
        historyId,
        docType,
        fileName: file.name,
        fileUrl: `/uploads/berkas/${safeName}`,
        uploadedById: user.userId,
      },
    });
  }
  return NextResponse.json({ ok: true, count: files.length });
}
