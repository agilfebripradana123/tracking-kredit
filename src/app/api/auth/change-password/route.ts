import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/auth";
import { changeUserPassword } from "@/services/auth.service";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const input = changePasswordSchema.parse(body);
    await changeUserPassword(user.userId, input.currentPassword, input.newPassword);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengubah password" },
      { status: 400 }
    );
  }
}
