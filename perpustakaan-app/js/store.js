/**
 * ============================================================================
 * DATA STORE — PERPUSTAKAAN DIGITAL & SIRKULASI SKeMSA
 * Tersinkron otomatis (read-only) dengan database Siswa & Guru SKeMSA
 * ============================================================================
 */

const PERPUS_STORAGE_KEY = "smkm_perpustakaan_state_v1";

function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function addDaysISO(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + Number(days || 0));
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

window.PerpusStore = {
  state: {
    settings: { ...window.PERPUS_SEED.settings },
    books: [],
    members: [], // [{ id, kode, nama, tipe: 'Siswa'|'Guru', info, sumber }]
    loans: [],
    lastMemberSync: null
  },

  init() {
    try {
      const raw = localStorage.getItem(PERPUS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.state = {
          settings: { ...window.PERPUS_SEED.settings, ...(parsed.settings || {}) },
          books: Array.isArray(parsed.books) ? parsed.books : JSON.parse(JSON.stringify(window.PERPUS_SEED.books)),
          members: Array.isArray(parsed.members) ? parsed.members : [],
          loans: Array.isArray(parsed.loans) ? parsed.loans : JSON.parse(JSON.stringify(window.PERPUS_SEED.loans)),
          lastMemberSync: parsed.lastMemberSync || null
        };
      } else {
        this.state.books = JSON.parse(JSON.stringify(window.PERPUS_SEED.books));
        this.state.loans = JSON.parse(JSON.stringify(window.PERPUS_SEED.loans));
      }
    } catch (_) {
      this.state.books = JSON.parse(JSON.stringify(window.PERPUS_SEED.books));
      this.state.loans = JSON.parse(JSON.stringify(window.PERPUS_SEED.loans));
    }

    // Sinkronisasi otomatis database siswa & guru dari ekosistem SKeMSA saat dibuka
    this.syncMembersFromSkemsa(true);
    this.save();
  },

  save() {
    localStorage.setItem(PERPUS_STORAGE_KEY, JSON.stringify(this.state));
  },

  // --- SINKRONISASI OTOMATIS DATABASE SISWA & GURU SKeMSA (READ-ONLY) ---
  syncMembersFromSkemsa(silent = false) {
    const manualMembers = this.state.members.filter((m) => m.sumber === "Manual");
    const syncedMap = new Map();

    const addSynced = (id, kode, nama, tipe, info, sumber) => {
      const cleanNama = String(nama || "").trim();
      if (!cleanNama) return;
      const key = `${tipe.toLowerCase()}|${String(kode || cleanNama).trim().toLowerCase()}`;
      if (!syncedMap.has(key)) {
        syncedMap.set(key, {
          id,
          kode: String(kode || "-").trim(),
          nama: cleanNama,
          tipe,
          info: String(info || "-").trim(),
          sumber
        });
      }
    };

    // 1. Tarik Siswa Aktif dari SIM Kesiswaan (v1 / v3 / fallback kesiswaan-data.js)
    const INACTIVE_STATUSES = ["alumni", "pindah", "mengundurkan_diri", "dikeluarkan", "keluar", "berhenti", "nonaktif", "lulus"];
    try {
      const kesOld = JSON.parse(localStorage.getItem("kesiswaan_master_students") || "[]");
      const kesV3 = JSON.parse(localStorage.getItem("kesiswaan_master_students_v3") || "[]");
      let kesList = Array.isArray(kesOld) && kesOld.length ? kesOld : Array.isArray(kesV3) && kesV3.length ? kesV3 : [];
      if (kesList.length === 0 && typeof masterStudents !== "undefined" && Array.isArray(masterStudents)) {
        kesList = masterStudents;
      }
      kesList.forEach((s) => {
        if (!s || !s.nama) return;
        const st = String(s.status || "aktif").trim().toLowerCase();
        const kls = String(s.kelas || "").trim().toLowerCase();
        if (INACTIVE_STATUSES.includes(st) || kls === "alumni") return;
        const nis = String(s.nis || s.nisn || s.id || "").trim();
        addSynced(`SISWA-${nis || s.nama}`, nis || "-", s.nama, "Siswa", `${s.kelas || "Aktif"}${s.prodi ? " • " + s.prodi : ""}`, "SIM Kesiswaan");
      });
    } catch (_) {}

    // 1b. Tarik Guru Resmi dari Akun Portal SKeMSA
    try {
      const rawUsers = localStorage.getItem("smkm_portal_users_v1");
      const users = rawUsers ? JSON.parse(rawUsers) : (typeof SKEMSA_REAL_TEACHER_ACCOUNTS !== "undefined" ? SKEMSA_REAL_TEACHER_ACCOUNTS : []);
      if (Array.isArray(users)) {
        users.forEach((u, idx) => {
          if (!u || !u.nama) return;
          if (u.staffCategory === "guru" || String(u.id || "").startsWith("usr-guru-")) {
            addSynced(`GURU-${u.username || idx + 1}`, `GRU-${String(idx + 1).padStart(2, "0")}`, u.nama, "Guru", u.jabatan || "Guru SKeMSA", "Portal SKeMSA");
          }
        });
      }
    } catch (_) {}

    // 2. Tarik Siswa & Guru dari Buku Guru SKeMSA
    try {
      const bg = JSON.parse(localStorage.getItem("smkm_buku_guru_state_v1") || "{}");
      Object.entries(bg.studentsByKelas || {}).forEach(([kls, arr]) => {
        if (!Array.isArray(arr)) return;
        arr.forEach((st) => {
          addSynced(`SISWA-${st.nis || st.nama}`, st.nis || "-", st.nama, "Siswa", kls, "Buku Guru");
        });
      });
      (bg.assignments || []).forEach((a, idx) => {
        const g = String(a.guru || "").trim();
        if (!g) return;
        addSynced(`GURU-${idx + 1}-${g}`, `GRU-${String(idx + 1).padStart(2, "0")}`, g, "Guru", a.mapel || "Pengajar", "Buku Guru");
      });
    } catch (_) {}

    // 3. Fallback Siswa dari SPMB Aktif jika belum ada siswa sama sekali
    if (Array.from(syncedMap.values()).filter((m) => m.tipe === "Siswa").length === 0) {
      try {
        const spmb = JSON.parse(localStorage.getItem("smkm_spmb_students_data") || "[]");
        if (Array.isArray(spmb)) {
          spmb.forEach((s, i) => {
            if (String(s.statusSiswa || "").toLowerCase().includes("mundur")) return;
            const kode = s.noReg || s.nis || `SPMB-${i + 1}`;
            addSynced(`SISWA-${kode}`, kode, s.nama || s.namaLengkap, "Siswa", s.prodi || "Calon Siswa", "SPMB");
          });
        }
      } catch (_) {}
    }

    // 4. Fallback contoh jika browser benar-benar baru / kosong
    if (syncedMap.size === 0 && manualMembers.length === 0) {
      addSynced("SISWA-26001", "26001", "Putu Arya Pratama", "Siswa", "XA — DKV", "Contoh SKeMSA");
      addSynced("SISWA-26002", "26002", "Ni Luh Sari Dewi", "Siswa", "XA — DKV", "Contoh SKeMSA");
      addSynced("SISWA-26003", "26003", "I Made Bagus Wijaya", "Siswa", "XB — Kuliner", "Contoh SKeMSA");
      addSynced("GURU-01", "GRU-01", "DM. Edy Suprayitno, S.Pd.,Gr.", "Guru", "Kepala Sekolah", "Contoh SKeMSA");
      addSynced("GURU-02", "GRU-02", "Ronny Irvano, S.Kom.", "Guru", "Informatika & DKV", "Contoh SKeMSA");
    }

    const syncedList = Array.from(syncedMap.values());
    this.state.members = [...syncedList, ...manualMembers].sort((a, b) => {
      if (a.tipe !== b.tipe) return a.tipe === "Guru" ? -1 : 1;
      return a.nama.localeCompare(b.nama);
    });
    this.state.lastMemberSync = new Date().toLocaleString("id-ID");
    this.save();

    const siswaCount = this.state.members.filter((m) => m.tipe === "Siswa").length;
    const guruCount = this.state.members.filter((m) => m.tipe === "Guru").length;
    if (!silent) {
      return { siswaCount, guruCount, total: this.state.members.length };
    }
    return { siswaCount, guruCount, total: this.state.members.length };
  },

  findMemberByQrOrCode(rawInput) {
    const clean = String(rawInput || "").trim().toUpperCase();
    if (!clean) return null;
    // Mendukung format QR Kartu Pelajar: "SMKM-1000", "SKEMSA-1000", "SISWA-1000", atau NIS langsung "1000"
    const stripped = clean.replace(/^(SMKM|SKEMSA|SISWA)[-_:]?/i, "").trim();
    return this.state.members.find((m) => {
      const kode = String(m.kode || "").trim().toUpperCase();
      const id = String(m.id || "").trim().toUpperCase();
      return kode === clean || kode === stripped || id === clean || id === `SISWA-${stripped}`;
    }) || null;
  },

  addManualMember({ kode, nama, tipe, info }) {
    const cleanNama = String(nama || "").trim();
    if (!cleanNama) throw new Error("Nama anggota wajib diisi.");
    const m = {
      id: `MAN-${Date.now()}`,
      kode: String(kode || `ANG-${Date.now().toString().slice(-4)}`).trim(),
      nama: cleanNama,
      tipe: tipe === "Guru" ? "Guru" : "Siswa",
      info: String(info || "-").trim(),
      sumber: "Manual"
    };
    this.state.members.unshift(m);
    this.save();
    return m;
  },

  deleteManualMember(id) {
    this.state.members = this.state.members.filter((m) => m.id !== id);
    this.save();
  },

  // --- CRUD BUKU ---
  getBookById(id) {
    return this.state.books.find((b) => b.id === id) || null;
  },

  saveBook(bookObj) {
    const idx = this.state.books.findIndex((b) => b.id === bookObj.id);
    if (idx >= 0) {
      this.state.books[idx] = bookObj;
    } else {
      this.state.books.unshift(bookObj);
    }
    this.save();
    return bookObj;
  },

  deleteBook(id) {
    const activeLoan = this.state.loans.some((l) => l.bookId === id && l.status === "dipinjam");
    if (activeLoan) {
      throw new Error("Buku ini sedang dipinjam dan belum dikembalikan. Tidak dapat dihapus.");
    }
    this.state.books = this.state.books.filter((b) => b.id !== id);
    this.save();
  },

  // --- SIRKULASI PEMINJAMAN & PENGEMBALIAN ---
  calculateOverdue(loan) {
    if (!loan || loan.status === "dikembalikan") {
      return { hariTerlambat: 0, denda: Number(loan?.denda || 0) };
    }
    const today = new Date(todayISO() + "T00:00:00");
    const due = new Date(loan.tglJatuhTempo + "T00:00:00");
    const diffDays = Math.floor((today - due) / (1000 * 60 * 60 * 24));
    const hariTerlambat = Math.max(0, diffDays);
    const denda = hariTerlambat * (Number(this.state.settings.dendaPerHari) || 0);
    return { hariTerlambat, denda };
  },

  borrowBook({ bookId, memberId, lamaHari }) {
    const book = this.getBookById(bookId);
    if (!book) throw new Error("Buku tidak ditemukan.");
    if ((Number(book.stokTersedia) || 0) <= 0) {
      throw new Error("Stok eksemplar buku ini sedang habis dipinjam.");
    }
    const member = this.state.members.find((m) => m.id === memberId);
    if (!member) throw new Error("Anggota tidak ditemukan.");

    const activeCount = this.state.loans.filter((l) => l.memberId === memberId && l.status === "dipinjam").length;
    const maks = member.tipe === "Guru" ? Number(this.state.settings.maksPinjamGuru) : Number(this.state.settings.maksPinjamSiswa);
    if (activeCount >= maks) {
      throw new Error(`${member.nama} sudah mencapai batas maksimal peminjaman (${maks} buku).`);
    }

    const durasi = Number(lamaHari) || (member.tipe === "Guru" ? this.state.settings.lamaPinjamGuru : this.state.settings.lamaPinjamSiswa);
    const tglPinjam = todayISO();
    const loan = {
      id: `LN-${Date.now()}`,
      bookId: book.id,
      bookJudul: book.judul,
      memberId: member.id,
      memberNama: member.nama,
      memberTipe: member.tipe,
      memberInfo: member.info,
      tglPinjam,
      tglJatuhTempo: addDaysISO(tglPinjam, durasi),
      tglKembali: null,
      denda: 0,
      status: "dipinjam"
    };

    book.stokTersedia = Math.max(0, (Number(book.stokTersedia) || 0) - 1);
    this.state.loans.unshift(loan);
    this.save();
    return loan;
  },

  returnBook(loanId) {
    const loan = this.state.loans.find((l) => l.id === loanId);
    if (!loan || loan.status === "dikembalikan") return null;
    const { denda } = this.calculateOverdue(loan);
    loan.status = "dikembalikan";
    loan.tglKembali = todayISO();
    loan.denda = denda;

    const book = this.getBookById(loan.bookId);
    if (book) {
      book.stokTersedia = Math.min(Number(book.stokTotal) || 1, (Number(book.stokTersedia) || 0) + 1);
    }
    this.save();
    return loan;
  },

  extendLoan(loanId, extraDays = 7) {
    const loan = this.state.loans.find((l) => l.id === loanId);
    if (!loan || loan.status !== "dipinjam") return null;
    loan.tglJatuhTempo = addDaysISO(loan.tglJatuhTempo, extraDays);
    this.save();
    return loan;
  },

  // --- PENCARIAN BUKU GRATIS ONLINE (INTERNET ARCHIVE & OPEN LIBRARY — TANPA API KEY) ---
  async searchInternetArchive(query) {
    const q = String(query || "").trim();
    if (!q) throw new Error("Masukkan kata kunci judul atau topik buku.");
    const url = `https://archive.org/advancedsearch.php?q=(${encodeURIComponent(q)})%20AND%20mediatype:texts&fl[]=identifier,title,creator,year,publisher&rows=8&output=json`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Gagal mengakses Internet Archive (HTTP ${resp.status})`);
    const data = await resp.json();
    return (data?.response?.docs || []).map((doc) => {
      const id = doc.identifier || "";
      const author = Array.isArray(doc.creator) ? doc.creator[0] : (doc.creator || "Kontributor Archive.org");
      const publisher = Array.isArray(doc.publisher) ? doc.publisher[0] : (doc.publisher || "Internet Archive");
      return {
        judul: doc.title || id || "Tanpa Judul",
        penulis: String(author),
        penerbit: String(publisher),
        tahun: doc.year ? String(doc.year) : "-",
        isbn: id,
        pdfUrl: id ? `https://archive.org/embed/${id}` : "",
        detailUrl: id ? `https://archive.org/details/${id}` : "",
        sumber: "Internet Archive (Baca Langsung)"
      };
    });
  },

  async searchOpenLibrary(query) {
    const q = String(query || "").trim();
    if (!q) throw new Error("Masukkan kata kunci judul, topik, atau ISBN.");
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=8`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Gagal mengakses Open Library (HTTP ${resp.status})`);
    const data = await resp.json();
    return (data.docs || []).map((doc) => {
      const isbn = Array.isArray(doc.isbn) && doc.isbn.length ? doc.isbn[0] : "-";
      const author = Array.isArray(doc.author_name) && doc.author_name.length ? doc.author_name[0] : "Tidak diketahui";
      const publisher = Array.isArray(doc.publisher) && doc.publisher.length ? doc.publisher[0] : "Open Library";
      const key = doc.key || "";
      return {
        judul: doc.title || "Tanpa Judul",
        penulis: author,
        penerbit: publisher,
        tahun: doc.first_publish_year ? String(doc.first_publish_year) : "-",
        isbn,
        pdfUrl: key ? `https://openlibrary.org${key}` : "",
        hasFulltext: Boolean(doc.has_fulltext)
      };
    });
  },

  // --- STATISTIK & EXPORT ---
  getStats() {
    const totalJudul = this.state.books.length;
    const totalEksemplar = this.state.books.reduce((acc, b) => acc + (Number(b.stokTotal) || 0), 0);
    const totalTersedia = this.state.books.reduce((acc, b) => acc + (Number(b.stokTersedia) || 0), 0);
    const totalEbook = this.state.books.filter((b) => Boolean(b.pdfUrl)).length;
    const activeLoans = this.state.loans.filter((l) => l.status === "dipinjam");
    const overdueLoans = activeLoans.filter((l) => this.calculateOverdue(l).hariTerlambat > 0);
    const totalSiswa = this.state.members.filter((m) => m.tipe === "Siswa").length;
    const totalGuru = this.state.members.filter((m) => m.tipe === "Guru").length;
    const totalDenda = this.state.loans.reduce((acc, l) => {
      return acc + (l.status === "dikembalikan" ? Number(l.denda || 0) : this.calculateOverdue(l).denda);
    }, 0);
    return {
      totalJudul,
      totalEksemplar,
      totalTersedia,
      totalEbook,
      activeLoansCount: activeLoans.length,
      overdueCount: overdueLoans.length,
      totalSiswa,
      totalGuru,
      totalAnggota: this.state.members.length,
      totalDenda
    };
  },

  exportCatalogCsv() {
    const headers = ["Kode", "ISBN", "Judul", "Penulis", "Penerbit", "Tahun", "Kategori", "Rak", "Format", "Stok Total", "Tersedia", "Link PDF"];
    const rows = this.state.books.map((b) =>
      [b.kode, b.isbn, b.judul, b.penulis, b.penerbit, b.tahun, b.kategori, b.rak, b.format, b.stokTotal, b.stokTersedia, b.pdfUrl || "-"]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    this._downloadCsv("katalog-perpustakaan-skemsa", [headers.join(","), ...rows].join("\n"));
  },

  exportLoansCsv() {
    const headers = ["ID Pinjam", "Anggota", "Tipe", "Kelas/Mapel", "Judul Buku", "Tgl Pinjam", "Jatuh Tempo", "Tgl Kembali", "Status", "Denda (Rp)"];
    const rows = this.state.loans.map((l) => {
      const ov = this.calculateOverdue(l);
      return [l.id, l.memberNama, l.memberTipe, l.memberInfo, l.bookJudul, l.tglPinjam, l.tglJatuhTempo, l.tglKembali || "-", l.status, ov.denda]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",");
    });
    this._downloadCsv("sirkulasi-perpustakaan-skemsa", [headers.join(","), ...rows].join("\n"));
  },

  _downloadCsv(prefix, content) {
    const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${prefix}-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportBackupJson() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-perpustakaan-skemsa-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
