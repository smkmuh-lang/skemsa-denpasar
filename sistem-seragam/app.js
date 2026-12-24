/**
 * LOGIKA UTAMA APLIKASI PENGELOLAAN & DISTRIBUSI SERAGAM
 * SMK MUHAMMADIYAH DENPASAR
 * Fitur:
 * - Manajemen Stok Masuk Berdasarkan Nota
 * - Pencatatan Retur Gudang
 * - Input & Import Siswa Baru (Manual, Excel, & Paste Text)
 * - Pilihan Tarik SPMB: Hanya Siswa Baru Lunas vs Semua Siswa Baru vs Semua Siswa
 * - Matriks Distribusi Seragam & Edit Ukuran per Item (A1-C5)
 * - Pengurangan Stok Otomatis Real-Time
 * - Status Pembayaran Seragam (Lunas, Angsuran, Belum Bayar) & Peringatan Pengambilan
 * - Delete Setiap Siswa, Backup Data, & Clear All Data
 * - Cetak Tanda Terima & WhatsApp Generator
 */

// Standar Helper Normalisasi Prodi Lintas Modul (HTL / PH / Hotel -> HTL, KUL / Boga -> KUL, DKV -> DKV)
function normalizeProdi(val) {
  const v = String(val || '').toUpperCase().trim();
  if (v.includes('KUL') || v.includes('BOGA') || v.includes('KULINER')) return 'KUL';
  if (v.includes('HTL') || v.includes('PH') || v.includes('HOTEL') || v.includes('PERHOTELAN')) return 'HTL';
  return 'DKV';
}

// Urutkan Master Kode Item secara otomatis A to Z (natural sort: A1, A2, A4a, A4b, B1, C1...)
function sortMasterItemsAZ() {
  if (!AppState || !Array.isArray(AppState.masterItems)) return;
  AppState.masterItems.sort((a, b) =>
    String(a.kode || '').localeCompare(String(b.kode || ''), 'id', { numeric: true, sensitivity: 'base' })
  );
}

// Ambil daftar item seragam siswa dari Master Kode Item (opsional filter prodi & jenis kelamin)
function getStudentUniformMasterItems(student = null) {
  const list = (AppState && Array.isArray(AppState.masterItems)) ? AppState.masterItems : [];
  const filtered = list.filter(m => {
    if (!m || !m.kode) return false;
    const katLower = String(m.kategori || '').toLowerCase();
    if (m.kode.startsWith('F') || katLower.includes('guru')) return false;
    if (student) {
      if (m.prodi && normalizeProdi(m.prodi) !== normalizeProdi(student.prodi)) return false;
      if (m.peruntukan === 'Putri' && student.gender !== 'P') return false;
      if (m.peruntukan === 'Putra' && student.gender !== 'L') return false;
    }
    return true;
  });
  return filtered.sort((a, b) =>
    String(a.kode || '').localeCompare(String(b.kode || ''), 'id', { numeric: true, sensitivity: 'base' })
  );
}

// Storage Key
const STORAGE_KEY = 'smkm_seragam_state_v1';

// Expose early navigation handler on window agar tombol selalu dapat diklik sejak awal parse DOM
if (typeof window !== 'undefined') {
  window.switchTab = switchTab;
}

// Global Application State
let AppState = {
  masterItems: [],
  stokMasuk: [],
  returStok: [],
  students: [],
  requestUkuran: [],
  settings: {},
  activeTab: 'dashboard',
  selectedStudentForReceipt: null,
  quickEditTarget: null, // { nis, kode }
  filters: {
    dashboardItem: 'ALL',
    dashboardPeruntukan: 'ALL',
    stokNota: 'ALL',
    stokKode: 'ALL',
    stokSearch: '',
    returSearch: '',
    siswaProdi: 'ALL',
    siswaGender: 'ALL',
    siswaStatus: 'ALL',
    siswaBayar: 'ALL',
    siswaSearch: '',
    requestStatus: 'ALL',
    requestSearch: ''
  }
};

// ==========================================
// 1. INISIALISASI & PERSISTENSI DATA
// ==========================================
// ----------------------------------------------------------------------
// HELPER: NORMALISASI UKURAN & STANDARISASI ITEM
// ----------------------------------------------------------------------
function normalizeSize(kode, rawSize) {
  if (!rawSize) return '';
  const s = String(rawSize).trim();
  if (kode.startsWith('C') || s === '\u2714' || s === 'A' || s === 'All' || s === '?') {
    return 'All';
  }
  return s;
}

function migrateAndSanitizeState() {
  if (!AppState.masterItems) AppState.masterItems = [];
  
  // 1. Migrasi Master Items: A5 Fortasi Guru menjadi F13
  const itemA5 = AppState.masterItems.find(m => m.kode === 'A5');
  if (itemA5 && (itemA5.kategori === 'Baju Guru' || itemA5.nama.includes('Guru'))) {
    itemA5.kode = 'F13';
  }
  if (!AppState.masterItems.some(m => m.kode === 'F13')) {
    AppState.masterItems.push({ kode: "F13", nama: "Fortasi Guru", kategori: "Baju Guru", peruntukan: "Umum", sizes: ["S","M","L","XL","XXL","All"] });
  }
  AppState.masterItems.forEach(m => {
    if (m.kode.startsWith('C')) {
      m.sizes = ['All'];
      if (m.kode === 'C1') m.peruntukan = 'Umum';
      else m.peruntukan = 'Putri';
    }
  });

  // 2. Migrasi Stok Masuk:
  (AppState.stokMasuk || []).forEach(sm => {
    if (sm.kodeItem === 'A5' && (!AppState.masterItems.some(m => m.kode === 'A5' && !String(m.kategori || '').toLowerCase().includes('guru')))) sm.kodeItem = 'F13';
    if (sm.kodeItem === 'C1') { sm.peruntukan = 'Umum'; sm.ukuran = 'All'; }
    if (sm.kodeItem === 'C4' || sm.kodeItem === 'C5') { sm.peruntukan = 'Putri'; sm.ukuran = 'All'; }
    if (sm.ukuran === 'A' || sm.ukuran === '\u2714' || sm.ukuran === '?') sm.ukuran = 'All';
  });

  // 3. Migrasi Retur Stok:
  (AppState.returStok || []).forEach(rt => {
    if (rt.kodeItem === 'A8' && (rt.ukuran === 'All' || !rt.ukuran)) {
      rt.ukuran = (rt.peruntukan === 'Putri') ? 'M' : 'L';
    }
    if (rt.ukuran === 'A' || rt.ukuran === '\u2714' || rt.ukuran === '?') rt.ukuran = 'All';
  });

  // 4. Migrasi Siswa:
  (AppState.students || []).forEach(s => {
    if (!s.statusBayar) s.statusBayar = 'Lunas';
    if (!s.kategori) {
      s.kategori = (s.kelas && s.kelas.startsWith('X') && !s.kelas.startsWith('XI') && !s.kelas.startsWith('XII')) 
        ? 'Siswa Baru (2026/2027)' : 'Siswa Lama';
    }
    if (s.seragam) {
      if (s.seragam.A5 && !AppState.masterItems.some(m => m.kode === 'A5' && !String(m.kategori || '').toLowerCase().includes('guru'))) delete s.seragam.A5;
      Object.keys(s.seragam).forEach(k => {
        if (k.startsWith('C')) {
          const val = s.seragam[k];
          if (val && val !== '-' && val !== '') {
            s.seragam[k] = 'All';
          }
        }
      });
    }
    updateStudentCompletionStatus(s);
  });
}

function initAppState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      AppState.masterItems = parsed.masterItems || INITIAL_MASTER_ITEMS;
      AppState.stokMasuk = parsed.stokMasuk || INITIAL_STOK_MASUK;
      AppState.returStok = parsed.returStok || INITIAL_RETUR_STOK;
      AppState.students = parsed.students || INITIAL_STUDENTS;
      AppState.requestUkuran = parsed.requestUkuran || INITIAL_REQUEST_UKURAN;
      AppState.settings = parsed.settings || INITIAL_SETTINGS;
      migrateAndSanitizeState();
    } else {
      resetToDefaultState(false);
    }
  } catch (err) {
    console.error('Error loading state from localStorage:', err);
    resetToDefaultState(false);
  }

  // Pastikan setiap siswa memiliki field statusBayar & kategori
  try {
    if (Array.isArray(AppState.students)) {
      AppState.students.forEach(s => {
        if (!s) return;
        if (!s.statusBayar) s.statusBayar = 'Lunas';
        if (!s.kategori) {
          s.kategori = (s.kelas && s.kelas.startsWith('X') && !s.kelas.startsWith('XI') && !s.kelas.startsWith('XII')) 
            ? 'Siswa Baru (2026/2027)' : 'Siswa Lama';
        }
      });
    }
  } catch (e) {
    console.warn('Error sanitizing students:', e);
  }

  // Bersihkan siswa yang telah dicatat terhapus di SPMB jika belum mengambil seragam
  try {
    const deletedSet = new Set();
    const rawDel = localStorage.getItem('smkm_deleted_students');
    if (rawDel) {
      const delArr = JSON.parse(rawDel);
      if (Array.isArray(delArr)) delArr.forEach(x => deletedSet.add(String(x).trim().toLowerCase()));
    }

    if (deletedSet.size > 0 && Array.isArray(AppState.students)) {
      AppState.students = AppState.students.filter(s => {
        if (!s) return false;
        const sName = (s.nama || '').trim().toLowerCase();
        const sReg = s.regId ? String(s.regId).trim().toLowerCase() : '';
        const sNis = s.nis ? String(s.nis).trim().toLowerCase() : '';
        if (deletedSet.has(sName) || (sReg && deletedSet.has(sReg)) || (sNis && deletedSet.has(sNis))) {
          const uniformCount = Object.values(s.seragam || {}).filter(v => v && v !== '-').length;
          if (uniformCount === 0 && (s.status === 'Belum Mengambil' || !s.status)) {
            return false;
          }
        }
        return true;
      });
    }
  } catch(e) {
    console.warn('Error filtering deleted students:', e);
  }

  try {
    if (Array.isArray(AppState.students) && AppState.students.length > 0 && !AppState.selectedStudentForReceipt) {
      const fadil = AppState.students.find(s => (s && s.nama ? String(s.nama).toLowerCase().includes('fadil') : false));
      AppState.selectedStudentForReceipt = fadil ? fadil.nis : (AppState.students[0] ? AppState.students[0].nis : null);
    }
  } catch (e) {
    console.warn('Error selecting student for receipt:', e);
  }

  try {
    // JAMINAN KEAMANAN: AppState.filters selalu lengkap dan tidak pernah undefined
    AppState.filters = Object.assign({
      dashboardItem: 'ALL',
      dashboardPeruntukan: 'ALL',
      stokNota: 'ALL',
      stokKode: 'ALL',
      stokSearch: '',
      returSearch: '',
      siswaProdi: 'ALL',
      siswaGender: 'ALL',
      siswaStatus: 'ALL',
      siswaBayar: 'ALL',
      siswaSearch: '',
      requestStatus: 'ALL',
      requestSearch: ''
    }, AppState.filters || {});

    saveAppState();
    checkExternalSyncData();
    checkAndCreateOpeningDailySnapshot();
    renderAllViews();
  } catch (err) {
    console.error('Error during init rendering:', err);
  }
}

function saveAppState() {
  try {
    const dataToSave = {
      masterItems: AppState.masterItems,
      stokMasuk: AppState.stokMasuk,
      returStok: AppState.returStok,
      students: AppState.students,
      requestUkuran: AppState.requestUkuran,
      settings: AppState.settings
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (err) {
    console.error('Error saving state:', err);
  }
}

function resetToDefaultState(promptUser = true) {
  if (promptUser && !confirm('Apakah Anda yakin ingin mereset seluruh data kembali ke data bawaan awal? Semua perubahan data akan dikembalikan.')) {
    return;
  }
  AppState.masterItems = JSON.parse(JSON.stringify(INITIAL_MASTER_ITEMS));
  AppState.stokMasuk = JSON.parse(JSON.stringify(INITIAL_STOK_MASUK));
  AppState.returStok = JSON.parse(JSON.stringify(INITIAL_RETUR_STOK));
  AppState.students = JSON.parse(JSON.stringify(INITIAL_STUDENTS));
  AppState.requestUkuran = JSON.parse(JSON.stringify(INITIAL_REQUEST_UKURAN));
  AppState.settings = JSON.parse(JSON.stringify(INITIAL_SETTINGS));
  AppState.filters = {
    dashboardItem: 'ALL',
    dashboardPeruntukan: 'ALL',
    stokNota: 'ALL',
    stokKode: 'ALL',
    stokSearch: '',
    returSearch: '',
    siswaProdi: 'ALL',
    siswaGender: 'ALL',
    siswaStatus: 'ALL',
    siswaBayar: 'ALL',
    siswaSearch: '',
    requestStatus: 'ALL',
    requestSearch: ''
  };

  // Pastikan status bayar terinisialisasi
  AppState.students.forEach(s => {
    if (!s.statusBayar) s.statusBayar = 'Lunas';
  });

  AppState.selectedStudentForReceipt = AppState.students[0] ? AppState.students[0].nis : null;
  saveAppState();
  renderAllViews();
  if (promptUser) {
    showToast('Data aplikasi berhasil direset ke pengaturan awal.', 'success');
  }
}

// ==========================================
// 2. DETEKSI & PILIHAN SINKRONISASI DATA SPMB/KESISWAAN
// ==========================================

/**
 * Mengumpulkan seluruh calon siswa dari berbagai sumber penyimpanan lokal:
 * - SPMB Live: smkm_spmb_students_data
 * - SPMB Export: smkm_spmb_students & spmbStudents
 * - SPMB Online: smkm_online_registrations
 * - SPMB Formulir / Google Form: smkm_calon_siswa_2027
 * - Kesiswaan Master: kesiswaan_master_students
 * - Rekap Pembayaran Kwitansi Kas: smkm_kuitansi_list
 */
function getAllExternalStudents(scope = 'SPMB_ONLY') {
  const studentsMap = new Map();

  // 1. Baca data kuitansi Kas Masuk Bendahara untuk mendeteksi siswa yang telah mencicil/membayar
  const receiptsByStudent = {};
  try {
    const rawKuitansi = localStorage.getItem('smkm_kuitansi_list');
    if (rawKuitansi) {
      const kList = JSON.parse(rawKuitansi);
      if (Array.isArray(kList)) {
        kList.forEach(k => {
          if (k && k.nama) {
            const key = k.nama.trim().toLowerCase();
            const nominal = Number(k.bayar || k.total || k.nominal || k.totalMasuk || 0);
            receiptsByStudent[key] = (receiptsByStudent[key] || 0) + nominal;
          }
        });
      }
    }
  } catch (e) {
    console.warn('Error reading smkm_kuitansi_list:', e);
  }

  // 1b. Baca daftar siswa yang telah dihapus di SPMB (Tombstone)
  const deletedSet = new Set();
  try {
    const rawDeleted = localStorage.getItem('smkm_deleted_students');
    if (rawDeleted) {
      const delArr = JSON.parse(rawDeleted);
      if (Array.isArray(delArr)) {
        delArr.forEach(x => deletedSet.add(String(x).trim().toLowerCase()));
      }
    }
  } catch (e) {}

  // 2. Daftar sumber data yang diperiksa secara berurutan berbasis Hierarki SSOT
  // HANYA tarik sumber pendaftaran SPMB murni (Calon Siswa Baru) saat scope = 'SPMB_ONLY'
  const sources = [];

  const rawLive = localStorage.getItem('smkm_spmb_students_data');
  const rawExport = localStorage.getItem('smkm_spmb_students');
  const rawSp = localStorage.getItem('spmbStudents');

  if (rawLive && rawLive !== '[]') {
    sources.push({ key: 'smkm_spmb_students_data', type: 'spmb_live', label: 'SPMB Aktif' });
  } else if (rawExport && rawExport !== '[]') {
    sources.push({ key: 'smkm_spmb_students', type: 'spmb_export', label: 'SPMB Export' });
  } else if (rawSp && rawSp !== '[]') {
    sources.push({ key: 'spmbStudents', type: 'spmb_raw', label: 'SPMB Raw' });
  } else if (!rawLive && !rawExport && !rawSp) {
    // Hanya periksa pendaftaran online / Google Form jika aplikasi SPMB belum pernah dijalankan sama sekali
    sources.push({ key: 'smkm_online_registrations', type: 'online', label: 'Pendaftaran Online' });
    sources.push({ key: 'smkm_calon_siswa_2027', type: 'spmb_form', label: 'SPMB Google Form' });
  }

  // Hanya tambahkan database siswa aktif sekolah dari Kesiswaan jika diminta secara eksplisit (mode ALL_STUDENTS)
  if (scope === 'ALL_STUDENTS') {
    sources.push({ key: 'kesiswaan_master_students', type: 'kesiswaan', label: 'Database Kesiswaan' });
  }

  sources.forEach(src => {
    try {
      const raw = localStorage.getItem(src.key);
      if (!raw) return;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return;

      list.forEach((s, idx) => {
        if (!s || !s.nama || typeof s.nama !== 'string') return;
        const normName = s.nama.trim().toLowerCase();
        if (!normName) return;

        // Lewati hanya jika ada flag eksplisit isDummy
        if (s.isDummy) return;

        // Siswa yang berstatus mundur tidak ditarik ke seragam
        if (s.statusSiswa === 'mundur' || s.status === 'mundur') return;

        // CEK TOMBSTONE: Jangan tarik siswa yang sudah dihapus di SPMB
        const regIdVal = s.regId || s.noPendaftaran || null;
        const regIdNorm = regIdVal ? String(regIdVal).trim().toLowerCase() : '';
        const nisNorm = s.nis ? String(s.nis).trim().toLowerCase() : '';
        if (deletedSet.has(normName) || (regIdNorm && deletedSet.has(regIdNorm)) || (nisNorm && deletedSet.has(nisNorm))) {
          return;
        }

        // Kalkulasi pembayaran dari berbagai field yang mungkin digunakan
        const p1 = Number(s.pemb1) || 0;
        const p2 = Number(s.pemb2) || 0;
        const p3 = Number(s.pemb3) || 0;
        const pNominal = Number(s.nominalBayar) || Number(s.bayar) || Number(s.totalBayar) || Number(s.estimasiDp) || 0;
        const pKuitansi = receiptsByStudent[normName] || 0;

        const totalBayar = Math.max(p1 + p2 + p3, pNominal, pKuitansi);

        // Estimasi Tagihan Pokok
        let tagihan = 5500000;
        if (s.biayaSnapshot && s.biayaSnapshot.total) {
          tagihan = Number(s.biayaSnapshot.total) || 5500000;
        } else if (s.tagihan) {
          tagihan = Number(s.tagihan) || 5500000;
        }

        // Tentukan Status Bayar Secara Akurat:
        // - Lunas: totalBayar >= tagihan atau status eksplisit 'lunas'
        // - Angsuran: totalBayar > 0 (mencicil / bayar bertahap / DP) atau status mengandung 'angsuran'/'cicil'/'dp'
        // - Belum Bayar: totalBayar === 0
        let statusBayar = 'Belum Bayar';
        const rawStatus = String(s.statusBayar || s.status || s.statusPembayaran || '').toLowerCase();

        if (totalBayar >= (tagihan - 1000) || rawStatus === 'lunas') {
          statusBayar = 'Lunas';
        } else if (totalBayar > 0 || rawStatus.includes('angsur') || rawStatus.includes('cicil') || rawStatus.includes('dp') || rawStatus.includes('bayar')) {
          statusBayar = 'Angsuran';
        } else {
          statusBayar = 'Belum Bayar';
        }

        // Klasifikasi Siswa Baru vs Siswa Lama
        // Siswa dari SPMB selalu calon siswa baru; Siswa dari Kesiswaan adalah siswa aktif lama
        const isSiswaBaru = src.type !== 'kesiswaan';

        // NIS Siswa
        let nis = s.nis;
        if (!nis) {
          nis = s.id ? (2026000 + Number(s.id)) : (2026000 + studentsMap.size + 1);
        }

        const rawReqSize = (s.ukuran || s.ukuranSeragam || s.ukuranBaju || s.paketUkuran || s.paket || s.size || 'M').toString().trim().toUpperCase();
        const cleanReqSize = ['S', 'M', 'L', 'XL', 'XXL'].includes(rawReqSize) ? rawReqSize : 'M';

        const studentData = {
          regId: regIdVal,
          nis: nis,
          id: s.id,
          nama: s.nama.trim(),
          gender: s.gender || (s.kelas && s.kelas.endsWith('A') ? 'P' : 'L') || 'L',
          kelas: s.kelas || (s.gender === 'P' ? 'XA' : 'XB'),
          prodi: typeof normalizeProdi === 'function' ? normalizeProdi(s.prodi) : (s.prodi || 'DKV'),
          telp: s.telp || '',
          sekolah: s.sekolah || '',
          gelombang: s.gelombang || '1',
          totalBayar: totalBayar,
          pemb1: p1,
          pemb2: p2,
          pemb3: p3,
          statusBayar: statusBayar,
          isSiswaBaru: isSiswaBaru,
          requestUkuran: cleanReqSize,
          seragam: s.seragam || {},
          source: src.label
        };

        // Merge cerdas berbasis SSOT regId (prioritas 1) atau nama normalisasi (prioritas 2)
        const lookupKey = regIdVal ? ('reg_' + regIdVal) : ('name_' + normName);
        if (studentsMap.has(lookupKey)) {
          const existing = studentsMap.get(lookupKey);
          if (studentData.totalBayar > existing.totalBayar || (studentData.statusBayar !== 'Belum Bayar' && existing.statusBayar === 'Belum Bayar')) {
            studentsMap.set(lookupKey, Object.assign({}, existing, studentData));
          }
        } else {
          studentsMap.set(lookupKey, studentData);
        }
      });
    } catch (e) {
      console.warn(`Error reading source ${src.key}:`, e);
    }
  });

  return Array.from(studentsMap.values());
}

function checkExternalSyncData() {
  const extList = getAllExternalStudents('SPMB_ONLY');
  const bannerEl = document.getElementById('externalSyncBanner');
  if (!bannerEl) return;

  if (extList.length > 0) {
    bannerEl.classList.remove('hidden');
    const textEl = document.getElementById('externalSyncText');
    if (textEl) {
      const paidCount = extList.filter(s => s.statusBayar === 'Lunas' || s.statusBayar === 'Angsuran').length;
      textEl.innerHTML = `Terdeteksi <strong>${extList.length} calon siswa pendaftar</strong> di SPMB (${paidCount} Lunas/Cicil, ${extList.length - paidCount} Belum Bayar). Siap disinkronkan ke Gudang Seragam.`;
    }
  } else {
    bannerEl.classList.add('hidden');
  }
}

// ==============================================================
// 4B. CADANGAN HARIAN OTOMATIS (AUTO-DAILY SNAPSHOT ENGINE)
// ==============================================================
const STORAGE_SNAPSHOTS_KEY = 'smkm_seragam_snapshots_v1';

function checkAndCreateOpeningDailySnapshot() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(STORAGE_SNAPSHOTS_KEY);
    let list = saved ? JSON.parse(saved) : [];
    
    // Cek apakah snapshot hari ini sudah dibuat saat pertama kali dibuka
    const hasTodaySnapshot = list.some(s => s.date === today && s.isDailyOpening);
    if (!hasTodaySnapshot && AppState.students && AppState.students.length > 0) {
      createDailySnapshot(`Auto-Snapshot Pembukaan Harian (${today})`, true);
    }
  } catch(e) {
    console.warn('Gagal cek auto-daily snapshot:', e);
  }
}

function createDailySnapshot(label = 'Snapshot Cadangan', isDailyOpening = false) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const saved = localStorage.getItem(STORAGE_SNAPSHOTS_KEY);
    let list = saved ? JSON.parse(saved) : [];

    const snapshot = {
      id: 'snap_' + Date.now(),
      date: today,
      time: timeStr,
      timestamp: Date.now(),
      label: label,
      isDailyOpening: isDailyOpening,
      totalSiswa: (AppState.students || []).length,
      totalStokMasuk: (AppState.stokMasuk || []).length,
      totalRetur: (AppState.returStok || []).length,
      data: JSON.parse(JSON.stringify(AppState))
    };

    list.unshift(snapshot);
    // Simpan maksimal 7 snapshot harian terakhir untuk efisiensi penyimpanan
    if (list.length > 7) list = list.slice(0, 7);

    localStorage.setItem(STORAGE_SNAPSHOTS_KEY, JSON.stringify(list));
    renderDailySnapshotsUI();
    return snapshot;
  } catch(e) {
    console.error('Error createDailySnapshot:', e);
  }
}

function manualCreateDailySnapshot() {
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  createDailySnapshot(`Checkpoint Manual Petugas (${time})`, false);
  showToast('Checkpoint snapshot cadangan berhasil dibuat!', 'success');
}

function getDailySnapshotsList() {
  try {
    const saved = localStorage.getItem(STORAGE_SNAPSHOTS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch(e) {
    return [];
  }
}

function restoreDailySnapshot(snapshotId) {
  const list = getDailySnapshotsList();
  const target = list.find(s => s.id === snapshotId);
  if (!target) {
    showToast('Snapshot tidak ditemukan!', 'error');
    return;
  }

  if (!confirm(`Kembalikan kondisi data seragam ke "${target.label}" (${target.date} ${target.time})?\n\nSistem akan otomatis mencadangkan data Anda saat ini sebelum melakukan restore.`)) {
    return;
  }

  // Backup data saat ini terlebih dahulu sebagai pengaman ganda
  createDailySnapshot('Cadangan Otomatis Sebelum Restore Snapshot', false);

  AppState = JSON.parse(JSON.stringify(target.data));
  AppState.filters = Object.assign({
    dashboardItem: 'ALL',
    dashboardPeruntukan: 'ALL',
    stokNota: 'ALL',
    stokKode: 'ALL',
    stokSearch: '',
    returSearch: '',
    siswaProdi: 'ALL',
    siswaGender: 'ALL',
    siswaStatus: 'ALL',
    siswaBayar: 'ALL',
    siswaSearch: '',
    requestStatus: 'ALL',
    requestSearch: ''
  }, AppState.filters || {});
  migrateAndSanitizeState();
  saveAppState();
  renderAllViews();
  showToast(`Data seragam berhasil dipulihkan ke kondisi ${target.date} ${target.time}!`, 'success');
}

function renderDailySnapshotsUI() {
  const container = document.getElementById('dailySnapshotsListContainer');
  if (!container) return;

  const list = getDailySnapshotsList();
  if (list.length === 0) {
    container.innerHTML = `
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-400">
        <i data-lucide="shield-alert" class="w-6 h-6 mx-auto mb-1 opacity-50"></i>
        <p class="font-medium text-xs">Belum ada snapshot harian tersimpan. Snapshot dibuat otomatis setiap kali aplikasi dibuka.</p>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  let html = '<div class="space-y-2">';
  list.forEach((snap) => {
    const isToday = snap.date === new Date().toISOString().split('T')[0];
    html += `
      <div class="p-3 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
        <div class="flex items-start gap-2.5">
          <span class="p-1.5 ${isToday ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'} rounded-lg font-mono font-bold text-[10px] shrink-0 mt-0.5">
            ${snap.time}
          </span>
          <div>
            <div class="flex items-center gap-2">
              <strong class="font-bold text-slate-800 text-xs">${snap.label}</strong>
              <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${isToday ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">
                ${isToday ? 'Hari Ini (' + snap.date + ')' : snap.date}
              </span>
            </div>
            <div class="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
              <span>👥 ${snap.totalSiswa || 0} Siswa</span>
              <span>•</span>
              <span>📦 ${snap.totalStokMasuk || 0} Nota Masuk</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 self-end sm:self-auto">
          <button type="button" onclick="restoreDailySnapshot('${snap.id}')" class="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 text-slate-700 border border-slate-200 rounded-lg font-bold text-xs transition flex items-center gap-1.5 shadow-2xs">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Pulihkan
          </button>
        </div>
      </div>
    `;
  });
  html += '</div>';

  container.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

// ==============================================================
// 4C. SMART-MERGE ENGINE (PENGGABUNGAN NON-DESTRUKTIF ANTI-OVERWRITE)
// ==============================================================
function smartMergeIncomingStudents(incomingList, sourceName = 'SPMB') {
  if (!Array.isArray(incomingList) || incomingList.length === 0) {
    showToast('Tidak ada data siswa yang valid untuk disinkronkan.', 'warning');
    return;
  }

  // Auto-Snapshot sebelum sinkronisasi sebagai sabuk pengaman ekstra
  createDailySnapshot(`Sebelum Sinkronisasi ${sourceName}`, false);

  let addedCount = 0;
  let updatedCount = 0;
  let protectedUniformsCount = 0;

  let nextNIS = 1100;
  AppState.students.forEach(s => {
    const n = parseInt(s.nis);
    if (!isNaN(n) && n >= nextNIS) nextNIS = n + 1;
  });

  incomingList.forEach(item => {
    const rawRegId = item.regId || item.noPendaftaran || '';
    const regIdStr = rawRegId ? String(rawRegId).trim() : '';
    const rawNis = item.nis || item.NIS || item['No Induk'] || '';
    const rawNama = item.nama || item['Nama Siswa'] || item['Nama'] || item.NAMA || '';
    if (!rawNama && !rawNis && !regIdStr) return;

    const nisStr = rawNis ? String(rawNis).trim() : '';
    const namaStr = rawNama ? String(rawNama).trim().toLowerCase() : '';

    // Cari siswa yang sudah ada di database seragam berbasis SSOT regId, NIS, atau Nama
    const existing = AppState.students.find(s => 
      (regIdStr && s.regId && String(s.regId).trim() === regIdStr) ||
      (nisStr && String(s.nis).trim() === nisStr) ||
      (namaStr && s.nama && s.nama.trim().toLowerCase() === namaStr)
    );

    const gender = (item.gender || item['L/P'] || item['Gender'] || item['Jenis Kelamin'] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L';
    const kelas = item.kelas || item.Kelas || (gender === 'P' ? 'XA' : 'XB');
    const prodi = item.prodi || item.Prodi || item.Jurusan || item['Jurusan'] || 'DKV';
    const telp = item.telp || item.noHp || item['No HP'] || item['Telp'] || '';
    const statusBayar = item.statusBayar || item['Status Bayar'] || item.status_bayar || 'Lunas';
    const totalBayar = item.totalBayar || item['Total Bayar'] || 0;
    const isSiswaBaru = item.isSiswaBaru !== undefined ? item.isSiswaBaru : true;

    if (existing) {
      // 1. UPDATE DATA IDENTITAS & PEMBAYARAN DARI SPMB
      if (regIdStr && !existing.regId) existing.regId = regIdStr;
      existing.nama = rawNama || existing.nama;
      existing.gender = gender;
      if (kelas) existing.kelas = kelas;
      if (prodi) existing.prodi = prodi;
      if (telp) existing.telp = telp;
      existing.statusBayar = statusBayar;
      if (totalBayar) existing.totalBayar = totalBayar;
      if (isSiswaBaru) existing.kategori = 'Siswa Baru (2026/2027)';
      if (item.requestUkuran && !existing.requestUkuran) {
        existing.requestUkuran = item.requestUkuran;
      }

      // 2. 🛡️ PERTAHANKAN SERAGAM FISIK GUDANG! JANGAN PERNAH MENGHAPUS / MENIMPA KE KOSONG!
      if (!existing.seragam) existing.seragam = {};
      if (item.seragam && typeof item.seragam === 'object') {
        Object.keys(item.seragam).forEach(k => {
          const val = item.seragam[k];
          // Hanya isi jika di gudang seragam ini belum ada catatan
          if (val && val !== '-' && (!existing.seragam[k] || existing.seragam[k] === '-')) {
            existing.seragam[k] = val;
          }
        });
      }

      // Hitung item seragam yang aktif terlindungi
      const countGiven = Object.values(existing.seragam).filter(v => v && v !== '-').length;
      if (countGiven > 0) protectedUniformsCount++;

      updateStudentCompletionStatus(existing);
      updatedCount++;
    } else {
      // 3. TAMBAHKAN SEBAGAI SISWA BARU
      let targetNis = parseInt(nisStr);
      if (isNaN(targetNis) || !targetNis) {
        targetNis = nextNIS++;
      }

      const newStudent = {
        regId: regIdStr || null,
        nis: targetNis,
        nama: rawNama || 'Siswa Baru',
        gender: gender,
        kelas: kelas,
        prodi: prodi,
        telp: telp,
        statusBayar: statusBayar,
        totalBayar: totalBayar,
        kategori: isSiswaBaru ? 'Siswa Baru (2026/2027)' : 'Siswa Lama',
        requestUkuran: item.requestUkuran || 'M',
        seragam: item.seragam || {},
        status: 'Belum Mengambil'
      };
      updateStudentCompletionStatus(newStudent);
      AppState.students.push(newStudent);
      addedCount++;
    }
  });

  // 4. PEMBERSIHAN OTOMATIS SISWA YANG TELAH DIHAPUS DI SPMB
  let purgedCount = 0;
  if (sourceName.includes('SPMB') || sourceName.includes('File JSON')) {
    const validIncomingNames = new Set(incomingList.map(item => (item.nama || '').trim().toLowerCase()));
    const validIncomingRegIds = new Set(incomingList.map(item => item.regId ? String(item.regId).trim().toLowerCase() : '').filter(Boolean));

    const deletedSet = new Set();
    try {
      const rawDel = localStorage.getItem('smkm_deleted_students');
      if (rawDel) {
        const delArr = JSON.parse(rawDel);
        if (Array.isArray(delArr)) delArr.forEach(x => deletedSet.add(String(x).trim().toLowerCase()));
      }
    } catch(e){}

    const beforeCount = AppState.students.length;
    AppState.students = AppState.students.filter(s => {
      const isSiswaBaru = s.kategori === 'Siswa Baru (2026/2027)' || (s.kelas && s.kelas.startsWith('X') && !s.kelas.startsWith('XI') && !s.kelas.startsWith('XII'));
      if (!isSiswaBaru) return true; // Siswa kelas XI dan XII tidak disentuh

      const sName = (s.nama || '').trim().toLowerCase();
      const sReg = s.regId ? String(s.regId).trim().toLowerCase() : '';
      const sNis = s.nis ? String(s.nis).trim().toLowerCase() : '';

      const isMarkedDeleted = deletedSet.has(sName) || (sReg && deletedSet.has(sReg)) || (sNis && deletedSet.has(sNis));
      const notInIncoming = !validIncomingNames.has(sName) && (!sReg || !validIncomingRegIds.has(sReg));

      if (isMarkedDeleted || notInIncoming) {
        const uniformCount = Object.values(s.seragam || {}).filter(v => v && v !== '-').length;
        if (uniformCount === 0 && (s.status === 'Belum Mengambil' || !s.status)) {
          // Bersihkan data siswa ini karena sudah dihapus di SPMB
          if (typeof recordDeletedStudent === 'function') {
            recordDeletedStudent(s.nama, s.regId, s.nis);
          }
          return false;
        } else if (uniformCount > 0) {
          // Seragam sudah terlanjur keluar fisik: jangan hapus baris agar stok tidak selisih, beri tanda mundur
          s.statusBayar = 'Mundur / Batal';
          s.kategori = 'Siswa Mundur (Audit Seragam)';
        }
      }
      return true;
    });
    purgedCount = beforeCount - AppState.students.length;
  }

  saveAppState();
  renderAllViews();

  showSmartMergeResultModal({
    sourceName,
    addedCount,
    updatedCount,
    protectedUniformsCount,
    purgedCount,
    totalSiswa: AppState.students.length
  });
}

function showSmartMergeResultModal(result) {
  const modal = document.getElementById('modalSmartMergeResult');
  if (!modal) return;

  const subtitle = document.getElementById('mergeResultSubtitle');
  const addedEl = document.getElementById('mergeResultAdded');
  const updatedEl = document.getElementById('mergeResultUpdated');
  const protectedEl = document.getElementById('mergeResultProtected');
  const totalEl = document.getElementById('mergeResultTotalSiswa');

  if (subtitle) {
    let sub = `Sinkronisasi dari ${result.sourceName || 'SPMB'} berhasil tanpa menimpa seragam.`;
    if (result.purgedCount > 0) {
      sub += ` (${result.purgedCount} siswa yang dihapus di SPMB otomatis dibersihkan).`;
    }
    subtitle.textContent = sub;
  }
  if (addedEl) addedEl.textContent = result.addedCount || 0;
  if (updatedEl) updatedEl.textContent = result.updatedCount || 0;
  if (protectedEl) protectedEl.textContent = result.protectedUniformsCount || 0;
  if (totalEl) totalEl.textContent = `${result.totalSiswa || 0} Siswa`;

  showModal(modal);
  if (window.lucide) lucide.createIcons();
}

function showModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.style.display = 'flex';
  modal.style.pointerEvents = 'auto';
  if (window.lucide) {
    try { lucide.createIcons(); } catch(e){}
  }
}
window.showModal = showModal;

function hideModal(modal) {
  if (!modal) return;
  modal.classList.add('hidden');
  modal.style.display = 'none';
  modal.style.pointerEvents = 'none';
}
window.hideModal = hideModal;

function closeModalSmartMergeResult() {
  const modal = document.getElementById('modalSmartMergeResult');
  if (modal) {
    hideModal(modal);
  }
}

function importSiswaFromJSONFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      const studentsList = data.students || (Array.isArray(data) ? data : []);
      if (!Array.isArray(studentsList) || studentsList.length === 0) {
        alert('File JSON tidak memuat daftar siswa yang valid.');
        return;
      }
      smartMergeIncomingStudents(studentsList, `File JSON (${file.name})`);
    } catch(err) {
      alert('Gagal membaca file JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function exportStatusGudangUntukSPMB() {
  const tgl = new Date().toISOString().split('T')[0];
  const payload = {
    source: 'SISTEM_SERAGAM_GUDANG_SMKM',
    exportedAt: new Date().toISOString(),
    totalStudents: AppState.students.length,
    recap: {
      lengkap: AppState.students.filter(s => s.status === 'Lengkap').length,
      kurang: AppState.students.filter(s => s.status === 'Kurang').length,
      belum: AppState.students.filter(s => s.status === 'Belum Mengambil').length
    },
    students: AppState.students.map(s => {
      const taken = Object.keys(s.seragam || {}).filter(k => s.seragam[k] && s.seragam[k] !== '-');
      return {
        nis: s.nis,
        nama: s.nama,
        statusSeragam: s.status,
        seragamDiambilCount: taken.length,
        kekuranganItem: (s.kekuranganList || []).join(', '),
        tglSerahTerima: s.tglPengambilan || s.tanggalTerima || tgl
      };
    })
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
  const a = document.createElement('a');
  a.setAttribute('href', dataStr);
  a.setAttribute('download', `UPDATE_DARI_GUDANG_SERAGAM_${tgl}.json`);
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('File update status gudang berhasil diunduh untuk dikirim ke Laptop SPMB!', 'success');
}

/**
 * Tarik Data Siswa dari SPMB / Kesiswaan Lokal dengan 3 Pilihan Cerdas via Smart-Merge:
 * @param {string} mode - 'BARU_ALL' (default) | 'BARU_LUNAS' | 'ALL_STUDENTS'
 */
function syncFromLocalKesiswaan(mode = 'BARU_ALL') {
  const scope = (mode === 'ALL_STUDENTS') ? 'ALL_STUDENTS' : 'SPMB_ONLY';
  const list = getAllExternalStudents(scope);

  if (!Array.isArray(list) || list.length === 0) {
    showToast('Tidak ditemukan data pendaftar aktif di penyimpanan lokal aplikasi SPMB/Kesiswaan.', 'warning');
    return;
  }

  try {
    const filtered = list.filter(item => {
      if (mode === 'BARU_LUNAS') {
        if (!item.isSiswaBaru) return false;
        if (item.statusBayar === 'Belum Bayar') return false;
        return true;
      } else if (mode === 'BARU_ALL') {
        return item.isSiswaBaru;
      }
      return true; // ALL_STUDENTS
    });

    const descMode = mode === 'BARU_ALL' ? 'Semua Calon Siswa Baru SPMB' :
                     mode === 'BARU_LUNAS' ? 'Siswa Baru Lunas/Cicil' : 'Seluruh Siswa Sekolah';

    smartMergeIncomingStudents(filtered, `SPMB Lokal (${descMode})`);
  } catch (err) {
    console.error(err);
    showToast('Gagal memproses sinkronisasi: ' + err.message, 'error');
  }
}

/**
 * Sinkronisasi Otomatis Diam-diam (Dua Arah / Cross-Tab) tanpa popup mengganggu
 */
function syncFromLocalKesiswaanSilently() {
  const list = getAllExternalStudents('SPMB_ONLY');
  if (!Array.isArray(list) || list.length === 0) return;
  let updatedCount = 0;
  let addedCount = 0;

  list.forEach(item => {
    const isSiswaBaru = item.isSiswaBaru;
    const statusBayar = item.statusBayar;

    const existingIdx = AppState.students.findIndex(s => 
      (item.regId && s.regId && String(s.regId).trim() === String(item.regId).trim()) ||
      (item.nis && s.nis && String(s.nis).trim() === String(item.nis).trim()) ||
      (s.nama && item.nama && s.nama.trim().toLowerCase() === item.nama.trim().toLowerCase())
    );

    if (existingIdx >= 0) {
      const prevStatus = AppState.students[existingIdx].statusBayar;
      if (prevStatus !== statusBayar || AppState.students[existingIdx].totalBayar !== (item.totalBayar || 0)) {
        AppState.students[existingIdx].statusBayar = statusBayar;
        AppState.students[existingIdx].totalBayar = item.totalBayar || 0;
        updatedCount++;
      }
    } else if (isSiswaBaru || statusBayar !== 'Belum Bayar') {
      let targetNis = item.nis;
      if (!targetNis) {
        let maxNis = 2026000;
        AppState.students.forEach(s => {
          const num = parseInt(s.nis);
          if (!isNaN(num) && num > maxNis) maxNis = num;
        });
        targetNis = maxNis + 1;
      }
      AppState.students.push({
        regId: item.regId || null,
        nis: targetNis,
        nama: item.nama || 'Siswa Baru',
        gender: item.gender || 'L',
        kelas: item.kelas || (item.gender === 'P' ? 'XA' : 'XB'),
        prodi: item.prodi || 'DKV',
        telp: item.telp || '',
        statusBayar: statusBayar,
        totalBayar: item.totalBayar || 0,
        kategori: isSiswaBaru ? 'Siswa Baru (2026/2027)' : 'Siswa Lama',
        requestUkuran: item.requestUkuran || 'M',
        seragam: item.seragam || {},
        status: 'Belum Mengambil'
      });
      addedCount++;
    }
  });

  // Bersihkan juga calon siswa yang dihapus di SPMB jika belum mengambil seragam
  let purgedCount = 0;
  const deletedSet = new Set();
  try {
    const rawDel = localStorage.getItem('smkm_deleted_students');
    if (rawDel) {
      const delArr = JSON.parse(rawDel);
      if (Array.isArray(delArr)) delArr.forEach(x => deletedSet.add(String(x).trim().toLowerCase()));
    }
  } catch(e){}

  if (deletedSet.size > 0 && Array.isArray(AppState.students)) {
    const beforeCount = AppState.students.length;
    AppState.students = AppState.students.filter(s => {
      const sName = (s.nama || '').trim().toLowerCase();
      const sReg = s.regId ? String(s.regId).trim().toLowerCase() : '';
      const sNis = s.nis ? String(s.nis).trim().toLowerCase() : '';
      if (deletedSet.has(sName) || (sReg && deletedSet.has(sReg)) || (sNis && deletedSet.has(sNis))) {
        const uniformCount = Object.values(s.seragam || {}).filter(v => v && v !== '-').length;
        if (uniformCount === 0 && (s.status === 'Belum Mengambil' || !s.status)) {
          return false;
        }
      }
      return true;
    });
    purgedCount = beforeCount - AppState.students.length;
  }

  if (updatedCount > 0 || addedCount > 0 || purgedCount > 0) {
    saveAppState();
    renderAllViews();
    if (typeof showToast === 'function') {
      const msg = purgedCount > 0 
        ? `Real-time Sync: ${updatedCount} bayar terbarui, ${purgedCount} siswa batal/hapus dibersihkan!`
        : `Real-time Sync: ${updatedCount} status bayar terbarui otomatis dari Kasir Bendahara!`;
      showToast(msg, 'info');
    }
  }
}

// SINKRONISASI REAL-TIME DUA ARAH VIA STORAGE EVENT
window.addEventListener('storage', function(e) {
  if (!e || !e.key) return;
  if (
    e.key === 'smkm_spmb_students_data' ||
    e.key === 'smkm_spmb_students' ||
    e.key === 'spmbStudents' ||
    e.key === 'smkm_kuitansi_list' ||
    e.key === 'smkm_calon_siswa_2027' ||
    e.key === 'smkm_online_registrations' ||
    e.key === 'smkm_deleted_students'
  ) {
    checkExternalSyncData();
    syncFromLocalKesiswaanSilently();
  }
});

// ==========================================
// 3. KALKULASI STOK & REKONSILIASI GUDANG (REAL-TIME)
// ==========================================
function calculateStockRecap() {
  const stockMap = new Map();
  const stockKeysSet = new Set();
  const itemOutTotal = {};

  AppState.masterItems.forEach(mi => {
    itemOutTotal[mi.kode] = 0;
  });

  // 1. Inisialisasi Master Items & Ukuran Standar (Menggunakan Peruntukan Resmi Master)
  AppState.masterItems.forEach(item => {
    const p = item.peruntukan || 'Umum';
    const sizes = (item.sizes && item.sizes.length > 0) ? item.sizes : ['All'];
    sizes.forEach(rawSz => {
      const sz = normalizeSize(item.kode, rawSz);
      const key = `${item.kode}|${p}|${sz}`;
      if (!stockMap.has(key)) {
        stockMap.set(key, {
          kode: item.kode,
          nama: item.nama,
          peruntukan: p,
          ukuran: sz,
          masuk: 0,
          keluar: 0,
          retur: 0
        });
        stockKeysSet.add(key);
      }
    });
  });

  // 2. Akumulasi Stok Masuk dari Nota (Paksa peruntukan & ukuran terstandarisasi)
  AppState.stokMasuk.forEach(sm => {
    const master = AppState.masterItems.find(m => m.kode === sm.kodeItem);
    const p = master && master.peruntukan ? master.peruntukan : (sm.peruntukan || 'Umum');
    const sz = normalizeSize(sm.kodeItem, sm.ukuran || 'All');
    const key = `${sm.kodeItem}|${p}|${sz}`;

    if (!stockMap.has(key)) {
      stockMap.set(key, {
        kode: sm.kodeItem,
        nama: master ? master.nama : (sm.namaItem || sm.kodeItem),
        peruntukan: p,
        ukuran: sz,
        masuk: 0,
        keluar: 0,
        retur: 0
      });
      stockKeysSet.add(key);
    }
    const entry = stockMap.get(key);
    entry.masuk += Number(sm.jumlah) || 0;
  });

  // 3. Akumulasi Retur Gudang (Mengurangi Stok)
  AppState.returStok.forEach(rt => {
    const master = AppState.masterItems.find(m => m.kode === rt.kodeItem);
    const p = master && master.peruntukan ? master.peruntukan : (rt.peruntukan || 'Umum');
    const sz = normalizeSize(rt.kodeItem, rt.ukuran || 'All');
    const key = `${rt.kodeItem}|${p}|${sz}`;

    if (!stockMap.has(key)) {
      stockMap.set(key, {
        kode: rt.kodeItem,
        nama: master ? master.nama : (rt.namaItem || rt.kodeItem),
        peruntukan: p,
        ukuran: sz,
        masuk: 0,
        keluar: 0,
        retur: 0
      });
      stockKeysSet.add(key);
    }
    const entry = stockMap.get(key);
    entry.retur += Number(rt.jumlah) || 0;
  });

  // 4. Akumulasi Seragam yang Telah Diserahkan ke Siswa (Pencocokan Cerdas & Tepat)
  AppState.students.forEach(student => {
    if (!student.seragam) return;
    const stdGenderStr = student.gender === 'P' ? 'Putri' : 'Putra';

    Object.entries(student.seragam).forEach(([kode, rawUkuran]) => {
      if (!rawUkuran || rawUkuran === '-' || rawUkuran === '') return;
      const ukuran = normalizeSize(kode, rawUkuran);
      itemOutTotal[kode] = (itemOutTotal[kode] || 0) + 1;

      const master = AppState.masterItems.find(m => m.kode === kode);
      let targetPeruntukan = master && master.peruntukan ? master.peruntukan : stdGenderStr;
      if (!targetPeruntukan) targetPeruntukan = 'Umum';

      let targetKey = `${kode}|${targetPeruntukan}|${ukuran}`;
      
      // Jika key spesifik tidak ditemukan di stokMap, coba fallback
      if (!stockMap.has(targetKey)) {
        const keyGender = `${kode}|${stdGenderStr}|${ukuran}`;
        const keyUmum = `${kode}|Umum|${ukuran}`;
        if (stockMap.has(keyGender)) targetKey = keyGender;
        else if (stockMap.has(keyUmum)) targetKey = keyUmum;
      }

      if (!stockMap.has(targetKey)) {
        stockMap.set(targetKey, {
          kode: kode,
          nama: master ? master.nama : kode,
          peruntukan: targetKey.split('|')[1],
          ukuran: ukuran,
          masuk: 0,
          keluar: 0,
          retur: 0
        });
        stockKeysSet.add(targetKey);
      }

      stockMap.get(targetKey).keluar += 1;
    });
  });

  // 5. Hitung SISA STOK = Masuk - Keluar - Retur
  const recapList = [];
  stockMap.forEach((entry) => {
    entry.sisaStok = entry.masuk - entry.keluar - entry.retur;
    recapList.push(entry);
  });

  recapList.sort((a, b) => {
    if (a.kode !== b.kode) return a.kode.localeCompare(b.kode, undefined, { numeric: true });
    if (a.peruntukan !== b.peruntukan) return a.peruntukan.localeCompare(b.peruntukan);
    return a.ukuran.localeCompare(b.ukuran, undefined, { numeric: true });
  });

  return {
    stockMap,
    recapList,
    totalMasuk: recapList.reduce((acc, r) => acc + r.masuk, 0),
    totalKeluar: recapList.reduce((acc, r) => acc + r.keluar, 0),
    totalRetur: recapList.reduce((acc, r) => acc + r.retur, 0),
    totalSisa: recapList.reduce((acc, r) => acc + r.sisaStok, 0),
    itemOutTotal
  };
}

function getAvailableStock(kode, gender, ukuran) {
  const recap = calculateStockRecap();
  const stockMap = recap ? recap.stockMap : null;
  if (!stockMap) return 0;

  const genderStr = gender === 'P' ? 'Putri' : 'Putra';
  const keyGender = `${kode}|${genderStr}|${ukuran}`;
  const keyUmum = `${kode}|Umum|${ukuran}`;

  if (stockMap.has(keyGender)) return stockMap.get(keyGender).sisaStok;
  if (stockMap.has(keyUmum)) return stockMap.get(keyUmum).sisaStok;
  return 0;
}

// ==========================================
// 4. RENDER SEMUA TAMPILAN
// ==========================================
function renderAllViews() {
  try { applyTahunAjaranUI(); } catch (e) { console.warn('applyTahunAjaranUI:', e); }
  try { renderNavbarStats(); } catch (e) { console.warn('renderNavbarStats:', e); }
  try { renderDashboard(); } catch (e) { console.warn('renderDashboard:', e); }
  try { renderStokMasukTable(); } catch (e) { console.warn('renderStokMasukTable:', e); }
  try { renderReturTable(); } catch (e) { console.warn('renderReturTable:', e); }
  try { renderDistribusiSiswaTable(); } catch (e) { console.warn('renderDistribusiSiswaTable:', e); }
  try { renderTandaTerimaView(); } catch (e) { console.warn('renderTandaTerimaView:', e); }
  try { renderRequestUkuranTable(); } catch (e) { console.warn('renderRequestUkuranTable:', e); }
  try { renderMasterItemTable(); } catch (e) { console.warn('renderMasterItemTable:', e); }
  try { renderSettingsForm(); } catch (e) { console.warn('renderSettingsForm:', e); }
  try { renderDailySnapshotsUI(); } catch (e) { console.warn('renderDailySnapshotsUI:', e); }
  try {
    if (window.lucide) {
      lucide.createIcons();
    }
  } catch (e) {}
}

function renderNavbarStats() {
  const { recapList } = calculateStockRecap();

  let totalMasuk = 0;
  let totalKeluar = 0;
  let totalRetur = 0;
  let sisaStokTotal = 0;

  recapList.forEach(r => {
    totalMasuk += r.masuk;
    totalKeluar += r.keluar;
    totalRetur += r.retur;
  });
  sisaStokTotal = totalMasuk - totalKeluar - totalRetur;

  const totalSiswa = AppState.students.length;
  const siswaLengkap = AppState.students.filter(s => s.status === 'Lengkap').length;
  const persenLengkap = totalSiswa > 0 ? Math.round((siswaLengkap / totalSiswa) * 100) : 0;

  const badgeSisa = document.getElementById('navStatSisaStok');
  if (badgeSisa) badgeSisa.innerText = sisaStokTotal.toLocaleString('id-ID') + ' Pcs';

  const badgePersen = document.getElementById('navStatPersen');
  if (badgePersen) { badgePersen.innerText = persenLengkap + '% Terlayani'; badgePersen.title = 'Total: ' + totalSiswa + ' Siswa Terdaftar (' + persenLengkap + '% Terlayani)'; }
}

// ==========================================
// 5. VIEW: DASHBOARD
// ==========================================
function renderDashboard() {
  const { recapList, itemOutTotal } = calculateStockRecap();

  let totalMasuk = 0;
  let totalKeluar = 0;
  let totalRetur = 0;
  let sisaStokTotal = 0;

  recapList.forEach(r => {
    totalMasuk += r.masuk;
    totalKeluar += r.keluar;
    totalRetur += r.retur;
  });
  sisaStokTotal = totalMasuk - totalKeluar - totalRetur;

  const totalPutra = AppState.students.filter(s => s.gender === 'L').length;
  const totalPutri = AppState.students.filter(s => s.gender === 'P').length;
  const siswaLengkap = AppState.students.filter(s => s.status === 'Lengkap').length;
  const siswaSebagian = AppState.students.filter(s => s.status === 'Sebagian').length;
  const siswaBelum = AppState.students.filter(s => s.status === 'Belum Mengambil').length;

  setText('kpiTotalMasuk', totalMasuk.toLocaleString('id-ID'));
  setText('kpiTotalKeluar', totalKeluar.toLocaleString('id-ID'));
  setText('kpiTotalRetur', totalRetur.toLocaleString('id-ID'));
  setText('kpiSisaStok', sisaStokTotal.toLocaleString('id-ID'));
  setText('kpiTotalPutra', totalPutra.toString());
  setText('kpiTotalPutri', totalPutri.toString());
  setText('kpiSiswaLengkap', siswaLengkap.toString());
  setText('kpiSiswaSebagian', siswaSebagian.toString());
  setText('kpiSiswaBelum', siswaBelum.toString());

  // Render Tabel Total Seragam Keluar per Item (A1 s/d C5)
  const tbodyOut = document.getElementById('dashboardTableKeluar');
  if (tbodyOut) {
    const studentItems = getStudentUniformMasterItems();
    let html = '';
    studentItems.forEach(mi => {
      const keluarCount = itemOutTotal[mi.kode] || 0;
      html += `
        <tr class="hover:bg-slate-50 transition border-b border-slate-100">
          <td class="px-4 py-2.5 font-bold font-mono text-indigo-700">${mi.kode}</td>
          <td class="px-4 py-2.5 font-medium text-slate-800">${mi.nama}</td>
          <td class="px-4 py-2.5 text-xs text-slate-500">${mi.kategori}</td>
          <td class="px-4 py-2.5 text-right font-mono font-bold ${keluarCount > 0 ? 'text-emerald-700' : 'text-slate-400'}">
            ${keluarCount.toLocaleString('id-ID')}
          </td>
        </tr>
      `;
    });
    tbodyOut.innerHTML = html;
  }

  renderDashboardRecapTable(recapList);
}

function renderDashboardRecapTable(recapList) {
  const tbody = document.getElementById('dashboardTableRecap');
  if (!tbody) return;

  const filterKode = AppState.filters.dashboardItem || 'ALL';
  const filterPeruntukan = AppState.filters.dashboardPeruntukan || 'ALL';
  const searchQ = (document.getElementById('searchDashboardRecap')?.value || '').toLowerCase().trim();

  let filtered = recapList.filter(item => {
    if (filterKode !== 'ALL' && item.kode !== filterKode) return false;
    if (filterPeruntukan !== 'ALL' && item.peruntukan !== filterPeruntukan) return false;
    if (searchQ) {
      const matchKode = item.kode.toLowerCase().includes(searchQ);
      const matchNama = item.nama.toLowerCase().includes(searchQ);
      const matchUkuran = item.ukuran.toLowerCase().includes(searchQ);
      if (!matchKode && !matchNama && !matchUkuran) return false;
    }
    if (filterKode === 'ALL' && !searchQ && item.masuk === 0 && item.keluar === 0 && item.retur === 0 && item.sisaStok === 0) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-8 text-slate-400 italic">
          Tidak ada data stok yang sesuai dengan filter.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach(r => {
    let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (r.sisaStok < 0) {
      badgeClass = 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse';
    } else if (r.sisaStok === 0) {
      badgeClass = 'bg-slate-100 text-slate-600 border-slate-300';
    } else if (r.sisaStok <= 2) {
      badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
    }

    html += `
      <tr class="hover:bg-slate-50/80 transition border-b border-slate-100 text-sm">
        <td class="px-3.5 py-2 font-mono font-bold text-indigo-700">${r.kode}</td>
        <td class="px-3.5 py-2 font-medium text-slate-800">${r.nama}</td>
        <td class="px-3.5 py-2">
          <span class="px-2 py-0.5 rounded text-xs font-semibold ${r.peruntukan === 'Putra' ? 'bg-sky-100 text-sky-700' : r.peruntukan === 'Putri' ? 'bg-pink-100 text-pink-700' : 'bg-slate-100 text-slate-700'}">
            ${r.peruntukan}
          </span>
        </td>
        <td class="px-3.5 py-2 font-mono font-semibold text-center text-slate-700 bg-slate-50/50">${r.ukuran}</td>
        <td class="px-3.5 py-2 text-right font-mono text-slate-700">${r.masuk}</td>
        <td class="px-3.5 py-2 text-right font-mono text-amber-700 font-semibold">${r.keluar}</td>
        <td class="px-3.5 py-2 text-right font-mono text-rose-600">${r.retur}</td>
        <td class="px-3.5 py-2 text-right font-mono font-extrabold text-base">
          <span class="inline-block px-2.5 py-0.5 rounded-md border text-xs font-bold ${badgeClass}">
            ${r.sisaStok} Pcs
          </span>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

// ==========================================
// 6. VIEW: INPUT STOK MASUK (NOTA)
// ==========================================
function renderStokMasukTable() {
  const tbody = document.getElementById('stokMasukTableBody');
  if (!tbody) return;

  const searchQ = (AppState.filters.stokSearch || '').toLowerCase().trim();
  const filterNota = AppState.filters.stokNota || 'ALL';
  const filterKode = AppState.filters.stokKode || 'ALL';

  populateNotaFilterDropdown();

  let filtered = AppState.stokMasuk.filter(item => {
    if (filterNota !== 'ALL' && String(item.kodeNota) !== String(filterNota)) return false;
    if (filterKode !== 'ALL' && item.kodeItem !== filterKode) return false;
    if (searchQ) {
      const q = searchQ;
      const mNota = String(item.kodeNota).toLowerCase().includes(q);
      const mKode = item.kodeItem.toLowerCase().includes(q);
      const mNama = item.namaItem.toLowerCase().includes(q);
      const mKet = (item.keterangan || '').toLowerCase().includes(q);
      const mUkuran = (item.ukuran || '').toLowerCase().includes(q);
      if (!mNota && !mKode && !mNama && !mKet && !mUkuran) return false;
    }
    return true;
  });

  filtered.sort((a, b) => (b.id || 0) - (a.id || 0));

  setText('stokMasukTotalCount', `${filtered.length} Transaksi`);
  const totalPcs = filtered.reduce((acc, cur) => acc + (Number(cur.jumlah) || 0), 0);
  setText('stokMasukTotalPcs', `${totalPcs.toLocaleString('id-ID')} Pcs`);

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="12" class="text-center py-8 text-slate-400 italic">
          Tidak ada data riwayat stok masuk yang cocok.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach((item, idx) => {
    const masterRef = (AppState.masterItems || []).find(m => m.kode === item.kodeItem);
    const displayNamaItem = masterRef ? masterRef.nama : item.namaItem;
    const hargaSat = Number(item.hargaSatuan) || 0;
    const totNetto = item.totalHarga !== undefined ? Number(item.totalHarga) : (hargaSat * (Number(item.jumlah) || 0));
    const discPct = Number(item.diskonPct) || 0;
    const hargaCellHtml = hargaSat > 0 || totNetto > 0
      ? `<div class="font-mono font-bold text-slate-900">Rp ${Math.round(totNetto).toLocaleString('id-ID')}</div>
         <div class="text-[10px] text-slate-500 font-mono">@Rp ${Math.round(hargaSat).toLocaleString('id-ID')}${discPct > 0 ? ` <span class="text-emerald-700 font-bold">(-${discPct}%)</span>` : ''}</div>`
      : '<span class="text-xs text-slate-400">-</span>';

    html += `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100 text-sm">
        <td class="px-3 py-2.5 text-center text-xs text-slate-400">${item.id || (idx + 1)}</td>
        <td class="px-3 py-2.5 font-mono text-xs text-slate-600 whitespace-nowrap">${item.tanggal}</td>
        <td class="px-3 py-2.5 font-mono font-bold text-indigo-700">
          <span class="bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded text-xs">Nota-${item.kodeNota}</span>
        </td>
        <td class="px-3 py-2.5 font-bold font-mono text-slate-900">${item.kodeItem}</td>
        <td class="px-3 py-2.5 text-slate-800 font-medium">${displayNamaItem}</td>
        <td class="px-3 py-2.5">
          <span class="text-xs px-2 py-0.5 rounded font-medium ${item.peruntukan === 'Putra' ? 'bg-sky-50 text-sky-700' : item.peruntukan === 'Putri' ? 'bg-pink-50 text-pink-700' : 'bg-slate-100 text-slate-700'}">
            ${item.peruntukan}
          </span>
        </td>
        <td class="px-3 py-2.5 font-mono font-bold text-center bg-slate-50/60">${item.ukuran}</td>
        <td class="px-3 py-2.5 text-xs text-slate-500">${item.kategoriStok || 'Stok Baru'}</td>
        <td class="px-3 py-2.5 text-right font-mono font-bold text-emerald-700">${item.jumlah} Pcs</td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">${hargaCellHtml}</td>
        <td class="px-3 py-2.5 text-xs text-slate-500 italic max-w-xs truncate">${item.keterangan || '-'}</td>
        <td class="px-3 py-2.5 text-center whitespace-nowrap">
          <div class="inline-flex items-center gap-1">
            <button onclick="openModalEditStok(${item.id})" class="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 p-1 rounded transition" title="Edit Data Stok Masuk Ini">
              <i data-lucide="edit-3" class="w-4 h-4 inline"></i>
            </button>
            <button onclick="deleteStokMasuk(${item.id})" class="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded transition" title="Hapus Data Ini">
              <i data-lucide="trash-2" class="w-4 h-4 inline"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function populateNotaFilterDropdown() {
  const select = document.getElementById('filterStokNotaSelect');
  if (!select) return;

  const currentVal = AppState.filters.stokNota || 'ALL';
  const notaSet = new Set();
  AppState.stokMasuk.forEach(s => {
    if (s.kodeNota) notaSet.add(s.kodeNota);
  });

  let optionsHtml = '<option value="ALL">Semua Nomor Nota</option>';
  Array.from(notaSet).sort((a, b) => Number(a) - Number(b)).forEach(n => {
    optionsHtml += `<option value="${n}" ${String(currentVal) === String(n) ? 'selected' : ''}>Nota ${n}</option>`;
  });
  select.innerHTML = optionsHtml;
}

function openModalTambahStok() {
  const modal = document.getElementById('modalTambahStok');
  if (!modal) return;

  setValue('stokFormEditId', '');
  setText('modalTambahStokTitle', 'Input Stok Masuk (Nota Pembelian)');
  setText('btnSimpanStokMasuk', 'Simpan Stok Masuk');

  const today = new Date().toISOString().split('T')[0];
  const tglInput = document.getElementById('stokFormTanggal');
  if (tglInput) tglInput.value = today;

  const itemSelect = document.getElementById('stokFormKodeItem');
  if (itemSelect) {
    let opt = '<option value="">-- Pilih Kode & Nama Item --</option>';
    AppState.masterItems.forEach(mi => {
      opt += `<option value="${mi.kode}" data-nama="${mi.nama}" data-peruntukan="${mi.peruntukan}">${mi.kode} - ${mi.nama} (${mi.kategori})</option>`;
    });
    itemSelect.innerHTML = opt;
    itemSelect.value = '';
  }

  let maxNota = 0;
  AppState.stokMasuk.forEach(s => {
    const num = parseInt(s.kodeNota);
    if (!isNaN(num) && num > maxNota) maxNota = num;
  });
  const notaInput = document.getElementById('stokFormNota');
  if (notaInput) {
    notaInput.value = maxNota + 1;
  }

  setValue('stokFormPeruntukan', 'Umum');
  setValue('stokFormUkuran', '');
  setValue('stokFormKategori', 'Stok Baru');
  setValue('stokFormJumlah', '');
  setValue('stokFormHargaSatuan', '');
  setValue('stokFormDiskonPct', '0');
  setValue('stokFormKeterangan', '');
  updateStokHargaPreview();

  showModal(modal);
}

function openModalEditStok(id) {
  const item = (AppState.stokMasuk || []).find(s => String(s.id) === String(id));
  if (!item) return;

  const modal = document.getElementById('modalTambahStok');
  if (!modal) return;

  setValue('stokFormEditId', item.id);
  setText('modalTambahStokTitle', `Edit Stok Masuk (Nota ${item.kodeNota || '-'})`);
  setText('btnSimpanStokMasuk', 'Simpan Perubahan');

  const itemSelect = document.getElementById('stokFormKodeItem');
  if (itemSelect) {
    let opt = '<option value="">-- Pilih Kode & Nama Item --</option>';
    AppState.masterItems.forEach(mi => {
      opt += `<option value="${mi.kode}" data-nama="${mi.nama}" data-peruntukan="${mi.peruntukan}">${mi.kode} - ${mi.nama} (${mi.kategori})</option>`;
    });
    itemSelect.innerHTML = opt;
    itemSelect.value = item.kodeItem || '';
  }

  onStokItemChange();

  setValue('stokFormTanggal', item.tanggal || '');
  setValue('stokFormNota', item.kodeNota || '');
  setValue('stokFormPeruntukan', item.peruntukan || 'Umum');
  setValue('stokFormUkuran', item.ukuran || '');
  setValue('stokFormKategori', item.kategoriStok || 'Stok Baru');
  setValue('stokFormJumlah', item.jumlah || '');
  const hargaVal = item.hargaSatuan !== undefined
    ? item.hargaSatuan
    : getHargaFromMasterSeragam(item.kodeItem, item.peruntukan, item.ukuran);
  setValue('stokFormHargaSatuan', hargaVal);
  setValue('stokFormDiskonPct', item.diskonPct !== undefined ? item.diskonPct : 0);
  setValue('stokFormKeterangan', item.keterangan || '');
  updateStokHargaPreview();

  showModal(modal);
}

function closeModalTambahStok() {
  const modal = document.getElementById('modalTambahStok');
  if (modal) {
    hideModal(modal);
  }
}

function getHargaFromMasterSeragam(kodeItem, peruntukan, ukuran) {
  const defaultMaster = {
    hppTS: { S: 137000, M: 142000, L: 147000, XL: 152000, XXL: 157000 },
    hppProdi: {
      HTL: { L: 120000, P: 125000, rompi: 125000, celanaTB: 0 },
      KUL: { L: 165000, P: 165000, rompi: 0, celanaTB: 141500 },
      DKV: { L: 130000, P: 135000, rompi: 0, celanaTB: 0 }
    },
    hppDasarItems: {
      L: [
        { kode: 'A1', nama: 'A1 Putih', harga: 95000 },
        { kode: 'A2', nama: 'A2 Batik', harga: 133000 },
        { kode: 'A3', nama: 'A3 HW', harga: 141500 },
        { kode: 'A5', nama: 'A5 HW Putra', harga: 141500 },
        { kode: 'B1', nama: 'B1 Abu', harga: 141500 },
        { kode: 'B2', nama: 'B2 Hitam', harga: 141500 },
        { kode: 'B3', nama: 'B3 HW', harga: 151500 },
        { kode: 'A7', nama: 'A7 Olahraga', harga: 114000 },
        { kode: 'B4', nama: 'B4 Olahraga', harga: 107500 },
        { kode: 'A8', nama: 'A8 Fortasi', harga: 150000 }
      ],
      P: [
        { kode: 'A1', nama: 'A1 Putih', harga: 125500 },
        { kode: 'A2', nama: 'A2 Batik', harga: 138000 },
        { kode: 'A3', nama: 'A3 HW', harga: 147000 },
        { kode: 'B1', nama: 'B1 Abu', harga: 141500 },
        { kode: 'B2', nama: 'B2 Hitam', harga: 141500 },
        { kode: 'B3', nama: 'B3 HW', harga: 151500 },
        { kode: 'A7', nama: 'A7 Olahraga', harga: 114000 },
        { kode: 'B4', nama: 'B4 Olahraga', harga: 107500 },
        { kode: 'C2', nama: 'C2 Kerudung', harga: 50000 },
        { kode: 'A8', nama: 'A8 Fortasi', harga: 150000 }
      ]
    }
  };

  let ms = defaultMaster;
  try {
    const raw = localStorage.getItem('smkm_master_seragam');
    if (raw) ms = JSON.parse(raw);
  } catch (e) {}

  const k = String(kodeItem || '').trim().toUpperCase();
  const lp = (peruntukan === 'Putri') ? 'P' : 'L';
  const sz = String(ukuran || '').trim().toUpperCase();

  // 1. Baju TS (A9) berdasarkan ukuran
  if (k === 'A9') {
    const tsMap = ms.hppTS || defaultMaster.hppTS;
    return Number(tsMap[sz] || tsMap.L || 147000);
  }
  // 2. Baju Prodi & Aksesoris Kejuruan
  if (k === 'A4A') return Number(ms.hppProdi?.KUL?.[lp] || 165000);
  if (k === 'A4B') return Number(ms.hppProdi?.HTL?.[lp] || 120000);
  if (k === 'A4C') return Number(ms.hppProdi?.DKV?.[lp] || 130000);
  if (k === 'A6') return Number(ms.hppProdi?.HTL?.rompi || ms.hppProdi?.DKV?.rompi || 125000);

  // 3. Cek di Rincian HPP Dasar Putra / Putri (berdasarkan kode atau nama)
  const list = (ms.hppDasarItems && ms.hppDasarItems[lp]) ? ms.hppDasarItems[lp] : defaultMaster.hppDasarItems[lp];
  const byKode = list.find(it => String(it.kode || '').trim().toUpperCase() === k);
  if (byKode) return Number(byKode.harga) || 0;

  // Fallback pencocokan nama untuk data master lama sebelum ada field kode
  const masterItem = (AppState.masterItems || []).find(m => String(m.kode || '').toUpperCase() === k);
  const namaLower = String(masterItem?.nama || '').toLowerCase();
  const findByKeyword = (kw) => {
    const hit = list.find(it => String(it.nama || '').toLowerCase().includes(kw));
    return hit ? Number(hit.harga) || 0 : 0;
  };
  if (k === 'A1' || namaLower.includes('putih')) return findByKeyword('putih');
  if (k === 'A2' || namaLower.includes('batik')) return findByKeyword('batik');
  if (k === 'A3' || k === 'A5' || (namaLower.includes('hw') && !namaLower.includes('celana') && !namaLower.includes('kerudung') && !namaLower.includes('sabuk'))) return findByKeyword('hw');
  if (k === 'B1' || namaLower.includes('abu')) return findByKeyword('abu');
  if (k === 'B2' || namaLower.includes('hitam')) return findByKeyword('hitam');
  if (k === 'B3') return findByKeyword('celana hw') || findByKeyword('hw');
  if (k === 'A7') return findByKeyword('kaos or') || findByKeyword('olahraga');
  if (k === 'B4') return findByKeyword('celana or') || findByKeyword('olahraga');
  if (k === 'A8' || namaLower.includes('fortasi')) return findByKeyword('fortasi');
  if (k.startsWith('C2') || k.startsWith('C3') || k.startsWith('C4') || k.startsWith('C5')) return findByKeyword('kerudung');
  return 0;
}

function updateStokHargaPreview() {
  const qty = parseInt(document.getElementById('stokFormJumlah')?.value) || 0;
  const harga = parseFloat(document.getElementById('stokFormHargaSatuan')?.value) || 0;
  const discPct = Math.min(100, Math.max(0, parseFloat(document.getElementById('stokFormDiskonPct')?.value) || 0));

  const subtotal = qty * harga;
  const discNom = Math.round(subtotal * (discPct / 100));
  const totalNetto = Math.max(0, subtotal - discNom);

  const fmt = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  setText('stokPreviewSubtotal', fmt(subtotal));
  setText('stokPreviewDiskon', fmt(discNom));
  setText('stokPreviewTotalNetto', fmt(totalNetto));
}

function onStokHargaSourceChange() {
  const kode = document.getElementById('stokFormKodeItem')?.value;
  if (!kode) return;
  const peruntukan = document.getElementById('stokFormPeruntukan')?.value || 'Umum';
  const ukuran = document.getElementById('stokFormUkuran')?.value || '';
  const hargaInput = document.getElementById('stokFormHargaSatuan');
  if (hargaInput) {
    hargaInput.value = getHargaFromMasterSeragam(kode, peruntukan, ukuran);
  }
  updateStokHargaPreview();
}

function onStokUkuranOrQtyChange() {
  onStokHargaSourceChange();
}

function onStokItemChange() {
  const select = document.getElementById('stokFormKodeItem');
  const selectedOpt = select.options[select.selectedIndex];
  if (!selectedOpt || !selectedOpt.value) return;

  const kode = selectedOpt.value;
  const master = AppState.masterItems.find(m => m.kode === kode);
  if (!master) return;

  const peruntukanSel = document.getElementById('stokFormPeruntukan');
  if (peruntukanSel) {
    if (master.peruntukan === 'Putri') peruntukanSel.value = 'Putri';
    else if (master.peruntukan === 'Putra') peruntukanSel.value = 'Putra';
    else peruntukanSel.value = 'Umum';
  }

  const datalist = document.getElementById('stokUkuranSuggestions');
  if (datalist && master.sizes) {
    datalist.innerHTML = master.sizes.map(s => `<option value="${s}"></option>`).join('');
  }

  onStokHargaSourceChange();
}

function simpanStokMasuk() {
  const editId = (document.getElementById('stokFormEditId')?.value || '').trim();
  const tanggal = document.getElementById('stokFormTanggal')?.value;
  const kodeNota = document.getElementById('stokFormNota')?.value;
  const itemSelect = document.getElementById('stokFormKodeItem');
  const kodeItem = itemSelect?.value;
  const peruntukan = document.getElementById('stokFormPeruntukan')?.value || 'Umum';
  const ukuran = (document.getElementById('stokFormUkuran')?.value || '').trim();
  const kategoriStok = document.getElementById('stokFormKategori')?.value || 'Stok Baru';
  const jumlah = parseInt(document.getElementById('stokFormJumlah')?.value);
  const hargaSatuan = parseFloat(document.getElementById('stokFormHargaSatuan')?.value) || 0;
  const diskonPct = Math.min(100, Math.max(0, parseFloat(document.getElementById('stokFormDiskonPct')?.value) || 0));
  const subtotal = jumlah * hargaSatuan;
  const diskonNominal = Math.round(subtotal * (diskonPct / 100));
  const totalHarga = Math.max(0, subtotal - diskonNominal);
  const keterangan = (document.getElementById('stokFormKeterangan')?.value || '').trim();

  if (!tanggal || !kodeNota || !kodeItem || !ukuran || isNaN(jumlah) || jumlah <= 0) {
    alert('Harap lengkapi semua kolom wajib (Tanggal, No Nota, Kode Item, Ukuran, dan Jumlah Pcs).');
    return;
  }

  const master = AppState.masterItems.find(m => m.kode === kodeItem);
  const namaItem = master ? master.nama : kodeItem;

  let isEdit = false;
  if (editId) {
    const idx = AppState.stokMasuk.findIndex(s => String(s.id) === String(editId));
    if (idx !== -1) {
      AppState.stokMasuk[idx] = {
        ...AppState.stokMasuk[idx],
        tanggal,
        kodeItem,
        namaItem,
        peruntukan,
        ukuran,
        kategoriStok,
        jumlah,
        hargaSatuan,
        subtotal,
        diskonPct,
        diskonNominal,
        totalHarga,
        kodeNota,
        keterangan
      };
      isEdit = true;
    }
  }

  if (!isEdit) {
    const nextId = (AppState.stokMasuk.reduce((max, s) => Math.max(max, s.id || 0), 0)) + 1;
    AppState.stokMasuk.push({
      id: nextId,
      tanggal,
      kodeItem,
      namaItem,
      peruntukan,
      ukuran,
      kategoriStok,
      jumlah,
      hargaSatuan,
      subtotal,
      diskonPct,
      diskonNominal,
      totalHarga,
      kodeNota,
      keterangan
    });
  }

  saveAppState();
  setValue('stokFormEditId', '');
  closeModalTambahStok();
  renderAllViews();
  showToast(
    isEdit
      ? `Perubahan stok Nota ${kodeNota} (${kodeItem} - ${ukuran}: ${jumlah} Pcs | Netto Rp ${Math.round(totalHarga).toLocaleString('id-ID')}) berhasil disimpan.`
      : `Stok masuk berhasil disimpan untuk Nota ${kodeNota} (${kodeItem} - ${ukuran}: ${jumlah} Pcs | Netto Rp ${Math.round(totalHarga).toLocaleString('id-ID')}).`,
    'success'
  );
}

function deleteStokMasuk(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus catatan stok masuk ini?')) return;
  AppState.stokMasuk = AppState.stokMasuk.filter(s => s.id !== id);
  saveAppState();
  renderAllViews();
  showToast('Catatan stok masuk berhasil dihapus.', 'info');
}

// ==========================================
// 7. VIEW: RETUR STOK
// ==========================================
function renderReturTable() {
  const tbody = document.getElementById('returTableBody');
  if (!tbody) return;

  const searchQ = (AppState.filters.returSearch || '').toLowerCase().trim();

  let filtered = AppState.returStok.filter(r => {
    if (!searchQ) return true;
    const mKode = r.kodeItem.toLowerCase().includes(searchQ);
    const mNama = r.namaItem.toLowerCase().includes(searchQ);
    const mKet = (r.keterangan || '').toLowerCase().includes(searchQ);
    return mKode || mNama || mKet;
  });

  const totalReturPcs = filtered.reduce((acc, cur) => acc + (Number(cur.jumlah) || 0), 0);
  setText('returTotalCount', `${filtered.length} Catatan Retur`);
  setText('returTotalPcs', `${totalReturPcs.toLocaleString('id-ID')} Pcs`);

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-8 text-slate-400 italic">
          Belum ada catatan retur seragam yang tersimpan.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach((r, idx) => {
    html += `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100 text-sm">
        <td class="px-3.5 py-2.5 text-center text-xs text-slate-400">${r.id || (idx + 1)}</td>
        <td class="px-3.5 py-2.5 font-mono text-xs text-slate-600">${r.tanggal}</td>
        <td class="px-3.5 py-2.5 font-mono font-bold text-rose-700">${r.kodeItem}</td>
        <td class="px-3.5 py-2.5 font-medium text-slate-800">${r.namaItem}</td>
        <td class="px-3.5 py-2.5">
          <span class="text-xs px-2 py-0.5 rounded font-medium ${r.peruntukan === 'Putra' ? 'bg-sky-50 text-sky-700' : r.peruntukan === 'Putri' ? 'bg-pink-50 text-pink-700' : 'bg-slate-100 text-slate-700'}">
            ${r.peruntukan}
          </span>
        </td>
        <td class="px-3.5 py-2.5 font-mono font-bold text-center bg-slate-50">${r.ukuran || 'All'}</td>
        <td class="px-3.5 py-2.5 text-right font-mono font-bold text-rose-600">-${r.jumlah} Pcs</td>
        <td class="px-3.5 py-2.5 text-xs text-slate-600 italic">${r.keterangan || '-'}</td>
        <td class="px-3.5 py-2.5 text-center">
          <button onclick="deleteRetur(${r.id})" class="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded transition" title="Hapus Retur">
            <i data-lucide="trash-2" class="w-4 h-4 inline"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function onReturKodeItemChange() {
  const kode = document.getElementById('returFormKodeItem')?.value;
  const master = AppState.masterItems.find(m => m.kode === kode);
  const selUkuran = document.getElementById('returFormUkuran');
  const selPeruntukan = document.getElementById('returFormPeruntukan');
  if (!selUkuran) return;

  if (master && selPeruntukan && master.peruntukan) {
    selPeruntukan.value = master.peruntukan;
  }

  selUkuran.innerHTML = '';
  if (!master) {
    selUkuran.innerHTML = '<option value="All">All</option>';
    return;
  }

  const sizes = (master.sizes && master.sizes.length > 0) ? master.sizes : ['All'];
  sizes.forEach(rawSz => {
    const sz = normalizeSize(kode, rawSz);
    const opt = document.createElement('option');
    opt.value = sz;
    opt.textContent = sz;
    selUkuran.appendChild(opt);
  });
}

function openModalTambahRetur() {
  const modal = document.getElementById('modalTambahRetur');
  if (!modal) return;

  const today = new Date().toISOString().split('T')[0];
  const tglInput = document.getElementById('returFormTanggal');
  if (tglInput) tglInput.value = today;

  const itemSelect = document.getElementById('returFormKodeItem');
  if (itemSelect) {
    let opt = '<option value="">-- Pilih Item Seragam yang Diretur --</option>';
    AppState.masterItems.forEach(mi => {
      opt += `<option value="${mi.kode}">${mi.kode} - ${mi.nama}</option>`;
    });
    itemSelect.innerHTML = opt;
  }

  showModal(modal);
}

function closeModalTambahRetur() {
  const modal = document.getElementById('modalTambahRetur');
  if (modal) {
    hideModal(modal);
  }
}

function simpanRetur() {
  const tanggal = document.getElementById('returFormTanggal')?.value;
  const kodeItem = document.getElementById('returFormKodeItem')?.value;
  const master = AppState.masterItems.find(m => m.kode === kodeItem);
  const peruntukan = master && master.peruntukan ? master.peruntukan : (document.getElementById('returFormPeruntukan')?.value || 'Umum');
  const ukuran = normalizeSize(kodeItem, (document.getElementById('returFormUkuran')?.value || 'All').trim());
  const jumlah = parseInt(document.getElementById('returFormJumlah')?.value);
  const keterangan = (document.getElementById('returFormKeterangan')?.value || '').trim();

  if (!tanggal || !kodeItem || !ukuran || isNaN(jumlah) || jumlah <= 0) {
    alert('Harap lengkapi tanggal, kode item, ukuran, dan jumlah unit retur.');
    return;
  }

  const namaItem = master ? master.nama : kodeItem;
  const nextId = (AppState.returStok.reduce((max, r) => Math.max(max, r.id || 0), 0)) + 1;

  const newEntry = {
    id: nextId,
    tanggal,
    kodeItem,
    namaItem,
    peruntukan,
    ukuran: ukuran || 'All',
    jumlah,
    keterangan: keterangan || 'Retur ke vendor / cacat'
  };

  AppState.returStok.push(newEntry);
  saveAppState();
  closeModalTambahRetur();
  renderAllViews();
  showToast(`Data retur untuk ${kodeItem} (${ukuran}) sebanyak ${jumlah} Pcs berhasil dicatat. Stok gudang otomatis berkurang.`, 'success');
}

function deleteRetur(id) {
  if (!confirm('Hapus catatan retur ini? Stok gudang akan otomatis bertambah kembali.')) return;
  AppState.returStok = AppState.returStok.filter(r => r.id !== id);
  saveAppState();
  renderAllViews();
  showToast('Catatan retur dihapus.', 'info');
}

// ==========================================
// 8. VIEW: DATA SISWA, STATUS PEMBAYARAN, MATRIKS, EDIT UKURAN, & DELETE
// ==========================================

function setDistribusiViewMode(mode) {
  AppState.distribusiViewMode = mode;
  const simpleView = document.getElementById('distribusiSimpleView');
  const matrixView = document.getElementById('distribusiMatrixView');
  const btnSimple = document.getElementById('btnViewModeSimple');
  const btnMatrix = document.getElementById('btnViewModeMatrix');

  if (mode === 'matrix') {
    if (simpleView) simpleView.classList.add('hidden');
    if (matrixView) matrixView.classList.remove('hidden');
    if (btnMatrix) {
      btnMatrix.className = 'px-2.5 py-1 rounded-md text-xs font-bold transition bg-white text-indigo-700 shadow-xs flex items-center gap-1';
    }
    if (btnSimple) {
      btnSimple.className = 'px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1';
    }
  } else {
    if (simpleView) simpleView.classList.remove('hidden');
    if (matrixView) matrixView.classList.add('hidden');
    if (btnSimple) {
      btnSimple.className = 'px-2.5 py-1 rounded-md text-xs font-bold transition bg-white text-indigo-700 shadow-xs flex items-center gap-1';
    }
    if (btnMatrix) {
      btnMatrix.className = 'px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1';
    }
  }
}

function setFilterSiswaStatus(status) {
  AppState.filters.siswaStatus = status;
  const sel = document.getElementById('filterSelectSiswaStatus');
  if (sel) sel.value = status;

  // Active ring on Metric Filter Cards
  const cardMap = {
    'Belum Mengambil': 'cardFilter_Belum',
    'Sebagian': 'cardFilter_Sebagian',
    'Lengkap': 'cardFilter_Lengkap',
    'ALL': 'cardFilter_ALL'
  };
  Object.entries(cardMap).forEach(([stKey, elId]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    if (status === stKey) {
      el.classList.add('ring-2', 'ring-indigo-600', 'ring-offset-2', 'shadow-md');
    } else {
      el.classList.remove('ring-2', 'ring-indigo-600', 'ring-offset-2', 'shadow-md');
    }
  });

  renderDistribusiSiswaTable();
}

function renderDistribusiSiswaTable() {
  const tbodyMatrix = document.getElementById('siswaDistribusiTableBody');
  const tbodySimple = document.getElementById('distribusiSimpleTableBody');

  // Update KPI counters status pengambilan siswa
  const totalStudents = AppState.students.length;
  const belumCount = AppState.students.filter(s => (s.status || 'Belum Mengambil') === 'Belum Mengambil').length;
  const sebagianCount = AppState.students.filter(s => s.status === 'Sebagian').length;
  const lengkapCount = AppState.students.filter(s => s.status === 'Lengkap').length;

  setText('statFilterBelum', `${belumCount} Siswa`);
  setText('statFilterSebagian', `${sebagianCount} Siswa`);
  setText('statFilterLengkap', `${lengkapCount} Siswa`);
  setText('statFilterAll', `${totalStudents} Siswa`);

  // Sync active ring on filter cards
  const currentStatusFilter = AppState.filters.siswaStatus || 'ALL';
  const cardMap = {
    'Belum Mengambil': 'cardFilter_Belum',
    'Sebagian': 'cardFilter_Sebagian',
    'Lengkap': 'cardFilter_Lengkap',
    'ALL': 'cardFilter_ALL'
  };
  Object.entries(cardMap).forEach(([stKey, elId]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    if (currentStatusFilter === stKey) {
      el.classList.add('ring-2', 'ring-indigo-600', 'ring-offset-2', 'shadow-md');
    } else {
      el.classList.remove('ring-2', 'ring-indigo-600', 'ring-offset-2', 'shadow-md');
    }
  });

  const searchQ = (AppState.filters.siswaSearch || '').toLowerCase().trim();
  const filterProdi = AppState.filters.siswaProdi || 'ALL';
  const filterGender = AppState.filters.siswaGender || 'ALL';
  const filterStatus = AppState.filters.siswaStatus || 'ALL';
  const filterBayar = AppState.filters.siswaBayar || 'ALL';

  let filtered = AppState.students.filter(s => {
    if (filterProdi !== 'ALL' && normalizeProdi(s.prodi) !== normalizeProdi(filterProdi)) return false;
    if (filterGender !== 'ALL' && s.gender !== filterGender) return false;
    if (filterStatus !== 'ALL' && (s.status || 'Belum Mengambil') !== filterStatus) return false;
    if (filterBayar !== 'ALL' && (s.statusBayar || 'Lunas') !== filterBayar) return false;
    if (searchQ) {
      const mNis = String(s.nis).includes(searchQ);
      const mNama = (s.nama || '').toLowerCase().includes(searchQ);
      const mKelas = (s.kelas || '').toLowerCase().includes(searchQ);
      if (!mNis && !mNama && !mKelas) return false;
    }
    return true;
  });

  const uniformItems = getStudentUniformMasterItems();
  const uniformCols = uniformItems.map(m => m.kode);

  // Perbarui header kolom Matriks secara dinamis sesuai Master Kode Item terkini
  const matrixHeaderRow = document.getElementById('distribusiMatrixHeaderRow');
  if (matrixHeaderRow) {
    let dynamicColsHtml = '';
    uniformItems.forEach(m => {
      const kUpper = String(m.kode || '').toUpperCase();
      let bgClass = 'bg-emerald-50/80 text-emerald-950 border-r border-emerald-100';
      if (kUpper.startsWith('A')) bgClass = 'bg-indigo-50/80 text-indigo-950 border-r border-indigo-100';
      else if (kUpper.startsWith('B')) bgClass = 'bg-amber-50/80 text-amber-950 border-r border-amber-100';
      dynamicColsHtml += `<th class="px-1.5 py-2.5 text-center ${bgClass}" title="${m.nama || m.kode}">${m.kode}</th>`;
    });
    matrixHeaderRow.innerHTML = `
      <th class="px-2.5 py-2.5 text-center">No</th>
      <th class="px-2.5 py-2.5">NIS</th>
      <th class="px-3 py-2.5">Nama Siswa</th>
      <th class="px-2 py-2.5 text-center">L/P</th>
      <th class="px-2.5 py-2.5">Prodi</th>
      <th class="px-2 py-2.5 text-center" title="Status Pembayaran Seragam (Klik di baris untuk ganti)">Bayar</th>
      ${dynamicColsHtml}
      <th class="px-3 py-2.5 text-center">Status</th>
      <th class="px-3 py-2.5 text-center">Aksi</th>
    `;
  }

  setText('siswaTotalCount', `${filtered.length} Siswa Terdaftar`);

  if (filtered.length === 0) {
    const emptyHtmlSimple = `
      <tr>
        <td colspan="6" class="text-center py-12 text-slate-400 italic">
          <div class="space-y-2">
            <i data-lucide="user-x" class="w-8 h-8 mx-auto text-slate-300"></i>
            <p>Tidak ada data siswa yang cocok dengan filter pencarian.</p>
            <button onclick="openModalTambahSiswaManual()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs inline-flex items-center gap-1">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i> Tambah Siswa Baru Sekarang
            </button>
          </div>
        </td>
      </tr>
    `;
    const emptyHtmlMatrix = `
      <tr>
        <td colspan="${6 + uniformCols.length + 2}" class="text-center py-12 text-slate-400 italic">
          <div class="space-y-2">
            <i data-lucide="user-x" class="w-8 h-8 mx-auto text-slate-300"></i>
            <p>Tidak ada data siswa yang cocok dengan filter pencarian.</p>
            <button onclick="openModalTambahSiswaManual()" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs inline-flex items-center gap-1">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i> Tambah Siswa Baru Sekarang
            </button>
          </div>
        </td>
      </tr>
    `;
    if (tbodySimple) tbodySimple.innerHTML = emptyHtmlSimple;
    if (tbodyMatrix) tbodyMatrix.innerHTML = emptyHtmlMatrix;
    if (window.lucide) lucide.createIcons();
    return;
  }

  let simpleHtml = '';
  let matrixHtml = '';

  filtered.forEach((s, idx) => {
    // Hitung rincian seragam wajib untuk siswa ini sesuai Master Kode Item, Jenis Kelamin, dan Jurusan
    const studentRequiredItems = getStudentUniformMasterItems(s);

    const receivedItems = [];
    const missingItems = [];

    studentRequiredItems.forEach(item => {
      const sz = s.seragam ? s.seragam[item.kode] : null;
      if (sz && sz !== '-' && sz !== '') {
        receivedItems.push({ kode: item.kode, nama: item.nama, size: sz });
      } else {
        missingItems.push({ kode: item.kode, nama: item.nama });
      }
    });

    const totalReq = studentRequiredItems.length;
    const recCount = receivedItems.length;
    const missCount = missingItems.length;
    const percent = totalReq > 0 ? Math.round((recCount / totalReq) * 100) : 0;

    // Status Bayar Badge (Clickable toggle)
    const stBayar = s.statusBayar || 'Lunas';
    let bayarBadge = 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
    if (stBayar === 'Angsuran') bayarBadge = 'bg-amber-50 text-amber-800 border-amber-200/80';
    else if (stBayar === 'Belum Bayar') bayarBadge = 'bg-rose-50 text-rose-800 border-rose-200/80 animate-pulse';

    // Status Pengambilan Badge (Modern Tailwind Soft Badges with Clean Icons)
    let statusPill = '';
    let barColor = 'bg-rose-500';
    if (recCount === 0) {
      statusPill = `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80 inline-flex items-center gap-1.5 shadow-2xs">
        <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Belum Mengambil
      </span>`;
      barColor = 'bg-rose-500';
    } else if (missCount === 0) {
      statusPill = `<span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200/80 inline-flex items-center gap-1.5 shadow-2xs">
        <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600"></i> Lengkap (${recCount}/${totalReq})
      </span>`;
      barColor = 'bg-emerald-600';
    } else {
      statusPill = `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80 inline-flex items-center gap-1.5 shadow-2xs">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span> Kurang ${missCount} Item (${recCount}/${totalReq})
      </span>`;
      barColor = 'bg-amber-500';
    }

    // Seragam yang SUDAH Diterima (Modern Tag Chips)
    let receivedHtml = '';
    if (receivedItems.length > 0) {
      receivedHtml = '<div class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">';
      receivedItems.forEach(it => {
        receivedHtml += `
          <button type="button" onclick="openModalQuickEditUkuran('${s.nis}', '${it.kode}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200/80 transition shadow-2xs" title="${it.nama}: Ukuran ${it.size} (Klik untuk ubah)">
            <i data-lucide="check" class="w-3 h-3 text-emerald-600"></i>
            <span class="font-mono font-bold text-emerald-950">${it.kode}</span>
            <span class="truncate max-w-[110px] text-slate-700">${it.nama}</span>
            <span class="ml-0.5 px-1 bg-white rounded font-mono font-black text-indigo-700 border border-emerald-300">${it.size}</span>
          </button>
        `;
      });
      receivedHtml += '</div>';
    } else {
      receivedHtml = `<span class="text-xs text-slate-400 italic flex items-center gap-1.5 py-1"><i data-lucide="info" class="w-3.5 h-3.5 text-slate-400"></i> Belum ada seragam yang diserahkan</span>`;
    }

    // Seragam yang BELUM Diterima (Modern Tag Chips)
    let missingHtml = '';
    if (missingItems.length > 0) {
      missingHtml = '<div class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">';
      missingItems.forEach(it => {
        missingHtml += `
          <button type="button" onclick="openModalQuickEditUkuran('${s.nis}', '${it.kode}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-amber-50/70 hover:bg-amber-100 text-amber-900 border border-amber-200/90 transition shadow-2xs" title="${it.nama}: Belum diambil (Klik untuk serahkan item ini)">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span class="font-mono font-bold text-amber-950">${it.kode}</span>
            <span class="truncate max-w-[110px] text-slate-600">${it.nama}</span>
            <span class="ml-0.5 text-indigo-600 font-bold hover:underline">+ Ambil</span>
          </button>
        `;
      });
      missingHtml += '</div>';
    } else {
      missingHtml = `<span class="text-xs text-emerald-700 font-bold flex items-center gap-1.5 py-1 px-2.5 bg-emerald-50 rounded-lg border border-emerald-200 shadow-2xs"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600"></i> Beres! Seluruh seragam lengkap diterima.</span>`;
    }

    // Row HTML untuk Tampilan Ringkas Sederhana
    simpleHtml += `
      <tr class="hover:bg-slate-50/60 transition border-b border-slate-100 text-xs">
        <td class="px-3 py-3 text-center text-slate-400 font-mono font-bold align-top">${idx + 1}</td>
        
        <!-- Identitas Siswa -->
        <td class="px-3.5 py-3 align-top">
          <div class="font-extrabold text-slate-900 text-sm leading-tight">${s.nama}</div>
          <div class="text-[11px] text-slate-500 font-mono mt-0.5 flex flex-wrap items-center gap-1.5">
            <span class="font-bold text-slate-700">NIS: ${s.nis}</span>
            <span>&bull;</span>
            <span>${s.kelas || '-'}</span>
            <span>&bull;</span>
            <span class="text-indigo-700 font-bold">${s.prodi}</span>
          </div>
          <div class="flex items-center gap-1.5 mt-1.5">
            <span class="px-2 py-0.5 rounded-md font-bold text-[10px] ${s.gender === 'P' ? 'bg-pink-50 text-pink-700 border border-pink-200' : 'bg-sky-50 text-sky-700 border border-sky-200'}">
              ${s.gender === 'P' ? 'Putri' : 'Putra'}
            </span>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${bayarBadge}" title="Status Sah: Diverifikasi Kasir Bendahara SPMB (Read-Only)">
              <i data-lucide="shield-check" class="w-3 h-3"></i> ${stBayar}
            </span>
          </div>
        </td>

        <!-- Status Pengambilan & Progress -->
        <td class="px-3 py-3 text-center align-top whitespace-nowrap">
          <div>${statusPill}</div>
          <div class="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden shadow-inner max-w-[130px] mx-auto border border-slate-200/60">
            <div class="${barColor} h-full transition-all duration-300" style="width: ${percent}%"></div>
          </div>
          <span class="text-[10px] font-mono font-bold text-slate-500 mt-1 block">${percent}% (${recCount}/${totalReq})</span>
        </td>

        <!-- Seragam yang SUDAH Diterima -->
        <td class="px-3.5 py-3 align-top">
          ${receivedHtml}
        </td>

        <!-- Seragam yang BELUM Diterima -->
        <td class="px-3.5 py-3 align-top">
          ${missingHtml}
        </td>

        <!-- Aksi Petugas -->
        <td class="px-3 py-3 text-center align-top whitespace-nowrap">
          <div class="flex flex-col gap-1.5 items-stretch max-w-[150px] mx-auto">
            ${missCount > 0 ? `
              <button onclick="beriPaketCepat('${s.nis}', '${s.requestUkuran || 'M'}')" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-2xs transition flex items-center justify-center gap-1" title="1-Klik Serahkan Seluruh Paket ${s.requestUkuran || 'M'}">
                <i data-lucide="zap" class="w-3.5 h-3.5"></i> Paket ${s.requestUkuran || 'M'}
              </button>
            ` : ''}
            <button onclick="bukaModalSerahSeragam('${s.nis}')" class="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow transition flex items-center justify-center gap-1.5" title="Buka Checklist Detail">
              <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i> Serahkan / Edit
            </button>
            <div class="flex items-center gap-1 justify-center">
              <button onclick="pilihSiswaTandaTerima('${s.nis}')" class="flex-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1" title="Cetak Surat Tanda Terima">
                <i data-lucide="printer" class="w-3.5 h-3.5 text-slate-600"></i> Struk
              </button>
              <button onclick="deleteSiswa('${s.nis}')" class="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-200 text-xs transition" title="Hapus Siswa">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </td>
      </tr>
    `;

    // Row HTML untuk Matriks Kolom A1 s/d C5
    let itemCells = '';
    uniformCols.forEach(code => {
      const val = s.seragam ? s.seragam[code] : null;
      const master = AppState.masterItems.find(m => m.kode === code);
      const itemName = master ? master.nama : code;

      if (val && val !== '-' && val !== '') {
        const sisa = getAvailableStock(code, s.gender, val);
        const isMinus = sisa < 0;
        const cellClass = isMinus
          ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400 ring-1 ring-amber-300'
          : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border-emerald-300';
        const titleNote = isMinus
          ? `(⚠️ Perhatian: Stok gudang saat ini minus! Sisa: ${sisa} Pcs)`
          : `(Klik untuk ubah)`;

        itemCells += `
          <td class="px-1 py-1.5 text-center border-r border-slate-100">
            <button onclick="openModalQuickEditUkuran('${s.nis}', '${code}')" class="px-2 py-0.5 rounded-lg font-mono text-xs font-black ${cellClass} border transition shadow-2xs inline-flex items-center justify-center min-w-[28px]" title="${itemName}: Ukuran ${val} ${titleNote}">
              ${val}
            </button>
          </td>
        `;
      } else {
        itemCells += `
          <td class="px-1 py-1.5 text-center border-r border-slate-100">
            <button onclick="openModalQuickEditUkuran('${s.nis}', '${code}')" class="w-7 h-6 rounded-lg border border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 font-mono text-xs font-bold transition flex items-center justify-center mx-auto shadow-2xs" title="${itemName}: Belum ada ukuran (Klik untuk pilih)">
              +
            </button>
          </td>
        `;
      }
    });

    let statusBadge = 'bg-slate-100 text-slate-600 border-slate-200';
    if (s.status === 'Lengkap') statusBadge = 'bg-emerald-50 text-emerald-800 border-emerald-200/80 font-bold';
    else if (s.status === 'Sebagian') statusBadge = 'bg-amber-50 text-amber-800 border-amber-200/80 font-semibold';

    matrixHtml += `
      <tr class="hover:bg-slate-50/60 transition border-b border-slate-100 text-xs">
        <td class="px-2.5 py-2 text-center text-slate-400">${idx + 1}</td>
        <td class="px-2.5 py-2 font-mono font-bold text-slate-800">${s.nis}</td>
        <td class="px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">
          ${s.nama}
          <span class="block text-[10px] font-normal text-slate-500">${s.kelas || '-'}</span>
        </td>
        <td class="px-2 py-2 text-center">
          <span class="px-1.5 py-0.5 rounded-md font-bold text-[10px] ${s.gender === 'P' ? 'bg-pink-50 text-pink-700 border border-pink-200' : 'bg-sky-50 text-sky-700 border border-sky-200'}">
            ${s.gender}
          </span>
        </td>
        <td class="px-2.5 py-2 font-semibold text-indigo-700 whitespace-nowrap">${s.prodi}</td>
        <td class="px-2 py-2 text-center whitespace-nowrap border-r border-slate-200">
          <button onclick="toggleStatusBayar('${s.nis}')" class="px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${bayarBadge}" title="Klik untuk ganti status pembayaran">
            ${stBayar}
          </button>
        </td>
        ${itemCells}
        <td class="px-3 py-2 text-center whitespace-nowrap">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] border ${statusBadge}">
            ${s.status || 'Belum'}
          </span>
        </td>
        <td class="px-3 py-2 text-center whitespace-nowrap space-x-1">
          <button onclick="bukaModalSerahSeragam('${s.nis}')" class="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition inline-flex items-center gap-1" title="Buka Detail Rincian Seragam Siswa">
            <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i> Serahkan
          </button>
          <button onclick="beriPaketCepat('${s.nis}', '${s.requestUkuran || 'M'}')" class="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow-2xs transition inline-flex items-center gap-1" title="Langsung Serahkan Paket ${s.requestUkuran || 'M'} (1-Klik Cepat)">
            <i data-lucide="zap" class="w-3.5 h-3.5"></i> Paket ${s.requestUkuran || 'M'}
          </button>
          <button onclick="pilihSiswaTandaTerima('${s.nis}')" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1" title="Cetak Surat / Struk Tanda Terima">
            <i data-lucide="printer" class="w-3.5 h-3.5"></i> Struk
          </button>
          <button onclick="deleteSiswa('${s.nis}')" class="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-800 rounded-lg border border-rose-200 text-xs font-semibold shadow-2xs transition" title="Hapus Siswa">
            <i data-lucide="trash-2" class="w-3.5 h-3.5 inline"></i>
          </button>
        </td>
      </tr>
    `;
  });

  if (tbodySimple) tbodySimple.innerHTML = simpleHtml;
  if (tbodyMatrix) tbodyMatrix.innerHTML = matrixHtml;
  if (window.lucide) lucide.createIcons();
}
function toggleStatusBayar(nis) {
  showToast("HAK AKSES KEUANGAN: Status pembayaran dikelola eksklusif oleh Kasir Bendahara SPMB (Read-Only di Gudang Seragam).", "info");
}

// ----------------------------------------------------------------------
// HELPER: STANDARISASI UKURAN PER ITEM SESUAI GENDER & PRESET
// ----------------------------------------------------------------------
function getPresetSizeForItem(itemCode, gender, preset) {
  if (!preset || preset === 'none') return '';
  const isPutri = gender === 'P';

  // Aksesoris (C1 s/d C5)
  if (itemCode.startsWith('C')) {
    return 'All';
  }

  // Celana / Rok (B1, B2, B3)
  if (itemCode === 'B1' || itemCode === 'B2' || itemCode === 'B3') {
    if (isPutri) {
      switch (preset) {
        case 'S': return '7';
        case 'M': return '8';
        case 'L': return '10';
        case 'XL': return '12';
        case 'XXL': return '14';
        default: return '8';
      }
    } else {
      switch (preset) {
        case 'S': return '28';
        case 'M': return '30';
        case 'L': return '32';
        case 'XL': return '34';
        case 'XXL': return '36';
        default: return '30';
      }
    }
  }

  // Celana Olahraga (B4)
  if (itemCode === 'B4') {
    return preset;
  }

  // TS & Fortasi (A8, A9)
  if (itemCode === 'A8' || itemCode === 'A9') {
    return preset;
  }

  // Baju Atasan (A1, A2, A3, A4a, A4b, A4c, A6, A7)
  switch (preset) {
    case 'S': return '13';
    case 'M': return '14';
    case 'L': return '15';
    case 'XL': return '16';
    case 'XXL': return '17';
    default: return '14';
  }
}

// ----------------------------------------------------------------------
// TAMBAH SISWA MANUAL (KHUSUS SISWA BARU DENGAN RINCIAN UKURAN A1-C5)
// ----------------------------------------------------------------------
function openModalTambahSiswaManual() {
  const modal = document.getElementById('modalTambahSiswaManual');
  if (!modal) return;

  let maxNIS = 1000;
  AppState.students.forEach(s => {
    const n = parseInt(s.nis);
    if (!isNaN(n) && n > maxNIS) maxNIS = n;
  });
  const nisInput = document.getElementById('manualSiswaNIS');
  if (nisInput) nisInput.value = maxNIS + 1;

  const namaInput = document.getElementById('manualSiswaNama');
  if (namaInput) { namaInput.value = ''; namaInput.focus(); }

  const telpInput = document.getElementById('manualSiswaTelp');
  if (telpInput) telpInput.value = '';

  const containerGrid = document.getElementById('manualSiswaItemGridContainer');
  const labelToggle = document.getElementById('labelToggleManual');
  if (containerGrid) containerGrid.classList.add('hidden');
  if (labelToggle) labelToggle.textContent = 'Buka ▼';

  renderManualSiswaUniformGrid('none');

  showModal(modal);
  if (window.lucide) lucide.createIcons();
}

function closeModalTambahSiswaManual() {
  const modal = document.getElementById('modalTambahSiswaManual');
  if (modal) {
    hideModal(modal);
  }
}

function toggleManualRincianUkuran() {
  const container = document.getElementById('manualSiswaItemGridContainer');
  const label = document.getElementById('labelToggleManual');
  if (!container) return;
  const isHidden = container.classList.contains('hidden');
  if (isHidden) {
    container.classList.remove('hidden');
    if (label) label.textContent = 'Tutup ▲';
  } else {
    container.classList.add('hidden');
    if (label) label.textContent = 'Buka ▼';
  }
}

/**
 * 1-Klik Penyerahan Paket Seragam Lengkap Langsung dari Tabel
 */
function beriPaketCepat(nis, preset = 'M') {
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const validPreset = ['S', 'M', 'L', 'XL', 'XXL'].includes(preset) ? preset : 'M';
  const studentItems = getStudentUniformMasterItems();

  if (!student.seragam) student.seragam = {};

  let assignedCount = 0;
  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(student.prodi)) return;
    if (item.peruntukan === 'Putri' && student.gender !== 'P') return;

    const sz = getPresetSizeForItem(item.kode, student.gender, validPreset);
    student.seragam[item.kode] = sz;
    assignedCount++;
  });

  // Cek apakah ada seragam dalam paket yang stoknya habis / 0
  const outOfStockItems = [];
  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(student.prodi)) return;
    if (item.peruntukan === 'Putri' && student.gender !== 'P') return;
    const sz = getPresetSizeForItem(item.kode, student.gender, validPreset);
    const sisa = getAvailableStock(item.kode, student.gender, sz);
    if (sisa <= 0) {
      outOfStockItems.push(`${item.kode} (${sz}) [Sisa: ${sisa}]`);
    }
  });

  const kebijakan = (AppState.settings && AppState.settings.kebijakanStokKosong) || 'konfirmasi';
  if (outOfStockItems.length > 0 && kebijakan !== 'bebas') {
    if (kebijakan === 'blokir') {
      alert(`PENGATURAN KETAT: Paket ${validPreset} memiliki ${outOfStockItems.length} item yang stoknya HABIS (0 Pcs):\n\n- ` + outOfStockItems.join('\n- ') + `\n\nSistem menolak penyerahan paket karena ada barang yang kosong.`);
      return;
    }
    if (!confirm(`⚠️ PERINGATAN: STOK HABIS (0 Pcs)!\n\nDalam Paket ${validPreset} terdapat ${outOfStockItems.length} item seragam yang stoknya tercatat habis:\n- ` + outOfStockItems.join('\n- ') + `\n\nApakah fisik barang sebenarnya SUDAH ADA di gudang (namun nota vendor belum diinput) dan Anda ingin TETAP MENYERAHKANNYA?\n(Catatan: Stok gudang akan otomatis tercatat minus)\n\n• Klik [OK] untuk Tetap Serahkan\n• Klik [Cancel] untuk Batal`)) {
      return;
    }
  }

  student.status = 'Lengkap';
  student.requestUkuran = validPreset;
  student.tanggalTerima = new Date().toISOString().split('T')[0];
  student.petugas = AppState.settings.petugasGudangDefault || 'Tim Seragam';

  saveAppState();
  renderAllViews();
  showToast(`⚡ Sukses! Paket ${validPreset} (${assignedCount} item) berhasil diserahkan kepada ${student.nama}. Stok gudang otomatis disesuaikan!`, 'success');
}

function onManualSiswaFormChange() {
  renderManualSiswaUniformGrid();
}

function renderManualSiswaUniformGrid(preset = null) {
  const container = document.getElementById('manualSiswaItemGrid');
  if (!container) return;

  const gender = document.getElementById('manualSiswaGender')?.value || 'L';
  const prodi = document.getElementById('manualSiswaProdi')?.value || 'Kuliner';

  const studentItems = getStudentUniformMasterItems();
  
  const atasan = [];
  const bawahan = [];
  const aksesoris = [];

  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(prodi)) return;
    if (item.peruntukan === 'Putri' && gender !== 'P') return;

    if (item.kode.startsWith('A')) atasan.push(item);
    else if (item.kode.startsWith('B')) bawahan.push(item);
    else if (item.kode.startsWith('C')) aksesoris.push(item);
  });

  const renderSection = (title, icon, items, borderAccent) => {
    if (items.length === 0) return '';
    let secHtml = `
      <div class="border rounded-xl p-3 bg-white shadow-2xs ${borderAccent}">
        <div class="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] mb-2 pb-1 border-b border-slate-100">
          <span>${icon}</span>
          <span>${title}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
    `;

    items.forEach(item => {
      let currentVal = '';
      const existingEl = document.getElementById(`manual_size_${item.kode}`);
      if (preset !== null) {
        currentVal = getPresetSizeForItem(item.kode, gender, preset);
      } else if (existingEl) {
        currentVal = existingEl.value;
      }

      let optionsHtml = `<option value="">-- Kosong / Belum --</option>`;
      (item.sizes || []).forEach(sz => {
        const sisa = getAvailableStock(item.kode, gender, sz);
        const sel = sz === currentVal ? 'selected' : '';
        optionsHtml += `<option value="${sz}" ${sel}>${sz} (Stok: ${sisa})</option>`;
      });

      secHtml += `
        <div class="flex items-center justify-between gap-2 p-1.5 bg-slate-50/70 border border-slate-200 rounded-lg">
          <div class="truncate flex items-center gap-1.5">
            <span class="font-mono font-black text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-indigo-700">${item.kode}</span>
            <span class="font-bold text-[11px] text-slate-800 truncate" title="${item.nama}">${item.nama}</span>
          </div>
          <select id="manual_size_${item.kode}" class="w-28 px-1.5 py-1 border rounded font-mono font-bold text-[11px] bg-white focus:ring-1 focus:ring-indigo-500">
            ${optionsHtml}
          </select>
        </div>
      `;
    });

    secHtml += `</div></div>`;
    return secHtml;
  };

  let fullHtml = '';
  fullHtml += renderSection('Baju & Atasan', '👔', atasan, 'border-indigo-200');
  fullHtml += renderSection('Bawahan / Celana / Rok', '👖', bawahan, 'border-amber-200');
  fullHtml += renderSection('Aksesoris & Kerudung', '🧣', aksesoris, 'border-emerald-200');

  container.innerHTML = fullHtml;
}

function setManualSiswaPreset(preset) {
  renderManualSiswaUniformGrid(preset);
  showToast(preset === 'none' ? 'Semua ukuran seragam dikosongkan.' : `Paket ${preset} berhasil diterapkan ke rincian item!`, 'info');
}

function simpanSiswaManual() {
  const nisVal = parseInt(document.getElementById('manualSiswaNIS')?.value);
  const namaVal = (document.getElementById('manualSiswaNama')?.value || '').trim();
  const genderVal = document.getElementById('manualSiswaGender')?.value || 'L';
  const prodiVal = document.getElementById('manualSiswaProdi')?.value || 'Kuliner';
  const kelasVal = (document.getElementById('manualSiswaKelas')?.value || '').trim() || (genderVal === 'P' ? 'XA' : 'XB');
  const telpVal = (document.getElementById('manualSiswaTelp')?.value || '').trim();
  const statusBayarVal = document.getElementById('manualSiswaStatusBayar')?.value || 'Lunas';

  if (isNaN(nisVal) || !namaVal) {
    alert('Harap lengkapi NIS dan Nama Lengkap Siswa.');
    return;
  }

  const existing = AppState.students.find(s => String(s.nis) === String(nisVal));
  if (existing) {
    alert(`NIS ${nisVal} sudah terdaftar atas nama "${existing.nama}". Harap gunakan NIS lain.`);
    return;
  }

  const studentItems = getStudentUniformMasterItems();
  const seragam = {};
  let totalDiterima = 0;
  let totalWajib = 0;

  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(prodiVal)) return;
    if (item.peruntukan === 'Putri' && genderVal !== 'P') return;
    if (item.peruntukan === 'Putra' && genderVal !== 'L') return;

    totalWajib++;
    const select = document.getElementById(`manual_size_${item.kode}`);
    const szVal = select ? select.value.trim() : '';

    if (szVal && szVal !== '-') {
      seragam[item.kode] = szVal;
      totalDiterima++;
    }
  });

  let statusDist = 'Belum Mengambil';
  if (totalDiterima === 0) statusDist = 'Belum Mengambil';
  else if (totalDiterima >= totalWajib) statusDist = 'Lengkap';
  else statusDist = 'Sebagian';

  const newStudent = {
    nis: nisVal,
    nama: namaVal,
    gender: genderVal,
    kelas: kelasVal,
    prodi: prodiVal,
    telp: telpVal,
    statusBayar: statusBayarVal,
    kategori: 'Siswa Baru (2026/2027)',
    seragam: seragam,
    tanggalTerima: totalDiterima > 0 ? new Date().toISOString().split('T')[0] : '',
    petugas: totalDiterima > 0 ? (AppState.settings.petugasGudangDefault || 'Tim Seragam') : '',
    status: statusDist
  };

  AppState.students.push(newStudent);
  saveAppState();
  closeModalTambahSiswaManual();
  renderAllViews();
  showToast(`Siswa baru "${namaVal}" (NIS: ${nisVal}) berhasil ditambahkan dengan ${totalDiterima} seragam terpilih!`, 'success');
}

// ----------------------------------------------------------------------
// DELETE SETIAP SISWA
// ----------------------------------------------------------------------
function deleteSiswa(nis) {
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const countSeragam = student.seragam ? Object.keys(student.seragam).length : 0;
  const msg = `Apakah Anda yakin ingin menghapus siswa:\n"${student.nama}" (NIS: ${student.nis})?\n\n` +
    (countSeragam > 0 
      ? `Perhatian: Sebanyak ${countSeragam} item seragam yang telah diserahkan ke siswa ini akan OTOMATIS DIKEMBALIKAN KE STOK GUDANG.` 
      : 'Siswa ini belum mengambil seragam.');

  if (!confirm(msg)) return;

  AppState.students = AppState.students.filter(s => String(s.nis) !== String(nis));
  if (AppState.selectedStudentForReceipt == nis) {
    AppState.selectedStudentForReceipt = AppState.students[0] ? AppState.students[0].nis : null;
  }

  saveAppState();
  renderAllViews();
  showToast(`Data siswa "${student.nama}" berhasil dihapus. Stok seragam telah disesuaikan kembali.`, 'info');
}

// ----------------------------------------------------------------------
// CLEAR ALL DATA SISWA & RESET MENU
// ----------------------------------------------------------------------
function openModalClearData() {
  const modal = document.getElementById('modalClearData');
  if (modal) {
    showModal(modal);
  }
}

function closeModalClearData() {
  const modal = document.getElementById('modalClearData');
  if (modal) {
    hideModal(modal);
  }
}

function executeClearSiswaOnly() {
  const total = AppState.students.length;
  if (!confirm(`KONFIRMASI PEMBERSIHAN DATA SISWA:\n\nApakah Anda yakin ingin MENGHAPUS SEMUA DATA SISWA (${total} siswa)?\n\n  File cadangan (backup) otomatis akan diunduh ke komputer Anda terlebih dahulu untuk keamanan.\n  Seluruh data seragam yang diserahkan akan dibatalkan dan OTOMATIS KEMBALI KE STOK GUDANG.\n  Data stok nota pembelian dan master seragam TIDAK AKAN DIHAPUS.\n  Tabel siswa menjadi 0 (bersih) dan siap menerima import data siswa baru.\n\nLanjutkan?`)) {
    return;
  }

  // Backup otomatis sebelum reset
  backupJSON('BACKUP_OTOMATIS_SEBELUM_RESET_SISWA');

  AppState.students = [];
  AppState.selectedStudentForReceipt = null;
  saveAppState();
  closeModalClearData();
  renderAllViews();
  showToast('Seluruh data siswa berhasil dibersihkan! Sistem kini bersih dan siap menerima import siswa baru.', 'success');
}

function executeClearAllTransactions() {
  if (!confirm(`PERINGATAN BERSIHKAN TOTAL SEMUA TRANSAKSI:\n\n  File cadangan lengkap otomatis akan diunduh terlebih dahulu.\n  Semua data Siswa akan dihapus (0 siswa)\n  Semua Stok Masuk Nota akan dihapus (0 nota)\n  Semua Retur Gudang akan dihapus\n  Semua Request Ukuran akan dihapus\n  Master Kode Seragam tetap dipertahankan.\n\nApakah Anda yakin ingin mengosongkan seluruh menu?`)) {
    return;
  }

  // Backup otomatis sebelum reset total
  backupJSON('BACKUP_OTOMATIS_SEBELUM_RESET_TOTAL');

  AppState.students = [];
  AppState.stokMasuk = [];
  AppState.returStok = [];
  AppState.requestUkuran = [];
  AppState.selectedStudentForReceipt = null;
  saveAppState();
  closeModalClearData();
  renderAllViews();
  showToast('Seluruh transaksi dan data siswa berhasil dikosongkan secara total (Clean Slate).', 'success');
}

// ----------------------------------------------------------------------
// EDIT UKURAN CEPAT PER KODE ITEM (A1 s/d C5)
// ----------------------------------------------------------------------
function checkQuickEditStockWarning(sizeVal) {
  const alertEl = document.getElementById('quickEditStockAlert');
  const alertTitle = document.getElementById('quickEditStockAlertTitle');
  if (!alertEl || !AppState.quickEditTarget) return;

  if (!sizeVal || sizeVal === '-') {
    alertEl.classList.add('hidden');
    return;
  }

  const { nis, kode } = AppState.quickEditTarget;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const sisa = getAvailableStock(kode, student.gender, sizeVal);
  if (sisa <= 0) {
    alertEl.classList.remove('hidden');
    if (alertTitle) {
      alertTitle.innerHTML = `⚠️ STOK HABIS: Ukuran "${sizeVal}" tercatat ${sisa} Pcs di Gudang!`;
    }
    if (window.lucide) lucide.createIcons({ root: alertEl });
  } else {
    alertEl.classList.add('hidden');
  }
}

function openModalQuickEditUkuran(nis, kode) {
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const master = AppState.masterItems.find(m => m.kode === kode);
  const currentSize = (student.seragam && student.seragam[kode]) ? student.seragam[kode] : '';

  AppState.quickEditTarget = { nis, kode };

  const modal = document.getElementById('modalQuickEditUkuran');
  if (!modal) return;

  setText('quickEditStudentName', student.nama);
  setText('quickEditStudentMeta', `NIS: ${student.nis} • ${student.prodi} (${student.gender === 'P' ? 'Putri' : 'Putra'}) | Status Bayar: ${student.statusBayar || 'Lunas'}`);
  setText('quickEditItemTitle', `${kode} - ${master ? master.nama : kode}`);
  setText('quickEditCurrentSize', currentSize ? `Ukuran Saat Ini: "${currentSize}"` : 'Belum Ada Ukuran (Belum Diserahkan)');

  const select = document.getElementById('quickEditSelectSize');
  if (select && master) {
    let opt = '<option value="">-- Pilih Ukuran --</option>';
    (master.sizes || []).forEach(sz => {
      const sisa = getAvailableStock(kode, student.gender, sz);
      const isSelected = sz === currentSize ? 'selected' : '';
      const stockBadge = sisa <= 0 ? `⚠️ Habis (${sisa})` : `Sisa: ${sisa} Pcs`;
      opt += `<option value="${sz}" ${isSelected}>Ukuran ${sz} (${stockBadge})</option>`;
    });
    select.innerHTML = opt;
  }

  const customInput = document.getElementById('quickEditCustomSize');
  if (customInput) customInput.value = currentSize;

  // Render 1-click Quick Size Pills
  const pillsContainer = document.getElementById('quickEditPillsContainer');
  if (pillsContainer && master) {
    let pillsHtml = '';
    (master.sizes || []).forEach(sz => {
      const sisa = getAvailableStock(kode, student.gender, sz);
      const isSelected = sz === currentSize;
      const isOutOfStock = sisa <= 0;
      const stockBadgeColor = sisa > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700 font-bold';
      const borderClass = isSelected 
        ? 'bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-300' 
        : (isOutOfStock ? 'bg-rose-50/70 hover:bg-rose-100 text-slate-800 border-rose-300' : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300');

      pillsHtml += `
        <button type="button" data-sisa="${sisa}" onclick="pilihQuickEditChip('${sz}')" class="px-2.5 py-1.5 rounded-lg border font-mono font-bold text-xs transition flex items-center gap-1.5 shadow-2xs ${borderClass}">
          <span>${sz}</span>
          <span class="text-[10px] px-1 py-0.2 rounded font-normal ${isSelected ? 'bg-indigo-700 text-indigo-100' : stockBadgeColor}">${sisa}</span>
        </button>
      `;
    });
    pillsContainer.innerHTML = pillsHtml;
  }

  checkQuickEditStockWarning(currentSize);
  showModal(modal);
}

function pilihQuickEditChip(sz) {
  const customInput = document.getElementById('quickEditCustomSize');
  const select = document.getElementById('quickEditSelectSize');
  if (customInput) customInput.value = sz;
  if (select) select.value = sz;

  const pillsContainer = document.getElementById('quickEditPillsContainer');
  if (pillsContainer) {
    const buttons = pillsContainer.querySelectorAll('button');
    buttons.forEach(btn => {
      const label = btn.querySelector('span')?.textContent;
      const sisaVal = Number(btn.getAttribute('data-sisa')) || 0;
      if (label === sz) {
        btn.className = 'px-2.5 py-1.5 rounded-lg border font-mono font-bold text-xs transition flex items-center gap-1.5 shadow-2xs bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-300';
      } else {
        const isOutOfStock = sisaVal <= 0;
        btn.className = 'px-2.5 py-1.5 rounded-lg border font-mono font-bold text-xs transition flex items-center gap-1.5 shadow-2xs ' + 
          (isOutOfStock ? 'bg-rose-50/70 hover:bg-rose-100 text-slate-800 border-rose-300' : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300');
      }
    });
  }
  checkQuickEditStockWarning(sz);
}

function closeModalQuickEditUkuran() {
  const modal = document.getElementById('modalQuickEditUkuran');
  if (modal) {
    hideModal(modal);
  }
  AppState.quickEditTarget = null;
}

function onQuickEditSelectChange() {
  const select = document.getElementById('quickEditSelectSize');
  const customInput = document.getElementById('quickEditCustomSize');
  if (select && customInput && select.value) {
    customInput.value = select.value;
  }
  checkQuickEditStockWarning(select ? select.value : '');
}

function onQuickEditCustomInput() {
  const customInput = document.getElementById('quickEditCustomSize');
  const select = document.getElementById('quickEditSelectSize');
  const val = (customInput ? customInput.value : '').trim();
  if (select) {
    const hasOpt = Array.from(select.options).some(o => o.value === val);
    select.value = hasOpt ? val : '';
  }
  checkQuickEditStockWarning(val);
}

function buatRequestUkuranDariQuickEdit(targetSize) {
  if (!AppState.quickEditTarget) return;
  const { nis, kode } = AppState.quickEditTarget;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const master = AppState.masterItems.find(m => m.kode === kode);
  const sizeToReq = targetSize || (document.getElementById('quickEditCustomSize')?.value || '').trim() || (document.getElementById('quickEditSelectSize')?.value || '').trim() || 'M';

  if (!AppState.requestUkuran) AppState.requestUkuran = [];

  const newReq = {
    id: Date.now(),
    tanggal: new Date().toISOString().split('T')[0],
    nis: student.nis,
    nama: student.nama,
    prodi: student.prodi,
    kelas: student.kelas || '-',
    itemSeragam: `${kode} - ${master ? master.nama : kode}`,
    requestUkuran: sizeToReq,
    keterangan: 'Otomatis dari Matriks Distribusi (Stok Gudang Kosong)',
    status: 'Menunggu Penjahit'
  };

  AppState.requestUkuran.unshift(newReq);
  saveAppState();
  closeModalQuickEditUkuran();
  renderAllViews();
  showToast(`Permintaan [${kode}] ukuran ${sizeToReq} untuk ${student.nama} berhasil didaftarkan ke antrean Request Ukuran (Menunggu Penjahit).`, 'success');
}

function simpanQuickEditUkuran(forceMinus = false) {
  if (!AppState.quickEditTarget) return;
  const { nis, kode } = AppState.quickEditTarget;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const master = AppState.masterItems.find(m => m.kode === kode);
  const customVal = (document.getElementById('quickEditCustomSize')?.value || '').trim();
  const selectVal = (document.getElementById('quickEditSelectSize')?.value || '').trim();
  const newSize = customVal || selectVal;

  const kebijakan = (AppState.settings && AppState.settings.kebijakanStokKosong) || 'konfirmasi';

  // Validasi stok saat ukuran diisi
  if (newSize && newSize !== '-' && !forceMinus) {
    const sisa = getAvailableStock(kode, student.gender, newSize);
    if (sisa <= 0) {
      if (kebijakan === 'blokir') {
        alert(`PENGATURAN KETAT:\nUkuran "${newSize}" untuk item [${kode}] saat ini STOK HABIS (${sisa} Pcs) di gudang.\n\nSistem menolak penyerahan barang yang tidak memiliki stok.\nSilakan gunakan menu "Request Ukuran" untuk memesan seragam ini.`);
        return;
      } else if (kebijakan === 'konfirmasi') {
        const confirmMsg = `⚠️ PERINGATAN: STOK GUDANG HABIS (${sisa} Pcs)!\n\n` +
          `Item: [${kode}] ${master ? master.nama : kode}\n` +
          `Ukuran: "${newSize}"\n` +
          `Siswa: ${student.nama} (${student.nis})\n` +
          `Sisa Stok Tercatat: ${sisa} Pcs\n\n` +
          `Apakah fisik seragam sebenarnya SUDAH ADA di gudang (namun nota vendor belum diinput) dan Anda ingin TETAP MENYERAHKANNYA?\n(Catatan: Stok gudang akan otomatis tercatat minus)\n\n` +
          `• Klik [OK] untuk Tetap Serahkan (Paksa Stok Minus)\n` +
          `• Klik [Cancel] untuk Batal & Daftarkan ke Request Ukuran`;

        if (!confirm(confirmMsg)) {
          if (confirm(`Apakah Anda ingin mendaftarkan ukuran "${newSize}" ini ke antrean 'Request Ukuran' (Pesanan Penjahit) untuk ${student.nama}?`)) {
            buatRequestUkuranDariQuickEdit(newSize);
          }
          return;
        }
      }
    }
  }

  if (!student.seragam) student.seragam = {};

  if (!newSize || newSize === '-') {
    delete student.seragam[kode];
  } else {
    student.seragam[kode] = newSize;
  }

  updateStudentCompletionStatus(student);

  saveAppState();
  closeModalQuickEditUkuran();
  renderAllViews();
  showToast(`Ukuran ${kode} untuk ${student.nama} berhasil diperbarui menjadi "${newSize || 'Kosong'}". Stok gudang telah disesuaikan.`, 'success');
}
function hapusQuickEditUkuran() {
  if (!AppState.quickEditTarget) return;
  const { nis, kode } = AppState.quickEditTarget;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  if (student.seragam && student.seragam[kode]) {
    delete student.seragam[kode];
    updateStudentCompletionStatus(student);
    saveAppState();
    closeModalQuickEditUkuran();
    renderAllViews();
    showToast(`Seragam ${kode} untuk ${student.nama} dikosongkan (dikembalikan ke stok gudang).`, 'info');
  } else {
    closeModalQuickEditUkuran();
  }
}

function updateStudentCompletionStatus(student) {
  if (!student) return;
  if (!AppState.masterItems) AppState.masterItems = [];
  // Hanya item seragam siswa sesuai Master Kode Item, Prodi, & Jenis Kelamin
  const studentItems = getStudentUniformMasterItems(student);
  let totalDiterima = 0;
  let totalWajib = 0;
  const kekuranganList = [];

  studentItems.forEach(item => {
    totalWajib++;
    if (student.seragam && student.seragam[item.kode] && student.seragam[item.kode] !== '-') {
      totalDiterima++;
    } else {
      kekuranganList.push(`${item.kode} (${item.nama})`);
    }
  });

  student.kekuranganList = kekuranganList;

  if (totalDiterima === 0) {
    student.status = 'Belum Mengambil';
  } else if (totalDiterima >= totalWajib) {
    student.status = 'Lengkap';
  } else {
    student.status = 'Sebagian';
  }

  if (totalDiterima > 0 && !student.tanggalTerima) {
    student.tanggalTerima = new Date().toISOString().split('T')[0];
  }
}

// ----------------------------------------------------------------------
// MODAL SERAH SERAGAM (CHECKLIST & PILIH UKURAN TERSTRUKTUR TANPA TERKUNCI)
// ----------------------------------------------------------------------
function bukaModalSerahSeragam(nis) {
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const modal = document.getElementById('modalSerahSeragam');
  if (!modal) return;

  setText('modalSerahNama', student.nama);
  setText('modalSerahNIS', `NIS: ${student.nis} | Kelas: ${student.kelas || '-'} | Prodi: ${student.prodi} (${student.gender === 'P' ? 'Putri' : 'Putra'}) | Status Bayar: ${student.statusBayar || 'Lunas'}`);
  document.getElementById('modalSerahHiddenNIS').value = student.nis;

  // Warning jika status bayar Belum Bayar atau Angsuran
  const warningBayarEl = document.getElementById('modalSerahWarningBayar');
  if (warningBayarEl) {
    if (student.statusBayar === 'Belum Bayar') {
      warningBayarEl.classList.remove('hidden');
      warningBayarEl.className = 'mx-6 mt-3 p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800';
      warningBayarEl.innerHTML = `
        <div class="flex items-center gap-2">
          <i data-lucide="alert-octagon" class="w-4 h-4 text-rose-600 flex-shrink-0"></i>
          <div>
            <span class="font-bold">PERINGATAN PEMBAYARAN:</span> Siswa ini tercatat <strong>BELUM BAYAR</strong> di SPMB/Keuangan. Mohon verifikasi kwitansi pembayaran sebelum menyerahkan seragam fisik!
          </div>
        </div>
      `;
    } else if (student.statusBayar === 'Angsuran') {
      warningBayarEl.classList.remove('hidden');
      warningBayarEl.className = 'mx-6 mt-3 p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-800';
      warningBayarEl.innerHTML = `
        <div class="flex items-center gap-2">
          <i data-lucide="info" class="w-4 h-4 text-amber-600 flex-shrink-0"></i>
          <div>
            <span class="font-bold">STATUS ANGSURAN (MENCICIL/DP):</span> Siswa ini membayar secara bertahap (Total tercatat: <strong>Rp ${(Number(student.totalBayar)||0).toLocaleString('id-ID')}</strong>). Serahkan seragam sesuai kwitansi bendahara.
          </div>
        </div>
      `;
    } else {
      warningBayarEl.classList.add('hidden');
    }
  }

  const tglInput = document.getElementById('modalSerahTanggal');
  if (tglInput) tglInput.value = student.tanggalTerima || new Date().toISOString().split('T')[0];

  const petugasInput = document.getElementById('modalSerahPetugas');
  if (petugasInput) petugasInput.value = student.petugas || AppState.settings.petugasGudangDefault || 'Tim Seragam';

  renderModalSerahGrid(student);

  showModal(modal);
  if (window.lucide) lucide.createIcons();
}

function renderModalSerahGrid(student) {
  const container = document.getElementById('modalSerahItemGrid');
  if (!container || !student) return;

  const studentItems = getStudentUniformMasterItems();
  
  const atasan = [];
  const bawahan = [];
  const aksesoris = [];

  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(student.prodi)) return;
    if (item.peruntukan === 'Putri' && student.gender !== 'P') return;

    if (item.kode.startsWith('A')) atasan.push(item);
    else if (item.kode.startsWith('B')) bawahan.push(item);
    else if (item.kode.startsWith('C')) aksesoris.push(item);
  });

  const renderSection = (title, icon, items, borderAccent, bgAccent) => {
    if (items.length === 0) return '';
    let secHtml = `
      <div class="border rounded-2xl p-4 bg-white shadow-xs ${borderAccent}">
        <div class="flex items-center justify-between font-bold text-slate-800 text-xs mb-3 pb-2 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <span class="text-base">${icon}</span>
            <span class="font-extrabold text-slate-900">${title}</span>
            <span class="text-[10px] font-mono font-normal px-2 py-0.5 rounded-full ${bgAccent}">(${items.length} item)</span>
          </div>
          <span class="text-[10px] text-slate-400 font-normal">Pilih ukuran untuk otomatis mencentang</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
    `;

    items.forEach(item => {
      const isChecked = student.seragam && student.seragam[item.kode] && student.seragam[item.kode] !== '-';
      const currentSize = isChecked ? student.seragam[item.kode] : '';

      let optionsHtml = `<option value="">-- Belum Diambil --</option>`;
      (item.sizes || []).forEach(sz => {
        const sisa = getAvailableStock(item.kode, student.gender, sz);
        const sel = sz === currentSize ? 'selected' : '';
        optionsHtml += `<option value="${sz}" ${sel}>Ukuran ${sz} (Sisa: ${sisa} Pcs)</option>`;
      });

      const cardBg = isChecked ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200' : 'bg-slate-50/60 border-slate-200';

      secHtml += `
        <div id="card_item_${item.kode}" class="p-3 border rounded-xl ${cardBg} flex items-center justify-between gap-3 transition">
          <label class="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
            <input type="checkbox" id="check_item_${item.kode}" ${isChecked ? 'checked' : ''} onchange="onModalSerahCheckboxChange('${item.kode}', '${student.gender}')" class="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 flex-shrink-0">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold text-xs font-mono text-indigo-700 bg-white px-1.5 py-0.5 rounded border border-indigo-200 flex-shrink-0">${item.kode}</span>
                <span class="font-bold text-xs text-slate-900 truncate" title="${item.nama}">${item.nama}</span>
              </div>
              <p class="text-[10px] text-slate-500 mt-0.5 truncate">${item.kategori}</p>
            </div>
          </label>
          <div class="flex-shrink-0">
            <select id="size_item_${item.kode}" onchange="onModalSerahSelectChange('${item.kode}', '${student.gender}')" class="w-36 px-2 py-1.5 text-xs border rounded-lg bg-white font-mono font-bold text-slate-900 focus:ring-1 focus:ring-indigo-500 border-slate-300 shadow-2xs">
              ${optionsHtml}
            </select>
          </div>
        </div>
      `;
    });

    secHtml += `</div></div>`;
    return secHtml;
  };

  let fullHtml = '';
  fullHtml += renderSection('Baju & Atasan Siswa', '👕', atasan, 'border-indigo-200', 'bg-indigo-100 text-indigo-800');
  fullHtml += renderSection('Bawahan Celana & Rok', '👖', bawahan, 'border-amber-200', 'bg-amber-100 text-amber-800');
  fullHtml += renderSection('Aksesoris & Kerudung', '🧣', aksesoris, 'border-emerald-200', 'bg-emerald-100 text-emerald-800');

  container.innerHTML = fullHtml;
}

function closeModalSerahSeragam() {
  const modal = document.getElementById('modalSerahSeragam');
  if (modal) {
    hideModal(modal);
  }
}

function onModalSerahSelectChange(kode, gender) {
  const select = document.getElementById(`size_item_${kode}`);
  const cb = document.getElementById(`check_item_${kode}`);
  const card = document.getElementById(`card_item_${kode}`);

  if (select && cb) {
    const hasValue = Boolean(select.value && select.value.trim() !== '');
    cb.checked = hasValue;
    if (card) {
      if (hasValue) {
        card.className = 'p-3 border rounded-xl bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200 flex items-center justify-between gap-3 transition';
      } else {
        card.className = 'p-3 border rounded-xl bg-slate-50/60 border-slate-200 flex items-center justify-between gap-3 transition';
      }
    }
  }
}

function onModalSerahCheckboxChange(kode, gender) {
  const cb = document.getElementById(`check_item_${kode}`);
  const select = document.getElementById(`size_item_${kode}`);
  const card = document.getElementById(`card_item_${kode}`);

  if (cb && select) {
    if (cb.checked) {
      if (!select.value) {
        const defaultSize = getPresetSizeForItem(kode, gender, 'M');
        select.value = defaultSize;
      }
      if (card) card.className = 'p-3 border rounded-xl bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200 flex items-center justify-between gap-3 transition';
    } else {
      select.value = '';
      if (card) card.className = 'p-3 border rounded-xl bg-slate-50/60 border-slate-200 flex items-center justify-between gap-3 transition';
    }
  }
}

function terapkanPaketSiswaModal(preset) {
  const nis = document.getElementById('modalSerahHiddenNIS')?.value;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const studentItems = getStudentUniformMasterItems();
  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(student.prodi)) return;
    if (item.peruntukan === 'Putri' && student.gender !== 'P') return;

    const cb = document.getElementById(`check_item_${item.kode}`);
    const select = document.getElementById(`size_item_${item.kode}`);
    const card = document.getElementById(`card_item_${item.kode}`);

    if (cb && select) {
      const sz = getPresetSizeForItem(item.kode, student.gender, preset);
      select.value = sz;
      cb.checked = true;
      if (card) card.className = 'p-3 border rounded-xl bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200 flex items-center justify-between gap-3 transition';
    }
  });

  showToast(`Paket ukuran ${preset} berhasil diterapkan ke semua seragam siswa ini!`, 'info');
}

function centangSemuaPaketSiswa() {
  terapkanPaketSiswaModal('M');
}

function kosongkanSemuaPaketSiswa() {
  const nis = document.getElementById('modalSerahHiddenNIS')?.value;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const studentItems = getStudentUniformMasterItems();
  studentItems.forEach(item => {
    const cb = document.getElementById(`check_item_${item.kode}`);
    const select = document.getElementById(`size_item_${item.kode}`);
    const card = document.getElementById(`card_item_${item.kode}`);

    if (cb && select) {
      cb.checked = false;
      select.value = '';
      if (card) card.className = 'p-3 border rounded-xl bg-slate-50/60 border-slate-200 flex items-center justify-between gap-3 transition';
    }
  });
  showToast('Semua item seragam dikosongkan.', 'info');
}

function simpanDistribusiSiswa() {
  const nis = document.getElementById('modalSerahHiddenNIS')?.value;
  const student = AppState.students.find(s => String(s.nis) === String(nis));
  if (!student) return;

  const tanggal = document.getElementById('modalSerahTanggal')?.value;
  const petugas = document.getElementById('modalSerahPetugas')?.value;

  const studentItems = getStudentUniformMasterItems();
  const newSeragam = {};
  let totalDiterima = 0;
  let totalWajib = 0;

  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(student.prodi)) return;
    if (item.peruntukan === 'Putri' && student.gender !== 'P') return;

    totalWajib++;
    const cb = document.getElementById(`check_item_${item.kode}`);
    const select = document.getElementById(`size_item_${item.kode}`);
    const szVal = select ? select.value.trim() : '';

    if (szVal && szVal !== '-') {
      newSeragam[item.kode] = szVal;
      totalDiterima++;
    } else if (cb && cb.checked) {
      const defaultSz = getPresetSizeForItem(item.kode, student.gender, 'M');
      newSeragam[item.kode] = defaultSz;
      totalDiterima++;
    }
  });

  // Validasi stok item yang dipilih
  const outOfStockList = [];
  studentItems.forEach(item => {
    if (item.prodi && normalizeProdi(item.prodi) !== normalizeProdi(student.prodi)) return;
    if (item.peruntukan === 'Putri' && student.gender !== 'P') return;
    const cb = document.getElementById(`check_item_${item.kode}`);
    const select = document.getElementById(`size_item_${item.kode}`);
    const szVal = select ? select.value.trim() : '';
    const szFinal = (szVal && szVal !== '-') ? szVal : (cb && cb.checked ? getPresetSizeForItem(item.kode, student.gender, 'M') : '');
    if (szFinal) {
      const sisa = getAvailableStock(item.kode, student.gender, szFinal);
      if (sisa <= 0) {
        outOfStockList.push(`${item.kode} ${item.nama} (${szFinal}) [Sisa: ${sisa}]`);
      }
    }
  });

  const kebijakanDist = (AppState.settings && AppState.settings.kebijakanStokKosong) || 'konfirmasi';
  if (outOfStockList.length > 0 && kebijakanDist !== 'bebas') {
    if (kebijakanDist === 'blokir') {
      alert(`PENGATURAN KETAT: Terdapat ${outOfStockList.length} seragam yang stoknya HABIS (0 Pcs) di gudang:\n\n- ` + outOfStockList.join('\n- ') + `\n\nSistem menolak penyerahan barang yang tidak memiliki stok. Silakan batalkan centang pada item tersebut.`);
      return;
    } else if (kebijakanDist === 'konfirmasi') {
      const confirmMsg = `⚠️ PERHATIAN: STOK GUDANG HABIS (0 Pcs)!\n\nTerdapat ${outOfStockList.length} item seragam yang stoknya tercatat habis di gudang:\n- ` + outOfStockList.join('\n- ') + `\n\nApakah fisik seragam sebenarnya SUDAH ADA di gudang (namun nota vendor belum diinput) dan Anda ingin TETAP MENYERAHKANNYA?\n(Catatan: Stok gudang akan otomatis tercatat minus)\n\n• Klik [OK] untuk Tetap Serahkan (Stok Menjadi Minus)\n• Klik [Cancel] untuk Batal & Sesuaikan`;
      if (!confirm(confirmMsg)) return;
    }
  }

  student.seragam = newSeragam;
  student.tanggalTerima = tanggal;
  student.petugas = petugas;

  if (totalDiterima === 0) {
    student.status = 'Belum Mengambil';
  } else if (totalDiterima >= totalWajib) {
    student.status = 'Lengkap';
  } else {
    student.status = 'Sebagian';
  }

  saveAppState();
  closeModalSerahSeragam();
  renderAllViews();
  showToast(`Distribusi seragam untuk ${student.nama} berhasil disimpan (${totalDiterima}/${totalWajib} item). Stok gudang otomatis disesuaikan.`, 'success');
}

// ----------------------------------------------------------------------
// IMPORT SISWA BARU: DARI SPREADSHEET / GOOGLE FORM
// ----------------------------------------------------------------------
function openModalImportSiswaBaru() {
  const modal = document.getElementById('modalImportSiswaBaru');
  if (modal) {
    showModal(modal);

    // Update live detection info
    const extList = getAllExternalStudents('SPMB_ONLY');
    const infoEl = document.getElementById('modalSyncDetectionInfo');
    if (infoEl) {
      if (extList.length > 0) {
        const paidCount = extList.filter(s => s.statusBayar === 'Lunas' || s.statusBayar === 'Angsuran').length;
        infoEl.innerHTML = `<span class="inline-flex items-center gap-1 text-emerald-700 font-bold"><span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Terdeteksi ${extList.length} calon siswa</span> dari SPMB (${paidCount} Lunas/Cicil, ${extList.length - paidCount} Belum Bayar) di browser ini.`;
      } else {
        infoEl.innerHTML = `<span class="text-amber-700 font-medium">Belum ada data pendaftar baru di browser ini. Bila data ada di laptop lain, silakan gunakan Metode 2 (File JSON) di bawah.</span>`;
      }
    }

    if (window.lucide) lucide.createIcons({ root: modal });
  }
}

function closeModalImportSiswaBaru() {
  const modal = document.getElementById('modalImportSiswaBaru');
  if (modal) {
    hideModal(modal);
  }
}

function openModalSinkronSPMB() {
  openModalImportSiswaBaru();
}

function closeModalSinkronSPMB() {
  closeModalImportSiswaBaru();
}

function sinkronkanSemuaDariSPMB() {
  syncFromLocalKesiswaan('BARU_ALL');
}

function triggerSyncWithSelectedMode() {
  const selectedMode = document.querySelector('input[name="syncOptionMode"]:checked')?.value || 'BARU_ALL';
  closeModalImportSiswaBaru();
  syncFromLocalKesiswaan(selectedMode);
}

function prosesPasteSiswaBaru() {
  const text = (document.getElementById('pasteSiswaTextarea')?.value || '').trim();
  if (!text) {
    alert('Silakan tempel (paste) data baris siswa terlebih dahulu.');
    return;
  }

  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  const parsed = [];

  lines.forEach(line => {
    let parts = line.includes('\t') ? line.split('\t') : 
                line.includes(';') ? line.split(';') : line.split(',');
    parts = parts.map(p => p.trim());

    if (parts.length === 0 || !parts[0]) return;

    let nis = parseInt(parts[0]);
    let nama = '';
    let gender = 'L';
    let kelas = 'X';
    let prodi = 'DKV';
    let telp = '';

    if (!isNaN(nis) && parts.length > 1) {
      nama = parts[1];
      gender = parts[2] ? (parts[2].toUpperCase().startsWith('P') ? 'P' : 'L') : 'L';
      kelas = parts[3] || (gender === 'P' ? 'XA' : 'XB');
      prodi = parts[4] || 'DKV';
      telp = parts[5] || '';
    } else {
      nama = parts[0];
      nis = '';
      gender = parts[1] ? (parts[1].toUpperCase().startsWith('P') ? 'P' : 'L') : 'L';
      kelas = parts[2] || (gender === 'P' ? 'XA' : 'XB');
      prodi = parts[3] || 'DKV';
      telp = parts[4] || '';
    }

    if (!nama) return;

    parsed.push({
      nis: nis,
      nama: nama,
      gender: gender,
      kelas: kelas,
      prodi: prodi,
      telp: telp,
      statusBayar: 'Lunas',
      isSiswaBaru: true
    });
  });

  closeModalImportSiswaBaru();
  smartMergeIncomingStudents(parsed, 'Tempel Teks Spreadsheet');
}

// ==========================================
// 9. VIEW: TANDA TERIMA PENGAMBILAN SERAGAM (CETAK & WA)
// ==========================================
function renderTandaTerimaView() {
  const select = document.getElementById('receiptStudentSelect');
  if (select) {
    let opt = '';
    AppState.students.forEach(s => {
      opt += `<option value="${s.nis}" ${String(AppState.selectedStudentForReceipt) === String(s.nis) ? 'selected' : ''}>${s.nama} (${s.nis} - ${s.prodi} ${s.kelas || ''}) - [Bayar: ${s.statusBayar || 'Lunas'}]</option>`;
    });
    select.innerHTML = opt;
  }

  const student = AppState.students.find(s => s.nis == AppState.selectedStudentForReceipt) || AppState.students[0];
  if (!student) {
    setText('receiptStudentName', '-');
    setText('receiptStudentNIS', '-');
    setText('receiptStudentProdi', '-');
    setText('receiptStudentKelas', '-');
    return;
  }

  setText('receiptSchoolName', AppState.settings.namaSekolah || 'SMK MUHAMMADIYAH DENPASAR');
  setText('receiptSchoolAddress', AppState.settings.alamat || 'Jl. Batanta No. 80 Denpasar');
  setText('receiptTahunAjaran', AppState.settings.tahunAjaran || '2026/2027');

  setText('receiptStudentName', student.nama);
  setText('receiptStudentNIS', student.nis.toString());
  setText('receiptStudentProdi', `${student.prodi} (${student.gender === 'P' ? 'Putri' : 'Putra'})`);
  setText('receiptStudentKelas', student.kelas || '-');
  setText('receiptTanggal', student.tanggalTerima || new Date().toISOString().split('T')[0]);

  const statusEl = document.getElementById('receiptStudentStatus');
  if (statusEl) {
    statusEl.innerText = student.status || 'Belum Mengambil';
    statusEl.className = 'font-bold px-2 py-0.5 rounded text-xs inline-block ' + 
      (student.status === 'Lengkap' ? 'bg-emerald-100 text-emerald-800' : 
       student.status === 'Sebagian' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700');
  }

  setText('receiptPetugasGudangName', student.petugas || AppState.settings.petugasGudangDefault || 'Petugas Gudang');
  setText('receiptSiswaSignName', student.nama);

  // Bangun daftar item Tanda Terima secara dinamis dari Master Kode Item terkini (sesuai Prodi & Jenis Kelamin siswa, atau semua item siswa)
  const masterStudentItems = getStudentUniformMasterItems(student);
  const receiptItems = masterStudentItems.map((m, idx) => {
    const namaStr = String(m.nama || '').trim();
    const kodeStr = String(m.kode || '').trim();
    const displayLabel = namaStr.toUpperCase().startsWith(kodeStr.toUpperCase())
      ? namaStr
      : `${kodeStr} ${namaStr}`;
    return { no: idx + 1, kode: kodeStr, nama: displayLabel };
  });

  const halfLen = Math.ceil(receiptItems.length / 2);
  const leftItems = receiptItems.slice(0, halfLen);
  const rightItems = receiptItems.slice(halfLen);

  const tbody = document.getElementById('receiptTwoColTableBody');
  if (tbody) {
    let rowsHtml = '';
    const maxRows = Math.max(leftItems.length, rightItems.length);
    for (let i = 0; i < maxRows; i++) {
      const left = leftItems[i];
      const right = rightItems[i];

      const leftSize = (left && student.seragam && student.seragam[left.kode]) ? student.seragam[left.kode] : '-';
      const rightSize = (right && student.seragam && student.seragam[right.kode]) ? student.seragam[right.kode] : '-';

      rowsHtml += `
        <tr class="border-b border-slate-200">
          <td class="py-1 px-2 text-center text-xs text-slate-500 font-mono">${left ? left.no : ''}</td>
          <td class="py-1 px-2 text-xs font-semibold text-slate-800">${left ? left.nama : ''}</td>
          <td class="py-1 px-2 text-center text-xs font-mono font-bold ${leftSize !== '-' ? 'text-indigo-800 bg-indigo-50/50' : 'text-slate-300'}">${leftSize}</td>

          <td class="py-1 px-2 text-center text-xs text-slate-500 font-mono border-l-2 border-slate-300">${right ? right.no : ''}</td>
          <td class="py-1 px-2 text-xs font-semibold text-slate-800">${right ? right.nama : ''}</td>
          <td class="py-1 px-2 text-center text-xs font-mono font-bold ${rightSize !== '-' ? 'text-indigo-800 bg-indigo-50/50' : 'text-slate-300'}">${rightSize}</td>
        </tr>
      `;
    }
    tbody.innerHTML = rowsHtml;
  }
}

function onReceiptStudentChange() {
  const select = document.getElementById('receiptStudentSelect');
  if (select) {
    AppState.selectedStudentForReceipt = select.value;
    renderTandaTerimaView();
  }
}

function pilihSiswaTandaTerima(nis) {
  AppState.selectedStudentForReceipt = nis;
  switchTab('tanda-terima');
  renderTandaTerimaView();
}

function cetakTandaTerima() {
  window.print();
}

function generateWhatsAppMessage() {
  const student = AppState.students.find(s => s.nis == AppState.selectedStudentForReceipt);
  if (!student) return { text: '', telp: '' };

  let daftarText = '';
  if (student.seragam && Object.keys(student.seragam).length > 0) {
    Object.entries(student.seragam).forEach(([k, v]) => {
      const master = AppState.masterItems.find(m => m.kode === k);
      const nama = master ? master.nama : k;
      daftarText += `• ${nama} (Kode: ${k}) : *Size ${v}*\n`;
    });
  } else {
    daftarText = '• Belum ada seragam yang diserahkan.\n';
  }

  let template = AppState.settings.waTemplate || INITIAL_SETTINGS.waTemplate;
  let text = template
    .replace('{nama}', student.nama)
    .replace('{nis}', student.nis)
    .replace('{prodi}', student.prodi)
    .replace('{kelas}', student.kelas || '-')
    .replace('{status}', student.status || 'Belum Mengambil')
    .replace('{daftar_seragam}', daftarText)
    .replace('{tanggal}', student.tanggalTerima || new Date().toISOString().split('T')[0])
    .replace('{petugas}', student.petugas || AppState.settings.petugasGudangDefault || 'Tim Seragam');

  return { text, telp: student.telp };
}

function openModalWhatsApp() {
  const { text, telp } = generateWhatsAppMessage();
  const textarea = document.getElementById('waMessagePreview');
  if (textarea) textarea.value = text;

  const phoneInput = document.getElementById('waPhoneInput');
  if (phoneInput) phoneInput.value = telp || '';

  const modal = document.getElementById('modalWhatsApp');
  if (modal) {
    showModal(modal);
  }
}

function closeModalWhatsApp() {
  const modal = document.getElementById('modalWhatsApp');
  if (modal) {
    hideModal(modal);
  }
}

function kirimWhatsAppSekarang() {
  const phone = (document.getElementById('waPhoneInput')?.value || '').replace(/[^0-9]/g, '');
  const message = document.getElementById('waMessagePreview')?.value || '';

  let cleanPhone = phone;
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.substring(1);
  }

  const encodedMsg = encodeURIComponent(message);
  let url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodedMsg}` : `https://wa.me/?text=${encodedMsg}`;

  window.open(url, '_blank');
  closeModalWhatsApp();
}

function copyWhatsAppText() {
  const message = document.getElementById('waMessagePreview')?.value || '';
  navigator.clipboard.writeText(message).then(() => {
    showToast('Teks konfirmasi WhatsApp berhasil disalin ke clipboard!', 'success');
  }).catch(() => {
    alert('Gagal menyalin teks.');
  });
}

// ==========================================
// 10. VIEW: REQUEST UKURAN KHUSUS / KUSTOM
// ==========================================
function renderRequestUkuranTable() {
  const tbody = document.getElementById('requestUkuranTableBody');
  if (!tbody) return;

  const filterStatus = AppState.filters.requestStatus || 'ALL';
  const searchQ = (AppState.filters.requestSearch || '').toLowerCase().trim();

  let filtered = AppState.requestUkuran.filter(r => {
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
    if (searchQ) {
      const mNama = r.nama.toLowerCase().includes(searchQ);
      const mNis = String(r.nis).includes(searchQ);
      const mItem = r.itemSeragam.toLowerCase().includes(searchQ);
      const mKet = (r.keterangan || '').toLowerCase().includes(searchQ);
      if (!mNama && !mNis && !mItem && !mKet) return false;
    }
    return true;
  });

  setText('requestTotalCount', `${filtered.length} Permintaan`);

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-8 text-slate-400 italic">
          Belum ada data permohonan ukuran khusus / kustom.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach((r, idx) => {
    let statusClass = 'bg-slate-100 text-slate-700 border-slate-200';
    if (r.status === 'Menunggu Penjahit') statusClass = 'bg-amber-100 text-amber-800 border-amber-300';
    else if (r.status === 'Sedang Dikerjakan') statusClass = 'bg-indigo-100 text-indigo-800 border-indigo-300 animate-pulse';
    else if (r.status === 'Sudah Tersedia di Gudang') statusClass = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
    else if (r.status === 'Sudah Diserahkan') statusClass = 'bg-sky-100 text-sky-800 border-sky-300';

    html += `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100 text-sm">
        <td class="px-3 py-2.5 text-center text-xs text-slate-400">${idx + 1}</td>
        <td class="px-3 py-2.5 font-mono text-xs text-slate-600">${r.tanggal}</td>
        <td class="px-3 py-2.5 font-mono font-bold text-slate-800">${r.nis}</td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">
          ${r.nama}
          <span class="block text-[11px] font-normal text-slate-500">${r.prodi} (${r.kelas || ''})</span>
        </td>
        <td class="px-3 py-2.5 font-bold font-mono text-indigo-700">${r.itemSeragam}</td>
        <td class="px-3 py-2.5 font-mono font-extrabold text-amber-800 bg-amber-50/50">${r.requestUkuran}</td>
        <td class="px-3 py-2.5 text-xs text-slate-600 italic">${r.keterangan || '-'}</td>
        <td class="px-3 py-2.5 text-center">
          <select onchange="updateRequestStatus(${r.id}, this.value)" class="text-xs px-2 py-1 rounded font-semibold border ${statusClass} cursor-pointer">
            <option value="Menunggu Penjahit" ${r.status === 'Menunggu Penjahit' ? 'selected' : ''}>Menunggu Penjahit</option>
            <option value="Sedang Dikerjakan" ${r.status === 'Sedang Dikerjakan' ? 'selected' : ''}>Sedang Dikerjakan</option>
            <option value="Sudah Tersedia di Gudang" ${r.status === 'Sudah Tersedia di Gudang' ? 'selected' : ''}>Sudah Tersedia di Gudang</option>
            <option value="Sudah Diserahkan" ${r.status === 'Sudah Diserahkan' ? 'selected' : ''}>Sudah Diserahkan</option>
          </select>
        </td>
        <td class="px-3 py-2.5 text-center">
          <button onclick="deleteRequestUkuran(${r.id})" class="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded transition" title="Hapus Request">
            <i data-lucide="trash-2" class="w-4 h-4 inline"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function updateRequestStatus(id, newStatus) {
  const req = AppState.requestUkuran.find(r => r.id === id);
  if (req) {
    req.status = newStatus;
    saveAppState();
    renderRequestUkuranTable();
    showToast(`Status permohonan ukuran untuk ${req.nama} diubah menjadi "${newStatus}".`, 'success');
  }
}

function openModalTambahRequest() {
  const modal = document.getElementById('modalTambahRequest');
  if (!modal) return;

  const today = new Date().toISOString().split('T')[0];
  const tglInput = document.getElementById('requestFormTanggal');
  if (tglInput) tglInput.value = today;

  const siswaSelect = document.getElementById('requestFormSiswa');
  if (siswaSelect) {
    let opt = '<option value="">-- Pilih Siswa Pemohon --</option>';
    AppState.students.forEach(s => {
      opt += `<option value="${s.nis}" data-nama="${s.nama}" data-prodi="${s.prodi}" data-kelas="${s.kelas}">${s.nama} (${s.nis} - ${s.prodi})</option>`;
    });
    siswaSelect.innerHTML = opt;
  }

  const itemSelect = document.getElementById('requestFormItem');
  if (itemSelect) {
    let opt = '<option value="">-- Pilih Item Seragam --</option>';
    AppState.masterItems.forEach(mi => {
      opt += `<option value="${mi.kode} - ${mi.nama}">${mi.kode} - ${mi.nama}</option>`;
    });
    itemSelect.innerHTML = opt;
  }

  showModal(modal);
}

function closeModalTambahRequest() {
  const modal = document.getElementById('modalTambahRequest');
  if (modal) {
    hideModal(modal);
  }
}

function simpanRequestUkuran() {
  const tanggal = document.getElementById('requestFormTanggal')?.value;
  const siswaSelect = document.getElementById('requestFormSiswa');
  const nis = siswaSelect?.value;
  const selectedOpt = siswaSelect?.options[siswaSelect.selectedIndex];
  const itemSeragam = document.getElementById('requestFormItem')?.value;
  const requestUkuran = (document.getElementById('requestFormUkuran')?.value || '').trim();
  const keterangan = (document.getElementById('requestFormKeterangan')?.value || '').trim();

  if (!tanggal || !nis || !itemSeragam || !requestUkuran) {
    alert('Harap lengkapi semua kolom yang wajib diisi.');
    return;
  }

  const nama = selectedOpt?.getAttribute('data-nama') || 'Siswa';
  const prodi = selectedOpt?.getAttribute('data-prodi') || 'Umum';
  const kelas = selectedOpt?.getAttribute('data-kelas') || '';

  const nextId = (AppState.requestUkuran.reduce((max, r) => Math.max(max, r.id || 0), 0)) + 1;

  const newEntry = {
    id: nextId,
    tanggal,
    nis: parseInt(nis),
    nama,
    prodi,
    kelas,
    itemSeragam,
    requestUkuran,
    keterangan,
    status: 'Menunggu Penjahit'
  };

  AppState.requestUkuran.push(newEntry);
  saveAppState();
  closeModalTambahRequest();
  renderRequestUkuranTable();
  showToast(`Permintaan ukuran khusus ${requestUkuran} untuk ${nama} berhasil disimpan.`, 'success');
}

function deleteRequestUkuran(id) {
  if (!confirm('Hapus permintaan ukuran ini?')) return;
  AppState.requestUkuran = AppState.requestUkuran.filter(r => r.id !== id);
  saveAppState();
  renderRequestUkuranTable();
  showToast('Permintaan ukuran berhasil dihapus.', 'info');
}

// ==========================================
// 11. VIEW: MASTER KODE ITEM SERAGAM & CRUD
// ==========================================
function renderMasterItemTable() {
  const tbody = document.getElementById('masterItemTableBody');
  if (!tbody) return;

  const searchInput = document.getElementById('masterItemSearchInput');
  const filterKat = document.getElementById('masterItemFilterKategori');
  const filterPer = document.getElementById('masterItemFilterPeruntukan');
  const countBadge = document.getElementById('masterItemCountBadge');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const kat = filterKat && filterKat.value ? filterKat.value : 'ALL';
  const per = filterPer && filterPer.value ? filterPer.value : 'ALL';

  sortMasterItemsAZ();
  let items = AppState.masterItems || [];

  if (query) {
    items = items.filter(m => 
      (m.kode && m.kode.toLowerCase().includes(query)) ||
      (m.nama && m.nama.toLowerCase().includes(query)) ||
      (m.kategori && m.kategori.toLowerCase().includes(query)) ||
      (m.prodi && m.prodi.toLowerCase().includes(query))
    );
  }

  if (kat && kat !== 'ALL') {
    items = items.filter(m => m.kategori === kat);
  }

  if (per && per !== 'ALL') {
    items = items.filter(m => (m.peruntukan || 'Umum') === per);
  }

  if (countBadge) {
    countBadge.textContent = `${items.length} Item`;
  }

  if (items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-10 text-slate-400">
          <i data-lucide="inbox" class="w-8 h-8 mx-auto mb-2 opacity-50"></i>
          <p class="font-medium text-xs">Tidak ada data master item seragam yang sesuai dengan filter.</p>
        </td>
      </tr>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  let html = '';
  items.forEach((m, idx) => {
    const peruntukanBadge = m.peruntukan === 'Putra'
      ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-100 text-sky-700">Putra</span>'
      : m.peruntukan === 'Putri'
      ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-pink-100 text-pink-700">Putri</span>'
      : '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">Umum</span>';

    const prodiBadge = m.prodi 
      ? `<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-violet-100 text-violet-700">${m.prodi}</span>`
      : '<span class="text-slate-400">-</span>';

    const sizesList = (m.sizes && m.sizes.length > 0) ? m.sizes.join(', ') : 'All';

    html += `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100 text-xs">
        <td class="px-3.5 py-2.5 text-center text-slate-400 font-mono">${idx + 1}</td>
        <td class="px-3.5 py-2.5">
          <span class="inline-block px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold rounded">
            ${m.kode}
          </span>
        </td>
        <td class="px-3.5 py-2.5 font-bold text-slate-800">
          ${m.nama}
        </td>
        <td class="px-3.5 py-2.5">
          <span class="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
            ${m.kategori}
          </span>
        </td>
        <td class="px-3.5 py-2.5">
          ${peruntukanBadge}
        </td>
        <td class="px-3.5 py-2.5">
          ${prodiBadge}
        </td>
        <td class="px-3.5 py-2.5 font-mono text-[11px] text-slate-600 max-w-xs truncate" title="${sizesList}">
          ${sizesList}
        </td>
        <td class="px-3.5 py-2.5 text-center">
          <div class="inline-flex items-center gap-1">
            <button type="button" onclick="openModalEditMasterItem('${m.kode}')" class="p-1 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded transition" title="Edit Master Item (${m.kode})">
              <i data-lucide="edit-3" class="w-4 h-4"></i>
            </button>
            <button type="button" onclick="deleteMasterItem('${m.kode}')" class="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition" title="Hapus Master Item (${m.kode})">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function openModalTambahMasterItem() {
  const modal = document.getElementById('modalEditMasterItem');
  if (!modal) return;

  setValue('masterItemOriginalKode', '');
  setValue('masterItemInputKode', '');
  setValue('masterItemInputNama', '');
  setValue('masterItemInputKategori', 'Baju Siswa');
  setValue('masterItemInputPeruntukan', 'Umum');
  setValue('masterItemInputProdi', '');
  setValue('masterItemInputSizes', '');

  const title = document.getElementById('modalMasterItemTitle');
  if (title) title.textContent = 'Tambah Master Kode Seragam Baru';

  const notice = document.getElementById('masterItemRenameNotice');
  if (notice) notice.classList.add('hidden');

  const kodeInput = document.getElementById('masterItemInputKode');
  if (kodeInput) {
    kodeInput.oninput = () => {
      kodeInput.value = kodeInput.value.toUpperCase();
    };
  }

  showModal(modal);
  if (window.lucide) lucide.createIcons();
}

function openModalEditMasterItem(kode) {
  const modal = document.getElementById('modalEditMasterItem');
  if (!modal) return;

  const item = AppState.masterItems.find(m => m.kode === kode);
  if (!item) {
    showToast(`Master item ${kode} tidak ditemukan!`, 'error');
    return;
  }

  setValue('masterItemOriginalKode', item.kode);
  setValue('masterItemInputKode', item.kode);
  setValue('masterItemInputNama', item.nama);
    const selKategori = document.getElementById('masterItemInputKategori');
  if (selKategori && item.kategori && ![...selKategori.options].some(o => o.value === item.kategori)) {
    const opt = document.createElement('option');
    opt.value = item.kategori;
    opt.text = item.kategori;
    selKategori.appendChild(opt);
  }
  setValue('masterItemInputKategori', item.kategori || 'Baju Siswa');
  setValue('masterItemInputPeruntukan', item.peruntukan || 'Umum');
  setValue('masterItemInputProdi', item.prodi || '');
  setValue('masterItemInputSizes', (item.sizes || []).join(', '));

  const title = document.getElementById('modalMasterItemTitle');
  if (title) title.textContent = `Edit Master Kode Seragam: ${item.kode}`;

  const notice = document.getElementById('masterItemRenameNotice');
  if (notice) notice.classList.add('hidden');

  const kodeInput = document.getElementById('masterItemInputKode');
  if (kodeInput) {
    kodeInput.oninput = () => {
      kodeInput.value = kodeInput.value.toUpperCase();
      if (notice) {
        if (kodeInput.value.trim() !== item.kode) {
          notice.classList.remove('hidden');
        } else {
          notice.classList.add('hidden');
        }
      }
    };
  }

  showModal(modal);
  if (window.lucide) lucide.createIcons();
}

function closeModalEditMasterItem() {
  const modal = document.getElementById('modalEditMasterItem');
  if (modal) {
    hideModal(modal);
  }
}

function setMasterItemPresetSizes(preset) {
  const input = document.getElementById('masterItemInputSizes');
  if (!input) return;

  if (preset === 'baju') {
    input.value = '13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL';
  } else if (preset === 'celana') {
    input.value = '7, 8, 9, 10, 11, 12, 13, 14, 15, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40';
  } else if (preset === 's-xxxl') {
    input.value = 'S, M, L, XL, XXL, XXXL';
  } else if (preset === 'all') {
    input.value = 'All';
  }
}

function simpanMasterItem() {
  const origKode = getValue('masterItemOriginalKode').trim();
  const kode = getValue('masterItemInputKode').trim().toUpperCase();
  const nama = getValue('masterItemInputNama').trim();
  const kategori = getValue('masterItemInputKategori').trim();
  const peruntukan = getValue('masterItemInputPeruntukan').trim() || 'Umum';
  const prodi = getValue('masterItemInputProdi').trim();
  const rawSizes = getValue('masterItemInputSizes').trim();

  if (!kode) {
    showToast('Kode item seragam wajib diisi!', 'warning');
    return;
  }
  if (!nama) {
    showToast('Nama item seragam wajib diisi!', 'warning');
    return;
  }
  if (!kategori) {
    showToast('Kategori item wajib diisi!', 'warning');
    return;
  }

  // Parse ukuran
  let sizes = [];
  if (rawSizes) {
    sizes = rawSizes.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }
  if (sizes.length === 0) {
    sizes = ['All'];
  }

  // Validasi duplikasi kode
  const isDuplicate = AppState.masterItems.some(m => m.kode.toUpperCase() === kode && m.kode !== origKode);
  if (isDuplicate) {
    showToast(`Kode seragam "${kode}" sudah digunakan oleh item lain!`, 'error');
    return;
  }

  // Jika Edit Item yang Sudah Ada
  if (origKode) {
    const item = AppState.masterItems.find(m => m.kode === origKode);
    if (!item) {
      showToast(`Master item ${origKode} tidak ditemukan!`, 'error');
      return;
    }

    // Jika Kode Berubah: Migrasikan seluruh relasi data
    if (origKode !== kode) {
      // 1. Migrasi Seragam Siswa
      AppState.students.forEach(s => {
        if (s.seragam && s.seragam[origKode] !== undefined) {
          s.seragam[kode] = s.seragam[origKode];
          delete s.seragam[origKode];
        }
      });

      // 2. Migrasi Stok Masuk
      AppState.stokMasuk.forEach(sm => {
        if (sm.kodeItem === origKode) {
          sm.kodeItem = kode;
          sm.namaItem = nama;
        }
      });

      // 3. Migrasi Retur Stok
      AppState.returStok.forEach(rt => {
        if (rt.kodeItem === origKode) {
          rt.kodeItem = kode;
          rt.namaItem = nama;
        }
      });

      // 4. Migrasi Request Ukuran (Mendukung kodeItem terpisah maupun gabungan itemSeragam)
      AppState.requestUkuran.forEach(rq => {
        if (rq.kodeItem === origKode) {
          rq.kodeItem = kode;
          rq.namaItem = nama;
          rq.itemSeragam = `${kode} ${nama}`;
        } else if (rq.itemSeragam && (rq.itemSeragam.startsWith(origKode + ' ') || rq.itemSeragam === origKode)) {
          rq.kodeItem = kode;
          rq.namaItem = nama;
          rq.itemSeragam = `${kode} ${nama}`;
        }
      });
    } else {
      // Jika kode sama tapi nama berubah, sinkronkan nama di transaksi
      AppState.stokMasuk.forEach(sm => {
        if (sm.kodeItem === kode) sm.namaItem = nama;
      });
      AppState.returStok.forEach(rt => {
        if (rt.kodeItem === kode) rt.namaItem = nama;
      });
      AppState.requestUkuran.forEach(rq => {
        if (rq.kodeItem === kode) {
          rq.namaItem = nama;
          rq.itemSeragam = `${kode} ${nama}`;
        } else if (rq.itemSeragam && (rq.itemSeragam.startsWith(kode + ' ') || rq.itemSeragam === kode)) {
          rq.namaItem = nama;
          rq.itemSeragam = `${kode} ${nama}`;
        }
      });
    }

    // Perbarui Master Item
    item.kode = kode;
    item.nama = nama;
    item.kategori = kategori;
    item.peruntukan = peruntukan;
    item.sizes = sizes;
    if (prodi) {
      item.prodi = prodi;
    } else {
      delete item.prodi;
    }
  } else {
    // Tambah Master Item Baru
    const newItem = {
      kode,
      nama,
      kategori,
      peruntukan,
      sizes
    };
    if (prodi) newItem.prodi = prodi;
    AppState.masterItems.push(newItem);
  }

  // Urutkan Master Kode Item otomatis A to Z & hitung ulang kelengkapan seragam siswa
  sortMasterItemsAZ();
  AppState.students.forEach(s => updateStudentCompletionStatus(s));

  saveAppState();
  closeModalEditMasterItem();
  renderAllViews();
  showToast(`Master item ${kode} (${nama}) berhasil disimpan!`, 'success');
}

function deleteMasterItem(kode) {
  const item = AppState.masterItems.find(m => m.kode === kode);
  if (!item) return;

  const takenCount = AppState.students.filter(s => s.seragam && s.seragam[kode] && s.seragam[kode] !== '-' && s.seragam[kode] !== '').length;
  const stockCount = AppState.stokMasuk.filter(sm => sm.kodeItem === kode).length;

  let msg = `Hapus item master "${kode} - ${item.nama}"?\n\n`;
  if (takenCount > 0 || stockCount > 0) {
    msg += `⚠️ PERINGATAN: Item ini sudah tercatat pada ${takenCount} data seragam siswa dan ${stockCount} transaksi stok masuk!\n\n`;
  }
  msg += `Apakah Anda yakin ingin menghapus item ini dari katalog master seragam?`;

  if (!confirm(msg)) return;

  AppState.masterItems = AppState.masterItems.filter(m => m.kode !== kode);

  // Perbarui status kelengkapan siswa
  AppState.students.forEach(s => updateStudentCompletionStatus(s));

  saveAppState();
  renderAllViews();
  showToast(`Master item ${kode} berhasil dihapus dari katalog.`, 'info');
}

function resetMasterItemBaku() {
  if (!confirm('Kembalikan seluruh Master Kode Item ke susunan baku standar sekolah (A1-C5, F1-F13)?\n\nPerubahan khusus pada kode/ukuran master item akan direset ke standar awal.')) {
    return;
  }

  AppState.masterItems = JSON.parse(JSON.stringify(INITIAL_MASTER_ITEMS));
  migrateAndSanitizeState();
  AppState.students.forEach(s => updateStudentCompletionStatus(s));

  saveAppState();
  renderAllViews();
  showToast('Katalog master item berhasil dikembalikan ke standar baku sekolah.', 'success');
}

// ==========================================
// 12. VIEW: PENGATURAN, BACKUP, & RESTORE
// ==========================================
function renderSettingsForm() {
  setValue('settingsNamaSekolah', AppState.settings.namaSekolah);
  setValue('settingsAlamat', AppState.settings.alamat);
  setValue('settingsTahunAjaran', AppState.settings.tahunAjaran);
  setValue('settingsPetugasDefault', AppState.settings.petugasGudangDefault);
  setValue('settingsWaTemplate', AppState.settings.waTemplate);
  setValue('settingsKebijakanStok', AppState.settings.kebijakanStokKosong || 'konfirmasi');
}


// ==========================================
// TAHUN PELAJARAN MANAGEMENT & UI SYNC
// ==========================================
function applyTahunAjaranUI() {
  try {
    const globalTa = localStorage.getItem('smkm_global_tahun_ajaran');
    if (globalTa && globalTa.trim()) {
      if (!AppState.settings) AppState.settings = {};
      AppState.settings.tahunAjaran = globalTa.trim();
    }
  } catch (e) {}
  const ta = (AppState.settings && AppState.settings.tahunAjaran) ? AppState.settings.tahunAjaran : '2026/2027';

  // 1. Header badge
  const headerBadge = document.getElementById('headerTahunAjaranBadgeText');
  if (headerBadge) headerBadge.innerText = 'TP ' + ta;

  // 2. Tab 4 badge
  const tab4Badge = document.getElementById('tab4TahunAjaranBadge');
  if (tab4Badge) tab4Badge.innerText = 'Calon Siswa Baru ' + ta;

  // 3. Tab 5 receipt
  const receiptTA = document.getElementById('receiptTahunAjaran');
  if (receiptTA) receiptTA.innerText = ta;
}

function openModalEditTahunAjaran() {
  const current = (AppState.settings && AppState.settings.tahunAjaran) ? AppState.settings.tahunAjaran : '2026/2027';
  setValue('modalInputTahunAjaran', current);
  const modal = document.getElementById('modalEditTahunAjaran');
  if (modal) {
    showModal(modal);
    if (window.lucide) lucide.createIcons({ root: modal });
  }
}

function closeModalEditTahunAjaran() {
  const modal = document.getElementById('modalEditTahunAjaran');
  if (modal) {
    hideModal(modal);
  }
}

function setPresetTahunAjaran(val) {
  setValue('modalInputTahunAjaran', val);
}

function simpanModalTahunAjaran() {
  const val = getValue('modalInputTahunAjaran').trim();
  if (!val) {
    showToast('Tahun Pelajaran tidak boleh kosong.', 'error');
    return;
  }
  AppState.settings.tahunAjaran = val;
  try { localStorage.setItem('smkm_global_tahun_ajaran', val); } catch (e) {}
  if (typeof SMKM_SHARED_CONFIG !== 'undefined' && SMKM_SHARED_CONFIG.school) {
    SMKM_SHARED_CONFIG.school.tahunAjaran = val;
  }
  saveAppState();
  applyTahunAjaranUI();
  setValue('settingsTahunAjaran', val);
  closeModalEditTahunAjaran();
  showToast('Tahun Pelajaran berhasil diubah menjadi: ' + val, 'success');
}
function simpanSettings() {
  AppState.settings.namaSekolah = getValue('settingsNamaSekolah');
  AppState.settings.alamat = getValue('settingsAlamat');
  AppState.settings.tahunAjaran = getValue('settingsTahunAjaran');
  try { if (AppState.settings.tahunAjaran) localStorage.setItem('smkm_global_tahun_ajaran', AppState.settings.tahunAjaran); } catch (e) {}
  AppState.settings.petugasGudangDefault = getValue('settingsPetugasDefault');
  AppState.settings.waTemplate = getValue('settingsWaTemplate');
  AppState.settings.kebijakanStokKosong = getValue('settingsKebijakanStok') || 'konfirmasi';

  saveAppState();
  renderAllViews();
  showToast('Pengaturan sekolah & tim seragam berhasil disimpan.', 'success');
}

function backupJSON(customPrefix = 'BACKUP_SISTEM_SERAGAM_SMKM') {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(AppState, null, 2));
  const downloadAnchor = document.createElement('a');
  const tgl = new Date().toISOString().split('T')[0];
  const timestamp = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `${customPrefix}_${tgl}_${timestamp}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast(`File backup cadangan otomatis telah diunduh (${customPrefix}).`, 'info');
}

function restoreJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.masterItems && data.stokMasuk) {
        AppState.masterItems = data.masterItems;
        AppState.stokMasuk = data.stokMasuk;
        AppState.returStok = data.returStok || [];
        AppState.students = data.students || [];
        AppState.requestUkuran = data.requestUkuran || [];
        AppState.settings = data.settings || INITIAL_SETTINGS;

        saveAppState();
        renderAllViews();
        showToast('Restore data dari file JSON berhasil!', 'success');
      } else {
        alert('Format file JSON tidak sesuai struktur aplikasi seragam.');
      }
    } catch (err) {
      alert('Gagal membaca file JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
}

// ==========================================
// 13. EXPORT KE EXCEL (SHEETJS)
// ==========================================
function exportStokToExcel() {
  if (typeof XLSX === 'undefined') {
    alert('Library SheetJS belum terpasang.');
    return;
  }

  const { recapList } = calculateStockRecap();

  const rekapData = recapList.map(r => ({
    'Kode Item': r.kode,
    'Nama Item': r.nama,
    'Peruntukan': r.peruntukan,
    'Ukuran': r.ukuran,
    'Total Masuk (Nota)': r.masuk,
    'Total Keluar (Siswa)': r.keluar,
    'Total Retur': r.retur,
    'SISA STOK': r.sisaStok
  }));

  const masukData = AppState.stokMasuk.map(s => ({
    'No': s.id,
    'Tanggal': s.tanggal,
    'Kode Nota': s.kodeNota,
    'Kode Item': s.kodeItem,
    'Nama Item': s.namaItem,
    'Peruntukan': s.peruntukan,
    'Ukuran': s.ukuran,
    'Kategori Stok': s.kategoriStok,
    'Jumlah (Pcs)': s.jumlah,
    'Keterangan': s.keterangan
  }));

  const returData = AppState.returStok.map(r => ({
    'No': r.id,
    'Tanggal': r.tanggal,
    'Kode Item': r.kodeItem,
    'Nama Item': r.namaItem,
    'Peruntukan': r.peruntukan,
    'Ukuran': r.ukuran,
    'Jumlah (Pcs)': r.jumlah,
    'Keterangan': r.keterangan
  }));

  const wb = XLSX.utils.book_new();
  const wsRekap = XLSX.utils.json_to_sheet(rekapData);
  const wsMasuk = XLSX.utils.json_to_sheet(masukData);
  const wsRetur = XLSX.utils.json_to_sheet(returData);

  XLSX.utils.book_append_sheet(wb, wsRekap, 'REKAP SISA STOK');
  XLSX.utils.book_append_sheet(wb, wsMasuk, 'STOK MASUK NOTA');
  XLSX.utils.book_append_sheet(wb, wsRetur, 'RETUR GUDANG');

  const tgl = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `LAPORAN_STOK_SERAGAM_SMKM_${tgl}.xlsx`);
  showToast('Laporan stok seragam berhasil diekspor ke Excel.', 'success');
}

function exportSiswaToExcel() {
  if (typeof XLSX === 'undefined') {
    alert('Library SheetJS belum terpasang.');
    return;
  }

  const siswaData = AppState.students.map((s, idx) => {
    const row = {
      'No': idx + 1,
      'NIS': s.nis,
      'Nama Siswa': s.nama,
      'L/P': s.gender,
      'Kelas': s.kelas,
      'Prodi': s.prodi,
      'Status Bayar': s.statusBayar || 'Lunas',
      'Status Distribusi': s.status,
      'Tanggal Terima': s.tanggalTerima || '',
      'Petugas': s.petugas || '',
      'No HP / WA': s.telp || ''
    };

    const codes = ['A1','A2','A3','A4a','A4b','A4c','A6','A7','A8','A9','B1','B2','B3','B4','C1','C2','C3','C4','C5'];
    codes.forEach(c => {
      row[c] = s.seragam ? (s.seragam[c] || '-') : '-';
    });

    return row;
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(siswaData);
  XLSX.utils.book_append_sheet(wb, ws, 'DISTRIBUSI SERAGAM SISWA');

  const tgl = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `DISTRIBUSI_SERAGAM_SISWA_SMKM_${tgl}.xlsx`);
  showToast('Data seragam siswa berhasil diekspor ke Excel.', 'success');
}

function importSiswaFromExcel(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      if (!json || json.length === 0) {
        alert('File Excel kosong atau format tidak sesuai.');
        return;
      }

      const mapped = json.map(row => ({
        nis: row['NIS'] || row['nis'] || row['No Induk'] || '',
        nama: row['Nama Siswa'] || row['Nama'] || row['nama'] || row['NAMA'] || '',
        gender: (row['L/P'] || row['Gender'] || row['Jenis Kelamin'] || '').toUpperCase().startsWith('P') ? 'P' : 'L',
        kelas: row['Kelas'] || row['kelas'] || '',
        prodi: row['Prodi'] || row['Jurusan'] || row['prodi'] || '',
        telp: row['No HP'] || row['No HP / WA'] || row['Telp'] || '',
        statusBayar: row['Status Bayar'] || row['status_bayar'] || 'Lunas',
        requestUkuran: row['Request Ukuran'] || row['Ukuran'] || 'M',
        isSiswaBaru: true
      })).filter(r => r.nama || r.nis);

      smartMergeIncomingStudents(mapped, `File Excel (${file.name})`);
    } catch (err) {
      alert('Gagal memproses file Excel: ' + err.message);
    }
  };
  reader.readAsArrayBuffer(file);
}

// ==========================================
// 14. HELPER & UI UTILITIES
// ==========================================
function toggleAppSidebar(forceClose) {
  const sb = document.getElementById('appSidebar');
  const bd = document.getElementById('sidebarBackdrop');
  if (!sb) return;
  const isClosed = sb.classList.contains('-translate-x-full');
  const shouldOpen = forceClose === true ? false : isClosed;
  if (shouldOpen) {
    sb.classList.remove('-translate-x-full');
    if (bd) { bd.classList.remove('hidden'); bd.style.display = 'block'; }
  } else {
    sb.classList.add('-translate-x-full');
    if (bd) { bd.classList.add('hidden'); bd.style.display = 'none'; }
  }
}

function switchTab(tabId) {
  try {
    AppState.activeTab = tabId;

    const inactiveCls = "nav-tab-btn w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
    const activeCls = "nav-tab-btn w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 shadow-2xs transition text-left";

    const tabs = ['dashboard', 'distribusi', 'stok-masuk', 'retur', 'tanda-terima', 'request-ukuran', 'master-item', 'pengaturan'];
    tabs.forEach(t => {
      const content = document.getElementById('tabContent_' + t);
      const btn = document.getElementById('navBtn_' + t);
      if (content) {
        content.classList.add('hidden');
        content.style.display = 'none';
      }
      if (btn) {
        btn.className = inactiveCls;
        btn.style.cursor = 'pointer';
        btn.style.pointerEvents = 'auto';
      }
    });

    const activeEl = document.getElementById('tabContent_' + tabId);
    const activeBtn = document.getElementById('navBtn_' + tabId);
    if (activeEl) {
      activeEl.classList.remove('hidden');
      activeEl.style.display = 'block';
    }
    if (activeBtn) {
      activeBtn.className = activeCls;
      activeBtn.style.cursor = 'pointer';
      activeBtn.style.pointerEvents = 'auto';
    }
    if (window.innerWidth < 1024) toggleAppSidebar(true);

    try { localStorage.setItem('smkm_seragam_active_tab', tabId); } catch(e) {}

    // Dynamically render active tab view with isolated try...catch
    if (tabId === 'dashboard') {
      try { renderDashboard(); } catch (e) { console.warn('renderDashboard:', e); }
      try { renderNavbarStats(); } catch (e) { console.warn('renderNavbarStats:', e); }
    } else if (tabId === 'distribusi') {
      try { renderDistribusiSiswaTable(); } catch (e) { console.warn('renderDistribusiSiswaTable:', e); }
    } else if (tabId === 'stok-masuk') {
      try { renderStokMasukTable(); } catch (e) { console.warn('renderStokMasukTable:', e); }
    } else if (tabId === 'retur') {
      try { renderReturTable(); } catch (e) { console.warn('renderReturTable:', e); }
    } else if (tabId === 'tanda-terima') {
      try { renderTandaTerimaView(); } catch (e) { console.warn('renderTandaTerimaView:', e); }
    } else if (tabId === 'request-ukuran') {
      try { renderRequestUkuranTable(); } catch (e) { console.warn('renderRequestUkuranTable:', e); }
    } else if (tabId === 'master-item') {
      try { renderMasterItemTable(); } catch (e) { console.warn('renderMasterItemTable:', e); }
    } else if (tabId === 'pengaturan') {
      try { renderSettingsForm(); } catch (e) { console.warn('renderSettingsForm:', e); }
      try { renderDailySnapshotsUI(); } catch (e) { console.warn('renderDailySnapshotsUI:', e); }
    }

    // Parse icons safely
    try {
      if (typeof lucide !== 'undefined' && lucide && lucide.createIcons) {
        lucide.createIcons();
      }
    } catch (_) {}
  } catch (err) {
    console.error('Error in switchTab:', err);
  }
}
window.switchTab = switchTab;
function closeToast() {
  const toast = document.getElementById('appToast');
  if (!toast) return;
  clearTimeout(window.__toastTimeout);
  toast.classList.remove('translate-y-0', 'opacity-100');
  toast.classList.add('translate-y-12', 'opacity-0', 'pointer-events-none');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 300);
}

function showToast(message, type = 'info') {
  const toast = document.getElementById('appToast');
  const toastText = document.getElementById('appToastText');
  const toastIcon = document.getElementById('appToastIcon');
  if (!toast || !toastText) return;

  toastText.innerText = message;
  if (toastIcon) {
    const iconName = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-triangle' : (type === 'warning' ? 'alert-circle' : 'info'));
    toastIcon.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i>`;
  }

  const bgClass = type === 'success' ? 'bg-emerald-600' : 
                  type === 'error' ? 'bg-rose-600' : 
                  type === 'warning' ? 'bg-amber-600' : 'bg-indigo-600';

  toast.className = `fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-white text-xs sm:text-sm font-semibold transition-all duration-300 transform max-w-sm border border-white/20 ${bgClass} translate-y-0 opacity-100`;
  toast.classList.remove('hidden', 'pointer-events-none', 'translate-y-12', 'opacity-0');

  if (window.lucide) lucide.createIcons();

  clearTimeout(window.__toastTimeout);
  window.__toastTimeout = setTimeout(() => {
    closeToast();
  }, 3500);
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val !== undefined && val !== null ? val : '';
}

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

// Global window exposure untuk inline onclick & dynamic event handlers
window.switchTab = switchTab;
window.showToast = showToast;
window.closeToast = closeToast;
window.openModalClearData = openModalClearData;
window.closeModalClearData = closeModalClearData;
window.executeClearSiswaOnly = executeClearSiswaOnly;
window.executeClearAllTransactions = executeClearAllTransactions;
window.openModalQuickEditUkuran = openModalQuickEditUkuran;
window.closeModalQuickEditUkuran = closeModalQuickEditUkuran;
window.simpanQuickEditUkuran = simpanQuickEditUkuran;
window.buatRequestUkuranDariQuickEdit = buatRequestUkuranDariQuickEdit;
window.onQuickEditCustomInput = onQuickEditCustomInput;
window.onQuickEditSelectChange = onQuickEditSelectChange;
window.pilihQuickEditChip = pilihQuickEditChip;
window.hapusQuickEditUkuran = hapusQuickEditUkuran;
window.bukaModalSerahSeragam = bukaModalSerahSeragam;
window.closeModalSerahSeragam = closeModalSerahSeragam;
window.simpanDistribusiSiswa = simpanDistribusiSiswa;
window.simpanSerahSeragam = simpanDistribusiSiswa;
window.toggleStatusBayar = toggleStatusBayar;
window.openModalEditTahunAjaran = openModalEditTahunAjaran;
window.addEventListener('storage', (e) => {
  if (e.key === 'smkm_global_tahun_ajaran') {
    try { applyTahunAjaranUI(); } catch (_) {}
  }
});
window.closeModalEditTahunAjaran = closeModalEditTahunAjaran;
window.simpanModalTahunAjaran = simpanModalTahunAjaran;
window.setPresetTahunAjaran = setPresetTahunAjaran;
window.openModalTambahStok = openModalTambahStok;
window.closeModalTambahStok = closeModalTambahStok;
window.simpanStokMasuk = simpanStokMasuk;
window.deleteStokMasuk = deleteStokMasuk;
window.openModalTambahRetur = openModalTambahRetur;
window.closeModalTambahRetur = closeModalTambahRetur;
window.simpanRetur = simpanRetur;
window.simpanReturStok = simpanRetur;
window.deleteRetur = deleteRetur;
window.deleteReturStok = deleteRetur;
window.openModalTambahRequest = openModalTambahRequest;
window.openModalTambahRequestUkuran = openModalTambahRequest;
window.closeModalTambahRequest = closeModalTambahRequest;
window.closeModalTambahRequestUkuran = closeModalTambahRequest;
window.simpanRequestUkuran = simpanRequestUkuran;
window.updateRequestStatus = updateRequestStatus;
window.deleteRequestUkuran = deleteRequestUkuran;
window.openModalTambahMasterItem = openModalTambahMasterItem;
window.openModalEditMasterItem = openModalEditMasterItem;
window.closeModalEditMasterItem = closeModalEditMasterItem;
window.simpanMasterItem = simpanMasterItem;
window.deleteMasterItem = deleteMasterItem;
window.openModalTambahSiswaManual = openModalTambahSiswaManual;
window.closeModalTambahSiswaManual = closeModalTambahSiswaManual;
window.simpanSiswaManual = simpanSiswaManual;
window.pilihSiswaTandaTerima = pilihSiswaTandaTerima;
window.pilihSiswaCetakReceipt = pilihSiswaTandaTerima;
window.cetakTandaTerima = cetakTandaTerima;
window.cetakTandaTerimaSekarang = cetakTandaTerima;
window.backupJSON = backupJSON;
window.restoreJSON = restoreJSON;
window.importJSON = restoreJSON;
window.exportStokToExcel = exportStokToExcel;
window.exportSiswaToExcel = exportSiswaToExcel;
window.exportStudentsToExcel = exportSiswaToExcel;
window.openModalSinkronSPMB = openModalSinkronSPMB;
window.closeModalSinkronSPMB = closeModalSinkronSPMB;
window.sinkronkanSemuaDariSPMB = sinkronkanSemuaDariSPMB;
window.openModalImportSiswaBaru = openModalImportSiswaBaru;
window.closeModalImportSiswaBaru = closeModalImportSiswaBaru;
window.closeModalSmartMergeResult = closeModalSmartMergeResult;
window.showSmartMergeResultModal = showSmartMergeResultModal;
window.triggerSyncWithSelectedMode = triggerSyncWithSelectedMode;
window.prosesPasteSiswaBaru = prosesPasteSiswaBaru;
window.syncFromLocalKesiswaan = syncFromLocalKesiswaan;
window.restoreDailySnapshot = restoreDailySnapshot;
window.initAppState = initAppState;
window.AppState = AppState;

function updateNavScrollButtons() {
  try {
    const nav = document.getElementById('mainNavTabs');
    const btnL = document.getElementById('btnScrollNavLeft');
    const btnR = document.getElementById('btnScrollNavRight');
    if (!nav || !btnL || !btnR) return;

    const isOverflowing = nav.scrollWidth > nav.clientWidth + 5;
    if (!isOverflowing) {
      btnL.style.opacity = '0.35';
      btnL.style.pointerEvents = 'none';
      btnR.style.opacity = '0.35';
      btnR.style.pointerEvents = 'none';
      return;
    }

    btnL.style.pointerEvents = 'auto';
    btnR.style.pointerEvents = 'auto';
    btnL.style.opacity = nav.scrollLeft <= 5 ? '0.35' : '1';
    btnR.style.opacity = (nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 5) ? '0.35' : '1';
  } catch (_) {}
}

function scrollNavTabs(direction) {
  try {
    const nav = document.getElementById('mainNavTabs');
    if (!nav) return;
    const offset = direction === 'left' ? -240 : 240;
    nav.scrollBy({ left: offset, behavior: 'smooth' });
    setTimeout(updateNavScrollButtons, 300);
  } catch (_) {}
}
window.scrollNavTabs = scrollNavTabs;
window.updateNavScrollButtons = updateNavScrollButtons;

function setupNavigationListeners() {
  try {
    const tabs = ['dashboard', 'distribusi', 'stok-masuk', 'retur', 'tanda-terima', 'request-ukuran', 'master-item', 'pengaturan'];
    tabs.forEach(t => {
      const btn = document.getElementById('navBtn_' + t);
      if (btn) {
        btn.style.cursor = 'pointer';
        btn.style.pointerEvents = 'auto';
        btn.onclick = function(e) {
          if (e && e.preventDefault) e.preventDefault();
          switchTab(t);
        };
      }
    });

    // Setup slider scroll buttons & mouse wheel horizontal scrolling
    const navTabs = document.getElementById('mainNavTabs');
    if (navTabs) {
      navTabs.addEventListener('scroll', updateNavScrollButtons, { passive: true });
      window.addEventListener('resize', updateNavScrollButtons);
      
      // Dukungan scroll roda mouse horizontal saat kursor berada di atas menu
      if (!navTabs._wheelBound) {
        navTabs._wheelBound = true;
        navTabs.addEventListener('wheel', (e) => {
          if (e.deltaY !== 0) {
            e.preventDefault();
            navTabs.scrollLeft += e.deltaY;
            updateNavScrollButtons();
          }
        }, { passive: false });
      }
      setTimeout(updateNavScrollButtons, 150);
    }

    // Make sure all modal backdrops are properly closed and non-blocking on startup
    const openModals = document.querySelectorAll('.modal-backdrop, [id^="modal"]');
    openModals.forEach(m => {
      if (!m.classList.contains('flex') || m.classList.contains('hidden')) {
        m.classList.add('hidden');
        m.style.display = 'none';
        m.style.pointerEvents = 'none';
      }
    });
  } catch (e) {
    console.warn('Error setting up nav listeners:', e);
  }
}
window.setupNavigationListeners = setupNavigationListeners;

// Inisialisasi saat DOM siap dengan penanganan error terisolasi
function initApplication() {
  try {
    initAppState();
  } catch (e) {
    console.error('Fatal error in initAppState:', e);
  }
  try {
    setupNavigationListeners();
  } catch (e) {
    console.error('Fatal error in setupNavigationListeners:', e);
  }
  try {
    if (window.lucide) lucide.createIcons();
  } catch (e) {}
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApplication);
} else {
  initApplication();
}

// Penanganan Global Tombol Escape untuk Menutup Modal Aktif
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.keyCode === 27) {
    const openModals = document.querySelectorAll('.modal-backdrop:not(.hidden)');
    openModals.forEach(m => {
      m.classList.add('hidden');
      m.classList.remove('flex');
      m.style.display = 'none';
      m.style.pointerEvents = 'none';
    });
  }
});

