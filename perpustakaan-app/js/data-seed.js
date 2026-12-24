/**
 * ============================================================================
 * DATA AWAL & KATALOG PDF GRATIS SMK (SIBI KEMENDIKBUDRISTEK)
 * Perpustakaan Digital & Sirkulasi SKeMSA â€” SMK Muhammadiyah Denpasar
 * ============================================================================
 */

window.PERPUS_SEED = {
  settings: {
    namaPerpus: "Perpustakaan SKeMSA",
    namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
    kepalaPerpus: "Pustakawan SKeMSA",
    lamaPinjamSiswa: 7,
    lamaPinjamGuru: 14,
    maksPinjamSiswa: 3,
    maksPinjamGuru: 5,
    dendaPerHari: 500
  },

  kategoriList: [
    "DKV & Desain",
    "Informatika & TI",
    "Kuliner / Tata Boga",
    "Perhotelan",
    "Umum SMK",
    "Al-Islam & Kemuhammadiyahan",
    "Fiksi & Literasi"
  ],

  // Koleksi awal perpustakaan (Fisik + E-Book PDF Resmi SMK)
  books: [
    {
      id: "BK-001",
      kode: "741.6/DKV/X",
      isbn: "978-623-388-012-1",
      judul: "Dasar-Dasar Desain Komunikasi Visual Kelas X SMK",
      penulis: "Tim Penulis Kemendikbudristek",
      penerbit: "Pusat Perbukuan Kemendikbudristek (SIBI)",
      tahun: "2022",
      kategori: "DKV & Desain",
      rak: "Rak A1 â€” Kejuruan DKV",
      format: "Keduanya",
      stokTotal: 15,
      stokTersedia: 14,
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-rose-600 to-orange-500",
      deskripsi: "Buku teks utama SMK Fase E memuat profil technopreneur DKV, sketsa & ilustrasi, tipografi, fotografi dasar, dan komputer grafis."
    },
    {
      id: "BK-002",
      kode: "004/INF/X",
      isbn: "978-602-244-506-7",
      judul: "Informatika untuk SMA/SMK Kelas X",
      penulis: "Mushthofa, dkk.",
      penerbit: "Pusat Perbukuan Kemendikbudristek (SIBI)",
      tahun: "2021",
      kategori: "Informatika & TI",
      rak: "Rak A2 â€” Informatika",
      format: "Keduanya",
      stokTotal: 20,
      stokTersedia: 19,
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-indigo-600 to-blue-600",
      deskripsi: "Materi berpikir komputasional, TIK, sistem komputer, jaringan komputer & internet, analisis data, algoritma dan pemrograman."
    },
    {
      id: "BK-003",
      kode: "641.5/KUL/X",
      isbn: "978-623-388-025-1",
      judul: "Dasar-Dasar Kuliner Kelas X SMK/MAK",
      penulis: "Nurul Hasbiana, dkk.",
      penerbit: "Pusat Perbukuan Kemendikbudristek (SIBI)",
      tahun: "2022",
      kategori: "Kuliner / Tata Boga",
      rak: "Rak B1 â€” Kejuruan Kuliner",
      format: "Keduanya",
      stokTotal: 12,
      stokTersedia: 12,
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-amber-600 to-orange-600",
      deskripsi: "Pengenalan industri kuliner, sanitasi higiene K3LH, teknik dasar pengolahan makanan, dan pelayanan makanan & minuman."
    },
    {
      id: "BK-004",
      kode: "647.9/HTL/X",
      isbn: "978-623-388-031-2",
      judul: "Dasar-Dasar Perhotelan Kelas X SMK/MAK",
      penulis: "Tim Penulis Kemendikbudristek",
      penerbit: "Pusat Perbukuan Kemendikbudristek (SIBI)",
      tahun: "2022",
      kategori: "Perhotelan",
      rak: "Rak B2 â€” Kejuruan Perhotelan",
      format: "Keduanya",
      stokTotal: 12,
      stokTersedia: 12,
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-teal-600 to-emerald-600",
      deskripsi: "Proses bisnis industri perhotelan, layanan prima (service excellence), front office, housekeeping, dan komunikasi hospitality."
    },
    {
      id: "BK-005",
      kode: "510/MTK/X",
      isbn: "978-602-244-526-5",
      judul: "Matematika untuk SMA/SMK Kelas X",
      penulis: "Dicky Susanto, dkk.",
      penerbit: "Pusat Perbukuan Kemendikbudristek (SIBI)",
      tahun: "2021",
      kategori: "Umum SMK",
      rak: "Rak C1 â€” Mapel Umum",
      format: "E-Book PDF",
      stokTotal: 99,
      stokTersedia: 99,
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-sky-600 to-indigo-600",
      deskripsi: "Eksponen dan logaritma, barisan dan deret, vektor, trigonometri, sistem persamaan linear, serta statistika dan peluang."
    },
    {
      id: "BK-006",
      kode: "297/ISM/X",
      isbn: "978-602-000-114-0",
      judul: "Pendidikan Al-Islam & Kemuhammadiyahan SMK Kelas X",
      penulis: "Majelis Dikdasmen PP Muhammadiyah",
      penerbit: "Suara Muhammadiyah",
      tahun: "2023",
      kategori: "Al-Islam & Kemuhammadiyahan",
      rak: "Rak D1 â€” Ismuba",
      format: "Fisik",
      stokTotal: 18,
      stokTersedia: 18,
      pdfUrl: "",
      coverColor: "from-emerald-700 to-teal-700",
      deskripsi: "Buku pegangan ciri khusus SMK Muhammadiyah: Aqidah, Akhlak, Ibadah, dan sejarah gerakan dakwah berkemajuan."
    }
  ],

  // Katalog Kurasi Buku PDF Gratis Resmi SMK (SIBI Kemendikbudristek) â€” Siap Impor 1-Klik!
  freeSmkPdfCatalog: [
    {
      kode: "741.6/DKV/X-2",
      isbn: "978-623-388-013-8",
      judul: "Dasar-Dasar Desain Komunikasi Visual Semester 2 SMK Kelas X",
      penulis: "Maylinda Ambarwati, dkk.",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2022",
      kategori: "DKV & Desain",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-pink-600 to-rose-500",
      deskripsi: "Lanjutan materi DKV: Tipografi, Fotografi Dasar, Komputer Grafis Vektor & Bitmap untuk siswa SMK."
    },
    {
      kode: "500/IPAS/X",
      isbn: "978-623-388-009-1",
      judul: "Projek Ilmu Pengetahuan Alam dan Sosial (IPAS) SMK Kelas X",
      penulis: "Tim Penulis Kemendikbudristek",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2022",
      kategori: "Umum SMK",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-emerald-600 to-cyan-600",
      deskripsi: "Buku teks utama Projek IPAS SMK Fase E berbasis konteks vokasi dan lingkungan sosial."
    },
    {
      kode: "499.2/BIND/X",
      isbn: "978-602-244-325-4",
      judul: "Cerdas Cergas Berbahasa dan Bersastra Indonesia SMA/SMK Kelas X",
      penulis: "Fadillah Tri Aulia & Sefi Indra Gumilar",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2021",
      kategori: "Umum SMK",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-blue-600 to-indigo-600",
      deskripsi: "Teks laporan hasil observasi, anekdot, hikayat, negosiasi, biografi, dan puisi untuk SMK."
    },
    {
      kode: "420/BING/X",
      isbn: "978-602-244-620-0",
      judul: "Bahasa Inggris: Work in Progress SMA/SMK Kelas X",
      penulis: "Budi Hermawan, dkk.",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2022",
      kategori: "Umum SMK",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-violet-600 to-purple-600",
      deskripsi: "Materi komunikasi Bahasa Inggris aktif untuk persiapan dunia kerja dan studi vokasi SMK."
    },
    {
      kode: "658/PKK/XI",
      isbn: "978-623-388-099-2",
      judul: "Projek Kreatif dan Kewirausahaan (PKK) SMK Kelas XI",
      penulis: "Tim Penulis Kemendikbudristek",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2023",
      kategori: "Umum SMK",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-amber-500 to-yellow-600",
      deskripsi: "Perencanaan usaha, desain produk, perhitungan HPP, pemasaran digital, dan HAKI bagi siswa SMK."
    },
    {
      kode: "641.8/KUL/XI",
      isbn: "978-623-388-071-8",
      judul: "Produk Pastry dan Bakery SMK Kuliner Fase F",
      penulis: "Tim Penulis Vokasi Kemendikbudristek",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2023",
      kategori: "Kuliner / Tata Boga",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-orange-600 to-red-500",
      deskripsi: "Teknik pengolahan adonan roti, kue kontinental, dekorasi pastry, dan standar higienitas dapur."
    },
    {
      kode: "647.9/HTL/XI",
      isbn: "978-623-388-088-6",
      judul: "Front Office & Housekeeping Operasional Perhotelan SMK Fase F",
      penulis: "Tim Penulis Vokasi Kemendikbudristek",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2023",
      kategori: "Perhotelan",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-teal-600 to-cyan-700",
      deskripsi: "Prosedur reservasi, check-in/out tamu, tata graha kamar hotel, dan pelayanan laundry profesional."
    },
    {
      kode: "005.1/INF/XI",
      isbn: "978-602-244-861-7",
      judul: "Informatika untuk SMA/SMK Kelas XI",
      penulis: "Auzi Asfarian, dkk.",
      penerbit: "SIBI Kemendikbudristek (Gratis Resmi)",
      tahun: "2021",
      kategori: "Informatika & TI",
      pdfUrl: "https://buku.kemendikdasmen.go.id/",
      coverColor: "from-indigo-700 to-slate-800",
      deskripsi: "Algoritma lanjutan, rekayasa perangkat lunak, jaringan, dan analisis data terapan."
    }
  ],

  loans: [
    {
      id: "LN-DEMO-1",
      bookId: "BK-001",
      bookJudul: "Dasar-Dasar Desain Komunikasi Visual Kelas X SMK",
      memberId: "SISWA-26001",
      memberNama: "Putu Arya Pratama",
      memberTipe: "Siswa",
      memberInfo: "XA",
      tglPinjam: "2026-12-20",
      tglJatuhTempo: "2026-12-27",
      tglKembali: null,
      denda: 0,
      status: "dipinjam"
    },
    {
      id: "LN-DEMO-2",
      bookId: "BK-002",
      bookJudul: "Informatika untuk SMA/SMK Kelas X",
      memberId: "SISWA-26002",
      memberNama: "Ni Luh Sari Dewi",
      memberTipe: "Siswa",
      memberInfo: "XA",
      tglPinjam: "2026-12-10",
      tglJatuhTempo: "2026-12-17",
      tglKembali: null,
      denda: 0,
      status: "dipinjam"
    }
  ]
};
