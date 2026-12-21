import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "tk_bpr_session";

export interface SessionPayload {
  userId: string;
  username: string;
  fullName: string;
  role: Role;
  unitId: string;
  unitCode: string;
  unitName: string;
  isHeadOffice: boolean;
}

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET environment variable must be set in production.");
    }
    return new TextEncoder().encode("dev-secret-change-in-production-32chars");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload, rememberMe: boolean) {
  const exp = rememberMe ? "30d" : "12h";
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(exp)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export const getCurrentUser = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, isActive: true, role: true, unitId: true, fullName: true, unit: { select: { code: true, name: true, isHeadOffice: true } } },
  });
  if (!user || !user.isActive) return null;
  return {
    userId: user.id,
    username: session.username,
    fullName: user.fullName,
    role: user.role,
    unitId: user.unitId,
    unitCode: user.unit.code,
    unitName: user.unit.name,
    isHeadOffice: user.unit.isHeadOffice,
  };
});

export function canAccessAllUnits(user: Pick<SessionPayload, "role" | "isHeadOffice">) {
  return user.isHeadOffice || user.role === Role.SUPER_ADMIN || user.role === Role.DIREKSI;
}
