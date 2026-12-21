import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [creditTypes, applicationCategories, creditStatuses, units, users] = await Promise.all([
    prisma.creditType.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { applications: true } } },
    }),
    prisma.applicationCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { applications: true } } },
    }),
    prisma.creditStatus.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.unit.findMany({ orderBy: { code: "asc" } }),
    prisma.user.findMany({
      orderBy: { username: "asc" },
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
        unitId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        unit: true,
      },
    }),
  ]);
  return NextResponse.json({ creditTypes, applicationCategories, creditStatuses, units, users });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json();

  if (body.action === "resetPassword") {
    const passwordHash = await bcrypt.hash("12345678", 10);
    await prisma.user.update({ where: { id: body.userId }, data: { passwordHash } });
    return NextResponse.json({ ok: true });
  }
  if (body.action === "createCreditType") {
    const created = await prisma.creditType.create({
      data: { code: body.code, name: body.name, description: body.description || null, sortOrder: Number(body.sortOrder || 0) },
    });
    return NextResponse.json(created, { status: 201 });
  }
  if (body.action === "toggleCreditType") {
    const updated = await prisma.creditType.update({ where: { id: body.id }, data: { isActive: Boolean(body.isActive) } });
    return NextResponse.json(updated);
  }
  if (body.action === "createApplicationCategory") {
    const created = await prisma.applicationCategory.create({
      data: { code: body.code, name: body.name, description: body.description || null, sortOrder: Number(body.sortOrder || 0) },
    });
    return NextResponse.json(created, { status: 201 });
  }
  if (body.action === "toggleApplicationCategory") {
    const updated = await prisma.applicationCategory.update({ where: { id: body.id }, data: { isActive: Boolean(body.isActive) } });
    return NextResponse.json(updated);
  }
  if (body.action === "createCreditStatus") {
    const created = await prisma.creditStatus.create({
      data: {
        code: body.code,
        name: body.name,
        stage: Number(body.stage || 1),
        allowedRole: body.allowedRole,
        badgeColor: body.badgeColor || "blue",
        isFinal: Boolean(body.isFinal),
        sortOrder: Number(body.sortOrder || 0),
      },
    });
    return NextResponse.json(created, { status: 201 });
  }
  if (body.action === "createUser") {
    const passwordHash = await bcrypt.hash("12345678", 10);
    const created = await prisma.user.create({
      data: { username: body.username, fullName: body.fullName, role: body.role, unitId: body.unitId, passwordHash },
    });
    return NextResponse.json(created, { status: 201 });
  }
  return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
}
