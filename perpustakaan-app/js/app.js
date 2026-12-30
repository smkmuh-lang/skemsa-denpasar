/**
 * ============================================================================
 * PERPUSTAKAAN DIGITAL & SIRKULASI SKeMSA — APPLICATION ENGINE
 * Terinspirasi SLiMS (Senayan Library Management System) & SIBI Kemendikbud
 * ============================================================================
 */

const PerpusApp = {
  route: "dashboard", // 'dashboard' | 'katalog' | 'sirkulasi' | 'tambah' | 'anggota' | 'pengaturan'
  searchQuery: "",
  filterKategori: "all",
  filterFormat: "all",
  sirkulasiTab: "aktif", // 'aktif' | 'riwayat'
  tambahTab: "sibi", // 'sibi' | 'online' | 'manual'
  memberFilter: "all", // 'all' | 'Siswa' | 'Guru'
  memberSearch: "",
  editingBookId: null,
  preselectedBookId: "",
  onlineResults: [],
  onlineSource: "archive", // 'archive' | 'openlibrary'
  onlineLoading: false,
  onlineError: "",
  cardMemberId: null,
  readerBook: null, // { judul, url, isEmbeddable }

  init() {
    window.PerpusStore.init();
    this.navigate("dashboard");
  },

  esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  rupiah(n) {
    const num = Math.round(Number(n) || 0);
    return "Rp " + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  },

  toast(msg, type = "info") {
    const box = document.getElementById("toastContainer");
    if (!box) return;
    const colors = {
      success: "bg-emerald-600 text-white",
      error: "bg-rose-600 text-white",
      warning: "bg-amber-600 text-white",
      info: "bg-slate-900 text-white"
    };
    const el = document.createElement("div");
    el.className = `${colors[type] || colors.info} px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold transition-all duration-200`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 220);
    }, 3000);
  },

  refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  },

  toggleSidebar(forceClose = false) {
    const sb = document.getElementById("appSidebar");
    const bd = document.getElementById("sidebarBackdrop");
    if (!sb || !bd) return;
    const closed = sb.classList.contains("-translate-x-full");
    if (forceClose || !closed) {
      sb.classList.add("-translate-x-full");
      bd.classList.add("hidden");
    } else {
      sb.classList.remove("-translate-x-full");
      bd.classList.remove("hidden");
    }
  },

  navigate(route, params = {}) {
    this.route = route;
    if (params.bookId) this.preselectedBookId = params.bookId;
    if (params.tambahTab) this.tambahTab = params.tambahTab;
    if (params.editBookId !== undefined) this.editingBookId = params.editBookId;
    this.toggleSidebar(true);

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const active = btn.getAttribute("data-nav") === route;
      btn.className = active
        ? "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 transition text-left"
        : "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
    });

    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  openPdfReader(bookId) {
    const b = window.PerpusStore.getBookById(bookId);
    if (!b || !b.pdfUrl) return;
    let url = String(b.pdfUrl).trim();
    // Auto-konversi link Google Drive agar bisa dibaca langsung di dalam modal
    const gdMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    if (gdMatch) {
      url = `https://drive.google.com/file/d/${gdMatch[1]}/preview`;
    }
    const isEmbeddable = /\.pdf(\?|$)/i.test(url) || url.includes("drive.google.com/file/d/") || url.includes("archive.org/embed/") || url.startsWith("./") || url.startsWith("blob:");
    if (isEmbeddable) {
      this.readerBook = { judul: b.judul, url, rawUrl: b.pdfUrl };
      this.render();
    } else {
      window.open(url, "_blank", "noopener");
    }
  },

  openLocalPdfPreview(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    this.readerBook = { judul: file.name, url: blobUrl, rawUrl: blobUrl };
    this.render();
    input.value = "";
  },

  closePdfReader() {
    this.readerBook = null;
    this.render();
  },

  renderPdfReaderModal() {
    if (!this.readerBook) return "";
    return `
      <div class="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
        <div class="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
          <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-wider text-amber-300">Pembaca E-Book PDF SKeMSA</div>
              <div class="text-sm font-extrabold truncate">${this.esc(this.readerBook.judul)}</div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <a href="${this.esc(this.readerBook.rawUrl)}" target="_blank" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold">Buka Tab Baru</a>
              <button onclick="PerpusApp.closePdfReader()" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-bold">Tutup</button>
            </div>
          </div>
          <iframe src="${this.esc(this.readerBook.url)}" class="w-full flex-1 bg-slate-100" frameborder="0"></iframe>
        </div>
      </div>
    `;
  },

  render() {
    const root = document.getElementById("appMainContent");
    if (!root) return;
    switch (this.route) {
      case "dashboard":
        root.innerHTML = this.renderDashboard();
        break;
      case "katalog":
        root.innerHTML = this.renderKatalog();
        break;
      case "sirkulasi":
        root.innerHTML = this.renderSirkulasi();
        break;
      case "tambah":
        root.innerHTML = this.renderTambahBuku();
        break;
      case "anggota":
        root.innerHTML = this.renderAnggota();
        break;
      case "pengaturan":
        root.innerHTML = this.renderPengaturan();
        break;
      default:
        root.innerHTML = this.renderDashboard();
    }
    if (this.readerBook) {
      root.innerHTML += this.renderPdfReaderModal();
    }
    this.refreshIcons();
  },

  // ==========================================================================
  // 1. DASHBOARD EKSEKUTIF PERPUSTAKAAN
  // ==========================================================================
  renderDashboard() {
    const st = window.PerpusStore.getStats();
    const activeLoans = window.PerpusStore.state.loans.filter((l) => l.status === "dipinjam").slice(0, 6);
    const recentBooks = window.PerpusStore.state.books.slice(0, 4);

    return `
      <div class="space-y-6">
        <!-- Hero Banner -->
        <div class="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 shadow-sm">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-indigo-200">
                <i data-lucide="library" class="w-3.5 h-3.5 text-amber-300"></i>
                <span>Perpustakaan Digital &amp; Sirkulasi SKeMSA • Standar SLiMS &amp; SIBI</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Pusat Literasi &amp; E-Book SMK Muhammadiyah Denpasar</h2>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Database anggota Siswa &amp; Guru tersinkron otomatis dari ekosistem SKeMSA. Kelola peminjaman fisik, denda otomatis, serta koleksi PDF buku SMK gratis.
              </p>
            </div>
            <div class="flex flex-wrap gap-2.5 shrink-0">
              <button onclick="PerpusApp.navigate('sirkulasi')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition">
                <i data-lucide="arrow-left-right" class="w-4 h-4"></i> Catat Peminjaman
              </button>
              <button onclick="PerpusApp.navigate('tambah', { tambahTab: 'sibi' })" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold transition">
                <i data-lucide="file-down" class="w-4 h-4"></i> Impor PDF Gratis SMK
              </button>
            </div>
          </div>
        </div>

        <!-- 4 KPI CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Koleksi Buku</span>
              <span class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i data-lucide="book-open" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${st.totalJudul} <span class="text-xs font-semibold text-slate-400 font-sans">Judul</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">${st.totalTersedia} / ${st.totalEksemplar} eksemplar tersedia</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>E-Book PDF SMK</span>
              <span class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"><i data-lucide="file-text" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${st.totalEbook} <span class="text-xs font-semibold text-slate-400 font-sans">File</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">Siap baca online oleh siswa/guru</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Anggota Tersinkron</span>
              <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="users" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${st.totalAnggota} <span class="text-xs font-semibold text-slate-400 font-sans">Orang</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">${st.totalSiswa} Siswa • ${st.totalGuru} Guru</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Sedang Dipinjam</span>
              <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="clock" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${st.activeLoansCount} <span class="text-xs font-semibold text-slate-400 font-sans">Buku</span></div>
            <div class="text-[11px] ${st.overdueCount > 0 ? "text-rose-600 font-bold" : "text-emerald-600 font-semibold"} mt-0.5">
              ${st.overdueCount > 0 ? `${st.overdueCount} terlambat (${this.rupiah(st.totalDenda)})` : "Semua tepat waktu"}
            </div>
          </div>
        </div>

        <!-- 2 KOLOM: SIRKULASI AKTIF & KOLEKSI TERBARU -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-extrabold text-slate-900">Peminjaman Aktif &amp; Jatuh Tempo</h3>
                <p class="text-[11px] text-slate-500">Pantau pengembalian buku dan keterlambatan secara langsung.</p>
              </div>
              <button onclick="PerpusApp.navigate('sirkulasi')" class="text-xs font-bold text-indigo-600 hover:underline">Kelola Sirkulasi →</button>
            </div>
            <div class="space-y-2.5">
              ${activeLoans.length === 0 ? `<p class="text-xs text-slate-400 py-6 text-center">Tidak ada peminjaman aktif saat ini.</p>` : activeLoans.map((l) => {
                const ov = window.PerpusStore.calculateOverdue(l);
                return `
                  <div class="p-3.5 rounded-xl border ${ov.hariTerlambat > 0 ? "border-rose-200 bg-rose-50/40" : "border-slate-200 bg-slate-50/60"} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-slate-900 truncate">${this.esc(l.bookJudul)}</div>
                      <div class="text-[11px] text-slate-600 mt-0.5">
                        <strong>${this.esc(l.memberNama)}</strong> (${this.esc(l.memberTipe)} • ${this.esc(l.memberInfo)})
                      </div>
                      <div class="text-[10px] font-mono-num text-slate-500 mt-0.5">
                        Pinjam: ${l.tglPinjam} • Jatuh Tempo: <strong>${l.tglJatuhTempo}</strong>
                        ${ov.hariTerlambat > 0 ? `<span class="ml-1.5 text-rose-600 font-bold">• Terlambat ${ov.hariTerlambat} hari (${this.rupiah(ov.denda)})</span>` : ""}
                      </div>
                    </div>
                    <button onclick="PerpusApp.handleReturnBook('${l.id}')" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 self-start sm:self-center">
                      Kembalikan
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- Koleksi Terbaru -->
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold text-slate-900">Koleksi Terbaru</h3>
              <button onclick="PerpusApp.navigate('katalog')" class="text-xs font-bold text-indigo-600 hover:underline">Lihat OPAC →</button>
            </div>
            <div class="space-y-2.5">
              ${recentBooks.map((b) => `
                <div class="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200/80 hover:bg-slate-50 transition">
                  <div class="w-10 h-12 rounded-lg bg-gradient-to-br ${this.esc(b.coverColor || "from-indigo-600 to-blue-600")} text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <i data-lucide="book" class="w-4 h-4"></i>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-bold text-slate-900 truncate">${this.esc(b.judul)}</div>
                    <div class="text-[10px] text-slate-500 truncate">${this.esc(b.kategori)} • Stok ${b.stokTersedia}/${b.stokTotal}</div>
                  </div>
                  ${b.pdfUrl ? `
                    <a href="${this.esc(b.pdfUrl)}" target="_blank" title="Baca PDF Online" class="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 shrink-0">
                      <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                    </a>
                  ` : ""}
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // 2. OPAC & KATALOG BUKU
  // ==========================================================================
  renderKatalog() {
    const q = this.searchQuery.trim().toLowerCase();
    const books = window.PerpusStore.state.books.filter((b) => {
      const matchQ = !q || [b.judul, b.penulis, b.isbn, b.kode, b.kategori, b.rak].some((v) => String(v || "").toLowerCase().includes(q));
      const matchKat = this.filterKategori === "all" || b.kategori === this.filterKategori;
      const matchFmt = this.filterFormat === "all"
        || (this.filterFormat === "pdf" && Boolean(b.pdfUrl))
        || (this.filterFormat === "fisik" && b.format !== "E-Book PDF");
      return matchQ && matchKat && matchFmt;
    });

    return `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">OPAC &amp; Katalog Perpustakaan</h2>
            <p class="text-xs text-slate-500">Cari buku fisik maupun E-Book PDF SMK berdasarkan judul, pengarang, ISBN, atau kategori kejuruan.</p>
          </div>
          <button onclick="PerpusApp.navigate('tambah', { tambahTab: 'sibi' })" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold self-start">
            <i data-lucide="plus-circle" class="w-4 h-4"></i> Tambah / Impor Buku
          </button>
        </div>

        <!-- Bar Pencarian & Filter -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-3">
          <div class="md:col-span-6 relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
            <input type="text" value="${this.esc(this.searchQuery)}" oninput="PerpusApp.searchQuery = this.value; PerpusApp.render();" placeholder="Cari judul buku, pengarang, ISBN, atau kode rak..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">
          </div>
          <div class="md:col-span-3">
            <select onchange="PerpusApp.filterKategori = this.value; PerpusApp.render();" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
              <option value="all">Semua Kategori</option>
              ${window.PERPUS_SEED.kategoriList.map((k) => `<option value="${this.esc(k)}" ${this.filterKategori === k ? "selected" : ""}>${this.esc(k)}</option>`).join("")}
            </select>
          </div>
          <div class="md:col-span-3">
            <select onchange="PerpusApp.filterFormat = this.value; PerpusApp.render();" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
              <option value="all" ${this.filterFormat === "all" ? "selected" : ""}>Semua Format</option>
              <option value="pdf" ${this.filterFormat === "pdf" ? "selected" : ""}>Ada E-Book PDF Online</option>
              <option value="fisik" ${this.filterFormat === "fisik" ? "selected" : ""}>Buku Fisik (Cetak)</option>
            </select>
          </div>
        </div>

        <!-- Grid Buku -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          ${books.length === 0 ? `
            <div class="md:col-span-2 xl:col-span-3 bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-xs text-slate-400">
              Tidak ada buku yang cocok dengan pencarian Anda.
            </div>
          ` : books.map((b) => `
            <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col">
              <div class="p-4 bg-gradient-to-r ${this.esc(b.coverColor || "from-indigo-600 to-blue-600")} text-white flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-[10px] font-mono-num font-bold opacity-85">${this.esc(b.kode || "-")} • ${this.esc(b.tahun || "-")}</div>
                  <h3 class="text-sm font-extrabold leading-snug mt-0.5 line-clamp-2">${this.esc(b.judul)}</h3>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-white/20 backdrop-blur-xs shrink-0">${this.esc(b.format || "Fisik")}</span>
              </div>
              <div class="p-4 flex-1 flex flex-col space-y-3">
                <div class="text-xs text-slate-600 space-y-1">
                  <div class="flex items-center gap-1.5"><i data-lucide="user" class="w-3.5 h-3.5 text-slate-400"></i> <span class="truncate">${this.esc(b.penulis)}</span></div>
                  <div class="flex items-center gap-1.5"><i data-lucide="building-2" class="w-3.5 h-3.5 text-slate-400"></i> <span class="truncate">${this.esc(b.penerbit)}</span></div>
                  <div class="flex items-center gap-1.5"><i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i> <span class="truncate">${this.esc(b.rak || "-")}</span></div>
                </div>
                <p class="text-[11px] text-slate-500 leading-relaxed flex-1">${this.esc(b.deskripsi || "")}</p>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span class="text-[11px] font-bold ${b.stokTersedia > 0 ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-rose-700 bg-rose-50 border-rose-200"} px-2.5 py-1 rounded-lg border font-mono-num">
                    Stok: ${b.stokTersedia}/${b.stokTotal}
                  </span>
                  <div class="flex items-center gap-1.5">
                    ${b.pdfUrl ? `
                      <button onclick="PerpusApp.openPdfReader('${b.id}')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold">
                        <i data-lucide="file-text" class="w-3 h-3"></i> Baca PDF
                      </button>
                    ` : ""}
                    <button onclick="PerpusApp.navigate('sirkulasi', { bookId: '${b.id}' })" ${b.stokTersedia <= 0 ? "disabled" : ""} class="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-[11px] font-bold">
                      Pinjam
                    </button>
                    <button onclick="PerpusApp.navigate('tambah', { tambahTab: 'manual', editBookId: '${b.id}' })" title="Edit Buku" class="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100">
                      <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
                    </button>
                    <button onclick="PerpusApp.handleDeleteBook('${b.id}')" title="Hapus Buku" class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  },

  handleDeleteBook(id) {
    if (!confirm("Yakin ingin menghapus buku ini dari katalog?")) return;
    try {
      window.PerpusStore.deleteBook(id);
      this.toast("Buku berhasil dihapus.", "warning");
      this.render();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  // ==========================================================================
  // 3. SIRKULASI PEMINJAMAN & PENGEMBALIAN
  // ==========================================================================
  renderSirkulasi() {
    const booksAvail = window.PerpusStore.state.books.filter((b) => (Number(b.stokTersedia) || 0) > 0);
    const members = window.PerpusStore.state.members;
    const loans = window.PerpusStore.state.loans.filter((l) =>
      this.sirkulasiTab === "aktif" ? l.status === "dipinjam" : l.status === "dikembalikan"
    );

    return `
      <div class="space-y-6">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Sirkulasi Peminjaman &amp; Pengembalian</h2>
          <p class="text-xs text-slate-500">Pilih anggota (Siswa/Guru tersinkron) dan buku yang dipinjam. Stok dan denda keterlambatan dihitung otomatis.</p>
        </div>

        <!-- SCAN QR KARTU PELAJAR SISWA (KAMERA / USB SCANNER) -->
        <div class="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-sm">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="space-y-1">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-amber-300 text-[10px] font-bold uppercase">
                <i data-lucide="qr-code" class="w-3 h-3"></i> Sirkulasi Cepat QR Kartu Pelajar
              </div>
              <h3 class="text-sm font-extrabold">Scan QR Code Siswa untuk Catat Peminjaman Buku</h3>
              <p class="text-[11px] text-slate-300">Gunakan Kamera HP/Webcam atau USB Scanner pada Kartu Pelajar (<span class="font-mono-num text-amber-200">SMKM-NIS</span>). Anggota peminjam otomatis terpilih.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="PerpusApp.toggleQrScanner()" id="perpusBtnQrCam" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer">
                <i data-lucide="camera" class="w-4 h-4"></i> <span>${this.qrScanning ? "Matikan Kamera QR" : "Scan Kamera Live"}</span>
              </button>
              <label class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold cursor-pointer" title="Cocok untuk HP jika kamera live diblokir (HTTP/file lokal)">
                <i data-lucide="image-plus" class="w-4 h-4"></i> <span>Foto / Scan QR (HP)</span>
                <input type="file" accept="image/*" capture="environment" class="hidden" onchange="PerpusApp.scanQrFromFile(this)">
              </label>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div class="lg:col-span-7 flex flex-col sm:flex-row gap-2">
              <input id="perpusQrInput" type="text" autocomplete="off" placeholder="Arahkan USB Scanner atau ketik QR/NIS (cth: SMKM-1000 atau 1000) lalu Enter..." onkeydown="if(event.key==='Enter'){event.preventDefault();PerpusApp.lookupMemberByQr(this.value);}" class="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-xs font-mono-num outline-none focus:border-amber-300">
              <button type="button" onclick="PerpusApp.lookupMemberByQr(document.getElementById('perpusQrInput').value)" class="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0">
                Cari QR / NIS
              </button>
            </div>
            <div class="lg:col-span-5">
              ${this.scannedMember ? `
                <div class="px-3.5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div class="font-extrabold text-emerald-200">✓ ${this.esc(this.scannedMember.nama)}</div>
                    <div class="text-[11px] text-slate-200 font-mono-num">QR: SMKM-${this.esc(this.scannedMember.kode)} &bull; ${this.esc(this.scannedMember.info)}</div>
                  </div>
                  <button type="button" onclick="PerpusApp.scannedMember=null;PerpusApp.preselectedMemberId='';PerpusApp.render();" class="text-slate-300 hover:text-white text-xs font-bold px-2">✕</button>
                </div>
              ` : `
                <div class="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300">
                  Belum ada kartu di-scan. Scan QR kartu pelajar untuk memilih peminjam otomatis.
                </div>
              `}
            </div>
          </div>

          <div id="perpusQrReaderWrap" class="${this.qrScanning ? "" : "hidden"} mt-4 max-w-sm rounded-2xl overflow-hidden border border-white/20 bg-black">
            <div id="perpusQrReader" class="w-full min-h-[220px]"></div>
          </div>
        </div>

        <!-- Form Transaksi Peminjaman Baru -->
        <div class="bg-white rounded-2xl border border-emerald-200/90 p-5 shadow-2xs">
          <h3 class="text-sm font-extrabold text-slate-900 mb-3.5 flex items-center gap-2">
            <i data-lucide="book-up" class="w-4 h-4 text-emerald-600"></i> Transaksi Peminjaman Baru
          </h3>
          <form onsubmit="PerpusApp.handleBorrowSubmit(event)" class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div class="md:col-span-4">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Anggota Peminjam (Siswa / Guru) *</label>
              <select id="perpusBorrowMemberSelect" name="memberId" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
                <option value="">-- Pilih Anggota (${members.length}) --</option>
                ${members.map((m) => `<option value="${this.esc(m.id)}" ${this.preselectedMemberId === m.id ? "selected" : ""}>[${m.tipe}] ${this.esc(m.nama)} — ${this.esc(m.info)} (${this.esc(m.kode)})</option>`).join("")}
              </select>
            </div>
            <div class="md:col-span-4">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Buku yang Dipinjam *</label>
              <select name="bookId" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
                <option value="">-- Pilih Buku Tersedia --</option>
                ${booksAvail.map((b) => `<option value="${this.esc(b.id)}" ${this.preselectedBookId === b.id ? "selected" : ""}>[${b.kode}] ${this.esc(b.judul)} (Stok ${b.stokTersedia})</option>`).join("")}
              </select>
            </div>
            <div class="md:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Durasi (Hari)</label>
              <input type="number" name="lamaHari" min="1" max="60" value="${window.PerpusStore.state.settings.lamaPinjamSiswa}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
            </div>
            <div class="md:col-span-2">
              <button type="submit" class="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
                Catat Pinjam
              </button>
            </div>
          </form>
        </div>

        <!-- Tabel Sirkulasi -->
        <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
          <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
            <div class="inline-flex bg-slate-100 p-1 rounded-xl">
              <button onclick="PerpusApp.sirkulasiTab='aktif'; PerpusApp.render();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${this.sirkulasiTab === "aktif" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">Sedang Dipinjam</button>
              <button onclick="PerpusApp.sirkulasiTab='riwayat'; PerpusApp.render();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${this.sirkulasiTab === "riwayat" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">Riwayat Pengembalian</button>
            </div>
            <button onclick="window.PerpusStore.exportLoansCsv()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700">
              <i data-lucide="download" class="w-3.5 h-3.5"></i> Export CSV
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">Peminjam</th>
                  <th class="px-4 py-3">Judul Buku</th>
                  <th class="px-4 py-3">Tgl Pinjam / Tempo</th>
                  <th class="px-4 py-3">Status &amp; Denda</th>
                  <th class="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${loans.length === 0 ? `
                  <tr><td colspan="5" class="px-4 py-8 text-center text-slate-400">Belum ada data sirkulasi pada tab ini.</td></tr>
                ` : loans.map((l) => {
                  const ov = window.PerpusStore.calculateOverdue(l);
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="px-4 py-3">
                        <div class="font-bold text-slate-900">${this.esc(l.memberNama)}</div>
                        <div class="text-[11px] text-slate-500">${this.esc(l.memberTipe)} • ${this.esc(l.memberInfo)}</div>
                      </td>
                      <td class="px-4 py-3 font-semibold text-slate-800">${this.esc(l.bookJudul)}</td>
                      <td class="px-4 py-3 font-mono-num text-[11px] text-slate-600">
                        <div>Pinjam: ${l.tglPinjam}</div>
                        <div>Tempo: <strong>${l.tglJatuhTempo}</strong></div>
                        ${l.tglKembali ? `<div class="text-emerald-600">Kembali: ${l.tglKembali}</div>` : ""}
                      </td>
                      <td class="px-4 py-3">
                        ${l.status === "dikembalikan" ? `
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Dikembalikan</span>
                          ${l.denda > 0 ? `<div class="text-[11px] text-slate-600 mt-1">Denda: ${this.rupiah(l.denda)}</div>` : ""}
                        ` : ov.hariTerlambat > 0 ? `
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Terlambat ${ov.hariTerlambat} hari</span>
                          <div class="text-[11px] font-bold text-rose-600 mt-1">${this.rupiah(ov.denda)}</div>
                        ` : `
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Dipinjam</span>
                        `}
                      </td>
                      <td class="px-4 py-3 text-right">
                        ${l.status === "dipinjam" ? `
                          <div class="inline-flex gap-1.5">
                            <button onclick="PerpusApp.handleExtendLoan('${l.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">+7 Hari</button>
                            <button onclick="PerpusApp.handleReturnBook('${l.id}')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">Kembalikan</button>
                          </div>
                        ` : `<span class="text-[11px] text-slate-400">Selesai</span>`}
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  handleBorrowSubmit(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    try {
      const loan = window.PerpusStore.borrowBook({
        memberId: fd.get("memberId"),
        bookId: fd.get("bookId"),
        lamaHari: fd.get("lamaHari")
      });
      this.preselectedBookId = "";
      this.toast(`Peminjaman "${loan.bookJudul}" oleh ${loan.memberNama} berhasil dicatat!`, "success");
      this.render();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  handleReturnBook(loanId) {
    const loan = window.PerpusStore.returnBook(loanId);
    if (loan) {
      this.toast(`Buku "${loan.bookJudul}" telah dikembalikan.${loan.denda > 0 ? " Denda: " + this.rupiah(loan.denda) : ""}`, "success");
      this.render();
    }
  },

  handleExtendLoan(loanId) {
    const loan = window.PerpusStore.extendLoan(loanId, 7);
    if (loan) {
      this.toast(`Jatuh tempo diperpanjang sampai ${loan.tglJatuhTempo}.`, "info");
      this.render();
    }
  },

  // ==========================================================================
  // 4. TAMBAH BUKU & IMPOR PDF GRATIS SMK (SIBI + OPEN LIBRARY + MANUAL)
  // ==========================================================================
  renderTambahBuku() {
    const editBook = this.editingBookId ? window.PerpusStore.getBookById(this.editingBookId) : null;
    const sibiList = window.PERPUS_SEED.freeSmkPdfCatalog;

    return `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">Tambah Koleksi &amp; Impor Buku PDF Gratis SMK</h2>
            <p class="text-xs text-slate-500">Impor langsung buku teks resmi SMK dari SIBI Kemendikbudristek, cari buku gratis online, atau input manual.</p>
          </div>
          <div class="flex flex-wrap gap-2 self-start">
            <label class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer">
              <i data-lucide="folder-open" class="w-3.5 h-3.5"></i> Baca File PDF Lokal
              <input type="file" accept=".pdf" class="hidden" onchange="PerpusApp.openLocalPdfPreview(this)">
            </label>
            <a href="https://buku.kemendikdasmen.go.id/" target="_blank" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold">
              <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Portal Resmi SIBI Kemendikdasmen
            </a>
          </div>
        </div>

        <!-- Tabs -->
        <div class="inline-flex flex-wrap bg-slate-200/70 p-1 rounded-xl gap-1">
          <button onclick="PerpusApp.tambahTab='gratis'; PerpusApp.editingBookId=null; PerpusApp.render();" class="px-3.5 py-2 rounded-lg text-xs font-bold ${this.tambahTab === "gratis" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">
            🌟 Portal E-Book 100% Gratis (Alternatif SIBI)
          </button>
          <button onclick="PerpusApp.tambahTab='sibi'; PerpusApp.editingBookId=null; PerpusApp.render();" class="px-3.5 py-2 rounded-lg text-xs font-bold ${this.tambahTab === "sibi" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">
            📚 Katalog PDF Resmi SMK (1-Klik)
          </button>
          <button onclick="PerpusApp.tambahTab='online'; PerpusApp.editingBookId=null; PerpusApp.render();" class="px-3.5 py-2 rounded-lg text-xs font-bold ${this.tambahTab === "online" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">
            🌐 Cari E-Book Online (Archive.org &amp; Open Library)
          </button>
          <button onclick="PerpusApp.tambahTab='manual'; PerpusApp.render();" class="px-3.5 py-2 rounded-lg text-xs font-bold ${this.tambahTab === "manual" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">
            ✏️ Input / Edit Buku Manual
          </button>
        </div>

        ${this.tambahTab === "gratis" ? this.renderFreeLibraryDirectory() : this.tambahTab === "sibi" ? `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${sibiList.map((item, idx) => {
              const already = window.PerpusStore.state.books.some((b) => b.judul.toLowerCase() === item.judul.toLowerCase());
              return `
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-3">
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">${this.esc(item.kategori)}</span>
                      <span class="text-[10px] font-mono-num text-slate-400">PDF Resmi Gratis • ${item.tahun}</span>
                    </div>
                    <h3 class="text-sm font-extrabold text-slate-900">${this.esc(item.judul)}</h3>
                    <p class="text-[11px] text-slate-500">${this.esc(item.penulis)} — ${this.esc(item.penerbit)}</p>
                    <p class="text-xs text-slate-600 leading-relaxed">${this.esc(item.deskripsi)}</p>
                  </div>
                  <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a href="${this.esc(item.pdfUrl)}" target="_blank" class="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1">
                      <i data-lucide="file-text" class="w-3.5 h-3.5"></i> Lihat PDF SIBI
                    </a>
                    ${already ? `
                      <span class="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">✓ Sudah di Koleksi</span>
                    ` : `
                      <button onclick="PerpusApp.importSibiBook(${idx})" class="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                        + Impor ke Perpustakaan
                      </button>
                    `}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : this.tambahTab === "online" ? `
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="inline-flex bg-slate-100 p-1 rounded-xl">
                <button type="button" onclick="PerpusApp.onlineSource='archive'; PerpusApp.render();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${this.onlineSource === "archive" ? "bg-slate-900 text-white" : "text-slate-600"}">Internet Archive (Baca Langsung)</button>
                <button type="button" onclick="PerpusApp.onlineSource='openlibrary'; PerpusApp.render();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${this.onlineSource === "openlibrary" ? "bg-slate-900 text-white" : "text-slate-600"}">Open Library (Metadata)</button>
              </div>
              <div class="flex flex-wrap gap-1.5 text-[11px]">
                ${["desain grafis", "informatika", "kuliner", "perhotelan", "matematika smk"].map((kw) => `
                  <button type="button" onclick="PerpusApp.quickOnlineSearch('${kw}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">${kw}</button>
                `).join("")}
              </div>
            </div>
            <form onsubmit="PerpusApp.handleOnlineSearch(event)" class="flex flex-col sm:flex-row gap-2.5">
              <input id="onlineSearchInput" type="text" name="query" required placeholder="Cari e-book gratis (contoh: desain grafis, informatika, culinary, hospitality, matematika)..." class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium">
              <button type="submit" ${this.onlineLoading ? "disabled" : ""} class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                ${this.onlineLoading ? "Mencari..." : "Cari Buku Online"}
              </button>
            </form>
            ${this.onlineError ? `<div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">${this.esc(this.onlineError)}</div>` : ""}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              ${this.onlineResults.map((r, i) => `
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                  <div>
                    <div class="text-xs font-extrabold text-slate-900">${this.esc(r.judul)}</div>
                    <div class="text-[11px] text-slate-600 mt-0.5">${this.esc(r.penulis)} • ${this.esc(r.tahun)}</div>
                    <div class="text-[10px] font-mono-num text-slate-400 mt-0.5">${this.esc(r.sumber || "Online")} • ID: ${this.esc(r.isbn)}</div>
                  </div>
                  <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <a href="${this.esc(r.detailUrl || r.pdfUrl)}" target="_blank" class="text-[11px] font-bold text-indigo-600 hover:underline">Buka / Unduh PDF →</a>
                    <button onclick="PerpusApp.importOnlineBook(${i})" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">
                      + Tambah ke Katalog
                    </button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : `
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs max-w-3xl">
            <h3 class="text-sm font-extrabold text-slate-900 mb-4">${editBook ? `Edit Buku: ${this.esc(editBook.judul)}` : "Input Koleksi Buku Baru (Fisik / E-Book PDF)"}</h3>
            <form onsubmit="PerpusApp.handleSaveManualBook(event)" class="space-y-4">
              <input type="hidden" name="id" value="${editBook ? this.esc(editBook.id) : ""}">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Kode DDC / Klasifikasi *</label>
                  <input type="text" name="kode" required value="${this.esc(editBook?.kode || "")}" placeholder="Contoh: 741.6/DKV/X" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">ISBN</label>
                  <input type="text" name="isbn" value="${this.esc(editBook?.isbn || "")}" placeholder="978-623-..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Tahun Terbit</label>
                  <input type="text" name="tahun" value="${this.esc(editBook?.tahun || "2025")}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Judul Buku *</label>
                <input type="text" name="judul" required value="${this.esc(editBook?.judul || "")}" placeholder="Judul lengkap buku..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Penulis / Pengarang *</label>
                  <input type="text" name="penulis" required value="${this.esc(editBook?.penulis || "")}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Penerbit</label>
                  <input type="text" name="penerbit" value="${this.esc(editBook?.penerbit || "")}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div class="sm:col-span-2">
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Kategori</label>
                  <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                    ${window.PERPUS_SEED.kategoriList.map((k) => `<option value="${this.esc(k)}" ${editBook?.kategori === k ? "selected" : ""}>${this.esc(k)}</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Format</label>
                  <select name="format" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                    <option value="Fisik" ${editBook?.format === "Fisik" ? "selected" : ""}>Fisik</option>
                    <option value="E-Book PDF" ${editBook?.format === "E-Book PDF" ? "selected" : ""}>E-Book PDF</option>
                    <option value="Keduanya" ${editBook?.format === "Keduanya" ? "selected" : ""}>Keduanya</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Jumlah Eksemplar</label>
                  <input type="number" name="stokTotal" min="1" value="${editBook?.stokTotal ?? 5}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Lokasi Rak</label>
                  <input type="text" name="rak" value="${this.esc(editBook?.rak || "Rak A1")}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Link PDF (Google Drive / URL .pdf / ./ebooks/file.pdf)</label>
                  <input type="text" name="pdfUrl" value="${this.esc(editBook?.pdfUrl || "")}" placeholder="https://drive.google.com/file/d/.../view atau ./ebooks/dkv.pdf" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Deskripsi Singkat</label>
                <textarea name="deskripsi" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">${this.esc(editBook?.deskripsi || "")}</textarea>
              </div>
              <div class="flex justify-end gap-2">
                ${editBook ? `<button type="button" onclick="PerpusApp.editingBookId=null; PerpusApp.render();" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Batal</button>` : ""}
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Simpan ke Katalog</button>
              </div>
            </form>
          </div>
        `}
      </div>
    `;
  },

  importSibiBook(idx) {
    const item = window.PERPUS_SEED.freeSmkPdfCatalog[idx];
    if (!item) return;
    window.PerpusStore.saveBook({
      id: "BK-" + Date.now(),
      kode: item.kode,
      isbn: item.isbn,
      judul: item.judul,
      penulis: item.penulis,
      penerbit: item.penerbit,
      tahun: item.tahun,
      kategori: item.kategori,
      rak: "Rak Digital — SIBI SMK",
      format: "E-Book PDF",
      stokTotal: 99,
      stokTersedia: 99,
      pdfUrl: item.pdfUrl,
      coverColor: item.coverColor,
      deskripsi: item.deskripsi
    });
    this.toast(`"${item.judul}" berhasil diimpor ke katalog perpustakaan!`, "success");
    this.render();
  },

  quickOnlineSearch(kw) {
    this.runOnlineSearch(kw);
  },

  async handleOnlineSearch(event) {
    event.preventDefault();
    const q = new FormData(event.target).get("query");
    await this.runOnlineSearch(q);
  },

  async runOnlineSearch(q) {
    this.onlineLoading = true;
    this.onlineError = "";
    this.render();
    try {
      this.onlineResults = this.onlineSource === "archive"
        ? await window.PerpusStore.searchInternetArchive(q)
        : await window.PerpusStore.searchOpenLibrary(q);
      if (this.onlineResults.length === 0) this.onlineError = "Tidak ditemukan buku yang cocok. Coba kata kunci bahasa Inggris atau istilah lebih umum.";
    } catch (err) {
      this.onlineError = err.message;
    } finally {
      this.onlineLoading = false;
      this.render();
    }
  },

  importOnlineBook(idx) {
    const r = this.onlineResults[idx];
    if (!r) return;
    window.PerpusStore.saveBook({
      id: "BK-" + Date.now(),
      kode: "OL/" + String(Date.now()).slice(-4),
      isbn: r.isbn,
      judul: r.judul,
      penulis: r.penulis,
      penerbit: r.penerbit,
      tahun: r.tahun,
      kategori: "Umum SMK",
      rak: "Rak Digital — Online",
      format: "E-Book PDF",
      stokTotal: 50,
      stokTersedia: 50,
      pdfUrl: r.pdfUrl,
      coverColor: "from-sky-600 to-indigo-600",
      deskripsi: "Diimpor dari katalog buku gratis Open Library."
    });
    this.toast(`"${r.judul}" ditambahkan ke katalog!`, "success");
    this.render();
  },

  handleSaveManualBook(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const id = String(fd.get("id") || "").trim();
    const existing = id ? window.PerpusStore.getBookById(id) : null;
    const stokTotal = Math.max(1, Number(fd.get("stokTotal")) || 1);
    const diff = existing ? stokTotal - (Number(existing.stokTotal) || 0) : 0;
    const stokTersedia = existing ? Math.max(0, (Number(existing.stokTersedia) || 0) + diff) : stokTotal;

    window.PerpusStore.saveBook({
      id: existing ? existing.id : "BK-" + Date.now(),
      kode: String(fd.get("kode") || "").trim(),
      isbn: String(fd.get("isbn") || "-").trim(),
      judul: String(fd.get("judul") || "").trim(),
      penulis: String(fd.get("penulis") || "").trim(),
      penerbit: String(fd.get("penerbit") || "-").trim(),
      tahun: String(fd.get("tahun") || "-").trim(),
      kategori: String(fd.get("kategori") || "Umum SMK"),
      rak: String(fd.get("rak") || "Rak A1").trim(),
      format: String(fd.get("format") || "Fisik"),
      stokTotal,
      stokTersedia,
      pdfUrl: String(fd.get("pdfUrl") || "").trim(),
      coverColor: existing?.coverColor || "from-indigo-600 to-blue-600",
      deskripsi: String(fd.get("deskripsi") || "").trim()
    });
    this.editingBookId = null;
    this.toast("Data buku berhasil disimpan ke katalog!", "success");
    this.navigate("katalog");
  },

  // ==========================================================================
  // 5. KEANGGOTAAN (SINKRON DATABASE SISWA & GURU SKeMSA)
  // ==========================================================================
  renderAnggota() {
    const q = this.memberSearch.trim().toLowerCase();
    const members = window.PerpusStore.state.members.filter((m) => {
      const matchTipe = this.memberFilter === "all" || m.tipe === this.memberFilter;
      const matchQ = !q || m.nama.toLowerCase().includes(q) || m.kode.toLowerCase().includes(q) || m.info.toLowerCase().includes(q);
      return matchTipe && matchQ;
    });
    const cardMember = this.cardMemberId ? window.PerpusStore.state.members.find((m) => m.id === this.cardMemberId) : null;

    return `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">Keanggotaan Perpustakaan (Siswa &amp; Guru)</h2>
            <p class="text-xs text-slate-500">Tersinkron otomatis dari SIM Kesiswaan &amp; Buku Guru SKeMSA. Sinkron terakhir: ${this.esc(window.PerpusStore.state.lastMemberSync || "-")}</p>
          </div>
          <button onclick="PerpusApp.handleSyncMembers()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold self-start">
            <i data-lucide="refresh-cw" class="w-4 h-4"></i> Sinkronkan Siswa &amp; Guru
          </button>
        </div>

        <!-- Tambah Anggota Manual -->
        <form onsubmit="PerpusApp.handleAddManualMember(event)" class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div class="sm:col-span-2">
            <label class="block text-[11px] font-bold text-slate-600 mb-1">NIS / NIP</label>
            <input type="text" name="kode" placeholder="Opsional" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
          </div>
          <div class="sm:col-span-4">
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Anggota Baru *</label>
            <input type="text" name="nama" required placeholder="Tambah anggota manual..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
            <select name="tipe" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              <option value="Siswa">Siswa</option>
              <option value="Guru">Guru</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Kelas / Mapel</label>
            <input type="text" name="info" placeholder="XA / Mapel" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
          </div>
          <div class="sm:col-span-2">
            <button type="submit" class="w-full px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">+ Tambah</button>
          </div>
        </form>

        <!-- Filter & Daftar Anggota -->
        <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
          <div class="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="inline-flex bg-slate-100 p-1 rounded-xl self-start">
              ${["all", "Siswa", "Guru"].map((t) => `
                <button onclick="PerpusApp.memberFilter='${t}'; PerpusApp.render();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${this.memberFilter === t ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">
                  ${t === "all" ? "Semua Anggota" : t}
                </button>
              `).join("")}
            </div>
            <input type="text" value="${this.esc(this.memberSearch)}" oninput="PerpusApp.memberSearch=this.value; PerpusApp.render();" placeholder="Cari nama / NIS / kelas..." class="px-3 py-1.5 rounded-xl border border-slate-300 text-xs w-full sm:w-64">
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">Kode / NIS</th>
                  <th class="px-4 py-3">Nama Lengkap</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-4 py-3">Kelas / Mapel</th>
                  <th class="px-4 py-3">Sumber Data</th>
                  <th class="px-4 py-3 text-right">Kartu</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${members.map((m) => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-4 py-3 font-mono-num font-bold text-slate-600">${this.esc(m.kode)}</td>
                    <td class="px-4 py-3 font-bold text-slate-900">${this.esc(m.nama)}</td>
                    <td class="px-4 py-3">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${m.tipe === "Guru" ? "bg-sky-50 text-sky-700 border border-sky-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}">${m.tipe}</span>
                    </td>
                    <td class="px-4 py-3 text-slate-600">${this.esc(m.info)}</td>
                    <td class="px-4 py-3 text-[11px] text-slate-400">${this.esc(m.sumber)}</td>
                    <td class="px-4 py-3 text-right">
                      <button onclick="PerpusApp.cardMemberId='${m.id}'; PerpusApp.render();" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold">
                        Kartu Anggota
                      </button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        ${cardMember ? this.renderMemberCardModal(cardMember) : ""}
      </div>
    `;
  },

  renderMemberCardModal(m) {
    return `
      <div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-slate-200 space-y-4">
          <div class="flex items-center justify-between no-print">
            <h3 class="text-sm font-extrabold text-slate-900">Kartu Anggota Perpustakaan</h3>
            <button onclick="PerpusApp.cardMemberId=null; PerpusApp.render();" class="p-1 text-slate-400 hover:text-slate-700"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="print-card rounded-2xl overflow-hidden border border-slate-300 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 space-y-4">
            <div class="flex items-center justify-between border-b border-white/15 pb-3">
              <div>
                <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">Kartu Anggota Perpustakaan</div>
                <div class="text-sm font-extrabold">SMK MUHAMMADIYAH DENPASAR</div>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white/15">${this.esc(m.tipe)}</span>
            </div>
            <div class="space-y-1">
              <div class="text-lg font-extrabold tracking-tight">${this.esc(m.nama)}</div>
              <div class="text-xs font-mono-num text-indigo-200">ID / NIS: ${this.esc(m.kode)}</div>
              <div class="text-xs text-slate-300">Kelas / Unit: ${this.esc(m.info)}</div>
            </div>
            <div class="pt-2 border-t border-white/15 flex items-center justify-between text-[10px] text-slate-400">
              <span>Jl. Batanta No. 80, Denpasar</span>
              <span class="font-mono-num">SKeMSA Library</span>
            </div>
          </div>
          <div class="flex justify-end gap-2 no-print">
            <button onclick="PerpusApp.cardMemberId=null; PerpusApp.render();" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Tutup</button>
            <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">Cetak Kartu</button>
          </div>
        </div>
      </div>
    `;
  },

  handleSyncMembers() {
    const res = window.PerpusStore.syncMembersFromSkemsa(false);
    this.toast(`Sinkronisasi selesai: ${res.siswaCount} Siswa & ${res.guruCount} Guru aktif!`, "success");
    this.render();
  },

  handleAddManualMember(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    try {
      const m = window.PerpusStore.addManualMember({
        kode: fd.get("kode"),
        nama: fd.get("nama"),
        tipe: fd.get("tipe"),
        info: fd.get("info")
      });
      event.target.reset();
      this.toast(`Anggota "${m.nama}" berhasil ditambahkan!`, "success");
      this.render();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  // ==========================================================================
  // 6. PENGATURAN & LAPORAN
  // ==========================================================================
  renderPengaturan() {
    const s = window.PerpusStore.state.settings;
    return `
      <div class="space-y-6 max-w-3xl">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Pengaturan Aturan &amp; Laporan Perpustakaan</h2>
          <p class="text-xs text-slate-500">Sesuaikan aturan peminjaman, denda keterlambatan, dan ekspor laporan katalog/sirkulasi.</p>
        </div>

        <form onsubmit="PerpusApp.handleSaveSettings(event)" class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Lama Pinjam Siswa (Hari)</label>
              <input type="number" name="lamaPinjamSiswa" min="1" value="${s.lamaPinjamSiswa}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Lama Pinjam Guru (Hari)</label>
              <input type="number" name="lamaPinjamGuru" min="1" value="${s.lamaPinjamGuru}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Maks. Buku Dipinjam Siswa</label>
              <input type="number" name="maksPinjamSiswa" min="1" value="${s.maksPinjamSiswa}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Denda Keterlambatan (Rp / Hari)</label>
              <input type="number" name="dendaPerHari" min="0" step="100" value="${s.dendaPerHari}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Simpan Aturan</button>
          </div>
        </form>

        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900">Ekspor Laporan &amp; Backup Data</h3>
          <div class="flex flex-wrap gap-2.5">
            <button onclick="window.PerpusStore.exportCatalogCsv()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Export CSV Katalog Buku</button>
            <button onclick="window.PerpusStore.exportLoansCsv()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">Export CSV Sirkulasi</button>
            <button onclick="window.PerpusStore.exportBackupJson()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold">Backup JSON Perpustakaan</button>
          </div>
        </div>
      </div>
    `;
  },

  handleSaveSettings(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    window.PerpusStore.state.settings = {
      ...window.PerpusStore.state.settings,
      lamaPinjamSiswa: Number(fd.get("lamaPinjamSiswa")) || 7,
      lamaPinjamGuru: Number(fd.get("lamaPinjamGuru")) || 14,
      maksPinjamSiswa: Number(fd.get("maksPinjamSiswa")) || 3,
      dendaPerHari: Math.max(0, Number(fd.get("dendaPerHari")) || 0)
    };
    window.PerpusStore.save();
    this.toast("Pengaturan perpustakaan berhasil disimpan!", "success");
    this.render();
  },

  // ==========================================================================
  // 7. QR SCANNER SIRKULASI & DIREKTORI PERPUSTAKAAN DIGITAL 100% GRATIS
  // ==========================================================================
  qrScanning: false,
  qrScannerInst: null,
  scannedMember: null,
  preselectedMemberId: "",

  lookupMemberByQr(rawCode) {
    const member = window.PerpusStore.findMemberByQrOrCode(rawCode);
    if (!member) {
      this.toast(`QR/NIS "${rawCode}" tidak ditemukan di daftar anggota aktif.`, "error");
      return;
    }
    this.scannedMember = member;
    this.preselectedMemberId = member.id;
    this.stopQrScanner();
    this.toast(`Kartu valid: ${member.nama} (${member.info}) siap meminjam buku!`, "success");
    this.render();
    setTimeout(() => {
      const sel = document.getElementById("perpusBorrowMemberSelect");
      if (sel) sel.value = member.id;
    }, 60);
  },

  toggleQrScanner() {
    if (this.qrScanning) {
      this.stopQrScanner();
      this.render();
      return;
    }
    if (typeof Html5Qrcode === "undefined") {
      this.toast("Library kamera QR belum termuat. Gunakan tombol 'Foto / Scan QR (HP)' atau ketik NIS manual.", "error");
      return;
    }
    this.qrScanning = true;
    this.render();
    setTimeout(async () => {
      try {
        const readerEl = document.getElementById("perpusQrReader");
        if (readerEl) readerEl.innerHTML = "";
        this.qrScannerInst = new Html5Qrcode("perpusQrReader");
        const scanCfg = {
          fps: 12,
          qrbox: (vw, vh) => {
            const s = Math.floor(Math.min(vw, vh) * 0.72);
            const clamped = Math.max(150, Math.min(250, s));
            return { width: clamped, height: clamped };
          },
          aspectRatio: 1.0
        };
        const onOk = (decodedText) => this.lookupMemberByQr(decodedText);
        const onErr = () => {};

        try {
          await this.qrScannerInst.start({ facingMode: "environment" }, scanCfg, onOk, onErr);
        } catch (firstErr) {
          // Fallback: pilih kamera belakang atau kamera pertama yang tersedia
          const cams = await Html5Qrcode.getCameras();
          if (!cams || cams.length === 0) throw firstErr;
          const backCam = cams.find((c) => /back|rear|environment|belakang/i.test(c.label || "")) || cams[0];
          await this.qrScannerInst.start(backCam.id, scanCfg, onOk, onErr);
        }
      } catch (err) {
        this.qrScanning = false;
        const isInsecure = location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1";
        this.toast(
          isInsecure
            ? "Kamera live butuh HTTPS di HP. Gunakan tombol hijau 'Foto / Scan QR (HP)' di sebelah kanan!"
            : "Kamera live tidak dapat dibuka: " + (err?.message || err) + ". Coba tombol 'Foto / Scan QR (HP)'.",
          "error"
        );
        this.render();
      }
    }, 120);
  },

  async scanQrFromFile(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    if (typeof Html5Qrcode === "undefined") {
      this.toast("Library QR belum termuat (butuh koneksi internet saat pertama buka).", "error");
      return;
    }
    try {
      this.stopQrScanner();
      let tmpDiv = document.getElementById("perpusQrFileTmp");
      if (!tmpDiv) {
        tmpDiv = document.createElement("div");
        tmpDiv.id = "perpusQrFileTmp";
        tmpDiv.style.display = "none";
        document.body.appendChild(tmpDiv);
      }
      const scanner = new Html5Qrcode("perpusQrFileTmp");
      const decodedText = await scanner.scanFile(file, false);
      try { scanner.clear(); } catch (_) {}
      inputEl.value = "";
      this.lookupMemberByQr(decodedText);
    } catch (err) {
      inputEl.value = "";
      this.toast("QR Code tidak terbaca pada foto. Pastikan QR jelas, terang, dan tidak terpotong.", "error");
    }
  },

  stopQrScanner() {
    this.qrScanning = false;
    if (this.qrScannerInst) {
      try {
        if (this.qrScannerInst.isScanning) this.qrScannerInst.stop().catch(() => {});
      } catch (_) {}
      this.qrScannerInst = null;
    }
  },

  renderFreeLibraryDirectory() {
    const portals = [
      {
        name: "iPusnas (Perpustakaan Nasional RI)",
        badge: "100% GRATIS • RESMI RI",
        badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
        desc: "Aplikasi perpustakaan digital resmi Perpusnas RI. Puluhan ribu e-book populer, novel, buku kejuruan, bisnis, desain, & literasi gratis tanpa biaya langganan (Android, iOS, Windows).",
        url: "https://ipusnas.id/",
        tip: "Cocok untuk program Gerakan Literasi Sekolah (GLS) seluruh siswa SKeMSA."
      },
      {
        name: "BintangPusnas Edu (Perpusnas RI)",
        badge: "KHUSUS PELAJAR & GURU",
        badgeCls: "bg-indigo-50 text-indigo-700 border-indigo-200",
        desc: "Platform baca digital resmi Perpusnas khusus siswa SD–SMK & guru di Indonesia. Gratis penuh, berisi buku pelajaran, pengayaan vokasi, dan literasi sekolah.",
        url: "https://bintangpusnas.perpusnas.go.id/",
        tip: "Alternatif terbaik pendamping buku teks Kemendikdasmen — 100% gratis."
      },
      {
        name: "e-Resources & Khastara Perpusnas RI",
        badge: "JURNAL & E-BOOK AKADEMIK",
        badgeCls: "bg-sky-50 text-sky-700 border-sky-200",
        desc: "Akses gratis jurnal internasional, ProQuest, Sage, e-book akademik & referensi guru dengan pendaftaran nomor anggota SAKTI online gratis (5 menit).",
        url: "https://e-resources.perpusnas.go.id/",
        tip: "Sangat bagus untuk guru menyusun Modul Ajar, PTK, & materi vokasi."
      },
      {
        name: "Let's Read Asia (The Asia Foundation)",
        badge: "LITERASI & B. INGGRIS GRATIS",
        badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
        desc: "Ribuan buku bacaan bergambar & cerita dwibahasa (Indonesia–Inggris) gratis tanpa login, bisa diunduh PDF/ePub untuk latihan reading Bahasa Inggris Vokasi.",
        url: "https://www.letsreadasia.org/",
        tip: "Bebas biaya & langsung bisa diunduh PDF untuk dibaca offline di lab."
      },
      {
        name: "Open Library & Project Gutenberg",
        badge: "E-BOOK INTERNASIONAL GRATIS",
        badgeCls: "bg-violet-50 text-violet-700 border-violet-200",
        desc: "Jutaan buku berbahasa Inggris (Hospitality, Culinary, Graphic Design, Classic Literature) gratis legal. Juga terhubung langsung di tab 'Cari E-Book Online' aplikasi ini.",
        url: "https://openlibrary.org/",
        tip: "Cocok untuk Prodi Perhotelan, Kuliner, dan DKV."
      },
      {
        name: "SLiMS 9 Bulian (Open-Source Sekolah)",
        badge: "APLIKASI PERPUS LOKAL GRATIS",
        badgeCls: "bg-rose-50 text-rose-700 border-rose-200",
        desc: "Jika sekolah ingin server perpustakaan fisik berskala penuh (barcode buku, OPAC, integrasi kartu pelajar, bebas lisensi selamanya), SLiMS 9 Bulian adalah standar nasional gratis.",
        url: "https://slims.web.id/",
        tip: "100% Open Source (GPLv3) tanpa biaya berlangganan tahunan."
      }
    ];

    return `
      <div class="space-y-4">
        <div class="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-xs text-indigo-900">
          <strong>Catatan Penting Portal Buku Digital:</strong> Untuk portal resmi pemerintah (<strong>SIBI / buku.kemendikdasmen.go.id</strong>), buku versi <em>PDF</em> sebenarnya gratis diunduh, sedangkan versi cetak memang berbayar. Agar literasi siswa lebih maksimal tanpa biaya langganan, gunakan rekomendasi <strong>6 aplikasi &amp; portal 100% gratis</strong> di bawah ini!
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${portals.map((p) => `
            <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-3">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${p.badgeCls}">${p.badge}</span>
                </div>
                <h3 class="text-sm font-extrabold text-slate-900">${p.name}</h3>
                <p class="text-xs text-slate-600 leading-relaxed">${p.desc}</p>
                <div class="text-[11px] font-semibold text-teal-700 bg-teal-50/70 border border-teal-200/70 px-3 py-1.5 rounded-xl">💡 ${p.tip}</div>
              </div>
              <div class="pt-3 border-t border-slate-100 flex justify-end">
                <a href="${p.url}" target="_blank" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                  Buka Portal Gratis &rarr;
                </a>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }
};

window.PerpusApp = PerpusApp;
document.addEventListener("DOMContentLoaded", () => PerpusApp.init());
