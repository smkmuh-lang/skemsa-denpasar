import { DB } from '../db.js';
import { uid, showToast, openModal, closeModal, escapeHTML, exportWordDoc, printHTMLContent } from '../utils.js';

let curTab = 'cp';

export function renderKurikulum(container) {
  const db = DB.get();

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Perencanaan Kurikulum Merdeka SMK</h1>
          <p class="text-sm text-slate-500">Alur terpadu: CP → ATP → Prota → Promes (otomatis sinkron dengan Kalender Pendidikan).</p>
        </div>
        <div class="flex gap-2">
          <button id="btn-print-kur" class="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="printer" class="w-4 h-4"></i> Cetak / PDF
          </button>
          <button id="btn-word-kur" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="file-down" class="w-4 h-4"></i> Export Word
          </button>
        </div>
      </div>

      <!-- Sub-Navigation Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        ${[
          { id: 'cp', label: '1. Capaian Pembelajaran (CP)' },
          { id: 'atp', label: '2. Alur Tujuan Pembelajaran (ATP)' },
          { id: 'prota', label: '3. Program Tahunan (Prota)' },
          { id: 'promes', label: '4. Program Semester (Promes)' }
        ].map(t => `
          <button data-ktab="${t.id}" class="px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${curTab === t.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <div id="kur-content"></div>
    </div>
  `;

  container.querySelectorAll('[data-ktab]').forEach(b => {
    b.onclick = () => {
      curTab = b.getAttribute('data-ktab');
      renderKurikulum(container);
      if (window.lucide) window.lucide.createIcons();
    };
  });

  const contentEl = document.getElementById('kur-content');
  if (curTab === 'cp') renderCP(contentEl, db, container);
  else if (curTab === 'atp') renderATP(contentEl, db, container);
  else if (curTab === 'prota') renderProta(contentEl, db);
  else renderPromes(contentEl, db, container);

  document.getElementById('btn-print-kur').onclick = () => {
    printHTMLContent(`Dokumen ${curTab.toUpperCase()} - ${db.school.nama}`, contentEl.innerHTML);
  };
  document.getElementById('btn-word-kur').onclick = () => {
    exportWordDoc(`${curTab}-smk-muhammadiyah.doc`, curTab.toUpperCase(), contentEl.innerHTML);
  };
}

function renderCP(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-slate-800">Daftar Capaian Pembelajaran (CP) BSKAP</h2>
        <button id="btn-add-cp" class="px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 cursor-pointer">+ Tambah CP</button>
      </div>
      <div class="space-y-3">
        ${db.cpList.map(cp => `
          <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Fase ${escapeHTML(cp.fase)}</span>
                <span class="font-bold text-slate-800 text-sm">${escapeHTML(cp.mapel)}</span>
                <span class="text-xs text-slate-500">• Elemen: ${escapeHTML(cp.elemen)}</span>
              </div>
              <button data-del-cp="${cp.id}" class="text-rose-500 text-xs hover:underline cursor-pointer">Hapus</button>
            </div>
            <p class="text-sm text-slate-700 mt-2 leading-relaxed">${escapeHTML(cp.deskripsi)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-add-cp').onclick = () => {
    openModal('Tambah Capaian Pembelajaran (CP)', `
      <form id="form-cp" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-semibold">Mata Pelajaran</label>
            <select name="mapel" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              ${db.subjects.map(s => `<option value="${escapeHTML(s.nama)}">${escapeHTML(s.nama)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-xs font-semibold">Fase</label>
            <select name="fase" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>E</option><option>F</option><option>E/F</option></select>
          </div>
        </div>
        <div><label class="text-xs font-semibold">Elemen CP</label><input name="elemen" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Rumusan Deskripsi CP</label><textarea name="deskripsi" rows="4" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-cp" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan CP</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-cp').onclick = closeModal;
    document.getElementById('form-cp').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.cpList.push({ id: uid('CP'), mapel: fd.get('mapel'), fase: fd.get('fase'), elemen: fd.get('elemen'), deskripsi: fd.get('deskripsi') });
      });
      closeModal();
      showToast('CP baru ditambahkan.');
      renderKurikulum(root);
    };
  };

  el.querySelectorAll('[data-del-cp]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-cp');
      DB.update(d => { d.cpList = d.cpList.filter(x => x.id !== id); });
      renderKurikulum(root);
    };
  });
}

function renderATP(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-slate-800">Alur Tujuan Pembelajaran (ATP)</h2>
        <button id="btn-add-atp" class="px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 cursor-pointer">+ Tambah TP ke ATP</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-emerald-50 text-emerald-900 text-xs uppercase">
            <tr>
              <th class="p-3">Kode TP</th>
              <th class="p-3">Mapel & Fase</th>
              <th class="p-3">Tujuan Pembelajaran</th>
              <th class="p-3">Materi Pokok</th>
              <th class="p-3 text-center">JP</th>
              <th class="p-3">Profil Lulusan</th>
              <th class="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.atpList.map(a => `
              <tr>
                <td class="p-3 font-mono font-bold text-emerald-700 text-xs">${escapeHTML(a.kodeTp)}<div class="text-slate-400 font-normal">${escapeHTML(a.semester)}</div></td>
                <td class="p-3 text-xs"><div class="font-semibold text-slate-800">${escapeHTML(a.mapel)}</div><span class="text-slate-500">Fase ${escapeHTML(a.fase)}</span></td>
                <td class="p-3 text-xs text-slate-700 max-w-xs">${escapeHTML(a.tujuan)}</td>
                <td class="p-3 text-xs text-slate-600">${escapeHTML(a.materi)}</td>
                <td class="p-3 text-center font-bold">${a.jp} JP</td>
                <td class="p-3 text-xs text-slate-600">${escapeHTML(a.profil)}</td>
                <td class="p-3 text-right"><button data-del-atp="${a.id}" class="text-rose-500 text-xs hover:underline cursor-pointer">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-add-atp').onclick = () => {
    openModal('Tambah Tujuan Pembelajaran (ATP)', `
      <form id="form-atp" class="space-y-3">
        <div class="grid grid-cols-3 gap-3">
          <div><label class="text-xs font-semibold">Kode TP</label><input name="kodeTp" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="PPLG-11.3"></div>
          <div><label class="text-xs font-semibold">Semester</label><select name="semester" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>Ganjil</option><option>Genap</option></select></div>
          <div><label class="text-xs font-semibold">Alokasi JP</label><input type="number" name="jp" required value="12" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-semibold">Mata Pelajaran</label>
            <select name="mapel" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              ${db.subjects.map(s => `<option value="${escapeHTML(s.nama)}">${escapeHTML(s.nama)}</option>`).join('')}
            </select>
          </div>
          <div><label class="text-xs font-semibold">Fase</label><select name="fase" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>E</option><option>F</option></select></div>
        </div>
        <div><label class="text-xs font-semibold">Rumusan Tujuan Pembelajaran</label><textarea name="tujuan" rows="3" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div><label class="text-xs font-semibold">Materi Pokok</label><input name="materi" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Dimensi Profil Lulusan</label><input name="profil" value="Bernalar Kritis, Kreatif, Amanah" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-atp" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan ATP</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-atp').onclick = closeModal;
    document.getElementById('form-atp').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.atpList.push({
          id: uid('ATP'),
          kodeTp: fd.get('kodeTp'),
          semester: fd.get('semester'),
          jp: parseInt(fd.get('jp'), 10) || 8,
          mapel: fd.get('mapel'),
          fase: fd.get('fase'),
          tujuan: fd.get('tujuan'),
          materi: fd.get('materi'),
          profil: fd.get('profil')
        });
      });
      closeModal();
      showToast('TP berhasil ditambahkan ke ATP.');
      renderKurikulum(root);
    };
  };

  el.querySelectorAll('[data-del-atp]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-atp');
      DB.update(d => { d.atpList = d.atpList.filter(x => x.id !== id); });
      renderKurikulum(root);
    };
  });
}

function renderProta(el, db) {
  const ganjilWeeks = db.effectiveWeeks.filter(w => w.semester === 'Ganjil').reduce((s, w) => s + w.efektif, 0);
  const genapWeeks = db.effectiveWeeks.filter(w => w.semester === 'Genap').reduce((s, w) => s + w.efektif, 0);
  const totalJP = db.atpList.reduce((s, a) => s + a.jp, 0);

  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
      <div class="border-b border-slate-200 pb-4">
        <h2 class="text-lg font-extrabold text-slate-900">PROGRAM TAHUNAN (PROTA) — TA ${escapeHTML(db.school.tahunAjaran)}</h2>
        <p class="text-xs text-slate-500 mt-1">${escapeHTML(db.school.nama)} • Sinkron Otomatis dari Database ATP & Kalender Pendidikan</p>
        <div class="flex flex-wrap gap-3 mt-3">
          <span class="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold">Minggu Efektif Ganjil: ${ganjilWeeks} Minggu</span>
          <span class="px-3 py-1 rounded-lg bg-teal-50 text-teal-800 text-xs font-bold">Minggu Efektif Genap: ${genapWeeks} Minggu</span>
          <span class="px-3 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold">Total Alokasi ATP Terdaftar: ${totalJP} JP</span>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-emerald-50 text-emerald-900 text-xs uppercase">
            <tr>
              <th class="p-3">Semester</th>
              <th class="p-3">Kode TP</th>
              <th class="p-3">Mata Pelajaran</th>
              <th class="p-3">Materi Pokok / Tujuan Pembelajaran</th>
              <th class="p-3 text-center">Alokasi Waktu</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.atpList.map(a => `
              <tr>
                <td class="p-3 font-semibold">${escapeHTML(a.semester)}</td>
                <td class="p-3 font-mono text-xs text-emerald-700">${escapeHTML(a.kodeTp)}</td>
                <td class="p-3 text-xs font-semibold">${escapeHTML(a.mapel)}</td>
                <td class="p-3 text-xs">
                  <div class="font-bold text-slate-800">${escapeHTML(a.materi)}</div>
                  <div class="text-slate-500">${escapeHTML(a.tujuan)}</div>
                </td>
                <td class="p-3 text-center font-bold text-slate-800">${a.jp} JP</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderPromes(el, db, root) {
  const semesterMonths = db.effectiveWeeks.filter(w => w.semester === db.school.semesterAktif);
  const allocs = db.promesAllocations || {};

  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 class="text-lg font-extrabold text-slate-900">PROGRAM SEMESTER (PROMES) — Semester ${escapeHTML(db.school.semesterAktif)}</h2>
          <p class="text-xs text-slate-500">Klik kotak minggu (M1–M4) untuk menandai jadwal pelaksanaan TP berdasarkan minggu efektif Kaldik.</p>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left border border-slate-200">
          <thead class="bg-emerald-50 text-emerald-900">
            <tr>
              <th class="p-2.5 border border-slate-200" rowspan="2">Kode TP & Materi</th>
              <th class="p-2.5 border border-slate-200 text-center" rowspan="2">JP</th>
              ${semesterMonths.map(m => `<th class="p-2 border border-slate-200 text-center" colspan="4">${escapeHTML(m.bulan.split(' ')[0])} <span class="text-[10px] font-normal">(${m.efektif} mg)</span></th>`).join('')}
            </tr>
            <tr>
              ${semesterMonths.map(() => `
                <th class="p-1 border border-slate-200 text-center w-7">M1</th>
                <th class="p-1 border border-slate-200 text-center w-7">M2</th>
                <th class="p-1 border border-slate-200 text-center w-7">M3</th>
                <th class="p-1 border border-slate-200 text-center w-7">M4</th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${db.atpList.map(a => {
              const checked = allocs[a.id] || [];
              return `
                <tr>
                  <td class="p-2.5 border border-slate-200">
                    <span class="font-mono font-bold text-emerald-700">${escapeHTML(a.kodeTp)}</span>
                    <div class="text-slate-600 truncate max-w-[200px]">${escapeHTML(a.materi)}</div>
                  </td>
                  <td class="p-2.5 border border-slate-200 text-center font-bold">${a.jp}</td>
                  ${semesterMonths.map(m => [1, 2, 3, 4].map(wk => {
                    const key = `${m.bulan}-M${wk}`;
                    const isChecked = checked.includes(key);
                    return `
                      <td class="p-1 border border-slate-200 text-center">
                        <button data-promes-atp="${a.id}" data-promes-key="${key}" class="w-6 h-6 rounded ${isChecked ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 hover:bg-emerald-100 text-slate-400'} cursor-pointer">
                          ${isChecked ? '✓' : '·'}
                        </button>
                      </td>
                    `;
                  }).join('')).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-promes-atp]').forEach(btn => {
    btn.onclick = () => {
      const atpId = btn.getAttribute('data-promes-atp');
      const key = btn.getAttribute('data-promes-key');
      DB.update(d => {
        if (!d.promesAllocations) d.promesAllocations = {};
        const arr = d.promesAllocations[atpId] || [];
        if (arr.includes(key)) {
          d.promesAllocations[atpId] = arr.filter(x => x !== key);
        } else {
          d.promesAllocations[atpId] = [...arr, key];
        }
      });
      renderKurikulum(root);
    };
  });
}
