# DESIGN.md — Spesifikasi Desain UI/UX (PT BPR Bank Wonosobo)

Sistem desain ini mengacu pada wireframe/mockup resmi **Tracking Kredit — PT BPR Bank Wonosobo (Perseroda)** dengan tampilan perbankan korporat yang bersih, tegas, dan presisi.

---

## 1. Palet Warna Korporat

| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| **Primary Blue** | `#0B5394` / `#0D47A1` | Tombol utama, header teks, label form, judul halaman, border aktif |
| **Primary Hover** | `#083B6B` | Hover tombol utama |
| **Canvas Background** | `#FFFFFF` | Latar belakang utama halaman |
| **Panel / Sidebar Surface** | `#D1D9E6` / `#CBD5E1` | Kartu form utama, panel login, dan sidebar navigasi |
| **Input Field Surface** | `#E2E8F0` / `#B8C4D4` | Latar belakang input form dengan border tegas `#1E293B` |
| **Sidebar Active** | `#000000` | Kotak indikator & teks menu aktif di sidebar |
| **Sidebar Inactive** | `#0B5394` | Kotak indikator & teks menu tidak aktif di sidebar |
| **Timeline Node** | `#65A30D` / `#22C55E` | Titik bulat hijau dan panah vertikal pada komponen **LINIMASA** |

---

## 2. Tipografi

- **Font**: `Plus Jakarta Sans` / `Inter` / sans-serif tegas.
- **Judul Halaman**: Rata tengah atau kiri sesuai layout, `UPPERCASE`, `font-extrabold`, warna `#0B5394` (`LOGIN AKUN`, `REGISTER KREDIT BARU`, `PELACAKAN KREDIT`, `RIWAYAT REGISTER KREDIT`).
- **Label Form**: `UPPERCASE`, `font-bold`, `text-xs` / `text-sm`, warna `#0B5394`.

---

## 3. Modernisasi Visual

Implementasi modern menggunakan `Plus Jakarta Sans`, Tailwind CSS v4 melalui `@import "tailwindcss"` + Turbopack CSS loader, kartu putih ber-border lembut, header gradient korporat, ikon `lucide-react`, toast `sonner`, grafik `recharts`, dan helper `cn()` dari `src/lib/utils.ts`. Kanvas aplikasi memakai `#F8FAFC`; fokus, hover, dan loading state memakai transisi halus.

- Tailwind CSS v4 memakai `@import "tailwindcss"` dan PostCSS plugin `@tailwindcss/postcss`.
- Font utama: `Plus Jakarta Sans` dari `next/font/google`.
- Gunakan kartu putih `border-slate-200/80 shadow-sm rounded-2xl`, kanvas `#F8FAFC`, dan header gradien `from-[#0B5394] via-[#0D47A1] to-[#1565C0]`.
- Gunakan `lucide-react` untuk ikon, `sonner` untuk toast, `recharts` untuk grafik, dan helper `cn()` dari `src/lib/utils.ts` untuk penggabungan class.
- Interaksi tombol memakai `transition-all duration-200`, fokus input memakai ring biru, dan status aktif memakai indikator hijau beranimasi pada linimasa.

## 4. Standar User-Friendly DataTable

Seluruh tabel data wajib memakai komponen reusable `src/components/ui/DataTable.tsx` dan hook `src/hooks/useTableControls.ts`.

- Header kolom sortable dengan ikon `ArrowUpDown`, `ArrowUp`, atau `ArrowDown`; dukung string, angka, nominal, dan tanggal.
- Pagination client-side dengan pilihan 10/25/50/100 baris, First/Prev/Next/Last, nomor halaman, elipsis, dan info rentang data.
- Toolbar pencarian real-time, filter relevan, tombol clear `X`, dan Reset Filter.
- Header sticky, zebra striping, hover highlight, padding `px-4 py-3.5`, alignment angka rata kanan dan teks panjang `line-clamp-2` dengan `title`.
- Quick action salin Nomor Registrasi memakai ikon `Copy` dan toast `sonner`.
- Empty state wajib informatif dengan ikon `SearchX`/`FolderOpen` dan tombol Reset Pencarian.

## 5. Struktur Layout & Halaman

### 3.1 Halaman Lacak Publik (`/`)
- **Header Kiri**: Logo & teks **TRACKING KREDIT** *by PT BPR BANK WONOSOBO (PERSERODA)*.
- **Header Kanan**: Tombol biru kapsul `Login` (`rounded-full`, `#0B5394`).
- **Konten Tengah**: Judul **PELACAKAN KREDIT**, subjudul *Masukkan Nomor Registrasi*, input kapsul besar berbingkai gelap dengan placeholder `Nomor Registrasi`, tombol biru `Lacak Kredit` di bawahnya, dan blok **LINIMASA** vertikal di bagian bawah saat nomor registrasi ditemukan.

### 3.2 Halaman Login (`/login`)
- **Header Kiri Atas**: Logo & teks **TRACKING KREDIT** — *PT BPR BANK WONOSOBO (PERSERODA)*.
- **Kartu Tengah**: Panel `#D1D9E6` (`rounded-3xl`):
  - Judul **LOGIN AKUN** (biru bold).
  - Baris horizontal `USERNAME :` + input field panjang berbingkai `#1E293B`.
  - Baris horizontal `PASSWORD :` + input field panjang dengan ikon mata (toggle show/hide) di kanan dalam input.
  - Checkbox biru `Remember Me` dan tombol besar biru `LOGIN`.

### 3.3 App Shell / Dashboard Layout (`/dashboard/...`)
- **Top Bar**: Logo & judul **TRACKING KREDIT — PT BPR BANK WONOSOBO** di kiri; badge info user aktif (`role` / `unit`) + aksi cepat `Ganti Password` & `Logout` di kanan atas.
- **Sidebar Kiri** (panel `#D1D9E6` membulat):
  - Tombol kapsul biru utama di paling atas: `DASHBOARD`.
  - Daftar menu vertikal dengan kotak indikator di kiri teks (kotak `#000000` + teks hitam bold jika aktif; kotak `#0B5394` + teks biru bold jika tidak aktif):
    - `Registrasi Baru` (khusus `CUSTOMER_SERVICE` & `SUPER_ADMIN`)
    - `Tracking Kredit`
    - `Riwayat Register Kredit`
    - `Master Data` (khusus `SUPER_ADMIN`)
  - Bagian bawah sidebar: Nama Role/Unit user aktif, menu `Ganti Password`, dan `Logout`.

### 3.4 Halaman Registrasi Kredit Baru (`/dashboard/registrasi`)
- Judul: **REGISTER KREDIT BARU** (biru bold).
- Form dalam kartu `#D1D9E6` (`rounded-2xl`) dengan tata letak:
  - Baris 1: `NO. REGIS` (full width, readonly/auto-preview).
  - Baris 2: `NAMA` (full width).
  - Baris 3: `ALAMAT` (full width).
  - Baris 4 (2 kolom sejajar): Kiri `PLAFON` | Kanan `JANGKA WAKTU` + label `BULAN`.
  - Baris 5 (2 kolom sejajar): Kiri `NO. HP` (Debitur & Marketing) | Kanan `JENIS KREDIT` (dropdown dinamis DB).
  - Baris 6: `TANGGAL` (otomatis waktu WIB).
  - Baris 7: Upload `BERKAS KREDIT` (multi-file).
  - Baris 8: `NOTE` (textarea).
  - Baris 9: `STATUS` (dropdown status awal DB).
  - Tombol aksi bawah: `SIMPAN` dan `SELESAI` / `Cetak Barcode`.

### 3.5 Halaman Tracking Kredit (`/dashboard/tracking`)
- Input pencarian/scan barcode `Nomor Registrasi` (`autoFocus`) + tombol `Lacak Kredit` + tampilan **LINIMASA** di bawahnya.
- Setelah ditemukan, form detail kredit muncul otomatis (`NO. REGIS`, `NAMA`, `ALAMAT`, `PLAFON`, `JANGKA WAKTU` + `BULAN`, `NO. HP`, `JENIS KREDIT`, daftar link `BERKAS KREDIT` + upload berkas tambahan, `TANGGAL`, `NOTE`, `STATUS` sesuai role), serta tombol `SIMPAN` dan `SELESAI`.

### 3.6 Halaman Riwayat Register Kredit (`/dashboard/riwayat`)
- Header: Judul **RIWAYAT REGISTER KREDIT** di kiri + kolom pencarian kapsul berikon kaca pembesar `Ketik Nama` di kanan.
- Tabel dengan header `#D1D9E6` dan teks biru bold `#0B5394`:
  - Kolom: `No.` | `No.Register` | `Nama` | `Alamat` | `Status Kredit` | `Riwayat` (tombol ikon jam bulat biru).
- Halaman/blok **LINIMASA** dengan ikon jam di kiri judul:
  - Titik lingkaran hijau (`#65A30D`) + panah vertikal ke bawah, nama status tebal, jam `HH.mm WIB` & tanggal, jabatan & unit pemroses, serta catatan (`note`) dan lampiran.
