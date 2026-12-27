/**
 * ============================================================================
 * DATA MASTER & SEED DATA: RESUME KEGIATAN RAPAT & MONITORING PROKER
 * SMK Muhammadiyah Denpasar - Semester Ganjil TA 2026/2027
 * ============================================================================
 */

const RAPAT_MASTER_BIDANG = [
  "Kaur Kurikulum",
  "Kaur Kesiswaan",
  "Kaur Sarpras",
  "Kaur Humas",
  "Kaprodi DKV",
  "Kaprodi Kuliner",
  "Kaprodi Perhotelan",
  "Bendahara",
  "Tata Usaha (TU)",
  "BK & Konseling",
  "Perpustakaan",
  "Komite Sekolah",
  "Guru / Wali Kelas",
  "Kebersihan",
  "Keamanan"
];

const RAPAT_MASTER_SIFAT = [
  "Hasil Rapat Bulanan",
  "Instruksi Harian",
  "Instruksi Mingguan",
  "Program Kerja Rutin"
];

const RAPAT_MASTER_PERIODE = [
  "Juli 2026",
  "Agustus 2026",
  "September 2026",
  "Oktober 2026",
  "November 2026",
  "Desember 2026"
];

const RAPAT_MASTER_STATUS = [
  "Selesai",
  "Sedang Proses",
  "Belum Mulai"
];

const RAPAT_MASTER_ACC = [
  "ACC",
  "Menunggu"
];

const RAPAT_DEFAULT_ITEMS = [
  // JULI 2026
  {
    id: "RPT-202607-001",
    periode: "Juli 2026",
    tanggal: "2026-07-02",
    tanggalLabel: "2 Jul 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Persiapan Tahun Ajaran Baru 2026/2027",
    bidang: "Kaur Kurikulum",
    actionPlan: "Menyusun jadwal pelajaran dan pembagian jam mengajar guru",
    pic: "Kaur Kurikulum",
    deadline: "15 Jul",
    status: "Selesai",
    keterangan: "Jadwal telah didistribusikan",
    accKepsek: "ACC",
    rapatId: "NOT-202607-01"
  },
  {
    id: "RPT-202607-002",
    periode: "Juli 2026",
    tanggal: "2026-07-08",
    tanggalLabel: "8 Jul 2026",
    sifat: "Instruksi Harian",
    agenda: "Kerapian & Kesiapan Lab Dapur",
    bidang: "Kaprodi Kuliner",
    actionPlan: "Pengecekan kelayakan kompor & inventarisasi piring lab",
    pic: "Kepala Lab Kuliner",
    deadline: "12 Jul",
    status: "Selesai",
    keterangan: "Alat siap pakai",
    accKepsek: "ACC",
    rapatId: ""
  },
  {
    id: "RPT-202607-003",
    periode: "Juli 2026",
    tanggal: "2026-07-15",
    tanggalLabel: "15 Jul 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Pelaporan SPJ BOS Tahap 1",
    bidang: "Bendahara",
    actionPlan: "Menyusun rekap belanja dan melengkapi nota fisik SPJ",
    pic: "Bendahara Sekolah",
    deadline: "25 Jul",
    status: "Sedang Proses",
    keterangan: "Menunggu nota Sarpras",
    accKepsek: "Menunggu",
    rapatId: "NOT-202607-01"
  },
  {
    id: "RPT-202607-004",
    periode: "Juli 2026",
    tanggal: "2026-07-20",
    tanggalLabel: "20 Jul 2026",
    sifat: "Instruksi Mingguan",
    agenda: "Pembaruan Data Dapodik Siswa Baru",
    bidang: "Tata Usaha (TU)",
    actionPlan: "Verifikasi berkas ijazah & input NISN",
    pic: "Operator TU",
    deadline: "31 Jul",
    status: "Selesai",
    keterangan: "Data sinkron dengan pusat",
    accKepsek: "ACC",
    rapatId: ""
  },
  {
    id: "RPT-202607-005",
    periode: "Juli 2026",
    tanggal: "2026-07-25",
    tanggalLabel: "25 Jul 2026",
    sifat: "Program Kerja Rutin",
    agenda: "Pemeliharaan Kebersihan Kelas",
    bidang: "Kebersihan",
    actionPlan: "Mengepel dan sterilisasi seluruh ruang kelas",
    pic: "Tim Kebersihan",
    deadline: "30 Jul",
    status: "Belum Mulai",
    keterangan: "Menunggu cairan pembersih",
    accKepsek: "Menunggu",
    rapatId: ""
  },

  // AGUSTUS 2026
  {
    id: "RPT-202608-001",
    periode: "Agustus 2026",
    tanggal: "2026-08-03",
    tanggalLabel: "3 Agt 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Pelaksanaan Gebyar HUT RI ke-81",
    bidang: "Kaur Kesiswaan",
    actionPlan: "Mengkoordinir OSIS/IPM untuk lomba tradisional & baksos",
    pic: "Kaur Kesiswaan",
    deadline: "14 Agt",
    status: "Selesai",
    keterangan: "Acara berjalan sukses",
    accKepsek: "ACC",
    rapatId: "NOT-202608-01"
  },
  {
    id: "RPT-202608-002",
    periode: "Agustus 2026",
    tanggal: "2026-08-10",
    tanggalLabel: "10 Agt 2026",
    sifat: "Instruksi Mingguan",
    agenda: "Menghias Kelas & Kebersihan Lingkungan",
    bidang: "Guru / Wali Kelas",
    actionPlan: "Pendampingan siswa dalam lomba kebersihan & dekorasi",
    pic: "Seluruh Wali Kelas",
    deadline: "15 Agt",
    status: "Selesai",
    keterangan: "Penilaian selesai dilakukan",
    accKepsek: "ACC",
    rapatId: ""
  },
  {
    id: "RPT-202608-003",
    periode: "Agustus 2026",
    tanggal: "2026-08-18",
    tanggalLabel: "18 Agt 2026",
    sifat: "Instruksi Harian",
    agenda: "Perbaikan Sarana AC Lab Komputer & FO",
    bidang: "Kaur Sarpras",
    actionPlan: "Perbaikan 3 unit AC dan pembersihan filter udara",
    pic: "Teknisi Sarpras",
    deadline: "22 Agt",
    status: "Selesai",
    keterangan: "Suhu ruangan kembali dingin",
    accKepsek: "ACC",
    rapatId: ""
  },
  {
    id: "RPT-202608-004",
    periode: "Agustus 2026",
    tanggal: "2026-08-25",
    tanggalLabel: "25 Agt 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Persiapan Mockup Room & Front Office",
    bidang: "Kaprodi Perhotelan",
    actionPlan: "Penataan ulang standar operasional kamar praktik",
    pic: "Kaprodi Perhotelan",
    deadline: "31 Agt",
    status: "Sedang Proses",
    keterangan: "Pengadaan linen baru sedang dikirim",
    accKepsek: "Menunggu",
    rapatId: "NOT-202608-01"
  },

  // SEPTEMBER 2026
  {
    id: "RPT-202609-001",
    periode: "September 2026",
    tanggal: "2026-09-01",
    tanggalLabel: "1 Sep 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Penyelarasan Kurikulum Vokasi DUDI",
    bidang: "Kaprodi DKV",
    actionPlan: "Melaksanakan FGD dengan Studio Animasi Kreatif Bali",
    pic: "Kaprodi DKV",
    deadline: "15 Sep",
    status: "Selesai",
    keterangan: "Draft MoU dan Kurikulum disetujui",
    accKepsek: "ACC",
    rapatId: "NOT-202609-01"
  },
  {
    id: "RPT-202609-002",
    periode: "September 2026",
    tanggal: "2026-09-07",
    tanggalLabel: "7 Sep 2026",
    sifat: "Instruksi Harian",
    agenda: "Pemeriksaan Sistem Keamanan CCTV",
    bidang: "Keamanan",
    actionPlan: "Pengecekan 16 titik kamera & perbaikan DVR server",
    pic: "Koord. Keamanan",
    deadline: "10 Sep",
    status: "Selesai",
    keterangan: "Semua kamera berfungsi normal",
    accKepsek: "ACC",
    rapatId: ""
  },
  {
    id: "RPT-202609-003",
    periode: "September 2026",
    tanggal: "2026-09-14",
    tanggalLabel: "14 Sep 2026",
    sifat: "Instruksi Mingguan",
    agenda: "Pemangkasan Pohon & Perapian Taman",
    bidang: "Kebersihan",
    actionPlan: "Pemangkasan dahan tinggi di area parkir & lapangan",
    pic: "Tim Kebersihan",
    deadline: "18 Sep",
    status: "Selesai",
    keterangan: "Lingkungan rapi & aman",
    accKepsek: "ACC",
    rapatId: ""
  },
  {
    id: "RPT-202609-004",
    periode: "September 2026",
    tanggal: "2026-09-21",
    tanggalLabel: "21 Sep 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Persiapan Asesmen Nasional (ANBK)",
    bidang: "Kaur Kurikulum",
    actionPlan: "Simulasi jaringan & penyiapan 40 unit laptop proktor",
    pic: "Tim IT / Kurikulum",
    deadline: "28 Sep",
    status: "Sedang Proses",
    keterangan: "Menunggu uji coba gelombang 2",
    accKepsek: "Menunggu",
    rapatId: "NOT-202609-01"
  },

  // OKTOBER 2026
  {
    id: "RPT-202610-001",
    periode: "Oktober 2026",
    tanggal: "2026-10-02",
    tanggalLabel: "2 Okt 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Persiapan Prakerin / PKL Gelombang II",
    bidang: "Kaprodi Perhotelan",
    actionPlan: "Pembekalan attitude & penyerahan siswa ke Hotel Bintang 5",
    pic: "Kaprodi & Pendamping",
    deadline: "15 Okt",
    status: "Belum Mulai",
    keterangan: "Menunggu konfirmasi HRD Hotel",
    accKepsek: "Menunggu",
    rapatId: "NOT-202610-01"
  },
  {
    id: "RPT-202610-002",
    periode: "Oktober 2026",
    tanggal: "2026-10-12",
    tanggalLabel: "12 Okt 2026",
    sifat: "Instruksi Mingguan",
    agenda: "Rekap Absensi Bulanan & Bimbingan BK",
    bidang: "Guru / Wali Kelas",
    actionPlan: "Pemanggilan orang tua untuk siswa alfa > 10%",
    pic: "Wali Kelas & BK",
    deadline: "20 Okt",
    status: "Sedang Proses",
    keterangan: "3 siswa dalam penanganan BK",
    accKepsek: "Menunggu",
    rapatId: ""
  },
  {
    id: "RPT-202610-003",
    periode: "Oktober 2026",
    tanggal: "2026-10-19",
    tanggalLabel: "19 Okt 2026",
    sifat: "Instruksi Harian",
    agenda: "Perapian Arsip Keuangan & SPP",
    bidang: "Bendahara",
    actionPlan: "Cetak laporan tunggakan SPP & rekap kwitansi",
    pic: "Bendahara Sekolah",
    deadline: "26 Okt",
    status: "Sedang Proses",
    keterangan: "Proses cetak rekap via aplikasi",
    accKepsek: "Menunggu",
    rapatId: ""
  },

  // NOVEMBER 2026
  {
    id: "RPT-202611-001",
    periode: "November 2026",
    tanggal: "2026-11-03",
    tanggalLabel: "3 Nov 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Persiapan PAS Ganjil",
    bidang: "Kaur Kurikulum",
    actionPlan: "Pengumpulan naskah soal PAS & penyusunan kisi-kisi",
    pic: "Seluruh Guru Mapel",
    deadline: "20 Nov",
    status: "Belum Mulai",
    keterangan: "Draft kisi-kisi sedang dibuat",
    accKepsek: "Menunggu",
    rapatId: "NOT-202611-01"
  },
  {
    id: "RPT-202611-002",
    periode: "November 2026",
    tanggal: "2026-11-09",
    tanggalLabel: "9 Nov 2026",
    sifat: "Instruksi Mingguan",
    agenda: "Pemeliharaan Alat Praktik Kuliner",
    bidang: "Kaprodi Kuliner",
    actionPlan: "Kalibrasi oven listrik & mixer industri",
    pic: "Kepala Lab Kuliner",
    deadline: "16 Nov",
    status: "Belum Mulai",
    keterangan: "Jadwal servis berkala vendor",
    accKepsek: "Menunggu",
    rapatId: ""
  },
  {
    id: "RPT-202611-003",
    periode: "November 2026",
    tanggal: "2026-11-16",
    tanggalLabel: "16 Nov 2026",
    sifat: "Instruksi Harian",
    agenda: "Pemeriksaan Kelayakan Toilet Siswa",
    bidang: "Kebersihan",
    actionPlan: "Pengantian kran air rusak & pembersihan keramik",
    pic: "Tim Kebersihan",
    deadline: "20 Nov",
    status: "Belum Mulai",
    keterangan: "Pengajuan kran ke Sarpras",
    accKepsek: "Menunggu",
    rapatId: ""
  },

  // DESEMBER 2026
  {
    id: "RPT-202612-001",
    periode: "Desember 2026",
    tanggal: "2026-12-01",
    tanggalLabel: "1 Des 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Pelaksanaan PAS & Input e-Rapor",
    bidang: "Kaur Kurikulum",
    actionPlan: "Pengawasan PAS, koreksi, dan penginputan nilai",
    pic: "Seluruh Guru & Wali",
    deadline: "15 Des",
    status: "Belum Mulai",
    keterangan: "Menunggu pelaksanaan PAS",
    accKepsek: "Menunggu",
    rapatId: "NOT-202612-01"
  },
  {
    id: "RPT-202612-002",
    periode: "Desember 2026",
    tanggal: "2026-12-10",
    tanggalLabel: "10 Des 2026",
    sifat: "Instruksi Mingguan",
    agenda: "Penyusunan LPJ Akhir Tahun",
    bidang: "Bendahara",
    actionPlan: "Finalisasi laporan keuangan akhir tahun anggaran",
    pic: "Bendahara & TU",
    deadline: "22 Des",
    status: "Belum Mulai",
    keterangan: "Menunggu penutupan kas",
    accKepsek: "Menunggu",
    rapatId: ""
  },
  {
    id: "RPT-202612-003",
    periode: "Desember 2026",
    tanggal: "2026-12-18",
    tanggalLabel: "18 Des 2026",
    sifat: "Hasil Rapat Bulanan",
    agenda: "Pembagian Rapor & Raker Semester Genap",
    bidang: "Kaur Kesiswaan",
    actionPlan: "Pelaksanaan penerimaan rapor oleh orang tua & evaluasi",
    pic: "Semua Guru & Staf",
    deadline: "23 Des",
    status: "Belum Mulai",
    keterangan: "Persiapan rapat pleno",
    accKepsek: "Menunggu",
    rapatId: "NOT-202612-01"
  }
];

const RAPAT_DEFAULT_NOTULEN = [
  {
    id: "NOT-202607-01",
    periode: "Juli 2026",
    tanggal: "2026-07-02",
    waktu: "08:30 - 11:00 WITA",
    tempat: "Ruang Rapat Guru SMK Muhammadiyah Denpasar",
    judul: "Rapat Koordinasi Persiapan Tahun Ajaran Baru 2026/2027 & SPJ BOS",
    jenis: "Rapat Bulanan",
    pimpinan: "DM. Edy Suprayitno, S.Pd.,Gr. (Kepala Sekolah)",
    notulis: "Tata Usaha (TU)",
    peserta: ["Kaur Kurikulum", "Bendahara", "Tata Usaha (TU)", "Kaprodi Kuliner", "Kebersihan"],
    ringkasan: "Pembahasan finalisasi jadwal pelajaran Semester Ganjil 2026/2027, pembagian jam mengajar guru, kesiapan ruang praktik, sinkronisasi Dapodik siswa baru, serta percepatan kelengkapan nota SPJ BOS Tahap 1."
  },
  {
    id: "NOT-202608-01",
    periode: "Agustus 2026",
    tanggal: "2026-08-03",
    waktu: "09:00 - 10:30 WITA",
    tempat: "Aula SMK Muhammadiyah Denpasar",
    judul: "Rapat Persiapan Gebyar HUT RI ke-81 & Standarisasi Lab Perhotelan",
    jenis: "Rapat Bulanan",
    pimpinan: "DM. Edy Suprayitno, S.Pd.,Gr. (Kepala Sekolah)",
    notulis: "Kaur Kesiswaan",
    peserta: ["Kaur Kesiswaan", "Kaur Sarpras", "Kaprodi Perhotelan", "Guru / Wali Kelas"],
    ringkasan: "Penetapan panitia Gebyar HUT RI ke-81 bersama OSIS/IPM, lomba kebersihan & dekorasi kelas oleh wali kelas, perbaikan AC lab komputer/FO, dan penataan ulang Mockup Room Perhotelan."
  },
  {
    id: "NOT-202609-01",
    periode: "September 2026",
    tanggal: "2026-09-01",
    waktu: "13:00 - 15:00 WITA",
    tempat: "Ruang Meeting Lt. 2",
    judul: "Rapat Penyelarasan Kurikulum Vokasi DUDI & Kesiapan ANBK 2026",
    jenis: "Rapat Bulanan",
    pimpinan: "DM. Edy Suprayitno, S.Pd.,Gr. (Kepala Sekolah)",
    notulis: "Kaur Kurikulum",
    peserta: ["Kaur Kurikulum", "Kaprodi DKV", "Keamanan", "Kebersihan"],
    ringkasan: "Agenda penyelarasan kurikulum DKV melalui FGD bersama Studio Animasi Kreatif Bali, persiapan simulasi jaringan & 40 laptop proktor untuk ANBK, serta peningkatan keamanan CCTV dan kerapian lingkungan sekolah."
  },
  {
    id: "NOT-202610-01",
    periode: "Oktober 2026",
    tanggal: "2026-10-02",
    waktu: "09:00 - 10:45 WITA",
    tempat: "Ruang Rapat Guru",
    judul: "Rapat Evaluasi PKL Gelombang II, Disiplin Siswa & Arsip Keuangan",
    jenis: "Rapat Bulanan",
    pimpinan: "DM. Edy Suprayitno, S.Pd.,Gr. (Kepala Sekolah)",
    notulis: "Kaprodi Perhotelan",
    peserta: ["Kaprodi Perhotelan", "Guru / Wali Kelas", "Bendahara"],
    ringkasan: "Koordinasi pembekalan attitude siswa PKL Gelombang II ke Hotel Bintang 5, tindak lanjut rekap absensi siswa alfa > 10% bersama BK, serta perapian arsip keuangan & tunggakan SPP."
  },
  {
    id: "NOT-202611-01",
    periode: "November 2026",
    tanggal: "2026-11-03",
    waktu: "08:30 - 10:00 WITA",
    tempat: "Ruang Rapat Guru",
    judul: "Rapat Persiapan PAS Ganjil & Pemeliharaan Fasilitas Praktik",
    jenis: "Rapat Bulanan",
    pimpinan: "DM. Edy Suprayitno, S.Pd.,Gr. (Kepala Sekolah)",
    notulis: "Kaur Kurikulum",
    peserta: ["Kaur Kurikulum", "Kaprodi Kuliner", "Kebersihan", "Kaur Sarpras"],
    ringkasan: "Penetapan tenggat pengumpulan kisi-kisi & naskah soal PAS Ganjil oleh guru mapel, penjadwalan kalibrasi oven & mixer lab kuliner, serta perbaikan kelayakan fasilitas sanitasi siswa."
  },
  {
    id: "NOT-202612-01",
    periode: "Desember 2026",
    tanggal: "2026-12-01",
    waktu: "09:00 - 11:30 WITA",
    tempat: "Aula SMK Muhammadiyah Denpasar",
    judul: "Rapat Pleno Pelaksanaan PAS, e-Rapor, LPJ Akhir Tahun & Raker Genap",
    jenis: "Rapat Pleno",
    pimpinan: "DM. Edy Suprayitno, S.Pd.,Gr. (Kepala Sekolah)",
    notulis: "Kaur Kesiswaan",
    peserta: ["Kaur Kurikulum", "Kaur Kesiswaan", "Bendahara", "Tata Usaha (TU)", "Guru / Wali Kelas"],
    ringkasan: "Koordinasi pengawasan PAS & penginputan nilai e-Rapor, finalisasi LPJ keuangan akhir tahun anggaran, serta persiapan teknis pembagian rapor oleh orang tua dan Raker Semester Genap."
  }
];
