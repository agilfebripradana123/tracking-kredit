import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white">
      <header className="px-6 py-5 md:px-14">
        <Link href="/" className="inline-block">
          <div className="text-lg font-extrabold tracking-tight text-[#0B5394]">TRACKING KREDIT</div>
          <div className="text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">
            PT BPR BANK WONOSOBO (PERSERODA)
          </div>
        </Link>
      </header>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl rounded-3xl bg-[#D1D9E6] p-8 shadow-sm md:p-10">
          <h1 className="mb-8 text-center text-2xl font-extrabold uppercase tracking-wide text-[#0B5394]">
            LOGIN AKUN
          </h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
