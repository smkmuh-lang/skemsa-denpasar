import { DB } from '../db.js';
import { uid, showToast, openModal, closeModal, escapeHTML, nl2br, exportWordDoc, printHTMLContent, exportCSV } from '../utils.js';

let activeTab = 'modul';

export function renderPerangkatAjar(container, initialTab) {
  if (initialTab) activeTab = initialTab;
  const db = DB.get();

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Perangkat Ajar & Asesmen SMK</h1>
          <p class="text-sm text-slate-500">Penyusunan Modul Ajar, LKPD Praktikum/K3LH, serta Asesmen & Rekap Nilai KKTP.</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        ${[
          { id: 'modul', label: `Modul Ajar (${db.modulAjarList.length})` },
          { id: 'lkpd', label: `LKPD (${db.lkpdList.length})` },
          { id: 'asesmen', label: `Asesmen & Nilai (${db.assessments.length})` }
        ].map(t => `
          <button data-patab="${t.id}" class="px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${activeTab === t.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <div id="pa-content"></div>
    </div>
  `;

  container.querySelectorAll('[data-patab]').forEach(b => {
    b.onclick = () => {
      activeTab = b.getAttribute('data-patab');
      renderPerangkatAjar(container);
      if (window.lucide) window.lucide.createIcons();
    };
  });

  const el = document.getElementById('pa-content');
  if (activeTab === 'modul') renderModulAjar(el, db, container);
  else if (activeTab === 'lkpd') renderLKPD(el, db, container);
  else renderAsesmen(el, db, container);
}

function renderModulAjar(el, db, root) {
  el.innerHTML = `
    <div class="space-y-4">
      <div class="flex justify-end">
        <button id="btn-add-modul" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm cursor-pointer">+ Buat Modul Ajar Baru</button>
      </div>
      <div class="grid grid-cols-1 gap-4">
        ${db.modulAjarList.map(m => `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2 mb-1">
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">${escapeHTML(m.faseKelas)}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">${escapeHTML(m.modelPembelajaran)}</span>
                </div>
                <h3 class="text-lg font-bold text-slate-900">${escapeHTML(m.judul)}</h3>
                <p class="text-xs text-slate-500 mt-0.5">Mapel: ${escapeHTML(m.mapel)} • Penyusun: ${escapeHTML(m.penyusun)} • ${escapeHTML(m.alokasiWaktu)}</p>
              </div>
              <div class="flex flex-wrap gap-2 shrink-0">
                <button data-view-ma="${m.id}" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer">Pratinjau & Cetak</button>
                <button data-word-ma="${m.id}" class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold cursor-pointer">Word (.doc)</button>
                <button data-del-ma="${m.id}" class="px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs cursor-pointer">Hapus</button>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-700">
              <div><span class="font-bold text-emerald-800">Tujuan Pembelajaran:</span> ${escapeHTML(m.tujuanPembelajaran)}</div>
              <div><span class="font-bold text-emerald-800">Pemahaman Bermakna:</span> ${escapeHTML(m.pemahamanBermakna)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const buildModulHTML = (m) => `
    <div class="kop">
      <h2 style="margin:0;">MODUL AJAR KURIKULUM MERDEKA (SMK PK)</h2>
      <p style="margin:4px 0 0;">${escapeHTML(db.school.nama)} • TA ${escapeHTML(db.school.tahunAjaran)}</p>
    </div>
    <h3>A. Informasi Umum</h3>
    <table>
      <tr><th style="width:28%">Judul Modul</th><td>${escapeHTML(m.judul)}</td></tr>
      <tr><th>Mata Pelajaran</th><td>${escapeHTML(m.mapel)}</td></tr>
      <tr><th>Fase / Kelas</th><td>${escapeHTML(m.faseKelas)}</td></tr>
      <tr><th>Penyusun</th><td>${escapeHTML(m.penyusun)}</td></tr>
      <tr><th>Alokasi Waktu</th><td>${escapeHTML(m.alokasiWaktu)}</td></tr>
      <tr><th>Model Pembelajaran</th><td>${escapeHTML(m.modelPembelajaran)}</td></tr>
      <tr><th>Profil Pelajar & Karakter</th><td>${escapeHTML(m.profilPelajar)}</td></tr>
      <tr><th>Kompetensi Awal</th><td>${escapeHTML(m.kompetensiAwal)}</td></tr>
      <tr><th>Sarana & Prasarana</th><td>${escapeHTML(m.saranaPrasarana)}</td></tr>
    </table>
    <h3>B. Komponen Inti</h3>
    <table>
      <tr><th style="width:28%">Tujuan Pembelajaran</th><td>${escapeHTML(m.tujuanPembelajaran)}</td></tr>
      <tr><th>Pemahaman Bermakna</th><td>${escapeHTML(m.pemahamanBermakna)}</td></tr>
      <tr><th>Pertanyaan Pemantik</th><td>${escapeHTML(m.pertanyaanPemantik)}</td></tr>
      <tr><th>Kegiatan Pendahuluan</th><td>${nl2br(m.kegiatanPendahuluan)}</td></tr>
      <tr><th>Kegiatan Inti</th><td>${nl2br(m.kegiatanInti)}</td></tr>
      <tr><th>Kegiatan Penutup</th><td>${nl2br(m.kegiatanPenutup)}</td></tr>
      <tr><th>Asesmen</th><td>${escapeHTML(m.asesmen)}</td></tr>
      <tr><th>Pengayaan & Remedial</th><td>${escapeHTML(m.pengayaanRemedial)}</td></tr>
    </table>
  `;

  el.querySelectorAll('[data-view-ma]').forEach(b => {
    b.onclick = () => {
      const m = db.modulAjarList.find(x => x.id === b.getAttribute('data-view-ma'));
      if (m) printHTMLContent(m.judul, buildModulHTML(m));
    };
  });
  el.querySelectorAll('[data-word-ma]').forEach(b => {
    b.onclick = () => {
      const m = db.modulAjarList.find(x => x.id === b.getAttribute('data-word-ma'));
      if (m) exportWordDoc(`Modul-Ajar-${m.id}.doc`, m.judul, buildModulHTML(m));
    };
  });
  el.querySelectorAll('[data-del-ma]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-ma');
      DB.update(d => { d.modulAjarList = d.modulAjarList.filter(x => x.id !== id); });
      renderPerangkatAjar(root);
    };
  });

  document.getElementById('btn-add-modul').onclick = () => {
    openModal('Buat Modul Ajar SMK Muhammadiyah', `
      <form id="form-ma" class="space-y-3">
        <div><label class="text-xs font-semibold">Judul Modul Ajar</label><input name="judul" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Mata Pelajaran</label><select name="mapel" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.subjects.map(s => `<option>${escapeHTML(s.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Fase / Kelas</label><input name="faseKelas" value="Fase E / X PPLG 1" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Penyusun</label><select name="penyusun" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.teachers.map(t => `<option>${escapeHTML(t.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Alokasi Waktu</label><input name="alokasiWaktu" value="8 JP (2 Pertemuan)" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div><label class="text-xs font-semibold">Model Pembelajaran</label><input name="modelPembelajaran" value="Project Based Learning (PjBL)" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Tujuan Pembelajaran</label><textarea name="tujuanPembelajaran" rows="2" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div><label class="text-xs font-semibold">Pemahaman Bermakna & Pertanyaan Pemantik</label><textarea name="pemahamanBermakna" rows="2" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div><label class="text-xs font-semibold">Kegiatan Inti (Langkah Pembelajaran)</label><textarea name="kegiatanInti" rows="3" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-ma" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan Modul Ajar</button>
        </div>
      </form>
    `, 'max-w-3xl');
    document.getElementById('cancel-ma').onclick = closeModal;
    document.getElementById('form-ma').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.modulAjarList.unshift({
          id: uid('MA'),
          judul: fd.get('judul'),
          mapel: fd.get('mapel'),
          faseKelas: fd.get('faseKelas'),
          penyusun: fd.get('penyusun'),
          alokasiWaktu: fd.get('alokasiWaktu'),
          modelPembelajaran: fd.get('modelPembelajaran'),
          profilPelajar: 'Beriman & Bertakwa, Bernalar Kritis, Kreatif, Etos Kerja Muhammadiyah',
          kompetensiAwal: 'Siswa memahami materi prasyarat dasar.',
          saranaPrasarana: 'Ruang Kelas/Lab SMK, Proyektor, LKPD.',
          tujuanPembelajaran: fd.get('tujuanPembelajaran'),
          pemahamanBermakna: fd.get('pemahamanBermakna') || '-',
          pertanyaanPemantik: 'Bagaimana penerapan materi ini di dunia kerja/industri?',
          kegiatanPendahuluan: '1. Salam, doa & tadarus 5 menit.\n2. Apersepsi & penyampaian tujuan.',
          kegiatanInti: fd.get('kegiatanInti'),
          kegiatanPenutup: '1. Refleksi pembelajaran & doa penutup.',
          asesmen: 'Formatif & Sumatif berbasis proyek.',
          pengayaanRemedial: 'Bimbingan klinik bagi siswa di bawah KKTP.'
        });
      });
      closeModal();
      showToast('Modul Ajar berhasil disimpan.');
      renderPerangkatAjar(root);
    };
  };
}

function renderLKPD(el, db, root) {
  el.innerHTML = `
    <div class="space-y-4">
      <div class="flex justify-end">
        <button id="btn-add-lkpd" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm cursor-pointer">+ Buat LKPD Baru</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${db.lkpdList.map(l => `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">${escapeHTML(l.kelas)} • ${escapeHTML(l.mapel)}</span>
              <h3 class="font-bold text-slate-900 text-base mt-2">${escapeHTML(l.judul)}</h3>
              <p class="text-xs text-slate-600 mt-2"><span class="font-semibold">Tujuan:</span> ${escapeHTML(l.tujuan)}</p>
              <p class="text-xs text-amber-800 bg-amber-50 p-2 rounded-lg mt-2"><span class="font-bold">K3LH:</span> ${escapeHTML(l.k3lh)}</p>
            </div>
            <div class="flex gap-2 mt-4 pt-3 border-t border-slate-100">
              <button data-print-lkpd="${l.id}" class="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer">Cetak LKPD</button>
              <button data-word-lkpd="${l.id}" class="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg cursor-pointer">Word (.doc)</button>
              <button data-del-lkpd="${l.id}" class="ml-auto text-rose-500 text-xs cursor-pointer">Hapus</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const buildLKPDHTML = (l) => `
    <div class="kop">
      <h2 style="margin:0;">LEMBAR KERJA PESERTA DIDIK (LKPD)</h2>
      <p style="margin:4px 0 0;">${escapeHTML(db.school.nama)} • ${escapeHTML(l.mapel)} (${escapeHTML(l.kelas)})</p>
    </div>
    <h3>${escapeHTML(l.judul)}</h3>
    <table>
      <tr><th style="width:25%">Nama / Kelompok</th><td>....................................................................</td></tr>
      <tr><th>Tujuan Praktikum</th><td>${escapeHTML(l.tujuan)}</td></tr>
      <tr><th>Alat & Bahan</th><td>${escapeHTML(l.alatBahan)}</td></tr>
      <tr><th>Keselamatan Kerja (K3LH)</th><td>${escapeHTML(l.k3lh)}</td></tr>
    </table>
    <h3>Langkah Kerja</h3>
    <p>${nl2br(l.langkahKerja)}</p>
    <h3>Pertanyaan Analisis</h3>
    <p>${nl2br(l.pertanyaanAnalisis)}</p>
    <h3>Rubrik Penilaian</h3>
    <p>${escapeHTML(l.rubrik)}</p>
  `;

  el.querySelectorAll('[data-print-lkpd]').forEach(b => {
    b.onclick = () => {
      const l = db.lkpdList.find(x => x.id === b.getAttribute('data-print-lkpd'));
      if (l) printHTMLContent(l.judul, buildLKPDHTML(l));
    };
  });
  el.querySelectorAll('[data-word-lkpd]').forEach(b => {
    b.onclick = () => {
      const l = db.lkpdList.find(x => x.id === b.getAttribute('data-word-lkpd'));
      if (l) exportWordDoc(`LKPD-${l.id}.doc`, l.judul, buildLKPDHTML(l));
    };
  });
  el.querySelectorAll('[data-del-lkpd]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-lkpd');
      DB.update(d => { d.lkpdList = d.lkpdList.filter(x => x.id !== id); });
      renderPerangkatAjar(root);
    };
  });

  document.getElementById('btn-add-lkpd').onclick = () => {
    openModal('Buat LKPD Baru', `
      <form id="form-lkpd" class="space-y-3">
        <div><label class="text-xs font-semibold">Judul LKPD</label><input name="judul" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Mapel</label><select name="mapel" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.subjects.map(s => `<option>${escapeHTML(s.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Kelas</label><select name="kelas" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.classes.map(c => `<option>${escapeHTML(c.nama)}</option>`).join('')}</select></div>
        </div>
        <div><label class="text-xs font-semibold">Tujuan</label><input name="tujuan" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Alat & Bahan</label><input name="alatBahan" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Prosedur K3LH</label><input name="k3lh" value="Gunakan APD standar lab/bengkel dan jaga kerapian area kerja." class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Langkah Kerja</label><textarea name="langkahKerja" rows="3" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div><label class="text-xs font-semibold">Pertanyaan Analisis</label><textarea name="pertanyaanAnalisis" rows="2" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-lkpd" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan LKPD</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-lkpd').onclick = closeModal;
    document.getElementById('form-lkpd').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.lkpdList.unshift({
          id: uid('LKPD'),
          judul: fd.get('judul'),
          mapel: fd.get('mapel'),
          kelas: fd.get('kelas'),
          tujuan: fd.get('tujuan'),
          alatBahan: fd.get('alatBahan'),
          k3lh: fd.get('k3lh'),
          langkahKerja: fd.get('langkahKerja'),
          pertanyaanAnalisis: fd.get('pertanyaanAnalisis') || '-',
          rubrik: 'Ketepatan Prosedur (40%), Hasil Kerja (40%), K3LH & Sikap (20%)'
        });
      });
      closeModal();
      showToast('LKPD berhasil dibuat.');
      renderPerangkatAjar(root);
    };
  };
}

function renderAsesmen(el, db, root) {
  el.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-slate-800">Daftar Asesmen</h2>
          <button id="btn-add-as" class="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg cursor-pointer">+ Tambah</button>
        </div>
        <div class="space-y-2.5">
          ${db.assessments.map(a => `
            <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
              <div class="flex items-center justify-between">
                <span class="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[11px] font-bold">${escapeHTML(a.jenis)}</span>
                <span class="text-xs font-mono text-slate-500">KKTP: ${a.kktp}</span>
              </div>
              <div class="font-bold text-sm text-slate-800 mt-1">${escapeHTML(a.judul)}</div>
              <div class="text-xs text-slate-500">${escapeHTML(a.mapel)} • ${escapeHTML(a.kelas)}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 class="font-bold text-slate-800">Rekap Nilai & Ketuntasan (KKTP)</h2>
          <div class="flex gap-2">
            <button id="btn-add-grade" class="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg cursor-pointer">+ Input Nilai</button>
            <button id="btn-export-grades" class="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer">Export CSV</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="bg-slate-50 text-slate-600 uppercase">
              <tr><th class="p-3">Siswa</th><th class="p-3">Asesmen</th><th class="p-3 text-center">Nilai</th><th class="p-3">Status KKTP</th><th class="p-3">Catatan</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${db.grades.map(g => {
                const st = db.students.find(s => s.id === g.studentId) || { nama: 'Siswa', kelas: '-' };
                const as = db.assessments.find(a => a.id === g.assessmentId) || { judul: '-', kktp: 75 };
                const tuntas = g.nilai >= as.kktp;
                return `
                  <tr>
                    <td class="p-3 font-semibold text-slate-800">${escapeHTML(st.nama)}<div class="text-slate-400 font-normal">${escapeHTML(st.kelas)}</div></td>
                    <td class="p-3">${escapeHTML(as.judul)}</td>
                    <td class="p-3 text-center font-extrabold text-sm ${tuntas ? 'text-emerald-700' : 'text-rose-600'}">${g.nilai}</td>
                    <td class="p-3"><span class="px-2 py-0.5 rounded-full font-bold ${tuntas ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${tuntas ? 'Tuntas' : 'Perlu Remedial'}</span></td>
                    <td class="p-3 text-slate-600">${escapeHTML(g.catatan)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-export-grades').onclick = () => {
    const rows = db.grades.map(g => {
      const st = db.students.find(s => s.id === g.studentId) || {};
      const as = db.assessments.find(a => a.id === g.assessmentId) || {};
      return { Siswa: st.nama || '', Kelas: st.kelas || '', Asesmen: as.judul || '', Nilai: g.nilai, KKTP: as.kktp || 75, Catatan: g.catatan };
    });
    exportCSV('rekap-nilai-smk-muhammadiyah.csv', rows);
  };

  document.getElementById('btn-add-as').onclick = () => {
    openModal('Tambah Asesmen Baru', `
      <form id="form-as" class="space-y-3">
        <div><label class="text-xs font-semibold">Judul Asesmen</label><input name="judul" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Mapel</label><select name="mapel" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.subjects.map(s => `<option>${escapeHTML(s.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Kelas</label><select name="kelas" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.classes.map(c => `<option>${escapeHTML(c.nama)}</option>`).join('')}</select></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Jenis</label><select name="jenis" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>Formatif</option><option>Sumatif</option><option>Diagnostik</option><option>UKK</option></select></div>
          <div><label class="text-xs font-semibold">KKTP</label><input type="number" name="kktp" value="75" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-as" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-as').onclick = closeModal;
    document.getElementById('form-as').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.assessments.unshift({ id: uid('AS'), judul: fd.get('judul'), mapel: fd.get('mapel'), kelas: fd.get('kelas'), jenis: fd.get('jenis'), kktp: parseInt(fd.get('kktp'), 10) || 75, tanggal: new Date().toISOString().slice(0, 10) });
      });
      closeModal();
      showToast('Asesmen ditambahkan.');
      renderPerangkatAjar(root);
    };
  };

  document.getElementById('btn-add-grade').onclick = () => {
    openModal('Input Nilai Siswa', `
      <form id="form-grade" class="space-y-3">
        <div><label class="text-xs font-semibold">Pilih Asesmen</label><select name="assessmentId" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.assessments.map(a => `<option value="${a.id}">${escapeHTML(a.judul)} (${escapeHTML(a.kelas)})</option>`).join('')}</select></div>
        <div><label class="text-xs font-semibold">Pilih Siswa</label><select name="studentId" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.students.map(s => `<option value="${s.id}">${escapeHTML(s.nama)} - ${escapeHTML(s.kelas)}</option>`).join('')}</select></div>
        <div><label class="text-xs font-semibold">Nilai (0-100)</label><input type="number" min="0" max="100" name="nilai" required value="85" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Catatan Guru</label><input name="catatan" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="Contoh: Tuntas dengan baik"></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-gr" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan Nilai</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-gr').onclick = closeModal;
    document.getElementById('form-grade').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.grades.unshift({ id: uid('GR'), assessmentId: fd.get('assessmentId'), studentId: fd.get('studentId'), nilai: parseInt(fd.get('nilai'), 10), catatan: fd.get('catatan') || '-' });
      });
      closeModal();
      showToast('Nilai berhasil disimpan.');
      renderPerangkatAjar(root);
    };
  };
}
