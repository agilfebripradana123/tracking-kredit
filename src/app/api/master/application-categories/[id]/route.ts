import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const row = await prisma.applicationCategory.findUnique({
    where: { id },
    include: { _count: { select: { applications: true } } },
  });
  if (!row) return NextResponse.json({ error: "Kategori pengajuan tidak ditemukan." }, { status: 404 });
  return NextResponse.json(row);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (body.code !== undefined) data.code = String(body.code).trim();
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.description !== undefined) data.description = body.description || null;
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder || 0);
    const updated = await prisma.applicationCategory.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (error: any) {
    if (error.code === "P2002") return NextResponse.json({ error: "Kode sudah digunakan." }, { status: 400 });
    if (error.code === "P2025") return NextResponse.json({ error: "Kategori pengajuan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ error: "Gagal memperbarui kategori pengajuan." }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const ac = await prisma.applicationCategory.findUnique({
    where: { id },
    include: { _count: { select: { applications: true } } },
  });
  if (!ac) return NextResponse.json({ error: "Kategori pengajuan tidak ditemukan." }, { status: 404 });
  if (ac._count.applications > 0) {
    return NextResponse.json(
      { error: "Kategori pengajuan sudah digunakan pada data pengajuan, silakan nonaktifkan saja." },
      { status: 400 },
    );
  }
  await prisma.applicationCategory.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
