// Database Layer - Aplikasi Guru Ajar SMK Muhammadiyah
// Menggunakan localStorage dengan struktur relasional & dukungan Backup/Restore JSON

const DB_KEY = 'smk_muhammadiyah_guru_ajar_v1';

const defaultData = {
  school: {
    nama: 'SMK Muhammadiyah 1 Berkemajuan',
    npsn: '20404123',
    alamat: 'Jl. K.H. Ahmad Dahlan No. 45, Yogyakarta',
    kepalaSekolah: 'Drs. H. Ahmad Fauzan, M.Pd.',
    nbmKepsek: '987.654',
    tahunAjaran: '2026/2027',
    semesterAktif: 'Ganjil',
    kurikulum: 'Kurikulum Merdeka (SMK PK)'
  },

  teachers: [
    { id: 'G01', nama: 'Budi Santoso, S.Kom., M.Pd.', nbm: '1120345', mapel: 'Konsentrasi Keahlian PPLG', fase: 'F', status: 'GTY' },
    { id: 'G02', nama: 'Siti Aminah, S.Pd.I., M.Ag.', nbm: '1120412', mapel: 'Al-Islam & Kemuhammadiyahan (Ismuba)', fase: 'E/F', status: 'GTY' },
    { id: 'G03', nama: 'Rizky Pratama, S.T.', nbm: '1120589', mapel: 'Teknik Jaringan Komputer & Telekomunikasi', fase: 'E', status: 'GTY' },
    { id: 'G04', nama: 'Dewi Lestari, S.Pd.', nbm: '1120601', mapel: 'Matematika Terapan SMK', fase: 'E/F', status: 'GTY' },
    { id: 'G05', nama: 'Hendra Wijaya, S.E., M.Ak.', nbm: '1120778', mapel: 'Akuntansi & Keuangan Lembaga', fase: 'F', status: 'GTT' }
  ],

  classes: [
    { id: 'K01', nama: 'X PPLG 1', jurusan: 'Pengembangan Perangkat Lunak & Gim', fase: 'E', waliKelas: 'Rizky Pratama, S.T.' },
    { id: 'K02', nama: 'X TJKT 1', jurusan: 'Teknik Jaringan Komputer & Telekomunikasi', fase: 'E', waliKelas: 'Dewi Lestari, S.Pd.' },
    { id: 'K03', nama: 'X AKL 1', jurusan: 'Akuntansi & Keuangan Lembaga', fase: 'E', waliKelas: 'Hendra Wijaya, S.E., M.Ak.' },
    { id: 'K04', nama: 'X TKR 1', jurusan: 'Teknik Kendaraan Ringan', fase: 'E', waliKelas: 'Siti Aminah, S.Pd.I., M.Ag.' },
    { id: 'K05', nama: 'XI PPLG 1', jurusan: 'Pengembangan Perangkat Lunak & Gim', fase: 'F', waliKelas: 'Budi Santoso, S.Kom., M.Pd.' },
    { id: 'K06', nama: 'XI TJKT 1', jurusan: 'Teknik Jaringan Komputer & Telekomunikasi', fase: 'F', waliKelas: 'Rizky Pratama, S.T.' },
    { id: 'K07', nama: 'XI AKL 1', jurusan: 'Akuntansi & Keuangan Lembaga', fase: 'F', waliKelas: 'Hendra Wijaya, S.E., M.Ak.' },
    { id: 'K08', nama: 'XII PPLG 1', jurusan: 'Pengembangan Perangkat Lunak & Gim', fase: 'F', waliKelas: 'Budi Santoso, S.Kom., M.Pd.' },
    { id: 'K09', nama: 'XII AKL 1', jurusan: 'Akuntansi & Keuangan Lembaga', fase: 'F', waliKelas: 'Hendra Wijaya, S.E., M.Ak.' },
    { id: 'K10', nama: 'XII TKR 1', jurusan: 'Teknik Kendaraan Ringan', fase: 'F', waliKelas: 'Siti Aminah, S.Pd.I., M.Ag.' }
  ],

  students: [
    { id: 'S001', nis: '2627001', nisn: '0091234501', nama: 'Ahmad Zaki Al-Fatih', kelasId: 'K01', kelas: 'X PPLG 1', jk: 'L', qrCode: 'SMKM-2627001' },
    { id: 'S002', nis: '2627002', nisn: '0091234502', nama: 'Aisyah Putri Ramadhani', kelasId: 'K01', kelas: 'X PPLG 1', jk: 'P', qrCode: 'SMKM-2627002' },
    { id: 'S003', nis: '2627003', nisn: '0091234503', nama: 'Muhammad Farhan Hakim', kelasId: 'K01', kelas: 'X PPLG 1', jk: 'L', qrCode: 'SMKM-2627003' },
    { id: 'S004', nis: '2627004', nisn: '0091234504', nama: 'Nabila Zahra Khairunnisa', kelasId: 'K01', kelas: 'X PPLG 1', jk: 'P', qrCode: 'SMKM-2627004' },
    { id: 'S005', nis: '2627005', nisn: '0091234505', nama: 'Dimas Aditya Saputra', kelasId: 'K01', kelas: 'X PPLG 1', jk: 'L', qrCode: 'SMKM-2627005' },
    { id: 'S006', nis: '2627006', nisn: '0091234506', nama: 'Fathimah Az-Zahra', kelasId: 'K02', kelas: 'X TJKT 1', jk: 'P', qrCode: 'SMKM-2627006' },
    { id: 'S007', nis: '2627007', nisn: '0091234507', nama: 'Rafiandra Putra Pratama', kelasId: 'K02', kelas: 'X TJKT 1', jk: 'L', qrCode: 'SMKM-2627007' },
    { id: 'S008', nis: '2526011', nisn: '0081234511', nama: 'Salma Nur Azizah', kelasId: 'K03', kelas: 'XI PPLG 1', jk: 'P', qrCode: 'SMKM-2526011' },
    { id: 'S009', nis: '2526012', nisn: '0081234512', nama: 'Bagas Kurniawan', kelasId: 'K03', kelas: 'XI PPLG 1', jk: 'L', qrCode: 'SMKM-2526012' },
    { id: 'S010', nis: '2526013', nisn: '0081234513', nama: 'Rina Marlina', kelasId: 'K04', kelas: 'XI AKL 1', jk: 'P', qrCode: 'SMKM-2526013' }
  ],

  subjects: [
    { id: 'M01', kode: 'PPLG-F', nama: 'Pemrograman Web & Basis Data', fase: 'F', jpPerMinggu: 8, kelompok: 'Kejuruan' },
    { id: 'M02', kode: 'INF-E', nama: 'Informatika & Koding SMK', fase: 'E', jpPerMinggu: 4, kelompok: 'Umum/Dasar' },
    { id: 'M03', kode: 'ISM-EF', nama: 'Al-Islam & Kemuhammadiyahan (Ismuba)', fase: 'E/F', jpPerMinggu: 3, kelompok: 'Ciri Khusus Muhammadiyah' },
    { id: 'M04', kode: 'MTK-EF', nama: 'Matematika Terapan', fase: 'E/F', jpPerMinggu: 4, kelompok: 'Umum' },
    { id: 'M05', kode: 'TJKT-E', nama: 'Dasar-Dasar Teknik Jaringan', fase: 'E', jpPerMinggu: 6, kelompok: 'Kejuruan' },
    { id: 'M06', kode: 'BIND-EF', nama: 'Bahasa Indonesia', fase: 'E/F', jpPerMinggu: 4, kelompok: 'Umum' },
    { id: 'M07', kode: 'BING-EF', nama: 'Bahasa Inggris Vokasi', fase: 'E/F', jpPerMinggu: 4, kelompok: 'Umum' },
    { id: 'M08', kode: 'AKL-F', nama: 'Akuntansi Keuangan & Pajak', fase: 'F', jpPerMinggu: 8, kelompok: 'Kejuruan' },
    { id: 'M09', kode: 'TKR-F', nama: 'Pemeliharaan Mesin & Kelistrikan Otomotif', fase: 'F', jpPerMinggu: 8, kelompok: 'Kejuruan' },
    { id: 'M10', kode: 'PKWU-F', nama: 'Projek Kreatif dan Kewirausahaan (PKK)', fase: 'F', jpPerMinggu: 5, kelompok: 'Kejuruan' }
  ],

  // Kalender Pendidikan Tahun Ajaran 2026/2027
  calendarEvents: [
    { id: 'CAL01', tanggal: '2026-07-13', tanggalSelesai: '2026-07-15', judul: 'MPLS & Fortasi IPM SMK Muhammadiyah', kategori: 'Kegiatan Sekolah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL02', tanggal: '2026-07-16', tanggalSelesai: '2026-07-16', judul: 'Awal Pembelajaran Efektif Semester Ganjil', kategori: 'Hari Efektif', efektif: true, semester: 'Ganjil' },
    { id: 'CAL03', tanggal: '2026-08-17', tanggalSelesai: '2026-08-17', judul: 'HUT Kemerdekaan RI ke-81', kategori: 'Libur Nasional', efektif: false, semester: 'Ganjil' },
    { id: 'CAL04', tanggal: '2026-09-21', tanggalSelesai: '2026-09-25', judul: 'Asesmen Sumatif Tengah Semester (ASTS) Ganjil', kategori: 'Asesmen', efektif: false, semester: 'Ganjil' },
    { id: 'CAL05', tanggal: '2026-10-12', tanggalSelesai: '2026-10-16', judul: 'Pekan Kokurikuler P5 & Hizbul Wathan Camp', kategori: 'Kokurikuler', efektif: false, semester: 'Ganjil' },
    { id: 'CAL06', tanggal: '2026-11-18', tanggalSelesai: '2026-11-18', judul: 'Milad Muhammadiyah ke-114 (Tabligh & Expo Karya SMK)', kategori: 'Ciri Khusus Muhammadiyah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL07', tanggal: '2026-12-07', tanggalSelesai: '2026-12-12', judul: 'Asesmen Sumatif Akhir Semester (ASAS) Ganjil', kategori: 'Asesmen', efektif: false, semester: 'Ganjil' },
    { id: 'CAL08', tanggal: '2026-12-19', tanggalSelesai: '2026-12-19', judul: 'Pembagian Rapor Semester Ganjil', kategori: 'Kegiatan Sekolah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL09', tanggal: '2026-12-21', tanggalSelesai: '2027-01-02', judul: 'Libur Akhir Semester Ganjil', kategori: 'Libur Sekolah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL10', tanggal: '2027-01-04', tanggalSelesai: '2027-01-04', judul: 'Awal Pembelajaran Efektif Semester Genap', kategori: 'Hari Efektif', efektif: true, semester: 'Genap' },
    { id: 'CAL11', tanggal: '2027-03-08', tanggalSelesai: '2027-03-12', judul: 'ASTS Genap & Uji Kompetensi Keahlian (UKK)', kategori: 'Asesmen', efektif: false, semester: 'Genap' },
    { id: 'CAL12', tanggal: '2027-06-07', tanggalSelesai: '2027-06-12', judul: 'Asesmen Sumatif Akhir Tahun (ASAT)', kategori: 'Asesmen', efektif: false, semester: 'Genap' }
  ],

  // Minggu Efektif per Bulan (terhubung dengan Prota/Promes)
  effectiveWeeks: [
    { bulan: 'Juli 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 2, efektif: 2, ket: 'Libur awal tahun & Fortasi IPM' },
    { bulan: 'Agustus 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'September 2026', semester: 'Ganjil', totalMinggu: 5, tidakEfektif: 1, efektif: 4, ket: '1 minggu ASTS Ganjil' },
    { bulan: 'Oktober 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 1, efektif: 3, ket: '1 minggu Pekan Kokurikuler P5' },
    { bulan: 'November 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Milad Muhammadiyah (1 hari)' },
    { bulan: 'Desember 2026', semester: 'Ganjil', totalMinggu: 5, tidakEfektif: 4, efektif: 1, ket: 'ASAS, Rapor, Libur Semester' },
    { bulan: 'Januari 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'Februari 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'Maret 2027', semester: 'Genap', totalMinggu: 5, tidakEfektif: 2, efektif: 3, ket: 'ASTS & Pesantren Ramadhan' },
    { bulan: 'April 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 1, efektif: 3, ket: 'Libur Idul Fitri' },
    { bulan: 'Mei 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'Juni 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 3, efektif: 1, ket: 'ASAT, Classmeeting, Rapor' }
  ],

  // Capaian Pembelajaran (CP)
  cpList: [
    {
      id: 'CP01',
      mapel: 'Pemrograman Web & Basis Data',
      fase: 'F',
      elemen: 'Pemrograman Web Dinamis',
      deskripsi: 'Pada akhir fase F, peserta didik mampu merancang, membangun, dan menguji aplikasi web dinamis menggunakan arsitektur MVC/REST API serta menghubungkannya dengan basis data relasional secara aman sesuai standar industri.'
    },
    {
      id: 'CP02',
      mapel: 'Al-Islam & Kemuhammadiyahan (Ismuba)',
      fase: 'E/F',
      elemen: 'Kemuhammadiyahan & Etos Kerja Islami',
      deskripsi: 'Peserta didik memahami sejarah perjuangan K.H. Ahmad Dahlan, Matan Keyakinan dan Cita-Cita Hidup Muhammadiyah (MKCH), serta mengamalkan etos kerja berkemajuan, amanah, dan kolaboratif di lingkungan kerja/industri.'
    },
    {
      id: 'CP03',
      mapel: 'Dasar-Dasar Teknik Jaringan',
      fase: 'E',
      elemen: 'Konfigurasi Jaringan & K3LH',
      deskripsi: 'Peserta didik mampu memahami prinsip dasar jaringan komputer, pengalamatan IPv4/IPv6, subnetting, serta menerapkan prosedur K3LH dalam instalasi perangkat jaringan.'
    }
  ],

  // Alur Tujuan Pembelajaran (ATP)
  atpList: [
    {
      id: 'ATP01',
      cpId: 'CP01',
      kodeTp: 'PPLG-11.1',
      mapel: 'Pemrograman Web & Basis Data',
      fase: 'F',
      semester: 'Ganjil',
      tujuan: 'Merancang skema basis data relasional (ERD & Normalisasi) untuk studi kasus sistem informasi sekolah/UMKM.',
      materi: 'ERD, Normalisasi 1NF-3NF, DDL SQL',
      jp: 16,
      profil: 'Bernalar Kritis, Kreatif, Amanah'
    },
    {
      id: 'ATP02',
      cpId: 'CP01',
      kodeTp: 'PPLG-11.2',
      mapel: 'Pemrograman Web & Basis Data',
      fase: 'F',
      semester: 'Ganjil',
      tujuan: 'Membangun antarmuka web responsif menggunakan HTML5, CSS Modern/Tailwind, dan JavaScript DOM.',
      materi: 'Semantic HTML, Responsive Layout, Fetch API',
      jp: 24,
      profil: 'Mandiri, Kreatif, Gotong Royong'
    },
    {
      id: 'ATP03',
      cpId: 'CP02',
      kodeTp: 'ISM-10.1',
      mapel: 'Al-Islam & Kemuhammadiyahan (Ismuba)',
      fase: 'E/F',
      semester: 'Ganjil',
      tujuan: 'Menganalisis nilai-nilai pembaruan K.H. Ahmad Dahlan dalam bidang pendidikan dan sosial kemasyarakatan.',
      materi: 'Sejarah Muhammadiyah & Teologi Al-Ma\'un',
      jp: 9,
      profil: 'Beriman & Bertakwa, Berkemajuan'
    },
    {
      id: 'ATP04',
      cpId: 'CP03',
      kodeTp: 'TJKT-10.1',
      mapel: 'Dasar-Dasar Teknik Jaringan',
      fase: 'E',
      semester: 'Ganjil',
      tujuan: 'Menghitung subnetting IPv4 dan melakukan crimping kabel UTP sesuai standar TIA/EIA-568B dengan prosedur K3LH.',
      materi: 'IPv4 Subnetting, Crimping UTP, K3LH Bengkel',
      jp: 18,
      profil: 'Bernalar Kritis, Teliti, Mandiri'
    }
  ],

  // Program Semester (distribusi minggu)
  promesAllocations: {
    'ATP01': ['Juli 2026-M3', 'Juli 2026-M4'],
    'ATP02': ['Agustus 2026-M1', 'Agustus 2026-M2', 'Agustus 2026-M3'],
    'ATP03': ['Agustus 2026-M1', 'Agustus 2026-M2', 'Agustus 2026-M3'],
    'ATP04': ['September 2026-M1', 'September 2026-M2', 'September 2026-M3']
  },

  // Modul Ajar
  modulAjarList: [
    {
      id: 'MA01',
      judul: 'Perancangan Basis Data Relasional & SQL untuk Sistem Informasi',
      mapel: 'Pemrograman Web & Basis Data',
      faseKelas: 'Fase F / XI PPLG 1',
      penyusun: 'Budi Santoso, S.Kom., M.Pd.',
      alokasiWaktu: '16 JP (4 Pertemuan @ 4 JP)',
      modelPembelajaran: 'Project Based Learning (PjBL) - Teaching Factory',
      profilPelajar: 'Beriman & Bertakwa, Bernalar Kritis, Kreatif, Etos Kerja Muhammadiyah',
      kompetensiAwal: 'Peserta didik telah memahami konsep dasar tipe data, tabel, dan logika pemrograman dasar.',
      saranaPrasarana: 'Lab Komputer PPLG, Proyektor, XAMPP/PostgreSQL, Draw.io / ERDPlus, LKPD Digital.',
      tujuanPembelajaran: 'Peserta didik mampu merancang ERD, melakukan normalisasi hingga 3NF, dan mengimplementasikan tabel relasional menggunakan SQL DDL.',
      pemahamanBermakna: 'Basis data yang terstruktur dengan baik adalah fondasi utama agar aplikasi bisnis tidak mengalami duplikasi data dan kesalahan transaksi.',
      pertanyaanPemantik: 'Apa yang terjadi jika data siswa, nilai, dan absensi disimpan dalam satu file spreadsheet tanpa relasi?',
      kegiatanPendahuluan: '1. Salam, doa bersama & tadarus singkat 5 menit (pembiasaan Muhammadiyah).\n2. Apersepsi studi kasus aplikasi kasir/absensi sekolah.\n3. Penyampaian tujuan pembelajaran dan asesmen.',
      kegiatanInti: '1. Pertanyaan Mendasar: Analisis kebutuhan data aplikasi Kantin Kejujuran SMK.\n2. Mendesain Perencanaan Proyek: Kelompok membuat ERD.\n3. Menyusun Jadwal & Eksplorasi: Normalisasi tabel 1NF-3NF.\n4. Praktik Lab: Implementasi SQL CREATE TABLE & Foreign Key.\n5. Uji Hasil & Presentasi Proyek.',
      kegiatanPenutup: '1. Refleksi pemahaman dan nilai amanah dalam menjaga integritas data.\n2. Umpan balik guru & tindak lanjut pertemuan berikutnya.\n3. Doa penutup majelis.',
      asesmen: 'Diagnostik (kuis awal), Formatif (observasi pembuatan ERD & LKPD), Sumatif (proyek database kantin sekolah).',
      pengayaanRemedial: 'Pengayaan: Membuat Stored Procedure/Trigger. Remedial: Bimbingan klinik desain ERD 2 entitas.'
    }
  ],

  // LKPD
  lkpdList: [
    {
      id: 'LKPD01',
      judul: 'LKPD 01: Merancang ERD & Implementasi DDL Database Perpustakaan',
      mapel: 'Pemrograman Web & Basis Data',
      kelas: 'XI PPLG 1',
      tujuan: 'Siswa mampu mengidentifikasi entitas, atribut, kardinalitas relasi, dan mengeksekusi perintah SQL DDL.',
      alatBahan: 'PC/Laptop Lab PPLG, DBMS (MySQL/SQLite), Aplikasi Diagram (Draw.io), Koneksi Intranet.',
      k3lh: 'Pastikan posisi duduk ergonomis, kabel daya tertata rapi, dan simpan berkala pekerjaan di folder kerja.',
      langkahKerja: '1. Baca studi kasus peminjaman buku Perpustakaan SMK Muhammadiyah.\n2. Tentukan minimal 4 entitas (Anggota, Buku, Petugas, Peminjaman).\n3. Gambarkan ERD lengkap dengan Primary Key dan Foreign Key.\n4. Tuliskan query SQL CREATE DATABASE dan CREATE TABLE.\n5. Eksekusi dan screenshot hasil struktur tabel.',
      pertanyaanAnalisis: '1. Mengapa relasi Many-to-Many antara Buku dan Peminjaman harus dipecah menjadi tabel detail?\n2. Apa dampak jika Foreign Key tidak menggunakan constraint ON DELETE RESTRICT?',
      rubrik: 'Ketepatan ERD (40%), Kelengkapan Normalisasi (30%), Eksekusi SQL bebas error (30%).'
    }
  ],

  // Asesmen & Nilai
  assessments: [
    { id: 'AS01', judul: 'Formatif 1: Desain ERD', mapel: 'Pemrograman Web & Basis Data', kelas: 'XI PPLG 1', jenis: 'Formatif', kktp: 75, tanggal: '2026-08-12' },
    { id: 'AS02', judul: 'Sumatif Tengah Semester', mapel: 'Al-Islam & Kemuhammadiyahan (Ismuba)', kelas: 'X PPLG 1', jenis: 'Sumatif', kktp: 78, tanggal: '2026-09-22' }
  ],

  grades: [
    { id: 'GR01', assessmentId: 'AS01', studentId: 'S008', nilai: 88, catatan: 'ERD rapi dan relasi tepat' },
    { id: 'GR02', assessmentId: 'AS01', studentId: 'S009', nilai: 72, catatan: 'Perlu perbaikan Foreign Key (Remedial)' },
    { id: 'GR03', assessmentId: 'AS02', studentId: 'S001', nilai: 90, catatan: 'Sangat baik memahami Teologi Al-Ma\'un' },
    { id: 'GR04', assessmentId: 'AS02', studentId: 'S002', nilai: 85, catatan: 'Aktif berdiskusi' }
  ],

  // Jurnal Mengajar
  journals: [
    {
      id: 'JR01',
      tanggal: '2026-12-19',
      guru: 'Budi Santoso, S.Kom., M.Pd.',
      kelas: 'XI PPLG 1',
      mapel: 'Pemrograman Web & Basis Data',
      jamKe: '1-4',
      kodeTp: 'PPLG-11.2',
      materi: 'Integrasi Fetch API & Penyimpanan LocalStorage pada Aplikasi Sekolah',
      hadir: 28,
      sakit: 1,
      izin: 1,
      alfa: 0,
      catatan: 'Siswa sangat antusias saat mencoba simulasi scan QR kartu pelajar.',
      refleksi: 'Waktu praktik perlu ditambah 15 menit untuk debugging CORS.'
    }
  ],

  // Absensi Guru
  teacherAttendance: [
    { id: 'AG01', tanggal: '2026-12-19', teacherId: 'G01', nama: 'Budi Santoso, S.Kom., M.Pd.', status: 'Hadir', jamMasuk: '06:52', jamPulang: '15:30', keterangan: 'Tepat waktu' },
    { id: 'AG02', tanggal: '2026-12-19', teacherId: 'G02', nama: 'Siti Aminah, S.Pd.I., M.Ag.', status: 'Hadir', jamMasuk: '06:58', jamPulang: '15:15', keterangan: 'Imam Dhuha & Mengajar' },
    { id: 'AG03', tanggal: '2026-12-19', teacherId: 'G03', nama: 'Rizky Pratama, S.T.', status: 'Dinas Luar', jamMasuk: '-', jamPulang: '-', keterangan: 'Pendampingan PKL Industri' }
  ],

  // Absensi Murid (termasuk hasil Scan Kartu Pelajar)
  studentAttendance: [
    { id: 'AM01', tanggal: '2026-12-19', studentId: 'S001', nis: '2627001', nama: 'Ahmad Zaki Al-Fatih', kelas: 'X PPLG 1', status: 'Hadir', waktuScan: '06:48:12', metode: 'Scan Kartu QR' },
    { id: 'AM02', tanggal: '2026-12-19', studentId: 'S002', nis: '2627002', nama: 'Aisyah Putri Ramadhani', kelas: 'X PPLG 1', status: 'Hadir', waktuScan: '06:51:05', metode: 'Scan Kartu QR' },
    { id: 'AM03', tanggal: '2026-12-19', studentId: 'S003', nis: '2627003', nama: 'Muhammad Farhan Hakim', kelas: 'X PPLG 1', status: 'Izin', waktuScan: '-', metode: 'Input Wali Kelas' }
  ],

  // Bank Soal Otomatis (dengan kunci & pembahasan)
  questionSets: [
    {
      id: 'QS01',
      judul: 'Latihan Sumatif Pemrograman Web & Basis Data (HOTS)',
      mapel: 'Pemrograman Web & Basis Data',
      fase: 'F',
      createdAt: '2026-12-18',
      questions: [
        {
          no: 1,
          tipe: 'Pilihan Ganda',
          level: 'C4 (Analisis)',
          soal: 'Sebuah tabel `peminjaman` memiliki kolom (id_pinjam, nis_siswa, nama_siswa, kode_buku, judul_buku). Masalah anomali apakah yang paling mungkin terjadi jika desain tabel tersebut tidak dinormalisasi?',
          opsi: [
            'A. Query SELECT menjadi lebih lambat karena indeks terlalu banyak',
            'B. Redundansi data nama_siswa dan judul_buku serta anomali update saat judul buku diubah',
            'C. Primary key tidak dapat dibuat pada tabel tersebut',
            'D. Database otomatis menolak input data siswa baru',
            'E. Foreign key tidak mendukung tipe data VARCHAR'
          ],
          kunci: 'B',
          pembahasan: 'Karena nama_siswa bergantung pada nis_siswa dan judul_buku bergantung pada kode_buku (ketergantungan transitif/parsial), penyimpanan dalam satu tabel menyebabkan duplikasi data (redundansi) dan update anomaly jika salah satu master berubah.'
        }
      ]
    }
  ],

  // Perencanaan Kegiatan Kokurikuler (P5 & Khas Muhammadiyah)
  kokurikulerList: [
    {
      id: 'KK01',
      nama: 'P5 Kebekerjaan & Techno-Preneurship Muhammadiyah',
      jenis: 'P5 (Projek Penguatan Profil Pelajar Pancasila)',
      tema: 'Kebekerjaan & Kewirausahaan Digital',
      dimensi: 'Mandiri, Kreatif, Bergotong Royong, Etos Kerja Islami',
      sasaran: 'Kelas X & XI Semua Jurusan',
      koordinator: 'Budi Santoso, S.Kom., M.Pd.',
      jadwal: '12 - 16 Oktober 2026 (Blok Sistem)',
      tahapan: '1. Temukan: Observasi peluang usaha jasa digital & bengkel sekitar sekolah.\n2. Bayangkan: Desain prototipe produk/jasa & business model canvas.\n3. Lakukan: Produksi & simulasi pemasaran digital.\n4. Bagikan: Expo Karya pada Milad Muhammadiyah.',
      anggaran: 'Rp 3.500.000 (BOS Kinerja / Komite)',
      status: 'Terjadwal',
      rubrik: 'Kolaborasi Tim (25%), Inovasi Produk (35%), Presentasi & Pemasaran (25%), Sikap Amanah (15%)'
    },
    {
      id: 'KK02',
      nama: 'Perkemahan Ceria Hizbul Wathan & Bhakti Sosial Al-Ma\'un',
      jenis: 'Kokurikuler Khas Muhammadiyah',
      tema: 'Kepemimpinan, Kemandirian & Kepedulian Sosial',
      dimensi: 'Beriman & Bertakwa, Berkebinekaan Global, Gotong Royong',
      sasaran: 'Kelas X (Wajib) & Dewan Kerabat',
      koordinator: 'Siti Aminah, S.Pd.I., M.Ag.',
      jadwal: '14 - 16 November 2026',
      tahapan: '1. Pembekalan PBB, tali-temali, dan P3K.\n2. Tadabbur alam & shalat berjamaah.\n3. Aksi sosial pembagian paket sembako untuk dhuafa sekitar bumi perkemahan.',
      anggaran: 'Rp 5.000.000',
      status: 'Persiapan',
      rubrik: 'Kedisiplinan (30%), Kerjasama Regu (35%), Kepedulian Sosial (35%)'
    }
  ]
};

export const DB = {
  get() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        this.save(defaultData);
        return JSON.parse(JSON.stringify(defaultData));
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error('Gagal membaca database:', e);
      return JSON.parse(JSON.stringify(defaultData));
    }
  },

  save(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  },

  update(mutatorFn) {
    const data = this.get();
    mutatorFn(data);
    this.save(data);
    return data;
  },

  reset() {
    const fresh = JSON.parse(JSON.stringify(defaultData));
    this.save(fresh);
    return fresh;
  },

  exportJSON() {
    return JSON.stringify(this.get(), null, 2);
  },

  importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed.school || !parsed.students || !parsed.teachers) {
      throw new Error('Format JSON database tidak valid.');
    }
    this.save(parsed);
    return parsed;
  }
};
