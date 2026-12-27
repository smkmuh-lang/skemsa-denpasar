import { DB } from '../db.js';
import { uid, showToast, openModal, closeModal, escapeHTML, nl2br, printHTMLContent, exportWordDoc } from '../utils.js';

export function renderKokurikuler(container) {
  const db = DB.get();

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Perencanaan Kegiatan Kokurikuler</h1>
          <p class="text-sm text-slate-500">Proyek P5 Kebekerjaan SMK & Kokurikuler Khas Muhammadiyah (Hizbul Wathan, Tapak Suci, IPM, Al-Ma'un).</p>
        </div>
        <button id="btn-add-koku" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm cursor-pointer">
          + Rencanakan Kegiatan Kokurikuler
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        ${db.kokurikulerList.map(k => `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">${escapeHTML(k.jenis)}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">${escapeHTML(k.status)}</span>
              </div>
              <h3 class="text-lg font-extrabold text-slate-900 mt-2">${escapeHTML(k.nama)}</h3>
              <p class="text-xs text-slate-500 mt-0.5">Tema: ${escapeHTML(k.tema)} • Sasaran: ${escapeHTML(k.sasaran)}</p>
              <div class="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                <div><span class="font-bold text-slate-700">Dimensi Profil:</span> ${escapeHTML(k.dimensi)}</div>
                <div><span class="font-bold text-slate-700">Jadwal:</span> ${escapeHTML(k.jadwal)}</div>
                <div><span class="font-bold text-slate-700">Koordinator:</span> ${escapeHTML(k.koordinator)}</div>
                <div><span class="font-bold text-slate-700">Anggaran:</span> ${escapeHTML(k.anggaran)}</div>
              </div>
              <div class="mt-3 text-xs text-slate-700">
                <div class="font-bold text-emerald-800 mb-1">Alur Tahapan Pelaksanaan:</div>
                <div class="leading-relaxed">${nl2br(k.tahapan)}</div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
              <button data-print-koku="${k.id}" class="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer">Cetak Proposal</button>
              <button data-word-koku="${k.id}" class="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg cursor-pointer">Word (.doc)</button>
              <button data-del-koku="${k.id}" class="ml-auto text-rose-500 text-xs cursor-pointer">Hapus</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const buildKokuHTML = (k) => `
    <div class="kop">
      <h2 style="margin:0;">PERENCANAAN KEGIATAN KOKURIKULER</h2>
      <p style="margin:4px 0 0;">${escapeHTML(db.school.nama)} • TA ${escapeHTML(db.school.tahunAjaran)}</p>
    </div>
    <table>
      <tr><th style="width:28%">Nama Kegiatan</th><td><strong>${escapeHTML(k.nama)}</strong></td></tr>
      <tr><th>Jenis / Program</th><td>${escapeHTML(k.jenis)}</td></tr>
      <tr><th>Tema</th><td>${escapeHTML(k.tema)}</td></tr>
      <tr><th>Dimensi Profil</th><td>${escapeHTML(k.dimensi)}</td></tr>
      <tr><th>Sasaran Peserta</th><td>${escapeHTML(k.sasaran)}</td></tr>
      <tr><th>Jadwal Pelaksanaan</th><td>${escapeHTML(k.jadwal)}</td></tr>
      <tr><th>Koordinator</th><td>${escapeHTML(k.koordinator)}</td></tr>
      <tr><th>Estimasi Anggaran</th><td>${escapeHTML(k.anggaran)}</td></tr>
      <tr><th>Alur Tahapan</th><td>${nl2br(k.tahapan)}</td></tr>
      <tr><th>Rubrik Penilaian</th><td>${escapeHTML(k.rubrik)}</td></tr>
    </table>
  `;

  container.querySelectorAll('[data-print-koku]').forEach(b => {
    b.onclick = () => {
      const k = db.kokurikulerList.find(x => x.id === b.getAttribute('data-print-koku'));
      if (k) printHTMLContent(k.nama, buildKokuHTML(k));
    };
  });
  container.querySelectorAll('[data-word-koku]').forEach(b => {
    b.onclick = () => {
      const k = db.kokurikulerList.find(x => x.id === b.getAttribute('data-word-koku'));
      if (k) exportWordDoc(`Kokurikuler-${k.id}.doc`, k.nama, buildKokuHTML(k));
    };
  });
  container.querySelectorAll('[data-del-koku]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-koku');
      DB.update(d => { d.kokurikulerList = d.kokurikulerList.filter(x => x.id !== id); });
      renderKokurikuler(container);
    };
  });

  document.getElementById('btn-add-koku').onclick = () => {
    openModal('Perencanaan Kegiatan Kokurikuler Baru', `
      <form id="form-koku" class="space-y-3">
        <div><label class="text-xs font-semibold">Nama Kegiatan</label><input name="nama" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="Contoh: Kejuaraan Tapak Suci & Karakter Pemuda Muhammadiyah"></div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-semibold">Jenis Kokurikuler</label>
            <select name="jenis" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              <option>P5 (Projek Penguatan Profil Pelajar Pancasila)</option>
              <option>Kokurikuler Khas Muhammadiyah</option>
              <option>Ekstrakurikuler Terstruktur</option>
            </select>
          </div>
          <div><label class="text-xs font-semibold">Tema</label><input name="tema" required value="Kebekerjaan & Kepemimpinan" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Sasaran</label><input name="sasaran" value="Kelas X & XI" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
          <div><label class="text-xs font-semibold">Jadwal</label><input name="jadwal" required value="November 2026" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Koordinator</label><select name="koordinator" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.teachers.map(t => `<option>${escapeHTML(t.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Anggaran</label><input name="anggaran" value="Rp 2.500.000" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div><label class="text-xs font-semibold">Alur Tahapan (Temukan - Bayangkan - Lakukan - Bagikan)</label><textarea name="tahapan" rows="3" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></textarea></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-koku" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan Rencana</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-koku').onclick = closeModal;
    document.getElementById('form-koku').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.kokurikulerList.unshift({
          id: uid('KK'),
          nama: fd.get('nama'),
          jenis: fd.get('jenis'),
          tema: fd.get('tema'),
          dimensi: 'Beriman & Bertakwa, Mandiri, Kreatif, Gotong Royong',
          sasaran: fd.get('sasaran'),
          jadwal: fd.get('jadwal'),
          koordinator: fd.get('koordinator'),
          anggaran: fd.get('anggaran'),
          tahapan: fd.get('tahapan'),
          status: 'Terjadwal',
          rubrik: 'Partisipasi (30%), Karya/Aksi (40%), Akhlak & Kerjasama (30%)'
        });
      });
      closeModal();
      showToast('Perencanaan kokurikuler berhasil disimpan.');
      renderKokurikuler(container);
    };
  };
}
