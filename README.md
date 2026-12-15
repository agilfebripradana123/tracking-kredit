# Sistem Pelacakan Proses Kredit — PT BPR Bank Wonosobo (Perseroda)

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Prisma ORM](https://img.shields.io/badge/Prisma_ORM-6-2D3748?style=flat-square&logo=prisma)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Standalone Build](https://img.shields.io/badge/Deploy-Standalone_Build-0B5394?style=flat-square)

Aplikasi web terpusat untuk memantau pergerakan berkas pengajuan kredit secara **real-time** dari tahap registrasi awal hingga status **Berkas Siap Dicairkan** di **1 Kantor Pusat + 15 Kantor Cabang** PT BPR Bank Wonosobo (Perseroda). Sistem ini dirancang untuk mendeteksi titik macet (*bottleneck* / SLA aging) pada setiap unit/role, menjaga akuntabilitas audit trail, serta menyediakan pelacakan publik berbasis Nomor Registrasi dan Barcode.

---

## 1. Fitur Utama

- **Pelacakan Publik (`/`)**  
  Cek progres pengajuan kredit dan linimasa proses secara real-time tanpa perlu login menggunakan Nomor Registrasi.
- **Registrasi Kredit & Auto-Numbering (`/dashboard/registrasi`)**  
  Pembuatan Nomor Registrasi otomatis berformat `{SEQ}/{UNIT}/600557/{MM}/{YYYY}`, upload berkas awal (KTP, KK, surat nikah, jaminan), serta cetak label Barcode/QR Code.
- **Tracking & ACC Berjenjang (`/dashboard/tracking`)**  
  Dukungan input cepat via scanner barcode (`autoFocus`), auto-fill detail debitur, pembaruan status sesuai hak akses role, upload lampiran lanjutan (SLIK, SPPK, dll.), dan pencatatan catatan (`note`).
- **Riwayat & Linimasa Audit Trail (`/dashboard/riwayat`)**  
  Histori lengkap perpindahan berkas dengan stempel waktu `WIB`, jabatan dan unit pemroses, lampiran dokumen, serta catatan di setiap tahap.
- **Dashboard Monitoring Pimpinan (`/dashboard`)**  
  Ringkasan KPI, grafik distribusi pengajuan di seluruh 16 unit kerja, dan tabel deteksi titik macet (*bottleneck*) berdasarkan durasi tunggu terlama.
- **Master Data Dinamis (`/dashboard/master`)**  
  Pengelolaan Jenis Kredit, Status Proses Kredit (Tahap 1–3, mapping role, SLA), Unit/Cabang, serta Manajemen User & Reset Password langsung dari UI tanpa mengubah kode.

---

## 2. Alur Proses Kredit (3 Tahap & 13 Role)

Alur proses kredit dibagi menjadi **3 Tahap** utama:
1. **Tahap 1 — Registrasi, SLIK & Verifikasi Awal**: Registrasi berkas oleh CS, input SLIK oleh Marketing, verifikasi awal oleh Kabag Kredit, proses analisa oleh Kasubbag & Staf Analis, assessment oleh PE Kepatuhan, serta keputusan analisa/komite.
2. **Tahap 2 — Administrasi Jaminan, Legal & SPPK**: Pengikatan/penilaian jaminan oleh Admin Jaminan, persiapan legal oleh Admin Legal, pembuatan SPPK & master kredit oleh Admin Kredit, dan konfirmasi debitur oleh Marketing.
3. **Tahap 3 — Legalitas Akhir, TTD Direksi & Pencairan**: Verifikasi dokumen akhir oleh Kabag Legal, tanda tangan Direksi, dan finalisasi status **Berkas Siap Dicairkan** oleh Kasubbag Pelayanan.

### Daftar 13 Role Pengguna

| No | Kode Role | Jabatan | Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- |
| 1 | `SUPER_ADMIN` | Super Admin / IT | Mengelola Master Data, Unit/Cabang, User, dan akses penuh sistem. |
| 2 | `CUSTOMER_SERVICE` | Customer Service | Registrasi kredit baru, upload berkas awal, dan cetak barcode. |
| 3 | `MARKETING` | Marketing | Input SLIK dan konfirmasi persetujuan debitur (SPPK). |
| 4 | `KABAG_KREDIT` | Kepala Bagian Kredit | Verifikasi awal kelengkapan dan kelayakan berkas masuk. |
| 5 | `KASUBBAG_ANALIS` | Kasubbag / Kabag Analis | Memulai analisa, memantau progres, dan memutuskan hasil komite. |
| 6 | `STAFF_ANALIS` | Staff Bagian Analis | Melakukan analisa kelayakan kredit dan mencatat hasil analisa. |
| 7 | `PE_KEPATUHAN` | PE Kepatuhan | Melakukan *assessment* kepatuhan terhadap pengajuan kredit. |
| 8 | `ADMIN_JAMINAN` | Admin Jaminan | Memeriksa, menilai, dan memproses administrasi agunan/jaminan. |
| 9 | `ADMIN_LEGAL` | Admin Legal | Menyiapkan dokumen legalitas dan perjanjian kredit. |
| 10 | `ADMIN_KREDIT` | Admin Kredit | Membuat SPPK dan menginput data master pinjaman. |
| 11 | `KABAG_LEGAL` | Kabag Legal & Adm. Kredit | Verifikasi dokumen legal akhir dan koordinasi TTD Direksi. |
| 12 | `DIREKSI` | Direksi / Pimpinan | Monitoring seluruh unit kerja dan tanda tangan persetujuan akhir. |
| 13 | `KASUBBAG_PELAYANAN` | Kasubbag Pelayanan | Finalisasi berkas hingga status **Berkas Siap Dicairkan**. |

---

## 3. Arsitektur & Struktur Folder

```text
tracking-kredit-bpr/
├── prisma/
│   ├── schema.prisma       # Skema database MySQL (Unit, User, CreditType, CreditStatus, CreditApplication, CreditHistory, CreditDocument)
│   └── seed.ts             # Seeder 16 unit kerja, akun default 13 role, jenis kredit, dan status proses
├── src/
│   ├── app/                # Halaman Next.js App Router & API Routes (/api/*)
│   ├── lib/                # Auth JWT/session, Prisma singleton, formatter, validasi Zod, utils
│   └── services/           # Business logic (registrasi, auto-numbering, tracking, linimasa, dashboard)
├── docs/
│   ├── PROGRESS.md         # Pelacakan progres fase & changelog
│   └── SETUP_AND_RUN.md    # Panduan instalasi & build produksi
├── scripts/
│   └── pack-deploy.ps1     # Script packaging standalone build ke dist-deploy/ tanpa src/
├── PRD.md                  # Product Requirements Document
├── DESIGN.md               # Spesifikasi desain UI/UX korporat Bank Wonosobo
├── AGENT.md                # Kontrak teknis & protokol pengembangan
└── next.config.ts          # Konfigurasi Next.js (output: "standalone")
```

---

## 4. Panduan Instalasi & Menjalankan di Lokal (Windows / XAMPP)

### Prasyarat
- **Node.js** v18+ atau v20+
- **MySQL / MariaDB** (mis. XAMPP berjalan di port `3306`)

### Langkah Setup
1. **Clone repository & masuk ke direktori project**
   ```bash
   git clone https://github.com/agilfebripradana123/tracking-kredit.git
   cd tracking-kredit-bpr
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Konfigurasi `.env`**  
   Salin `.env.example` menjadi `.env`, lalu sesuaikan koneksi MySQL dan `JWT_SECRET`:
   ```env
   DATABASE_URL="mysql://root:@localhost:3306/tracking_kredit_bw"
   JWT_SECRET="ganti-dengan-secret-minimal-32-karakter-acak"
   NEXT_PUBLIC_APP_NAME="Tracking Kredit BPR Bank Wonosobo"
   ```
4. **Migrasi & Generate Prisma Client**
   ```bash
   npx prisma migrate dev --name init
   ```
   *(Jika menggunakan XAMPP tanpa shadow database, gunakan `npx prisma db push` lalu `npx prisma generate`.)*
5. **Seed data awal (16 unit, akun default, jenis kredit, & status)**
   ```bash
   npx tsx prisma/seed.ts
   ```
6. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

---

## 5. Daftar Akun Default (Testing & Seeding)

Seluruh akun hasil seeding menggunakan password default: **`12345678`**. Gunakan menu **Ganti Password** setelah login pertama kali.

| Role | Contoh Username | Unit |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | `admin` | Kantor Pusat |
| `DIREKSI` | `pimpinan` | Kantor Pusat |
| `CUSTOMER_SERVICE` | `cs_pusat` | Kantor Pusat |
| `MARKETING` | `marketing_pusat` | Kantor Pusat |
| `KABAG_KREDIT` | `kabag_kredit_pusat` | Kantor Pusat |
| `KASUBBAG_ANALIS` | `kasubbag_analis_pusat` | Kantor Pusat |
| `STAFF_ANALIS` | `staff_analis_pusat` | Kantor Pusat |
| `PE_KEPATUHAN` | `pe_kepatuhan_pusat` | Kantor Pusat |
| `ADMIN_JAMINAN` | `admin_jaminan_pusat` | Kantor Pusat |
| `ADMIN_LEGAL` | `admin_legal_pusat` | Kantor Pusat |
| `ADMIN_KREDIT` | `admin_kredit_pusat` | Kantor Pusat |
| `KABAG_LEGAL` | `kabag_legal_pusat` | Kantor Pusat |
| `KASUBBAG_PELAYANAN` | `kasubbag_pelayanan_pusat` | Kantor Pusat |
| Akun Cabang (contoh) | `cs_kalikajar` | Kantor Cabang Kalikajar |

---

## 6. Panduan Build & Deploy Production (Tanpa Source Code)

Aplikasi ini menggunakan `output: "standalone"` di `next.config.ts` sehingga server produksi tidak memerlukan folder `src/`.

1. **Build produksi**
   ```bash
   npm run build
   ```
2. **Kemas paket deploy (`dist-deploy/`)**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/pack-deploy.ps1
   ```
3. **Jalankan di server produksi**  
   Salin isi folder `dist-deploy/` ke server, pastikan `.env` production tersedia, lalu jalankan:
   ```bash
   node server.js
   ```

---

## 7. Indeks Dokumentasi Terkait

- [PRD.md](./PRD.md) — Spesifikasi kebutuhan produk dan alur bisnis
- [DESIGN.md](./DESIGN.md) — Spesifikasi desain UI/UX korporat
- [AGENT.md](./AGENT.md) — Aturan arsitektur dan protokol pengembangan
- [docs/PROGRESS.md](./docs/PROGRESS.md) — Status fase dan riwayat perubahan
- [docs/SETUP_AND_RUN.md](./docs/SETUP_AND_RUN.md) — Panduan teknis instalasi dan deployment
