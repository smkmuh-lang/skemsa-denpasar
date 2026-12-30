// =========================================================================
// BUKU GURU SKeMSA: ABSENSI 1 KLIK, NILAI KONVERSI OTOMATIS & HYBRID EXCEL
// =========================================================================

const BG_STORAGE_KEY = 'smkm_buku_guru_state_v1';
let bgAdminSelectedKey = null; // Khusus Admin untuk melihat data guru lain

function getPortalActiveUser() {
  try {
    const sess = JSON.parse(sessionStorage.getItem('smkm_portal_active_session_v1') || localStorage.getItem('smkm_portal_active_session_v1') || 'null');
    if (!sess || !sess.username) return null;
    const users = JSON.parse(localStorage.getItem('smkm_portal_users_v1') || '[]');
    const found = Array.isArray(users) ? users.find(u => String(u.username || '').toLowerCase() === String(sess.username).toLowerCase()) : null;
    return found || { username: sess.username, nama: sess.username, isAdmin: sess.username.toLowerCase() === 'admin' };
  } catch (_) {
    return null;
  }
}

function getActiveBgStorageKey() {
  const user = getPortalActiveUser();
  if (user && user.isAdmin && bgAdminSelectedKey) return bgAdminSelectedKey;
  if (user && !user.isAdmin && user.username) {
    const clean = String(user.username).toLowerCase().replace(/[^a-z0-9_]+/g, '_');
    return `smkm_buku_guru_user_${clean}`;
  }
  return BG_STORAGE_KEY;
}

let bgState = {
  activeAssignmentId: null,
  assignments: [
    {
      id: 'ASG-1',
      guru: 'Guru Mapel Produktif',
      mapel: 'Dasar-Dasar Kejuruan',
      kelas: 'XA',
      prodi: 'ALL',
      customStudentNis: null, // null = otomatis sesuai kelas & prodi; array = pilihan manual per siswa
      jadwal: 'Senin, 07.30 - 09.45',
      weights: { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 }
    }
  ],
  studentsByKelas: {}, // { "XA": [{ nis, nama }] }
  absensi: {},         // { "ASG-1": { "2026-08-20": { materi: "", records: { "1001": "H" } } } }
  nilai: {},           // { "ASG-1": { "1001": { latihan, praktik, ulangan, uts, uas } } }
  perangkat: {}        // { "ASG-1": { fase, semester, alokasiJp, cp, atp, protaPromes, modulAjar, remedialNote, refleksi, supervisiTgl, supervisor, supervisiCatatan, checks: {}, files: {} } }
};

function loadBgState() {
  const activeKey = getActiveBgStorageKey();
  const user = getPortalActiveUser();
  // Reset ke default bersih sebelum memuat key aktif
  bgState = {
    activeAssignmentId: 'ASG-1',
    assignments: [
      {
        id: 'ASG-1',
        guru: user ? user.nama : 'Guru Mapel Produktif',
        mapel: 'Dasar-Dasar Kejuruan',
        kelas: 'XA',
        prodi: 'ALL',
        customStudentNis: null,
        jadwal: 'Senin, 07.30 - 09.45',
        weights: { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 }
      }
    ],
    studentsByKelas: {},
    absensi: {},
    nilai: {},
    perangkat: {}
  };

  try {
    const raw = localStorage.getItem(activeKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.assignments) && parsed.assignments.length > 0) {
        bgState = {
          activeAssignmentId: parsed.activeAssignmentId || parsed.assignments[0].id,
          assignments: parsed.assignments,
          studentsByKelas: parsed.studentsByKelas || {},
          absensi: parsed.absensi || {},
          nilai: parsed.nilai || {},
          perangkat: parsed.perangkat || {}
        };
      }
    }
  } catch (e) { console.warn(e); }

  if (!bgState.activeAssignmentId && bgState.assignments.length > 0) {
    bgState.activeAssignmentId = bgState.assignments[0].id;
  }

  // Otomatis tarik / lengkapi siswa dari SIM Kesiswaan jika kosong atau belum memiliki data prodi
  const flatCheck = getAllImportedStudentsFlat();
  if (flatCheck.length === 0 || !flatCheck[0].kelas) {
    syncStudentsFromKesiswaan(true);
  }
  // Otomatis sinkronkan daftar guru, mapel & jadwal dari Kaur Kurikulum (tanpa duplikasi)
  syncAssignmentsFromKurikulum(true);
  updateBgCloudUserUI();
}

function buildKurJadwalTextForBukuGuru(kur, tugasId) {
  const days = Array.isArray(kur.days) && kur.days.length > 0
    ? kur.days.filter(d => d.active).map(d => d.name)
    : ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const allSlots = [...(kur.timeSlots || []), ...(kur.timeSlotsXII || [])];
  const parts = [];
  days.forEach(day => {
    const dayObj = (kur.schedule && kur.schedule[day]) ? kur.schedule[day] : {};
    const hitSlots = [];
    allSlots.forEach(sl => {
      const kObj = dayObj[sl.id] || {};
      const found = Object.values(kObj).some(v => Array.isArray(v) ? v.includes(tugasId) : v === tugasId);
      if (found) hitSlots.push(sl.mulai || sl.label);
    });
    if (hitSlots.length > 0) parts.push(`${day} (${hitSlots[0]})`);
  });
  return parts.length > 0 ? parts.join(' • ') : 'Jadwal mengikuti Kurikulum';
}

function syncAssignmentsFromKurikulum(silent = false) {
  try {
    const raw = localStorage.getItem('smkm_kurikulum_state_v1');
    if (!raw) {
      if (!silent) alert('Data Kaur Kurikulum belum ditemukan. Buka aplikasi Kaur Kurikulum terlebih dahulu.');
      return;
    }
    const kur = JSON.parse(raw);
    const tugasList = Array.isArray(kur?.tugas) ? kur.tugas : [];
    if (tugasList.length === 0) return;

    const activeKey = typeof getActiveBgStorageKey === 'function' ? getActiveBgStorageKey() : BG_STORAGE_KEY;
    const isPerTeacherKey = activeKey.startsWith('smkm_buku_guru_user_');
    const targetUsername = isPerTeacherKey ? activeKey.replace('smkm_buku_guru_user_', '').toLowerCase() : '';
    let targetNama = '';
    if (isPerTeacherKey) {
      try {
        const portalUsers = JSON.parse(localStorage.getItem('smkm_portal_users_v1') || '[]');
        const matchedUser = Array.isArray(portalUsers)
          ? portalUsers.find(u => String(u.username || '').toLowerCase().replace(/[^a-z0-9_]+/g, '_') === targetUsername)
          : null;
        if (matchedUser && matchedUser.nama) targetNama = String(matchedUser.nama).trim().toLowerCase();
      } catch (_) {}
      if (!targetNama) {
        const activeUser = typeof getPortalActiveUser === 'function' ? getPortalActiveUser() : null;
        if (activeUser && !activeUser.isAdmin) targetNama = String(activeUser.nama || '').trim().toLowerCase();
      }
    }

    // Filter sesuai akun guru yang sedang dibuka (jika Admin Data Utama -> tampilkan semua dari Kurikulum)
    const scopedTugas = isPerTeacherKey
      ? tugasList.filter(t =>
          (t.username && String(t.username).toLowerCase().replace(/[^a-z0-9_]+/g, '_') === targetUsername) ||
          (targetNama && String(t.guru || '').trim().toLowerCase() === targetNama)
        )
      : tugasList;

    if (scopedTugas.length === 0) {
      if (!silent) alert('Belum ada pembagian tugas mengajar di Kaur Kurikulum untuk akun ini.');
      return;
    }

    const normSig = (g, m, k) => `${String(g || '').trim().toLowerCase()}|${String(m || '').trim().toLowerCase()}|${String(k || '').replace(/\s+/g, '').toUpperCase()}`;
    const existingById = {};
    const existingBySig = {};
    (bgState.assignments || []).forEach(a => {
      if (!a) return;
      existingById[a.id] = a;
      existingBySig[normSig(a.guru, a.mapel, a.kelas)] = a;
    });

    const nextAssignments = [];
    const seenSigs = new Set();

    scopedTugas.forEach(t => {
      const kurId = 'KUR-' + t.id;
      const sig = normSig(t.guru, t.mapel, t.kelas);
      if (seenSigs.has(sig)) return; // Cegah duplikasi 100%
      seenSigs.add(sig);

      const prev = existingById[kurId] || existingBySig[sig] || null;
      const jadwalText = buildKurJadwalTextForBukuGuru(kur, t.id);
      nextAssignments.push({
        id: prev ? prev.id : kurId,
        guru: t.guru,
        mapel: t.mapel,
        kelas: t.kelas,
        prodi: t.prodi || 'ALL',
        customStudentNis: prev ? (prev.customStudentNis ?? null) : null,
        jadwal: jadwalText,
        weights: prev && prev.weights ? prev.weights : { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 }
      });
    });

    // Pertahankan mapel manual khusus yang BUKAN dummy default & BUKAN duplikat Kurikulum
    // (Serta lindungi 100% mapel yang sudah punya riwayat absensi / nilai agar tidak pernah hilang)
    const hasRecordedData = (asgId) =>
      Object.keys((bgState.absensi && bgState.absensi[asgId]) || {}).length > 0 ||
      Object.keys((bgState.nilai && bgState.nilai[asgId]) || {}).length > 0;

    (bgState.assignments || []).forEach(a => {
      if (!a) return;
      const recorded = hasRecordedData(a.id);
      if (!recorded && (a.id === 'ASG-1' || String(a.id || '').startsWith('KUR-'))) return;
      const sig = normSig(a.guru, a.mapel, a.kelas);
      if (seenSigs.has(sig)) return;
      // Jika sudah ada kelas gabungan dari Kurikulum (misal XIA+XIB DKV), hindari duplikat XIA / XIB lama jika belum punya data
      const isCoveredByGabung = !recorded && scopedTugas.some(t =>
        String(t.kelas || '').includes('+') &&
        String(t.kelas || '').split('+').includes(String(a.kelas || '').replace(/\s+/g, '').toUpperCase()) &&
        String(t.guru || '').trim().toLowerCase() === String(a.guru || '').trim().toLowerCase() &&
        String(t.mapel || '').toLowerCase().includes(String(a.mapel || '').toLowerCase().slice(0, 12))
      );
      if (isCoveredByGabung) return;
      seenSigs.add(sig);
      nextAssignments.push(a);
    });

    if (nextAssignments.length > 0) {
      bgState.assignments = nextAssignments;
      if (!bgState.assignments.some(a => a.id === bgState.activeAssignmentId)) {
        bgState.activeAssignmentId = bgState.assignments[0].id;
      }
      saveBgState(silent);
      if (!silent) {
        renderAll();
        alert(`Sinkronisasi Kurikulum selesai!\nTotal ${nextAssignments.length} penugasan guru & mapel aktif (bersih tanpa duplikasi).`);
      }
    }
  } catch (e) { console.warn('Sync Kurikulum gagal:', e); }
}

let bgCloudPushTimer = null;
let bgPendingCloudPush = false;
let bgPendingCloudKey = null;
let bgDirtyLocal = false;

function setBgCloudPill(state, text) {
  const pill = document.getElementById('bgCloudStatusPill');
  const lbl = document.getElementById('bgCloudStatusText');
  if (lbl) lbl.textContent = text;
  if (!pill) return;
  const base = 'px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition';
  if (state === 'ok') pill.className = `${base} bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200`;
  else if (state === 'syncing') pill.className = `${base} bg-indigo-50 text-indigo-700 border-indigo-200`;
  else if (state === 'warn') pill.className = `${base} bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200`;
  else pill.className = `${base} bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200`;
}

function flashAbsenAutoSaveBadge() {
  const el = document.getElementById('absenAutoSaveBadge');
  if (!el) return;
  const hms = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  el.textContent = `✓ Tersimpan otomatis (${hms})`;
  el.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition';
}

function flushBgCloudPush(targetKey) {
  const key = targetKey || bgPendingCloudKey || getActiveBgStorageKey();
  if (bgCloudPushTimer) {
    clearTimeout(bgCloudPushTimer);
    bgCloudPushTimer = null;
  }
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured() || !navigator.onLine) return;
  const raw = localStorage.getItem(key);
  if (!raw) return;
  window.SkemsaCloud.pushSingleKey(key, raw).then(() => {
    if (bgPendingCloudKey === key) bgPendingCloudKey = null;
    bgPendingCloudPush = false;
    const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setBgCloudPill('ok', `Auto-Cloud ${hm}`);
  }).catch(() => {
    bgPendingCloudPush = true;
    bgPendingCloudKey = key;
    setBgCloudPill('warn', 'Gagal Sync (Klik)');
  });
}

function scheduleBgCloudPush() {
  const targetKey = getActiveBgStorageKey();
  bgPendingCloudKey = targetKey;
  bgDirtyLocal = true;
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
    setBgCloudPill('idle', 'Lokal (Auto-Save)');
    return;
  }
  if (!navigator.onLine) {
    bgPendingCloudPush = true;
    setBgCloudPill('warn', 'Offline (Antre Cloud)');
    return;
  }
  setBgCloudPill('syncing', 'Menyimpan...');
  if (bgCloudPushTimer) clearTimeout(bgCloudPushTimer);
  bgCloudPushTimer = setTimeout(async () => {
    bgCloudPushTimer = null;
    try {
      const raw = localStorage.getItem(targetKey);
      if (!raw) return;
      await window.SkemsaCloud.pushSingleKey(targetKey, raw);
      if (bgPendingCloudKey === targetKey) bgPendingCloudKey = null;
      bgPendingCloudPush = false;
      const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      setBgCloudPill('ok', `Auto-Cloud ${hm}`);
    } catch (e) {
      bgPendingCloudPush = true;
      setBgCloudPill('warn', 'Gagal Sync (Klik)');
    }
  }, 1500);
}

async function autoPullBgFromCloud() {
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
    setBgCloudPill('idle', 'Lokal (Auto-Save)');
    return;
  }
  if (!navigator.onLine) {
    setBgCloudPill('warn', 'Offline Lokal');
    return;
  }
  try {
    setBgCloudPill('syncing', 'Tarik Cloud...');
    const key = getActiveBgStorageKey();
    // Jangan timpa jika guru sudah mulai menginput data lokal sebelum pull selesai
    if (bgDirtyLocal || bgPendingCloudPush || bgCloudPushTimer) {
      flushBgCloudPush(key);
      return;
    }
    const pulled = await window.SkemsaCloud.pullSingleKey(key);
    if (pulled && !bgDirtyLocal && getActiveBgStorageKey() === key) {
      loadBgState();
      renderAll();
    }
    const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setBgCloudPill('ok', `Auto-Cloud ${hm}`);
  } catch (e) {
    setBgCloudPill('warn', 'Cloud Offline');
  }
}

async function manualSyncBgCloudNow() {
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
    alert('Cloud Supabase belum dikonfigurasi. Silakan atur URL & Key Supabase melalui Portal SKeMSA → tombol Cloud Supabase.');
    return;
  }
  try {
    setBgCloudPill('syncing', 'Sinkronisasi...');
    const key = getActiveBgStorageKey();
    await window.SkemsaCloud.pushSingleKey(key, localStorage.getItem(key) || JSON.stringify(bgState));
    bgPendingCloudPush = false;
    const hm = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setBgCloudPill('ok', `Auto-Cloud ${hm}`);
  } catch (e) {
    setBgCloudPill('warn', 'Gagal Sync');
    alert('Gagal mengirim data ke Supabase: ' + e.message);
  }
}

function saveBgState(skipCloudPush) {
  try { localStorage.setItem(getActiveBgStorageKey(), JSON.stringify(bgState)); } catch (e) {}
  if (!skipCloudPush) scheduleBgCloudPush();
}

function updateBgCloudUserUI() {
  const badge = document.getElementById('bgActiveUserBadge');
  const adminWrap = document.getElementById('bgAdminTeacherSelectWrap');
  const adminSel = document.getElementById('bgAdminTeacherSelect');
  const user = getPortalActiveUser();
  const activeKey = getActiveBgStorageKey();

  if (badge) {
    if (user) {
      badge.textContent = user.isAdmin
        ? `Admin (${activeKey === BG_STORAGE_KEY ? 'Data Utama' : activeKey.replace('smkm_buku_guru_user_', '@')})`
        : `Anti-Timpa: @${user.username}`;
    } else {
      badge.textContent = 'Mode Lokal (Default)';
    }
  }

  // Sembunyikan tautan modul terpadu di sidebar Buku Guru jika akun tidak diberi hak akses
  const allowed = user && !user.isAdmin ? (Array.isArray(user.allowedApps) ? user.allowedApps : []) : null;
  const linkMap = [
    ['bgLinkMediaAjar', 'media_ajar'],
    ['bgLinkKesiswaan', 'kesiswaan'],
    ['bgLinkErapor', 'erapor']
  ];
  linkMap.forEach(([elId, appId]) => {
    const el = document.getElementById(elId);
    if (el) el.classList.toggle('hidden', allowed !== null && !allowed.includes(appId));
  });

  if (adminWrap && adminSel && user && user.isAdmin) {
    adminWrap.classList.remove('hidden');
    const keys = [BG_STORAGE_KEY];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('smkm_buku_guru_user_') && !keys.includes(k)) keys.push(k);
    }
    adminSel.innerHTML = keys.map(k => {
      const label = k === BG_STORAGE_KEY ? 'Data Utama (Admin)' : 'Guru: @' + k.replace('smkm_buku_guru_user_', '');
      return `<option value="${k}" ${k === activeKey ? 'selected' : ''}>${label}</option>`;
    }).join('');
  } else if (adminWrap) {
    adminWrap.classList.add('hidden');
  }
}

function onAdminSwitchTeacherBucket(key) {
  // 1. Pastikan data guru yang sedang aktif tersimpan sinkron di localStorage & langsung dikirim ke Cloud sebelum ganti guru
  const prevKey = getActiveBgStorageKey();
  saveBgState(true);
  if (bgCloudPushTimer || bgPendingCloudPush || bgDirtyLocal) {
    flushBgCloudPush(prevKey);
  }
  // 2. Ganti ke bucket guru tujuan
  bgDirtyLocal = false;
  bgAdminSelectedKey = key === BG_STORAGE_KEY ? null : key;
  loadBgState();
  if (typeof renderAll === 'function') renderAll();
  else location.reload();
}

async function pushMyBukuGuruToCloud() {
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
    alert('Supabase belum dihubungkan. Buka Portal Utama SKeMSA -> klik Cloud Supabase terlebih dahulu.');
    return;
  }
  const key = getActiveBgStorageKey();
  saveBgState();
  const val = localStorage.getItem(key) || JSON.stringify(bgState);
  try {
    await window.SkemsaCloud.pushSingleKey(key, val);
    alert(`✅ Data Buku Guru (${key === BG_STORAGE_KEY ? 'Utama' : key.replace('smkm_buku_guru_user_', '@')}) berhasil dikirim ke Supabase tanpa menimpa data guru lain!`);
  } catch (e) {
    alert('❌ Gagal kirim ke Supabase: ' + e.message);
  }
}

async function pullMyBukuGuruFromCloud() {
  if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
    alert('Supabase belum dihubungkan. Buka Portal Utama SKeMSA -> klik Cloud Supabase terlebih dahulu.');
    return;
  }
  const user = getPortalActiveUser();
  try {
    if (user && user.isAdmin) {
      const res = await window.SkemsaCloud.pullFromCloud({ moduleId: 'buku_guru' });
      loadBgState();
      if (typeof renderAll === 'function') renderAll();
      alert(`✅ Admin: Berhasil menarik ${res.count} paket data Buku Guru dari Supabase! Gunakan dropdown di sidebar untuk melihat data tiap guru.`);
    } else {
      const key = getActiveBgStorageKey();
      const val = await window.SkemsaCloud.pullSingleKey(key);
      if (!val) {
        alert('Belum ada data tersimpan di Supabase untuk akun Anda. Silakan input lalu klik Simpan Cloud.');
        return;
      }
      loadBgState();
      if (typeof renderAll === 'function') renderAll();
      alert('✅ Data Buku Guru Anda berhasil ditarik dari Supabase!');
    }
  } catch (e) {
    alert('❌ Gagal tarik dari Supabase: ' + e.message);
  }
}

function getGlobalTA() {
  try { return (localStorage.getItem('smkm_global_tahun_ajaran') || '2026/2027').trim(); } catch (e) { return '2026/2027'; }
}

function getActiveAssignment() {
  return bgState.assignments.find(a => a.id === bgState.activeAssignmentId) || bgState.assignments[0];
}

function normProdi(v) {
  const s = String(v || '').toUpperCase().trim();
  if (s.includes('KUL') || s.includes('BOGA')) return 'KUL';
  if (s.includes('HTL') || s.includes('HOTEL') || s === 'PH') return 'HTL';
  if (s.includes('DKV')) return 'DKV';
  return s || 'DKV';
}

function getAllImportedStudentsFlat() {
  const flat = [];
  const seen = new Set();
  Object.keys(bgState.studentsByKelas || {}).sort().forEach(kls => {
    (bgState.studentsByKelas[kls] || []).forEach(st => {
      const key = String(st.nis);
      if (seen.has(key)) return;
      seen.add(key);
      flat.push({ nis: key, nama: st.nama, kelas: st.kelas || kls, prodi: normProdi(st.prodi) });
    });
  });
  return flat;
}

function getStudentsForActiveClass() {
  const asg = getActiveAssignment();
  if (!asg) return [];
  const allFlat = getAllImportedStudentsFlat();

  // Jika guru sudah memilih siswa secara manual (checkbox per siswa)
  if (Array.isArray(asg.customStudentNis)) {
    const allowed = new Set(asg.customStudentNis.map(String));
    return allFlat.filter(st => allowed.has(String(st.nis)));
  }

  // Otomatis berdasarkan Kelas + Filter Prodi
  const targetKls = String(asg.kelas || 'XA').replace(/\s+/g, '').toUpperCase();
  const targetKlsList = targetKls.split('+').filter(Boolean);
  const targetProdi = String(asg.prodi || 'ALL').toUpperCase();
  return allFlat.filter(st => {
    const stKls = String(st.kelas || '').replace(/\s+/g, '').toUpperCase();
    const matchKls = (targetKls === 'ALL' || targetKlsList.includes(stKls));
    const matchProdi = (targetProdi === 'ALL' || normProdi(st.prodi) === targetProdi);
    return matchKls && matchProdi;
  });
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

function switchTab(tab) {
  const tabs = ['dashboard', 'absensi', 'nilai', 'perangkat', 'cetak-impor', 'mapel'];
  const inactiveCls = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
  const activeCls = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 shadow-2xs transition text-left";
  tabs.forEach(t => {
    const v = document.getElementById('view-' + t);
    const b = document.getElementById('tab-btn-' + t);
    if (v) v.classList.toggle('hidden', t !== tab);
    if (b) b.className = (t === tab) ? activeCls : inactiveCls;
  });
  if (window.innerWidth < 1024) toggleAppSidebar(true);
  renderAll();
}

function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }

// =========================================================================
// SINKRONISASI DAFTAR SISWA DARI SIM KESISWAAN
// =========================================================================
function syncStudentsFromKesiswaan(silent = false) {
  try {
    const raw = localStorage.getItem('kesiswaan_master_students');
    let list = raw ? JSON.parse(raw) : [];
    // Fallback langsung ke masterStudents bawaan dari ../kesiswaan-app/kesiswaan-data.js jika localStorage belum terisi
    if ((!Array.isArray(list) || list.length === 0) && typeof masterStudents !== 'undefined' && Array.isArray(masterStudents)) {
      list = masterStudents;
    }
    if (!Array.isArray(list) || list.length === 0) {
      if (!silent) alert('Belum ada data siswa di SIM Kesiswaan. Anda dapat menambahkan siswa secara manual.');
      return;
    }
    const grouped = {};
    let total = 0;
    list.forEach(s => {
      const stLower = String(s.status || 'aktif').toLowerCase();
      if (['alumni', 'pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti'].includes(stLower) || String(s.kelas || '').toLowerCase() === 'alumni') return;
      const kls = String(s.kelas || 'XA').replace(/\s+/g, '').toUpperCase();
      if (!grouped[kls]) grouped[kls] = [];
      grouped[kls].push({ nis: String(s.nis), nama: s.nama, kelas: kls, prodi: normProdi(s.prodi) });
      total++;
    });
    const kelasKeys = Object.keys(grouped).sort();
    kelasKeys.forEach(k => {
      grouped[k].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
      bgState.studentsByKelas[k] = grouped[k];
    });
    // Pastikan mapel aktif menunjuk ke salah satu kelas yang ada siswanya bila kelas default kosong
    const curAsg = getActiveAssignment();
    if (curAsg && curAsg.kelas !== 'ALL' && !bgState.studentsByKelas[curAsg.kelas] && kelasKeys.length > 0) {
      curAsg.kelas = kelasKeys[0];
    }
    saveBgState();
    renderAll();
    if (!silent) alert(`Berhasil menarik ${total} siswa aktif dari SIM Kesiswaan ke ${kelasKeys.length} kelas (${kelasKeys.join(', ')})!\n\nGunakan tombol "Pilih Siswa Mapel" atau atur Prodi pada "Mapel Baru" untuk mata pelajaran per prodi.`);
  } catch (e) {
    if (!silent) alert('Gagal membaca data SIM Kesiswaan: ' + e.message);
  }
}

// =========================================================================
// PERHITUNGAN NILAI AKHIR & REKAP ABSENSI
// =========================================================================
function calcFinalScore(scoreObj, weights) {
  const s = scoreObj || {};
  const w = weights || { latihan: 20, praktik: 20, ulangan: 20, uts: 20, uas: 20, kktp: 75 };
  const totalW = (Number(w.latihan) || 0) + (Number(w.praktik) || 0) + (Number(w.ulangan) || 0) + (Number(w.uts) || 0) + (Number(w.uas) || 0);
  if (totalW <= 0) return 0;
  const raw =
    (Number(s.latihan) || 0) * (Number(w.latihan) || 0) +
    (Number(s.praktik) || 0) * (Number(w.praktik) || 0) +
    (Number(s.ulangan) || 0) * (Number(w.ulangan) || 0) +
    (Number(s.uts) || 0) * (Number(w.uts) || 0) +
    (Number(s.uas) || 0) * (Number(w.uas) || 0);
  return Math.round((raw / totalW) * 10) / 10;
}

function getPredikat(nilai) {
  if (nilai >= 90) return 'A';
  if (nilai >= 80) return 'B';
  if (nilai >= 70) return 'C';
  return 'D';
}

function getStudentAbsenRecap(asgId, nis) {
  const datesObj = bgState.absensi[asgId] || {};
  let H = 0, S = 0, I = 0, A = 0;
  const dateKeys = Object.keys(datesObj);
  dateKeys.forEach(d => {
    const st = (datesObj[d].records && datesObj[d].records[nis]) || 'H';
    if (st === 'S') S++;
    else if (st === 'I') I++;
    else if (st === 'A') A++;
    else H++;
  });
  const total = dateKeys.length;
  const pct = total > 0 ? Math.round((H / total) * 100) : 100;
  return { H, S, I, A, total, pct };
}

// =========================================================================
// RENDER SELURUH TAMPILAN
// =========================================================================
function renderAll() {
  document.getElementById('sidebarTaLabel').textContent = getGlobalTA();

  // Populate active mapel selector
  const sel = document.getElementById('activeAssignmentSelect');
  if (sel) {
    sel.innerHTML = bgState.assignments.map(a => {
      const prTag = (a.prodi && a.prodi !== 'ALL') ? ` [${a.prodi}]` : '';
      const manTag = Array.isArray(a.customStudentNis) ? ` (${a.customStudentNis.length} Siswa)` : '';
      return `<option value="${a.id}">${a.kelas}${prTag} — ${a.mapel}${manTag} (${a.guru})</option>`;
    }).join('');
    sel.value = bgState.activeAssignmentId;
  }

  const curAsg = getActiveAssignment();
  const selKls = document.getElementById('activeKelasQuickSelect');
  const selPr = document.getElementById('activeProdiQuickSelect');
  if (curAsg && selKls) {
    const kelasList = Object.keys(bgState.studentsByKelas || {}).sort();
    const defaultKls = ['XA', 'XB', 'XIA', 'XIB', 'XIIA', 'XIIB'];
    const mergedKls = Array.from(new Set([...defaultKls, ...kelasList]));
    selKls.innerHTML = mergedKls.map(k => {
      const cnt = (bgState.studentsByKelas[k] || []).length;
      return `<option value="${k}">Kelas ${k} (${cnt})</option>`;
    }).join('') + `<option value="ALL">Semua Kelas (${getAllImportedStudentsFlat().length})</option>`;
    selKls.value = curAsg.kelas || 'XA';
  }
  if (curAsg && selPr) {
    selPr.value = curAsg.prodi || 'ALL';
  }

  renderKelasSummaryGrid();

  const dateInp = document.getElementById('absenDateInput');
  if (dateInp && !dateInp.value) {
    dateInp.value = new Date().toISOString().split('T')[0];
  }

  renderDashboardView();
  renderAbsensiView();
  renderNilaiView();
  renderPerangkatView();
  renderAssignmentList();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function onActiveAssignmentChange() {
  bgState.activeAssignmentId = document.getElementById('activeAssignmentSelect').value;
  saveBgState();
  renderAll();
}

function onQuickKelasProdiChange() {
  const asg = getActiveAssignment();
  if (!asg) return;
  asg.kelas = document.getElementById('activeKelasQuickSelect')?.value || 'XA';
  asg.prodi = document.getElementById('activeProdiQuickSelect')?.value || 'ALL';
  asg.customStudentNis = null; // reset manual override saat ganti filter kelas/prodi cepat
  saveBgState();
  renderAll();
}

function selectKelasFromGrid(kls) {
  const asg = getActiveAssignment();
  if (!asg) return;
  asg.kelas = kls;
  asg.customStudentNis = null;
  saveBgState();
  switchTab('absensi');
}

function renderKelasSummaryGrid() {
  const grid = document.getElementById('kelasSummaryGrid');
  const badge = document.getElementById('totalPulledStudentsBadge');
  const allFlat = getAllImportedStudentsFlat();
  if (badge) badge.textContent = `${allFlat.length} Siswa Aktif`;
  if (!grid) return;

  const curAsg = getActiveAssignment();
  const kelasKeys = Array.from(new Set(['XA', 'XB', 'XIA', 'XIB', 'XIIA', 'XIIB', ...Object.keys(bgState.studentsByKelas || {})]));
  grid.innerHTML = kelasKeys.map(k => {
    const list = bgState.studentsByKelas[k] || [];
    const isAct = curAsg && curAsg.kelas === k;
    return `
      <button type="button" onclick="selectKelasFromGrid('${k}')" class="p-3 rounded-2xl border text-left transition ${isAct ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200' : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-white'}">
        <div class="text-xs font-black text-slate-900">Kelas ${k}</div>
        <div class="text-[11px] font-mono font-bold text-indigo-700 mt-0.5">${list.length} Siswa</div>
      </button>
    `;
  }).join('');
}

function renderDashboardView() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const students = getStudentsForActiveClass();
  const kktp = Number(asg.weights?.kktp) || 75;
  const datesCount = Object.keys(bgState.absensi[asg.id] || {}).length;

  document.getElementById('dashActiveTitle').textContent = `${asg.mapel.toUpperCase()} — KELAS ${asg.kelas}`;
  document.getElementById('dashActiveSub').textContent = `Pengajar: ${asg.guru} • Jadwal: ${asg.jadwal || '-'} • TA ${getGlobalTA()}`;

  let sumHadirPct = 0, sumNilai = 0, cntTuntas = 0, cntRem = 0, cntAlpa3 = 0;
  const tbody = document.getElementById('dashSummaryBody');

  if (students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="py-8 text-center text-slate-400">Belum ada siswa di kelas ini. Klik <b>Tarik Siswa Kesiswaan</b> di sidebar kiri atau tambah manual di menu <b>Guru, Mapel &amp; Backup</b>.</td></tr>';
  } else {
    tbody.innerHTML = students.map((st, idx) => {
      const abs = getStudentAbsenRecap(asg.id, st.nis);
      const sc = (bgState.nilai[asg.id] && bgState.nilai[asg.id][st.nis]) || {};
      const finalVal = calcFinalScore(sc, asg.weights);
      const pred = getPredikat(finalVal);
      const tuntas = finalVal >= kktp;

      sumHadirPct += abs.pct;
      sumNilai += finalVal;
      if (tuntas) cntTuntas++; else cntRem++;
      if (abs.A >= 3) cntAlpa3++;

      return `
        <tr class="hover:bg-slate-50">
          <td class="py-2 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
          <td class="py-2 px-3 font-mono text-slate-600">${st.nis}</td>
          <td class="py-2 px-3 font-bold text-slate-900">${st.nama}${abs.A >= 3 ? ' <span class="ml-1 px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 text-[9px] font-black">ALPA ' + abs.A + 'x</span>' : ''}</td>
          <td class="py-2 px-3 text-center font-mono text-[11px]"><span class="text-emerald-700 font-bold">${abs.H}</span>/${abs.S}/${abs.I}/<span class="text-rose-700 font-bold">${abs.A}</span></td>
          <td class="py-2 px-3 text-center font-mono font-bold ${abs.pct < 80 ? 'text-rose-600' : 'text-emerald-700'}">${abs.pct}%</td>
          <td class="py-2 px-3 text-right font-mono-num font-black text-indigo-800">${finalVal.toFixed(1)}</td>
          <td class="py-2 px-3 text-center font-black">${pred}</td>
          <td class="py-2 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${tuntas ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${tuntas ? 'Tuntas' : 'Remedial'}</span></td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('kpiSiswaKelas').textContent = students.length;
  document.getElementById('kpiPertemuanCount').textContent = `${datesCount} pertemuan tercatat`;
  document.getElementById('kpiAvgHadir').textContent = students.length > 0 ? `${Math.round(sumHadirPct / students.length)}%` : '0%';
  document.getElementById('kpiAvgNilai').textContent = students.length > 0 ? (sumNilai / students.length).toFixed(1) : '0';
  document.getElementById('kpiTuntasCount').textContent = `${cntTuntas} tuntas / ${cntRem} remedial`;
  document.getElementById('kpiAlpaAlert').textContent = `${cntAlpa3} Siswa`;
}

function renderAbsensiView() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const students = getStudentsForActiveClass();
  const tgl = document.getElementById('absenDateInput')?.value || new Date().toISOString().split('T')[0];

  if (!bgState.absensi[asg.id]) bgState.absensi[asg.id] = {};
  const dayData = bgState.absensi[asg.id][tgl] || { materi: '', records: {}, notes: {} };
  const matInp = document.getElementById('absenMateriInput');
  if (matInp) matInp.value = dayData.materi || '';

  const tbody = document.getElementById('absensiTableBody');
  if (students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada siswa di kelas ini.</td></tr>';
    return;
  }

  tbody.innerHTML = students.map((st, idx) => {
    const cur = dayData.records[st.nis] || 'H';
    const noteVal = (dayData.notes && dayData.notes[st.nis]) || '';
    const rec = getStudentAbsenRecap(asg.id, st.nis);
    const btn = (code, label, activeCls) =>
      `<button type="button" onclick="setStudentAbsen('${st.nis}', '${code}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${cur === code ? activeCls : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'}">${label}</button>`;
    const noteInputHtml = cur !== 'H'
      ? `<input type="text" value="${String(noteVal).replace(/"/g, '&quot;')}" oninput="setStudentAbsenNote('${st.nis}', this.value)" placeholder="Keterangan/alasan ${cur === 'A' ? 'bolos/alpha' : (cur === 'S' ? 'sakit' : 'izin')}..." class="mt-1.5 w-full max-w-[260px] px-2.5 py-1 border border-rose-200 bg-rose-50/40 rounded-lg text-[11px] text-slate-700 focus:ring-1 focus:ring-rose-400">`
      : '';
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
        <td class="py-2 px-3 font-mono text-slate-600">${st.nis}</td>
        <td class="py-2 px-3 font-bold text-slate-900">${st.nama}</td>
        <td class="py-2 px-3 text-center">
          <div class="inline-flex items-center gap-1">
            ${btn('H', 'Hadir', 'bg-emerald-600 text-white border-emerald-600')}
            ${btn('S', 'Sakit', 'bg-blue-600 text-white border-blue-600')}
            ${btn('I', 'Izin', 'bg-amber-500 text-white border-amber-500')}
            ${btn('A', 'Alpa', 'bg-rose-600 text-white border-rose-600')}
          </div>
          <div>${noteInputHtml}</div>
        </td>
        <td class="py-2 px-3 text-center font-mono text-[11px]">H:${rec.H} S:${rec.S} I:${rec.I} <strong class="text-rose-700">A:${rec.A}</strong> (${rec.pct}%)</td>
      </tr>
    `;
  }).join('');
}

function ensureAbsensiDayInitialized(asgId, tgl) {
  if (!bgState.absensi[asgId]) bgState.absensi[asgId] = {};
  if (!bgState.absensi[asgId][tgl]) bgState.absensi[asgId][tgl] = { materi: '', records: {}, notes: {} };
  if (!bgState.absensi[asgId][tgl].records) bgState.absensi[asgId][tgl].records = {};
  if (!bgState.absensi[asgId][tgl].notes) bgState.absensi[asgId][tgl].notes = {};
  // Pastikan seluruh siswa kelas aktif yang tampak "Hadir" di layar langsung tercatat eksplisit 'H' bila belum ada status
  const recs = bgState.absensi[asgId][tgl].records;
  getStudentsForActiveClass().forEach(st => {
    if (!recs[st.nis]) recs[st.nis] = 'H';
  });
  return bgState.absensi[asgId][tgl];
}

function setStudentAbsenNote(nis, note) {
  const asg = getActiveAssignment();
  if (!asg) return;
  const tgl = document.getElementById('absenDateInput')?.value || new Date().toISOString().split('T')[0];
  const dayObj = ensureAbsensiDayInitialized(asg.id, tgl);
  dayObj.notes[nis] = note;
  saveBgState();
  flashAbsenAutoSaveBadge();
}

function setStudentAbsen(nis, code) {
  const asg = getActiveAssignment();
  if (!asg) return;
  const tgl = document.getElementById('absenDateInput')?.value || new Date().toISOString().split('T')[0];
  const dayObj = ensureAbsensiDayInitialized(asg.id, tgl);
  dayObj.records[nis] = code;
  saveBgState();
  flashAbsenAutoSaveBadge();
  renderAbsensiView();
  renderDashboardView();
}

function markAllHadir() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const tgl = document.getElementById('absenDateInput')?.value || new Date().toISOString().split('T')[0];
  const dayObj = ensureAbsensiDayInitialized(asg.id, tgl);
  getStudentsForActiveClass().forEach(st => { dayObj.records[st.nis] = 'H'; });
  saveBgState();
  flashAbsenAutoSaveBadge();
  renderAbsensiView();
  renderDashboardView();
}

function openCleanDummyAbsensiModal() {
  let ov = document.getElementById('modalBgCleanDummyAbsen');
  if (ov) ov.remove();
  ov = document.createElement('div');
  ov.id = 'modalBgCleanDummyAbsen';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;';
  ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = `
    <div style="background:#fff;border-radius:24px;max-width:480px;width:100%;padding:24px;box-shadow:0 25px 50px -12px rgba(0,0,0,0.35);border:1px solid #e2e8f0;" class="space-y-4">
      <div class="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 class="text-base font-black text-slate-900">🧹 Bersihkan Data Absensi Dummy / Uji Coba</h3>
          <p class="text-[11px] text-slate-500">Hanya menghapus catatan absensi/alpa. Data siswa, jadwal mapel, nilai &amp; perangkat tetap aman.</p>
        </div>
        <button type="button" onclick="document.getElementById('modalBgCleanDummyAbsen').remove()" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 font-bold">✕</button>
      </div>
      <div class="space-y-2.5 text-xs">
        <button type="button" onclick="executeCleanDummyAbsensi('current')" class="w-full p-3.5 rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-left transition cursor-pointer">
          <div class="font-extrabold text-amber-950">1. Bersihkan Absensi Akun Guru Ini Saja</div>
          <div class="text-[11px] text-amber-800 mt-0.5">Mengosongkan riwayat absensi/alpa uji coba pada akun yang sedang aktif lalu sinkron ke Cloud.</div>
        </button>
        <button type="button" onclick="executeCleanDummyAbsensi('all')" class="w-full p-3.5 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-left transition cursor-pointer">
          <div class="font-extrabold text-rose-950">2. Bersihkan SEMUA Dummy Absensi (Seluruh Guru &amp; Portal Utama)</div>
          <div class="text-[11px] text-rose-800 mt-0.5">Mengosongkan seluruh catatan alpa uji coba di semua akun Buku Guru (lokal &amp; Cloud Supabase) agar <strong>Dashboard Portal Utama (Top 10 Alpha)</strong> bersih 0 data.</div>
        </button>
      </div>
      <div class="flex justify-end pt-1">
        <button type="button" onclick="document.getElementById('modalBgCleanDummyAbsen').remove()" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold">Batal</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
}

async function executeCleanDummyAbsensi(scope) {
  const msg = scope === 'all'
    ? 'Yakin bersihkan SELURUH catatan absensi/alpa uji coba di semua akun Buku Guru (lokal & Cloud Supabase) agar Dashboard Portal Utama bersih 0 Alpha?\n\n(Daftar siswa, mapel, nilai, dan perangkat ajar TIDAK akan terhapus.)'
    : 'Yakin bersihkan seluruh catatan absensi/alpa uji coba pada akun guru ini?';
  if (!confirm(msg)) return;

  const cleanedKeys = [];
  if (scope === 'all') {
    // 1. Bersihkan seluruh kunci smkm_buku_guru_* di localStorage
    const allBgKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k === BG_STORAGE_KEY || k.startsWith('smkm_buku_guru_user_'))) {
        allBgKeys.push(k);
      }
    }
    if (!allBgKeys.includes(BG_STORAGE_KEY)) allBgKeys.push(BG_STORAGE_KEY);
    const activeK = getActiveBgStorageKey();
    if (!allBgKeys.includes(activeK)) allBgKeys.push(activeK);

    // 2. Jika online, tarik juga daftar kunci guru dari Supabase agar akun guru di perangkat lain ikut dibersihkan
    if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
      try {
        await window.SkemsaCloud.pullPrefixFromCloud('smkm_buku_guru_');
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k === BG_STORAGE_KEY || k.startsWith('smkm_buku_guru_user_')) && !allBgKeys.includes(k)) {
            allBgKeys.push(k);
          }
        }
      } catch (_) {}
    }

    for (const k of allBgKeys) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          parsed.absensi = {};
          const nextJson = JSON.stringify(parsed);
          localStorage.setItem(k, nextJson);
          cleanedKeys.push({ key: k, val: nextJson });
        }
      } catch (_) {}
    }
    bgState.absensi = {};
  } else {
    bgState.absensi = {};
    const activeK = getActiveBgStorageKey();
    const nextJson = JSON.stringify(bgState);
    localStorage.setItem(activeK, nextJson);
    cleanedKeys.push({ key: activeK, val: nextJson });
  }

  // Push langsung ke Cloud Supabase agar Portal Utama & semua perangkat langsung bersih!
  if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
    for (const item of cleanedKeys) {
      try {
        await window.SkemsaCloud.pushSingleKey(item.key, item.val);
      } catch (_) {}
    }
  }

  document.getElementById('modalBgCleanDummyAbsen')?.remove();
  renderAll();
  alert(`Berhasil membersihkan data absensi dummy pada ${cleanedKeys.length} akun Buku Guru (tersinkron ke Cloud).\n\nDashboard Portal Utama (Top 10 Siswa Sering Alpha) sekarang bersih!`);
}

function saveAbsenMateri() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const tgl = document.getElementById('absenDateInput')?.value || new Date().toISOString().split('T')[0];
  const dayObj = ensureAbsensiDayInitialized(asg.id, tgl);
  dayObj.materi = document.getElementById('absenMateriInput').value;
  saveBgState();
  flashAbsenAutoSaveBadge();
}

// =========================================================================
// BUKU NILAI & KONVERSI OTOMATIS
// =========================================================================
function renderNilaiView() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const w = asg.weights || { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 };
  document.getElementById('wLatihan').value = w.latihan;
  document.getElementById('wPraktik').value = w.praktik;
  document.getElementById('wUlangan').value = w.ulangan;
  document.getElementById('wUts').value = w.uts;
  document.getElementById('wUas').value = w.uas;
  document.getElementById('wKktp').value = w.kktp;

  const totW = (Number(w.latihan) || 0) + (Number(w.praktik) || 0) + (Number(w.ulangan) || 0) + (Number(w.uts) || 0) + (Number(w.uas) || 0);
  const warn = document.getElementById('weightTotalWarn');
  warn.textContent = `Total Bobot: ${totW}%` + (totW !== 100 ? ' (Disarankan tepat 100%)' : ' (Optimal)');
  warn.className = `text-[11px] font-bold ${totW === 100 ? 'text-emerald-700' : 'text-amber-700'}`;

  const students = getStudentsForActiveClass();
  const tbody = document.getElementById('nilaiTableBody');
  if (students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="py-8 text-center text-slate-400">Belum ada siswa di kelas ini.</td></tr>';
    return;
  }

  const kktp = Number(w.kktp) || 75;
  tbody.innerHTML = students.map((st, idx) => {
    const sc = (bgState.nilai[asg.id] && bgState.nilai[asg.id][st.nis]) || {};
    const finalVal = calcFinalScore(sc, w);
    const pred = getPredikat(finalVal);
    const tuntas = finalVal >= kktp;
    const inp = (field) => `<input type="number" min="0" max="100" step="any" value="${sc[field] !== undefined ? sc[field] : ''}" oninput="setStudentScore('${st.nis}', '${field}', this.value)" class="w-16 text-center px-1.5 py-1 border border-slate-200 rounded-lg font-mono-num font-bold text-slate-800 focus:ring-1 focus:ring-indigo-500">`;
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2 px-2.5 text-center font-mono text-slate-400">${idx + 1}</td>
        <td class="py-2 px-2.5 font-bold text-slate-900">${st.nama}<span class="block text-[9.5px] font-mono font-normal text-slate-400">${st.nis}</span></td>
        <td class="py-2 px-2 text-center">${inp('latihan')}</td>
        <td class="py-2 px-2 text-center">${inp('praktik')}</td>
        <td class="py-2 px-2 text-center">${inp('ulangan')}</td>
        <td class="py-2 px-2 text-center">${inp('uts')}</td>
        <td class="py-2 px-2 text-center">${inp('uas')}</td>
        <td class="py-2 px-2.5 text-right font-mono-num font-black text-indigo-800 bg-indigo-50/40" id="nf_${st.nis}">${finalVal.toFixed(1)}</td>
        <td class="py-2 px-2 text-center font-black" id="np_${st.nis}">${pred}</td>
        <td class="py-2 px-2.5 text-center" id="ns_${st.nis}"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${tuntas ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${tuntas ? 'Tuntas' : 'Remedial'}</span></td>
      </tr>
    `;
  }).join('');
}

function setStudentScore(nis, field, val) {
  const asg = getActiveAssignment();
  if (!bgState.nilai[asg.id]) bgState.nilai[asg.id] = {};
  if (!bgState.nilai[asg.id][nis]) bgState.nilai[asg.id][nis] = {};
  bgState.nilai[asg.id][nis][field] = val === '' ? 0 : Math.min(100, Math.max(0, parseFloat(val) || 0));
  saveBgState();

  const finalVal = calcFinalScore(bgState.nilai[asg.id][nis], asg.weights);
  const pred = getPredikat(finalVal);
  const tuntas = finalVal >= (Number(asg.weights?.kktp) || 75);
  const ef = document.getElementById('nf_' + nis);
  const ep = document.getElementById('np_' + nis);
  const es = document.getElementById('ns_' + nis);
  if (ef) ef.textContent = finalVal.toFixed(1);
  if (ep) ep.textContent = pred;
  if (es) es.innerHTML = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${tuntas ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${tuntas ? 'Tuntas' : 'Remedial'}</span>`;
  renderDashboardView();
}

function applyWeightPreset(type) {
  const asg = getActiveAssignment();
  if (!asg) return;
  asg.weights = type === 'produktif'
    ? { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 }
    : { latihan: 20, praktik: 15, ulangan: 20, uts: 20, uas: 25, kktp: 75 };
  saveBgState();
  renderNilaiView();
  renderDashboardView();
}

function updateWeights() {
  const asg = getActiveAssignment();
  if (!asg) return;
  asg.weights = {
    latihan: Number(document.getElementById('wLatihan').value) || 0,
    praktik: Number(document.getElementById('wPraktik').value) || 0,
    ulangan: Number(document.getElementById('wUlangan').value) || 0,
    uts: Number(document.getElementById('wUts').value) || 0,
    uas: Number(document.getElementById('wUas').value) || 0,
    kktp: Number(document.getElementById('wKktp').value) || 75
  };
  saveBgState();
  renderNilaiView();
  renderDashboardView();
}

// =========================================================================
// CETAK LEMBAR MANUAL & TEMPLATE / UPLOAD EXCEL (HYBRID TANPA LAPTOP)
// =========================================================================
function printBlankAbsensi() {
  const asg = getActiveAssignment();
  const students = getStudentsForActiveClass();
  const datesObj = (bgState.absensi && bgState.absensi[asg.id]) ? bgState.absensi[asg.id] : {};
  const recordedDates = Object.keys(datesObj).sort();
  const colCount = Math.max(16, recordedDates.length);

  const fmtShortDate = (iso) => {
    const parts = String(iso || '').split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : iso;
  };

  const cols = Array.from({ length: colCount }, (_, i) => {
    const dt = recordedDates[i];
    const sub = dt ? `<div style="font-size:7.5px;font-weight:600;color:#475569;margin-top:1px;">${fmtShortDate(dt)}</div>` : '';
    return `<th style="border:1px solid #334155;padding:3px 2px;text-align:center;min-width:24px;">${i + 1}${sub}</th>`;
  }).join('');

  const rowsHtml = students.map((st, i) => {
    let hCnt = 0, sCnt = 0, iCnt = 0, aCnt = 0;
    const cells = Array.from({ length: colCount }, (_, cIdx) => {
      const dt = recordedDates[cIdx];
      const rec = dt && datesObj[dt] && datesObj[dt].records ? (datesObj[dt].records[st.nis] || 'H') : '';
      const code = String(rec || '').toUpperCase();
      let color = '#0f172a';
      if (code === 'H') { hCnt++; color = '#047857'; }
      else if (code === 'S') { sCnt++; color = '#0369a1'; }
      else if (code === 'I') { iCnt++; color = '#b45309'; }
      else if (code === 'A') { aCnt++; color = '#be123c'; }
      return `<td style="border:1px solid #94a3b8;padding:3px 2px;text-align:center;font-weight:${code ? '700' : '400'};color:${color};">${code}</td>`;
    }).join('');
    return `
      <tr>
        <td style="border:1px solid #94a3b8;padding:4px;text-align:center;">${i + 1}</td>
        <td style="border:1px solid #94a3b8;padding:4px;text-align:center;font-family:monospace;">${st.nis}</td>
        <td style="border:1px solid #94a3b8;padding:4px;font-weight:600;">${st.nama}</td>
        ${cells}
        <td style="border:1px solid #94a3b8;padding:3px;text-align:center;font-weight:700;color:#047857;">${hCnt}</td>
        <td style="border:1px solid #94a3b8;padding:3px;text-align:center;font-weight:700;color:#0369a1;">${sCnt}</td>
        <td style="border:1px solid #94a3b8;padding:3px;text-align:center;font-weight:700;color:#b45309;">${iCnt}</td>
        <td style="border:1px solid #94a3b8;padding:3px;text-align:center;font-weight:700;color:#be123c;">${aCnt}</td>
      </tr>
    `;
  }).join('');

  const titleText = recordedDates.length > 0
    ? 'REKAP &amp; LEMBAR ABSENSI GURU MAPEL — SMK MUHAMMADIYAH DENPASAR'
    : 'LEMBAR ABSENSI MANUAL GURU MAPEL — SMK MUHAMMADIYAH DENPASAR';

  const area = document.getElementById('printSheetArea');
  area.innerHTML = `
    <div style="font-family:sans-serif;font-size:11px;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:14px;">${titleText}</div>
        <div>Mapel: <strong>${asg.mapel}</strong> | Kelas: <strong>${asg.kelas}</strong> | Guru: <strong>${asg.guru}</strong> | Jadwal: ${asg.jadwal || '-'} | TA ${getGlobalTA()}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:10px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="border:1px solid #334155;padding:4px;width:24px;">No</th>
            <th style="border:1px solid #334155;padding:4px;width:52px;">NIS</th>
            <th style="border:1px solid #334155;padding:4px;text-align:left;">Nama Siswa</th>
            ${cols}
            <th style="border:1px solid #334155;padding:3px;width:22px;color:#047857;">H</th>
            <th style="border:1px solid #334155;padding:3px;width:22px;color:#0369a1;">S</th>
            <th style="border:1px solid #334155;padding:3px;width:22px;color:#b45309;">I</th>
            <th style="border:1px solid #334155;padding:3px;width:22px;color:#be123c;">A</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-top:12px;font-size:10px;color:#334155;">
        <div>Keterangan: <b>H</b> = Hadir, <b>S</b> = Sakit, <b>I</b> = Izin, <b>A</b> = Alpa. (${recordedDates.length} pertemuan tercatat)</div>
        <div style="text-align:center;min-width:180px;">Denpasar, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Guru Mata Pelajaran,<br><br><br><strong>${asg.guru}</strong></div>
      </div>
    </div>
  `;
  area.classList.remove('hidden');
  setTimeout(() => { window.print(); area.classList.add('hidden'); }, 150);
}

function printBlankNilai() {
  const asg = getActiveAssignment();
  const students = getStudentsForActiveClass();
  const area = document.getElementById('printSheetArea');
  area.innerHTML = `
    <div style="font-family:sans-serif;font-size:11px;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:14px;">LEMBAR PENILAIAN MANUAL GURU MAPEL — SMK MUHAMMADIYAH DENPASAR</div>
        <div>Mapel: <strong>${asg.mapel}</strong> | Kelas: <strong>${asg.kelas}</strong> | Guru: <strong>${asg.guru}</strong> | TA ${getGlobalTA()}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:10.5px;">
        <thead><tr style="background:#f1f5f9;"><th style="border:1px solid #334155;padding:5px;width:28px;">No</th><th style="border:1px solid #334155;padding:5px;width:65px;">NIS</th><th style="border:1px solid #334155;padding:5px;text-align:left;">Nama Siswa</th><th style="border:1px solid #334155;padding:5px;width:70px;">Latihan</th><th style="border:1px solid #334155;padding:5px;width:70px;">Praktik</th><th style="border:1px solid #334155;padding:5px;width:70px;">Ulangan</th><th style="border:1px solid #334155;padding:5px;width:70px;">UTS</th><th style="border:1px solid #334155;padding:5px;width:70px;">UAS</th><th style="border:1px solid #334155;padding:5px;width:80px;">Nilai Akhir</th></tr></thead>
        <tbody>${students.map((st, i) => `<tr><td style="border:1px solid #94a3b8;padding:5px;text-align:center;">${i + 1}</td><td style="border:1px solid #94a3b8;padding:5px;text-align:center;">${st.nis}</td><td style="border:1px solid #94a3b8;padding:5px;font-weight:600;">${st.nama}</td><td style="border:1px solid #94a3b8;"></td><td style="border:1px solid #94a3b8;"></td><td style="border:1px solid #94a3b8;"></td><td style="border:1px solid #94a3b8;"></td><td style="border:1px solid #94a3b8;"></td><td style="border:1px solid #94a3b8;"></td></tr>`).join('')}</tbody>
      </table>
    </div>
  `;
  area.classList.remove('hidden');
  setTimeout(() => { window.print(); area.classList.add('hidden'); }, 150);
}

function downloadNilaiTemplateExcel() {
  if (typeof XLSX === 'undefined') { alert('Library Excel (XLSX) membutuhkan koneksi internet.'); return; }
  const asg = getActiveAssignment();
  const students = getStudentsForActiveClass();
  const wb = XLSX.utils.book_new();
  const rows = students.map(st => {
    const sc = (bgState.nilai[asg.id] && bgState.nilai[asg.id][st.nis]) || {};
    return [st.nis, st.nama, sc.latihan || 0, sc.praktik || 0, sc.ulangan || 0, sc.uts || 0, sc.uas || 0];
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ['NIS', 'Nama Siswa', 'Latihan', 'Praktik', 'Ulangan', 'UTS', 'UAS'],
    ...rows
  ]), 'Input Nilai');
  XLSX.writeFile(wb, `TEMPLATE_NILAI_${asg.kelas}_${asg.mapel.replace(/\s+/g, '_')}.xlsx`);
}

function importNilaiFromExcel(e) {
  const file = e.target.files && e.target.files[0];
  if (!file || typeof XLSX === 'undefined') return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);
      const asg = getActiveAssignment();
      if (!bgState.nilai[asg.id]) bgState.nilai[asg.id] = {};
      let imported = 0;
      rows.forEach(r => {
        const nis = String(r.NIS || r.nis || '').trim();
        if (!nis) return;
        bgState.nilai[asg.id][nis] = {
          latihan: Number(r.Latihan || r.latihan || 0),
          praktik: Number(r.Praktik || r.praktik || 0),
          ulangan: Number(r.Ulangan || r.ulangan || 0),
          uts: Number(r.UTS || r.uts || 0),
          uas: Number(r.UAS || r.uas || 0)
        };
        imported++;
      });
      saveBgState();
      renderAll();
      alert(`Berhasil mengonversi & mengimpor nilai untuk ${imported} siswa! Nilai Akhir otomatis terhitung.`);
      e.target.value = '';
    } catch (err) {
      alert('Gagal membaca file Excel: ' + err.message);
    }
  };
  reader.readAsArrayBuffer(file);
}

function exportRekapExcel() {
  if (typeof XLSX === 'undefined') { alert('Library Excel (XLSX) membutuhkan koneksi internet.'); return; }
  const asg = getActiveAssignment();
  const students = getStudentsForActiveClass();
  const wb = XLSX.utils.book_new();
  const rows = students.map((st, idx) => {
    const abs = getStudentAbsenRecap(asg.id, st.nis);
    const sc = (bgState.nilai[asg.id] && bgState.nilai[asg.id][st.nis]) || {};
    const fv = calcFinalScore(sc, asg.weights);
    return [idx + 1, st.nis, st.nama, abs.H, abs.S, abs.I, abs.A, abs.pct + '%', sc.latihan || 0, sc.praktik || 0, sc.ulangan || 0, sc.uts || 0, sc.uas || 0, fv, getPredikat(fv)];
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ['No', 'NIS', 'Nama Siswa', 'Hadir', 'Sakit', 'Izin', 'Alpa', '% Hadir', 'Latihan', 'Praktik', 'Ulangan', 'UTS', 'UAS', 'Nilai Akhir', 'Predikat'],
    ...rows
  ]), 'Rekap Nilai & Absen');
  XLSX.writeFile(wb, `REKAP_BUKU_GURU_${asg.kelas}_${asg.mapel.replace(/\s+/g, '_')}.xlsx`);
}

// =========================================================================
// PERANGKAT AJAR & STANDAR AKREDITASI SMK (BAN-PDM / KURIKULUM MERDEKA)
// =========================================================================
const AKREDITASI_DOCS = [
  { key: 'kalpendik', label: 'Kalender Pendidikan & Perhitungan Pekan Efektif', group: 'Perencanaan' },
  { key: 'cp', label: 'Capaian Pembelajaran (CP) Sesuai Fase (BSKAP)', group: 'Perencanaan' },
  { key: 'atp', label: 'Tujuan Pembelajaran (TP) & Alur Tujuan Pembelajaran (ATP)', group: 'Perencanaan' },
  { key: 'prota', label: 'Program Tahunan (Prota) & Program Semester (Promes)', group: 'Perencanaan' },
  { key: 'modul', label: 'Modul Ajar / RPP & LKPD / Jobsheet Praktik SMK', group: 'Perencanaan' },
  { key: 'kktp', label: 'KKTP & Pengaturan Bobot Penilaian (Terintegrasi Buku Nilai)', group: 'Asesmen', auto: 'kktp' },
  { key: 'absensi', label: 'Daftar Hadir Siswa & Jurnal Mengajar Harian (Terintegrasi Absensi)', group: 'Pelaksanaan', auto: 'absensi' },
  { key: 'nilai', label: 'Daftar Nilai Formatif/Sumatif/Praktik & Konversi Akhir', group: 'Asesmen', auto: 'nilai' },
  { key: 'remedial', label: 'Analisis Hasil Evaluasi, Program Remedial & Pengayaan', group: 'Tindak Lanjut' },
  { key: 'supervisi', label: 'Refleksi Pembelajaran Guru & Bukti Supervisi Akademik', group: 'Mutu' }
];

function getPerangkatObj(asgId) {
  if (!bgState.perangkat) bgState.perangkat = {};
  if (!bgState.perangkat[asgId]) {
    const asg = bgState.assignments.find(a => a.id === asgId);
    const isKelasX = asg && String(asg.kelas || '').startsWith('X') && !String(asg.kelas || '').startsWith('XI');
    bgState.perangkat[asgId] = {
      fase: isKelasX ? 'Fase E (Kelas X)' : 'Fase F (Kelas XI-XII)',
      semester: 'Ganjil',
      alokasiJp: '',
      cp: '',
      atp: '',
      protaPromes: '',
      modulAjar: '',
      remedialNote: '',
      refleksi: '',
      supervisiTgl: '',
      supervisor: '',
      supervisiCatatan: '',
      checks: {},
      files: {}
    };
  }
  return bgState.perangkat[asgId];
}

function savePerangkatField(field, val) {
  const asg = getActiveAssignment();
  if (!asg) return;
  const p = getPerangkatObj(asg.id);
  p[field] = val;
  if (field === 'cp' && val.trim().length >= 15) p.checks.cp = true;
  if (field === 'atp' && val.trim().length >= 15) p.checks.atp = true;
  if (field === 'protaPromes' && val.trim().length >= 10) p.checks.prota = true;
  if (field === 'modulAjar' && val.trim().length >= 15) p.checks.modul = true;
  if (field === 'remedialNote' && val.trim().length >= 10) p.checks.remedial = true;
  if ((field === 'refleksi' || field === 'supervisiCatatan') && val.trim().length >= 10) p.checks.supervisi = true;
  saveBgState();
  updateAkreditasiProgressOnly();
}

function toggleAkreditasiCheck(docKey, isChecked) {
  const asg = getActiveAssignment();
  if (!asg) return;
  const p = getPerangkatObj(asg.id);
  if (!p.checks) p.checks = {};
  p.checks[docKey] = !!isChecked;
  saveBgState();
  renderPerangkatView();
}

function uploadAkreditasiFile(docKey, input) {
  const file = input?.files?.[0];
  if (!file) return;
  if (file.size > 1500 * 1024) {
    alert('Ukuran file maksimal 1,5 MB agar penyimpanan lokal browser tetap ringan. Kompres PDF/dokumen terlebih dahulu.');
    input.value = '';
    return;
  }
  const asg = getActiveAssignment();
  if (!asg) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const p = getPerangkatObj(asg.id);
      if (!p.files) p.files = {};
      if (!p.checks) p.checks = {};
      p.files[docKey] = {
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        uploadedAt: new Date().toISOString().split('T')[0],
        dataUrl: reader.result
      };
      p.checks[docKey] = true;
      saveBgState();
      renderPerangkatView();
    } catch (e) {
      alert('Gagal menyimpan lampiran (kapasitas browser penuh): ' + e.message);
    }
  };
  reader.readAsDataURL(file);
}

function downloadAkreditasiFile(docKey) {
  const asg = getActiveAssignment();
  if (!asg) return;
  const f = getPerangkatObj(asg.id).files?.[docKey];
  if (!f || !f.dataUrl) return;
  const a = document.createElement('a');
  a.href = f.dataUrl;
  a.download = f.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function removeAkreditasiFile(docKey) {
  const asg = getActiveAssignment();
  if (!asg) return;
  const p = getPerangkatObj(asg.id);
  if (p.files && p.files[docKey]) {
    if (!confirm(`Hapus lampiran "${p.files[docKey].name}"?`)) return;
    delete p.files[docKey];
    saveBgState();
    renderPerangkatView();
  }
}

function isAkreditasiDocComplete(asg, p, doc) {
  if (p.checks && p.checks[doc.key]) return true;
  if (p.files && p.files[doc.key]) return true;
  if (doc.auto === 'kktp') return Number(asg.weights?.kktp) > 0;
  if (doc.auto === 'absensi') return Object.keys(bgState.absensi[asg.id] || {}).length > 0;
  if (doc.auto === 'nilai') return Object.keys(bgState.nilai[asg.id] || {}).length > 0;
  return false;
}

function updateAkreditasiProgressOnly() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const p = getPerangkatObj(asg.id);
  let done = 0;
  AKREDITASI_DOCS.forEach(d => { if (isAkreditasiDocComplete(asg, p, d)) done++; });
  const pct = Math.round((done / AKREDITASI_DOCS.length) * 100);
  const txt = document.getElementById('akrProgressText');
  const bar = document.getElementById('akrProgressBar');
  if (txt) txt.textContent = `${done} / ${AKREDITASI_DOCS.length} Dokumen (${pct}%)`;
  if (bar) bar.style.width = `${pct}%`;
}

function renderPerangkatView() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const p = getPerangkatObj(asg.id);

  const hTitle = document.getElementById('akrHeaderTitle');
  const hSub = document.getElementById('akrHeaderSub');
  if (hTitle) hTitle.textContent = `PERANGKAT AJAR & AKREDITASI — ${asg.mapel.toUpperCase()} (${asg.kelas})`;
  if (hSub) hSub.textContent = `Guru Pengajar: ${asg.guru} • TA ${getGlobalTA()} • ${p.fase} • Semester ${p.semester}`;

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('akrFase', p.fase || 'Fase E (Kelas X)');
  setVal('akrSemester', p.semester || 'Ganjil');
  setVal('akrAlokasiJp', p.alokasiJp);
  setVal('akrCp', p.cp);
  setVal('akrAtp', p.atp);
  setVal('akrProtaPromes', p.protaPromes);
  setVal('akrModulAjar', p.modulAjar);
  setVal('akrRemedialNote', p.remedialNote);
  setVal('akrRefleksi', p.refleksi);
  setVal('akrSupervisiTgl', p.supervisiTgl);
  setVal('akrSupervisor', p.supervisor);
  setVal('akrSupervisiCatatan', p.supervisiCatatan);

  updateAkreditasiProgressOnly();

  const tbody = document.getElementById('akrChecklistBody');
  if (tbody) {
    tbody.innerHTML = AKREDITASI_DOCS.map((doc, idx) => {
      const done = isAkreditasiDocComplete(asg, p, doc);
      const f = p.files?.[doc.key];
      const fileHtml = f
        ? `<div class="flex flex-wrap items-center gap-1.5">
             <button type="button" onclick="downloadAkreditasiFile('${doc.key}')" class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[11px] hover:bg-indigo-100 truncate max-w-[200px]" title="Unduh ${f.name}">${f.name} (${f.sizeKb} KB)</button>
             <button type="button" onclick="removeAkreditasiFile('${doc.key}')" class="px-1.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[10px] font-bold">Hapus</button>
           </div>`
        : `<label class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 text-[11px] font-bold cursor-pointer">
             <i data-lucide="paperclip" class="w-3 h-3"></i> Upload File
             <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" onchange="uploadAkreditasiFile('${doc.key}', this)" class="hidden">
           </label>`;
      return `
        <tr class="hover:bg-slate-50">
          <td class="py-2.5 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
          <td class="py-2.5 px-3">
            <div class="font-bold text-slate-900">${doc.label}</div>
            <div class="text-[10px] text-slate-400 uppercase font-semibold">${doc.group}${doc.auto ? ' • Otomatis Terhubung' : ''}</div>
          </td>
          <td class="py-2.5 px-3 text-center">
            <label class="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleAkreditasiCheck('${doc.key}', this.checked)" class="rounded text-emerald-600">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${done ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}">${done ? 'Lengkap' : 'Belum'}</span>
            </label>
          </td>
          <td class="py-2.5 px-3">${fileHtml}</td>
        </tr>
      `;
    }).join('');
  }

  // Analisis Remedial & Pengayaan Otomatis
  const remBox = document.getElementById('akrRemedialAutoBox');
  if (remBox) {
    const students = getStudentsForActiveClass();
    const kktp = Number(asg.weights?.kktp) || 75;
    const remList = [];
    const pengList = [];
    students.forEach(st => {
      const sc = (bgState.nilai[asg.id] && bgState.nilai[asg.id][st.nis]) || {};
      const hasAny = Object.values(sc).some(v => Number(v) > 0);
      if (!hasAny) return;
      const val = calcFinalScore(sc, asg.weights);
      if (val < kktp) remList.push(`${st.nama} (${val.toFixed(1)})`);
      else if (val >= 90) pengList.push(`${st.nama} (${val.toFixed(1)})`);
    });
    remBox.innerHTML = `
      <div><strong class="text-amber-900">Perlu Remedial (&lt; KKTP ${kktp}):</strong> <span class="text-slate-700">${remList.length > 0 ? remList.join(', ') : 'Belum ada / seluruh nilai terisi sudah tuntas.'}</span></div>
      <div><strong class="text-emerald-800">Rekomendasi Pengayaan (&ge; 90):</strong> <span class="text-slate-700">${pengList.length > 0 ? pengList.join(', ') : '-'}</span></div>
    `;
  }
}

function printAkreditasiBundle() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const p = getPerangkatObj(asg.id);
  const students = getStudentsForActiveClass();
  const kktp = Number(asg.weights?.kktp) || 75;
  const datesCount = Object.keys(bgState.absensi[asg.id] || {}).length;
  const esc = s => String(s || '-').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');

  let cntTuntas = 0, cntRem = 0;
  const rowsNilai = students.map((st, i) => {
    const abs = getStudentAbsenRecap(asg.id, st.nis);
    const sc = (bgState.nilai[asg.id] && bgState.nilai[asg.id][st.nis]) || {};
    const val = calcFinalScore(sc, asg.weights);
    const tuntas = val >= kktp;
    if (tuntas) cntTuntas++; else cntRem++;
    return `<tr>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:center;">${i + 1}</td>
      <td style="border:1px solid #475569;padding:3px 5px;">${st.nis}</td>
      <td style="border:1px solid #475569;padding:3px 5px;">${st.nama}</td>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:center;">${abs.H}/${abs.S}/${abs.I}/${abs.A} (${abs.pct}%)</td>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:right;font-weight:bold;">${val.toFixed(1)}</td>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:center;">${getPredikat(val)}</td>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:center;">${tuntas ? 'Tuntas' : 'Remedial'}</td>
    </tr>`;
  }).join('');

  const rowsCek = AKREDITASI_DOCS.map((d, i) => {
    const done = isAkreditasiDocComplete(asg, p, d);
    const fname = p.files?.[d.key]?.name || (d.auto ? 'Terintegrasi Aplikasi' : '-');
    return `<tr>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:center;">${i + 1}</td>
      <td style="border:1px solid #475569;padding:3px 5px;">${d.label}</td>
      <td style="border:1px solid #475569;padding:3px 5px;text-align:center;font-weight:bold;">${done ? 'LENGKAP' : 'BELUM'}</td>
      <td style="border:1px solid #475569;padding:3px 5px;">${esc(fname)}</td>
    </tr>`;
  }).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;font-size:10.5px;color:#0f172a;line-height:1.45;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;">
        <div style="font-size:14px;font-weight:900;">PORTOFOLIO PERANGKAT AJAR &amp; BUKTI AKREDITASI GURU</div>
        <div style="font-size:11px;font-weight:bold;">SMK MUHAMMADIYAH DENPASAR &bull; NPSN: 69987343 &bull; TAHUN AJARAN ${getGlobalTA()}</div>
      </div>
      <table style="width:100%;margin-bottom:10px;font-size:10.5px;">
        <tr>
          <td><strong>Guru Pengajar:</strong> ${esc(asg.guru)}</td>
          <td><strong>Mata Pelajaran:</strong> ${esc(asg.mapel)}</td>
          <td><strong>Kelas / Fase:</strong> ${esc(asg.kelas)} / ${esc(p.fase)}</td>
        </tr>
        <tr>
          <td><strong>Semester:</strong> ${esc(p.semester)}</td>
          <td><strong>Alokasi JP / Jadwal:</strong> ${esc(p.alokasiJp || asg.jadwal)}</td>
          <td><strong>KKTP / Pertemuan:</strong> ${kktp} / ${datesCount} Pertemuan</td>
        </tr>
      </table>

      <div style="font-weight:bold;background:#f1f5f9;padding:4px 8px;border:1px solid #94a3b8;margin-bottom:6px;">A. PERENCANAAN PEMBELAJARAN (KURIKULUM MERDEKA)</div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
        <tr><td style="border:1px solid #475569;padding:5px;width:24%;font-weight:bold;">Capaian Pembelajaran (CP)</td><td style="border:1px solid #475569;padding:5px;">${esc(p.cp)}</td></tr>
        <tr><td style="border:1px solid #475569;padding:5px;font-weight:bold;">TP &amp; Alur Tujuan Pembelajaran (ATP)</td><td style="border:1px solid #475569;padding:5px;">${esc(p.atp)}</td></tr>
        <tr><td style="border:1px solid #475569;padding:5px;font-weight:bold;">Prota &amp; Promes</td><td style="border:1px solid #475569;padding:5px;">${esc(p.protaPromes)}</td></tr>
        <tr><td style="border:1px solid #475569;padding:5px;font-weight:bold;">Modul Ajar / Jobsheet Praktik</td><td style="border:1px solid #475569;padding:5px;">${esc(p.modulAjar)}</td></tr>
      </table>

      <div style="font-weight:bold;background:#f1f5f9;padding:4px 8px;border:1px solid #94a3b8;margin-bottom:6px;">B. CHECKLIST KELENGKAPAN 10 DOKUMEN AKREDITASI (BAN-PDM)</div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
        <thead><tr style="background:#e2e8f0;"><th style="border:1px solid #475569;padding:4px;width:30px;">No</th><th style="border:1px solid #475569;padding:4px;text-align:left;">Komponen Dokumen</th><th style="border:1px solid #475569;padding:4px;width:80px;">Status</th><th style="border:1px solid #475569;padding:4px;text-align:left;">Bukti / Lampiran</th></tr></thead>
        <tbody>${rowsCek}</tbody>
      </table>

      <div style="font-weight:bold;background:#f1f5f9;padding:4px 8px;border:1px solid #94a3b8;margin-bottom:6px;">C. REKAP KEHADIRAN, NILAI AKHIR &amp; ANALISIS KETUNTASAN (${cntTuntas} Tuntas / ${cntRem} Remedial)</div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
        <thead><tr style="background:#e2e8f0;"><th style="border:1px solid #475569;padding:4px;width:28px;">No</th><th style="border:1px solid #475569;padding:4px;width:70px;">NIS</th><th style="border:1px solid #475569;padding:4px;text-align:left;">Nama Siswa</th><th style="border:1px solid #475569;padding:4px;">H/S/I/A (% Hadir)</th><th style="border:1px solid #475569;padding:4px;width:65px;">Nilai Akhir</th><th style="border:1px solid #475569;padding:4px;width:50px;">Predikat</th><th style="border:1px solid #475569;padding:4px;width:65px;">Status</th></tr></thead>
        <tbody>${rowsNilai || '<tr><td colspan="7" style="border:1px solid #475569;padding:6px;text-align:center;">Belum ada siswa di kelas ini.</td></tr>'}</tbody>
      </table>

      <div style="font-weight:bold;background:#f1f5f9;padding:4px 8px;border:1px solid #94a3b8;margin-bottom:6px;">D. PROGRAM REMEDIAL/PENGAYAAN, REFLEKSI &amp; SUPERVISI AKADEMIK</div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <tr><td style="border:1px solid #475569;padding:5px;width:24%;font-weight:bold;">Program Remedial &amp; Pengayaan</td><td style="border:1px solid #475569;padding:5px;">${esc(p.remedialNote)}</td></tr>
        <tr><td style="border:1px solid #475569;padding:5px;font-weight:bold;">Refleksi Pembelajaran Guru</td><td style="border:1px solid #475569;padding:5px;">${esc(p.refleksi)}</td></tr>
        <tr><td style="border:1px solid #475569;padding:5px;font-weight:bold;">Supervisi Akademik</td><td style="border:1px solid #475569;padding:5px;">Tgl: ${esc(p.supervisiTgl)} | Supervisor: ${esc(p.supervisor)}<br>Catatan: ${esc(p.supervisiCatatan)}</td></tr>
      </table>

      <div style="display:flex;justify-content:space-between;margin-top:20px;padding:0 20px;">
        <div style="text-align:center;">Mengetahui,<br>Kepala SMK Muhammadiyah Denpasar<br><br><br><br>___________________________</div>
        <div style="text-align:center;">Denpasar, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Guru Mata Pelajaran,<br><br><br><br><strong>${esc(asg.guru)}</strong></div>
      </div>
    </div>
  `;
  const area = document.getElementById('printSheetArea');
  if (area) {
    area.innerHTML = html;
    window.print();
  }
}

// =========================================================================
// KELOLA MAPEL, SISWA MANUAL & BACKUP
// =========================================================================
function openAddAssignmentModal() {
  document.getElementById('asgGuru').value = '';
  document.getElementById('asgMapel').value = '';
  document.getElementById('asgKelas').value = 'XA';
  document.getElementById('asgJadwal').value = '';
  openModal('modalAddAssignment');
}

function submitAddAssignment(e) {
  e.preventDefault();
  const jenis = document.getElementById('asgJenis').value;
  const newAsg = {
    id: 'ASG-' + Date.now(),
    guru: document.getElementById('asgGuru').value.trim(),
    mapel: document.getElementById('asgMapel').value.trim(),
    kelas: document.getElementById('asgKelas').value.trim().toUpperCase(),
    prodi: (document.getElementById('asgProdi')?.value || 'ALL').toUpperCase(),
    customStudentNis: null,
    jadwal: document.getElementById('asgJadwal').value.trim(),
    weights: jenis === 'produktif'
      ? { latihan: 15, praktik: 50, ulangan: 15, uts: 0, uas: 20, kktp: 75 }
      : { latihan: 20, praktik: 15, ulangan: 20, uts: 20, uas: 25, kktp: 75 }
  };
  bgState.assignments.push(newAsg);
  bgState.activeAssignmentId = newAsg.id;
  saveBgState();
  closeModal('modalAddAssignment');
  renderAll();
}

// =========================================================================
// PILIH SISWA MANUAL PER MAPEL / PRODI (CHECKLIST)
// =========================================================================
let tempPickedNisSet = new Set();

function openPickStudentsModal() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const allFlat = getAllImportedStudentsFlat();
  if (allFlat.length === 0) {
    syncStudentsFromKesiswaan(true);
  }
  const currentList = getStudentsForActiveClass();
  tempPickedNisSet = new Set(currentList.map(s => String(s.nis)));
  document.getElementById('pickStudentsTitle').textContent = `Pilih Siswa: ${asg.mapel} (${asg.kelas})`;
  document.getElementById('pickFilterKelas').value = (asg.kelas && asg.kelas !== 'ALL') ? asg.kelas : 'ALL';
  document.getElementById('pickFilterProdi').value = (asg.prodi && asg.prodi !== 'ALL') ? asg.prodi : 'ALL';
  document.getElementById('pickSearch').value = '';
  renderPickStudentsList();
  openModal('modalPickStudents');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function getFilteredPickCandidates() {
  const q = (document.getElementById('pickSearch')?.value || '').trim().toLowerCase();
  const fk = document.getElementById('pickFilterKelas')?.value || 'ALL';
  const fp = document.getElementById('pickFilterProdi')?.value || 'ALL';
  return getAllImportedStudentsFlat().filter(st => {
    if (fk !== 'ALL' && String(st.kelas).toUpperCase() !== fk) return false;
    if (fp !== 'ALL' && normProdi(st.prodi) !== fp) return false;
    if (q && !st.nama.toLowerCase().includes(q) && !String(st.nis).toLowerCase().includes(q)) return false;
    return true;
  });
}

function renderPickStudentsList() {
  const box = document.getElementById('pickStudentsList');
  if (!box) return;
  const list = getFilteredPickCandidates();
  if (list.length === 0) {
    box.innerHTML = '<div class="py-6 text-center text-slate-400">Tidak ada siswa yang cocok dengan filter kelas/prodi ini.</div>';
    return;
  }
  box.innerHTML = list.map(st => {
    const chk = tempPickedNisSet.has(String(st.nis));
    return `
      <label class="flex items-center justify-between gap-2 p-2 rounded-xl border ${chk ? 'border-indigo-300 bg-indigo-50/50' : 'border-slate-200 bg-white'} hover:border-indigo-300 cursor-pointer">
        <div class="flex items-center gap-2.5 min-w-0">
          <input type="checkbox" ${chk ? 'checked' : ''} onchange="toggleTempPick('${st.nis}', this.checked)" class="rounded text-indigo-600">
          <div class="min-w-0">
            <div class="font-bold text-slate-900 truncate">${st.nama}</div>
            <div class="text-[10px] text-slate-400 font-mono">NIS: ${st.nis}</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">${st.kelas}</span>
          <span class="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px]">${st.prodi}</span>
        </div>
      </label>
    `;
  }).join('');
}

function toggleTempPick(nis, isChecked) {
  if (isChecked) tempPickedNisSet.add(String(nis));
  else tempPickedNisSet.delete(String(nis));
}

function pickToggleVisible(checked) {
  getFilteredPickCandidates().forEach(st => {
    if (checked) tempPickedNisSet.add(String(st.nis));
    else tempPickedNisSet.delete(String(st.nis));
  });
  renderPickStudentsList();
}

function savePickedStudents() {
  const asg = getActiveAssignment();
  if (!asg) return;
  asg.customStudentNis = Array.from(tempPickedNisSet);
  saveBgState();
  closeModal('modalPickStudents');
  renderAll();
}

function resetPickStudentsToAuto() {
  const asg = getActiveAssignment();
  if (!asg) return;
  asg.customStudentNis = null;
  saveBgState();
  closeModal('modalPickStudents');
  renderAll();
}

function deleteAssignment(id) {
  if (bgState.assignments.length <= 1) { alert('Minimal harus ada 1 mata pelajaran aktif.'); return; }
  if (!confirm('Hapus mata pelajaran ini beserta catatan absen & nilainya?')) return;
  bgState.assignments = bgState.assignments.filter(a => a.id !== id);
  if (bgState.activeAssignmentId === id) bgState.activeAssignmentId = bgState.assignments[0].id;
  saveBgState();
  renderAll();
}

function renderAssignmentList() {
  const box = document.getElementById('assignmentListContainer');
  if (!box) return;
  box.innerHTML = bgState.assignments.map(a => `
    <div class="p-3 rounded-2xl border ${a.id === bgState.activeAssignmentId ? 'border-indigo-300 bg-indigo-50/40' : 'border-slate-200 bg-slate-50/50'} flex items-center justify-between gap-2">
      <div class="min-w-0">
        <div class="font-bold text-slate-900 truncate">${a.kelas} — ${a.mapel}</div>
        <div class="text-[11px] text-slate-500">${a.guru} &bull; ${a.jadwal || 'Jadwal belum diisi'}</div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="bgState.activeAssignmentId='${a.id}';saveBgState();renderAll();" class="px-2.5 py-1 bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-bold">Pilih</button>
        <button type="button" onclick="deleteAssignment('${a.id}')" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold">Hapus</button>
      </div>
    </div>
  `).join('');
}

function addManualStudentPrompt() {
  const asg = getActiveAssignment();
  if (!asg) return;
  const nama = prompt(`Masukkan Nama Lengkap Siswa untuk Kelas ${asg.kelas}:`);
  if (!nama || !nama.trim()) return;
  const nis = prompt('Masukkan NIS Siswa (opsional):', String(Date.now()).slice(-4)) || String(Date.now()).slice(-4);
  const kls = asg.kelas.toUpperCase();
  if (!bgState.studentsByKelas[kls]) bgState.studentsByKelas[kls] = [];
  bgState.studentsByKelas[kls].push({ nis: nis.trim(), nama: nama.trim() });
  saveBgState();
  renderAll();
}

function backupBukuGuruJson() {
  const tgl = new Date().toISOString().split('T')[0];
  const blob = new Blob([JSON.stringify(bgState, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `BACKUP_BUKU_GURU_SMKM_${tgl}.json`;
  a.click();
}

function restoreBukuGuruJson(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data || !Array.isArray(data.assignments)) throw new Error('Format tidak valid');
      bgState = data;
      saveBgState();
      renderAll();
      alert('Restore data Buku Guru berhasil!');
    } catch (err) { alert('Gagal restore: ' + err.message); }
  };
  reader.readAsText(file);
}

window.addEventListener('storage', (e) => {
  if (e.key === 'smkm_global_tahun_ajaran') renderAll();
});

window.addEventListener('online', () => {
  if (bgPendingCloudPush) flushBgCloudPush();
});

window.addEventListener('beforeunload', () => {
  saveBgState(true);
  if (bgCloudPushTimer || bgPendingCloudPush) flushBgCloudPush();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && (bgCloudPushTimer || bgPendingCloudPush)) {
    saveBgState(true);
    flushBgCloudPush();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  loadBgState();
  renderAll();
  autoPullBgFromCloud();
});
