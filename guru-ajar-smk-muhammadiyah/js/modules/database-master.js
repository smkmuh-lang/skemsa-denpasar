import { DB } from '../db.js';
import { uid, showToast, openModal, closeModal, escapeHTML, downloadBlob, renderQRToElement, printHTMLContent } from '../utils.js';

let activeTab = 'students';

export function renderDatabaseMaster(container) {
  const db = DB.get();

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Database Sekolah & Master Data</h1>
          <p class="text-sm text-slate-500">Pusat data Guru, Siswa (Kartu QR), Kelas, Mata Pelajaran, serta Backup/Restore JSON.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="btn-export-db" class="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="download" class="w-4 h-4"></i> Backup JSON
          </button>
          <label class="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="upload" class="w-4 h-4"></i> Restore JSON
            <input type="file" id="input-import-db" accept=".json" class="hidden">
          </label>
          <button id="btn-reset-db" class="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i> Reset Sample
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        ${[
          { id: 'students', label: `Data Siswa (${db.students.length})` },
          { id: 'classes', label: `Kelas X, XI, XII (${db.classes.length})` },
          { id: 'subjects', label: `Mata Pelajaran (${db.subjects.length})` },
          { id: 'teachers', label: `Data Guru (${db.teachers.length})` },
          { id: 'school', label: 'Identitas Sekolah' }
        ].map(t => `
          <button data-dbtab="${t.id}" class="px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${activeTab === t.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <div id="db-tab-content"></div>
    </div>
  `;

  container.querySelectorAll('[data-dbtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-dbtab');
      renderDatabaseMaster(container);
      if (window.lucide) window.lucide.createIcons();
    });
  });

  document.getElementById('btn-export-db').onclick = () => {
    const blob = new Blob([DB.exportJSON()], { type: 'application/json' });
    downloadBlob(blob, `backup-smk-muhammadiyah-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Backup database JSON berhasil diunduh.');
  };

  document.getElementById('input-import-db').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        DB.importJSON(ev.target.result);
        showToast('Database berhasil di-restore!');
        renderDatabaseMaster(container);
        if (window.lucide) window.lucide.createIcons();
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  document.getElementById('btn-reset-db').onclick = () => {
    if (confirm('Kembalikan semua data ke contoh awal SMK Muhammadiyah?')) {
      DB.reset();
      showToast('Database direset ke data awal.', 'info');
      renderDatabaseMaster(container);
      if (window.lucide) window.lucide.createIcons();
    }
  };

  const tabBody = document.getElementById('db-tab-content');
  if (activeTab === 'students') renderStudentsTab(tabBody, db, container);
  else if (activeTab === 'classes') renderClassesTab(tabBody, db, container);
  else if (activeTab === 'teachers') renderTeachersTab(tabBody, db, container);
  else if (activeTab === 'subjects') renderSubjectsTab(tabBody, db, container);
  else renderSchoolTab(tabBody, db);
}

function renderStudentsTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 class="font-bold text-slate-800">Daftar Siswa & Kartu Pelajar QR</h2>
        <button id="btn-add-student" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer">
          <i data-lucide="user-plus" class="w-4 h-4"></i> Tambah Siswa
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th class="p-3">NIS / NISN</th>
              <th class="p-3">Nama Lengkap</th>
              <th class="p-3">Kelas</th>
              <th class="p-3">L/P</th>
              <th class="p-3">Kode QR Kartu</th>
              <th class="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.students.map(s => `
              <tr class="hover:bg-slate-50/60">
                <td class="p-3 font-mono text-xs">${escapeHTML(s.nis)}<div class="text-slate-400">${escapeHTML(s.nisn)}</div></td>
                <td class="p-3 font-semibold text-slate-800">${escapeHTML(s.nama)}</td>
                <td class="p-3"><span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">${escapeHTML(s.kelas)}</span></td>
                <td class="p-3">${escapeHTML(s.jk)}</td>
                <td class="p-3 font-mono text-xs text-slate-600">${escapeHTML(s.qrCode)}</td>
                <td class="p-3 text-right space-x-1">
                  <button data-card="${s.id}" class="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-semibold cursor-pointer">Kartu QR</button>
                  <button data-del-student="${s.id}" class="px-2 py-1.5 text-rose-500 hover:bg-rose-50 rounded-lg text-xs cursor-pointer">Hapus</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-add-student').onclick = () => {
    openModal('Tambah Data Siswa', `
      <form id="form-student" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">NIS</label><input name="nis" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="2627010"></div>
          <div><label class="text-xs font-semibold">NISN</label><input name="nisn" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="0091234510"></div>
        </div>
        <div><label class="text-xs font-semibold">Nama Lengkap</label><input name="nama" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-semibold">Kelas</label>
            <select name="kelas" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              ${db.classes.map(c => `<option value="${escapeHTML(c.nama)}">${escapeHTML(c.nama)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-xs font-semibold">Jenis Kelamin</label>
            <select name="jk" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-st" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-st').onclick = closeModal;
    document.getElementById('form-student').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const nis = fd.get('nis').trim();
      DB.update(d => {
        d.students.push({
          id: uid('S'),
          nis,
          nisn: fd.get('nisn').trim(),
          nama: fd.get('nama').trim(),
          kelas: fd.get('kelas'),
          kelasId: (d.classes.find(c => c.nama === fd.get('kelas')) || {}).id || 'K01',
          jk: fd.get('jk'),
          qrCode: `SMKM-${nis}`
        });
      });
      closeModal();
      showToast('Siswa baru berhasil ditambahkan.');
      renderDatabaseMaster(root);
      if (window.lucide) window.lucide.createIcons();
    };
  };

  el.querySelectorAll('[data-card]').forEach(btn => {
    btn.onclick = () => {
      const s = db.students.find(x => x.id === btn.getAttribute('data-card'));
      if (!s) return;
      openModal(`Kartu Pelajar Digital - ${s.nama}`, `
        <div class="flex flex-col items-center gap-4">
          <div id="printable-id-card" class="w-full max-w-sm rounded-2xl overflow-hidden border-2 border-emerald-700 shadow-lg bg-white">
            <div class="bg-gradient-to-r from-emerald-800 to-teal-700 text-white p-3 flex items-center justify-between">
              <div>
                <div class="text-[10px] uppercase tracking-widest text-amber-300 font-bold">Kartu Pelajar Muhammadiyah</div>
                <div class="font-bold text-sm">${escapeHTML(db.school.nama)}</div>
              </div>
              <div class="text-xl">☀️</div>
            </div>
            <div class="p-4 flex items-center gap-4">
              <div id="modal-qr-box" class="p-1.5 border border-emerald-200 rounded-xl bg-white shrink-0"></div>
              <div class="text-xs space-y-1">
                <div class="font-extrabold text-sm text-slate-900">${escapeHTML(s.nama)}</div>
                <div class="text-slate-600">NIS: <span class="font-mono font-semibold">${escapeHTML(s.nis)}</span></div>
                <div class="text-slate-600">NISN: <span class="font-mono">${escapeHTML(s.nisn)}</span></div>
                <div class="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">${escapeHTML(s.kelas)}</div>
                <div class="text-[10px] font-mono text-slate-400 pt-1">${escapeHTML(s.qrCode)}</div>
              </div>
            </div>
          </div>
          <button id="btn-print-card" class="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 cursor-pointer">Cetak Kartu Pelajar</button>
        </div>
      `, 'max-w-md');
      renderQRToElement(document.getElementById('modal-qr-box'), s.qrCode, 88);
      document.getElementById('btn-print-card').onclick = () => {
        printHTMLContent(`Kartu Pelajar - ${s.nama}`, document.getElementById('printable-id-card').outerHTML);
      };
    };
  });

  el.querySelectorAll('[data-del-student]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-del-student');
      DB.update(d => { d.students = d.students.filter(x => x.id !== id); });
      showToast('Data siswa dihapus.', 'info');
      renderDatabaseMaster(root);
      if (window.lucide) window.lucide.createIcons();
    };
  });
}

function renderTeachersTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-bold text-slate-800">Daftar Guru & Tenaga Pendidik</h2>
        <button id="btn-add-teacher" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer">+ Tambah Guru</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="p-3">NBM</th><th class="p-3">Nama Guru</th><th class="p-3">Mata Pelajaran</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.teachers.map(t => `
              <tr>
                <td class="p-3 font-mono text-xs">${escapeHTML(t.nbm)}</td>
                <td class="p-3 font-semibold text-slate-800">${escapeHTML(t.nama)}</td>
                <td class="p-3">${escapeHTML(t.mapel)}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold">${escapeHTML(t.status)}</span></td>
                <td class="p-3 text-right"><button data-del-t="${t.id}" class="text-rose-500 text-xs hover:underline cursor-pointer">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.getElementById('btn-add-teacher').onclick = () => {
    openModal('Tambah Data Guru', `
      <form id="form-teacher" class="space-y-3">
        <div><label class="text-xs font-semibold">Nama Lengkap & Gelar</label><input name="nama" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">NBM (Nomor Baku Muhammadiyah)</label><input name="nbm" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
          <div><label class="text-xs font-semibold">Status</label><select name="status" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>GTY</option><option>GTT</option></select></div>
        </div>
        <div><label class="text-xs font-semibold">Mata Pelajaran Diampu</label><input name="mapel" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-t" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-t').onclick = closeModal;
    document.getElementById('form-teacher').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.teachers.push({ id: uid('G'), nama: fd.get('nama'), nbm: fd.get('nbm'), status: fd.get('status'), mapel: fd.get('mapel'), fase: 'E/F' });
      });
      closeModal();
      showToast('Data guru ditambahkan.');
      renderDatabaseMaster(root);
    };
  };
  el.querySelectorAll('[data-del-t]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-t');
      DB.update(d => { d.teachers = d.teachers.filter(x => x.id !== id); });
      renderDatabaseMaster(root);
    };
  });
}

function renderClassesTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 class="font-bold text-slate-800">Daftar Kelas & Konsentrasi Keahlian (X, XI, XII)</h2>
          <p class="text-xs text-slate-500">Kelas yang ditambahkan otomatis muncul di pilihan Siswa, Modul Ajar, LKPD, Asesmen, dan Jurnal.</p>
        </div>
        <button id="btn-add-class" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer">+ Tambah Kelas</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="p-3">Nama Kelas</th><th class="p-3">Konsentrasi Keahlian / Jurusan</th><th class="p-3">Fase</th><th class="p-3">Wali Kelas</th><th class="p-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.classes.map(c => `
              <tr>
                <td class="p-3 font-bold text-emerald-800">${escapeHTML(c.nama)}</td>
                <td class="p-3 text-slate-700">${escapeHTML(c.jurusan)}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">Fase ${escapeHTML(c.fase)}</span></td>
                <td class="p-3 text-xs text-slate-600">${escapeHTML(c.waliKelas)}</td>
                <td class="p-3 text-right"><button data-del-cls="${c.id}" class="text-rose-500 text-xs hover:underline cursor-pointer">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btn-add-class').onclick = () => {
    openModal('Tambah Kelas Baru (X / XI / XII)', `
      <form id="form-class" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-semibold">Tingkat</label>
            <select name="tingkat" id="cls-tingkat" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              <option value="X">Kelas X (Fase E)</option>
              <option value="XI">Kelas XI (Fase F)</option>
              <option value="XII">Kelas XII (Fase F)</option>
            </select>
          </div>
          <div>
            <label class="text-xs font-semibold">Nama Kelas (cth: X DKV 1 / XI TKR 2)</label>
            <input name="nama" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="X DKV 1">
          </div>
        </div>
        <div>
          <label class="text-xs font-semibold">Jurusan / Konsentrasi Keahlian</label>
          <input name="jurusan" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="Desain Komunikasi Visual">
        </div>
        <div>
          <label class="text-xs font-semibold">Wali Kelas</label>
          <select name="waliKelas" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
            ${db.teachers.map(t => `<option>${escapeHTML(t.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-cls" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan Kelas</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-cls').onclick = closeModal;
    document.getElementById('form-class').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const tingkat = fd.get('tingkat');
      DB.update(d => {
        if (!Array.isArray(d.classes)) d.classes = [];
        d.classes.push({
          id: uid('K'),
          nama: fd.get('nama').trim(),
          jurusan: fd.get('jurusan').trim(),
          fase: tingkat === 'X' ? 'E' : 'F',
          waliKelas: fd.get('waliKelas')
        });
      });
      closeModal();
      showToast('Kelas baru berhasil ditambahkan.');
      renderDatabaseMaster(root);
      if (window.lucide) window.lucide.createIcons();
    };
  };

  el.querySelectorAll('[data-del-cls]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-cls');
      DB.update(d => { d.classes = d.classes.filter(x => x.id !== id); });
      showToast('Kelas dihapus.', 'info');
      renderDatabaseMaster(root);
      if (window.lucide) window.lucide.createIcons();
    };
  });
}

function renderSubjectsTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 class="font-bold text-slate-800">Daftar Mata Pelajaran SMK Muhammadiyah</h2>
          <p class="text-xs text-slate-500">Mapel yang ditambahkan otomatis tersedia di CP, ATP, Modul Ajar, LKPD, Jurnal, dan Pembuat Soal.</p>
        </div>
        <button id="btn-add-subject" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer">+ Tambah Mata Pelajaran</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${db.subjects.map(m => `
          <div class="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">${escapeHTML(m.kode)} • Fase ${escapeHTML(m.fase)}</span>
              <div class="font-bold text-slate-800 mt-1">${escapeHTML(m.nama)}</div>
              <div class="text-xs text-slate-500">${escapeHTML(m.kelompok)} • ${m.jpPerMinggu} JP/Minggu</div>
            </div>
            <button data-del-subj="${m.id}" class="text-rose-500 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer shrink-0">Hapus</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-add-subject').onclick = () => {
    openModal('Tambah Mata Pelajaran Baru', `
      <form id="form-subject" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Kode Mapel</label><input name="kode" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="DKV-F"></div>
          <div><label class="text-xs font-semibold">JP per Minggu</label><input type="number" name="jpPerMinggu" required value="4" min="1" max="24" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div><label class="text-xs font-semibold">Nama Mata Pelajaran</label><input name="nama" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="Contoh: Desain Publikasi & Fotografi"></div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-semibold">Fase</label>
            <select name="fase" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              <option value="E">Fase E (Kelas X)</option>
              <option value="F">Fase F (Kelas XI & XII)</option>
              <option value="E/F">Fase E/F (Semua Tingkat)</option>
            </select>
          </div>
          <div>
            <label class="text-xs font-semibold">Kelompok Mapel</label>
            <select name="kelompok" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">
              <option>Kejuruan</option>
              <option>Umum</option>
              <option>Umum/Dasar</option>
              <option>Ciri Khusus Muhammadiyah</option>
              <option>Muatan Lokal</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-subj" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan Mapel</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-subj').onclick = closeModal;
    document.getElementById('form-subject').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        if (!Array.isArray(d.subjects)) d.subjects = [];
        d.subjects.push({
          id: uid('M'),
          kode: fd.get('kode').trim().toUpperCase(),
          nama: fd.get('nama').trim(),
          fase: fd.get('fase'),
          jpPerMinggu: parseInt(fd.get('jpPerMinggu'), 10) || 4,
          kelompok: fd.get('kelompok')
        });
      });
      closeModal();
      showToast('Mata pelajaran baru berhasil ditambahkan.');
      renderDatabaseMaster(root);
      if (window.lucide) window.lucide.createIcons();
    };
  };

  el.querySelectorAll('[data-del-subj]').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-del-subj');
      DB.update(d => { d.subjects = d.subjects.filter(x => x.id !== id); });
      showToast('Mata pelajaran dihapus.', 'info');
      renderDatabaseMaster(root);
      if (window.lucide) window.lucide.createIcons();
    };
  });
}

function renderSchoolTab(el, db) {
  el.innerHTML = `
    <form id="form-school" class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 max-w-2xl">
      <h2 class="font-bold text-slate-800">Identitas Sekolah (Otomatis untuk Kop Surat & Perangkat Ajar)</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label class="text-xs font-semibold">Nama Sekolah</label><input name="nama" value="${escapeHTML(db.school.nama)}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">NPSN</label><input name="npsn" value="${escapeHTML(db.school.npsn)}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Kepala Sekolah</label><input name="kepalaSekolah" value="${escapeHTML(db.school.kepalaSekolah)}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Tahun Ajaran</label><input name="tahunAjaran" value="${escapeHTML(db.school.tahunAjaran)}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div><label class="text-xs font-semibold">Semester Aktif</label><select name="semesterAktif" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option ${db.school.semesterAktif === 'Ganjil' ? 'selected' : ''}>Ganjil</option><option ${db.school.semesterAktif === 'Genap' ? 'selected' : ''}>Genap</option></select></div>
        <div><label class="text-xs font-semibold">Kurikulum</label><input name="kurikulum" value="${escapeHTML(db.school.kurikulum)}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
      </div>
      <div><label class="text-xs font-semibold">Alamat Sekolah</label><input name="alamat" value="${escapeHTML(db.school.alamat)}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
      <button type="submit" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl cursor-pointer">Simpan Identitas Sekolah</button>
    </form>
  `;
  document.getElementById('form-school').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    DB.update(d => {
      d.school.nama = fd.get('nama');
      d.school.npsn = fd.get('npsn');
      d.school.kepalaSekolah = fd.get('kepalaSekolah');
      d.school.tahunAjaran = fd.get('tahunAjaran');
      d.school.semesterAktif = fd.get('semesterAktif');
      d.school.kurikulum = fd.get('kurikulum');
      d.school.alamat = fd.get('alamat');
    });
    showToast('Identitas sekolah diperbarui.');
  };
}
