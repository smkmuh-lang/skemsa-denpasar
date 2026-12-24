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
  kuitansi: []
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
          kuitansi: parsed.kuitansi || []
        };
      }
    }
  } catch (e) { console.warn(e); }

  try {
    const gTa = localStorage.getItem('smkm_global_tahun_ajaran');
    if (gTa && gTa.trim()) sppState.tahunAjaran = gTa.trim();
  } catch (e) {}

  // Jika belum ada siswa, otomatis cek apakah ada data handover dari Tutup Buku SPMB
  if (sppState.students.length === 0) {
    try {
      const hRaw = localStorage.getItem('smkm_spp_handover_v1');
      if (hRaw) syncFromSpmb(true);
    } catch (e) {}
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
  const tabs = ['dashboard', 'matriks', 'kuitansi', 'tunggakan', 'pengaturan'];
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
// SINKRONISASI DATA DARI TUTUP BUKU SPMB / DATABASE SPMB UTAMA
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

  // Fallback langsung baca database SPMB jika belum klik Transfer dari Tutup Buku
  if (sourceList.length === 0) {
    try {
      const sRaw = localStorage.getItem('smkm_spmb_students_data');
      const kRaw = localStorage.getItem('smkm_kuitansi_list');
      const spmbList = sRaw ? JSON.parse(sRaw) : [];
      const kuitList = kRaw ? JSON.parse(kRaw) : [];
      sourceList = spmbList
        .filter(s => !String(s.statusSiswa || '').toLowerCase().includes('mundur'))
        .map(s => {
          const bayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
          const tagihan = Number(s.tagihan || 0);
          let sppJuliPaid = 0;
          kuitList.filter(k => (k.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase()).forEach(k => {
            if (k.items) Object.keys(k.items).forEach(kn => { if (/spp/i.test(kn)) sppJuliPaid += Number(k.items[kn]) || 0; });
          });
          const discSpp = (s.ag || s.tm) ? 50 : 0;
          const sppTarif = Math.round(300000 * (1 - discSpp / 100));
          return {
            nama: s.nama,
            nisn: s.nisn || '',
            prodi: s.prodi || 'DKV',
            telp: s.telp || '',
            sisa: Math.max(0, tagihan - bayar),
            lebih: tagihan > 0 ? Math.max(0, bayar - tagihan) : 0,
            sppTarif,
            sppJuliLunas: sppJuliPaid >= sppTarif && sppTarif > 0
          };
        });
    } catch (e) {}
  }

  if (sourceList.length === 0) {
    if (!silent) alert('Belum ada data siswa aktif dari SPMB / Tutup Buku di browser ini. Anda juga dapat menambahkan siswa secara manual.');
    return;
  }

  let added = 0, updated = 0;
  sourceList.forEach(src => {
    const key = (src.nama || '').trim().toLowerCase();
    if (!key) return;
    let existing = sppState.students.find(x => (x.nama || '').trim().toLowerCase() === key);
    if (!existing) {
      const sppPaidMap = {};
      BULAN_LIST.forEach(b => { sppPaidMap[b.key] = 0; });
      if (src.sppJuliLunas) sppPaidMap['jul'] = Number(src.sppTarif) || 0;
      sppState.students.push({
        id: 'SPP-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        nama: src.nama,
        nisn: src.nisn || '',
        kelas: 'X',
        prodi: src.prodi || 'DKV',
        telp: src.telp || '',
        sppTarif: Number(src.sppTarif !== undefined ? src.sppTarif : 300000),
        piutangSpmbAwal: Number(src.sisa || 0),
        piutangSpmbDibayar: 0,
        depositAwal: Number(src.lebih || 0),
        sppPaid: sppPaidMap
      });
      added++;
    } else {
      if (src.nisn && !existing.nisn) existing.nisn = src.nisn;
      if (src.telp && !existing.telp) existing.telp = src.telp;
      if (src.sppJuliLunas && (existing.sppPaid['jul'] || 0) === 0) {
        existing.sppPaid['jul'] = Number(existing.sppTarif) || 0;
      }
      updated++;
    }
  });

  saveSppState();
  renderAll();
  if (!silent) alert(`Sinkronisasi SPMB selesai!\n- Siswa baru ditambahkan: ${added}\n- Siswa diperbarui: ${updated}`);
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
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function renderDashboard() {
  let masukSpp = 0, bayarPiutang = 0, sisaPiutang = 0, sisaSpp = 0;
  let kX = 0, kXI = 0, kXII = 0;

  sppState.students.forEach(st => {
    if (st.kelas === 'X') kX++;
    else if (st.kelas === 'XI') kXI++;
    else if (st.kelas === 'XII') kXII++;

    const tarif = Number(st.sppTarif) || 0;
    sisaPiutang += getSisaPiutangSpmb(st);
    BULAN_LIST.forEach(b => {
      const paid = Number((st.sppPaid && st.sppPaid[b.key]) || 0);
      if (tarif > 0) sisaSpp += Math.max(0, tarif - paid);
    });
  });

  sppState.kuitansi.forEach(k => {
    masukSpp += Number(k.nominalSpp || 0);
    bayarPiutang += Number(k.nominalPiutang || 0);
  });

  document.getElementById('kpiSiswaCount').textContent = sppState.students.length;
  document.getElementById('kpiSiswaSub').textContent = `X: ${kX} | XI: ${kXI} | XII: ${kXII}`;
  document.getElementById('kpiMasukSpp').textContent = fmtRp(masukSpp);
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
    const tarif = Number(st.sppTarif) || 0;
    const sisaP = getSisaPiutangSpmb(st);
    const cells = BULAN_LIST.map(b => {
      const paid = Number((st.sppPaid && st.sppPaid[b.key]) || 0);
      if (tarif === 0) return '<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-blue-100 text-blue-700 font-bold text-[10px]" title="Bebas SPP">B</span></td>';
      if (paid >= tarif) return `<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]" title="Lunas ${fmtRp(paid)}">L</span></td>`;
      return '<td class="py-2 px-1 text-center"><span class="inline-block w-6 py-0.5 rounded bg-slate-100 text-slate-400 font-bold text-[10px]">-</span></td>';
    }).join('');

    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2 px-2.5 sticky left-0 bg-white z-10 border-r border-slate-100">
          <div class="font-bold text-slate-900 truncate max-w-[160px]">${st.nama}</div>
          <div class="text-[10px] text-slate-400">${st.kelas} ${st.prodi}${st.nisn ? ' &bull; ' + st.nisn : ''}</div>
        </td>
        <td class="py-2 px-2 text-right font-mono-num text-slate-700">${fmtRp(tarif)}</td>
        <td class="py-2 px-2 text-right font-mono-num font-bold ${sisaP > 0 ? 'text-rose-700' : 'text-emerald-600'}">${sisaP > 0 ? fmtRp(sisaP) : 'Lunas'}</td>
        ${cells}
        <td class="py-2 px-2 text-center whitespace-nowrap">
          <button type="button" onclick="openBayarSppModal('${st.id}')" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold">Bayar</button>
        </td>
      </tr>
    `;
  }).join('');
}

function renderKuitansi() {
  const tbody = document.getElementById('kuitansiBody');
  if (sppState.kuitansi.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="py-8 text-center text-slate-400">Belum ada kuitansi SPP yang diterbitkan.</td></tr>';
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
    const tarif = Number(st.sppTarif) || 0;
    const belumBulan = [];
    let tunggakanSpp = 0;
    for (let i = 0; i <= maxIdx; i++) {
      const b = BULAN_LIST[i];
      const paid = Number((st.sppPaid && st.sppPaid[b.key]) || 0);
      if (tarif > 0 && paid < tarif) {
        belumBulan.push(b.label);
        tunggakanSpp += (tarif - paid);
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
  const tarif = Number(st.sppTarif) || 0;
  const sisaP = getSisaPiutangSpmb(st);
  document.getElementById('payInfoTarif').textContent = fmtRp(tarif);
  document.getElementById('payInfoPiutang').textContent = fmtRp(sisaP);
  document.getElementById('payInfoDeposit').textContent = fmtRp(st.depositAwal || 0);

  const inpP = document.getElementById('payPiutangNominal');
  inpP.max = sisaP;
  inpP.disabled = sisaP <= 0;
  if (sisaP <= 0) inpP.value = 0;

  const grid = document.getElementById('payBulanGrid');
  grid.innerHTML = BULAN_LIST.map(b => {
    const paid = Number((st.sppPaid && st.sppPaid[b.key]) || 0);
    const lunas = tarif === 0 || paid >= tarif;
    return `
      <label class="flex items-center gap-2 p-2 rounded-xl border ${lunas ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-75 cursor-not-allowed' : 'bg-white border-slate-200 hover:border-emerald-400 cursor-pointer'}">
        <input type="checkbox" value="${b.key}" ${lunas ? 'disabled checked' : 'onchange="recalcPayTotal()"'} class="pay-bulan-chk rounded text-emerald-600">
        <span class="font-bold text-[11px]">${b.label}</span>
        ${lunas ? '<span class="ml-auto text-[9px] font-black">LUNAS</span>' : ''}
      </label>
    `;
  }).join('');
  recalcPayTotal();
}

function recalcPayTotal() {
  const id = document.getElementById('paySelectSiswa').value;
  const st = sppState.students.find(x => x.id === id);
  if (!st) return;
  const tarif = Number(st.sppTarif) || 0;
  const checked = Array.from(document.querySelectorAll('.pay-bulan-chk:not(:disabled):checked'));
  const nomSpp = checked.length * tarif;
  const nomPiutang = Math.max(0, Number(document.getElementById('payPiutangNominal').value) || 0);
  document.getElementById('payGrandTotal').textContent = fmtRp(nomSpp + nomPiutang);
}

function submitBayarSpp(e) {
  e.preventDefault();
  const id = document.getElementById('paySelectSiswa').value;
  const st = sppState.students.find(x => x.id === id);
  if (!st) return;

  const tarif = Number(st.sppTarif) || 0;
  const checked = Array.from(document.querySelectorAll('.pay-bulan-chk:not(:disabled):checked')).map(el => el.value);
  const nomSpp = checked.length * tarif;
  const sisaP = getSisaPiutangSpmb(st);
  const nomPiutang = Math.min(sisaP, Math.max(0, Number(document.getElementById('payPiutangNominal').value) || 0));
  const total = nomSpp + nomPiutang;

  if (total <= 0) {
    alert('Pilih minimal 1 bulan SPP atau isi nominal cicilan piutang SPMB.');
    return;
  }

  checked.forEach(bk => { st.sppPaid[bk] = tarif; });
  st.piutangSpmbDibayar = (Number(st.piutangSpmbDibayar) || 0) + nomPiutang;

  const bulanNames = checked.map(bk => (BULAN_LIST.find(b => b.key === bk) || {}).label || bk);
  const parts = [];
  if (bulanNames.length > 0) parts.push(`SPP (${bulanNames.join(', ')})`);
  if (nomPiutang > 0) parts.push(`Cicilan Piutang SPMB`);

  const noK = `SPP-${String(sppState.kuitansi.length + 1).padStart(4, '0')}`;
  const tgl = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const kObj = {
    noKuitansi: noK,
    tgl,
    studentId: st.id,
    nama: st.nama,
    kelas: st.kelas,
    prodi: st.prodi,
    metode: document.getElementById('payMetode').value,
    bulanKeys: checked,
    nominalSpp: nomSpp,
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
  if (!k || !confirm(`Hapus kuitansi ${noK} (${k.nama} - ${fmtRp(k.total)})? Status bulan SPP & piutang siswa akan dikembalikan.`)) return;
  const st = sppState.students.find(x => x.id === k.studentId);
  if (st) {
    (k.bulanKeys || []).forEach(bk => { st.sppPaid[bk] = 0; });
    st.piutangSpmbDibayar = Math.max(0, (Number(st.piutangSpmbDibayar) || 0) - (Number(k.nominalPiutang) || 0));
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
          ${k.nominalSpp > 0 ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:6px;">Pembayaran SPP Bulanan (${k.rincian})</td><td style="padding:6px;text-align:right;font-family:monospace;font-weight:700;">${fmtRp(k.nominalSpp)}</td></tr>` : ''}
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
// TAMBAH SISWA, KENAIKAN KELAS, BACKUP & EXCEL
// =========================================================================
function openAddStudentModal() {
  document.getElementById('addNama').value = '';
  document.getElementById('addTelp').value = '';
  document.getElementById('addTarif').value = 300000;
  document.getElementById('addPiutang').value = 0;
  openModal('modalAddStudent');
}

function submitAddStudent(e) {
  e.preventDefault();
  const sppPaid = {};
  BULAN_LIST.forEach(b => { sppPaid[b.key] = 0; });
  sppState.students.push({
    id: 'SPP-' + Date.now(),
    nama: document.getElementById('addNama').value.trim(),
    nisn: '',
    kelas: document.getElementById('addKelas').value,
    prodi: document.getElementById('addProdi').value,
    telp: document.getElementById('addTelp').value.trim(),
    sppTarif: Number(document.getElementById('addTarif').value) || 0,
    piutangSpmbAwal: Number(document.getElementById('addPiutang').value) || 0,
    piutangSpmbDibayar: 0,
    depositAwal: 0,
    sppPaid
  });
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
    const tarif = Number(st.sppTarif) || 0;
    let tunggakanTahunIni = 0;
    BULAN_LIST.forEach(b => {
      const paid = Number((st.sppPaid && st.sppPaid[b.key]) || 0);
      if (tarif > 0 && paid < tarif) tunggakanTahunIni += (tarif - paid);
    });
    const newPaid = {};
    BULAN_LIST.forEach(b => { newPaid[b.key] = 0; });
    return {
      ...st,
      kelas: st.kelas === 'X' ? 'XI' : 'XII',
      piutangSpmbAwal: getSisaPiutangSpmb(st) + tunggakanTahunIni,
      piutangSpmbDibayar: 0,
      sppPaid: newPaid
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
    ['No Kuitansi', 'Tanggal', 'Siswa', 'Kelas', 'Prodi', 'Metode', 'Rincian', 'SPP', 'Piutang SPMB', 'Total'],
    ...sppState.kuitansi.map(k => [k.noKuitansi, k.tgl, k.nama, k.kelas, k.prodi, k.metode, k.rincian, k.nominalSpp, k.nominalPiutang, k.total])
  ]), 'Riwayat Kuitansi');
  const tgl = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `LAPORAN_SPP_SMKM_${tgl}.xlsx`);
}

window.addEventListener('DOMContentLoaded', () => {
  loadSppState();
  renderAll();
});
