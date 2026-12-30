// Database Layer - Aplikasi Guru Ajar SKeMSA (SMK Muhammadiyah Denpasar)
// Terintegrasi otomatis dengan SIM Kesiswaan, Buku Guru, Kaur Kurikulum & Akun Portal SKeMSA

const DB_KEY = 'smk_muhammadiyah_guru_ajar_v1';
const INACTIVE_STUDENT_STATUSES = ['alumni', 'pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti', 'nonaktif', 'lulus'];

const SKEMSA_SCHOOL_DEFAULT = {
  nama: 'SMK Muhammadiyah Denpasar',
  npsn: '69987343',
  alamat: 'Jl. Batanta No. 80, Denpasar, Bali',
  kepalaSekolah: 'Dewa Made Edy Suprayitno, S.Pd., Gr',
  nbmKepsek: '1.197.982',
  tahunAjaran: '2026/2027',
  semesterAktif: 'Ganjil',
  kurikulum: 'Kurikulum Merdeka SMK (Terakreditasi A)'
};

const SKEMSA_TEACHERS_DEFAULT = [
  { id: 'G01', nama: 'Dewa Made Edy Suprayitno, S.Pd., Gr', nbm: '1.197.982', mapel: 'Bahasa Inggris / Kepala Sekolah', fase: 'E/F', status: 'GTY' },
  { id: 'G02', nama: 'Yadi Julian Bayhaki, SH., Gr', nbm: '1.441.079', mapel: 'Pendidikan Pancasila / Kaur Kurikulum', fase: 'E/F', status: 'GTY' },
  { id: 'G03', nama: 'Mahardjono, BA., SE', nbm: '-', mapel: 'Konsentrasi Keahlian Perhotelan / Kaprodi HTL', fase: 'E/F', status: 'GTY' },
  { id: 'G04', nama: 'Raden Alit Yulianto Dewa, A.Md., S.Sos', nbm: '-', mapel: 'Konsentrasi Keahlian Kuliner / Kaprodi KUL', fase: 'E/F', status: 'GTY' },
  { id: 'G05', nama: 'Siti Kurnia Ningsih, S.Kom', nbm: '-', mapel: 'Konsentrasi Keahlian DKV / Kaprodi DKV', fase: 'E/F', status: 'GTY' },
  { id: 'G06', nama: 'Hanif Fatul Disnaira Yusdiana, S.Par', nbm: '-', mapel: 'Dasar & Produktif Kuliner', fase: 'E/F', status: 'GTY' },
  { id: 'G07', nama: 'Ronny Irvano, S.Kom', nbm: '-', mapel: 'Informatika & DKV / Kaur Kesiswaan', fase: 'E/F', status: 'GTY' },
  { id: 'G08', nama: 'Dessy Erina Fitriyana, S.Pd.', nbm: '-', mapel: 'Bahasa Indonesia', fase: 'E/F', status: 'GTY' },
  { id: 'G09', nama: 'Brenda Ayu Cahyaningtyas, M.Pd', nbm: '-', mapel: 'Matematika Terapan SMK', fase: 'E/F', status: 'GTY' },
  { id: 'G10', nama: 'Ir. Erwin Mohammad Fauzi', nbm: '-', mapel: 'Kemuhammadiyahan & Sejarah', fase: 'E/F', status: 'GTY' },
  { id: 'G11', nama: 'Rika Ayu Fitriana, S.Psi', nbm: '-', mapel: 'Bahasa Arab, Bahasa Bali & BK', fase: 'E/F', status: 'GTY' }
];

const SKEMSA_CLASSES_DEFAULT = [
  { id: 'XA', nama: 'XA', jurusan: 'DKV / Kuliner / Perhotelan (Putri)', fase: 'E', waliKelas: 'Dessy Erina Fitriyana, S.Pd.' },
  { id: 'XB', nama: 'XB', jurusan: 'DKV / Kuliner / Perhotelan (Putra)', fase: 'E', waliKelas: 'Ronny Irvano, S.Kom' },
  { id: 'XIA', nama: 'XIA', jurusan: 'DKV / Kuliner / Perhotelan (Putri)', fase: 'F', waliKelas: 'Siti Kurnia Ningsih, S.Kom' },
  { id: 'XIB', nama: 'XIB', jurusan: 'DKV / Kuliner / Perhotelan (Putra)', fase: 'F', waliKelas: 'Hanif Fatul Disnaira Yusdiana, S.Par' },
  { id: 'XIIA', nama: 'XIIA', jurusan: 'DKV / Kuliner / Perhotelan (Putri)', fase: 'F', waliKelas: 'Dewa Made Edy Suprayitno, S.Pd., Gr' },
  { id: 'XIIB', nama: 'XIIB', jurusan: 'DKV / Kuliner / Perhotelan (Putra)', fase: 'F', waliKelas: 'Yadi Julian Bayhaki, SH., Gr' }
];

const SKEMSA_SUBJECTS_DEFAULT = [
  { id: 'M01', kode: 'DKV-F', nama: 'Desain Komunikasi Visual (DKV)', fase: 'E/F', jpPerMinggu: 8, kelompok: 'Kejuruan' },
  { id: 'M02', kode: 'KUL-F', nama: 'Konsentrasi Keahlian Kuliner', fase: 'E/F', jpPerMinggu: 8, kelompok: 'Kejuruan' },
  { id: 'M03', kode: 'HTL-F', nama: 'Konsentrasi Keahlian Perhotelan', fase: 'E/F', jpPerMinggu: 8, kelompok: 'Kejuruan' },
  { id: 'M04', kode: 'ISM-EF', nama: 'Al-Islam & Kemuhammadiyahan (Ismuba)', fase: 'E/F', jpPerMinggu: 3, kelompok: 'Ciri Khusus Muhammadiyah' },
  { id: 'M05', kode: 'MTK-EF', nama: 'Matematika', fase: 'E/F', jpPerMinggu: 4, kelompok: 'Umum' },
  { id: 'M06', kode: 'BIND-EF', nama: 'Bahasa Indonesia', fase: 'E/F', jpPerMinggu: 4, kelompok: 'Umum' },
  { id: 'M07', kode: 'BING-EF', nama: 'Bahasa Inggris Vokasi', fase: 'E/F', jpPerMinggu: 4, kelompok: 'Umum' },
  { id: 'M08', kode: 'INF-E', nama: 'Informatika', fase: 'E', jpPerMinggu: 4, kelompok: 'Umum/Dasar' },
  { id: 'M09', kode: 'PP-EF', nama: 'Pendidikan Pancasila', fase: 'E/F', jpPerMinggu: 2, kelompok: 'Umum' },
  { id: 'M10', kode: 'PKK-F', nama: 'Projek Kreatif dan Kewirausahaan (PKK)', fase: 'F', jpPerMinggu: 5, kelompok: 'Kejuruan' }
];

const defaultData = {
  school: { ...SKEMSA_SCHOOL_DEFAULT },
  teachers: JSON.parse(JSON.stringify(SKEMSA_TEACHERS_DEFAULT)),
  classes: JSON.parse(JSON.stringify(SKEMSA_CLASSES_DEFAULT)),
  students: [],
  subjects: JSON.parse(JSON.stringify(SKEMSA_SUBJECTS_DEFAULT)),

  calendarEvents: [
    { id: 'CAL01', tanggal: '2026-07-13', tanggalSelesai: '2026-07-15', judul: 'MPLS & Fortasi IPM SMK Muhammadiyah Denpasar', kategori: 'Kegiatan Sekolah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL02', tanggal: '2026-07-16', tanggalSelesai: '2026-07-16', judul: 'Awal Pembelajaran Efektif Semester Ganjil', kategori: 'Hari Efektif', efektif: true, semester: 'Ganjil' },
    { id: 'CAL03', tanggal: '2026-08-17', tanggalSelesai: '2026-08-17', judul: 'HUT Kemerdekaan RI ke-81', kategori: 'Libur Nasional', efektif: false, semester: 'Ganjil' },
    { id: 'CAL04', tanggal: '2026-09-21', tanggalSelesai: '2026-09-25', judul: 'Asesmen Sumatif Tengah Semester (ASTS) Ganjil', kategori: 'Asesmen', efektif: false, semester: 'Ganjil' },
    { id: 'CAL05', tanggal: '2026-10-12', tanggalSelesai: '2026-10-16', judul: 'Pekan Kokurikuler P5 & Hizbul Wathan Camp', kategori: 'Kokurikuler', efektif: false, semester: 'Ganjil' },
    { id: 'CAL06', tanggal: '2026-11-18', tanggalSelesai: '2026-11-18', judul: 'Milad Muhammadiyah ke-114 (Tabligh & Expo Karya SKeMSA)', kategori: 'Ciri Khusus Muhammadiyah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL07', tanggal: '2026-12-07', tanggalSelesai: '2026-12-12', judul: 'Asesmen Sumatif Akhir Semester (ASAS) Ganjil', kategori: 'Asesmen', efektif: false, semester: 'Ganjil' },
    { id: 'CAL08', tanggal: '2026-12-19', tanggalSelesai: '2026-12-19', judul: 'Pembagian Rapor Semester Ganjil', kategori: 'Kegiatan Sekolah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL09', tanggal: '2026-12-21', tanggalSelesai: '2027-01-02', judul: 'Libur Akhir Semester Ganjil', kategori: 'Libur Sekolah', efektif: false, semester: 'Ganjil' },
    { id: 'CAL10', tanggal: '2027-01-04', tanggalSelesai: '2027-01-04', judul: 'Awal Pembelajaran Efektif Semester Genap', kategori: 'Hari Efektif', efektif: true, semester: 'Genap' },
    { id: 'CAL11', tanggal: '2027-03-08', tanggalSelesai: '2027-03-12', judul: 'ASTS Genap & Uji Kompetensi Keahlian (UKK) DKV/KUL/HTL', kategori: 'Asesmen', efektif: false, semester: 'Genap' },
    { id: 'CAL12', tanggal: '2027-06-07', tanggalSelesai: '2027-06-12', judul: 'Asesmen Sumatif Akhir Tahun (ASAT)', kategori: 'Asesmen', efektif: false, semester: 'Genap' }
  ],

  effectiveWeeks: [
    { bulan: 'Juli 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 2, efektif: 2, ket: 'Libur awal tahun & Fortasi IPM' },
    { bulan: 'Agustus 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'September 2026', semester: 'Ganjil', totalMinggu: 5, tidakEfektif: 1, efektif: 4, ket: '1 minggu ASTS Ganjil' },
    { bulan: 'Oktober 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 1, efektif: 3, ket: '1 minggu Pekan Kokurikuler P5' },
    { bulan: 'November 2026', semester: 'Ganjil', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Milad Muhammadiyah (1 hari)' },
    { bulan: 'Desember 2026', semester: 'Ganjil', totalMinggu: 5, tidakEfektif: 4, efektif: 1, ket: 'ASAS, Rapor, Libur Semester' },
    { bulan: 'Januari 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'Februari 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'Maret 2027', semester: 'Genap', totalMinggu: 5, tidakEfektif: 2, efektif: 3, ket: 'ASTS, UKK & Pesantren Ramadhan' },
    { bulan: 'April 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 1, efektif: 3, ket: 'Libur Idul Fitri' },
    { bulan: 'Mei 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 0, efektif: 4, ket: 'Efektif penuh' },
    { bulan: 'Juni 2027', semester: 'Genap', totalMinggu: 4, tidakEfektif: 3, efektif: 1, ket: 'ASAT, Classmeeting, Rapor' }
  ],

  cpList: [
    {
      id: 'CP01',
      mapel: 'Desain Komunikasi Visual (DKV)',
      fase: 'F',
      elemen: 'Karya Desain & Pra-Cetak Industri',
      deskripsi: 'Pada akhir fase F, peserta didik mampu merancang identitas visual, layout publikasi, dan menyiapkan file pra-cetak (CMYK/300 DPI) sesuai brief klien dan standar industri kreatif.'
    },
    {
      id: 'CP02',
      mapel: 'Konsentrasi Keahlian Perhotelan',
      fase: 'F',
      elemen: 'Front Office, Housekeeping & Food Beverage Service',
      deskripsi: 'Peserta didik mampu melaksanakan operasional reservasi, check-in/check-out tamu pada Hotel PMS, penyiapan kamar sesuai SOP Housekeeping, serta layanan restoran standar hotel berbintang.'
    },
    {
      id: 'CP03',
      mapel: 'Konsentrasi Keahlian Kuliner',
      fase: 'F',
      elemen: 'Pengolahan Makanan, Pastry & Food Costing',
      deskripsi: 'Peserta didik mampu merencanakan resep standar, menghitung food cost (HPP), menerapkan K3LH & HACCP dapur, serta mengolah hidangan Nusantara dan Kontinental.'
    }
  ],

  atpList: [
    {
      id: 'ATP01',
      cpId: 'CP01',
      kodeTp: 'DKV-11.1',
      mapel: 'Desain Komunikasi Visual (DKV)',
      fase: 'F',
      semester: 'Ganjil',
      tujuan: 'Merancang poster promosi dan kemasan produk UMKM sesuai prinsip tipografi, warna, dan standar pra-cetak.',
      materi: 'Tipografi, Layout Grid, Color Mode CMYK, Bleed & Crop Marks',
      jp: 16,
      profil: 'Bernalar Kritis, Kreatif, Amanah'
    },
    {
      id: 'ATP02',
      cpId: 'CP02',
      kodeTp: 'HTL-11.1',
      mapel: 'Konsentrasi Keahlian Perhotelan',
      fase: 'F',
      semester: 'Ganjil',
      tujuan: 'Melaksanakan prosedur reservasi, registrasi check-in/out, dan penagihan folio tamu menggunakan sistem Hotel PMS.',
      materi: 'Room Rack, Check-In/Out, Folio Billing, Night Audit',
      jp: 20,
      profil: 'Mandiri, Komunikatif, Profesional'
    },
    {
      id: 'ATP03',
      cpId: 'CP03',
      kodeTp: 'KUL-11.1',
      mapel: 'Konsentrasi Keahlian Kuliner',
      fase: 'F',
      semester: 'Ganjil',
      tujuan: 'Menyusun standard recipe dan menghitung HPP (food costing) serta harga jual hidangan praktik.',
      materi: 'Standard Recipe, Yield & Waste, Food Costing, Plating',
      jp: 16,
      profil: 'Teliti, Kreatif, Berkemajuan'
    }
  ],

  promesAllocations: {
    'ATP01': ['Juli 2026-M3', 'Juli 2026-M4'],
    'ATP02': ['Agustus 2026-M1', 'Agustus 2026-M2', 'Agustus 2026-M3'],
    'ATP03': ['September 2026-M1', 'September 2026-M2']
  },

  modulAjarList: [
    {
      id: 'MA01',
      judul: 'Operasional Front Office & Reservasi pada Hotel PMS',
      mapel: 'Konsentrasi Keahlian Perhotelan',
      faseKelas: 'Fase F / XIB',
      penyusun: 'Mahardjono, BA., SE',
      alokasiWaktu: '16 JP (4 Pertemuan @ 4 JP)',
      modelPembelajaran: 'Project Based Learning (PjBL) - Lab Perhotelan SKeMSA',
      profilPelajar: 'Beriman & Bertakwa, Bernalar Kritis, Komunikatif, Etos Kerja Muhammadiyah',
      kompetensiAwal: 'Peserta didik memahami struktur organisasi hotel dan jenis-jenis kamar.',
      saranaPrasarana: 'Lab Perhotelan SKeMSA, Simulator Hotel PMS, Formulir Registrasi, EDC Simulator.',
      tujuanPembelajaran: 'Peserta didik mampu memproses reservasi FIT/Group/OTA, melakukan check-in/out, dan mencetak folio tamu tanpa kesalahan.',
      pemahamanBermakna: 'Ketelitian Front Office adalah kesan pertama dan terakhir tamu yang menentukan reputasi hotel.',
      pertanyaanPemantik: 'Bagaimana cara menangani tamu walk-in saat tipe kamar yang diminta penuh (overbooking)?',
      kegiatanPendahuluan: '1. Salam, doa bersama & tadarus singkat 5 menit.\n2. Apersepsi kasus pelayanan tamu hotel berbintang di Bali.\n3. Penyampaian tujuan pembelajaran dan rubrik praktik.',
      kegiatanInti: '1. Demonstrasi alur reservasi hingga checkout pada Lab Hotel PMS.\n2. Roleplay Front Desk Agent & Tamu (Bahasa Inggris & Indonesia).\n3. Input transaksi folio, charge F&B/Laundry, dan pembayaran.\n4. Evaluasi ketepatan data dan grooming.',
      kegiatanPenutup: '1. Refleksi layanan prima & nilai amanah.\n2. Umpan balik guru dan tindak lanjut.\n3. Doa penutup.',
      asesmen: 'Diagnostik (tanya jawab), Formatif (observasi roleplay & PMS), Sumatif (simulasi UKK Front Office).',
      pengayaanRemedial: 'Pengayaan: Simulasi Night Audit & Complaint Handling. Remedial: Pendampingan input reservasi dasar.'
    }
  ],

  lkpdList: [
    {
      id: 'LKPD01',
      judul: 'LKPD 01: Praktik Check-In, Folio Billing & Room Inspection Lab Perhotelan',
      mapel: 'Konsentrasi Keahlian Perhotelan',
      kelas: 'XIB',
      tujuan: 'Siswa mampu memproses reservasi tamu baru, melakukan check-in, dan menyelesaikan tagihan folio di Hotel PMS Simulator.',
      alatBahan: 'Komputer Lab Perhotelan, Aplikasi SKeMSA Hotel PMS, Lembar Checklist Grooming.',
      k3lh: 'Gunakan seragam praktik rapi (grooming standar hotel) dan jaga kebersihan meja kerja Front Desk.',
      langkahKerja: '1. Buka SKeMSA Student Lab Hub > Lab Perhotelan.\n2. Buat 1 reservasi baru (FIT/OTA) untuk 2 malam.\n3. Lakukan proses Check-In dan berikan nomor kamar yang berstatus VC (Vacant Clean).\n4. Tambahkan 1 transaksi Room Service / Laundry ke folio tamu.\n5. Lakukan Check-Out dan cetak bukti folio.',
      pertanyaanAnalisis: '1. Mengapa kamar berstatus VD (Vacant Dirty) tidak boleh langsung diberikan ke tamu?\n2. Bagaimana cara menghitung Service Charge 10% dan PB1 11% pada tagihan hotel?',
      rubrik: 'Ketepatan Input PMS (40%), Grooming & Etika Komunikasi (30%), Ketepatan Perhitungan Folio (30%).'
    }
  ],

  assessments: [
    { id: 'AS01', judul: 'Formatif 1: Praktik Lab Kejuruan', mapel: 'Desain Komunikasi Visual (DKV)', kelas: 'XIA', jenis: 'Formatif', kktp: 75, tanggal: '2026-08-12' },
    { id: 'AS02', judul: 'Sumatif Tengah Semester', mapel: 'Al-Islam & Kemuhammadiyahan (Ismuba)', kelas: 'XA', jenis: 'Sumatif', kktp: 78, tanggal: '2026-09-22' }
  ],

  grades: [],
  journals: [],
  teacherAttendance: [],
  studentAttendance: [],
  questionSets: [
    {
      id: 'QS01',
      judul: 'Latihan Sumatif Vokasi & Pelayanan Prima SMK Muhammadiyah Denpasar',
      mapel: 'Konsentrasi Keahlian Perhotelan',
      fase: 'F',
      createdAt: '2026-12-18',
      questions: [
        {
          no: 1,
          tipe: 'Pilihan Ganda',
          level: 'C4 (Analisis)',
          soal: 'Seorang tamu datang lebih awal (early check-in) pukul 10.00 WITA, namun kamar yang dipesan masih berstatus VD (Vacant Dirty). Tindakan Front Desk Agent yang paling tepat sesuai SOP adalah...',
          opsi: [
            'A. Langsung memberikan kunci kamar agar tamu tidak menunggu',
            'B. Menolak tamu dan meminta kembali pukul 14.00 tanpa solusi',
            'C. Mempersilakan tamu menunggu di lounge dengan welcome drink, menitipkan bagasi ke Bellboy, dan berkoordinasi dengan Housekeeping untuk rush room',
            'D. Meminta tamu membersihkan kamar sendiri',
            'E. Membatalkan reservasi secara sepihak'
          ],
          kunci: 'C',
          pembahasan: 'Sesuai SOP Front Office, kamar VD tidak boleh dijual sebelum dibersihkan & diinspeksi. FDA memberikan pelayanan prima (welcome drink, luggage storage) serta koordinasi rush room dengan Housekeeping.'
        }
      ]
    }
  ],

  kokurikulerList: [
    {
      id: 'KK01',
      nama: 'P5 Kebekerjaan & Techno-Preneurship SKeMSA (DKV, Kuliner, Perhotelan)',
      jenis: 'P5 (Projek Penguatan Profil Pelajar Pancasila)',
      tema: 'Kebekerjaan & Kewirausahaan Vokasi',
      dimensi: 'Mandiri, Kreatif, Bergotong Royong, Etos Kerja Islami',
      sasaran: 'Kelas X & XI Semua Prodi (DKV, Kuliner, Perhotelan)',
      koordinator: 'Yadi Julian Bayhaki, SH., Gr',
      jadwal: '12 - 16 Oktober 2026 (Blok Sistem)',
      tahapan: '1. Temukan: Observasi peluang usaha kuliner, desain, dan hospitality di Denpasar.\n2. Bayangkan: Desain produk, kemasan DKV, dan layanan.\n3. Lakukan: Produksi & simulasi pemasaran.\n4. Bagikan: Expo Karya pada Milad Muhammadiyah.',
      anggaran: 'Rp 3.500.000 (BOS / Komite)',
      status: 'Terjadwal',
      rubrik: 'Kolaborasi Tim (25%), Inovasi Produk (35%), Presentasi & Pelayanan (25%), Sikap Amanah (15%)'
    },
    {
      id: 'KK02',
      nama: 'Perkemahan Ceria Hizbul Wathan & Bhakti Sosial Al-Ma\'un',
      jenis: 'Kokurikuler Khas Muhammadiyah',
      tema: 'Kepemimpinan, Kemandirian & Kepedulian Sosial',
      dimensi: 'Beriman & Bertakwa, Berkebinekaan Global, Gotong Royong',
      sasaran: 'Kelas X (Wajib) & IPM SKeMSA',
      koordinator: 'Ronny Irvano, S.Kom',
      jadwal: '14 - 16 November 2026',
      tahapan: '1. Pembekalan PBB, tali-temali, dan P3K.\n2. Tadabbur alam & shalat berjamaah.\n3. Aksi sosial pembagian paket sembako untuk dhuafa.',
      anggaran: 'Rp 5.000.000',
      status: 'Persiapan',
      rubrik: 'Kedisiplinan (30%), Kerjasama Regu (35%), Kepedulian Sosial (35%)'
    }
  ],
  syncMeta: {
    lastSync: null,
    bukuGuruJournals: 0,
    bukuGuruAssignments: 0
  }
};

function readActiveKesiswaanStudents() {
  try {
    const raw = localStorage.getItem('kesiswaan_master_students') || localStorage.getItem('kesiswaan_master_students_v3');
    let list = raw ? JSON.parse(raw) : [];
    if ((!Array.isArray(list) || list.length === 0) && typeof window !== 'undefined' && Array.isArray(window.masterStudents)) {
      list = window.masterStudents;
    }
    if (!Array.isArray(list)) return [];
    return list
      .filter(s => {
        if (!s || !s.nama) return false;
        const st = String(s.status || 'aktif').trim().toLowerCase();
        const kls = String(s.kelas || '').trim().toLowerCase();
        return !INACTIVE_STUDENT_STATUSES.includes(st) && kls !== 'alumni';
      })
      .map(s => {
        const nisStr = String(s.nis || '').trim();
        const kls = String(s.kelas || 'XA').replace(/\s+/g, '').toUpperCase();
        const prodiRaw = String(s.prodi || '').trim().toUpperCase();
        const prodi = prodiRaw === 'PH' ? 'HTL' : prodiRaw;
        return {
          id: `S-${nisStr}`,
          nis: nisStr,
          nisn: String(s.nisn || s.nis || ''),
          nama: String(s.nama || '').trim(),
          kelasId: kls,
          kelas: kls,
          prodi: prodi || '-',
          jk: kls.endsWith('A') ? 'P' : 'L',
          qrCode: `SMKM-${nisStr}`
        };
      })
      .sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama, 'id'));
  } catch (_) {
    return [];
  }
}

function readRealSkemsaTeachers() {
  const byName = new Map();
  const addTeacher = (nama, nbm, mapel, status = 'GTY') => {
    const clean = String(nama || '').trim();
    if (!clean) return;
    const low = clean.toLowerCase();
    if (['administrator / kepala sekolah', 'bendahara sekolah', 'guru bk & kesiswaan', 'guru mapel skemsa', 'guru mapel produktif', 'staf tu & perpustakaan', 'kaprodi dkv', 'kaprodi kuliner', 'kaprodi perhotelan'].includes(low)) return;
    if (low.includes('budi santoso') || low.includes('siti aminah') || low.includes('rizky pratama') || low.includes('dewi lestari') || low.includes('hendra wijaya')) return;
    const key = low.replace(/[^a-z0-9]/g, '');
    if (!byName.has(key)) {
      byName.set(key, {
        id: 'G' + String(byName.size + 1).padStart(2, '0'),
        nama: clean,
        nbm: String(nbm || '-').trim() || '-',
        mapel: String(mapel || 'Guru Mapel SKeMSA').trim(),
        fase: 'E/F',
        status
      });
    } else if (mapel && byName.get(key).mapel === 'Guru Mapel SKeMSA') {
      byName.get(key).mapel = String(mapel).trim();
    }
  };

  // 1. Dari akun portal resmi SKeMSA (localStorage atau konstanta global)
  try {
    const rawUsers = localStorage.getItem('smkm_portal_users_v1');
    const users = rawUsers ? JSON.parse(rawUsers) : (typeof window !== 'undefined' && Array.isArray(window.SKEMSA_REAL_TEACHER_ACCOUNTS) ? window.SKEMSA_REAL_TEACHER_ACCOUNTS : []);
    if (Array.isArray(users)) {
      users.forEach(u => {
        if (!u || !u.nama) return;
        const isRealTeacher = u.staffCategory === 'guru' || String(u.id || '').startsWith('usr-guru-');
        if (isRealTeacher) addTeacher(u.nama, u.nbm, u.jabatan || 'Guru Mapel', 'GTY');
      });
    }
  } catch (_) {}

  // 2. Fallback guru default SKeMSA (11 guru resmi)
  SKEMSA_TEACHERS_DEFAULT.forEach(t => addTeacher(t.nama, t.nbm, t.mapel, t.status));

  // 3. Tambahan guru dari SIM Kaur Kurikulum (jika ada guru baru ditambahkan)
  try {
    const kurRaw = localStorage.getItem('smkm_kurikulum_state_v1');
    if (kurRaw) {
      const kur = JSON.parse(kurRaw);
      (kur.teachers || kur.guruList || []).forEach(g => {
        addTeacher(g.nama || g.name, g.nbm || g.nip, g.mapel || g.jabatan || 'Guru Mapel', g.status || 'GTY');
      });
      (kur.assignments || kur.pembagianTugas || []).forEach(a => {
        if (a && a.guru) addTeacher(a.guru, '-', a.mapel || 'Guru Mapel', 'GTY');
      });
    }
  } catch (_) {}

  // 4. Tambahan guru & data dari Buku Guru (semua kunci smkm_buku_guru_*)
  const bukuGuruStats = { assignments: 0, journals: 0, subjectNames: new Set() };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || (!k.startsWith('smkm_buku_guru_user_') && k !== 'smkm_buku_guru_state_v1')) continue;
      const bg = JSON.parse(localStorage.getItem(k) || 'null');
      if (!bg) continue;
      if (Array.isArray(bg.assignments)) {
        bg.assignments.forEach(a => {
          if (!a) return;
          bukuGuruStats.assignments++;
          if (a.guru) addTeacher(a.guru, '-', a.mapel || 'Guru Mapel', 'GTY');
          if (a.mapel) bukuGuruStats.subjectNames.add(String(a.mapel).trim());
        });
      }
      if (bg.absensi && typeof bg.absensi === 'object') {
        Object.values(bg.absensi).forEach(byDate => {
          if (byDate && typeof byDate === 'object') {
            bukuGuruStats.journals += Object.keys(byDate).length;
          }
        });
      }
    }
  } catch (_) {}

  return { teachers: Array.from(byName.values()), bukuGuruStats };
}

function isLegacyDummyData(data) {
  if (!data || !data.school) return true;
  const schoolName = String(data.school.nama || '').toLowerCase();
  if (schoolName.includes('muhammadiyah 1') || schoolName.includes('berkemajuan')) return true;
  if (String(data.school.alamat || '').toLowerCase().includes('yogyakarta')) return true;
  if (Array.isArray(data.teachers) && data.teachers.some(t => String(t.nama || '').includes('Budi Santoso'))) return true;
  if (Array.isArray(data.classes) && data.classes.some(c => String(c.nama || '').includes('PPLG'))) return true;
  return false;
}

export const DB = {
  get() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const fresh = JSON.parse(JSON.stringify(defaultData));
        this._applyLiveSync(fresh);
        this.save(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (isLegacyDummyData(parsed)) {
        // Migrasi otomatis dari data dummy lama (SMK Muhammadiyah 1 / 5 guru / 10 siswa) ke data resmi SKeMSA Denpasar
        parsed.school = { ...SKEMSA_SCHOOL_DEFAULT };
        parsed.classes = JSON.parse(JSON.stringify(SKEMSA_CLASSES_DEFAULT));
        parsed.subjects = JSON.parse(JSON.stringify(SKEMSA_SUBJECTS_DEFAULT));
        parsed.teachers = [];
        parsed.students = [];
        parsed.teacherAttendance = [];
        parsed.studentAttendance = [];
        parsed.journals = [];
        parsed.grades = [];
        this._applyLiveSync(parsed);
        this.save(parsed);
        return parsed;
      }
      // Pastikan siswa & guru selalu up-to-date dengan Kesiswaan & Buku Guru
      const changed = this._applyLiveSync(parsed);
      if (changed) this.save(parsed);
      return parsed;
    } catch (e) {
      console.error('Gagal membaca database:', e);
      const fresh = JSON.parse(JSON.stringify(defaultData));
      this._applyLiveSync(fresh);
      return fresh;
    }
  },

  _applyLiveSync(data) {
    let changed = false;

    // Tahun Ajaran global
    try {
      const globalTa = localStorage.getItem('smkm_global_tahun_ajaran');
      if (globalTa && data.school && data.school.tahunAjaran !== globalTa) {
        data.school.tahunAjaran = globalTa;
        changed = true;
      }
    } catch (_) {}

    // Sinkron siswa aktif (misal 93 siswa dari SIM Kesiswaan)
    const activeStudents = readActiveKesiswaanStudents();
    if (activeStudents.length > 0) {
      const prevSig = Array.isArray(data.students) ? `${data.students.length}:${data.students[0]?.nis || ''}` : '';
      const nextSig = `${activeStudents.length}:${activeStudents[0]?.nis || ''}`;
      if (prevSig !== nextSig) {
        data.students = activeStudents;
        changed = true;
      }
    }

    // Sinkron guru resmi SKeMSA (Portal + Kurikulum + Buku Guru)
    const { teachers, bukuGuruStats } = readRealSkemsaTeachers();
    if (teachers.length > 0) {
      const prevTeacherCount = Array.isArray(data.teachers) ? data.teachers.length : 0;
      const hasLegacyTeacher = Array.isArray(data.teachers) && data.teachers.some(t => String(t.nama || '').includes('Budi Santoso'));
      if (hasLegacyTeacher || prevTeacherCount < teachers.length || prevTeacherCount === 0) {
        data.teachers = teachers;
        changed = true;
      }
    }

    // Sinkron kelas aktif berdasarkan siswa aktif
    if (!Array.isArray(data.classes) || data.classes.length === 0) {
      data.classes = JSON.parse(JSON.stringify(SKEMSA_CLASSES_DEFAULT));
      changed = true;
    }

    data.syncMeta = {
      lastSync: new Date().toISOString(),
      bukuGuruJournals: bukuGuruStats.journals,
      bukuGuruAssignments: bukuGuruStats.assignments
    };

    return changed;
  },

  syncFromSkemsaMaster() {
    const data = this.get();
    // Paksa refresh penuh dari Kesiswaan, Portal, Kurikulum & Buku Guru
    data.school = { ...SKEMSA_SCHOOL_DEFAULT, ...(data.school || {}), nama: SKEMSA_SCHOOL_DEFAULT.nama, npsn: SKEMSA_SCHOOL_DEFAULT.npsn, alamat: SKEMSA_SCHOOL_DEFAULT.alamat, kepalaSekolah: SKEMSA_SCHOOL_DEFAULT.kepalaSekolah, nbmKepsek: SKEMSA_SCHOOL_DEFAULT.nbmKepsek };
    const activeStudents = readActiveKesiswaanStudents();
    if (activeStudents.length > 0) data.students = activeStudents;
    const { teachers, bukuGuruStats } = readRealSkemsaTeachers();
    if (teachers.length > 0) data.teachers = teachers;
    data.syncMeta = {
      lastSync: new Date().toISOString(),
      bukuGuruJournals: bukuGuruStats.journals,
      bukuGuruAssignments: bukuGuruStats.assignments
    };
    this.save(data);
    return data;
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
    this._applyLiveSync(fresh);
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
