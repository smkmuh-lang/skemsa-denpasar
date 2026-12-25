/**
 * ============================================================================
 * DATA STORE — DUAL MODE (LocalStorage Offline + Supabase Cloud Opsi B)
 * + Multi-Mapel Dinamis + Bridge Sinkronisasi 2 Arah ke Buku Guru SKeMSA
 * ============================================================================
 */

const STORE_KEYS = {
  mapel: "smkm_media_ajar_mapel_v1",
  bab: "smkm_media_ajar_bab_v1",
  submissions: "smkm_media_ajar_submissions_v1",
  config: "smkm_media_ajar_config_v1",
  role: "smkm_media_ajar_role_v1",
  bukuGuru: "smkm_buku_guru_state_v1"
};

const DEFAULT_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  geminiApiKey: "",
  geminiModel: "gemini-3.8-flash",
  guruPin: "1234",
  namaGuru: "Guru Pengampu Mapel",
  tahunAjaran: "2026/2027"
};

function slugifyMapel(nama) {
  return String(nama || "mapel")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || ("mapel-" + Date.now());
}

function normalizeBab(b) {
  const copy = { ...b };
  if (!Array.isArray(copy.lkpdList)) {
    copy.lkpdList = [
      {
        id: `${copy.id}-lkpd-1`,
        kategori: "LKPD",
        judul: copy.lkpdJudul || `LKPD — ${copy.judul}`,
        instruksi: copy.lkpdInstruksi || "Jawablah pertanyaan berikut dengan cermat.",
        levelKognitif: "Campuran (C2 - C4)",
        sumber: "Manual",
        soal: Array.isArray(copy.lkpdSoal) ? copy.lkpdSoal : []
      }
    ];
  }
  if (typeof copy.materiTeks !== "string") copy.materiTeks = "";
  return copy;
}

window.MediaStore = {
  state: {
    mapelList: [],
    babList: [],
    submissions: [],
    config: { ...DEFAULT_CONFIG },
    role: "guru",
    cloudStatus: "offline"
  },

  init() {
    try {
      const savedCfg = JSON.parse(localStorage.getItem(STORE_KEYS.config) || "null");
      if (savedCfg) this.state.config = { ...DEFAULT_CONFIG, ...savedCfg };
      if (!this.state.config.geminiApiKey) {
        const sharedKey = (localStorage.getItem("penilaian_ai_gemini_key") || "").trim();
        if (sharedKey) this.state.config.geminiApiKey = sharedKey;
      }
      const globalTA = (localStorage.getItem("smkm_global_tahun_ajaran") || "").trim();
      if (globalTA) this.state.config.tahunAjaran = globalTA;
    } catch (_) {}

    const savedRole = localStorage.getItem(STORE_KEYS.role);
    if (savedRole === "guru" || savedRole === "siswa") {
      this.state.role = savedRole;
    }

    // Load daftar Mata Pelajaran dinamis
    try {
      const savedMapel = JSON.parse(localStorage.getItem(STORE_KEYS.mapel) || "null");
      if (Array.isArray(savedMapel) && savedMapel.length > 0) {
        this.state.mapelList = savedMapel;
      } else {
        this.state.mapelList = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.mapelList));
      }
    } catch (_) {
      this.state.mapelList = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.mapelList));
    }

    // Load Bab
    try {
      const savedBab = JSON.parse(localStorage.getItem(STORE_KEYS.bab) || "null");
      if (Array.isArray(savedBab) && savedBab.length > 0) {
        this.state.babList = savedBab.map(normalizeBab);
      } else {
        this.state.babList = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.babList)).map(normalizeBab);
      }
    } catch (_) {
      this.state.babList = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.babList)).map(normalizeBab);
    }

    // Load Submissions
    try {
      const savedSub = JSON.parse(localStorage.getItem(STORE_KEYS.submissions) || "null");
      if (Array.isArray(savedSub)) {
        this.state.submissions = savedSub;
      } else {
        this.state.submissions = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.submissions));
      }
    } catch (_) {
      this.state.submissions = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.submissions));
    }

    this.saveLocal();
    if (this.hasSupabaseConfig()) {
      this.state.cloudStatus = "connected";
    }
  },

  saveLocal() {
    localStorage.setItem(STORE_KEYS.mapel, JSON.stringify(this.state.mapelList));
    localStorage.setItem(STORE_KEYS.bab, JSON.stringify(this.state.babList));
    localStorage.setItem(STORE_KEYS.submissions, JSON.stringify(this.state.submissions));
    localStorage.setItem(STORE_KEYS.config, JSON.stringify(this.state.config));
    localStorage.setItem(STORE_KEYS.role, this.state.role);
  },

  setRole(role) {
    this.state.role = role;
    localStorage.setItem(STORE_KEYS.role, role);
  },

  hasSupabaseConfig() {
    return Boolean(this.state.config.supabaseUrl && this.state.config.supabaseAnonKey);
  },

  // --- CRUD MATA PELAJARAN DINAMIS ---
  getMapelList() {
    return this.state.mapelList;
  },

  getMapelById(id) {
    return this.state.mapelList.find((m) => m.id === id) || null;
  },

  addMapel({ nama, tingkat = "X", warna = "indigo", ikon = "book-open" }) {
    const cleanNama = String(nama || "").trim();
    if (!cleanNama) throw new Error("Nama mata pelajaran wajib diisi.");
    const baseId = slugifyMapel(`${cleanNama}-${tingkat}`);
    let id = baseId;
    if (this.state.mapelList.some((m) => m.id === id)) {
      id = `${baseId}-${Date.now().toString(36).slice(-3)}`;
    }
    const obj = { id, nama: cleanNama, tingkat: String(tingkat || "X").trim(), warna, ikon };
    this.state.mapelList.push(obj);
    this.saveLocal();
    return obj;
  },

  deleteMapel(mapelId) {
    if (this.state.mapelList.length <= 1) {
      throw new Error("Minimal harus ada 1 mata pelajaran.");
    }
    this.state.mapelList = this.state.mapelList.filter((m) => m.id !== mapelId);
    this.saveLocal();
  },

  // --- BRIDGE INTEGRASI BUKU GURU SKeMSA (AMAN & NON-DESTRUKTIF) ---
  readBukuGuruState() {
    try {
      const raw = localStorage.getItem(STORE_KEYS.bukuGuru);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  getBukuGuruAssignments() {
    const bg = this.readBukuGuruState();
    return bg && Array.isArray(bg.assignments) ? bg.assignments : [];
  },

  getKelasOptions() {
    const bg = this.readBukuGuruState();
    const fromBg = bg && bg.studentsByKelas ? Object.keys(bg.studentsByKelas).filter(Boolean) : [];
    const merged = Array.from(new Set([...fromBg, ...window.MEDIA_AJAR_SEED.kelasList]));
    return merged.length ? merged : window.MEDIA_AJAR_SEED.kelasList;
  },

  importMapelFromBukuGuru() {
    const assignments = this.getBukuGuruAssignments();
    if (assignments.length === 0) {
      return { added: 0, message: "Belum ada data mapel di Buku Guru SKeMSA." };
    }
    const palette = ["indigo", "rose", "emerald", "amber", "sky", "violet", "teal"];
    let added = 0;
    assignments.forEach((asg, idx) => {
      const nama = String(asg.mapel || "").trim();
      if (!nama) return;
      const tingkat = String(asg.kelas || "X").replace(/[^XVI]/gi, "").toUpperCase() || "X";
      const exists = this.state.mapelList.some(
        (m) => m.nama.toLowerCase() === nama.toLowerCase() && m.tingkat.toUpperCase() === tingkat
      );
      if (!exists) {
        this.addMapel({
          nama,
          tingkat,
          warna: palette[(this.state.mapelList.length + idx) % palette.length],
          ikon: "book-open"
        });
        added++;
      }
    });
    return {
      added,
      message: added > 0
        ? `Berhasil mengimpor ${added} mata pelajaran dari Buku Guru SKeMSA!`
        : "Semua mata pelajaran dari Buku Guru SKeMSA sudah ada di daftar."
    };
  },

  /**
   * Kirim 1 nilai LKPD/Latihan ke Buku Nilai di buku-guru-app (kolom latihan/praktik/ulangan)
   * Mencocokkan NIS atau Nama siswa di studentsByKelas Buku Guru tanpa mengubah struktur lain.
   */
  pushGradeToBukuGuru(subId, assignmentId, komponen = "latihan") {
    const sub = this.state.submissions.find((s) => s.id === subId);
    if (!sub) throw new Error("Data pengumpulan LKPD tidak ditemukan.");
    const bg = this.readBukuGuruState();
    if (!bg || !Array.isArray(bg.assignments) || bg.assignments.length === 0) {
      throw new Error("Buku Guru SKeMSA belum memiliki data mapel. Buka Buku Guru SKeMSA terlebih dahulu.");
    }
    const asg = bg.assignments.find((a) => a.id === assignmentId);
    if (!asg) throw new Error("Target mapel di Buku Guru tidak ditemukan.");

    // Cari NIS siswa di Buku Guru (cocokkan NIS persis, atau nama siswa case-insensitive)
    let matchedNis = String(sub.nis || "").trim();
    const allStudents = [];
    Object.values(bg.studentsByKelas || {}).forEach((list) => {
      if (Array.isArray(list)) allStudents.push(...list);
    });

    if (allStudents.length > 0) {
      const byNis = matchedNis ? allStudents.find((st) => String(st.nis).trim() === matchedNis) : null;
      const byName = !byNis
        ? allStudents.find((st) => String(st.nama || "").trim().toLowerCase() === String(sub.namaSiswa || "").trim().toLowerCase())
        : null;
      if (byNis) matchedNis = String(byNis.nis).trim();
      else if (byName) matchedNis = String(byName.nis).trim();
    }

    if (!matchedNis) {
      throw new Error(`Siswa "${sub.namaSiswa}" tidak memiliki NIS dan belum cocok dengan daftar siswa di Buku Guru.`);
    }

    if (!bg.nilai || typeof bg.nilai !== "object") bg.nilai = {};
    if (!bg.nilai[assignmentId] || typeof bg.nilai[assignmentId] !== "object") bg.nilai[assignmentId] = {};
    if (!bg.nilai[assignmentId][matchedNis] || typeof bg.nilai[assignmentId][matchedNis] !== "object") {
      bg.nilai[assignmentId][matchedNis] = {};
    }

    const validKomponen = ["latihan", "praktik", "ulangan", "uts", "uas"].includes(komponen) ? komponen : "latihan";
    bg.nilai[assignmentId][matchedNis][validKomponen] = Number(sub.nilaiAkhir) || 0;

    // Simpan kembali ke localStorage Buku Guru dengan aman
    localStorage.setItem(STORE_KEYS.bukuGuru, JSON.stringify(bg));

    sub.syncedToBukuGuru = {
      assignmentId,
      mapelNama: `${asg.mapel} (${asg.kelas})`,
      komponen: validKomponen,
      nis: matchedNis,
      at: new Date().toISOString()
    };
    this.saveLocal();
    return sub.syncedToBukuGuru;
  },

  // --- CRUD BAB & MULTI-LKPD ---
  getBabById(id) {
    return this.state.babList.find((b) => b.id === id) || null;
  },

  getBabByMapel(mapel) {
    return this.state.babList
      .filter((b) => (mapel === "all" ? true : b.mapel === mapel))
      .sort((a, b) => (a.urutan || 0) - (b.urutan || 0));
  },

  getLkpdById(babId, lkpdId) {
    const bab = this.getBabById(babId);
    if (!bab || !Array.isArray(bab.lkpdList)) return null;
    return bab.lkpdList.find((l) => l.id === lkpdId) || bab.lkpdList[0] || null;
  },

  getTotalLkpdCount() {
    return this.state.babList.reduce((sum, b) => sum + (Array.isArray(b.lkpdList) ? b.lkpdList.length : 0), 0);
  },

  async saveBab(babObj) {
    const normalized = normalizeBab(babObj);
    const idx = this.state.babList.findIndex((b) => b.id === normalized.id);
    if (idx >= 0) {
      this.state.babList[idx] = normalized;
    } else {
      this.state.babList.push(normalized);
    }
    this.saveLocal();
    if (this.hasSupabaseConfig()) {
      await this.syncBabToSupabase(normalized);
    }
    return normalized;
  },

  async addLkpdToBab(babId, lkpdObj) {
    const bab = this.getBabById(babId);
    if (!bab) return null;
    if (!Array.isArray(bab.lkpdList)) bab.lkpdList = [];
    bab.lkpdList.push(lkpdObj);
    return this.saveBab(bab);
  },

  async deleteLkpdFromBab(babId, lkpdId) {
    const bab = this.getBabById(babId);
    if (!bab || !Array.isArray(bab.lkpdList)) return null;
    bab.lkpdList = bab.lkpdList.filter((l) => l.id !== lkpdId);
    return this.saveBab(bab);
  },

  async deleteBab(babId) {
    this.state.babList = this.state.babList.filter((b) => b.id !== babId);
    this.saveLocal();
    if (this.hasSupabaseConfig()) {
      try {
        await this.supabaseFetch(`/rest/v1/media_ajar_bab?id=eq.${encodeURIComponent(babId)}`, {
          method: "DELETE"
        });
      } catch (err) {
        console.warn("Supabase deleteBab warning:", err);
      }
    }
  },

  // --- CRUD SUBMISSIONS LKPD ---
  async addSubmission(sub) {
    this.state.submissions.unshift(sub);
    this.saveLocal();
    if (this.hasSupabaseConfig()) {
      await this.syncSubmissionToSupabase(sub);
    }
    return sub;
  },

  async updateSubmissionGrade(subId, { skorUraian, catatanGuru }) {
    const sub = this.state.submissions.find((s) => s.id === subId);
    if (!sub) return null;
    sub.skorUraian = Number(skorUraian) || 0;
    sub.nilaiAkhir = Math.min(100, (Number(sub.skorPg) || 0) + sub.skorUraian);
    sub.catatanGuru = catatanGuru || "";
    sub.status = "graded";
    this.saveLocal();
    if (this.hasSupabaseConfig()) {
      await this.syncSubmissionToSupabase(sub);
    }
    return sub;
  },

  // --- SUPABASE REST API ADAPTER ---
  async supabaseFetch(path, options = {}) {
    let baseUrl = String(this.state.config.supabaseUrl || "").trim();
    try {
      baseUrl = new URL(baseUrl.startsWith("http") ? baseUrl : "https://" + baseUrl).origin;
    } catch (_) {
      baseUrl = baseUrl.replace(/\/rest\/v1.*$/i, "").replace(/\/+$/, "");
    }
    const anonKey = this.state.config.supabaseAnonKey.trim();
    const headers = {
      apikey: anonKey,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=representation",
      ...(options.headers || {})
    };
    if (anonKey.startsWith("eyJ")) {
      headers.Authorization = `Bearer ${anonKey}`;
    }
    const res = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase HTTP ${res.status}: ${errText}`);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  },

  async syncBabToSupabase(b) {
    try {
      await this.supabaseFetch("/rest/v1/media_ajar_bab", {
        method: "POST",
        body: JSON.stringify({
          id: b.id,
          mapel: b.mapel,
          kelas: b.kelas || "X",
          urutan: b.urutan || 1,
          judul: b.judul,
          subjudul: b.subjudul || "",
          materi_teks: b.materiTeks || "",
          tujuan_pembelajaran: b.tujuanPembelajaran || [],
          video_url: b.videoUrl || "",
          video_checkpoints: b.videoCheckpoints || [],
          ringkasan_kartu: b.ringkasanKartu || [],
          lab_type: b.labType || "none",
          lkpd_list: b.lkpdList || [],
          published: b.published !== false
        })
      });
      this.state.cloudStatus = "connected";
    } catch (err) {
      this.state.cloudStatus = "error";
      console.error("Sync bab ke Supabase gagal:", err);
    }
  },

  async syncSubmissionToSupabase(s) {
    try {
      await this.supabaseFetch("/rest/v1/media_ajar_lkpd_submissions", {
        method: "POST",
        body: JSON.stringify({
          id: s.id,
          bab_id: s.babId,
          lkpd_id: s.lkpdId || "",
          lkpd_judul: s.lkpdJudul || "",
          mapel: s.mapel,
          nama_siswa: s.namaSiswa,
          nis: s.nis || "",
          kelas: s.kelas,
          jawaban: s.jawaban || {},
          skor_pg: s.skorPg || 0,
          skor_uraian: s.skorUraian || 0,
          nilai_akhir: s.nilaiAkhir || 0,
          catatan_guru: s.catatanGuru || "",
          status: s.status || "submitted",
          submitted_at: s.submittedAt || new Date().toISOString()
        })
      });
      this.state.cloudStatus = "connected";
    } catch (err) {
      this.state.cloudStatus = "error";
      console.error("Sync LKPD ke Supabase gagal:", err);
    }
  },

  async pullFromSupabase() {
    if (!this.hasSupabaseConfig()) {
      throw new Error("Konfigurasi Supabase URL & Anon Key belum diisi.");
    }
    const [babs, subs] = await Promise.all([
      this.supabaseFetch("/rest/v1/media_ajar_bab?select=*&order=urutan.asc"),
      this.supabaseFetch("/rest/v1/media_ajar_lkpd_submissions?select=*&order=submitted_at.desc")
    ]);
    if (Array.isArray(babs) && babs.length > 0) {
      this.state.babList = babs.map((r) =>
        normalizeBab({
          id: r.id,
          mapel: r.mapel,
          kelas: r.kelas || "X",
          urutan: r.urutan || 1,
          judul: r.judul,
          subjudul: r.subjudul || "",
          materiTeks: r.materi_teks || "",
          tujuanPembelajaran: r.tujuan_pembelajaran || [],
          videoUrl: r.video_url || "",
          videoCheckpoints: r.video_checkpoints || [],
          ringkasanKartu: r.ringkasan_kartu || [],
          labType: r.lab_type || "none",
          lkpdList: Array.isArray(r.lkpd_list) ? r.lkpd_list : undefined,
          published: r.published !== false
        })
      );
    }
    if (Array.isArray(subs)) {
      this.state.submissions = subs.map((r) => ({
        id: r.id,
        babId: r.bab_id,
        lkpdId: r.lkpd_id || "",
        lkpdJudul: r.lkpd_judul || "",
        mapel: r.mapel,
        namaSiswa: r.nama_siswa,
        nis: r.nis || "",
        kelas: r.kelas,
        jawaban: r.jawaban || {},
        skorPg: Number(r.skor_pg) || 0,
        skorUraian: Number(r.skor_uraian) || 0,
        nilaiAkhir: Number(r.nilai_akhir) || 0,
        catatanGuru: r.catatan_guru || "",
        status: r.status || "submitted",
        submittedAt: r.submitted_at
      }));
    }
    this.state.cloudStatus = "connected";
    this.saveLocal();
  },

  async pushAllToSupabase() {
    if (!this.hasSupabaseConfig()) {
      throw new Error("Konfigurasi Supabase URL & Anon Key belum diisi.");
    }
    for (const b of this.state.babList) {
      await this.syncBabToSupabase(b);
    }
    for (const s of this.state.submissions) {
      await this.syncSubmissionToSupabase(s);
    }
  },

  // --- EXPORT JSON & CSV ---
  exportBackupJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Media Ajar Interaktif SKeMSA",
      mapelList: this.state.mapelList,
      babList: this.state.babList,
      submissions: this.state.submissions
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-media-ajar-skemsa-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportRekapCsv(filteredSubs) {
    const headers = ["Tanggal", "NIS", "Nama Siswa", "Kelas", "Mapel", "Bab", "Paket LKPD/Latihan", "Skor PG", "Skor Uraian/Karya", "Nilai Akhir", "Status", "Catatan Guru"];
    const rows = filteredSubs.map((s) => {
      const bab = this.getBabById(s.babId);
      const mapelObj = this.getMapelById(s.mapel);
      const mapelLabel = mapelObj ? `${mapelObj.nama} ${mapelObj.tingkat}` : s.mapel;
      return [
        new Date(s.submittedAt).toLocaleString("id-ID"),
        s.nis || "-",
        s.namaSiswa,
        s.kelas,
        mapelLabel,
        bab ? bab.judul : s.babId,
        s.lkpdJudul || "-",
        s.skorPg,
        s.skorUraian,
        s.nilaiAkhir,
        s.status === "graded" ? "Sudah Dinilai" : "Menunggu Koreksi",
        (s.catatanGuru || "").replace(/"/g, '""')
      ].map((v) => `"${String(v)}"`).join(",");
    });
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-nilai-lkpd-skemsa-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  resetDemoData() {
    this.state.mapelList = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.mapelList));
    this.state.babList = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.babList)).map(normalizeBab);
    this.state.submissions = JSON.parse(JSON.stringify(window.MEDIA_AJAR_SEED.submissions));
    this.saveLocal();
  }
};
