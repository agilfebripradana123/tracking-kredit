import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getApplicationForUser } from "@/services/application.service";
import { prisma } from "@/lib/prisma";
export async function GET(request: Request) { const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); const registration = new URL(request.url).searchParams.get("registration") || ""; const application = await getApplicationForUser(user, registration); if (!application) return NextResponse.json({ error: "Nomor registrasi tidak ditemukan atau bukan milik unit Anda." }, { status: 404 }); const statuses = await prisma.creditStatus.findMany({ where: { isActive: true, ...(user.role === "SUPER_ADMIN" ? {} : { allowedRole: user.role }) }, orderBy: { sortOrder: "asc" } }); return NextResponse.json({ application, statuses }); }
