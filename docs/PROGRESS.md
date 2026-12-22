# PROGRESS.md — Pelacakan Progres Pengembangan

Dokumen ini mencatat status fase pengembangan, riwayat perubahan file, dan catatan kendala/TODO untuk aplikasi **Tracking Kredit BPR** (PT BPR Bank Wonosobo).

---

## Status Fase Saat Ini

- [x] **Fase 0**: Perencanaan & Spesifikasi (`PRD.md`, `AGENT.md`)
- [x] **Fase 1**: Desain Skema Database & Seeder (`prisma/schema.prisma`, `prisma/seed.ts`)
- [x] **Fase 2**: Inisialisasi Project Next.js, Dependencies & Konfigurasi Prisma
- [x] **Fase 3**: Autentikasi, RBAC, Isolasi Cabang & Ganti Password
- [x] **Fase 4**: Modul Registrasi Baru, Auto-Numbering (`{SEQ}/600557/{UNIT}/{ROMAN_MONTH}/{YYYY}`) & Cetak Barcode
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
- `src/services/application.service.ts` (`$transaction` auto-numbering `{SEQ}/600557/{UNIT}/{ROMAN_MONTH}/{YYYY}`).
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
- MySQL `tracking_kredit_bw` tervalidasi, sinkron dengan Prisma schema, dan `prisma/seed.ts` dijalankan idempotent.
- `prisma/seed-dummy.ts` ditambahkan: 24 pengajuan demo lintas 16 unit, 6 selesai, 6 bottleneck, 6 normal, 3 kasus SLIK/revisi, 3 ditolak, histori kronologis, dan dokumen dummy. Prefix data demo: `DEMO-`.
- `scripts/e2e-test.ts` ditambahkan sebagai integrity suite: validasi akun/password, 16 unit, master data, 24 dummy, histori, dokumen, fixture isolasi cabang, dan CRUD CreditType.
- Hasil E2E: lulus (`units: 16`, `dummyApplications: 24`). Contoh nomor demo: `DEMO-001/PUSAT/600557/12/2026`, `DEMO-002/KALIKAJAR/600557/12/2026`, `DEMO-003/KERTEK/600557/12/2026`, `DEMO-004/SAPURAN/600557/12/2026`, `DEMO-005/KEPIL/600557/12/2026`, `DEMO-006/KALIWIRO/600557/12/2026`.
- Seluruh tabel data (`/dashboard/riwayat`, `/dashboard`, `/dashboard/master`) ditingkatkan memakai `src/hooks/useTableControls.ts` & `src/components/ui/DataTable.tsx` (sortable header asc/desc, pagination 10/25/50/100, toolbar pencarian + reset, salin No. Register dengan toast, zebra striping, sticky header, empty state).
- Master data diselaraskan ke **16 Unit Kerja resmi (kode `01`–`20`)** dan **27 Akun User Resmi** di `prisma/schema.prisma` (`unitCodeNumber`), `prisma/seed.ts`, `prisma/seed-dummy.ts`, `docs/SETUP_AND_RUN.md`, dan `README.md`.
- Perbaikan UI/UX lanjutan: badge status tabel `truncate` + tooltip, tombol aksi `whitespace-nowrap`, sidebar sticky + highlight menu aktif (`src/app/dashboard/sidebar-nav.tsx`), `z-index` topbar (`z-30`), keterangan default password `12345678` pada reset password di Master Data, serta dokumentasi lengkap akun di `docs/SETUP_AND_RUN.md`.
- Halaman publik `/` dirancang ulang agar lebih ramah pengguna dan tidak terasa seperti template: layout dua kolom, form pelacakan lebih jelas, hasil status dan linimasa lebih terstruktur, pesan error informatif, panduan pengguna, dan tampilan responsif tanpa dekorasi berlebihan.
- Header/topbar pada halaman publik dan dashboard kini menggunakan logo resmi `public/logo.webp` melalui `next/image` (`priority`) menggantikan ikon generik.
- Pemisahan seed produksi (`prisma/seed.ts`: 16 unit, 27 akun resmi, `CreditType`, `CreditStatus`) dari data transaksi dummy (`prisma/seed-dummy.ts`); database VPS `bpr-docker` di-push dan di-seed bersih tanpa data dummy.
- Kredensial VPS (`IP` dan password DB) di `docs/SETUP_AND_RUN.md` disamarkan dengan placeholder `<PASSWORD_DB_VPS>` dan `<IP_VPS>`.
- Flag `secure` pada cookie sesi login (`src/app/api/auth/login/route.ts`) dibuat dinamis (`x-forwarded-proto === "https"` / `nextUrl.protocol === "https:"` / `COOKIE_SECURE === "true"`) agar login berfungsi di VPS HTTP maupun HTTPS.
- `prisma/schema.prisma` ditambah `binaryTargets = ["native", "debian-openssl-3.0.x"]`, `scripts/pack-deploy.ps1` menyalin file query engine `.node` ke `dist-deploy/prisma/`, dan `deploy.zip` dihapus dari Git serta diabaikan di `.gitignore`.
- Responsive mobile (360px–768px): sidebar desktop disembunyikan di mobile, `src/app/dashboard/mobile-nav.tsx` dan `src/components/ui/TableScroll.tsx` ditambahkan, topbar dashboard tidak meluber, toolbar/pagination tabel dan tombol aksi utama bertumpuk di layar kecil, seluruh `<table>` dapat di-scroll horizontal, serta halaman publik/login/registrasi/tracking memakai sentuhan `44px` dan padding aman.
- Perbaikan bug mobile nav: drawer dirender via portal ke `document.body` (menghindari sticky/stacking context topbar), ditutup otomatis saat route berubah, tombol `Escape`, dan scroll body dikunci selama drawer terbuka.
- Master `CreditType` diperbarui menjadi 8 produk resmi (`UMUM`, `KELOMPOK`, `PEGAWAI`, `PERANGKAT DESA`, `KKB`, `KRETAMAS`, `YARNEN`, `BERUMROH`), model baru `ApplicationCategory` dengan 5 kategori (`BARU`, `TOP UP`, `RESTRUKTURISASI`, `ADENDUM JAMINAN`, `ADENDUM JANGKA WAKTU`) ditampilkan di Data Master, registrasi, riwayat, tracking internal, dan tracking publik. Input berkas registrasi diganti dropzone dengan daftar file, ukuran, validasi format/10 MB, serta tombol hapus per file/reset.
- Format nomor registrasi diperbarui menjadi `{SEQ}/600557/{UNIT}/{ROMAN_MONTH}/{YYYY}` dengan bulan Romawi dan singkatan resmi 16 unit (`PST`, `WSB`, `MJT`, `KLKJ`, `KJJ`, `LKS`, `GRG`, `KLW`, `KRT`, `SPR`, `SLM`, `WDS`, `WTM`, `SKHJ`, `KPL`, `KLBW`). Contoh: `003/600557/WSB/XII/2026`.
- Alur pasca-TTD Direksi ditambahkan hingga 31 status (`SIAP_CAIR`, `SELESAI_PENCAIRAN` untuk CS; `BERKAS_CAIR_DITERIMA`, `SELESAI_PENGECEKAN_BERKAS_CAIR` untuk PE Kepatuhan; `BERKAS_CAIR_DITERIMA_LEGAL`, `PENGARSIPAN` untuk Kasubbag Legal & Adm), label sidebar disesuaikan (`Register Masuk`, `Register Baru`, `Tracking Berkas Kredit`, `Riwayat Register Kredit`), dan tombol `INPUT NOTE` terpisah ditambahkan di halaman tracking.
- Copy No. Register diperbaiki agar bekerja di HTTP non-HTTPS (fallback `textarea` + `execCommand` bila `navigator.clipboard`/`isSecureContext` tidak tersedia), memakai `stopPropagation` + `preventDefault`, ikon `Copy`/`Check` hijau `Tersalin` selama 2 detik, ukuran klik `min-32px`, dan ditambahkan juga di halaman cetak barcode.
- Form registrasi disederhanakan mengikuti wireframe: preview nomor register, NAMA, ALAMAT, PLAFON rupiah, JANGKA WAKTU + BULAN, NO. HP, dua pilihan JENIS KREDIT/STATUS, TANGGAL otomatis, NOTE, serta tombol SIMPAN. Upload dan field marketing dihapus dari form awal. UX diperbaiki dengan placeholder, autocomplete, autofocus, hint input, validasi durasi, fokus ulang setelah simpan, dan notifikasi hasil simpan.
- Komponen UI diseragamkan di 5 menu utama (`Register Masuk`, `Register Baru`, `Tracking Berkas Kredit`, `Riwayat Register Kredit`, `Master Data`) menggunakan `PageHeader`, `SectionCard`, `FilterToolbar`, `StatusBadge`, dan `FormPrimitives`.
- Pembaruan sistem alur & tracking: validasi ketat tombol `Simpan Note` (`trim`, `disabled`, loading lock), kotak `Note` wrap aman (`overflow-wrap:anywhere`), opsi keputusan khusus `KASUBBAG_ANALIS` (`Dilanjutkan Assessment Kepatuhan` & `Ditolak` wajib note), guardrail wajib Usulan Analis & Assessment Kepatuhan sebelum Tahap 2+, gerbang `Lanjut Proses` (`handoverReady`) antar bagian, tombol copy di `/dashboard/tracking`, dan Export Excel `.xlsx` di `/dashboard/riwayat`.
- Standar form dipusatkan: seluruh input utama memakai `h-11`, `rounded-xl`, `border-2 border-slate-300`, `font-semibold`, focus biru `#0B5394`, readonly state seragam, dan seluruh tombol aksi utama memakai biru korporat `#0B5394` dengan hover `#083B6B`.
- Input pencarian `TableToolbar` diseragamkan ke `uiInputCls` (`pl-10 pr-8`) dan sidebar desktop dikunci `md:fixed md:inset-y-3 md:left-4 md:w-64` dengan `md:pl-72` pada konten utama; border card/tabel/sidebar dipertebal ke `border-2 border-slate-300`, sedangkan teks non-form tetap normal.
- Alur Tracking & Serah Terima disempurnakan: redirect otomatis setelah registrasi langsung ke `/dashboard/tracking?registration=...`, tombol **Cetak Barcode** dipindah ke detail Tracking & Riwayat, bagian `BERKAS KREDIT` dihilangkan dari Tracking, panel Keputusan Cepat Kasubbag Analis dihapus agar satu jalur simpan, linimasa membedakan Perubahan Status / `Catatan` / `Serah Terima`, dan pengirim dikunci (`Simpan Perubahan Status`, `Simpan Note Saja`, `Lanjut Proses`) setelah serah terima atau pada status final (`Pengarsipan`) dan `BERKAS_CAIR_DITERIMA_LEGAL`.
- Format bulan pada nomor registrasi diubah ke angka Romawi (`I`–`XII`) dan dropdown `uiSelectCls` menggunakan native browser arrow agar ikon dropdown selalu terlihat jelas.
- Akses global lintas seluruh 16 unit/cabang dibuka: penguncian filter `unitId` dihapus di `src/services/application.service.ts`, `src/app/api/uploads/route.ts`, `src/app/api/applications/search/route.ts`, dan `src/app/dashboard/riwayat/[id]/page.tsx` sehingga setiap user dapat melihat, melacak, dan memproses berkas lintas cabang sesuai role & state machine, dengan audit trail `CreditHistory` tetap mencatat `userId`, role, dan `unitId` pemroses.
- CRUD penuh **Jenis Kredit (`CreditType`)** & **Kategori Pengajuan (`ApplicationCategory`)** ditambahkan khusus `SUPER_ADMIN` di `/dashboard/master` beserta endpoint `/api/master/credit-types` dan `/api/master/application-categories` (validasi kode unik, edit, toggle aktif/nonaktif, pengaman relasi saat hapus, jumlah pemakaian `_count`).
- Status keputusan `KASUBBAG_ANALIS` (`KEPUTUSAN_DISETUJUI`, `KEPUTUSAN_DISETUJUI_PERUBAHAN`, `KEPUTUSAN_DITOLAK`) dikembalikan ke daftar `WORKFLOW_STATUS_CODES` API dengan label baru (**ACC sesuai pengajuan**, **ACC tidak sesuai pengajuan**, **Berkas Ditolak**), label diselaraskan di `prisma/seed.ts`, guardrail ACC wajib analis & kepatuhan lengkap, ACC perubahan wajib note konfirmasi, dan `DITOLAK` final wajib alasan penolakan.

---

## Catatan Kendala / TODO

- Database MySQL lokal `tracking_kredit_bw` berhasil dibuat dan disinkronkan dengan `npx prisma db push --skip-generate`.
- Seeder berhasil dijalankan dengan `npx tsx prisma/seed.ts`.
- Seluruh akun default aktif; password tidak dicatat dalam dokumentasi publik (dihapus dari `README.md`).
