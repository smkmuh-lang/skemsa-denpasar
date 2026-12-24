/**
 * ============================================================================
 * SIM KESISWAAN & KEDISIPLINAN - DATA MASTER & DEFAULT STATE
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 */

    // ------------------------------------------
    // 1. DATA MASTER SISWA (LENGKAP DARI EXCEL)
    // ------------------------------------------
    let masterStudents = [
      { nis: 1000, nama: "Aisyah Mutmainnah", kelas: "XIIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561000" },
      { nis: 1001, nama: "Aulya Rahmania Putri", kelas: "XIIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561001" },
      { nis: 1002, nama: "Ayu Cantika Dewi", kelas: "XIIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561002" },
      { nis: 1003, nama: "Chelsea Aqueena Fayza Khanza", kelas: "XIIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561003" },
      { nis: 1004, nama: "Inggid Nurhasanah", kelas: "XIIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561004" },
      { nis: 1005, nama: "Khaila Andwita Afiffa Putri", kelas: "XIIA", prodi: "DKV", saldoAwal: 1000, plus: 250, minus: 0, status: "aktif", telp: "081234561005" },
      { nis: 1006, nama: "Nazliya Khumairoh", kelas: "XIIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561006" },
      { nis: 1007, nama: "Rachelia Az-Zahra Syarief", kelas: "XIIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561007" },
      { nis: 1008, nama: "Riska Nurhaliza", kelas: "XIIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561008" },
      { nis: 1009, nama: "Sakinah Balqis", kelas: "XIIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561009" },
      { nis: 1010, nama: "Sakinah Bibi", kelas: "XIIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561010" },
      { nis: 1011, nama: "Ahmad Tsafir Karim", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561011" },
      { nis: 1012, nama: "Azzam Arkana Arifin", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 250, minus: 0, status: "aktif", telp: "081234561012" },
      { nis: 1013, nama: "Dimas Swara Adziansyah", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561013" },
      { nis: 1014, nama: "Halim Kamil Hakim", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561014" },
      { nis: 1015, nama: "Muhammad Ardy Fajar", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561015" },
      { nis: 1016, nama: "Muhammad Fatiruzzaman", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561016" },
      { nis: 1017, nama: "Muhammad Kanzun Afdaluddin", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561017" },
      { nis: 1018, nama: "Radita Wisnu Achmad Vicheza", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561018" },
      { nis: 1019, nama: "Syauqi Winata Rajanukman", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561019" },
      { nis: 1020, nama: "Rafly Rizky Andikha", kelas: "XIIB", prodi: "DKV", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561020" },
      { nis: 1021, nama: "Mohammad Okan Nanta", kelas: "XIIB", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561021" },
      { nis: 1022, nama: "Fatru Zein Bahtiar", kelas: "XIIB", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561022" },
      { nis: 1023, nama: "Azzam Nasyif Rafif", kelas: "XIIB", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561023" },
      { nis: 1024, nama: "Aisyah Tsabita Zaki", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561024" },
      { nis: 1025, nama: "Antika Pratiwi", kelas: "XIA", prodi: "KUL", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561025" },
      { nis: 1026, nama: "Aura Cahyani", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561026" },
      { nis: 1027, nama: "Ellisya Setyowati", kelas: "XIA", prodi: "KUL", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif", telp: "081234561027" },
      { nis: 1028, nama: "Faizza Varisa Putri", kelas: "XIA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561028" },
      { nis: 1029, nama: "Fitria Ramadhani", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561029" },
      { nis: 1030, nama: "Helma Diana Putri", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561030" },
      { nis: 1031, nama: "Helmi Liana Putri", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561031" },
      { nis: 1032, nama: "Jihan Makaila Rusli", kelas: "XIA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561032" },
      { nis: 1033, nama: "Marcia Rachma Angellita", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561033" },
      { nis: 1034, nama: "Vanessa Adelia Handayani", kelas: "XIA", prodi: "KUL", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561034" },
      { nis: 1035, nama: "Yuricha Udtyviani", kelas: "XIA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561035" },
      { nis: 1036, nama: "Zalva Naiara Putri", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561036" },
      { nis: 1037, nama: "Aira Rezki Azaria", kelas: "XIA", prodi: "DKV", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561037" },
      { nis: 1038, nama: "Abdullah Muhaemin", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif", telp: "081234561038" },
      { nis: 1039, nama: "Adam Putra Setiawan", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561039" },
      { nis: 1040, nama: "Alvino Gitara", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: -50, status: "aktif", telp: "081234561040" },
      { nis: 1041, nama: "Anggara Putra Purnama", kelas: "XIB", prodi: "PH", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561041" },
      { nis: 1042, nama: "Enggar Jati", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561042" },
      { nis: 1043, nama: "Ezra Tristan Xavier", kelas: "XIB", prodi: "PH", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif", telp: "081234561043" },
      { nis: 1044, nama: "Fardhan Ardiansyah Iskandar", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif", telp: "081234561044" },
      { nis: 1045, nama: "Irhas Kholil Ibrahim", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561045" },
      { nis: 1046, nama: "Muhamad Raffi Ramadani", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561046" },
      { nis: 1047, nama: "Muhammad Aditya Zaini", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif", telp: "081234561047" },
      { nis: 1048, nama: "Muhammad Febriansyah", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 50, minus: -200, status: "aktif", telp: "081234561048" },
      { nis: 1049, nama: "Muhammad Rasya Alif Putra", kelas: "XIB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: -300, status: "aktif", telp: "081234561049" },
      { nis: 1050, nama: "Muhammad Rizqy Luthfinza", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif", telp: "081234561050" },
      { nis: 1051, nama: "Panca Surya", kelas: "XIB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: -300, status: "aktif", telp: "081234561051" },
      { nis: 1052, nama: "Virgo Valiant Satriadirga", kelas: "XIB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561052" },
      { nis: 1053, nama: "Zainul Muhaimin", kelas: "XIB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561053" },
      { nis: 1054, nama: "Achmad Zidan Mubaroq", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561054" },
      { nis: 1055, nama: "Ahmad Ghifari", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561055" },
      { nis: 1056, nama: "Airlangga Dwi Pratama", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561056" },
      { nis: 1057, nama: "Arka Damar", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561057" },
      { nis: 1058, nama: "Arshavin Ezhar", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561058" },
      { nis: 1059, nama: "Asadzil nur Wahid", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561059" },
      { nis: 1060, nama: "Daffa Arfa Dhiya", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561060" },
      { nis: 1061, nama: "Daniel Ibra Maulana", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561061" },
      { nis: 1062, nama: "Faiz Faadhila", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561062" },
      { nis: 1063, nama: "Firman Putra Sadewa", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561063" },
      { nis: 1064, nama: "Galang Rinto Energy", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561064" },
      { nis: 1065, nama: "Gilang Pratama", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561065" },
      { nis: 1066, nama: "Kaisar Razaka Hassanal Syachtayanaf", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561066" },
      { nis: 1067, nama: "Ken Amoreno Firmansyah", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561067" },
      { nis: 1068, nama: "Maulana dewa Swastika Ismail", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561068" },
      { nis: 1069, nama: "Muhammad Andika Febriansyah", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561069" },
      { nis: 1070, nama: "Muhammad Furqon Nur Fadhil", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561070" },
      { nis: 1071, nama: "Muhammad Haikal Hidayat", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561071" },
      { nis: 1072, nama: "Muhammad Putra Yudistira", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561072" },
      { nis: 1073, nama: "Muhammad Reifansyah", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561073" },
      { nis: 1074, nama: "Muhammad Rizky Aditya", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561074" },
      { nis: 1075, nama: "Muhammad Yahya", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561075" },
      { nis: 1076, nama: "Nabil Zaky Arya Rukmana", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561076" },
      { nis: 1077, nama: "Fadil Ahmad Fauzan", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561077" },
      { nis: 1078, nama: "Rahmad Dany Septiono", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561078" },
      { nis: 1079, nama: "Randiathaa Nauval Fauzan", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561079" },
      { nis: 1080, nama: "Roid Azzam Askarulhaq", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561080" },
      { nis: 1081, nama: "Trea Awatara Putra", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561081" },
      { nis: 1082, nama: "Yusril Rizqy Maulana", kelas: "XB", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561082" },
      { nis: 1083, nama: "Muchamad Fadhilah Nur Alamsyah", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: -90, status: "aktif", telp: "081234561083" },
      { nis: 1084, nama: "Alicia Seftria Rahmadani", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561084" },
      { nis: 1085, nama: "Angel Christiane Rejeki", kelas: "XA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561085" },
      { nis: 1086, nama: "Muflika Aulia Nurhasanah", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561086" },
      { nis: 1087, nama: "Najwa Nuraini Mariya", kelas: "XA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561087" },
      { nis: 1088, nama: "Octa Seyla Mutia Rohma", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561088" },
      { nis: 1089, nama: "Riesty Aulia Putri", kelas: "XA", prodi: "DKV", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561089" },
      { nis: 1090, nama: "Salsabilla Zahra Ramadhani", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561090" },
      { nis: 1091, nama: "Shofia Nur Fauziah Arifin", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561091" },
      { nis: 1092, nama: "Syafira rezeki pandiangan", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561092" },
      { nis: 1093, nama: "Zakia Annora Kalea", kelas: "XA", prodi: "DKV", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561093" },
      { nis: 1094, nama: "Zeni Eka Ariyani", kelas: "XA", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561094" },
      { nis: 1095, nama: "Rifky Rasya Rahman", kelas: "XB", prodi: "KUL", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif", telp: "081234561095" },
      { nis: 1096, nama: "M Alfadillah", kelas: "XB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561096" },
      { nis: 1097, nama: "Alvian Andika", kelas: "XIB", prodi: "PH", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif", telp: "081234561097" }
    ];

    // ------------------------------------------
    // 2. KATALOG ATURAN POIN (T01 - T13 & P01 - P09)
    // ------------------------------------------
    const DEFAULT_NATIONAL_KATALOG_MERIT = [
      // 1. PELANGGARAN RINGAN (Ketertiban & Kerapian - Permendikbudristek 50/2022)
      { kode: "T01", nama: "Terlambat masuk sekolah / apel pagi tanpa alasan sah", kategori: "Ringan", tipe: "Pelanggaran", poin: -10 },
      { kode: "T02", nama: "Seragam / atribut / sepatu tidak lengkap atau rambut tidak sesuai aturan", kategori: "Ringan", tipe: "Pelanggaran", poin: -10 },
      { kode: "T03", nama: "Tidak melaksanakan piket / menjaga kebersihan kelas", kategori: "Ringan", tipe: "Pelanggaran", poin: -5 },
      { kode: "T04", nama: "Menggunakan HP / bermain game saat KBM tanpa izin guru", kategori: "Ringan", tipe: "Pelanggaran", poin: -15 },
      // 2. PELANGGARAN SEDANG (Kehadiran, Etika, Ibadah & K3LH SMK)
      { kode: "T05", nama: "Tidak mengikuti kegiatan Dhuha / Shalat Berjamaah di sekolah", kategori: "Sedang", tipe: "Pelanggaran", poin: -20 },
      { kode: "T06", nama: "Alpa / tidak hadir sekolah tanpa keterangan", kategori: "Sedang", tipe: "Pelanggaran", poin: -20 },
      { kode: "T07", nama: "Membolos jam pelajaran / keluar lingkungan sekolah tanpa izin", kategori: "Sedang", tipe: "Pelanggaran", poin: -30 },
      { kode: "T08", nama: "Tidak mematuhi standar K3LH / APD saat praktik di Lab atau Dapur", kategori: "Sedang", tipe: "Pelanggaran", poin: -25 },
      { kode: "T09", nama: "Menyontek / melakukan kecurangan saat ujian atau asesmen", kategori: "Sedang", tipe: "Pelanggaran", poin: -25 },
      { kode: "T10", nama: "Berkata kasar / tidak sopan atau tidak menaati perintah Guru/Staff", kategori: "Sedang", tipe: "Pelanggaran", poin: -35 },
      // 3. PELANGGARAN BERAT (Norma, Rokok, Perundungan & Etika PKL)
      { kode: "T11", nama: "Memalsukan tanda tangan orang tua / guru / dokumen sekolah", kategori: "Berat", tipe: "Pelanggaran", poin: -75 },
      { kode: "T12", nama: "Membawa atau menggunakan rokok, vape, liquid, atau korek api di sekolah", kategori: "Berat", tipe: "Pelanggaran", poin: -100 },
      { kode: "T13", nama: "Merusak sarana, prasarana, atau peralatan praktik sekolah", kategori: "Berat", tipe: "Pelanggaran", poin: -100 },
      { kode: "T14", nama: "Perundungan / Bullying (Verbal, Sosial, Siber / Cyberbullying - PPKSP)", kategori: "Berat", tipe: "Pelanggaran", poin: -100 },
      { kode: "T15", nama: "Berkelahi di lingkungan sekolah atau luar sekolah memakai seragam", kategori: "Berat", tipe: "Pelanggaran", poin: -150 },
      { kode: "T16", nama: "Pelanggaran etika berat saat Praktik Kerja Lapangan (PKL / Magang)", kategori: "Berat", tipe: "Pelanggaran", poin: -150 },
      // 4. PELANGGARAN SANGAT BERAT (Khusus PPKSP Permendikbudristek 46/2023 & Hukum)
      { kode: "T17", nama: "Pencurian / pemerasan / penipuan di lingkungan sekolah", kategori: "Sangat Berat", tipe: "Pelanggaran", poin: -250 },
      { kode: "T18", nama: "Membawa senjata tajam / kekerasan fisik berat / tawuran", kategori: "Sangat Berat", tipe: "Pelanggaran", poin: -300 },
      { kode: "T19", nama: "Dikeluarkan dari tempat Praktik Kerja Lapangan (PKL) karena pelanggaran berat", kategori: "Sangat Berat", tipe: "Pelanggaran", poin: -400 },
      { kode: "T20", nama: "Narkoba, Miras, Judi, Pornografi, atau Kekerasan Seksual (PPKSP 46/2023)", kategori: "Sangat Berat", tipe: "Pelanggaran", poin: -500 },
      // 5. PRESTASI & PEMULIHAN POIN (+ POIN)
      { kode: "P01", nama: "Menyetor hafalan surat Al-Qur'an (Target Keagamaan)", kategori: "Keagamaan", tipe: "Prestasi", poin: 25 },
      { kode: "P02", nama: "Aktif di Musholla, Imam Dhuha, Muadzin, Kultum, atau Petugas Upacara", kategori: "Keagamaan", tipe: "Prestasi", poin: 20 },
      { kode: "P03", nama: "Menyetor Hafalan 1 Juz Al-Qur'an (Tahfidz)", kategori: "Keagamaan", tipe: "Prestasi", poin: 75 },
      { kode: "P04", nama: "Juara Lomba Akademik / Vokasi / Olahraga / Seni Tingkat Sekolah", kategori: "Akademik", tipe: "Prestasi", poin: 25 },
      { kode: "P05", nama: "Juara Lomba (LKS / O2SN / FLS2N / ASEC / TS) Tingkat Kota/Kabupaten", kategori: "Akademik", tipe: "Prestasi", poin: 50 },
      { kode: "P06", nama: "Juara Lomba (LKS / O2SN / FLS2N / TS) Tingkat Provinsi", kategori: "Akademik", tipe: "Prestasi", poin: 100 },
      { kode: "P07", nama: "Juara Lomba Tingkat Nasional / Internasional", kategori: "Akademik", tipe: "Prestasi", poin: 200 },
      { kode: "P08", nama: "Lulus Sertifikasi Kompetensi (LSP/BNSP) predikat Kompeten Unggul", kategori: "Vokasi", tipe: "Prestasi", poin: 40 },
      { kode: "P09", nama: "Karya DKV / Kuliner / Perhotelan dipakai resmi sekolah atau pameran", kategori: "Vokasi", tipe: "Prestasi", poin: 30 },
      { kode: "P10", nama: "Evaluasi PKL / Magang Industri berpredikat Sangat Baik", kategori: "Vokasi", tipe: "Prestasi", poin: 50 },
      { kode: "P11", nama: "Pengurus Inti IPM / Ketua Kelas / Hizbul Wathan / Tapak Suci aktif 1 semester", kategori: "Organisasi", tipe: "Prestasi", poin: 40 },
      { kode: "P12", nama: "Panitia / Peserta aktif kegiatan resmi sekolah (Fortasi, ASEC, PHBI, Goes to School)", kategori: "Karakter", tipe: "Prestasi", poin: 25 },
      { kode: "P13", nama: "Kejujuran (menemukan & mengembalikan barang berharga) / Tindakan Terpuji", kategori: "Karakter", tipe: "Prestasi", poin: 25 },
      { kode: "P14", nama: "Kehadiran 100% (0 Alpa, 0 Terlambat) dalam 1 Semester", kategori: "Kedisiplinan", tipe: "Prestasi", poin: 30 },
      { kode: "P15", nama: "Pemulihan Poin (Menyelesaikan Kontrak Perilaku BK tanpa pelanggaran ulang)", kategori: "Pemulihan BK", tipe: "Prestasi", poin: 50 }
    ];
    let katalogPoinMerit = JSON.parse(JSON.stringify(DEFAULT_NATIONAL_KATALOG_MERIT));

    // ------------------------------------------
    // 3. LOG TRANSAKSI RIIL DARI EXCEL (50 TRANSAKSI)
    // ------------------------------------------
    let poinLogHistory = [
      { id: "TRX-0001", tgl: "2026-08-20", nama: "Khaila Andwita Afiffa Putri", nis: 1005, kelas: "XIIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Guru Piket" },
      { id: "TRX-0002", tgl: "2026-08-20", nama: "Azzam Arkana Arifin", nis: 1012, kelas: "XIIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0003", tgl: "2026-08-20", nama: "Rafly Rizky Andikha", nis: 1020, kelas: "XIIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0004", tgl: "2026-08-20", nama: "Khaila Andwita Afiffa Putri", nis: 1005, kelas: "XIIA", kode: "P06", ket: "Juara Lomba Tingkat kota/Nasional", nilai: 200, qty: 1, total: 200, pelapor: "Kesiswaan" },
      { id: "TRX-0005", tgl: "2026-08-20", nama: "Azzam Arkana Arifin", nis: 1012, kelas: "XIIB", kode: "P06", ket: "Juara Lomba Tingkat kota/Nasional", nilai: 200, qty: 1, total: 200, pelapor: "Kesiswaan" },
      { id: "TRX-0006", tgl: "2026-08-20", nama: "Zakia Annora Kalea", nis: 1093, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0007", tgl: "2026-08-31", nama: "Rifky Rasya Rahman", nis: 1095, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0008", tgl: "2026-08-31", nama: "Ken Amoreno Firmansyah", nis: 1067, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0009", tgl: "2026-08-31", nama: "Arka Damar", nis: 1057, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0010", tgl: "2026-08-31", nama: "Randiathaa Nauval Fauzan", nis: 1079, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0011", tgl: "2026-08-31", nama: "Firman Putra Sadewa", nis: 1063, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0012", tgl: "2026-08-31", nama: "Muhammad Furqon Nur Fadhil", nis: 1070, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0013", tgl: "2026-08-31", nama: "Anggara Putra Purnama", nis: 1041, kelas: "XIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0014", tgl: "2026-08-31", nama: "Muhammad Rizky Aditya", nis: 1074, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0015", tgl: "2026-08-31", nama: "Muhammad Yahya", nis: 1075, kelas: "XB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0016", tgl: "2026-08-31", nama: "Octa Seyla Mutia Rohma", nis: 1088, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0017", tgl: "2026-08-31", nama: "Syafira rezeki pandiangan", nis: 1092, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0018", tgl: "2026-08-31", nama: "Alicia Seftria Rahmadani", nis: 1084, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0019", tgl: "2026-08-31", nama: "Zeni Eka Ariyani", nis: 1094, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0020", tgl: "2026-08-31", nama: "Salsabilla Zahra Ramadhani", nis: 1090, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0021", tgl: "2026-08-31", nama: "Muflika Aulia Nurhasanah", nis: 1086, kelas: "XA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0022", tgl: "2026-08-31", nama: "Aira Rezki Azaria", nis: 1037, kelas: "XIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0023", tgl: "2026-08-31", nama: "Adam Putra Setiawan", nis: 1039, kelas: "XIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0024", tgl: "2026-08-31", nama: "Muhammad Rizqy Luthfinza", nis: 1050, kelas: "XIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0025", tgl: "2026-08-31", nama: "Vanessa Adelia Handayani", nis: 1034, kelas: "XIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0026", tgl: "2026-08-31", nama: "Irhas Kholil Ibrahim", nis: 1045, kelas: "XIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0027", tgl: "2026-08-31", nama: "Muhamad Raffi Ramadani", nis: 1046, kelas: "XIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0028", tgl: "2026-08-31", nama: "Muhammad Febriansyah", nis: 1048, kelas: "XIB", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0029", tgl: "2026-08-31", nama: "Antika Pratiwi", nis: 1025, kelas: "XIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0030", tgl: "2026-08-31", nama: "Jihan Makaila Rusli", nis: 1032, kelas: "XIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0031", tgl: "2026-08-31", nama: "Aisyah Tsabita Zaki", nis: 1024, kelas: "XIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0032", tgl: "2026-08-31", nama: "Yuricha Udtyviani", nis: 1035, kelas: "XIA", kode: "P05", ket: "Aktif Mengikuti Kegiatan Sekolah", nilai: 50, qty: 1, total: 50, pelapor: "Kesiswaan" },
      { id: "TRX-0033", tgl: "2026-08-01", nama: "Muhammad Rizqy Luthfinza", nis: 1050, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0034", tgl: "2026-08-01", nama: "Vanessa Adelia Handayani", nis: 1034, kelas: "XIA", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0035", tgl: "2026-08-01", nama: "Irhas Kholil Ibrahim", nis: 1045, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0036", tgl: "2026-08-01", nama: "Muhammad Aditya Zaini", nis: 1047, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0037", tgl: "2026-08-01", nama: "Muhamad Raffi Ramadani", nis: 1046, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0038", tgl: "2026-08-01", nama: "Aisyah Tsabita Zaki", nis: 1024, kelas: "XIA", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0039", tgl: "2026-08-01", nama: "Ellisya Setyowati", nis: 1027, kelas: "XIA", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0040", tgl: "2026-08-01", nama: "Antika Pratiwi", nis: 1025, kelas: "XIA", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0041", tgl: "2026-08-01", nama: "Abdullah Muhaemin", nis: 1038, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0042", tgl: "2026-08-01", nama: "Ezra Tristan Xavier", nis: 1043, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0043", tgl: "2026-08-01", nama: "Aira Rezki Azaria", nis: 1037, kelas: "XIA", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0044", tgl: "2026-08-01", nama: "Fardhan Ardiansyah Iskandar", nis: 1044, kelas: "XIB", kode: "P08", ket: "Menjadi Pengurus Sekolah (IPM/Kelas)", nilai: 40, qty: 1, total: 40, pelapor: "Kesiswaan" },
      { id: "TRX-0045", tgl: "2026-08-01", nama: "Muhammad Rasya Alif Putra", nis: 1049, kelas: "XIB", kode: "T09", ket: "Merokok di lingkungan sekolah", nilai: -300, qty: 1, total: -300, pelapor: "Ronny (Kesiswaan)" },
      { id: "TRX-0046", tgl: "2026-09-29", nama: "Panca Surya", nis: 1051, kelas: "XIB", kode: "T05", ket: "Alpa / Bolos Kegiatan sekolah tanpa keterangan", nilai: -100, qty: 3, total: -300, pelapor: "Ronny (Kesiswaan)" },
      { id: "TRX-0047", tgl: "2026-09-29", nama: "Muhammad Febriansyah", nis: 1048, kelas: "XIB", kode: "T05", ket: "Alpa / Bolos Kegiatan sekolah tanpa keterangan", nilai: -100, qty: 2, total: -200, pelapor: "Ronny (Kesiswaan)" },
      { id: "TRX-0048", tgl: "2026-09-23", nama: "Muchamad Fadhilah Nur Alamsyah", nis: 1083, kelas: "XB", kode: "T07", ket: "Tidak Mentaati perintah Guru/Staff Sekolah", nilai: -90, qty: 1, total: -90, pelapor: "Ronny (Kesiswaan)" },
      { id: "TRX-0049", tgl: "2026-09-29", nama: "Alvino Gitara", nis: 1040, kelas: "XIB", kode: "T01", ket: "Terlambat masuk sekolah / Bolos jam kelas", nilai: -50, qty: 1, total: -50, pelapor: "Ronny (Kesiswaan)" },
      { id: "TRX-0050", tgl: "2026-10-21", nama: "Alvian Andika", nis: 1097, kelas: "XIB", kode: "T05", ket: "Alpa / Bolos Kegiatan sekolah tanpa keterangan", nilai: -100, qty: 1, total: -100, pelapor: "Ronny (Kesiswaan)" }
    ];

    // ------------------------------------------
    // 4. DATA EKSTRAKURIKULER & TRACER ALUMNI
    // ------------------------------------------
    let masterEkskulList = [
      { no: 1, nama: "Hizbul Wathan (HW)", hari: "Jumat", sifat: "WAJIB", anggota: 0, pembina: "Ramanda Ronny Irvano, S.Kom." },
      { no: 2, nama: "Tapak Suci Putra Muhammadiyah", hari: "Jumat", sifat: "WAJIB", anggota: 0, pembina: "Pendekar M. Arif" },
      { no: 3, nama: "TPQ & Penguatan ISMUBA", hari: "Senin - Kamis", sifat: "WAJIB", anggota: 0, pembina: "Ust. M. Ridwan, S.Pd.I" },
      { no: 4, nama: "Food Carving & Seni Kuliner", hari: "Rabu", sifat: "Pilihan", anggota: 3, pembina: "Chef Dewa Ayu, S.Pd." },
      { no: 5, nama: "Seni Tari Tradisional & Kreasi", hari: "Rabu", sifat: "Pilihan", anggota: 3, pembina: "Ibu Ni Wayan Sari" },
      { no: 6, nama: "Jurnalistik, Fotografi & Desain", hari: "Sabtu", sifat: "Pilihan", anggota: 1, pembina: "Bpk. Ronny Irvano, S.Kom." },
      { no: 7, nama: "Ikatan Pelajar Muhammadiyah (IPM)", hari: "Sabtu", sifat: "Pilihan", anggota: 1, pembina: "Ketua Umum PR IPM" },
      { no: 8, nama: "Futsal SMKM", hari: "Kamis", sifat: "Pilihan", anggota: 0, pembina: "Bpk. Coach Agus" },
      { no: 9, nama: "Badminton", hari: "Sabtu", sifat: "Pilihan", anggota: 0, pembina: "Bpk. Wayan Sukra" },
      { no: 10, nama: "Palang Merah Remaja (PMR)", hari: "Minggu", sifat: "Pilihan", anggota: 0, pembina: "Ibu Siti Aisyah" }
    ];

    let ekskulPilihanSiswa = [
      { no: 1, nis: 1000, nama: "Aisyah Mutmainnah", kelas: "XIIA", ekskul: "IPM", hari: "Sabtu" },
      { no: 2, nis: 1001, nama: "Aulya Rahmania Putri", kelas: "XIIA", ekskul: "Food Carving", hari: "Rabu" },
      { no: 3, nis: 1025, nama: "Antika Pratiwi", kelas: "XIA", ekskul: "Seni Tari", hari: "Rabu" },
      { no: 4, nis: 1026, nama: "Aura Cahyani", kelas: "XIA", ekskul: "Jurnalistik", hari: "Sabtu" },
      { no: 5, nis: 1041, nama: "Anggara Putra Purnama", kelas: "XIB", ekskul: "Seni Tari", hari: "Rabu" },
      { no: 6, nis: 1028, nama: "Faizza Varisa Putri", kelas: "XIA", ekskul: "Food Carving", hari: "Rabu" },
      { no: 7, nis: 1014, nama: "Halim Kamil Hakim", kelas: "XIIB", ekskul: "Food Carving", hari: "Rabu" },
      { no: 8, nis: 1005, nama: "Khaila Andwita Afiffa Putri", kelas: "XIIA", ekskul: "Seni Tari", hari: "Rabu" }
    ];

    let tracerAlumniList = [
      { id: "ALM-0001", tahun: "2025", nama: "Azzam Nasyif Rafif", nis: 1023, status: "Mencari Kerja", instansi: "Dalam Proses Lamaran BKK" },
      { id: "ALM-0002", tahun: "2025", nama: "Aisyah Mutmainnah", nis: 1000, status: "Melanjutkan Kuliah", instansi: "Universitas Muhammadiyah" }
    ];

    // Global UI state
    let currentRole = 'kesiswaan';
    let currentFilteredCategory = 'ALL';
    let docPreviewMode = 'raport';

    // ==========================================
    // STANDAR NORMALISASI PRODI (HTL / PH / Hotel -> HTL, KUL / Boga -> KUL, DKV -> DKV)
    // ==========================================
    function normalizeProdi(val) {
      const v = String(val || '').toUpperCase().trim();
      if (v.includes('KUL') || v.includes('BOGA') || v.includes('KULINER')) return 'KUL';
      if (v.includes('HTL') || v.includes('PH') || v.includes('HOTEL') || v.includes('PERHOTELAN')) return 'HTL';
      return 'DKV';
    }

    // ==========================================
    // PENGATURAN PROFIL SEKOLAH & TAHUN AJARAN
    // ==========================================
    const DEFAULT_SCHOOL_SETTINGS = {
      namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
      npsn: "69987343",
      akreditasi: "A (UNGGUL)",
      tahunAjaran: "2026/2027",
      semester: "Ganjil",
      alamat: "Jl. Batanta No. 80, Kota Denpasar - Bali 80113",
      kota: "Denpasar",
      telp: "(0361) 422615",
      email: "smkmuhammadiyah.dps@gmail.com",
      kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr.",
      nbmKepsek: "1.197.982",
      kaurKesiswaan: "Ronny Irvano, S.Kom.",
      nbmKaur: "1.624.125",
      sp1Threshold: 700,
      sp2Threshold: 500,
      sp3Threshold: 300,
      batasPoinAman: 1000
    };

    let schoolSettings = Object.assign({}, DEFAULT_SCHOOL_SETTINGS);

    // Variabel SP yang bisa diedit langsung
    let spCustomSettings = {
      nomorSp: "",
      hariTanggal: "Senin, 02 November 2026",
      waktu: "Pukul 09.00 WITA - Selesai",
      tempat: "Ruang Bimbingan Konseling (BK) SMK Muhammadiyah Denpasar",
      catatanTambahan: ""
    };
