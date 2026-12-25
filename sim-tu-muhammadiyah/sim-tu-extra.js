/**
 * ============================================================================
 * SIM-TU EXTRA MODULES (STANDAR TATA USAHA SEKOLAH / KAMPUS SMK)
 * 1. Template Surat Resmi Siap Cetak (8 Template Baku SMK)
 * 2. Berita Acara & Bukti Penyerahan Dokumen / Raport (Wali Kelas <-> TU)
 * 3. Arsip Guru, Kepegawaian & SK (GTY/GTT, Pembagian Tugas, Serdik, dll.)
 * 4. Arsip Dokumen Sekolah & Legalitas Lainnya (Akreditasi, MoU DUDI, KOSP)
 * Tersimpan di kunci "simtu_extra_modules_v1" -> otomatis tersinkron ke Supabase!
 * ============================================================================
 */

const SIMTU_EXTRA_KEY = "simtu_extra_modules_v1";

function simtuToday() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function simtuDateID(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  } catch (_) {
    return iso;
  }
}

const SURAT_TEMPLATES = [
  {
    id: "ket-aktif",
    nama: "Surat Keterangan Siswa Aktif",
    kode: "421.5/KET",
    perihal: "Surat Keterangan Siswa Aktif",
    tujuan: "Bapak/Ibu Pimpinan Instansi / Yang Berkepentingan",
    isi: `Yang bertanda tangan di bawah ini Kepala SMK Muhammadiyah Denpasar menerangkan dengan sesungguhnya bahwa:\n\nNama Lengkap : [Nama Siswa]\nNIS / NISN   : [NIS / NISN]\nKelas / Prodi: [Kelas / DKV / Kuliner / Perhotelan]\nTahun Ajaran : 2026/2027\n\nAdalah benar peserta didik aktif yang terdaftar dan sedang menempuh pendidikan di SMK Muhammadiyah Denpasar. Surat keterangan ini dibuat untuk keperluan: [Beasiswa / Administrasi Bank / Tunjangan Orang Tua].\n\nDemikian surat keterangan ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.`
  },
  {
    id: "surat-tugas",
    nama: "Surat Tugas Guru / Staf",
    kode: "094/ST",
    perihal: "Surat Tugas Dinas / Kegiatan",
    tujuan: "Guru / Tenaga Kependidikan Terkait",
    isi: `Yang bertanda tangan di bawah ini Kepala SMK Muhammadiyah Denpasar menugaskan kepada:\n\nNama         : [Nama Guru / Staf]\nNBM / NIP    : [NBM]\nJabatan      : [Guru Mapel / Wali Kelas / Staf TU]\n\nUntuk melaksanakan tugas: [Mengikuti Workshop / Pendampingan Lomba / Monitoring PKL Industri] yang diselenggarakan pada:\nHari/Tanggal : [Hari, Tanggal]\nWaktu        : [08.00 WITA - Selesai]\nTempat       : [Lokasi Kegiatan]\n\nSetelah melaksanakan tugas, harap melaporkan hasilnya kepada Kepala Sekolah. Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.`
  },
  {
    id: "pengantar-pkl",
    nama: "Surat Permohonan / Pengantar PKL Industri (DUDI)",
    kode: "421.5/PKL",
    perihal: "Permohonan Penempatan Praktik Kerja Lapangan (PKL)",
    tujuan: "Yth. Pimpinan / HRD [Nama Perusahaan / Hotel / Agensi]",
    isi: `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nDalam rangka pelaksanaan program link and match pendidikan vokasi SMK Muhammadiyah Denpasar Tahun Ajaran 2026/2027, kami bermaksud mengajukan permohonan penempatan Praktik Kerja Lapangan (PKL) bagi peserta didik kami:\n\nProgram Keahlian : [Desain Komunikasi Visual / Kuliner / Perhotelan]\nJumlah Siswa     : [Jumlah] Siswa (daftar nama terlampir)\nPeriode PKL      : [Bulan Mulai] s.d. [Bulan Selesai]\n\nBesar harapan kami Bapak/Ibu berkenan menerima peserta didik kami untuk belajar dan berkontribusi di perusahaan yang Bapak/Ibu pimpin. Atas perhatian dan kerja samanya kami ucapkan terima kasih.`
  },
  {
    id: "kelakuan-baik",
    nama: "Surat Keterangan Berkelakuan Baik",
    kode: "421.5/SKB",
    perihal: "Surat Keterangan Berkelakuan Baik",
    tujuan: "Yang Berkepentingan",
    isi: `Yang bertanda tangan di bawah ini Kepala SMK Muhammadiyah Denpasar menerangkan bahwa:\n\nNama Lengkap : [Nama Siswa]\nNIS / NISN   : [NIS / NISN]\nKelas / Prodi: [Kelas / Prodi]\n\nBerdasarkan catatan SIM Kesiswaan dan Unit Bimbingan & Konseling (BK) sekolah, peserta didik tersebut selama menjadi siswa SMK Muhammadiyah Denpasar berkelakuan BAIK dan tidak pernah terlibat pelanggaran berat/tindak pidana.\n\nSurat keterangan ini diberikan untuk keperluan: [Pendaftaran Beasiswa / Melamar Kerja / Lomba].`
  },
  {
    id: "undangan-rapat",
    nama: "Surat Undangan Rapat Dinas / Orang Tua",
    kode: "005/UND",
    perihal: "Undangan Rapat Koordinasi",
    tujuan: "Yth. Bapak/Ibu Dewan Guru / Orang Tua Wali Siswa",
    isi: `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nMengharap dengan hormat kehadiran Bapak/Ibu dalam acara Rapat Koordinasi yang insya Allah akan dilaksanakan pada:\n\nHari / Tanggal : [Hari, Tanggal]\nWaktu          : [09.00 WITA - Selesai]\nTempat         : Ruang Pertemuan SMK Muhammadiyah Denpasar\nAgenda         : [Evaluasi KBM / Pembagian Raport / Persiapan UKK & PKL]\n\nMengingat pentingnya agenda tersebut, dimohon kehadiran Bapak/Ibu tepat pada waktunya. Atas perhatiannya kami ucapkan terima kasih.`
  },
  {
    id: "pindah-sekolah",
    nama: "Surat Keterangan Pindah / Mutasi Sekolah",
    kode: "422.1/MUT",
    perihal: "Surat Keterangan Pindah Sekolah (Mutasi Keluar)",
    tujuan: "Yth. Kepala Sekolah Tujuan",
    isi: `Yang bertanda tangan di bawah ini Kepala SMK Muhammadiyah Denpasar menerangkan bahwa sesuai permohonan orang tua/wali, peserta didik:\n\nNama Lengkap : [Nama Siswa]\nNIS / NISN   : [NIS / NISN]\nKelas / Prodi: [Kelas / Prodi]\nAlasan Pindah: [Mengikuti Kepindahan Tugas Orang Tua]\n\nTerhitung mulai tanggal [Tanggal], yang bersangkutan dinyatakan pindah ke [Nama Sekolah Tujuan]. Bersama ini dilampirkan Buku Raport asli dan surat keterangan bebas administrasi sekolah.`
  },
  {
    id: "pengantar-legalisir",
    nama: "Surat Pengantar Legalisir Ijazah / Dokumen",
    kode: "421.5/LEG",
    perihal: "Keterangan Keabsahan & Legalisir Dokumen",
    tujuan: "Yang Berkepentingan",
    isi: `Dengan ini Kepala SMK Muhammadiyah Denpasar menerangkan bahwa salinan Ijazah / Transkrip Nilai atas nama:\n\nNama Alumni : [Nama Alumni]\nTahun Lulus : [Tahun Lulus]\nNo. Ijazah  : [Nomor Seri Ijazah]\n\nTelah diperiksa dan sesuai dengan arsip buku induk serta dokumen asli yang tersimpan di Tata Usaha SMK Muhammadiyah Denpasar.`
  },
  {
    id: "dispensasi-lomba",
    nama: "Surat Dispensasi Lomba / Kegiatan",
    kode: "421.7/DISP",
    perihal: "Permohonan Dispensasi Mengikuti Kegiatan / Lomba",
    tujuan: "Yth. Bapak/Ibu Guru Pengajar Kelas Terkait",
    isi: `Dengan hormat, kami memohon dispensasi tidak mengikuti kegiatan belajar mengajar di kelas bagi peserta didik berikut:\n\nNama / Kelas : [Daftar Nama Siswa & Kelas]\nKegiatan     : [Lomba LKS SMK / OlympicAD / Kegiatan IPM]\nHari/Tanggal : [Hari, Tanggal]\n\nDemikian surat dispensasi ini disampaikan agar dapat dicatat sebagai izin tugas sekolah (bukan alpa). Terima kasih.`
  }
];

const SIMTU_EXTRA_SEED = {
  serahTerima: [
    {
      id: "BA-001",
      nomorBA: "001/BA-TU/SMKM-DPS/XII/2026",
      tanggal: "2026-12-20",
      jenisDokumen: "Buku Raport Semester Ganjil",
      kelas: "XA — DKV",
      jumlahBerkas: "32 Eksemplar (Lengkap)",
      pihakPenyerah: "Wali Kelas XA",
      jabatanPenyerah: "Wali Kelas",
      pihakPenerima: "Staf Administrasi TU",
      kondisi: "Lengkap & Baik",
      catatan: "Seluruh raport telah ditandatangani Kepala Sekolah & Orang Tua, diserahkan kembali ke lemari arsip TU."
    },
    {
      id: "BA-002",
      nomorBA: "002/BA-TU/SMKM-DPS/XII/2026",
      tanggal: "2026-12-22",
      jenisDokumen: "Daftar Nilai & Perangkat Ajar Semester Ganjil",
      kelas: "XIA — Kuliner",
      jumlahBerkas: "1 Bundel Map",
      pihakPenyerah: "Guru Mapel Produktif Kuliner",
      jabatanPenyerah: "Guru Mapel",
      pihakPenerima: "Kaur Kurikulum & TU",
      kondisi: "Lengkap & Baik",
      catatan: "Berisi CP, ATP, Modul Ajar, dan rekap nilai akhir semester."
    }
  ],
  arsipGuruSk: [
    {
      id: "SKG-001",
      namaGuru: "DM. Edy Suprayitno, S.Pd.,Gr.",
      nbm: "1.197.982",
      nuptk: "-",
      statusPegawai: "GTY",
      mapelJabatan: "Kepala Sekolah",
      jenisSk: "SK Pengangkatan Kepala Sekolah",
      nomorSk: "012/KEP/II.4/D/2024",
      tanggalSk: "2024-07-01",
      berlaku: "2024 – 2028",
      lokasiFisik: "Lemari Besi A / Odner SK-01",
      linkPdf: ""
    },
    {
      id: "SKG-002",
      namaGuru: "Ronny Irvano, S.Kom.",
      nbm: "1.624.125",
      nuptk: "-",
      statusPegawai: "GTY",
      mapelJabatan: "Kaur Kesiswaan / Guru Informatika & DKV",
      jenisSk: "SK Pembagian Tugas Mengajar",
      nomorSk: "045/KEP/SMKM-DPS/VII/2026",
      tanggalSk: "2026-07-13",
      berlaku: "TA 2026/2027",
      lokasiFisik: "Lemari A / Odner Kurikulum-02",
      linkPdf: ""
    },
    {
      id: "SKG-003",
      namaGuru: "Siti Kurnia Ningsih, S.Kom",
      nbm: "-",
      nuptk: "-",
      statusPegawai: "GTY",
      mapelJabatan: "Bendahara Sekolah / Guru Produktif",
      jenisSk: "SK Pengangkatan GTY/GTT",
      nomorSk: "028/KEP/SMKM-DPS/VII/2025",
      tanggalSk: "2025-07-01",
      berlaku: "Aktif",
      lokasiFisik: "Lemari A / Odner Kepegawaian-01",
      linkPdf: ""
    }
  ],
  arsipSekolah: [
    {
      id: "ARS-001",
      kode: "420/AKR/01",
      judul: "Sertifikat Akreditasi Sekolah Peringkat A (Unggul)",
      kategori: "Legalitas & Akreditasi",
      tahun: "2024",
      lokasiFisik: "Brankas Utama / Map Legalitas 01",
      retensi: "Permanen",
      linkPdf: "",
      keterangan: "NPSN 69987343 — Arsip vital sekolah."
    },
    {
      id: "ARS-002",
      kode: "421.5/MOU/05",
      judul: "Dokumen MoU Kerjasama PKL & DUDI (DKV, Kuliner, Perhotelan)",
      kategori: "MoU & Kerjasama DUDI",
      tahun: "2026",
      lokasiFisik: "Lemari B / Odner Humas-DUDI 03",
      retensi: "Aktif",
      linkPdf: "",
      keterangan: "Kumpulan perjanjian kerjasama hotel, restoran, dan agensi kreatif mitra."
    },
    {
      id: "ARS-003",
      kode: "423/KOSP/01",
      judul: "Dokumen Kurikulum Operasional Satuan Pendidikan (KOSP) 2026/2027",
      kategori: "Kurikulum & KOSP",
      tahun: "2026",
      lokasiFisik: "Lemari B / Odner Kurikulum 01",
      retensi: "Aktif",
      linkPdf: "",
      keterangan: "Telah disahkan Pengawas SMK & Majelis Dikdasmen."
    }
  ]
};

window.SimTuExtra = {
  state: {
    serahTerima: [],
    arsipGuruSk: [],
    arsipSekolah: []
  },
  selectedTemplateId: "ket-aktif",
  searchGuruSk: "",
  filterJenisSk: "all",
  searchArsip: "",
  filterKatArsip: "all",

  esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  getSchoolInfo() {
    const cfg = typeof appSettings !== "undefined" ? appSettings : {};
    const kop = (this.state && this.state.kopConfig) ? this.state.kopConfig : {};
    const rawNbm = kop.nbmKepsek || cfg.kepsekNbm || "NBM. 1.197.982";
    const cleanNbm = /^NBM/i.test(rawNbm) ? rawNbm : `NBM. ${rawNbm}`;
    return {
      majelis: kop.majelis || cfg.majelis || "MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL",
      pimpinan: kop.pimpinan || cfg.pimpinan || "PIMPINAN DAERAH MUHAMMADIYAH KOTA DENPASAR",
      nama: kop.nama || (cfg.schoolName && !cfg.schoolName.includes("Berubah") ? cfg.schoolName : "SMK MUHAMMADIYAH DENPASAR"),
      subjudul: kop.subjudul !== undefined ? kop.subjudul : 'Terakreditasi "A" • NPSN: 69987343 • Prodi: DKV, Kuliner, Perhotelan',
      alamat: kop.alamat || cfg.alamat || "Jl. Batanta No. 80, Kota Denpasar - Bali 80113 • Telp: (0361) 422615",
      kota: kop.kota || "Denpasar",
      kepsek: kop.kepsek || cfg.kepsekName || "DM. Edy Suprayitno, S.Pd., Gr.",
      nbmKepsek: cleanNbm,
      logoData: kop.logoData || cfg.customLogoData || "",
      logoSize: kop.logoSize || "auto",
      ttdKepsekData: kop.ttdKepsekData || ""
    };
  },

  init() {
    try {
      const saved = JSON.parse(localStorage.getItem(SIMTU_EXTRA_KEY) || "null");
      if (saved) {
        this.state = {
          serahTerima: Array.isArray(saved.serahTerima) ? saved.serahTerima : JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED.serahTerima)),
          arsipGuruSk: Array.isArray(saved.arsipGuruSk) ? saved.arsipGuruSk : JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED.arsipGuruSk)),
          arsipSekolah: Array.isArray(saved.arsipSekolah) ? saved.arsipSekolah : JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED.arsipSekolah)),
          kopConfig: saved.kopConfig && typeof saved.kopConfig === "object" ? saved.kopConfig : {}
        };
      } else {
        this.state = { ...JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED)), kopConfig: {} };
        this.save();
      }
    } catch (_) {
      this.state = { ...JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED)), kopConfig: {} };
    }

    this.ensurePrintModal();
    this.renderTemplateSurat();
    this.renderSerahTerima();
    this.renderArsipGuruSk();
    this.renderArsipSekolah();
  },

  save() {
    localStorage.setItem(SIMTU_EXTRA_KEY, JSON.stringify(this.state));
  },

  ensurePrintModal() {
    if (document.getElementById("simtuExtraPrintModal")) return;
    const modal = document.createElement("div");
    modal.id = "simtuExtraPrintModal";
    modal.className = "fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-50 hidden flex items-start sm:items-center justify-center p-2 sm:p-4";
    modal.innerHTML = `
      <div class="bg-slate-100 rounded-2xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-slate-300 overflow-hidden">
        <div class="px-4 sm:px-6 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
          <div>
            <div id="simtuExtraPrintTitle" class="text-sm font-bold flex items-center gap-2">
              <i class="fa-solid fa-file-pdf text-emerald-400"></i> Pratinjau Dokumen Resmi (Siap Cetak / Simpan PDF)
            </div>
            <div class="text-[11px] text-slate-300">Tips: Klik langsung teks pada surat di bawah jika ingin menyempurnakan sebelum Simpan PDF.</div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="SimTuExtra.executeIframePrint()" class="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-lg transition flex items-center gap-1.5 shadow">
              <i class="fa-solid fa-print"></i> Cetak / Simpan PDF
            </button>
            <button type="button" onclick="document.getElementById('simtuExtraPrintModal').classList.add('hidden')" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg">
              ✕ Tutup
            </button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-200/80">
          <div id="simtuExtraPrintDoc" contenteditable="true" class="max-w-[780px] mx-auto bg-white shadow-lg rounded-lg p-8 sm:p-10 text-black outline-none"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  },

  printHtml(html, title = "Pratinjau Dokumen Resmi (Siap Cetak / Simpan PDF)") {
    this.ensurePrintModal();
    const docEl = document.getElementById("simtuExtraPrintDoc");
    const titleEl = document.getElementById("simtuExtraPrintTitle");
    if (titleEl) titleEl.innerHTML = `<i class="fa-solid fa-file-pdf text-emerald-400"></i> ${this.esc(title)}`;
    if (docEl) docEl.innerHTML = html;
    document.getElementById("simtuExtraPrintModal").classList.remove("hidden");
  },

  executeIframePrint() {
    const docEl = document.getElementById("simtuExtraPrintDoc");
    if (!docEl) return;
    let iframe = document.getElementById("simtuPrintFrame");
    if (iframe) iframe.remove();
    iframe = document.createElement("iframe");
    iframe.id = "simtuPrintFrame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const idoc = iframe.contentWindow.document;
    idoc.open();
    idoc.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Dokumen Resmi SIM-TU</title>
  <style>
    @page { size: A4 portrait; margin: 14mm 18mm; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #fff; color: #000; font-family: 'Times New Roman', Times, serif; }
    img { max-width: 100%; }
  </style>
</head>
<body>${docEl.innerHTML}</body>
</html>`);
    idoc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }, 220);
  },

  kopSuratHtml() {
    const sch = this.getSchoolInfo();
    // Hitung jumlah baris teks kop aktif agar ukuran logo otomatis sejajar tinggi teks
    const activeLines = [sch.majelis, sch.pimpinan, sch.nama, sch.subjudul, sch.alamat].filter(Boolean).length;
    let logoH = 84;
    if (sch.logoSize && sch.logoSize !== "auto") {
      logoH = parseInt(sch.logoSize, 10) || 92;
    } else {
      if (activeLines <= 2) logoH = 68;
      else if (activeLines === 3) logoH = 82;
      else if (activeLines === 4) logoH = 96;
      else logoH = 108;
    }
    const colW = logoH + 16;

    const logoMarkup = sch.logoData
      ? `<img src="${sch.logoData}" alt="Logo Sekolah" style="height:${logoH}px; width:auto; max-width:${logoH + 14}px; object-fit:contain; display:block; margin:0 auto;">`
      : `<svg viewBox="0 0 100 100" style="width:${logoH}px; height:${logoH}px; display:block; margin:0 auto;">
          <circle cx="50" cy="50" r="46" fill="#047857" stroke="#fbbf24" stroke-width="2"/>
          <g stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round">
            <line x1="50" y1="6" x2="50" y2="18"/><line x1="72" y1="12" x2="66" y2="22.4"/>
            <line x1="88" y1="28" x2="77.6" y2="34"/><line x1="94" y1="50" x2="82" y2="50"/>
            <line x1="88" y1="72" x2="77.6" y2="66"/><line x1="72" y1="88" x2="66" y2="77.6"/>
            <line x1="50" y1="94" x2="50" y2="82"/><line x1="28" y1="88" x2="34" y2="77.6"/>
            <line x1="12" y1="72" x2="22.4" y2="66"/><line x1="6" y1="50" x2="18" y2="50"/>
            <line x1="12" y1="28" x2="22.4" y2="34"/><line x1="28" y1="12" x2="34" y2="22.4"/>
          </g>
          <circle cx="50" cy="50" r="26" fill="#064e3b" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="50" y="48" text-anchor="middle" font-family="serif" font-size="13" font-weight="bold" fill="#ffffff">محمدية</text>
          <text x="50" y="61" text-anchor="middle" font-family="sans-serif" font-size="7" font-weight="bold" fill="#fef08a">SMK</text>
        </svg>`;

    return `
      <table style="width:100%; border-collapse:collapse; border-bottom: 3.5px double #0f172a; margin-bottom: 18px;">
        <tr>
          <td style="width:${colW}px; vertical-align:middle; padding-bottom:10px; text-align:center;">${logoMarkup}</td>
          <td style="vertical-align:middle; text-align:center; padding-bottom:10px; padding-left:8px; padding-right:10px; line-height:1.3;">
            ${sch.majelis ? `<div style="font-size: 10.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px;">${this.esc(sch.majelis)}</div>` : ""}
            ${sch.pimpinan ? `<div style="font-size: 10pt; font-weight: 700; text-transform: uppercase;">${this.esc(sch.pimpinan)}</div>` : ""}
            <div style="font-size: 16.5pt; font-weight: 900; text-transform: uppercase; margin: 2px 0;">${this.esc(sch.nama)}</div>
            ${sch.subjudul ? `<div style="font-size: 9.5pt; font-weight: 600; color: #1e293b;">${this.esc(sch.subjudul)}</div>` : ""}
            ${sch.alamat ? `<div style="font-size: 9pt; color: #334155; margin-top: 2px;">${this.esc(sch.alamat)}</div>` : ""}
          </td>
        </tr>
      </table>
    `;
  },

  ttdKepsekHtml(label = "Kepala Sekolah,") {
    const sch = this.getSchoolInfo();
    const ttdBlock = sch.ttdKepsekData
      ? `<div style="height:68px; display:flex; align-items:center; justify-content:center; margin:4px 0;"><img src="${sch.ttdKepsekData}" alt="TTD Kepala Sekolah" style="max-height:66px; max-width:190px; object-fit:contain;"></div>`
      : `<div style="height:64px;"></div>`;
    return `
      <div style="width:48%; margin-left:auto; text-align:center; font-size:11.5pt;">
        <div>${this.esc(label)}</div>
        ${ttdBlock}
        <div style="font-weight:bold; text-decoration:underline;">${this.esc(sch.kepsek)}</div>
        <div>${this.esc(sch.nbmKepsek)}</div>
      </div>
    `;
  },

  saveKopSettings(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const prev = (this.state && this.state.kopConfig) ? this.state.kopConfig : {};
    this.state.kopConfig = {
      ...prev,
      majelis: String(fd.get("majelis") || "").trim(),
      pimpinan: String(fd.get("pimpinan") || "").trim(),
      nama: String(fd.get("nama") || "").trim(),
      subjudul: String(fd.get("subjudul") || "").trim(),
      alamat: String(fd.get("alamat") || "").trim(),
      kota: String(fd.get("kota") || "Denpasar").trim(),
      kepsek: String(fd.get("kepsek") || "").trim(),
      nbmKepsek: String(fd.get("nbmKepsek") || "").trim(),
      logoSize: String(fd.get("logoSize") || "auto")
    };
    this.save();

    // Sinkronkan juga ke appSettings utama SIM-TU bila tersedia
    if (typeof appSettings !== "undefined") {
      appSettings.schoolName = this.state.kopConfig.nama || appSettings.schoolName;
      appSettings.majelis = this.state.kopConfig.majelis || appSettings.majelis;
      appSettings.pimpinan = this.state.kopConfig.pimpinan || appSettings.pimpinan;
      appSettings.alamat = this.state.kopConfig.alamat || appSettings.alamat;
      appSettings.kepsekName = this.state.kopConfig.kepsek || appSettings.kepsekName;
      appSettings.kepsekNbm = this.state.kopConfig.nbmKepsek || appSettings.kepsekNbm;
      if (this.state.kopConfig.logoData) appSettings.customLogoData = this.state.kopConfig.logoData;
      if (typeof applySettingsToUI === "function") applySettingsToUI();
      if (typeof saveAllToStorage === "function") saveAllToStorage();
    }

    this.renderTemplateSurat();
    if (typeof showToast === "function") showToast("Pengaturan Kop Surat & TTD Kepala Sekolah disimpan!");
  },

  uploadKopImage(input, field) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (!this.state.kopConfig) this.state.kopConfig = {};
      this.state.kopConfig[field] = ev.target.result;
      this.save();
      if (field === "logoData" && typeof appSettings !== "undefined") {
        appSettings.customLogoData = ev.target.result;
        if (typeof applySettingsToUI === "function") applySettingsToUI();
        if (typeof saveAllToStorage === "function") saveAllToStorage();
      }
      this.renderTemplateSurat();
      if (typeof showToast === "function") showToast(field === "logoData" ? "Logo sekolah diperbarui!" : "Tanda tangan Kepala Sekolah diperbarui!");
    };
    reader.readAsDataURL(file);
  },

  clearKopImage(field) {
    if (!this.state.kopConfig) this.state.kopConfig = {};
    this.state.kopConfig[field] = "";
    this.save();
    this.renderTemplateSurat();
    if (typeof showToast === "function") showToast(field === "logoData" ? "Logo dikembalikan ke default Muhammadiyah." : "TTD digital dihapus (pakai ruang tanda tangan basah).");
  },

  // ==========================================================================
  // 1. TEMPLATE SURAT RESMI SIAP CETAK
  // ==========================================================================
  selectTemplate(id) {
    this.selectedTemplateId = id;
    this.renderTemplateSurat();
  },

  renderTemplateSurat() {
    const root = document.getElementById("tab-template-surat");
    if (!root) return;
    const tpl = SURAT_TEMPLATES.find((t) => t.id === this.selectedTemplateId) || SURAT_TEMPLATES[0];
    const sch = this.getSchoolInfo();
    const defaultNo = `.../${tpl.kode}/SMKM-DPS/XII/2026`;

    root.innerHTML = `
      <div class="space-y-5">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h2 class="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <i class="fa-solid fa-file-signature text-emerald-600"></i> Pustaka Template Surat Resmi TU SMK (8 Template Baku)
          </h2>
          <p class="text-xs text-slate-500 mt-1">Pilih jenis surat di bawah, ubah bagian dalam tanda kurung <code>[...]</code>, sesuaikan Kop Surat &amp; TTD Kepsek di panel kanan, lalu klik <strong>Cetak / Simpan PDF Resmi</strong>.</p>
          <div class="mt-4 flex flex-wrap gap-2">
            ${SURAT_TEMPLATES.map((t) => `
              <button type="button" onclick="SimTuExtra.selectTemplate('${t.id}')" class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                t.id === tpl.id ? "bg-emerald-700 text-white border-emerald-700 shadow-xs" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }">${this.esc(t.nama)}</button>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form id="formTemplateSurat" onsubmit="SimTuExtra.printTemplateSurat(event)" class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Nomor Surat (Editable)</label>
                <input name="nomor" value="${this.esc(defaultNo)}" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-semibold">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Surat</label>
                <input type="date" name="tanggal" value="${simtuToday()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Perihal</label>
                <input name="perihal" value="${this.esc(tpl.perihal)}" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tujuan / Kepada Yth.</label>
                <input name="tujuan" value="${this.esc(tpl.tujuan)}" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Isi Surat (Silakan sesuaikan teks dalam kurung [...])</label>
              <textarea name="isi" rows="12" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs leading-relaxed font-mono">${this.esc(tpl.isi)}</textarea>
            </div>
            <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onclick="SimTuExtra.logTemplateToSuratKeluar()" class="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold">
                <i class="fa-solid fa-book-bookmark mr-1"></i> Catat ke Agenda Surat Keluar
              </button>
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold shadow-sm">
                <i class="fa-solid fa-file-pdf mr-1.5"></i> Pratinjau &amp; Simpan PDF Resmi
              </button>
            </div>
          </form>

          <!-- Panel Kanan: Setting Kop Surat & TTD Kepala Sekolah (Editable Langsung) -->
          <form onsubmit="SimTuExtra.saveKopSettings(event)" class="lg:col-span-5 bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs space-y-3 text-xs">
            <div class="font-extrabold text-slate-900 flex items-center justify-between border-b border-slate-100 pb-2">
              <span class="flex items-center gap-2"><i class="fa-solid fa-stamp text-emerald-600"></i> Setting Kop Surat &amp; TTD Kepsek</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">Editable</span>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Baris 1 Kop (Majelis)</label>
              <input name="majelis" value="${this.esc(sch.majelis)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Baris 2 Kop (Pimpinan)</label>
              <input name="pimpinan" value="${this.esc(sch.pimpinan)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Sekolah *</label>
              <input name="nama" value="${this.esc(sch.nama)}" required class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Subjudul (Akreditasi / NPSN / Prodi)</label>
              <input name="subjudul" value="${this.esc(sch.subjudul)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div class="col-span-2">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Alamat &amp; Kontak Kop</label>
                <input name="alamat" value="${this.esc(sch.alamat)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Kota</label>
                <input name="kota" value="${this.esc(sch.kota)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Kepala Sekolah *</label>
                <input name="kepsek" value="${this.esc(sch.kepsek)}" required class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">NBM / NIP Kepsek</label>
                <input name="nbmKepsek" value="${this.esc(sch.nbmKepsek)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="font-bold text-[11px] text-slate-700">Logo Kop Surat</div>
                <input type="file" accept="image/*" onchange="SimTuExtra.uploadKopImage(this,'logoData')" class="w-full text-[10px]">
                <select name="logoSize" class="w-full px-2 py-1 rounded-lg border border-slate-300 bg-white text-[10px] font-semibold">
                  <option value="auto" ${sch.logoSize === "auto" ? "selected" : ""}>Ukuran: Auto Sejajar Teks</option>
                  <option value="82" ${sch.logoSize === "82" ? "selected" : ""}>Sedang (82px / 3 Baris)</option>
                  <option value="96" ${sch.logoSize === "96" ? "selected" : ""}>Besar (96px / 4 Baris)</option>
                  <option value="112" ${sch.logoSize === "112" ? "selected" : ""}>Ekstra (112px / 5 Baris)</option>
                </select>
                ${sch.logoData ? `<button type="button" onclick="SimTuExtra.clearKopImage('logoData')" class="text-[10px] text-rose-600 font-bold hover:underline">Hapus Logo Custom</button>` : `<div class="text-[10px] text-slate-400">Default: Logo Muhammadiyah</div>`}
              </div>
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="font-bold text-[11px] text-slate-700">TTD Kepsek (PNG Opsional)</div>
                <input type="file" accept="image/*" onchange="SimTuExtra.uploadKopImage(this,'ttdKepsekData')" class="w-full text-[10px]">
                ${sch.ttdKepsekData ? `<button type="button" onclick="SimTuExtra.clearKopImage('ttdKepsekData')" class="text-[10px] text-rose-600 font-bold hover:underline">Hapus TTD Digital</button>` : `<div class="text-[10px] text-slate-400">Kosong = TTD Basah</div>`}
              </div>
            </div>

            <button type="submit" class="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
              <i class="fa-solid fa-floppy-disk mr-1"></i> Simpan Pengaturan Kop &amp; TTD
            </button>
          </form>
        </div>
      </div>
    `;
  },

  printTemplateSurat(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const sch = this.getSchoolInfo();
    const html = `
      <div style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.55; color: #000;">
        ${this.kopSuratHtml()}
        <table style="width:100%; font-size:11.5pt; margin-bottom:14px; border-collapse:collapse;">
          <tr>
            <td style="width:62%; vertical-align:top;">
              <div>Nomor &nbsp;&nbsp;: <strong>${this.esc(fd.get("nomor"))}</strong></div>
              <div>Perihal &nbsp;: <strong>${this.esc(fd.get("perihal"))}</strong></div>
            </td>
            <td style="text-align:right; vertical-align:top;">${this.esc(sch.kota)}, ${simtuDateID(fd.get("tanggal"))}</td>
          </tr>
        </table>
        <div style="margin-bottom:14px; font-size:11.5pt;">
          Kepada Yth.<br><strong>${this.esc(fd.get("tujuan"))}</strong><br>di Tempat
        </div>
        <div style="white-space:pre-wrap; text-align:justify; font-size:11.5pt; margin-bottom:28px;">${this.esc(fd.get("isi"))}</div>
        ${this.ttdKepsekHtml("Kepala Sekolah,")}
      </div>
    `;
    this.printHtml(html, `Pratinjau Surat: ${String(fd.get("perihal") || "Surat Resmi")}`);
  },

  logTemplateToSuratKeluar() {
    const form = document.getElementById("formTemplateSurat");
    if (!form) return;
    const fd = new FormData(form);
    if (typeof suratKeluarList !== "undefined" && Array.isArray(suratKeluarList)) {
      const noSurat = String(fd.get("nomor") || "-").trim();
      const nextUrut = typeof getNextSequenceNumber === "function" ? getNextSequenceNumber() : (suratKeluarList.length + 1);
      suratKeluarList.unshift({
        id: "SKEL-" + Date.now(),
        noUrut: nextUrut,
        noSurat,
        tanggal: String(fd.get("tanggal") || simtuToday()),
        klasifikasi: "KET",
        bagian: "Tata Usaha",
        tujuan: String(fd.get("tujuan") || "-").trim(),
        perihal: String(fd.get("perihal") || "-").trim()
      });
      if (typeof saveAllToStorage === "function") saveAllToStorage();
      if (typeof renderAll === "function") renderAll();
      if (typeof showToast === "function") showToast(`Surat ${noSurat} berhasil dicatat ke Buku Agenda Surat Keluar!`);
      else alert("Surat berhasil dicatat otomatis ke Buku Agenda Surat Keluar!");
    }
  },

  // ==========================================================================
  // 2. BUKTI PENYERAHAN DOKUMEN & RAPORT (WALI KELAS <-> TU)
  // ==========================================================================
  renderSerahTerima() {
    const root = document.getElementById("tab-serah-terima");
    if (!root) return;
    const list = this.state.serahTerima;
    const nextNo = `${String(list.length + 1).padStart(3, "0")}/BA-TU/SMKM-DPS/XII/2026`;

    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900">Berita Acara &amp; Bukti Penyerahan Dokumen / Raport</h2>
            <p class="text-xs text-slate-500">Catat dan cetak tanda terima resmi penyerahan Buku Raport dari Wali Kelas ke TU, pengambilan Ijazah/SKL, atau perangkat ajar.</p>
          </div>
          <button onclick="SimTuExtra.exportCsv('serahTerima')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold self-start">
            <i class="fa-solid fa-file-excel mr-1"></i> Export CSV
          </button>
        </div>

        <form onsubmit="SimTuExtra.saveSerahTerima(event)" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
          <div class="text-sm font-extrabold text-slate-900">Catat Serah Terima Dokumen Baru</div>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Nomor Berita Acara *</label>
              <input name="nomorBA" required value="${this.esc(nextNo)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Penyerahan *</label>
              <input type="date" name="tanggal" required value="${simtuToday()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis Dokumen *</label>
              <select name="jenisDokumen" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                <option value="Buku Raport Semester (Wali Kelas ke TU)">Buku Raport Semester (Wali Kelas → TU)</option>
                <option value="Penyerahan Raport ke Siswa / Orang Tua">Penyerahan Raport ke Siswa / Orang Tua</option>
                <option value="Ijazah Asli & Transkrip Nilai Alumni">Ijazah Asli &amp; Transkrip Nilai Alumni</option>
                <option value="SKL / Sertifikat PKL / Sertifikat UKK">SKL / Sertifikat PKL / Sertifikat UKK</option>
                <option value="Perangkat Ajar & Daftar Nilai Guru">Perangkat Ajar &amp; Daftar Nilai Guru</option>
                <option value="Dokumen Akreditasi / Lainnya">Dokumen Akreditasi / Lainnya</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Kelas / Prodi / Unit</label>
              <input name="kelas" required placeholder="Contoh: XA — DKV" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Jumlah Berkas / Eksemplar *</label>
              <input name="jumlahBerkas" required placeholder="Contoh: 34 Buku Raport" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Yang Menyerahkan (Wali Kelas/Guru) *</label>
              <input name="pihakPenyerah" required placeholder="Nama lengkap penyerah" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Yang Menerima (Staf TU / Sekolah) *</label>
              <input name="pihakPenerima" required value="Staf Administrasi TU" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Kondisi Berkas</label>
              <select name="kondisi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                <option value="Lengkap & Baik">Lengkap &amp; Baik</option>
                <option value="Kurang Lengkap / Ada Catatan">Kurang Lengkap / Ada Catatan</option>
              </select>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 items-end">
            <div class="flex-1 w-full">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Catatan / Rincian Berkas</label>
              <input name="catatan" placeholder="Contoh: 2 siswa belum tanda tangan orang tua, sisanya lengkap..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0">
              Simpan Berita Acara
            </button>
          </div>
        </form>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">No. BA &amp; Tanggal</th>
                  <th class="px-4 py-3">Dokumen &amp; Kelas</th>
                  <th class="px-4 py-3">Penyerah → Penerima</th>
                  <th class="px-4 py-3">Jumlah &amp; Kondisi</th>
                  <th class="px-4 py-3 text-right">Cetak / Hapus</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${list.map((x) => `
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3">
                      <div class="font-mono font-bold text-slate-800">${this.esc(x.nomorBA)}</div>
                      <div class="text-[11px] text-slate-400">${simtuDateID(x.tanggal)}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-900">${this.esc(x.jenisDokumen)}</div>
                      <div class="text-[11px] text-slate-500">${this.esc(x.kelas)} • ${this.esc(x.catatan || "-")}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-semibold text-slate-800">${this.esc(x.pihakPenyerah)}</div>
                      <div class="text-[11px] text-emerald-700">→ ${this.esc(x.pihakPenerima)}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-800">${this.esc(x.jumlahBerkas)}</div>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${x.kondisi.includes("Lengkap") ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}">${this.esc(x.kondisi)}</span>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <div class="inline-flex gap-1.5">
                        <button onclick="SimTuExtra.printBuktiSerahTerima('${x.id}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">
                          <i class="fa-solid fa-print mr-1"></i> Cetak Bukti
                        </button>
                        <button onclick="SimTuExtra.deleteItem('serahTerima','${x.id}')" class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"><i class="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  saveSerahTerima(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    this.state.serahTerima.unshift({
      id: "BA-" + Date.now(),
      nomorBA: String(fd.get("nomorBA") || "").trim(),
      tanggal: String(fd.get("tanggal") || simtuToday()),
      jenisDokumen: String(fd.get("jenisDokumen") || "").trim(),
      kelas: String(fd.get("kelas") || "-").trim(),
      jumlahBerkas: String(fd.get("jumlahBerkas") || "-").trim(),
      pihakPenyerah: String(fd.get("pihakPenyerah") || "-").trim(),
      jabatanPenyerah: "Wali Kelas / Guru",
      pihakPenerima: String(fd.get("pihakPenerima") || "Staf TU").trim(),
      kondisi: String(fd.get("kondisi") || "Lengkap & Baik"),
      catatan: String(fd.get("catatan") || "").trim()
    });
    this.save();
    this.renderSerahTerima();
  },

  printBuktiSerahTerima(id) {
    const x = this.state.serahTerima.find((r) => r.id === id);
    if (!x) return;
    const sch = this.getSchoolInfo();
    const html = `
      <div style="font-family: 'Times New Roman', serif; font-size: 11.5pt; line-height: 1.55; color: #000;">
        ${this.kopSuratHtml()}
        <div style="text-align:center; margin-bottom:16px;">
          <div style="font-size:13pt; font-weight:bold; text-decoration:underline;">BERITA ACARA &amp; BUKTI PENYERAHAN DOKUMEN SEKOLAH</div>
          <div style="font-size:10.5pt;">Nomor: ${this.esc(x.nomorBA)}</div>
        </div>
        <p style="text-align:justify; margin-bottom:14px;">
          Pada hari ini, tanggal <strong>${simtuDateID(x.tanggal)}</strong>, bertempat di Ruang Tata Usaha ${this.esc(sch.nama)}, telah dilakukan serah terima dokumen sekolah dengan rincian sebagai berikut:
        </p>
        <table style="width:100%; border-collapse:collapse; margin-bottom:18px; font-size:11pt;">
          <tr><td style="border:1px solid #334155; padding:6px 10px; width:34%; font-weight:bold;">Jenis Dokumen</td><td style="border:1px solid #334155; padding:6px 10px;">${this.esc(x.jenisDokumen)}</td></tr>
          <tr><td style="border:1px solid #334155; padding:6px 10px; font-weight:bold;">Kelas / Program Keahlian</td><td style="border:1px solid #334155; padding:6px 10px;">${this.esc(x.kelas)}</td></tr>
          <tr><td style="border:1px solid #334155; padding:6px 10px; font-weight:bold;">Jumlah Berkas / Eksemplar</td><td style="border:1px solid #334155; padding:6px 10px;"><strong>${this.esc(x.jumlahBerkas)}</strong></td></tr>
          <tr><td style="border:1px solid #334155; padding:6px 10px; font-weight:bold;">Kondisi Dokumen</td><td style="border:1px solid #334155; padding:6px 10px;">${this.esc(x.kondisi)}</td></tr>
          <tr><td style="border:1px solid #334155; padding:6px 10px; font-weight:bold;">Catatan / Keterangan</td><td style="border:1px solid #334155; padding:6px 10px;">${this.esc(x.catatan || "Diterima dalam keadaan lengkap dan baik.")}</td></tr>
        </table>
        <p style="margin-bottom:24px;">Demikian bukti penyerahan dokumen ini dibuat dengan sebenarnya sebagai arsip resmi Tata Usaha dan pihak terkait.</p>
        <table style="width:100%; text-align:center; font-size:11pt; margin-bottom:24px;">
          <tr>
            <td style="width:50%;">
              <div>Yang Menyerahkan,</div>
              <div style="height:60px;"></div>
              <div style="font-weight:bold; text-decoration:underline;">${this.esc(x.pihakPenyerah)}</div>
              <div>Wali Kelas / Guru</div>
            </td>
            <td style="width:50%;">
              <div>Yang Menerima (Tata Usaha),</div>
              <div style="height:60px;"></div>
              <div style="font-weight:bold; text-decoration:underline;">${this.esc(x.pihakPenerima)}</div>
              <div>Staf Tata Usaha Sekolah</div>
            </td>
          </tr>
        </table>
        <div style="text-align:center; font-size:11pt;">
          <div>Mengetahui, Kepala ${this.esc(sch.nama)}</div>
          ${sch.ttdKepsekData ? `<div style="height:64px;display:flex;align-items:center;justify-content:center;margin:4px 0;"><img src="${sch.ttdKepsekData}" alt="TTD Kepala Sekolah" style="max-height:62px;max-width:190px;object-fit:contain;"></div>` : `<div style="height:56px;"></div>`}
          <div style="font-weight:bold; text-decoration:underline;">${this.esc(sch.kepsek)}</div>
          <div>${this.esc(sch.nbmKepsek)}</div>
        </div>
      </div>
    `;
    this.printHtml(html, `Bukti Penyerahan Dokumen — ${x.nomorBA}`);
  },

  // ==========================================================================
  // 3. ARSIP GURU, KEPEGAWAIAN & SK
  // ==========================================================================
  renderArsipGuruSk() {
    const root = document.getElementById("tab-arsip-guru-sk");
    if (!root) return;
    const q = this.searchGuruSk.trim().toLowerCase();
    const list = this.state.arsipGuruSk.filter((g) => {
      const mJ = this.filterJenisSk === "all" || g.jenisSk === this.filterJenisSk;
      const mQ = !q || [g.namaGuru, g.nbm, g.nomorSk, g.jenisSk, g.mapelJabatan].some((v) => String(v || "").toLowerCase().includes(q));
      return mJ && mQ;
    });

    const jenisSkOpts = [
      "SK Pengangkatan GTY/GTT",
      "SK Pembagian Tugas Mengajar",
      "SK Wali Kelas",
      "SK Panitia SPMB/Ujian/PKL",
      "SK Pengangkatan Kepala Sekolah",
      "Sertifikat Pendidik (Serdik)",
      "Ijazah & Transkrip S1/S2",
      "Sertifikat Diklat / Kompetensi"
    ];

    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900">Arsip Kepegawaian Guru &amp; Surat Keputusan (SK)</h2>
            <p class="text-xs text-slate-500">Kelola arsip SK GTY/GTT, SK Pembagian Tugas Mengajar, SK Wali Kelas, Serdik, dan tautan file scan PDF Google Drive.</p>
          </div>
          <button onclick="SimTuExtra.exportCsv('arsipGuruSk')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold self-start">
            <i class="fa-solid fa-file-excel mr-1"></i> Export CSV SK Guru
          </button>
        </div>

        <form onsubmit="SimTuExtra.saveArsipGuruSk(event)" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
          <div class="text-sm font-extrabold text-slate-900">Tambah Arsip Guru / SK Baru</div>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Guru / Karyawan *</label>
              <input name="namaGuru" required placeholder="Nama lengkap & gelar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">NBM / NIP</label>
              <input name="nbm" placeholder="Contoh: 1.624.125" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Status Kepegawaian</label>
              <select name="statusPegawai" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                <option value="GTY">GTY (Guru Tetap Yayasan)</option>
                <option value="GTT">GTT (Guru Tidak Tetap)</option>
                <option value="PTY">PTY (Pegawai Tetap Yayasan)</option>
                <option value="PTT">PTT (Pegawai Tidak Tetap)</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Mapel / Jabatan</label>
              <input name="mapelJabatan" placeholder="Contoh: Guru DKV / Wali Kelas" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis SK / Dokumen *</label>
              <select name="jenisSk" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                ${jenisSkOpts.map((o) => `<option value="${this.esc(o)}">${this.esc(o)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Nomor SK *</label>
              <input name="nomorSk" required placeholder="045/KEP/SMKM-DPS/2026" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Tanggal SK</label>
              <input type="date" name="tanggalSk" value="${simtuToday()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Masa Berlaku / TA</label>
              <input name="berlaku" value="TA 2026/2027" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div class="sm:col-span-5">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Lokasi Map Fisik (Lemari / Odner)</label>
              <input name="lokasiFisik" placeholder="Contoh: Lemari A / Odner SK-02" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div class="sm:col-span-5">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Link File Scan PDF (Google Drive)</label>
              <input type="url" name="linkPdf" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div class="sm:col-span-2">
              <button type="submit" class="w-full px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Simpan SK</button>
            </div>
          </div>
        </form>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div class="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
            <input value="${this.esc(this.searchGuruSk)}" oninput="SimTuExtra.searchGuruSk=this.value; SimTuExtra.renderArsipGuruSk();" placeholder="Cari nama guru, NBM, atau nomor SK..." class="px-3 py-2 rounded-xl border border-slate-300 text-xs w-full sm:w-72">
            <select onchange="SimTuExtra.filterJenisSk=this.value; SimTuExtra.renderArsipGuruSk();" class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
              <option value="all">Semua Jenis SK</option>
              ${jenisSkOpts.map((o) => `<option value="${this.esc(o)}" ${this.filterJenisSk === o ? "selected" : ""}>${this.esc(o)}</option>`).join("")}
            </select>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">Guru / Pegawai</th>
                  <th class="px-4 py-3">Jenis &amp; Nomor SK</th>
                  <th class="px-4 py-3">Berlaku / Lokasi Fisik</th>
                  <th class="px-4 py-3 text-right">File / Hapus</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${list.map((g) => `
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-900">${this.esc(g.namaGuru)} <span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">${this.esc(g.statusPegawai)}</span></div>
                      <div class="text-[11px] text-slate-500">NBM: ${this.esc(g.nbm || "-")} • ${this.esc(g.mapelJabatan)}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-800">${this.esc(g.jenisSk)}</div>
                      <div class="font-mono text-[11px] text-indigo-700">${this.esc(g.nomorSk)} (${simtuDateID(g.tanggalSk)})</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-semibold text-slate-700">${this.esc(g.berlaku)}</div>
                      <div class="text-[11px] text-slate-500">${this.esc(g.lokasiFisik || "-")}</div>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <div class="inline-flex gap-1.5 items-center">
                        ${g.linkPdf ? `<a href="${this.esc(g.linkPdf)}" target="_blank" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">Buka PDF</a>` : `<span class="text-[10px] text-slate-400">Fisik</span>`}
                        <button onclick="SimTuExtra.deleteItem('arsipGuruSk','${g.id}')" class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"><i class="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  saveArsipGuruSk(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    this.state.arsipGuruSk.unshift({
      id: "SKG-" + Date.now(),
      namaGuru: String(fd.get("namaGuru") || "").trim(),
      nbm: String(fd.get("nbm") || "-").trim(),
      nuptk: "-",
      statusPegawai: String(fd.get("statusPegawai") || "GTY"),
      mapelJabatan: String(fd.get("mapelJabatan") || "-").trim(),
      jenisSk: String(fd.get("jenisSk") || ""),
      nomorSk: String(fd.get("nomorSk") || "").trim(),
      tanggalSk: String(fd.get("tanggalSk") || simtuToday()),
      berlaku: String(fd.get("berlaku") || "-").trim(),
      lokasiFisik: String(fd.get("lokasiFisik") || "-").trim(),
      linkPdf: String(fd.get("linkPdf") || "").trim()
    });
    this.save();
    this.renderArsipGuruSk();
  },

  // ==========================================================================
  // 4. ARSIP SEKOLAH & LEGALITAS LAINNYA
  // ==========================================================================
  renderArsipSekolah() {
    const root = document.getElementById("tab-arsip-sekolah");
    if (!root) return;
    const katOpts = ["Legalitas & Akreditasi", "MoU & Kerjasama DUDI", "Kurikulum & KOSP", "Keuangan & BOS/BOP", "Aset & Inventaris", "SK Yayasan / Dikdasmen", "Arsip Lainnya"];
    const q = this.searchArsip.trim().toLowerCase();
    const list = this.state.arsipSekolah.filter((a) => {
      const mK = this.filterKatArsip === "all" || a.kategori === this.filterKatArsip;
      const mQ = !q || [a.judul, a.kode, a.lokasiFisik, a.keterangan].some((v) => String(v || "").toLowerCase().includes(q));
      return mK && mQ;
    });

    root.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900">Arsip Vital Sekolah, Legalitas &amp; Dokumen Lainnya</h2>
            <p class="text-xs text-slate-500">Daftar induk arsip fisik &amp; digital (Akreditasi, MoU DUDI, KOSP, BOS/BOP, SK Yayasan) standar akreditasi SMK.</p>
          </div>
          <button onclick="SimTuExtra.exportCsv('arsipSekolah')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold self-start">
            <i class="fa-solid fa-file-excel mr-1"></i> Export Daftar Arsip
          </button>
        </div>

        <form onsubmit="SimTuExtra.saveArsipSekolah(event)" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
          <div class="text-sm font-extrabold text-slate-900">Tambah Dokumen Arsip Baru</div>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Kode Klasifikasi *</label>
              <input name="kode" required placeholder="Contoh: 420/AKR/02" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Judul Dokumen Arsip *</label>
              <input name="judul" required placeholder="Nama dokumen resmi..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Kategori Arsip</label>
              <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                ${katOpts.map((k) => `<option value="${this.esc(k)}">${this.esc(k)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Tahun</label>
              <input name="tahun" value="2026" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Retensi</label>
              <select name="retensi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                <option value="Permanen">Permanen</option>
                <option value="Aktif">Aktif</option>
                <option value="Inaktif">Inaktif</option>
              </select>
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Lokasi Lemari / Odner</label>
              <input name="lokasiFisik" placeholder="Lemari B / Odner 01" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Link Scan PDF (Google Drive)</label>
              <input type="url" name="linkPdf" placeholder="https://drive.google.com/..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div class="sm:col-span-2">
              <button type="submit" class="w-full px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Simpan Arsip</button>
            </div>
          </div>
        </form>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div class="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
            <input value="${this.esc(this.searchArsip)}" oninput="SimTuExtra.searchArsip=this.value; SimTuExtra.renderArsipSekolah();" placeholder="Cari judul arsip, kode, atau lokasi lemari..." class="px-3 py-2 rounded-xl border border-slate-300 text-xs w-full sm:w-72">
            <select onchange="SimTuExtra.filterKatArsip=this.value; SimTuExtra.renderArsipSekolah();" class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
              <option value="all">Semua Kategori Arsip</option>
              ${katOpts.map((k) => `<option value="${this.esc(k)}" ${this.filterKatArsip === k ? "selected" : ""}>${this.esc(k)}</option>`).join("")}
            </select>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">Kode &amp; Tahun</th>
                  <th class="px-4 py-3">Dokumen &amp; Kategori</th>
                  <th class="px-4 py-3">Lokasi Fisik &amp; Retensi</th>
                  <th class="px-4 py-3 text-right">Scan / Hapus</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${list.map((a) => `
                  <tr class="hover:bg-slate-50">
                    <td class="px-4 py-3 font-mono">
                      <div class="font-bold text-slate-800">${this.esc(a.kode)}</div>
                      <div class="text-[11px] text-slate-400">${this.esc(a.tahun)}</div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-900">${this.esc(a.judul)}</div>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">${this.esc(a.kategori)}</span>
                    </td>
                    <td class="px-4 py-3">
                      <div class="font-semibold text-slate-700">${this.esc(a.lokasiFisik || "-")}</div>
                      <span class="text-[10px] font-bold ${a.retensi === "Permanen" ? "text-amber-700" : "text-emerald-700"}">Retensi: ${this.esc(a.retensi)}</span>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <div class="inline-flex gap-1.5 items-center">
                        ${a.linkPdf ? `<a href="${this.esc(a.linkPdf)}" target="_blank" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">Buka PDF</a>` : `<span class="text-[10px] text-slate-400">Fisik</span>`}
                        <button onclick="SimTuExtra.deleteItem('arsipSekolah','${a.id}')" class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"><i class="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  saveArsipSekolah(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    this.state.arsipSekolah.unshift({
      id: "ARS-" + Date.now(),
      kode: String(fd.get("kode") || "").trim(),
      judul: String(fd.get("judul") || "").trim(),
      kategori: String(fd.get("kategori") || "Arsip Lainnya"),
      tahun: String(fd.get("tahun") || "2026").trim(),
      retensi: String(fd.get("retensi") || "Aktif"),
      lokasiFisik: String(fd.get("lokasiFisik") || "-").trim(),
      linkPdf: String(fd.get("linkPdf") || "").trim(),
      keterangan: ""
    });
    this.save();
    this.renderArsipSekolah();
  },

  deleteItem(bucket, id) {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    this.state[bucket] = (this.state[bucket] || []).filter((x) => x.id !== id);
    this.save();
    if (bucket === "serahTerima") this.renderSerahTerima();
    else if (bucket === "arsipGuruSk") this.renderArsipGuruSk();
    else this.renderArsipSekolah();
  },

  exportCsv(bucket) {
    const arr = this.state[bucket] || [];
    if (!arr.length) return;
    const keys = Object.keys(arr[0]);
    const rows = arr.map((o) => keys.map((k) => `"${String(o[k] ?? "").replace(/"/g, '""')}"`).join(","));
    const csv = "\uFEFF" + [keys.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `simtu-${bucket}-${simtuToday()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};

window.addEventListener("DOMContentLoaded", () => {
  if (window.SimTuExtra) window.SimTuExtra.init();
});
