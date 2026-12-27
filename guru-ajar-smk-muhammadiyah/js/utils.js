// Utilitas Umum - Aplikasi Guru Ajar SMK Muhammadiyah

export function uid(prefix = 'ID') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateID(dateStr) {
  if (!dateStr) return '-';
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const y = parts[0];
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  return `${d} ${months[m] || ''} ${y}`;
}

export function getDayStatusFromCalendar(dateStr, calendarEvents = []) {
  if (!dateStr) return { effective: true, label: 'Hari Efektif', event: null };
  const dateObj = new Date(dateStr + 'T00:00:00');
  const day = dateObj.getDay(); // 0 = Minggu
  if (day === 0) {
    return { effective: false, label: 'Hari Ahad (Libur Pekanan)', event: null };
  }
  const matched = calendarEvents.find(ev => {
    const start = ev.tanggal;
    const end = ev.tanggalSelesai || ev.tanggal;
    return dateStr >= start && dateStr <= end;
  });
  if (matched) {
    return {
      effective: matched.efektif !== false,
      label: `${matched.kategori}: ${matched.judul}`,
      event: matched
    };
  }
  return { effective: true, label: 'Hari Pembelajaran Efektif', event: null };
}

export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const colors = {
    success: 'bg-emerald-700 text-white border-emerald-500',
    error: 'bg-rose-700 text-white border-rose-500',
    warning: 'bg-amber-600 text-white border-amber-400',
    info: 'bg-slate-800 text-white border-slate-600'
  };
  const toast = document.createElement('div');
  toast.className = `px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 transform transition-all duration-300 translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  toast.innerHTML = `<span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function nl2br(str) {
  return escapeHTML(str).replace(/\n/g, '<br>');
}

export function openModal(title, bodyHTML, maxWidth = 'max-w-2xl') {
  const overlay = document.getElementById('app-modal');
  const box = document.getElementById('app-modal-box');
  const titleEl = document.getElementById('app-modal-title');
  const bodyEl = document.getElementById('app-modal-body');
  if (!overlay || !box) return;

  box.className = `bg-white rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden border border-slate-200`;
  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHTML;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

export function closeModal() {
  const overlay = document.getElementById('app-modal');
  if (!overlay) return;
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
}

export function exportCSV(filename, rows) {
  if (!rows || !rows.length) {
    showToast('Tidak ada data untuk diekspor.', 'warning');
    return;
  }
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map(row =>
      headers.map(h => {
        const val = row[h] === null || row[h] === undefined ? '' : String(row[h]);
        return `"${val.replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
  showToast(`Berhasil mengekspor ${filename}`, 'success');
}

export function exportWordDoc(filename, title, htmlBody) {
  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${escapeHTML(title)}</title>
      <style>
        body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.5; color: #111827; }
        h1, h2, h3 { color: #065f46; }
        table { border-collapse: collapse; width: 100%; margin: 10px 0; }
        th, td { border: 1px solid #9ca3af; padding: 6px 8px; text-align: left; vertical-align: top; }
        th { background-color: #ecfdf5; font-weight: bold; }
      </style>
    </head>
    <body>${htmlBody}</body>
    </html>
  `;
  const blob = new Blob(['\uFEFF' + fullHtml], { type: 'application/msword' });
  downloadBlob(blob, filename.endsWith('.doc') ? filename : `${filename}.doc`);
  showToast(`Dokumen Word ${filename} berhasil diunduh.`, 'success');
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printHTMLContent(title, htmlContent) {
  const printWin = window.open('', '_blank', 'width=900,height=700');
  if (!printWin) {
    showToast('Izinkan pop-up browser untuk mencetak dokumen.', 'warning');
    return;
  }
  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>${escapeHTML(title)}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; padding: 24px; line-height: 1.5; font-size: 13px; }
        h1, h2, h3 { color: #065f46; margin-top: 0; }
        .kop { border-bottom: 3px double #065f46; padding-bottom: 10px; margin-bottom: 16px; text-align: center; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; vertical-align: top; }
        th { background: #ecfdf5; color: #064e3b; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; background: #d1fae5; color: #065f46; }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      ${htmlContent}
      <script>window.onload = () => { window.print(); };<\/script>
    </body>
    </html>
  `);
  printWin.document.close();
}

export function beepAudio(freq = 880, duration = 120) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
  } catch (_) {
    // Abaikan jika audio context diblokir
  }
}

// Render QR Code menggunakan library qrcodejs jika tersedia, atau fallback SVG Matrix deterministik
export function renderQRToElement(container, text, size = 96) {
  if (!container) return;
  container.innerHTML = '';
  if (window.QRCode) {
    new window.QRCode(container, {
      text: text,
      width: size,
      height: size,
      colorDark: '#064e3b',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel.M
    });
    return;
  }
  // Fallback SVG Matrix deterministik (tetap rapi saat offline)
  const cells = 21;
  const cellSize = size / cells;
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  let rects = '';
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let fill = false;
      if (isFinder(r, c)) {
        const lr = r >= cells - 7 ? r - (cells - 7) : r;
        const lc = c >= cells - 7 ? c - (cells - 7) : c;
        fill = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        const seed = Math.abs((hash ^ (r * 31 + c * 17)) * 2654435761);
        fill = (seed % 10) < 5;
      }
      if (fill) {
        rects += `<rect x="${(c * cellSize).toFixed(2)}" y="${(r * cellSize).toFixed(2)}" width="${cellSize.toFixed(2)}" height="${cellSize.toFixed(2)}" fill="#064e3b"/>`;
      }
    }
  }
  container.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" fill="#ffffff"/>${rects}</svg>`;
}
