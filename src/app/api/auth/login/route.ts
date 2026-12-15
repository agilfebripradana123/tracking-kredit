import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { loginUser } from "@/services/auth.service";
import { SESSION_COOKIE_NAME } from "@/lib/auth";
export async function POST(request: Request) { try { const raw = await request.formData(); const input = loginSchema.parse({ username: raw.get("username"), password: raw.get("password"), rememberMe: raw.get("rememberMe") === "true" }); const { token } = await loginUser(input.username, input.password, input.rememberMe); const response = NextResponse.json({ ok: true }); response.cookies.set(SESSION_COOKIE_NAME, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: input.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12, path: "/" }); return response; } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Login gagal" }, { status: 400 }); } }
