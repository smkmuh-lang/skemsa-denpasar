# 📘 BUKU MANUAL DAN PANDUAN PENGGUNAAN LENGKAP
# SISTEM E-RAPOR & BUKU INDUK SISWA KURIKULUM MERDEKA
### SMK MUHAMMADIYAH DENPASAR — MULTI-KELAS & MULTI-USER REALTIME CLOUD
**Edisi Lengkap — Tahun Pelajaran 2025/2026**

---

## DAFTAR ISI

1. [BAB 1: PENDAHULUAN & ARSITEKTUR MULTI-KELAS](#bab-1-pendahuluan--arsitektur-multi-kelas)
2. [BAB 2: PERSYARATAN SISTEM & CARA MEMULAI DARI BERSIH (0 SISWA)](#bab-2-persyaratan-sistem--cara-memulai-dari-bersih-0-siswa)
3. [BAB 3: PUSAT MANAJEMEN 6 KELAS SMK MUHAMMADIYAH](#bab-3-pusat-manajemen-6-kelas-smk-muhammadiyah)
   - 3.1 Struktur 6 Kelas Resmi (X A, X B, XI A, XI B, XII A, XII B)
   - 3.2 Berpindah Antar Kelas dengan Dropdown "Pilih Kelas"
   - 3.3 Menyesuaikan Nama Kelas, Fase, Tingkat, & Wali Kelas
   - 3.4 Fitur Kosongkan Siswa per Kelas dan Reset 6 Kelas Sekaligus
4. [BAB 4: PENGATURAN AWAL SEKOLAH, SEMESTER & DUA LOGO RESMI](#bab-4-pengaturan-awal-sekolah-semester--dua-logo-resmi)
5. [BAB 5: MANAJEMEN DATABASE SISWA BUKU INDUK (SHEET 2)](#bab-5-manajemen-database-siswa-buku-induk-sheet-2)
   - 5.1 Memasukkan Siswa ke 6 Kelas yang Berbeda
   - 5.2 Impor Siswa Massal dari Excel (.xls / .xlsx)
   - 5.3 Impor Siswa via Salin-Tempel (Copy-Paste)
   - 5.4 Input, Edit & Hapus Siswa Satuan
   - 5.5 Ekspor Buku Induk per Kelas ke Excel
6. [BAB 6: MANAJEMEN MATA PELAJARAN & LEGER NILAI (SHEET 3)](#bab-6-manajemen-mata-pelajaran--leger-nilai-sheet-3)
   - 6.1 Tambah, Edit & Hapus Mata Pelajaran
   - 6.2 Sistem Penilaian Otomatis (Skala 4.00, Predikat & Narasi Capaian)
   - 6.3 Ekspor Leger Nilai ke Microsoft Excel (.xls)
7. [BAB 7: PUSAT NILAI GURU MAPEL, TEMPLATE BERBASIS KELAS & SMART AUTO-DETECT](#bab-7-pusat-nilai-guru-mapel-template-berbasis-kelas--smart-auto-detect)
   - 7.1 Pemilih Kelas Sasaran & Template Dinamis Berisi Daftar Siswa
   - 7.2 Unduh Paket 14 Mapel Sekaligus (.xls)
   - 7.3 Smart Auto-Detection Saat Impor File Nilai
   - 7.4 Input Langsung Cepat (Tabel 1 Mapel)
8. [BAB 8: LAPORAN HASIL BELAJAR AKADEMIK (SHEET 4)](#bab-8-laporan-hasil-belajar-akademik-sheet-4)
9. [BAB 9: PENGEMBANGAN DIRI, PKL & KENAIKAN KELAS (SHEET 5)](#bab-9-pengembangan-diri-pkl--kenaikan-kelas-sheet-5)
10. [BAB 10: RAPOR PROJEK PENGUATAN PROFIL PELAJAR PANCASILA / P5 (SHEET 6)](#bab-10-rapor-projek-penguatan-profil-pelajar-pancasila--p5-sheet-6)
11. [BAB 11: COVER RAPOR RESMI DENGAN DUA LOGO & EDITABLE (SHEET 1)](#bab-11-cover-rapor-resmi-dengan-dua-logo--editable-sheet-1)
12. [BAB 12: PANDUAN PENCETAKAN & SIMPAN PDF BERSIH (PRINT-READY)](#bab-12-panduan-pencetakan--simpan-pdf-bersih-print-ready)
13. [BAB 13: SINKRONISASI MULTI-USER REALTIME CLOUD DENGAN GOOGLE FIREBASE](#bab-13-sinkronisasi-multi-user-realtime-cloud-dengan-google-firebase)
   - 13.1 Konsep Multi-User Realtime: Kolaborasi Guru Mapel & Wali Kelas
   - 13.2 Panduan 3 Langkah Menyiapkan Project Firebase Gratis
   - 13.3 Menghubungkan Aplikasi ke Cloud
   - 13.4 Mekanisme Penyimpanan Terisolasi Antar-Kelas & Offline Fallback
14. [BAB 14: PENCADANGAN LENGKAP 1 SEKOLAH (BACKUP & RESTORE 6 KELAS)](#bab-14-pencadangan-lengkap-1-sekolah-backup--restore-6-kelas)
15. [BAB 15: TANYA JAWAB & PEMECAHAN MASALAH (FAQ)](#bab-15-tanya-jawab--pemecahan-masalah-faq)

---

## BAB 1: PENDAHULUAN & ARSITEKTUR MULTI-KELAS

Aplikasi **E-Rapor & Buku Induk Siswa Kurikulum Merdeka SMK Muhammadiyah Denpasar** hadir dengan arsitektur **Multi-Kelas Terpadu dan Multi-User Realtime Cloud**. Sistem ini dirancang untuk mengelola seluruh tingkatan kelas di SMK secara mandiri dalam satu aplikasi yang praktis, cepat, dan 100% offline-first.

### Keunggulan Utama:
- **Serverless & Standalone Single File**: Terintegrasi penuh dalam satu file `index.html`. Tidak memerlukan XAMPP, Node.js, atau database server lokal.
- **6 Kelas Terpisah & Bersih**: Kelas X A, X B, XI A, XI B, XII A, dan XII B memiliki basis data siswa, wali kelas, dan nilai yang berdiri sendiri tanpa campur aduk.
- **Mulai Bersih Tanpa Dummy**: Aplikasi dimulai dalam kondisi 0 siswa, siap menerima data ril dari sekolah.
- **Multi-User Realtime Cloud**: Mendukung sinkronisasi realtime melalui Google Firebase Cloud Firestore, memungkinkan guru mapel dan wali kelas berkolaborasi dari laptop masing-masing secara bersamaan.
- **Template Mapel Berbasis Siswa Kelas Aktif**: Template Excel 1 Sheet otomatis memuat nama dan NIS siswa kelas sasaran.
- **Smart Auto-Detect Impor**: File nilai yang diunggah otomatis terdeteksi kelas tujuannya berdasarkan kecocokan NIS siswa.

---

## BAB 2: PERSYARATAN SISTEM & CARA MEMULAI

1. **Browser yang Didukung**: Google Chrome (versi 90+), Microsoft Edge (versi 90+), Mozilla Firefox, atau Opera.
2. **Koneksi Internet**: Opsional. Aplikasi dapat berjalan 100% offline untuk pengelolaan lokal. Koneksi internet hanya dibutuhkan saat pertama kali memuat Firebase SDK dan mengaktifkan sinkronisasi multi-user.
3. **Membuka Aplikasi**: Cukup klik dua kali (double-click) file `index.html` pada komputer/laptop Anda.

---

## BAB 3: PUSAT MANAJEMEN 6 KELAS SMK MUHAMMADIYAH

### 3.1 Struktur 6 Kelas Resmi
Sistem mendukung 6 rombongan belajar:
- **Kelas X A** (Tingkat X, Fase E)
- **Kelas X B** (Tingkat X, Fase E)
- **Kelas XI A** (Tingkat XI, Fase F)
- **Kelas XI B** (Tingkat XI, Fase F)
- **Kelas XII A** (Tingkat XII, Fase F)
- **Kelas XII B** (Tingkat XII, Fase F)

### 3.2 Berpindah Antar Kelas
Gunakan dropdown **Pilih Kelas** pada bilah navigasi atas. Saat kelas berganti:
- Judul Buku Induk di Sheet 2 seketika berubah.
- Nama wali kelas dan NBM di header serta tanda tangan rapor berganti otomatis.
- Data siswa dan nilai yang tampil di layar sepenuhnya beralih ke kelas tersebut.

### 3.3 Mengatur Data Kelas & Wali Kelas
1. Klik tombol **Kelola 6 Kelas** di bar atas atau buka **Sheet 7: Pengaturan**.
2. Pada tabel Daftar Wali Kelas, ketikkan nama Wali Kelas dan NBM masing-masing kelas.
3. Klik **Simpan Semua Wali Kelas**.

---

## BAB 5: MANAJEMEN DATABASE SISWA BUKU INDUK (SHEET 2)

### 5.1 Memasukkan Data Siswa Baru
Pilih kelas target di bar atas, lalu masuk ke **Sheet 2: Database Siswa & Buku Induk**:
- **Impor Siswa Massal dari Excel**: Klik tombol **Impor Siswa Massal**, unduh template kosong, isi di Excel, lalu drag-and-drop file tersebut ke jendela impor.
- **Input Manual**: Klik tombol **+ Tambah Siswa Baru**, isi formulir, lalu simpan.
- **Hapus Siswa**: Klik ikon tong sampah merah pada baris siswa yang bersangkutan.

---

## BAB 7: PUSAT NILAI GURU MAPEL, TEMPLATE BERBASIS KELAS & SMART AUTO-DETECT

Fitur ini dirancang khusus untuk mempermudah distribusi nilai dari guru pengampu mata pelajaran ke dalam sistem e-Rapor sekolah:

### 7.1 Pemilih Kelas Sasaran & Template Dinamis
1. Klik tombol **Nilai Guru Mapel** di bar atas.
2. Pada banner atas modal, pilih **Kelas Sasaran** (misalnya `Kelas XI A`) dan **Mata Pelajaran** (misalnya `Matematika`).
3. Pada Tab **1. Unduh Template File Mapel**, klik tombol **Unduh Template Excel 1 Sheet (.xls) untuk Kelas Terpilih**.
4. **Keunggulan**: File blanko yang diunduh **otomatis memuat seluruh daftar siswa (No, NIS, Nama)** dari kelas terpilih tersebut! Guru tidak perlu mengetik ulang nama siswa.
5. **Rumus Aktif 1 Sheet**: Guru cukup mengisi nilai pada kolom **Angka (0-100)**. Kolom Konversi (4.00), Predikat, dan Deskripsi Capaian Pembelajaran langsung terhitung dan terisi seketika.

### 7.2 Unduh Paket 14 Mapel Sekaligus (.xls)
Klik tombol **📦 Unduh Seluruh 14 Template Mapel Kelas Ini**. Sistem akan secara otomatis mengunduh seluruh 14 file blanko nilai mata pelajaran untuk kelas tersebut secara berurutan, siap dibagikan kepada seluruh guru pengampu.

### 7.3 Smart Auto-Detection Saat Impor File Nilai
Ketika guru mata pelajaran mengembalikan file Excel nilai:
1. Masuk ke Tab **2. Impor Nilai dari File (Excel / CSV)**.
2. Tarik (*drag-and-drop*) file Excel dari guru ke kotak drop-zone.
3. **Deteksi Cerdas**: Sistem langsung memindai NIS siswa dan teks kelas di file:
   - Mencocokkan daftar siswa dengan database 6 kelas yang ada.
   - Menampilkan banner hijau: `🎯 KELAS TERDETEKSI OTOMATIS: Kelas XI A (28 Siswa Cocok)`.
   - Menyesuaikan target kelas impor secara otomatis ke `Kelas XI A`.
4. Klik **Simpan & Terapkan Nilai Mapel**. Nilai langsung tersimpan ke database kelas tersebut secara otomatis, bahkan jika Anda saat itu sedang membuka kelas X A di halaman utama!

---

## BAB 13: SINKRONISASI MULTI-USER REALTIME CLOUD DENGAN GOOGLE FIREBASE

Untuk memungkinkan banyak pengguna (seluruh guru mapel dan 6 wali kelas) bekerja bersamaan dari laptop masing-masing tanpa harus saling bertukar file:

### 13.1 Konsep Multi-User Realtime
Aplikasi e-Rapor dapat dihubungkan ke **Google Cloud Firestore (Firebase)** secara gratis:
- Data 6 kelas disimpan dalam dokumen terpisah (`students_X_A`, `students_X_B`, `students_XI_A`, `students_XI_B`, `students_XII_A`, `students_XII_B`).
- Ketika Wali Kelas XI A mengubah data siswa, hanya dokumen `students_XI_A` yang diperbarui di cloud.
- Pengguna lain yang sedang membuka Kelas XI A akan langsung melihat pembaruan data secara live (*realtime snapshot*).
- Titik indikator cloud pada header atas akan berkedip hijau menandakan sinkronisasi berhasil.

### 13.2 Panduan 3 Langkah Menyiapkan Firebase Gratis
1. Buka **[console.firebase.google.com](https://console.firebase.google.com/)** dengan akun Google sekolah &rarr; Klik **Add project** &rarr; Beri nama (misal: `smk-muh-erapor`).
2. Masuk ke menu **Build &rarr; Firestore Database** &rarr; Klik **Create database** &rarr; Pilih mode **Start in test mode** (agar langsung dapat membaca dan menulis tanpa konfigurasi otentikasi yang rumit).
3. Klik ikon **Project Settings (Gerigi)** &rarr; Di bagian *Your apps*, klik ikon Web (`</>`) &rarr; Salin bagian objek `firebaseConfig` (yang berisi `apiKey`, `projectId`, dsb.).

### 13.3 Menghubungkan Aplikasi ke Cloud
1. Klik pill **Cloud: Offline** di header atas aplikasi atau buka **Sheet 7: Pengaturan** &rarr; Card Firebase.
2. Tempel cuplikan konfigurasi Firebase ke kotak teks.
3. Klik tombol **Simpan & Hubungkan ke Cloud**.
4. Status akan berubah menjadi **🟢 Terhubung Cloud (Multi-User Realtime Aktif)**.
5. Klik **Unggah Semua Data Lokal ke Cloud** untuk mengirimkan data awal 6 kelas dan pengaturan sekolah ke server Firebase.
6. Komputer lain cukup membuka file `index.html`, memasukkan konfigurasi Firebase yang sama, lalu klik **Tarik Semua Data dari Cloud ke Komputer Ini**.

---

## BAB 14: PENCADANGAN LENGKAP 1 SEKOLAH (BACKUP & RESTORE 6 KELAS)

- **Backup Mandiri**: Klik badge semester di header atau tombol **Cadangkan Data (.json)** di Sheet 7. File backup `.json` secara otomatis memaketkan **SELURUH 6 KELAS** dalam 1 file tunggal!
- **Restore Data**: Buka modal Kelola Semester, pilih file `.json` cadangan, dan seluruh data 6 kelas seketika pulih secara utuh.

---

## BAB 15: TANYA JAWAB & PEMECAHAN MASALAH (FAQ)

**T1: Apakah file index.html ini bisa dikerjakan multi-user bersamaan oleh banyak guru?**  
*Jawab*: Ya! Dengan mengaktifkan fitur **Google Firebase Cloud** (BAB 13), seluruh guru dan wali kelas dapat membuka file `index.html` dari laptop masing-masing dan bekerja secara realtime bersamaan. Setiap perubahan nilai tersinkronisasi otomatis dalam hitungan detik.

**T2: Bagaimana jika sekolah sedang tidak ada koneksi internet?**  
*Jawab*: Aplikasi tetap 100% berfungsi normal secara offline menggunakan penyimpanan *LocalStorage* di laptop Anda. Saat internet kembali aktif, Anda dapat menghubungkan ke Firebase dan mengunggah data terbaru.

**T3: Apakah template guru mapel otomatis memuat siswa kelas yang bersangkutan?**  
*Jawab*: Ya! Di modal *Nilai Guru Mapel*, cukup pilih kelas target (misal: Kelas XI A), lalu klik unduh template. File Excel (.xls) yang diunduh otomatis memuat nomor urut, NIS, dan nama lengkap seluruh siswa kelas tersebut.

**T4: Bagaimana jika guru salah mengirimkan file nilai kelas XI A saat operator sedang membuka kelas X A?**  
*Jawab*: Fitur **Smart Auto-Detection** akan mengenali file tersebut milik Kelas XI A (dari kecocokan NIS siswa), menampilkan banner konfirmasi hijau, dan otomatis mengalihkan penyimpanan nilai ke database Kelas XI A tanpa merusak data kelas X A!

---

*Hak Cipta © 2026 SMK Muhammadiyah Denpasar. Seluruh hak cipta dilindungi undang-undang.*
