# PROGRESS.md — Pelacakan Progres Pengembangan

Dokumen ini mencatat status fase pengembangan, riwayat perubahan file, dan catatan kendala/TODO untuk aplikasi **Tracking Kredit BPR** (PT BPR Bank Wonosobo).

---

## Status Fase Saat Ini

- [x] **Fase 0**: Perencanaan & Spesifikasi (`PRD.md`, `AGENT.md`)
- [x] **Fase 1**: Desain Skema Database & Seeder (`prisma/schema.prisma`, `prisma/seed.ts`)
- [x] **Fase 2**: Inisialisasi Project Next.js, Dependencies & Konfigurasi Prisma
- [x] **Fase 3**: Autentikasi, RBAC, Isolasi Cabang & Ganti Password
- [x] **Fase 4**: Modul Registrasi Baru, Auto-Numbering (`{SEQ}/{UNIT}/600557/{MM}/{YYYY}`) & Cetak Barcode
- [x] **Fase 5**: Modul Tracking Kredit (Scan/Input No. Regis, Auto-fill, ACC & Note)
- [x] **Fase 6**: Riwayat Register Kredit, Linimasa (Timeline) & Halaman Lacak Publik
- [x] **Fase 7**: Dashboard Monitoring Pimpinan (Analisis Titik Macet / Bottleneck) & CRUD Master Data
- [x] **Fase 8**: Verifikasi TypeScript, Build Produksi Standalone & Script Packaging (`scripts/pack-deploy.ps1`)

---

## Riwayat Perubahan (Changelog)

### Fase 0 & 1 — Perencanaan, Skema & Seeder
- `PRD.md`, `AGENT.md`, `prisma/schema.prisma`, `prisma/seed.ts`.

### Fase 2 — Inisialisasi Project & Konfigurasi
- `next.config.ts` dengan `output: "standalone"`, `package.json`, `.env`, `.env.example`, `src/lib/prisma.ts`, `src/app/globals.css`, `src/app/layout.tsx`.
- Penambahan `slaHours` & `isPublicVisible` pada model `CreditStatus` di `prisma/schema.prisma`.
- `npx prisma validate` dan `npx prisma generate` lulus.

### Fase 3 — Autentikasi, RBAC, Isolasi Cabang & Ganti Password
- `src/lib/auth.ts`, `src/lib/validations/auth.ts`, `src/services/auth.service.ts`, `src/middleware.ts`.
- `src/app/login/page.tsx`, `src/app/login/login-form.tsx`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/auth/change-password/route.ts`.
- `src/app/dashboard/layout.tsx`, `src/app/dashboard/logout-button.tsx`, `src/app/dashboard/ganti-password/page.tsx`.

### Fase 4 — Registrasi Baru, Auto-Numbering & Cetak Barcode
- `src/services/application.service.ts` (`$transaction` auto-numbering `{SEQ}/{UNIT}/600557/{MM}/{YYYY}`).
- `src/app/api/applications/route.ts`, `src/app/api/uploads/route.ts` (upload ke `public/uploads/berkas/`).
- `src/app/dashboard/registrasi/page.tsx`, `src/app/dashboard/registrasi/registrasi-form.tsx`.
- `src/app/dashboard/registrasi/[id]/cetak-barcode/page.tsx`, `src/app/dashboard/registrasi/[id]/cetak-barcode/print-client.tsx` (`jsbarcode`, `@media print`).

### Fase 5 — Tracking Kredit
- `src/app/dashboard/tracking/page.tsx`, `src/app/api/applications/search/route.ts`, `src/app/api/applications/[id]/route.ts`.

### Fase 6 — Riwayat Register, Linimasa & Halaman Publik
- `src/app/dashboard/riwayat/page.tsx`, `src/app/dashboard/riwayat/[id]/page.tsx`, `src/app/page.tsx`.

### Fase 7 — Monitoring Pimpinan & Master Data
- `src/app/dashboard/page.tsx`, `src/app/dashboard/master/page.tsx`, `src/app/dashboard/master/master-client.tsx`, `src/app/api/master/route.ts`.

### Fase 8 — Build Standalone & Packaging
- `npx tsc --noEmit` & `npm run build` lulus tanpa error.
- `scripts/pack-deploy.ps1` untuk mengemas hasil build ke `dist-deploy/` tanpa folder `src/`.
- Aturan wajib Git commit & push (`AGENT.md`) dan ignore `/dist-deploy/` & `/public/uploads/berkas/` (`.gitignore`).
- `DESIGN.md` dibuat dan seluruh UI (`/`, `/login`, `/dashboard`, `/dashboard/registrasi`, `/dashboard/tracking`, `/dashboard/riwayat`, `/dashboard/riwayat/[id]`) diselaraskan dengan mockup PT BPR Bank Wonosobo.
- UI modern banking diperbarui: `Plus Jakarta Sans`, Tailwind v4 + Turbopack CSS loader, gradient header, kartu border/shadow, ikon `lucide-react`, toast `sonner`, grafik `recharts`, helper `cn()` (`clsx` + `tailwind-merge`), serta `next.config.ts` dikonfigurasi untuk Next.js 16 tanpa `agentRules` unsupported.
- Verifikasi `npx tsc --noEmit` dan `npm run build` lulus; warning tersisa hanya deprecation `middleware` Next.js 16.
- `README.md` korporat bahasa Indonesia dibuat lengkap mencakup ringkasan proyek, fitur utama, alur 3 tahap & 13 role, struktur folder, panduan instalasi lokal, daftar akun seeding, panduan deploy standalone, serta indeks dokumentasi.

---

## Catatan Kendala / TODO

- Database MySQL lokal `tracking_kredit_bw` berhasil dibuat dan disinkronkan dengan `npx prisma db push --skip-generate`.
- Seeder berhasil dijalankan dengan `npx tsx prisma/seed.ts`.
- Seluruh akun default aktif dengan password `12345678`.
