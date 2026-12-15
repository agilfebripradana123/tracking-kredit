import Link from "next/link";
import { Building2, Clock, LogIn, Search, ShieldCheck } from "lucide-react";
import { getPublicApplication } from "@/services/application.service";
import { formatWIB, getBadgeClass } from "@/lib/format";

export default async function Home({ searchParams }: { searchParams: Promise<{ registration?: string }> }) {
  const { registration } = await searchParams;
  const app = registration ? await getPublicApplication(registration.trim()) : null;

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-gradient-to-r from-[#0B5394] via-[#0D47A1] to-[#1565C0] px-6 py-4 text-white shadow-md md:px-14">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-wide">TRACKING KREDIT</div>
              <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-blue-100">
                PT BPR BANK WONOSOBO (PERSERODA)
              </div>
            </div>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-[#0B5394] shadow-sm transition-all hover:bg-blue-50"
          >
            <LogIn className="h-4 w-4" />
            Login
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-5 py-14 md:py-20">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm md:p-10">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-[#0B5394]">
            <ShieldCheck className="h-4 w-4" />
            LAYANAN TRANSPARANSI KREDIT
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B5394] md:text-4xl">
            PELACAKAN KREDIT
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Masukkan Nomor Registrasi untuk memantau progres pengajuan secara real-time.
          </p>
          <form action="/" className="mx-auto mt-7 flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="registration"
                defaultValue={registration}
                placeholder="Contoh: 001/PUSAT/600557/12/2026"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition-all focus:border-[#0B5394] focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button className="rounded-xl bg-[#0B5394] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#083B6B]">
              Lacak Kredit
            </button>
          </form>
        </div>

        {registration && !app && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-red-700">
            Nomor registrasi tidak ditemukan. Periksa kembali format nomor Anda.
          </div>
        )}

        {app && (
          <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase text-slate-400">Nomor Registrasi</div>
                <div className="font-mono text-base font-bold text-slate-900">{app.registrationNumber}</div>
              </div>
              <span className={`rounded-full border px-3.5 py-1 text-xs font-bold ${getBadgeClass(app.currentStatus.badgeColor)}`}>
                {app.currentStatus.name}
              </span>
            </div>
            <h2 className="mb-5 mt-5 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[#0B5394]">
              <Clock className="h-4 w-4" />
              Linimasa Proses
            </h2>
            <ol className="relative border-l-2 border-emerald-500 pl-6">
              {app.histories.map((h, i) => {
                const isLatest = i === app.histories.length - 1;
                return (
                  <li key={h.id} className="relative pb-7 last:pb-0">
                    <span
                      className={`absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-white ${
                        isLatest ? "animate-pulse bg-emerald-500 ring-4 ring-emerald-100" : "bg-emerald-600"
                      }`}
                    />
                    <div className="font-bold text-slate-900">{h.status.name}</div>
                    <div className="mt-1 text-xs font-medium text-slate-500">
                      {formatWIB(h.createdAt)} · {h.unit.name}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </section>
    </main>
  );
}
