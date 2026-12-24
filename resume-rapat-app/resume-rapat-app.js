/**
 * ============================================================================
 * APPLICATION LOGIC: SIM RESUME KEGIATAN RAPAT & MONITORING PROKER
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 */

const RAPAT_STORAGE_KEY = "smkm_resume_rapat_v1";

const ROLE_META = {
  kepsek: { label: "Kepala Sekolah", badge: "KEPSEK", canAcc: true },
  kaur: { label: "Kaur / Kaprodi / Unit", badge: "UNIT", canAcc: false },
  sekretaris: { label: "Sekretaris / TU", badge: "NOTULIS", canAcc: false },
  admin: { label: "Super Administrator", badge: "ADMIN", canAcc: true }
};

let appState = {
  role: "kepsek",
  activeTab: "dashboard",
  activeMonth: "Juli 2026",
  school: null,
  items: [],
  notulen: []
};

function esc(val) {
  if (typeof escapeHTML === "function") return escapeHTML(val);
  if (val === null || val === undefined) return "";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getDefaultSchoolProfile() {
  const cfg = typeof SMKM_SHARED_CONFIG !== "undefined" ? SMKM_SHARED_CONFIG.school : null;
  if (cfg) {
    return {
      namaSekolah: cfg.namaSekolah,
      npsn: cfg.npsn,
      akreditasi: "A",
      akreditasiFull: cfg.akreditasi,
      tahunAjaran: cfg.tahunAjaran,
      semester: cfg.semester,
      alamat: cfg.alamat,
      telp: cfg.telp,
      website: cfg.website,
      kepalaSekolah: cfg.kepalaSekolah,
      nbmKepsek: cfg.nbmKepsek
    };
  }
  return {
    namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
    npsn: "69987343",
    akreditasi: "A",
    akreditasiFull: 'TERAKREDITASI "A" (UNGGUL)',
    tahunAjaran: "2026/2027",
    semester: "Ganjil",
    alamat: "Jl. Batanta No. 80, Kota Denpasar - Bali 80113",
    telp: "(0361) 422615",
    website: "https://smkmuhdps.sch.id",
    kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr.",
    nbmKepsek: "1.197.982"
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(RAPAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState.role = parsed.role && ROLE_META[parsed.role] ? parsed.role : "kepsek";
      appState.school = parsed.school || getDefaultSchoolProfile();
      appState.items = Array.isArray(parsed.items) ? parsed.items : JSON.parse(JSON.stringify(RAPAT_DEFAULT_ITEMS));
      appState.notulen = Array.isArray(parsed.notulen) ? parsed.notulen : JSON.parse(JSON.stringify(RAPAT_DEFAULT_NOTULEN));
      return;
    }
  } catch (err) {
    console.warn("Gagal membaca localStorage, menggunakan data default:", err);
  }
  appState.school = getDefaultSchoolProfile();
  appState.items = JSON.parse(JSON.stringify(RAPAT_DEFAULT_ITEMS));
  appState.notulen = JSON.parse(JSON.stringify(RAPAT_DEFAULT_NOTULEN));
  saveState();
}

function saveState() {
  try {
    localStorage.setItem(RAPAT_STORAGE_KEY, JSON.stringify({
      role: appState.role,
      school: appState.school,
      items: appState.items,
      notulen: appState.notulen
    }));
  } catch (err) {
    console.error("Gagal menyimpan state:", err);
  }
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const colors = {
    success: "bg-emerald-600 text-white",
    error: "bg-rose-600 text-white",
    warning: "bg-amber-500 text-white",
    info: "bg-slate-900 text-white"
  };
  const el = document.createElement("div");
  el.className = `px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 transition-all transform translate-y-0 ${colors[type] || colors.info}`;
  el.innerHTML = `<span>${esc(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("hidden");
  el.style.display = "flex";
  el.style.pointerEvents = "auto";
  el.setAttribute("aria-hidden", "false");
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("hidden");
  el.style.display = "none";
  el.style.pointerEvents = "none";
  el.setAttribute("aria-hidden", "true");
}

function getAllPeriodes() {
  const set = new Set(RAPAT_MASTER_PERIODE);
  appState.items.forEach(i => { if (i.periode) set.add(i.periode); });
  appState.notulen.forEach(n => { if (n.periode) set.add(n.periode); });
  return Array.from(set);
}

function getAllBidang() {
  const set = new Set(RAPAT_MASTER_BIDANG);
  appState.items.forEach(i => { if (i.bidang) set.add(i.bidang); });
  return Array.from(set);
}

function formatShortDateID(isoDate) {
  if (!isoDate) return "-";
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const y = parts[0];
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  if (isNaN(m) || m < 0 || m > 11 || isNaN(d)) return isoDate;
  return `${d} ${months[m]} ${y}`;
}

function syncSchoolHeaderUI() {
  const s = appState.school;
  document.getElementById("headerSchoolName").textContent = s.namaSekolah;
  document.getElementById("metaAkreditasi").textContent = s.akreditasi;
  document.getElementById("metaNpsn").textContent = s.npsn;
  document.getElementById("metaTA").textContent = s.tahunAjaran;
  document.getElementById("metaSemester").textContent = s.semester;
  document.getElementById("dashBannerTA").textContent = `Semester ${s.semester} TA ${s.tahunAjaran} • Juli - Desember 2026`;

  document.getElementById("footerSchoolName").textContent = s.namaSekolah;
  document.getElementById("footerNpsn").textContent = s.npsn;
  document.getElementById("footerAkreditasi").textContent = s.akreditasi;
  document.getElementById("footerAlamat").textContent = s.alamat;

  document.getElementById("printKopSchoolName").textContent = s.namaSekolah;
  document.getElementById("printKopAlamat").textContent = `${s.alamat} • Telp: ${s.telp || "(0361) 422615"}`;
  document.getElementById("printKopMeta").textContent = `NPSN: ${s.npsn} • ${s.akreditasiFull || 'TERAKREDITASI "A"'} • Website: ${s.website || "https://smkmuhdps.sch.id"}`;
  document.getElementById("printSignKepsek").textContent = s.kepalaSekolah;
  document.getElementById("printSignNbm").textContent = `NBM: ${s.nbmKepsek}`;

  const roleInfo = ROLE_META[appState.role] || ROLE_META.kepsek;
  document.getElementById("currentUserLabel").textContent = roleInfo.label;
  document.getElementById("headerRoleBadge").textContent = roleInfo.badge;
}

function populateSelectOptions() {
  const bidangList = getAllBidang();
  const periodeList = getAllPeriodes();

  // Dashboard filter
  const dashSel = document.getElementById("dashFilterBidang");
  const curDash = dashSel.value || "ALL";
  dashSel.innerHTML = `<option value="ALL">Semua Bidang / Unit Kerja (Keseluruhan Sekolah)</option>` +
    bidangList.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join("");
  dashSel.value = bidangList.includes(curDash) ? curDash : "ALL";

  // Monitoring filter Bidang
  const monBidang = document.getElementById("monFilterBidang");
  const curMonBidang = monBidang.value || "ALL";
  monBidang.innerHTML = `<option value="ALL">Semua Bidang / Unit</option>` +
    bidangList.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join("");
  monBidang.value = bidangList.includes(curMonBidang) ? curMonBidang : "ALL";

  // Monitoring filter Sifat
  const monSifat = document.getElementById("monFilterSifat");
  const curMonSifat = monSifat.value || "ALL";
  monSifat.innerHTML = `<option value="ALL">Semua Sifat Kegiatan</option>` +
    RAPAT_MASTER_SIFAT.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
  monSifat.value = RAPAT_MASTER_SIFAT.includes(curMonSifat) ? curMonSifat : "ALL";

  // Print filters
  const printPeriode = document.getElementById("printFilterPeriode");
  const curPrintP = printPeriode.value || "Juli 2026";
  printPeriode.innerHTML = `<option value="ALL">Semua Bulan (Semester Ganjil)</option>` +
    periodeList.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join("");
  printPeriode.value = (curPrintP === "ALL" || periodeList.includes(curPrintP)) ? curPrintP : periodeList[0];

  const printBidang = document.getElementById("printFilterBidang");
  const curPrintB = printBidang.value || "ALL";
  printBidang.innerHTML = `<option value="ALL">Semua Bidang / Unit Kerja</option>` +
    bidangList.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join("");
  printBidang.value = bidangList.includes(curPrintB) ? curPrintB : "ALL";

  // Datalist periode
  const dl = document.getElementById("listPeriodeOptions");
  dl.innerHTML = periodeList.map(p => `<option value="${esc(p)}">`).join("");

  // Form item selects
  document.getElementById("itemSifat").innerHTML = RAPAT_MASTER_SIFAT.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
  document.getElementById("itemBidang").innerHTML = bidangList.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join("");
  document.getElementById("itemRapatId").innerHTML = `<option value="">-- Tidak ditautkan --</option>` +
    appState.notulen.map(n => `<option value="${esc(n.id)}">[${esc(n.periode)}] ${esc(n.judul)}</option>`).join("");
}

function updateNavBadges() {
  document.getElementById("badgeTotalItems").textContent = appState.items.length;
  document.getElementById("badgeTotalNotulen").textContent = appState.notulen.length;
}

function toggleAppSidebar(forceClose) {
  const sb = document.getElementById('appSidebar');
  const bd = document.getElementById('sidebarBackdrop');
  if (!sb) return;
  const shouldOpen = forceClose === true ? false : sb.classList.contains('-translate-x-full');
  if (shouldOpen) {
    sb.classList.remove('-translate-x-full');
    if (bd) { bd.classList.remove('hidden'); bd.style.display = 'block'; }
  } else {
    sb.classList.add('-translate-x-full');
    if (bd) { bd.classList.add('hidden'); bd.style.display = 'none'; }
  }
}

function switchTab(tabName) {
  appState.activeTab = tabName;
  const inactiveCls = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
  const activeCls = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 shadow-2xs transition text-left";
  const views = ["dashboard", "monitoring", "notulen", "laporan"];
  views.forEach(v => {
    const viewEl = document.getElementById(`view-${v}`);
    const btnEl = document.getElementById(`tab-btn-${v}`);
    if (v === tabName) {
      if (viewEl) viewEl.classList.remove("hidden");
      if (btnEl) btnEl.className = activeCls;
    } else {
      if (viewEl) viewEl.classList.add("hidden");
      if (btnEl) btnEl.className = inactiveCls;
    }
  });
  if (window.innerWidth < 1024) toggleAppSidebar(true);

  if (tabName === "dashboard") renderDashboard();
  if (tabName === "monitoring") {
    renderMonthPills();
    renderMonitoringTable();
  }
  if (tabName === "notulen") renderNotulenGrid();
  if (tabName === "laporan") renderPrintPreview();

  if (typeof lucide !== "undefined") lucide.createIcons();
}

function selectRole(roleKey) {
  if (!ROLE_META[roleKey]) return;
  appState.role = roleKey;
  saveState();
  syncSchoolHeaderUI();
  closeModal("loginOverlay");
  showToast(`Berhasil beralih peran ke: ${ROLE_META[roleKey].label}`, "success");
  if (appState.activeTab === "monitoring") renderMonitoringTable();
}

/* ============================================================================
 * VIEW 1: DASHBOARD MONITORING
 * ============================================================================ */
function renderDashboard() {
  const selectedBidang = document.getElementById("dashFilterBidang").value || "ALL";
  const filtered = selectedBidang === "ALL"
    ? appState.items
    : appState.items.filter(i => i.bidang === selectedBidang);

  const total = filtered.length;
  const selesai = filtered.filter(i => i.status === "Selesai").length;
  const proses = filtered.filter(i => i.status === "Sedang Proses").length;
  const belum = filtered.filter(i => i.status === "Belum Mulai").length;
  const belumAcc = filtered.filter(i => i.accKepsek !== "ACC").length;
  const pct = total > 0 ? Math.round((selesai / total) * 100) : 0;

  document.getElementById("kpiTotalTugas").textContent = total;
  document.getElementById("kpiTotalLabel").textContent = selectedBidang === "ALL" ? "Seluruh Unit Kerja" : selectedBidang;
  document.getElementById("kpiSelesai").textContent = selesai;
  document.getElementById("kpiPersenCapaian").textContent = `${pct}% Capaian`;
  document.getElementById("kpiProses").textContent = proses;
  document.getElementById("kpiBelumMulai").textContent = belum;
  document.getElementById("kpiBelumAcc").textContent = belumAcc;
  document.getElementById("dashActiveBidangBadge").textContent = selectedBidang === "ALL" ? "Semua Bidang / Unit Kerja" : selectedBidang;

  // Monthly Table
  const periodes = getAllPeriodes();
  const tbody = document.getElementById("dashMonthlyTableBody");
  tbody.innerHTML = periodes.map(p => {
    const pItems = filtered.filter(i => i.periode === p);
    const pTot = pItems.length;
    const pSel = pItems.filter(i => i.status === "Selesai").length;
    const pPro = pItems.filter(i => i.status === "Sedang Proses").length;
    const pBel = pItems.filter(i => i.status === "Belum Mulai").length;
    const pAcc = pItems.filter(i => i.accKepsek !== "ACC").length;
    const pPct = pTot > 0 ? Math.round((pSel / pTot) * 100) : 0;
    const barColor = pPct >= 80 ? "bg-emerald-500" : pPct >= 40 ? "bg-amber-500" : "bg-rose-500";

    return `
      <tr onclick="jumpToMonth('${esc(p)}')" class="hover:bg-indigo-50/50 cursor-pointer transition">
        <td class="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
          <span class="w-2 h-2 rounded-full ${pTot > 0 ? 'bg-indigo-500' : 'bg-slate-300'}"></span>
          ${esc(p)}
        </td>
        <td class="py-3 px-4 text-center font-mono font-bold text-slate-800">${pTot}</td>
        <td class="py-3 px-4 text-center font-mono font-bold text-emerald-600">${pSel}</td>
        <td class="py-3 px-4 text-center font-mono font-bold text-amber-600">${pPro}</td>
        <td class="py-3 px-4 text-center font-mono font-bold text-slate-500">${pBel}</td>
        <td class="py-3 px-4 text-center font-mono font-bold ${pAcc > 0 ? 'text-rose-600' : 'text-slate-400'}">${pAcc}</td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-2">
            <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="${barColor} h-full rounded-full transition-all" style="width: ${pPct}%"></div>
            </div>
            <span class="font-mono font-bold text-slate-700 w-10 text-right">${pPct}%</span>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  document.getElementById("dashMonthlyTableFoot").innerHTML = `
    <tr>
      <td class="py-3 px-4 uppercase tracking-wide">TOTAL RESUME (SEMESTER ${esc(appState.school.semester.toUpperCase())})</td>
      <td class="py-3 px-4 text-center font-mono">${total}</td>
      <td class="py-3 px-4 text-center font-mono text-emerald-300">${selesai}</td>
      <td class="py-3 px-4 text-center font-mono text-amber-300">${proses}</td>
      <td class="py-3 px-4 text-center font-mono text-slate-300">${belum}</td>
      <td class="py-3 px-4 text-center font-mono text-rose-300">${belumAcc}</td>
      <td class="py-3 px-4 font-mono">${pct}% Capaian Keseluruhan</td>
    </tr>
  `;

  // Breakdown per Bidang
  const bidangContainer = document.getElementById("dashBidangBreakdown");
  bidangContainer.innerHTML = getAllBidang().map(b => {
    const bItems = appState.items.filter(i => i.bidang === b);
    const bTot = bItems.length;
    const bSel = bItems.filter(i => i.status === "Selesai").length;
    const bPct = bTot > 0 ? Math.round((bSel / bTot) * 100) : 0;
    return `
      <div onclick="document.getElementById('dashFilterBidang').value='${esc(b)}'; renderDashboard();" class="p-3 rounded-2xl border ${selectedBidang === b ? 'border-indigo-500 bg-indigo-50/40' : 'border-slate-200 hover:border-indigo-300'} cursor-pointer transition space-y-1.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-slate-800 truncate">${esc(b)}</span>
          <span class="font-mono font-bold text-slate-600">${bSel}/${bTot} (${bPct}%)</span>
        </div>
        <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div class="bg-indigo-600 h-full rounded-full" style="width: ${bPct}%"></div>
        </div>
      </div>
    `;
  }).join("");

  // Breakdown Sifat Kegiatan
  const sifatContainer = document.getElementById("dashSifatBreakdown");
  sifatContainer.innerHTML = RAPAT_MASTER_SIFAT.map(s => {
    const sCount = filtered.filter(i => i.sifat === s).length;
    const sPct = total > 0 ? Math.round((sCount / total) * 100) : 0;
    return `
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-700">${esc(s)}</span>
          <span class="font-mono font-bold text-slate-900">${sCount} (${sPct}%)</span>
        </div>
        <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div class="bg-emerald-500 h-full rounded-full" style="width: ${sPct}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

function jumpToMonth(periode) {
  appState.activeMonth = periode;
  const selBidang = document.getElementById("dashFilterBidang").value;
  if (selBidang && selBidang !== "ALL") {
    document.getElementById("monFilterBidang").value = selBidang;
  }
  switchTab("monitoring");
}

/* ============================================================================
 * VIEW 2: MONITORING & TINDAK LANJUT BULANAN
 * ============================================================================ */
function renderMonthPills() {
  const periodes = ["ALL", ...getAllPeriodes()];
  const container = document.getElementById("monitoringMonthPills");
  container.innerHTML = periodes.map(p => {
    const isActive = appState.activeMonth === p;
    const label = p === "ALL" ? "Semua Bulan" : p;
    const count = p === "ALL" ? appState.items.length : appState.items.filter(i => i.periode === p).length;
    return `
      <button onclick="selectMonitoringMonth('${esc(p)}')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${isActive ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
        <span>${esc(label)}</span>
        <span class="px-1.5 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-700'}">${count}</span>
      </button>
    `;
  }).join("");
}

function selectMonitoringMonth(periode) {
  appState.activeMonth = periode;
  renderMonthPills();
  renderMonitoringTable();
}

function getStatusBadgeClass(status) {
  if (status === "Selesai") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (status === "Sedang Proses") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function getSifatBadgeClass(sifat) {
  if (sifat === "Hasil Rapat Bulanan") return "bg-indigo-50 text-indigo-700 border-indigo-200";
  if (sifat === "Instruksi Harian") return "bg-rose-50 text-rose-700 border-rose-200";
  if (sifat === "Instruksi Mingguan") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-emerald-50 text-emerald-700 border-emerald-200";
}

function renderMonitoringTable() {
  const search = (document.getElementById("monSearch").value || "").toLowerCase().trim();
  const fBidang = document.getElementById("monFilterBidang").value;
  const fSifat = document.getElementById("monFilterSifat").value;
  const fStatus = document.getElementById("monFilterStatus").value;
  const fAcc = document.getElementById("monFilterAcc").value;

  const baseList = appState.activeMonth === "ALL"
    ? appState.items
    : appState.items.filter(i => i.periode === appState.activeMonth);

  // Update month summary
  document.getElementById("monPeriodSubtitle").textContent =
    `PERIODE: ${appState.activeMonth === "ALL" ? "SEMUA BULAN (JULI - DESEMBER 2026)" : appState.activeMonth.toUpperCase()} • DILAPORKAN KEPADA: MAJELIS DIKDASMEN`;
  document.getElementById("monCountSelesai").textContent = `✅ Selesai: ${baseList.filter(i => i.status === "Selesai").length}`;
  document.getElementById("monCountProses").textContent = `⏳ Proses: ${baseList.filter(i => i.status === "Sedang Proses").length}`;
  document.getElementById("monCountBelum").textContent = `🕒 Belum: ${baseList.filter(i => i.status === "Belum Mulai").length}`;
  document.getElementById("monCountAcc").textContent = `🛡️ ACC: ${baseList.filter(i => i.accKepsek === "ACC").length}`;

  const filtered = baseList.filter(i => {
    if (fBidang !== "ALL" && i.bidang !== fBidang) return false;
    if (fSifat !== "ALL" && i.sifat !== fSifat) return false;
    if (fStatus !== "ALL" && i.status !== fStatus) return false;
    if (fAcc !== "ALL" && i.accKepsek !== fAcc) return false;
    if (search) {
      const hay = `${i.agenda} ${i.actionPlan} ${i.pic} ${i.keterangan} ${i.bidang} ${i.periode}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const tbody = document.getElementById("monitoringTableBody");
  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="12" class="py-10 text-center text-slate-400">
          Tidak ada data agenda atau instruksi yang sesuai dengan filter saat ini.
        </td>
      </tr>
    `;
    return;
  }

  const canAcc = ROLE_META[appState.role]?.canAcc;

  tbody.innerHTML = filtered.map((item, idx) => {
    const statusCls = getStatusBadgeClass(item.status);
    const sifatCls = getSifatBadgeClass(item.sifat);
    const isAcc = item.accKepsek === "ACC";
    return `
      <tr class="hover:bg-slate-50/80 transition align-top">
        <td class="py-3 px-3 text-center font-mono font-bold text-slate-500">${idx + 1}</td>
        <td class="py-3 px-3 whitespace-nowrap">
          <div class="font-bold text-slate-800">${esc(item.tanggalLabel || formatShortDateID(item.tanggal))}</div>
          <div class="text-[10px] text-slate-400">${esc(item.periode)}</div>
        </td>
        <td class="py-3 px-3">
          <span class="inline-block px-2 py-0.5 rounded-lg border text-[10px] font-bold ${sifatCls}">${esc(item.sifat)}</span>
        </td>
        <td class="py-3 px-3 font-bold text-slate-900">${esc(item.agenda)}</td>
        <td class="py-3 px-3">
          <span class="inline-block px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 font-semibold text-[11px]">${esc(item.bidang)}</span>
        </td>
        <td class="py-3 px-3 text-slate-700 leading-relaxed">${esc(item.actionPlan)}</td>
        <td class="py-3 px-3 font-semibold text-slate-800">${esc(item.pic)}</td>
        <td class="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">${esc(item.deadline)}</td>
        <td class="py-3 px-3">
          <select onchange="quickUpdateStatus('${esc(item.id)}', this.value)" class="w-full px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${statusCls}">
            <option value="Selesai" ${item.status === "Selesai" ? "selected" : ""}>✅ Selesai</option>
            <option value="Sedang Proses" ${item.status === "Sedang Proses" ? "selected" : ""}>⏳ Sedang Proses</option>
            <option value="Belum Mulai" ${item.status === "Belum Mulai" ? "selected" : ""}>🕒 Belum Mulai</option>
          </select>
        </td>
        <td class="py-3 px-3 text-slate-600">${esc(item.keterangan || "-")}</td>
        <td class="py-3 px-3 text-center">
          <button onclick="quickToggleAcc('${esc(item.id)}')" ${canAcc ? "" : 'title="Hanya Kepala Sekolah / Admin yang dapat mengubah ACC"'} class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${isAcc ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'}">
            ${isAcc ? "✓ ACC" : "Menunggu"}
          </button>
        </td>
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <div class="inline-flex items-center gap-1">
            <button onclick="openModalItem('${esc(item.id)}')" class="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition" title="Edit Agenda">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="deleteItem('${esc(item.id)}')" class="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition" title="Hapus Agenda">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  if (typeof lucide !== "undefined") lucide.createIcons();
}

function quickUpdateStatus(id, newStatus) {
  const item = appState.items.find(i => i.id === id);
  if (!item) return;
  item.status = newStatus;
  saveState();
  renderMonitoringTable();
  showToast(`Status "${item.agenda}" diubah menjadi ${newStatus}`, "success");
}

function quickToggleAcc(id) {
  if (!ROLE_META[appState.role]?.canAcc) {
    showToast("Silakan beralih ke peran Kepala Sekolah atau Admin untuk memberikan ACC.", "warning");
    return;
  }
  const item = appState.items.find(i => i.id === id);
  if (!item) return;
  item.accKepsek = item.accKepsek === "ACC" ? "Menunggu" : "ACC";
  saveState();
  renderMonitoringTable();
  showToast(`ACC Kepsek untuk "${item.agenda}": ${item.accKepsek}`, "info");
}

function openModalItem(id = null, presetNotulenId = "") {
  populateSelectOptions();
  const form = document.getElementById("formItem");
  form.reset();

  if (id) {
    const item = appState.items.find(i => i.id === id);
    if (!item) return;
    document.getElementById("modalItemTitle").textContent = "Edit Agenda / Instruksi Rapat";
    document.getElementById("itemId").value = item.id;
    document.getElementById("itemPeriode").value = item.periode;
    document.getElementById("itemTanggal").value = item.tanggal || "";
    document.getElementById("itemDeadline").value = item.deadline;
    document.getElementById("itemSifat").value = item.sifat;
    document.getElementById("itemBidang").value = item.bidang;
    document.getElementById("itemAgenda").value = item.agenda;
    document.getElementById("itemActionPlan").value = item.actionPlan;
    document.getElementById("itemPic").value = item.pic;
    document.getElementById("itemStatus").value = item.status;
    document.getElementById("itemAcc").value = item.accKepsek;
    document.getElementById("itemKeterangan").value = item.keterangan || "";
    document.getElementById("itemRapatId").value = item.rapatId || "";
  } else {
    document.getElementById("modalItemTitle").textContent = "Tambah Agenda / Instruksi Rapat";
    document.getElementById("itemId").value = "";
    const defaultPeriode = appState.activeMonth !== "ALL" ? appState.activeMonth : "Juli 2026";
    document.getElementById("itemPeriode").value = defaultPeriode;
    document.getElementById("itemTanggal").value = new Date().toISOString().slice(0, 10);
    if (presetNotulenId) {
      const notulen = appState.notulen.find(n => n.id === presetNotulenId);
      if (notulen) {
        document.getElementById("itemPeriode").value = notulen.periode;
        document.getElementById("itemTanggal").value = notulen.tanggal;
        document.getElementById("itemRapatId").value = notulen.id;
        document.getElementById("itemSifat").value = "Hasil Rapat Bulanan";
      }
    }
  }
  openModal("modalItem");
}

function saveItemForm(e) {
  e.preventDefault();
  const id = document.getElementById("itemId").value;
  const tanggal = document.getElementById("itemTanggal").value;
  const payload = {
    id: id || `RPT-${Date.now()}`,
    periode: document.getElementById("itemPeriode").value.trim(),
    tanggal,
    tanggalLabel: formatShortDateID(tanggal),
    sifat: document.getElementById("itemSifat").value,
    agenda: document.getElementById("itemAgenda").value.trim(),
    bidang: document.getElementById("itemBidang").value,
    actionPlan: document.getElementById("itemActionPlan").value.trim(),
    pic: document.getElementById("itemPic").value.trim(),
    deadline: document.getElementById("itemDeadline").value.trim(),
    status: document.getElementById("itemStatus").value,
    keterangan: document.getElementById("itemKeterangan").value.trim(),
    accKepsek: document.getElementById("itemAcc").value,
    rapatId: document.getElementById("itemRapatId").value
  };

  if (id) {
    const idx = appState.items.findIndex(i => i.id === id);
    if (idx !== -1) appState.items[idx] = payload;
    showToast("Agenda berhasil diperbarui.", "success");
  } else {
    appState.items.unshift(payload);
    showToast("Agenda baru berhasil ditambahkan.", "success");
  }

  saveState();
  populateSelectOptions();
  updateNavBadges();
  closeModal("modalItem");

  if (appState.activeTab === "dashboard") renderDashboard();
  if (appState.activeTab === "monitoring") {
    renderMonthPills();
    renderMonitoringTable();
  }
  if (appState.activeTab === "notulen") renderNotulenGrid();
}

function deleteItem(id) {
  const item = appState.items.find(i => i.id === id);
  if (!item) return;
  if (!confirm(`Hapus agenda "${item.agenda}"?`)) return;
  appState.items = appState.items.filter(i => i.id !== id);
  saveState();
  populateSelectOptions();
  updateNavBadges();
  renderMonthPills();
  renderMonitoringTable();
  showToast("Agenda berhasil dihapus.", "info");
}

/* ============================================================================
 * VIEW 3: NOTULEN SESI RAPAT
 * ============================================================================ */
function renderNotulenGrid() {
  const grid = document.getElementById("notulenCardsGrid");
  if (appState.notulen.length === 0) {
    grid.innerHTML = `<div class="col-span-2 bg-white p-10 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">Belum ada notulen rapat. Klik "Buat Notulen Rapat Baru" untuk menambahkan.</div>`;
    return;
  }

  grid.innerHTML = appState.notulen.map(n => {
    const linkedItems = appState.items.filter(i => i.rapatId === n.id);
    const doneCount = linkedItems.filter(i => i.status === "Selesai").length;
    const pesertaBadges = (Array.isArray(n.peserta) ? n.peserta : []).map(p =>
      `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">${esc(p)}</span>`
    ).join("");

    return `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold">${esc(n.periode)}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">${esc(n.jenis)}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button onclick="openModalNotulen('${esc(n.id)}')" class="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 transition" title="Edit Notulen"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
              <button onclick="deleteNotulen('${esc(n.id)}')" class="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 transition" title="Hapus Notulen"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>

          <div>
            <h3 class="text-sm font-extrabold text-slate-900 leading-snug">${esc(n.judul)}</h3>
            <div class="text-[11px] text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
              <span>📅 ${esc(formatShortDateID(n.tanggal))} (${esc(n.waktu || "-")})</span>
              <span>📍 ${esc(n.tempat || "-")}</span>
            </div>
            <div class="text-[11px] text-slate-600 mt-1">
              <strong>Pimpinan:</strong> ${esc(n.pimpinan || "-")} &bull; <strong>Notulis:</strong> ${esc(n.notulis || "-")}
            </div>
          </div>

          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed">
            <div class="text-[10px] font-extrabold text-slate-500 uppercase mb-1">Ringkasan Keputusan Rapat</div>
            ${esc(n.ringkasan)}
          </div>

          <div class="flex flex-wrap gap-1">${pesertaBadges}</div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div class="text-xs font-bold text-slate-700">
            Tindak Lanjut: <span class="text-indigo-600 font-mono">${linkedItems.length} item</span>
            <span class="text-emerald-600 text-[11px]">(${doneCount} selesai)</span>
          </div>
          <button onclick="openModalItem(null, '${esc(n.id)}')" class="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-[11px] font-bold transition flex items-center gap-1">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i> Tambah Tindak Lanjut
          </button>
        </div>
      </div>
    `;
  }).join("");

  if (typeof lucide !== "undefined") lucide.createIcons();
}

function openModalNotulen(id = null) {
  const form = document.getElementById("formNotulen");
  form.reset();
  if (id) {
    const n = appState.notulen.find(x => x.id === id);
    if (!n) return;
    document.getElementById("modalNotulenTitle").textContent = "Edit Notulen Sesi Rapat";
    document.getElementById("notulenId").value = n.id;
    document.getElementById("notulenPeriode").value = n.periode;
    document.getElementById("notulenTanggal").value = n.tanggal;
    document.getElementById("notulenWaktu").value = n.waktu || "";
    document.getElementById("notulenJudul").value = n.judul;
    document.getElementById("notulenJenis").value = n.jenis || "Rapat Bulanan";
    document.getElementById("notulenTempat").value = n.tempat || "";
    document.getElementById("notulenPimpinan").value = n.pimpinan || "";
    document.getElementById("notulenNotulis").value = n.notulis || "";
    document.getElementById("notulenPeserta").value = (n.peserta || []).join(", ");
    document.getElementById("notulenRingkasan").value = n.ringkasan;
  } else {
    document.getElementById("modalNotulenTitle").textContent = "Buat Notulen Sesi Rapat";
    document.getElementById("notulenId").value = "";
    document.getElementById("notulenTanggal").value = new Date().toISOString().slice(0, 10);
    document.getElementById("notulenPimpinan").value = `${appState.school.kepalaSekolah} (Kepala Sekolah)`;
  }
  openModal("modalNotulen");
}

function saveNotulenForm(e) {
  e.preventDefault();
  const id = document.getElementById("notulenId").value;
  const pesertaRaw = document.getElementById("notulenPeserta").value;
  const payload = {
    id: id || `NOT-${Date.now()}`,
    periode: document.getElementById("notulenPeriode").value.trim(),
    tanggal: document.getElementById("notulenTanggal").value,
    waktu: document.getElementById("notulenWaktu").value.trim(),
    judul: document.getElementById("notulenJudul").value.trim(),
    jenis: document.getElementById("notulenJenis").value,
    tempat: document.getElementById("notulenTempat").value.trim(),
    pimpinan: document.getElementById("notulenPimpinan").value.trim(),
    notulis: document.getElementById("notulenNotulis").value.trim(),
    peserta: pesertaRaw.split(",").map(s => s.trim()).filter(Boolean),
    ringkasan: document.getElementById("notulenRingkasan").value.trim()
  };

  if (id) {
    const idx = appState.notulen.findIndex(x => x.id === id);
    if (idx !== -1) appState.notulen[idx] = payload;
    showToast("Notulen rapat berhasil diperbarui.", "success");
  } else {
    appState.notulen.unshift(payload);
    showToast("Notulen rapat baru berhasil disimpan.", "success");
  }
  saveState();
  populateSelectOptions();
  updateNavBadges();
  closeModal("modalNotulen");
  renderNotulenGrid();
}

function deleteNotulen(id) {
  const n = appState.notulen.find(x => x.id === id);
  if (!n) return;
  if (!confirm(`Hapus notulen "${n.judul}"?`)) return;
  appState.notulen = appState.notulen.filter(x => x.id !== id);
  saveState();
  populateSelectOptions();
  updateNavBadges();
  renderNotulenGrid();
  showToast("Notulen rapat dihapus.", "info");
}

/* ============================================================================
 * VIEW 4: CETAK LAPORAN MAJELIS (A4 LANDSCAPE)
 * ============================================================================ */
function getFilteredPrintItems() {
  const periode = document.getElementById("printFilterPeriode").value;
  const bidang = document.getElementById("printFilterBidang").value;
  return appState.items.filter(i => {
    if (periode !== "ALL" && i.periode !== periode) return false;
    if (bidang !== "ALL" && i.bidang !== bidang) return false;
    return true;
  });
}

function renderPrintPreview() {
  const periode = document.getElementById("printFilterPeriode").value;
  const bidang = document.getElementById("printFilterBidang").value;
  const tujuan = document.getElementById("printTargetTujuan").value || "MAJELIS DIKDASMEN";

  document.getElementById("printHeaderPeriode").textContent = `Periode: ${periode === "ALL" ? "JULI - DESEMBER 2026" : periode.toUpperCase()}`;
  document.getElementById("printHeaderTujuan").textContent = `Kepada: ${tujuan.toUpperCase()}`;
  document.getElementById("printFilterSummary").textContent = `Bidang / Unit Kerja: ${bidang === "ALL" ? "Semua Bidang / Unit Kerja" : bidang}`;

  const items = getFilteredPrintItems();
  const sel = items.filter(i => i.status === "Selesai").length;
  const pro = items.filter(i => i.status === "Sedang Proses").length;
  const bel = items.filter(i => i.status === "Belum Mulai").length;
  const acc = items.filter(i => i.accKepsek === "ACC").length;

  document.getElementById("printStatusSummary").innerHTML = `
    <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">✅ Selesai: ${sel}</span>
    <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800">⏳ Proses: ${pro}</span>
    <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-800">🕒 Belum: ${bel}</span>
    <span class="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">ACC: ${acc}/${items.length}</span>
  `;

  const tbody = document.getElementById("printTableBody");
  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="11" class="border border-slate-400 py-6 text-center text-slate-500">Tidak ada data untuk filter periode &amp; divisi ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map((item, idx) => `
    <tr class="${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}">
      <td class="border border-slate-400 py-1.5 px-1.5 text-center font-bold">${idx + 1}</td>
      <td class="border border-slate-400 py-1.5 px-1.5 whitespace-nowrap">${esc(item.tanggalLabel || formatShortDateID(item.tanggal))}</td>
      <td class="border border-slate-400 py-1.5 px-1.5">${esc(item.sifat)}</td>
      <td class="border border-slate-400 py-1.5 px-2 font-bold">${esc(item.agenda)}</td>
      <td class="border border-slate-400 py-1.5 px-1.5 font-semibold">${esc(item.bidang)}</td>
      <td class="border border-slate-400 py-1.5 px-2">${esc(item.actionPlan)}</td>
      <td class="border border-slate-400 py-1.5 px-1.5">${esc(item.pic)}</td>
      <td class="border border-slate-400 py-1.5 px-1.5 text-center whitespace-nowrap">${esc(item.deadline)}</td>
      <td class="border border-slate-400 py-1.5 px-1.5 text-center font-bold">${esc(item.status)}</td>
      <td class="border border-slate-400 py-1.5 px-2">${esc(item.keterangan || "-")}</td>
      <td class="border border-slate-400 py-1.5 px-1.5 text-center font-bold">${esc(item.accKepsek)}</td>
    </tr>
  `).join("");
}

/* ============================================================================
 * SETTINGS, BACKUP, RESTORE, EXCEL IMPORT & EXPORT
 * ============================================================================ */
function openSchoolSettingsModal() {
  const s = appState.school;
  document.getElementById("setNamaSekolah").value = s.namaSekolah;
  document.getElementById("setNpsn").value = s.npsn;
  document.getElementById("setAkreditasi").value = s.akreditasi;
  document.getElementById("setTahunAjaran").value = s.tahunAjaran;
  document.getElementById("setSemester").value = s.semester;
  document.getElementById("setAlamat").value = s.alamat;
  document.getElementById("setKepsek").value = s.kepalaSekolah;
  document.getElementById("setNbmKepsek").value = s.nbmKepsek;
  openModal("modalSchoolSettings");
}

function saveSchoolSettings(e) {
  e.preventDefault();
  appState.school = {
    ...appState.school,
    namaSekolah: document.getElementById("setNamaSekolah").value.trim(),
    npsn: document.getElementById("setNpsn").value.trim(),
    akreditasi: document.getElementById("setAkreditasi").value.trim(),
    tahunAjaran: document.getElementById("setTahunAjaran").value.trim(),
    semester: document.getElementById("setSemester").value.trim(),
    alamat: document.getElementById("setAlamat").value.trim(),
    kepalaSekolah: document.getElementById("setKepsek").value.trim(),
    nbmKepsek: document.getElementById("setNbmKepsek").value.trim()
  };
  saveState();
  syncSchoolHeaderUI();
  closeModal("modalSchoolSettings");
  showToast("Profil sekolah & tahun ajaran disimpan.", "success");
}

function openBackupRestoreModal() {
  openModal("modalBackupRestore");
}

function backupRapatToJson() {
  const blob = new Blob([JSON.stringify({
    exportedAt: new Date().toISOString(),
    app: "SIM Resume Rapat SMK Muhammadiyah Denpasar",
    school: appState.school,
    items: appState.items,
    notulen: appState.notulen
  }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Backup_Resume_Rapat_SMKM_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("File backup JSON berhasil diunduh.", "success");
}

function restoreRapatFromJson(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!Array.isArray(data.items)) throw new Error("Format JSON tidak valid (tidak ditemukan array items).");
      appState.items = data.items;
      if (Array.isArray(data.notulen)) appState.notulen = data.notulen;
      if (data.school) appState.school = data.school;
      saveState();
      syncSchoolHeaderUI();
      populateSelectOptions();
      updateNavBadges();
      switchTab(appState.activeTab);
      closeModal("modalBackupRestore");
      showToast(`Berhasil memulihkan ${appState.items.length} data agenda rapat.`, "success");
    } catch (err) {
      showToast(`Gagal restore JSON: ${err.message}`, "error");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function resetRapatToDefault() {
  if (!confirm("Kembalikan seluruh data ke data awal Juli - Desember 2026? Perubahan lokal akan ditimpa.")) return;
  appState.school = getDefaultSchoolProfile();
  appState.items = JSON.parse(JSON.stringify(RAPAT_DEFAULT_ITEMS));
  appState.notulen = JSON.parse(JSON.stringify(RAPAT_DEFAULT_NOTULEN));
  saveState();
  syncSchoolHeaderUI();
  populateSelectOptions();
  updateNavBadges();
  switchTab("dashboard");
  closeModal("modalBackupRestore");
  showToast("Data berhasil dikembalikan ke data master awal.", "success");
}

function mapItemsToSheetRows(items) {
  return items.map((item, idx) => ({
    "No": idx + 1,
    "Periode": item.periode,
    "Tanggal": item.tanggalLabel || formatShortDateID(item.tanggal),
    "Sifat / Jenis Kegiatan": item.sifat,
    "Agenda / Instruksi Kepsek": item.agenda,
    "Bidang / Unit Kerja": item.bidang,
    "Detail Tindak Lanjut (Action Plan)": item.actionPlan,
    "PIC": item.pic,
    "Deadline": item.deadline,
    "Status Progress": item.status,
    "Keterangan / Kendala": item.keterangan || "-",
    "ACC Kepsek": item.accKepsek
  }));
}

function exportAllToExcel() {
  if (typeof XLSX === "undefined") {
    showToast("Library Excel (SheetJS) belum termuat.", "error");
    return;
  }
  const wb = XLSX.utils.book_new();

  // Sheet 1: Resume Dashboard
  const dashRows = getAllPeriodes().map(p => {
    const pItems = appState.items.filter(i => i.periode === p);
    const tot = pItems.length;
    const sel = pItems.filter(i => i.status === "Selesai").length;
    return {
      "Periode Bulan": p,
      "Total Tugas / Instruksi": tot,
      "Selesai": sel,
      "Sedang Proses": pItems.filter(i => i.status === "Sedang Proses").length,
      "Belum Mulai": pItems.filter(i => i.status === "Belum Mulai").length,
      "Belum Di-ACC Kepsek": pItems.filter(i => i.accKepsek !== "ACC").length,
      "Persentase Capaian (%)": tot > 0 ? `${Math.round((sel / tot) * 100)}%` : "0%"
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dashRows), "Dashboard Resume");

  // Sheet 2: Semua Data
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mapItemsToSheetRows(appState.items)), "Semua Agenda");

  // Per-month sheets
  getAllPeriodes().forEach(p => {
    const pItems = appState.items.filter(i => i.periode === p);
    if (pItems.length > 0) {
      const sheetName = p.slice(0, 31);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mapItemsToSheetRows(pItems)), sheetName);
    }
  });

  XLSX.writeFile(wb, `Resume_Kegiatan_Rapat_SMKM_${new Date().toISOString().slice(0, 10)}.xlsx`);
  showToast("File Excel (.xlsx) berhasil diekspor.", "success");
}

function exportPrintReportToExcel() {
  if (typeof XLSX === "undefined") {
    showToast("Library Excel (SheetJS) belum termuat.", "error");
    return;
  }
  const items = getFilteredPrintItems();
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mapItemsToSheetRows(items)), "Laporan Majelis");
  XLSX.writeFile(wb, `Laporan_Majelis_SMKM_${new Date().toISOString().slice(0, 10)}.xlsx`);
  showToast("Laporan terfilter berhasil diekspor ke Excel.", "success");
}

function importExcelFile(event) {
  const file = event.target.files[0];
  if (!file || typeof XLSX === "undefined") return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
      let imported = 0;
      wb.SheetNames.forEach(name => {
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: "" });
        rows.forEach(r => {
          const agenda = r["Agenda / Instruksi Kepsek"] || r["Agenda"] || "";
          if (!agenda) return;
          appState.items.push({
            id: `RPT-IMP-${Date.now()}-${imported}`,
            periode: r["Periode"] || (RAPAT_MASTER_PERIODE.includes(name) ? name : "Juli 2026"),
            tanggal: "",
            tanggalLabel: String(r["Tanggal"] || "-"),
            sifat: r["Sifat / Jenis Kegiatan"] || "Hasil Rapat Bulanan",
            agenda: String(agenda),
            bidang: r["Bidang / Unit Kerja"] || "Kaur Kurikulum",
            actionPlan: String(r["Detail Tindak Lanjut (Action Plan)"] || r["Action Plan"] || "-"),
            pic: String(r["PIC"] || "-"),
            deadline: String(r["Deadline"] || "-"),
            status: RAPAT_MASTER_STATUS.includes(r["Status Progress"]) ? r["Status Progress"] : "Belum Mulai",
            keterangan: String(r["Keterangan / Kendala"] || "-"),
            accKepsek: r["ACC Kepsek"] === "ACC" ? "ACC" : "Menunggu",
            rapatId: ""
          });
          imported++;
        });
      });
      if (imported === 0) throw new Error("Tidak ada baris agenda yang cocok dengan format kolom.");
      saveState();
      populateSelectOptions();
      updateNavBadges();
      switchTab(appState.activeTab);
      closeModal("modalBackupRestore");
      showToast(`Berhasil mengimpor ${imported} data agenda dari Excel/CSV.`, "success");
    } catch (err) {
      showToast(`Gagal impor file: ${err.message}`, "error");
    }
  };
  reader.readAsArrayBuffer(file);
  event.target.value = "";
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  syncSchoolHeaderUI();
  populateSelectOptions();
  updateNavBadges();
  renderDashboard();
  if (typeof lucide !== "undefined") lucide.createIcons();
});
