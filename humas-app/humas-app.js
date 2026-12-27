// =========================================================================
// SIM HUMAS & HUBIN SKeMSA — DUDIKA, PKL, LINK & MATCH, BKK & TRACER (BMW)
// =========================================================================

const HUMAS_STORAGE_KEY = 'smkm_humas_state_v1';
const TRACER_SHARED_KEY = 'kesiswaan_tracer_alumni'; // Kunci bersama dengan SIM Kesiswaan

let humasState = {
  dudika: [
    { id: 'DUD-1', nama: 'Hotel Santika Seminyak Bali', prodi: 'HTL', alamat: 'Jl. Sunset Road, Badung, Bali', pic: 'HRD Training', kontak: '0812-3456-7890', noMou: '001/MoU/SMKM/2026', mulai: '2026-07-01', akhir: '2028-06-30', file: null },
    { id: 'DUD-2', nama: 'Bali Bakery & Patisserie Denpasar', prodi: 'KUL', alamat: 'Jl. Hayam Wuruk, Denpasar', pic: 'Chef Operational', kontak: '0813-9876-5432', noMou: '002/MoU/SMKM/2026', mulai: '2026-07-01', akhir: '2027-06-30', file: null },
    { id: 'DUD-3', nama: 'Studio Kreatif & Percetakan Bali Visual', prodi: 'DKV', alamat: 'Jl. Teuku Umar, Denpasar', pic: 'Creative Director', kontak: '0819-1122-3344', noMou: '003/MoU/SMKM/2026', mulai: '2026-07-01', akhir: '2028-06-30', file: null }
  ],
  pkl: [],
  linkMatch: [],
  loker: [],
  tamu: [],
  publikasi: []
};

let tracerList = [];

function getGlobalTA() {
  try { return (localStorage.getItem('smkm_global_tahun_ajaran') || '2026/2027').trim(); } catch (e) { return '2026/2027'; }
}

function loadHumasState() {
  try {
    const raw = localStorage.getItem(HUMAS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        humasState = {
          dudika: Array.isArray(parsed.dudika) ? parsed.dudika : humasState.dudika,
          pkl: Array.isArray(parsed.pkl) ? parsed.pkl : [],
          linkMatch: Array.isArray(parsed.linkMatch) ? parsed.linkMatch : [],
          loker: Array.isArray(parsed.loker) ? parsed.loker : [],
          tamu: Array.isArray(parsed.tamu) ? parsed.tamu : [],
          publikasi: Array.isArray(parsed.publikasi) ? parsed.publikasi : []
        };
      }
    }
  } catch (e) { console.warn(e); }

  try {
    const rawTracer = localStorage.getItem(TRACER_SHARED_KEY);
    if (rawTracer) {
      const parsedT = JSON.parse(rawTracer);
      if (Array.isArray(parsedT)) tracerList = parsedT;
    } else if (typeof tracerAlumniList !== 'undefined' && Array.isArray(tracerAlumniList)) {
      tracerList = JSON.parse(JSON.stringify(tracerAlumniList));
    }
  } catch (e) { console.warn(e); }
}

function saveHumasState() {
  try { localStorage.setItem(HUMAS_STORAGE_KEY, JSON.stringify(humasState)); } catch (e) {}
}

function saveTracerShared() {
  try { localStorage.setItem(TRACER_SHARED_KEY, JSON.stringify(tracerList)); } catch (e) {}
}

function getKesiswaanStudents() {
  try {
    const raw = localStorage.getItem('kesiswaan_master_students');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (e) {}
  if (typeof masterStudents !== 'undefined' && Array.isArray(masterStudents)) return masterStudents;
  return [];
}

function toggleHumasSidebar(forceClose) {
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

const TAB_TITLES = {
  dashboard: 'Dashboard Kaur Humas & Hubungan Industri',
  dudika: 'Database Mitra DUDIKA & Perjanjian Kerja Sama (MoU)',
  pkl: 'Manajemen Praktik Kerja Lapangan (PKL) & Monitoring',
  linkmatch: 'Program Link & Match Industri (Bukti Akreditasi)',
  bkk: 'Bursa Kerja Khusus (BKK) & Tracer Study Alumni (BMW)',
  publikasi: 'Buku Tamu Resmi, Publikasi & Laporan Humas'
};

function switchHumasTab(tab) {
  const tabs = ['dashboard', 'dudika', 'pkl', 'linkmatch', 'bkk', 'publikasi'];
  const inactiveCls = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left';
  const activeCls = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-sky-50 text-sky-700 ring-1 ring-sky-200/70 shadow-2xs transition text-left';
  tabs.forEach(t => {
    document.getElementById('view-' + t)?.classList.toggle('hidden', t !== tab);
    const btn = document.getElementById('tab-btn-' + t);
    if (btn) btn.className = (t === tab) ? activeCls : inactiveCls;
  });
  const titleEl = document.getElementById('topbarTitle');
  if (titleEl) titleEl.textContent = TAB_TITLES[tab] || TAB_TITLES.dashboard;
  if (window.innerWidth < 1024) toggleHumasSidebar(true);
  renderAll();
}

function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }

function getMouStatus(akhirStr) {
  if (!akhirStr) return { label: 'Belum Diatur', cls: 'bg-slate-100 text-slate-600', days: 9999 };
  const diffDays = Math.ceil((new Date(akhirStr) - new Date()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Kedaluwarsa', cls: 'bg-rose-100 text-rose-800', days: diffDays };
  if (diffDays <= 60) return { label: `Habis ${diffDays} hr`, cls: 'bg-amber-100 text-amber-800', days: diffDays };
  return { label: 'Aktif', cls: 'bg-emerald-100 text-emerald-800', days: diffDays };
}

function renderAll() {
  const taEl = document.getElementById('sidebarTaLabel');
  if (taEl) taEl.textContent = getGlobalTA();
  renderDashboard();
  renderDudikaView();
  renderPklView();
  renderLinkMatchView();
  renderBkkView();
  renderPublikasiView();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// =========================================================================
// 1. DASHBOARD
// =========================================================================
function renderDashboard() {
  const dList = humasState.dudika || [];
  let cntDkv = 0, cntKul = 0, cntHtl = 0, alertMou = 0;
  dList.forEach(d => {
    if (d.prodi === 'DKV') cntDkv++;
    else if (d.prodi === 'KUL') cntKul++;
    else if (d.prodi === 'HTL') cntHtl++;
    const st = getMouStatus(d.akhir);
    if (st.days <= 60) alertMou++;
  });

  document.getElementById('kpiDudikaCount').textContent = dList.length;
  document.getElementById('kpiDudikaProdi').textContent = `DKV: ${cntDkv} • KUL: ${cntKul} • HTL: ${cntHtl}`;
  document.getElementById('kpiMouAlert').textContent = alertMou;

  const activePkl = (humasState.pkl || []).filter(p => p.status === 'Aktif').length;
  document.getElementById('kpiPklCount').textContent = activePkl;
  document.getElementById('kpiLinkMatchCount').textContent = `${(humasState.linkMatch || []).length} kegiatan Link & Match`;

  const totalT = tracerList.length;
  let b = 0, m = 0, w = 0, belum = 0;
  tracerList.forEach(t => {
    const s = String(t.status || '').toLowerCase();
    if (s.includes('kerja') && !s.includes('mencari')) b++;
    else if (s.includes('kuliah') || s.includes('lanjut')) m++;
    else if (s.includes('wirausaha') || s.includes('usaha')) w++;
    else belum++;
  });
  const terserap = b + m + w;
  const bmwPct = totalT > 0 ? Math.round((terserap / totalT) * 100) : 0;
  document.getElementById('kpiBmwPct').textContent = `${bmwPct}%`;
  document.getElementById('kpiBmwSub').textContent = `${terserap} dari ${totalT} alumni terdata`;

  const barRow = (lbl, cnt, color) => {
    const pct = totalT > 0 ? Math.round((cnt / totalT) * 100) : 0;
    return `
      <div class="space-y-1">
        <div class="flex justify-between font-bold text-slate-700"><span>${lbl}</span><span class="font-mono">${cnt} (${pct}%)</span></div>
        <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full ${color} rounded-full" style="width:${pct}%"></div></div>
      </div>
    `;
  };
  document.getElementById('dashBmwBars').innerHTML =
    barRow('Bekerja di Industri / DUDIKA', b, 'bg-emerald-500') +
    barRow('Melanjutkan Kuliah (PTN/PTS)', m, 'bg-indigo-500') +
    barRow('Berwirausaha Mandiri', w, 'bg-amber-500') +
    barRow('Mencari Kerja / Dalam Proses BKK', belum, 'bg-slate-400');

  const mouBox = document.getElementById('dashMouList');
  if (dList.length === 0) {
    mouBox.innerHTML = '<div class="py-6 text-center text-slate-400">Belum ada mitra DUDIKA.</div>';
  } else {
    mouBox.innerHTML = dList.slice(0, 5).map(d => {
      const st = getMouStatus(d.akhir);
      return `
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="font-bold text-slate-900 truncate">${d.nama}</div>
            <div class="text-[10.5px] text-slate-500">${d.prodi} &bull; MoU s.d. ${d.akhir || '-'}</div>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${st.cls}">${st.label}</span>
        </div>
      `;
    }).join('');
  }
}

// =========================================================================
// 2. MITRA DUDIKA & MoU
// =========================================================================
function renderDudikaView() {
  const q = (document.getElementById('dudikaSearch')?.value || '').trim().toLowerCase();
  const fp = document.getElementById('dudikaFilterProdi')?.value || 'ALL';
  const list = (humasState.dudika || []).filter(d => {
    if (fp !== 'ALL' && d.prodi !== fp) return false;
    if (q && !(`${d.nama} ${d.pic} ${d.noMou} ${d.alamat}`).toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('dudikaTableBody');
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada data mitra DUDIKA sesuai filter.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(d => {
    const st = getMouStatus(d.akhir);
    const fileHtml = d.file
      ? `<button type="button" onclick="downloadMouFile('${d.id}')" class="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[10.5px]">${d.file.name}</button>`
      : `<label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 text-[10.5px] font-bold cursor-pointer">
           <i data-lucide="paperclip" class="w-3 h-3"></i> Upload MoU
           <input type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onchange="uploadMouFile('${d.id}', this)" class="hidden">
         </label>`;
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 px-3"><div class="font-bold text-slate-900">${d.nama}</div><div class="text-[10.5px] text-slate-400">${d.alamat || '-'}</div></td>
        <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10.5px]">${d.prodi}</span></td>
        <td class="py-2.5 px-3"><div>${d.pic || '-'}</div><div class="text-[10.5px] font-mono text-slate-400">${d.kontak || '-'}</div></td>
        <td class="py-2.5 px-3 font-mono text-[11px]"><div>${d.noMou || '-'}</div><div class="text-slate-400">${d.mulai || '-'} s.d. ${d.akhir || '-'}</div></td>
        <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${st.cls}">${st.label}</span></td>
        <td class="py-2.5 px-3 text-center">${fileHtml}</td>
        <td class="py-2.5 px-3 text-right space-x-1">
          <button type="button" onclick="openDudikaModal('${d.id}')" class="px-2 py-1 bg-slate-100 hover:bg-indigo-50 text-slate-700 rounded-lg text-[10.5px] font-bold">Edit</button>
          <button type="button" onclick="deleteDudika('${d.id}')" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10.5px] font-bold">Hapus</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openDudikaModal(id) {
  const item = id ? humasState.dudika.find(d => d.id === id) : null;
  document.getElementById('dudikaId').value = item ? item.id : '';
  document.getElementById('dudikaNama').value = item ? item.nama : '';
  document.getElementById('dudikaProdi').value = item ? item.prodi : 'HTL';
  document.getElementById('dudikaAlamat').value = item ? item.alamat : '';
  document.getElementById('dudikaPic').value = item ? item.pic : '';
  document.getElementById('dudikaKontak').value = item ? item.kontak : '';
  document.getElementById('dudikaNoMou').value = item ? item.noMou : '';
  document.getElementById('dudikaMulai').value = item ? item.mulai : new Date().toISOString().split('T')[0];
  document.getElementById('dudikaAkhir').value = item ? item.akhir : '';
  openModal('modalDudika');
}

function submitDudika(e) {
  e.preventDefault();
  const id = document.getElementById('dudikaId').value;
  const obj = {
    id: id || ('DUD-' + Date.now()),
    nama: document.getElementById('dudikaNama').value.trim(),
    prodi: document.getElementById('dudikaProdi').value,
    alamat: document.getElementById('dudikaAlamat').value.trim(),
    pic: document.getElementById('dudikaPic').value.trim(),
    kontak: document.getElementById('dudikaKontak').value.trim(),
    noMou: document.getElementById('dudikaNoMou').value.trim(),
    mulai: document.getElementById('dudikaMulai').value,
    akhir: document.getElementById('dudikaAkhir').value,
    file: id ? (humasState.dudika.find(d => d.id === id)?.file || null) : null
  };
  if (id) {
    const idx = humasState.dudika.findIndex(d => d.id === id);
    if (idx >= 0) humasState.dudika[idx] = obj;
  } else {
    humasState.dudika.unshift(obj);
  }
  saveHumasState();
  closeModal('modalDudika');
  renderAll();
}

function deleteDudika(id) {
  if (!confirm('Hapus mitra DUDIKA ini?')) return;
  humasState.dudika = humasState.dudika.filter(d => d.id !== id);
  saveHumasState();
  renderAll();
}

function uploadMouFile(id, input) {
  const f = input?.files?.[0];
  if (!f) return;
  if (f.size > 1500 * 1024) { alert('Ukuran file MoU maksimal 1,5 MB.'); input.value = ''; return; }
  const reader = new FileReader();
  reader.onload = () => {
    const item = humasState.dudika.find(d => d.id === id);
    if (item) {
      item.file = { name: f.name, dataUrl: reader.result };
      saveHumasState();
      renderAll();
    }
  };
  reader.readAsDataURL(f);
}

function downloadMouFile(id) {
  const item = humasState.dudika.find(d => d.id === id);
  if (!item?.file?.dataUrl) return;
  const a = document.createElement('a');
  a.href = item.file.dataUrl;
  a.download = item.file.name;
  a.click();
}

// =========================================================================
// 3. PENEMPATAN & MONITORING PKL
// =========================================================================
function renderPklView() {
  const tbody = document.getElementById('pklTableBody');
  const list = humasState.pkl || [];
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada penempatan PKL siswa. Klik <strong>Tempatkan Siswa PKL</strong> untuk menarik siswa dari SIM Kesiswaan.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(p => {
    const badge = p.status === 'Aktif' ? 'bg-emerald-100 text-emerald-800' : (p.status === 'Selesai' ? 'bg-indigo-100 text-indigo-800' : 'bg-rose-100 text-rose-800');
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 px-3"><div class="font-bold text-slate-900">${p.namaSiswa}</div><div class="text-[10.5px] text-slate-400 font-mono">NIS ${p.nis} &bull; ${p.kelas} (${p.prodi})</div></td>
        <td class="py-2.5 px-3 font-bold text-slate-800">${p.dudikaNama}</td>
        <td class="py-2.5 px-3 text-[11px]"><div class="font-mono">${p.mulai || '-'} s.d. ${p.selesai || '-'}</div><div class="text-slate-500">Pembimbing: ${p.pembimbing || '-'}</div></td>
        <td class="py-2.5 px-3 text-[11px]"><div>Nilai: <strong class="font-mono text-indigo-700">${p.nilai || '-'}</strong></div><div class="text-slate-500 truncate max-w-xs">${p.catatan || '-'}</div></td>
        <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badge}">${p.status}</span></td>
        <td class="py-2.5 px-3 text-right space-x-1">
          <button type="button" onclick="printSuratPengantarPkl('${p.id}')" class="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10.5px] font-bold" title="Cetak Surat Pengantar PKL">Surat</button>
          <button type="button" onclick="openPklModal('${p.id}')" class="px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10.5px] font-bold">Edit</button>
          <button type="button" onclick="deletePkl('${p.id}')" class="px-2 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10.5px] font-bold">Hapus</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openPklModal(id) {
  const students = getKesiswaanStudents().filter(s => s.status !== 'alumni' && String(s.kelas || '').toLowerCase() !== 'alumni');
  const sSel = document.getElementById('pklSiswaSelect');
  sSel.innerHTML = students.map(s => `<option value="${s.nis}|${s.nama}|${s.kelas}|${s.prodi || ''}">${s.kelas} — ${s.nama} (${s.nis}) [${s.prodi || '-'}]</option>`).join('');

  const dSel = document.getElementById('pklDudikaSelect');
  dSel.innerHTML = (humasState.dudika || []).map(d => `<option value="${d.nama}">${d.nama} (${d.prodi})</option>`).join('') || '<option value="Mitra DUDIKA">Mitra DUDIKA</option>';

  const item = id ? humasState.pkl.find(p => p.id === id) : null;
  document.getElementById('pklId').value = item ? item.id : '';
  if (item) {
    const matchOpt = Array.from(sSel.options).find(o => o.value.startsWith(item.nis + '|'));
    if (matchOpt) sSel.value = matchOpt.value;
    dSel.value = item.dudikaNama;
  }
  document.getElementById('pklMulai').value = item ? item.mulai : new Date().toISOString().split('T')[0];
  document.getElementById('pklSelesai').value = item ? item.selesai : '';
  document.getElementById('pklPembimbing').value = item ? item.pembimbing : '';
  document.getElementById('pklNilai').value = item ? item.nilai : '';
  document.getElementById('pklStatus').value = item ? item.status : 'Aktif';
  document.getElementById('pklCatatan').value = item ? item.catatan : '';
  openModal('modalPkl');
}

function submitPkl(e) {
  e.preventDefault();
  const id = document.getElementById('pklId').value;
  const parts = String(document.getElementById('pklSiswaSelect').value || '').split('|');
  const obj = {
    id: id || ('PKL-' + Date.now()),
    nis: parts[0] || '-',
    namaSiswa: parts[1] || '-',
    kelas: parts[2] || '-',
    prodi: parts[3] || '-',
    dudikaNama: document.getElementById('pklDudikaSelect').value,
    mulai: document.getElementById('pklMulai').value,
    selesai: document.getElementById('pklSelesai').value,
    pembimbing: document.getElementById('pklPembimbing').value.trim(),
    nilai: document.getElementById('pklNilai').value,
    status: document.getElementById('pklStatus').value,
    catatan: document.getElementById('pklCatatan').value.trim()
  };
  if (id) {
    const idx = humasState.pkl.findIndex(p => p.id === id);
    if (idx >= 0) humasState.pkl[idx] = obj;
  } else {
    humasState.pkl.unshift(obj);
  }
  saveHumasState();
  closeModal('modalPkl');
  renderAll();
}

function deletePkl(id) {
  if (!confirm('Hapus data penempatan PKL ini?')) return;
  humasState.pkl = humasState.pkl.filter(p => p.id !== id);
  saveHumasState();
  renderAll();
}

function printSuratPengantarPkl(id) {
  const p = humasState.pkl.find(x => x.id === id);
  if (!p) return;
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#0f172a;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:16px;">
        <div style="font-size:15px;font-weight:900;">SMK MUHAMMADIYAH DENPASAR</div>
        <div style="font-size:11px;">Jl. Batanta No. 80, Denpasar &bull; NPSN: 69987343 &bull; Terakreditasi A</div>
      </div>
      <div style="text-align:center;font-weight:bold;font-size:13px;text-decoration:underline;margin-bottom:14px;">SURAT PENGANTAR PRAKTIK KERJA LAPANGAN (PKL)</div>
      <p>Kepada Yth.<br><strong>Pimpinan / HRD ${p.dudikaNama}</strong><br>di Tempat</p>
      <p>Dengan hormat, dalam rangka pelaksanaan Praktik Kerja Lapangan (PKL) Tahun Ajaran ${getGlobalTA()}, bersama ini kami menyerahkan peserta didik kami:</p>
      <table style="width:100%;border-collapse:collapse;margin:12px 0;">
        <tr><td style="border:1px solid #475569;padding:6px;width:30%;font-weight:bold;">Nama Siswa / NIS</td><td style="border:1px solid #475569;padding:6px;">${p.namaSiswa} (${p.nis})</td></tr>
        <tr><td style="border:1px solid #475569;padding:6px;font-weight:bold;">Kelas / Konsentrasi Keahlian</td><td style="border:1px solid #475569;padding:6px;">${p.kelas} / ${p.prodi}</td></tr>
        <tr><td style="border:1px solid #475569;padding:6px;font-weight:bold;">Periode PKL</td><td style="border:1px solid #475569;padding:6px;">${p.mulai || '-'} s.d. ${p.selesai || '-'}</td></tr>
        <tr><td style="border:1px solid #475569;padding:6px;font-weight:bold;">Guru Pembimbing</td><td style="border:1px solid #475569;padding:6px;">${p.pembimbing || '-'}</td></tr>
      </table>
      <p>Demikian surat pengantar ini kami sampaikan. Atas kerja sama dan bimbingan Bapak/Ibu, kami ucapkan terima kasih.</p>
      <div style="display:flex;justify-content:flex-end;margin-top:30px;">
        <div style="text-align:center;">Denpasar, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Kaur Humas &amp; Hubungan Industri,<br><br><br><br>_____________________________</div>
      </div>
    </div>
  `;
  document.getElementById('printHumasArea').innerHTML = html;
  window.print();
}

function printDaftarPkl() {
  const rows = (humasState.pkl || []).map((p, i) => `
    <tr>
      <td style="border:1px solid #475569;padding:4px;text-align:center;">${i + 1}</td>
      <td style="border:1px solid #475569;padding:4px;">${p.namaSiswa} (${p.kelas})</td>
      <td style="border:1px solid #475569;padding:4px;">${p.dudikaNama}</td>
      <td style="border:1px solid #475569;padding:4px;">${p.mulai} s.d. ${p.selesai}</td>
      <td style="border:1px solid #475569;padding:4px;">${p.pembimbing || '-'}</td>
      <td style="border:1px solid #475569;padding:4px;text-align:center;">${p.nilai || '-'}</td>
    </tr>
  `).join('');
  document.getElementById('printHumasArea').innerHTML = `
    <div style="font-family:Arial,sans-serif;font-size:11px;">
      <h3 style="text-align:center;margin-bottom:10px;">DAFTAR PENEMPATAN &amp; MONITORING PKL — TA ${getGlobalTA()}</h3>
      <table style="width:100%;border-collapse:collapse;">
        <thead><tr style="background:#e2e8f0;"><th style="border:1px solid #475569;padding:4px;">No</th><th style="border:1px solid #475569;padding:4px;">Siswa</th><th style="border:1px solid #475569;padding:4px;">DUDIKA</th><th style="border:1px solid #475569;padding:4px;">Periode</th><th style="border:1px solid #475569;padding:4px;">Pembimbing</th><th style="border:1px solid #475569;padding:4px;">Nilai</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="6" style="border:1px solid #475569;padding:6px;text-align:center;">Belum ada data PKL.</td></tr>'}</tbody>
      </table>
    </div>
  `;
  window.print();
}

// =========================================================================
// 4. LINK & MATCH
// =========================================================================
function renderLinkMatchView() {
  const tbody = document.getElementById('linkMatchTableBody');
  const list = humasState.linkMatch || [];
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada catatan kegiatan Link &amp; Match (Guru Tamu, Magang Guru, Sinkronisasi Kurikulum).</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(l => `
    <tr class="hover:bg-slate-50">
      <td class="py-2.5 px-3 font-mono text-slate-600">${l.tanggal}</td>
      <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10.5px]">${l.jenis}</span></td>
      <td class="py-2.5 px-3"><div class="font-bold text-slate-900">${l.mitra}</div><div class="text-[10.5px] text-slate-400">Prodi: ${l.prodi}</div></td>
      <td class="py-2.5 px-3"><div class="font-semibold text-slate-800">${l.narasumber || '-'}</div><div class="text-[11px] text-slate-500">${l.output || '-'}</div></td>
      <td class="py-2.5 px-3 text-right"><button type="button" onclick="deleteLinkMatch('${l.id}')" class="px-2 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10.5px] font-bold">Hapus</button></td>
    </tr>
  `).join('');
}

function openLinkMatchModal() {
  document.getElementById('lmTanggal').value = new Date().toISOString().split('T')[0];
  document.getElementById('lmMitra').value = '';
  document.getElementById('lmNarasumber').value = '';
  document.getElementById('lmOutput').value = '';
  openModal('modalLinkMatch');
}

function submitLinkMatch(e) {
  e.preventDefault();
  humasState.linkMatch.unshift({
    id: 'LM-' + Date.now(),
    tanggal: document.getElementById('lmTanggal').value,
    jenis: document.getElementById('lmJenis').value,
    mitra: document.getElementById('lmMitra').value.trim(),
    prodi: document.getElementById('lmProdi').value,
    narasumber: document.getElementById('lmNarasumber').value.trim(),
    output: document.getElementById('lmOutput').value.trim()
  });
  saveHumasState();
  closeModal('modalLinkMatch');
  renderAll();
}

function deleteLinkMatch(id) {
  if (!confirm('Hapus catatan kegiatan ini?')) return;
  humasState.linkMatch = humasState.linkMatch.filter(x => x.id !== id);
  saveHumasState();
  renderAll();
}

// =========================================================================
// 5. BKK & TRACER STUDY ALUMNI (SINKRON DENGAN SIM KESISWAAN)
// =========================================================================
function renderBkkView() {
  const lokerBox = document.getElementById('lokerGrid');
  const lokers = humasState.loker || [];
  if (lokers.length === 0) {
    lokerBox.innerHTML = '<div class="col-span-full py-6 text-center text-slate-400">Belum ada info lowongan kerja aktif. Klik <strong>+ Tambah Lowongan</strong>.</div>';
  } else {
    lokerBox.innerHTML = lokers.map(l => `
      <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold text-[10px]">${l.prodi}</span>
            <span class="text-[10px] font-mono text-slate-400">Batas: ${l.batas || '-'}</span>
          </div>
          <div class="font-extrabold text-slate-900 mt-1">${l.posisi}</div>
          <div class="text-[11px] font-semibold text-slate-600">${l.perusahaan}</div>
          <div class="text-[10.5px] text-slate-500 mt-1">Info: ${l.kontak || '-'}</div>
        </div>
        <div class="pt-2 border-t border-slate-200/70 flex justify-end">
          <button type="button" onclick="deleteLoker('${l.id}')" class="text-[10.5px] font-bold text-rose-600 hover:underline">Hapus</button>
        </div>
      </div>
    `).join('');
  }

  const q = (document.getElementById('tracerSearch')?.value || '').trim().toLowerCase();
  const fs = document.getElementById('tracerFilterStatus')?.value || 'ALL';
  const filtered = tracerList.filter(t => {
    if (fs !== 'ALL' && String(t.status || '') !== fs) return false;
    if (q && !(`${t.nama} ${t.instansi} ${t.tahun} ${t.prodi || ''}`).toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('tracerTableBody');
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada data tracer alumni sesuai filter.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(t => {
    const s = String(t.status || '').toLowerCase();
    const cls = (s.includes('kerja') && !s.includes('mencari')) ? 'bg-emerald-100 text-emerald-800'
      : s.includes('kuliah') ? 'bg-indigo-100 text-indigo-800'
      : s.includes('usaha') ? 'bg-amber-100 text-amber-800'
      : 'bg-slate-100 text-slate-600';
    return `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 px-3 font-mono font-bold text-slate-600">${t.tahun || '-'}</td>
        <td class="py-2.5 px-3"><div class="font-bold text-slate-900">${t.nama}</div><div class="text-[10.5px] text-slate-400">${t.prodi || '-'}${t.nis ? ' • NIS ' + t.nis : ''}</div></td>
        <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${cls}">${t.status}</span></td>
        <td class="py-2.5 px-3 text-slate-700">${t.instansi || '-'}</td>
        <td class="py-2.5 px-3 font-mono text-[11px] text-slate-500">${t.kontak || '-'}</td>
        <td class="py-2.5 px-3 text-right space-x-1">
          <button type="button" onclick="openTracerModal('${t.id}')" class="px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10.5px] font-bold">Edit</button>
          <button type="button" onclick="deleteTracer('${t.id}')" class="px-2 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10.5px] font-bold">Hapus</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openLokerModal() {
  document.getElementById('lokerPerusahaan').value = '';
  document.getElementById('lokerPosisi').value = '';
  document.getElementById('lokerBatas').value = '';
  document.getElementById('lokerKontak').value = '';
  openModal('modalLoker');
}

function submitLoker(e) {
  e.preventDefault();
  humasState.loker.unshift({
    id: 'LOK-' + Date.now(),
    perusahaan: document.getElementById('lokerPerusahaan').value.trim(),
    posisi: document.getElementById('lokerPosisi').value.trim(),
    prodi: document.getElementById('lokerProdi').value,
    batas: document.getElementById('lokerBatas').value,
    kontak: document.getElementById('lokerKontak').value.trim()
  });
  saveHumasState();
  closeModal('modalLoker');
  renderAll();
}

function deleteLoker(id) {
  if (!confirm('Hapus lowongan ini?')) return;
  humasState.loker = humasState.loker.filter(x => x.id !== id);
  saveHumasState();
  renderAll();
}

function openTracerModal(id) {
  const item = id ? tracerList.find(t => t.id === id) : null;
  document.getElementById('tracerId').value = item ? item.id : '';
  document.getElementById('tracerNama').value = item ? item.nama : '';
  document.getElementById('tracerTahun').value = item ? item.tahun : String(new Date().getFullYear());
  document.getElementById('tracerProdi').value = item ? (item.prodi || 'HTL') : 'HTL';
  document.getElementById('tracerStatus').value = item ? item.status : 'Bekerja';
  document.getElementById('tracerInstansi').value = item ? item.instansi : '';
  document.getElementById('tracerKontak').value = item ? (item.kontak || '') : '';
  openModal('modalTracer');
}

function submitTracer(e) {
  e.preventDefault();
  const id = document.getElementById('tracerId').value;
  const obj = {
    id: id || ('ALM-' + Date.now()),
    tahun: document.getElementById('tracerTahun').value.trim(),
    nama: document.getElementById('tracerNama').value.trim(),
    prodi: document.getElementById('tracerProdi').value,
    status: document.getElementById('tracerStatus').value,
    instansi: document.getElementById('tracerInstansi').value.trim(),
    kontak: document.getElementById('tracerKontak').value.trim()
  };
  if (id) {
    const idx = tracerList.findIndex(t => t.id === id);
    if (idx >= 0) tracerList[idx] = { ...tracerList[idx], ...obj };
  } else {
    tracerList.unshift(obj);
  }
  saveTracerShared();
  closeModal('modalTracer');
  renderAll();
}

function deleteTracer(id) {
  if (!confirm('Hapus data tracer alumni ini?')) return;
  tracerList = tracerList.filter(t => t.id !== id);
  saveTracerShared();
  renderAll();
}

function syncAlumniFromKesiswaan() {
  const alumni = getKesiswaanStudents().filter(s => s.status === 'alumni' || String(s.kelas || '').toLowerCase() === 'alumni');
  if (alumni.length === 0) {
    alert('Belum ada siswa berstatus Alumni di SIM Kesiswaan. Gunakan tombol "Luluskan Kelas XII ke Alumni" di SIM Kesiswaan saat kelulusan.');
    return;
  }
  let added = 0;
  const existingNis = new Set(tracerList.map(t => String(t.nis || '')));
  alumni.forEach(s => {
    if (existingNis.has(String(s.nis))) return;
    tracerList.push({
      id: 'ALM-' + s.nis,
      nis: s.nis,
      tahun: String(new Date().getFullYear()),
      nama: s.nama,
      prodi: s.prodi || 'HTL',
      status: 'Mencari Kerja',
      instansi: 'Baru Lulus (Menunggu Update Tracer)',
      kontak: s.wa || ''
    });
    added++;
  });
  saveTracerShared();
  renderAll();
  alert(`Sinkronisasi selesai! ${added} alumni baru ditarik dari SIM Kesiswaan.`);
}

function exportTracerExcel() {
  if (typeof XLSX === 'undefined') { alert('Library Excel belum termuat (cek koneksi internet).'); return; }
  const rows = tracerList.map((t, i) => ({
    No: i + 1,
    Angkatan: t.tahun,
    NIS: t.nis || '-',
    Nama_Alumni: t.nama,
    Prodi: t.prodi || '-',
    Status_BMW: t.status,
    Instansi_Kampus_Usaha: t.instansi,
    Kontak_WA: t.kontak || '-'
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Tracer_Alumni_BMW');
  XLSX.writeFile(wb, `TRACER_STUDY_ALUMNI_SMKM_${new Date().toISOString().split('T')[0]}.xlsx`);
}

// =========================================================================
// 6. PUBLIKASI, BUKU TAMU & LAPORAN TAHUNAN
// =========================================================================
function renderPublikasiView() {
  const tamuBox = document.getElementById('tamuListBox');
  const tamus = humasState.tamu || [];
  tamuBox.innerHTML = tamus.length === 0
    ? '<div class="py-6 text-center text-slate-400">Belum ada kunjungan tamu tercatat.</div>'
    : tamus.map(t => `
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <div>
          <div class="font-bold text-slate-900">${t.nama} <span class="font-normal text-slate-500">(${t.instansi})</span></div>
          <div class="text-[11px] text-slate-500">${t.tanggal} &bull; ${t.keperluan || '-'}</div>
        </div>
        <button type="button" onclick="deleteTamu('${t.id}')" class="text-[10.5px] font-bold text-rose-600">Hapus</button>
      </div>
    `).join('');

  const pubBox = document.getElementById('publikasiListBox');
  const pubs = humasState.publikasi || [];
  pubBox.innerHTML = pubs.length === 0
    ? '<div class="py-6 text-center text-slate-400">Belum ada agenda publikasi/konten.</div>'
    : pubs.map(p => `
      <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <div>
          <div class="font-bold text-slate-900">${p.judul}</div>
          <div class="text-[11px] text-slate-500">${p.tanggal} &bull; ${p.kanal} &bull; <strong class="text-emerald-700">${p.status}</strong></div>
        </div>
        <button type="button" onclick="deletePublikasi('${p.id}')" class="text-[10.5px] font-bold text-rose-600">Hapus</button>
      </div>
    `).join('');
}

function openTamuModal() {
  document.getElementById('tamuTanggal').value = new Date().toISOString().split('T')[0];
  document.getElementById('tamuNama').value = '';
  document.getElementById('tamuInstansi').value = '';
  document.getElementById('tamuKeperluan').value = '';
  openModal('modalTamu');
}

function submitTamu(e) {
  e.preventDefault();
  humasState.tamu.unshift({
    id: 'TM-' + Date.now(),
    tanggal: document.getElementById('tamuTanggal').value,
    nama: document.getElementById('tamuNama').value.trim(),
    instansi: document.getElementById('tamuInstansi').value.trim(),
    keperluan: document.getElementById('tamuKeperluan').value.trim()
  });
  saveHumasState();
  closeModal('modalTamu');
  renderAll();
}

function deleteTamu(id) {
  humasState.tamu = humasState.tamu.filter(x => x.id !== id);
  saveHumasState();
  renderAll();
}

function openPublikasiModal() {
  document.getElementById('pubTanggal').value = new Date().toISOString().split('T')[0];
  document.getElementById('pubJudul').value = '';
  openModal('modalPublikasi');
}

function submitPublikasi(e) {
  e.preventDefault();
  humasState.publikasi.unshift({
    id: 'PB-' + Date.now(),
    tanggal: document.getElementById('pubTanggal').value,
    kanal: document.getElementById('pubKanal').value,
    judul: document.getElementById('pubJudul').value.trim(),
    status: document.getElementById('pubStatus').value
  });
  saveHumasState();
  closeModal('modalPublikasi');
  renderAll();
}

function deletePublikasi(id) {
  humasState.publikasi = humasState.publikasi.filter(x => x.id !== id);
  saveHumasState();
  renderAll();
}

function printLaporanTahunanHumas() {
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:11px;color:#0f172a;line-height:1.5;">
      <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:12px;">
        <div style="font-size:14px;font-weight:900;">LAPORAN KINERJA KAUR HUMAS &amp; HUBUNGAN INDUSTRI (HUBIN)</div>
        <div style="font-size:11px;font-weight:bold;">SMK MUHAMMADIYAH DENPASAR &bull; TA ${getGlobalTA()}</div>
      </div>
      <p><strong>1. Rekap Kemitraan DUDIKA:</strong> ${humasState.dudika.length} Mitra Industri terdaftar.</p>
      <p><strong>2. Pelaksanaan PKL Siswa:</strong> ${humasState.pkl.length} penempatan siswa tercatat.</p>
      <p><strong>3. Program Link &amp; Match:</strong> ${humasState.linkMatch.length} kegiatan (Guru Tamu / Magang Guru / Sinkronisasi Kurikulum).</p>
      <p><strong>4. BKK &amp; Tracer Study Alumni (BMW):</strong> ${humasState.loker.length} lowongan kerja &amp; ${tracerList.length} alumni terdata.</p>
      <p><strong>5. Publikasi &amp; Buku Tamu:</strong> ${humasState.publikasi.length} publikasi &amp; ${humasState.tamu.length} kunjungan instansi.</p>
      <div style="display:flex;justify-content:space-between;margin-top:30px;padding:0 20px;">
        <div style="text-align:center;">Mengetahui,<br>Kepala SMK Muhammadiyah Denpasar<br><br><br><br>___________________________</div>
        <div style="text-align:center;">Denpasar, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Kaur Humas &amp; Hubin,<br><br><br><br>___________________________</div>
      </div>
    </div>
  `;
  document.getElementById('printHumasArea').innerHTML = html;
  window.print();
}

function backupHumasJson() {
  const tgl = new Date().toISOString().split('T')[0];
  const blob = new Blob([JSON.stringify({ humasState, tracerList }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `BACKUP_HUMAS_HUBIN_SMKM_${tgl}.json`;
  a.click();
}

function restoreHumasJson(e) {
  const f = e.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      if (parsed.humasState) humasState = parsed.humasState;
      if (Array.isArray(parsed.tracerList)) tracerList = parsed.tracerList;
      saveHumasState();
      saveTracerShared();
      renderAll();
      alert('Restore data SIM Humas & BKK berhasil!');
    } catch (err) { alert('Gagal restore: ' + err.message); }
  };
  reader.readAsText(f);
}

window.addEventListener('storage', () => { loadHumasState(); renderAll(); });
window.addEventListener('DOMContentLoaded', () => {
  loadHumasState();
  const hashTab = (window.location.hash || '').replace('#', '');
  if (['dashboard', 'dudika', 'pkl', 'linkmatch', 'bkk', 'publikasi'].includes(hashTab)) {
    switchHumasTab(hashTab);
  } else {
    renderAll();
  }
});
