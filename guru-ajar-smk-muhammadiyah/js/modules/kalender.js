import { DB } from '../db.js';
import { formatDateID, uid, showToast, openModal, closeModal, escapeHTML } from '../utils.js';

let selectedMonth = 11; // 0-indexed: 11 = Desember 2026
let selectedYear = 2026;

export function renderKalender(container) {
  const db = DB.get();
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();

  let cellsHTML = '';
  for (let i = 0; i < firstDay; i++) {
    cellsHTML += `<div class="h-24 bg-slate-50/60 border border-slate-100 rounded-lg"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isSunday = new Date(selectedYear, selectedMonth, day).getDay() === 0;
    const events = db.calendarEvents.filter(ev => {
      const end = ev.tanggalSelesai || ev.tanggal;
      return iso >= ev.tanggal && iso <= end;
    });

    const hasNonEffective = events.some(e => e.efektif === false);
    const bgClass = isSunday
      ? 'bg-rose-50/60 border-rose-100'
      : hasNonEffective
      ? 'bg-amber-50/70 border-amber-200'
      : 'bg-white border-slate-200';

    cellsHTML += `
      <div class="h-24 p-1.5 border ${bgClass} rounded-lg flex flex-col justify-between overflow-hidden">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold ${isSunday ? 'text-rose-600' : 'text-slate-700'}">${day}</span>
          ${isSunday ? '<span class="text-[9px] text-rose-500 font-semibold">Ahad</span>' : ''}
        </div>
        <div class="space-y-0.5 overflow-y-auto max-h-14">
          ${events.map(ev => `
            <div class="text-[10px] leading-tight px-1.5 py-0.5 rounded ${ev.efektif ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-200/80 text-amber-950'} truncate" title="${escapeHTML(ev.judul)}">
              ${escapeHTML(ev.judul)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Kalender Tahunan Pendidikan</h1>
          <p class="text-sm text-slate-500">Terintegrasi otomatis dengan Prota, Promes, Jurnal Mengajar, dan Absensi.</p>
        </div>
        <button id="btn-add-cal" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer">
          <i data-lucide="plus" class="w-4 h-4"></i>
          Tambah Agenda Kaldik
        </button>
      </div>

      <!-- Kalender Interaktif -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-2">
            <button id="cal-prev" class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
            <h2 class="text-lg font-bold text-slate-800 min-w-[160px] text-center">${months[selectedMonth]} ${selectedYear}</h2>
            <button id="cal-next" class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
          </div>
          <div class="flex items-center gap-4 text-xs">
            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white border border-slate-300 inline-block"></span> Hari Efektif</span>
            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-amber-200 inline-block"></span> Agenda / Non-KBM</span>
            <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-rose-100 inline-block"></span> Ahad (Libur)</span>
          </div>
        </div>

        <div class="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-500 mb-2">
          <div class="text-rose-600">Ahad</div><div>Senin</div><div>Selasa</div><div>Rabu</div><div>Kamis</div><div>Jumat</div><div>Sabtu</div>
        </div>
        <div class="grid grid-cols-7 gap-1.5">
          ${cellsHTML}
        </div>
      </div>

      <!-- Daftar Agenda & Rekap Minggu Efektif -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 class="font-bold text-slate-800 mb-3">Daftar Agenda Kalender Pendidikan</h3>
          <div class="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            ${db.calendarEvents.sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map(ev => `
              <div class="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${ev.efektif ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${escapeHTML(ev.kategori)}</span>
                    <span class="text-xs font-mono text-slate-500">${formatDateID(ev.tanggal)}${ev.tanggalSelesai && ev.tanggalSelesai !== ev.tanggal ? ' s.d. ' + formatDateID(ev.tanggalSelesai) : ''}</span>
                  </div>
                  <div class="font-semibold text-sm text-slate-800 mt-1">${escapeHTML(ev.judul)}</div>
                </div>
                <button data-del-cal="${ev.id}" class="text-rose-500 hover:text-rose-700 p-1 cursor-pointer" title="Hapus"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 class="font-bold text-slate-800 mb-1">Perhitungan Minggu Efektif (Sinkron Prota/Promes)</h3>
          <p class="text-xs text-slate-500 mb-3">Total Minggu Efektif digunakan otomatis saat menyusun Program Tahunan & Semester.</p>
          <div class="overflow-x-auto max-h-96 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-emerald-50 text-emerald-900">
                <tr>
                  <th class="p-2.5 rounded-tl-lg">Bulan</th>
                  <th class="p-2.5">Sem</th>
                  <th class="p-2.5 text-center">Total</th>
                  <th class="p-2.5 text-center">Tdk Efektif</th>
                  <th class="p-2.5 text-center font-bold">Efektif</th>
                  <th class="p-2.5 rounded-tr-lg">Keterangan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${db.effectiveWeeks.map(w => `
                  <tr>
                    <td class="p-2.5 font-semibold text-slate-800">${escapeHTML(w.bulan)}</td>
                    <td class="p-2.5">${escapeHTML(w.semester)}</td>
                    <td class="p-2.5 text-center">${w.totalMinggu}</td>
                    <td class="p-2.5 text-center text-rose-600">${w.tidakEfektif}</td>
                    <td class="p-2.5 text-center font-bold text-emerald-700">${w.efektif}</td>
                    <td class="p-2.5 text-slate-500">${escapeHTML(w.ket)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('cal-prev').addEventListener('click', () => {
    selectedMonth--;
    if (selectedMonth < 0) { selectedMonth = 11; selectedYear--; }
    renderKalender(container);
    if (window.lucide) window.lucide.createIcons();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    selectedMonth++;
    if (selectedMonth > 11) { selectedMonth = 0; selectedYear++; }
    renderKalender(container);
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('btn-add-cal').addEventListener('click', () => {
    openModal('Tambah Agenda Kalender Pendidikan', `
      <form id="form-cal" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Agenda / Kegiatan</label>
          <input name="judul" required class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" placeholder="Contoh: Pesantren Kilat Ramadhan">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai</label>
            <input type="date" name="tanggal" required class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" value="2026-12-20">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Selesai</label>
            <input type="date" name="tanggalSelesai" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm" value="2026-12-20">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="kategori" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm">
              <option>Hari Efektif</option>
              <option>Asesmen</option>
              <option>Kokurikuler</option>
              <option>Ciri Khusus Muhammadiyah</option>
              <option>Libur Nasional</option>
              <option>Libur Sekolah</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Pembelajaran</label>
            <select name="efektif" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm">
              <option value="false">Non-KBM / Libur / Ujian</option>
              <option value="true">Hari Efektif KBM</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-cal" class="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl">Batal</button>
          <button type="submit" class="px-4 py-2 text-sm bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700">Simpan Agenda</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-cal').onclick = closeModal;
    document.getElementById('form-cal').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      DB.update(d => {
        d.calendarEvents.push({
          id: uid('CAL'),
          judul: fd.get('judul'),
          tanggal: fd.get('tanggal'),
          tanggalSelesai: fd.get('tanggalSelesai') || fd.get('tanggal'),
          kategori: fd.get('kategori'),
          efektif: fd.get('efektif') === 'true',
          semester: 'Ganjil'
        });
      });
      closeModal();
      showToast('Agenda kalender berhasil ditambahkan.');
      renderKalender(container);
      if (window.lucide) window.lucide.createIcons();
    };
  });

  container.querySelectorAll('[data-del-cal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-cal');
      DB.update(d => { d.calendarEvents = d.calendarEvents.filter(x => x.id !== id); });
      showToast('Agenda dihapus.', 'info');
      renderKalender(container);
      if (window.lucide) window.lucide.createIcons();
    });
  });
}
