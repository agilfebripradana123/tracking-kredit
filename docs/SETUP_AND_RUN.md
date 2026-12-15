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

### Daftar Akun Default & 16 Unit Kerja Resmi
Semua akun hasil seeder menggunakan password default: **`12345678`**

#### 16 Unit Kerja Resmi (Kode Bank `600557`)
| Kode Unit | Kode Nama | Nama Unit |
| :--- | :--- | :--- |
| `01` | `PUSAT` | Kantor Pusat |
| `02` | `WONOSOBO` | Cabang Wonosobo |
| `03` | `MOJOTENGAH` | Cabang Mojotengah |
| `04` | `KALIKAJAR` | Cabang Kalikajar |
| `05` | `KEJAJAR` | Cabang Kejajar |
| `06` | `LEKSONO` | Cabang Leksono |
| `07` | `GARUNG` | Cabang Garung |
| `08` | `KALIWIRO` | Cabang Kaliwiro |
| `09` | `KERTEK` | Cabang Kertek |
| `10` | `SAPURAN` | Cabang Sapuran |
| `11` | `SELOMERTO` | Cabang Selomerto |
| `12` | `WADASLINTANG` | Cabang Wadaslintang |
| `17` | `WATUMALANG` | Cabang Watumalang |
| `18` | `SUKOHARJO` | Cabang Sukoharjo |
| `19` | `KEPIL` | Cabang Kepil |
| `20` | `KALIBAWANG` | Cabang Kalibawang |

#### 27 Akun User Resmi
| Username | Nama Jabatan | Unit Kerja | Role Sistem |
| :--- | :--- | :--- | :--- |
| `cs_pusat` | CS PUSAT | `01 - PUSAT` | `CUSTOMER_SERVICE` |
| `cs_wonosobo` | CS WONOSOBO | `02 - WONOSOBO` | `CUSTOMER_SERVICE` |
| `cs_mojotengah` | CS MOJOTENGAH | `03 - MOJOTENGAH` | `CUSTOMER_SERVICE` |
| `cs_kalikajar` | CS KALIKAJAR | `04 - KALIKAJAR` | `CUSTOMER_SERVICE` |
| `cs_kejajar` | CS KEJAJAR | `05 - KEJAJAR` | `CUSTOMER_SERVICE` |
| `cs_leksono` | CS LEKSONO | `06 - LEKSONO` | `CUSTOMER_SERVICE` |
| `cs_garung` | CS GARUNG | `07 - GARUNG` | `CUSTOMER_SERVICE` |
| `cs_kaliwiro` | CS KALIWIRO | `08 - KALIWIRO` | `CUSTOMER_SERVICE` |
| `cs_kertek` | CS KERTEK | `09 - KERTEK` | `CUSTOMER_SERVICE` |
| `cs_sapuran` | CS SAPURAN | `10 - SAPURAN` | `CUSTOMER_SERVICE` |
| `cs_selomerto` | CS SELOMERTO | `11 - SELOMERTO` | `CUSTOMER_SERVICE` |
| `cs_wadaslintang` | CS WADASLINTANG | `12 - WADASLINTANG` | `CUSTOMER_SERVICE` |
| `cs_watumalang` | CS WATUMALANG | `17 - WATUMALANG` | `CUSTOMER_SERVICE` |
| `cs_sukoharjo` | CS SUKOHARJO | `18 - SUKOHARJO` | `CUSTOMER_SERVICE` |
| `cs_kepil` | CS KEPIL | `19 - KEPIL` | `CUSTOMER_SERVICE` |
| `cs_kalibawang` | CS KALIBAWANG | `20 - KALIBAWANG` | `CUSTOMER_SERVICE` |
| `kasubbag_analis` | KASUBBAG ANALIS | `01 - PUSAT` | `KASUBBAG_ANALIS` |
| `staff_analis_1` | STAFF ANALIS 1 | `01 - PUSAT` | `STAFF_ANALIS` |
| `staff_analis_2` | STAFF ANALIS 2 | `01 - PUSAT` | `STAFF_ANALIS` |
| `staff_analis_3` | STAFF ANALIS 3 | `01 - PUSAT` | `STAFF_ANALIS` |
| `pe_kepatuhan` | PE KEPATUHAN | `01 - PUSAT` | `PE_KEPATUHAN` |
| `kasubbag_legal_adm` | KASUBBAG LEGAL DAN ADM | `01 - PUSAT` | `KABAG_LEGAL` |
| `staff_jaminan` | STAFF JAMINAN | `01 - PUSAT` | `ADMIN_JAMINAN` |
| `staff_berkas_kredit` | STAFF BERKAS KREDIT | `01 - PUSAT` | `ADMIN_KREDIT` |
| `staff_legal` | STAFF LEGAL | `01 - PUSAT` | `ADMIN_LEGAL` |
| `kadiv_operasional` | KEPALA DIVISI OPERASIONAL | `01 - PUSAT` | `DIREKSI` |
| `admin` | ADMINISTRATOR | `01 - PUSAT` | `SUPER_ADMIN` |

#### Akun Tambahan / Legacy di Database (Total 205 Akun)
Selain 27 akun resmi di atas, database juga memiliki akun operasional per cabang dari seed sebelumnya (password default sama: **`12345678`**):
- `pimpinan` (`DIREKSI`, `01 - PUSAT`)
- Pola `{prefix}_{kode_unit_lowercase}` untuk 16 unit (`pusat`, `wonosobo_kota`, `mojotengah`, `kalikajar`, `kejajar`, `leksono`, `garung`, `kaliwiro`, `kertek`, `sapuran`, `selomerto`, `wadaslintang`, `watumalang`, `sukoharjo`, `kepil`, `kalibawang`) dengan prefix:
  - `cs_`, `marketing_`, `kabag_kredit_`, `kasubbag_analis_`, `analis_`, `pe_kepatuhan_`, `admin_jaminan_`, `admin_legal_`, `admin_kredit_`, `kabag_legal_`, `direksi_`, `kasubbag_pelayanan_`

### Data Demo & E2E

Seeder dummy idempotent mengisi 24 pengajuan lintas 16 unit:

```bash
npx tsx prisma/seed-dummy.ts
npx tsx scripts/e2e-test.ts
```

Contoh nomor: `DEMO-001/PUSAT/600557/12/2026`, `DEMO-002/KALIKAJAR/600557/12/2026`, `DEMO-003/KERTEK/600557/12/2026`. Data demo memakai prefix `DEMO-` dan aman dihapus/dibuat ulang oleh seeder.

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
