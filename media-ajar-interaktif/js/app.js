/**
 * ============================================================================
 * MEDIA AJAR INTERAKTIF & LKPD — APPLICATION ENGINE
 * SMK Muhammadiyah Denpasar (SKeMSA)
 * ============================================================================
 */

const App = {
  route: "dashboard",
  activeMapelFilter: "all", // 'all' | 'informatika' | 'dkv'
  activeBabId: null,
  activeLkpdId: null,
  activeMateriTab: "video", // 'video' | 'konsep' | 'lab' | 'lkpd'
  editingBabId: null,
  gradingSubId: null,
  isGeneratingLkpd: false,
  showTeacherKeysInLkpd: false,

  // State Lab Interaktif
  binaryBits: [0, 0, 0, 0, 1, 0, 1, 0], // Default 10
  colorLab: {
    hue: 221,
    sat: 83,
    light: 53,
    mode: "complementary" // 'complementary' | 'analogous' | 'triadic'
  },

  init() {
    window.MediaStore.init();
    const firstBab = window.MediaStore.state.babList[0];
    this.activeBabId = firstBab ? firstBab.id : null;
    this.applyRoleUI();
    this.navigate("dashboard");
  },

  // --- UTILITIES ---
  esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  toast(msg, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const colors = {
      success: "bg-emerald-600 text-white",
      error: "bg-rose-600 text-white",
      warning: "bg-amber-600 text-white",
      info: "bg-slate-900 text-white"
    };
    const el = document.createElement("div");
    el.className = `${colors[type] || colors.info} px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 transition-all duration-200`;
    el.textContent = msg;
    container.appendChild(el);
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

  getYoutubeEmbedUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) {
        return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
      }
      if (u.hostname.includes("youtube.com")) {
        if (u.pathname.startsWith("/embed/")) return url;
        const v = u.searchParams.get("v");
        if (v) return `https://www.youtube.com/embed/${v}`;
      }
    } catch (_) {}
    return url;
  },

  mapelBadge(mapelId) {
    const m = window.MediaStore.getMapelById(mapelId);
    const label = m ? `${m.nama}${m.tingkat ? " " + m.tingkat : ""}` : String(mapelId || "Mapel");
    const warna = m?.warna || "indigo";
    const styles = {
      indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
      rose: "bg-rose-50 text-rose-700 border-rose-200",
      emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
      amber: "bg-amber-50 text-amber-700 border-amber-200",
      sky: "bg-sky-50 text-sky-700 border-sky-200",
      violet: "bg-violet-50 text-violet-700 border-violet-200",
      teal: "bg-teal-50 text-teal-700 border-teal-200"
    };
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${styles[warna] || styles.indigo}">${this.esc(label)}</span>`;
  },

  mapelGradient(mapelId) {
    const m = window.MediaStore.getMapelById(mapelId);
    const warna = m?.warna || "indigo";
    const grads = {
      indigo: "from-indigo-500 to-blue-600",
      rose: "from-rose-500 to-orange-500",
      emerald: "from-emerald-500 to-teal-600",
      amber: "from-amber-500 to-orange-500",
      sky: "from-sky-500 to-indigo-500",
      violet: "from-violet-500 to-purple-600",
      teal: "from-teal-500 to-emerald-600"
    };
    return grads[warna] || grads.indigo;
  },

  // --- ROLE & PROJECTOR MODE ---
  switchRole(targetRole) {
    if (targetRole === "guru" && window.MediaStore.state.role !== "guru") {
      const pin = prompt("Masukkan PIN Mode Guru (default prototipe: 1234):", "1234");
      if (pin === null) return;
      if (pin.trim() !== (window.MediaStore.state.config.guruPin || "1234")) {
        this.toast("PIN Mode Guru salah!", "error");
        return;
      }
    }
    window.MediaStore.setRole(targetRole);
    this.applyRoleUI();
    if (targetRole === "siswa" && ["kelola", "rekap", "pengaturan"].includes(this.route)) {
      this.navigate("dashboard");
    } else {
      this.renderCurrentView();
    }
    this.toast(targetRole === "guru" ? "Beralih ke Mode Guru (Kontrol Penuh)" : "Beralih ke Mode Siswa (Tampilan Belajar)", "info");
  },

  applyRoleUI() {
    const isGuru = window.MediaStore.state.role === "guru";
    document.querySelectorAll(".guru-only").forEach((el) => {
      el.classList.toggle("hidden", !isGuru);
    });
    const btnGuru = document.getElementById("roleBtnGuru");
    const btnSiswa = document.getElementById("roleBtnSiswa");
    if (btnGuru && btnSiswa) {
      btnGuru.className = isGuru
        ? "px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900 text-white shadow-xs transition"
        : "px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-slate-200/70 transition";
      btnSiswa.className = !isGuru
        ? "px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white shadow-xs transition"
        : "px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-slate-200/70 transition";
    }
    // Cloud badge
    const cloudEl = document.getElementById("cloudStatusBadge");
    if (cloudEl) {
      const hasCloud = window.MediaStore.hasSupabaseConfig();
      cloudEl.innerHTML = hasCloud
        ? `<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>Cloud Supabase Siap</span>`
        : `<span class="w-2 h-2 rounded-full bg-amber-400"></span><span>Mode Lokal (Offline)</span>`;
    }
  },

  toggleProjectorMode() {
    document.body.classList.toggle("projector-mode");
    const active = document.body.classList.contains("projector-mode");
    this.toast(active ? "Mode Proyektor Aktif — Tampilan bersih untuk layar kelas" : "Mode Proyektor dimatikan", "info");
  },

  toggleSidebar(forceClose = false) {
    const sidebar = document.getElementById("appSidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    if (!sidebar || !backdrop) return;
    const isClosed = sidebar.classList.contains("-translate-x-full");
    if (forceClose || !isClosed) {
      sidebar.classList.add("-translate-x-full");
      backdrop.classList.add("hidden");
    } else {
      sidebar.classList.remove("-translate-x-full");
      backdrop.classList.remove("hidden");
    }
  },

  // --- NAVIGATION ---
  navigate(route, params = {}) {
    this.route = route;
    if (params.babId) {
      if (params.babId !== this.activeBabId) this.activeLkpdId = null;
      this.activeBabId = params.babId;
    }
    if (params.lkpdId) this.activeLkpdId = params.lkpdId;
    if (params.materiTab) this.activeMateriTab = params.materiTab;
    this.toggleSidebar(true);

    // Highlight active sidebar button
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const active = btn.getAttribute("data-nav") === route;
      btn.className = active
        ? "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 transition text-left"
        : "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
    });

    this.renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  renderCurrentView() {
    const root = document.getElementById("appMainContent");
    if (!root) return;

    switch (this.route) {
      case "dashboard":
        root.innerHTML = this.renderDashboard();
        break;
      case "materi":
        root.innerHTML = this.renderMateriView();
        break;
      case "kelola":
        root.innerHTML = this.renderKelolaView();
        break;
      case "rekap":
        root.innerHTML = this.renderRekapView();
        break;
      case "pengaturan":
        root.innerHTML = this.renderPengaturanView();
        break;
      default:
        root.innerHTML = this.renderDashboard();
    }
    this.refreshIcons();
  },

  // ==========================================================================
  // 1. DASHBOARD VIEW
  // ==========================================================================
  setMapelFilter(mapel) {
    this.activeMapelFilter = mapel;
    this.renderCurrentView();
  },

  renderDashboard() {
    const { mapelList, babList, submissions, role } = window.MediaStore.state;
    const isGuru = role === "guru";
    const totalLkpd = window.MediaStore.getTotalLkpdCount();
    const pendingGrade = submissions.filter((s) => s.status !== "graded").length;
    const filteredBab = window.MediaStore.getBabByMapel(this.activeMapelFilter);

    return `
      <div class="space-y-6">
        <!-- Hero Banner -->
        <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 shadow-sm">
          <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-indigo-200">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
                <span>Media Ajar Interaktif &amp; LKPD Digital • Terhubung Buku Guru SKeMSA</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ruang Belajar Interaktif Semua Mata Pelajaran
              </h2>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Video pembelajaran dengan kuis checkpoint, simulasi mini-lab, serta LKPD &amp; Latihan otomatis yang nilainya tersinkron langsung ke Buku Guru SKeMSA.
              </p>
            </div>
            <div class="flex flex-wrap gap-2.5 shrink-0">
              <button onclick="App.toggleProjectorMode()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold transition">
                <i data-lucide="presentation" class="w-4 h-4"></i> Mode Proyektor
              </button>
              ${isGuru ? `
                <button onclick="App.openBabEditor(null)" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-bold shadow-sm transition">
                  <i data-lucide="plus-circle" class="w-4 h-4"></i> Tambah Mapel / Bab
                </button>
              ` : ""}
            </div>
          </div>
        </div>

        <!-- Ringkasan Statistik -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Mata Pelajaran</span>
              <span class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i data-lucide="book-marked" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${mapelList.length} <span class="text-xs font-semibold text-slate-400 font-sans">Mapel</span></div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Total Bab Materi</span>
              <span class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"><i data-lucide="layers" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${babList.length} <span class="text-xs font-semibold text-slate-400 font-sans">Bab</span></div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Paket LKPD &amp; Latihan</span>
              <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="clipboard-check" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${totalLkpd} <span class="text-xs font-semibold text-slate-400 font-sans">Paket</span></div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Perlu Dikoreksi</span>
              <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="clock" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${pendingGrade} <span class="text-xs font-semibold text-slate-400 font-sans">LKPD</span></div>
          </div>
        </div>

        <!-- Filter Mapel Dinamis & Daftar Bab -->
        <div class="space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Daftar Bab Pembelajaran</h3>
              <p class="text-xs text-slate-500">Pilih mata pelajaran atau bab untuk membuka video interaktif, mini-lab, atau LKPD.</p>
            </div>
            <div class="flex flex-wrap bg-slate-200/70 p-1 rounded-xl gap-1 self-start">
              <button onclick="App.setMapelFilter('all')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                this.activeMapelFilter === "all" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }">Semua Mapel</button>
              ${mapelList.map((m) => `
                <button onclick="App.setMapelFilter('${m.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  this.activeMapelFilter === m.id ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }">${this.esc(m.nama)} ${this.esc(m.tingkat || "")}</button>
              `).join("")}
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${filteredBab.length === 0 ? `
              <div class="md:col-span-2 bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-2">
                <p class="text-sm font-bold text-slate-700">Belum ada bab materi untuk mata pelajaran ini.</p>
                ${isGuru ? `<button onclick="App.openBabEditor(null)" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">+ Tambah Bab Pertama</button>` : ""}
              </div>
            ` : filteredBab.map((bab) => {
              const subCount = submissions.filter((s) => s.babId === bab.id).length;
              const accent = this.mapelGradient(bab.mapel);
              const labLabel = bab.labType === "binary-lab" ? "Lab Biner 8-Bit" : bab.labType === "color-lab" ? "Lab Teori Warna" : "Visual Materi";
              return `
                <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col">
                  <div class="h-2 bg-gradient-to-r ${accent}"></div>
                  <div class="p-5 flex-1 flex flex-col">
                    <div class="flex items-center justify-between gap-2 mb-2.5">
                      <div class="flex items-center gap-2">
                        ${this.mapelBadge(bab.mapel)}
                        <span class="text-[11px] font-bold text-slate-400">BAB ${bab.urutan}</span>
                      </div>
                      <span class="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        <i data-lucide="flask-conical" class="w-3 h-3"></i> ${labLabel}
                      </span>
                    </div>
                    <h4 class="text-base font-extrabold text-slate-900 leading-snug">${this.esc(bab.judul)}</h4>
                    <p class="mt-1.5 text-xs text-slate-500 leading-relaxed flex-1">${this.esc(bab.subjudul || "")}</p>

                    <div class="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-3 text-[11px] text-slate-500 font-medium">
                        <span class="inline-flex items-center gap-1"><i data-lucide="play-circle" class="w-3.5 h-3.5 text-indigo-500"></i> ${(bab.videoCheckpoints || []).length} Kuis Video</span>
                        <span class="inline-flex items-center gap-1"><i data-lucide="layers" class="w-3.5 h-3.5 text-violet-500"></i> ${(bab.lkpdList || []).length} Paket LKPD/Latihan</span>
                        <span class="inline-flex items-center gap-1"><i data-lucide="file-check-2" class="w-3.5 h-3.5 text-emerald-500"></i> ${subCount} Terkumpul</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <button onclick="App.navigate('materi', { babId: '${bab.id}', materiTab: 'video' })" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition">
                          <i data-lucide="book-open" class="w-3.5 h-3.5"></i> Buka Materi
                        </button>
                        <button onclick="App.navigate('materi', { babId: '${bab.id}', materiTab: 'lkpd' })" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition">
                          <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i> LKPD
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // 2. MATERI INTERAKTIF & LKPD VIEW
  // ==========================================================================
  switchMateriTab(tab) {
    this.activeMateriTab = tab;
    this.renderCurrentView();
  },

  renderMateriView() {
    const bab = window.MediaStore.getBabById(this.activeBabId) || window.MediaStore.state.babList[0];
    if (!bab) {
      return `<div class="bg-white rounded-2xl p-8 text-center border border-slate-200">
        <p class="text-sm font-bold text-slate-700">Belum ada bab materi.</p>
        <button onclick="App.navigate('kelola')" class="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Tambah Bab Pertama</button>
      </div>`;
    }
    this.activeBabId = bab.id;

    const tabs = [
      { id: "video", label: "Video Interaktif", icon: "play-circle" },
      { id: "konsep", label: "Peta Konsep Visual", icon: "layers" },
      { id: "lab", label: bab.labType === "binary-lab" ? "Mini-Lab Biner" : bab.labType === "color-lab" ? "Mini-Lab Warna" : "Eksplorasi", icon: "flask-conical" },
      { id: "lkpd", label: `LKPD & Latihan (${(bab.lkpdList || []).length})`, icon: "clipboard-pen-line" }
    ];

    let tabContent = "";
    if (this.activeMateriTab === "video") tabContent = this.renderVideoTab(bab);
    else if (this.activeMateriTab === "konsep") tabContent = this.renderKonsepTab(bab);
    else if (this.activeMateriTab === "lab") tabContent = this.renderLabTab(bab);
    else tabContent = this.renderLkpdTab(bab);

    return `
      <div class="space-y-5">
        <!-- Header Bab -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs no-print">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <button onclick="App.navigate('dashboard')" class="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900">
                  <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i> Daftar Bab
                </button>
                <span class="text-slate-300">/</span>
                ${this.mapelBadge(bab.mapel)}
                <span class="text-xs font-bold text-slate-400">BAB ${bab.urutan}</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">${this.esc(bab.judul)}</h2>
              <p class="text-xs sm:text-sm text-slate-500">${this.esc(bab.subjudul || "")}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <select onchange="App.navigate('materi', { babId: this.value })" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700">
                ${window.MediaStore.state.babList.map((b) => `
                  <option value="${b.id}" ${b.id === bab.id ? "selected" : ""}>[${b.mapel.toUpperCase()}] Bab ${b.urutan}: ${this.esc(b.judul)}</option>
                `).join("")}
              </select>
              <button onclick="App.toggleProjectorMode()" title="Mode Proyektor" class="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition">
                <i data-lucide="presentation" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- Sub-navigasi Tab -->
          <div class="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            ${tabs.map((t) => `
              <button onclick="App.switchMateriTab('${t.id}')" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                this.activeMateriTab === t.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
              }">
                <i data-lucide="${t.icon}" class="w-3.5 h-3.5"></i> ${t.label}
              </button>
            `).join("")}
          </div>
        </div>

        <!-- Konten Tab Aktif -->
        ${tabContent}
      </div>
    `;
  },

  // --- TAB 1: VIDEO INTERAKTIF + CHECKPOINT KUIS ---
  renderVideoTab(bab) {
    const embedUrl = this.getYoutubeEmbedUrl(bab.videoUrl);
    const checkpoints = bab.videoCheckpoints || [];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 space-y-4">
          <div class="bg-slate-950 rounded-2xl overflow-hidden shadow-sm border border-slate-800 aspect-video relative">
            ${embedUrl ? `
              <iframe src="${this.esc(embedUrl)}" class="w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            ` : `
              <div class="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                <i data-lucide="video-off" class="w-10 h-10 mb-2"></i>
                <p class="text-sm font-bold text-white">Video Pembelajaran Belum Ditambahkan</p>
                <p class="text-xs mt-1">Bapak/Ibu dapat menambahkan link YouTube melalui menu Kelola Materi.</p>
              </div>
            `}
          </div>

          <!-- Tujuan Pembelajaran -->
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
            <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2 mb-3">
              <i data-lucide="target" class="w-4 h-4 text-indigo-600"></i> Tujuan Pembelajaran
            </h3>
            <ul class="space-y-2">
              ${(bab.tujuanPembelajaran || []).map((t, i) => `
                <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                  <span class="w-5 h-5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                  <span>${this.esc(t)}</span>
                </li>
              `).join("")}
            </ul>
          </div>
        </div>

        <!-- Panel Checkpoint Kuis Video -->
        <div class="space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <i data-lucide="help-circle" class="w-4 h-4 text-amber-500"></i> Kuis Checkpoint Video
              </h3>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">${checkpoints.length} Titik</span>
            </div>
            <p class="text-xs text-slate-500 mb-4">Jeda video pada menit berikut di kelas, lalu klik kartu untuk menguji pemahaman siswa secara langsung!</p>

            <div class="space-y-3">
              ${checkpoints.length === 0 ? `<p class="text-xs text-slate-400 italic">Belum ada checkpoint kuis untuk video ini.</p>` : ""}
              ${checkpoints.map((cp, idx) => `
                <div class="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-2.5" id="cp-card-${idx}">
                  <div class="flex items-center justify-between">
                    <span class="inline-flex items-center gap-1 text-[11px] font-bold font-mono-num px-2 py-0.5 rounded-md bg-slate-900 text-white">
                      <i data-lucide="clock" class="w-3 h-3"></i> ${this.esc(cp.waktu)}
                    </span>
                    <span class="text-[10px] font-bold text-slate-400">Kuis #${idx + 1}</span>
                  </div>
                  <p class="text-xs font-bold text-slate-800 leading-snug">${this.esc(cp.pertanyaan)}</p>
                  <div class="space-y-1.5">
                    ${(cp.opsi || []).map((opt, optIdx) => `
                      <button onclick="App.answerCheckpoint('${bab.id}', ${idx}, ${optIdx})" class="w-full text-left px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-xs font-medium text-slate-700 transition">
                        ${String.fromCharCode(65 + optIdx)}. ${this.esc(opt)}
                      </button>
                    `).join("")}
                  </div>
                  <div id="cp-feedback-${idx}" class="hidden text-xs p-2.5 rounded-lg font-medium"></div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  answerCheckpoint(babId, cpIdx, optIdx) {
    const bab = window.MediaStore.getBabById(babId);
    if (!bab || !bab.videoCheckpoints[cpIdx]) return;
    const cp = bab.videoCheckpoints[cpIdx];
    const fb = document.getElementById(`cp-feedback-${cpIdx}`);
    if (!fb) return;
    const benar = Number(optIdx) === Number(cp.jawabanBenar);
    fb.classList.remove("hidden", "bg-emerald-50", "text-emerald-800", "border-emerald-200", "bg-rose-50", "text-rose-800", "border-rose-200");
    if (benar) {
      fb.classList.add("bg-emerald-50", "text-emerald-800", "border", "border-emerald-200");
      fb.innerHTML = `✅ <strong>Benar!</strong> ${this.esc(cp.penjelasan || "")}`;
    } else {
      fb.classList.add("bg-rose-50", "text-rose-800", "border", "border-rose-200");
      fb.innerHTML = `❌ <strong>Belum tepat.</strong> Coba perhatikan kembali materi di video menit ${this.esc(cp.waktu)}.`;
    }
  },

  // --- TAB 2: PETA KONSEP VISUAL ---
  renderKonsepTab(bab) {
    const cards = bab.ringkasanKartu || [];
    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <h3 class="text-sm font-extrabold text-slate-900 mb-1">Kartu Konsep Inti</h3>
          <p class="text-xs text-slate-500 mb-4">Ringkasan visual poin penting yang mudah dipahami siswa saat presentasi di kelas.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${cards.map((c, i) => `
              <div class="concept-card rounded-2xl border border-slate-200 p-5 bg-gradient-to-br from-white to-slate-50">
                <div class="flex items-center gap-3 mb-2.5">
                  <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <i data-lucide="${this.esc(c.ikon || "lightbulb")}" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Konsep 0${i + 1}</span>
                    <h4 class="text-sm font-extrabold text-slate-900">${this.esc(c.judul)}</h4>
                  </div>
                </div>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${this.esc(c.isi)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  },

  // --- TAB 3: MINI-LAB INTERAKTIF ---
  renderLabTab(bab) {
    if (bab.labType === "binary-lab") return this.renderBinaryLab();
    if (bab.labType === "color-lab") return this.renderColorLab();
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <i data-lucide="flask-conical" class="w-10 h-10 text-slate-300 mx-auto mb-2"></i>
        <h3 class="text-sm font-extrabold text-slate-800">Mini-Lab Khusus Belum Diaktifkan</h3>
        <p class="text-xs text-slate-500 mt-1">Bapak/Ibu dapat memilih jenis Mini-Lab (Biner / Teori Warna) melalui menu Kelola Materi.</p>
      </div>
    `;
  },

  // === MINI-LAB 1: BINER 8-BIT (INFORMATIKA X) ===
  toggleBit(idx) {
    this.binaryBits[idx] = this.binaryBits[idx] ? 0 : 1;
    this.renderCurrentView();
  },

  setBinaryDecimal(num) {
    const clamped = Math.max(0, Math.min(255, Number(num) || 0));
    const binStr = clamped.toString(2).padStart(8, "0");
    this.binaryBits = binStr.split("").map((ch) => Number(ch));
    this.renderCurrentView();
  },

  renderBinaryLab() {
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    const decimal = this.binaryBits.reduce((acc, bit, i) => acc + bit * weights[i], 0);
    const binStr = this.binaryBits.join("");
    const hexStr = "0x" + decimal.toString(16).toUpperCase().padStart(2, "0");
    const asciiChar = decimal >= 32 && decimal <= 126 ? String.fromCharCode(decimal) : "—";
    const activeTerms = weights.filter((_, i) => this.binaryBits[i] === 1);

    return `
      <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Simulasi Interaktif • Informatika X</span>
            <h3 class="text-lg font-extrabold text-slate-900">Lab Saklar Bilangan Biner 8-Bit</h3>
            <p class="text-xs text-slate-500">Klik saklar bit di bawah (0 = Mati, 1 = Menyala) untuk melihat konversi Desimal, Heksadesimal, dan ASCII secara langsung.</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button onclick="App.setBinaryDecimal(0)" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700">Reset (0)</button>
            <button onclick="App.setBinaryDecimal(17)" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[11px] font-bold text-indigo-700">Contoh 17</button>
            <button onclick="App.setBinaryDecimal(65)" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[11px] font-bold text-indigo-700">Huruf 'A' (65)</button>
            <button onclick="App.setBinaryDecimal(Math.floor(Math.random()*255)+1)" class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[11px] font-bold text-amber-700">Acak</button>
          </div>
        </div>

        <!-- 8 Saklar Bit -->
        <div class="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          ${weights.map((w, i) => {
            const on = this.binaryBits[i] === 1;
            return `
              <button onclick="App.toggleBit(${i})" class="bit-btn ${on ? "bit-on" : "bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300"} border-2 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer">
                <span class="text-[10px] font-bold opacity-75">2<sup>${7 - i}</sup></span>
                <span class="text-2xl font-extrabold font-mono-num">${on ? "1" : "0"}</span>
                <span class="text-[11px] font-bold font-mono-num px-2 py-0.5 rounded-md ${on ? "bg-white/20 text-white" : "bg-slate-200/80 text-slate-600"}">${w}</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- Penjabaran Perhitungan -->
        <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
          <div class="text-[11px] font-bold uppercase text-slate-400 mb-1">Rumus Penjumlahan Nilai Tempat Aktif</div>
          <div class="font-mono-num text-sm sm:text-base font-bold text-slate-800">
            ${activeTerms.length > 0 ? activeTerms.join(" + ") + " = " + decimal : "0 (Semua saklar mati)"}
          </div>
        </div>

        <!-- Output Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="rounded-2xl bg-indigo-50 border border-indigo-200/80 p-4 text-center">
            <div class="text-[10px] font-bold uppercase text-indigo-500">Biner (Basis 2)</div>
            <div class="mt-1 text-lg sm:text-xl font-extrabold font-mono-num text-indigo-900 tracking-wider">${binStr}</div>
          </div>
          <div class="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-4 text-center">
            <div class="text-[10px] font-bold uppercase text-emerald-600">Desimal (Basis 10)</div>
            <div class="mt-1 text-2xl font-extrabold font-mono-num text-emerald-900">${decimal}</div>
          </div>
          <div class="rounded-2xl bg-amber-50 border border-amber-200/80 p-4 text-center">
            <div class="text-[10px] font-bold uppercase text-amber-600">Heksadesimal (16)</div>
            <div class="mt-1 text-xl font-extrabold font-mono-num text-amber-900">${hexStr}</div>
          </div>
          <div class="rounded-2xl bg-slate-900 text-white p-4 text-center">
            <div class="text-[10px] font-bold uppercase text-slate-400">Karakter ASCII</div>
            <div class="mt-1 text-2xl font-extrabold font-mono-num text-amber-300">${this.esc(asciiChar)}</div>
          </div>
        </div>
      </div>
    `;
  },

  // === MINI-LAB 2: TEORI WARNA & POSTER PREVIEW (DKV X) ===
  hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, "0").toUpperCase();
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
  },

  updateColorLab(field, val) {
    this.colorLab[field] = field === "mode" ? val : Number(val);
    this.renderCurrentView();
  },

  copyHex(hex) {
    if (navigator.clipboard) navigator.clipboard.writeText(hex);
    this.toast(`Kode warna ${hex} disalin!`, "success");
  },

  renderColorLab() {
    const { hue, sat, light, mode } = this.colorLab;
    const primary = this.hslToHex(hue, sat, light);
    let swatches = [];

    if (mode === "complementary") {
      swatches = [
        { label: "Utama (Primary)", hex: primary },
        { label: "Komplementer (+180°)", hex: this.hslToHex(hue + 180, sat, light) },
        { label: "Gelap (Shade)", hex: this.hslToHex(hue, sat, Math.max(15, light - 25)) },
        { label: "Terang (Tint)", hex: this.hslToHex(hue, Math.max(20, sat - 20), Math.min(94, light + 35)) }
      ];
    } else if (mode === "analogous") {
      swatches = [
        { label: "Analog Kiri (-30°)", hex: this.hslToHex(hue - 30, sat, light) },
        { label: "Utama (Primary)", hex: primary },
        { label: "Analog Kanan (+30°)", hex: this.hslToHex(hue + 30, sat, light) },
        { label: "Latar Lembut", hex: this.hslToHex(hue, 30, 95) }
      ];
    } else {
      swatches = [
        { label: "Utama (0°)", hex: primary },
        { label: "Triadic 2 (+120°)", hex: this.hslToHex(hue + 120, sat, light) },
        { label: "Triadic 3 (+240°)", hex: this.hslToHex(hue + 240, sat, light) },
        { label: "Gelap Netral", hex: this.hslToHex(hue, 25, 16) }
      ];
    }

    const accentHex = swatches[1].hex;
    const darkBg = this.hslToHex(hue, Math.min(45, sat), 14);

    return `
      <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-rose-600">Simulasi Interaktif • DKV Kelas X</span>
            <h3 class="text-lg font-extrabold text-slate-900">Lab Harmoni Warna &amp; Preview Poster</h3>
            <p class="text-xs text-slate-500">Geser warna utama (Hue) dan pilih skema harmoni untuk melihat langsung penerapannya pada desain poster.</p>
          </div>
          <div class="inline-flex bg-slate-100 p-1 rounded-xl self-start">
            ${[
              { id: "complementary", label: "Komplementer" },
              { id: "analogous", label: "Analogous" },
              { id: "triadic", label: "Triadic" }
            ].map((m) => `
              <button onclick="App.updateColorLab('mode', '${m.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mode === m.id ? "bg-slate-900 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }">${m.label}</button>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <!-- Kontrol Slider & Palet -->
          <div class="space-y-4">
            <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3.5">
              <div>
                <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Hue (Spektrum Warna)</span>
                  <span class="font-mono-num">${hue}°</span>
                </div>
                <input type="range" min="0" max="360" value="${hue}" oninput="App.updateColorLab('hue', this.value)"
                  class="w-full h-3 rounded-lg appearance-none cursor-pointer"
                  style="background: linear-gradient(to right, #ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444);">
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Saturasi</span><span class="font-mono-num">${sat}%</span>
                  </div>
                  <input type="range" min="20" max="100" value="${sat}" oninput="App.updateColorLab('sat', this.value)" class="w-full accent-slate-900">
                </div>
                <div>
                  <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>Kecerahan</span><span class="font-mono-num">${light}%</span>
                  </div>
                  <input type="range" min="25" max="70" value="${light}" oninput="App.updateColorLab('light', this.value)" class="w-full accent-slate-900">
                </div>
              </div>
            </div>

            <!-- Swatch Palet -->
            <div class="grid grid-cols-2 gap-3">
              ${swatches.map((sw) => `
                <button onclick="App.copyHex('${sw.hex}')" class="group text-left rounded-2xl border border-slate-200 overflow-hidden hover:shadow-sm transition">
                  <div class="h-16 w-full" style="background:${sw.hex};"></div>
                  <div class="p-2.5 bg-white flex items-center justify-between">
                    <div>
                      <div class="text-[10px] font-semibold text-slate-400">${sw.label}</div>
                      <div class="text-xs font-extrabold font-mono-num text-slate-800">${sw.hex}</div>
                    </div>
                    <i data-lucide="copy" class="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-800"></i>
                  </div>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- Live Preview Poster DKV -->
          <div class="rounded-2xl overflow-hidden shadow-md border border-slate-200 p-6 flex flex-col justify-between min-h-[300px] text-white relative" style="background: linear-gradient(145deg, ${darkBg} 0%, ${primary} 100%);">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs">Preview Poster DKV</span>
              <span class="w-8 h-8 rounded-full border-2 border-white/40" style="background:${accentHex};"></span>
            </div>
            <div class="my-6 space-y-2">
              <div class="text-xs font-bold uppercase tracking-wider" style="color:${accentHex};">SMK Muhammadiyah Denpasar</div>
              <h4 class="text-2xl sm:text-3xl font-extrabold leading-tight">PAMERAN KARYA KREATIF DKV 2027</h4>
              <p class="text-xs text-white/85 max-w-sm">Perhatikan bagaimana warna utama membangun suasana dan warna aksen menarik perhatian pada tombol ajakan (CTA).</p>
            </div>
            <div class="flex items-center justify-between pt-3 border-t border-white/15">
              <span class="text-[11px] font-mono-num text-white/80">Skema: ${mode.toUpperCase()}</span>
              <span class="px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm" style="background:${accentHex}; color:#0f172a;">Daftar Sekarang →</span>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // --- TAB 4: MULTI-LKPD & LATIHAN INTERAKTIF ---
  selectLkpd(lkpdId) {
    this.activeLkpdId = lkpdId;
    this.renderCurrentView();
  },

  toggleTeacherKeys() {
    this.showTeacherKeysInLkpd = !this.showTeacherKeysInLkpd;
    this.renderCurrentView();
  },

  renderLkpdTab(bab) {
    const lkpdList = Array.isArray(bab.lkpdList) ? bab.lkpdList : [];
    const isGuru = window.MediaStore.state.role === "guru";
    const kelasOptions = window.MediaStore.getKelasOptions();

    if (lkpdList.length === 0) {
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <i data-lucide="clipboard-x" class="w-10 h-10 text-slate-300 mx-auto"></i>
          <h3 class="text-sm font-extrabold text-slate-800">Belum ada LKPD / Latihan Soal pada bab ini</h3>
          ${isGuru ? `
            <button onclick="App.openBabEditor('${bab.id}')" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
              ✨ Buat LKPD / Latihan Otomatis
            </button>
          ` : ""}
        </div>
      `;
    }

    const activeLkpd = lkpdList.find((l) => l.id === this.activeLkpdId) || lkpdList[0];
    this.activeLkpdId = activeLkpd.id;
    const soalList = activeLkpd.soal || [];

    return `
      <div class="space-y-4">
        <!-- Selector Multi-LKPD & Latihan dalam 1 Bab -->
        <div class="no-print bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            ${lkpdList.map((l) => {
              const active = l.id === activeLkpd.id;
              const katColor = l.kategori === "Latihan" ? "bg-amber-100 text-amber-800" : l.kategori === "Evaluasi" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700";
              return `
                <button onclick="App.selectLkpd('${l.id}')" class="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  active ? "bg-slate-900 text-white border-slate-900 shadow-xs" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }">
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${active ? "bg-white/20 text-white" : katColor}">${this.esc(l.kategori || "LKPD")}</span>
                  <span>${this.esc(l.judul)}</span>
                </button>
              `;
            }).join("")}
          </div>
          ${isGuru ? `
            <button onclick="App.openBabEditor('${bab.id}')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold shrink-0">
              <i data-lucide="wand-sparkles" class="w-3.5 h-3.5"></i> + Generate LKPD/Latihan
            </button>
          ` : ""}
        </div>

        <!-- Lembar LKPD Aktif -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs print-card">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-600">${this.esc(activeLkpd.kategori || "LKPD")} Digital</span>
                ${activeLkpd.levelKognitif ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">${this.esc(activeLkpd.levelKognitif)}</span>` : ""}
                ${activeLkpd.sumber ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">${this.esc(activeLkpd.sumber)}</span>` : ""}
              </div>
              <h3 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">${this.esc(activeLkpd.judul)}</h3>
              <p class="text-xs text-slate-500 mt-1">${this.esc(activeLkpd.instruksi || "Jawablah pertanyaan di bawah ini dengan cermat.")}</p>
            </div>
            <div class="no-print flex items-center gap-2 shrink-0">
              ${isGuru ? `
                <button type="button" onclick="App.toggleTeacherKeys()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border ${this.showTeacherKeysInLkpd ? "bg-amber-50 border-amber-300 text-amber-800" : "border-slate-200 text-slate-700 hover:bg-slate-100"} text-xs font-bold">
                  <i data-lucide="${this.showTeacherKeysInLkpd ? "eye-off" : "key-round"}" class="w-3.5 h-3.5"></i> ${this.showTeacherKeysInLkpd ? "Tutup Kunci" : "Lihat Kunci"}
                </button>
              ` : ""}
              <button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700">
                <i data-lucide="printer" class="w-4 h-4"></i> Cetak / PDF
              </button>
            </div>
          </div>

          <form id="lkpdForm" onsubmit="App.submitLkpd(event, '${bab.id}', '${activeLkpd.id}')" class="mt-5 space-y-6">
            <!-- Identitas Siswa -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Lengkap Siswa *</label>
                <input type="text" name="namaSiswa" required placeholder="Contoh: Putu Arya Pratama" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">NIS / Absen</label>
                <input type="text" name="nis" placeholder="Contoh: 26001" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Kelas *</label>
                <select name="kelas" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold focus:ring-2 focus:ring-indigo-500 outline-none">
                  ${kelasOptions.map((k) => `<option value="${k}">${k}</option>`).join("")}
                </select>
              </div>
            </div>

            <!-- Daftar Soal -->
            <div class="space-y-4">
              ${soalList.map((s, idx) => `
                <div class="rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 print-card">
                  <div class="flex items-start justify-between gap-2">
                    <div class="text-xs sm:text-sm font-bold text-slate-900">
                      <span class="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-slate-900 text-white text-[11px] font-extrabold mr-2">${idx + 1}</span>
                      ${this.esc(s.pertanyaan)}
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${s.level ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">${this.esc(s.level)}</span>` : ""}
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500">Bobot ${s.bobot || 20}</span>
                    </div>
                  </div>

                  ${s.tipe === "pg" ? `
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-0 sm:pl-8">
                      ${(s.opsi || []).map((opt, optIdx) => `
                        <label class="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 cursor-pointer transition">
                          <input type="radio" name="soal_${s.id}" value="${optIdx}" required class="accent-indigo-600">
                          <span class="text-xs font-medium text-slate-700">${String.fromCharCode(65 + optIdx)}. ${this.esc(opt)}</span>
                        </label>
                      `).join("")}
                    </div>
                  ` : s.tipe === "uraian" ? `
                    <div class="pl-0 sm:pl-8">
                      <textarea name="soal_${s.id}" rows="3" required placeholder="Tuliskan jawaban atau analisis kamu di sini..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
                    </div>
                  ` : `
                    <div class="pl-0 sm:pl-8">
                      <input type="url" name="soal_${s.id}" placeholder="https://canva.com/... atau link Google Drive karya kamu" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                      <p class="text-[11px] text-slate-400 mt-1">Pastikan link dapat diakses oleh guru (Anyone with the link).</p>
                    </div>
                  `}

                  ${isGuru && this.showTeacherKeysInLkpd ? `
                    <div class="no-print ml-0 sm:ml-8 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                      ${s.tipe === "pg" ? `<div><strong>Kunci Jawaban:</strong> ${String.fromCharCode(65 + Number(s.kunci || 0))}. ${this.esc(s.opsi?.[s.kunci] || "")}</div>` : ""}
                      ${s.pembahasan ? `<div><strong>Pembahasan / Rubrik:</strong> ${this.esc(s.pembahasan)}</div>` : ""}
                    </div>
                  ` : ""}
                </div>
              `).join("")}
            </div>

            <div class="no-print flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <p class="text-xs text-slate-500">Soal Pilihan Ganda dinilai otomatis. Soal Uraian &amp; Karya akan dikoreksi oleh Guru.</p>
              <button type="submit" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition">
                <i data-lucide="send" class="w-4 h-4"></i> Kumpulkan ${this.esc(activeLkpd.kategori || "LKPD")}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async submitLkpd(event, babId, lkpdId) {
    event.preventDefault();
    const bab = window.MediaStore.getBabById(babId);
    const lkpd = window.MediaStore.getLkpdById(babId, lkpdId);
    if (!bab || !lkpd) return;

    const fd = new FormData(event.target);
    const jawaban = {};
    let skorPg = 0;
    let hasManualSoal = false;

    (lkpd.soal || []).forEach((s) => {
      const val = fd.get(`soal_${s.id}`);
      if (s.tipe === "pg") {
        const chosen = Number(val);
        jawaban[s.id] = chosen;
        if (chosen === Number(s.kunci)) {
          skorPg += Number(s.bobot) || 0;
        }
      } else {
        hasManualSoal = true;
        jawaban[s.id] = String(val || "").trim();
      }
    });

    const submission = {
      id: "sub-" + Date.now(),
      babId: bab.id,
      lkpdId: lkpd.id,
      lkpdJudul: lkpd.judul,
      mapel: bab.mapel,
      namaSiswa: String(fd.get("namaSiswa") || "").trim(),
      nis: String(fd.get("nis") || "").trim(),
      kelas: String(fd.get("kelas") || "X DKV 1"),
      jawaban,
      skorPg,
      skorUraian: 0,
      nilaiAkhir: skorPg,
      catatanGuru: hasManualSoal ? "" : "Dinilai otomatis oleh sistem (100% PG).",
      status: hasManualSoal ? "submitted" : "graded",
      submittedAt: new Date().toISOString()
    };

    await window.MediaStore.addSubmission(submission);
    event.target.reset();
    this.toast(`${lkpd.kategori || "LKPD"} berhasil dikumpulkan! Skor PG: ${skorPg}`, "success");
    if (window.MediaStore.state.role === "guru") {
      this.navigate("rekap");
    }
  },

  // ==========================================================================
  // 3. KELOLA MATERI, MULTI-LKPD & GENERATOR OTOMATIS (MODE GURU)
  // ==========================================================================
  openBabEditor(babId) {
    this.editingBabId = babId;
    this.navigate("kelola");
  },

  renderKelolaView() {
    const mapelList = window.MediaStore.getMapelList();
    const babList = window.MediaStore.getBabByMapel("all");
    const editBab = this.editingBabId ? window.MediaStore.getBabById(this.editingBabId) : null;
    const targetGenBab = editBab || babList[0] || null;
    const geminiCfg = window.LkpdGenerator.getGeminiConfig();

    return `
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">Kelola Mata Pelajaran, Bab &amp; Generator LKPD</h2>
            <p class="text-xs text-slate-500">Tambahkan mata pelajaran apa saja secara bebas, lalu buat Bab &amp; generate LKPD/Latihan secara otomatis.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="App.handleImportMapelBukuGuru()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Tarik Mapel dari Buku Guru
            </button>
            <button onclick="App.openBabEditor(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
              <i data-lucide="plus" class="w-4 h-4"></i> Form Bab Baru
            </button>
          </div>
        </div>

        <!-- PANEL KELOLA MATA PELAJARAN DINAMIS -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <i data-lucide="book-marked" class="w-4 h-4 text-indigo-600"></i> Daftar Mata Pelajaran (${mapelList.length})
              </h3>
              <p class="text-[11px] text-slate-500">Tambahkan mata pelajaran lain (misal: Kuliner, Perhotelan, Matematika, Ismuba, Bahasa Inggris, dll.).</p>
            </div>
          </div>

          <form onsubmit="App.handleAddMapel(event)" class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
            <div class="sm:col-span-5">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Mata Pelajaran Baru *</label>
              <input type="text" name="nama" required placeholder="Contoh: Dasar Kuliner / Matematika / Ismuba" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Tingkat</label>
              <select name="tingkat" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold">
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
                <option value="X-XII">Semua (X-XII)</option>
              </select>
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Warna Badge</label>
              <select name="warna" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold">
                <option value="indigo">Biru Indigo</option>
                <option value="rose">Merah Rose</option>
                <option value="emerald">Hijau Emerald</option>
                <option value="amber">Kuning Amber</option>
                <option value="sky">Biru Langit (Sky)</option>
                <option value="violet">Ungu Violet</option>
                <option value="teal">Tosca Teal</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <button type="submit" class="w-full px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                + Tambah Mapel
              </button>
            </div>
          </form>

          <div class="flex flex-wrap gap-2">
            ${mapelList.map((m) => `
              <div class="inline-flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                ${this.mapelBadge(m.id)}
                <button onclick="App.confirmDeleteMapel('${m.id}')" title="Hapus Mapel" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
                  <i data-lucide="x" class="w-3 h-3"></i>
                </button>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <!-- KOLOM KIRI (2/3): FORM BAB + GENERATOR LKPD OTOMATIS -->
          <div class="lg:col-span-2 space-y-5">
            <!-- Form Tambah / Edit Bab -->
            <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <h3 class="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <i data-lucide="edit-3" class="w-4 h-4 text-indigo-600"></i>
                ${editBab ? `Edit Bab: ${this.esc(editBab.judul)}` : "Tambah Bab Pembelajaran Baru"}
              </h3>
              <form onsubmit="App.saveBabForm(event)" class="space-y-4">
                <input type="hidden" name="id" value="${editBab ? this.esc(editBab.id) : ""}">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Mata Pelajaran</label>
                    <select name="mapel" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                      ${mapelList.map((m) => `
                        <option value="${m.id}" ${editBab?.mapel === m.id ? "selected" : ""}>${this.esc(m.nama)} (${this.esc(m.tingkat || "X")})</option>
                      `).join("")}
                    </select>
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Urutan Bab</label>
                    <input type="number" name="urutan" min="1" value="${editBab ? editBab.urutan : babList.length + 1}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Mini-Lab Interaktif</label>
                    <select name="labType" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                      <option value="binary-lab" ${editBab?.labType === "binary-lab" ? "selected" : ""}>Lab Biner 8-Bit (Informatika)</option>
                      <option value="color-lab" ${editBab?.labType === "color-lab" ? "selected" : ""}>Lab Teori Warna (DKV)</option>
                      <option value="none" ${editBab?.labType === "none" ? "selected" : ""}>Tanpa Mini-Lab</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Judul Bab *</label>
                  <input type="text" name="judul" required value="${this.esc(editBab?.judul || "")}" placeholder="Contoh: Tipografi & Hierarki Visual" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Deskripsi Singkat</label>
                    <textarea name="subjudul" rows="2" placeholder="Ringkasan singkat materi bab ini..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">${this.esc(editBab?.subjudul || "")}</textarea>
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Link Video YouTube</label>
                    <input type="url" name="videoUrl" value="${this.esc(editBab?.videoUrl || "")}" placeholder="https://www.youtube.com/watch?v=..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">
                  </div>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Tujuan Pembelajaran (1 baris = 1 poin)</label>
                  <textarea name="tujuan" rows="2" placeholder="Siswa mampu memahami...&#10;Siswa mampu mempraktikkan..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">${this.esc((editBab?.tujuanPembelajaran || []).join("\n"))}</textarea>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Teks / Bahan Materi Bab (Acuan Generator LKPD &amp; Soal Otomatis)</label>
                  <textarea name="materiTeks" rows="4" placeholder="Tempel ringkasan materi, poin modul ajar, atau catatan mengajar di sini agar Generator AI/Cerdas bisa membuat soal yang akurat..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium">${this.esc(editBab?.materiTeks || "")}</textarea>
                </div>

                ${!editBab ? `
                  <label class="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer">
                    <input type="checkbox" name="autoGenerateLkpd" checked class="accent-emerald-600 w-4 h-4">
                    <span class="text-xs font-bold text-emerald-900">✨ Langsung buatkan 1 LKPD Otomatis dari materi ini saat menyimpan Bab</span>
                  </label>
                ` : ""}

                <div class="flex items-center justify-end gap-2 pt-2">
                  ${editBab ? `<button type="button" onclick="App.openBabEditor(null)" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Batal Edit</button>` : ""}
                  <button type="submit" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                    ${editBab ? "Simpan Perubahan Bab" : "Simpan Bab & Buat LKPD"}
                  </button>
                </div>
              </form>
            </div>

            <!-- GENERATOR OTOMATIS MULTI-LKPD & LATIHAN SOAL -->
            <div class="bg-white rounded-2xl border border-emerald-200/90 p-5 shadow-2xs space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <i data-lucide="wand-sparkles" class="w-4 h-4 text-emerald-600"></i>
                    Generator Otomatis LKPD &amp; Latihan Soal (Tanpa Batas)
                  </h3>
                  <p class="text-[11px] text-slate-500">Buat banyak LKPD, Kuis Latihan, atau Evaluasi untuk bab mana saja secara otomatis.</p>
                </div>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold self-start ${geminiCfg.apiKey ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"}">
                  <span class="w-1.5 h-1.5 rounded-full ${geminiCfg.apiKey ? "bg-emerald-500" : "bg-amber-500"}"></span>
                  ${geminiCfg.apiKey ? `Gemini AI Aktif (${this.esc(geminiCfg.model)})` : "Mode Smart Offline (Atur Gemini di Pengaturan)"}
                </span>
              </div>

              ${targetGenBab ? `
                <form onsubmit="App.handleGenerateLkpd(event)" class="space-y-3.5">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label class="block text-[11px] font-bold text-slate-600 mb-1">Pilih Bab Materi</label>
                      <select name="babId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                        ${babList.map((b) => `
                          <option value="${b.id}" ${b.id === targetGenBab.id ? "selected" : ""}>[${b.mapel.toUpperCase()}] Bab ${b.urutan}: ${this.esc(b.judul)}</option>
                        `).join("")}
                      </select>
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis Paket</label>
                      <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                        <option value="LKPD">LKPD (Lembar Kerja Siswa)</option>
                        <option value="Latihan">Latihan Soal / Kuis Cepat</option>
                        <option value="Evaluasi">Evaluasi Akhir Bab</option>
                      </select>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label class="block text-[11px] font-bold text-slate-600 mb-1">Judul Paket (Opsional)</label>
                      <input type="text" name="judul" placeholder="Otomatis jika dikosongkan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-slate-600 mb-1">Level Kognitif</label>
                      <select name="levelKognitif" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                        <option value="Campuran (C2 - C4 HOTS)">Campuran (C2 - C4 HOTS)</option>
                        <option value="Fokus HOTS (C4 - C6)">Fokus HOTS (C4 - C6)</option>
                        <option value="Aplikasi Praktik (C3)">Aplikasi Praktik (C3)</option>
                      </select>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                      <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Jml PG</label>
                        <input type="number" name="jumlahPg" min="0" max="15" value="3" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
                      </div>
                      <div>
                        <label class="block text-[11px] font-bold text-slate-600 mb-1">Jml Uraian</label>
                        <input type="number" name="jumlahUraian" min="0" max="10" value="2" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" name="sertakanPraktik" checked class="accent-emerald-600 w-4 h-4">
                      <span>Sertakan 1 Tugas Praktik (Upload Link Karya Canva/Drive)</span>
                    </label>
                    <button type="submit" ${this.isGeneratingLkpd ? "disabled" : ""} class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-extrabold shadow-xs transition">
                      <i data-lucide="sparkles" class="w-4 h-4"></i>
                      ${this.isGeneratingLkpd ? "Sedang Menyusun Soal..." : "Generate Otomatis Sekarang"}
                    </button>
                  </div>
                </form>
              ` : `<p class="text-xs text-slate-400">Simpan minimal 1 Bab terlebih dahulu untuk menggunakan Generator LKPD.</p>`}
            </div>
          </div>

          <!-- KOLOM KANAN (1/3): DAFTAR BAB & PAKET LKPD TERSIMPAN -->
          <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-extrabold text-slate-900">Bab &amp; Paket LKPD (${babList.length})</h3>
              <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">${window.MediaStore.getTotalLkpdCount()} Paket</span>
            </div>
            <div class="space-y-3">
              ${babList.map((b) => `
                <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    ${this.mapelBadge(b.mapel)}
                    <span class="text-[10px] font-bold text-slate-400">Bab ${b.urutan}</span>
                  </div>
                  <div class="text-xs font-bold text-slate-900 leading-snug">${this.esc(b.judul)}</div>

                  <!-- Daftar LKPD dalam Bab ini -->
                  <div class="space-y-1.5 pt-1 border-t border-slate-200/70">
                    ${(b.lkpdList || []).map((l) => `
                      <div class="flex items-center justify-between gap-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/80 text-[11px]">
                        <button onclick="App.navigate('materi', { babId: '${b.id}', lkpdId: '${l.id}', materiTab: 'lkpd' })" class="text-left font-semibold text-slate-700 hover:text-indigo-700 truncate flex-1">
                          <span class="text-[9px] font-extrabold uppercase text-emerald-700 mr-1">[${this.esc(l.kategori || "LKPD")}]</span>${this.esc(l.judul)}
                        </button>
                        <button onclick="App.confirmDeleteLkpd('${b.id}', '${l.id}')" title="Hapus paket ini" class="text-slate-400 hover:text-rose-600 p-0.5 shrink-0">
                          <i data-lucide="trash-2" class="w-3 h-3"></i>
                        </button>
                      </div>
                    `).join("")}
                  </div>

                  <div class="flex items-center gap-2 pt-1">
                    <button onclick="App.openBabEditor('${b.id}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-bold text-slate-700">Edit Bab</button>
                    <button onclick="App.navigate('materi', { babId: '${b.id}', materiTab: 'video' })" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold">Lihat</button>
                    <button onclick="App.confirmDeleteBab('${b.id}')" class="ml-auto px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-50 text-[11px] font-bold">Hapus</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  handleAddMapel(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    try {
      const m = window.MediaStore.addMapel({
        nama: fd.get("nama"),
        tingkat: fd.get("tingkat"),
        warna: fd.get("warna")
      });
      event.target.reset();
      this.toast(`Mata pelajaran "${m.nama} (${m.tingkat})" berhasil ditambahkan!`, "success");
      this.renderCurrentView();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  handleImportMapelBukuGuru() {
    const res = window.MediaStore.importMapelFromBukuGuru();
    this.toast(res.message, res.added > 0 ? "success" : "info");
    this.renderCurrentView();
  },

  confirmDeleteMapel(mapelId) {
    const used = window.MediaStore.getBabByMapel(mapelId).length;
    const msg = used > 0
      ? `Mata pelajaran ini masih memiliki ${used} bab materi. Yakin ingin menghapusnya dari daftar mapel?`
      : "Yakin ingin menghapus mata pelajaran ini?";
    if (!confirm(msg)) return;
    try {
      window.MediaStore.deleteMapel(mapelId);
      if (this.activeMapelFilter === mapelId) this.activeMapelFilter = "all";
      this.toast("Mata pelajaran dihapus.", "warning");
      this.renderCurrentView();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  async saveBabForm(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const existingId = String(fd.get("id") || "").trim();
    const existing = existingId ? window.MediaStore.getBabById(existingId) : null;
    const mapel = String(fd.get("mapel") || "informatika");
    const judul = String(fd.get("judul") || "").trim();
    const tujuanLines = String(fd.get("tujuan") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const autoGen = fd.get("autoGenerateLkpd") === "on";

    const babObj = {
      id: existing ? existing.id : `${mapel}-bab-${Date.now()}`,
      mapel,
      kelas: "X",
      urutan: Number(fd.get("urutan")) || 1,
      judul,
      subjudul: String(fd.get("subjudul") || "").trim(),
      materiTeks: String(fd.get("materiTeks") || "").trim(),
      tujuanPembelajaran: tujuanLines.length ? tujuanLines : ["Memahami konsep dasar materi."],
      videoUrl: String(fd.get("videoUrl") || "").trim(),
      videoCheckpoints: existing ? existing.videoCheckpoints : [],
      ringkasanKartu: existing
        ? existing.ringkasanKartu
        : [{ ikon: "lightbulb", judul: judul, isi: String(fd.get("subjudul") || "Ringkasan konsep inti bab ini.").trim() }],
      labType: String(fd.get("labType") || "none"),
      lkpdList: existing ? existing.lkpdList : [],
      published: true
    };

    if (!existing && autoGen) {
      this.toast("Menyusun LKPD otomatis dari materi bab...", "info");
      try {
        const autoLkpd = await window.LkpdGenerator.generateForBab(babObj, {
          kategori: "LKPD",
          jumlahPg: 3,
          jumlahUraian: 2,
          sertakanPraktik: true,
          levelKognitif: "Campuran (C2 - C4 HOTS)"
        });
        babObj.lkpdList = [autoLkpd];
      } catch (err) {
        console.warn("Auto generate warning:", err);
      }
    }

    await window.MediaStore.saveBab(babObj);
    this.editingBabId = babObj.id;
    this.toast(`Bab "${judul}" berhasil disimpan!`, "success");
    this.renderCurrentView();
  },

  async handleGenerateLkpd(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const babId = String(fd.get("babId") || "");
    const bab = window.MediaStore.getBabById(babId);
    if (!bab) return;

    this.isGeneratingLkpd = true;
    this.renderCurrentView();

    try {
      const paketBaru = await window.LkpdGenerator.generateForBab(bab, {
        kategori: String(fd.get("kategori") || "LKPD"),
        judul: String(fd.get("judul") || "").trim(),
        jumlahPg: Number(fd.get("jumlahPg")) || 0,
        jumlahUraian: Number(fd.get("jumlahUraian")) || 0,
        sertakanPraktik: fd.get("sertakanPraktik") === "on",
        levelKognitif: String(fd.get("levelKognitif") || "Campuran (C2 - C4 HOTS)")
      });
      await window.MediaStore.addLkpdToBab(bab.id, paketBaru);
      this.toast(`Berhasil membuat "${paketBaru.judul}" (${paketBaru.sumber})!`, "success");
      this.activeBabId = bab.id;
      this.activeLkpdId = paketBaru.id;
    } catch (err) {
      this.toast(`Gagal generate soal: ${err.message}`, "error");
    } finally {
      this.isGeneratingLkpd = false;
      this.renderCurrentView();
    }
  },

  async confirmDeleteLkpd(babId, lkpdId) {
    if (!confirm("Hapus paket LKPD / Latihan ini dari bab?")) return;
    await window.MediaStore.deleteLkpdFromBab(babId, lkpdId);
    this.toast("Paket LKPD/Latihan dihapus.", "warning");
    this.renderCurrentView();
  },

  async confirmDeleteBab(babId) {
    if (!confirm("Yakin ingin menghapus bab materi ini?")) return;
    await window.MediaStore.deleteBab(babId);
    if (this.editingBabId === babId) this.editingBabId = null;
    this.toast("Bab materi dihapus.", "warning");
    this.renderCurrentView();
  },

  // ==========================================================================
  // 4. REKAP & KOREKSI LKPD (MODE GURU)
  // ==========================================================================
  openGradeModal(subId) {
    this.gradingSubId = subId;
    this.renderCurrentView();
  },

  closeGradeModal() {
    this.gradingSubId = null;
    this.renderCurrentView();
  },

  renderRekapView() {
    const subs = window.MediaStore.state.submissions;
    const gradingSub = this.gradingSubId ? subs.find((s) => s.id === this.gradingSubId) : null;
    const gradingBab = gradingSub ? window.MediaStore.getBabById(gradingSub.babId) : null;
    const bgAssignments = window.MediaStore.getBukuGuruAssignments();

    return `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">Rekap &amp; Penilaian LKPD Siswa</h2>
            <p class="text-xs text-slate-500">Koreksi jawaban uraian/karya siswa, lalu kirim nilai langsung ke Buku Nilai SKeMSA (1 klik) atau ekspor CSV.</p>
          </div>
          <button onclick="window.MediaStore.exportRekapCsv(window.MediaStore.state.submissions)" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold self-start">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Export CSV
          </button>
        </div>

        <!-- PANEL SINKRONISASI LANGSUNG KE BUKU GURU SKeMSA -->
        <div class="bg-white rounded-2xl border border-indigo-200/90 p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div class="space-y-0.5">
            <div class="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
              <i data-lucide="arrow-right-left" class="w-4 h-4 text-indigo-600"></i> Sinkronisasi Nilai ke Buku Guru SKeMSA
            </div>
            <p class="text-[11px] text-slate-500">Pilih target mapel &amp; komponen nilai di Buku Guru, lalu klik <strong>Kirim ke Buku Guru</strong> pada baris siswa.</p>
          </div>
          ${bgAssignments.length > 0 ? `
            <div class="flex flex-wrap items-center gap-2">
              <select id="syncTargetAssignment" class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
                ${bgAssignments.map((a) => `<option value="${this.esc(a.id)}">${this.esc(a.mapel)} — ${this.esc(a.kelas)} (${this.esc(a.guru)})</option>`).join("")}
              </select>
              <select id="syncTargetKomponen" class="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
                <option value="latihan">Kolom: Latihan</option>
                <option value="praktik">Kolom: Praktik</option>
                <option value="ulangan">Kolom: Ulangan</option>
              </select>
              <button onclick="App.syncAllGradesToBukuGuru()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                <i data-lucide="upload-cloud" class="w-3.5 h-3.5"></i> Sinkron Semua
              </button>
            </div>
          ` : `
            <a href="../buku-guru-app/index.html" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold self-start">
              Buka Buku Guru SKeMSA dulu untuk inisialisasi Mapel &rarr;
            </a>
          `}
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">Siswa &amp; Kelas</th>
                  <th class="px-4 py-3">Mapel / Paket LKPD</th>
                  <th class="px-4 py-3 text-center">PG (Auto)</th>
                  <th class="px-4 py-3 text-center">Uraian/Karya</th>
                  <th class="px-4 py-3 text-center">Nilai Akhir</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${subs.length === 0 ? `
                  <tr><td colspan="7" class="px-4 py-8 text-center text-slate-400">Belum ada pengumpulan LKPD.</td></tr>
                ` : subs.map((s) => {
                  const bab = window.MediaStore.getBabById(s.babId);
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="px-4 py-3">
                        <div class="font-bold text-slate-900">${this.esc(s.namaSiswa)}</div>
                        <div class="text-[11px] text-slate-500">${this.esc(s.kelas)} ${s.nis ? `• NIS ${this.esc(s.nis)}` : ""}</div>
                      </td>
                      <td class="px-4 py-3">
                        ${this.mapelBadge(s.mapel)}
                        <div class="text-[11px] font-bold text-slate-800 mt-1">${this.esc(s.lkpdJudul || (bab ? bab.judul : s.babId))}</div>
                        <div class="text-[10px] text-slate-400">${this.esc(bab ? bab.judul : "")}</div>
                      </td>
                      <td class="px-4 py-3 text-center font-mono-num font-bold text-slate-700">${s.skorPg}</td>
                      <td class="px-4 py-3 text-center font-mono-num font-bold text-slate-700">${s.skorUraian}</td>
                      <td class="px-4 py-3 text-center font-mono-num text-sm font-extrabold text-indigo-700">${s.nilaiAkhir}</td>
                      <td class="px-4 py-3 space-y-1">
                        <div>
                          ${s.status === "graded"
                            ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Sudah Dinilai</span>`
                            : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Perlu Koreksi</span>`
                          }
                        </div>
                        ${s.syncedToBukuGuru ? `<div class="text-[10px] font-bold text-indigo-600">✓ Masuk Buku Guru (${this.esc(s.syncedToBukuGuru.komponen)})</div>` : ""}
                      </td>
                      <td class="px-4 py-3 text-right">
                        <div class="inline-flex items-center gap-1.5">
                          <button onclick="App.openGradeModal('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold">
                            Koreksi
                          </button>
                          ${bgAssignments.length > 0 ? `
                            <button onclick="App.syncOneGradeToBukuGuru('${s.id}')" title="Kirim nilai ke Buku Guru SKeMSA" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                              Kirim Nilai
                            </button>
                          ` : ""}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>

        ${gradingSub ? this.renderGradeModal(gradingSub, gradingBab) : ""}
      </div>
    `;
  },

  syncOneGradeToBukuGuru(subId) {
    const asgId = document.getElementById("syncTargetAssignment")?.value;
    const komponen = document.getElementById("syncTargetKomponen")?.value || "latihan";
    if (!asgId) {
      this.toast("Pilih target mapel Buku Guru terlebih dahulu.", "warning");
      return;
    }
    try {
      const info = window.MediaStore.pushGradeToBukuGuru(subId, asgId, komponen);
      this.toast(`Nilai berhasil dikirim ke Buku Guru (${info.mapelNama} • ${info.komponen})!`, "success");
      this.renderCurrentView();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  syncAllGradesToBukuGuru() {
    const asgId = document.getElementById("syncTargetAssignment")?.value;
    const komponen = document.getElementById("syncTargetKomponen")?.value || "latihan";
    if (!asgId) return;
    let ok = 0;
    let fail = 0;
    window.MediaStore.state.submissions.forEach((s) => {
      try {
        window.MediaStore.pushGradeToBukuGuru(s.id, asgId, komponen);
        ok++;
      } catch (_) {
        fail++;
      }
    });
    this.toast(`Sinkronisasi selesai: ${ok} nilai masuk ke Buku Guru${fail ? `, ${fail} dilewati (NIS/nama belum cocok)` : ""}.`, ok > 0 ? "success" : "warning");
    this.renderCurrentView();
  },

  renderGradeModal(sub, bab) {
    const lkpd = bab ? window.MediaStore.getLkpdById(bab.id, sub.lkpdId) : null;
    const soalList = lkpd ? lkpd.soal || [] : [];
    return `
      <div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Koreksi LKPD — ${this.esc(sub.namaSiswa)}</h3>
              <p class="text-xs text-slate-500">${this.esc(sub.kelas)} • ${this.esc(sub.lkpdJudul || (bab ? bab.judul : sub.babId))}</p>
            </div>
            <button onclick="App.closeGradeModal()" class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="space-y-3">
            ${soalList.map((s, i) => {
              const ans = sub.jawaban?.[s.id];
              return `
                <div class="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 text-xs space-y-1.5">
                  <div class="font-bold text-slate-800">${i + 1}. ${this.esc(s.pertanyaan)}</div>
                  ${s.tipe === "pg" ? `
                    <div class="text-slate-600">
                      Jawaban Siswa: <strong>${s.opsi?.[ans] ? this.esc(s.opsi[ans]) : "-"}</strong>
                      ${Number(ans) === Number(s.kunci) ? `<span class="text-emerald-600 font-bold ml-2">✓ Benar (+${s.bobot})</span>` : `<span class="text-rose-600 font-bold ml-2">✗ Salah</span>`}
                    </div>
                  ` : s.tipe === "link" ? `
                    <div>
                      ${ans ? `<a href="${this.esc(ans)}" target="_blank" class="text-indigo-600 underline font-semibold break-all">${this.esc(ans)}</a>` : `<span class="text-slate-400 italic">Tidak melampirkan link</span>`}
                    </div>
                  ` : `
                    <div class="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 whitespace-pre-wrap">${this.esc(ans || "-")}</div>
                  `}
                  ${s.pembahasan ? `<div class="text-[11px] text-amber-800 bg-amber-50/80 px-2.5 py-1.5 rounded-lg"><strong>Rubrik / Kunci:</strong> ${this.esc(s.pembahasan)}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>

          <form onsubmit="App.saveGradeForm(event, '${sub.id}')" class="space-y-3.5 pt-3 border-t border-slate-200">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Skor PG (Otomatis)</label>
                <input type="number" disabled value="${sub.skorPg}" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs font-mono-num font-bold">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tambahan Skor Uraian &amp; Karya (0–100)</label>
                <input type="number" name="skorUraian" min="0" max="100" value="${sub.skorUraian}" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Catatan / Feedback Guru</label>
              <textarea name="catatanGuru" rows="2" placeholder="Berikan apresiasi atau saran perbaikan untuk siswa..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">${this.esc(sub.catatanGuru || "")}</textarea>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" onclick="App.closeGradeModal()" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Tutup</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Simpan Nilai</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async saveGradeForm(event, subId) {
    event.preventDefault();
    const fd = new FormData(event.target);
    await window.MediaStore.updateSubmissionGrade(subId, {
      skorUraian: fd.get("skorUraian"),
      catatanGuru: fd.get("catatanGuru")
    });
    this.gradingSubId = null;
    this.toast("Nilai LKPD berhasil disimpan!", "success");
    this.renderCurrentView();
  },

  // ==========================================================================
  // 5. PENGATURAN CLOUD SUPABASE (OPSI B) & GEMINI AI
  // ==========================================================================
  renderPengaturanView() {
    const cfg = window.MediaStore.state.config;
    const geminiCfg = window.LkpdGenerator.getGeminiConfig();
    return `
      <div class="space-y-6 max-w-4xl">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Pengaturan Database (Opsi B) &amp; Gemini AI</h2>
          <p class="text-xs text-slate-500">Hubungkan ke Supabase untuk sinkronisasi siswa real-time, dan aktifkan Gemini AI untuk generator soal otomatis berbasis materi.</p>
        </div>

        <!-- Konfigurasi Gemini AI (Selaras dengan penilaian-ai-app) -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i data-lucide="sparkles" class="w-4 h-4 text-indigo-600"></i> Konfigurasi Gemini AI (Generator LKPD &amp; Soal Otomatis)
            </h3>
            <span class="text-[11px] font-bold px-2.5 py-1 rounded-full ${geminiCfg.apiKey ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}">
              ${geminiCfg.apiKey ? "API Key Aktif" : "Mode Smart Offline"}
            </span>
          </div>
          <p class="text-xs text-slate-500">Jika Bapak/Ibu sudah mengisi API Key di <strong>Penilaian AI App</strong> pada browser ini, kunci tersebut otomatis terdeteksi di sini.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Gemini API Key (Google AI Studio)</label>
              <input id="cfgGeminiApiKey" type="password" value="${this.esc(geminiCfg.apiKey)}" placeholder="AIzaSy..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Model Gemini (3.5 ke atas)</label>
              <select id="cfgGeminiModel" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
                <option value="${this.esc(geminiCfg.model)}" selected>${this.esc(geminiCfg.model)}</option>
                <option value="gemini-3.8-flash">gemini-3.8-flash (Rekomendasi — Cepat &amp; Akurat)</option>
                <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Super Cepat &amp; Hemat)</option>
                <option value="gemini-4-argon">gemini-4-argon (Penalaran Tinggi HOTS)</option>
                <option value="gemini-4-carbon">gemini-4-carbon (Flagship Kompleks)</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash (Fallback)</option>
              </select>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="App.saveGeminiConfig()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">Simpan API Key</button>
            <button type="button" onclick="App.loadGeminiModels()" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Muat Daftar Model</button>
            <button type="button" onclick="App.testGeminiConn()" class="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold">Tes Koneksi Gemini</button>
          </div>
          <div id="geminiTestStatus" class="hidden text-xs p-2.5 rounded-xl"></div>
        </div>

        <!-- Konfigurasi Supabase -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i data-lucide="database" class="w-4 h-4 text-emerald-600"></i> Koneksi Cloud Supabase (Multi-Perangkat)
            </h3>
            <span class="text-[11px] font-bold px-2.5 py-1 rounded-full ${window.MediaStore.hasSupabaseConfig() ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}">
              ${window.MediaStore.hasSupabaseConfig() ? "Terkonfigurasi" : "Belum Diatur (Mode Offline)"}
            </span>
          </div>

          <form onsubmit="App.saveConfigForm(event)" class="space-y-3.5">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Supabase Project URL</label>
              <input type="url" name="supabaseUrl" value="${this.esc(cfg.supabaseUrl)}" placeholder="https://xxxxxxxxxxxx.supabase.co" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Supabase Anon Public Key</label>
              <input type="password" name="supabaseAnonKey" value="${this.esc(cfg.supabaseAnonKey)}" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">PIN Akses Mode Guru</label>
                <input type="text" name="guruPin" value="${this.esc(cfg.guruPin)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Guru Pengampu</label>
                <input type="text" name="namaGuru" value="${this.esc(cfg.namaGuru)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 pt-2">
              <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Simpan Pengaturan</button>
              <button type="button" onclick="App.syncPull()" class="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">Tarik Data dari Cloud</button>
              <button type="button" onclick="App.syncPush()" class="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold">Kirim Semua ke Cloud</button>
            </div>
          </form>
        </div>

        <!-- Backup & Integrasi Buku Guru -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <i data-lucide="hard-drive-download" class="w-4 h-4 text-indigo-600"></i> Backup &amp; Integrasi Buku Guru SKeMSA
          </h3>
          <p class="text-xs text-slate-500">Gunakan file <code class="bg-slate-100 px-1.5 py-0.5 rounded font-mono-num">supabase-schema.sql</code> di folder proyek untuk membuat tabel otomatis di Supabase, atau simpan backup lokal di bawah ini.</p>
          <div class="flex flex-wrap gap-2.5 pt-1">
            <button onclick="window.MediaStore.exportBackupJson()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700">Download Backup JSON</button>
            <button onclick="App.handleResetDemo()" class="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold">Reset ke Data Contoh</button>
          </div>
        </div>
      </div>
    `;
  },

  saveGeminiConfig() {
    const key = (document.getElementById("cfgGeminiApiKey")?.value || "").trim();
    const model = (document.getElementById("cfgGeminiModel")?.value || "gemini-3.8-flash").trim();
    window.MediaStore.state.config.geminiApiKey = key;
    window.MediaStore.state.config.geminiModel = model;
    window.MediaStore.saveLocal();
    this.toast("Konfigurasi Gemini AI disimpan!", "success");
    this.renderCurrentView();
  },

  async loadGeminiModels() {
    const key = (document.getElementById("cfgGeminiApiKey")?.value || "").trim();
    const box = document.getElementById("geminiTestStatus");
    if (!box) return;
    box.className = "text-xs p-2.5 rounded-xl bg-slate-100 text-slate-700";
    box.textContent = "Memuat daftar model Gemini...";
    try {
      const models = await window.LkpdGenerator.fetchAvailableModels(key);
      const sel = document.getElementById("cfgGeminiModel");
      if (sel) {
        sel.innerHTML = models.map((m) => `<option value="${this.esc(m)}">${this.esc(m)}</option>`).join("");
      }
      box.className = "text-xs p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200";
      box.textContent = `Berhasil memuat ${models.length} model aktif dari API Key Anda.`;
    } catch (err) {
      box.className = "text-xs p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200";
      box.textContent = `Gagal memuat model: ${err.message}`;
    }
  },

  async testGeminiConn() {
    const key = (document.getElementById("cfgGeminiApiKey")?.value || "").trim();
    const model = (document.getElementById("cfgGeminiModel")?.value || "gemini-3.8-flash").trim();
    const box = document.getElementById("geminiTestStatus");
    if (!box) return;
    box.className = "text-xs p-2.5 rounded-xl bg-slate-100 text-slate-700";
    box.textContent = "Menguji koneksi ke Gemini AI...";
    try {
      const res = await window.LkpdGenerator.testConnection(key, model);
      box.className = "text-xs p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200";
      box.textContent = `✅ Terhubung ke ${model}! ${res.pesan || ""}`;
    } catch (err) {
      box.className = "text-xs p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200";
      box.textContent = `❌ Gagal: ${err.message}`;
    }
  },

  saveConfigForm(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    window.MediaStore.state.config = {
      ...window.MediaStore.state.config,
      supabaseUrl: String(fd.get("supabaseUrl") || "").trim(),
      supabaseAnonKey: String(fd.get("supabaseAnonKey") || "").trim(),
      guruPin: String(fd.get("guruPin") || "1234").trim(),
      namaGuru: String(fd.get("namaGuru") || "Guru Pengampu").trim()
    };
    window.MediaStore.saveLocal();
    this.applyRoleUI();
    this.toast("Pengaturan berhasil disimpan!", "success");
    this.renderCurrentView();
  },

  async syncPull() {
    try {
      await window.MediaStore.pullFromSupabase();
      this.toast("Data berhasil disinkronkan dari Supabase!", "success");
      this.renderCurrentView();
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  async syncPush() {
    try {
      await window.MediaStore.pushAllToSupabase();
      this.toast("Semua materi & LKPD berhasil dikirim ke Supabase!", "success");
    } catch (err) {
      this.toast(err.message, "error");
    }
  },

  handleResetDemo() {
    if (!confirm("Reset semua bab dan data LKPD kembali ke contoh prototipe awal?")) return;
    window.MediaStore.resetDemoData();
    this.activeBabId = window.MediaStore.state.babList[0]?.id || null;
    this.activeLkpdId = null;
    this.toast("Data dikembalikan ke contoh awal.", "info");
    this.renderCurrentView();
  }
};

window.App = App;
document.addEventListener("DOMContentLoaded", () => App.init());
