import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signSessionToken } from "@/lib/auth";

export async function loginUser(username: string, password: string, rememberMe: boolean) {
  const user = await prisma.user.findUnique({
    where: { username },
    include: { unit: true },
  });
  if (!user || !user.isActive || !user.unit.isActive) {
    throw new Error("Username atau password salah, atau akun tidak aktif.");
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new Error("Username atau password salah.");
  }
  const payload = {
    userId: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    unitId: user.unitId,
    unitCode: user.unit.code,
    unitName: user.unit.name,
    isHeadOffice: user.unit.isHeadOffice,
  };
  const token = await signSessionToken(payload, rememberMe);
  return { token, user: payload };
}

export async function changeUserPassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User tidak ditemukan.");
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new Error("Password lama tidak sesuai.");
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}
