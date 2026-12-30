// =========================================================================
// SIM KAUR KURIKULUM & JADWAL PELAJARAN 1 SEMESTER — SMK MUHAMMADIYAH DENPASAR
// =========================================================================

const KUR_STORAGE_KEY = 'smkm_kurikulum_state_v1';
const KUR_KELAS_LIST = ['XA', 'XB', 'XIA', 'XIB', 'XIIA', 'XIIB'];

function getDefaultSmkTimeSlots() {
  return [
    { id: 'S0', label: 'Apel / Pembiasaan', mulai: '07:00', selesai: '07:15', tipe: 'non_kbm' },
    { id: 'S1', label: 'Jam Ke-1', mulai: '07:15', selesai: '07:55', tipe: 'kbm' },
    { id: 'S2', label: 'Jam Ke-2', mulai: '07:55', selesai: '08:35', tipe: 'kbm' },
    { id: 'S3', label: 'Jam Ke-3', mulai: '08:35', selesai: '09:15', tipe: 'kbm' },
    { id: 'S4', label: 'Jam Ke-4', mulai: '09:15', selesai: '09:55', tipe: 'kbm' },
    { id: 'SB1', label: 'Istirahat 1', mulai: '09:55', selesai: '10:15', tipe: 'non_kbm' },
    { id: 'S5', label: 'Jam Ke-5', mulai: '10:15', selesai: '10:55', tipe: 'kbm' },
    { id: 'S6', label: 'Jam Ke-6', mulai: '10:55', selesai: '11:35', tipe: 'kbm' },
    { id: 'S7', label: 'Jam Ke-7', mulai: '11:35', selesai: '12:15', tipe: 'kbm' },
    { id: 'SB2', label: 'Ishoma / Sholat Dzuhur', mulai: '12:15', selesai: '12:40', tipe: 'non_kbm' },
    { id: 'S8', label: 'Jam Ke-8', mulai: '12:40', selesai: '13:20', tipe: 'kbm' },
    { id: 'S9', label: 'Jam Ke-9', mulai: '13:20', selesai: '14:00', tipe: 'kbm' }
  ];
}

function getDefaultSmkDays() {
  return [
    { name: 'Senin', active: true },
    { name: 'Selasa', active: true },
    { name: 'Rabu', active: true },
    { name: 'Kamis', active: true },
    { name: 'Jumat', active: true },
    { name: 'Sabtu', active: true }
  ];
}

let kurState = {
  semester: 'Ganjil',
  aktifSabtu: true,
  days: getDefaultSmkDays(),
  timeSlots: getDefaultSmkTimeSlots(),
  tugas: [
    { id: 'TGS-1', guru: 'Guru Mapel Produktif', username: '', mapel: 'Dasar-Dasar Kejuruan', kelas: 'XA', prodi: 'ALL', ruang: 'Lab DKV', jp: 4 },
    { id: 'TGS-2', guru: 'Guru Bahasa Indonesia', username: '', mapel: 'Bahasa Indonesia', kelas: 'XA', prodi: 'ALL', ruang: 'Ruang Kelas', jp: 3 }
  ],
  // schedule[hari][slotId][kelas] = tugasId
  schedule: {},
  pekan: { total: 22, tidakEfektif: 4 },
  kalpendik: [
    { id: 'AG-1', mulai: '2026-07-13', selesai: '2026-07-15', judul: 'Awal Tahun Ajaran & FORTASI', kategori: 'KBM / Kurikulum' },
    { id: 'AG-2', mulai: '2026-09-21', selesai: '2026-09-26', judul: 'Sumatif Tengah Semester (STS) Ganjil', kategori: 'Ujian / Asesmen' },
    { id: 'AG-3', mulai: '2026-12-07', selesai: '2026-12-12', judul: 'Sumatif Akhir Semester (SAS) Ganjil', kategori: 'Ujian / Asesmen' }
  ]
};

let activeJadwalDay = 'Senin';
let kurPushTimer = null;

function getGlobalTA() {
  try { return (localStorage.getItem('smkm_global_tahun_ajaran') || '2026/2027').trim(); } catch (e) { return '2026/2027'; }
}

function getActiveDays() {
  if (Array.isArray(kurState.days) && kurState.days.length > 0) {
    const act = kurState.days.filter(d => d.active && String(d.name || '').trim()).map(d => d.name.trim());
    if (act.length > 0) return act;
  }
  return ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
}

function applyRealExcelSeed(silent = false) {
  if (!window.SKEMSA_REAL_TUGAS || !window.SKEMSA_REAL_SCHEDULE) return;
  if (!silent && !confirm('Muat ulang seluruh 11 akun guru resmi, pembagian jam mengajar (SK), & jadwal pelajaran Senin–Sabtu (Kelas X, XI, & XII) dari file Excel resmi SMK Muhammadiyah Denpasar?')) {
    return;
  }
  if (window.SkemsaAuth && typeof window.SkemsaAuth.getUsers === 'function') {
    window.SkemsaAuth.getUsers();
  }
  kurState.days = getDefaultSmkDays();
  kurState.timeSlots = JSON.parse(JSON.stringify(window.SKEMSA_REAL_TIMESLOTS_REGULER));
  kurState.timeSlotsXII = JSON.parse(JSON.stringify(window.SKEMSA_REAL_TIMESLOTS_XII));
  kurState.tugas = JSON.parse(JSON.stringify(window.SKEMSA_REAL_TUGAS));
  kurState.schedule = JSON.parse(JSON.stringify(window.SKEMSA_REAL_SCHEDULE));
  kurState.realExcelSeeded = true;
  saveKurState();
  renderAll();
  if (!silent) {
    alert(`Berhasil memuat data resmi SMK Muhammadiyah Denpasar!\n• 11 Akun Login Guru aktif di Portal (password default: skemsa2026)\n• ${kurState.tugas.length} Pembagian Tugas Mapel (termasuk kelas gabungan prodi)\n• Jadwal lengkap Senin–Sabtu untuk Kelas X, XI, dan slot terpisah Kelas XII.`);
  }
}

function loadKurState() {
  try {
    const raw = localStorage.getItem(KUR_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        kurState = {
          semester: p.semester || 'Ganjil',
          aktifSabtu: p.aktifSabtu !== undefined ? !!p.aktifSabtu : true,
          days: Array.isArray(p.days) && p.days.length > 0 ? p.days : getDefaultSmkDays(),
          timeSlots: Array.isArray(p.timeSlots) && p.timeSlots.length > 0 ? p.timeSlots : getDefaultSmkTimeSlots(),
          timeSlotsXI: Array.isArray(p.timeSlotsXI) && p.timeSlotsXI.length > 0 ? p.timeSlotsXI : null,
          timeSlotsXII: Array.isArray(p.timeSlotsXII) && p.timeSlotsXII.length > 0 ? p.timeSlotsXII : getDefaultSmkTimeSlotsXII(),
          timeSlotsJumatX: Array.isArray(p.timeSlotsJumatX) && p.timeSlotsJumatX.length > 0 ? p.timeSlotsJumatX : null,
          timeSlotsJumatXI: Array.isArray(p.timeSlotsJumatXI) && p.timeSlotsJumatXI.length > 0 ? p.timeSlotsJumatXI : null,
          timeSlotsJumatXII: Array.isArray(p.timeSlotsJumatXII) && p.timeSlotsJumatXII.length > 0 ? p.timeSlotsJumatXII : null,
          timeSlotsSabtu: Array.isArray(p.timeSlotsSabtu) && p.timeSlotsSabtu.length > 0 ? p.timeSlotsSabtu : null,
          tugas: Array.isArray(p.tugas) ? p.tugas : kurState.tugas,
          schedule: p.schedule || {},
          pekan: p.pekan || { total: 22, tidakEfektif: 4 },
          kalpendik: Array.isArray(p.kalpendik) ? p.kalpendik : kurState.kalpendik,
          realExcelSeeded: !!p.realExcelSeeded
        };
      }
    }
  } catch (e) { console.warn(e); }
  if (!kurState.realExcelSeeded && window.SKEMSA_REAL_TUGAS) {
    applyRealExcelSeed(true);
  }
  migrateLegacyJumatScheduleIfNeeded();
}

function migrateLegacyJumatScheduleIfNeeded() {
  const jum = kurState.schedule && kurState.schedule['Jumat'];
  if (!jum || typeof jum !== 'object') return;
  let migrated = false;
  for (let i = 1; i <= 7; i++) {
    const oldReg = jum['S' + i];
    if (oldReg && typeof oldReg === 'object') {
      ['XA', 'XB'].forEach(kls => {
        if (oldReg[kls] && !(jum['JUM_X_S' + i] && jum['JUM_X_S' + i][kls])) {
          if (!jum['JUM_X_S' + i]) jum['JUM_X_S' + i] = {};
          jum['JUM_X_S' + i][kls] = oldReg[kls];
          migrated = true;
        }
      });
      ['XIA', 'XIB'].forEach(kls => {
        if (oldReg[kls] && !(jum['JUM_XI_S' + i] && jum['JUM_XI_S' + i][kls])) {
          if (!jum['JUM_XI_S' + i]) jum['JUM_XI_S' + i] = {};
          jum['JUM_XI_S' + i][kls] = oldReg[kls];
          migrated = true;
        }
      });
    }
    const oldXii = jum['XII_S' + i];
    if (oldXii && typeof oldXii === 'object') {
      ['XIIA', 'XIIB'].forEach(kls => {
        if (oldXii[kls] && !(jum['JUM_XII_S' + i] && jum['JUM_XII_S' + i][kls])) {
          if (!jum['JUM_XII_S' + i]) jum['JUM_XII_S' + i] = {};
          jum['JUM_XII_S' + i][kls] = oldXii[kls];
          migrated = true;
        }
      });
    }
  }
  if (migrated) saveKurState(true);
}

function saveKurState(skipCloud) {
  try { localStorage.setItem(KUR_STORAGE_KEY, JSON.stringify(kurState)); } catch (e) {}
  if (!skipCloud) scheduleKurCloudPush();
}

function setKurCloudPill(state, text) {
  const pill = document.getElementById('kurCloudPill');
  const lbl = document.getElementById('kurCloudText');
  if (lbl) lbl.textContent = text;
  if (!pill) return;
  const base = 'px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition';
  if (state === 'ok') pill.className = `${base} bg-emerald-50 text-emerald-700 border-emerald-200`;
  else if (state === 'syncing') pill.className = `${base} bg-indigo-50 text-indigo-700 border-indigo-200`;
  else pill.className = `${base} bg-slate-100 text-slate-600 border-slate-200`;
}

function scheduleKurCloudPush() {
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured() || !navigator.onLine) {
    setKurCloudPill('idle', 'Lokal');
    return;
  }
  setKurCloudPill('syncing', 'Menyimpan...');
  if (kurPushTimer) clearTimeout(kurPushTimer);
  kurPushTimer = setTimeout(async () => {
    try {
      await window.SkemsaCloud.pushSingleKey(KUR_STORAGE_KEY, localStorage.getItem(KUR_STORAGE_KEY) || JSON.stringify(kurState));
      const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      setKurCloudPill('ok', `Cloud ${hm}`);
    } catch (_) {
      setKurCloudPill('idle', 'Lokal');
    }
  }, 2500);
}

async function manualPushKurikulumCloud() {
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
    alert('Cloud Supabase belum dikonfigurasi. Atur melalui Portal SKeMSA → Cloud Supabase.');
    return;
  }
  try {
    setKurCloudPill('syncing', 'Sinkron...');
    await window.SkemsaCloud.pushSingleKey(KUR_STORAGE_KEY, localStorage.getItem(KUR_STORAGE_KEY) || JSON.stringify(kurState));
    const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setKurCloudPill('ok', `Cloud ${hm}`);
  } catch (e) { alert('Gagal sync: ' + e.message); }
}

function toggleKurSidebar(forceClose) {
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

const KUR_TITLES = {
  dashboard: 'Dashboard Kaur Kurikulum & Jadwal Pelajaran',
  jam: 'Pengaturan Slot Jam Pelajaran & Hari Aktif',
  tugas: 'Pembagian Tugas Mengajar Guru & Beban JP (SK)',
  jadwal: 'Penyusunan Jadwal Pelajaran 1 Semester (Anti-Bentrok)',
  kalpendik: 'Kalender Pendidikan & Perhitungan Pekan Efektif',
  supervisi: 'Monitoring Perangkat Ajar & Kesiapan Akreditasi Guru',
  dapodik: 'Data Lengkap Siswa & Operator Dapodik (Terpadu Kesiswaan)'
};

function switchKurTab(tab) {
  const tabs = ['dashboard', 'jam', 'tugas', 'jadwal', 'kalpendik', 'supervisi', 'dapodik'];
  const inactiveCls = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left';
  const activeCls = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 shadow-2xs transition text-left';
  tabs.forEach(t => {
    document.getElementById('view-' + t)?.classList.toggle('hidden', t !== tab);
    const b = document.getElementById('tab-btn-' + t);
    if (b) b.className = (t === tab) ? activeCls : inactiveCls;
  });
  const el = document.getElementById('topbarTitle');
  if (el) el.textContent = KUR_TITLES[tab] || KUR_TITLES.dashboard;
  if (window.innerWidth < 1024) toggleKurSidebar(true);
  renderAll();
}

function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }

function onSemesterChange(val) {
  kurState.semester = val;
  saveKurState();
  renderAll();
}

const KUR_KELAS_X = ['XA', 'XB'];
const KUR_KELAS_XI = ['XIA', 'XIB'];
const KUR_KELAS_REGULER = ['XA', 'XB', 'XIA', 'XIB'];
const KUR_KELAS_XII = ['XIIA', 'XIIB'];
let activeSlotGroup = 'x';   // 'x' | 'xi' | 'xii' | 'sabtu'
let activeJadwalGroup = 'x'; // 'x' | 'xi' | 'xii'

const DEFAULT_JUMAT_EKSKUL_SLOT = {
  id: 'EK_JUMAT',
  label: 'Ekstrakurikuler Jumat',
  mulai: '13:30',
  selesai: '15:00',
  tipe: 'ekstra'
};

const DEFAULT_EKSKUL_JUMAT_OPTIONS = [
  { id: 'EKS-HW', mapel: 'Ekskul Wajib: Hizbul Wathan (HW)', guru: 'Pembina HW' },
  { id: 'EKS-TS', mapel: 'Ekskul: Tapak Suci Putera Muhammadiyah', guru: 'Pelatih Tapak Suci' },
  { id: 'EKS-FUTSAL', mapel: 'Ekskul: Futsal & Olahraga', guru: 'Pembina Olahraga' },
  { id: 'EKS-DKV', mapel: 'Ekskul: DKV / Fotografi & Multimedia Club', guru: 'Pembina DKV' },
  { id: 'EKS-KUL', mapel: 'Ekskul: Kuliner & Pastry Club', guru: 'Pembina Kuliner' },
  { id: 'EKS-ENG', mapel: 'Ekskul: English & Hospitality Club', guru: 'Pembina Bahasa Inggris' }
];

function getDefaultSmkTimeSlotsXII() {
  return getDefaultSmkTimeSlots().map(s => ({ ...s, id: 'XII_' + s.id }));
}

function getDefaultSmkTimeSlotsSabtu() {
  return [
    { id: 'SAB_S0', label: 'Apel / Tadarus Sabtu', mulai: '07:00', selesai: '07:15', tipe: 'non_kbm' },
    { id: 'S1', label: 'Jam Ke-1 (Sabtu)', mulai: '07:15', selesai: '07:50', tipe: 'kbm' },
    { id: 'S2', label: 'Jam Ke-2 (Sabtu)', mulai: '07:50', selesai: '08:25', tipe: 'kbm' },
    { id: 'S3', label: 'Jam Ke-3 (Sabtu)', mulai: '08:25', selesai: '09:00', tipe: 'kbm' },
    { id: 'SAB_SB1', label: 'Istirahat Khusus Sabtu', mulai: '09:00', selesai: '09:30', tipe: 'non_kbm' },
    { id: 'S4', label: 'Jam Ke-4 (Sabtu)', mulai: '09:30', selesai: '10:05', tipe: 'kbm' },
    { id: 'S5', label: 'Jam Ke-5 (Sabtu)', mulai: '10:05', selesai: '10:40', tipe: 'kbm' },
    { id: 'S6', label: 'Jam Ke-6 (Sabtu)', mulai: '10:40', selesai: '11:15', tipe: 'kbm' },
    { id: 'S7', label: 'Jam Ke-7 / Pembinaan Sabtu', mulai: '11:15', selesai: '12:00', tipe: 'kbm' }
  ];
}

function ensureTimeSlotsXI() {
  if (!Array.isArray(kurState.timeSlotsXI) || kurState.timeSlotsXI.length === 0) {
    kurState.timeSlotsXI = JSON.parse(JSON.stringify(kurState.timeSlots || getDefaultSmkTimeSlots()));
  }
  return kurState.timeSlotsXI;
}

function ensureTimeSlotsXII() {
  if (!Array.isArray(kurState.timeSlotsXII) || kurState.timeSlotsXII.length === 0) {
    kurState.timeSlotsXII = getDefaultSmkTimeSlotsXII();
  }
  return kurState.timeSlotsXII;
}

function getDefaultSmkTimeSlotsJumat(gradeTag, withEkstra = true) {
  const pfx = `JUM_${gradeTag}_`;
  const list = [
    { id: pfx + 'S0', label: `Apel / Dhuha Jumat (${gradeTag})`, mulai: '07:00', selesai: '07:30', tipe: 'non_kbm' },
    { id: pfx + 'S1', label: 'Jam Ke-1 (Jumat)', mulai: '07:30', selesai: '08:05', tipe: 'kbm' },
    { id: pfx + 'S2', label: 'Jam Ke-2 (Jumat)', mulai: '08:05', selesai: '08:40', tipe: 'kbm' },
    { id: pfx + 'S3', label: 'Jam Ke-3 (Jumat)', mulai: '08:40', selesai: '09:15', tipe: 'kbm' },
    { id: pfx + 'SB1', label: 'Istirahat Jumat', mulai: '09:15', selesai: '09:35', tipe: 'non_kbm' },
    { id: pfx + 'S4', label: 'Jam Ke-4 (Jumat)', mulai: '09:35', selesai: '10:10', tipe: 'kbm' },
    { id: pfx + 'S5', label: 'Jam Ke-5 (Jumat)', mulai: '10:10', selesai: '10:45', tipe: 'kbm' },
    { id: pfx + 'S6', label: 'Jam Ke-6 (Jumat)', mulai: '10:45', selesai: '11:20', tipe: 'kbm' }
  ];
  if (withEkstra) {
    list.push({ id: pfx + 'SB2', label: 'Ishoma / Sholat Jumat', mulai: '11:20', selesai: '13:15', tipe: 'non_kbm' });
    list.push({ id: pfx + 'EK1', label: `Pelajaran Ekstra / Ekskul (${gradeTag})`, mulai: '13:15', selesai: '14:45', tipe: 'ekstra' });
  } else {
    // Kelas XII: jam berbeda (selesai sebelum/sesuai jadwal khusus XII, editable bebas)
    list.push({ id: pfx + 'S7', label: 'Jam Ke-7 Khusus XII (Jumat)', mulai: '11:20', selesai: '11:55', tipe: 'kbm' });
  }
  return list;
}

function ensureTimeSlotsJumatX() {
  if (!Array.isArray(kurState.timeSlotsJumatX) || kurState.timeSlotsJumatX.length === 0) {
    kurState.timeSlotsJumatX = getDefaultSmkTimeSlotsJumat('X', true);
  }
  return kurState.timeSlotsJumatX;
}

function ensureTimeSlotsJumatXI() {
  if (!Array.isArray(kurState.timeSlotsJumatXI) || kurState.timeSlotsJumatXI.length === 0) {
    kurState.timeSlotsJumatXI = getDefaultSmkTimeSlotsJumat('XI', true);
  }
  return kurState.timeSlotsJumatXI;
}

function ensureTimeSlotsJumatXII() {
  if (!Array.isArray(kurState.timeSlotsJumatXII) || kurState.timeSlotsJumatXII.length === 0) {
    kurState.timeSlotsJumatXII = getDefaultSmkTimeSlotsJumat('XII', false);
  }
  return kurState.timeSlotsJumatXII;
}

function ensureTimeSlotsSabtu() {
  if (!Array.isArray(kurState.timeSlotsSabtu) || kurState.timeSlotsSabtu.length === 0) {
    kurState.timeSlotsSabtu = getDefaultSmkTimeSlotsSabtu();
  }
  return kurState.timeSlotsSabtu;
}

function getAllCombinedSlotsMap() {
  const slotMap = {};
  (kurState.timeSlots || []).forEach(s => { slotMap[s.id] = s; });
  ensureTimeSlotsXI().forEach(s => { if (!slotMap[s.id]) slotMap[s.id] = s; });
  ensureTimeSlotsXII().forEach(s => { slotMap[s.id] = s; });
  ensureTimeSlotsJumatX().forEach(s => { slotMap[s.id] = s; });
  ensureTimeSlotsJumatXI().forEach(s => { slotMap[s.id] = s; });
  ensureTimeSlotsJumatXII().forEach(s => { slotMap[s.id] = s; });
  ensureTimeSlotsSabtu().forEach(s => { if (!slotMap[s.id]) slotMap[s.id] = s; });
  slotMap[DEFAULT_JUMAT_EKSKUL_SLOT.id] = DEFAULT_JUMAT_EKSKUL_SLOT;
  return slotMap;
}

function getTargetKelasList(kelasVal) {
  const k = String(kelasVal || '').toUpperCase().replace(/\s+/g, '');
  if (k === 'XA+XB') return ['XA', 'XB'];
  if (k === 'XIA+XIB') return ['XIA', 'XIB'];
  if (k === 'XIIA+XIIB') return ['XIIA', 'XIIB'];
  return k ? [k] : [];
}

// =========================================================================
// HELPER MULTI-PRODI / PARALEL PER SEL JADWAL (mendukung 1 string atau array [DKV, KUL, HTL])
function getCellTugasIds(cellVal) {
  if (!cellVal) return [];
  if (Array.isArray(cellVal)) return cellVal.filter(Boolean);
  return [String(cellVal)];
}

function writeCellTugasIds(cellMap, kls, arr) {
  const clean = Array.from(new Set((arr || []).filter(Boolean)));
  if (clean.length === 0) delete cellMap[kls];
  else if (clean.length === 1) cellMap[kls] = clean[0];
  else cellMap[kls] = clean;
}

// DETEKSI BENTROK JADWAL (GURU & RUANG LAB)
// =========================================================================
function detectAllConflicts() {
  const conflicts = [];
  const tugasMap = {};
  (kurState.tugas || []).forEach(t => { tugasMap[t.id] = t; });
  DEFAULT_EKSKUL_JUMAT_OPTIONS.forEach(e => { tugasMap[e.id] = Object.assign({ ruang: 'Lapangan / Lab' }, e); });
  const slotMap = getAllCombinedSlotsMap();

  getActiveDays().forEach(day => {
    const dayObj = kurState.schedule[day] || {};
    Object.keys(dayObj).forEach(slotId => {
      const slot = slotMap[slotId];
      if (!slot || slot.tipe === 'non_kbm') return;
      const kelasObj = dayObj[slotId] || {};
      const guruUsage = {}; // guruName -> { guru, kelas: Set, tugasIds: Set }
      const labUsage = {};  // labName -> { kelas: Set, tugasIds: Set }

      KUR_KELAS_LIST.forEach(kls => {
        getCellTugasIds(kelasObj[kls]).forEach(tId => {
          const t = tugasMap[tId];
          if (!t) return;
          const gKey = String(t.guru || '').trim().toLowerCase();
          if (gKey) {
            if (!guruUsage[gKey]) guruUsage[gKey] = { guru: t.guru, kelas: new Set(), tugasIds: new Set() };
            guruUsage[gKey].kelas.add(kls);
            guruUsage[gKey].tugasIds.add(t.id);
          }
          const rName = String(t.ruang || 'Ruang Kelas').trim();
          if (rName && rName !== 'Ruang Kelas') {
            if (!labUsage[rName]) labUsage[rName] = { kelas: new Set(), tugasIds: new Set() };
            labUsage[rName].kelas.add(kls);
            labUsage[rName].tugasIds.add(t.id);
          }
        });
      });

      Object.values(guruUsage).forEach(u => {
        // Kelas gabungan (XA+XB) memakai 1 tugas.id yang sama -> BUKAN bentrok!
        if (u.tugasIds.size > 1) {
          const kList = Array.from(u.kelas);
          conflicts.push({
            type: 'guru',
            day,
            slotId,
            slotLabel: `${slot.label} (${slot.mulai})`,
            kelasList: kList,
            msg: `Bentrok Guru: ${u.guru} terjadwal bersamaan di ${kList.join(' & ')} pada ${day}, ${slot.label}`
          });
        }
      });

      Object.keys(labUsage).forEach(lab => {
        if (labUsage[lab].tugasIds.size > 1) {
          const kList = Array.from(labUsage[lab].kelas);
          conflicts.push({
            type: 'ruang',
            day,
            slotId,
            slotLabel: `${slot.label} (${slot.mulai})`,
            kelasList: kList,
            msg: `Bentrok Ruang: ${lab} dipakai bersamaan oleh ${kList.join(' & ')} pada ${day}, ${slot.label}`
          });
        }
      });
    });
  });

  return conflicts;
}

function getValidSlotIdsForDay(day) {
  const set = new Set();
  ['x', 'xi', 'xii'].forEach(g => {
    getSlotsForGradeAndDay(g, day).forEach(s => {
      if (s && s.id && s.tipe !== 'non_kbm') set.add(s.id);
    });
  });
  return set;
}

function countScheduledJpByTugas() {
  const counts = {};
  getActiveDays().forEach(day => {
    const dayObj = kurState.schedule[day] || {};
    const validIds = getValidSlotIdsForDay(day);
    Object.keys(dayObj).forEach(slotId => {
      if (!validIds.has(slotId)) return;
      const kelasObj = dayObj[slotId] || {};
      // 1 tugas kelas gabungan (misal XA+XB) pada slot yang sama dihitung 1 JP (bukan 2 JP!)
      const seenInSlot = new Set();
      KUR_KELAS_LIST.forEach(kls => {
        getCellTugasIds(kelasObj[kls]).forEach(tId => {
          if (tId && !seenInSlot.has(tId)) {
            seenInSlot.add(tId);
            counts[tId] = (counts[tId] || 0) + 1;
          }
        });
      });
    });
  });
  return counts;
}

function renderAll() {
  document.getElementById('sidebarTaLabel').textContent = getGlobalTA();
  const semEl = document.getElementById('kurSemesterSelect');
  if (semEl) semEl.value = kurState.semester || 'Ganjil';
  renderDashboard();
  renderTimeSlotsView();
  renderTugasView();
  renderJadwalView();
  renderKalpendikView();
  renderSupervisiView();
  renderDapodikView();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// =========================================================================
// 1. DASHBOARD
// =========================================================================
function renderDashboard() {
  const tugas = kurState.tugas || [];
  const jpCounts = countScheduledJpByTugas();
  const conflicts = detectAllConflicts();

  const guruJp = {};
  let totalTargetJp = 0, totalScheduledJp = 0;
  tugas.forEach(t => {
    const g = t.guru || 'Belum Diisi';
    const sch = jpCounts[t.id] || 0;
    const tgt = Number(t.jp) || 0;
    totalTargetJp += tgt;
    totalScheduledJp += sch;
    if (!guruJp[g]) guruJp[g] = { target: 0, scheduled: 0, mapelCount: 0 };
    guruJp[g].target += tgt;
    guruJp[g].scheduled += sch;
    guruJp[g].mapelCount++;
  });

  const guruKeys = Object.keys(guruJp).sort();
  document.getElementById('kpiKurGuruCount').textContent = `${guruKeys.length} Guru`;
  document.getElementById('kpiKurTugasCount').textContent = `${tugas.length} penugasan kelas-mapel`;
  document.getElementById('kpiKurJpCount').textContent = `${totalScheduledJp} JP`;
  document.getElementById('kpiKurJpTarget').textContent = `Target beban: ${totalTargetJp} JP/minggu`;

  const elBen = document.getElementById('kpiKurBentrok');
  elBen.textContent = `${conflicts.length} Bentrok`;
  elBen.className = `text-2xl font-black font-mono-num mt-1 ${conflicts.length > 0 ? 'text-rose-700' : 'text-emerald-700'}`;

  const ef = Math.max(0, (Number(kurState.pekan?.total) || 22) - (Number(kurState.pekan?.tidakEfektif) || 4));
  document.getElementById('kpiKurPekanEfektif').textContent = `${ef} Pekan`;
  document.getElementById('kpiKurAgendaCount').textContent = `${(kurState.kalpendik || []).length} agenda kalpendik`;

  const bebanBox = document.getElementById('dashBebanGuruBox');
  bebanBox.innerHTML = guruKeys.length === 0
    ? '<div class="py-6 text-center text-slate-400">Belum ada pembagian tugas guru.</div>'
    : guruKeys.map(g => {
      const info = guruJp[g];
      const ok = info.scheduled === info.target;
      return `
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div>
            <div class="font-bold text-slate-900">${g}</div>
            <div class="text-[10.5px] text-slate-500">${info.mapelCount} mapel/kelas</div>
          </div>
          <span class="px-2.5 py-0.5 rounded-full font-mono font-bold text-[10.5px] ${ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${info.scheduled} / ${info.target} JP</span>
        </div>
      `;
    }).join('');

  const benBox = document.getElementById('dashBentrokListBox');
  benBox.innerHTML = conflicts.length === 0
    ? '<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-center">Jadwal Aman — Tidak ditemukan bentrok Guru maupun Ruang Lab!</div>'
    : conflicts.map(c => `<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold">${c.msg}</div>`).join('');
}

// =========================================================================
// 2. SETTING JAM PELAJARAN (TERPISAH: X, XI, XII, JUMAT X/XI/XII, & SABTU)
// =========================================================================
function switchSlotGroup(grp) {
  const valid = ['x', 'xi', 'xii', 'jumat_x', 'jumat_xi', 'jumat_xii', 'sabtu'];
  activeSlotGroup = valid.includes(grp) ? grp : 'x';
  renderTimeSlotsView();
}

function getActiveTimeSlotsArray() {
  if (activeSlotGroup === 'xi') return ensureTimeSlotsXI();
  if (activeSlotGroup === 'xii') return ensureTimeSlotsXII();
  if (activeSlotGroup === 'jumat_x') return ensureTimeSlotsJumatX();
  if (activeSlotGroup === 'jumat_xi') return ensureTimeSlotsJumatXI();
  if (activeSlotGroup === 'jumat_xii') return ensureTimeSlotsJumatXII();
  if (activeSlotGroup === 'sabtu') return ensureTimeSlotsSabtu();
  return kurState.timeSlots || [];
}

function renderTimeSlotsView() {
  ['x', 'xi', 'xii', 'jumat_x', 'jumat_xi', 'jumat_xii', 'sabtu'].forEach(g => {
    const btn = document.getElementById('slotGroupBtn-' + g);
    if (!btn) return;
    if (g === activeSlotGroup) {
      const actBg = g === 'sabtu' ? 'bg-amber-600' : g.startsWith('jumat_') ? 'bg-emerald-600' : 'bg-indigo-600';
      btn.className = `px-2.5 py-2 rounded-xl font-extrabold ${actBg} text-white shadow-2xs transition`;
    } else {
      btn.className = 'px-2.5 py-2 rounded-xl font-bold text-slate-600 hover:bg-white transition';
    }
  });

  const daysBox = document.getElementById('editableDaysContainer');
  if (daysBox) {
    if (!Array.isArray(kurState.days) || kurState.days.length === 0) kurState.days = getDefaultSmkDays();
    daysBox.innerHTML = kurState.days.map((d, i) => `
      <div class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${d.active ? 'bg-white border-indigo-300 shadow-2xs' : 'bg-slate-100 border-slate-200 opacity-60'}">
        <input type="checkbox" ${d.active ? 'checked' : ''} onchange="toggleEditableDay(${i}, this.checked)" class="rounded text-indigo-600">
        <input type="text" value="${d.name}" onchange="renameEditableDay(${i}, this.value)" class="w-20 text-xs font-bold text-slate-800 bg-transparent focus:outline-none focus:bg-indigo-50 rounded px-1">
        ${kurState.days.length > 1 ? `<button type="button" onclick="deleteEditableDay(${i})" class="text-[10px] text-slate-400 hover:text-rose-600 font-bold" title="Hapus hari">&times;</button>` : ''}
      </div>
    `).join('');
  }

  const activeSlots = getActiveTimeSlotsArray();
  const tbody = document.getElementById('timeSlotsTableBody');
  tbody.innerHTML = activeSlots.map((s, idx) => `
    <tr class="${s.tipe === 'ekstra' ? 'bg-violet-50/50' : (s.tipe === 'non_kbm' ? 'bg-amber-50/40' : 'hover:bg-slate-50')}">
      <td class="py-2 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
      <td class="py-2 px-3"><input type="text" value="${s.label}" onchange="updateTimeSlot(${idx},'label',this.value)" class="w-full px-2 py-1 border border-slate-300 rounded-lg font-bold text-slate-800 bg-white"></td>
      <td class="py-2 px-3"><input type="time" value="${s.mulai}" onchange="updateTimeSlot(${idx},'mulai',this.value)" class="w-full px-2 py-1 border border-slate-300 rounded-lg font-mono bg-white"></td>
      <td class="py-2 px-3"><input type="time" value="${s.selesai}" onchange="updateTimeSlot(${idx},'selesai',this.value)" class="w-full px-2 py-1 border border-slate-300 rounded-lg font-mono bg-white"></td>
      <td class="py-2 px-3">
        <select onchange="updateTimeSlot(${idx},'tipe',this.value)" class="w-full px-2 py-1 border border-slate-300 rounded-lg font-bold bg-white">
          <option value="kbm" ${s.tipe === 'kbm' ? 'selected' : ''}>KBM Reguler</option>
          <option value="ekstra" ${s.tipe === 'ekstra' ? 'selected' : ''}>Jam Ekstra / Tambahan</option>
          <option value="non_kbm" ${s.tipe === 'non_kbm' ? 'selected' : ''}>Istirahat / Upacara / Sholat</option>
        </select>
      </td>
      <td class="py-2 px-3 text-right"><button type="button" onclick="deleteTimeSlot(${idx})" class="px-2 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10.5px] font-bold">Hapus</button></td>
    </tr>
  `).join('');
}

function toggleEditableDay(idx, checked) {
  if (!kurState.days[idx]) return;
  kurState.days[idx].active = !!checked;
  const act = getActiveDays();
  if (!act.includes(activeJadwalDay)) activeJadwalDay = act[0] || 'Senin';
  saveKurState();
  renderAll();
}

function renameEditableDay(idx, newName) {
  const clean = String(newName || '').trim();
  if (!clean || !kurState.days[idx]) return;
  const oldName = kurState.days[idx].name;
  if (oldName !== clean && kurState.schedule[oldName]) {
    kurState.schedule[clean] = kurState.schedule[oldName];
    delete kurState.schedule[oldName];
  }
  kurState.days[idx].name = clean;
  if (activeJadwalDay === oldName) activeJadwalDay = clean;
  saveKurState();
  renderAll();
}

function deleteEditableDay(idx) {
  if (kurState.days.length <= 1) return;
  kurState.days.splice(idx, 1);
  const act = getActiveDays();
  if (!act.includes(activeJadwalDay)) activeJadwalDay = act[0] || 'Senin';
  saveKurState();
  renderAll();
}

function addCustomDayPrompt() {
  const name = prompt('Masukkan nama hari tambahan (misal: Minggu / Blok Praktik):');
  if (!name || !name.trim()) return;
  kurState.days.push({ name: name.trim(), active: true });
  saveKurState();
  renderAll();
}

function resetDefaultSmkScheduleSlots() {
  const lblMap = {
    x: 'Kelas X (Sen–Kam)',
    xi: 'Kelas XI (Sen–Kam)',
    xii: 'Kelas XII (Sen–Kam)',
    jumat_x: 'Khusus Jumat Kelas X (+Ekstra)',
    jumat_xi: 'Khusus Jumat Kelas XI (+Ekstra)',
    jumat_xii: 'Khusus Jumat Kelas XII',
    sabtu: 'Khusus Hari Sabtu (Istirahat Sabtu)'
  };
  const lbl = lblMap[activeSlotGroup] || 'Kelas X';
  if (!confirm(`Reset slot jam ${lbl} ke standar bawaan?`)) return;
  if (activeSlotGroup === 'xii') kurState.timeSlotsXII = getDefaultSmkTimeSlotsXII();
  else if (activeSlotGroup === 'xi') kurState.timeSlotsXI = getDefaultSmkTimeSlots();
  else if (activeSlotGroup === 'jumat_x') kurState.timeSlotsJumatX = getDefaultSmkTimeSlotsJumat('X', true);
  else if (activeSlotGroup === 'jumat_xi') kurState.timeSlotsJumatXI = getDefaultSmkTimeSlotsJumat('XI', true);
  else if (activeSlotGroup === 'jumat_xii') kurState.timeSlotsJumatXII = getDefaultSmkTimeSlotsJumat('XII', false);
  else if (activeSlotGroup === 'sabtu') kurState.timeSlotsSabtu = getDefaultSmkTimeSlotsSabtu();
  else {
    kurState.days = getDefaultSmkDays();
    kurState.timeSlots = getDefaultSmkTimeSlots();
    activeJadwalDay = 'Senin';
  }
  saveKurState();
  renderAll();
}

function updateTimeSlot(idx, field, val) {
  const arr = getActiveTimeSlotsArray();
  if (!arr[idx]) return;
  arr[idx][field] = val;
  saveKurState();
  renderJadwalView();
}

function addTimeSlot(tipe = 'kbm') {
  const arr = getActiveTimeSlotsArray();
  const idPrefix = activeSlotGroup === 'xii' ? 'XII_' : activeSlotGroup === 'xi' ? 'XI_' : activeSlotGroup === 'jumat_x' ? 'JUM_X_' : activeSlotGroup === 'jumat_xi' ? 'JUM_XI_' : activeSlotGroup === 'jumat_xii' ? 'JUM_XII_' : activeSlotGroup === 'sabtu' ? 'SAB_' : '';
  const last = arr[arr.length - 1];
  const startTime = last && last.selesai ? last.selesai : '14:00';
  const [hh, mm] = startTime.split(':').map(Number);
  const totalMin = (hh || 14) * 60 + (mm || 0) + 45;
  const endH = String(Math.min(23, Math.floor(totalMin / 60))).padStart(2, '0');
  const endM = String(totalMin % 60).padStart(2, '0');
  const endTime = `${endH}:${endM}`;
  if (tipe === 'ekstra') {
    const nEk = arr.filter(s => s.tipe === 'ekstra').length + 1;
    arr.push({ id: idPrefix + 'EK' + Date.now(), label: `Jam Ekstra ${nEk}`, mulai: startTime, selesai: endTime, tipe: 'ekstra' });
  } else {
    const n = arr.filter(s => s.tipe === 'kbm').length + 1;
    arr.push({ id: idPrefix + 'S' + Date.now(), label: `Jam Ke-${n}`, mulai: startTime, selesai: endTime, tipe: 'kbm' });
  }
  saveKurState();
  renderAll();
}

function deleteTimeSlot(idx) {
  const arr = getActiveTimeSlotsArray();
  if (arr.length <= 1) return;
  arr.splice(idx, 1);
  saveKurState();
  renderAll();
}

function toggleSabtuAktif(checked) {
  kurState.aktifSabtu = !!checked;
  if (!checked && activeJadwalDay === 'Sabtu') activeJadwalDay = 'Senin';
  saveKurState();
  renderAll();
}

// =========================================================================
// 3. PEMBAGIAN TUGAS MENGAJAR (SK) + DIREKTORI GURU PORTAL (NBM)
// =========================================================================
function getPortalUsersList() {
  try {
    const arr = (window.SkemsaAuth && typeof window.SkemsaAuth.getUsers === 'function')
      ? window.SkemsaAuth.getUsers()
      : JSON.parse(localStorage.getItem('smkm_portal_users_v1') || '[]');
    if (!Array.isArray(arr)) return [];
    const nonGuruNames = new Set(['admin', 'bendahara', 'bendahara_ops', 'koperasi', 'tu', 'guru', 'kaprodi_dkv', 'kaprodi_kul', 'kaprodi_htl', 'security', 'satpam', 'kebersihan', 'ob']);
    return arr.filter(u => {
      if (!u) return false;
      const un = String(u.username || '').toLowerCase();
      if (nonGuruNames.has(un)) return false;
      if (window.SkemsaAuth && typeof window.SkemsaAuth.isTeacherAccount === 'function') {
        return window.SkemsaAuth.isTeacherAccount(u);
      }
      return u.staffCategory !== 'staf';
    });
  } catch (_) { return []; }
}

function getGuruNbmResolved(tugasItem) {
  if (!tugasItem) return '';
  const users = getPortalUsersList();
  const byUser = tugasItem.username
    ? users.find(u => String(u.username || '').toLowerCase() === String(tugasItem.username).toLowerCase())
    : null;
  const byName = !byUser && tugasItem.guru
    ? users.find(u => String(u.nama || '').trim().toLowerCase() === String(tugasItem.guru).trim().toLowerCase())
    : null;
  return (byUser && byUser.nbm) || (byName && byName.nbm) || tugasItem.nbm || '';
}

function renderPortalGuruDirectory() {
  const grid = document.getElementById('kurPortalGuruGrid');
  const badge = document.getElementById('kurPortalGuruBadge');
  if (!grid) return;
  const users = getPortalUsersList().filter(u => u && u.username !== 'admin');
  if (badge) badge.textContent = `${users.length} Guru / Staf Portal`;
  if (users.length === 0) {
    grid.innerHTML = '<div class="col-span-full py-4 text-center text-slate-400">Belum ada akun guru di Portal SKeMSA. Buat akun di Portal → Kelola Akun.</div>';
    return;
  }
  const list = kurState.tugas || [];
  grid.innerHTML = users.map(u => {
    const jpTarget = list
      .filter(t => (t.username && u.username && t.username.toLowerCase() === u.username.toLowerCase()) || String(t.guru || '').trim().toLowerCase() === String(u.nama || '').trim().toLowerCase())
      .reduce((a, b) => a + (Number(b.jp) || 0), 0);
    return `
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="font-bold text-slate-900 truncate">${u.nama || u.username}</div>
          <div class="text-[10.5px] text-slate-500 truncate">${u.jabatan || 'Guru'} &bull; NBM: <strong class="font-mono text-indigo-700">${u.nbm || '-'}</strong></div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="px-2 py-0.5 rounded-lg bg-white border border-slate-200 font-mono font-bold text-[10px] text-slate-700">${jpTarget} JP</span>
          <button type="button" onclick="openTugasModalForGuru('${String(u.username || '').replace(/'/g, '')}')" class="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold">+ Tugas</button>
        </div>
      </div>
    `;
  }).join('');
}

function openTugasModalForGuru(username) {
  openTugasModal();
  const users = getPortalUsersList();
  const u = users.find(x => String(x.username || '').toLowerCase() === String(username || '').toLowerCase());
  if (u) {
    document.getElementById('tgsGuruUsername').value = u.username || '';
    document.getElementById('tgsGuruNama').value = u.nama || u.username || '';
    const nbmEl = document.getElementById('tgsGuruNbm');
    if (nbmEl) nbmEl.value = u.nbm || '';
  }
}

function renderTugasView() {
  renderPortalGuruDirectory();
  const jpCounts = countScheduledJpByTugas();
  const tbody = document.getElementById('tugasTableBody');
  const list = kurState.tugas || [];
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada pembagian tugas mengajar.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(t => {
    const sch = jpCounts[t.id] || 0;
    const tgt = Number(t.jp) || 0;
    const nbm = getGuruNbmResolved(t);
    const cls = sch === tgt ? 'bg-emerald-100 text-emerald-800' : (sch > tgt ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800');
    const schDetail = sch > 0 ? buildJadwalSummaryForTugas(t.id) : 'Belum masuk jadwal';
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 px-3"><div class="font-bold text-slate-900">${t.guru}</div><div class="text-[10px] font-mono text-slate-500">${nbm ? 'NBM: ' + nbm + ' • ' : ''}${t.username ? '@' + t.username : 'Manual'}</div></td>
        <td class="py-2.5 px-3 font-semibold text-slate-800">${t.mapel}</td>
        <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-bold text-[10.5px]">${t.kelas}</span> <span class="text-[10px] text-slate-500">${t.prodi}</span></td>
        <td class="py-2.5 px-3 text-slate-600">${t.ruang || 'Ruang Kelas'}</td>
        <td class="py-2.5 px-3 text-center">
          <div class="inline-flex items-center gap-1">
            <span class="px-2 py-0.5 rounded-full font-mono font-bold text-[10.5px] ${cls}" title="Terjadwal ${sch} JP dari Target ${tgt} JP">${sch} /</span>
            <input type="number" min="1" max="40" value="${tgt}" onchange="updateTugasTargetJp('${t.id}', this.value)" title="Ubah langsung Target JP/minggu di sini" class="w-12 px-1.5 py-0.5 rounded-lg border border-slate-300 bg-white text-center font-mono font-bold text-[11px] text-slate-800">
            <span class="text-[10px] font-bold text-slate-500">JP</span>
          </div>
          <div class="text-[9.5px] text-slate-400 mt-0.5 truncate max-w-[170px] mx-auto" title="${schDetail}">${schDetail}</div>
        </td>
        <td class="py-2.5 px-3 text-right space-x-1">
          <button type="button" onclick="openTugasModal('${t.id}')" class="px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10.5px] font-bold">Edit</button>
          <button type="button" onclick="deleteTugas('${t.id}')" class="px-2 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10.5px] font-bold">Hapus</button>
        </td>
      </tr>
    `;
  }).join('');
}

function updateTugasTargetJp(id, val) {
  const item = (kurState.tugas || []).find(t => t.id === id);
  if (!item) return;
  item.jp = Math.max(1, Number(val) || 1);
  saveKurState();
  renderAll();
}

function openTugasModal(id) {
  const users = getPortalUsersList();
  const gSel = document.getElementById('tgsGuruSelect');
  gSel.innerHTML = '<option value="">-- Pilih Akun Guru Portal --</option>' +
    users.map(u => `<option value="${u.username}|${u.nama}|${u.nbm || ''}">${u.nama}${u.nbm ? ' (NBM: ' + u.nbm + ')' : ''} (@${u.username})</option>`).join('');

  const item = id ? kurState.tugas.find(t => t.id === id) : null;
  document.getElementById('tgsId').value = item ? item.id : '';
  document.getElementById('tgsGuruNama').value = item ? item.guru : '';
  document.getElementById('tgsGuruUsername').value = item ? (item.username || '') : '';
  const nbmEl = document.getElementById('tgsGuruNbm');
  if (nbmEl) nbmEl.value = item ? getGuruNbmResolved(item) : '';
  document.getElementById('tgsMapelSelect').value = '';
  document.getElementById('tgsMapelNama').value = item ? item.mapel : '';
  document.getElementById('tgsKelas').value = item ? item.kelas : 'XA';
  document.getElementById('tgsProdi').value = item ? (item.prodi || 'ALL') : 'ALL';
  document.getElementById('tgsRuang').value = item ? (item.ruang || 'Ruang Kelas') : 'Ruang Kelas';
  document.getElementById('tgsJp').value = item ? (item.jp || 4) : 4;
  openModal('modalTugas');
}

function onSelectPortalGuru(val) {
  if (!val) return;
  const [uname, nama, nbm] = val.split('|');
  document.getElementById('tgsGuruUsername').value = uname || '';
  document.getElementById('tgsGuruNama').value = nama || uname || '';
  const nbmEl = document.getElementById('tgsGuruNbm');
  if (nbmEl) nbmEl.value = nbm || '';
}

function submitTugas(e) {
  e.preventDefault();
  const id = document.getElementById('tgsId').value;
  const obj = {
    id: id || ('TGS-' + Date.now()),
    guru: document.getElementById('tgsGuruNama').value.trim(),
    username: document.getElementById('tgsGuruUsername').value.trim(),
    nbm: (document.getElementById('tgsGuruNbm')?.value || '').trim(),
    mapel: document.getElementById('tgsMapelNama').value.trim(),
    kelas: document.getElementById('tgsKelas').value,
    prodi: document.getElementById('tgsProdi').value,
    ruang: document.getElementById('tgsRuang').value,
    jp: Number(document.getElementById('tgsJp').value) || 2
  };
  if (id) {
    const idx = kurState.tugas.findIndex(t => t.id === id);
    if (idx >= 0) kurState.tugas[idx] = obj;
  } else {
    kurState.tugas.push(obj);
  }
  saveKurState();
  closeModal('modalTugas');
  renderAll();
}

function deleteTugas(id) {
  if (!confirm('Hapus tugas mengajar ini? Slot jadwal terkait juga akan dikosongkan.')) return;
  kurState.tugas = kurState.tugas.filter(t => t.id !== id);
  Object.keys(kurState.schedule || {}).forEach(day => {
    Object.keys(kurState.schedule[day] || {}).forEach(sId => {
      KUR_KELAS_LIST.forEach(kls => {
        const rem = getCellTugasIds(kurState.schedule[day][sId][kls]).filter(x => x !== id);
        writeCellTugasIds(kurState.schedule[day][sId], kls, rem);
      });
    });
  });
  saveKurState();
  renderAll();
}

// =========================================================================
// 4. JADWAL PELAJARAN 1 SEMESTER (TERPISAH: X & XI VS KHUSUS KELAS XII)
// =========================================================================
function switchJadwalGroup(grp) {
  activeJadwalGroup = ['x', 'xi', 'xii'].includes(grp) ? grp : 'x';
  renderJadwalView();
}

function getSlotsForGradeAndDay(gradeGrp, dayName) {
  const isSabtu = String(dayName || '').trim().toLowerCase() === 'sabtu';
  const isJumat = String(dayName || '').trim().toLowerCase() === 'jumat';
  if (isSabtu) return [...ensureTimeSlotsSabtu()];
  if (isJumat) {
    if (gradeGrp === 'xii') return [...ensureTimeSlotsJumatXII()];
    if (gradeGrp === 'xi') return [...ensureTimeSlotsJumatXI()];
    return [...ensureTimeSlotsJumatX()];
  }
  if (gradeGrp === 'xii') return [...ensureTimeSlotsXII()];
  if (gradeGrp === 'xi') return [...ensureTimeSlotsXI()];
  return [...(kurState.timeSlots || [])];
}

function renderJadwalView() {
  const days = getActiveDays();
  const tabsEl = document.getElementById('jadwalDayTabs');
  tabsEl.innerHTML = days.map(d => `
    <button type="button" onclick="activeJadwalDay='${d}'; renderJadwalView();" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${activeJadwalDay === d ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${d}${d === 'Jumat' ? ' (Terpisah X/XI/XII)' : (d === 'Sabtu' ? ' (Istirahat Khusus)' : '')}</button>
  `).join('');

  ['x', 'xi', 'xii'].forEach(g => {
    const btn = document.getElementById('jadGroupBtn-' + g);
    if (!btn) return;
    btn.className = g === activeJadwalGroup
      ? 'px-3.5 py-2 rounded-xl font-extrabold bg-slate-900 text-white shadow-2xs transition'
      : 'px-3.5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
  });

  const activeKelasCols = activeJadwalGroup === 'xii' ? KUR_KELAS_XII : activeJadwalGroup === 'xi' ? KUR_KELAS_XI : KUR_KELAS_X;
  const activeSlots = getSlotsForGradeAndDay(activeJadwalGroup, activeJadwalDay);
  const isSabtu = String(activeJadwalDay || '').trim().toLowerCase() === 'sabtu';
  const isJumat = String(activeJadwalDay || '').trim().toLowerCase() === 'jumat';
  const infoLbl = document.getElementById('jadGroupInfoLbl');
  if (infoLbl) {
    const gTxt = activeJadwalGroup === 'xii' ? 'Kelas XII (XIIA & XIIB)' : activeJadwalGroup === 'xi' ? 'Kelas XI (XIA & XIB)' : 'Kelas X (XA & XB)';
    infoLbl.textContent = isSabtu
      ? `${gTxt} • Menggunakan Slot Khusus Hari Sabtu (Istirahat Sabtu)`
      : isJumat
        ? (activeJadwalGroup === 'xii'
            ? `Jumat Khusus ${gTxt} • Slot Jam Terpisah (Editable di Setting Jam → Jumat Kelas XII)`
            : `Jumat Khusus ${gTxt} • Termasuk Slot Pelajaran Ekstra/Ekskul (Terpisah per Angkatan)`)
        : `Menggunakan Slot Jam ${gTxt}`;
  }

  const headRow = document.getElementById('jadwalMatrixHeadRow');
  if (headRow) {
    headRow.innerHTML = `<th class="py-2.5 px-3 w-40">Jam Ke / Waktu</th>` +
      activeKelasCols.map(k => `<th class="py-2.5 px-2 text-center">Kelas ${k}</th>`).join('');
  }

  const conflicts = detectAllConflicts();
  const dayConflicts = conflicts.filter(c => c.day === activeJadwalDay);
  const banner = document.getElementById('jadwalBentrokBanner');
  if (dayConflicts.length > 0) {
    banner.classList.remove('hidden');
    banner.innerHTML = `<span>⚠️ Ditemukan ${dayConflicts.length} bentrok pada hari ${activeJadwalDay}: ${dayConflicts.map(c => c.msg).join(' | ')}</span>`;
  } else {
    banner.classList.add('hidden');
  }

  const conflictCellSet = new Set();
  dayConflicts.forEach(c => {
    c.kelasList.forEach(kls => conflictCellSet.add(`${c.slotId}|${kls}`));
  });

  const dayObj = kurState.schedule[activeJadwalDay] || {};
  const tbody = document.getElementById('jadwalMatrixBody');
  tbody.innerHTML = activeSlots.map(slot => {
    if (slot.tipe === 'non_kbm') {
      return `
        <tr class="bg-amber-50/70">
          <td class="py-2 px-3 font-bold text-amber-900">${slot.label}<span class="block text-[10px] font-mono text-amber-700">${slot.mulai} - ${slot.selesai}</span></td>
          <td colspan="${activeKelasCols.length}" class="py-2 px-3 text-center text-[11px] font-bold uppercase tracking-wider text-amber-800">${slot.label}</td>
        </tr>
      `;
    }
    const isEkstra = slot.tipe === 'ekstra';
    const rowCells = activeKelasCols.map(kls => {
      const rawCell = dayObj[slot.id] ? dayObj[slot.id][kls] : null;
      const curIds = getCellTugasIds(rawCell);
      const displaySlots = Array.isArray(rawCell) ? (rawCell.length ? rawCell : ['']) : (rawCell ? [rawCell] : ['']);
      const isConflict = conflictCellSet.has(`${slot.id}|${kls}`);
      const baseOpts = (kurState.tugas || []).filter(t => getTargetKelasList(t.kelas).includes(kls));
      const opts = isEkstra ? [...DEFAULT_EKSKUL_JUMAT_OPTIONS, ...baseOpts] : baseOpts;

      const selectsHtml = displaySlots.map((curId, sIdx) => `
        <div class="flex items-center gap-1 ${sIdx > 0 ? 'mt-1' : ''}">
          <select onchange="setScheduleCell('${activeJadwalDay}','${slot.id}','${kls}',this.value,${sIdx})" class="flex-1 min-w-0 px-1.5 py-1.5 rounded-xl border text-[11px] font-semibold ${isConflict ? 'border-rose-500 bg-rose-50 text-rose-900 font-bold' : (curId ? (isEkstra ? 'border-violet-300 bg-violet-50 text-violet-900' : (sIdx > 0 ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950' : 'border-indigo-200 bg-indigo-50/50 text-slate-900')) : 'border-slate-200 bg-white text-slate-400')}">
            <option value="">— Kosong —</option>
            ${opts.map(t => `<option value="${t.id}" ${curId === t.id ? 'selected' : ''}>${t.mapel} (${t.guru})${String(t.kelas || '').includes('+') ? ' [Gabung ' + t.kelas + ']' : ''}</option>`).join('')}
          </select>
          ${sIdx > 0 ? `<button type="button" onclick="removeParallelSlot('${activeJadwalDay}','${slot.id}','${kls}',${sIdx})" title="Hapus baris prodi paralel ini" class="px-1.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-black shrink-0 cursor-pointer">✕</button>` : ''}
        </div>
      `).join('');

      const addBtnHtml = curIds.length > 0 && curIds.length < 4
        ? `<button type="button" onclick="addParallelSlot('${activeJadwalDay}','${slot.id}','${kls}')" title="Tambah guru/prodi paralel (misal DKV + Kuliner + Perhotelan di jam yang sama)" class="mt-1 w-full py-0.5 px-2 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 hover:bg-emerald-100/70 text-[10px] font-bold text-emerald-700 transition cursor-pointer">+ Prodi / Paralel</button>`
        : '';

      return `
        <td class="py-1.5 px-1.5 align-top ${isConflict ? 'bg-rose-100' : (isEkstra ? 'bg-violet-50/40' : '')}">
          ${selectsHtml}
          ${addBtnHtml}
        </td>
      `;
    }).join('');
    return `
      <tr class="${isEkstra ? 'bg-violet-50/30' : 'hover:bg-slate-50/60'}">
        <td class="py-2 px-3 font-bold ${isEkstra ? 'text-violet-900' : 'text-slate-800'} whitespace-nowrap">${slot.label}${isEkstra ? ' <span class="px-1.5 py-0.2 rounded bg-violet-100 text-violet-700 text-[9px] font-black uppercase">EKSTRA</span>' : ''}<span class="block text-[10px] font-mono text-slate-400">${slot.mulai} - ${slot.selesai}</span></td>
        ${rowCells}
      </tr>
    `;
  }).join('');
}

function addParallelSlot(day, slotId, kls) {
  if (!kurState.schedule[day]) kurState.schedule[day] = {};
  if (!kurState.schedule[day][slotId]) kurState.schedule[day][slotId] = {};
  const cellMap = kurState.schedule[day][slotId];
  const cur = getCellTugasIds(cellMap[kls]);
  if (cur.length >= 4) return;
  // Buka slot kosong sementara di UI dengan menambahkan placeholder '' pada array
  cellMap[kls] = [...cur, ''];
  renderJadwalView();
}

function removeParallelSlot(day, slotId, kls, sIdx) {
  if (!kurState.schedule[day] || !kurState.schedule[day][slotId]) return;
  const cellMap = kurState.schedule[day][slotId];
  const rawArr = Array.isArray(cellMap[kls]) ? [...cellMap[kls]] : getCellTugasIds(cellMap[kls]);
  const removedId = rawArr[sIdx];
  rawArr.splice(sIdx, 1);
  writeCellTugasIds(cellMap, kls, rawArr);

  // Jika yang dihapus adalah tugas gabungan (misal XA+XB), hapus juga dari kelas pasangannya
  if (removedId) {
    const prevT = (kurState.tugas || []).find(t => t.id === removedId);
    if (prevT && String(prevT.kelas || '').includes('+')) {
      getTargetKelasList(prevT.kelas).forEach(tk => {
        if (tk === kls) return;
        const other = getCellTugasIds(cellMap[tk]).filter(x => x !== removedId);
        writeCellTugasIds(cellMap, tk, other);
      });
    }
  }

  saveKurState();
  renderDashboard();
  renderTugasView();
  renderJadwalView();
}

function setScheduleCell(day, slotId, kls, tugasId, slotIdx = 0) {
  if (!kurState.schedule[day]) kurState.schedule[day] = {};
  if (!kurState.schedule[day][slotId]) kurState.schedule[day][slotId] = {};
  const cellMap = kurState.schedule[day][slotId];

  const curArr = Array.isArray(cellMap[kls]) ? [...cellMap[kls]] : (cellMap[kls] ? [cellMap[kls]] : ['']);
  const prevId = curArr[slotIdx] || '';

  // Bersihkan pasangan kelas gabungan lama bila prevId adalah tugas gabungan (misal XA+XB)
  if (prevId && prevId !== tugasId) {
    const prevT = (kurState.tugas || []).find(t => t.id === prevId);
    if (prevT && String(prevT.kelas || '').includes('+')) {
      getTargetKelasList(prevT.kelas).forEach(tk => {
        const cleaned = getCellTugasIds(cellMap[tk]).filter(x => x !== prevId);
        writeCellTugasIds(cellMap, tk, cleaned);
      });
    }
  }

  if (tugasId) {
    const newT = (kurState.tugas || []).find(t => t.id === tugasId);
    const targets = newT ? getTargetKelasList(newT.kelas) : [kls];
    if (targets.length > 1) {
      // Kelas gabungan (XA+XB): tambahkan ke kedua kelas TANPA menimpa prodi paralel lain!
      targets.forEach(tk => {
        const list = getCellTugasIds(cellMap[tk]).filter(x => x !== prevId);
        if (!list.includes(tugasId)) list.push(tugasId);
        writeCellTugasIds(cellMap, tk, list);
      });
    } else {
      curArr[slotIdx] = tugasId;
      writeCellTugasIds(cellMap, kls, curArr);
    }
  } else {
    curArr.splice(slotIdx, 1);
    writeCellTugasIds(cellMap, kls, curArr);
  }

  saveKurState();
  renderDashboard();
  renderTugasView();
  renderJadwalView();
}

// =========================================================================
// KIRIM PEMBAGIAN MAPEL & JADWAL KE BUKU GURU (PER AKUN GURU)
// =========================================================================
function buildJadwalSummaryForTugas(tugasId) {
  const parts = [];
  const allSlots = Object.values(getAllCombinedSlotsMap());
  getActiveDays().forEach(day => {
    const dayObj = kurState.schedule[day] || {};
    const slotsFound = [];
    allSlots.forEach(slot => {
      const kObj = dayObj[slot.id] || {};
      const matched = KUR_KELAS_LIST.some(kls => getCellTugasIds(kObj[kls]).includes(tugasId));
      if (matched) slotsFound.push(slot.label.replace('Jam Ke-', 'J'));
    });
    if (slotsFound.length > 0) parts.push(`${day} (${slotsFound.join(',')})`);
  });
  return parts.join('; ') || 'Sesuai Jadwal Semester';
}

function syncScheduleToBukuGuru() {
  const tugas = kurState.tugas || [];
  if (tugas.length === 0) { alert('Belum ada pembagian tugas mengajar untuk dikirim.'); return; }
  if (!confirm(`Salurkan ${tugas.length} penugasan mapel & jadwal ke aplikasi Buku Guru?\n(Mapel yang sudah ada tidak akan dihapus; mapel baru akan ditambahkan otomatis).`)) return;

  let added = 0;
  tugas.forEach(t => {
    const clean = t.username ? String(t.username).toLowerCase().replace(/[^a-z0-9_]+/g, '_') : '';
    const storageKey = clean ? `smkm_buku_guru_user_${clean}` : 'smkm_buku_guru_state_v1';
    let bg = { activeAssignmentId: 'ASG-1', assignments: [], studentsByKelas: {}, absensi: {}, nilai: {}, perangkat: {} };
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) bg = JSON.parse(raw);
    } catch (_) {}
    if (!Array.isArray(bg.assignments)) bg.assignments = [];

    const jadwalText = buildJadwalSummaryForTugas(t.id);
    const existing = bg.assignments.find(a => a.mapel === t.mapel && a.kelas === t.kelas);
    if (existing) {
      existing.guru = t.guru;
      existing.jadwal = jadwalText;
      existing.prodi = t.prodi || 'ALL';
    } else {
      const newAsg = {
        id: 'ASG-' + t.id + '-' + Date.now(),
        guru: t.guru,
        mapel: t.mapel,
        kelas: t.kelas,
        prodi: t.prodi || 'ALL',
        customStudentNis: null,
        jadwal: jadwalText,
        weights: { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 }
      };
      bg.assignments.push(newAsg);
      if (!bg.activeAssignmentId) bg.activeAssignmentId = newAsg.id;
      added++;
    }
    const jsonStr = JSON.stringify(bg);
    localStorage.setItem(storageKey, jsonStr);
    if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
      window.SkemsaCloud.pushSingleKey(storageKey, jsonStr).catch(() => {});
    }
  });

  alert(`Berhasil menyalurkan jadwal & ${tugas.length} tugas mengajar (${added} mapel baru ditambahkan) ke Buku Guru!`);
}

// =========================================================================
// 5. KALPENDIK & PEKAN EFEKTIF
// =========================================================================
function renderKalpendikView() {
  document.getElementById('kpTotalPekan').value = kurState.pekan?.total ?? 22;
  document.getElementById('kpTidakEfektif').value = kurState.pekan?.tidakEfektif ?? 4;
  const ef = Math.max(0, (Number(kurState.pekan?.total) || 0) - (Number(kurState.pekan?.tidakEfektif) || 0));
  document.getElementById('kpHasilEfektif').textContent = `${ef} Pekan`;

  const box = document.getElementById('kalpendikListBox');
  const list = kurState.kalpendik || [];
  box.innerHTML = list.length === 0
    ? '<div class="py-6 text-center text-slate-400">Belum ada agenda kalender pendidikan.</div>'
    : list.map(a => `
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <div>
          <div class="font-bold text-slate-900">${a.judul}</div>
          <div class="text-[11px] text-slate-500 font-mono">${a.mulai}${a.selesai ? ' s.d. ' + a.selesai : ''} &bull; <span class="font-sans font-semibold text-amber-700">${a.kategori}</span></div>
        </div>
        <button type="button" onclick="deleteAgenda('${a.id}')" class="text-[10.5px] font-bold text-rose-600">Hapus</button>
      </div>
    `).join('');
}

function savePekanEfektif() {
  kurState.pekan = {
    total: Number(document.getElementById('kpTotalPekan').value) || 0,
    tidakEfektif: Number(document.getElementById('kpTidakEfektif').value) || 0
  };
  saveKurState();
  renderDashboard();
  const ef = Math.max(0, kurState.pekan.total - kurState.pekan.tidakEfektif);
  document.getElementById('kpHasilEfektif').textContent = `${ef} Pekan`;
}

function openAgendaModal() {
  document.getElementById('agMulai').value = new Date().toISOString().split('T')[0];
  document.getElementById('agSelesai').value = '';
  document.getElementById('agJudul').value = '';
  openModal('modalAgenda');
}

function submitAgenda(e) {
  e.preventDefault();
  kurState.kalpendik.push({
    id: 'AG-' + Date.now(),
    mulai: document.getElementById('agMulai').value,
    selesai: document.getElementById('agSelesai').value,
    judul: document.getElementById('agJudul').value.trim(),
    kategori: document.getElementById('agKategori').value
  });
  saveKurState();
  closeModal('modalAgenda');
  renderAll();
}

function deleteAgenda(id) {
  kurState.kalpendik = kurState.kalpendik.filter(a => a.id !== id);
  saveKurState();
  renderAll();
}

// =========================================================================
// 6. MONITORING SUPERVISI & AKREDITASI DARI SEMUA BUKU GURU
// =========================================================================
function renderSupervisiView() {
  const tbody = document.getElementById('supervisiTableBody');
  const rows = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && (k === 'smkm_buku_guru_state_v1' || k.startsWith('smkm_buku_guru_user_'))) {
      try {
        const bg = JSON.parse(localStorage.getItem(k) || '{}');
        (bg.assignments || []).forEach(asg => {
          const pert = Object.keys((bg.absensi && bg.absensi[asg.id]) || {}).length;
          const pr = (bg.perangkat && bg.perangkat[asg.id]) || {};
          const checks = pr.checks || {};
          const files = pr.files || {};
          let done = 0;
          ['kalpendik', 'cp', 'atp', 'prota', 'modul', 'remedial', 'supervisi'].forEach(dk => { if (checks[dk] || files[dk]) done++; });
          if (Number(asg.weights?.kktp) > 0) done++;
          if (pert > 0) done++;
          if (Object.keys((bg.nilai && bg.nilai[asg.id]) || {}).length > 0) done++;
          rows.push({
            guru: asg.guru || '-',
            mapel: asg.mapel || '-',
            kelas: asg.kelas || '-',
            pert,
            done,
            pct: Math.round((done / 10) * 100),
            supervisi: pr.supervisiTgl ? `${pr.supervisiTgl} (${pr.supervisor || '-'})` : 'Belum disupervisi'
          });
        });
      } catch (_) {}
    }
  }

  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada data Buku Guru tersinkron di browser ini.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr class="hover:bg-slate-50">
      <td class="py-2.5 px-3 font-bold text-slate-900">${r.guru}</td>
      <td class="py-2.5 px-3"><div>${r.mapel}</div><div class="text-[10px] text-slate-400">Kelas ${r.kelas}</div></td>
      <td class="py-2.5 px-3 text-center font-mono font-bold text-slate-700">${r.pert}x</td>
      <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.pct >= 80 ? 'bg-emerald-100 text-emerald-800' : (r.pct >= 40 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800')}">${r.done}/10 (${r.pct}%)</span></td>
      <td class="py-2.5 px-3 text-[11px] text-slate-600">${r.supervisi}</td>
    </tr>
  `).join('');
}

// =========================================================================
// 7. DATA LENGKAP SISWA & OPERATOR DAPODIK (TERPADU SIM KESISWAAN)
// =========================================================================
function getMasterStudentsForDapodik() {
  try {
    const raw = localStorage.getItem('kesiswaan_master_students');
    let list = raw ? JSON.parse(raw) : [];
    if ((!Array.isArray(list) || list.length === 0) && typeof masterStudents !== 'undefined' && Array.isArray(masterStudents)) {
      list = JSON.parse(JSON.stringify(masterStudents));
    }
    return Array.isArray(list) ? list : [];
  } catch (_) {
    return [];
  }
}

function saveMasterStudentsFromDapodik(list) {
  try {
    localStorage.setItem('kesiswaan_master_students', JSON.stringify(list));
  } catch (e) {
    alert('Gagal menyimpan data siswa: ' + e.message);
  }
}

function isDapodikMutasi(st) {
  return ['pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti'].includes(String(st || '').toLowerCase());
}

function isDapodikStudentComplete(s) {
  const hasNisn = String(s.nisn || '').trim().length >= 8;
  const hasNik = String(s.nik || '').trim().length >= 12;
  const hasKk = !!(s.berkasKk || (s.linkKk && String(s.linkKk).trim()) || String(s.noKk || '').trim().length >= 12);
  const hasIjazah = !!(s.berkasIjazahSmp || (s.linkIjazahSmp && String(s.linkIjazahSmp).trim()) || String(s.smpIjazah || '').trim().length >= 4);
  return hasNisn && hasNik && hasKk && hasIjazah;
}

function renderDapodikView() {
  const tbody = document.getElementById('dapodikTableBody');
  if (!tbody) return;
  const list = getMasterStudentsForDapodik();
  const fKelas = document.getElementById('dapFilterKelas')?.value || 'AKTIF';
  const fLengkap = document.getElementById('dapFilterKelengkapan')?.value || 'ALL';
  const q = (document.getElementById('dapSearchInput')?.value || '').trim().toLowerCase();

  let cntAktif = 0, cntLengkap = 0, cntKurang = 0, cntMutasi = 0;
  list.forEach(s => {
    const isAl = String(s.status || '').toLowerCase() === 'alumni' || String(s.kelas || '').toLowerCase() === 'alumni';
    const isMut = isDapodikMutasi(s.status);
    if (isAl || isMut) {
      cntMutasi++;
    } else {
      cntAktif++;
      if (isDapodikStudentComplete(s)) cntLengkap++;
      else cntKurang++;
    }
  });

  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('dapKpiAktif', cntAktif);
  setTxt('dapKpiLengkap', cntLengkap);
  setTxt('dapKpiKurang', cntKurang);
  setTxt('dapKpiMutasi', cntMutasi);

  const filtered = list.filter(s => {
    const isAl = String(s.status || '').toLowerCase() === 'alumni' || String(s.kelas || '').toLowerCase() === 'alumni';
    const isMut = isDapodikMutasi(s.status);
    const kls = String(s.kelas || '').replace(/\s+/g, '').toUpperCase();
    if (fKelas === 'AKTIF' && (isAl || isMut)) return false;
    else if (fKelas === 'MUTASI' && !isMut) return false;
    else if (fKelas === 'ALUMNI' && !isAl) return false;
    else if (!['AKTIF', 'MUTASI', 'ALUMNI'].includes(fKelas) && (isAl || isMut || kls !== fKelas)) return false;

    const comp = isDapodikStudentComplete(s);
    if (fLengkap === 'LENGKAP' && !comp) return false;
    if (fLengkap === 'KURANG' && comp) return false;

    if (q) {
      const hay = `${s.nama || ''} ${s.nis || ''} ${s.nisn || ''} ${s.nik || ''} ${s.kelas || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-slate-400">Tidak ada data siswa yang cocok dengan filter ini.</td></tr>';
    return;
  }

  const badgeDoc = (ok, label, url) => {
    const cls = ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-400 border-slate-200';
    if (url && /^https?:\/\//i.test(url)) {
      return `<a href="${url}" target="_blank" class="px-1.5 py-0.5 rounded border text-[9.5px] font-bold ${cls} hover:underline" title="Buka scan ${label}">${label} ✓</a>`;
    }
    return `<span class="px-1.5 py-0.5 rounded border text-[9.5px] font-bold ${cls}">${label}${ok ? ' ✓' : ''}</span>`;
  };

  tbody.innerHTML = filtered.map(s => {
    const st = String(s.status || 'aktif').toLowerCase();
    let stBadge = '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Aktif</span>';
    if (st === 'pindah') stBadge = '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">Pindah</span>';
    else if (st === 'mengundurkan_diri') stBadge = '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">Mundur</span>';
    else if (st === 'dikeluarkan') stBadge = '<span class="px-2 py-0.5 rounded-full bg-rose-200 text-rose-900 text-[10px] font-bold">DO</span>';
    else if (st === 'alumni') stBadge = '<span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">Alumni</span>';

    const okKk = !!(s.berkasKk || s.linkKk || (s.noKk && String(s.noKk).length >= 12));
    const okAkte = !!(s.berkasAkte || s.linkAkte);
    const okSmp = !!(s.berkasIjazahSmp || s.linkIjazahSmp || s.smpIjazah);
    const okSd = !!(s.berkasIjazahSd || s.linkIjazahSd || s.sdIjazah);

    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 px-3 font-mono">
          <div class="font-bold text-slate-800">${s.nis || '-'}</div>
          <div class="text-[10px] ${s.nisn ? 'text-teal-700' : 'text-amber-600'}">${s.nisn || 'NISN kosong'}</div>
        </td>
        <td class="py-2.5 px-3">
          <div class="font-bold text-slate-900">${s.nama || '-'}</div>
          <div class="text-[10px] text-slate-500">Kelas <strong>${s.kelas || '-'}</strong> &bull; ${s.prodi || '-'}</div>
        </td>
        <td class="py-2.5 px-3 font-mono text-[10.5px]">
          <div class="${s.nik ? 'text-slate-700' : 'text-amber-600'}">NIK: ${s.nik || '-'}</div>
          <div class="text-slate-400">KK: ${s.noKk || '-'}</div>
        </td>
        <td class="py-2.5 px-3 text-[10.5px]">
          <div class="text-slate-800 font-semibold">${s.namaAyah || s.namaIbu || '-'}</div>
          <div class="font-mono text-slate-500">${s.telpAyah || s.telpIbu || s.telp || '-'}</div>
        </td>
        <td class="py-2.5 px-3 text-center">
          <div class="inline-flex flex-wrap justify-center gap-1">
            ${badgeDoc(okKk, 'KK', s.linkKk)}
            ${badgeDoc(okAkte, 'Akta', s.linkAkte)}
            ${badgeDoc(okSmp, 'Ijz SMP', s.linkIjazahSmp)}
            ${badgeDoc(okSd, 'Ijz SD', s.linkIjazahSd)}
          </div>
        </td>
        <td class="py-2.5 px-3 text-center">
          ${stBadge}
          ${s.tglKeluar ? `<div class="text-[9.5px] font-mono text-rose-600 mt-0.5">${s.tglKeluar}</div>` : ''}
        </td>
        <td class="py-2.5 px-3 text-center">
          <button type="button" onclick="openDapodikStudentModal('${s.nis}')" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-[11px] font-bold">Lengkapi</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openDapodikStudentModal(nis) {
  const list = getMasterStudentsForDapodik();
  const s = list.find(x => String(x.nis) === String(nis));
  if (!s) return;
  const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  const setC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };

  document.getElementById('dapModalTitle').textContent = `Data Dapodik: ${s.nama} (NIS ${s.nis})`;
  setV('dapOrigNis', s.nis);
  setV('dapNis', s.nis);
  setV('dapNisn', s.nisn);
  setV('dapNik', s.nik);
  setV('dapNoKk', s.noKk);
  setV('dapNama', s.nama);
  setV('dapGender', s.gender || 'Laki-laki');
  setV('dapTempatLahir', s.tempatLahir);
  setV('dapTanggalLahir', s.tanggalLahir);
  setV('dapKelas', s.kelas || 'XA');
  setV('dapProdi', s.prodi || 'DKV');
  setV('dapAlamat', s.alamat);
  setV('dapTelp', s.telp);
  setV('dapSmpAsal', s.smpAsal);
  setV('dapSmpIjazah', s.smpIjazah);
  setV('dapSdNama', s.sdNama);
  setV('dapSdIjazah', s.sdIjazah);
  setV('dapNamaAyah', s.namaAyah);
  setV('dapNikAyah', s.nikAyah);
  setV('dapTelpAyah', s.telpAyah);
  setV('dapNamaIbu', s.namaIbu);
  setV('dapNikIbu', s.nikIbu);
  setV('dapTelpIbu', s.telpIbu);
  setC('dapChkKk', s.berkasKk || !!s.linkKk);
  setC('dapChkAkte', s.berkasAkte || !!s.linkAkte);
  setC('dapChkIjazahSmp', s.berkasIjazahSmp || !!s.linkIjazahSmp);
  setC('dapChkIjazahSd', s.berkasIjazahSd || !!s.linkIjazahSd);
  setC('dapChkKtp', s.berkasKtp || !!s.linkKtpAyah);
  setV('dapLinkKk', s.linkKk);
  setV('dapLinkAkte', s.linkAkte);
  setV('dapLinkIjazahSmp', s.linkIjazahSmp);
  setV('dapLinkIjazahSd', s.linkIjazahSd);
  setV('dapStatus', s.status || 'aktif');
  setV('dapTglKeluar', s.tglKeluar);
  setV('dapAlasanKeluar', s.alasanKeluar);

  openModal('modalDapodikStudent');
}

function saveDapodikStudentForm(e) {
  e.preventDefault();
  const origNis = document.getElementById('dapOrigNis').value;
  const list = getMasterStudentsForDapodik();
  const s = list.find(x => String(x.nis) === String(origNis));
  if (!s) return;
  const getV = (id) => (document.getElementById(id)?.value || '').trim();
  const getC = (id) => !!document.getElementById(id)?.checked;

  s.nisn = getV('dapNisn');
  s.nik = getV('dapNik');
  s.noKk = getV('dapNoKk');
  s.nama = getV('dapNama') || s.nama;
  s.gender = getV('dapGender') || s.gender;
  s.tempatLahir = getV('dapTempatLahir');
  s.tanggalLahir = getV('dapTanggalLahir');
  s.kelas = getV('dapKelas') || s.kelas;
  s.prodi = getV('dapProdi') || s.prodi;
  s.alamat = getV('dapAlamat');
  s.telp = getV('dapTelp');
  s.smpAsal = getV('dapSmpAsal');
  s.smpIjazah = getV('dapSmpIjazah');
  s.sdNama = getV('dapSdNama');
  s.sdIjazah = getV('dapSdIjazah');
  s.namaAyah = getV('dapNamaAyah');
  s.nikAyah = getV('dapNikAyah');
  s.telpAyah = getV('dapTelpAyah');
  s.namaIbu = getV('dapNamaIbu');
  s.nikIbu = getV('dapNikIbu');
  s.telpIbu = getV('dapTelpIbu');
  s.berkasKk = getC('dapChkKk');
  s.berkasAkte = getC('dapChkAkte');
  s.berkasIjazahSmp = getC('dapChkIjazahSmp');
  s.berkasIjazahSd = getC('dapChkIjazahSd');
  s.berkasKtp = getC('dapChkKtp');
  s.linkKk = getV('dapLinkKk');
  s.linkAkte = getV('dapLinkAkte');
  s.linkIjazahSmp = getV('dapLinkIjazahSmp');
  s.linkIjazahSd = getV('dapLinkIjazahSd');
  s.status = getV('dapStatus') || 'aktif';
  s.tglKeluar = isDapodikMutasi(s.status) ? (getV('dapTglKeluar') || new Date().toISOString().split('T')[0]) : '';
  s.alasanKeluar = isDapodikMutasi(s.status) ? getV('dapAlasanKeluar') : '';

  saveMasterStudentsFromDapodik(list);
  closeModal('modalDapodikStudent');
  renderDapodikView();
  alert(`Data Dapodik "${s.nama}" tersimpan ke Master Database Siswa & otomatis tersinkron ke SIM Kesiswaan!`);
}

function exportDapodikCsv() {
  const list = getMasterStudentsForDapodik();
  if (list.length === 0) { alert('Belum ada data siswa.'); return; }
  const headers = ['NIS', 'NISN', 'NIK', 'No_KK', 'Nama_Siswa', 'JK', 'Kelas', 'Prodi', 'Tempat_Lahir', 'Tanggal_Lahir', 'Alamat', 'HP_Siswa', 'Asal_SMP', 'No_Ijazah_SMP', 'Asal_SD', 'No_Ijazah_SD', 'Nama_Ayah', 'NIK_Ayah', 'HP_Ayah', 'Nama_Ibu', 'NIK_Ibu', 'HP_Ibu', 'Status', 'Tanggal_Mutasi', 'Alasan_Mutasi'];
  const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = list.map(s => [
    s.nis, s.nisn, s.nik, s.noKk, s.nama, s.gender, s.kelas, s.prodi,
    s.tempatLahir, s.tanggalLahir, s.alamat, s.telp, s.smpAsal, s.smpIjazah,
    s.sdNama, s.sdIjazah, s.namaAyah, s.nikAyah, s.telpAyah, s.namaIbu, s.nikIbu, s.telpIbu,
    s.status || 'aktif', s.tglKeluar || '', s.alasanKeluar || ''
  ].map(escCsv).join(','));
  const csv = '\uFEFF' + headers.join(',') + '\r\n' + rows.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `DATA_SISWA_DAPODIK_SMKM_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
}

// =========================================================================
// CETAK A4 (JADWAL INDUK / PER KELAS / PER GURU / SK / LAPORAN)
// =========================================================================
function printJadwalMode(mode, filterVal) {
  const tugasMap = {};
  (kurState.tugas || []).forEach(t => { tugasMap[t.id] = t; });
  DEFAULT_EKSKUL_JUMAT_OPTIONS.forEach(e => { tugasMap[e.id] = Object.assign({ ruang: 'Lapangan / Lab' }, e); });
  const days = getActiveDays();
  let html = '';

  if (mode === 'induk') {
    html = days.map(day => {
      const dayObj = kurState.schedule[day] || {};
      const bodyRows = (kurState.timeSlots || []).map(slot => {
        if (slot.tipe === 'non_kbm') return `<tr style="background:#fef3c7;"><td style="border:1px solid #475569;padding:3px;"><strong>${slot.label}</strong> (${slot.mulai}-${slot.selesai})</td><td colspan="6" style="border:1px solid #475569;padding:3px;text-align:center;font-weight:bold;">${slot.label}</td></tr>`;
        return `<tr><td style="border:1px solid #475569;padding:3px;"><strong>${slot.label}</strong><br>${slot.mulai}-${slot.selesai}</td>` +
          KUR_KELAS_LIST.map(kls => {
            const list = getCellTugasIds(dayObj[slot.id] && dayObj[slot.id][kls]).map(id => tugasMap[id]).filter(Boolean);
            return `<td style="border:1px solid #475569;padding:3px;font-size:9.5px;">${list.length ? list.map(t => `<div><strong>${t.mapel}</strong><br>${t.guru}</div>`).join('<hr style="border:0;border-top:1px dashed #cbd5e1;margin:2px 0;">') : '-'}</td>`;
          }).join('') + `</tr>`;
      }).join('');
      return `<div style="margin-bottom:14px;"><div style="font-weight:bold;background:#e2e8f0;padding:4px 8px;border:1px solid #475569;">HARI ${day.toUpperCase()}</div><table style="width:100%;border-collapse:collapse;font-size:10px;"><thead><tr><th style="border:1px solid #475569;padding:3px;width:110px;">Jam</th>${KUR_KELAS_LIST.map(k => `<th style="border:1px solid #475569;padding:3px;">${k}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table></div>`;
    }).join('');
  } else if (mode === 'kelas') {
    const kls = filterVal || 'XA';
    const bodyRows = (kurState.timeSlots || []).map(slot => {
      if (slot.tipe === 'non_kbm') return `<tr style="background:#fef3c7;"><td style="border:1px solid #475569;padding:4px;"><strong>${slot.label}</strong> (${slot.mulai}-${slot.selesai})</td><td colspan="${days.length}" style="border:1px solid #475569;padding:4px;text-align:center;font-weight:bold;">${slot.label}</td></tr>`;
      return `<tr><td style="border:1px solid #475569;padding:4px;"><strong>${slot.label}</strong><br>${slot.mulai}-${slot.selesai}</td>` +
        days.map(d => {
          const list = getCellTugasIds(kurState.schedule[d]?.[slot.id]?.[kls]).map(id => tugasMap[id]).filter(Boolean);
          return `<td style="border:1px solid #475569;padding:4px;">${list.length ? list.map(t => `<div><strong>${t.mapel}</strong><br><span style="font-size:9px;">${t.guru} (${t.ruang})</span></div>`).join('<hr style="border:0;border-top:1px dashed #cbd5e1;margin:2px 0;">') : '-'}</td>`;
        }).join('') + `</tr>`;
    }).join('');
    html = `<h3 style="text-align:center;margin-bottom:8px;">JADWAL PELAJARAN KELAS ${kls} — SEMESTER ${kurState.semester.toUpperCase()} TA ${getGlobalTA()}</h3><table style="width:100%;border-collapse:collapse;font-size:10.5px;"><thead><tr style="background:#e2e8f0;"><th style="border:1px solid #475569;padding:4px;">Jam</th>${days.map(d => `<th style="border:1px solid #475569;padding:4px;">${d}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table>`;
  } else if (mode === 'guru') {
    const guru = filterVal || '';
    const bodyRows = (kurState.timeSlots || []).map(slot => {
      if (slot.tipe === 'non_kbm') return `<tr style="background:#fef3c7;"><td style="border:1px solid #475569;padding:4px;"><strong>${slot.label}</strong> (${slot.mulai}-${slot.selesai})</td><td colspan="${days.length}" style="border:1px solid #475569;padding:4px;text-align:center;font-weight:bold;">${slot.label}</td></tr>`;
      return `<tr><td style="border:1px solid #475569;padding:4px;"><strong>${slot.label}</strong><br>${slot.mulai}-${slot.selesai}</td>` +
        days.map(d => {
          const matches = [];
          KUR_KELAS_LIST.forEach(kls => {
            getCellTugasIds(kurState.schedule[d]?.[slot.id]?.[kls]).forEach(id => {
              const t = tugasMap[id];
              if (t && t.guru === guru) matches.push(`<strong>${kls}</strong>: ${t.mapel}`);
            });
          });
          return `<td style="border:1px solid #475569;padding:4px;">${matches.join('<br>') || '-'}</td>`;
        }).join('') + `</tr>`;
    }).join('');
    html = `<h3 style="text-align:center;margin-bottom:8px;">JADWAL MENGAJAR GURU: ${guru.toUpperCase()} — SEMESTER ${kurState.semester.toUpperCase()} TA ${getGlobalTA()}</h3><table style="width:100%;border-collapse:collapse;font-size:10.5px;"><thead><tr style="background:#e2e8f0;"><th style="border:1px solid #475569;padding:4px;">Jam</th>${days.map(d => `<th style="border:1px solid #475569;padding:4px;">${d}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table>`;
  }

  document.getElementById('printKurikulumArea').innerHTML = `
    <div style="font-family:Arial,sans-serif;color:#0f172a;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;">
        <div style="font-size:14px;font-weight:900;">SMK MUHAMMADIYAH DENPASAR &bull; JADWAL PELAJARAN SEMESTER ${kurState.semester.toUpperCase()} TA ${getGlobalTA()}</div>
      </div>
      ${html}
      <div style="display:flex;justify-content:space-between;margin-top:18px;font-size:10.5px;padding:0 20px;">
        <div style="text-align:center;">Mengetahui,<br>Kepala SMK Muhammadiyah Denpasar<br><br><br>___________________________</div>
        <div style="text-align:center;">Denpasar, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Kaur Kurikulum,<br><br><br>___________________________</div>
      </div>
    </div>
  `;
  window.print();
}

function openPrintPerKelasModal() {
  const kls = prompt('Masukkan Kelas yang ingin dicetak jadwalnya (XA, XB, XIA, XIB, XIIA, XIIB):', 'XA');
  if (kls && KUR_KELAS_LIST.includes(kls.trim().toUpperCase())) printJadwalMode('kelas', kls.trim().toUpperCase());
}

function openPrintPerGuruModal() {
  const gurus = Array.from(new Set((kurState.tugas || []).map(t => t.guru))).filter(Boolean);
  if (gurus.length === 0) { alert('Belum ada data guru pada Pembagian Tugas.'); return; }
  const pick = prompt(`Pilih / ketik nama guru yang ingin dicetak jadwalnya:\n\nDaftar guru:\n- ${gurus.join('\n- ')}`, gurus[0]);
  if (pick && pick.trim()) printJadwalMode('guru', pick.trim());
}

function printSkPembagianTugas() {
  const jpCounts = countScheduledJpByTugas();
  const rows = (kurState.tugas || []).map((t, i) => {
    const nbm = getGuruNbmResolved(t);
    return `
    <tr>
      <td style="border:1px solid #475569;padding:4px;text-align:center;">${i + 1}</td>
      <td style="border:1px solid #475569;padding:4px;">${t.guru}</td>
      <td style="border:1px solid #475569;padding:4px;text-align:center;font-family:monospace;">${nbm || '-'}</td>
      <td style="border:1px solid #475569;padding:4px;">${t.mapel}</td>
      <td style="border:1px solid #475569;padding:4px;text-align:center;">${t.kelas} (${t.prodi})</td>
      <td style="border:1px solid #475569;padding:4px;">${t.ruang}</td>
      <td style="border:1px solid #475569;padding:4px;text-align:center;">${t.jp} JP</td>
      <td style="border:1px solid #475569;padding:4px;text-align:center;">${jpCounts[t.id] || 0} JP</td>
    </tr>
  `;
  }).join('');
  document.getElementById('printKurikulumArea').innerHTML = `
    <div style="font-family:Arial,sans-serif;font-size:11px;color:#0f172a;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;">
        <div style="font-size:14px;font-weight:900;">LAMPIRAN SK PEMBAGIAN TUGAS MENGAJAR GURU</div>
        <div style="font-size:11px;font-weight:bold;">SMK MUHAMMADIYAH DENPASAR &bull; SEMESTER ${kurState.semester.toUpperCase()} TA ${getGlobalTA()}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <thead><tr style="background:#e2e8f0;"><th style="border:1px solid #475569;padding:4px;">No</th><th style="border:1px solid #475569;padding:4px;">Nama Guru</th><th style="border:1px solid #475569;padding:4px;">NBM</th><th style="border:1px solid #475569;padding:4px;">Mata Pelajaran</th><th style="border:1px solid #475569;padding:4px;">Kelas</th><th style="border:1px solid #475569;padding:4px;">Ruang/Lab</th><th style="border:1px solid #475569;padding:4px;">Beban</th><th style="border:1px solid #475569;padding:4px;">Terjadwal</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div style="display:flex;justify-content:space-between;margin-top:24px;padding:0 20px;">
        <div style="text-align:center;">Menetapkan,<br>Kepala SMK Muhammadiyah Denpasar<br><br><br><br>___________________________</div>
        <div style="text-align:center;">Denpasar, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Kaur Kurikulum,<br><br><br><br>___________________________</div>
      </div>
    </div>
  `;
  window.print();
}

function printLaporanKurikulum() {
  printSkPembagianTugas();
}

function backupKurikulumJson() {
  const tgl = new Date().toISOString().split('T')[0];
  const blob = new Blob([JSON.stringify(kurState, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `BACKUP_KURIKULUM_JADWAL_SMKM_${tgl}.json`;
  a.click();
}

function restoreKurikulumJson(e) {
  const f = e.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const p = JSON.parse(String(reader.result || '{}'));
      if (!p || !Array.isArray(p.timeSlots)) throw new Error('Format JSON tidak valid');
      kurState = p;
      saveKurState();
      renderAll();
      alert('Restore data SIM Kaur Kurikulum berhasil!');
    } catch (err) { alert('Gagal restore: ' + err.message); }
  };
  reader.readAsText(f);
}

window.addEventListener('storage', () => { loadKurState(); renderAll(); });
window.addEventListener('DOMContentLoaded', async () => {
  loadKurState();
  renderAll();
  if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
    try {
      const pulled = await window.SkemsaCloud.pullSingleKey(KUR_STORAGE_KEY);
      if (pulled) { loadKurState(); renderAll(); }
      const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      setKurCloudPill('ok', `Cloud ${hm}`);
    } catch (_) {}
  }
});
