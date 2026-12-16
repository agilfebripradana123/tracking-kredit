"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", { method: "POST", body: form });
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Login gagal");
      setPending(false);
      return;
    }
    toast.success("Login berhasil");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-xs font-bold uppercase text-[#0B5394]">
        Username
        <div className="relative mt-1.5">
          <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            name="username"
            required
            placeholder="Masukkan username"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-all focus:border-[#0B5394] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </label>
      <label className="block text-xs font-bold uppercase text-[#0B5394]">
        Password
        <div className="relative mt-1.5">
          <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            name="password"
            required
            type={show ? "text" : "password"}
            placeholder="Masukkan password"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-11 text-sm text-slate-900 outline-none transition-all focus:border-[#0B5394] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </label>
      <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-600">
        <input name="rememberMe" type="checkbox" value="true" className="h-4 w-4 accent-[#0B5394]" />
        Remember Me
      </label>
      <button
        disabled={pending}
        className="min-h-[44px] w-full rounded-xl bg-[#0B5394] py-3 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-[#083B6B] disabled:opacity-50"
      >
        {pending ? "Memproses..." : "Login"}
      </button>
    </form>
  );
}
