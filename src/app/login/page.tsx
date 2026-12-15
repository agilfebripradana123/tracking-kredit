import Link from "next/link";
import { Building2 } from "lucide-react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-gradient-to-r from-[#0B5394] via-[#0D47A1] to-[#1565C0] px-6 py-4 text-white shadow-sm md:px-14">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-wide">TRACKING KREDIT</div>
            <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-blue-100">
              PT BPR BANK WONOSOBO (PERSERODA)
            </div>
          </div>
        </Link>
      </header>
      <div className="flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold uppercase tracking-wide text-[#0B5394]">LOGIN AKUN</h1>
            <p className="mt-1 text-xs text-slate-500">Masuk menggunakan akun petugas atau pimpinan</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
