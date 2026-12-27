import { DB } from '../db.js';
import { uid, todayISO, formatDateID, getDayStatusFromCalendar, showToast, openModal, closeModal, escapeHTML, exportCSV } from '../utils.js';

let activeTab = 'jurnal';

export function renderJurnalAbsensi(container, initialTab) {
  if (initialTab) activeTab = initialTab;
  const db = DB.get();
  const today = todayISO();
  const dayStatus = getDayStatusFromCalendar(today, db.calendarEvents);

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Jurnal Mengajar & Absensi Terpadu</h1>
          <p class="text-sm text-slate-500">
            Status Kaldik Hari Ini (${formatDateID(today)}):
            <span class="font-bold ${dayStatus.effective ? 'text-emerald-700' : 'text-amber-700'}">${escapeHTML(dayStatus.label)}</span>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        ${[
          { id: 'jurnal', label: `Jurnal Mengajar (${db.journals.length})` },
          { id: 'absensi-guru', label: `Absensi Guru (${db.teacherAttendance.length})` },
          { id: 'absensi-murid', label: `Absensi Murid (${db.studentAttendance.length})` }
        ].map(t => `
          <button data-jatab="${t.id}" class="px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${activeTab === t.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <div id="ja-content"></div>
    </div>
  `;

  container.querySelectorAll('[data-jatab]').forEach(b => {
    b.onclick = () => {
      activeTab = b.getAttribute('data-jatab');
      renderJurnalAbsensi(container);
      if (window.lucide) window.lucide.createIcons();
    };
  });

  const el = document.getElementById('ja-content');
  if (activeTab === 'jurnal') renderJurnalTab(el, db, container);
  else if (activeTab === 'absensi-guru') renderAbsensiGuruTab(el, db, container);
  else renderAbsensiMuridTab(el, db, container);
}

function renderJurnalTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-bold text-slate-800">Riwayat Jurnal Mengajar Guru</h2>
        <div class="flex gap-2">
          <button id="btn-export-jurnal" class="px-3.5 py-2 bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer">Export CSV</button>
          <button id="btn-add-jurnal" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer">+ Isi Jurnal Mengajar</button>
        </div>
      </div>
      <div class="space-y-3">
        ${db.journals.map(j => {
          const st = getDayStatusFromCalendar(j.tanggal, db.calendarEvents);
          return `
            <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">${formatDateID(j.tanggal)}</span>
                  <span class="text-xs font-semibold text-slate-700">${escapeHTML(j.kelas)} • Jam ke-${escapeHTML(j.jamKe)}</span>
                  <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-700">${escapeHTML(j.kodeTp)}</span>
                </div>
                <span class="text-[11px] ${st.effective ? 'text-emerald-600' : 'text-amber-600'} font-semibold">${escapeHTML(st.label)}</span>
              </div>
              <div class="font-bold text-slate-900 mt-2">${escapeHTML(j.mapel)} — ${escapeHTML(j.materi)}</div>
              <div class="text-xs text-slate-600 mt-1">Guru: ${escapeHTML(j.guru)} | Kehadiran: <span class="font-semibold text-emerald-700">H:${j.hadir}</span>, S:${j.sakit}, I:${j.izin}, A:${j.alfa}</div>
              <div class="text-xs text-slate-500 mt-1 italic">Catatan: ${escapeHTML(j.catatan)} | Refleksi: ${escapeHTML(j.refleksi)}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-export-jurnal').onclick = () => exportCSV('jurnal-mengajar-smk.csv', db.journals);

  document.getElementById('btn-add-jurnal').onclick = () => {
    openModal('Isi Jurnal Mengajar Harian', `
      <form id="form-jurnal" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
          <div><label class="text-xs font-semibold">Jam Ke-</label><input name="jamKe" value="1-4" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Guru</label><select name="guru" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.teachers.map(t => `<option>${escapeHTML(t.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Kelas</label><select name="kelas" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.classes.map(c => `<option>${escapeHTML(c.nama)}</option>`).join('')}</select></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Mata Pelajaran</label><select name="mapel" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.subjects.map(s => `<option>${escapeHTML(s.nama)}</option>`).join('')}</select></div>
          <div><label class="text-xs font-semibold">Kode TP (ATP)</label><select name="kodeTp" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.atpList.map(a => `<option>${escapeHTML(a.kodeTp)}</option>`).join('')}</select></div>
        </div>
        <div><label class="text-xs font-semibold">Materi yang Diajarkan</label><input name="materi" required class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="grid grid-cols-4 gap-2">
          <div><label class="text-xs font-semibold">Hadir</label><input type="number" name="hadir" value="28" class="w-full mt-1 px-2 py-1.5 border rounded-lg text-sm"></div>
          <div><label class="text-xs font-semibold">Sakit</label><input type="number" name="sakit" value="0" class="w-full mt-1 px-2 py-1.5 border rounded-lg text-sm"></div>
          <div><label class="text-xs font-semibold">Izin</label><input type="number" name="izin" value="0" class="w-full mt-1 px-2 py-1.5 border rounded-lg text-sm"></div>
          <div><label class="text-xs font-semibold">Alfa</label><input type="number" name="alfa" value="0" class="w-full mt-1 px-2 py-1.5 border rounded-lg text-sm"></div>
        </div>
        <div><label class="text-xs font-semibold">Catatan Kejadian Khusus</label><input name="catatan" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="Kondisi kelas kondusif"></div>
        <div><label class="text-xs font-semibold">Refleksi Guru</label><input name="refleksi" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm" placeholder="Target TP tercapai"></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-jr" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan Jurnal</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-jr').onclick = closeModal;
    document.getElementById('form-jurnal').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.journals.unshift({
          id: uid('JR'),
          tanggal: fd.get('tanggal'),
          jamKe: fd.get('jamKe'),
          guru: fd.get('guru'),
          kelas: fd.get('kelas'),
          mapel: fd.get('mapel'),
          kodeTp: fd.get('kodeTp'),
          materi: fd.get('materi'),
          hadir: parseInt(fd.get('hadir'), 10) || 0,
          sakit: parseInt(fd.get('sakit'), 10) || 0,
          izin: parseInt(fd.get('izin'), 10) || 0,
          alfa: parseInt(fd.get('alfa'), 10) || 0,
          catatan: fd.get('catatan') || '-',
          refleksi: fd.get('refleksi') || '-'
        });
      });
      closeModal();
      showToast('Jurnal mengajar tersimpan.');
      renderJurnalAbsensi(root);
    };
  };
}

function renderAbsensiGuruTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-bold text-slate-800">Presensi Kehadiran Guru</h2>
        <button id="btn-add-ag" class="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl cursor-pointer">+ Catat Presensi Guru</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="p-3">Tanggal</th><th class="p-3">Nama Guru</th><th class="p-3">Status</th><th class="p-3">Masuk - Pulang</th><th class="p-3">Keterangan</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.teacherAttendance.map(a => `
              <tr>
                <td class="p-3 font-mono text-xs">${formatDateID(a.tanggal)}</td>
                <td class="p-3 font-semibold text-slate-800">${escapeHTML(a.nama)}</td>
                <td class="p-3"><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${a.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${escapeHTML(a.status)}</span></td>
                <td class="p-3 font-mono text-xs">${escapeHTML(a.jamMasuk)} - ${escapeHTML(a.jamPulang)}</td>
                <td class="p-3 text-xs text-slate-600">${escapeHTML(a.keterangan)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.getElementById('btn-add-ag').onclick = () => {
    openModal('Catat Presensi Guru', `
      <form id="form-ag" class="space-y-3">
        <div><label class="text-xs font-semibold">Guru</label><select name="teacherId" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.teachers.map(t => `<option value="${t.id}">${escapeHTML(t.nama)}</option>`).join('')}</select></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
          <div><label class="text-xs font-semibold">Status</label><select name="status" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>Hadir</option><option>Dinas Luar</option><option>Izin</option><option>Sakit</option></select></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Jam Masuk</label><input type="time" name="jamMasuk" value="06:55" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
          <div><label class="text-xs font-semibold">Jam Pulang</label><input type="time" name="jamPulang" value="15:30" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        </div>
        <div><label class="text-xs font-semibold">Keterangan</label><input name="keterangan" value="Hadir mengajar" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-ag" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-ag').onclick = closeModal;
    document.getElementById('form-ag').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const t = db.teachers.find(x => x.id === fd.get('teacherId'));
      DB.update(d => {
        d.teacherAttendance.unshift({
          id: uid('AG'),
          tanggal: fd.get('tanggal'),
          teacherId: fd.get('teacherId'),
          nama: t ? t.nama : '-',
          status: fd.get('status'),
          jamMasuk: fd.get('jamMasuk'),
          jamPulang: fd.get('jamPulang'),
          keterangan: fd.get('keterangan')
        });
      });
      closeModal();
      showToast('Presensi guru dicatat.');
      renderJurnalAbsensi(root);
    };
  };
}

function renderAbsensiMuridTab(el, db, root) {
  el.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="font-bold text-slate-800">Rekap Absensi Murid (Manual & Scan Kartu Pelajar)</h2>
          <p class="text-xs text-slate-500">Data scan QR dari menu Scan Kartu Pelajar otomatis masuk ke tabel ini.</p>
        </div>
        <div class="flex gap-2">
          <button id="btn-export-am" class="px-3.5 py-2 bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer">Export CSV</button>
          <button id="btn-add-am" class="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl cursor-pointer">+ Input Manual</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr><th class="p-3">Tanggal</th><th class="p-3">NIS</th><th class="p-3">Nama Siswa</th><th class="p-3">Kelas</th><th class="p-3">Status</th><th class="p-3">Waktu & Metode</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${db.studentAttendance.map(a => `
              <tr>
                <td class="p-3 font-mono text-xs">${formatDateID(a.tanggal)}</td>
                <td class="p-3 font-mono text-xs">${escapeHTML(a.nis)}</td>
                <td class="p-3 font-semibold text-slate-800">${escapeHTML(a.nama)}</td>
                <td class="p-3 text-xs">${escapeHTML(a.kelas)}</td>
                <td class="p-3"><span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${a.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${escapeHTML(a.status)}</span></td>
                <td class="p-3 text-xs text-slate-500">${escapeHTML(a.waktuScan)} • ${escapeHTML(a.metode)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.getElementById('btn-export-am').onclick = () => exportCSV('absensi-murid-smk.csv', db.studentAttendance);

  document.getElementById('btn-add-am').onclick = () => {
    openModal('Input Absensi Murid Manual', `
      <form id="form-am" class="space-y-3">
        <div><label class="text-xs font-semibold">Siswa</label><select name="studentId" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm">${db.students.map(s => `<option value="${s.id}">${escapeHTML(s.nama)} (${escapeHTML(s.kelas)})</option>`).join('')}</select></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="text-xs font-semibold">Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"></div>
          <div><label class="text-xs font-semibold">Status</label><select name="status" class="w-full mt-1 px-3 py-2 border rounded-xl text-sm"><option>Hadir</option><option>Sakit</option><option>Izin</option><option>Alfa</option></select></div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-am" class="px-4 py-2 text-sm rounded-xl hover:bg-slate-100">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-am').onclick = closeModal;
    document.getElementById('form-am').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const s = db.students.find(x => x.id === fd.get('studentId'));
      if (!s) return;
      DB.update(d => {
        d.studentAttendance.unshift({
          id: uid('AM'),
          tanggal: fd.get('tanggal'),
          studentId: s.id,
          nis: s.nis,
          nama: s.nama,
          kelas: s.kelas,
          status: fd.get('status'),
          waktuScan: new Date().toTimeString().slice(0, 8),
          metode: 'Input Manual Guru'
        });
      });
      closeModal();
      showToast('Absensi murid dicatat.');
      renderJurnalAbsensi(root);
    };
  };
}
