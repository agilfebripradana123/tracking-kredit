import Link from "next/link";
import { getPublicApplication } from "@/services/application.service";
import { formatWIB, getBadgeClass } from "@/lib/format";

export default async function Home({ searchParams }: { searchParams: Promise<{ registration?: string }> }) {
  const { registration } = await searchParams;
  const app = registration ? await getPublicApplication(registration.trim()) : null;

  return (
    <main className="min-h-screen bg-[#F1F5F9]">
      <header className="flex items-center justify-between bg-[#0D47A1] px-6 py-4 text-white">
        <span className="font-bold">TRACKING KREDIT — PT BPR BANK WONOSOBO (PERSERODA)</span>
        <Link href="/login" className="rounded bg-white/15 px-4 py-1.5 text-sm font-semibold hover:bg-white/25">
          Login
        </Link>
      </header>
      <section className="mx-auto max-w-2xl px-6 py-16">
        <div className="text-center">
          <h1 className="mb-3 text-3xl font-bold text-[#0D47A1]">Lacak Pengajuan Kredit</h1>
          <p className="mb-8 text-slate-600">Masukkan nomor registrasi untuk memantau progres pengajuan kredit Anda.</p>
          <form action="/" className="flex gap-2">
            <input
              name="registration"
              defaultValue={registration}
              placeholder="001/PUSAT/600557/12/2026"
              className="flex-1 rounded border bg-white px-4 py-3"
            />
            <button className="rounded bg-[#1565C0] px-5 py-3 font-semibold text-white">Lacak Kredit</button>
          </form>
        </div>
        {registration && !app && (
          <p className="mt-6 rounded-lg bg-red-50 p-4 text-center text-sm text-red-700">
            Nomor registrasi tidak ditemukan.
          </p>
        )}
        {app && (
          <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <span className="font-mono text-sm font-semibold">{app.registrationNumber}</span>
              <span className={`rounded-full border px-3 py-1 text-xs ${getBadgeClass(app.currentStatus.badgeColor)}`}>
                {app.currentStatus.name}
              </span>
            </div>
            <ol className="relative border-l border-blue-200">
              {app.histories.map((h) => (
                <li key={h.id} className="mb-6 ml-5 last:mb-0">
                  <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-[#1565C0]" />
                  <div className="text-sm font-semibold">{h.status.name}</div>
                  <div className="text-xs text-slate-500">
                    {formatWIB(h.createdAt)} · {h.unit.name}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </main>
  );
}
