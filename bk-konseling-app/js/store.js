/**
 * ============================================================================
 * DATA STORE — APLIKASI BK & KONSELING SMK (STANDAR POP BK & BMW)
 * Terintegrasi langsung (read-only) dengan SIM Kesiswaan & Merit System SKeMSA
 * ============================================================================
 */

const BK_STORAGE_KEY = "smkm_bk_konseling_state_v1";

function bkTodayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const DEFAULT_BK_SESSIONS = [
  {
    id: "BK-SES-1",
    tanggal: "2026-12-22",
    nis: "1049",
    namaSiswa: "Muhammad Rasya Alif Putra",
    kelas: "XIB",
    prodi: "PH",
    jenisLayanan: "Konseling Individu",
    bidang: "Pribadi",
    kerahasiaan: "Rahasia",
    keluhan: "Penurunan poin kedisiplinan (-300) pada sistem kesiswaan karena beberapa kali terlambat masuk sekolah.",
    analisis: "Siswa mengalami kesulitan manajemen waktu tidur karena membantu usaha keluarga di malam hari.",
    tindakLanjut: "Menyusun jadwal harian terstruktur bersama siswa, pemantauan kehadiran 2 minggu, dan komunikasi persuasif dengan orang tua.",
    status: "Tindak Lanjut",
    konselor: "Guru BK SKeMSA"
  },
  {
    id: "BK-SES-2",
    tanggal: "2026-12-23",
    nis: "1005",
    namaSiswa: "Khaila Andwita Afiffa Putri",
    kelas: "XIIA",
    prodi: "DKV",
    jenisLayanan: "Bimbingan Karier",
    bidang: "Karier",
    kerahasiaan: "Umum",
    keluhan: "Konsultasi pemilihan portofolio desain grafis untuk melamar kerja di agensi kreatif sekaligus rencana kuliah desain.",
    analisis: "Siswa memiliki kompetensi sangat baik (poin prestasi +250) dan minat kuat di bidang UI/UX & Branding.",
    tindakLanjut: "Review portofolio Behance/Canva minggu depan dan rekomendasi program magang industri mitra DKV.",
    status: "Tuntas",
    konselor: "Guru BK SKeMSA"
  }
];

const DEFAULT_BMW_PLANS = [
  {
    nis: "1000",
    namaSiswa: "Aisyah Mutmainnah",
    kelas: "XIIA",
    prodi: "DKV",
    jalur: "Bekerja",
    target: "Junior Graphic Designer / Agensi Kreatif Denpasar",
    kesiapanPkl: "Selesai PKL (Sangat Baik)",
    catatan: "Portofolio sudah siap, fokus persiapan wawancara kerja."
  },
  {
    nis: "1001",
    namaSiswa: "Aulya Rahmania Putri",
    kelas: "XIIA",
    prodi: "KUL",
    jalur: "Wirausaha",
    target: "Usaha Pastry & Dessert Box Rumahan",
    kesiapanPkl: "Selesai PKL (Baik)",
    catatan: "Dibimbing penyusunan katalog produk dan perhitungan HPP."
  },
  {
    nis: "1005",
    namaSiswa: "Khaila Andwita Afiffa Putri",
    kelas: "XIIA",
    prodi: "DKV",
    jalur: "Melanjutkan",
    target: "S1 Desain Komunikasi Visual (ISI Denpasar)",
    kesiapanPkl: "Selesai PKL (Sangat Baik)",
    catatan: "Persiapan jalur prestasi & portofolio karya."
  }
];

window.BkStore = {
  state: {
    students: [], // Tersinkron dari SIM Kesiswaan
    pointLogs: [], // Log pelanggaran/prestasi dari SIM Kesiswaan
    sessions: [], // Catatan layanan konseling
    bmwPlans: [], // Pemetaan Karier BMW (Bekerja, Melanjutkan, Wirausaha)
    homeVisits: [], // Surat Panggilan / Home Visit
    config: {
      namaKonselor: "Guru BK SKeMSA",
      kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr.",
      nbmKepsek: "1.197.982",
      ambangPoinEws: 900 // Saldo poin di bawah ini otomatis masuk prioritas BK
    },
    lastSync: null
  },

  init() {
    try {
      const raw = localStorage.getItem(BK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.state.sessions = Array.isArray(parsed.sessions) ? parsed.sessions : JSON.parse(JSON.stringify(DEFAULT_BK_SESSIONS));
        this.state.bmwPlans = Array.isArray(parsed.bmwPlans) ? parsed.bmwPlans : JSON.parse(JSON.stringify(DEFAULT_BMW_PLANS));
        this.state.homeVisits = Array.isArray(parsed.homeVisits) ? parsed.homeVisits : [];
        if (parsed.config) this.state.config = { ...this.state.config, ...parsed.config };
      } else {
        this.state.sessions = JSON.parse(JSON.stringify(DEFAULT_BK_SESSIONS));
        this.state.bmwPlans = JSON.parse(JSON.stringify(DEFAULT_BMW_PLANS));
      }
    } catch (_) {
      this.state.sessions = JSON.parse(JSON.stringify(DEFAULT_BK_SESSIONS));
      this.state.bmwPlans = JSON.parse(JSON.stringify(DEFAULT_BMW_PLANS));
    }

    this.syncFromKesiswaan(true);
    this.save();
  },

  save() {
    localStorage.setItem(BK_STORAGE_KEY, JSON.stringify({
      sessions: this.state.sessions,
      bmwPlans: this.state.bmwPlans,
      homeVisits: this.state.homeVisits,
      config: this.state.config
    }));
  },

  // --- SINKRONISASI OTOMATIS DARI SIM KESISWAAN (READ-ONLY) ---
  syncFromKesiswaan(silent = false) {
    let list = [];
    try {
      const v1 = JSON.parse(localStorage.getItem("kesiswaan_master_students") || "[]");
      const v3 = JSON.parse(localStorage.getItem("kesiswaan_master_students_v3") || "[]");
      const raw = Array.isArray(v1) && v1.length ? v1 : Array.isArray(v3) ? v3 : [];
      const nonAktif = ["alumni", "pindah", "mengundurkan_diri", "dikeluarkan", "keluar", "berhenti"];
      list = raw
        .filter((s) => {
          const st = String(s.status || "aktif").toLowerCase();
          return !nonAktif.includes(st) && String(s.kelas || "").toLowerCase() !== "alumni";
        })
        .map((s) => {
          const saldoAwal = Number(s.saldoAwal ?? 1000);
          const plus = Number(s.plus ?? 0);
          const minus = Number(s.minus ?? 0);
          const saldoAkhir = saldoAwal + plus + (minus > 0 ? -minus : minus);
          return {
            nis: String(s.nis || "").trim(),
            nama: String(s.nama || "").trim(),
            kelas: String(s.kelas || "-").trim(),
            prodi: String(s.prodi || "-").trim(),
            telp: String(s.telp || "").trim(),
            saldoAwal,
            plus,
            minus: minus > 0 ? -minus : minus,
            saldoAkhir
          };
        });
    } catch (_) {}

    // Fallback ke Buku Guru jika Kesiswaan belum pernah dibuka di browser ini
    if (list.length === 0) {
      try {
        const bg = JSON.parse(localStorage.getItem("smkm_buku_guru_state_v1") || "{}");
        Object.entries(bg.studentsByKelas || {}).forEach(([kls, arr]) => {
          if (!Array.isArray(arr)) return;
          arr.forEach((st) => {
            list.push({
              nis: String(st.nis || "").trim(),
              nama: String(st.nama || "").trim(),
              kelas: kls,
              prodi: st.prodi || "DKV",
              telp: st.telp || "",
              saldoAwal: 1000,
              plus: 0,
              minus: 0,
              saldoAkhir: 1000
            });
          });
        });
      } catch (_) {}
    }

    // Fallback data contoh SKeMSA jika benar-benar kosong
    if (list.length === 0) {
      list = [
        { nis: "1049", nama: "Muhammad Rasya Alif Putra", kelas: "XIB", prodi: "PH", telp: "081234561049", saldoAwal: 1000, plus: 0, minus: -300, saldoAkhir: 700 },
        { nis: "1051", nama: "Panca Surya", kelas: "XIB", prodi: "PH", telp: "081234561051", saldoAwal: 1000, plus: 0, minus: -300, saldoAkhir: 700 },
        { nis: "1048", nama: "Muhammad Febriansyah", kelas: "XIB", prodi: "DKV", telp: "081234561048", saldoAwal: 1000, plus: 50, minus: -200, saldoAkhir: 850 },
        { nis: "1040", nama: "Alvino Gitara", kelas: "XIB", prodi: "DKV", telp: "081234561040", saldoAwal: 1000, plus: 0, minus: -50, saldoAkhir: 950 },
        { nis: "1005", nama: "Khaila Andwita Afiffa Putri", kelas: "XIIA", prodi: "DKV", telp: "081234561005", saldoAwal: 1000, plus: 250, minus: 0, saldoAkhir: 1250 },
        { nis: "1000", nama: "Aisyah Mutmainnah", kelas: "XIIA", prodi: "DKV", telp: "081234561000", saldoAwal: 1000, plus: 0, minus: 0, saldoAkhir: 1000 }
      ];
    }

    // Tarik log poin Kesiswaan
    try {
      const logs = JSON.parse(localStorage.getItem("kesiswaan_log_poin_v3") || "[]");
      this.state.pointLogs = Array.isArray(logs) ? logs : [];
    } catch (_) {
      this.state.pointLogs = [];
    }

    this.state.students = list.sort((a, b) => a.saldoAkhir - b.saldoAkhir || a.nama.localeCompare(b.nama));
    this.state.lastSync = new Date().toLocaleString("id-ID");
    return this.state.students.length;
  },

  getStudentByNis(nis) {
    return this.state.students.find((s) => String(s.nis) === String(nis)) || null;
  },

  getPriorityStudents() {
    const threshold = Number(this.state.config.ambangPoinEws) || 900;
    return this.state.students.filter((s) => s.saldoAkhir < threshold || s.minus <= -100);
  },

  // --- CRUD SESI KONSELING ---
  saveSession(obj) {
    const idx = this.state.sessions.findIndex((s) => s.id === obj.id);
    if (idx >= 0) this.state.sessions[idx] = obj;
    else this.state.sessions.unshift(obj);
    this.save();
    return obj;
  },

  deleteSession(id) {
    this.state.sessions = this.state.sessions.filter((s) => s.id !== id);
    this.save();
  },

  // --- CRUD PEMETAAN KARIER BMW SMK ---
  saveBmwPlan(obj) {
    const idx = this.state.bmwPlans.findIndex((p) => String(p.nis) === String(obj.nis));
    if (idx >= 0) this.state.bmwPlans[idx] = obj;
    else this.state.bmwPlans.unshift(obj);
    this.save();
    return obj;
  },

  deleteBmwPlan(nis) {
    this.state.bmwPlans = this.state.bmwPlans.filter((p) => String(p.nis) !== String(nis));
    this.save();
  },

  // --- EXPORT CSV & BACKUP ---
  exportSessionsCsv() {
    const headers = ["Tanggal", "NIS", "Nama Siswa", "Kelas", "Prodi", "Jenis Layanan", "Bidang POP BK", "Kerahasiaan", "Keluhan/Masalah", "Analisis", "Tindak Lanjut", "Status", "Konselor"];
    const rows = this.state.sessions.map((s) =>
      [s.tanggal, s.nis, s.namaSiswa, s.kelas, s.prodi, s.jenisLayanan, s.bidang, s.kerahasiaan, s.keluhan, s.analisis, s.tindakLanjut, s.status, s.konselor]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    this._downloadCsv("laporan-konseling-bk-skemsa", [headers.join(","), ...rows].join("\n"));
  },

  exportBmwCsv() {
    const headers = ["NIS", "Nama Siswa", "Kelas", "Prodi", "Jalur BMW", "Target Karier/Studi/Usaha", "Kesiapan PKL", "Catatan BK"];
    const rows = this.state.bmwPlans.map((p) =>
      [p.nis, p.namaSiswa, p.kelas, p.prodi, p.jalur, p.target, p.kesiapanPkl, p.catatan]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    this._downloadCsv("pemetaan-karier-bmw-skemsa", [headers.join(","), ...rows].join("\n"));
  },

  _downloadCsv(prefix, content) {
    const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${prefix}-${bkTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportBackupJson() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-bk-konseling-skemsa-${bkTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
