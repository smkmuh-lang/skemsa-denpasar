# 📄 HANDOUT PANDUAN CEPAT (QUICK GUIDE)
## APLIKASI E-RAPOR & BUKU INDUK SISWA KURIKULUM MERDEKA
**SMK Muhammadiyah Denpasar — Multi-Kelas: Kelas X, XI, XII (6 Kelas Mandiri & Multi-User Realtime Cloud)**

---

### 🌟 Sekilas Aplikasi
Aplikasi **E-Rapor & Buku Induk SMK Muhammadiyah** adalah sistem penilaian dan pelaporan hasil belajar Kurikulum Merdeka yang dirancang dalam format **Single-File Standalone** (dapat berjalan 100% offline tanpa install server) dan kini mendukung **Sinkronisasi Multi-User Realtime Cloud via Google Firebase**.
- **Mulai dari Bersih Kosong (0 Siswa)**: Bebas dari data dummy/mockup. Seluruh 6 kelas siap diisi dari awal.
- **Mendukung 6 Kelas Berbeda**: Kelas X A, Kelas X B, Kelas XI A, Kelas XI B, Kelas XII A, dan Kelas XII B tersimpan terpisah dan mandiri.
- **Template Guru Mapel Berbasis Kelas**: Template Excel 1 Sheet otomatis memuat daftar siswa (No, NIS, Nama) dari kelas terpilih.
- **Smart Auto-Detect Impor Nilai**: Saat file nilai mapel diunggah, sistem otomatis mendeteksi kelas target dan langsung menyimpan nilai ke database kelas tersebut tanpa merusak kelas lain.
- **Multi-User Realtime Cloud (Google Firebase)**: Guru mapel dan wali kelas dapat bekerja bersamaan dari laptop masing-masing secara online tanpa bentrok.
- **Format Siap Cetak (A4 Ready)**: Halaman Cover (Logo Tut Wuri di atas, Logo SMK di bawah), Rapor Akademik, Rapor Ekskul/Karakter, Rapor P5, Leger Nilai, dan Buku Induk Siswa.
- **Bebas Tombol Gangguan Saat Cetak**: Tombol navigasi, dropdown, tombol edit, dan menu otomatis disembunyikan saat dicetak atau disimpan ke PDF.

---

### 🏫 Manajemen 6 Kelas SMK Muhammadiyah

Pada bar navigasi atas (*Control & Action Bar*), terdapat fitur manajemen kelas:
1. **Dropdown "Pilih Kelas"**:
   - Berfungsi untuk berpindah antar kelas: `Kelas X A`, `Kelas X B`, `Kelas XI A`, `Kelas XI B`, `Kelas XII A`, `Kelas XII B`.
   - Menampilkan jumlah siswa terkini per kelas secara real-time (contoh: *Kelas XI A (24 Siswa)*).
   - Saat berpindah kelas, judul Buku Induk di Sheet 2, kop rapor, nama wali kelas, tingkat (X/XI/XII), dan fase (E/F) otomatis menyesuaikan.
2. **Tombol "Kelola 6 Kelas"**:
   - Membuka jendela pusat kendali kelas untuk mengubah nama kelas, tingkat, jurusan, nama wali kelas, dan NBM/NIP wali.
   - Dilengkapi tombol **Kosongkan** per kelas dan tombol **Kosongkan Seluruh Siswa di 6 Kelas** jika ingin memulai ulang secara bersih.
3. **Tombol "Kosongkan Kelas Ini"**:
   - Menghapus bersih seluruh siswa pada kelas yang sedang aktif tanpa mengganggu data kelas lainnya.

---

### 🌐 Sinkronisasi Multi-User Realtime Cloud (Google Firebase)

Untuk pengerjaan bersama oleh banyak guru mapel dan wali kelas:
1. **Status Cloud di Header**:
   - Pada bar atas terdapat indikator **Cloud: Online (Cloud)** (hijau) jika terhubung, atau **Cloud: Offline** (abu-abu) jika mode lokal.
   - Klik indikator tersebut atau buka **Sheet 7: Pengaturan** &rarr; Card **Google Firebase Multi-User Realtime Cloud** untuk membuka jendela pengaturan.
2. **Cara Menghubungkan Firebase (Gratis & Cepat)**:
   - Buat project gratis di **console.firebase.google.com** &rarr; aktifkan **Firestore Database** (pilih Test Mode agar dapat langsung dibaca/tulis).
   - Buka Project Settings &rarr; daftarkan Web App (`</>`) &rarr; salin `firebaseConfig` dan tempel ke modal Firebase di aplikasi &rarr; klik **Simpan & Hubungkan ke Cloud**.
3. **Penyimpanan Per Kelas Terisolasi**:
   - Tiap kelas disimpan dalam dokumen Firestore terpisah (`students_X_A`, `students_XI_A`, dsb.), sehingga saat guru kelas X menginput nilai dan guru kelas XI menginput nilai secara bersamaan, **keduanya tersinkronisasi realtime tanpa saling menimpa!**
   - Aplikasi tetap menyimpan salinan di *LocalStorage*, sehingga jika laptop kehilangan koneksi internet, aplikasi tetap 100% berfungsi normal secara offline.

---

### 📋 Alur Kerja Ringkas 5 Langkah (Workflow)

```
[1. Pilih Kelas & Hubungkan Cloud] ──> [2. Impor Data Siswa] ──> [3. Bagikan & Impor Nilai Mapel] ──> [4. Cetak Rapor / PDF] ──> [5. Cadangkan (.json)]
```

---

### 1️⃣ Langkah 1: Memilih & Mengatur Kelas Aktif
1. Pilih kelas yang ingin Anda kerjakan pada dropdown **Pilih Kelas** di bar atas (misalnya: `Kelas XI A`).
2. **Atur Wali Kelas & NBM per Kelas**:
   - Buka **Sheet 7: Pengaturan** &rarr; pada tabel **Daftar Wali Kelas & NBM (6 Kelas)**, Anda dapat langsung mengetik nama Wali Kelas dan NBM untuk masing-masing kelas (X A, X B, XI A, XI B, XII A, XII B) &rarr; klik **Simpan Semua Wali Kelas**.
   - Nama Wali Kelas dan NBM otomatis berganti secara mandiri setiap kali Anda berpindah kelas (tampil di header, pengaturan, dan tanda tangan rapor).
3. Di **Sheet 7: Pengaturan**, pastikan Tahun Pelajaran (`2025/2026`), Semester (`2 / Genap`), dan Tanggal Pembagian Rapor sudah sesuai.

---

### 2️⃣ Langkah 2: Memasukkan Data Siswa (Sheet 2 - Buku Induk)

Untuk mengisi data siswa baru ke kelas yang sedang aktif:
- **Metode A — Impor Massal Excel (Sangat Direkomendasikan)**:
  1. Klik tombol **Impor Siswa Massal** di Sheet 2 atau di bar atas.
  2. Klik **Unduh Template Siswa (.xlsx)** untuk mendapatkan format tabel kosong.
  3. Buka file template di Excel, isi data siswa kelas tersebut (NIS, Nama, JK, TTL, Agama, Alamat, Orang Tua, No HP, dsb.), lalu simpan.
  4. Tarik (*drag-and-drop*) file Excel ke jendela impor atau klik tombol **Pilih File Excel**.
  5. Periksa pratinjau data siswa, lalu klik **Simpan Data Siswa ke Kelas Ini**.
- **Metode B — Tambah Siswa Satu per Satu**:
  - Klik tombol **+ Tambah Siswa Baru** di Sheet 2, isi form biodata lengkap, lalu klik **Simpan Data Siswa**.
- **Menghapus Siswa**:
  - Pada tabel buku induk Sheet 2, klik ikon tong sampah merah (**Hapus**) pada baris siswa yang bersangkutan untuk menghapusnya.

---

### 3️⃣ Langkah 3: Mengelola Nilai Mata Pelajaran (Portal Nilai Mapel)

Klik tombol biru **Nilai Guru Mapel** di bar atas atau tombol **Impor Nilai Mapel** di Sheet 3:
1. **Memilih Kelas Sasaran & Mata Pelajaran**:
   - Pilih **Kelas Sasaran** pada dropdown kiri (misal: `Kelas XI A`).
   - Pilih **Mata Pelajaran** pada dropdown kanan (misal: `Matematika`).
2. **Mengunduh Template Guru Mapel (1 Sheet Otomatis)**:
   - Klik **Unduh Template Excel 1 Sheet (.xls) untuk Kelas Terpilih**. File yang diunduh **otomatis berisi daftar siswa kelas tersebut**!
   - Atau klik **Unduh Seluruh 14 Template Mapel Kelas Ini** untuk mengunduh seluruh blanko mapel sekaligus.
   - **Keunggulan Template**: Hanya 1 Sheet! Guru cukup mengisi kolom **Angka (0-100)**, kolom Konversi 4.00, Predikat (A s/d D), dan Deskripsi Capaian Rapor langsung terisi otomatis via rumus aktif.
3. **Mengimpor Nilai dari Guru (Smart Auto-Detection)**:
   - Masuk ke tab **2. Impor Nilai dari File (Excel / CSV)**.
   - Tarik file Excel isian guru ke kotak unggah.
   - **Deteksi Kelas Otomatis**: Sistem secara cerdas membaca NIS siswa dan nama kelas di file, lalu menampilkan banner hijau konfirmasi (contoh: *🎯 Kelas Terdeteksi Otomatis: Kelas XI A (28 Siswa Cocok)*).
   - Klik **Simpan & Terapkan Nilai Mapel**. Nilai langsung tersimpan ke database kelas tersebut secara otomatis, meskipun Anda sedang membuka kelas yang berbeda di halaman utama!

---

### 4️⃣ Langkah 4: Rapor Ekskul, PKL, Kehadiran & Catatan (Sheet 4)
1. Buka **Sheet 4: Rapor Ekskul & Karakter**.
2. Pilih siswa aktif pada dropdown atas.
3. Nilai dan predikat ekstrakurikuler (Hizbul Wathan, Tapak Suci, Tahfidz, dsb.) dapat disesuaikan.
4. Masukkan data **Praktik Kerja Lapangan (PKL)** jika siswa telah melaksanakan PKL.
5. Periksa kehadiran (Sakit, Izin, Alpa).
6. Tentukan status kelulusan/kenaikan kelas:
   - Kelas X: Otomatis *Naik Ke kelas XI*
   - Kelas XI: Otomatis *Naik Ke kelas XII*
   - Kelas XII: Otomatis *Lulus dari Satuan Pendidikan SMK*
7. Ketikkan **Catatan & Motivasi Wali Kelas**.

---

### 5️⃣ Langkah 5: Cetak Rapor & Simpan ke PDF

Gunakan tombol **Cetak** pada bar navigasi atas atau menu cetak:

| Lembar | Keterangan |
|---|---|
| **Cover Rapor** | Sampul resmi berbingkai klasik: Logo Tut Wuri di atas, Logo SMK di bawah. Teks dapat diklik & diedit langsung. |
| **Rapor Nilai Akademik** | Lembar nilai capaian kompetensi Kurikulum Merdeka (Kelompok Umum & Kejuruan). |
| **Rapor Ekskul & Karakter** | Lembar ekskul, kehadiran, PKL, catatan wali kelas, dan status kenaikan kelas. |
| **Rapor Projek P5** | Lembar penilaian dimensi Profil Pelajar Pancasila. |
| **Leger Nilai Kelas** | Rekapitulasi nilai seluruh siswa 1 kelas. |
| **Buku Induk Siswa** | Cetak database biodata lengkap siswa kelas aktif. |

> 💡 **Petunjuk Cetak / Save as PDF di Google Chrome / Microsoft Edge:**
> 1. Tekan tombol **Cetak** (atau `Ctrl + P`).
> 2. Destination: Pilih printer fisik Anda atau **Save as PDF**.
> 3. Paper Size: **A4**.
> 4. Margins: **Default** atau **None**.
> 5. Centang opsi: **"Background graphics"** (agar warna header, tabel, dan badge tercetak jelas).
> 6. Hilangkan centang pada: **"Headers and footers"** (agar link URL browser tidak mengotori kertas cetak).

---

### 💾 Pencadangan Lengkap 1 Sekolah (.json)
- **Backup Mandiri**: Setiap selesai mengelola data, klik badge semester di header atau tombol **Cadangkan Data (.json)** di Sheet 7. File backup `.json` secara otomatis memaketkan **SELURUH 6 KELAS** dalam 1 file tunggal!
- **Sync Cloud**: Jika terhubung ke Firebase, cukup klik **Unggah Semua Data ke Cloud** untuk membuat arsip cloud yang dapat diakses dari komputer manapun.
