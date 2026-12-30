import { DB } from '../db.js?v=3';
import { formatDateID, todayISO, getDayStatusFromCalendar, escapeHTML } from '../utils.js';

export function renderDashboard(container, navigateTo) {
  const db = DB.get();
  const today = todayISO();
  const dayStatus = getDayStatusFromCalendar(today, db.calendarEvents);

  const totalSiswa = db.students.length;
  const totalGuru = db.teachers.length;
  const hadirHariIni = db.studentAttendance.filter(a => a.tanggal === today && a.status === 'Hadir').length;
  const guruHadir = db.teacherAttendance.filter(a => a.tanggal === today && a.status === 'Hadir').length;
  const totalEfektifGanjil = db.effectiveWeeks.filter(w => w.semester === 'Ganjil').reduce((s, w) => s + w.efektif, 0);
  const totalEfektifGenap = db.effectiveWeeks.filter(w => w.semester === 'Genap').reduce((s, w) => s + w.efektif, 0);
  const bgJournals = (db.syncMeta && db.syncMeta.bukuGuruJournals) || 0;
  const bgAssignments = (db.syncMeta && db.syncMeta.bukuGuruAssignments) || 0;

  const upcomingEvents = db.calendarEvents
    .filter(e => e.tanggal >= today)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .slice(0, 4);

  container.innerHTML = `
    <div class="space-y-6">
      <!-- Hero Banner (Standar SKeMSA) -->
      <div class="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-6 sm:p-7 text-white shadow-sm border border-slate-800">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div class="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-300 text-[11px] font-bold mb-3">
              <span>${escapeHTML(db.school.kurikulum)}</span>
              <span>&bull;</span>
              <span>TA ${escapeHTML(db.school.tahunAjaran)} (${escapeHTML(db.school.semesterAktif)})</span>
              <span>&bull;</span>
              <span>NPSN ${escapeHTML(db.school.npsn)}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black tracking-tight">${escapeHTML(db.school.nama)}</h1>
            <p class="text-slate-300 text-xs sm:text-sm mt-1">
              Status Hari Ini (${formatDateID(today)}):
              <span class="font-bold ${dayStatus.effective ? 'text-emerald-300' : 'text-amber-300'}">${escapeHTML(dayStatus.label)}</span>
              &bull; Sinkron otomatis dengan SIM Kesiswaan (${totalSiswa} siswa aktif) &amp; Buku Guru (${totalGuru} guru).
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button data-nav="scan-kartu" class="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs rounded-xl shadow transition flex items-center gap-2 cursor-pointer">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
              Scan Kartu Pelajar
            </button>
            <button data-nav="pembuat-soal" class="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/15 transition flex items-center gap-2 cursor-pointer">
              <i data-lucide="sparkles" class="w-4 h-4"></i>
              Buat Soal Otomatis
            </button>
          </div>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs card-hover">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Siswa Aktif SKeMSA</span>
            <span class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="users" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-black text-slate-900">${totalSiswa}</span>
            <span class="text-xs font-semibold text-slate-500">siswa (${hadirHariIni} scan hari ini)</span>
          </div>
          <p class="text-[11px] text-emerald-700 font-semibold mt-2">Sinkron SIM Kesiswaan (6 Kelas: XA–XIIB)</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs card-hover">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Guru &amp; Buku Guru</span>
            <span class="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="user-check" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-black text-slate-900">${totalGuru}</span>
            <span class="text-xs font-semibold text-slate-500">guru (${guruHadir} hadir)</span>
          </div>
          <p class="text-[11px] text-slate-500 mt-2">${bgAssignments} mapel &bull; ${bgJournals + db.journals.length} jurnal tercatat</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs card-hover">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Perangkat Kurikulum</span>
            <span class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="book-open-check" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-black text-slate-900">${db.modulAjarList.length + db.lkpdList.length}</span>
            <span class="text-xs font-semibold text-slate-500">Modul &amp; LKPD</span>
          </div>
          <p class="text-[11px] text-slate-500 mt-2">${db.cpList.length} CP &bull; ${db.atpList.length} ATP &bull; ${db.questionSets.length} Paket Soal</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs card-hover">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Minggu Efektif Kaldik</span>
            <span class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i data-lucide="calendar-days" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-black text-slate-900">${totalEfektifGanjil + totalEfektifGenap}</span>
            <span class="text-xs font-semibold text-slate-500">Minggu / Tahun</span>
          </div>
          <p class="text-[11px] text-slate-500 mt-2">Ganjil: ${totalEfektifGanjil} mg &bull; Genap: ${totalEfektifGenap} mg</p>
        </div>
      </div>

      <!-- Quick Menu & Kalender Agenda -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-extrabold text-slate-900 text-base">Akses Cepat Fitur Guru Ajar</h2>
            <span class="text-[11px] font-semibold text-slate-400">SMK Muhammadiyah Denpasar</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            ${[
              { id: 'kurikulum', icon: 'git-branch', title: 'CP, ATP, Prota & Promes', desc: 'Sinkron Kalender Pendidikan', color: 'emerald' },
              { id: 'perangkat-ajar', icon: 'file-text', title: 'Modul Ajar & LKPD', desc: 'Siap cetak & ekspor Word', color: 'teal' },
              { id: 'asesmen', icon: 'clipboard-check', title: 'Asesmen & Nilai', desc: 'Formatif, Sumatif, KKTP', color: 'sky' },
              { id: 'jurnal-absensi', icon: 'notebook-pen', title: 'Jurnal & Absensi', desc: 'Guru & Siswa Harian', color: 'indigo' },
              { id: 'pembuat-soal', icon: 'wand-sparkles', title: 'Pembuat Soal Otomatis', desc: 'Kunci + Pembahasan HOTS', color: 'amber' },
              { id: 'kokurikuler', icon: 'tent', title: 'Kokurikuler & P5', desc: 'HW, Tapak Suci & P5 SMK', color: 'rose' }
            ].map(item => `
              <button data-nav="${item.id}" class="text-left p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition group cursor-pointer">
                <div class="w-9 h-9 rounded-lg bg-${item.color}-50 text-${item.color}-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition">
                  <i data-lucide="${item.icon}" class="w-5 h-5"></i>
                </div>
                <div class="font-bold text-xs sm:text-sm text-slate-800">${item.title}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">${item.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Agenda Kalender Pendidikan -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-extrabold text-slate-900 text-base">Kalender Pendidikan</h2>
              <button data-nav="kalender" class="text-xs font-bold text-emerald-600 hover:underline cursor-pointer">Lihat Semua &rarr;</button>
            </div>
            <div class="space-y-2.5">
              ${upcomingEvents.length ? upcomingEvents.map(ev => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${ev.efektif ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${escapeHTML(ev.kategori)}</span>
                    <span class="text-[11px] font-mono text-slate-500">${formatDateID(ev.tanggal)}</span>
                  </div>
                  <div class="text-xs font-bold text-slate-800 mt-1.5">${escapeHTML(ev.judul)}</div>
                </div>
              `).join('') : '<p class="text-xs text-slate-500">Belum ada agenda mendatang.</p>'}
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Terintegrasi SKeMSA</span>
            <button data-nav="database" class="text-emerald-600 font-bold hover:underline cursor-pointer">Database &amp; Kartu Siswa</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-nav')));
  });
}
