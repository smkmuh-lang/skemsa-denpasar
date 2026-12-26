# PANDUAN MASTER ADMIN & BLUEPRINT LAB PRAKTIK 3 PRODI
## Ekosistem Digital SKeMSA — SMK Muhammadiyah Denpasar
**Disusun:** 25 Desember 2026 | **Website Online:** `https://skemsa-denpasar.netlify.app`

---

# BAGIAN 1: PANDUAN RINGKAS ADMIN (RANGKUMAN SISTEM YANG SUDAH BERJALAN)

## 1.1 Arsitektur 3 Pilar Online (GitHub • Netlify • Supabase)
- **GitHub (`smkmuh-lang/skemsa-denpasar`, Private):** Gudang kode program (HTML, CSS, JS). Di-update hanya oleh Admin via **`UPDATE_ONLINE_GITHUB_NETLIFY.bat`**.
- **Netlify (`https://skemsa-denpasar.netlify.app`):** Etalase website online yang menampilkan file dari GitHub ke semua laptop & HP.
- **Supabase (`https://xxxx.supabase.co`):** Database cloud pusat penyimpan seluruh data sekolah (Siswa, Guru, Nilai, Absensi, LKPD, SPMB, SPP, Kesiswaan, BK, Perpustakaan, SIM-TU, dan Daftar Akun Guru).

## 1.2 Peta Modul Aktif SKeMSA Saat Ini
1. **Keuangan & Penerimaan:** SPMB & Kasir 19 Pos (`excel-to-web-app`), SPP Bulanan (`spp-app`), Tutup Buku/BAST, RAB SPMB.
2. **Kesiswaan & BK:** SIM Kesiswaan & Merit System 1.000 Poin (`kesiswaan-app`), **BK & Konseling SMK** (`bk-konseling-app` — EWS otomatis dari poin Kesiswaan, 4 Bidang POP BK, Pemetaan Karier BMW, Surat Panggilan Ortu), Logistik Seragam (`sistem-seragam`).
3. **Tata Usaha & Manajemen:** **SIM-TU** (`sim-tu-muhammadiyah` — persuratan, disposisi, papan pengumuman digital, **8 Template Surat Resmi**, **Bukti Serah Terima Raport/Dokumen**, **Arsip Guru & SK**, **Arsip Vital & Legalitas**), Resume Rapat (`resume-rapat-app`), Sarpras (`sarpras-app`).
4. **Akademik & Pengajaran:**
   - **Buku Guru SKeMSA (`buku-guru-app`):** Mode **Anti-Timpa Per-Akun Guru** (`smkm_buku_guru_user_<username>`) + tombol **Tarik/Simpan Cloud** langsung di sidebar + dropdown pemantau semua guru untuk Admin.
   - **Media Ajar & LKPD Interaktif (`media-ajar-interaktif`):** Multi-Mapel bebas, Video + Kuis Checkpoint, Mini-Lab (Biner & Teori Warna), Multi-LKPD & Generator Otomatis (Gemini AI + Smart Offline), sinkron nilai 1-klik ke Buku Guru.
   - **Perpustakaan Digital (`perpustakaan-app`):** OPAC, Sirkulasi & Denda, sinkron Siswa & Guru, Pencari E-Book Online (Internet Archive + Open Library), Pembaca PDF bawaan (Google Drive / PDF lokal).
   - E-Rapor SMK, Penilaian AI, Sertifikat Juara.

## 1.3 Kontrol Keamanan, Login & Pengumuman
- **Login Per-Guru (`skemsa-portal-auth.js`):** Admin (`admin`) dapat menambah akun tiap guru/staf, mengatur password masing-masing, dan mencentang menu apa saja yang boleh diakses. Kategori & tautan sidebar tanpa izin otomatis disembunyikan.
- **Pop-Up Pengumuman Digital:** Pengumuman yang diposting TU di SIM-TU otomatis muncul sebagai pop-up (dan ikon lonceng `🔔`) saat guru/staf login di Portal Utama.
- **SOP Pengarsipan TU (3 Lapis):**
  1. Harian: **Supabase Cloud** (Target Per-Modul + *Kirim yang Terupdate*).
  2. File Scan PDF (SK, Ijazah, Akreditasi, MoU): **Google Drive Resmi Sekolah** (`ARSIP_RESMI_SMK_MUHAMMADIYAH_DENPASAR/`), link ditempel ke SIM-TU.
  3. Mingguan (Jumat Sore): Klik **Backup Semua Data (`.json`)** di Portal Utama → simpan ke folder `00_BACKUP_DATABASE_SKEMSA` di Google Drive.

---

# BAGIAN 2: ARSITEKTUR PORTAL KHUSUS SISWA (TERPISAH DARI ADMIN)

## Saran Terbaik: Buat "SKeMSA Student Lab & Learning Hub" (Terpisah!)
Sangat disarankan membuat halaman depan **khusus siswa** di alamat terpisah:
`https://skemsa-denpasar.netlify.app/siswa/` (folder `siswa-hub/`).

**Keunggulan Tampilan Terpisah Khusus Siswa:**
1. **Keamanan Total:** Siswa tidak pernah melihat atau mengakses menu administrasi sekolah (SPMB, SPP, Kasir, BK, SIM-TU, Data Akun).
2. **Tampilan Modern & Fokus Praktik:** Langsung menampilkan **5 Aplikasi Khusus Siswa**:
   - **Media Ajar & LKPD Interaktif**
   - **Perpustakaan Digital (OPAC & E-Book)**
   - **Lab Praktik DKV** *(Manajemen File & Pengumpulan Karya)*
   - **Lab Praktik Perhotelan** *(Simulasi Hotel PMS: Reservasi, Front Office & Housekeeping)*
   - **Lab Praktik Kuliner** *(Perencana Resep, Gramasi & Food Costing)*
3. **Auto-Launch di PC Lab:** Cukup pasang 1 file `.bat` di Windows Startup (`shell:startup`) pada setiap PC Lab, begitu komputer dinyalakan otomatis langsung membuka Portal Lab Siswa sesuai prodi!

---

# BAGIAN 3: BLUEPRINT APLIKASI PRAKTIK 3 PRODI SMK

## 3.1 PRODI DKV — "DKV Lab Launcher & Asset Vault"
**Masalah di Lab:** Siswa sering menyimpan file `.psd`, `.ai`, `.cdr`, `.png`, `.mp4` secara acak di Desktop/Downloads sehingga file hilang, tertukar, atau sulit dinilai guru.

**Solusi Sistem (Hybrid: Lokal Rapi + Google Drive Kelas):**
1. **Auto-Start `.bat` Saat Komputer Hidup (`shell:startup`):**
   - Begitu PC Lab DKV dinyalakan, file `.bat` otomatis membuka halaman web **DKV Lab Launcher** (mode fullscreen/kiosk ringan) sekaligus menyiapkan folder kerja standar lokal:
     `D:\KARYA_DKV\<TahunAjaran>\<Kelas>\<NamaSiswa>\<NamaTugas>\`
2. **Saran Penyimpanan: Hybrid (Lokal Dulu, Kumpul ke Google Drive):**
   - *Kenapa jangan langsung kerja di Google Drive?* File desain DKV (PSD/AI/Corel/Video) ukurannya besar dan lambat jika diedit langsung dari cloud.
   - **Alur terbaik:** Siswa bekerja cepat di folder lokal terstruktur `D:\KARYA_DKV\...` → di akhir jam praktik, siswa klik tombol **"Kumpulkan Karya"** pada antarmuka web (upload hasil final JPG/PDF/link Google Drive kelas + otomatis rename standar: `XA_PutuArya_Tugas01_Poster.pdf`!).
3. **Fitur Aplikasi Lab DKV:**
   - **Generator Nama File & Folder Baku** (1 klik salin nama file standar agar rapi 100%).
   - **Form Pengumpulan Karya & Portofolio Siswa** (terhubung ke rekap guru DKV).
   - **Checklist Pra-Cetak / Pra-Kumpul** (Resolusi 300 DPI / CMYK untuk cetak, RGB untuk digital, font sudah di-outline/convert to curves).

---

## 3.2 PRODI PERHOTELAN — "SKeMSA Hotel PMS Simulator"
**Referensi Industri:** *Oracle Opera PMS, Cloudbeds, Hotelogix* (standar hotel bintang 3–5).

**Modul Pelatihan Siswa Lengkap:**
1. **Dashboard & Room Rack Interaktif (Peta Status Kamar):**
   - Tampilan grid kamar hotel (misal Lantai 1: Standard 101–108, Lantai 2: Deluxe 201–208, Lantai 3: Suite 301–304).
   - Kode warna standar internasional:
     - Hijau: **VC** (*Vacant Clean* — Kosong Siap Jual)
     - Kuning: **VD** (*Vacant Dirty* — Kosong Perlu Dibersihkan)
     - Biru: **OCC** (*Occupied* — Terisi Tamu)
     - Ungu: **RSV** (*Reserved* — Dipesan Hari Ini)
     - Merah: **OOO** (*Out of Order* — Rusak/Maintenance)
2. **Modul Reservasi (Reservation System):**
   - Input data tamu (*FIT / Group / Corporate / OTA*), tanggal *Check-in / Check-out*, jumlah malam otomatis, tipe kamar, *Room Rate*, *Special Request* (extra bed, smoking/non-smoking, airport pickup), dan deposit.
   - Generate **Booking Code** otomatis & **Cetak Confirmation Letter** resmi bergaya hotel profesional.
3. **Modul Front Office (Check-In, Guest Folio & Check-Out):**
   - Proses *Walk-in* maupun *From Reservation*.
   - **Cetak Registration Card** (Kartu Registrasi Tamu).
   - **Guest Folio / Billing:** Tambah transaksi selama menginap (*Room Charge, Restaurant/Room Service, Laundry, Minibar, Extra Bed*), hitung otomatis **Service Charge 10% + Tax (PB1) 11%**, pembayaran Cash/Card/QRIS simulasi, dan **Cetak Hotel Invoice / Guest Folio Resmi**.
4. **Modul Housekeeping (Tata Graha):**
   - Daftar kamar *VD / OCC* → siswa latihan update status kebersihan menjadi *Inspected / VC*, catat *Room Attendant Worksheet* & laporan *Lost and Found*.
5. **Mode Skenario Latihan & Penilaian Guru:**
   - Bank soal skenario tamu (misal: *"Tamu Walk-in menginap 2 malam di Deluxe, minta extra bed, pesan 2 laundry, bayar kartu kredit"*) → siswa praktik langsung di PMS, lalu guru menilai ketepatan dokumen & nominal tagihannya!

---

## 3.3 PRODI KULINER — "SKeMSA Kitchen Costing & Recipe Planner"
**Referensi Industri:** *Standard Recipe Card & Food Costing Sheet (Standar Chef Hotel / MarketMan / Apicbase)*.

**Modul Pelatihan Siswa Lengkap:**
1. **Master Daftar Harga Pasar Bahan (Database Harga Sekolah):**
   - Daftar bahan dapur lengkap (Tepung, Gula, Mentega, Telur, Ayam, Daging, Sayur, Bumbu, Kemasan) lengkap dengan **Harga Beli** dan **Berat/Isi Kemasan Beli** (misal: *Tepung Terigu Rp 14.000 / 1.000 gram* → otomatis dihitung **`Rp 14 / gram`**; *Telur Rp 28.000 / 10 butir* → **`Rp 2.800 / butir`**).
   - Guru/siswa bisa menambah atau memperbarui harga pasar terbaru kapan saja.
2. **Perencana Resep & Kalkulator Gramasi Otomatis (*Standard Recipe Card*):**
   - Siswa mengisi: Nama Hidangan, Kategori (*Appetizer, Main Course, Dessert, Pastry & Bakery, Beverage*), Nama Kelompok/Siswa, Tanggal Praktik, dan **Jumlah Porsi (Yield)**.
   - Pilih bahan dari Master Bahan + masukkan **takaran praktik** (misal `250 gr`, `3 butir`, `150 ml`) → aplikasi **otomatis menghitung biaya per bahan hingga satuan rupiah**!
3. **Analisis Food Cost, HPP & Rekomendasi Harga Jual:**
   - Otomatis menampilkan:
     - **Total Biaya Bahan (Total Food Cost)**
     - **Biaya Kemasan / Gas / Overhead (opsional %)**
     - **HPP per Porsi**
     - **Simulasi Harga Jual** berdasarkan target *Food Cost %* standar industri kuliner (**30% / 35% / 40%**) beserta **Estimasi Laba per Porsi**.
4. **Shopping List (Daftar Belanja Kelompok) & Lembar Persetujuan Praktik:**
   - Menggabungkan kebutuhan bahan dari 1 atau beberapa resep menjadi **Daftar Belanja Total** untuk dibawa belanja.
   - **Cetak Lembar Rencana Praktik & Food Costing (A4 / PDF)** lengkap dengan kolom **Tanda Tangan Ketua Kelompok & Persetujuan Guru Produktif Kuliner** sebelum masuk dapur praktik!
