# Changelog — SKeMSA Aplikasi Terpadu
**SMK Muhammadiyah Denpasar**

Catatan seluruh pembaruan fitur, perbaikan bug, dan versi stabil (*Golden Version*) ekosistem SKeMSA.

---

## [v1.7] — 2026-12-27
### Aplikasi Baru: SIM Humas & Hubin (`humas-app`), Auto-Sync Cloud Anti-Timpa & Penataan Standar Pengelolaan SMK
- **Auto-Sync Supabase Anti-Timpa (15+ Guru Bersamaan):**
  - **Buku Guru (`buku-guru-app`):** Mengaktifkan **Auto-Pull saat buka** dan **Auto-Push otomatis (jeda 2,5 detik)** ke kunci Cloud terpisah per akun guru (`smkm_buku_guru_user_<username>`), lengkap dengan indikator status `Auto-Cloud HH:MM` di bar atas dan antrean otomatis saat offline.
  - **Portal SKeMSA & SIM Kesiswaan:** Mengagregasi seluruh kunci guru (`smkm_buku_guru_user_*` + kunci umum) pada dashboard **Top 10 Siswa Sering Alpha** & **Detail Bolos**, serta Auto-Pull data guru & humas di latar belakang saat Portal dibuka.
  - **`skemsa-cloud-sync.js`:** Menambahkan modul **SIM Humas (`smkm_humas_`)** ke `SYNC_MODULES` dan fungsi `pullPrefixFromCloud(prefix)`.
  - **Verifikasi LKPD Siswa (`media-ajar-interaktif`):** Dipastikan sudah memakai tabel relasional khusus `media_ajar_lkpd_submissions` (1 baris unik per siswa) sehingga 100% aman dari timpa saat siswa mengerjakan serentak.
- **Kas & Kegiatan Operasional (`operasional-app`), Koperasi Sekolah (`koperasi-app`), & Panitia Kegiatan Sekolah (`kegiatan-sekolah-app`):**
  - **Kas Operasional (Bendahara Operasional):** Tarik otomatis 10% (editable) laba bersih seragam, terima setoran otomatis dari kegiatan sekolah, pengeluaran editable, cetak A4 & Excel.
  - **Koperasi Sekolah:** Unit Anggota & Simpanan (Pokok/Wajib/Sukarela), Unit Pinjaman & Angsuran, Unit Barang/Toko Sekolah (potong stok & laba otomatis), serta Setoran Otomatis kegiatan.
  - **Panitia Kegiatan Sekolah (UAS/UKK/Lomba):** Susunan panitia guru & honor, belanja kegiatan, serta sinkronisasi **setoran % otomatis ke Kas Operasional & Koperasi Sekolah** yang otomatis berubah tiap kali persentase/nominal diedit.
- **Upgrade Resume Rapat Standar Perusahaan (`resume-rapat-app`):** Menambahkan **Kaur Humas**, **Komite Sekolah**, **BK & Konseling**, dan **Perpustakaan** ke Master Bidang & tombol pilih cepat 4 Kaur + 3 Kaprodi, tautan cepat 4 Kaur di sidebar, serta **Studio Rekam Suara Rapat** (*Live Speech-to-Text Bahasa Indonesia*, arsip file audio `.webm`, pemformat otomatis **Draft MoM 3 Bagian Standar Perusahaan** dengan dukungan opsional Gemini AI, & tombol 1-klik *Salin ke Notulen*).
- **SIM Kaprodi & RAB Dana Praktik (`kaprodi-app`):** Aplikasi khusus 3 Kaprodi (**DKV, Kuliner, Perhotelan**) dengan hak akses terkunci per akun (`kaprodi_dkv`, `kaprodi_kul`, `kaprodi_htl`), tarik otomatis jumlah siswa aktif per prodi dari SIM Kesiswaan untuk pagu dana praktik tahun ajaran baru, rincian RAB & realisasi, ACC Kepala Sekolah/Bendahara, cetak RAB & LPJ A4, ekspor Excel, & auto-sync Supabase.
- **SIM Komite Sekolah (`komite-app`):** Sesuai **Permendikbud No. 75 Tahun 2016** dengan **Layar Login Mandiri** & manajemen user untuk pengurus dari luar sekolah (3 peran: *Pengurus Inti*, *Kepala Sekolah/Pengawas*, dan *Anggota/Orang Tua Read-Only*), pencatatan Sumbangan Sukarela & Bantuan (bukan pungutan), Rekening Bersama (*Joint Account*), RAB 4 Pos Resmi Permendikbud, cetak Tanda Terima & LPJ A4, serta auto-sync Supabase.
- **Pembersihan Data Dummy SIM-TU (`sim-tu-muhammadiyah`):** Menghapus seluruh data dummy (surat masuk/keluar palsu, pengumuman & layanan palsu, nama pejabat dummy *Drs. H. Ahmad Dahlan*, alamat Jogja), mengganti identitas bawaan ke **SMK Muhammadiyah Denpasar (NPSN 69987343)** + logo asli `../kesiswaan-app/logo-smk.png`, serta menambahkan pembersihan otomatis data dummy lama dari `localStorage`.
- **Template Absensi Kegiatan & Fee Piket SPMB (`absensi-kegiatan-app`):** Dipindahkan ke kelompok **SPMB & Keuangan** di Portal SKeMSA, dan ditambahkan tautan langsung **Absensi Kegiatan Siswa** (`#siswa`) dari sidebar **SIM Kesiswaan**.
- **Desain Ulang Portal SKeMSA Minimalis & Mobile-First (`index.html`):** Mengelompokkan ulang seluruh aplikasi ke dalam 5 kategori tegas sesuai struktur SMK (**4 Kaur Struktural SMK**, **Aplikasi Tugas Guru & Pembelajaran**, **SPMB & Keuangan**, **TU, Perpustakaan & Tools Pendukung**, serta **Panduan**), mengubah grid kartu menjadi **2 kolom kompak di HP**, filter kategori 1 baris geser horizontal, serta panel **Top 10 Siswa Sering Alpha** model lipat (*collapsible*) agar daftar aplikasi langsung tampil tanpa scroll panjang.
- **E-Rapor SMK (`e-rapor-smk`):** Menghapus badge lama `Cloud: Offline` (Firebase) yang membingungkan, mendaftarkan awalan data `smk_muh_` ke `skemsa-cloud-sync.js` (modul `erapor`) agar otomatis tersinkron ke Supabase saat Simpan & Buka, menyederhanakan 12 tombol toolbar menjadi 4 tombol utama + dropdown **Alat & Lainnya ▾**, merapikan 8 tab Sheet menjadi 1 baris ringkas, serta menambahkan tautan cepat ke Portal SKeMSA, Kaur Kurikulum, dan Buku Guru.
- **SIM Kaur Kurikulum & Jadwal Pelajaran 1 Semester (`kurikulum-app`):** Menambahkan aplikasi baru untuk Kaur Kurikulum mencakup Setting Hari Aktif editable (default **Senin–Sabtu**), Setting Jam Pelajaran editable (default **07:00–14:00** + tombol **+ Tambah Jam Ekstra**), Pembagian Tugas Mengajar (SK & Beban JP, dropdown mapel standar E-Rapor), Matriks Jadwal 1 Semester Anti-Bentrok (deteksi otomatis bentrok guru & ruang lab), Cetak Jadwal (Induk / Per Kelas / Per Guru), tombol **Kirim Jadwal ke Buku Guru**, Kalender Pendidikan & Pekan Efektif, serta Monitoring Kesiapan 10 Dokumen Akreditasi seluruh guru.
- **SIM Humas & Hubin (`humas-app`):** Menambahkan aplikasi baru khusus Kaur Humas & Hubungan Industri dengan sidebar kiri minimalis, mencakup: **Mitra DUDIKA & MoU** (peringatan kedaluwarsa & upload scan MoU), **PKL & Monitoring** (tarik siswa dari SIM Kesiswaan & cetak Surat Pengantar PKL), **Link & Match Akreditasi** (Guru Tamu, Magang Guru, Sinkronisasi Kurikulum), **BKK & Tracer Study Alumni (BMW)**, serta **Buku Tamu, Publikasi & Cetak Laporan Tahunan Humas (A4)**.
- **Penataan Standar SMK pada SIM Kesiswaan (`kesiswaan-app`):** Memindahkan pusat kerja menu **BKK & Tracer Alumni** ke **SIM Humas & Hubin** (dengan kunci `localStorage` bersama `kesiswaan_tracer_alumni` agar data lama tetap utuh). SIM Kesiswaan kini fokus pada siswa aktif, Merit System, BK, Ekskul, dan kelulusan Kelas XII ke Alumni, disertai tautan pintas langsung ke `humas-app/index.html#bkk`.
- **Integrasi Portal & Backup:** Menambahkan kartu **SIM Humas & Hubin** di Portal SKeMSA (`index.html`), ringkasan KPI **Humas (DUDIKA/PKL/MoU & BMW Alumni)** di Hero Portal, serta panel **Top 10 Siswa Sering Alpha (Absensi Buku Guru)** di **Portal SKeMSA** dan **Dashboard SIM Kesiswaan** lengkap dengan tombol **Detail Bolos** (menampilkan Hari/Tanggal, Mapel/Guru, deteksi pola *Bolos Jam Mapel* vs *Alpha Penuh*, dan input **Keterangan/Alasan Bolos** tersinkron 2 arah dengan Absensi Buku Guru), serta memperbarui `BACKUP_PROGRAM_SKEMSA.bat` dan `DOKUMENTASI_SKEMSA.md`.

---

## [v1.6] — 2026-12-23
### Portal Utama, Dokumentasi & Backup
- **Portal SKeMSA (`index.html`):** Menambahkan tombol **Backup Semua Data (1 File JSON)**, **Restore Data**, dan modal **Dokumentasi & Backup** langsung di navigasi atas, lengkap dengan indikator waktu backup terakhir di footer.
- **Skrip 1-Klik (`BACKUP_PROGRAM_SKEMSA.bat`):** Pembuat arsip ZIP otomatis seluruh folder modul aktif SKeMSA ke folder `Backups/` dengan penamaan bertanggal.
- **Dokumentasi (`DOKUMENTASI_SKEMSA.md` & `CHANGELOG.md`):** Pembuatan dokumentasi terpusat peta aplikasi, kunci `localStorage`, SOP backup offline, dan daftar standar dokumen akreditasi guru.

### Buku Guru SKeMSA (`buku-guru-app`)
- Menambahkan aplikasi baru **Buku Guru: Absensi & Nilai** dengan sidebar kiri minimalis.
- **Absensi 1-Klik** (Hadir/Sakit/Izin/Alpa), jurnal materi harian, dan peringatan siswa alpa ≥ 3x.
- **Buku Nilai & Konversi Otomatis** (Latihan, Praktik, Ulangan, UTS, UAS + preset bobot Produktif/Umum & KKTP).
- **Mode Hybrid Offline/Manual:** Cetak lembar absensi & nilai A4 untuk guru tanpa laptop + Ekspor/Impor Excel (`.xlsx`).
- **Sinkronisasi 6 Kelas dari SIM Kesiswaan:** Menambahkan pemilih cepat **Kelas** (`XA`, `XB`, `XIA`, `XIB`, `XIIA`, `XIIB`, `Semua Kelas`), filter **Prodi** (`DKV`, `KUL`, `HTL`), tombol **Pilih Siswa Mapel (Manual)**, dan panel **Rekap 6 Kelas (98 Siswa Aktif)**.
- **Perangkat Ajar & Standar Akreditasi SMK (BAN-PDM):** Menambahkan menu khusus **Perangkat & Akreditasi** berisi isian **CP, TP/ATP, Prota/Promes, Modul Ajar/Jobsheet**, checklist & upload 10 dokumen wajib akreditasi dengan indikator progres, analisis remedial/pengayaan otomatis dari Buku Nilai, catatan refleksi & supervisi Kepala Sekolah, serta **Cetak Bundel Akreditasi (A4)** 1-klik.

---

## [v1.5] — 2026-12-23
### Portal & Standardisasi Tampilan Sidebar Kiri
- Membuat **Portal SKeMSA Aplikasi Terpadu (`index.html`)** dengan ringkasan live SPMB, SPP, Kesiswaan, dan Stok Seragam serta pengatur Tahun Ajaran global.
- Menyeragamkan navigasi sidebar kiri minimalis pada **SIM-TU (`sim-tu-muhammadiyah`)**, **Resume Rapat (`resume-rapat-app`)**, dan **Sarpras (`sarpras-app`)**, serta memperbaiki bug sintaks template literal pada `sarpras-app`.

### SIM Kesiswaan (`kesiswaan-app`)
- Menyeragamkan sidebar kiri minimalis.
- Menambahkan pengaturan editable ambang batas **Pengawasan, SP1, SP2, SP3**, status manual per siswa, serta modal **Catatan Khusus BK & Upload File**.
- Menambahkan pilihan & teks editable untuk status **Naik Semester / Bintang Kelas**.
- Memperbarui katalog poin ke **35 item Standar Nasional (Permendikbudristek PPKSP)** (`T01`–`T20`, `P01`–`P15`) dengan migrasi otomatis dan kalkulasi ulang poin siswa.
- Menambahkan fitur **Edit** pada Log Riwayat Kejadian (selain Hapus).

---

## [v1.4] — 2026-12-23
### SPMB, SPP Bulanan & Sistem Seragam
- **SPMB (`excel-to-web-app`):** Memisahkan menu **Kas & Pengeluaran SPMB**, memusatkan menu **Pengaturan** & **Tahun Ajaran Global**, membersihkan duplikasi tombol, membuat jenis lomba ASEC editable, memperbaiki rumus Hutang HPP & target UPG 100% Lunas, serta menambahkan **Tutup Buku & BAST SPMB (`tutup-buku-spmb.html`)**.
- **SPP Bulanan (`spp-app`):** Membuat aplikasi pembayaran SPP 12 bulan (Juli–Juni) terintegrasi dengan sisa piutang SPMB.
- **Sistem Seragam (`sistem-seragam`):** Merapikan sidebar kiri, ukuran fitting `13–17` & `S–3XL`, dan sinkronisasi Tahun Ajaran global.
- **Golden Backup:** Membuat arsip stabil awal `BACKUP_PROGRAM_SMKM_GOLDEN_2026-12-23.zip`.
