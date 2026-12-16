import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createApplication, listApplications } from "@/services/application.service";

export async function GET(request: Request) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url); const data = await listApplications(user, url.searchParams.get("search") || undefined, url.searchParams.get("unitId") || undefined, url.searchParams.get("statusId") || undefined);
  return NextResponse.json(data);
}
export async function POST(request: Request) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const app = await createApplication(user, {
      debtorName: body.debtorName ?? body.customerName ?? "",
      debtorAddress: body.debtorAddress ?? body.address ?? "",
      debtorPhone: body.debtorPhone ?? body.phoneNumber ?? "",
      marketingPhone: body.marketingPhone ?? "",
      plafond: Number(String(body.plafond ?? "0").replace(/\D/g, "")),
      tenorMonths: Number(body.tenorMonths),
      creditTypeId: body.creditTypeId,
      applicationCategoryId: body.applicationCategoryId,
      note: body.note ?? body.initialNote,
    });
    return NextResponse.json(app, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal menyimpan" }, { status: 400 });
  }
}
