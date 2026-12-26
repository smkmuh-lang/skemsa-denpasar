# Changelog — SKeMSA Aplikasi Terpadu
**SMK Muhammadiyah Denpasar**

Catatan seluruh pembaruan fitur, perbaikan bug, dan versi stabil (*Golden Version*) ekosistem SKeMSA.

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
