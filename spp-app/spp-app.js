// =========================================================================
// APLIKASI PEMBAYARAN SPP BULANAN & PIUTANG SPMB - SMK MUHAMMADIYAH DENPASAR
// =========================================================================

const SPP_STORAGE_KEY = 'smkm_spp_app_state_v1';
const BULAN_LIST = [
  { key: 'jul', label: 'Juli' },
  { key: 'agu', label: 'Agustus' },
  { key: 'sep', label: 'September' },
  { key: 'okt', label: 'Oktober' },
  { key: 'nov', label: 'November' },
  { key: 'des', label: 'Desember' },
  { key: 'jan', label: 'Januari' },
  { key: 'feb', label: 'Februari' },
  { key: 'mar', label: 'Maret' },
  { key: 'apr', label: 'April' },
  { key: 'mei', label: 'Mei' },
  { key: 'jun', label: 'Juni' }
];

let sppState = {
  tahunAjaran: '2026/2027',
  students: [],
  kuitansi: [],
  manualTx: [],
  saldoAwalMap: {},
  limitKasirSpmb: 5000000,
  setoranTunaiHarian: []
};

function fmtRp(n) {
  return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}

function loadSppState() {
  try {
    const raw = localStorage.getItem(SPP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.students)) {
        sppState = {
          tahunAjaran: parsed.tahunAjaran || '2026/2027',
          students: parsed.students || [],
          kuitansi: parsed.kuitansi || [],
          manualTx: Array.isArray(parsed.manualTx) ? parsed.manualTx : [],
          saldoAwalMap: (parsed.saldoAwalMap && typeof parsed.saldoAwalMap === 'object') ? parsed.saldoAwalMap : {},
          limitKasirSpmb: parsed.limitKasirSpmb !== undefined ? Number(parsed.limitKasirSpmb) : 5000000,
          setoranTunaiHarian: Array.isArray(parsed.setoranTunaiHarian) ? parsed.setoranTunaiHarian : []
        };
      }
    }
  } catch (e) { console.warn(e); }

  try {
    const gTa = localStorage.getItem('smkm_global_tahun_ajaran');
    if (gTa && gTa.trim()) sppState.tahunAjaran = gTa.trim();
  } catch (e) {}

  // Normalisasi tarif siswa baru agar diskon 50% selalu dari Rp 375.000 (= Rp 187.500), bukan Rp 150.000
  let normChanged = false;
  (sppState.students || []).forEach(st => {
    if (st && st.statusAngkatan === 'baru') {
      const rule = computeSppTarifByRule('baru', st.kelas || 'X', st.kategori || 'reguler');
      if (Number(st.sppPokok) !== rule.sppPokok || Number(st.biayaMengaji) !== rule.biayaMengaji) {
        st.sppPokok = rule.sppPokok;
        st.biayaMengaji = rule.biayaMengaji;
        st.sppTarif = rule.totalTarif;
        normChanged = true;
      }
    }
  });
  if (normChanged) saveSppState();

  // Jika belum ada siswa, otomatis tarik Siswa Lama (Aktif X, XI, XII) dari Kesiswaan
  if (sppState.students.length === 0) {
    try { syncFromKesiswaanLama(true); } catch (e) {}
  }
}

function saveSppState() {
  try { localStorage.setItem(SPP_STORAGE_KEY, JSON.stringify(sppState)); } catch (e) {}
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
  const tabs = ['dashboard', 'matriks', 'kuitansi', 'tunggakan', 'neraca', 'pengaturan'];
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

function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('hidden');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('hidden');
}

// =========================================================================
// ATURAN TARIF SPP SISWA LAMA VS SISWA BARU (+ MENGAJI & DISKON AFIRMASI/GURU)
// =========================================================================
function normalizeKelasTingkat(rawKls) {
  const k = String(rawKls || 'X').trim().toUpperCase();
  if (k.startsWith('XII')) return 'XII';
  if (k.startsWith('XI')) return 'XI';
  return 'X';
}

function computeSppTarifByRule(angkatan, kelas, kategori) {
  const kls = normalizeKelasTingkat(kelas);
  const kat = String(kategori || 'reguler').toLowerCase();
  const isDisc = kat === 'afirmasi' || kat === 'anak_guru' || kat === 'tidak_mampu';
  const discPct = isDisc ? 50 : 0;

  if (angkatan === 'lama') {
    const sppDasar = 300000;
    const sppPokok = Math.round(sppDasar * (1 - discPct / 100));
    const biayaMengaji = (kls === 'X' || kls === 'XI') ? 70000 : 0;
    return { angkatan: 'lama', kelas: kls, kategori: kat, discPct, sppDasar, sppPokok, biayaMengaji, totalTarif: sppPokok + biayaMengaji };
  }
  // Siswa Baru (Kelas X): SPP 375rb (diskon 50% utk Afirmasi/Anak Guru) + Mengaji 70rb (kelas X & XI)
  const sppDasar = 375000;
  const sppPokok = Math.round(sppDasar * (1 - discPct / 100));
  const biayaMengaji = (kls === 'X' || kls === 'XI') ? 70000 : 0;
  return { angkatan: 'baru', kelas: kls, kategori: kat, discPct, sppDasar, sppPokok, biayaMengaji, totalTarif: sppPokok + biayaMengaji };
}

function formatTarifSubLabel(st) {
  const ang = st.statusAngkatan === 'lama' ? 'Lama' : 'Baru';
  const ngaji = Number(st.biayaMengaji) || 0;
  const kat = String(st.kategori || 'reguler').toLowerCase();
  const parts = [];
  if (ang === 'Lama') {
    parts.push(ngaji > 0 ? `Lama 300rb + Ngaji 70rb` : `Lama 300rb`);
  } else {
    parts.push(ngaji > 0 ? `Baru 375rb + Ngaji 70rb` : `Baru 375rb`);
  }
  if (kat === 'afirmasi' || kat === 'tidak_mampu') parts.push(`-50% Afirmasi`);
  else if (kat === 'anak_guru') parts.push(`-50% Anak Guru`);
  return parts.join(' • ');
}

function pushPiutangHistory(st, entry) {
  if (!st) return;
  if (!Array.isArray(st.piutangHistory)) st.piutangHistory = [];
  st.piutangHistory.push({
    tgl: entry.tgl || new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    tipe: entry.tipe || 'info', // 'awal' | 'tambah' | 'bayar' | 'batal' | 'koreksi'
    noRef: entry.noRef || '-',
    metode: entry.metode || '-',
    nominal: Number(entry.nominal) || 0,
    keterangan: entry.keterangan || ''
  });
}

// =========================================================================
// SINKRONISASI DATA DARI TUTUP BUKU SPMB (HANYA SETELAH TUTUP BUKU RESMI)
// =========================================================================
function syncFromSpmb(silent = false) {
  let sourceList = [];
  try {
    const hRaw = localStorage.getItem('smkm_spp_handover_v1');
    if (hRaw) {
      const h = JSON.parse(hRaw);
      if (h && Array.isArray(h.students) && h.students.length > 0) {
        sourceList = h.students;
      }
    }
  } catch (e) {}

  if (sourceList.length === 0) {
    if (!silent) {
      alert('Belum ada data Tutup Buku SPMB.\n\nSelama masih berstatus Calon Siswa Baru (belum masuk Tahun Ajaran Baru), pembayaran cukup dicatat di Kasir SPMB.\nUntuk SPP siswa aktif berjalan saat ini, gunakan tombol "Tarik Siswa Lama".');
    }
    return;
  }

  let added = 0, updated = 0;
  sourceList.forEach(src => {
    const key = (src.nama || '').trim().toLowerCase();
    if (!key) return;
    const kat = src.kategori || (src.ag ? 'anak_guru' : (src.tm ? 'afirmasi' : 'reguler'));
    const rule = computeSppTarifByRule('baru', 'X', kat);
    const finalTarif = src.statusAngkatan === 'baru' ? rule.totalTarif : (Number(src.sppTarif) === 300000 || Number(src.sppTarif) === 150000 ? rule.totalTarif : Number(src.sppTarif || rule.totalTarif));

    let existing = sppState.students.find(x => (x.nama || '').trim().toLowerCase() === key);
    if (!existing) {
      const sppPaidMap = {};
      BULAN_LIST.forEach(b => { sppPaidMap[b.key] = 0; });
      if (src.sppJuliLunas) sppPaidMap['jul'] = finalTarif;
      const newSt = {
        id: 'SPP-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        nama: src.nama,
        nisn: src.nisn || '',
        kelas: 'X',
        prodi: src.prodi || 'DKV',
        telp: src.telp || '',
        statusAngkatan: 'baru',
        kategori: kat,
        sppPokok: rule.sppPokok,
        biayaMengaji: rule.biayaMengaji,
        sppTarif: finalTarif,
        piutangSpmbAwal: Number(src.sisa || 0),
        piutangSpmbDibayar: 0,
        depositAwal: Number(src.lebih || 0),
        sppPaid: sppPaidMap,
        piutangHistory: []
      };
      if (newSt.piutangSpmbAwal > 0) {
        pushPiutangHistory(newSt, { tipe: 'awal', noRef: 'SPMB-SYNC', nominal: newSt.piutangSpmbAwal, keterangan: 'Saldo awal sisa tagihan dari SPMB' });
      }
      sppState.students.push(newSt);
      added++;
    } else {
      if (src.nisn && !existing.nisn) existing.nisn = src.nisn;
      if (src.telp && !existing.telp) existing.telp = src.telp;
      existing.statusAngkatan = 'baru';
      existing.kategori = kat;
      existing.sppPokok = rule.sppPokok;
      existing.biayaMengaji = rule.biayaMengaji;
      existing.sppTarif = finalTarif;
      if (Number(src.sisa || 0) > 0 && Number(existing.piutangSpmbAwal || 0) === 0) {
        existing.piutangSpmbAwal = Number(src.sisa || 0);
        pushPiutangHistory(existing, { tipe: 'awal', noRef: 'SPMB-SYNC', nominal: existing.piutangSpmbAwal, keterangan: 'Sinkronisasi sisa piutang dari SPMB' });
      }
      if (src.sppJuliLunas && (existing.sppPaid['jul'] || 0) === 0) {
        existing.sppPaid['jul'] = finalTarif;
      }
      updated++;
    }
  });

  saveSppState();
  renderAll();
  if (!silent) alert(`Sinkronisasi Siswa Baru (SPMB) selesai!\n- Tarif SPP Baru: Rp 375.000/bln (Diskon 50% -> Rp 187.500 utk Afirmasi/Anak Guru)\n- Siswa baru ditambahkan: ${added}\n- Siswa diperbarui: ${updated}`);
}

// =========================================================================
// SINKRONISASI SISWA LAMA (KELAS X, XI, XII) DARI DATABASE KESISWAAN
// Tarif Lama: SPP Rp 300.000 + Mengaji Rp 70.000 khusus Kelas X & XI (XII = 300.000)
// =========================================================================
function syncFromKesiswaanLama(silent = false) {
  let list = [];
  try {
    const raw = localStorage.getItem('kesiswaan_master_students_v3') || localStorage.getItem('kesiswaan_master_students');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    }
  } catch (_) {}

  const active = list.filter(s => {
    if (!s || !s.nama) return false;
    const st = String(s.status || 'aktif').toLowerCase();
    return !['alumni', 'pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti', 'nonaktif', 'lulus'].includes(st) && String(s.kelas || '').toLowerCase() !== 'alumni';
  });

  if (active.length === 0) {
    if (!silent) alert('Data siswa lama di database Kesiswaan belum ditemukan di browser ini. Buka SIM Kesiswaan terlebih dahulu atau tambah siswa manual.');
    return;
  }

  let added = 0, updated = 0;
  active.forEach(s => {
    const key = (s.nama || '').trim().toLowerCase();
    const kls = normalizeKelasTingkat(s.kelas);
    const prodiRaw = String(s.prodi || 'DKV').toUpperCase();
    const prodi = prodiRaw.includes('KUL') ? 'KUL' : ((prodiRaw.includes('HTL') || prodiRaw.includes('PH') || prodiRaw.includes('HOTEL')) ? 'HTL' : 'DKV');
    const existing = sppState.students.find(x => (x.nama || '').trim().toLowerCase() === key);
    if (!existing) {
      const rule = computeSppTarifByRule('lama', kls, 'reguler');
      const sppPaidMap = {};
      BULAN_LIST.forEach(b => { sppPaidMap[b.key] = 0; });
      sppState.students.push({
        id: 'SPP-LAMA-' + (s.nis || Date.now()) + '-' + Math.floor(Math.random() * 1000),
        nama: s.nama,
        nisn: s.nisn || String(s.nis || ''),
        kelas: kls,
        prodi,
        telp: s.telp || s.hpOrtu || '',
        statusAngkatan: 'lama',
        kategori: 'reguler',
        sppPokok: rule.sppPokok,
        biayaMengaji: rule.biayaMengaji,
        sppTarif: rule.totalTarif,
        piutangSpmbAwal: 0,
        piutangSpmbDibayar: 0,
        depositAwal: 0,
        sppPaid: sppPaidMap,
        piutangHistory: []
      });
      added++;
    } else if (existing.statusAngkatan !== 'baru') {
      existing.statusAngkatan = 'lama';
      existing.kelas = kls;
      const rule = computeSppTarifByRule('lama', kls, existing.kategori || 'reguler');
      existing.sppPokok = rule.sppPokok;
      existing.biayaMengaji = rule.biayaMengaji;
      existing.sppTarif = rule.totalTarif;
      updated++;
    }
  });

  saveSppState();
  renderAll();
  if (!silent) alert(`Sinkronisasi Siswa Lama selesai!\n- Kelas X & XI (Lama): SPP Rp 300.000 + Mengaji Rp 70.000 = Rp 370.000/bln\n- Kelas XII (Lama): SPP Rp 300.000/bln\n- Ditambahkan: ${added} siswa | Diperbarui: ${updated} siswa`);
}

function bersihkanCalonSpmbDariSpp() {
  const spmbNames = new Set();
  ['smkm_spmb_students_data', 'smkm_spmb_students', 'smkm_calon_siswa_2027'].forEach(k => {
    try {
      const arr = JSON.parse(localStorage.getItem(k) || '[]');
      if (Array.isArray(arr)) {
        arr.forEach(s => { if (s && s.nama) spmbNames.add(String(s.nama).trim().toLowerCase()); });
      }
    } catch (_) {}
  });
  const kesiswaanNames = new Set();
  try {
    const kArr = JSON.parse(localStorage.getItem('kesiswaan_master_students_v3') || localStorage.getItem('kesiswaan_master_students') || '[]');
    if (Array.isArray(kArr)) {
      kArr.forEach(s => { if (s && s.nama) kesiswaanNames.add(String(s.nama).trim().toLowerCase()); });
    }
  } catch (_) {}

  const candidates = (sppState.students || []).filter(st => {
    const nm = String(st.nama || '').trim().toLowerCase();
    const isInSpmb = spmbNames.has(nm) && !kesiswaanNames.has(nm);
    const isBaru = st.statusAngkatan === 'baru' && !kesiswaanNames.has(nm);
    return isInSpmb || isBaru;
  });

  if (candidates.length === 0) {
    alert('Daftar SPP sudah bersih! Tidak ditemukan calon siswa baru SPMB di Kartu SPP.');
    return;
  }

  const ok = confirm(`Ditemukan ${candidates.length} calon siswa baru SPMB yang belum seharusnya masuk Kartu SPP (contoh: ${candidates.slice(0, 3).map(x => x.nama).join(', ')}).\n\nKeluarkan dari Kartu SPP sekarang? (Data mereka tetap aman 100% di aplikasi SPMB)`);
  if (!ok) return;

  const removeIds = new Set(candidates.map(x => x.id));
  sppState.students = sppState.students.filter(st => !removeIds.has(st.id));
  saveSppState();
  renderAll();
  alert(`Berhasil mengeluarkan ${candidates.length} calon siswa baru SPMB dari Kartu SPP.\nSekarang Kartu SPP hanya menampilkan siswa lama aktif (${sppState.students.length} siswa).`);
}

function getStudentMonthlyRates(st) {
  const kls = normalizeKelasTingkat(st.kelas);
  let biayaMengaji = st.biayaMengaji !== undefined ? (Number(st.biayaMengaji) || 0) : ((kls === 'X' || kls === 'XI') ? 70000 : 0);
  // Jika siswa Kelas X/XI lama punya sppTarif (misal 150rb/300rb) dan biayaMengaji sempat tersimpan 0 saat migrasi, tetap pakai 70rb untuk X/XI kecuali explicitly nonaktif
  if ((kls === 'X' || kls === 'XI') && biayaMengaji === 0 && st.sppPokok === undefined) {
    biayaMengaji = 70000;
  }
  const sppPokok = st.sppPokok !== undefined ? (Number(st.sppPokok) || 0) : (Number(st.sppTarif) || 0);
  return { sppPokok, biayaMengaji, totalBulanan: sppPokok + biayaMengaji };
}

function getStudentMonthStatus(st, bulanKey) {
  const { sppPokok, biayaMengaji } = getStudentMonthlyRates(st);
  const paidSppRaw = Number((st.sppPaid && st.sppPaid[bulanKey]) || 0);
  let paidNgaji = Number((st.mengajiPaid && st.mengajiPaid[bulanKey]) || 0);
  // Kompatibilitas data lama jika dulu SPP+Mengaji dibayar dalam 1 angka gabungan di sppPaid
  if (biayaMengaji > 0 && paidNgaji === 0 && paidSppRaw >= (sppPokok + biayaMengaji)) {
    paidNgaji = biayaMengaji;
  }
  const sppLunas = sppPokok === 0 || paidSppRaw >= sppPokok;
  const tarifNgajiCek = biayaMengaji > 0 ? biayaMengaji : 70000;
  const ngajiLunas = paidNgaji >= tarifNgajiCek;
  return { sppPokok, biayaMengaji, paidSpp: Math.min(paidSppRaw, sppPokok), paidNgaji, sppLunas, ngajiLunas };
}

function getSisaPiutangSpmb(st) {
  return Math.max(0, (Number(st.piutangSpmbAwal) || 0) - (Number(st.piutangSpmbDibayar) || 0));
}

// =========================================================================
// RENDER DASHBOARD, MATRIKS, KUITANSI & TUNGGAKAN
// =========================================================================
function renderAll() {
  document.getElementById('sidebarTaLabel').textContent = sppState.tahunAjaran;
  const inpTa = document.getElementById('inputTaAktif');
  if (inpTa) inpTa.value = sppState.tahunAjaran;

  renderDashboard();
  renderMatriks();
  renderKuitansi();
  renderTunggakan();
  if (typeof renderNeracaView === 'function') renderNeracaView();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function renderDashboard() {
  let masukSpp = 0, masukMengaji = 0, bayarPiutang = 0, sisaPiutang = 0, sisaSpp = 0;
  let kX = 0, kXI = 0, kXII = 0;

  sppState.students.forEach(st => {
    if (st.kelas === 'X') kX++;
    else if (st.kelas === 'XI') kXI++;
    else if (st.kelas === 'XII') kXII++;

    sisaPiutang += getSisaPiutangSpmb(st);
    BULAN_LIST.forEach(b => {
      const ms = getStudentMonthStatus(st, b.key);
      if (ms.sppPokok > 0) sisaSpp += Math.max(0, ms.sppPokok - ms.paidSpp);
      if (ms.biayaMengaji > 0) sisaSpp += Math.max(0, ms.biayaMengaji - ms.paidNgaji);
    });
  });

  sppState.kuitansi.forEach(k => {
    masukSpp += Number(k.nominalSpp || 0);
    masukMengaji += Number(k.nominalMengaji || 0);
    bayarPiutang += Number(k.nominalPiutang || 0);
  });

  document.getElementById('kpiSiswaCount').textContent = sppState.students.length;
  document.getElementById('kpiSiswaSub').textContent = `X: ${kX} | XI: ${kXI} | XII: ${kXII}`;
  document.getElementById('kpiMasukSpp').textContent = fmtRp(masukSpp + masukMengaji);
  const subEl = document.getElementById('kpiMasukSppSub');
  if (subEl) subEl.textContent = `SPP: ${fmtRp(masukSpp)} • Mengaji: ${fmtRp(masukMengaji)}`;
  document.getElementById('kpiBayarPiutang').textContent = fmtRp(bayarPiutang);
  document.getElementById('kpiSisaPiutangSpmb').textContent = fmtRp(sisaPiutang);
  document.getElementById('kpiSisaSpp').textContent = fmtRp(sisaSpp);

  const recent = sppState.kuitansi.slice(0, 10);
  const tbody = document.getElementById('dashRecentBody');
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada transaksi pembayaran SPP.</td></tr>';
  } else {
    tbody.innerHTML = recent.map(k => `
      <tr class="hover:bg-slate-50">
        <td class="py-2 px-3 font-mono font-bold text-indigo-700">${k.noKuitansi}</td>
        <td class="py-2 px-3 text-slate-500">${k.tgl}</td>
        <td class="py-2 px-3 font-bold text-slate-800">${k.nama} <span class="text-[10px] font-normal text-slate-400">(${k.kelas} ${k.prodi})</span></td>
        <td class="py-2 px-3 text-slate-600">${k.rincian}</td>
        <td class="py-2 px-3 text-right font-mono-num font-bold text-emerald-700">${fmtRp(k.total)}</td>
        <td class="py-2 px-3 text-center"><button type="button" onclick="printKuitansiByNo('${k.noKuitansi}')" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold">Cetak</button></td>
      </tr>
    `).join('');
  }
}

function renderMatriks() {
  const q = (document.getElementById('filterSearch')?.value || '').trim().toLowerCase();
  const fKls = document.getElementById('filterKelas')?.value || '';
  const fProdi = document.getElementById('filterProdi')?.value || '';

  const filtered = sppState.students.filter(st => {
    if (q && !(st.nama || '').toLowerCase().includes(q) && !(st.nisn || '').toLowerCase().includes(q)) return false;
    if (fKls && st.kelas !== fKls) return false;
    if (fProdi && st.prodi !== fProdi) return false;
    return true;
  });

  const tbody = document.getElementById('matriksBody');
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="16" class="py-8 text-center text-slate-400">Belum ada siswa. Klik <b>Tarik Data SPMB</b> di sidebar kiri atau <b>Tambah Siswa</b>.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(st => {
    const { sppPokok, biayaMengaji, totalBulanan } = getStudentMonthlyRates(st);
    const tarif = totalBulanan;
    const sisaP = getSisaPiutangSpmb(st);
    const cells = BULAN_LIST.map(b => {
      const ms = getStudentMonthStatus(st, b.key);
      if (tarif === 0) return '<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-blue-100 text-blue-700 font-bold text-[10px]" title="Bebas SPP">B</span></td>';
      if (ms.sppLunas && (biayaMengaji === 0 || ms.ngajiLunas)) return `<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]" title="${biayaMengaji > 0 ? 'SPP & Mengaji Lunas' : 'SPP Lunas'}">L</span></td>`;
      if (ms.sppLunas && biayaMengaji > 0 && !ms.ngajiLunas) return `<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]" title="SPP Lunas, Mengaji (${fmtRp(biayaMengaji)}) belum">S</span></td>`;
      if (!ms.sppLunas && ms.ngajiLunas && biayaMengaji > 0) return `<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-sky-100 text-sky-800 font-bold text-[10px]" title="Mengaji Lunas, SPP (${fmtRp(sppPokok)}) belum">M</span></td>`;
      return '<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-slate-100 text-slate-400 font-bold text-[10px]">-</span></td>';
    }).join('');

    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2 px-2.5 sticky left-0 bg-white z-10 border-r border-slate-100">
          <div class="font-bold text-slate-900 truncate max-w-[160px]">${st.nama}</div>
          <div class="text-[10px] text-slate-400">${st.kelas} ${st.prodi}${st.nisn ? ' &bull; ' + st.nisn : ''}</div>
        </td>
        <td class="py-2 px-2 text-right font-mono-num text-slate-700">
          <div class="font-bold">${fmtRp(tarif)}</div>
          <div class="text-[9px] text-slate-400 font-sans whitespace-nowrap">${formatTarifSubLabel(st)}</div>
        </td>
        <td class="py-2 px-2 text-right font-mono-num font-bold">
          <button type="button" onclick="openModalRiwayatPiutang('${st.id}')" title="Klik untuk melihat History Piutang siswa ini" class="${sisaP > 0 ? 'text-rose-700 hover:underline' : 'text-emerald-600 hover:underline'} cursor-pointer">${sisaP > 0 ? fmtRp(sisaP) : 'Lunas'}</button>
        </td>
        ${cells}
        <td class="py-2 px-2 text-center whitespace-nowrap space-x-1">
          <button type="button" onclick="openBayarSppModal('${st.id}')" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold">Bayar</button>
          <button type="button" onclick="printKartuSppA5('${st.id}')" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[10px] font-bold" title="Cetak Kartu SPP &amp; Mengaji ukuran A5">Kartu A5</button>
          <button type="button" onclick="kirimLaporanSppOrtu('${st.id}')" class="px-2 py-1 bg-green-50 hover:bg-green-100 text-green-800 border border-green-300 rounded-lg text-[10px] font-bold" title="Kirim Laporan SPP, Mengaji &amp; Piutang ke HP Orang Tua via WA">WA Ortu</button>
          <button type="button" onclick="openEditStudentModal('${st.id}')" class="px-1.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold" title="Edit tarif / kategori / piutang">Edit</button>
        </td>
      </tr>
    `;
  }).join('');
}

function renderKuitansi() {
  const tbody = document.getElementById('kuitansiBody');
  if (sppState.kuitansi.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="py-8 text-center text-slate-400">Belum ada kuitansi SPP yang diterbitkan.</td></tr>';
    return;
  }
  tbody.innerHTML = sppState.kuitansi.map(k => `
    <tr class="hover:bg-slate-50">
      <td class="py-2 px-3 font-mono font-bold text-indigo-700">${k.noKuitansi}</td>
      <td class="py-2 px-3 text-slate-500 whitespace-nowrap">${k.tgl}</td>
      <td class="py-2 px-3 font-bold text-slate-800">${k.nama}</td>
      <td class="py-2 px-3 text-[11px] text-slate-500">${k.metode}</td>
      <td class="py-2 px-3 text-slate-600">${k.rincian}</td>
      <td class="py-2 px-3 text-right font-mono-num">${fmtRp(k.nominalSpp)}</td>
      <td class="py-2 px-3 text-right font-mono-num text-sky-700">${fmtRp(k.nominalMengaji || 0)}</td>
      <td class="py-2 px-3 text-right font-mono-num text-indigo-700">${fmtRp(k.nominalPiutang)}</td>
      <td class="py-2 px-3 text-right font-mono-num font-bold text-emerald-700">${fmtRp(k.total)}</td>
      <td class="py-2 px-3 text-center whitespace-nowrap">
        <button type="button" onclick="printKuitansiByNo('${k.noKuitansi}')" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold mr-1">Cetak</button>
        <button type="button" onclick="deleteKuitansi('${k.noKuitansi}')" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold">Hapus</button>
      </td>
    </tr>
  `).join('');
}

function renderTunggakan() {
  const sel = document.getElementById('tunggakanBulanSampai');
  if (sel && sel.options.length === 0) {
    BULAN_LIST.forEach((b, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = b.label;
      if (idx === 5) opt.selected = true; // default Desember
      sel.appendChild(opt);
    });
  }
  const maxIdx = parseInt(sel ? sel.value : '5', 10);
  const rows = [];

  sppState.students.forEach(st => {
    const belumBulan = [];
    let tunggakanSpp = 0;
    for (let i = 0; i <= maxIdx; i++) {
      const b = BULAN_LIST[i];
      const ms = getStudentMonthStatus(st, b.key);
      const sKurang = Math.max(0, ms.sppPokok - ms.paidSpp);
      const mKurang = Math.max(0, ms.biayaMengaji - ms.paidNgaji);
      if (sKurang > 0 || mKurang > 0) {
        const tag = (sKurang > 0 && mKurang > 0) ? b.label : (sKurang > 0 ? `${b.label} (SPP)` : `${b.label} (Ngaji)`);
        belumBulan.push(tag);
        tunggakanSpp += (sKurang + mKurang);
      }
    }
    const sisaP = getSisaPiutangSpmb(st);
    const total = tunggakanSpp + sisaP;
    if (total > 0) {
      rows.push({ st, belumBulan, tunggakanSpp, sisaP, total });
    }
  });

  const badge = document.getElementById('badgeTunggakanCount');
  if (badge) badge.textContent = rows.length;

  const tbody = document.getElementById('tunggakanBody');
  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-emerald-700 font-bold">Seluruh siswa lunas hingga bulan acuan ini!</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr class="hover:bg-rose-50/30">
      <td class="py-2.5 px-3 font-bold text-slate-900">${r.st.nama}<span class="block text-[10px] font-normal text-slate-400">WA: ${r.st.telp || '-'}</span></td>
      <td class="py-2.5 px-3 text-center font-bold">${r.st.kelas} ${r.st.prodi}</td>
      <td class="py-2.5 px-3 text-rose-700 font-medium">${r.belumBulan.length > 0 ? r.belumBulan.join(', ') : '-'}</td>
      <td class="py-2.5 px-3 text-right font-mono-num">${fmtRp(r.tunggakanSpp)}</td>
      <td class="py-2.5 px-3 text-right font-mono-num text-rose-700 font-semibold">${fmtRp(r.sisaP)}</td>
      <td class="py-2.5 px-3 text-right font-mono-num font-black text-rose-800">${fmtRp(r.total)}</td>
      <td class="py-2.5 px-3 text-center whitespace-nowrap">
        <button type="button" onclick="openBayarSppModal('${r.st.id}')" class="px-2 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold mr-1">Bayar</button>
        <button type="button" onclick="kirimWaTunggakan('${r.st.id}', '${r.belumBulan.join(', ')}', ${r.tunggakanSpp}, ${r.sisaP})" class="px-2 py-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-300 rounded-lg text-[10px] font-bold">WA</button>
      </td>
    </tr>
  `).join('');
}

function kirimWaTunggakan(studentId, bulanStr, tunggakanSpp, sisaP) {
  const st = sppState.students.find(x => x.id === studentId);
  if (!st) return;
  let phone = String(st.telp || '').replace(/[^0-9]/g, '');
  if (phone.startsWith('0')) phone = '62' + phone.slice(1);
  if (!phone) { alert('Nomor WhatsApp orang tua belum tercatat untuk siswa ini.'); return; }
  const total = (Number(tunggakanSpp) || 0) + (Number(sisaP) || 0);
  const msg = `Assalamu'alaikum Wr. Wb.\nYth. Orang Tua/Wali dari *${st.nama}* (${st.kelas} ${st.prodi})\nSMK Muhammadiyah Denpasar.\n\nMenginformasikan rincian administrasi sekolah yang belum diselesaikan:\n` +
    (tunggakanSpp > 0 ? `- Tunggakan SPP (${bulanStr}): *${fmtRp(tunggakanSpp)}*\n` : '') +
    (sisaP > 0 ? `- Sisa Piutang SPMB: *${fmtRp(sisaP)}*\n` : '') +
    `\nTotal Tagihan: *${fmtRp(total)}*\nPembayaran dapat dilakukan di Kasir Sekolah atau transfer Bank Muamalat No. Rek *7510035364* a.n. SMK Muhammadiyah Penerimaan SPP.\n\nTerima kasih. Wassalamu'alaikum Wr. Wb.`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// =========================================================================
// CETAK KARTU SPP & MENGAJI (UKURAN A5) + LAPORAN LENGKAP KE HP ORANG TUA
// =========================================================================
function getMonthReceiptInfo(st, bulanKey, type) {
  const stName = (st.nama || '').trim().toLowerCase();
  const match = sppState.kuitansi.find(k => {
    const sameSt = k.studentId === st.id || (k.nama || '').trim().toLowerCase() === stName;
    if (!sameSt) return false;
    const arr = type === 'mengaji' ? (k.mengajiKeys || []) : (k.bulanKeys || []);
    return arr.includes(bulanKey);
  });
  return match ? { tgl: match.tgl || '', no: match.noKuitansi || '' } : null;
}

function printKartuSppA5(studentId) {
  const st = sppState.students.find(x => x.id === studentId);
  if (!st) return;
  const { sppPokok, biayaMengaji } = getStudentMonthlyRates(st);
  const kls = normalizeKelasTingkat(st.kelas);
  const isKls12Tunggakan = kls === 'XII' && biayaMengaji === 0;
  const tarifNgajiKartu = biayaMengaji > 0 ? biayaMengaji : 70000;
  const sisaP = getSisaPiutangSpmb(st);
  const tglCetak = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  let ttdKepsek = '';
  try { ttdKepsek = localStorage.getItem('smkm_global_ttd_kepsek') || ''; } catch (_) {}

  // Injeksi aturan cetak tepat ukuran kertas A5 Portrait
  let styleEl = document.getElementById('dynamicSppPrintPageStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamicSppPrintPageStyle';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = '@media print { @page { size: A5 portrait; margin: 7mm; } }';

  // Selalu jadikan 1 Kartu Gabungan: SPP + Mengaji (TPQ)
  const rowsHtml = BULAN_LIST.map((b, idx) => {
    const ms = getStudentMonthStatus(st, b.key);
    const rSpp = getMonthReceiptInfo(st, b.key, 'spp');
    const rNgaji = getMonthReceiptInfo(st, b.key, 'mengaji');
    const sppCell = ms.sppPokok === 0
      ? '<span style="color:#1d4ed8;font-weight:700;">BEBAS</span>'
      : (ms.sppLunas
          ? `<span style="color:#047857;font-weight:800;">✓ LUNAS</span>${rSpp ? `<div style="font-size:8px;color:#475569;">${rSpp.tgl} (${rSpp.no})</div>` : ''}`
          : '<span style="color:#94a3b8;">Belum</span>');
    const paidNgajiVal = Number((st.mengajiPaid && st.mengajiPaid[b.key]) || 0);
    const ngajiSudah = (biayaMengaji > 0 && ms.ngajiLunas) || (isKls12Tunggakan && paidNgajiVal > 0);
    const ngajiCell = ngajiSudah
      ? `<span style="color:#0369a1;font-weight:800;">✓ LUNAS</span>${rNgaji ? `<div style="font-size:8px;color:#475569;">${rNgaji.tgl}</div>` : ''}`
      : (isKls12Tunggakan ? '<span style="color:#cbd5e1;">-</span>' : '<span style="color:#94a3b8;">Belum</span>');
    return `
      <tr>
        <td style="border:1px solid #94a3b8;padding:4px 5px;text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #94a3b8;padding:4px 6px;font-weight:700;">${b.label}</td>
        <td style="border:1px solid #94a3b8;padding:4px 6px;text-align:center;">${sppCell}</td>
        <td style="border:1px solid #94a3b8;padding:4px 6px;text-align:center;">${ngajiCell}</td>
        <td style="border:1px solid #94a3b8;padding:4px 6px;text-align:center;"></td>
      </tr>`;
  }).join('');

  const area = document.getElementById('printReceiptArea');
  area.innerHTML = `
    <div style="width:100%;max-width:136mm;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a;border:2px solid #0f172a;border-radius:8px;padding:10px 12px;box-sizing:border-box;">
      <div style="display:flex;align-items:center;gap:10px;border-bottom:2.5px double #0f172a;padding-bottom:7px;margin-bottom:8px;">
        <img src="../kesiswaan-app/logo-smk.png" style="width:42px;height:42px;object-fit:contain;" onerror="this.style.display='none'">
        <div style="flex:1;text-align:center;">
          <div style="font-size:12.5px;font-weight:900;letter-spacing:0.3px;">SMK MUHAMMADIYAH DENPASAR</div>
          <div style="font-size:8.5px;color:#475569;">NPSN: 69987343 &bull; Jl. Batanta No. 80, Denpasar, Bali</div>
          <div style="font-size:11px;font-weight:900;margin-top:3px;color:#0f172a;">KARTU PEMBAYARAN SPP &amp; MENGAJI (TPQ)</div>
          <div style="font-size:9px;font-weight:700;color:#334155;">Tahun Ajaran ${sppState.tahunAjaran}</div>
        </div>
      </div>

      <table style="width:100%;font-size:10px;margin-bottom:8px;line-height:1.45;">
        <tr>
          <td style="width:22%;font-weight:700;">Nama Siswa</td><td style="width:43%;">: <strong>${st.nama}</strong></td>
          <td style="width:16%;font-weight:700;">Kelas</td><td>: <strong>${st.kelas} ${st.prodi}</strong></td>
        </tr>
        <tr>
          <td style="font-weight:700;">NIS / NISN</td><td>: ${st.nisn || '-'}</td>
          <td style="font-weight:700;">SPP/Bln</td><td>: <strong>${fmtRp(sppPokok)}</strong></td>
        </tr>
        <tr>
          <td style="font-weight:700;">Kategori</td><td>: ${formatTarifSubLabel(st)}</td>
          <td style="font-weight:700;">Mengaji</td><td>: <strong>${isKls12Tunggakan ? 'Tunggakan XI (70rb)' : fmtRp(tarifNgajiKartu) + '/bln'}</strong></td>
        </tr>
        ${sisaP > 0 ? `<tr><td style="font-weight:700;">Sisa Piutang</td><td colspan="3">: <strong style="color:#b91c1c;">${fmtRp(sisaP)}</strong></td></tr>` : ''}
      </table>

      <table style="width:100%;border-collapse:collapse;font-size:9.5px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="border:1px solid #64748b;padding:4px;width:24px;text-align:center;">No</th>
            <th style="border:1px solid #64748b;padding:4px 6px;text-align:left;width:68px;">Bulan</th>
            <th style="border:1px solid #64748b;padding:4px;text-align:center;">SPP (${fmtRp(sppPokok)})</th>
            <th style="border:1px solid #64748b;padding:4px;text-align:center;">${isKls12Tunggakan ? 'Mengaji (Tunggakan XI)' : 'Mengaji (' + fmtRp(tarifNgajiKartu) + ')'}</th>
            <th style="border:1px solid #64748b;padding:4px;text-align:center;width:58px;">Paraf</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div style="margin-top:7px;padding:5px 7px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;font-size:8.5px;color:#334155;">
        <strong>Rekening Resmi Sekolah:</strong> Bank Muamalat No. Rek <strong>7510035364</strong> a.n. <em>SMK Muhammadiyah Penerimaan SPP</em>. Harap membawa kartu ini setiap kali melakukan pembayaran di Kasir Sekolah.
      </div>

      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:10px;font-size:9.5px;text-align:center;">
        <div style="width:46%;">
          Mengetahui,<br>Kepala Sekolah
          <div style="height:34px;display:flex;align-items:center;justify-content:center;">
            ${ttdKepsek ? `<img src="${ttdKepsek}" style="max-height:32px;object-fit:contain;">` : ''}
          </div>
          <strong>Edy Suprayitno, S.Pd</strong>
        </div>
        <div style="width:46%;">
          Denpasar, ${tglCetak}<br>Bendahara Sekolah
          <div style="height:34px;"></div>
          <strong>(_______________________)</strong>
        </div>
      </div>
    </div>
  `;
  area.classList.remove('hidden');
  setTimeout(() => {
    window.print();
    area.classList.add('hidden');
    styleEl.textContent = '';
  }, 180);
}

function kirimLaporanSppOrtu(studentId) {
  const st = sppState.students.find(x => x.id === studentId);
  if (!st) return;
  let phone = String(st.telp || '').replace(/[^0-9]/g, '');
  if (!phone) {
    const inputHp = prompt(`Nomor WhatsApp Orang Tua untuk ${st.nama} belum diisi.\nMasukkan nomor HP/WA orang tua (contoh: 081234567890):`, '');
    if (!inputHp) return;
    st.telp = inputHp.trim();
    saveSppState();
    phone = st.telp.replace(/[^0-9]/g, '');
  }
  if (phone.startsWith('0')) phone = '62' + phone.slice(1);

  const { sppPokok, biayaMengaji } = getStudentMonthlyRates(st);
  const sppLunasList = [], sppBelumList = [];
  const ngajiLunasList = [], ngajiBelumList = [];
  let totalBelumSpp = 0, totalBelumNgaji = 0;

  BULAN_LIST.forEach(b => {
    const ms = getStudentMonthStatus(st, b.key);
    if (ms.sppLunas) sppLunasList.push(b.label);
    else { sppBelumList.push(b.label); totalBelumSpp += Math.max(0, ms.sppPokok - ms.paidSpp); }
    if (biayaMengaji > 0) {
      if (ms.ngajiLunas) ngajiLunasList.push(b.label);
      else { ngajiBelumList.push(b.label); totalBelumNgaji += Math.max(0, ms.biayaMengaji - ms.paidNgaji); }
    }
  });

  const sisaP = getSisaPiutangSpmb(st);
  const awalP = Number(st.piutangSpmbAwal) || 0;
  const bayarP = Number(st.piutangSpmbDibayar) || 0;

  let msg = `*LAPORAN KARTU PEMBAYARAN ${biayaMengaji > 0 ? 'SPP & MENGAJI' : 'SPP'}*\n` +
    `*SMK MUHAMMADIYAH DENPASAR (TA ${sppState.tahunAjaran})*\n\n` +
    `Assalamu'alaikum Wr. Wb.\n` +
    `Yth. Orang Tua/Wali dari:\n` +
    `Nama: *${st.nama}*\n` +
    `Kelas/Prodi: *${st.kelas} ${st.prodi}*\n` +
    `Tarif SPP: *${fmtRp(sppPokok)}/bln*` + (biayaMengaji > 0 ? ` | Mengaji: *${fmtRp(biayaMengaji)}/bln*` : '') + `\n\n` +
    `📌 *STATUS SPP (12 Bulan):*\n` +
    `✅ Sudah Lunas (${sppLunasList.length} bln): ${sppLunasList.length ? sppLunasList.join(', ') : 'Belum ada'}\n` +
    `⏳ Belum Lunas (${sppBelumList.length} bln): ${sppBelumList.length ? sppBelumList.join(', ') : 'LUNAS SEMUA'}\n`;

  if (biayaMengaji > 0) {
    msg += `\n📖 *STATUS MENGAJI / TPQ (Rp 70.000/bln):*\n` +
      `✅ Sudah Lunas (${ngajiLunasList.length} bln): ${ngajiLunasList.length ? ngajiLunasList.join(', ') : 'Belum ada'}\n` +
      `⏳ Belum Lunas (${ngajiBelumList.length} bln): ${ngajiBelumList.length ? ngajiBelumList.join(', ') : 'LUNAS SEMUA'}\n`;
  }

  if (awalP > 0 || sisaP > 0) {
    msg += `\n🧾 *RIWAYAT PIUTANG SPMB:*\n` +
      `• Piutang Awal: ${fmtRp(awalP)}\n` +
      `• Sudah Dicicil: ${fmtRp(bayarP)}\n` +
      `• Sisa Piutang: *${sisaP > 0 ? fmtRp(sisaP) : 'LUNAS'}*\n`;
  }

  msg += `\n🏦 *Transfer Resmi Sekolah:*\n` +
    `Bank Muamalat No. Rek *7510035364*\n` +
    `a.n. _SMK Muhammadiyah Penerimaan SPP_\n\n` +
    `Terima kasih atas perhatian & kerja sama Bapak/Ibu.\nWassalamu'alaikum Wr. Wb.`;

  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// =========================================================================
// KASIR GABUNGAN SPP + CICILAN PIUTANG SPMB
// =========================================================================
function openBayarSppModal(preselectedId) {
  if (sppState.students.length === 0) {
    alert('Belum ada data siswa. Silakan klik "Tarik Data SPMB" atau "Tambah Siswa" terlebih dahulu.');
    return;
  }
  const sel = document.getElementById('paySelectSiswa');
  sel.innerHTML = sppState.students.map(st => `<option value="${st.id}">${st.nama} (${st.kelas} ${st.prodi})</option>`).join('');
  if (preselectedId) sel.value = preselectedId;
  document.getElementById('payPiutangNominal').value = 0;
  document.getElementById('payCatatan').value = '';
  onPaySiswaChange();
  openModal('modalBayarSpp');
}

function onPaySiswaChange() {
  const id = document.getElementById('paySelectSiswa').value;
  const st = sppState.students.find(x => x.id === id);
  if (!st) return;
  const { sppPokok, biayaMengaji } = getStudentMonthlyRates(st);
  const klsInfo = normalizeKelasTingkat(st.kelas);
  const tarifNgajiInfo = biayaMengaji > 0 ? biayaMengaji : 70000;
  const sisaP = getSisaPiutangSpmb(st);
  document.getElementById('payInfoTarif').textContent = fmtRp(sppPokok);
  const elNgajiInfo = document.getElementById('payInfoMengaji');
  if (elNgajiInfo) elNgajiInfo.textContent = klsInfo === 'XII' ? `${fmtRp(tarifNgajiInfo)} (Tunggakan XI)` : fmtRp(tarifNgajiInfo);
  document.getElementById('payInfoPiutang').textContent = fmtRp(sisaP);
  document.getElementById('payInfoDeposit').textContent = fmtRp(st.depositAwal || 0);

  const inpP = document.getElementById('payPiutangNominal');
  inpP.max = sisaP;
  inpP.disabled = sisaP <= 0;
  if (sisaP <= 0) inpP.value = 0;

  const grid = document.getElementById('payBulanGrid');
  grid.innerHTML = BULAN_LIST.map(b => {
    const ms = getStudentMonthStatus(st, b.key);
    const lunas = ms.sppLunas;
    return `
      <label class="flex items-center gap-2 p-2 rounded-xl border ${lunas ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-75 cursor-not-allowed' : 'bg-white border-slate-200 hover:border-emerald-400 cursor-pointer'}">
        <input type="checkbox" value="${b.key}" ${lunas ? 'disabled checked' : 'onchange="recalcPayTotal()"'} class="pay-bulan-chk rounded text-emerald-600">
        <span class="font-bold text-[11px]">${b.label}</span>
        ${lunas ? '<span class="ml-auto text-[9px] font-black">LUNAS</span>' : ''}
      </label>
    `;
  }).join('');

  const ngajiSec = document.getElementById('payMengajiSection');
  const ngajiGrid = document.getElementById('payMengajiGrid');
  const ngajiLbl = document.getElementById('payMengajiTarifLbl');
  const kls = normalizeKelasTingkat(st.kelas);
  const tarifNgajiBayar = biayaMengaji > 0 ? biayaMengaji : 70000;
  const isKls12 = kls === 'XII';
  if (ngajiSec && ngajiGrid) {
    // Kelas X (Baru/Lama), Kelas XI, dan Kelas XII (utk tunggakan mengaji dari Kelas XI) semua punya centang bulan Mengaji
    ngajiSec.classList.remove('hidden');
    if (ngajiLbl) ngajiLbl.textContent = isKls12 ? `${fmtRp(tarifNgajiBayar)} — Tunggakan Kelas XI` : fmtRp(tarifNgajiBayar);
    ngajiGrid.innerHTML = BULAN_LIST.map(b => {
      const ms = getStudentMonthStatus(st, b.key);
      const lunas = ms.paidNgaji >= tarifNgajiBayar;
      return `
        <label class="flex items-center gap-2 p-2 rounded-xl border ${lunas ? 'bg-sky-50 border-sky-200 text-sky-700 opacity-75 cursor-not-allowed' : 'bg-white border-sky-200 hover:border-sky-400 cursor-pointer'}">
          <input type="checkbox" value="${b.key}" ${lunas ? 'disabled checked' : 'onchange="recalcPayTotal()"'} class="pay-mengaji-chk rounded text-sky-600">
          <span class="font-bold text-[11px]">${b.label}</span>
          ${lunas ? '<span class="ml-auto text-[9px] font-black">LUNAS</span>' : ''}
        </label>
      `;
    }).join('');
  }
  recalcPayTotal();
}

function syncMengajiCheckboxesToSpp() {
  const sppChecked = new Set(Array.from(document.querySelectorAll('.pay-bulan-chk:not(:disabled):checked')).map(el => el.value));
  document.querySelectorAll('.pay-mengaji-chk:not(:disabled)').forEach(el => {
    el.checked = sppChecked.has(el.value);
  });
  recalcPayTotal();
}

function recalcPayTotal() {
  const id = document.getElementById('paySelectSiswa').value;
  const st = sppState.students.find(x => x.id === id);
  if (!st) return;
  const { sppPokok, biayaMengaji } = getStudentMonthlyRates(st);
  const tarifNgajiBayar = biayaMengaji > 0 ? biayaMengaji : 70000;
  const checkedSpp = Array.from(document.querySelectorAll('.pay-bulan-chk:not(:disabled):checked'));
  const checkedNgaji = Array.from(document.querySelectorAll('.pay-mengaji-chk:not(:disabled):checked'));
  const nomSpp = checkedSpp.length * sppPokok;
  const nomMengaji = checkedNgaji.length * tarifNgajiBayar;
  const nomPiutang = Math.max(0, Number(document.getElementById('payPiutangNominal').value) || 0);
  document.getElementById('payGrandTotal').textContent = fmtRp(nomSpp + nomMengaji + nomPiutang);
}

function submitBayarSpp(e) {
  e.preventDefault();
  const id = document.getElementById('paySelectSiswa').value;
  const st = sppState.students.find(x => x.id === id);
  if (!st) return;

  const { sppPokok, biayaMengaji } = getStudentMonthlyRates(st);
  const kls = normalizeKelasTingkat(st.kelas);
  const tarifNgajiBayar = biayaMengaji > 0 ? biayaMengaji : 70000;
  const checkedSpp = Array.from(document.querySelectorAll('.pay-bulan-chk:not(:disabled):checked')).map(el => el.value);
  const checkedNgaji = Array.from(document.querySelectorAll('.pay-mengaji-chk:not(:disabled):checked')).map(el => el.value);
  const nomSpp = checkedSpp.length * sppPokok;
  const nomMengaji = checkedNgaji.length * tarifNgajiBayar;
  const sisaP = getSisaPiutangSpmb(st);
  const nomPiutang = Math.min(sisaP, Math.max(0, Number(document.getElementById('payPiutangNominal').value) || 0));
  const total = nomSpp + nomMengaji + nomPiutang;

  if (total <= 0) {
    alert('Pilih minimal 1 bulan SPP, 1 bulan Mengaji, atau isi nominal cicilan piutang SPMB.');
    return;
  }

  if (!st.sppPaid) st.sppPaid = {};
  if (!st.mengajiPaid) st.mengajiPaid = {};
  checkedSpp.forEach(bk => { st.sppPaid[bk] = sppPokok; });
  checkedNgaji.forEach(bk => { st.mengajiPaid[bk] = tarifNgajiBayar; });
  st.piutangSpmbDibayar = (Number(st.piutangSpmbDibayar) || 0) + nomPiutang;

  const sppNames = checkedSpp.map(bk => (BULAN_LIST.find(b => b.key === bk) || {}).label || bk);
  const ngajiNames = checkedNgaji.map(bk => (BULAN_LIST.find(b => b.key === bk) || {}).label || bk);
  const parts = [];
  if (sppNames.length > 0) parts.push(`SPP (${sppNames.join(', ')})`);
  if (ngajiNames.length > 0) parts.push(kls === 'XII' ? `Tunggakan Mengaji XI (${ngajiNames.join(', ')})` : `Mengaji (${ngajiNames.join(', ')})`);
  if (nomPiutang > 0) parts.push(`Cicilan Piutang SPMB`);

  const noK = `SPP-${String(sppState.kuitansi.length + 1).padStart(4, '0')}`;
  const tgl = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  if (nomPiutang > 0) {
    pushPiutangHistory(st, {
      tgl,
      tipe: 'bayar',
      noRef: noK,
      metode: document.getElementById('payMetode').value,
      nominal: nomPiutang,
      keterangan: document.getElementById('payCatatan').value.trim() || 'Cicilan / Pelunasan Piutang SPMB'
    });
  }
  const kObj = {
    noKuitansi: noK,
    tgl,
    tglIso: new Date().toISOString().slice(0, 10),
    studentId: st.id,
    nama: st.nama,
    kelas: st.kelas,
    prodi: st.prodi,
    metode: document.getElementById('payMetode').value,
    bulanKeys: checkedSpp,
    mengajiKeys: checkedNgaji,
    nominalSpp: nomSpp,
    nominalMengaji: nomMengaji,
    nominalPiutang: nomPiutang,
    total,
    rincian: parts.join(' + '),
    catatan: document.getElementById('payCatatan').value.trim(),
    sisaPiutangSesudah: getSisaPiutangSpmb(st)
  };
  sppState.kuitansi.unshift(kObj);
  saveSppState();
  closeModal('modalBayarSpp');
  renderAll();
  printKuitansiByNo(noK);
}

function deleteKuitansi(noK) {
  const k = sppState.kuitansi.find(x => x.noKuitansi === noK);
  if (!k || !confirm(`Hapus kuitansi ${noK} (${k.nama} - ${fmtRp(k.total)})? Status bulan SPP, Mengaji & piutang siswa akan dikembalikan.`)) return;
  const st = sppState.students.find(x => x.id === k.studentId);
  if (st) {
    if (st.sppPaid) (k.bulanKeys || []).forEach(bk => { st.sppPaid[bk] = 0; });
    if (st.mengajiPaid) (k.mengajiKeys || []).forEach(bk => { st.mengajiPaid[bk] = 0; });
    st.piutangSpmbDibayar = Math.max(0, (Number(st.piutangSpmbDibayar) || 0) - (Number(k.nominalPiutang) || 0));
    if (Number(k.nominalPiutang) > 0) {
      pushPiutangHistory(st, { tipe: 'batal', noRef: noK, nominal: Number(k.nominalPiutang), keterangan: `Pembatalan kuitansi ${noK}` });
    }
  }
  sppState.kuitansi = sppState.kuitansi.filter(x => x.noKuitansi !== noK);
  saveSppState();
  renderAll();
}

function printKuitansiByNo(noK) {
  const k = sppState.kuitansi.find(x => x.noKuitansi === noK);
  if (!k) return;
  const area = document.getElementById('printReceiptArea');
  area.innerHTML = `
    <div style="max-width:680px;margin:0 auto;border:1.5px solid #0f172a;padding:20px;border-radius:12px;">
      <div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:12px;">
        <div>
          <div style="font-weight:900;font-size:15px;">SMK MUHAMMADIYAH DENPASAR</div>
          <div style="font-size:11px;color:#475569;">Jl. Batanta No. 80, Denpasar &bull; Bukti Pembayaran SPP &amp; Administrasi Sekolah</div>
        </div>
        <div style="text-align:right;font-size:11px;">
          <div style="font-weight:800;font-family:monospace;">No: ${k.noKuitansi}</div>
          <div>Tgl: ${k.tgl}</div>
        </div>
      </div>
      <div style="font-size:12px;margin-bottom:12px;line-height:1.6;">
        <div><strong>Nama Siswa:</strong> ${k.nama} (${k.kelas} ${k.prodi})</div>
        <div><strong>Metode Bayar:</strong> ${k.metode}</div>
        <div><strong>Rincian:</strong> ${k.rincian}${k.catatan ? ' — ' + k.catatan : ''}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px;">
        <thead><tr style="background:#f1f5f9;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;"><th style="padding:6px;text-align:left;">Komponen</th><th style="padding:6px;text-align:right;">Nominal</th></tr></thead>
        <tbody>
          ${k.nominalSpp > 0 ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:6px;">Pembayaran SPP Bulanan</td><td style="padding:6px;text-align:right;font-family:monospace;font-weight:700;">${fmtRp(k.nominalSpp)}</td></tr>` : ''}
          ${(Number(k.nominalMengaji) || 0) > 0 ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:6px;">Pembayaran Mengaji / TPQ Bulanan</td><td style="padding:6px;text-align:right;font-family:monospace;font-weight:700;">${fmtRp(k.nominalMengaji)}</td></tr>` : ''}
          ${k.nominalPiutang > 0 ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:6px;">Pelunasan / Cicilan Piutang SPMB</td><td style="padding:6px;text-align:right;font-family:monospace;font-weight:700;">${fmtRp(k.nominalPiutang)}</td></tr>` : ''}
          <tr style="background:#f8fafc;font-weight:900;"><td style="padding:8px;">TOTAL DITERIMA</td><td style="padding:8px;text-align:right;font-family:monospace;font-size:14px;">${fmtRp(k.total)}</td></tr>
        </tbody>
      </table>
      <div style="display:flex;justify-content:space-between;font-size:11px;margin-top:20px;">
        <div>Sisa Piutang SPMB: <strong>${fmtRp(k.sisaPiutangSesudah || 0)}</strong></div>
        <div style="text-align:center;">Denpasar, ${k.tgl}<br><strong>Bendahara Sekolah</strong><br><br><br>(_______________________)</div>
      </div>
    </div>
  `;
  area.classList.remove('hidden');
  setTimeout(() => {
    window.print();
    area.classList.add('hidden');
  }, 150);
}

// =========================================================================
// RIWAYAT / HISTORY TOTAL SISA PIUTANG (GLOBAL & PER SISWA)
// =========================================================================
function buildStudentPiutangTimeline(st) {
  const events = [];
  const rawHist = Array.isArray(st.piutangHistory) ? st.piutangHistory : [];
  const hasAwal = rawHist.some(h => h.tipe === 'awal');
  if (!hasAwal && Number(st.piutangSpmbAwal || 0) > 0) {
    events.push({
      tgl: '-',
      tipe: 'awal',
      noRef: 'SALDO-AWAL',
      metode: '-',
      nominal: Number(st.piutangSpmbAwal) || 0,
      keterangan: 'Saldo Awal Piutang SPMB / Tunggakan Sebelumnya'
    });
  }
  rawHist.forEach(h => events.push({ ...h }));

  // Pastikan kuitansi piutang lama (sebelum fitur history ditambahkan) tetap tampil di timeline
  const loggedRefs = new Set(events.map(e => e.noRef));
  sppState.kuitansi
    .filter(k => (k.studentId === st.id || (k.nama || '').trim().toLowerCase() === (st.nama || '').trim().toLowerCase()) && Number(k.nominalPiutang) > 0)
    .slice()
    .reverse()
    .forEach(k => {
      if (!loggedRefs.has(k.noKuitansi)) {
        events.push({
          tgl: k.tgl || '-',
          tipe: 'bayar',
          noRef: k.noKuitansi,
          metode: k.metode || '-',
          nominal: Number(k.nominalPiutang) || 0,
          keterangan: k.catatan || 'Pembayaran / Cicilan Piutang SPMB'
        });
      }
    });

  let running = 0;
  return events.map(ev => {
    if (ev.tipe === 'awal' || ev.tipe === 'tambah' || ev.tipe === 'batal') running += Number(ev.nominal) || 0;
    else if (ev.tipe === 'bayar') running = Math.max(0, running - (Number(ev.nominal) || 0));
    else if (ev.tipe === 'koreksi') running = Number(ev.nominal) || 0;
    return { ...ev, saldoBerjalan: running };
  });
}

function openModalRiwayatPiutang(studentId = null) {
  let ov = document.getElementById('modalRiwayatPiutangSpp');
  if (ov) ov.remove();
  ov = document.createElement('div');
  ov.id = 'modalRiwayatPiutangSpp';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;padding:16px;';
  ov.onclick = (e) => { if (e.target === ov) ov.remove(); };

  const targetSt = studentId ? sppState.students.find(x => x.id === studentId) : null;
  let bodyHtml = '';

  if (targetSt) {
    const timeline = buildStudentPiutangTimeline(targetSt);
    const awal = Number(targetSt.piutangSpmbAwal) || 0;
    const dibayar = Number(targetSt.piutangSpmbDibayar) || 0;
    const sisa = getSisaPiutangSpmb(targetSt);
    bodyHtml = `
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <div class="text-sm font-black text-slate-900">${targetSt.nama} <span class="text-indigo-700">(${targetSt.kelas} ${targetSt.prodi})</span></div>
          <div class="text-[11px] text-slate-500">${formatTarifSubLabel(targetSt)} • Tarif SPP: <strong>${fmtRp(targetSt.sppTarif)}/bln</strong></div>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="openModalRiwayatPiutang(null)" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">&larr; Semua Siswa</button>
          ${sisa > 0 ? `<button type="button" onclick="document.getElementById('modalRiwayatPiutangSpp').remove();openBayarSppModal('${targetSt.id}');" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Bayar Cicilan</button>` : ''}
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200"><div class="text-[10px] font-bold uppercase text-slate-500">Piutang Awal</div><div class="text-base font-black font-mono-num text-slate-900">${fmtRp(awal)}</div></div>
        <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-[10px] font-bold uppercase text-emerald-700">Sudah Dibayar</div><div class="text-base font-black font-mono-num text-emerald-800">${fmtRp(dibayar)}</div></div>
        <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200"><div class="text-[10px] font-bold uppercase text-rose-700">Sisa Piutang Saat Ini</div><div class="text-base font-black font-mono-num text-rose-800">${fmtRp(sisa)}</div></div>
      </div>
      <div class="rounded-2xl border border-slate-200 overflow-hidden">
        <table class="w-full text-xs text-left border-collapse">
          <thead><tr class="bg-slate-50 text-slate-600 border-b border-slate-200 text-[10px] uppercase"><th class="py-2 px-3">Tanggal</th><th class="py-2 px-3">No. Ref / Kuitansi</th><th class="py-2 px-3">Keterangan &amp; Metode</th><th class="py-2 px-3 text-right">Mutasi</th><th class="py-2 px-3 text-right">Sisa Berjalan</th></tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${timeline.length ? timeline.map(ev => `
              <tr>
                <td class="py-2 px-3 font-mono text-slate-500">${ev.tgl}</td>
                <td class="py-2 px-3 font-mono font-bold text-indigo-700">${ev.noRef}</td>
                <td class="py-2 px-3"><div class="font-semibold text-slate-800">${ev.keterangan}</div>${ev.metode && ev.metode !== '-' ? `<div class="text-[10px] text-slate-400">${ev.metode}</div>` : ''}</td>
                <td class="py-2 px-3 text-right font-mono-num font-bold ${ev.tipe === 'bayar' ? 'text-emerald-700' : 'text-rose-700'}">${ev.tipe === 'bayar' ? '- ' : '+ '}${fmtRp(ev.nominal)}</td>
                <td class="py-2 px-3 text-right font-mono-num font-black text-slate-900">${fmtRp(ev.saldoBerjalan)}</td>
              </tr>
            `).join('') : '<tr><td colspan="5" class="py-6 text-center text-slate-400">Tidak ada riwayat piutang untuk siswa ini.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  } else {
    const withPiutang = sppState.students.filter(st => (Number(st.piutangSpmbAwal) || 0) > 0 || (Number(st.piutangSpmbDibayar) || 0) > 0);
    const totAwal = withPiutang.reduce((a, s) => a + (Number(s.piutangSpmbAwal) || 0), 0);
    const totBayar = withPiutang.reduce((a, s) => a + (Number(s.piutangSpmbDibayar) || 0), 0);
    const totSisa = withPiutang.reduce((a, s) => a + getSisaPiutangSpmb(s), 0);

    bodyHtml = `
      <div class="grid grid-cols-3 gap-3">
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200"><div class="text-[10px] font-bold uppercase text-slate-500">Total Piutang Awal</div><div class="text-lg font-black font-mono-num text-slate-900">${fmtRp(totAwal)}</div></div>
        <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-[10px] font-bold uppercase text-emerald-700">Total Sudah Dicicil</div><div class="text-lg font-black font-mono-num text-emerald-800">${fmtRp(totBayar)}</div></div>
        <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200"><div class="text-[10px] font-bold uppercase text-rose-700">Total Sisa Piutang</div><div class="text-lg font-black font-mono-num text-rose-800">${fmtRp(totSisa)}</div></div>
      </div>
      <div class="rounded-2xl border border-slate-200 overflow-hidden">
        <table class="w-full text-xs text-left border-collapse">
          <thead><tr class="bg-slate-50 text-slate-600 border-b border-slate-200 text-[10px] uppercase"><th class="py-2 px-3">Siswa</th><th class="py-2 px-3 text-right">Piutang Awal</th><th class="py-2 px-3 text-right">Terbayar</th><th class="py-2 px-3 text-right">Sisa Piutang</th><th class="py-2 px-3 text-center">History</th></tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${withPiutang.length ? withPiutang.map(st => `
              <tr class="hover:bg-slate-50">
                <td class="py-2 px-3"><div class="font-bold text-slate-900">${st.nama}</div><div class="text-[10px] text-slate-400">${st.kelas} ${st.prodi}</div></td>
                <td class="py-2 px-3 text-right font-mono-num">${fmtRp(st.piutangSpmbAwal)}</td>
                <td class="py-2 px-3 text-right font-mono-num text-emerald-700 font-bold">${fmtRp(st.piutangSpmbDibayar)}</td>
                <td class="py-2 px-3 text-right font-mono-num font-black ${getSisaPiutangSpmb(st) > 0 ? 'text-rose-700' : 'text-emerald-600'}">${getSisaPiutangSpmb(st) > 0 ? fmtRp(getSisaPiutangSpmb(st)) : 'LUNAS'}</td>
                <td class="py-2 px-3 text-center"><button type="button" onclick="openModalRiwayatPiutang('${st.id}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px]">Lihat Detail &rarr;</button></td>
              </tr>
            `).join('') : '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada siswa yang tercatat memiliki saldo piutang.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  ov.innerHTML = `
    <div style="background:#fff;border-radius:24px;width:100%;max-width:860px;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.45);border:1px solid #cbd5e1;">
      <div style="padding:16px 22px;background:linear-gradient(90deg,#0f172a,#881337);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <h3 style="margin:0;font-size:15px;font-weight:900;">📜 History &amp; Mutasi Sisa Piutang Siswa</h3>
          <p style="margin:2px 0 0 0;font-size:11px;color:#fecdd3;">Rekam jejak piutang awal, cicilan pelunasan, dan sisa berjalan per siswa.</p>
        </div>
        <button type="button" onclick="document.getElementById('modalRiwayatPiutangSpp').remove()" style="padding:6px 11px;border-radius:10px;background:rgba(255,255,255,0.16);color:#fff;border:none;font-size:14px;font-weight:900;cursor:pointer;">✕</button>
      </div>
      <div style="padding:18px 22px;overflow-y:auto;flex:1;font-size:12px;" class="space-y-4">${bodyHtml}</div>
    </div>
  `;
  document.body.appendChild(ov);
}

// =========================================================================
// TAMBAH / EDIT SISWA, KENAIKAN KELAS, BACKUP & EXCEL
// =========================================================================
function autoCalcAddStudentTarif() {
  const ang = document.getElementById('addAngkatan')?.value || 'baru';
  const kat = document.getElementById('addKategori')?.value || 'reguler';
  const kls = document.getElementById('addKelas')?.value || 'X';
  const r = computeSppTarifByRule(ang, kls, kat);
  const elPokok = document.getElementById('addSppPokok');
  const elNgaji = document.getElementById('addMengaji');
  const elTot = document.getElementById('addTarif');
  if (elPokok) elPokok.value = r.sppPokok;
  if (elNgaji) elNgaji.value = r.biayaMengaji;
  if (elTot) elTot.value = r.totalTarif;
}

function syncAddTotalTarif() {
  const p = Number(document.getElementById('addSppPokok')?.value) || 0;
  const m = Number(document.getElementById('addMengaji')?.value) || 0;
  const elTot = document.getElementById('addTarif');
  if (elTot) elTot.value = p + m;
}

function openAddStudentModal() {
  document.getElementById('addEditId').value = '';
  document.getElementById('addNama').value = '';
  document.getElementById('addTelp').value = '';
  document.getElementById('addAngkatan').value = 'baru';
  document.getElementById('addKategori').value = 'reguler';
  document.getElementById('addKelas').value = 'X';
  document.getElementById('addProdi').value = 'DKV';
  document.getElementById('addPiutang').value = 0;
  const btn = document.getElementById('btnSubmitAddStudent');
  if (btn) btn.textContent = 'Simpan Siswa';
  autoCalcAddStudentTarif();
  openModal('modalAddStudent');
}

function openEditStudentModal(studentId) {
  const st = sppState.students.find(x => x.id === studentId);
  if (!st) return;
  document.getElementById('addEditId').value = st.id;
  document.getElementById('addNama').value = st.nama || '';
  document.getElementById('addTelp').value = st.telp || '';
  document.getElementById('addAngkatan').value = st.statusAngkatan === 'lama' ? 'lama' : 'baru';
  document.getElementById('addKategori').value = st.kategori || 'reguler';
  document.getElementById('addKelas').value = normalizeKelasTingkat(st.kelas);
  document.getElementById('addProdi').value = st.prodi || 'DKV';
  document.getElementById('addSppPokok').value = st.sppPokok !== undefined ? st.sppPokok : (Number(st.sppTarif) || 0);
  document.getElementById('addMengaji').value = Number(st.biayaMengaji) || 0;
  document.getElementById('addTarif').value = Number(st.sppTarif) || 0;
  document.getElementById('addPiutang').value = getSisaPiutangSpmb(st);
  const btn = document.getElementById('btnSubmitAddStudent');
  if (btn) btn.textContent = 'Simpan Perubahan';
  openModal('modalAddStudent');
}

function submitAddStudent(e) {
  e.preventDefault();
  const editId = document.getElementById('addEditId')?.value || '';
  const nama = document.getElementById('addNama').value.trim();
  const angkatan = document.getElementById('addAngkatan')?.value || 'baru';
  const kategori = document.getElementById('addKategori')?.value || 'reguler';
  const kelas = document.getElementById('addKelas').value;
  const prodi = document.getElementById('addProdi').value;
  const telp = document.getElementById('addTelp').value.trim();
  const sppPokok = Number(document.getElementById('addSppPokok')?.value) || 0;
  const biayaMengaji = Number(document.getElementById('addMengaji')?.value) || 0;
  const sppTarif = Number(document.getElementById('addTarif').value) || (sppPokok + biayaMengaji);
  const piutangInput = Number(document.getElementById('addPiutang').value) || 0;

  if (editId) {
    const st = sppState.students.find(x => x.id === editId);
    if (st) {
      const oldSisa = getSisaPiutangSpmb(st);
      st.nama = nama;
      st.statusAngkatan = angkatan;
      st.kategori = kategori;
      st.kelas = kelas;
      st.prodi = prodi;
      st.telp = telp;
      st.sppPokok = sppPokok;
      st.biayaMengaji = biayaMengaji;
      st.sppTarif = sppTarif;
      if (piutangInput !== oldSisa) {
        st.piutangSpmbAwal = (Number(st.piutangSpmbDibayar) || 0) + piutangInput;
        pushPiutangHistory(st, { tipe: 'koreksi', noRef: 'EDIT-MANUAL', nominal: piutangInput, keterangan: `Penyesuaian saldo sisa piutang (${fmtRp(oldSisa)} → ${fmtRp(piutangInput)})` });
      }
    }
  } else {
    const sppPaid = {};
    BULAN_LIST.forEach(b => { sppPaid[b.key] = 0; });
    const newSt = {
      id: 'SPP-' + Date.now(),
      nama,
      nisn: '',
      kelas,
      prodi,
      telp,
      statusAngkatan: angkatan,
      kategori,
      sppPokok,
      biayaMengaji,
      sppTarif,
      piutangSpmbAwal: piutangInput,
      piutangSpmbDibayar: 0,
      depositAwal: 0,
      sppPaid,
      piutangHistory: []
    };
    if (piutangInput > 0) {
      pushPiutangHistory(newSt, { tipe: 'awal', noRef: 'INPUT-MANUAL', nominal: piutangInput, keterangan: 'Saldo awal piutang input manual' });
    }
    sppState.students.push(newSt);
  }
  saveSppState();
  closeModal('modalAddStudent');
  renderAll();
}

function saveTahunAjaran() {
  const val = document.getElementById('inputTaAktif').value.trim();
  if (!val) return;
  sppState.tahunAjaran = val;
  try { localStorage.setItem('smkm_global_tahun_ajaran', val); } catch (e) {}
  saveSppState();
  renderAll();
  alert('Tahun Ajaran SPP diperbarui ke ' + val + ' dan disinkronkan ke seluruh aplikasi.');
}

window.addEventListener('storage', (e) => {
  if (e.key === 'smkm_global_tahun_ajaran' && e.newValue) {
    sppState.tahunAjaran = e.newValue;
    renderAll();
  }
});

function prosesKenaikanKelas() {
  if (!confirm('Proses kenaikan kelas sekarang?\n- Kelas X -> XI, XI -> XII, XII -> Lulus\n- Sisa SPP tahun ini yang belum lunas akan ditambahkan ke Saldo Piutang agar tetap tercatat.\n- Matriks 12 bulan akan direset untuk tahun ajaran baru.\n\nPastikan Anda sudah mengunduh Backup JSON terlebih dahulu!')) return;
  sppState.students = sppState.students.filter(st => st.kelas !== 'XII').map(st => {
    let tunggakanTahunIni = 0;
    BULAN_LIST.forEach(b => {
      const ms = getStudentMonthStatus(st, b.key);
      if (ms.sppPokok > 0 && ms.paidSpp < ms.sppPokok) tunggakanTahunIni += (ms.sppPokok - ms.paidSpp);
      if (ms.biayaMengaji > 0 && ms.paidNgaji < ms.biayaMengaji) tunggakanTahunIni += (ms.biayaMengaji - ms.paidNgaji);
    });
    const newPaid = {};
    const newMengajiPaid = {};
    BULAN_LIST.forEach(b => { newPaid[b.key] = 0; newMengajiPaid[b.key] = 0; });
    const nextKelas = st.kelas === 'X' ? 'XI' : 'XII';
    const nextRule = computeSppTarifByRule(st.statusAngkatan === 'lama' ? 'lama' : 'baru', nextKelas, st.kategori || 'reguler');
    const nextHist = Array.isArray(st.piutangHistory) ? [...st.piutangHistory] : [];
    if (tunggakanTahunIni > 0) {
      nextHist.push({
        tgl: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        tipe: 'tambah',
        noRef: 'NAIK-KELAS',
        metode: '-',
        nominal: tunggakanTahunIni,
        keterangan: `Carry-over tunggakan SPP/Mengaji kelas ${st.kelas} saat kenaikan kelas ke ${nextKelas}`
      });
    }
    return {
      ...st,
      kelas: nextKelas,
      sppPokok: nextRule.sppPokok,
      biayaMengaji: nextRule.biayaMengaji,
      sppTarif: nextRule.totalTarif,
      piutangSpmbAwal: getSisaPiutangSpmb(st) + tunggakanTahunIni,
      piutangSpmbDibayar: 0,
      sppPaid: newPaid,
      mengajiPaid: newMengajiPaid,
      piutangHistory: nextHist
    };
  });
  saveSppState();
  renderAll();
  alert('Kenaikan kelas berhasil diproses! Sisa tunggakan telah digabungkan ke saldo piutang.');
}

function backupSppJson() {
  const tgl = new Date().toISOString().split('T')[0];
  const blob = new Blob([JSON.stringify(sppState, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `BACKUP_SPP_SMKM_${tgl}.json`;
  a.click();
}

function restoreSppJson(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data || !Array.isArray(data.students)) throw new Error('Format file tidak valid');
      sppState = data;
      saveSppState();
      renderAll();
      alert(`Restore berhasil! ${sppState.students.length} siswa dan ${sppState.kuitansi.length} kuitansi dipulihkan.`);
    } catch (err) {
      alert('Gagal restore file: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function exportSppExcel() {
  if (typeof XLSX === 'undefined') { alert('Library Excel (XLSX) membutuhkan koneksi internet.'); return; }
  const wb = XLSX.utils.book_new();
  const rows = sppState.students.map((st, idx) => [
    idx + 1, st.nama, st.nisn, st.kelas, st.prodi, st.sppTarif, getSisaPiutangSpmb(st),
    ...BULAN_LIST.map(b => Number((st.sppPaid && st.sppPaid[b.key]) || 0))
  ]);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ['No', 'Nama Siswa', 'NISN', 'Kelas', 'Prodi', 'Tarif SPP', 'Sisa Piutang SPMB', ...BULAN_LIST.map(b => b.label)],
    ...rows
  ]), 'Matriks SPP');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ['No Kuitansi', 'Tanggal', 'Siswa', 'Kelas', 'Prodi', 'Metode', 'Rincian', 'SPP', 'Mengaji', 'Piutang SPMB', 'Total'],
    ...sppState.kuitansi.map(k => [k.noKuitansi, k.tgl, k.nama, k.kelas, k.prodi, k.metode, k.rincian, k.nominalSpp, Number(k.nominalMengaji || 0), k.nominalPiutang, k.total])
  ]), 'Riwayat Kuitansi');
  const tgl = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `LAPORAN_SPP_SMKM_${tgl}.xlsx`);
}

// =========================================================================
// NERACA & LAPORAN PENGELUARAN BULANAN BENDAHARA SEKOLAH (TERPISAH DARI SPMB)
// =========================================================================
const NERACA_KATEGORI_KELUAR = [
  'Gaji / Honor Guru & Staf',
  'Listrik, Air & Internet (WiFi)',
  'ATK, Fotokopi & Administrasi TU',
  'Bahan Praktik Lab (DKV / Kuliner / Hotel)',
  'Pemeliharaan & Perbaikan Sarpras',
  'Kegiatan Siswa, PHBI & Rapat',
  'Konsumsi & Transport Operasional',
  'Setoran / Iuran PDM & Majelis Dikdasmen',
  'Pengeluaran Operasional Lainnya'
];

const NERACA_KATEGORI_MASUK = [
  'Serah Terima BAST SPMB',
  'Surplus Bersih BAST ASEC',
  'Dana BOS / Bantuan Pemerintah',
  'Subsidi Yayasan / PDM',
  'Pemasukan Kantin / Koperasi / Unit Produksi',
  'Sumbangan / Infaq Pendidikan',
  'Pemasukan Operasional Lainnya'
];

const NAMA_BULAN_ID = {
  '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
  '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
  '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
};

function parseDateToYm(tglIso, tglStr) {
  if (tglIso && /^\d{4}-\d{2}/.test(String(tglIso))) {
    const parts = String(tglIso).split('-');
    return { y: parts[0], m: parts[1] };
  }
  const s = String(tglStr || '').trim();
  const m1 = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m1) return { y: m1[3], m: m1[2].padStart(2, '0') };
  const m2 = s.match(/^(\d{4})[\/\-](\d{1,2})/);
  if (m2) return { y: m2[1], m: m2[2].padStart(2, '0') };
  const now = new Date();
  return { y: String(now.getFullYear()), m: String(now.getMonth() + 1).padStart(2, '0') };
}

function isTransferMethod(metode) {
  return /transfer|bank|muamalat|qris/i.test(String(metode || ''));
}

function onNeracaTxTipeChange() {
  const checked = document.querySelector('input[name="neracaTxTipe"]:checked');
  const tipe = checked ? checked.value : 'keluar';
  const sel = document.getElementById('neracaTxKategori');
  const btn = document.getElementById('btnSaveNeracaTx');
  const list = tipe === 'masuk' ? NERACA_KATEGORI_MASUK : NERACA_KATEGORI_KELUAR;
  if (sel) sel.innerHTML = list.map(k => `<option value="${k}">${k}</option>`).join('');
  if (btn) {
    btn.textContent = tipe === 'masuk' ? '+ Simpan Pemasukan' : '+ Simpan Pengeluaran';
    btn.className = tipe === 'masuk'
      ? 'w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold shadow-xs transition'
      : 'w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold shadow-xs transition';
  }
}

function getActiveNeracaPeriodKey() {
  const m = document.getElementById('neracaFilterMonth')?.value || 'ALL';
  const y = document.getElementById('neracaFilterYear')?.value || String(new Date().getFullYear());
  return `${y}-${m}`;
}

function saveNeracaSaldoAwal() {
  const key = getActiveNeracaPeriodKey();
  const tunai = Number(document.getElementById('neracaSaldoAwalTunai')?.value || 0);
  const bank = Number(document.getElementById('neracaSaldoAwalBank')?.value || 0);
  if (!sppState.saldoAwalMap) sppState.saldoAwalMap = {};
  sppState.saldoAwalMap[key] = { tunai, bank };
  saveSppState();
  renderNeracaView();
  alert('Saldo Awal Kas periode ini berhasil disimpan!');
}

function saveNeracaManualTx(e) {
  e.preventDefault();
  const checked = document.querySelector('input[name="neracaTxTipe"]:checked');
  const tipe = checked ? checked.value : 'keluar';
  const tglIso = document.getElementById('neracaTxTgl').value || new Date().toISOString().slice(0, 10);
  const kategori = document.getElementById('neracaTxKategori').value || 'Lainnya';
  const kas = document.getElementById('neracaTxKas').value || 'Tunai';
  const keterangan = document.getElementById('neracaTxKet').value.trim();
  const nominal = Number(document.getElementById('neracaTxNominal').value || 0);
  if (!keterangan || nominal <= 0) {
    alert('Uraian dan nominal wajib diisi dengan benar.');
    return;
  }
  if (!Array.isArray(sppState.manualTx)) sppState.manualTx = [];
  sppState.manualTx.unshift({
    id: 'NTX-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    tipe,
    tglIso,
    kategori,
    kas,
    keterangan,
    nominal
  });
  saveSppState();
  document.getElementById('neracaTxKet').value = '';
  document.getElementById('neracaTxNominal').value = '';
  renderNeracaView();
}

function deleteNeracaManualTx(id) {
  if (!confirm('Hapus catatan transaksi operasional ini?')) return;
  sppState.manualTx = (sppState.manualTx || []).filter(x => x.id !== id);
  saveSppState();
  renderNeracaView();
}

async function tarikBastSpmbDanAsec() {
  // Tarik dulu data terbaru dari Supabase Cloud jika online & terhubung
  if (window.SkemsaCloud && typeof window.SkemsaCloud.pullSingleKey === 'function' && window.SkemsaCloud.isConfigured() && navigator.onLine) {
    try {
      await window.SkemsaCloud.pullSingleKey('smkm_kuitansi_list');
      await window.SkemsaCloud.pullSingleKey('smkm_spmb_students_data');
      await window.SkemsaCloud.pullSingleKey('smkm_spmb_pengeluaran');
      await window.SkemsaCloud.pullSingleKey('smkm_spmb_pemasukan_lain');
      await window.SkemsaCloud.pullSingleKey('smkm_asec_2027_registrations_v1');
      await window.SkemsaCloud.pullSingleKey('smkm_asec_2027_keuangan_v1');
    } catch (_) {}
  }

  // 1. HITUNG SALDO BERSIH BAST SPMB (PEMASUKAN SPMB - PENGELUARAN BAST SPMB)
  let spmbInT = 0, spmbInB = 0;
  let spmbOutT = 0, spmbOutB = 0;
  try {
    const kList = JSON.parse(localStorage.getItem('smkm_kuitansi_list') || '[]');
    if (Array.isArray(kList) && kList.length > 0) {
      kList.forEach(k => {
        if (!k || k.isAsec || String(k.noKuitansi || '').startsWith('KWT-ASEC')) return;
        const nom = Number(k.totalMasuk || k.bayar || k.total || k.nominal || 0);
        if (nom <= 0) return;
        if (isTransferMethod(k.metode || k.metodeBayar)) spmbInB += nom;
        else spmbInT += nom;
      });
    } else {
      const sList = JSON.parse(localStorage.getItem('smkm_spmb_students_data') || '[]');
      if (Array.isArray(sList)) {
        sList.forEach(s => {
          const nom = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
          if (nom > 0) spmbInT += nom;
        });
      }
    }
    const pLain = JSON.parse(localStorage.getItem('smkm_spmb_pemasukan_lain') || '[]');
    if (Array.isArray(pLain)) {
      pLain.forEach(x => {
        const nom = Number(x.nominal || x.jumlah || 0);
        if (nom <= 0) return;
        if (isTransferMethod(x.metode || x.kas)) spmbInB += nom; else spmbInT += nom;
      });
    }
    const pKel = JSON.parse(localStorage.getItem('smkm_spmb_pengeluaran') || '[]');
    if (Array.isArray(pKel)) {
      pKel.forEach(x => {
        const nom = Number(x.nominal || x.jumlah || 0);
        if (nom <= 0) return;
        if (isTransferMethod(x.metode || x.kas)) spmbOutB += nom; else spmbOutT += nom;
      });
    }
  } catch (_) {}

  const spmbNetT = Math.max(0, spmbInT - spmbOutT);
  const spmbNetB = Math.max(0, spmbInB - spmbOutB);
  const spmbNetTotal = (spmbInT + spmbInB) - (spmbOutT + spmbOutB);

  // 2. HITUNG SURPLUS BERSIH EVENT ASEC 2027
  let asecInT = 0, asecInB = 0;
  let asecOutT = 0, asecOutB = 0;
  try {
    const aRegs = JSON.parse(localStorage.getItem('smkm_asec_2027_registrations_v1') || '[]');
    if (Array.isArray(aRegs)) {
      aRegs.forEach(r => {
        if (!r || String(r.statusBayar || '').toLowerCase() !== 'lunas') return;
        const nom = Number(r.biaya || r.nominal || 0);
        if (nom <= 0) return;
        if (isTransferMethod(r.metodeBayar || r.metode || 'Transfer')) asecInB += nom; else asecInT += nom;
      });
    }
    const aKeu = JSON.parse(localStorage.getItem('smkm_asec_2027_keuangan_v1') || '[]');
    if (Array.isArray(aKeu)) {
      aKeu.forEach(tx => {
        const nom = Number(tx.nominal || 0);
        if (nom <= 0) return;
        const trf = isTransferMethod(tx.metode || tx.kas);
        if (String(tx.tipe || '').toLowerCase() === 'masuk') {
          if (trf) asecInB += nom; else asecInT += nom;
        } else {
          if (trf) asecOutB += nom; else asecOutT += nom;
        }
      });
    }
  } catch (_) {}

  const asecNetT = Math.max(0, asecInT - asecOutT);
  const asecNetB = Math.max(0, asecInB - asecOutB);
  const asecNetTotal = (asecInT + asecInB) - (asecOutT + asecOutB);

  if (spmbNetTotal <= 0 && asecNetTotal <= 0) {
    alert('Belum ditemukan saldo bersih positif dari BAST SPMB maupun Event ASEC 2027.\n\nPastikan transaksi SPMB / ASEC sudah tersimpan di browser ini atau tersinkron ke Supabase Cloud.');
    return;
  }

  const msg =
    `RINGKASAN SERAH TERIMA BAST KE BENDAHARA SEKOLAH:\n\n` +
    `1. BAST SPMB 2027/2028:\n` +
    `   • Pemasukan SPMB: ${fmtRp(spmbInT + spmbInB)}\n` +
    `   • Pengeluaran BAST SPMB: ${fmtRp(spmbOutT + spmbOutB)}\n` +
    `   • Saldo Bersih SPMB: ${fmtRp(spmbNetTotal)} (Tunai: ${fmtRp(spmbNetT)} | Bank: ${fmtRp(spmbNetB)})\n\n` +
    `2. BAST EVENT ASEC 2027:\n` +
    `   • Pemasukan ASEC: ${fmtRp(asecInT + asecInB)}\n` +
    `   • Pengeluaran ASEC: ${fmtRp(asecOutT + asecOutB)}\n` +
    `   • Surplus Bersih ASEC: ${fmtRp(asecNetTotal)} (Tunai: ${fmtRp(asecNetT)} | Bank: ${fmtRp(asecNetB)})\n\n` +
    `Catat/perbarui otomatis ke Pemasukan Neraca Bendahara (anti-dobel)?`;

  if (!confirm(msg)) return;

  const tglNow = new Date().toISOString().slice(0, 10);
  if (!Array.isArray(sppState.manualTx)) sppState.manualTx = [];

  const upsertBast = (id, kategori, kas, keterangan, nominal) => {
    sppState.manualTx = sppState.manualTx.filter(x => x.id !== id);
    if (nominal > 0) {
      sppState.manualTx.unshift({ id, tipe: 'masuk', tglIso: tglNow, kategori, kas, keterangan, nominal });
    }
  };

  upsertBast('BAST-SPMB-TUNAI', 'Serah Terima BAST SPMB', 'Tunai', `Serah Terima Saldo Bersih BAST SPMB (Netto Tunai — Pengeluaran sudah di BAST SPMB)`, spmbNetT);
  upsertBast('BAST-SPMB-BANK', 'Serah Terima BAST SPMB', 'Transfer', `Serah Terima Saldo Bersih BAST SPMB (Netto Bank Muamalat 7510035364)`, spmbNetB);
  upsertBast('BAST-ASEC-TUNAI', 'Surplus Bersih BAST ASEC', 'Tunai', `Surplus Bersih Event ASEC 2027 (Netto Tunai — Pengeluaran sudah di Neraca ASEC)`, asecNetT);
  upsertBast('BAST-ASEC-BANK', 'Surplus Bersih BAST ASEC', 'Transfer', `Surplus Bersih Event ASEC 2027 (Netto Bank Muamalat 7510035364)`, asecNetB);

  saveSppState();
  renderNeracaView();
  alert('✅ Saldo Bersih BAST SPMB & Surplus ASEC berhasil dicatat otomatis di Neraca Bendahara Sekolah (anti-dobel)!');
}

function computeNeracaData() {
  const fMonth = document.getElementById('neracaFilterMonth')?.value || 'ALL';
  const fYear = document.getElementById('neracaFilterYear')?.value || String(new Date().getFullYear());
  const periodKey = `${fYear}-${fMonth}`;
  const periodLabel = fMonth === 'ALL' ? `Tahun ${fYear} (Kumulatif)` : `${NAMA_BULAN_ID[fMonth] || fMonth} ${fYear}`;

  const saObj = (sppState.saldoAwalMap && sppState.saldoAwalMap[periodKey]) ? sppState.saldoAwalMap[periodKey] : { tunai: 0, bank: 0 };
  const saTunai = Number(saObj.tunai || 0);
  const saBank = Number(saObj.bank || 0);

  const matchPeriod = (tglIso, tglStr) => {
    const ym = parseDateToYm(tglIso, tglStr);
    if (ym.y !== fYear) return false;
    if (fMonth !== 'ALL' && ym.m !== fMonth) return false;
    return true;
  };

  let sppT = 0, sppB = 0;
  let ngajiT = 0, ngajiB = 0;
  let piutT = 0, piutB = 0;

  (sppState.kuitansi || []).forEach(k => {
    if (!matchPeriod(k.tglIso, k.tgl)) return;
    const isTrf = isTransferMethod(k.metode);
    const nSpp = Number(k.nominalSpp || 0);
    const nNgaji = Number(k.nominalMengaji || 0);
    const nPiut = Number(k.nominalPiutang || 0);
    if (isTrf) { sppB += nSpp; ngajiB += nNgaji; piutB += nPiut; }
    else { sppT += nSpp; ngajiT += nNgaji; piutT += nPiut; }
  });

  let lainT = 0, lainB = 0;
  let keluarT = 0, keluarB = 0;
  const filteredManual = (sppState.manualTx || []).filter(tx => matchPeriod(tx.tglIso, tx.tglIso));
  filteredManual.forEach(tx => {
    const isTrf = isTransferMethod(tx.kas);
    const nom = Number(tx.nominal || 0);
    if (tx.tipe === 'masuk') {
      if (isTrf) lainB += nom; else lainT += nom;
    } else {
      if (isTrf) keluarB += nom; else keluarT += nom;
    }
  });

  const masukT = sppT + ngajiT + piutT + lainT;
  const masukB = sppB + ngajiB + piutB + lainB;
  const totalMasuk = masukT + masukB;
  const totalKeluar = keluarT + keluarB;

  const akhirTunai = saTunai + masukT - keluarT;
  const akhirBank = saBank + masukB - keluarB;
  const totalKasAkhir = akhirTunai + akhirBank;

  // Hitung posisi piutang & deposit siswa aktif saat ini (untuk Standar Neraca)
  let piutangSppAktif = 0;
  let piutangSpmbAktif = 0;
  let totalDepositSiswa = 0;
  (sppState.students || []).forEach(st => {
    piutangSpmbAktif += getSisaPiutangSpmb(st);
    totalDepositSiswa += Number(st.depositAwal || 0);
    BULAN_LIST.forEach(b => {
      const ms = getStudentMonthStatus(st, b.key);
      if (ms.sppPokok > 0) piutangSppAktif += Math.max(0, ms.sppPokok - ms.paidSpp);
      if (ms.biayaMengaji > 0) piutangSppAktif += Math.max(0, ms.biayaMengaji - ms.paidNgaji);
    });
  });

  const totalAktiva = totalKasAkhir + piutangSppAktif + piutangSpmbAktif;
  const danaOperasionalBersih = totalKasAkhir - totalDepositSiswa;
  const cadanganPiutang = piutangSppAktif + piutangSpmbAktif;
  const totalPasiva = totalDepositSiswa + danaOperasionalBersih + cadanganPiutang;

  return {
    periodKey, periodLabel,
    saTunai, saBank,
    sppT, sppB, ngajiT, ngajiB, piutT, piutB, lainT, lainB,
    masukT, masukB, totalMasuk,
    keluarT, keluarB, totalKeluar,
    akhirTunai, akhirBank, totalKasAkhir,
    piutangSppAktif, piutangSpmbAktif, totalDepositSiswa,
    danaOperasionalBersih, cadanganPiutang,
    totalAktiva, totalPasiva,
    filteredManual
  };
}

function renderNeracaView() {
  const d = computeNeracaData();
  const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setT('neracaKpiTunai', fmtRp(d.akhirTunai));
  setT('neracaKpiBank', fmtRp(d.akhirBank));
  setT('neracaKpiMasuk', fmtRp(d.totalMasuk));
  setT('neracaKpiKeluar', fmtRp(d.totalKeluar));
  setT('neracaPeriodeLabel1', d.periodLabel);
  setT('neracaTxCountBadge', `${d.filteredManual.length} Transaksi`);

  const inpSaT = document.getElementById('neracaSaldoAwalTunai');
  const inpSaB = document.getElementById('neracaSaldoAwalBank');
  if (inpSaT && document.activeElement !== inpSaT) inpSaT.value = d.saTunai;
  if (inpSaB && document.activeElement !== inpSaB) inpSaB.value = d.saBank;

  const akBody = document.getElementById('neracaArusKasBody');
  if (akBody) {
    akBody.innerHTML = `
      <tr class="bg-slate-50/70 font-bold"><td class="py-2 px-3 font-sans">Saldo Awal Bulan</td><td class="py-2 px-2 text-right">${fmtRp(d.saTunai)}</td><td class="py-2 px-2 text-right">${fmtRp(d.saBank)}</td><td class="py-2 px-3 text-right">${fmtRp(d.saTunai + d.saBank)}</td></tr>
      <tr><td class="py-2 px-3 font-sans text-slate-700">(+) Pembayaran SPP Pokok</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.sppT)}</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.sppB)}</td><td class="py-2 px-3 text-right font-bold text-emerald-800">${fmtRp(d.sppT + d.sppB)}</td></tr>
      <tr><td class="py-2 px-3 font-sans text-slate-700">(+) Pembayaran Mengaji / TPQ</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.ngajiT)}</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.ngajiB)}</td><td class="py-2 px-3 text-right font-bold text-emerald-800">${fmtRp(d.ngajiT + d.ngajiB)}</td></tr>
      <tr><td class="py-2 px-3 font-sans text-slate-700">(+) Pembayaran Terhutang / Piutang</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.piutT)}</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.piutB)}</td><td class="py-2 px-3 text-right font-bold text-emerald-800">${fmtRp(d.piutT + d.piutB)}</td></tr>
      <tr><td class="py-2 px-3 font-sans text-slate-700">(+) Pemasukan Operasional Lain</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.lainT)}</td><td class="py-2 px-2 text-right text-emerald-700">${fmtRp(d.lainB)}</td><td class="py-2 px-3 text-right font-bold text-emerald-800">${fmtRp(d.lainT + d.lainB)}</td></tr>
      <tr class="bg-emerald-50/70 font-extrabold"><td class="py-2 px-3 font-sans text-emerald-950">Total Pemasukan</td><td class="py-2 px-2 text-right text-emerald-800">${fmtRp(d.masukT)}</td><td class="py-2 px-2 text-right text-emerald-800">${fmtRp(d.masukB)}</td><td class="py-2 px-3 text-right text-emerald-900">${fmtRp(d.totalMasuk)}</td></tr>
      <tr class="bg-rose-50/60 font-bold"><td class="py-2 px-3 font-sans text-rose-900">(-) Pengeluaran Operasional Umum</td><td class="py-2 px-2 text-right text-rose-700">-${fmtRp(d.keluarT)}</td><td class="py-2 px-2 text-right text-rose-700">-${fmtRp(d.keluarB)}</td><td class="py-2 px-3 text-right text-rose-800">-${fmtRp(d.totalKeluar)}</td></tr>
      <tr class="bg-slate-900 text-white font-black"><td class="py-2.5 px-3 font-sans">SALDO AKHIR KAS</td><td class="py-2.5 px-2 text-right">${fmtRp(d.akhirTunai)}</td><td class="py-2.5 px-2 text-right">${fmtRp(d.akhirBank)}</td><td class="py-2.5 px-3 text-right text-emerald-300">${fmtRp(d.totalKasAkhir)}</td></tr>
    `;
  }

  const nsBody = document.getElementById('neracaStandarBody');
  if (nsBody) {
    nsBody.innerHTML = `
      <tr class="bg-indigo-50/80"><td colspan="2" class="py-1.5 px-3 font-sans font-black text-indigo-950 uppercase text-[10.5px]">AKTIVA (HARTA &amp; TAGIHAN SEKOLAH)</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">1. Kas Tunai Bendahara (Brankas)</td><td class="py-1.5 px-3 text-right font-bold">${fmtRp(d.akhirTunai)}</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">2. Kas Bank Muamalat (7510035364)</td><td class="py-1.5 px-3 text-right font-bold">${fmtRp(d.akhirBank)}</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">3. Piutang SPP &amp; Mengaji Belum Lunas</td><td class="py-1.5 px-3 text-right">${fmtRp(d.piutangSppAktif)}</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">4. Piutang Cicilan SPMB Belum Lunas</td><td class="py-1.5 px-3 text-right">${fmtRp(d.piutangSpmbAktif)}</td></tr>
      <tr class="bg-indigo-100/70 font-black"><td class="py-2 px-3 font-sans text-indigo-950">TOTAL AKTIVA</td><td class="py-2 px-3 text-right text-indigo-950">${fmtRp(d.totalAktiva)}</td></tr>
      <tr class="bg-emerald-50/80"><td colspan="2" class="py-1.5 px-3 font-sans font-black text-emerald-950 uppercase text-[10.5px]">PASIVA (KEWAJIBAN &amp; DANA SEKOLAH)</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">1. Kewajiban Deposit / Lebih Bayar Siswa</td><td class="py-1.5 px-3 text-right">${fmtRp(d.totalDepositSiswa)}</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">2. Saldo Dana Operasional Bersih (Kas)</td><td class="py-1.5 px-3 text-right font-bold text-emerald-800">${fmtRp(d.danaOperasionalBersih)}</td></tr>
      <tr><td class="py-1.5 px-3 font-sans pl-5">3. Cadangan Piutang Belum Terealisasi</td><td class="py-1.5 px-3 text-right">${fmtRp(d.cadanganPiutang)}</td></tr>
      <tr class="bg-emerald-100/70 font-black"><td class="py-2 px-3 font-sans text-emerald-950">TOTAL PASIVA</td><td class="py-2 px-3 text-right text-emerald-950">${fmtRp(d.totalPasiva)}</td></tr>
    `;
  }

  const txBody = document.getElementById('neracaManualTxBody');
  if (txBody) {
    txBody.innerHTML = d.filteredManual.map(tx => `
      <tr class="hover:bg-slate-50">
        <td class="py-2 px-3 font-mono text-slate-600">${tx.tglIso}</td>
        <td class="py-2 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${tx.tipe === 'masuk' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${tx.tipe === 'masuk' ? 'Masuk (+)' : 'Keluar (-)'}</span></td>
        <td class="py-2 px-3 font-semibold text-slate-700">${tx.kategori}</td>
        <td class="py-2 px-3 text-slate-800">${tx.keterangan}</td>
        <td class="py-2 px-3 text-[11px] font-bold ${isTransferMethod(tx.kas) ? 'text-indigo-700' : 'text-amber-700'}">${isTransferMethod(tx.kas) ? '🏦 Bank' : '💵 Tunai'}</td>
        <td class="py-2 px-3 text-right font-mono-num font-bold ${tx.tipe === 'masuk' ? 'text-emerald-700' : 'text-rose-700'}">${tx.tipe === 'masuk' ? '+' : '-'}${fmtRp(tx.nominal)}</td>
        <td class="py-2 px-3 text-center"><button type="button" onclick="deleteNeracaManualTx('${tx.id}')" class="px-2 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10.5px] font-bold">Hapus</button></td>
      </tr>
    `).join('') || '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada catatan pengeluaran umum / pemasukan lain di periode ini.</td></tr>';
  }
  renderSetoranTunaiHarianTable();
}

// =========================================================================
// BUKU EKSPEDISI SETORAN FISIK TUNAI HARIAN SPMB (LIMIT EDITABLE)
// =========================================================================
function onSetorCalcChange() {
  const limit = Math.max(0, Number(document.getElementById('setorLimitKasir')?.value || 0));
  const laci = Math.max(0, Number(document.getElementById('setorSaldoLaci')?.value || 0));
  sppState.limitKasirSpmb = limit;
  saveSppState();

  const wajibSetor = Math.max(0, laci - limit);
  const nomEl = document.getElementById('setorNominal');
  if (nomEl) nomEl.value = wajibSetor > 0 ? wajibSetor : '';
  const sisaEl = document.getElementById('setorSisaLaciPreview');
  if (sisaEl) sisaEl.textContent = fmtRp(Math.max(0, laci - wajibSetor));
}

function saveSetoranTunaiHarian(e) {
  e.preventDefault();
  const tgl = document.getElementById('setorTgl').value || new Date().toISOString().slice(0, 10);
  const limit = Math.max(0, Number(document.getElementById('setorLimitKasir').value || 0));
  const saldoLaci = Math.max(0, Number(document.getElementById('setorSaldoLaci').value || 0));
  const nominal = Math.max(0, Number(document.getElementById('setorNominal').value || 0));
  const penyetor = (document.getElementById('setorPenyetor').value || '').trim() || 'Kasir SPMB';
  const penerima = (document.getElementById('setorPenerima').value || '').trim() || 'Bendahara Sekolah';
  const catatan = (document.getElementById('setorCatatan').value || '').trim() || 'Setoran fisik tunai harian';

  if (nominal <= 0) {
    alert('Nominal yang disetor harus lebih dari Rp 0 (saldo laci belum melebihi limit kasir).');
    return;
  }

  sppState.limitKasirSpmb = limit;
  if (!Array.isArray(sppState.setoranTunaiHarian)) sppState.setoranTunaiHarian = [];
  sppState.setoranTunaiHarian.unshift({
    id: 'STR-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    tgl,
    limit,
    saldoLaci,
    nominal,
    sisaLaci: Math.max(0, saldoLaci - nominal),
    penyetor,
    penerima,
    catatan
  });
  saveSppState();
  document.getElementById('setorSaldoLaci').value = '';
  document.getElementById('setorNominal').value = '';
  document.getElementById('setorCatatan').value = '';
  const sisaEl = document.getElementById('setorSisaLaciPreview');
  if (sisaEl) sisaEl.textContent = fmtRp(0);
  renderSetoranTunaiHarianTable();
}

function deleteSetoranTunaiHarian(id) {
  if (!confirm('Hapus catatan setoran tunai harian ini dari buku ekspedisi?')) return;
  sppState.setoranTunaiHarian = (sppState.setoranTunaiHarian || []).filter(x => x.id !== id);
  saveSppState();
  renderSetoranTunaiHarianTable();
}

function renderSetoranTunaiHarianTable() {
  const limEl = document.getElementById('setorLimitKasir');
  if (limEl && document.activeElement !== limEl) {
    limEl.value = sppState.limitKasirSpmb !== undefined ? sppState.limitKasirSpmb : 5000000;
  }
  const list = Array.isArray(sppState.setoranTunaiHarian) ? sppState.setoranTunaiHarian : [];
  const totalSetor = list.reduce((acc, x) => acc + (Number(x.nominal) || 0), 0);
  const totEl = document.getElementById('totalSetoranHarianText');
  if (totEl) totEl.textContent = fmtRp(totalSetor);

  const tbody = document.getElementById('setoranHarianTableBody');
  if (!tbody) return;
  tbody.innerHTML = list.map(x => `
    <tr class="hover:bg-amber-50/40">
      <td class="py-2 px-3 font-mono text-slate-600">${x.tgl}</td>
      <td class="py-2 px-3 text-right font-mono-num text-slate-700">${fmtRp(x.saldoLaci)}</td>
      <td class="py-2 px-3 text-right font-mono-num text-amber-800">${fmtRp(x.limit)}</td>
      <td class="py-2 px-3 text-right font-mono-num font-black text-emerald-700">${fmtRp(x.nominal)}</td>
      <td class="py-2 px-3 font-semibold text-slate-800">${x.penyetor} &rarr; ${x.penerima}</td>
      <td class="py-2 px-3 text-slate-600">${x.catatan || '-'}</td>
      <td class="py-2 px-3 text-center"><button type="button" onclick="deleteSetoranTunaiHarian('${x.id}')" class="px-2 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10.5px] font-bold">Hapus</button></td>
    </tr>
  `).join('') || '<tr><td colspan="7" class="py-5 text-center text-slate-400">Belum ada catatan setoran fisik tunai harian.</td></tr>';
}

function printBukuEkspedisiSetoran() {
  const list = Array.isArray(sppState.setoranTunaiHarian) ? sppState.setoranTunaiHarian : [];
  const totalSetor = list.reduce((acc, x) => acc + (Number(x.nominal) || 0), 0);
  const logoAbs = new URL('../kesiswaan-app/logo-smk.png', window.location.href).href;
  const w = window.open('', '_blank', 'width=900,height=860');
  if (!w) { alert('Izinkan popup browser untuk mencetak Buku Ekspedisi Setoran.'); return; }
  const rows = list.slice().reverse().map((x, i) => `
    <tr>
      <td style="text-align:center;">${i + 1}</td>
      <td>${x.tgl}</td>
      <td class="num">${fmtRp(x.saldoLaci)}</td>
      <td class="num">${fmtRp(x.limit)}</td>
      <td class="num" style="font-weight:800;">${fmtRp(x.nominal)}</td>
      <td>${x.penyetor}</td>
      <td>${x.penerima}</td>
      <td style="width:62px;"></td>
      <td style="width:62px;"></td>
    </tr>
  `).join('') || '<tr><td colspan="9" style="text-align:center;color:#64748b;">Belum ada data setoran tunai harian.</td></tr>';

  w.document.write(`<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><title>Buku Ekspedisi Setoran Tunai Harian SPMB</title>
<style>
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; margin: 0; padding: 10px; }
  .kop { display: flex; align-items: center; gap: 12px; border-bottom: 3px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
  .kop img { width: 54px; height: 54px; object-fit: contain; }
  table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
  th, td { border: 1px solid #94a3b8; padding: 6px 7px; }
  th { background: #0f172a; color: #fff; text-align: left; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .tot { background: #f1f5f9; font-weight: 800; }
</style></head><body>
  <div class="kop">
    <img src="${logoAbs}">
    <div>
      <div style="font-size:14px;font-weight:900;">BUKU EKSPEDISI SETORAN FISIK TUNAI HARIAN SPMB &rarr; BENDAHARA SEKOLAH</div>
      <div style="font-size:11px;color:#475569;">SMK Muhammadiyah Denpasar &bull; Batas Kasir Operasional SPMB: <strong>${fmtRp(sppState.limitKasirSpmb || 5000000)}</strong></div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:28px;text-align:center;">No</th>
        <th style="width:82px;">Tanggal</th>
        <th class="num">Cash di Laci</th>
        <th class="num">Limit Kasir</th>
        <th class="num">Nominal Disetor</th>
        <th>Penyetor (SPMB)</th>
        <th>Penerima (Bendahara)</th>
        <th style="text-align:center;">Paraf SPMB</th>
        <th style="text-align:center;">Paraf Bend.</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr class="tot"><td colspan="4" style="text-align:right;">TOTAL SETORAN FISIK TUNAI TERKUMPUL</td><td class="num">${fmtRp(totalSetor)}</td><td colspan="4"></td></tr>
    </tfoot>
  </table>
  <script>window.onload=function(){setTimeout(function(){window.print();},350);};<\/script>
</body></html>`);
  w.document.close();
}

function printNeracaBulananPdf() {
  const d = computeNeracaData();
  const logoAbs = new URL('../kesiswaan-app/logo-smk.png', window.location.href).href;
  const ttdAbs = new URL('../prospek-spmb/ttd-kepsek.jpg', window.location.href).href;
  const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const w = window.open('', '_blank', 'width=900,height=980');
  if (!w) { alert('Izinkan popup browser untuk mencetak Laporan Neraca Bulanan.'); return; }
  const txRows = d.filteredManual.filter(x => x.tipe === 'keluar').map((tx, i) => `
    <tr>
      <td style="text-align:center;">${i + 1}</td>
      <td>${tx.tglIso}</td>
      <td>${tx.kategori}</td>
      <td>${tx.keterangan}</td>
      <td>${isTransferMethod(tx.kas) ? 'Transfer Bank' : 'Kas Tunai'}</td>
      <td style="text-align:right;font-weight:700;">${fmtRp(tx.nominal)}</td>
    </tr>
  `).join('') || '<tr><td colspan="6" style="text-align:center;color:#64748b;font-style:italic;">Tidak ada pengeluaran operasional manual pada periode ini.</td></tr>';

  w.document.write(`<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><title>Neraca Bulanan Bendahara — ${d.periodLabel}</title>
<style>
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; margin: 0; padding: 12px; }
  .kop { display: flex; align-items: center; gap: 12px; border-bottom: 3px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
  .kop img { width: 64px; height: 64px; object-fit: contain; }
  h1 { font-size: 15px; margin: 0; }
  h2 { font-size: 12px; margin: 14px 0 6px; text-transform: uppercase; color: #1e293b; border-left: 4px solid #1e3a8a; padding-left: 6px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 10.5px; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 7px; }
  th { background: #0f172a; color: #fff; text-align: left; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .tot { background: #f1f5f9; font-weight: 800; }
  .sig { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; text-align: center; margin-top: 24px; page-break-inside: avoid; }
</style></head><body>
  <div class="kop">
    <img src="${logoAbs}">
    <div>
      <div style="font-size:10px;font-weight:700;color:#475569;">MAJELIS DIKDASMEN &amp; PNF PDM KOTA DENPASAR</div>
      <h1>SMK MUHAMMADIYAH DENPASAR</h1>
      <div style="font-size:10px;color:#475569;">Jl. Batanta No. 80, Denpasar &bull; NPSN: 69987343 &bull; Akreditasi A "Unggul"</div>
    </div>
  </div>
  <div style="text-align:center;margin-bottom:12px;">
    <div style="font-size:13px;font-weight:900;text-transform:uppercase;">LAPORAN NERACA &amp; ARUS KAS OPERASIONAL BULANAN SEKOLAH</div>
    <div style="font-size:11px;color:#334155;">Periode: <strong>${d.periodLabel}</strong> &bull; Tahun Ajaran ${sppState.tahunAjaran} <em>(Terpisah dari Neraca SPMB)</em></div>
  </div>

  <h2>A. Laporan Arus Kas (Kas Tunai vs Bank Muamalat 7510035364)</h2>
  <table>
    <thead><tr><th>Pos Keuangan</th><th class="num">Kas Tunai</th><th class="num">Bank Muamalat</th><th class="num">Total</th></tr></thead>
    <tbody>
      <tr><td>Saldo Awal Bulan</td><td class="num">${fmtRp(d.saTunai)}</td><td class="num">${fmtRp(d.saBank)}</td><td class="num">${fmtRp(d.saTunai + d.saBank)}</td></tr>
      <tr><td>(+) Pembayaran SPP Pokok</td><td class="num">${fmtRp(d.sppT)}</td><td class="num">${fmtRp(d.sppB)}</td><td class="num">${fmtRp(d.sppT + d.sppB)}</td></tr>
      <tr><td>(+) Pembayaran Mengaji / TPQ</td><td class="num">${fmtRp(d.ngajiT)}</td><td class="num">${fmtRp(d.ngajiB)}</td><td class="num">${fmtRp(d.ngajiT + d.ngajiB)}</td></tr>
      <tr><td>(+) Pembayaran Terhutang / Piutang</td><td class="num">${fmtRp(d.piutT)}</td><td class="num">${fmtRp(d.piutB)}</td><td class="num">${fmtRp(d.piutT + d.piutB)}</td></tr>
      <tr><td>(+) Pemasukan Operasional Lain</td><td class="num">${fmtRp(d.lainT)}</td><td class="num">${fmtRp(d.lainB)}</td><td class="num">${fmtRp(d.lainT + d.lainB)}</td></tr>
      <tr class="tot"><td>Total Pemasukan Bulan Ini</td><td class="num">${fmtRp(d.masukT)}</td><td class="num">${fmtRp(d.masukB)}</td><td class="num">${fmtRp(d.totalMasuk)}</td></tr>
      <tr><td>(-) Total Pengeluaran Operasional</td><td class="num">-${fmtRp(d.keluarT)}</td><td class="num">-${fmtRp(d.keluarB)}</td><td class="num">-${fmtRp(d.totalKeluar)}</td></tr>
      <tr class="tot" style="background:#e2e8f0;"><td>SALDO AKHIR KAS</td><td class="num">${fmtRp(d.akhirTunai)}</td><td class="num">${fmtRp(d.akhirBank)}</td><td class="num">${fmtRp(d.totalKasAkhir)}</td></tr>
    </tbody>
  </table>

  <h2>B. Standar Neraca Operasional Bulanan (Aktiva = Pasiva)</h2>
  <table>
    <thead><tr><th>AKTIVA (Harta &amp; Piutang)</th><th class="num">Saldo</th><th>PASIVA (Kewajiban &amp; Dana)</th><th class="num">Saldo</th></tr></thead>
    <tbody>
      <tr><td>Kas Tunai Bendahara</td><td class="num">${fmtRp(d.akhirTunai)}</td><td>Deposit / Lebih Bayar Siswa</td><td class="num">${fmtRp(d.totalDepositSiswa)}</td></tr>
      <tr><td>Kas Bank Muamalat (7510035364)</td><td class="num">${fmtRp(d.akhirBank)}</td><td>Dana Operasional Bersih (Kas)</td><td class="num">${fmtRp(d.danaOperasionalBersih)}</td></tr>
      <tr><td>Piutang SPP &amp; Mengaji Siswa</td><td class="num">${fmtRp(d.piutangSppAktif)}</td><td>Cadangan Piutang Belum Terealisasi</td><td class="num">${fmtRp(d.cadanganPiutang)}</td></tr>
      <tr><td>Piutang Cicilan SPMB Siswa</td><td class="num">${fmtRp(d.piutangSpmbAktif)}</td><td></td><td></td></tr>
      <tr class="tot"><td>TOTAL AKTIVA</td><td class="num">${fmtRp(d.totalAktiva)}</td><td>TOTAL PASIVA</td><td class="num">${fmtRp(d.totalPasiva)}</td></tr>
    </tbody>
  </table>

  <h2>C. Rincian Pengeluaran Operasional Umum (${d.periodLabel})</h2>
  <table>
    <thead><tr><th style="width:28px;text-align:center;">No</th><th style="width:76px;">Tanggal</th><th>Kategori</th><th>Uraian</th><th style="width:82px;">Sumber Kas</th><th class="num" style="width:95px;">Nominal</th></tr></thead>
    <tbody>${txRows}</tbody>
    <tfoot><tr class="tot"><td colspan="5" style="text-align:right;">TOTAL PENGELUARAN OPERASIONAL</td><td class="num">${fmtRp(d.totalKeluar)}</td></tr></tfoot>
  </table>

  <div class="sig">
    <div>
      <div>Mengetahui &amp; Mengesahkan,<br><strong>Kepala SMK Muhammadiyah Denpasar</strong></div>
      <div style="height:64px;display:flex;align-items:center;justify-content:center;position:relative;">
        <img src="${ttdAbs}" style="max-height:76px;max-width:190px;object-fit:contain;mix-blend-mode:multiply;">
      </div>
      <div style="font-weight:800;text-decoration:underline;">Dewa Made Edy Suprayitno, S.Pd</div>
      <div style="font-size:9.5px;">NBM : 1.197.982</div>
    </div>
    <div>
      <div>Denpasar, ${todayStr}<br><strong>Bendahara Sekolah</strong></div>
      <div style="height:64px;"></div>
      <div style="font-weight:800;">( .............................................. )</div>
      <div style="font-size:9.5px;">Bendahara SMK Muhammadiyah Denpasar</div>
    </div>
  </div>
  <script>window.onload=function(){setTimeout(function(){window.print();},350);};<\/script>
</body></html>`);
  w.document.close();
}

window.addEventListener('DOMContentLoaded', () => {
  loadSppState();
  const now = new Date();
  const mSel = document.getElementById('neracaFilterMonth');
  const ySel = document.getElementById('neracaFilterYear');
  const tInp = document.getElementById('neracaTxTgl');
  const sInp = document.getElementById('setorTgl');
  if (mSel) mSel.value = String(now.getMonth() + 1).padStart(2, '0');
  if (ySel) ySel.value = String(now.getFullYear());
  if (tInp) tInp.value = now.toISOString().slice(0, 10);
  if (sInp) sInp.value = now.toISOString().slice(0, 10);
  onNeracaTxTipeChange();
  renderAll();
});
