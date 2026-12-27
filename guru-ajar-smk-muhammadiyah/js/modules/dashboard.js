import { DB } from '../db.js';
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

  const upcomingEvents = db.calendarEvents
    .filter(e => e.tanggal >= today)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .slice(0, 4);

  container.innerHTML = `
    <div class="space-y-6">
      <!-- Hero Banner -->
      <div class="muh-hero-bg rounded-2xl p-6 text-white shadow-lg">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-semibold mb-3 backdrop-blur-sm">
              <span>☀️ ${escapeHTML(db.school.kurikulum)}</span>
              <span>•</span>
              <span>TA ${escapeHTML(db.school.tahunAjaran)} (${escapeHTML(db.school.semesterAktif)})</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">${escapeHTML(db.school.nama)}</h1>
            <p class="text-emerald-100 text-sm mt-1">
              Status Hari Ini (${formatDateID(today)}):
              <span class="font-semibold ${dayStatus.effective ? 'text-amber-300' : 'text-rose-200'}">${escapeHTML(dayStatus.label)}</span>
            </p>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <button data-nav="scan-kartu" class="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl shadow transition flex items-center gap-2 cursor-pointer">
              <i data-lucide="qr-code" class="w-4 h-4"></i>
              Scan Kartu Pelajar
            </button>
            <button data-nav="pembuat-soal" class="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-sm rounded-xl backdrop-blur-sm transition flex items-center gap-2 cursor-pointer">
              <i data-lucide="sparkles" class="w-4 h-4"></i>
              Buat Soal Otomatis
            </button>
          </div>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Kehadiran Siswa Hari Ini</span>
            <span class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="users" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-slate-900">${hadirHariIni}</span>
            <span class="text-sm text-slate-500">/ ${totalSiswa} siswa</span>
          </div>
          <p class="text-xs text-emerald-600 font-medium mt-2">Terintegrasi Scan QR & Absensi Manual</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Kehadiran Guru</span>
            <span class="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="user-check" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-slate-900">${guruHadir}</span>
            <span class="text-sm text-slate-500">/ ${totalGuru} guru</span>
          </div>
          <p class="text-xs text-slate-500 mt-2">${db.journals.length} entri jurnal mengajar tercatat</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Perangkat Kurikulum</span>
            <span class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="book-open-check" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-slate-900">${db.modulAjarList.length + db.lkpdList.length}</span>
            <span class="text-sm text-slate-500">Modul & LKPD</span>
          </div>
          <p class="text-xs text-slate-500 mt-2">${db.cpList.length} CP • ${db.atpList.length} ATP • ${db.questionSets.length} Paket Soal</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm card-hover">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Minggu Efektif Kaldik</span>
            <span class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i data-lucide="calendar-days" class="w-5 h-5"></i></span>
          </div>
          <div class="mt-3 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-slate-900">${totalEfektifGanjil + totalEfektifGenap}</span>
            <span class="text-sm text-slate-500">Minggu / Tahun</span>
          </div>
          <p class="text-xs text-slate-500 mt-2">Ganjil: ${totalEfektifGanjil} mg • Genap: ${totalEfektifGenap} mg</p>
        </div>
      </div>

      <!-- Quick Menu & Kalender Agenda -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-slate-800 text-lg">Akses Cepat Fitur Guru Ajar</h2>
            <span class="text-xs text-slate-400">Standar SMK Muhammadiyah</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            ${[
              { id: 'kurikulum', icon: 'git-branch', title: 'CP, ATP, Prota & Promes', desc: 'Sinkron Kalender Pendidikan', color: 'emerald' },
              { id: 'perangkat-ajar', icon: 'file-text', title: 'Modul Ajar & LKPD', desc: 'Siap cetak & ekspor Word', color: 'teal' },
              { id: 'asesmen', icon: 'clipboard-check', title: 'Asesmen & Nilai', desc: 'Formatif, Sumatif, KKTP', color: 'sky' },
              { id: 'jurnal-absensi', icon: 'notebook-pen', title: 'Jurnal & Absensi', desc: 'Guru & Murid Harian', color: 'indigo' },
              { id: 'pembuat-soal', icon: 'wand-sparkles', title: 'Pembuat Soal Otomatis', desc: 'Kunci + Pembahasan HOTS', color: 'amber' },
              { id: 'kokurikuler', icon: 'tent', title: 'Kokurikuler & P5', desc: 'HW, Tapak Suci & P5 SMK', color: 'rose' }
            ].map(item => `
              <button data-nav="${item.id}" class="text-left p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition group cursor-pointer">
                <div class="w-9 h-9 rounded-lg bg-${item.color}-50 text-${item.color}-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition">
                  <i data-lucide="${item.icon}" class="w-5 h-5"></i>
                </div>
                <div class="font-bold text-sm text-slate-800">${item.title}</div>
                <div class="text-xs text-slate-500 mt-0.5">${item.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Agenda Kalender Pendidikan -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-bold text-slate-800 text-lg">Kalender Pendidikan</h2>
              <button data-nav="kalender" class="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer">Lihat Semua →</button>
            </div>
            <div class="space-y-3">
              ${upcomingEvents.length ? upcomingEvents.map(ev => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${ev.efektif ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${escapeHTML(ev.kategori)}</span>
                    <span class="text-xs font-mono text-slate-500">${formatDateID(ev.tanggal)}</span>
                  </div>
                  <div class="text-sm font-semibold text-slate-800 mt-1.5">${escapeHTML(ev.judul)}</div>
                </div>
              `).join('') : '<p class="text-sm text-slate-500">Belum ada agenda mendatang.</p>'}
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Database Lokal Aktif</span>
            <button data-nav="database" class="text-emerald-600 font-semibold hover:underline cursor-pointer">Kelola Data & Backup</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-nav')));
  });
}
