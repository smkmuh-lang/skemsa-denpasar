# build_full_app.ps1
$ErrorActionPreference = "Stop"

$base = "c:\Users\user\.gemini\antigravity\scratch\kesiswaan-app"
$src = Join-Path $base "backup_original.html"
$dest = Join-Path $base "index.html"

Write-Host "Loading files..."
$raw = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)

# 1. Clean Mojibake safely WITHOUT touching literal '?' (which breaks JavaScript ternaries and optional chaining)
$raw = $raw -replace "\u00e2\u20ac\u00a2", "&bull;"
$raw = $raw -replace "\u00e2\u0080\u00a2", "&bull;"
$raw = $raw -replace "â€¢", "&bull;"
$raw = $raw -replace "\uFFFD", ""

# Clean specific corrupted emoji labels in the HTML template strings
$raw = $raw -replace '\? Bintang Merit', '⭐ Bintang Merit'
$raw = $raw -replace '\?\? Aman', '✅ Aman'
$raw = $raw -replace '\?\? Pengawasan', '⚠️ Pengawasan'
$raw = $raw -replace '\?\? Top Prestasi', '🏆 Top Prestasi'
$raw = $raw -replace '\?\? Siswa', '⚠️ Siswa'

# 2. Update print style & modal safety style in head
$modalSafetyCss = @'
    #printableArea, #printableArea *, #printableCardArea, #printableCardArea * {
      visibility: visible;
    }
    #printableArea, #printableCardArea {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      background: white !important;
      color: black !important;
    }
    .modal-backdrop[style*="display: none"], .modal-backdrop.hidden, .modal-backdrop[aria-hidden="true"] {
      display: none !important;
      pointer-events: none !important;
      visibility: hidden !important;
    }
'@

$raw = $raw -replace '(?s)#printableArea, #printableArea \* \{.*?\.no-print \{', "$modalSafetyCss`n    .no-print {"

# 3. Replace Header (between <header and </header>)
$headerNew = [System.IO.File]::ReadAllText((Join-Path $base "parts\header.html"), [System.Text.Encoding]::UTF8)
$headerRegex = [regex]'(?s)<header class="bg-white border-b.*?</header>'
$raw = $headerRegex.Replace($raw, $headerNew, 1)

# 4. Ensure loginOverlay has proper classes, style="display: none;", and aria-hidden
$raw = $raw -replace '(?s)<div id="loginOverlay" class="[^"]*".*?>', '<div id="loginOverlay" class="modal-backdrop fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 hidden items-center justify-center p-4" style="display: none;" aria-hidden="true">'

# 5. Ensure existing modals have proper classes, style="display: none;", and aria-hidden
$raw = $raw -replace '(?s)<div id="modalCatatPoin" class="[^"]*".*?>', '<div id="modalCatatPoin" class="modal-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden items-center justify-center p-4" style="display: none;" aria-hidden="true">'
$raw = $raw -replace '(?s)<div id="modalImportSpmb" class="[^"]*".*?>', '<div id="modalImportSpmb" class="modal-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden items-center justify-center p-4" style="display: none;" aria-hidden="true">'
$raw = $raw -replace '(?s)<div id="modalEditStudent" class="[^"]*".*?>', '<div id="modalEditStudent" class="modal-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden items-center justify-center p-4" style="display: none;" aria-hidden="true">'
$raw = $raw -replace '(?s)<div id="modalAddEkskul" class="[^"]*".*?>', '<div id="modalAddEkskul" class="modal-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden items-center justify-center p-4" style="display: none;" aria-hidden="true">'

# Replace modalAddKatalog with enhanced editable category & points modal
$newModalAddKatalog = @'
  <!-- MODAL: TAMBAH / EDIT ATURAN KATALOG POIN -->
  <div id="modalAddKatalog" class="modal-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 hidden items-center justify-center p-4" style="display: none;" aria-hidden="true">
    <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-slate-900 text-base" id="katalogModalTitle">Tambah Aturan Poin Merit</h3>
        <button type="button" onclick="closeModal('modalAddKatalog')" class="text-slate-400 hover:text-slate-600 p-1"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>
      <form id="katalogRuleForm" onsubmit="saveKatalogRule(event)" class="space-y-3 text-xs">
        <input type="hidden" id="katalogOriginalKode">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Kode Aturan *</label>
            <input type="text" id="katalogKode" required placeholder="Contoh: T14 / P10" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono uppercase font-bold">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Tipe Aturan *</label>
            <select id="katalogTipe" onchange="adjustKatalogSign()" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white">
              <option value="Pelanggaran">Pelanggaran (Minus -)</option>
              <option value="Prestasi">Prestasi (Plus +)</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block font-medium text-slate-700 mb-1">Deskripsi Kegiatan / Pelanggaran *</label>
          <input type="text" id="katalogNama" required class="w-full px-3 py-2 border border-slate-300 rounded-xl" placeholder="Uraian kegiatan atau pelanggaran...">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Kategori / Tingkat *</label>
            <select id="katalogKategori" onchange="handleKatalogKategoriChange()" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold bg-white text-slate-800">
              <optgroup label="Tingkat Pelanggaran (Kedisiplinan)">
                <option value="Ringan">Ringan</option>
                <option value="Sedang">Sedang</option>
                <option value="Berat">Berat</option>
                <option value="Sangat Berat">Sangat Berat</option>
              </optgroup>
              <optgroup label="Kategori Prestasi & Umum">
                <option value="Keagamaan">Keagamaan</option>
                <option value="Akademik">Akademik</option>
                <option value="Karakter">Karakter</option>
                <option value="Kedisiplinan">Kedisiplinan</option>
                <option value="Umum">Umum</option>
              </optgroup>
              <optgroup label="Lainnya">
                <option value="_custom">+ Ketik Kategori Lainnya...</option>
              </optgroup>
            </select>
            <input type="text" id="katalogKategoriCustom" placeholder="Ketik nama kategori..." class="mt-1.5 w-full px-3 py-1.5 border border-slate-300 rounded-xl hidden text-xs bg-slate-50">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Nilai Poin *</label>
            <input type="number" id="katalogPoin" required class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold">
            <p class="text-[10px] text-slate-400 mt-0.5" id="katalogPoinHint">Pelanggaran bertanda minus (-)</p>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onclick="closeModal('modalAddKatalog')" class="px-4 py-2 border border-slate-300 text-slate-600 rounded-xl hover:bg-slate-50 font-medium">Batal</button>
          <button type="submit" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition">Simpan Aturan</button>
        </div>
      </form>
    </div>
  </div>
'@
$raw = $raw -replace '(?s)<!-- MODAL: TAMBAH / EDIT ATURAN KATALOG POIN -->\s*<div id="modalAddKatalog".*?</div>\s*</div>', $newModalAddKatalog

# 6. In view-dashboard: Add School info bar right under Welcome banner
$dashCard = @'
      <!-- School Information & TA Bar -->
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <img src="logo-smk.png" alt="Logo SMK" class="w-10 h-10 object-contain drop-shadow-xs shrink-0">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-slate-900 text-xs sm:text-sm">SMK MUHAMMADIYAH DENPASAR</span>
              <span class="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold px-2 py-0.5 rounded-full">STATUS: TERAKREDITASI A</span>
            </div>
            <p class="text-[11px] text-slate-500 font-medium" id="dashTahunAjaranText">Tahun Ajaran 2026/2027 • Semester Ganjil • NPSN: 69587343</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="openSchoolSettingsModal()" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 shadow-2xs">
            <i data-lucide="edit-2" class="w-3.5 h-3.5 text-indigo-600"></i> Edit Detail SMK & TA
          </button>
        </div>
      </div>
'@
$raw = $raw -replace '(?s)(<!-- Welcome Banner -->.*?</div>\s*</div>)', "`$1`n`n$dashCard"

# 7. In view-database-siswa: Add CSV and Backup buttons to action bar
$dbBtns = @'
        <div class="flex items-center gap-2 flex-wrap">
          <button onclick="openImportSpmbModal()" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition" title="Impor calon siswa baru dari pendaftaran SPMB">
            <i data-lucide="download-cloud" class="w-4 h-4"></i> Impor SPMB
          </button>
          <button onclick="openBackupRestoreModal()" class="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition" title="Impor data dari Google Form atau Berkas CSV">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Impor / Ekspor CSV
          </button>
          <button onclick="luluskanKelasXII()" class="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition" title="Pindahkan siswa Kelas XII ke status Alumni">
            <i data-lucide="graduation-cap" class="w-4 h-4"></i> Luluskan Kelas XII
          </button>
          <button onclick="pulihkanSemuaAlumniKeKelasXII()" class="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition" title="Kembalikan siswa yang tidak sengaja pindah ke Alumni kembali menjadi siswa aktif Kelas XII">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i> Pulihkan Alumni ke XII
          </button>
          <button onclick="openEditStudentModal(null)" class="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition">
            <i data-lucide="user-plus" class="w-4 h-4"></i> + Tambah Siswa Manual
          </button>
        </div>
'@
$raw = $raw -replace '(?s)<div class="flex items-center gap-2 flex-wrap">.*?<button onclick="openEditStudentModal\(null\)".*?</div>', $dbBtns

# 8. In view-dokumen: Add Editable SP Controls Box before Printable Area
$spEditBox = @'
      <!-- Editable SP Controls (Muncul saat tab SP aktif) -->
      <div id="spEditControlsBox" class="bg-amber-50 border border-amber-200 p-4 rounded-3xl shadow-xs space-y-3 no-print hidden">
        <div class="flex items-center justify-between">
          <div class="font-bold text-amber-900 text-xs flex items-center gap-1.5">
            <i data-lucide="edit-3" class="w-4 h-4 text-amber-700"></i> Pengaturan Khusus Surat Peringatan (SP) Sebelum Dicetak:
          </div>
          <span class="text-[10px] text-amber-700 font-semibold">Teks langsung ter-update di surat bawah</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Nomor Surat SP</label>
            <input type="text" id="inputSpNomor" oninput="updateSpCustomSettings()" placeholder="SP.01/SMKM/KESISWAAN/XI/2026" class="w-full px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-mono">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Hari & Tanggal Menghadap</label>
            <input type="text" id="inputSpHariTgl" oninput="updateSpCustomSettings()" value="Senin, 02 November 2026" class="w-full px-3 py-1.5 border border-slate-300 rounded-xl bg-white">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Waktu / Pukul</label>
            <input type="text" id="inputSpWaktu" oninput="updateSpCustomSettings()" value="Pukul 09.00 WITA - Selesai" class="w-full px-3 py-1.5 border border-slate-300 rounded-xl bg-white">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Tempat Menghadap</label>
            <input type="text" id="inputSpTempat" oninput="updateSpCustomSettings()" value="Ruang Bimbingan Konseling (BK) SMK Muhammadiyah Denpasar" class="w-full px-3 py-1.5 border border-slate-300 rounded-xl bg-white">
          </div>
        </div>
      </div>
'@
$raw = $raw -replace '(?s)(<!-- Preview Sheet Area -->)', "$spEditBox`n`n      `$1"

# 9. Append Extra Modals right before <footer>
$modalsNew = [System.IO.File]::ReadAllText((Join-Path $base "parts\modals_extra.html"), [System.Text.Encoding]::UTF8)
$raw = $raw -replace '(?s)(<!-- FOOTER -->\s*<footer)', "$modalsNew`n`n  `$1"

# 10. Replace Footer with Dynamic Editable Footer
$dynamicFooter = @'
  <!-- FOOTER -->
  <footer class="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 mt-auto no-print">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold text-xs"><i data-lucide="shield-check" class="w-3.5 h-3.5"></i></div>
        <span class="font-extrabold text-slate-800" id="footerSchoolName">SMK MUHAMMADIYAH DENPASAR</span>
        <span class="text-slate-400"> &bull; SIM Kesiswaan & Disiplin Karakter</span>
      </div>
      <div class="flex items-center gap-2 flex-wrap justify-center sm:justify-end">
        <span>NPSN: <span id="footerNpsn" class="font-mono">69587343</span> &bull; Terakreditasi <span id="footerAkreditasi">A</span> &bull; <span id="footerAlamat">Jl. Batukaru No. 44 Pemecutan, Denpasar Barat</span></span>
        <button type="button" onclick="openSchoolSettingsModal()" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-indigo-700 rounded-lg text-[11px] font-bold border border-slate-200 transition flex items-center gap-1 shadow-2xs" title="Ubah Profil, NPSN, dan Alamat Sekolah">
          <i data-lucide="edit" class="w-3 h-3"></i> Ubah Profil & Alamat
        </button>
      </div>
    </div>
  </footer>
'@
$footerRegex = [regex]'(?s)<!-- FOOTER -->\s*<footer class="bg-white border-t.*?</footer>'
$raw = $footerRegex.Replace($raw, $dynamicFooter, 1)

# 11. Now inject the extra scripts into the script block right after `let docPreviewMode = 'raport';`
$scriptsNew = [System.IO.File]::ReadAllText((Join-Path $base "parts\scripts_extra.js"), [System.Text.Encoding]::UTF8)
$raw = $raw -replace "let docPreviewMode = 'raport';", "let docPreviewMode = 'raport';`n`n$scriptsNew"

# 12. Update openModal and closeModal in script with safety
$modalFuncsOld = @'
    function openModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    }
'@

$modalFuncsNew = @'
    function openModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'flex';
        el.classList.remove('hidden');
        el.setAttribute('aria-hidden', 'false');
      }
      try { if (window.lucide) lucide.createIcons(); } catch(e) {}
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'none';
        el.classList.add('hidden');
        el.setAttribute('aria-hidden', 'true');
      }
    }
'@
$raw = $raw -replace [regex]::Escape($modalFuncsOld), $modalFuncsNew

# 13. Update openLoginOverlay to use openModal('loginOverlay')
$raw = $raw -replace "document\.getElementById\('loginOverlay'\)\.classList\.remove\('hidden'\);", "openModal('loginOverlay');"

# 14. Make switchTab 100% resilient with try-catch so it never fails
$oldSwitchTab = @'
    function switchTab(tab) {
      const tabs = ['dashboard', 'database-siswa', 'kedisiplinan', 'ekskul', 'alumni', 'dokumen'];
      tabs.forEach(t => {
        const v = document.getElementById('view-' + t);
        const b = document.getElementById('tab-btn-' + t);
        if (v) v.classList.add('hidden');
        if (b) {
          b.className = "py-2.5 px-3 border-b-2 border-transparent text-slate-500 hover:text-slate-900 whitespace-nowrap flex items-center gap-1.5";
        }
      });

      const targetV = document.getElementById('view-' + tab);
      const targetB = document.getElementById('tab-btn-' + tab);
      if (targetV) targetV.classList.remove('hidden');
      if (targetB) {
        targetB.className = "py-2.5 px-3 border-b-2 border-indigo-600 text-indigo-600 font-bold whitespace-nowrap flex items-center gap-1.5";
      }

      if (tab === 'dashboard') renderDashboardView();
      else if (tab === 'database-siswa') renderDatabaseStudents();
      else if (tab === 'kedisiplinan') { renderPoinLogTable(); renderKatalogPoinTable(); }
      else if (tab === 'ekskul') { renderEkskulTable(); renderEkskulPilihanTable(); }
      else if (tab === 'alumni') renderTracerAlumniTable();
      else if (tab === 'dokumen') renderDocumentPreview();

      if (window.lucide) lucide.createIcons();
    }
'@

$newSwitchTab = @'
    function switchTab(tab) {
      try {
        const tabs = ['dashboard', 'database-siswa', 'kedisiplinan', 'ekskul', 'alumni', 'dokumen'];
        tabs.forEach(t => {
          const v = document.getElementById('view-' + t);
          const b = document.getElementById('tab-btn-' + t);
          if (v) v.classList.add('hidden');
          if (b) {
            b.className = "py-2.5 px-3 border-b-2 border-transparent text-slate-500 hover:text-slate-900 whitespace-nowrap flex items-center gap-1.5 transition";
          }
        });

        const targetV = document.getElementById('view-' + tab);
        const targetB = document.getElementById('tab-btn-' + tab);
        if (targetV) targetV.classList.remove('hidden');
        if (targetB) {
          targetB.className = "py-2.5 px-3 border-b-2 border-indigo-600 text-indigo-600 font-bold whitespace-nowrap flex items-center gap-1.5 transition";
        }

        if (tab === 'dashboard') renderDashboardView();
        else if (tab === 'database-siswa') renderDatabaseStudents();
        else if (tab === 'kedisiplinan') { renderPoinLogTable(); renderKatalogPoinTable(); }
        else if (tab === 'ekskul') { renderEkskulTable(); renderEkskulPilihanTable(); }
        else if (tab === 'alumni') renderTracerAlumniTable();
        else if (tab === 'dokumen') renderDocumentPreview();

        try { if (window.lucide) lucide.createIcons(); } catch(e) {}
      } catch (err) {
        console.error("Gagal berpindah tab " + tab + ":", err);
      }
    }
'@
$raw = $raw -replace [regex]::Escape($oldSwitchTab), $newSwitchTab

# 15. SURGICAL REPLACEMENT: Inside renderDatabaseStudents, replace the name cell and action cell
$oldDbRowRegex = [regex]'(?s)(if \(!matchCat \|\| !matchStatus \|\| !matchJurusan \|\| !matchSearch\) return;\s*count\+\+;.*?const tr = document\.createElement\(''tr''\);.*?tr\.innerHTML = `)(.*?)(\s*`;\s*tbody\.appendChild\(tr\);)'

$newInnerHtml = @'

          <td class="py-2.5 px-3 text-center font-mono font-bold text-slate-600">${s.nis}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">
            <button onclick="openStudentDetailModal(${s.nis})" class="text-left font-bold text-slate-900 hover:text-indigo-600 transition underline decoration-dotted underline-offset-2 flex items-center gap-1 group" title="Klik untuk lihat detail siswa & pasfoto">
              <span>${s.nama}</span>
              ${s.plus > 0 ? '<span class="text-[10px] text-amber-600 font-bold">★</span>' : ''}
              <i data-lucide="external-link" class="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition"></i>
            </button>
          </td>
          <td class="py-2.5 px-3 text-center font-semibold text-slate-700">${s.kelas}</td>
          <td class="py-2.5 px-3 text-center font-bold text-indigo-700">${s.prodi}</td>
          <td class="py-2.5 px-3 text-right font-mono text-slate-500">${s.saldoAwal}</td>
          <td class="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">${s.plus > 0 ? '+' + s.plus : '0'}</td>
          <td class="py-2.5 px-3 text-right font-mono font-bold text-rose-700">${s.minus < 0 ? s.minus : '0'}</td>
          <td class="py-2.5 px-3 text-right font-mono font-black text-slate-900 text-sm">${saldo}</td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBadge}">${statusTitle}</span>
          </td>
          <td class="py-2.5 px-3 text-center">
            <div class="flex items-center justify-center gap-1">
              ${(s.status === 'alumni' || s.kelas === 'Alumni') ? `
              <button onclick="pulihkanSiswaDariAlumni(${s.nis})" title="Pulihkan Siswa ini kembali ke Kelas XII" class="p-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg font-bold text-[11px] transition flex items-center gap-1">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span class="hidden xl:inline">Pulihkan</span>
              </button>
              ` : ''}
              <button onclick="openPrintCardModal(${s.nis})" title="Cetak Kartu Tanda Pelajar dengan Pasfoto" class="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg font-bold text-[11px] transition flex items-center gap-1">
                <i data-lucide="id-card" class="w-3.5 h-3.5"></i>
                <span class="hidden xl:inline">Kartu</span>
              </button>
              <button onclick="openRaportForStudent(${s.nis})" title="Cetak Raport Disiplin" class="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="openEditStudentModal(${s.nis})" title="Edit Data Siswa Lengkap" class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
'@

$raw = $oldDbRowRegex.Replace($raw, "`$1$newInnerHtml`$3", 1)

# 16. Update renderKatalogPoinTable to add badges and Edit button, and remove old duplicate katalog functions
$oldRenderKatalog = @'
    function renderKatalogPoinTable() {
      const tbodyPel = document.getElementById('katalogPelanggaranTableBody');
      const tbodyPres = document.getElementById('katalogPrestasiTableBody');
      if (tbodyPel) tbodyPel.innerHTML = '';
      if (tbodyPres) tbodyPres.innerHTML = '';

      katalogPoinMerit.forEach(k => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        if (k.tipe === 'Pelanggaran' && tbodyPel) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-rose-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${k.kategori || 'Umum'}</span></td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-rose-700">${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <button onclick="deleteKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
            </td>
          `;
          tbodyPel.appendChild(tr);
        } else if (k.tipe === 'Prestasi' && tbodyPres) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">${k.kategori || 'Umum'}</span></td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-700">+${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <button onclick="deleteKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
            </td>
          `;
          tbodyPres.appendChild(tr);
        }
      });
      if (window.lucide) lucide.createIcons();
    }
'@

$newRenderKatalog = @'
    function renderKatalogPoinTable() {
      const tbodyPel = document.getElementById('katalogPelanggaranTableBody');
      const tbodyPres = document.getElementById('katalogPrestasiTableBody');
      if (tbodyPel) tbodyPel.innerHTML = '';
      if (tbodyPres) tbodyPres.innerHTML = '';

      const getKatBadge = (kategori, tipe) => {
        const kat = (kategori || 'Umum').trim();
        if (tipe === 'Pelanggaran') {
          if (kat === 'Ringan') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Ringan</span>`;
          if (kat === 'Sedang') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200">Sedang</span>`;
          if (kat === 'Berat') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Berat</span>`;
          if (kat === 'Sangat Berat') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300 font-black">Sangat Berat</span>`;
          return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${kat}</span>`;
        } else {
          if (kat === 'Keagamaan') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Keagamaan</span>`;
          if (kat === 'Akademik') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">Akademik</span>`;
          if (kat === 'Karakter') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">Karakter</span>`;
          return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">${kat}</span>`;
        }
      };

      katalogPoinMerit.forEach(k => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        if (k.tipe === 'Pelanggaran' && tbodyPel) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-rose-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center">${getKatBadge(k.kategori, 'Pelanggaran')}</td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-rose-700">${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button type="button" onclick="openEditKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-indigo-600 transition" title="Edit Aturan, Kategori & Poin"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
                <button type="button" onclick="deleteKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-rose-600 transition" title="Hapus Aturan"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
              </div>
            </td>
          `;
          tbodyPel.appendChild(tr);
        } else if (k.tipe === 'Prestasi' && tbodyPres) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center">${getKatBadge(k.kategori, 'Prestasi')}</td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-700">+${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button type="button" onclick="openEditKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-indigo-600 transition" title="Edit Aturan, Kategori & Poin"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
                <button type="button" onclick="deleteKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-rose-600 transition" title="Hapus Aturan"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
              </div>
            </td>
          `;
          tbodyPres.appendChild(tr);
        }
      });
      if (window.lucide) lucide.createIcons();
    }
'@

$raw = $raw -replace [regex]::Escape($oldRenderKatalog), $newRenderKatalog

# Remove old duplicate katalog functions in backup_original so scripts_extra.js is the single source of truth
$oldKatalogFuncs = @'
    function openModalKatalog(tipe) {
      document.getElementById('katalogRuleForm').reset();
      document.getElementById('katalogOriginalKode').value = '';
      document.getElementById('katalogTipe').value = tipe;
      document.getElementById('katalogModalTitle').textContent = `Tambah Aturan ${tipe}`;
      openModal('modalAddKatalog');
    }

    function adjustKatalogSign() {
      const tipe = document.getElementById('katalogTipe').value;
      const pInput = document.getElementById('katalogPoin');
      let val = Math.abs(parseInt(pInput.value) || 50);
      if (tipe === 'Pelanggaran') pInput.value = -val;
      else pInput.value = val;
    }

    function saveKatalogRule(e) {
      e.preventDefault();
      const kode = document.getElementById('katalogKode').value.trim().toUpperCase();
      const nama = document.getElementById('katalogNama').value.trim();
      const tipe = document.getElementById('katalogTipe').value;
      const kategori = document.getElementById('katalogKategori').value.trim() || 'Umum';
      let poin = parseInt(document.getElementById('katalogPoin').value);

      if (tipe === 'Pelanggaran' && poin > 0) poin = -poin;
      if (tipe === 'Prestasi' && poin < 0) poin = Math.abs(poin);

      katalogPoinMerit.push({ kode, nama, tipe, kategori, poin });
      closeModal('modalAddKatalog');
      renderKatalogPoinTable();
      populateDropdowns();
      alert(`Aturan ${kode} berhasil ditambahkan!`);
    }

    function deleteKatalogRule(kode) {
      if (!confirm(`Hapus aturan ${kode} dari katalog?`)) return;
      katalogPoinMerit = katalogPoinMerit.filter(x => x.kode !== kode);
      renderKatalogPoinTable();
      populateDropdowns();
    }
'@

$raw = $raw -replace [regex]::Escape($oldKatalogFuncs), "    // (Katalog Merit functions handled by scripts_extra.js)"

# 17. Update setDocPreviewMode to toggle #spEditControlsBox
$oldSetDoc = @'
    function setDocPreviewMode(mode) {
      docPreviewMode = mode;
      const bRaport = document.getElementById('btnDocRaport');
      const bSP = document.getElementById('btnDocSP');
      if (mode === 'raport') {
        bRaport.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-indigo-700 shadow-2xs flex items-center gap-1.5 transition";
        bSP.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
      } else {
        bRaport.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
        bSP.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-700 shadow-2xs flex items-center gap-1.5 transition";
      }
      renderDocumentPreview();
    }
'@

$newSetDoc = @'
    function setDocPreviewMode(mode) {
      docPreviewMode = mode;
      const bRaport = document.getElementById('btnDocRaport');
      const bSP = document.getElementById('btnDocSP');
      const spBox = document.getElementById('spEditControlsBox');
      if (mode === 'raport') {
        bRaport.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-indigo-700 shadow-2xs flex items-center gap-1.5 transition";
        bSP.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
        if (spBox) spBox.classList.add('hidden');
      } else {
        bRaport.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
        bSP.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-700 shadow-2xs flex items-center gap-1.5 transition";
        if (spBox) spBox.classList.remove('hidden');
      }
      renderDocumentPreview();
    }

    function updateSpCustomSettings() {
      const nomor = document.getElementById('inputSpNomor')?.value.trim();
      const tgl = document.getElementById('inputSpHariTgl')?.value.trim();
      const waktu = document.getElementById('inputSpWaktu')?.value.trim();
      const tempat = document.getElementById('inputSpTempat')?.value.trim();
      
      if (nomor !== undefined) spCustomSettings.nomorSp = nomor;
      if (tgl !== undefined) spCustomSettings.hariTanggal = tgl;
      if (waktu !== undefined) spCustomSettings.waktu = waktu;
      if (tempat !== undefined) spCustomSettings.tempat = tempat;

      renderDocumentPreview();
    }
'@
$raw = $raw -replace [regex]::Escape($oldSetDoc), $newSetDoc

# 18. Update renderDocumentPreview Kop & Signatures to use schoolSettings and spCustomSettings
$oldRaportKop = @'
          <!-- KOP SURAT RESMI PERSIS EXCEL -->
          <div class="border-b-2 border-slate-900 pb-3 mb-6 text-center">
            <h1 class="text-xl font-black text-slate-900 tracking-tight">SMK MUHAMMADIYAH DENPASAR</h1>
            <div class="text-xs font-bold text-slate-700 uppercase tracking-widest mt-0.5">Terakreditasi A &bull; NPSN: 69587343</div>
            <h2 class="text-sm font-extrabold text-slate-900 uppercase tracking-wider mt-2 underline">LAPORAN REKAM JEJAK KEDISIPLINAN & PRESTASI SISWA</h2>
            <div class="text-[11px] text-slate-500 mt-0.5">Tahun Ajaran 2026/2027 &bull; Semester Ganjil</div>
          </div>
'@

$newRaportKop = @'
          <!-- KOP SURAT RESMI -->
          <div class="border-b-2 border-slate-900 pb-3 mb-6 text-center">
            <div class="flex items-center justify-center gap-3 mb-2">
              <img src="logo-smk.png" alt="Logo SMK" class="w-14 h-14 object-contain">
              <div>
                <h1 class="text-xl font-black text-slate-900 tracking-tight">${schoolSettings.namaSekolah}</h1>
                <div class="text-xs font-bold text-slate-700 uppercase tracking-widest mt-0.5">Terakreditasi ${schoolSettings.akreditasi} &bull; NPSN: ${schoolSettings.npsn}</div>
                <div class="text-[10px] text-slate-500">${schoolSettings.alamat} &bull; Telp: ${schoolSettings.telp}</div>
              </div>
            </div>
            <h2 class="text-sm font-extrabold text-slate-900 uppercase tracking-wider mt-2 underline">LAPORAN REKAM JEJAK KEDISIPLINAN & PRESTASI SISWA</h2>
            <div class="text-[11px] text-slate-500 mt-0.5">Tahun Ajaran ${schoolSettings.tahunAjaran} &bull; Semester ${schoolSettings.semester}</div>
          </div>
'@

$raw = $raw -replace [regex]::Escape($oldRaportKop), $newRaportKop

# Update signatures in Raport
$oldTtdRaport = @'
          <!-- TANDA TANGAN RESMI PERSIS EXCEL -->
          <div class="text-right text-xs mb-3 text-slate-600">Denpasar, 23 Oktober 2026</div>
          <div class="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( DM. Edy Suprayitno, S.Pd.,Gr )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : 1.197.982</p>
            </div>
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( Ronny Irvano, S. Kom )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : 1.624.125</p>
            </div>
          </div>
'@

$newTtdRaport = @'
          <!-- TANDA TANGAN RESMI -->
          <div class="text-right text-xs mb-3 text-slate-600">Denpasar, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</div>
          <div class="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kepalaSekolah} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKepsek}</p>
            </div>
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kaurKesiswaan} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKaur}</p>
            </div>
          </div>
'@
$raw = $raw -replace [regex]::Escape($oldTtdRaport), $newTtdRaport

# Update Kop & SP Body in SP mode
$oldSpSection = @'
        // Mode Surat Peringatan (SP)
        let spTitle = "SURAT PERINGATAN 1 (SP 1)";
        if (saldo <= 500) spTitle = "SURAT PERINGATAN 2 (SP 2)";
        if (saldo <= 300) spTitle = "SURAT PERINGATAN 3 (SP 3)";

        docHtml = `
          <!-- KOP SURAT RESMI -->
          <div class="border-b-2 border-slate-900 pb-3 mb-6 text-center">
            <h1 class="text-xl font-black text-slate-900 tracking-tight">SMK MUHAMMADIYAH DENPASAR</h1>
            <div class="text-xs font-bold text-slate-700 uppercase tracking-widest mt-0.5">Terakreditasi A &bull; NPSN: 69587343</div>
            <div class="text-[10px] text-slate-500">Jl. Batukaru No. 44 Pemecutan, Denpasar Barat &bull; Telp: (0361) 422615</div>
          </div>

          <div class="text-center mb-6">
            <h2 class="text-sm font-black uppercase tracking-wider underline text-rose-800">${spTitle}</h2>
            <div class="text-[11px] font-mono text-slate-600 font-bold mt-1">Nomor: SP.${saldo <= 500 ? '02' : '01'}/SMKM/KESISWAAN/X/2026</div>
          </div>

          <div class="space-y-3 text-xs leading-relaxed text-slate-800 mb-6">
            <p>Kepada Yth.<br><b>Bapak/Ibu Orang Tua / Wali dari Siswa:</b></p>
            <table class="ml-4 text-xs">
              <tr><td class="w-28 text-slate-500 font-medium py-0.5">Nama Siswa</td><td>: <b>${s.nama}</b></td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">NIS</td><td class="font-mono">: ${s.nis}</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Kelas / Prodi</td><td>: ${s.kelas} (${s.prodi})</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Sisa Saldo Poin</td><td class="font-mono font-black text-rose-700">: ${saldo} Poin (Batas Aman: 1.000 Poin)</td></tr>
            </table>

            <p class="pt-2">
              Sehubungan dengan rekam jejak kedisiplinan siswa yang bersangkutan berdasarkan Sistem Merit Disiplin Karakter, telah terjadi pelanggaran dengan rincian akumulasi minus <b>${s.minus} poin</b>.
            </p>

            <p>
              Dengan ini pihak sekolah menerbitkan <b>${spTitle}</b> dan mengundang Bapak/Ibu Orang Tua/Wali untuk hadir menghadap Tim Bimbingan Konseling (BK) dan Kaur Kesiswaan guna pembinaan karakter peserta didik:
            </p>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 ml-4">
              <div>Hari, Tanggal : <b>Senin, 02 November 2026</b></div>
              <div>Waktu : <b>Pukul 09.00 WITA - Selesai</b></div>
              <div>Tempat : <b>Ruang Bimbingan Konseling (BK) SMK Muhammadiyah Denpasar</b></div>
            </div>

            <p class="pt-2">Demikian surat peringatan dan pemanggilan ini kami sampaikan, atas perhatian dan kerjasama Bapak/Ibu kami ucapkan terima kasih.</p>
          </div>

          <!-- TANDA TANGAN RESMI -->
          <div class="text-right text-xs mb-3 text-slate-600">Denpasar, 23 Oktober 2026</div>
          <div class="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( DM. Edy Suprayitno, S.Pd.,Gr )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : 1.197.982</p>
            </div>
            <div>
              <p class="text-slate-600">Hormat kami,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( Ronny Irvano, S. Kom )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : 1.624.125</p>
            </div>
          </div>
'@

$newSpSection = @'
        // Mode Surat Peringatan (SP)
        let spTitle = "SURAT PERINGATAN 1 (SP 1)";
        let defaultNomor = "01";
        if (saldo <= (schoolSettings.sp3Threshold || 300)) {
          spTitle = "SURAT PERINGATAN 3 (SP 3)";
          defaultNomor = "03";
        } else if (saldo <= (schoolSettings.sp2Threshold || 500)) {
          spTitle = "SURAT PERINGATAN 2 (SP 2)";
          defaultNomor = "02";
        }
        const noSurat = spCustomSettings.nomorSp || `SP.${defaultNomor}/SMKM/KESISWAAN/${new Date().getFullYear()}`;

        docHtml = `
          <!-- KOP SURAT RESMI -->
          <div class="border-b-2 border-slate-900 pb-3 mb-6 text-center">
            <div class="flex items-center justify-center gap-3 mb-2">
              <img src="logo-smk.png" alt="Logo SMK" class="w-14 h-14 object-contain">
              <div>
                <h1 class="text-xl font-black text-slate-900 tracking-tight">${schoolSettings.namaSekolah}</h1>
                <div class="text-xs font-bold text-slate-700 uppercase tracking-widest mt-0.5">Terakreditasi ${schoolSettings.akreditasi} &bull; NPSN: ${schoolSettings.npsn}</div>
                <div class="text-[10px] text-slate-500">${schoolSettings.alamat} &bull; Telp: ${schoolSettings.telp}</div>
              </div>
            </div>
          </div>

          <div class="text-center mb-6">
            <h2 class="text-sm font-black uppercase tracking-wider underline text-rose-800">${spTitle}</h2>
            <div class="text-[11px] font-mono text-slate-600 font-bold mt-1">Nomor: ${noSurat}</div>
          </div>

          <div class="space-y-3 text-xs leading-relaxed text-slate-800 mb-6">
            <p>Kepada Yth.<br><b>Bapak/Ibu Orang Tua / Wali dari Siswa:</b></p>
            <table class="ml-4 text-xs">
              <tr><td class="w-28 text-slate-500 font-medium py-0.5">Nama Siswa</td><td>: <b>${s.nama}</b></td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">NIS</td><td class="font-mono">: ${s.nis}</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Kelas / Prodi</td><td>: ${s.kelas} (${s.prodi})</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Sisa Saldo Poin</td><td class="font-mono font-black text-rose-700">: ${saldo} Poin (Batas Poin Aman: 1.000 Poin)</td></tr>
            </table>

            <p class="pt-2">
              Sehubungan dengan rekam jejak kedisiplinan siswa yang bersangkutan berdasarkan Sistem Merit Disiplin Karakter, telah terjadi akumulasi pelanggaran minus <b>${s.minus} poin</b>.
            </p>

            <p>
              Dengan ini pihak sekolah menerbitkan <b>${spTitle}</b> dan mengundang Bapak/Ibu Orang Tua/Wali untuk hadir menghadap Tim Bimbingan Konseling (BK) dan Kaur Kesiswaan guna pembinaan karakter peserta didik:
            </p>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 ml-4 space-y-1">
              <div>Hari, Tanggal : <b>${spCustomSettings.hariTanggal}</b></div>
              <div>Waktu : <b>${spCustomSettings.waktu}</b></div>
              <div>Tempat : <b>${spCustomSettings.tempat}</b></div>
            </div>

            <p class="pt-2">Demikian surat peringatan dan pemanggilan ini kami sampaikan, atas perhatian dan kerjasama Bapak/Ibu kami ucapkan terima kasih.</p>
          </div>

          <!-- TANDA TANGAN RESMI -->
          <div class="text-right text-xs mb-3 text-slate-600">Denpasar, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</div>
          <div class="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kepalaSekolah} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKepsek}</p>
            </div>
            <div>
              <p class="text-slate-600">Hormat kami,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kaurKesiswaan} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKaur}</p>
            </div>
          </div>
'@
$raw = $raw -replace [regex]::Escape($oldSpSection), $newSpSection

# 19. Save Master Students in saveStudentForm & deleteCurrentStudentFromForm & update deletePoinLog
$raw = $raw -replace "closeModal\('modalEditStudent'\);\s*renderDatabaseStudents\(\);", "saveMasterStudentsToLocalStorage();`n      closeModal('modalEditStudent');`n      renderDatabaseStudents();"
$raw = $raw -replace "masterStudents = masterStudents\.filter\(x => x\.nis\.toString\(\) !== origNis\.toString\(\)\);", "masterStudents = masterStudents.filter(x => x.nis.toString() !== origNis.toString());`n      saveMasterStudentsToLocalStorage();"

# Update deletePoinLog to persist changes to localStorage and update document preview
$raw = $raw -replace "poinLogHistory\.splice\(idx, 1\);\s*renderPoinLogTable\(\);", "poinLogHistory.splice(idx, 1);`n      try { saveStateToLocalStorage(); } catch (e) {}`n      saveMasterStudentsToLocalStorage();`n      renderPoinLogTable();"

# Add Pelanggaran & Prestasi fields to modalEditStudent
$oldEditInputs = @'
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Saldo Modal Poin Awal</label>
            <input type="number" id="studentFormSaldoAwal" value="1000" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Status Keaktifan</label>
            <select id="studentFormStatus" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold">
              <option value="aktif">Aktif</option>
              <option value="alumni">Alumni</option>
              <option value="pindah">Pindah / Keluar</option>
            </select>
          </div>
        </div>
'@

$newEditInputs = @'
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Saldo Modal Poin Awal</label>
            <input type="number" id="studentFormSaldoAwal" value="1000" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Status Keaktifan</label>
            <select id="studentFormStatus" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold">
              <option value="aktif">Aktif</option>
              <option value="alumni">Alumni</option>
              <option value="pindah">Pindah / Keluar</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Poin Pelanggaran (-) <span class="text-[10px] text-slate-400 font-normal">Ketik 0 utk hapus</span></label>
            <input type="number" id="studentFormMinus" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-rose-700" placeholder="0">
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Poin Prestasi (+)</label>
            <input type="number" id="studentFormPlus" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-emerald-700" placeholder="0">
          </div>
        </div>
'@
$raw = $raw -replace [regex]::Escape($oldEditInputs), $newEditInputs

# Populate & save minus and plus in modalEditStudent
$raw = $raw -replace "document\.getElementById\('studentFormStatus'\)\.value = s\.status \|\| 'aktif';", "document.getElementById('studentFormStatus').value = s.status || 'aktif';`n        document.getElementById('studentFormMinus').value = s.minus || 0;`n        document.getElementById('studentFormPlus').value = s.plus || 0;"
$raw = $raw -replace "document\.getElementById\('studentFormSaldoAwal'\)\.value = 1000;", "document.getElementById('studentFormSaldoAwal').value = 1000;`n        document.getElementById('studentFormMinus').value = 0;`n        document.getElementById('studentFormPlus').value = 0;"

$raw = $raw -replace "s\.status = status;", "s.status = status;`n          const fMinus = parseInt(document.getElementById('studentFormMinus')?.value) || 0;`n          const fPlus = parseInt(document.getElementById('studentFormPlus')?.value) || 0;`n          s.minus = fMinus > 0 ? -fMinus : fMinus;`n          s.plus = fPlus < 0 ? Math.abs(fPlus) : fPlus;`n          if (s.minus === 0 && typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory)) {`n            poinLogHistory = poinLogHistory.filter(l => !(l.nis.toString() === s.nis.toString() && l.total < 0));`n            try { saveStateToLocalStorage(); } catch(e) {}`n          }"

# Also save state in saveCatatPoin
$raw = $raw -replace "renderDatabaseStudents\(\);\s*alert\(`Berhasil mencatat", "saveStateToLocalStorage();`n      renderDatabaseStudents();`n      alert(`Berhasil mencatat"

# 20. Update DOMContentLoaded to call loadAllStateFromLocalStorage() safely
$oldInit = @'
    window.addEventListener('DOMContentLoaded', () => {
      populateDropdowns();
'@

$newInit = @'
    window.addEventListener('DOMContentLoaded', () => {
      try { loadAllStateFromLocalStorage(); } catch(e) { console.warn(e); }
      populateDropdowns();
'@
$raw = $raw -replace [regex]::Escape($oldInit), $newInit

Write-Host "Writing output to $dest..."
[System.IO.File]::WriteAllText($dest, $raw, [System.Text.Encoding]::UTF8)

Write-Host "Successfully generated index.html. Total bytes: $([System.IO.FileInfo]::new($dest).Length)"
