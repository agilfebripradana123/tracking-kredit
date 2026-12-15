# Product Requirements Document (PRD)
## Aplikasi Pelacakan Proses Kredit — PT BPR Bank Wonosobo (Perseroda)

---

## 1. Informasi Dokumen

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | Aplikasi Pelacakan Proses Kredit (Credit Tracking System) |
| **Instansi** | PT BPR Bank Wonosobo (Perseroda) |
| **Versi Dokumen** | 1.0 |
| **Target Stack** | Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, MySQL / PostgreSQL |
| **Model Deployment** | Next.js `output: "standalone"` (compiled build tanpa menyertakan source code di server production) |

---

## 2. Tujuan & Gambaran Umum

### 2.1 Latar Belakang
Proses pengajuan kredit di PT BPR Bank Wonosobo (Perseroda) melibatkan banyak unit kerja dan jenjang jabatan—mulai dari Customer Service, Marketing, Analis, Kepatuhan, Admin Jaminan/Legal/Kredit, hingga Direksi dan Pelayanan. Tanpa sistem pelacakan terpusat, pimpinan dan petugas kesulitan memantau posisi berkas secara real-time dan mengidentifikasi titik macet (bottleneck).

### 2.2 Tujuan Utama
1. **Visibilitas Real-Time:** Memungkinkan pimpinan dan petugas memantau posisi berkas kredit saat ini beserta riwayat perpindahan tahapannya.
2. **Deteksi Titik Macet (Bottleneck):** Menghitung durasi waktu tunggu (aging/SLA) berkas pada setiap tahap/role untuk mengidentifikasi keterlambatan proses.
3. **Akuntabilitas Proses:** Setiap role melakukan aksi persetujuan/perubahan status (ACC), mengunggah dokumen pendukung, serta mencatat keterangan (`note`) di setiap tahap.
4. **Transparansi Layanan:** Menyediakan halaman pelacakan publik berbasis Nomor Registrasi agar progres pengajuan dapat dipantau tanpa perlu login.

---

## 3. Struktur Unit Kerja & Hak Akses Pengguna

### 3.1 Struktur Unit Kerja (16 Unit)
Sistem mengelola total **16 Unit Kerja**:
- **1 Kantor Pusat** (kode unit: `600557`)
- **15 Kantor Cabang** (masing-masing memiliki kode unik unit cabang)

**Aturan Isolasi Data:**
- **User Cabang:** Hanya dapat melihat, mencari, dan memproses berkas pengajuan yang berasal dari unit cabangnya masing-masing.
- **User Pusat / Pimpinan (`SUPER_ADMIN`, `DIREKSI`, dll. di unit Pusat):** Dapat memantau dan mengakses data seluruh unit kerja (1 Kantor Pusat + 15 Kantor Cabang).

### 3.2 Daftar Role / Jabatan (13 Role)

| No | Kode Role | Jabatan | Tanggung Jawab Utama dalam Alur Kredit |
| :--- | :--- | :--- | :--- |
| 1 | `SUPER_ADMIN` | Administrator IT / Pimpinan Pusat | Akses penuh seluruh cabang, dashboard monitoring titik macet, manajemen master data (`Unit/Cabang`, `Jenis Kredit`, `Status Kredit`, `User`). |
| 2 | `CUSTOMER_SERVICE` | Customer Service (CS) | Input registrasi pengajuan kredit baru, upload berkas awal, cetak barcode/QR register. |
| 3 | `MARKETING` | Marketing Kredit | Upload hasil SLIK, tindak lanjut hasil SLIK dan SPPK bersama debitur. |
| 4 | `KABAG_KREDIT` | Kepala Bagian Kredit | Verifikasi awal kelengkapan dan kelayakan berkas masuk. |
| 5 | `KASUBBAG_ANALIS` | Kepala Sub Bagian / Kepala Bagian Analis | Memulai proses analisa, memantau progres analisa, dan memutuskan hasil analisa/komite. |
| 6 | `STAFF_ANALIS` | Staf Analis | Melakukan analisis kredit dan menyusun hasil analisa. |
| 7 | `PE_KEPATUHAN` | PE Kepatuhan / Manajemen Risiko / APU PPT / PPPSPM | Melakukan assessment kepatuhan, manajemen risiko, APU PPT, dan PPPSPM. |
| 8 | `ADMIN_JAMINAN` | Staf Admin Jaminan | Pemeriksaan kelengkapan dokumen kredit dan dokumen jaminan. |
| 9 | `ADMIN_LEGAL` | Staf Admin Legal / Legalitas | Menghitung biaya notaris dan memeriksa dokumen legalitas. |
| 10 | `ADMIN_KREDIT` | Staf Admin Kredit | Menyusun rincian potongan, upload SPPK, input master pinjaman, dan cetak perjanjian kredit. |
| 11 | `KABAG_LEGAL` | Kepala Bagian Legal & Administrasi Kredit | Verifikasi dokumen & master pinjaman, serta koordinasi tanda tangan (TTD) Direksi. |
| 12 | `DIREKSI` | Direktur Operasional / Direktur Utama | Penandatanganan dokumen kredit. |
| 13 | `KASUBBAG_PELAYANAN` | Kepala Subbagian Pelayanan | Finalisasi berkas hingga status **"BERKAS SIAP DICAIRKAN"**. |

### 3.3 Aturan Akun & Keamanan
- Seluruh akun di-generate otomatis melalui database seeder untuk seluruh 16 unit kerja.
- **Password Default:** `12345678` (disimpan dalam bentuk hash menggunakan `bcrypt`).
- **Ganti Password:** Setiap user yang sedang login wajib memiliki akses ke fitur **Ganti Password** (verifikasi password lama + input password baru + konfirmasi).
- **Reset Password:** `SUPER_ADMIN` dapat mereset password user kembali ke `12345678`.
- **Sesi & Autentikasi:** Mendukung opsi `Remember Me` pada halaman login, proteksi route berbasis role (RBAC), dan validasi kepemilikan unit kerja pada setiap API endpoint.

---

## 4. Format Nomor Registrasi & Barcode / QR Code

### 4.1 Format Nomor Registrasi
Nomor Registrasi di-generate otomatis oleh sistem saat `CUSTOMER_SERVICE` menyimpan pengajuan baru:

```text
NOMOR_URUT/NAMA_UNIT/600557/BULAN/TAHUN
```

**Contoh:**
- `001/PUSAT/600557/12/2026`
- `001/KALIKAJAR/600557/12/2026`

**Aturan Penomoran:**
- `NOMOR_URUT`: 3 digit (atau lebih jika > 999), bersifat **auto-increment per unit per bulan/tahun** (reset ke `001` setiap pergantian bulan/tahun pada masing-masing unit).
- `NAMA_UNIT`: Nama unit kerja (huruf kapital tanpa spasi/sesuai master unit).
- `600557`: Kode tetap BPR Bank Wonosobo.
- `BULAN`: Bulan berjalan (angka `01`–`12` atau Romawi sesuai konfigurasi).
- `TAHUN`: Tahun 4 digit (`2026`).

### 4.2 Barcode / QR Code
- Sistem menghasilkan **Barcode / QR Code** berdasarkan string Nomor Registrasi.
- Dapat dicetak pada pojok kanan atas blanko register melalui tombol **Cetak Barcode Register**.
- Kolom pencarian/input Nomor Registrasi di menu Tracking dan Riwayat mendukung **input manual** maupun **pemindaian scanner barcode** (auto-submit/auto-fetch saat scanner mengirim karakter Enter).

---

## 5. Master Data Dinamis (Database-Driven)

Master data wajib disimpan di database (bukan hardcoded enum) agar `SUPER_ADMIN` dapat menambah, mengubah, menonaktifkan, atau mengatur urutan alur tanpa mengubah kode program:

1. **Tabel `units` (Unit / Cabang):**
   - `id`, `code` (unik, misal `600557` untuk Pusat), `name`, `isHeadOffice` (boolean), `isActive`.
2. **Tabel `credit_types` (Jenis Kredit):**
   - `id`, `code`, `name`, `description`, `isActive`, `sortOrder`.
3. **Tabel `credit_statuses` (Status Proses Kredit):**
   - `id`, `code`, `name`, `stage` (Tahap 1 / Tahap 2 / Tahap 3), `sortOrder` (urutan alur), `allowedRole` (mapping role yang berwenang memproses/memilih status ini), `slaHours` (batas waktu SLA dalam jam untuk perhitungan bottleneck), `isFinal` (boolean), `isPublicVisible` (boolean), `isActive`.

---

## 6. Alur State / Status Proses Kredit (Tahap 1 – Tahap 3)

Alur proses kredit terbagi menjadi 3 tahap utama dari registrasi hingga siap pencairan. Setiap perpindahan status wajib menyimpan riwayat (`credit_histories`) berupa timestamp (WIB), user pemroses, jabatan/role, unit kerja, status baru, lampiran berkas (jika ada), dan catatan (`note`).

### Tahap 1: Registrasi, SLIK & Verifikasi Awal
1. **Registrasi Baru (`CUSTOMER_SERVICE`)**
   - Input data debitur, plafon, jangka waktu, jenis kredit, upload berkas awal (KTP suami/istri, KK, surat nikah, dokumen jaminan), dan catatan.
   - Status awal: `REGISTRASI_BARU` / `BERKAS_MASUK`.
2. **Upload & Tindak Lanjut SLIK (`MARKETING`)**
   - Marketing mengunggah hasil SLIK dan memberikan catatan tindak lanjut.
   - Status: `PROSES_SLIK` -> `SLIK_SELESAI`.
3. **Verifikasi Awal Berkas (`KABAG_KREDIT`)**
   - Kabag Kredit memeriksa kelengkapan berkas awal dan hasil SLIK.
   - Status: `VERIFIKASI_KABAG_KREDIT` (dapat lanjut ke Analisa atau dikembalikan/revisi).

### Tahap 2: Analisa Kredit, Kepatuhan & Keputusan Komite
4. **Mulai Analisa (`KASUBBAG_ANALIS`)**
   - Kasubbag Analis menerima berkas dan menugaskan/memulai proses analisa.
   - Status: `MENUNGGU_ANALISA` -> `PROSES_ANALISA`.
5. **Analisis Kredit (`STAFF_ANALIS`)**
   - Staf Analis melakukan analisis kredit, mengunggah dokumen analisa (jika ada), dan memberi catatan.
   - Status: `ANALISA_SELESAI`.
6. **Assessment Kepatuhan & Manajemen Risiko (`PE_KEPATUHAN`)**
   - PE Kepatuhan melakukan assessment APU PPT, PPPSPM, dan manajemen risiko.
   - Status: `ASSESSMENT_KEPATUHAN`.
7. **Keputusan Analisa / Komite (`KASUBBAG_ANALIS`)**
   - Kasubbag Analis memantau hasil analisa & kepatuhan lalu memutuskan hasil komite (Disetujui / Revisi / Ditolak).
   - Status: `KEPUTUSAN_KOMITE_DISETUJUI` (atau status penolakan/revisi).

### Tahap 3: Administrasi Jaminan, Legal, SPPK, TTD Direksi & Siap Cair
8. **Pemeriksaan Jaminan (`ADMIN_JAMINAN`)**
   - Staf Admin Jaminan memeriksa kelengkapan dokumen kredit & jaminan.
   - Status: `VERIFIKASI_ADMIN_JAMINAN`.
9. **Pemeriksaan Legalitas & Biaya Notaris (`ADMIN_LEGAL`)**
   - Staf Admin Legal menghitung biaya notaris dan memeriksa dokumen legalitas.
   - Status: `VERIFIKASI_ADMIN_LEGAL`.
10. **Rincian Potongan, SPPK & Master Pinjaman (`ADMIN_KREDIT` & `MARKETING`)**
    - `ADMIN_KREDIT`: menyusun rincian potongan, upload SPPK, input master pinjaman, cetak perjanjian kredit.
    - `MARKETING`: tindak lanjut SPPK dengan debitur.
    - Status: `PROSES_SPPK` -> `PERSIAPAN_AKAD_KREDIT`.
11. **Verifikasi Akhir & Koordinasi TTD Direksi (`KABAG_LEGAL`)**
    - Kabag Legal memverifikasi dokumen & master pinjaman, lalu mengoordinasikan tanda tangan Direksi.
    - Status: `VERIFIKASI_KABAG_LEGAL` -> `MENUNGGU_TTD_DIREKSI`.
12. **Penandatanganan Dokumen Kredit (`DIREKSI`)**
    - Direktur Operasional / Direktur Utama melakukan persetujuan/penandatanganan dokumen kredit.
    - Status: `SUDAH_TTD_DIREKSI`.
13. **Finalisasi Pencairan (`KASUBBAG_PELAYANAN`)**
    - Kasubbag Pelayanan melakukan finalisasi berkas.
    - Status akhir: **`BERKAS_SIAP_DICAIRKAN`** (`isFinal = true`).

---

## 7. Fitur Utama, User Stories & Acceptance Criteria

### 7.1 Halaman Publik — Pelacakan Kredit (Tanpa Login)
**User Story:**
> Sebagai calon debitur atau pihak berkepentingan, saya ingin melacak status pengajuan kredit menggunakan Nomor Registrasi tanpa harus login, agar saya mengetahui progres berkas secara transparan.

**Acceptance Criteria:**
- Tersedia input `Nomor Registrasi` dan tombol `Lacak Kredit`.
- Menampilkan linimasa (timeline) progres pengajuan secara real-time: tanggal & jam (WIB), jabatan/unit pemroses, status terkini, dan catatan publik.
- Jika Nomor Registrasi tidak ditemukan, tampilkan pesan error yang jelas.
- Tersedia tombol `Login` menuju halaman masuk petugas.

### 7.2 Halaman Login & Manajemen Akun
**User Story:**
> Sebagai petugas/pimpinan, saya ingin login menggunakan username dan password dengan opsi Remember Me, serta dapat mengganti password saya sendiri demi keamanan akun.

**Acceptance Criteria:**
- Form login terdiri dari `Username`, `Password` (dengan toggle show/hide password), checkbox `Remember Me`, dan tombol `Login`.
- Password diverifikasi menggunakan `bcrypt`.
- User yang sudah login dapat mengakses menu `Ganti Password` dan mengubah password-nya.

### 7.3 Dashboard Utama & Monitoring Bottleneck (Pimpinan)
**User Story:**
> Sebagai Pimpinan Pusat / `SUPER_ADMIN`, saya ingin melihat ringkasan pengajuan kredit per status, distribusi per cabang, dan indikator titik macet (bottleneck), agar saya dapat segera menindaklanjuti berkas yang tertahan terlalu lama.

**Acceptance Criteria:**
- Menampilkan kartu ringkasan total pengajuan aktif, selesai (`BERKAS SIAP DICAIRKAN`), dan per tahap.
- Menampilkan grafik/tabel distribusi pengajuan per unit cabang (1 Pusat + 15 Cabang).
- Menampilkan daftar **Titik Macet (Bottleneck)** yang menghitung durasi waktu tunggu (aging) berkas di tahap/role saat ini dibandingkan dengan `slaHours` pada master status, ditandai dengan indikator warna (misal: Hijau = Aman, Kuning = Mendekati SLA, Merah = Melewati SLA).
- User cabang hanya melihat statistik unit cabangnya sendiri.

### 7.4 Menu Registrasi Baru (Khusus `CUSTOMER_SERVICE`)
**User Story:**
> Sebagai Customer Service, saya ingin menginput data pengajuan kredit baru, mengunggah berkas awal, dan mencetak barcode Nomor Registrasi untuk ditempel pada blanko fisik.

**Acceptance Criteria:**
- `No. Regis` di-generate otomatis oleh sistem sesuai format unit & bulan/tahun saat disimpan.
- Form input mencakup: `No. Regis` (auto), `Nama Debitur`, `Alamat`, `Plafon`, `Jangka Waktu (Bulan)`, `No. HP Debitur`, `No. HP Marketing`, `Jenis Kredit` (dropdown dari tabel `credit_types`), `Tanggal` (otomatis), `Upload Berkas Kredit` (KTP suami/istri, KK, surat nikah, dokumen jaminan), `Note`, dan `Status`.
- Tersedia tombol `Simpan` dan `Cetak Barcode Register` (menampilkan layout siap cetak dengan barcode/QR di pojok kanan atas).

### 7.5 Menu Tracking Kredit / Update Proses (Sesuai Role)
**User Story:**
> Sebagai petugas sesuai role, saya ingin memindai barcode atau mengetik Nomor Registrasi untuk melihat detail berkas, lalu memperbarui status proses, mengunggah dokumen tambahan, dan mengisi catatan (`note`).

**Acceptance Criteria:**
- Input atau scan barcode `Nomor Registrasi` otomatis mengisi/menampilkan data debitur (`Nama`, `Alamat`, `Plafon`, `Jangka Waktu`, `No. HP`, `Jenis Kredit`, dan daftar `Berkas Kredit` yang sudah diunggah).
- Dropdown `Status` lanjutan hanya menampilkan status yang diizinkan untuk role user yang sedang login (berdasarkan `credit_statuses.allowedRole`).
- Petugas dapat mengunggah berkas tambahan (misal hasil SLIK, hasil analisa, atau SPPK), mengisi `Note`, lalu klik `Simpan` / `Selesai`.
- Sistem memblokir akses jika user cabang mencoba memproses berkas milik cabang lain.

### 7.6 Menu Riwayat Register Kredit
**User Story:**
> Sebagai petugas atau pimpinan, saya ingin mencari riwayat pengajuan kredit berdasarkan Nama Debitur atau No. Register dan melihat linimasa lengkap perpindahan berkas.

**Acceptance Criteria:**
- Tabel daftar pengajuan dengan kolom: `No.`, `No. Register`, `Nama`, `Alamat`, `Status Kredit`, dan tombol aksi `Riwayat` (ikon jam).
- Pencarian mendukung filter berdasarkan `Nama` atau `No. Register` (termasuk scan barcode).
- Mengklik ikon `Riwayat` menampilkan komponen **LINIMASA** vertikal dari awal registrasi hingga tahap terbaru, lengkap dengan tanggal, jam (WIB), jabatan/unit pemroses, status, lampiran, dan catatan (`note`) di tiap langkah.

### 7.7 Menu Master Data (Khusus `SUPER_ADMIN`)
**User Story:**
> Sebagai `SUPER_ADMIN`, saya ingin mengelola data Unit/Cabang, Jenis Kredit, Status Proses Kredit, dan User tanpa harus mengubah kode program.

**Acceptance Criteria:**
- CRUD `Unit / Cabang` (1 Pusat + 15 Cabang).
- CRUD `Jenis Kredit` (`credit_types`).
- CRUD `Status Proses Kredit` (`credit_statuses`) termasuk pengaturan `stage`, `sortOrder`, `allowedRole`, `slaHours`, `isFinal`, dan `isActive`.
- Manajemen `User` termasuk pembuatan user baru, nonaktifkan user, dan tombol `Reset Password` ke `12345678`.

---

## 8. Spesifikasi UI/UX

1. **Desain Bersih & Profesional:** Menggunakan Tailwind CSS dengan palet warna korporat perbankan (biru tua/navy, putih, abu-abu netral, serta aksen hijau/kuning/merah untuk indikator status & SLA).
2. **Responsif:** Dapat diakses dengan nyaman melalui desktop (kantor) maupun tablet/mobile.
3. **Aksesibilitas Scanner Barcode:** Input pencarian Nomor Registrasi memiliki auto-focus opsional dan mendukung event `Enter` dari hardware barcode scanner.
4. **Print-Friendly Barcode:** Halaman/modal `Cetak Barcode Register` menggunakan CSS `@media print` agar hanya mencetak blanko/label barcode di pojok kanan atas tanpa elemen navigasi web.
5. **Komponen Linimasa (Timeline):** Tampilan vertikal yang jelas dengan garis penghubung, ikon status, badge role/unit, timestamp WIB, dan kotak catatan (`note`).

---

## 9. Spesifikasi Teknis & Deployment

1. **Framework:** Next.js (App Router) + TypeScript.
2. **Styling:** Tailwind CSS.
3. **Database & ORM:** Prisma ORM dengan MySQL atau PostgreSQL.
4. **Keamanan:** `bcryptjs` untuk hashing password, validasi input di server (API/Server Actions), dan RBAC middleware.
5. **Build Standalone (Tanpa Source Code di Production):**
   - Konfigurasi `output: "standalone"` pada `next.config.ts` / `next.config.mjs`.
   - Hasil build (`.next/standalone`, `.next/static`, dan `public`) dapat langsung dijalankan di server production menggunakan `node server.js` tanpa menyertakan folder `src/` atau source code asli.
