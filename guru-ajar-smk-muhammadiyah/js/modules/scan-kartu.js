import { DB } from '../db.js';
import { uid, todayISO, formatDateID, showToast, escapeHTML, beepAudio, renderQRToElement } from '../utils.js';

let html5QrScanner = null;

export function stopScannerIfRunning() {
  if (html5QrScanner && html5QrScanner.isScanning) {
    html5QrScanner.stop().catch(() => {});
  }
}

export function renderScanKartu(container) {
  const db = DB.get();
  const today = todayISO();
  const todayLogs = db.studentAttendance.filter(a => a.tanggal === today);

  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Absensi Scan Kartu Pelajar (QR / Barcode)</h1>
          <p class="text-sm text-slate-500">Scan menggunakan Kamera Webcam/HP, USB Barcode Scanner, atau Simulasi Cepat.</p>
        </div>
        <span class="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          Tanggal: ${formatDateID(today)} • Hadir: ${todayLogs.filter(x => x.status === 'Hadir').length} Siswa
        </span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Area Scanner -->
        <div class="lg:col-span-5 space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 class="font-bold text-slate-800 flex items-center gap-2">
              <i data-lucide="camera" class="w-5 h-5 text-emerald-600"></i>
              Scanner Kamera QR
            </h2>
            <div id="qr-reader" class="w-full min-h-[220px] bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center text-slate-400 text-xs">
              Klik "Aktifkan Kamera" untuk mulai scan kartu pelajar
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="btn-start-cam" class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer">Aktifkan Kamera Live</button>
              <label class="px-3.5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold rounded-xl cursor-pointer flex items-center gap-1" title="Scan QR lewat foto kamera HP (bekerja tanpa HTTPS)">
                📷 Foto QR (HP)
                <input id="input-qr-photo" type="file" accept="image/*" capture="environment" class="hidden">
              </label>
              <button id="btn-stop-cam" class="px-3.5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer">Matikan</button>
            </div>

            <div class="pt-3 border-t border-slate-100">
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Input USB Scanner / Ketik NIS atau Kode QR</label>
              <form id="form-manual-scan" class="flex gap-2">
                <input id="scan-input" autocomplete="off" placeholder="Contoh: SMKM-2627001 atau 2627003" class="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-emerald-500 outline-none">
                <button type="submit" class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl cursor-pointer">Scan</button>
              </form>
            </div>
          </div>

          <!-- Simulasi Cepat Kartu Pelajar -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 class="font-bold text-slate-800 text-sm mb-2">Simulasi Cepat Kartu Pelajar (Klik untuk Scan)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              ${db.students.slice(0, 6).map(s => `
                <button data-sim-qr="${escapeHTML(s.qrCode)}" class="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-left flex items-center gap-2.5 transition cursor-pointer">
                  <div class="sim-qr-thumb shrink-0" data-code="${escapeHTML(s.qrCode)}"></div>
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-slate-800 truncate">${escapeHTML(s.nama)}</div>
                    <div class="text-[10px] font-mono text-emerald-700">${escapeHTML(s.qrCode)}</div>
                    <div class="text-[10px] text-slate-500">${escapeHTML(s.kelas)}</div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Hasil & Log Real-time -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-slate-800">Log Kehadiran Scan Hari Ini</h2>
            <span class="text-xs text-slate-400">Otomatis tersimpan ke Database Absensi</span>
          </div>

          <div id="last-scan-banner" class="hidden mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between"></div>

          <div class="overflow-x-auto flex-1">
            <table class="w-full text-sm text-left">
              <thead class="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th class="p-3">Waktu</th>
                  <th class="p-3">NIS</th>
                  <th class="p-3">Nama Siswa</th>
                  <th class="p-3">Kelas</th>
                  <th class="p-3">Metode</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${todayLogs.length ? todayLogs.map(l => `
                  <tr>
                    <td class="p-3 font-mono text-xs font-bold text-emerald-700">${escapeHTML(l.waktuScan)}</td>
                    <td class="p-3 font-mono text-xs">${escapeHTML(l.nis)}</td>
                    <td class="p-3 font-semibold text-slate-800">${escapeHTML(l.nama)}</td>
                    <td class="p-3 text-xs">${escapeHTML(l.kelas)}</td>
                    <td class="p-3"><span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">${escapeHTML(l.metode)}</span></td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="p-6 text-center text-slate-400 text-sm">Belum ada siswa yang melakukan scan hari ini.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  // Render mini QR thumbnails
  container.querySelectorAll('.sim-qr-thumb').forEach(el => {
    renderQRToElement(el, el.getAttribute('data-code'), 36);
  });

  const processScanCode = (rawCode, metode = 'Scan Kartu QR') => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return;
    const stripped = code.replace(/^(SMKM|SKEMSA|SISWA)[-_:]?/i, '').trim();
    const latestDb = DB.get();
    const student = latestDb.students.find(s =>
      String(s.qrCode || '').toUpperCase() === code ||
      String(s.nis || '').toUpperCase() === code ||
      String(s.nis || '').toUpperCase() === stripped
    );

    if (!student) {
      beepAudio(300, 220);
      showToast(`Kartu dengan kode "${code}" tidak ditemukan di database!`, 'error');
      return;
    }

    const already = latestDb.studentAttendance.find(a => a.tanggal === today && a.studentId === student.id);
    if (already) {
      beepAudio(600, 120);
      showToast(`${student.nama} sudah tercatat ${already.status} hari ini (${already.waktuScan}).`, 'warning');
      return;
    }

    const nowTime = new Date().toTimeString().slice(0, 8);
    DB.update(d => {
      d.studentAttendance.unshift({
        id: uid('AM'),
        tanggal: today,
        studentId: student.id,
        nis: student.nis,
        nama: student.nama,
        kelas: student.kelas,
        status: 'Hadir',
        waktuScan: nowTime,
        metode
      });
    });

    beepAudio(980, 140);
    showToast(`Berhasil! ${student.nama} (${student.kelas}) tercatat HADIR.`, 'success');
    renderScanKartu(container);
    if (window.lucide) window.lucide.createIcons();
    const banner = document.getElementById('last-scan-banner');
    if (banner) {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div>
          <div class="text-xs font-bold text-emerald-700 uppercase">Scan Terakhir Berhasil</div>
          <div class="font-extrabold text-slate-900 text-base">${escapeHTML(student.nama)} (${escapeHTML(student.kelas)})</div>
        </div>
        <span class="font-mono font-bold text-emerald-700 text-sm">${nowTime}</span>
      `;
    }
  };

  document.getElementById('form-manual-scan').onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('scan-input');
    processScanCode(input.value, 'Scanner / Input NIS');
    input.value = '';
    input.focus();
  };

  container.querySelectorAll('[data-sim-qr]').forEach(btn => {
    btn.onclick = () => processScanCode(btn.getAttribute('data-sim-qr'), 'Scan Kartu QR');
  });

  document.getElementById('btn-start-cam').onclick = async () => {
    if (!window.Html5Qrcode) {
      showToast('Library kamera QR belum termuat (offline). Gunakan Input USB Scanner atau Simulasi Cepat.', 'warning');
      return;
    }
    try {
      stopScannerIfRunning();
      const readerEl = document.getElementById('qr-reader');
      readerEl.innerHTML = '';
      html5QrScanner = new window.Html5Qrcode('qr-reader');
      const scanCfg = {
        fps: 12,
        qrbox: (vw, vh) => {
          const s = Math.floor(Math.min(vw, vh) * 0.72);
          const clamped = Math.max(150, Math.min(250, s));
          return { width: clamped, height: clamped };
        },
        aspectRatio: 1.0
      };
      const onOk = (decodedText) => processScanCode(decodedText, 'Kamera QR');
      try {
        await html5QrScanner.start({ facingMode: 'environment' }, scanCfg, onOk);
      } catch (firstErr) {
        const cams = await window.Html5Qrcode.getCameras();
        if (!cams || cams.length === 0) throw firstErr;
        const backCam = cams.find(c => /back|rear|environment|belakang/i.test(c.label || '')) || cams[0];
        await html5QrScanner.start(backCam.id, scanCfg, onOk);
      }
      showToast('Kamera QR aktif! Arahkan kartu pelajar ke kamera.', 'info');
    } catch (err) {
      const isInsecure = location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1';
      showToast(
        isInsecure
          ? 'Kamera live butuh HTTPS di HP. Gunakan tombol "📷 Foto QR (HP)"!'
          : 'Kamera tidak tersedia atau izin ditolak. Coba tombol "📷 Foto QR (HP)".',
        'error'
      );
    }
  };

  const photoInp = document.getElementById('input-qr-photo');
  if (photoInp) {
    photoInp.onchange = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!window.Html5Qrcode) {
        showToast('Library QR belum termuat.', 'warning');
        return;
      }
      try {
        stopScannerIfRunning();
        let tmp = document.getElementById('guru-qr-file-tmp');
        if (!tmp) {
          tmp = document.createElement('div');
          tmp.id = 'guru-qr-file-tmp';
          tmp.style.display = 'none';
          document.body.appendChild(tmp);
        }
        const sc = new window.Html5Qrcode('guru-qr-file-tmp');
        const decoded = await sc.scanFile(file, false);
        try { sc.clear(); } catch (_) {}
        e.target.value = '';
        processScanCode(decoded, 'Foto Kamera HP');
      } catch (_) {
        e.target.value = '';
        showToast('QR tidak terbaca pada foto. Pastikan QR terang, fokus, dan tidak terpotong.', 'error');
      }
    };
  }

  document.getElementById('btn-stop-cam').onclick = () => {
    stopScannerIfRunning();
    showToast('Kamera dimatikan.', 'info');
  };
}
