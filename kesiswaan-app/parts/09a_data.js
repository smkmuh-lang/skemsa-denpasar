    // ==========================================
    // 1. DATA MASTER & CONFIGURATION
    // ==========================================

    const defaultSchoolSettings = {
      namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
      npsn: "69587343",
      akreditasi: "Terakreditasi A",
      tahunAjaran: "2026/2027",
      semester: "Ganjil",
      alamat: "Jl. Batukaru No. 44 Pemecutan, Denpasar Barat",
      kota: "Denpasar",
      provinsi: "Bali",
      kodePos: "80119",
      telp: "(0361) 422615",
      email: "smkmuhammadiyah.dps@gmail.com",
      website: "smkmuhammadiyahdenpasar.sch.id",
      kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr",
      nbmKepsek: "1.197.982",
      nipKepsek: "-",
      kaurKesiswaan: "Ronny Irvano, S. Kom",
      nbmKaur: "1.624.125",
      nipKaur: "-",
      sp1Threshold: 700,
      sp2Threshold: 500,
      sp3Threshold: 300
    };

    let schoolSettings = Object.assign({}, defaultSchoolSettings);

    const defaultSpConfig = {
      judul: "SURAT PERINGATAN 1 (SP 1)",
      nomor: "Nomor: SP.01/SMKM/KESISWAAN/X/2026",
      tglSurat: "23 Oktober 2026",
      perihal: "Peringatan Kedisiplinan & Pemanggilan Orang Tua/Wali",
      hariTgl: "Senin, 02 November 2026",
      waktu: "Pukul 09.00 WITA - Selesai",
      tempat: "Ruang Bimbingan Konseling (BK) SMK Muhammadiyah Denpasar",
      menghadap: "Tim Bimbingan Konseling (BK) dan Kaur Kesiswaan",
      catatanKhusus: ""
    };

    let spCustomConfig = Object.assign({}, defaultSpConfig);

    // 8 Real SPMB Students from CSV Attachment (with full biodata, parent, photo, and registration fields)
    const attachedSpmbStudents = [
      {
        nis: 1098,
        nisn: "0108300268",
        nik: "5171036609100004",
        nama: "ANGEL CHRISTIANE REJEKI",
        jenisKelamin: "PEREMPUAN",
        kelas: "XA",
        prodi: "DKV",
        tempatLahir: "DENPASAR",
        tanggalLahir: "9/29/2010",
        anakKe: "1",
        jumlahSaudara: "2",
        telp: "083119899416",
        email: "vienavi92@yahoo.com",
        alamat: "JLN RAYA PEMOGAN GANG NUSA INDAH BLOK B NO 26",
        kelurahan: "Pemogan",
        kecamatan: "Denpasar selatan",
        kabupaten: "Denpasar",
        jarakSekolah: "2km",
        transportasi: "DIANTAR ORANG TUA/GRAB/GOJEK",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "60",
        tinggiBadan: "161",
        golDarah: "B",
        penyakit: "Tidak ada",
        kelainan: "Tidak ada",
        sekolahSD: "PKBM Mirah Pemecutan Mandiri",
        alamatSD: "Jln subur Monang maning denpasar",
        ijazahSD: "DN/PA/23/ 0001717",
        sekolahSMP: "MTS HIDAYATULLAH DENPASAR",
        alamatSMP: "JLN RAYA PEMOGAN GANG PERINTIS",
        ijazahSMP: "-",
        namaAyah: "Rendy gunawan",
        nikAyah: "5171032405820004",
        pekerjaanAyah: "Wiraswasta",
        pendidikanAyah: "SMA",
        penghasilanAyah: ">5JT",
        telpAyah: "08995369087",
        namaIbu: "Vivi zulaechah",
        nikIbu: "3323096706920001",
        pekerjaanIbu: "Ibu rumah tangga",
        pendidikanIbu: "SMP",
        telpIbu: "083119899416",
        linkKK: "https://drive.google.com/open?id=1wogIbBtq26qP9MM4A6D-N4n6D51vJLL5",
        linkAkta: "https://drive.google.com/open?id=1Qx2RkBr7PnN6vcWXu9PH5yd33hbYy8cV",
        linkIjazahSD: "https://drive.google.com/open?id=11G6-J6Ldc88vsLrmbKKF0UIMcH3wwGPk",
        linkIjazahSMP: "https://drive.google.com/open?id=1Z0-cjqqN3rtUtyafWHH_ZLPHmOVRVYBD",
        foto: "https://drive.google.com/open?id=1nQb6NJ3uJOFQIo2UKHj1pKRNqUM4wbQd",
        linkAlamat: "HOUSE OF KHALISA",
        biayaPembayaran: "Seragam (Di Prioritaskan di pembayaran Daftar Ulang Rp.2.700.000)",
        buktiBayar: "https://drive.google.com/open?id=1XWts-yqBDf-A6WMSORTTr5nucPBTTOSS",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1099,
        nisn: "0115154251",
        nik: "3273201904110002",
        nama: "Trea Awatara Putra",
        jenisKelamin: "LAKI-LAKI",
        kelas: "XA",
        prodi: "PH",
        tempatLahir: "Denpasar",
        tanggalLahir: "4/19/2011",
        anakKe: "1",
        jumlahSaudara: "1",
        telp: "0881023185063",
        email: "Treaawataraputra@gmail.com",
        alamat: "Jln. Gunung Karang gang Kubu Padi no: 2XX",
        kelurahan: "Pemecutan Kelod",
        kecamatan: "Denpasar Barat",
        kabupaten: "Denpasar",
        jarakSekolah: "3 KM",
        transportasi: "MOTOR",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "73",
        tinggiBadan: "170",
        golDarah: "B",
        penyakit: "Tidak Ada",
        kelainan: "Tidak Ada",
        sekolahSD: "SD Muhammadiyah 3 Denpasar",
        alamatSD: "JL. Gunung Merbu no: 4 Denpasar",
        ijazahSD: "00",
        sekolahSMP: "SMP Muhammdiyah 2 Denpasar",
        alamatSMP: "JL. Gunung Merbu no: 4 Denpasar",
        ijazahSMP: "00",
        namaAyah: "Andi Bayu Putra",
        nikAyah: "3273203010780007",
        pekerjaanAyah: "Swasta",
        pendidikanAyah: "SMA",
        penghasilanAyah: ">5JT",
        telpAyah: "081805797555",
        namaIbu: "Pandan Arum Sri Harto",
        nikIbu: "3273205906770002",
        pekerjaanIbu: "Ibu Rumah Tangga",
        pendidikanIbu: "SMA",
        telpIbu: "088987172518",
        linkKK: "https://drive.google.com/open?id=1KI7x8D-tFH49U1dfL0VzJ0pPv4nvuCPW",
        linkAkta: "https://drive.google.com/open?id=1_XB6T-S4VecjfeRRA-ZkopXZJY0tPw7G",
        linkIjazahSD: "https://drive.google.com/open?id=1zxItmEO3jvLcjjvgzO9CL1IOw7pduhm5",
        linkIjazahSMP: "https://drive.google.com/open?id=1OavO-rOt6GoK4A3SXLijFpf-DJYM9Tb9",
        foto: "https://drive.google.com/open?id=1cEs-RY1JEwi3rVGihBKhd1vLFTkhebS0",
        linkAlamat: "https://maps.app.goo.gl/7KQhPdQsN75UnEcP9",
        biayaPembayaran: "SPP Juli 2026 Rp.300.000",
        buktiBayar: "https://drive.google.com/open?id=1Wlrw60u5L4aX26Ael72tPmeCikFiNj-w",
        ktpAyah: "https://drive.google.com/open?id=1JL8UGyZj4vlt4XdR7i-N19KuUWBrclMb",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1100,
        nisn: "3113227156",
        nik: "3510194505110001",
        nama: "Evelyn Alexandria Ma'rava",
        jenisKelamin: "PEREMPUAN",
        kelas: "XB",
        prodi: "KUL",
        tempatLahir: "Banyuwangi",
        tanggalLahir: "5/5/2011",
        anakKe: "1",
        jumlahSaudara: "2",
        telp: "085926461373",
        email: "ika.evelyn.any99@gmail.com",
        alamat: "Jl pura Demak depan gang lange IV",
        kelurahan: "Pemecutan kelod",
        kecamatan: "Denpasar barat",
        kabupaten: "Denpasar",
        jarakSekolah: "3",
        transportasi: "MOTOR",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "34",
        tinggiBadan: "142",
        golDarah: "B",
        penyakit: "Tidak ada",
        kelainan: "Tidak ada",
        sekolahSD: "SD Muhammadiyah 3 denpasar",
        alamatSD: "Jl Gn. Merbuk No 4 Tegal Kertha Denpasar barat",
        ijazahSD: "20230009061",
        sekolahSMP: "Smp Muhammadiyah 2 denpasar",
        alamatSMP: "Jl Gn. Merbuk No 4 Tegal Kertha Denpasar barat",
        ijazahSMP: "000",
        namaAyah: "Achmad Muhajir",
        nikAyah: "3510191707830009",
        pekerjaanAyah: "Wiraswasta",
        pendidikanAyah: "SMA",
        penghasilanAyah: ">5JT",
        telpAyah: "081238174770",
        namaIbu: "Ika Aniyati,S.E.,M.M.,CPL,CCD,CLA,CIRP",
        nikIbu: "3510196904850001",
        pekerjaanIbu: "Karyawan swasta",
        pendidikanIbu: "S2",
        telpIbu: "082144003692",
        linkKK: "https://drive.google.com/open?id=1WFc3kxbF5hFtDbGX9NqUT8Svu8idEkGj",
        linkAkta: "https://drive.google.com/open?id=1SrCsRzjCTGTbob2-Vr2d6lXOZUM8xmGk",
        linkIjazahSD: "https://drive.google.com/open?id=1PnlSZmuHv5oSBOCz1ACy3XB-qyiyxQyo",
        linkIjazahSMP: "https://drive.google.com/open?id=1xetT3LatBUvTvdimVPgV61R1O_Nfi4Xm",
        foto: "https://drive.google.com/open?id=145rWjXWEKfqyXnkgHqCQZ6rdv-3-Ptfi",
        linkAlamat: "https://maps.app.goo.gl/hL8q1ZwYatJEdze1A?g_st=aw",
        biayaPembayaran: "Seragam (Prioritaskan di pembayaran Daftar Ulang) Rp.2.700.000",
        buktiBayar: "https://drive.google.com/open?id=1bK8KbOn0aWdTLOfgI8hBArL4M9wsbP2o",
        ktpAyah: "https://drive.google.com/open?id=1W7aO2b2w2rQfO6zjr7LC9rWdbhexHjEX",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1101,
        nisn: "0104981088",
        nik: "5171032109100001",
        nama: "MUHAMMAD PUTRA YUDISTIRA",
        jenisKelamin: "LAKI-LAKI",
        kelas: "XA",
        prodi: "DKV",
        tempatLahir: "lumajang",
        tanggalLahir: "9/21/2010",
        anakKe: "2",
        jumlahSaudara: "3",
        telp: "0881026394241",
        email: "mpy45678@gmail.com",
        alamat: "jalan subur gg. mirah pemecutan 2 no. 35",
        kelurahan: "banjar Monang maning",
        kecamatan: "Denpasar",
        kabupaten: "bali",
        jarakSekolah: "3",
        transportasi: "MOTOR",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "35",
        tinggiBadan: "165",
        golDarah: "O",
        penyakit: "ga ada",
        kelainan: "ga ada",
        sekolahSD: "sd Pasrujambe 05, lumajang tawon songo",
        alamatSD: "Lumajang",
        ijazahSD: "DN-05/D-SD/K13/23/0163581",
        sekolahSMP: "PKBM MPM/ YKU",
        alamatSMP: "jalan subur gg Mirah hati gg. pemecutan 2",
        ijazahSMP: "belum ada",
        namaAyah: "wahyudi",
        nikAyah: "5171030304820004",
        pekerjaanAyah: "swasta",
        pendidikanAyah: "SMP",
        penghasilanAyah: "3-5JT",
        telpAyah: "081997141376",
        namaIbu: "Ismawati",
        nikIbu: "5171034705860023",
        pekerjaanIbu: "rumah tangga",
        pendidikanIbu: "SD",
        telpIbu: "0881037538742",
        linkKK: "https://drive.google.com/open?id=1tQ_pJ0YiGMTCMVVXXZ-oJrD5cJ7WTCaL",
        linkAkta: "https://drive.google.com/open?id=1gXVaHi_4kXPC0f90Q56N8MuWPlYrP-kC",
        linkIjazahSD: "https://drive.google.com/open?id=1YAuzg4NVXKpz02D9r5oBvyADexQfocFA",
        linkIjazahSMP: "https://drive.google.com/open?id=1supDRGBP9RZobbemeYGNp86Zcs2vK1Gg",
        foto: "https://drive.google.com/open?id=1QjcMWZs5UZ0Om1EE_qGEfxUdvOHm2Ma8",
        linkAlamat: "https://maps.app.goo.gl/xBPQ2a6oaw9wEYnw5",
        biayaPembayaran: "Pendaftaran Rp.250.000, Gedung Rp.1.300.000, Seragam Rp.2.700.000",
        buktiBayar: "https://drive.google.com/open?id=1tuvF-AzlFbNL61BLRgYpQ_ybAR9H8_Qm",
        ktpAyah: "https://drive.google.com/open?id=1Papxm1oAhYMTv0Awg214pe097r54wyhF",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1102,
        nisn: "3113139304",
        nik: "3510066801110001",
        nama: "Riesty Aulia Putri",
        jenisKelamin: "PEREMPUAN",
        kelas: "XA",
        prodi: "DKV",
        tempatLahir: "Banyuwangi",
        tanggalLahir: "1/28/2011",
        anakKe: "1",
        jumlahSaudara: "2",
        telp: "087717300878",
        email: "heriyanto0386@gmail.com",
        alamat: "Jl Merdeka Raya 2 No.10 Lingkungan Abian Basa",
        kelurahan: "Kuta",
        kecamatan: "Kuta",
        kabupaten: "Badung",
        jarakSekolah: "4.1",
        transportasi: "MOTOR",
        tempatTinggal: "KOST",
        beratBadan: "46",
        tinggiBadan: "163",
        golDarah: "A",
        penyakit: "Tidak ada",
        kelainan: "Tidak ada",
        sekolahSD: "MI Raudlatul Mustarsydin Kuta",
        alamatSD: "Jl Mertanadi II Kuta",
        ijazahSD: "002/MI18,07,0002/PP01,1/06/2023",
        sekolahSMP: "MTs Al Muhajirin Denpasar",
        alamatSMP: "Jl. Taman Pancing Denpasar Selatan",
        ijazahSMP: "-",
        namaAyah: "Abdussalam Heriyanto",
        nikAyah: "3510062403860006",
        pekerjaanAyah: "Driver Ojek Online",
        pendidikanAyah: "SMA",
        penghasilanAyah: "3-5JT",
        telpAyah: "081999550044",
        namaIbu: "Siti Fatimah",
        nikIbu: "3510066210820003",
        pekerjaanIbu: "Ibu Rumah Tangga",
        pendidikanIbu: "SMA",
        telpIbu: "081999550033",
        linkKK: "https://drive.google.com/open?id=1NZMt6ltdUs2zDtYwoa0g_lppx_29zhpS",
        linkAkta: "https://drive.google.com/open?id=1dSSdXdWdVpRy9v1KWR268j_rxAP0WUy4",
        linkIjazahSD: "https://drive.google.com/open?id=1jsRCMEueFpIzx1Utn3PinDaTNhnPSxLT",
        linkIjazahSMP: "https://drive.google.com/open?id=16nblQUjGCfQ_oKATPo5i1G2hyqKqnRzy",
        foto: "https://drive.google.com/open?id=1C9F8ysjTYF3t3QAZD8GTG3QC6NSQ70ba",
        linkAlamat: "https://maps.app.goo.gl/",
        biayaPembayaran: "SPP Juli 2026 Rp.300.000, Seragam Rp.2.700.000",
        buktiBayar: "https://drive.google.com/open?id=1lTCY09_3M956TS19ultPmzsZW7wAwx71",
        ktpAyah: "https://drive.google.com/open?id=1qUAuzRXy-JFNh8j8oAWGaLRVd_5zN7gt",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1103,
        nisn: "3116073536",
        nik: "3309096006110001",
        nama: "Shofia nur fauziah arifin",
        jenisKelamin: "PEREMPUAN",
        kelas: "XB",
        prodi: "KUL",
        tempatLahir: "Boyolali",
        tanggalLahir: "6/20/2011",
        anakKe: "2",
        jumlahSaudara: "3",
        telp: "087890684733",
        email: "Dindahalim084@gmail.com",
        alamat: "Jln Raya pemogan gg padi",
        kelurahan: "Pemogan",
        kecamatan: "Denpasar selatan",
        kabupaten: "Denpasar",
        jarakSekolah: "4 km",
        transportasi: "DIANTAR ORANG TUA/GRAB/GOJEK",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "50",
        tinggiBadan: "156",
        golDarah: "AB",
        penyakit: "Tidak ada",
        kelainan: "Tidak ada",
        sekolahSD: "Mi Hidayatullah",
        alamatSD: "Jln raya pemogan gg taman",
        ijazahSD: "3116073536",
        sekolahSMP: "Mts Hidayatullah",
        alamatSMP: "Jln raya pemogan gg printis",
        ijazahSMP: "0",
        namaAyah: "Nur arifin",
        nikAyah: "3309092001810001",
        pekerjaanAyah: "Swasta",
        pendidikanAyah: "SMA",
        penghasilanAyah: "3-5JT",
        telpAyah: "081336225226",
        namaIbu: "Siti nur halimah",
        nikIbu: "3309094710850001",
        pekerjaanIbu: "Ibu rumah tangga",
        pendidikanIbu: "SMA",
        telpIbu: "085738370813",
        linkKK: "https://drive.google.com/open?id=18F3TeZ5TUUMTRFN2S_zr0zESzyYl6Lbw",
        linkAkta: "https://drive.google.com/open?id=1J3ST3n8T1NjrzThsA7waw6s8KZzCk4wz",
        linkIjazahSD: "https://drive.google.com/open?id=1RooS_SuUKViAcihGldVLXWzsfeRrLOHQ",
        linkIjazahSMP: "https://drive.google.com/open?id=1uvJOq3Hxu481EOHaFCC8D4yv2ghrambD",
        foto: "https://drive.google.com/open?id=1MI665SjHlBTuxI17vRjyZuBtsKqO447f",
        linkAlamat: "https://maps.app.goo.gl/V4LGkcnsmhhpE3NX9?g_st=aw",
        biayaPembayaran: "Pendaftaran Rp.250.000, Gedung Rp.1.300.000, Seragam Rp.2.700.000",
        buktiBayar: "https://drive.google.com/open?id=1QH8kNR7LKVU7iC0bTFth15KbJqqFoxzz",
        ktpAyah: "https://drive.google.com/open?id=1NdGnEzbM8ufJJsVBDJNbR247gLXCdiOP",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1104,
        nisn: "0103320865",
        nik: "5171034510100094",
        nama: "Octa Seyla Mutia Rohma",
        jenisKelamin: "PEREMPUAN",
        kelas: "XB",
        prodi: "KUL",
        tempatLahir: "Lamongan",
        tanggalLahir: "10/5/2010",
        anakKe: "2",
        jumlahSaudara: "3",
        telp: "08133631760",
        email: "renyprasetya77@gmail.com",
        alamat: "Jl. pulau seram no 2a",
        kelurahan: "Dauh puri klod",
        kecamatan: "Denpasar Barat",
        kabupaten: "Denpasar",
        jarakSekolah: "3,8 km",
        transportasi: "MOTOR",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "42",
        tinggiBadan: "160",
        golDarah: "O",
        penyakit: "Tidak ada",
        kelainan: "Tidak ada",
        sekolahSD: "MI Al-miftah",
        alamatSD: "jln.ahmad yani no 26",
        ijazahSD: "0046/MI. 18.09.0045/PP. 01.1/06/2023",
        sekolahSMP: "Mts Bali Bina Insani",
        alamatSMP: "jln raya timpang meliling karambitan Tabanan",
        ijazahSMP: "0",
        namaAyah: "Bambang Sudarmawan",
        nikAyah: "5171033112790064",
        pekerjaanAyah: "wiraswasta",
        pendidikanAyah: "SMP",
        penghasilanAyah: "1-3JT",
        telpAyah: "081237761390",
        namaIbu: "Reny Prasetya",
        nikIbu: "5171034905840003",
        pekerjaanIbu: "ibu rumah tangga",
        pendidikanIbu: "SMA",
        telpIbu: "082147160741",
        linkKK: "https://drive.google.com/open?id=1Dyl5Mblua4i2CEXqXLEvuvrAaX9-aIDZ",
        linkAkta: "https://drive.google.com/open?id=1xTL5_A1BBvuyLrKc6506nbP3JvGco8Ai",
        linkIjazahSD: "https://drive.google.com/open?id=1lPn42d_P2Sfx3prf5G7-0II1wh0q8Ui4",
        linkIjazahSMP: "https://drive.google.com/open?id=1CqcZ5EvC7I5Ivc5pvtJCXPfC-OA4krjJ",
        foto: "https://drive.google.com/open?id=1-QuhM-KuLJ-B63vAtnkdtVFSB6vjTCrk",
        biayaPembayaran: "Pendaftaran Rp.250.000, Gedung Rp.1.300.000, Seragam Rp.2.700.000",
        buktiBayar: "https://drive.google.com/open?id=11QClKSAxg7E6eEU9KZ4uU-BQk0BK0uxt",
        ktpAyah: "https://drive.google.com/open?id=1tUxsruu5tZj3vunS8SHBQDogkfq0HOjF",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      },
      {
        nis: 1105,
        nisn: "0112899150",
        nik: "3329151403110003",
        nama: "Randiathaa Nauval Fauzan",
        jenisKelamin: "LAKI-LAKI",
        kelas: "XB",
        prodi: "KUL",
        tempatLahir: "Brebes",
        tanggalLahir: "3/14/2011",
        anakKe: "1",
        jumlahSaudara: "2",
        telp: "087735382394",
        email: "alasbanawasa@gmail.com",
        alamat: "Jl.raya Sesetan no.159",
        kelurahan: "Banjar gaduh",
        kecamatan: "Sesetan",
        kabupaten: "Denpasar Selatan",
        jarakSekolah: "2,4 km",
        transportasi: "DIANTAR ORANG TUA/GRAB/GOJEK",
        tempatTinggal: "DENGAN ORANG TUA",
        beratBadan: "45",
        tinggiBadan: "165",
        golDarah: "O",
        penyakit: "Tidak ada",
        kelainan: "Tidak ada",
        sekolahSD: "SDN Karangsari",
        alamatSD: "Dukuh karangsari",
        ijazahSD: "DN-03/D-SD/K13/23/",
        sekolahSMP: "SMPN 4 larangan",
        alamatSMP: "Jalan balaidesa wlahar",
        ijazahSMP: "-",
        namaAyah: "Tonari",
        nikAyah: "3329150305870006",
        pekerjaanAyah: "Wiraswasta",
        pendidikanAyah: "SD",
        penghasilanAyah: ">5JT",
        telpAyah: "081908084141",
        namaIbu: "Endang purwanti",
        nikIbu: "3329155303920002",
        pekerjaanIbu: "Ibu rumah tangga",
        pendidikanIbu: "SD",
        telpIbu: "0895381109834",
        linkKK: "https://drive.google.com/open?id=1TWy5Hn6ZVRLTBBknfPEbUe1g3nLtZTCj",
        linkAkta: "https://drive.google.com/open?id=13O3ZMiaVLtSnRwy6yhMN6OXEQNWqsOxK",
        linkIjazahSD: "https://drive.google.com/open?id=1WkHjI__Nl3WkTwKx_aDmbxW1JQwn0Kld",
        linkIjazahSMP: "https://drive.google.com/open?id=175YX-YBW_0u-1KLdx46aTL28br4AtQIi",
        foto: "https://drive.google.com/open?id=1FmeDEdtqC8n-Uf-7bT7h4jmsLmEYr4Zc",
        linkAlamat: "https://maps.app.goo.gl/QxEPwqMvbtthuaZm9?g_st=ac",
        biayaPembayaran: "Pendaftaran Rp.250.000",
        buktiBayar: "https://drive.google.com/open?id=1ICsEuh4GOq8j3powT6LoGhGinMbcqHBE",
        ktpAyah: "https://drive.google.com/open?id=1IEOMGISNq0BOBwlvseSAjTE-7UfJsozQ",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      }
    ];

    // Global UI state
    let currentRole = 'kesiswaan';
    let currentFilteredCategory = 'ALL';
    let docPreviewMode = 'raport';
    let cardPreviewSide = 'both';
    let pendingImportCsvList = [];
    let selectedStudentForDetail = null;

    // Helper Google Drive image converter
    function getStudentPhotoUrl(s) {
      if (!s) return '';
      let url = s.foto || '';
      if (!url) {
        return "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='130' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5'><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'></path><circle cx='12' cy='7' r='4'></circle></svg>";
      }
      let match = url.match(/[?&]id=([a-zA-Z0-9_-]+)/) || url.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w500`;
      }
      return url;
    }

    // LocalStorage State Management
    function saveStateToLocalStorage() {
      try {
        localStorage.setItem('kesiswaan_school_settings', JSON.stringify(schoolSettings));
        localStorage.setItem('kesiswaan_sp_config', JSON.stringify(spCustomConfig));
        localStorage.setItem('kesiswaan_master_students', JSON.stringify(masterStudents));
        localStorage.setItem('kesiswaan_katalog_poin', JSON.stringify(katalogPoinMerit));
        localStorage.setItem('kesiswaan_poin_logs', JSON.stringify(poinLogHistory));
        localStorage.setItem('kesiswaan_ekskul_list', JSON.stringify(masterEkskulList));
        localStorage.setItem('kesiswaan_tracer_list', JSON.stringify(tracerAlumniList));
      } catch (e) {
        console.warn("Error saving to localStorage:", e);
      }
    }

    function loadStateFromLocalStorage() {
      try {
        const rawSettings = localStorage.getItem('kesiswaan_school_settings');
        if (rawSettings) schoolSettings = Object.assign({}, defaultSchoolSettings, JSON.parse(rawSettings));

        const rawSp = localStorage.getItem('kesiswaan_sp_config');
        if (rawSp) spCustomConfig = Object.assign({}, defaultSpConfig, JSON.parse(rawSp));

        const rawStudents = localStorage.getItem('kesiswaan_master_students');
        if (rawStudents) {
          const parsed = JSON.parse(rawStudents);
          if (Array.isArray(parsed) && parsed.length > 0) {
            masterStudents = parsed;
          }
        } else {
          // Merge attached SPMB students into masterStudents if not yet present
          attachedSpmbStudents.forEach(item => {
            if (!masterStudents.some(ms => ms.nis === item.nis || ms.nama.toLowerCase() === item.nama.toLowerCase())) {
              masterStudents.push(item);
            }
          });
        }

        const rawKatalog = localStorage.getItem('kesiswaan_katalog_poin');
        if (rawKatalog) {
          const parsed = JSON.parse(rawKatalog);
          if (Array.isArray(parsed) && parsed.length > 0) katalogPoinMerit = parsed;
        }

        const rawLogs = localStorage.getItem('kesiswaan_poin_logs');
        if (rawLogs) {
          const parsed = JSON.parse(rawLogs);
          if (Array.isArray(parsed) && parsed.length > 0) poinLogHistory = parsed;
        }

        const rawEkskul = localStorage.getItem('kesiswaan_ekskul_list');
        if (rawEkskul) {
          const parsed = JSON.parse(rawEkskul);
          if (Array.isArray(parsed) && parsed.length > 0) masterEkskulList = parsed;
        }

        const rawTracer = localStorage.getItem('kesiswaan_tracer_list');
        if (rawTracer) {
          const parsed = JSON.parse(rawTracer);
          if (Array.isArray(parsed) && parsed.length > 0) tracerAlumniList = parsed;
        }
      } catch (e) {
        console.warn("Error loading from localStorage:", e);
      }
    }
