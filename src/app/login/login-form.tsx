"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", { method: "POST", body: form });
    if (!res.ok) {
      setError((await res.json()).error || "Login gagal");
      setPending(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid items-center gap-2 sm:grid-cols-[130px_1fr]">
        <label className="text-sm font-extrabold uppercase text-[#0B5394]">USERNAME :</label>
        <input
          name="username"
          required
          className="w-full rounded-lg border-2 border-[#1E293B] bg-[#E2E8F0] px-4 py-2.5 text-sm outline-none focus:border-[#0B5394]"
        />
      </div>
      <div className="grid items-center gap-2 sm:grid-cols-[130px_1fr]">
        <label className="text-sm font-extrabold uppercase text-[#0B5394]">PASSWORD :</label>
        <div className="relative">
          <input
            name="password"
            required
            type={show ? "text" : "password"}
            className="w-full rounded-lg border-2 border-[#1E293B] bg-[#E2E8F0] px-4 py-2.5 pr-11 text-sm outline-none focus:border-[#0B5394]"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
          >
            {show ? "🙈" : "👁"}
          </button>
        </div>
      </div>
      <div className="sm:pl-[138px]">
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B5394]">
          <input name="rememberMe" type="checkbox" value="true" className="h-4 w-4 accent-[#0B5394]" />
          Remember Me
        </label>
      </div>
      {error && <p className="text-center text-sm font-semibold text-red-700">{error}</p>}
      <div className="pt-2 text-center">
        <button
          disabled={pending}
          className="w-full max-w-xs rounded-full bg-[#0B5394] py-3 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-[#083B6B] disabled:opacity-50"
        >
          {pending ? "MEMPROSES..." : "LOGIN"}
        </button>
      </div>
    </form>
  );
}
