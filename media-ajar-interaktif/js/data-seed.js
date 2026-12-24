/**
 * ============================================================================
 * DATA AWAL (CONTOH PROTOTIPE) — MULTI-MAPEL DINAMIS (SKeMSA)
 * Guru dapat menambah Mata Pelajaran lain secara bebas (Informatika, DKV,
 * Kuliner, Perhotelan, Matematika, Ismuba, dll.) di menu Kelola Materi.
 * ============================================================================
 */

window.MEDIA_AJAR_SEED = {
  school: {
    nama: "SMK MUHAMMADIYAH DENPASAR",
    singkat: "SKeMSA",
    tahunAjaran: "2026/2027",
    guruDefault: "Guru Pengampu Mapel"
  },
  kelasList: ["XA", "XB", "XIA", "XIB", "XIIA", "XIIB"],
  mapelList: [
    {
      id: "informatika",
      nama: "Informatika",
      tingkat: "X",
      warna: "indigo",
      ikon: "cpu"
    },
    {
      id: "dkv",
      nama: "Desain Komunikasi Visual (DKV)",
      tingkat: "X",
      warna: "rose",
      ikon: "palette"
    }
  ],
  babList: [
    {
      id: "inf-bab-1",
      mapel: "informatika",
      kelas: "X",
      urutan: 1,
      judul: "Berpikir Komputasional & Sistem Bilangan Biner",
      subjudul: "Memahami cara komputer merepresentasikan data menggunakan angka 0 dan 1 serta 4 pilar berpikir komputasional.",
      materiTeks: "Berpikir komputasional (Computational Thinking) memiliki 4 pilar utama: Dekomposisi (memecah masalah besar menjadi bagian kecil), Pengenalan Pola (mencari kesamaan), Abstraksi (fokus pada inti masalah), dan Algoritma (langkah terurut). Komputer bekerja menggunakan sistem bilangan biner (basis 2: 0 dan 1) karena transistor bekerja seperti saklar OFF/ON. Nilai tempat 8-bit adalah 128, 64, 32, 16, 8, 4, 2, 1. Contoh: 00001010 = 8 + 2 = 10. Kode ASCII memetakan angka desimal ke karakter, misalnya 65 adalah huruf 'A'.",
      tujuanPembelajaran: [
        "Menjelaskan 4 pilar berpikir komputasional (Dekomposisi, Pengenalan Pola, Abstraksi, Algoritma).",
        "Mengonversi bilangan biner 8-bit menjadi bilangan desimal dan karakter ASCII.",
        "Menerapkan pemecahan masalah terstruktur dalam studi kasus sehari-hari."
      ],
      videoUrl: "https://www.youtube.com/watch?v=M41M9ATm49M",
      videoCheckpoints: [
        {
          waktu: "01:30",
          pertanyaan: "Mengapa komputer menggunakan sistem bilangan biner (0 dan 1)?",
          opsi: [
            "Karena lebih mudah dihafal manusia",
            "Karena rangkaian elektronik hanya mengenal dua kondisi: arus mati (0) dan menyala (1)",
            "Karena komputer tidak bisa menghitung lebih dari 1"
          ],
          jawabanBenar: 1,
          penjelasan: "Tepat! Transistor di dalam prosesor bekerja seperti saklar mikroskopis: OFF (0) dan ON (1)."
        },
        {
          waktu: "03:45",
          pertanyaan: "Berapakah nilai desimal dari bilangan biner 00001010?",
          opsi: ["8", "10", "12"],
          jawabanBenar: 1,
          penjelasan: "Benar! Bit posisi 8 (2³) + bit posisi 2 (2¹) = 8 + 2 = 10."
        }
      ],
      ringkasanKartu: [
        {
          ikon: "scissors",
          judul: "Dekomposisi",
          isi: "Memecah masalah besar dan kompleks menjadi bagian-bagian kecil agar lebih mudah dikelola dan diselesaikan."
        },
        {
          ikon: "scan-search",
          judul: "Pengenalan Pola",
          isi: "Mencari kesamaan, tren, atau keteraturan dari masalah yang ada agar solusi bisa digunakan ulang."
        },
        {
          ikon: "filter",
          judul: "Abstraksi",
          isi: "Fokus pada informasi penting saja dan mengabaikan detail yang tidak relevan dengan solusi."
        },
        {
          ikon: "list-ordered",
          judul: "Algoritma",
          isi: "Menyusun langkah-langkah logis yang berurutan dan jelas untuk menyelesaikan masalah."
        }
      ],
      labType: "binary-lab",
      lkpdList: [
        {
          id: "inf-bab-1-lkpd-1",
          kategori: "LKPD",
          judul: "LKPD 01 — Eksplorasi Bilangan Biner & Berpikir Komputasional",
          instruksi: "Gunakan Lab Biner di tab Mini-Lab jika diperlukan. Kerjakan soal pilihan ganda dan uraian di bawah ini dengan jujur, lalu klik Kumpulkan.",
          levelKognitif: "Campuran (C2 - C4 HOTS)",
          sumber: "Template Awal",
          soal: [
            {
              id: "q1",
              tipe: "pg",
              level: "C2 (Pemahaman)",
              bobot: 25,
              pertanyaan: "Proses memecah proyek pembuatan website sekolah menjadi bagian desain, konten, dan kode disebut...",
              opsi: ["Abstraksi", "Dekomposisi", "Pengenalan Pola", "Debugging"],
              kunci: 1,
              pembahasan: "Dekomposisi adalah memecah masalah kompleks menjadi sub-masalah kecil."
            },
            {
              id: "q2",
              tipe: "pg",
              level: "C3 (Aplikasi)",
              bobot: 25,
              pertanyaan: "Jika saklar 8-bit menunjukkan 00001101, maka nilai desimalnya adalah...",
              opsi: ["11", "12", "13", "15"],
              kunci: 2,
              pembahasan: "8 + 4 + 1 = 13."
            },
            {
              id: "q3",
              tipe: "uraian",
              level: "C4 (Analisis)",
              bobot: 30,
              pertanyaan: "Coba ubah tanggal lahir kamu (angka 1–31) ke dalam bentuk biner 8-bit menggunakan Lab Biner, lalu tuliskan hasilnya beserta langkah perhitungannya!",
              pembahasan: "Rubrik: Ketepatan hasil biner (50%) dan ketepatan penjumlahan nilai tempat (50%)."
            },
            {
              id: "q4",
              tipe: "link",
              level: "C5 (Praktik)",
              bobot: 20,
              pertanyaan: "Praktik: Tempelkan link dokumen/screenshot flowchart sederhana rutinitas pagi kamu (Google Drive / Canva).",
              pembahasan: "Rubrik: Alur logis dan simbol flowchart tepat."
            }
          ]
        },
        {
          id: "inf-bab-1-lat-1",
          kategori: "Latihan",
          judul: "Latihan Cepat 01 — Kuis Kilat 4 Pilar & ASCII",
          instruksi: "Latihan cepat pilihan ganda (dinilai otomatis 100%) untuk pemanasan atau evaluasi singkat di akhir jam pelajaran.",
          levelKognitif: "C2 - C3",
          sumber: "Template Awal",
          soal: [
            {
              id: "l1",
              tipe: "pg",
              level: "C2 (Pemahaman)",
              bobot: 50,
              pertanyaan: "Menyaring detail yang tidak penting agar fokus pada inti persoalan merupakan pilar...",
              opsi: ["Abstraksi", "Dekomposisi", "Algoritma", "Iterasi"],
              kunci: 0,
              pembahasan: "Abstraksi menyederhanakan masalah dengan hanya mengambil informasi penting."
            },
            {
              id: "l2",
              tipe: "pg",
              level: "C3 (Aplikasi)",
              bobot: 50,
              pertanyaan: "Pada tabel ASCII, bilangan desimal 65 (biner 01000001) merepresentasikan karakter...",
              opsi: ["Huruf 'a' kecil", "Huruf 'A' kapital", "Angka '1'", "Spasi"],
              kunci: 1,
              pembahasan: "Kode ASCII 65 adalah huruf 'A' kapital."
            }
          ]
        }
      ],
      published: true
    },
    {
      id: "dkv-bab-1",
      mapel: "dkv",
      kelas: "X",
      urutan: 1,
      judul: "Unsur Desain Grafis & Teori Harmoni Warna",
      subjudul: "Mengenal psikologi warna, roda warna, serta cara memadukan palet warna yang menarik dan komunikatif untuk poster DKV.",
      materiTeks: "Unsur dasar Desain Komunikasi Visual meliputi titik, garis, bidang, bentuk, tekstur, ruang, tipografi, dan warna. Warna memiliki 3 dimensi utama: Hue (jenis warna), Saturation (kepekatan), dan Lightness (terang-gelap). Harmoni warna pada roda warna: Komplementer (berseberangan 180 derajat, kontras tinggi untuk CTA/headline), Analogous (bersebelahan, harmonis & tenang), dan Triadic (berjarak 120 derajat, dinamis & seimbang). Kontras antara teks dan latar sangat penting demi keterbacaan (readability).",
      tujuanPembelajaran: [
        "Mengidentifikasi unsur dasar desain komunikasi visual (titik, garis, bidang, warna, ruang, tipografi).",
        "Membedakan skema warna Komplementer, Analogous, dan Triadic.",
        "Merancang kombinasi warna yang memiliki kontras keterbacaan baik untuk media poster."
      ],
      videoUrl: "https://www.youtube.com/watch?v=AvgCkHrcj90",
      videoCheckpoints: [
        {
          waktu: "01:20",
          pertanyaan: "Skema warna yang posisinya saling berseberangan di roda warna disebut...",
          opsi: ["Monokromatik", "Analogous", "Komplementer"],
          jawabanBenar: 2,
          penjelasan: "Benar! Warna komplementer menghasilkan kontras tinggi yang sangat efektif untuk menarik perhatian (call-to-action)."
        },
        {
          waktu: "03:10",
          pertanyaan: "Mengapa kontras antara warna teks dan latar belakang sangat penting dalam DKV?",
          opsi: [
            "Agar pesan mudah dibaca dengan cepat oleh audiens",
            "Agar file desain ukurannya lebih kecil",
            "Agar tinta printer lebih hemat"
          ],
          jawabanBenar: 0,
          penjelasan: "Tepat! Fungsi utama DKV adalah komunikasi visual—pesan harus terbaca jelas (legibility & readability)."
        }
      ],
      ringkasanKartu: [
        {
          ikon: "palette",
          judul: "Hue, Saturation, Lightness",
          isi: "Hue adalah jenis warna dasar, Saturation adalah kepekatan/intensitas warna, dan Lightness adalah tingkat terang-gelapnya."
        },
        {
          ikon: "contrast",
          judul: "Komplementer (Kontras Tinggi)",
          isi: "Dua warna berseberangan 180° di roda warna. Cocok untuk headline, tombol utama, atau poster promo yang mencolok."
        },
        {
          ikon: "sparkles",
          judul: "Analogous (Harmonis)",
          isi: "Tiga warna yang bersebelahan di roda warna. Memberi kesan tenang, menyatu, dan nyaman dilihat."
        },
        {
          ikon: "triangle",
          judul: "Triadic (Seimbang & Dinamis)",
          isi: "Tiga warna berjarak 120° membentuk segitiga. Memberi kesan ceria dan dinamis namun tetap seimbang."
        }
      ],
      labType: "color-lab",
      lkpdList: [
        {
          id: "dkv-bab-1-lkpd-1",
          kategori: "LKPD",
          judul: "LKPD 01 — Eksperimen Palet Warna & Analisis Poster",
          instruksi: "Cobalah meracik warna di Lab Teori Warna terlebih dahulu, perhatikan preview posternya, lalu jawab pertanyaan berikut.",
          levelKognitif: "Campuran (C2 - C5)",
          sumber: "Template Awal",
          soal: [
            {
              id: "q1",
              tipe: "pg",
              level: "C2 (Pemahaman)",
              bobot: 25,
              pertanyaan: "Skema warna yang menggunakan warna-warna bersebelahan pada roda warna untuk menciptakan kesan harmonis dan tenang adalah...",
              opsi: ["Komplementer", "Analogous", "Triadic", "Split-Complementary"],
              kunci: 1,
              pembahasan: "Analogous terdiri dari warna-warna yang bertetangga di roda warna."
            },
            {
              id: "q2",
              tipe: "pg",
              level: "C3 (Aplikasi)",
              bobot: 25,
              pertanyaan: "Jika kamu membuat poster acara lomba esports yang enerjik dan butuh kontras kuat, skema warna yang paling cocok adalah...",
              opsi: ["Komplementer", "Monokromatik pastel", "Abu-abu netral saja", "Tanpa kontras"],
              kunci: 0,
              pembahasan: "Warna komplementer memberikan kontras maksimal untuk visual yang enerjik."
            },
            {
              id: "q3",
              tipe: "uraian",
              level: "C4 (Analisis)",
              bobot: 25,
              pertanyaan: "Pilih satu palet warna dari Lab Teori Warna (tuliskan kode HEX-nya), lalu jelaskan produk/tema poster apa yang cocok menggunakan palet tersebut dan alasannya!",
              pembahasan: "Rubrik: Kode HEX valid, kesesuaian psikologi warna dengan tema poster."
            },
            {
              id: "q4",
              tipe: "link",
              level: "C5 (Mencipta)",
              bobot: 25,
              pertanyaan: "Karya Praktik: Tempelkan link hasil desain poster mini kamu (Canva / Figma / Google Drive) yang menerapkan palet warna pilihanmu.",
              pembahasan: "Rubrik: Harmoni warna, keterbacaan teks, dan komposisi."
            }
          ]
        }
      ],
      published: true
    }
  ],
  submissions: [
    {
      id: "sub-demo-1",
      babId: "inf-bab-1",
      lkpdId: "inf-bab-1-lkpd-1",
      lkpdJudul: "LKPD 01 — Eksplorasi Bilangan Biner & Berpikir Komputasional",
      mapel: "informatika",
      namaSiswa: "Putu Arya Pratama",
      nis: "26001",
      kelas: "XA",
      jawaban: {
        q1: 1,
        q2: 2,
        q3: "Tanggal lahir saya 19. Dalam biner 8-bit adalah 00010011 karena 16 + 2 + 1 = 19.",
        q4: "https://canva.com/design/contoh-flowchart-arya"
      },
      skorPg: 50,
      skorUraian: 45,
      nilaiAkhir: 95,
      catatanGuru: "Sangat baik! Perhitungan biner sudah tepat dan sistematis.",
      status: "graded",
      submittedAt: "2026-12-24T08:15:00.000Z"
    },
    {
      id: "sub-demo-2",
      babId: "dkv-bab-1",
      lkpdId: "dkv-bab-1-lkpd-1",
      lkpdJudul: "LKPD 01 — Eksperimen Palet Warna & Analisis Poster",
      mapel: "dkv",
      namaSiswa: "Ni Luh Sari Dewi",
      nis: "26002",
      kelas: "XA",
      jawaban: {
        q1: 1,
        q2: 0,
        q3: "Saya memilih warna utama #2563EB (Biru) dengan komplementer #EBAD25 (Kuning Emas) karena cocok untuk poster kegiatan sekolah agar terlihat profesional tapi tetap ceria.",
        q4: "https://canva.com/design/contoh-poster-sari"
      },
      skorPg: 50,
      skorUraian: 0,
      nilaiAkhir: 50,
      catatanGuru: "",
      status: "submitted",
      submittedAt: "2026-12-24T09:30:00.000Z"
    }
  ]
};
