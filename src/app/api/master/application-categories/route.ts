import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const rows = await prisma.applicationCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { applications: true } } },
  });
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await request.json();
    const code = String(body.code || "").trim();
    const name = String(body.name || "").trim();
    if (!code) return NextResponse.json({ error: "Kode wajib diisi." }, { status: 400 });
    if (!name) return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });
    const existing = await prisma.applicationCategory.findUnique({ where: { code } });
    if (existing) return NextResponse.json({ error: "Kode sudah digunakan." }, { status: 400 });
    const created = await prisma.applicationCategory.create({
      data: {
        code,
        name,
        description: body.description || null,
        isActive: Boolean(body.isActive ?? true),
        sortOrder: Number(body.sortOrder || 0),
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan kategori pengajuan." }, { status: 400 });
  }
}
