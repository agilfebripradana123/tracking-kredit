import Image from "next/image";
import Link from "next/link";
import { ClipboardCopy, LogIn, Search } from "lucide-react";
import { getPublicApplication } from "@/services/application.service";
import { formatWIB, getBadgeClass } from "@/lib/format";

export default async function Home({ searchParams }: { searchParams: Promise<{ registration?: string }> }) {
  const { registration } = await searchParams;
  const app = registration ? await getPublicApplication(registration.trim()) : null;

  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="border-b-4 border-[#0B5394] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-3.5 md:px-8">
          <Image src="/logo.webp" alt="Tracking Kredit PT BPR Bank Wonosobo" width={520} height={138} className="h-10 max-w-[62%] w-auto object-contain sm:h-16 md:h-20" priority />
          <Link href="/login" className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0B5394] px-3 py-2 text-xs font-semibold sm:min-h-[44px] sm:px-4 sm:text-sm text-white transition-colors hover:bg-[#083B6B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5394]">
            <LogIn className="h-4 w-4" /> <span>Login</span><span className="hidden sm:inline"> petugas</span>
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-10 md:px-8 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl md:text-4xl">Cek status pengajuan kredit</h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-[15px]">
              Masukkan nomor registrasi dari bukti pengajuan di cabang. Status dan riwayat proses akan tampil di halaman ini.
            </p>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-8 sm:p-5 md:p-6">
              <form action="/" className="space-y-3">
                <label htmlFor="registration" className="block text-sm font-semibold text-slate-800">Nomor registrasi</label>
                <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="registration"
                      name="registration"
                      defaultValue={registration}
                      placeholder="Contoh: 001/600557/PST/XII/2026"
                      autoComplete="off"
                      required
                      className="min-h-[44px] h-12 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 font-mono text-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#0B5394] focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <button className="min-h-[44px] h-12 w-full rounded-lg bg-[#0B5394] sm:w-auto px-6 text-sm font-semibold text-white transition-colors hover:bg-[#083B6B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5394] focus-visible:ring-offset-2">
                    Tampilkan status
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-slate-500">Nomor ada di bukti registrasi cabang, dengan format urut/600557/unit/bulan/tahun.</p>
              </form>

              {registration !== undefined && !registration.trim() && (
                <div role="alert" className="mt-5 border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <span className="font-semibold">Nomor registrasi belum diisi.</span>{" "}
                  Masukkan nomor registrasi dari bukti pengajuan, lalu klik Tampilkan status.
                </div>
              )}

              {registration?.trim() && !app && (
                <div role="alert" className="mt-5 border-l-4 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <span className="font-semibold">Nomor registrasi tidak ditemukan.</span>{" "}
                  Periksa kembali nomor pada bukti pengajuan, lalu coba lagi.
                </div>
              )}

              {app && (
                <div className="mt-6 border-t border-slate-200 pt-6">
                  <div className="flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:flex-wrap">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-500">Nomor registrasi</div>
                      <div className="mt-1 break-all font-mono text-[15px] font-bold text-slate-900">{app.registrationNumber}</div>
                    </div>
                    <span className={`inline-flex max-w-full items-center rounded-full border px-3 py-1.5 text-xs font-semibold sm:max-w-[260px] ${getBadgeClass(app.currentStatus.badgeColor)}`} title={app.currentStatus.name}>
                      {app.currentStatus.name}
                    </span>
                  </div>

                  <dl className="mt-5 grid gap-3 border-y border-slate-200 py-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-slate-500">Nama debitur</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">{app.debtorName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Unit pengajuan</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">{app.histories[0]?.unit.name ?? "-"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Jenis kredit</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">{app.creditType.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Kategori pengajuan</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">{app.applicationCategory?.name ?? "-"}</dd>
                    </div>
                  </dl>

                  <h2 className="mt-6 text-base font-bold text-slate-900">Linimasa proses</h2>
                  <ol className="relative mt-5 border-l-2 border-emerald-600 pl-6">
                    {[...app.histories].reverse().map((h, i) => (
                      <li key={h.id} className="relative pb-6 last:pb-0">
                        <span className={`absolute -left-[31px] top-1 h-4 w-4 rounded-full border-2 border-white ${i === 0 ? "bg-emerald-600 ring-4 ring-emerald-100" : "bg-emerald-600"}`} />
                        <div className="text-sm font-semibold text-slate-900">{h.status.name}</div>
                        <div className="mt-1 text-xs text-slate-500">{formatWIB(h.createdAt)}</div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6 text-sm leading-relaxed text-slate-600 lg:pt-16">
            <div className="border-l-2 border-[#0B5394] pl-4">
              <h2 className="font-bold text-slate-900">Belum menemukan nomornya?</h2>
              <p className="mt-2">Hubungi CS di unit tempat pengajuan dibuat. Bawa bukti registrasi agar nomor dapat dicek ulang dengan cepat dan aman.</p>
            </div>
            <div className="border-l-2 border-slate-300 pl-4">
              <h2 className="font-bold text-slate-900">Data yang tampil</h2>
              <p className="mt-2">Hanya ringkasan status publik: nomor registrasi, unit, status terkini, dan linimasa proses. Data pribadi lain tidak ditampilkan di halaman ini.</p>
            </div>
            <div className="border-l-2 border-slate-300 pl-4">
              <h2 className="font-bold text-slate-900">Untuk petugas</h2>
              <p className="mt-2">Login menggunakan akun unit masing-masing. Setelah masuk, gunakan menu Tracking Kredit untuk memperbarui proses berkas.</p>
              <Link href="/login" className="mt-3 inline-flex items-center gap-2 font-semibold text-[#0B5394] underline-offset-4 hover:underline">
                <ClipboardCopy className="h-4 w-4" /> Buka halaman login
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <footer className="border-t border-slate-200 px-5 py-5 text-center text-xs text-slate-500">
        PT BPR Bank Wonosobo (Perseroda) · Layanan pelacakan proses kredit
      </footer>
    </main>
  );
}
