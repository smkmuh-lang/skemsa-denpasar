# Sistem E-Rapor & Buku Induk Siswa Kurikulum Merdeka
## SMK Muhammadiyah Denpasar - Kelas X B (Fase E)
**Tahun Pelajaran 2025/2026 | Semester 2 (Genap)**

Aplikasi web modern, responsif, offline-ready, dan siap cetak untuk manajemen rapor, nilai leger, rekapitulasi, dan buku induk siswa yang disesuaikan dengan format Kurikulum Merdeka SMK Muhammadiyah Denpasar.

---

### Fitur Utama & Struktur Sheet

1. **Sheet 1: Cover Rapor Resmi**
   - Sampul resmi Rapor Siswa SMK Muhammadiyah Denpasar berstandar Majelis Dikdasmen PDM Kota Denpasar.
   - Dilengkapi lambang resmi perisai biru-emas SMK Muhammadiyah Denpasar.
   - Bingkai ornamental klasik khusus untuk cetak halaman sampul A4.
   - Pilihan siswa aktif dinamis (otomatis berganti identitas saat memilih siswa).

2. **Sheet 2: Data Induk & Biodata Siswa**
   - Tabel lengkap buku induk memuat 16 siswa awal beserta biodata (NIS, NISN, TTL, JK, Agama, Program Keahlian, Alamat, Orang Tua, No. HP).
   - Fitur pencarian instan (*live search* berdasarkan Nama, NIS, atau NISN).
   - Tombol **Tambah Siswa Baru**, **Edit Biodata**, **Hapus Siswa**, dan pintasan langsung ke **Cover**.

3. **Sheet 3: Leger Nilai & Rekapitulasi Kelas**
   - Rekap nilai seluruh mata pelajaran (Kelompok Umum & Kejuruan).
   - **Semua nama mata pelajaran dapat diedit** melalui tombol **Edit Nama Mapel**.
   - **Semua nama ekstrakurikuler dapat diedit** melalui tombol **Edit Nama Ekstra**.
   - Menampilkan **4 Ekstrakurikuler** (Hizbul Wathan, Tapak Suci, English Club/Tahfidz, dan **1 Ekstra Kosong** yang dapat diisi kegiatan baru).
   - Total Nilai, Rata-rata Nilai Akhir, dan Peringkat / Ranking Kelas.
   - Presensi / Ketidakhadiran (Sakit, Izin, Alpa) dan statistik bawah (Total Nilai, Max, Min, Rata-rata Kelas).
   - Tombol **Edit Nilai** cepat per siswa dan tombol ekspor langsung ke **Microsoft Excel (.xls)**.

4. **Sheet 4: Laporan Hasil Belajar (Rapor Akademik)**
   - Format resmi Laporan Hasil Belajar Kurikulum Merdeka Fase E.
   - **Nama semua mata pelajaran dapat diedit** dan otomatis sinkron dengan Sheet 3 dan Sheet 5.
   - Pengelompokan A (Kelompok Umum) dan B (Kelompok Kejuruan) dengan tombol edit nama per baris.
   - Nilai Akhir dan Uraian Capaian Kompetensi individual siswa aktif.
   - Titimangsa cetak resmi: "Denpasar, 13 Juni 2026" beserta kolom TTD Orang Tua, Wali Kelas (Ronny Irvano, S.Kom), dan Kepala Sekolah (D.M. Edy Suprayitno, S.Pd., Gr.).

5. **Sheet 5: Ekstrakurikuler, Karakter & Kenaikan Kelas**
   - Laporan Pengembangan Diri memuat **4 Kegiatan Ekstrakurikuler** (termasuk 1 slot ekstra kosong untuk kegiatan pilihan baru).
   - **Nama semua kegiatan ekstrakurikuler dapat diedit secara global maupun per siswa**.
   - Data Praktik Kerja Lapangan / Mitra DU/DI.
   - Catatan Presensi / Absensi (Sakit, Izin, Tanpa Keterangan).
   - Status Kenaikan Kelas: **"Dinyatakan Naik Ke kelas XI"**.
   - Catatan & Motivasi personal dari Wali Kelas.

6. **Sheet 6: Rapor Projek Penguatan Profil Pelajar Pancasila (P5)**
   - **Projek 2**: Gaya Hidup Berkelanjutan (Pengurangan Sampah Plastik dalam Pembuatan Makanan).
   - **Projek 3**: Kearifan Lokal (Eksplorasi Jajanan Tradisional Sehat Khas Bali).
   - Rubrik Capaian Dimensi Profil (Beriman, Mandiri, Kreatif, Bernalar Kritis, Berkebinekaan Global).

7. **Sheet 7: Pengaturan Sekolah & Ganti Logo**
   - **Manajemen Logo Sekolah**: Fitur interaktif untuk mengganti logo sekolah dengan file gambar terbaru (PNG transparan, JPG, SVG, WebP) langsung dari komputer/laptop Anda.
   - Logo otomatis terpasang dan diperbarui di Header aplikasi, Sheet 1: Cover Rapor, Sheet 4: Rapor Nilai, Sheet 5: Pengembangan Diri, dan Sheet 6: Rapor P5.
   - Tombol **Kembalikan ke Logo Bawaan** jika ingin me-reset logo.
   - Formulir dinamis untuk mengubah identitas sekolah, nama Kepala Sekolah, nama Wali Kelas, NBM, tanggal bagi rapor, alamat, dll.

---

### Pusat Nilai Guru Mata Pelajaran, Template Rumus Dump & Impor Otomatis

Fitur khusus agar setiap guru pengampu mata pelajaran dapat menginput dan mengumpulkan nilainya secara mandiri tanpa harus meminta wali kelas mengetik ulang satu per satu. Sistem kini telah mengadopsi struktur rumus resmi dari file dump nilai sekolah secara otomatis:

1. **Rumus Perhitungan Otomatis Sesuai File Dump Nilai**:
   - **Konversi Skala 4.00**: `= Angka / 100 * 4`
   - **Predikat Otomatis**: Rumus IF berjenjang:
     `A` (>=96), `A-` (91-95), `B+` (86-90), `B` (81-85), `B-` (75-80), `C+` (70-74), `C` (65-69), `C-` (60-64), `D+` (55-59), `D` (<55).
   - **Deskripsi Capaian Rapor Otomatis**: Rumus VLOOKUP ke tabel deskripsi capaian pembelajaran resmi untuk seluruh 14 mata pelajaran (A/A-: *Sangat mampu*, B+: *Mampu*, B: *Cukup mampu*, B-/C+: *Kurang mampu*, C/D: *Sangat kurang mampu*).

2. **Template File Siap Bagikan (Excel Asli .xlsx & .xls)**:
   - Template telah dibuat untuk seluruh 14 mata pelajaran dan tersimpan di folder:
     `template-guru-mapel/`
   - Format: Excel Modern OpenXML (`.xlsx`), SpreadsheetML (`.xls`), dan Master Blanko Semua Mapel.
   - Dilengkapi file panduan ringkas siap kirim ke WhatsApp guru: **`PETUNJUK_PENGISIAN_GURU_MAPEL.txt`**.
   - Guru **hanya perlu mengisi nilai angka (0-100)** di Sheet 1; Konversi, Predikat, dan Deskripsi Capaian di Sheet 2 langsung terhitung otomatis tanpa perlu diketik manual!

3. **Impor Nilai dari File (Excel .xlsx / .xls / CSV) & Salin-Tempel Cepat**:
   - **Upload File Asli (.xlsx)**: Browser otomatis membedah struktur file Excel OpenXML dan mengekstrak nilai serta narasi capaian secara instan tanpa server backend!
   - **Salin-Tempel (Copy-Paste) Teks**: Cukup blok baris siswa dari file Excel dump / spreadsheet lalu paste ke kotak teks aplikasi, lalu klik *Proses Teks Tempel*.
   - **Smart Student Matcher**: Otomatis mengenali siswa meskipun ada variasi nama (misal: *Abdullah Muhaemin* &rarr; *Abdullah Muhaimin*, *Panca Surya* &rarr; *Panca Surya Ramadhani*).
   - **Pratinjau Live**: Menampilkan perbandingan nilai lama vs baru, konversi skala 4.00, predikat, dan uraian capaian sebelum disimpan ke database.

4. **Input Nilai Langsung (Grid Cepat 1 Mapel dengan Live Formula)**:
   - Ketik angka nilai pada tabel, seketika kolom Konversi, Predikat, dan Uraian Capaian Rapor terisi secara real-time.
   - Navigasi cepat dengan menekan tombol **Enter** atau panah bawah untuk berpindah ke siswa berikutnya.

---

### Manajemen Semester, Backup Data & Ekspor yang Bisa Diedit

- **Pusat Kelola Semester & Backup**: Tombol cepat di header untuk mengatur Semester aktif (Ganjil/Genap), Tahun Pelajaran (2025/2026, dst.), serta tanggal rapor.
- **Cadangkan Data Terpisah Tiap Semester (.json)**:
  - Setiap semester dapat dibackup menjadi file terpisah dengan nama spesifik, misalnya:
    `BACKUP_RAPOR_SMK_MUHAMMADIYAH_KELAS_X_B_SEMESTER_2_GENAP_2025-2026.json`.
  - Guru dapat memberikan nama kustom sebelum mengunduh.
- **Buka / Pulihkan File Backup Semester**:
  - Guru dapat membuka kembali file semester lampau (misal: Semester Ganjil) kapan saja untuk melihat, mengedit, atau mencetak ulang tanpa khawatir data tertimpa.
- **Ekspor ke File Excel Spreadsheet (.xls) yang Bisa Diedit**:
  - **Ekspor Leger Nilai ke Excel (.xls)**: Menghasilkan spreadsheet lengkap dengan tabel bergaris, warna kop resmi, nilai 11 mapel, ranking, 4 ekstrakurikuler, dan absensi yang dapat diedit langsung di Microsoft Excel, WPS Office, atau Google Sheets.
  - **Ekspor Buku Induk ke Excel (.xls)**: Menghasilkan spreadsheet database seluruh siswa.
- **Mulai Semester Baru**:
  - Fitur pintar untuk menduplikasi daftar siswa dan pengaturan mapel ke semester baru dengan mengosongkan nilai/kehadiran, didahului dengan backup otomatis semester saat ini.

---

### Simpan ke File PDF Terpisah (Nama File Otomatis)

Saat mencetak atau memilih **"Save as PDF" (Simpan sebagai PDF)** di browser (Chrome / Edge / Firefox), sistem secara otomatis mengatur judul dokumen sesuai jenis rapor, semester, dan nama siswa:
- **Rapor Nilai Siswa**: `RAPOR_NILAI_KELAS_XB_GENAP_2025-2026_[NAMA_SISWA]_[NIS].pdf`
- **Rapor Pengembangan Diri / Ekskul**: `RAPOR_EKSKUL_KELAS_XB_GENAP_2025-2026_[NAMA_SISWA]_[NIS].pdf`
- **Cover Rapor Siswa**: `COVER_RAPOR_KELAS_XB_GENAP_2025-2026_[NAMA_SISWA]_[NIS].pdf`
- **1 Paket Lengkap Siswa**: `RAPOR_LENGKAP_KELAS_XB_GENAP_2025-2026_[NAMA_SISWA]_[NIS].pdf`
- **Leger Nilai Satu Kelas**: `LEGER_NILAI_KELAS_XB_GENAP_2025-2026.pdf`
- **Buku Induk Kelas**: `BUKU_INDUK_SISWA_KELAS_XB_2025-2026.pdf`

---

### Tampilan Bersih Bebas Mojibake (SVG Icons Murni)

Seluruh ikon antarmuka (tombol, badge, header, dan notifikasi) menggunakan vektor SVG standar (ASCII murni), memastikan tampilan 100% tajam, profesional, dan bebas dari karakter aneh atau mojibake (`ðŸ...`) di semua browser dan sistem operasi Windows.

---

### Cara Menjalankan

1. Cukup buka file **`index.html`** dengan cara klik ganda (*double click*) di File Explorer komputer Anda menggunakan browser apa pun (Google Chrome, Microsoft Edge, Mozilla Firefox).
2. Tidak memerlukan koneksi internet aktif atau instalasi web server (100% offline-ready).
