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
    // Selalu sinkron dengan pengaturan SIM-TU atau default SMK Muhammadiyah Denpasar
    const cfg = typeof appSettings !== "undefined" ? appSettings : {};
    return {
      nama: cfg.schoolName && !cfg.schoolName.includes("Berubah") ? cfg.schoolName : "SMK MUHAMMADIYAH DENPASAR",
      alamat: cfg.address || "Jl. Batanta No. 80, Kota Denpasar - Bali 80113 • Telp: (0361) 422615",
      kepsek: cfg.kepsekName || "DM. Edy Suprayitno, S.Pd.,Gr.",
      nbmKepsek: cfg.kepsekNbm || "1.197.982"
    };
  },

  init() {
    try {
      const saved = JSON.parse(localStorage.getItem(SIMTU_EXTRA_KEY) || "null");
      if (saved) {
        this.state = {
          serahTerima: Array.isArray(saved.serahTerima) ? saved.serahTerima : JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED.serahTerima)),
          arsipGuruSk: Array.isArray(saved.arsipGuruSk) ? saved.arsipGuruSk : JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED.arsipGuruSk)),
          arsipSekolah: Array.isArray(saved.arsipSekolah) ? saved.arsipSekolah : JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED.arsipSekolah))
        };
      } else {
        this.state = JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED));
        this.save();
      }
    } catch (_) {
      this.state = JSON.parse(JSON.stringify(SIMTU_EXTRA_SEED));
    }

    this.renderTemplateSurat();
    this.renderSerahTerima();
    this.renderArsipGuruSk();
    this.renderArsipSekolah();
  },

  save() {
    localStorage.setItem(SIMTU_EXTRA_KEY, JSON.stringify(this.state));
  },

  printHtml(html) {
    const area = document.getElementById("printableArea");
    if (!area) {
      window.print();
      return;
    }
    area.innerHTML = html;
    window.print();
  },

  kopSuratHtml() {
    const sch = this.getSchoolInfo();
    return `
      <div style="border-bottom: 3px double #0f172a; padding-bottom: 10px; margin-bottom: 18px; text-align: center;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Majelis Pendidikan Dasar Menengah dan Pendidikan Nonformal</div>
        <div style="font-size: 19px; font-weight: 900; margin-top: 2px;">${this.esc(sch.nama)}</div>
        <div style="font-size: 11px; color: #334155;">Terakreditasi "A" (Unggul) • NPSN: 69987343</div>
        <div style="font-size: 10.5px; color: #475569;">${this.esc(sch.alamat)}</div>
      </div>
    `;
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
          <p class="text-xs text-slate-500 mt-1">Pilih jenis surat di bawah, ubah bagian dalam tanda kurung <code>[...]</code>, lalu cetak langsung berkop resmi atau simpan PDF.</p>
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
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Nomor Surat</label>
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
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">
                <i class="fa-solid fa-print mr-1.5"></i> Cetak / Simpan PDF Resmi
              </button>
            </div>
          </form>

          <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs text-slate-600">
            <div class="font-extrabold text-slate-900 flex items-center gap-2">
              <i class="fa-solid fa-circle-info text-blue-500"></i> Info Penandatangan &amp; Kop Aktif
            </div>
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div><strong>Sekolah:</strong> ${this.esc(sch.nama)}</div>
              <div><strong>Kepala Sekolah:</strong> ${this.esc(sch.kepsek)}</div>
              <div><strong>NBM:</strong> ${this.esc(sch.nbmKepsek)}</div>
            </div>
            <p class="text-[11px] text-slate-500">Kop surat dan tanda tangan otomatis mengikuti menu <strong>Pengaturan Identitas Sekolah</strong> di kiri bawah sidebar.</p>
          </div>
        </div>
      </div>
    `;
  },

  printTemplateSurat(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const sch = this.getSchoolInfo();
    const html = `
      <div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.55; color: #000;">
        ${this.kopSuratHtml()}
        <table style="width:100%; font-size:11pt; margin-bottom:14px;">
          <tr>
            <td style="width:60%; vertical-align:top;">
              <div>Nomor : <strong>${this.esc(fd.get("nomor"))}</strong></div>
              <div>Perihal : <strong>${this.esc(fd.get("perihal"))}</strong></div>
            </td>
            <td style="text-align:right; vertical-align:top;">Denpasar, ${simtuDateID(fd.get("tanggal"))}</td>
          </tr>
        </table>
        <div style="margin-bottom:14px; font-size:11pt;">
          Kepada Yth.<br><strong>${this.esc(fd.get("tujuan"))}</strong><br>di Tempat
        </div>
        <div style="white-space:pre-wrap; text-align:justify; font-size:11.5pt; margin-bottom:28px;">${this.esc(fd.get("isi"))}</div>
        <div style="width:45%; margin-left:auto; text-align:center; font-size:11pt;">
          <div>Kepala Sekolah,</div>
          <div style="height:64px;"></div>
          <div style="font-weight:bold; text-decoration:underline;">${this.esc(sch.kepsek)}</div>
          <div>NBM. ${this.esc(sch.nbmKepsek)}</div>
        </div>
      </div>
    `;
    this.printHtml(html);
  },

  logTemplateToSuratKeluar() {
    const form = document.getElementById("formTemplateSurat");
    if (!form) return;
    const fd = new FormData(form);
    if (typeof suratKeluarList !== "undefined" && Array.isArray(suratKeluarList)) {
      suratKeluarList.unshift({
        id: "SK-" + Date.now(),
        nomor: String(fd.get("nomor") || "-"),
        tanggal: String(fd.get("tanggal") || simtuToday()),
        tujuan: String(fd.get("tujuan") || "-"),
        perihal: String(fd.get("perihal") || "-"),
        kategori: "Administrasi TU",
        penandatangan: this.getSchoolInfo().kepsek,
        status: "Terkirim / Diarsipkan"
      });
      if (typeof saveAllData === "function") saveAllData();
      if (typeof renderSuratKeluar === "function") renderSuratKeluar();
      if (typeof updateDashboardStats === "function") updateDashboardStats();
      alert("Surat berhasil dicatat otomatis ke Buku Agenda Surat Keluar!");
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
          <div style="height:56px;"></div>
          <div style="font-weight:bold; text-decoration:underline;">${this.esc(sch.kepsek)}</div>
          <div>NBM. ${this.esc(sch.nbmKepsek)}</div>
        </div>
      </div>
    `;
    this.printHtml(html);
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
