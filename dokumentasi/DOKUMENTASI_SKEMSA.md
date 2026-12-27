# Dokumentasi SKeMSA Aplikasi Terpadu
**SMK Muhammadiyah Denpasar — NPSN: 69987343 — Terakreditasi A**

Dokumen ini merupakan panduan ringkas seluruh modul aplikasi lokal/offline SKeMSA, peta penyimpanan data (`localStorage`), serta prosedur backup harian dan tahunan.

---

## 1. Peta Modul Aplikasi Utama

Buka halaman utama melalui `index.html` (**Portal SKeMSA Aplikasi Terpadu**).

| No | Aplikasi | Lokasi File Utama | Operator Utama | Kunci Data (`localStorage`) |
|---|---|---|---|---|
| 1 | **Portal SKeMSA** | `index.html` | Kepala Sekolah / Admin | `smkm_global_tahun_ajaran`, `smkm_last_global_backup` |
| 2 | **SPMB Utama & Keuangan** | `excel-to-web-app/index.html` | Pendaftaran, Bendahara, Perlengkapan | `smkm_spmb_students_data`, `smkm_spmb_ledger_data`, `smkm_spmb_expenses_data`, `smkm_spmb_settings` |
| 3 | **Tutup Buku & BAST SPMB** | `excel-to-web-app/tutup-buku-spmb.html` | Bendahara SPMB & Kepala Sekolah | Terhubung dengan data SPMB & SPP |
| 4 | **RAB Kegiatan SPMB** | `excel-to-web-app/kegiatan-spmb.html` | Panitia SPMB / Bendahara | Terhubung dengan kas SPMB |
| 5 | **SPP Bulanan & Piutang** | `spp-app/index.html` | Bendahara Sekolah / Kasir SPP | `smkm_spp_app_state_v1` |
| 6 | **Logistik & Sistem Seragam** | `sistem-seragam/index.html` | Bagian Perlengkapan / Koperasi | `smkm_seragam_state_v1` |
| 7 | **SIM Kesiswaan & Merit System** | `kesiswaan-app/index.html` | Kaur Kesiswaan, Guru BK, Wali Kelas | `kesiswaan_master_students`, `kesiswaan_merit_logs`, `kesiswaan_bk_notes` |
| 8 | **Buku Guru: Absensi & Nilai** | `buku-guru-app/index.html` | Seluruh Guru Mata Pelajaran | `smkm_buku_guru_state_v1` (menarik siswa dari SIM Kesiswaan) |
| 9 | **SIM Humas & Hubin (BKK/PKL)** | `humas-app/index.html` | Kaur Humas, Hubin & BKK | `smkm_humas_state_v1`, `kesiswaan_tracer_alumni` (sinkron Alumni & Siswa Kesiswaan) |
| 10 | **SIM Kaur Kurikulum & Jadwal** | `kurikulum-app/index.html` | Kaur Kurikulum | `smkm_kurikulum_state_v1` (menyalurkan jadwal ke Buku Guru & memantau akreditasi guru) |
| 11 | **SIM Tata Usaha (SIM-TU)** | `sim-tu-muhammadiyah/index.html` | Kepala TU & Staf TU | Penyimpanan lokal SIM-TU |
| 10 | **Resume & Notulen Rapat** | `resume-rapat-app/index.html` | Sekretaris / Notulis Rapat | Penyimpanan lokal Rapat |
| 11 | **Sarana & Prasarana (Sarpras)** | `sarpras-app/index.html` | Kaur Sarpras | Penyimpanan lokal Sarpras |
| 12 | **Modul Akademik Pendukung** | `e-rapor-smk/`, `guru-ajar-smk-muhammadiyah/`, `penilaian-ai-app/`, `sertifikat-juara-smk/` | Guru & Kurikulum | Penyimpanan lokal masing-masing modul |

---

## 2. Alur Sinkronisasi Antar Aplikasi

1. **Tahun Ajaran Global:** Mengubah Tahun Ajaran di Portal SKeMSA (`index.html`) atau menu Pengaturan SPMB otomatis memperbarui `smkm_global_tahun_ajaran` di seluruh aplikasi.
2. **SPMB → Sistem Seragam & SPP:** Siswa baru yang mendaftar di SPMB dapat dikirim ke Sistem Seragam untuk pengelolaan stok/fitting dan ditransfer ke SPP Bulanan beserta sisa piutang setelah Tutup Buku.
3. **SIM Kesiswaan → Buku Guru:** Seluruh daftar siswa aktif 6 kelas (`XA`, `XB`, `XIA`, `XIB`, `XIIA`, `XIIB`) di SIM Kesiswaan ditarik otomatis ke Buku Guru untuk absensi dan penilaian.

---

## 3. SOP Backup Offline (Metode 3-2-1 Sekolah)

Karena aplikasi berjalan offline di browser, **Kode Program** dan **Data Operasional** harus di-backup secara terpisah:

### A. Backup Data Operasional (Browser `localStorage`) — WAJIB RUTIN
- **Cara Tercepat (1-Klik):** Buka Portal SKeMSA (`index.html`) → klik tombol hijau **Backup Semua Data** di bar atas.
- Sistem akan mengunduh 1 file `BACKUP_DATA_SKEMSA_YYYY-MM-DD_HHmm.json` berisi seluruh data dari semua aplikasi sekaligus.
- **Jadwal:**
  - **Harian (Sore sebelum tutup loket):** Wajib untuk Bendahara / Kasir.
  - **Mingguan (Jumat/Sabtu):** Wajib untuk Kesiswaan, Seragam, Buku Guru, SPP, dan TU.
- **Cara Restore (Jika pindah laptop / browser ter-reset):** Buka Portal SKeMSA → klik **Restore Data** → pilih file `.json` terakhir.

### B. Backup Kode Program (File HTML/JS/CSS)
- **Cara Tercepat (1-Klik):** Klik ganda file `BACKUP_PROGRAM_SKEMSA.bat` di folder utama.
- Otomatis menghasilkan file ZIP bersih di folder `Backups/BACKUP_PROGRAM_SKEMSA_YYYY-MM-DD_HHmm.zip`.
- **Distribusi Arsip:** Simpan salinan ZIP tersebut di **Flashdisk khusus sekolah** dan unggah ke **Google Drive sekolah**.

---

## 4. Standar Dokumen Guru untuk Akreditasi SMK (BAN-PDM)

Untuk mendukung kesiapan akreditasi SMK (Komponen Proses Pembelajaran & Kurikulum Merdeka), setiap guru mapel disarankan melengkapi portofolio digital berikut:
1. **Capaian Pembelajaran (CP)** sesuai fase (Fase E untuk Kelas X, Fase F untuk Kelas XI–XII).
2. **Tujuan Pembelajaran (TP) & Alur Tujuan Pembelajaran (ATP)**.
3. **Program Tahunan (Prota) & Program Semester (Promes)**.
4. **Modul Ajar / RPP** (minimal 1 modul lengkap per elemen/kompetensi, memuat asesmen diagnostik, formatif, sumatif, dan LKPD/Jobsheet praktik).
5. **KKTP (Kriteria Ketercapaian Tujuan Pembelajaran)** & bobot penilaian.
6. **Jadwal Mengajar & Jurnal Harian / Materi Pertemuan** (sudah tersedia di Buku Guru).
7. **Daftar Hadir Siswa & Rekap Persentase Kehadiran** (sudah tersedia di Buku Guru).
8. **Daftar Nilai (Latihan, Praktik, Ulangan, UTS, UAS) & Konversi Nilai Akhir** (sudah tersedia di Buku Guru).
9. **Analisis Hasil Evaluasi, Program Remedial & Pengayaan**.
10. **Catatan Refleksi Guru & Bukti Supervisi Akademik Kepala Sekolah**.
