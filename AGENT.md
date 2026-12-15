# AGENT.md — Panduan Wajib Implementasi AI Coding Agent

Dokumen ini adalah kontrak teknis wajib bagi AI coding agent dalam membangun aplikasi **Tracking Kredit BPR**. Patuhi seluruh aturan arsitektur, keamanan, database, UI/UX, dan urutan eksekusi di bawah ini.

---

## 0. Protokol Konteks & Dokumentasi Wajib

- **Wajib Baca Sebelum Eksekusi**: Setiap kali menerima prompt baru atau memulai sesi baru, agent **WAJIB** membaca `PRD.md`, `AGENT.md`, `DESIGN.md`, `docs/PROGRESS.md`, dan `docs/SETUP_AND_RUN.md` terlebih dahulu sebelum menulis atau mengubah kode apa pun agar seluruh keputusan tetap konsisten dan terarah.
- **Wajib Update Progress Setelah Eksekusi**: Setiap kali selesai mengerjakan fitur, memperbaiki bug, atau menyelesaikan suatu fase, agent **WAJIB** memperbarui checklist, status terkini, dan ringkasan perubahan di `docs/PROGRESS.md` (serta `docs/SETUP_AND_RUN.md` jika ada perubahan env, dependency, atau perintah build/deploy) sebelum menutup respons.
- **Wajib Git Commit & Push Setiap Selesai Sesi**: Setelah selesai mengerjakan task/perubahan dan memperbarui `docs/PROGRESS.md`, agent **WAJIB** menjalankan pengecekan (`git status`), melakukan `git add .`, membuat commit dengan pesan jelas mengikuti Conventional Commits (misal: `feat: ...`, `fix: ...`, `docs: ...`), dan melakukan `git push origin main` ke repository `https://github.com/agilfebripradana123/tracking-kredit.git` sebelum menutup respons.
- File sensitif dan hasil build wajib tetap diabaikan Git: `.env`, `node_modules/`, `.next/`, `dist-deploy/`, serta file upload user di `public/uploads/berkas/`.

---

## 1. Arsitektur & Deployment Tanpa Source Code

- **Framework**: Next.js 14+ (App Router) dengan TypeScript.
- **Standalone Output**: Wajib mengaktifkan `output: 'standalone'` di `next.config.mjs`.
- **Struktur Direktori**:
  - `src/app/` — Routing, pages, layouts, dan API routes / Server Actions.
  - `src/services/` — Seluruh business logic (registrasi, tracking, linimasa, bottleneck, auth, master data). Komponen UI dan route handler dilarang menaruh logic bisnis langsung.
  - `src/lib/validations/` — Seluruh skema validasi input menggunakan **Zod**.
  - `src/lib/prisma.ts` — Singleton Prisma Client.
  - `src/lib/auth.ts` — Helper session/JWT, hashing, dan RBAC guard.
  - `prisma/` — `schema.prisma`, migrations, dan `seed.ts`.
- **Build Produksi Tanpa `src/`**:
  - Tambahkan script `build:prod` di `package.json` yang menjalankan `next build` lalu menyalin aset wajib ke folder distribusi (mis. `dist/` atau `.next/standalone`):
    - `.next/standalone`
    - `.next/static` -> `.next/standalone/.next/static`
    - `public` -> `.next/standalone/public`
    - `prisma` -> `.next/standalone/prisma`
  - Server produksi hanya menjalankan `node server.js` dari paket standalone tanpa membutuhkan folder mentah `src/`.

---

## 2. Database & Master Data Dinamis

- **ORM & DB**: **Prisma ORM** dengan **MySQL** (kompatibel MariaDB/XAMPP lokal maupun VPS).
- **Zero Hardcode Master Data**:
  - **Dilarang keras** melakukan hardcode pilihan `Jenis Kredit` maupun `Status Kredit` di frontend maupun backend.
  - Seluruh opsi dropdown, badge warna status, urutan tahap, dan validasi transisi tahap wajib dibaca dinamis dari tabel `CreditType` dan `CreditStatus`.

---

## 3. Autentikasi, RBAC & Multi-Cabang

- **Autentikasi**: Session/JWT menggunakan **Jose** HTTP-only cookie (atau NextAuth) dengan fitur **Remember Me** (durasi cookie diperpanjang saat dicentang).
- **RBAC (Middleware + Server Actions / API Routes)**:
  - Wajib enforce di **kedua layer** (Middleware untuk proteksi route, Server Actions / API Routes untuk proteksi mutasi & query).
  - Hanya `CUSTOMER_SERVICE` (dan `SUPER_ADMIN`) yang boleh membuat registrasi kredit baru.
  - Setiap role hanya boleh memilih status yang di-assign ke role-nya pada tabel `CreditStatus`.
  - **Isolasi Data Cabang**: User dengan `isHeadOffice = false` hanya boleh query dan update data milik `unitId`-nya sendiri. User dengan `isHeadOffice = true` (Pusat / Pimpinan) dapat memantau lintas cabang.
- **Ganti Password**:
  - Wajib menyediakan endpoint/action `changePassword` yang memverifikasi password lama (`bcrypt`/`argon2`) sebelum menyimpan hash password baru.

---

## 4. Aturan Nomor Registrasi & Audit Trail (Linimasa)

- **Generate Nomor Registrasi**:
  - Wajib dieksekusi di dalam `prisma.$transaction` untuk mencegah race condition saat input bersamaan.
  - Format wajib: `{SEQ:3}/{UNIT_CODE}/600557/{MONTH:2}/{YEAR:4}` (contoh: `001/001/600557/12/2026`), di mana `SEQ` di-reset atau dihitung per unit/bulan/tahun sesuai aturan urutan transaksi.
- **Audit Trail (`CreditHistory`)**:
  - Setiap kali pengajuan dibuat **atau** di-update statusnya oleh level mana pun, sistem **wajib** melakukan `INSERT` record baru ke tabel `CreditHistory` (dilarang menimpa/update histori lama).
  - Field wajib tercatat: `statusId`, `userId`, `unitId`, `note`, `attachmentUrl`, dan `createdAt` (zona waktu WIB / `Asia/Jakarta`).
  - Data `CreditHistory` menjadi sumber tunggal untuk fitur **LINIMASA** dan kalkulasi durasi antar tahap (analisis titik macet / bottleneck).

---

## 5. Standar UI/UX

- **Palet Warna Korporat Perbankan**:
  - Biru Utama: `#0D47A1` / `#1565C0`
  - Latar Belakang: `#F1F5F9`
  - Kartu / Kontainer: Putih bersih (`#FFFFFF`)
- **Sidebar Navigasi**:
  - `Registrasi Baru`
  - `Tracking Kredit`
  - `Riwayat Register Kredit`
  - `Monitoring Pimpinan`
  - `Master Data`
  - `Ganti Password`
  - `Logout`
  *(Tampilkan menu sesuai hak akses role)*
- **Halaman Print Khusus**:
  - Sediakan layout print khusus (`@media print`) untuk **Blanko & Barcode Nomor Registrasi** dengan posisi barcode di **pojok kanan atas**.
- **Format Lokal Indonesia**:
  - Mata uang Plafon: Rupiah (`Rp 50.000.000`).
  - Tanggal & Jam: Indonesia / WIB (`09.19 WIB`, `15 Des 2026`).
- **Standar DataTable**: Seluruh tabel data wajib memakai `useTableControls` dan komponen di `src/components/ui/DataTable.tsx` (sortable header, pagination 10/25/50/100, toolbar pencarian + reset filter, quick copy nomor registrasi, empty state).

---

## 6. Urutan Eksekusi Implementasi

Kerjakan secara berurutan. Jangan melompati langkah sebelum langkah sebelumnya terverifikasi berjalan:

1. **Langkah 1**: Setup `prisma/schema.prisma` & jalankan database migration ke MySQL.
2. **Langkah 2**: Buat `prisma/seed.ts` berisi:
   - 16 Unit (1 Pusat + 15 Cabang).
   - Akun lengkap tiap role dengan password default `12345678` (ter-hash).
   - Master `CreditType` (Jenis Kredit).
   - Master `CreditStatus` (Tahap 1–3 lengkap dengan relasi role & warna badge).
3. **Langkah 3**: Implementasi Auth (Login + Remember Me + Middleware RBAC) & `changePassword`.
4. **Langkah 4**: Implementasi Modul **Registrasi Baru** + Auto-Generate Nomor Registrasi (`$transaction`) + Halaman Print Blanko & Barcode.
5. **Langkah 5**: Implementasi Modul **Tracking Kredit** (Scan/Input No. Regis -> Auto-fill data pengajuan -> Pilih Status sesuai role, ACC & Note -> Insert `CreditHistory`).
6. **Langkah 6**: Implementasi **Riwayat Register Kredit** + Modal/Panel **Linimasa** + Halaman **Tracking Publik** (tanpa login, hanya menampilkan progres aman).
7. **Langkah 7**: Implementasi **Monitoring Pimpinan** (Analisis Titik Macet / Bottleneck antar tahap) & **CRUD Master Data** (`CreditType`, `CreditStatus`, `Unit`, `User`).
