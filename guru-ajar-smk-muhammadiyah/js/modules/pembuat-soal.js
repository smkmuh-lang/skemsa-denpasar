import { DB } from '../db.js';
import { uid, showToast, escapeHTML, exportWordDoc, printHTMLContent } from '../utils.js';

// Bank Konteks Cerdas untuk Generator Soal Otomatis SMK Muhammadiyah
const QUESTION_TEMPLATES = {
  'Pemrograman Web & Basis Data': [
    {
      level: 'C4 (Analisis)',
      tipe: 'Pilihan Ganda',
      soal: 'Pada sistem informasi kantin sekolah, satu transaksi pembelian dapat memuat banyak item menu, dan satu menu dapat dibeli di banyak transaksi. Relasi dan struktur tabel apakah yang paling tepat diterapkan?',
      opsi: [
        'A. Relasi One-to-One antara tabel transaksi dan menu',
        'B. Relasi Many-to-Many yang dipecah dengan tabel junction detail_transaksi (id_transaksi, id_menu, qty)',
        'C. Menyimpan seluruh nama menu dalam satu kolom VARCHAR dipisahkan koma',
        'D. Menghapus Primary Key pada tabel menu',
        'E. Menggabungkan data siswa dan data menu ke satu tabel tunggal'
      ],
      kunci: 'B',
      pembahasan: 'Relasi Many-to-Many dalam basis data relasional wajib dinormalisasi menjadi dua relasi One-to-Many melalui tabel perantara (junction/detail_transaksi) agar tidak terjadi redundansi dan memudahkan perhitungan subtotal.'
    },
    {
      level: 'C3 (Aplikasi)',
      tipe: 'Pilihan Ganda',
      soal: 'Manakah perintah SQL yang tepat untuk menampilkan daftar siswa kelas "XI PPLG 1" yang diurutkan berdasarkan nama secara alfabetis (A-Z)?',
      opsi: [
        'A. SELECT * FROM siswa WHERE kelas = "XI PPLG 1" ORDER BY nama ASC;',
        'B. GET * FROM siswa FILTER kelas = "XI PPLG 1" SORT nama;',
        'C. SELECT nama FROM siswa GROUP BY kelas = "XI PPLG 1";',
        'D. UPDATE siswa SET kelas = "XI PPLG 1" ORDER BY nama DESC;',
        'E. SELECT * FROM siswa HAVING kelas = "XI PPLG 1";'
      ],
      kunci: 'A',
      pembahasan: 'Klausa WHERE digunakan untuk menyaring baris berdasarkan kondisi kelas, dan ORDER BY nama ASC mengurutkan hasil secara menaik (A ke Z).'
    },
    {
      level: 'C4 (Analisis)',
      tipe: 'Uraian',
      soal: 'Jelaskan perbedaan fungsi antara `localStorage` dan database server (seperti PostgreSQL/MySQL) dalam pengembangan aplikasi absensi siswa, serta kapan masing-masing tepat digunakan!',
      opsi: [],
      kunci: 'localStorage menyimpan data di browser klien (perangkat lokal), sedangkan MySQL/PostgreSQL menyimpan data terpusat di server.',
      pembahasan: 'Pembahasan: localStorage cocok untuk prototipe, cache offline, atau aplikasi single-device tanpa backend. Database server wajib digunakan untuk aplikasi multi-user real-time (banyak guru/scanner mengakses data bersamaan) dengan keamanan dan integritas relasional yang terjaga.'
    }
  ],
  'Al-Islam & Kemuhammadiyahan (Ismuba)': [
    {
      level: 'C4 (Analisis)',
      tipe: 'Pilihan Ganda',
      soal: 'K.H. Ahmad Dahlan mengajarkan Surah Al-Ma\'un berulang-ulang kepada para muridnya hingga mereka mempraktikkannya dalam bentuk nyata. Nilai utama apakah yang menjadi landasan gerakan sosial Muhammadiyah tersebut?',
      opsi: [
        'A. Menekankan hafalan ayat tanpa perlu aksi sosial',
        'B. Teologi amal nyata: keimanan harus diwujudkan melalui kepedulian terhadap fakir miskin dan anak yatim',
        'C. Menolak seluruh bentuk pendidikan modern',
        'D. Membatasi kegiatan dakwah hanya di dalam masjid',
        'E. Mengutamakan perdebatan teoritis di atas kerja sosial'
      ],
      kunci: 'B',
      pembahasan: 'Teologi Al-Ma\'un yang digagas K.H. Ahmad Dahlan menegaskan bahwa kesalehan ritual harus berbuah kesalehan sosial (membela kaum mustadh\'afin, mendirikan sekolah, panti asuhan, dan rumah sakit).'
    },
    {
      level: 'C3 (Aplikasi)',
      tipe: 'Pilihan Ganda',
      soal: 'Dalam konteks siswa SMK Muhammadiyah yang sedang melaksanakan Praktik Kerja Lapangan (PKL) di industri, sikap manakah yang paling mencerminkan nilai "Amanah dan Berkemajuan"?',
      opsi: [
        'A. Menunda pekerjaan hingga jam pulang tiba',
        'B. Menyelesaikan tugas tepat waktu, menjaga kerahasiaan data perusahaan, dan terus belajar teknologi baru',
        'C. Hanya mengerjakan tugas jika diawasi pembimbing',
        'D. Mengabaikan prosedur K3LH demi mempercepat waktu',
        'E. Menggunakan fasilitas kantor untuk kepentingan pribadi'
      ],
      kunci: 'B',
      pembahasan: 'Amanah berarti dapat dipercaya dalam tanggung jawab dan integritas, sedangkan berkemajuan berarti adaptif, profesional, dan terus meningkatkan kompetensi.'
    }
  ],
  'Dasar-Dasar Teknik Jaringan': [
    {
      level: 'C3 (Aplikasi)',
      tipe: 'Pilihan Ganda',
      soal: 'Sebuah lab komputer SMK memiliki 28 unit PC yang akan dihubungkan dalam satu subnet IPv4. Prefix subnet mask terkecil yang paling efisien untuk memenuhi kebutuhan host tersebut adalah...',
      opsi: [
        'A. /28 (14 host usable)',
        'B. /27 (30 host usable)',
        'C. /26 (62 host usable)',
        'D. /25 (126 host usable)',
        'E. /24 (254 host usable)'
      ],
      kunci: 'B',
      pembahasan: 'Rumus host usable adalah 2^h - 2. Untuk /27, sisa bit host h = 32 - 27 = 5, sehingga 2^5 - 2 = 30 host usable. Jumlah ini mencukupi 28 PC dengan pemborosan IP paling minimal.'
    },
    {
      level: 'C2 (Pemahaman)',
      tipe: 'Pilihan Ganda',
      soal: 'Urutan warna kabel UTP standar TIA/EIA-568B untuk pin 1, 2, dan 3 secara berturut-turut adalah...',
      opsi: [
        'A. Putih Hijau - Hijau - Putih Oranye',
        'B. Putih Oranye - Oranye - Putih Hijau',
        'C. Oranye - Putih Oranye - Biru',
        'D. Putih Biru - Biru - Putih Coklat',
        'E. Putih Coklat - Coklat - Hijau'
      ],
      kunci: 'B',
      pembahasan: 'Standar T568B dimulai dari: 1. Putih Oranye, 2. Oranye, 3. Putih Hijau, 4. Biru, 5. Putih Biru, 6. Hijau, 7. Putih Coklat, 8. Coklat.'
    }
  ]
};

let showAnswers = true;

export function renderPembuatSoal(container) {
  const db = DB.get();
  const activeSet = db.questionSets[0] || null;

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Pembuat Soal Otomatis (Kunci & Pembahasan)</h1>
          <p class="text-sm text-slate-500">Generate paket soal HOTS/Vokasi SMK lengkap dengan kunci jawaban, pembahasan, dan cetak terpisah.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Form Generator -->
        <form id="form-gen-soal" class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 h-fit">
          <div class="flex items-center gap-2 text-emerald-800 font-bold">
            <i data-lucide="wand-sparkles" class="w-5 h-5 text-amber-500"></i>
            Parameter Generator Soal
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-700">Judul Paket Soal</label>
            <input name="judul" required value="Asesmen Sumatif Harian SMK" class="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-700">Mata Pelajaran</label>
            <select name="mapel" class="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm">
              ${db.subjects.map(s => `<option value="${escapeHTML(s.nama)}">${escapeHTML(s.nama)}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs font-semibold text-slate-700">Fase</label>
              <select name="fase" class="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm"><option>E</option><option>F</option></select>
            </div>
            <div>
              <label class="text-xs font-semibold text-slate-700">Jumlah Soal</label>
              <input type="number" name="jumlah" min="1" max="15" value="3" class="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm">
            </div>
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-700">Topik / Materi Khusus (Opsional)</label>
            <input name="topik" placeholder="Contoh: Normalisasi Database / Teologi Al-Ma'un" class="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm">
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-700">Level Kognitif</label>
            <select name="level" class="w-full mt-1 px-3 py-2 border border-slate-300 rounded-xl text-sm">
              <option value="Campuran">Campuran (C2 - C4 HOTS)</option>
              <option value="C4 (Analisis)">Fokus HOTS (C4 - C6)</option>
              <option value="C3 (Aplikasi)">Aplikasi Praktik (C3)</option>
            </select>
          </div>
          <button type="submit" class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-sm transition cursor-pointer flex items-center justify-center gap-2">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            Generate Soal & Pembahasan
          </button>
        </form>

        <!-- Hasil Paket Soal -->
        <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          ${activeSet ? `
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 class="font-extrabold text-slate-900 text-lg">${escapeHTML(activeSet.judul)}</h2>
                <p class="text-xs text-slate-500">${escapeHTML(activeSet.mapel)} • Fase ${escapeHTML(activeSet.fase)} • ${activeSet.questions.length} Butir Soal</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <button id="btn-toggle-key" class="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-lg cursor-pointer">
                  ${showAnswers ? 'Sembunyikan Kunci' : 'Tampilkan Kunci'}
                </button>
                <button id="btn-print-naskah" class="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer">Cetak Naskah Siswa</button>
                <button id="btn-print-kunci" class="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg cursor-pointer">Cetak Kunci & Pembahasan</button>
                <button id="btn-word-soal" class="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg cursor-pointer">Word (.doc)</button>
              </div>
            </div>

            <div class="space-y-4">
              ${activeSet.questions.map((q, idx) => `
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-emerald-800 text-xs">Soal No. ${idx + 1} • ${escapeHTML(q.tipe)}</span>
                    <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-semibold">${escapeHTML(q.level)}</span>
                  </div>
                  <p class="text-sm text-slate-800 font-medium leading-relaxed">${escapeHTML(q.soal)}</p>
                  ${q.opsi && q.opsi.length ? `
                    <div class="space-y-1 pl-2 text-xs text-slate-700">
                      ${q.opsi.map(o => `<div>${escapeHTML(o)}</div>`).join('')}
                    </div>
                  ` : ''}
                  ${showAnswers ? `
                    <div class="mt-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                      <div class="font-bold text-emerald-900">Kunci Jawaban: ${escapeHTML(q.kunci)}</div>
                      <div class="text-emerald-800"><span class="font-semibold">Pembahasan:</span> ${escapeHTML(q.pembahasan)}</div>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          ` : `<p class="text-sm text-slate-500">Belum ada paket soal. Gunakan panel di kiri untuk membuat soal otomatis.</p>`}
        </div>
      </div>
    </div>
  `;

  document.getElementById('form-gen-soal').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const mapel = fd.get('mapel');
    const topik = (fd.get('topik') || '').trim();
    const jumlah = Math.min(15, Math.max(1, parseInt(fd.get('jumlah'), 10) || 3));
    const levelPref = fd.get('level');

    const pool = QUESTION_TEMPLATES[mapel] || QUESTION_TEMPLATES['Pemrograman Web & Basis Data'];
    const generated = [];

    for (let i = 0; i < jumlah; i++) {
      const tpl = pool[i % pool.length];
      if (i < pool.length) {
        generated.push({ ...tpl, no: i + 1 });
      } else {
        const topikLabel = topik || mapel;
        generated.push({
          no: i + 1,
          tipe: 'Pilihan Ganda',
          level: levelPref === 'Campuran' ? 'C4 (Analisis)' : levelPref,
          soal: `[Konteks ${topikLabel}] Seorang teknisi/siswa SMK Muhammadiyah diminta mengevaluasi penerapan ${topikLabel} pada studi kasus industri. Langkah manakah yang paling tepat sesuai standar operasional dan etos kerja profesional?`,
          opsi: [
            `A. Melakukan analisis kebutuhan, menerapkan prosedur standar ${topikLabel}, dan memverifikasi hasil uji`,
            'B. Mengabaikan dokumentasi teknis agar pengerjaan lebih cepat',
            'C. Langsung melakukan eksekusi tanpa memeriksa keselamatan kerja',
            'D. Menggunakan konfigurasi acak tanpa pengujian',
            'E. Menyerahkan seluruh pekerjaan tanpa evaluasi kualitas'
          ],
          kunci: 'A',
          pembahasan: `Penerapan ${topikLabel} secara profesional menuntut analisis kebutuhan, kepatuhan pada standar operasional (SOP/K3LH), serta verifikasi hasil.`
        });
      }
    }

    DB.update(d => {
      d.questionSets.unshift({
        id: uid('QS'),
        judul: fd.get('judul'),
        mapel,
        fase: fd.get('fase'),
        createdAt: new Date().toISOString().slice(0, 10),
        questions: generated
      });
    });

    showToast(`Berhasil membuat ${generated.length} soal beserta kunci & pembahasan!`);
    renderPembuatSoal(container);
    if (window.lucide) window.lucide.createIcons();
  };

  if (activeSet) {
    document.getElementById('btn-toggle-key').onclick = () => {
      showAnswers = !showAnswers;
      renderPembuatSoal(container);
      if (window.lucide) window.lucide.createIcons();
    };

    const buildSoalHTML = (withKey) => `
      <div class="kop">
        <h2 style="margin:0;">${escapeHTML(activeSet.judul)}</h2>
        <p style="margin:4px 0 0;">${escapeHTML(db.school.nama)} • ${escapeHTML(activeSet.mapel)} (Fase ${escapeHTML(activeSet.fase)})</p>
      </div>
      ${activeSet.questions.map((q, i) => `
        <div style="margin-bottom:14px;">
          <p style="margin:0 0 4px;"><strong>${i + 1}.</strong> ${escapeHTML(q.soal)}</p>
          ${q.opsi && q.opsi.length ? `<div style="padding-left:18px;">${q.opsi.map(o => `<div>${escapeHTML(o)}</div>`).join('')}</div>` : '<p style="color:#64748b;font-style:italic;">(Soal Uraian)</p>'}
          ${withKey ? `<div style="margin-top:6px;padding:6px 10px;background:#ecfdf5;border-left:3px solid #059669;"><strong>Kunci: ${escapeHTML(q.kunci)}</strong><br>${escapeHTML(q.pembahasan)}</div>` : ''}
        </div>
      `).join('')}
    `;

    document.getElementById('btn-print-naskah').onclick = () => printHTMLContent(`Naskah Soal - ${activeSet.judul}`, buildSoalHTML(false));
    document.getElementById('btn-print-kunci').onclick = () => printHTMLContent(`Kunci & Pembahasan - ${activeSet.judul}`, buildSoalHTML(true));
    document.getElementById('btn-word-soal').onclick = () => exportWordDoc(`Soal-${activeSet.id}.doc`, activeSet.judul, buildSoalHTML(true));
  }
}
