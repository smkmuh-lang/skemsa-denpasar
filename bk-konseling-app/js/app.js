/**
 * ============================================================================
 * APLIKASI BK & KONSELING SMK — APPLICATION ENGINE
 * Standar Permendikbud 111/2014 & POP BK SMK (4 Bidang + Pemetaan BMW)
 * Terintegrasi langsung dengan SIM Kesiswaan & Merit System 1.000 Poin SKeMSA
 * ============================================================================
 */

const BkApp = {
  route: "dashboard", // 'dashboard' | 'konseling' | 'bmw' | 'surat' | 'laporan'
  preselectedNis: "",
  filterBidang: "all",
  searchSession: "",
  suratNis: "",
  suratTanggal: "",
  suratKeperluan: "Pembinaan Kedisiplinan & Koordinasi Perkembangan Belajar Siswa",

  init() {
    window.BkStore.init();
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
    if (params.nis !== undefined) {
      this.preselectedNis = params.nis;
      if (route === "surat") this.suratNis = params.nis;
    }
    this.toggleSidebar(true);

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const active = btn.getAttribute("data-nav") === route;
      btn.className = active
        ? "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 ring-1 ring-rose-200/80 transition text-left"
        : "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
    });

    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  bidangBadge(bidang) {
    const map = {
      Pribadi: "bg-rose-50 text-rose-700 border-rose-200",
      Sosial: "bg-amber-50 text-amber-700 border-amber-200",
      Belajar: "bg-indigo-50 text-indigo-700 border-indigo-200",
      Karier: "bg-emerald-50 text-emerald-700 border-emerald-200"
    };
    return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${map[bidang] || "bg-slate-100 text-slate-700 border-slate-200"}">${this.esc(bidang)}</span>`;
  },

  render() {
    const root = document.getElementById("appMainContent");
    if (!root) return;
    switch (this.route) {
      case "dashboard":
        root.innerHTML = this.renderDashboard();
        break;
      case "konseling":
        root.innerHTML = this.renderKonseling();
        break;
      case "bmw":
        root.innerHTML = this.renderBmw();
        break;
      case "surat":
        root.innerHTML = this.renderSurat();
        break;
      case "laporan":
        root.innerHTML = this.renderLaporan();
        break;
      default:
        root.innerHTML = this.renderDashboard();
    }
    this.refreshIcons();
  },

  handleSyncKesiswaan() {
    const cnt = window.BkStore.syncFromKesiswaan(false);
    this.toast(`Sinkronisasi Kesiswaan selesai: ${cnt} siswa aktif terpantau!`, "success");
    this.render();
  },

  // ==========================================================================
  // 1. DASHBOARD BK & EARLY WARNING SYSTEM (EWS KESISWAAN)
  // ==========================================================================
  renderDashboard() {
    const { students, sessions, bmwPlans } = window.BkStore.state;
    const priority = window.BkStore.getPriorityStudents();
    const ongoing = sessions.filter((s) => s.status !== "Tuntas").length;
    const bmwCounts = {
      Bekerja: bmwPlans.filter((p) => p.jalur === "Bekerja").length,
      Melanjutkan: bmwPlans.filter((p) => p.jalur === "Melanjutkan").length,
      Wirausaha: bmwPlans.filter((p) => p.jalur === "Wirausaha").length
    };

    return `
      <div class="space-y-6">
        <!-- Hero -->
        <div class="rounded-2xl bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900 text-white p-6 sm:p-7 shadow-sm">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-rose-200">
                <i data-lucide="heart-handshake" class="w-3.5 h-3.5 text-amber-300"></i>
                <span>Standar POP BK SMK &amp; PPKSP • Terintegrasi SIM Kesiswaan</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Bimbingan &amp; Konseling SMK Muhammadiyah Denpasar</h2>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Pantau siswa prioritas pembinaan secara otomatis dari Merit System 1.000 poin SIM Kesiswaan, catat layanan 4 bidang BK, cetak surat panggilan orang tua, serta petakan karier BMW SMK.
              </p>
            </div>
            <div class="flex flex-wrap gap-2.5 shrink-0">
              <button onclick="BkApp.navigate('konseling')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold transition">
                <i data-lucide="message-square-heart" class="w-4 h-4"></i> Catat Sesi Konseling
              </button>
              <button onclick="BkApp.handleSyncKesiswaan()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold transition">
                <i data-lucide="refresh-cw" class="w-4 h-4"></i> Sinkron Kesiswaan
              </button>
            </div>
          </div>
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Siswa Terpantau</span>
              <span class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i data-lucide="users" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${students.length} <span class="text-xs font-semibold text-slate-400 font-sans">Siswa</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">Tersinkron SIM Kesiswaan</div>
          </div>
          <div class="bg-white rounded-2xl border border-rose-200/90 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-rose-600 font-bold">
              <span>Prioritas EWS BK</span>
              <span class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"><i data-lucide="alert-triangle" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-rose-700 font-mono-num">${priority.length} <span class="text-xs font-semibold text-rose-400 font-sans">Siswa</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">Saldo poin &lt; ${window.BkStore.state.config.ambangPoinEws}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Layanan Konseling</span>
              <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="clipboard-pen" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${sessions.length} <span class="text-xs font-semibold text-slate-400 font-sans">Sesi</span></div>
            <div class="text-[11px] text-amber-700 font-semibold mt-0.5">${ongoing} dalam tindak lanjut</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
            <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Pemetaan BMW SMK</span>
              <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="briefcase" class="w-4 h-4"></i></span>
            </div>
            <div class="mt-2 text-2xl font-extrabold text-slate-900 font-mono-num">${bmwPlans.length} <span class="text-xs font-semibold text-slate-400 font-sans">Siswa</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">B:${bmwCounts.Bekerja} • M:${bmwCounts.Melanjutkan} • W:${bmwCounts.Wirausaha}</div>
          </div>
        </div>

        <!-- EARLY WARNING SYSTEM (EWS) DARI MERIT SYSTEM KESISWAAN -->
        <div class="bg-white rounded-2xl border border-rose-200/80 p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <i data-lucide="shield-alert" class="w-4 h-4 text-rose-600"></i>
                Deteksi Dini (Early Warning System) — Integrasi Merit System Kesiswaan
              </h3>
              <p class="text-[11px] text-slate-500">Siswa dengan penurunan poin kedisiplinan signifikan otomatis muncul di sini agar segera mendapat pendampingan BK.</p>
            </div>
            <a href="../kesiswaan-app/index.html" target="_blank" class="text-xs font-bold text-rose-600 hover:underline self-start">Buka SIM Kesiswaan →</a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-rose-50/70 border-b border-rose-200 text-[11px] font-bold uppercase text-rose-800">
                  <th class="px-4 py-2.5">Siswa &amp; Kelas</th>
                  <th class="px-4 py-2.5 text-center">Poin Minus</th>
                  <th class="px-4 py-2.5 text-center">Saldo Poin</th>
                  <th class="px-4 py-2.5">Rekomendasi Tindak Lanjut</th>
                  <th class="px-4 py-2.5 text-right">Aksi Cepat BK</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${priority.length === 0 ? `
                  <tr><td colspan="5" class="px-4 py-6 text-center text-emerald-600 font-semibold">Semua siswa berada dalam kondisi poin aman (&ge; ${window.BkStore.state.config.ambangPoinEws}).</td></tr>
                ` : priority.map((s) => {
                  const rec = s.saldoAkhir <= 700 ? "Panggilan Orang Tua / Konferensi Kasus" : s.saldoAkhir <= 850 ? "Konseling Individu Intensif" : "Pemantauan Wali Kelas & BK";
                  return `
                    <tr class="hover:bg-rose-50/30">
                      <td class="px-4 py-3">
                        <div class="font-bold text-slate-900">${this.esc(s.nama)}</div>
                        <div class="text-[11px] text-slate-500">NIS ${this.esc(s.nis)} • ${this.esc(s.kelas)} (${this.esc(s.prodi)})</div>
                      </td>
                      <td class="px-4 py-3 text-center font-mono-num font-extrabold text-rose-600">${s.minus}</td>
                      <td class="px-4 py-3 text-center font-mono-num font-extrabold text-slate-900">${s.saldoAkhir}</td>
                      <td class="px-4 py-3">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${s.saldoAkhir <= 700 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}">${rec}</span>
                      </td>
                      <td class="px-4 py-3 text-right">
                        <div class="inline-flex gap-1.5">
                          <button onclick="BkApp.navigate('konseling', { nis: '${this.esc(s.nis)}' })" class="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold">Konseling</button>
                          <button onclick="BkApp.navigate('surat', { nis: '${this.esc(s.nis)}' })" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold">Surat Ortu</button>
                        </div>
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

  // ==========================================================================
  // 2. LAYANAN KONSELING (4 BIDANG POP BK SMK)
  // ==========================================================================
  renderKonseling() {
    const { students, sessions } = window.BkStore.state;
    const q = this.searchSession.trim().toLowerCase();
    const filtered = sessions.filter((s) => {
      const matchB = this.filterBidang === "all" || s.bidang === this.filterBidang;
      const matchQ = !q || s.namaSiswa.toLowerCase().includes(q) || s.keluhan.toLowerCase().includes(q) || s.kelas.toLowerCase().includes(q);
      return matchB && matchQ;
    });

    return `
      <div class="space-y-6">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Layanan Konseling &amp; Catatan Kasus BK</h2>
          <p class="text-xs text-slate-500">Pencatatan layanan sesuai standar POP BK SMK (4 Bidang: Pribadi, Sosial, Belajar, Karier) dengan asas kerahasiaan.</p>
        </div>

        <!-- Form Catat Layanan Konseling -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <h3 class="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
            <i data-lucide="plus-circle" class="w-4 h-4 text-rose-600"></i> Form Pencatatan Layanan Konseling Baru
          </h3>
          <form onsubmit="BkApp.handleSaveSession(event)" class="space-y-3.5">
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div class="sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Pilih Siswa (Data Kesiswaan) *</label>
                <select name="nis" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
                  <option value="">-- Pilih Siswa --</option>
                  ${students.map((s) => `<option value="${this.esc(s.nis)}" ${String(this.preselectedNis) === String(s.nis) ? "selected" : ""}>[${s.kelas}] ${this.esc(s.nama)} — Poin: ${s.saldoAkhir}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Layanan</label>
                <input type="date" name="tanggal" value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Asas Kerahasiaan</label>
                <select name="kerahasiaan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                  <option value="Rahasia">🔒 Rahasia (Konfidensial)</option>
                  <option value="Terbatas">Terbatas (Wali Kelas/Ortu)</option>
                  <option value="Umum">Umum (Bimbingan Karier)</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis Layanan BK</label>
                <select name="jenisLayanan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                  <option value="Konseling Individu">Konseling Individu</option>
                  <option value="Konseling Kelompok">Konseling Kelompok</option>
                  <option value="Bimbingan Karier">Bimbingan Karier / PKL</option>
                  <option value="Mediasi / PPKSP">Mediasi / Penanganan PPKSP</option>
                  <option value="Konsultasi Orang Tua">Konsultasi Orang Tua</option>
                  <option value="Home Visit">Kunjungan Rumah (Home Visit)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">4 Bidang Layanan POP BK</label>
                <select name="bidang" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                  <option value="Pribadi">Bidang Pribadi</option>
                  <option value="Sosial">Bidang Sosial</option>
                  <option value="Belajar">Bidang Belajar</option>
                  <option value="Karier">Bidang Karier (BMW SMK)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Status Penanganan</label>
                <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                  <option value="Tindak Lanjut">Perlu Tindak Lanjut</option>
                  <option value="Proses">Dalam Proses</option>
                  <option value="Tuntas">Tuntas / Selesai</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Keluhan / Deskripsi Masalah *</label>
                <textarea name="keluhan" rows="2" required placeholder="Tuliskan keluhan siswa atau laporan wali kelas/kesiswaan..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Analisis &amp; Pendekatan BK</label>
                <textarea name="analisis" rows="2" placeholder="Akar masalah dan pendekatan konseling..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-600 mb-1">Rencana Tindak Lanjut (RTL) *</label>
                <textarea name="tindakLanjut" rows="2" required placeholder="Kesepakatan bersama siswa / rencana pemantauan..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"></textarea>
              </div>
            </div>

            <div class="flex justify-end">
              <button type="submit" class="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold">
                Simpan Catatan Konseling
              </button>
            </div>
          </form>
        </div>

        <!-- Daftar Riwayat Konseling -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1 self-start">
              ${["all", "Pribadi", "Sosial", "Belajar", "Karier"].map((b) => `
                <button onclick="BkApp.filterBidang='${b}'; BkApp.render();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${this.filterBidang === b ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">
                  ${b === "all" ? "Semua Bidang" : b}
                </button>
              `).join("")}
            </div>
            <input type="text" value="${this.esc(this.searchSession)}" oninput="BkApp.searchSession=this.value; BkApp.render();" placeholder="Cari nama siswa / keluhan..." class="px-3 py-1.5 rounded-xl border border-slate-300 text-xs w-full sm:w-64">
          </div>

          <div class="space-y-3">
            ${filtered.length === 0 ? `<p class="text-xs text-slate-400 text-center py-6">Belum ada catatan layanan konseling.</p>` : filtered.map((s) => `
              <div class="rounded-2xl border border-slate-200 p-4 bg-slate-50/60 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    ${this.bidangBadge(s.bidang)}
                    <span class="text-xs font-extrabold text-slate-900">${this.esc(s.namaSiswa)}</span>
                    <span class="text-[11px] text-slate-500">(${this.esc(s.kelas)} • ${this.esc(s.jenisLayanan)})</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] font-mono-num text-slate-400">${s.tanggal}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${s.status === "Tuntas" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"}">${this.esc(s.status)}</span>
                    <button onclick="BkApp.handleDeleteSession('${s.id}')" class="text-slate-400 hover:text-rose-600 p-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div class="bg-white p-2.5 rounded-xl border border-slate-200/80"><strong class="text-slate-500 block text-[10px] uppercase mb-0.5">Keluhan / Masalah</strong>${this.esc(s.keluhan)}</div>
                  <div class="bg-white p-2.5 rounded-xl border border-slate-200/80"><strong class="text-slate-500 block text-[10px] uppercase mb-0.5">Analisis BK</strong>${this.esc(s.analisis || "-")}</div>
                  <div class="bg-white p-2.5 rounded-xl border border-slate-200/80"><strong class="text-slate-500 block text-[10px] uppercase mb-0.5">Rencana Tindak Lanjut</strong>${this.esc(s.tindakLanjut)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  },

  handleSaveSession(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const nis = String(fd.get("nis") || "");
    const st = window.BkStore.getStudentByNis(nis);
    if (!st) return;

    window.BkStore.saveSession({
      id: "BK-SES-" + Date.now(),
      tanggal: String(fd.get("tanggal") || new Date().toISOString().slice(0, 10)),
      nis: st.nis,
      namaSiswa: st.nama,
      kelas: st.kelas,
      prodi: st.prodi,
      jenisLayanan: String(fd.get("jenisLayanan") || "Konseling Individu"),
      bidang: String(fd.get("bidang") || "Pribadi"),
      kerahasiaan: String(fd.get("kerahasiaan") || "Rahasia"),
      keluhan: String(fd.get("keluhan") || "").trim(),
      analisis: String(fd.get("analisis") || "").trim(),
      tindakLanjut: String(fd.get("tindakLanjut") || "").trim(),
      status: String(fd.get("status") || "Tindak Lanjut"),
      konselor: window.BkStore.state.config.namaKonselor
    });
    this.preselectedNis = "";
    this.toast(`Catatan konseling untuk ${st.nama} berhasil disimpan!`, "success");
    this.render();
  },

  handleDeleteSession(id) {
    if (!confirm("Hapus catatan konseling ini?")) return;
    window.BkStore.deleteSession(id);
    this.toast("Catatan konseling dihapus.", "warning");
    this.render();
  },

  // ==========================================================================
  // 3. PEMETAAN KARIER BMW SMK (BEKERJA • MELANJUTKAN • WIRAUSAHA)
  // ==========================================================================
  renderBmw() {
    const { students, bmwPlans } = window.BkStore.state;
    const total = Math.max(1, bmwPlans.length);
    const cB = bmwPlans.filter((p) => p.jalur === "Bekerja").length;
    const cM = bmwPlans.filter((p) => p.jalur === "Melanjutkan").length;
    const cW = bmwPlans.filter((p) => p.jalur === "Wirausaha").length;

    return `
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">Pemetaan Karier BMW SMK (Bekerja • Melanjutkan • Wirausaha)</h2>
            <p class="text-xs text-slate-500">Instrumen standar bimbingan karier SMK untuk memetakan minat pasca-lulus, kesiapan PKL, dan BKK.</p>
          </div>
          <button onclick="window.BkStore.exportBmwCsv()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold self-start">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Export CSV BMW
          </button>
        </div>

        <!-- Bar Statistik BMW -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${[
            { label: "Bekerja (Industri / DUDI)", count: cB, pct: Math.round((cB / total) * 100), color: "bg-indigo-600", soft: "bg-indigo-50 text-indigo-700" },
            { label: "Melanjutkan (Kuliah / Vokasi)", count: cM, pct: Math.round((cM / total) * 100), color: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
            { label: "Wirausaha (Mandiri / Startup)", count: cW, pct: Math.round((cW / total) * 100), color: "bg-amber-500", soft: "bg-amber-50 text-amber-800" }
          ].map((x) => `
            <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-2">
              <div class="flex items-center justify-between text-xs font-bold">
                <span class="text-slate-700">${x.label}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-mono-num ${x.soft}">${x.count} Siswa (${bmwPlans.length ? x.pct : 0}%)</span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full ${x.color} rounded-full" style="width:${bmwPlans.length ? x.pct : 0}%"></div>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Form Input Pemetaan BMW -->
        <form onsubmit="BkApp.handleSaveBmw(event)" class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-3.5">
          <h3 class="text-sm font-extrabold text-slate-900">Input / Update Pemetaan Karier Siswa</h3>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Siswa *</label>
              <select name="nis" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50">
                <option value="">-- Pilih Siswa --</option>
                ${students.map((s) => `<option value="${this.esc(s.nis)}">[${s.kelas} • ${s.prodi}] ${this.esc(s.nama)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Jalur BMW *</label>
              <select name="jalur" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                <option value="Bekerja">Bekerja (Industri/Hotel/Agensi)</option>
                <option value="Melanjutkan">Melanjutkan (Kuliah)</option>
                <option value="Wirausaha">Wirausaha (Mandiri)</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Status Kesiapan PKL</label>
              <select name="kesiapanPkl" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
                <option value="Persiapan PKL">Persiapan PKL</option>
                <option value="Sedang PKL">Sedang PKL</option>
                <option value="Selesai PKL (Sangat Baik)">Selesai PKL (Sangat Baik)</option>
                <option value="Selesai PKL (Baik)">Selesai PKL (Baik)</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Target Pekerjaan / Kampus / Bidang Usaha *</label>
              <input type="text" name="target" required placeholder="Contoh: Desainer Grafis / ISI Denpasar / Usaha Kuliner..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Catatan Bimbingan Karier BK</label>
              <input type="text" name="catatan" placeholder="Catatan portofolio, sertifikasi kompetensi, atau rekomendasi BKK..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Simpan Pemetaan BMW</button>
          </div>
        </form>

        <!-- Tabel Pemetaan BMW -->
        <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th class="px-4 py-3">Siswa &amp; Prodi</th>
                  <th class="px-4 py-3">Jalur BMW</th>
                  <th class="px-4 py-3">Target Karier / Studi / Usaha</th>
                  <th class="px-4 py-3">PKL &amp; Catatan BK</th>
                  <th class="px-4 py-3 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${bmwPlans.map((p) => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-4 py-3">
                      <div class="font-bold text-slate-900">${this.esc(p.namaSiswa)}</div>
                      <div class="text-[11px] text-slate-500">${this.esc(p.kelas)} • ${this.esc(p.prodi)}</div>
                    </td>
                    <td class="px-4 py-3">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${p.jalur === "Bekerja" ? "bg-indigo-50 text-indigo-700" : p.jalur === "Melanjutkan" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}">${this.esc(p.jalur)}</span>
                    </td>
                    <td class="px-4 py-3 font-semibold text-slate-800">${this.esc(p.target)}</td>
                    <td class="px-4 py-3 text-slate-600">
                      <div class="text-[11px] font-bold text-slate-700">${this.esc(p.kesiapanPkl)}</div>
                      <div class="text-[11px] text-slate-500">${this.esc(p.catatan || "-")}</div>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <button onclick="window.BkStore.deleteBmwPlan('${this.esc(p.nis)}'); BkApp.render();" class="text-slate-400 hover:text-rose-600 p-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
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

  handleSaveBmw(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    const st = window.BkStore.getStudentByNis(fd.get("nis"));
    if (!st) return;
    window.BkStore.saveBmwPlan({
      nis: st.nis,
      namaSiswa: st.nama,
      kelas: st.kelas,
      prodi: st.prodi,
      jalur: String(fd.get("jalur") || "Bekerja"),
      target: String(fd.get("target") || "").trim(),
      kesiapanPkl: String(fd.get("kesiapanPkl") || "Persiapan PKL"),
      catatan: String(fd.get("catatan") || "").trim()
    });
    event.target.reset();
    this.toast(`Pemetaan karier BMW untuk ${st.nama} tersimpan!`, "success");
    this.render();
  },

  // ==========================================================================
  // 4. CETAK SURAT PANGGILAN ORANG TUA / KONSELING RESMI (SIAP PRINT A4)
  // ==========================================================================
  renderSurat() {
    const { students, config } = window.BkStore.state;
    const st = window.BkStore.getStudentByNis(this.suratNis) || students[0] || null;
    if (st && !this.suratNis) this.suratNis = st.nis;
    const tglUndangan = this.suratTanggal || new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);

    return `
      <div class="space-y-5 max-w-4xl">
        <div class="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-extrabold text-slate-900">Surat Panggilan Orang Tua / Undangan Konseling</h2>
            <p class="text-xs text-slate-500">Format resmi berkop SMK Muhammadiyah Denpasar, siap cetak A4 atau simpan PDF.</p>
          </div>
          <button onclick="window.print()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold self-start">
            <i data-lucide="printer" class="w-4 h-4"></i> Cetak / Simpan PDF
          </button>
        </div>

        <!-- Kontrol Surat -->
        <div class="no-print bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Pilih Siswa</label>
            <select onchange="BkApp.suratNis=this.value; BkApp.render();" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              ${students.map((s) => `<option value="${this.esc(s.nis)}" ${st && s.nis === st.nis ? "selected" : ""}>[${s.kelas}] ${this.esc(s.nama)} (Poin: ${s.saldoAkhir})</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Kehadiran Ortu</label>
            <input type="date" value="${tglUndangan}" onchange="BkApp.suratTanggal=this.value; BkApp.render();" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Keperluan / Agenda</label>
            <input type="text" value="${this.esc(this.suratKeperluan)}" oninput="BkApp.suratKeperluan=this.value;" onblur="BkApp.render();" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
          </div>
        </div>

        <!-- Lembar Surat A4 -->
        <div class="print-letter bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-xs text-slate-900 space-y-6 text-sm leading-relaxed">
          <div class="border-b-4 border-double border-slate-900 pb-4 text-center space-y-0.5">
            <div class="text-xs font-bold uppercase tracking-widest text-slate-600">Majelis Pendidikan Dasar Menengah dan Pendidikan Nonformal</div>
            <div class="text-xl font-black tracking-tight">SMK MUHAMMADIYAH DENPASAR</div>
            <div class="text-xs text-slate-600">Terakreditasi "A" (Unggul) • NPSN: 69987343</div>
            <div class="text-[11px] text-slate-500">Jl. Batanta No. 80, Kota Denpasar - Bali 80113 • Telp: (0361) 422615 • WA: 0851-1930-8504</div>
          </div>

          <div class="flex justify-between text-xs">
            <div>
              <div>Nomor : .../BK/SMKM-DPS/2026</div>
              <div>Perihal : <strong>Undangan Konsultasi Orang Tua / Wali Siswa</strong></div>
            </div>
            <div>Denpasar, ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
          </div>

          <div class="text-xs space-y-1">
            <div>Kepada Yth.</div>
            <div><strong>Bapak / Ibu Orang Tua / Wali dari:</strong></div>
            <div class="pl-4 py-1">
              <div>Nama Siswa : <strong>${this.esc(st ? st.nama : "-")}</strong></div>
              <div>NIS / Kelas : ${this.esc(st ? `${st.nis} / ${st.kelas} (${st.prodi})` : "-")}</div>
              <div>Saldo Poin Kesiswaan : <strong>${st ? st.saldoAkhir : "-"}</strong> (Minus: ${st ? st.minus : 0})</div>
            </div>
            <div>di Tempat</div>
          </div>

          <p class="text-xs"><em>Assalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>
          <p class="text-xs text-justify">
            Sehubungan dengan upaya pembinaan dan pendampingan perkembangan belajar serta kedisiplinan peserta didik di SMK Muhammadiyah Denpasar, kami mengharap kehadiran Bapak/Ibu Orang Tua/Wali siswa pada:
          </p>

          <div class="pl-6 text-xs space-y-1">
            <div>Hari / Tanggal : <strong>${new Date(tglUndangan + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</strong></div>
            <div>Waktu : <strong>09.00 WITA – Selesai</strong></div>
            <div>Tempat : <strong>Ruang Bimbingan &amp; Konseling (BK) SMK Muhammadiyah Denpasar</strong></div>
            <div>Agenda : <strong>${this.esc(this.suratKeperluan)}</strong></div>
          </div>

          <p class="text-xs text-justify">
            Demikian surat undangan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu demi kebaikan masa depan putra/putri kita, kami ucapkan terima kasih.
          </p>
          <p class="text-xs"><em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>

          <div class="grid grid-cols-2 gap-8 pt-6 text-xs text-center">
            <div>
              <div>Mengetahui,</div>
              <div>Kepala SMK Muhammadiyah Denpasar</div>
              <div class="h-16"></div>
              <div class="font-bold underline">${this.esc(config.kepalaSekolah)}</div>
              <div>NBM. ${this.esc(config.nbmKepsek)}</div>
            </div>
            <div>
              <div>Denpasar, ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
              <div>Guru Bimbingan &amp; Konseling (BK)</div>
              <div class="h-16"></div>
              <div class="font-bold underline">${this.esc(config.namaKonselor)}</div>
              <div>Unit BK SMK Muhammadiyah Denpasar</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // 5. LAPORAN & PENGATURAN BK
  // ==========================================================================
  renderLaporan() {
    const { sessions, config } = window.BkStore.state;
    const counts = {
      Pribadi: sessions.filter((s) => s.bidang === "Pribadi").length,
      Sosial: sessions.filter((s) => s.bidang === "Sosial").length,
      Belajar: sessions.filter((s) => s.bidang === "Belajar").length,
      Karier: sessions.filter((s) => s.bidang === "Karier").length
    };

    return `
      <div class="space-y-6 max-w-3xl">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900">Rekap POP BK, Pengaturan &amp; Backup</h2>
          <p class="text-xs text-slate-500">Rekapitulasi 4 bidang layanan BK untuk kebutuhan akreditasi SMK dan pengaturan ambang batas EWS Kesiswaan.</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          ${Object.entries(counts).map(([k, v]) => `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 text-center">
              <div class="text-[11px] font-bold text-slate-500">Bidang ${k}</div>
              <div class="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">${v}</div>
            </div>
          `).join("")}
        </div>

        <form onsubmit="BkApp.handleSaveConfig(event)" class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5">
          <h3 class="text-sm font-extrabold text-slate-900">Pengaturan Unit BK &amp; Ambang EWS Kesiswaan</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Nama Guru BK / Konselor</label>
              <input type="text" name="namaKonselor" value="${this.esc(config.namaKonselor)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs">
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Ambang Poin Prioritas EWS (Default 900)</label>
              <input type="number" name="ambangPoinEws" min="100" max="1000" value="${config.ambangPoinEws}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono-num font-bold">
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Simpan Pengaturan</button>
          </div>
        </form>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900">Ekspor Laporan &amp; Backup Data BK</h3>
          <div class="flex flex-wrap gap-2.5">
            <button onclick="window.BkStore.exportSessionsCsv()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold">Export CSV Layanan Konseling</button>
            <button onclick="window.BkStore.exportBmwCsv()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Export CSV Pemetaan BMW</button>
            <button onclick="window.BkStore.exportBackupJson()" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold">Backup JSON BK</button>
          </div>
        </div>
      </div>
    `;
  },

  handleSaveConfig(event) {
    event.preventDefault();
    const fd = new FormData(event.target);
    window.BkStore.state.config.namaKonselor = String(fd.get("namaKonselor") || "Guru BK SKeMSA").trim();
    window.BkStore.state.config.ambangPoinEws = Number(fd.get("ambangPoinEws")) || 900;
    window.BkStore.save();
    this.toast("Pengaturan Unit BK disimpan!", "success");
    this.render();
  }
};

window.BkApp = BkApp;
document.addEventListener("DOMContentLoaded", () => BkApp.init());
