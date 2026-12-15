import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b-4 border-[#0B5394] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 md:px-8">
          <Link href="/" className="inline-flex items-center">
            <Image src="/logo.webp" alt="Tracking Kredit PT BPR Bank Wonosobo" width={520} height={138} className="h-20 w-auto object-contain" priority />
          </Link>
        </div>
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
