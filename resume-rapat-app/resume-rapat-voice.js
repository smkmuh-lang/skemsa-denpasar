// =========================================================================
// RESUME RAPAT VOICE STUDIO: REKAM SUARA, LIVE TRANSKRIP (ID) & DRAFT MoM
// =========================================================================

let rapatSpeechRec = null;
let rapatMediaRec = null;
let rapatAudioChunks = [];
let rapatRecTimer = null;
let rapatRecSeconds = 0;
let rapatFinalTranscript = '';

function toggleQuickPeserta(label) {
  const inp = document.getElementById('notulenPeserta');
  if (!inp) return;
  const parts = inp.value.split(',').map(s => s.trim()).filter(Boolean);
  const idx = parts.findIndex(p => p.toLowerCase() === label.toLowerCase());
  if (idx >= 0) parts.splice(idx, 1);
  else parts.push(label);
  inp.value = parts.join(', ');
}

function updateRecTimerUI() {
  rapatRecSeconds++;
  const mm = String(Math.floor(rapatRecSeconds / 60)).padStart(2, '0');
  const ss = String(rapatRecSeconds % 60).padStart(2, '0');
  const badge = document.getElementById('voiceRecBadge');
  if (badge) badge.textContent = `MEREKAM ${mm}:${ss}`;
}

async function startRapatVoiceRecording() {
  const rawEl = document.getElementById('voiceRawTranscript');
  const infoEl = document.getElementById('voiceStatusInfo');
  const btnStart = document.getElementById('btnStartVoiceRec');
  const btnStop = document.getElementById('btnStopVoiceRec');
  const badge = document.getElementById('voiceRecBadge');

  rapatFinalTranscript = (rawEl && rawEl.value.trim()) ? (rawEl.value.trim() + '\n') : '';
  rapatRecSeconds = 0;
  if (rapatRecTimer) clearInterval(rapatRecTimer);
  rapatRecTimer = setInterval(updateRecTimerUI, 1000);

  if (btnStart) btnStart.classList.add('hidden');
  if (btnStop) btnStop.classList.remove('hidden');
  if (badge) { badge.textContent = 'MEREKAM 00:00'; badge.classList.remove('hidden'); }

  // 1. Rekam Audio Cadangan (MediaRecorder) agar file rekaman bisa diputar ulang / diunduh
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rapatAudioChunks = [];
      rapatMediaRec = new MediaRecorder(stream);
      rapatMediaRec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) rapatAudioChunks.push(ev.data); };
      rapatMediaRec.onstop = () => {
        const blob = new Blob(rapatAudioChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const player = document.getElementById('voiceAudioPlayer');
        const dl = document.getElementById('voiceAudioDownload');
        const wrap = document.getElementById('voiceAudioPlaybackWrap');
        if (player) player.src = url;
        if (dl) {
          dl.href = url;
          dl.download = `rekaman-rapat-${new Date().toISOString().split('T')[0]}.webm`;
        }
        if (wrap) wrap.classList.remove('hidden');
        stream.getTracks().forEach(t => t.stop());
      };
      rapatMediaRec.start();
    }
  } catch (err) {
    if (infoEl) infoEl.textContent = 'Izin mikrofon ditolak/tidak tersedia untuk rekaman audio.';
  }

  // 2. Live Speech-to-Text Bahasa Indonesia (Web Speech API)
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    rapatSpeechRec = new SpeechRec();
    rapatSpeechRec.lang = 'id-ID';
    rapatSpeechRec.continuous = true;
    rapatSpeechRec.interimResults = true;
    rapatSpeechRec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const txt = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          rapatFinalTranscript += txt.trim() + '. ';
        } else {
          interim += txt;
        }
      }
      if (rawEl) rawEl.value = (rapatFinalTranscript + interim).trim();
    };
    rapatSpeechRec.onerror = (ev) => {
      if (infoEl) infoEl.textContent = 'Info transkrip: ' + ev.error + ' (audio tetap terekam).';
    };
    rapatSpeechRec.onend = () => {
      // Auto-restart jika tombol Stop masih aktif
      if (btnStop && !btnStop.classList.contains('hidden')) {
        try { rapatSpeechRec.start(); } catch (_) {}
      }
    };
    try {
      rapatSpeechRec.start();
      if (infoEl) infoEl.textContent = 'Sedang merekam suara & mentranskrip otomatis (Bahasa Indonesia)...';
    } catch (_) {}
  } else {
    if (infoEl) infoEl.textContent = 'Rekaman audio aktif. (Browser ini tidak mendukung transkrip otomatis; gunakan Chrome/Edge).';
  }
}

function stopRapatVoiceRecording() {
  if (rapatRecTimer) { clearInterval(rapatRecTimer); rapatRecTimer = null; }
  const btnStart = document.getElementById('btnStartVoiceRec');
  const btnStop = document.getElementById('btnStopVoiceRec');
  const badge = document.getElementById('voiceRecBadge');
  const infoEl = document.getElementById('voiceStatusInfo');

  if (btnStop) btnStop.classList.add('hidden');
  if (btnStart) btnStart.classList.remove('hidden');
  if (badge) badge.classList.add('hidden');

  if (rapatSpeechRec) {
    try { rapatSpeechRec.onend = null; rapatSpeechRec.stop(); } catch (_) {}
    rapatSpeechRec = null;
  }
  if (rapatMediaRec && rapatMediaRec.state !== 'inactive') {
    try { rapatMediaRec.stop(); } catch (_) {}
  }
  if (infoEl) infoEl.textContent = 'Rekaman selesai. Klik "✨ Rapikan ke Draft MoM" untuk menyusun notulen rapi.';
}

async function formatVoiceToCorporateDraft() {
  const raw = (document.getElementById('voiceRawTranscript')?.value || '').trim();
  const outEl = document.getElementById('voiceCleanDraft');
  const infoEl = document.getElementById('voiceStatusInfo');
  if (!raw) {
    alert('Belum ada teks transkrip mentah. Rekam suara atau tempel catatan terlebih dahulu.');
    return;
  }

  // Cek jika ada Gemini API Key tersimpan dari Penilaian AI — gunakan AI jika tersedia & online
  const geminiKey = (localStorage.getItem('penilaian_ai_gemini_key') || '').trim();
  if (geminiKey && navigator.onLine) {
    try {
      if (infoEl) infoEl.textContent = 'Menyusun draft MoM standar perusahaan dengan AI Gemini...';
      const prompt = `Rapikan transkrip rapat SMK Muhammadiyah Denpasar berikut menjadi Minutes of Meeting (MoM) profesional standar perusahaan dalam Bahasa Indonesia yang baku, ringkas, dan jelas dengan 3 bagian:\nI. RINGKASAN PEMBAHASAN\nII. KEPUTUSAN RAPAT\nIII. TINDAK LANJUT (ACTION ITEMS & PIC)\n\nTranskrip mentah:\n${raw}`;
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (resp.ok) {
        const data = await resp.json();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText && outEl) {
          outEl.value = aiText.trim();
          if (infoEl) infoEl.textContent = 'Draft MoM profesional berhasil disusun dengan AI! Tinjau lalu klik "Salin ke Notulen".';
          return;
        }
      }
    } catch (_) {}
  }

  // Fallback Cerdas Offline (Tanpa API Key): Parsing Kalimat → 3 Bagian Standar Perusahaan
  const sentences = raw
    .replace(/\r?\n+/g, '. ')
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 3)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1).replace(/[.]+$/, '') + '.');

  const decisions = [];
  const actions = [];
  const general = [];

  const decisionRx = /\b(sepakat|disepakati|diputuskan|keputusan|disetujui|acc|ditetapkan|mulai berlaku|resmi)\b/i;
  const actionRx = /\b(kaur|kaprodi|bendahara|tata usaha|tu|komite|segera|harus|wajib|buatkan|siapkan|koordinasi|deadline|target|minggu depan|besok|tindak lanjut)\b/i;

  sentences.forEach(s => {
    if (actionRx.test(s)) actions.push(s);
    else if (decisionRx.test(s)) decisions.push(s);
    else general.push(s);
  });

  const judul = document.getElementById('notulenJudul')?.value || 'Rapat Koordinasi';
  const lines = [];
  lines.push(`=== MINUTES OF MEETING (MoM): ${judul.toUpperCase()} ===`);
  lines.push('');
  lines.push('I. RINGKASAN PEMBAHASAN:');
  if (general.length > 0) general.forEach((s, i) => lines.push(`   ${i + 1}. ${s}`));
  else lines.push('   1. Pembahasan agenda berjalan sesuai daftar hadir dan masukan peserta rapat.');

  lines.push('');
  lines.push('II. KEPUTUSAN RAPAT:');
  if (decisions.length > 0) decisions.forEach((s, i) => lines.push(`   ${i + 1}. ${s}`));
  else lines.push('   1. Seluruh program dan tindak lanjut yang dibahas disepakati untuk segera dilaksanakan.');

  lines.push('');
  lines.push('III. TINDAK LANJUT (ACTION ITEMS & PIC):');
  if (actions.length > 0) actions.forEach((s, i) => lines.push(`   ${i + 1}. ${s}`));
  else lines.push('   1. Masing-masing Kaur/Kaprodi menindaklanjuti sesuai bidang tugas dan melaporkan pada rapat berikutnya.');

  if (outEl) outEl.value = lines.join('\n');
  if (infoEl) infoEl.textContent = 'Draft MoM standar perusahaan siap! Silakan edit seperlunya lalu klik "📋 Salin ke Notulen".';
}

function copyDraftToNotulenRingkasan() {
  const draft = (document.getElementById('voiceCleanDraft')?.value || '').trim();
  const raw = (document.getElementById('voiceRawTranscript')?.value || '').trim();
  const target = document.getElementById('notulenRingkasan');
  const txt = draft || raw;
  if (!txt) { alert('Belum ada draft atau transkrip untuk disalin.'); return; }
  if (target) {
    target.value = target.value.trim() ? (target.value.trim() + '\n\n' + txt) : txt;
    target.focus();
  }
}
