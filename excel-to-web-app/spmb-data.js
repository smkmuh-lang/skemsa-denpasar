/**
 * ============================================================================
 * SPMB & KASIR BENDAHARA - DATA MASTER & DEFAULT STATE
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 */

    // ------------------------------------------
    // A. DATA POKOK SISWA (Lengkap dengan No. Telepon & Status Alumni)
    // ------------------------------------------
    let masterStudents = [
      { nis: 1000, nama: "Aisyah Mutmainnah", kelas: "XIIA", prodi: "DKV", telp: "08123456001", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1001, nama: "Aulya Rahmania Putri", kelas: "XIIA", prodi: "KUL", telp: "08123456002", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1002, nama: "Ayu Cantika Dewi", kelas: "XIIA", prodi: "KUL", telp: "08123456003", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1003, nama: "Chelsea Aqueena Fayza Khanza", kelas: "XIIA", prodi: "KUL", telp: "08123456004", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1004, nama: "Inggid Nurhasanah", kelas: "XIIA", prodi: "DKV", telp: "08123456005", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1005, nama: "Khaila Andwita Afiffa Putri", kelas: "XIIA", prodi: "DKV", telp: "08123456006", saldoAwal: 1000, plus: 250, minus: 0, status: "aktif" },
      { nis: 1006, nama: "Nazliya Khumairoh", kelas: "XIIA", prodi: "KUL", telp: "08123456007", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1007, nama: "Rachelia Az-Zahra Syarief", kelas: "XIIA", prodi: "DKV", telp: "08123456008", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1008, nama: "Riska Nurhaliza", kelas: "XIIA", prodi: "DKV", telp: "08123456009", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1009, nama: "Sakinah Balqis", kelas: "XIIA", prodi: "KUL", telp: "08123456010", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1010, nama: "Sakinah Bibi", kelas: "XIIA", prodi: "KUL", telp: "08123456011", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1011, nama: "Ahmad Tsafir Karim", kelas: "XIIB", prodi: "DKV", telp: "08123456012", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1012, nama: "Azzam Arkana Arifin", kelas: "XIIB", prodi: "DKV", telp: "08123456013", saldoAwal: 1000, plus: 250, minus: 0, status: "aktif" },
      { nis: 1013, nama: "Dimas Swara Adziansyah", kelas: "XIIB", prodi: "DKV", telp: "08123456014", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1014, nama: "Halim Kamil Hakim", kelas: "XIIB", prodi: "DKV", telp: "08123456015", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1015, nama: "Muhammad Ardy Fajar", kelas: "XIIB", prodi: "DKV", telp: "08123456016", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1016, nama: "Muhammad Fatiruzzaman", kelas: "XIIB", prodi: "DKV", telp: "08123456017", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1017, nama: "Muhammad Kanzun Afdaluddin", kelas: "XIIB", prodi: "DKV", telp: "08123456018", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1018, nama: "Radita Wisnu Achmad Vicheza", kelas: "XIIB", prodi: "DKV", telp: "08123456019", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1019, nama: "Syauqi Winata Rajanukman", kelas: "XIIB", prodi: "DKV", telp: "08123456020", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1020, nama: "Rafly Rizky Andikha", kelas: "XIIB", prodi: "DKV", telp: "08123456021", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1021, nama: "Mohammad Okan Nanta", kelas: "XIIB", prodi: "KUL", telp: "08123456022", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1022, nama: "Fatru Zein Bahtiar", kelas: "XIIB", prodi: "KUL", telp: "08123456023", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1023, nama: "Azzam Nasyif Rafif", kelas: "XIIB", prodi: "KUL", telp: "08123456024", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1024, nama: "Aisyah Tsabita Zaki", kelas: "XIA", prodi: "DKV", telp: "08123456025", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1025, nama: "Antika Pratiwi", kelas: "XIA", prodi: "KUL", telp: "08123456026", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1026, nama: "Aura Cahyani", kelas: "XIA", prodi: "DKV", telp: "08123456027", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1027, nama: "Ellisya Setyowati", kelas: "XIA", prodi: "KUL", telp: "08123456028", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif" },
      { nis: 1028, nama: "Faizza Varisa Putri", kelas: "XIA", prodi: "KUL", telp: "08123456029", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1029, nama: "Fitria Ramadhani", kelas: "XIA", prodi: "DKV", telp: "08123456030", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1030, nama: "Helma Diana Putri", kelas: "XIA", prodi: "DKV", telp: "08123456031", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1031, nama: "Helmi Liana Putri", kelas: "XIA", prodi: "DKV", telp: "08123456032", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1032, nama: "Jihan Makaila Rusli", kelas: "XIA", prodi: "KUL", telp: "08123456033", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1033, nama: "Marcia Rachma Angellita", kelas: "XIA", prodi: "DKV", telp: "08123456034", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1034, nama: "Vanessa Adelia Handayani", kelas: "XIA", prodi: "KUL", telp: "08123456035", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1035, nama: "Yuricha Udtyviani", kelas: "XIA", prodi: "KUL", telp: "08123456036", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1036, nama: "Zalva Naiara Putri", kelas: "XIA", prodi: "DKV", telp: "08123456037", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1037, nama: "Aira Rezki Azaria", kelas: "XIA", prodi: "DKV", telp: "08123456038", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1038, nama: "Abdullah Muhaemin", kelas: "XIB", prodi: "DKV", telp: "08123456039", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif" },
      { nis: 1039, nama: "Adam Putra Setiawan", kelas: "XIB", prodi: "DKV", telp: "08123456040", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1040, nama: "Alvino Gitara", kelas: "XIB", prodi: "DKV", telp: "08123456041", saldoAwal: 1000, plus: 0, minus: -50, status: "aktif" },
      { nis: 1041, nama: "Anggara Putra Purnama", kelas: "XIB", prodi: "PH", telp: "08123456042", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1042, nama: "Enggar Jati", kelas: "XIB", prodi: "DKV", telp: "08123456043", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1043, nama: "Ezra Tristan Xavier", kelas: "XIB", prodi: "PH", telp: "08123456044", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif" },
      { nis: 1044, nama: "Fardhan Ardiansyah Iskandar", kelas: "XIB", prodi: "DKV", telp: "08123456045", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif" },
      { nis: 1045, nama: "Irhas Kholil Ibrahim", kelas: "XIB", prodi: "DKV", telp: "08123456046", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1046, nama: "Muhamad Raffi Ramadani", kelas: "XIB", prodi: "DKV", telp: "08123456047", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1047, nama: "Muhammad Aditya Zaini", kelas: "XIB", prodi: "DKV", telp: "08123456048", saldoAwal: 1000, plus: 40, minus: 0, status: "aktif" },
      { nis: 1048, nama: "Muhammad Febriansyah", kelas: "XIB", prodi: "DKV", telp: "08123456049", saldoAwal: 1000, plus: 50, minus: -200, status: "aktif" },
      { nis: 1049, nama: "Muhammad Rasya Alif Putra", kelas: "XIB", prodi: "PH", telp: "08123456050", saldoAwal: 1000, plus: 0, minus: -300, status: "aktif" },
      { nis: 1050, nama: "Muhammad Rizqy Luthfinza", kelas: "XIB", prodi: "DKV", telp: "08123456051", saldoAwal: 1000, plus: 90, minus: 0, status: "aktif" },
      { nis: 1051, nama: "Panca Surya", kelas: "XIB", prodi: "PH", telp: "08123456052", saldoAwal: 1000, plus: 0, minus: -300, status: "aktif" },
      { nis: 1052, nama: "Virgo Valiant Satriadirga", kelas: "XIB", prodi: "DKV", telp: "08123456053", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1053, nama: "Zainul Muhaimin", kelas: "XIB", prodi: "PH", telp: "08123456054", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1054, nama: "Achmad Zidan Mubaroq", kelas: "XB", prodi: "DKV", telp: "08123456055", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1055, nama: "Ahmad Ghifari", kelas: "XB", prodi: "DKV", telp: "08123456056", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1056, nama: "Airlangga Dwi Pratama", kelas: "XB", prodi: "KUL", telp: "08123456057", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1057, nama: "Arka Damar", kelas: "XB", prodi: "KUL", telp: "08123456058", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1058, nama: "Arshavin Ezhar", kelas: "XB", prodi: "DKV", telp: "08123456059", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1059, nama: "Asadzil nur Wahid", kelas: "XB", prodi: "DKV", telp: "08123456060", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1060, nama: "Daffa Arfa Dhiya", kelas: "XB", prodi: "DKV", telp: "08123456061", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1061, nama: "Daniel Ibra Maulana", kelas: "XB", prodi: "DKV", telp: "08123456062", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1062, nama: "Faiz Faadhila", kelas: "XB", prodi: "PH", telp: "08123456063", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1063, nama: "Firman Putra Sadewa", kelas: "XB", prodi: "KUL", telp: "08123456064", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1064, nama: "Galang Rinto Energy", kelas: "XB", prodi: "DKV", telp: "08123456065", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1065, nama: "Gilang Pratama", kelas: "XB", prodi: "DKV", telp: "08123456066", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1066, nama: "Kaisar Razaka Hassanal", kelas: "XB", prodi: "KUL", telp: "08123456067", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1067, nama: "Ken Amoreno Firmansyah", kelas: "XB", prodi: "KUL", telp: "08123456068", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1068, nama: "Maulana dewa Swastika", kelas: "XB", prodi: "DKV", telp: "08123456069", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1069, nama: "Muhammad Andika Febriansyah", kelas: "XB", prodi: "PH", telp: "08123456070", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1070, nama: "Muhammad Furqon Nur Fadhil", kelas: "XB", prodi: "KUL", telp: "08123456071", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1071, nama: "Muhammad Haikal Hidayat", kelas: "XB", prodi: "DKV", telp: "08123456072", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1072, nama: "Muhammad Putra Yudistira", kelas: "XB", prodi: "DKV", telp: "08123456073", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1073, nama: "Muhammad Reifansyah", kelas: "XB", prodi: "PH", telp: "08123456074", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1074, nama: "Muhammad Rizky Aditya", kelas: "XB", prodi: "KUL", telp: "08123456075", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1075, nama: "Muhammad Yahya", kelas: "XB", prodi: "KUL", telp: "08123456076", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1076, nama: "Nabil Zaky Arya Rukmana", kelas: "XB", prodi: "DKV", telp: "08123456077", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1077, nama: "Fadil Ahmad Fauzan", kelas: "XB", prodi: "KUL", telp: "08123456078", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1078, nama: "Rahmad Dany Septiono", kelas: "XB", prodi: "PH", telp: "08123456079", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1079, nama: "Randiathaa Nauval Fauzan", kelas: "XB", prodi: "KUL", telp: "08123456080", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1080, nama: "Roid Azzam Askarulhaq", kelas: "XB", prodi: "DKV", telp: "08123456081", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1081, nama: "Trea Awatara Putra", kelas: "XB", prodi: "PH", telp: "08123456082", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1082, nama: "Yusril Rizqy Maulana", kelas: "XB", prodi: "DKV", telp: "08123456083", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1083, nama: "Muchamad Fadhilah Nur Alamsyah", kelas: "XB", prodi: "PH", telp: "08123456084", saldoAwal: 1000, plus: 0, minus: -90, status: "aktif" },
      { nis: 1084, nama: "Alicia Seftria Rahmadani", kelas: "XA", prodi: "KUL", telp: "08123456085", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1085, nama: "Angel Christiane Rejeki", kelas: "XA", prodi: "DKV", telp: "08123456086", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1086, nama: "Muflika Aulia Nurhasanah", kelas: "XA", prodi: "KUL", telp: "08123456087", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1087, nama: "Najwa Nuraini Mariya", kelas: "XA", prodi: "DKV", telp: "08123456088", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1088, nama: "Octa Seyla Mutia Rohma", kelas: "XA", prodi: "KUL", telp: "08123456089", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1089, nama: "Riesty Aulia Putri", kelas: "XA", prodi: "DKV", telp: "08123456090", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1090, nama: "Salsabilla Zahra Ramadhani", kelas: "XA", prodi: "KUL", telp: "08123456091", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1091, nama: "Shofia Nur Fauziah Arifin", kelas: "XA", prodi: "KUL", telp: "08123456092", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1092, nama: "Syafira rezeki pandiangan", kelas: "XA", prodi: "KUL", telp: "08123456093", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1093, nama: "Zakia Annora Kalea", kelas: "XA", prodi: "DKV", telp: "08123456094", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1094, nama: "Zeni Eka Ariyani", kelas: "XA", prodi: "KUL", telp: "08123456095", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1095, nama: "Rifky Rasya Rahman", kelas: "XB", prodi: "KUL", telp: "08123456096", saldoAwal: 1000, plus: 50, minus: 0, status: "aktif" },
      { nis: 1096, nama: "M Alfadillah", kelas: "XB", prodi: "PH", telp: "08123456097", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" },
      { nis: 1097, nama: "Alvian Andika", kelas: "XIB", prodi: "PH", telp: "08123456098", saldoAwal: 1000, plus: 0, minus: 0, status: "aktif" }
    ];

    // ------------------------------------------
    // B. DATA CALON SISWA SPMB & PENDAFTARAN
    // ------------------------------------------
    // Patokan default komponen biaya dasar per jurusan (Diskon Khusus Master default: 0)
    const defaultMasterProdi = {
      'DKV': { pendaftaran: 250000, gedung: 1300000, spp: 300000, alat: 400000, seragam: 2100000, upp: 700000, diskonKhususMaster: 0 },
      'KUL': { pendaftaran: 250000, gedung: 1300000, spp: 300000, alat: 400000, seragam: 2600000, upp: 700000, diskonKhususMaster: 0 },
      'HTL': { pendaftaran: 250000, gedung: 1300000, spp: 300000, alat: 400000, seragam: 2600000, upp: 700000, diskonKhususMaster: 0 }
    };

    // Patokan default master persentase diskon (%)
    const defaultMasterDiskon = [
      { id: 1, nama: "Gelombang 1", pend: 0, gedung: 100, spp: 0, upp: 0, aturan: "Dipotong jika Gel = 1 (Bebas Uang Gedung)" },
      { id: 2, nama: "Gelombang 2", pend: 0, gedung: 25, spp: 0, upp: 0, aturan: "Dipotong jika Gel = 2" },
      { id: 3, nama: "Gelombang 3", pend: 0, gedung: 0, spp: 0, upp: 0, aturan: "Biaya Normal" },
      { id: 4, nama: "Siswa Muhammadiyah", pend: 0, gedung: 75, spp: 0, upp: 0, aturan: "Dipotong jika Muhammadiyah = Ya" },
      { id: 5, nama: "Anak Guru", pend: 0, gedung: 100, spp: 50, upp: 50, aturan: "Dipotong jika Anak Guru = Ya" },
      { id: 6, nama: "Siswa Tidak Mampu", pend: 0, gedung: 100, spp: 50, upp: 50, aturan: "Dipotong jika Tidak Mampu = Ya" }
    ];

    // C. MASTER BIAYA & DISKON (PERSISTENSI LOCALSTORAGE)
    let masterProdi = (() => {
      try {
        const saved = localStorage.getItem('smkm_master_prodi');
        if (saved) {
          const parsed = JSON.parse(saved);
          let mod = false;
          ['DKV', 'KUL', 'HTL'].forEach(prodi => {
            if (!parsed[prodi]) {
              parsed[prodi] = { ...defaultMasterProdi[prodi] };
              mod = true;
            } else {
              parsed[prodi].diskonKhususMaster = parsed[prodi].diskonKhususMaster !== undefined ? Number(parsed[prodi].diskonKhususMaster) : 0;
              if (parsed[prodi].alat !== undefined) {
                parsed[prodi].alat = Number(parsed[prodi].alat) || 0;
              }
            }
          });
          if (mod) {
            try { localStorage.setItem('smkm_master_prodi', JSON.stringify(parsed)); } catch(e){}
          }
          return parsed;
        }
      } catch (e) {
        console.warn("Gagal memuat masterProdi dari localStorage:", e);
      }
      return JSON.parse(JSON.stringify(defaultMasterProdi));
    })();

    let masterDiskon = (() => {
      try {
        const saved = localStorage.getItem('smkm_master_diskon');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            let mod = false;
            const g1 = parsed.find(d => d.id === 1 || /gelombang\s*1/i.test(d.nama));
            if (g1 && Number(g1.pend) > 0) {
              g1.pend = 0;
              mod = true;
            }
            if (mod) {
              try { localStorage.setItem('smkm_master_diskon', JSON.stringify(parsed)); } catch(e){}
            }
            return parsed;
          }
        }
      } catch (e) {
        console.warn("Gagal memuat masterDiskon dari localStorage:", e);
      }
      return JSON.parse(JSON.stringify(defaultMasterDiskon));
    })();

// Helper Standar Normalisasi Kode Prodi (HTL / PH / Hotel -> HTL, KUL / Boga -> KUL, DKV -> DKV)
    function normalizeProdi(val) {
      const v = String(val || '').toUpperCase().trim();
      if (v.includes('KUL') || v.includes('BOGA') || v.includes('KULINER')) return 'KUL';
      if (v.includes('HTL') || v.includes('PH') || v.includes('HOTEL') || v.includes('PERHOTELAN')) return 'HTL';
      return 'DKV';
    }

    // Data Pendaftar Awal (3 Calon Siswa SPMB Real Aktif Periode 2026/2027)
    // Default siswa baru kosong (0 siswa dummy) agar data real & penghapusan user tidak tertimpa data latihan
    const defaultSpmbStudents = [];

    let spmbStudents = (() => {
      try {
        const saved = localStorage.getItem('smkm_spmb_students_data');
        if (saved !== null) {
          let parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const dummyNames = ['ronny irvano', 'bintang kejora', 'laut dalam', 'kacau negara ini', 'shella', 'angkasa raya', 'bunga mekar', 'kalong malam', 'anton'];
            const hasDummy = parsed.some(s => s && dummyNames.includes((s.nama || '').trim().toLowerCase()));
            if (hasDummy) {
              parsed = parsed.filter(s => s && !dummyNames.includes((s.nama || '').trim().toLowerCase()));
              try { localStorage.setItem('smkm_spmb_students_data', JSON.stringify(parsed)); } catch(e){}
            }

            let mod = false;
            parsed.forEach((s, idx) => {
              if (s) {
                s.no = idx + 1;
                if (s.prodi) s.prodi = normalizeProdi(s.prodi);
                if (!s.biayaSnapshot) {
                  s.biayaSnapshot = JSON.parse(JSON.stringify(defaultMasterProdi[s.prodi] || defaultMasterProdi['DKV']));
                  mod = true;
                } else {
                  const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
                  if (totalBayar === 0 && typeof masterProdi !== 'undefined' && masterProdi && masterProdi[s.prodi]) {
                    s.biayaSnapshot = JSON.parse(JSON.stringify(masterProdi[s.prodi]));
                    mod = true;
                  }
                }
              }
            });
            if (mod || hasDummy) {
              try { localStorage.setItem('smkm_spmb_students_data', JSON.stringify(parsed)); } catch(e){}
            }
            return parsed;
          }
        }
      } catch (e) {
        console.warn("Gagal memuat spmbStudents dari localStorage:", e);
      }
      return JSON.parse(JSON.stringify(defaultSpmbStudents));
    })();

    function saveSpmbStudentsData() {
      try {
        localStorage.setItem('smkm_spmb_students_data', JSON.stringify(spmbStudents));

        // Sinkronisasi otomatis real-time ke smkm_spmb_students & spmbStudents untuk integrasi modul Seragam & Kesiswaan
        if (Array.isArray(spmbStudents)) {
          const receiptMap = {};
          if (typeof kuitansiList !== 'undefined' && Array.isArray(kuitansiList)) {
            kuitansiList.forEach(k => {
              if (k && k.nama) {
                const kn = k.nama.trim().toLowerCase();
                receiptMap[kn] = (receiptMap[kn] || 0) + Number(k.bayar || k.total || k.nominal || k.totalMasuk || 0);
              }
            });
          }

          const exportFormat = spmbStudents.map((s, idx) => {
            const p1 = Number(s.pemb1) || 0;
            const p2 = Number(s.pemb2) || 0;
            const p3 = Number(s.pemb3) || 0;
            const kn = (s.nama || '').trim().toLowerCase();
            const totalBayar = Math.max(p1 + p2 + p3, receiptMap[kn] || 0);
            const tagihan = typeof calculateStudentTagihan === 'function' ? calculateStudentTagihan(s).total : (s.biayaSnapshot && s.biayaSnapshot.total ? Number(s.biayaSnapshot.total) : 5500000);
            const isLunas = s.status === 'Lunas' || s.statusBayar === 'Lunas' || (tagihan > 0 && totalBayar >= (tagihan - 1000));
            const statusBayar = isLunas ? 'Lunas' : (totalBayar > 0 ? 'Angsuran' : 'Belum Bayar');
            const regId = s.regId || s.noPendaftaran || ('SPMB-2027-' + String(s.no || (idx + 1)).padStart(3, '0'));
            return {
              regId: regId,
              nis: s.nis || (2026001 + (s.id || idx)),
              id: s.id,
              nama: s.nama,
              gender: s.gender || 'L',
              prodi: typeof normalizeProdi === 'function' ? normalizeProdi(s.prodi) : (s.prodi || 'DKV'),
              kelas: s.kelas || (s.gender === 'P' ? 'XA' : 'XB'),
              telp: s.telp || s.wa || '',
              sekolah: s.sekolah || s.asalSekolah || '',
              asalSekolah: s.sekolah || s.asalSekolah || '',
              muh: Boolean(s.muh),
              tm: Boolean(s.tm),
              ag: Boolean(s.ag),
              asec: Boolean(s.asec),
              pindahan: Boolean(s.pindahan),
              jalur: s.jalur || '',
              tglDaftar: s.tglDaftar || '',
              gelombang: s.gelombang || '1',
              status: s.statusSiswa || 'aktif',
              statusSiswa: s.statusSiswa || 'aktif',
              pemb1: p1,
              pemb2: p2,
              pemb3: p3,
              tagihan: tagihan,
              totalBayar: totalBayar,
              statusBayar: statusBayar
            };
          });
          localStorage.setItem('smkm_spmb_students', JSON.stringify(exportFormat));
          localStorage.setItem('spmbStudents', JSON.stringify(exportFormat));
          localStorage.setItem('smkm_calon_siswa_2027', JSON.stringify(exportFormat));
        }
      } catch (e) {
        console.warn("LocalStorage save error:", e);
      }
    }

    // D. TARGET KUOTA PROGRAM KEAHLIAN & HELPER SISWA MUHAMMADIYAH
    const defaultProdiQuota = {
      DKV: 36,
      KUL: 36,
      HTL: 36
    };

    let prodiQuota = (() => {
      try {
        const saved = localStorage.getItem('smkm_prodi_quota');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            return {
              DKV: parseInt(parsed.DKV) || 36,
              KUL: parseInt(parsed.KUL) || 36,
              HTL: parseInt(parsed.HTL) || 36
            };
          }
        }
      } catch (e) {}
      return { ...defaultProdiQuota };
    })();

    function saveProdiQuota() {
      try {
        localStorage.setItem('smkm_prodi_quota', JSON.stringify(prodiQuota));
      } catch (e) {}
    }

    function isStudentMuhammadiyah(s) {
      if (!s) return false;
      return Boolean(s.muh === true || /muhammadiyah|muh\b/i.test(s.sekolah || ''));
    }

    // ------------------------------------------
    // DATA PENGELUARAN / BEBAN BIAYA OPERASIONAL SPMB
    // (Diadopsi dari master pos SKeMSA: Percetakan, Persiapan, Iklan, Sosialisasi, Vendor dll)
    // ------------------------------------------
    const defaultSpmbPengeluaran = [
      { id: 1, tgl: "2026-10-05", kat: "Percetakan Brosur & Media Fisik", desc: "Cetak Brosur Lipat Tiga (1.000 lbr) & Poster SPMB", nominal: 1250000, verif: "Kas Tunai" },
      { id: 2, tgl: "2026-10-08", kat: "Server & Formulir Online", desc: "Sewa Domain, Server Cloud Form Pendaftaran & Lisensi", nominal: 650000, verif: "Transfer Bank" },
      { id: 3, tgl: "2026-10-10", kat: "Iklan Digital & Promosi Medsos", desc: "Kampanye Iklan Berbayar Meta Ads (IG/FB) Gelombang Inden", nominal: 750000, verif: "Transfer Bank" },
      { id: 4, tgl: "2026-10-14", kat: "Safari / Roadshow Sosialisasi SMP", desc: "Transport & Souvenir Safari Sosialisasi SPMB ke 5 SMP/MTs", nominal: 500000, verif: "Kas Tunai" },
      { id: 5, tgl: "2026-10-20", kat: "Persiapan & Konsumsi Rapat SPMB", desc: "Konsumsi Rapat Koordinasi Panitia SPMB & Launching Program", nominal: 450000, verif: "Kas Tunai" },
      { id: 6, tgl: "2026-10-24", kat: "Pembayaran Vendor Seragam", noRo: "RO-2026-001", desc: "Pelunasan Tagihan RO-2026-001: Baju Tapak Suci (CV. Konveksi Bintang Dewata) - Muhammad Fatiruzzaman", nominal: 147000, verif: "Kas Tunai" },
      { id: 7, tgl: "2026-10-25", kat: "Pembayaran Vendor Seragam", noRo: "RO-2026-002", desc: "DP 50% Pembayaran RO-2026-002: Baju Chef Praktik Kuliner (CV. Garment Pelangi Bali) - Alicia Seftria", nominal: 150000, verif: "Transfer Bank" },
      { id: 8, tgl: "2026-10-28", kat: "Kesekretariatan & ATK", desc: "Kertas F4, Stopmap Berkas SPMB, & Tinta Printer Formulir", nominal: 380000, verif: "Kas Tunai" }
    ];

    let spmbPengeluaranList = (() => {
      try {
        const saved = localStorage.getItem('smkm_spmb_pengeluaran');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      return JSON.parse(JSON.stringify(defaultSpmbPengeluaran));
    })();

    function saveSpmbPengeluaran() {
      try {
        localStorage.setItem('smkm_spmb_pengeluaran', JSON.stringify(spmbPengeluaranList));
      } catch (e) {}
    }

    // ------------------------------------------
    // DATA PEMASUKAN LAIN & PETTY CASH SPMB
    // (Kas kecil / kas awal sekolah, subsidi yayasan, sponsor, pos non-siswa)
    // ------------------------------------------
    const defaultSpmbPemasukanLain = [
      { id: 1, tgl: "2026-10-01", kat: "Subsidi Kas Awal Yayasan / Sekolah (Petty Cash)", desc: "Drop Dana Kas Awal / Petty Cash Operasional Panitia SPMB dari Sekolah", nominal: 5000000, verif: "Kas Tunai Bendahara" },
      { id: 2, tgl: "2026-10-15", kat: "Sponsorship Industri & Mitra DUDI", desc: "Dana Kemitraan & Sponsorship Industri Perhotelan / Multimedia", nominal: 1500000, verif: "Transfer Rekening SPMB" }
    ];

    let spmbPemasukanLainList = (() => {
      try {
        const saved = localStorage.getItem('smkm_spmb_pemasukan_lain');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      return JSON.parse(JSON.stringify(defaultSpmbPemasukanLain));
    })();

    function saveSpmbPemasukanLain() {
      try {
        localStorage.setItem('smkm_spmb_pemasukan_lain', JSON.stringify(spmbPemasukanLainList));
      } catch (e) {}
    }

    // FUNGSI UTAMA KALKULASI TAGIHAN SISWA (SINKRON 100% KE SELURUH POS MASTER & TABEL 2 MASTER DISKON)
    function calculateStudentTagihan(s) {
      if (!s) return { total: 0, subtotal: 0, totalTagihan: 0, posDetails: {}, p: {} };
      const prodi = normalizeProdi(s.prodi);

      // Ambil daftar aturan aktif dari masterDiskon (Tabel 2: Master Persentase Diskon)
      const diskonList = (typeof masterDiskon !== 'undefined' && Array.isArray(masterDiskon) && masterDiskon.length > 0)
        ? masterDiskon
        : (typeof defaultMasterDiskon !== 'undefined' ? defaultMasterDiskon : []);

      // --------------------------------------------------------------------------
      // HIERARKI PRIORITAS DISKON (TABEL 2) ANTI-TUMPANG-TINDIH (NON-STACKING):
      // Prioritas 1 (Tertinggi) : Anak Guru (ID 5) / Siswa Tidak Mampu (ID 6)
      // Prioritas 2 (Persyarikatan): Siswa Muhammadiyah (ID 4)
      // Prioritas 3 (Reguler Waktu): Gelombang Pendaftaran (Gel 1 / 2 / 3, ID 1-3)
      //
      // Aturan: Tiap komponen biaya (Pendaftaran, UPG/Gedung, SPP, UPP) menerima
      // diskon tertinggi dari kategori yang berhak diperoleh siswa. Diskon tidak
      // pernah dijumlahkan/ditumpuk (misal: Gel 1 (50%) + Muh (75%) = 75%, BUKAN 125%).
      // --------------------------------------------------------------------------
      let discPend = 0;
      let discGed = 0;
      let discSpp = 0;
      let discUpp = 0;
      let primaryCategory = "Biaya Normal (Gelombang 3)";
      let appliedRuleId = 3;

      // Evaluasi Prioritas 3: Aturan Gelombang Pendaftaran
      const gelStr = String(s.gelombang || '').trim().toLowerCase();
      let ruleGel = null;
      if (gelStr === '1' || gelStr.includes('1')) {
        ruleGel = diskonList.find(d => d.id === 1 || /gelombang\s*1/i.test(d.nama)) || { pend: 0, gedung: 100, spp: 0, upp: 0 };
        discPend = Math.max(discPend, Number(ruleGel.pend) || 0);
        discGed = Math.max(discGed, Number(ruleGel.gedung) || 0);
        discSpp = Math.max(discSpp, Number(ruleGel.spp) || 0);
        discUpp = Math.max(discUpp, Number(ruleGel.upp) || 0);
        primaryCategory = ruleGel.nama || "Gelombang 1";
        appliedRuleId = 1;
      } else if (gelStr === '2' || gelStr.includes('2')) {
        ruleGel = diskonList.find(d => d.id === 2 || /gelombang\s*2/i.test(d.nama)) || { pend: 0, gedung: 25, spp: 0, upp: 0 };
        discPend = Math.max(discPend, Number(ruleGel.pend) || 0);
        discGed = Math.max(discGed, Number(ruleGel.gedung) || 0);
        discSpp = Math.max(discSpp, Number(ruleGel.spp) || 0);
        discUpp = Math.max(discUpp, Number(ruleGel.upp) || 0);
        primaryCategory = ruleGel.nama || "Gelombang 2";
        appliedRuleId = 2;
      } else {
        const rule3 = diskonList.find(d => d.id === 3 || /gelombang\s*3/i.test(d.nama)) || { pend: 0, gedung: 0, spp: 0, upp: 0 };
        discPend = Math.max(discPend, Number(rule3.pend) || 0);
        discGed = Math.max(discGed, Number(rule3.gedung) || 0);
        discSpp = Math.max(discSpp, Number(rule3.spp) || 0);
        discUpp = Math.max(discUpp, Number(rule3.upp) || 0);
        primaryCategory = rule3.nama || "Biaya Normal";
        appliedRuleId = 3;
      }

      // Evaluasi Prioritas 2: Siswa Muhammadiyah (Mendahului Gelombang)
      if (s.muh) {
        const muhRule = diskonList.find(d => d.id === 4 || /muhammadiyah/i.test(d.nama)) || { pend: 0, gedung: 75, spp: 0, upp: 0 };
        discPend = Math.max(discPend, Number(muhRule.pend) || 0);
        discGed = Math.max(discGed, Number(muhRule.gedung) || 0);
        discSpp = Math.max(discSpp, Number(muhRule.spp) || 0);
        discUpp = Math.max(discUpp, Number(muhRule.upp) || 0);
        primaryCategory = muhRule.nama || "Siswa Muhammadiyah";
        appliedRuleId = 4;
      }

      // Evaluasi Prioritas 1: Afirmasi Khusus (Anak Guru & Tidak Mampu - Prioritas Tertinggi)
      if (s.tm) {
        const tmRule = diskonList.find(d => d.id === 6 || /tidak\s*mampu/i.test(d.nama)) || { pend: 0, gedung: 100, spp: 50, upp: 50 };
        discPend = Math.max(discPend, Number(tmRule.pend) || 0);
        discGed = Math.max(discGed, Number(tmRule.gedung) || 0);
        discSpp = Math.max(discSpp, Number(tmRule.spp) || 0);
        discUpp = Math.max(discUpp, Number(tmRule.upp) || 0);
        primaryCategory = tmRule.nama || "Siswa Tidak Mampu (Afirmasi)";
        appliedRuleId = 6;
      }

      if (s.ag) {
        const agRule = diskonList.find(d => d.id === 5 || /anak\s*guru/i.test(d.nama)) || { pend: 0, gedung: 100, spp: 50, upp: 50 };
        discPend = Math.max(discPend, Number(agRule.pend) || 0);
        discGed = Math.max(discGed, Number(agRule.gedung) || 0);
        discSpp = Math.max(discSpp, Number(agRule.spp) || 0);
        discUpp = Math.max(discUpp, Number(agRule.upp) || 0);
        primaryCategory = agRule.nama || "Anak Guru / Karyawan";
        appliedRuleId = 5;
      }

      // Batasi persentase diskon agar aman dalam rentang 0% - 100%
      discPend = Math.min(100, Math.max(0, discPend));
      discGed = Math.min(100, Math.max(0, discGed));
      discSpp = Math.min(100, Math.max(0, discSpp));
      discUpp = Math.min(100, Math.max(0, discUpp));

      // Hitung rincian per pos dari pos19Master (atau posKeysMapping)
      const posList = (typeof pos19Master !== 'undefined' && Array.isArray(pos19Master)) ? pos19Master : (typeof defaultPosKeysMapping !== 'undefined' ? defaultPosKeysMapping : []);
      const posDetails = {};
      const posDiskonNominal = {};
      const posTarifDasar = {};
      let totalTarifDasar = 0;
      let totalPotonganPersen = 0;
      let subtotal = 0;

      posList.forEach(p => {
        if (p.key === 'titipan') {
          posDetails[p.key] = 0;
          posDiskonNominal[p.key] = 0;
          posTarifDasar[p.key] = 0;
          return;
        }

        let baseVal = 0;
        if (s.biayaSnapshot && (s.biayaSnapshot[p.key] !== undefined || (p.key === 'upg' && s.biayaSnapshot.gedung !== undefined))) {
          baseVal = Number(s.biayaSnapshot[p.key] !== undefined ? s.biayaSnapshot[p.key] : s.biayaSnapshot.gedung) || 0;
        } else {
          if (prodi === 'KUL') {
            baseVal = Number(p.targetKUL !== undefined ? p.targetKUL : p.target) || 0;
          } else if (prodi === 'HTL') {
            baseVal = Number(p.targetHTL !== undefined ? p.targetHTL : p.target) || 0;
          } else {
            baseVal = Number(p.targetDKV !== undefined ? p.targetDKV : p.target) || 0;
          }
        }

        posTarifDasar[p.key] = baseVal;
        totalTarifDasar += baseVal;

        // Terapkan diskon khusus untuk pos terkait
        let netVal = baseVal;
        let potVal = 0;
        const isTidakMampu = Boolean(s.tm || String(s.tidakMampu || '').toLowerCase() === 'ya');
        const isAnakGuru = Boolean(s.ag || String(s.anakGuru || '').toLowerCase() === 'ya');
        const isSumatifPos = p.key === 'ujian' || /sumatif|ujian/i.test(String(p.name || ''));
        if (p.key === 'pendaftaran') {
          netVal = Math.round(baseVal * (1 - discPend / 100));
          potVal = baseVal - netVal;
        } else if (p.key === 'upg') {
          netVal = Math.round(baseVal * (1 - discGed / 100));
          potVal = baseVal - netVal;
        } else if (p.key === 'spp') {
          netVal = Math.round(baseVal * (1 - discSpp / 100));
          potVal = baseVal - netVal;
        } else if (p.key === 'upp') {
          netVal = Math.round(baseVal * (1 - discUpp / 100));
          potVal = baseVal - netVal;
        } else if (isSumatifPos && (isTidakMampu || isAnakGuru)) {
          // Siswa Tidak Mampu & Anak Guru sama-sama mendapat potongan 50% untuk biaya Sumatif Akhir / Ujian (misal 600.000 -> 300.000)
          const discSumatif = Math.max(50, Number(discUpp) || 50);
          netVal = Math.round(baseVal * (1 - discSumatif / 100));
          potVal = baseVal - netVal;
        }

        posDetails[p.key] = netVal;
        posDiskonNominal[p.key] = potVal;
        totalPotonganPersen += potVal;
        subtotal += netVal;
      });

      const diskonKhusus = Number(s.diskonKhusus) || 0;
      const total = Math.max(0, subtotal - diskonKhusus);
      const totalDiskon = totalPotonganPersen + diskonKhusus;

      return {
        p: s.biayaSnapshot || {},
        discPend,
        discGed,
        discSpp,
        discUpp,
        primaryCategory,
        diskonKategori: primaryCategory,
        appliedRuleId,
        posDetails,
        posTarifDasar,
        posDiskonNominal,
        totalTarifDasar,
        totalPotonganPersen,
        totalDiskon,
        pendNet: posDetails['pendaftaran'] !== undefined ? posDetails['pendaftaran'] : 250000,
        gedNet: posDetails['upg'] !== undefined ? posDetails['upg'] : 1300000,
        sppNet: posDetails['spp'] !== undefined ? posDetails['spp'] : 300000,
        uppNet: posDetails['upp'] !== undefined ? posDetails['upp'] : 700000,
        alatNet: posDetails['alat'] !== undefined ? posDetails['alat'] : (masterProdi[prodi]?.alat || 0),
        seragamNet: posDetails['seragam'] !== undefined ? posDetails['seragam'] : (prodi === 'DKV' ? 2100000 : 2600000),
        subtotal,
        diskonKhusus,
        total,
        totalTagihan: total
      };
    }



    // ------------------------------------------
    // E. MASTER BUKU & REQUEST ORDER & RAB SERAGAM
    // ------------------------------------------
    const defaultMasterBuku = [
      { kode: "BK-01", nama: "Buku Paket Bahasa Indonesia Merdeka", kategori: "Buku Paket BOS", peruntukan: "Kelas X", modal: 65000, jual: 0, laba: 0, stok: 45 },
      { kode: "BK-02", nama: "Buku Paket Matematika Terapan", kategori: "Buku Paket BOS", peruntukan: "Kelas XI", modal: 70000, jual: 0, laba: 0, stok: 50 },
      { kode: "BK-03", nama: "Buku Paket Bahasa Inggris Vokasi", kategori: "Buku Paket BOS", peruntukan: "Kelas XII", modal: 68000, jual: 0, laba: 0, stok: 40 },
      { kode: "LKS-01", nama: "Modul Praktikum Desain Grafis DKV", kategori: "LKS Produktif", peruntukan: "DKV", modal: 35000, jual: 50000, laba: 15000, stok: 80 },
      { kode: "LKS-02", nama: "Modul Pengolahan Makanan Kontinental", kategori: "LKS Produktif", peruntukan: "Kuliner", modal: 35000, jual: 50000, laba: 15000, stok: 60 },
      { kode: "LKS-03", nama: "Modul Front Office & Housekeeping", kategori: "LKS Produktif", peruntukan: "Perhotelan", modal: 35000, jual: 50000, laba: 15000, stok: 50 },
      { kode: "AT-01", nama: "Dasi Sekolah + Bordir Logo SMKM", kategori: "Atribut", peruntukan: "Semua", modal: 15000, jual: 25000, laba: 10000, stok: 120 },
      { kode: "AT-02", nama: "Topi Hizbul Wathan (HW)", kategori: "Atribut", peruntukan: "Semua", modal: 20000, jual: 35000, laba: 15000, stok: 95 },
      { kode: "AT-03", nama: "Sabuk Kuningan Tapak Suci", kategori: "Atribut", peruntukan: "Semua", modal: 25000, jual: 40000, laba: 15000, stok: 98 }
    ];

    let masterPerlengkapanItems = [];
    try {
      const savedBuku = localStorage.getItem('smkm_master_buku');
      masterPerlengkapanItems = savedBuku ? JSON.parse(savedBuku) : JSON.parse(JSON.stringify(defaultMasterBuku));
    } catch (e) {
      masterPerlengkapanItems = JSON.parse(JSON.stringify(defaultMasterBuku));
    }

    const defaultRequestOrders = [];

    let requestOrderList = [];
    try {
      const savedRO = localStorage.getItem('smkm_request_orders');
      if (savedRO) {
        requestOrderList = JSON.parse(savedRO);
      } else {
        requestOrderList = JSON.parse(JSON.stringify(defaultRequestOrders));
      }
    } catch (e) {
      requestOrderList = JSON.parse(JSON.stringify(defaultRequestOrders));
    }

    function saveRequestOrderList() {
      try {
        localStorage.setItem('smkm_request_orders', JSON.stringify(requestOrderList));
      } catch (e) {}
    }

    // Master Standar RAB Seragam 2026 (Sesuai File Excel Asli)
    const defaultMasterSeragam = {
      hargaJual: {
        HTL: { L: 2600000, P: 2700000 },
        KUL: { L: 2600000, P: 2700000 },
        DKV: { L: 2100000, P: 2200000 }
      },
      hppTS: {
        'S': 137000,
        'M': 142000,
        'L': 147000,
        'XL': 152000,
        'XXL': 157000,
        '-': 0
      },
      hppTSKet: {
        S: "Sesuai RAB Excel: Rp 137.000",
        M: "Sesuai RAB Excel: Rp 142.000",
        L: "Sesuai RAB Excel: Rp 147.000",
        XL: "Sesuai RAB Excel: Rp 152.000",
        XXL: "Sesuai RAB Excel: Rp 157.000"
      },
      hppProdi: {
        HTL: { L: 120000, P: 125000, rompi: 125000, celanaTB: 0, namaBaju: "Baju Prodi HTL", namaRompi: "Rompi Endek HTL", namaCelana: "" },
        KUL: { L: 165000, P: 165000, rompi: 0, celanaTB: 141500, namaBaju: "Baju Prodi KUL", namaRompi: "", namaCelana: "Celana TB Kuliner" },
        DKV: { L: 130000, P: 135000, rompi: 0, celanaTB: 0, namaBaju: "Baju Prodi DKV", namaRompi: "Rompi DKV", namaCelana: "" }
      },
      hppDasarItems: {
        L: [
          { kode: "A1", nama: "A1 Putih", harga: 95000 },
          { kode: "A2", nama: "A2 Batik", harga: 133000 },
          { kode: "A3", nama: "A3 HW", harga: 141500 },
          { kode: "B1", nama: "B1 Abu", harga: 141500 },
          { kode: "B2", nama: "B2 Hitam", harga: 141500 },
          { kode: "B3", nama: "B3 HW", harga: 151500 },
          { kode: "A7", nama: "A7 Olahraga", harga: 114000 },
          { kode: "B4", nama: "B4 Olahraga", harga: 107500 },
          { kode: "A8", nama: "A8 Fortasi", harga: 150000 }
        ],
        P: [
          { kode: "A1", nama: "A1 Putih", harga: 125500 },
          { kode: "A2", nama: "A2 Batik", harga: 138000 },
          { kode: "A3", nama: "A3 HW", harga: 147000 },
          { kode: "B1", nama: "B1 Abu", harga: 141500 },
          { kode: "B2", nama: "B2 Hitam", harga: 141500 },
          { kode: "B3", nama: "B3 HW", harga: 151500 },
          { kode: "A7", nama: "A7 Olahraga", harga: 114000 },
          { kode: "B4", nama: "B4 Olahraga", harga: 107500 },
          { kode: "C2", nama: "C2 Kerudung Putih (3 Stel)", harga: 50000 },
          { kode: "A8", nama: "A8 Fortasi", harga: 150000 }
        ]
      },
      pembagian: {
        koperasiPct: 10,
        operasionalPct: 10,
        guruPct: 80,
        pengurusPct: 70,
        anggotaPct: 30,
        cashbackPct: 15,
        jmlPengurus: 7,
        jmlAnggota: 8,
        jmlCashbackOrg: 14
      }
    };

    let masterSeragamData = {};
    try {
      const savedMS = localStorage.getItem('smkm_master_seragam');
      masterSeragamData = savedMS ? JSON.parse(savedMS) : JSON.parse(JSON.stringify(defaultMasterSeragam));
      if (!masterSeragamData.pembagian) masterSeragamData.pembagian = JSON.parse(JSON.stringify(defaultMasterSeragam.pembagian));
      if (!masterSeragamData.hppDasarItems) masterSeragamData.hppDasarItems = JSON.parse(JSON.stringify(defaultMasterSeragam.hppDasarItems));
      if (!masterSeragamData.hargaJual) masterSeragamData.hargaJual = JSON.parse(JSON.stringify(defaultMasterSeragam.hargaJual));
      if (!masterSeragamData.hppTS) masterSeragamData.hppTS = JSON.parse(JSON.stringify(defaultMasterSeragam.hppTS));
      if (!masterSeragamData.hppProdi) masterSeragamData.hppProdi = JSON.parse(JSON.stringify(defaultMasterSeragam.hppProdi));
    } catch (e) {
      masterSeragamData = JSON.parse(JSON.stringify(defaultMasterSeragam));
    }

    // Default Pesanan Seragam Kosong (0 Siswa) - Ditarik otomatis dari siswa yang sudah bayar di Kasir Bendahara
    const defaultSeragamDatabase = [];

    let seragamDatabase = [];
    try {
      const savedOrders = localStorage.getItem('smkm_seragam_orders');
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders);
        seragamDatabase = Array.isArray(parsed) ? parsed : [];
      } else {
        seragamDatabase = [];
      }
    } catch (e) {
      seragamDatabase = [];
    }



    // Helper Rupiah
    function formatRupiah(num) {
      const n = Number(num);
      if (isNaN(n) || !isFinite(n)) return "Rp 0";
      const parts = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return 'Rp ' + parts;
    }