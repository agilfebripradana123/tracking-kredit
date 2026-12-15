# SETUP_AND_RUN.md — Panduan Instalasi, Menjalankan & Build Produksi

Panduan lengkap setup lokal (Windows + XAMPP/MySQL) hingga build dan deploy produksi **tanpa source code** (`output: 'standalone'`).

---

## Prasyarat

- **Node.js**: v18+ atau v20+
- **MySQL / MariaDB**: XAMPP (atau MySQL Server lokal) berjalan di port `3306`
- **npm**: Terpasang bersama Node.js

---

## Langkah Setup Awal (Lokal)

### 1. Inisialisasi Next.js App Router
Jalankan di root project (`E:\gilfp\tracking-kredit-bpr`) **tanpa menimpa** folder `prisma/`, `docs/`, `PRD.md`, dan `AGENT.md`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```
*(Jika ditanya overwrite atau direktori tidak kosong, pastikan `prisma/`, `docs/`, `PRD.md`, dan `AGENT.md` tetap dipertahankan.)*

### 2. Install Dependencies
```bash
npm install @prisma/client bcryptjs zod jose lucide-react jsbarcode qrcode.react
npm install -D prisma @types/bcryptjs tsx
```

### 3. Konfigurasi `.env`
Buat file `.env` di root project:

```env
DATABASE_URL="mysql://root:@localhost:3306/tracking_kredit_bw"
JWT_SECRET="ganti-dengan-secret-minimal-32-karakter-acak"
NEXT_PUBLIC_APP_NAME="Tracking Kredit BPR Bank Wonosobo"
```
Pastikan service MySQL di XAMPP aktif dan database `tracking_kredit_bw` sudah dibuat (atau biarkan `prisma migrate dev` membuatnya).

### 4. Validasi, Migrasi Database & Seeding
```bash
npx prisma validate
npx prisma migrate dev --name init
# Jika shadow database MySQL gagal, gunakan:
npx prisma db push --skip-generate
npx tsx prisma/seed.ts
npx tsx prisma/seed-dummy.ts
npx tsx scripts/e2e-test.ts

Database lokal berhasil diuji dengan `npx prisma db push --skip-generate` saat MySQL XAMPP aktif.
```

### 5. Jalankan Server Development
```bash
npm run dev
```
Aplikasi berjalan di `http://localhost:3000`.

### Daftar Akun Default (Testing)
Semua akun hasil seeder menggunakan password default: **`12345678`**

| Username | Role | Unit |
| :--- | :--- | :--- |
| `admin` | `SUPER_ADMIN` | Kantor Pusat |
| `pimpinan` | `DIREKSI` | Kantor Pusat |
| `cs_pusat` | `CUSTOMER_SERVICE` | Kantor Pusat |
| `marketing_pusat` | `MARKETING` | Kantor Pusat |
| `kabag_kredit_pusat` | `KABAG_KREDIT` | Kantor Pusat |
| `kasubbag_analis_pusat` | `KASUBBAG_ANALIS` | Kantor Pusat |
| `analis_pusat` | `STAFF_ANALIS` | Kantor Pusat |
| `pe_kepatuhan_pusat` | `PE_KEPATUHAN` | Kantor Pusat |
| `admin_jaminan_pusat` | `ADMIN_JAMINAN` | Kantor Pusat |
| `admin_legal_pusat` | `ADMIN_LEGAL` | Kantor Pusat |
| `admin_kredit_pusat` | `ADMIN_KREDIT` | Kantor Pusat |
| `kabag_legal_pusat` | `KABAG_LEGAL` | Kantor Pusat |
| `direksi_pusat` | `DIREKSI` | Kantor Pusat |
| `kasubbag_pelayanan_pusat` | `KASUBBAG_PELAYANAN` | Kantor Pusat |
| `cs_kalikajar` | `CUSTOMER_SERVICE` | Cabang Kalikajar |

### Data Demo & E2E

Seeder dummy idempotent mengisi 24 pengajuan lintas 16 unit:

```bash
npx tsx prisma/seed-dummy.ts
npx tsx scripts/e2e-test.ts
```

Contoh nomor: `DEMO-001/PUSAT/600557/12/2026`, `DEMO-002/KALIKAJAR/600557/12/2026`, `DEMO-003/KERTEK/600557/12/2026`. Data demo memakai prefix `DEMO-` dan aman dihapus/dibuat ulang oleh seeder.

*(Pola username cabang lain: `{prefix}_{kode_unit_lowercase}`, contoh: `marketing_kertek`, `cs_sapuran`, dll.)*

---

## Panduan Build & Deploy Production (Tanpa Source Code)

### 1. Aktifkan Standalone Output
Pastikan `next.config.mjs` (atau `next.config.ts`) memiliki konfigurasi:

```js
const nextConfig = {
  output: "standalone",
};

export default nextConfig;
```

### 2. Build Produksi
```bash
npm run build
```

### 3. Paket File Minimal untuk Server Produksi
Jalankan script helper berikut di Windows PowerShell untuk mengemas hasil build ke `dist-deploy/` (tanpa folder `src/`):

```powershell
powershell -ExecutionPolicy Bypass -File scripts/pack-deploy.ps1
```

Atau salin **hanya** file/folder berikut ke server produksi:

- `.next/standalone/` (isi root hasil build, termasuk `server.js`)
- `.next/static/` -> salin ke `.next/standalone/.next/static/`
- `public/` -> salin ke `.next/standalone/public/`
- `prisma/` -> salin ke `.next/standalone/prisma/`
- `.env` -> salin ke `.next/standalone/.env` (sesuaikan `DATABASE_URL` & `JWT_SECRET` produksi)

### 4. Menjalankan Server Produksi
Masuk ke direktori hasil salinan di server produksi, lalu jalankan:

```bash
node server.js
```

Atau menggunakan **PM2**:

```bash
pm2 start server.js --name "tracking-kredit-bpr"
pm2 save
```
