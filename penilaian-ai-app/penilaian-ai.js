/**
 * ============================================================================
 * ASISTEN PENILAIAN UJIAN AI (GEMINI)
 * - Pilihan Ganda (A, B, C, D, E)
 * - 5 Soal Essay (Biasa atau HOTS)
 * - Generate Kunci & Rubrik dari Soal + Penilaian Jawaban Siswa + Ekspor Excel
 * ============================================================================
 */

const STORAGE_KEYS = {
  apiKey: 'penilaian_ai_gemini_key',
  model: 'penilaian_ai_gemini_model',
  examData: 'penilaian_ai_exam_data_v1'
};

const appState = {
  currentStep: 1,
  soalAttachment: null, // { mimeType, data (base64), fileName }
  pgKeys: [],           // [{ nomor, ringkasan, kunci: 'A'|'B'|'C'|'D'|'E', penjelasan }]
  essayKeys: [],        // [{ nomor, pertanyaan, tipe: 'Biasa'|'HOTS', kunciJawaban, rubrik }]
  students: [],         // [{ id, nama, kelas, pgAnswers: [], essayAnswers: [] }]
  results: [],          // [{ studentId, nama, kelas, pgBenar, pgSalah, pgKosong, nilaiPG, essayScores: [{nomor, tipe, skor, alasan}], nilaiEssay, nilaiAkhir, predikat, status }]
  isGrading: false,
  stopRequested: false
};

// ============================================================================
// INITIALIZATION & NAVIGATION
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  loadSavedSettings();
  loadSavedExamData();
  goToStep(1);
});

function goToStep(step) {
  appState.currentStep = step;
  for (let i = 1; i <= 4; i++) {
    const sec = document.getElementById(`step${i}Section`);
    const tab = document.getElementById(`tabStep${i}`);
    const num = tab.querySelector('.step-num');
    if (i === step) {
      sec.classList.remove('hidden');
      tab.className = 'step-tab flex items-center gap-3 p-3 rounded-xl text-left border border-indigo-500 bg-indigo-50/70 text-indigo-900 shadow-sm transition';
      num.className = 'step-num w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 bg-indigo-600 text-white';
    } else {
      sec.classList.add('hidden');
      tab.className = 'step-tab flex items-center gap-3 p-3 rounded-xl text-left border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition';
      num.className = 'step-num w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 bg-slate-100 text-slate-600';
    }
  }
  if (step === 2) renderSiswaPreviewTable();
  if (step === 4) renderHasilTable();
  lucide.createIcons();
}

function syncBobot(changed) {
  const pgEl = document.getElementById('cfgBobotPG');
  const esEl = document.getElementById('cfgBobotEssay');
  let pg = Math.max(0, Math.min(100, Number(pgEl.value) || 0));
  let es = Math.max(0, Math.min(100, Number(esEl.value) || 0));
  if (changed === 'pg') {
    es = 100 - pg;
    esEl.value = es;
  } else {
    pg = 100 - es;
    pgEl.value = pg;
  }
}

// ============================================================================
// GEMINI API SETTINGS & CLIENT
// ============================================================================
function getGeminiConfig() {
  return {
    apiKey: (localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim(),
    model: localStorage.getItem(STORAGE_KEYS.model) || 'gemini-3.8-flash'
  };
}

function loadSavedSettings() {
  const { apiKey, model } = getGeminiConfig();
  document.getElementById('geminiApiKeyInput').value = apiKey;
  const select = document.getElementById('geminiModelSelect');
  if (model && !Array.from(select.options).some(o => o.value === model)) {
    const opt = document.createElement('option');
    opt.value = model;
    opt.textContent = model;
    select.appendChild(opt);
  }
  select.value = model;
  updateApiStatusBadge(Boolean(apiKey), model);
}

async function fetchAvailableModels() {
  const key = document.getElementById('geminiApiKeyInput').value.trim();
  const resBox = document.getElementById('apiTestResult');
  resBox.classList.remove('hidden');
  if (!key) {
    resBox.className = 'text-xs p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200';
    resBox.textContent = 'Masukkan Gemini API Key terlebih dahulu untuk memuat daftar model.';
    return;
  }
  resBox.className = 'text-xs p-2.5 rounded-lg bg-slate-100 text-slate-700';
  resBox.textContent = 'Mengambil daftar model terbaru dari Google AI Studio...';
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);

    const models = (data.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => m.name.replace(/^models\//, ''))
      .filter(name => /^gemini-/i.test(name));

    if (!models.length) throw new Error('Tidak ditemukan model generateContent yang aktif.');

    const select = document.getElementById('geminiModelSelect');
    const prev = select.value;
    select.innerHTML = models
      .map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
      .join('');
    if (models.includes(prev)) select.value = prev;

    resBox.className = 'text-xs p-2.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200';
    resBox.textContent = `Berhasil memuat ${models.length} model aktif dari API Key Anda.`;
  } catch (err) {
    resBox.className = 'text-xs p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200';
    resBox.textContent = `Gagal memuat model: ${err.message}`;
  }
}

function updateApiStatusBadge(hasKey, model) {
  const badge = document.getElementById('apiStatusBadge');
  if (hasKey) {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span>Gemini Siap (${escapeHtml(model)})`;
  } else {
    badge.className = 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span>API Key Belum Diatur`;
  }
}

function openSettingsModal() {
  loadSavedSettings();
  document.getElementById('apiTestResult').classList.add('hidden');
  document.getElementById('settingsModal').classList.remove('hidden');
}

function closeSettingsModal() {
  document.getElementById('settingsModal').classList.add('hidden');
}

function toggleApiKeyVisibility() {
  const inp = document.getElementById('geminiApiKeyInput');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function saveGeminiSettings() {
  const key = document.getElementById('geminiApiKeyInput').value.trim();
  const model = document.getElementById('geminiModelSelect').value;
  localStorage.setItem(STORAGE_KEYS.apiKey, key);
  localStorage.setItem(STORAGE_KEYS.model, model);
  updateApiStatusBadge(Boolean(key), model);
  closeSettingsModal();
}

async function testGeminiConnection() {
  const key = document.getElementById('geminiApiKeyInput').value.trim();
  const model = document.getElementById('geminiModelSelect').value;
  const resBox = document.getElementById('apiTestResult');
  resBox.classList.remove('hidden');
  if (!key) {
    resBox.className = 'text-xs p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200';
    resBox.textContent = 'Masukkan Gemini API Key terlebih dahulu.';
    return;
  }
  resBox.className = 'text-xs p-2.5 rounded-lg bg-slate-100 text-slate-700';
  resBox.textContent = 'Menguji koneksi ke Gemini...';
  try {
    const out = await callGeminiJSON({
      apiKeyOverride: key,
      modelOverride: model,
      prompt: 'Balas dengan JSON: {"status":"ok","pesan":"Koneksi Gemini berhasil"}'
    });
    resBox.className = 'text-xs p-2.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200';
    resBox.textContent = `Berhasil terhubung ke ${model}! (${out.pesan || 'OK'})`;
  } catch (err) {
    resBox.className = 'text-xs p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200';
    resBox.textContent = `Gagal: ${err.message}`;
  }
}

async function callGeminiJSON({ prompt, attachment = null, apiKeyOverride = null, modelOverride = null }) {
  const cfg = getGeminiConfig();
  const apiKey = apiKeyOverride || cfg.apiKey;
  const model = modelOverride || cfg.model;

  if (!apiKey) {
    openSettingsModal();
    throw new Error('Gemini API Key belum diatur. Silakan masukkan API Key Anda terlebih dahulu.');
  }

  const parts = [{ text: prompt }];
  if (attachment && attachment.data && attachment.mimeType) {
    parts.push({
      inlineData: {
        mimeType: attachment.mimeType,
        data: attachment.data
      }
    });
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = payload?.error?.message || `HTTP ${response.status}`;
    throw new Error(msg);
  }

  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini tidak mengembalikan teks respons.');
  }

  try {
    return JSON.parse(rawText);
  } catch {
    // Fallback jika ada markdown fence ```json ... ```
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  }
}

// ============================================================================
// FILE PARSERS (DOCX, XLSX/CSV, TXT, PDF/IMAGE)
// ============================================================================
async function extractFileContent(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return { type: 'text', text: result.value || '', fileName: file.name };
  }
  if (name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.csv')) {
    const arrayBuffer = await file.arrayBuffer();
    const wb = XLSX.read(arrayBuffer, { type: 'array' });
    const texts = wb.SheetNames.map(s => `--- Sheet: ${s} ---\n` + XLSX.utils.sheet_to_csv(wb.Sheets[s]));
    return { type: 'text', text: texts.join('\n\n'), fileName: file.name };
  }
  if (name.endsWith('.txt')) {
    const text = await file.text();
    return { type: 'text', text, fileName: file.name };
  }
  // PDF atau Gambar -> kirim sebagai inlineData ke Gemini multimodal
  const dataUrl = await readFileAsDataURL(file);
  const [meta, base64] = dataUrl.split(',');
  const mimeMatch = meta.match(/data:([^;]+);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : (file.type || 'application/pdf');
  return {
    type: 'attachment',
    attachment: { mimeType, data: base64, fileName: file.name }
  };
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// STEP 1: UNGGAH SOAL & GENERATE KUNCI JAWABAN (PG A-E + 5 ESSAY BIASA/HOTS)
// ============================================================================
async function handleSoalFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const extracted = await extractFileContent(file);
    const statusBox = document.getElementById('soalFileStatus');
    const nameEl = document.getElementById('soalFileName');
    statusBox.classList.remove('hidden');

    if (extracted.type === 'text') {
      appState.soalAttachment = null;
      document.getElementById('soalTextInput').value = extracted.text;
      nameEl.textContent = `File teks terbaca: ${extracted.fileName}`;
    } else {
      appState.soalAttachment = extracted.attachment;
      nameEl.textContent = `File PDF/Gambar siap dikirim ke Gemini: ${extracted.attachment.fileName}`;
    }
  } catch (err) {
    alert(`Gagal membaca file soal: ${err.message}`);
  }
}

function clearSoalInput() {
  appState.soalAttachment = null;
  document.getElementById('soalFileInput').value = '';
  document.getElementById('soalTextInput').value = '';
  document.getElementById('soalFileStatus').classList.add('hidden');
}

async function generateKunciWithGemini() {
  const soalText = document.getElementById('soalTextInput').value.trim();
  const attachment = appState.soalAttachment;
  if (!soalText && !attachment) {
    alert('Silakan unggah dokumen soal atau tempel teks soal terlebih dahulu.');
    return;
  }

  const essayMode = document.getElementById('cfgEssayMode').value;
  const essayCount = Math.max(1, Math.min(10, Number(document.getElementById('cfgEssayCount').value) || 5));
  const mapel = document.getElementById('cfgMapel').value.trim() || 'Umum';

  const btn = document.getElementById('btnGenerateKunci');
  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span><span>Gemini sedang menganalisis soal...</span>`;

  const essayModeInstruction =
    essayMode === 'biasa'
      ? 'Tandai semua soal essay dengan tipe "Biasa" dan buat rubrik pemahaman konsep.'
      : essayMode === 'hots'
      ? 'Tandai semua soal essay dengan tipe "HOTS" dan buat rubrik berpikir tingkat tinggi (analisis, evaluasi, kreasi/penalaran).'
      : 'Deteksi otomatis apakah masing-masing soal essay bertipe "Biasa" (pemahaman/hafalan) atau "HOTS" (analisis, evaluasi, pemecahan masalah).';

  const prompt = `Anda adalah guru ahli mata pelajaran "${mapel}".
Tugas Anda adalah membaca naskah soal ujian yang diberikan (teks dan/atau lampiran dokumen/gambar) dan menghasilkan:
1. Daftar lengkap soal Pilihan Ganda (opsi A, B, C, D, E) beserta KUNCI JAWABAN yang benar dan penjelasan singkat.
2. Daftar soal Essay (diharapkan ${essayCount} soal jika tersedia di naskah) beserta tipe ("Biasa" atau "HOTS"), KUNCI JAWABAN IDEAL, dan RUBRIK PENILAIAN (kriteria skor 0-100).

Aturan tambahan:
- ${essayModeInstruction}
- Pastikan kunci PG hanya salah satu huruf kapital: "A", "B", "C", "D", atau "E".
- Kembalikan HANYA JSON valid dengan skema persis seperti berikut:
{
  "pg": [
    { "nomor": 1, "ringkasan": "Ringkasan singkat pertanyaan", "kunci": "A", "penjelasan": "Alasan singkat" }
  ],
  "essay": [
    { "nomor": 1, "pertanyaan": "Teks pertanyaan essay", "tipe": "Biasa", "kunciJawaban": "Jawaban ideal lengkap", "rubrik": "Kriteria penilaian skor 0-100" }
  ]
}

${soalText ? `Berikut teks soal ujian:\n---\n${soalText}\n---` : 'Baca soal dari dokumen/gambar terlampir.'}`;

  try {
    const data = await callGeminiJSON({ prompt, attachment });
    appState.pgKeys = Array.isArray(data.pg)
      ? data.pg.map((item, idx) => ({
          nomor: Number(item.nomor) || idx + 1,
          ringkasan: String(item.ringkasan || ''),
          kunci: normalizeOption(item.kunci) || 'A',
          penjelasan: String(item.penjelasan || '')
        }))
      : [];

    appState.essayKeys = Array.isArray(data.essay)
      ? data.essay.map((item, idx) => ({
          nomor: Number(item.nomor) || idx + 1,
          pertanyaan: String(item.pertanyaan || ''),
          tipe: String(item.tipe || '').toUpperCase() === 'HOTS' ? 'HOTS' : 'Biasa',
          kunciJawaban: String(item.kunciJawaban || ''),
          rubrik: String(item.rubrik || '')
        }))
      : [];

    saveExamData();
    renderKunciEditor();
  } catch (err) {
    alert(`Gagal membuat kunci jawaban dengan Gemini: ${err.message}`);
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHtml;
    lucide.createIcons();
  }
}

function initManualKunci() {
  appState.pgKeys = Array.from({ length: 10 }, (_, i) => ({
    nomor: i + 1,
    ringkasan: `Soal PG No. ${i + 1}`,
    kunci: 'A',
    penjelasan: ''
  }));
  const essayCount = Math.max(1, Math.min(10, Number(document.getElementById('cfgEssayCount').value) || 5));
  const defaultTipe = document.getElementById('cfgEssayMode').value === 'hots' ? 'HOTS' : 'Biasa';
  appState.essayKeys = Array.from({ length: essayCount }, (_, i) => ({
    nomor: i + 1,
    pertanyaan: `Pertanyaan Essay No. ${i + 1}`,
    tipe: defaultTipe,
    kunciJawaban: '',
    rubrik: defaultTipe === 'HOTS'
      ? 'Ketepatan analisis, penalaran logis, dan argumen/solusi berbasis bukti (0-100).'
      : 'Ketepatan konsep inti dan kelengkapan penjelasan (0-100).'
  }));
  saveExamData();
  renderKunciEditor();
}

function renderKunciEditor() {
  const hasAny = appState.pgKeys.length > 0 || appState.essayKeys.length > 0;
  document.getElementById('kunciEmptyState').classList.toggle('hidden', hasAny);
  document.getElementById('kunciPreviewContainer').classList.toggle('hidden', !hasAny);
  document.getElementById('kunciEditorSection').classList.toggle('hidden', !hasAny);

  document.getElementById('countPGDisplay').textContent = `${appState.pgKeys.length} Soal`;
  document.getElementById('countEssayDisplay').textContent = `${appState.essayKeys.length} Soal`;

  // Render PG Grid
  const pgGrid = document.getElementById('pgKunciGrid');
  pgGrid.innerHTML = appState.pgKeys
    .map((q, idx) => {
      const opts = ['A', 'B', 'C', 'D', 'E']
        .map(
          opt => `<button type="button" onclick="setPGKey(${idx}, '${opt}')" class="w-7 h-7 rounded-md text-xs font-bold transition ${
            q.kunci === opt
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }">${opt}</button>`
        )
        .join('');
      return `
        <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-800">No. ${q.nomor}</span>
            <div class="flex items-center gap-1">${opts}</div>
          </div>
          ${q.ringkasan ? `<p class="text-[11px] text-slate-500 line-clamp-2" title="${escapeHtml(q.ringkasan)}">${escapeHtml(q.ringkasan)}</p>` : ''}
        </div>`;
    })
    .join('');

  // Render Essay List
  const essayList = document.getElementById('essayKunciList');
  essayList.innerHTML = appState.essayKeys
    .map(
      (q, idx) => `
      <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-1 rounded-lg bg-violet-100 text-violet-800 text-xs font-bold">Essay No. ${q.nomor}</span>
            <select onchange="updateEssayField(${idx}, 'tipe', this.value)" class="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-300 bg-white">
              <option value="Biasa" ${q.tipe === 'Biasa' ? 'selected' : ''}>Tipe: Essay Biasa</option>
              <option value="HOTS" ${q.tipe === 'HOTS' ? 'selected' : ''}>Tipe: Essay HOTS</option>
            </select>
          </div>
          <button onclick="removeEssayQuestion(${idx})" class="text-xs text-rose-600 hover:underline font-semibold">Hapus</button>
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Pertanyaan</label>
          <textarea rows="2" onchange="updateEssayField(${idx}, 'pertanyaan', this.value)" class="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">${escapeHtml(q.pertanyaan)}</textarea>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Kunci Jawaban Ideal</label>
            <textarea rows="3" onchange="updateEssayField(${idx}, 'kunciJawaban', this.value)" class="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">${escapeHtml(q.kunciJawaban)}</textarea>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Rubrik Penilaian (0–100)</label>
            <textarea rows="3" onchange="updateEssayField(${idx}, 'rubrik', this.value)" class="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">${escapeHtml(q.rubrik)}</textarea>
          </div>
        </div>
      </div>`
    )
    .join('');

  lucide.createIcons();
}

function setPGKey(idx, opt) {
  appState.pgKeys[idx].kunci = opt;
  saveExamData();
  renderKunciEditor();
}

function addPGQuestion() {
  const nextNo = appState.pgKeys.length + 1;
  appState.pgKeys.push({ nomor: nextNo, ringkasan: `Soal PG No. ${nextNo}`, kunci: 'A', penjelasan: '' });
  saveExamData();
  renderKunciEditor();
}

function removeLastPGQuestion() {
  if (appState.pgKeys.length === 0) return;
  appState.pgKeys.pop();
  saveExamData();
  renderKunciEditor();
}

function updateEssayField(idx, field, val) {
  appState.essayKeys[idx][field] = val;
  saveExamData();
}

function addEssayQuestion() {
  const nextNo = appState.essayKeys.length + 1;
  appState.essayKeys.push({
    nomor: nextNo,
    pertanyaan: `Pertanyaan Essay No. ${nextNo}`,
    tipe: 'Biasa',
    kunciJawaban: '',
    rubrik: 'Ketepatan konsep inti dan kelengkapan jawaban (0-100).'
  });
  saveExamData();
  renderKunciEditor();
}

function removeEssayQuestion(idx) {
  appState.essayKeys.splice(idx, 1);
  appState.essayKeys.forEach((q, i) => (q.nomor = i + 1));
  saveExamData();
  renderKunciEditor();
}

function downloadKunciExcel() {
  if (appState.pgKeys.length === 0 && appState.essayKeys.length === 0) {
    alert('Belum ada kunci jawaban untuk diunduh.');
    return;
  }
  const wb = XLSX.utils.book_new();
  const pgRows = [['Nomor PG', 'Kunci (A-E)', 'Ringkasan Soal', 'Penjelasan']];
  appState.pgKeys.forEach(q => pgRows.push([q.nomor, q.kunci, q.ringkasan, q.penjelasan]));
  const wsPG = XLSX.utils.aoa_to_sheet(pgRows);
  wsPG['!cols'] = [{ wch: 10 }, { wch: 12 }, { wch: 45 }, { wch: 45 }];
  XLSX.utils.book_append_sheet(wb, wsPG, 'Kunci PG');

  const esRows = [['Nomor Essay', 'Tipe', 'Pertanyaan', 'Kunci Jawaban Ideal', 'Rubrik Penilaian']];
  appState.essayKeys.forEach(q => esRows.push([q.nomor, q.tipe, q.pertanyaan, q.kunciJawaban, q.rubrik]));
  const wsEs = XLSX.utils.aoa_to_sheet(esRows);
  wsEs['!cols'] = [{ wch: 12 }, { wch: 10 }, { wch: 40 }, { wch: 45 }, { wch: 45 }];
  XLSX.utils.book_append_sheet(wb, wsEs, 'Kunci & Rubrik Essay');

  XLSX.writeFile(wb, `Kunci_Jawaban_${sanitizeFileName(document.getElementById('cfgMapel').value)}.xlsx`);
}

// ============================================================================
// STEP 2: UNGGAH JAWABAN SISWA (EXCEL/CSV, DOKUMEN/FOTO BATCH, MANUAL)
// ============================================================================
function downloadStudentTemplate() {
  const pgCount = appState.pgKeys.length || 10;
  const esCount = appState.essayKeys.length || 5;

  const headers = ['Nama Siswa', 'Kelas'];
  for (let i = 1; i <= pgCount; i++) headers.push(`PG_${i}`);
  for (let i = 1; i <= esCount; i++) headers.push(`Essay_${i}`);

  const sampleRow = ['Contoh: Budi Santoso', 'X DKV 1'];
  for (let i = 1; i <= pgCount; i++) sampleRow.push(['A', 'B', 'C', 'D', 'E'][(i - 1) % 5]);
  for (let i = 1; i <= esCount; i++) sampleRow.push(`Jawaban essay nomor ${i} oleh siswa...`);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  ws['!cols'] = headers.map((h, idx) => ({ wch: idx === 0 ? 24 : idx === 1 ? 14 : h.startsWith('Essay') ? 32 : 8 }));
  XLSX.utils.book_append_sheet(wb, ws, 'Template Jawaban Siswa');
  XLSX.writeFile(wb, 'Template_Jawaban_Siswa.xlsx');
}

async function handleSiswaExcelUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const ab = await file.arrayBuffer();
    const wb = XLSX.read(ab, { type: 'array' });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
    if (!rows.length) {
      alert('File Excel kosong atau tidak memiliki baris data.');
      return;
    }

    const pgCount = appState.pgKeys.length || 0;
    const esCount = appState.essayKeys.length || 5;
    const imported = [];

    rows.forEach((row, rIdx) => {
      const keys = Object.keys(row);
      const findVal = (patterns) => {
        const k = keys.find(key => patterns.some(p => p.test(key.trim())));
        return k ? String(row[k]).trim() : '';
      };

      const nama = findVal([/^nama/i, /^name$/i, /^siswa$/i]) || `Siswa ${rIdx + 1}`;
      const kelas = findVal([/^kelas$/i, /^class$/i, /^rombel$/i]) || '-';

      // Cek apakah ada kolom gabungan Jawaban_PG atau kolom terpisah PG_1..PG_N
      const combinedPG = findVal([/^jawaban[\s_]*pg$/i, /^pg$/i]);
      let pgAnswers = [];
      if (combinedPG) {
        pgAnswers = parseCombinedPGString(combinedPG);
      } else {
        const maxPG = pgCount || 50;
        for (let i = 1; i <= maxPG; i++) {
          const val = findVal([new RegExp(`^pg[\\s_\\-]*0?${i}$`, 'i'), new RegExp(`^no[\\s_\\-]*0?${i}$`, 'i'), new RegExp(`^${i}$`)]);
          if (val !== '' || i <= pgCount) {
            pgAnswers.push(normalizeOption(val));
          }
        }
      }

      const essayAnswers = [];
      for (let i = 1; i <= esCount; i++) {
        const val = findVal([
          new RegExp(`^essay[\\s_\\-]*0?${i}$`, 'i'),
          new RegExp(`^esai[\\s_\\-]*0?${i}$`, 'i'),
          new RegExp(`^uraian[\\s_\\-]*0?${i}$`, 'i'),
          new RegExp(`^e0?${i}$`, 'i')
        ]);
        essayAnswers.push(val);
      }

      imported.push({
        id: `stu_${Date.now()}_${rIdx}`,
        nama,
        kelas,
        pgAnswers,
        essayAnswers
      });
    });

    appState.students.push(...imported);
    saveExamData();
    renderSiswaPreviewTable();
    event.target.value = '';
  } catch (err) {
    alert(`Gagal membaca Excel siswa: ${err.message}`);
  }
}

async function handleSiswaDocsUpload(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;

  const progressEl = document.getElementById('docsExtractProgress');
  progressEl.classList.remove('hidden');

  const pgCount = appState.pgKeys.length || 10;
  const esCount = appState.essayKeys.length || 5;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    progressEl.textContent = `Gemini sedang mengekstrak jawaban (${i + 1}/${files.length}): ${file.name}...`;
    try {
      const extracted = await extractFileContent(file);
      const prompt = `Ekstrak jawaban ujian siswa dari dokumen berikut.
Terdapat ${pgCount} soal Pilihan Ganda (A-E) dan ${esCount} soal Essay.
Jika nama atau kelas tidak tertulis di dokumen, gunakan nama file "${file.name}" sebagai petunjuk nama.
Kembalikan HANYA JSON valid:
{
  "nama": "Nama Lengkap Siswa",
  "kelas": "Kelas Siswa atau -",
  "pgAnswers": ["A", "B", ...],
  "essayAnswers": ["Teks jawaban essay 1", "Teks jawaban essay 2", ...]
}
${extracted.type === 'text' ? `\nIsi dokumen:\n---\n${extracted.text}\n---` : ''}`;

      const parsed = await callGeminiJSON({
        prompt,
        attachment: extracted.type === 'attachment' ? extracted.attachment : null
      });

      appState.students.push({
        id: `stu_${Date.now()}_${i}`,
        nama: String(parsed.nama || file.name.replace(/\.[^.]+$/, '')),
        kelas: String(parsed.kelas || '-'),
        pgAnswers: Array.isArray(parsed.pgAnswers) ? parsed.pgAnswers.map(normalizeOption) : [],
        essayAnswers: Array.isArray(parsed.essayAnswers) ? parsed.essayAnswers.map(v => String(v || '')) : []
      });
    } catch (err) {
      alert(`Gagal mengekstrak file ${file.name}: ${err.message}`);
    }
  }

  progressEl.textContent = `Selesai mengekstrak ${files.length} file jawaban siswa.`;
  saveExamData();
  renderSiswaPreviewTable();
  event.target.value = '';
}

function openManualSiswaModal() {
  const esCount = appState.essayKeys.length || 5;
  const container = document.getElementById('manualEssayInputs');
  container.innerHTML = Array.from({ length: esCount }, (_, i) => `
    <div>
      <label class="block text-xs font-semibold text-slate-600 mb-1">Jawaban Essay ${i + 1}</label>
      <textarea id="manualEssay_${i}" rows="2" class="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg" placeholder="Tulis jawaban siswa untuk essay ${i + 1}..."></textarea>
    </div>
  `).join('');
  document.getElementById('manualNama').value = '';
  document.getElementById('manualKelas').value = '';
  document.getElementById('manualPG').value = '';
  document.getElementById('manualSiswaModal').classList.remove('hidden');
}

function closeManualSiswaModal() {
  document.getElementById('manualSiswaModal').classList.add('hidden');
}

function saveManualSiswa() {
  const nama = document.getElementById('manualNama').value.trim();
  if (!nama) {
    alert('Nama siswa wajib diisi.');
    return;
  }
  const kelas = document.getElementById('manualKelas').value.trim() || '-';
  const pgRaw = document.getElementById('manualPG').value.trim();
  const pgAnswers = parseCombinedPGString(pgRaw);
  const esCount = appState.essayKeys.length || 5;
  const essayAnswers = [];
  for (let i = 0; i < esCount; i++) {
    essayAnswers.push((document.getElementById(`manualEssay_${i}`)?.value || '').trim());
  }

  appState.students.push({
    id: `stu_${Date.now()}`,
    nama,
    kelas,
    pgAnswers,
    essayAnswers
  });
  saveExamData();
  renderSiswaPreviewTable();
  closeManualSiswaModal();
}

function removeSiswa(idx) {
  appState.students.splice(idx, 1);
  saveExamData();
  renderSiswaPreviewTable();
}

function clearAllSiswa() {
  if (!appState.students.length) return;
  if (!confirm('Hapus seluruh daftar jawaban siswa saat ini?')) return;
  appState.students = [];
  appState.results = [];
  saveExamData();
  renderSiswaPreviewTable();
}

function renderSiswaPreviewTable() {
  document.getElementById('siswaCountBadge').textContent = appState.students.length;
  const tbody = document.getElementById('siswaPreviewTbody');
  if (!appState.students.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-slate-400">Belum ada data jawaban siswa yang diunggah.</td></tr>`;
    return;
  }
  tbody.innerHTML = appState.students
    .map((s, idx) => {
      const pgFilled = s.pgAnswers.filter(Boolean).length;
      const esFilled = s.essayAnswers.filter(v => String(v || '').trim().length > 0).length;
      return `
        <tr class="hover:bg-slate-50">
          <td class="px-3 py-2.5 font-mono text-slate-500">${idx + 1}</td>
          <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(s.nama)}</td>
          <td class="px-3 py-2.5 text-slate-600">${escapeHtml(s.kelas)}</td>
          <td class="px-3 py-2.5 font-mono text-indigo-700">${pgFilled} soal (${escapeHtml(s.pgAnswers.slice(0, 8).join(','))}${s.pgAnswers.length > 8 ? '...' : ''})</td>
          <td class="px-3 py-2.5 text-violet-700">${esFilled} / ${appState.essayKeys.length || 5} terjawab</td>
          <td class="px-3 py-2.5 text-right">
            <button onclick="removeSiswa(${idx})" class="text-rose-600 hover:underline font-semibold">Hapus</button>
          </td>
        </tr>`;
    })
    .join('');
}

// ============================================================================
// STEP 3: PROSES PENILAIAN (PG EKSAK + ESSAY BIASA/HOTS OLEH GEMINI)
// ============================================================================
function appendGradingLog(msg, type = 'info') {
  const box = document.getElementById('gradingLogBox');
  const color = type === 'success' ? 'text-emerald-400' : type === 'error' ? 'text-rose-400' : 'text-slate-300';
  const time = new Date().toLocaleTimeString('id-ID');
  const line = document.createElement('div');
  line.className = color;
  line.textContent = `[${time}] ${msg}`;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function stopGrading() {
  appState.stopRequested = true;
  appendGradingLog('Permintaan penghentian diterima. Menyelesaikan siswa saat ini...', 'error');
}

async function startGradingAll() {
  if (appState.isGrading) return;
  if (!appState.students.length) {
    alert('Belum ada data jawaban siswa. Silakan unggah pada Langkah 2.');
    goToStep(2);
    return;
  }
  if (!appState.pgKeys.length && !appState.essayKeys.length) {
    alert('Kunci jawaban belum tersedia. Silakan buat kunci pada Langkah 1.');
    goToStep(1);
    return;
  }

  appState.isGrading = true;
  appState.stopRequested = false;
  appState.results = [];

  document.getElementById('btnStartGrading').classList.add('hidden');
  document.getElementById('btnStopGrading').classList.remove('hidden');
  document.getElementById('gradingLogBox').innerHTML = '';

  const bobotPG = Number(document.getElementById('cfgBobotPG').value) || 0;
  const bobotEssay = Number(document.getElementById('cfgBobotEssay').value) || 0;
  const kkm = Number(document.getElementById('cfgKKM').value) || 75;
  const total = appState.students.length;

  appendGradingLog(`Memulai penilaian ${total} siswa (Bobot PG: ${bobotPG}%, Essay: ${bobotEssay}%, KKM: ${kkm})...`);

  for (let i = 0; i < total; i++) {
    if (appState.stopRequested) break;

    const stu = appState.students[i];
    const pct = Math.round(((i) / total) * 100);
    document.getElementById('gradingStatusText').textContent = `Menilai siswa ${i + 1} dari ${total}: ${stu.nama}...`;
    document.getElementById('gradingPercentText').textContent = `${pct}%`;
    document.getElementById('gradingProgressBar').style.width = `${pct}%`;

    // 1. Nilai PG secara deterministik
    const pgEval = evaluatePG(stu.pgAnswers, appState.pgKeys);

    // 2. Nilai Essay dengan Gemini
    let essayScores = [];
    let nilaiEssay = 0;
    if (appState.essayKeys.length > 0) {
      try {
        essayScores = await evaluateEssaysWithGemini(stu, appState.essayKeys);
        const sum = essayScores.reduce((acc, item) => acc + item.skor, 0);
        nilaiEssay = Math.round((sum / essayScores.length) * 100) / 100;
      } catch (err) {
        appendGradingLog(`Error menilai essay ${stu.nama}: ${err.message}`, 'error');
        essayScores = appState.essayKeys.map(q => ({
          nomor: q.nomor,
          tipe: q.tipe,
          skor: 0,
          alasan: `Gagal dinilai AI: ${err.message}`
        }));
      }
    }

    // 3. Hitung Nilai Akhir
    const effectivePGWeight = appState.pgKeys.length > 0 ? bobotPG : 0;
    const effectiveEsWeight = appState.essayKeys.length > 0 ? bobotEssay : 0;
    const totalWeight = effectivePGWeight + effectiveEsWeight || 100;
    const nilaiAkhir =
      Math.round((((pgEval.nilaiPG * effectivePGWeight) + (nilaiEssay * effectiveEsWeight)) / totalWeight) * 100) / 100;

    const predikat = nilaiAkhir >= 90 ? 'A' : nilaiAkhir >= 80 ? 'B' : nilaiAkhir >= kkm ? 'C' : 'D';
    const status = nilaiAkhir >= kkm ? 'Tuntas' : 'Remedial';

    appState.results.push({
      studentId: stu.id,
      nama: stu.nama,
      kelas: stu.kelas,
      pgAnswers: stu.pgAnswers,
      essayAnswers: stu.essayAnswers,
      pgBenar: pgEval.benar,
      pgSalah: pgEval.salah,
      pgKosong: pgEval.kosong,
      nilaiPG: pgEval.nilaiPG,
      essayScores,
      nilaiEssay,
      nilaiAkhir,
      predikat,
      status
    });

    appendGradingLog(
      `✓ ${stu.nama} (${stu.kelas}) -> PG: ${pgEval.nilaiPG} (${pgEval.benar}/${appState.pgKeys.length}), Essay: ${nilaiEssay}, Akhir: ${nilaiAkhir} [${status}]`,
      'success'
    );
  }

  document.getElementById('gradingStatusText').textContent = appState.stopRequested
    ? `Dihentikan (${appState.results.length}/${total} siswa selesai).`
    : `Selesai! ${appState.results.length} siswa telah dinilai.`;
  document.getElementById('gradingPercentText').textContent = '100%';
  document.getElementById('gradingProgressBar').style.width = '100%';

  appState.isGrading = false;
  document.getElementById('btnStartGrading').classList.remove('hidden');
  document.getElementById('btnStopGrading').classList.add('hidden');
  saveExamData();
}

function evaluatePG(studentPG, pgKeys) {
  if (!pgKeys.length) return { benar: 0, salah: 0, kosong: 0, nilaiPG: 0 };
  let benar = 0;
  let salah = 0;
  let kosong = 0;
  pgKeys.forEach((keyObj, idx) => {
    const ans = normalizeOption(studentPG[idx] || '');
    if (!ans) kosong++;
    else if (ans === keyObj.kunci) benar++;
    else salah++;
  });
  const nilaiPG = Math.round((benar / pgKeys.length) * 10000) / 100;
  return { benar, salah, kosong, nilaiPG };
}

async function evaluateEssaysWithGemini(student, essayKeys) {
  const itemsText = essayKeys
    .map((q, idx) => {
      const stuAns = (student.essayAnswers[idx] || '').trim() || '(TIDAK MENJAWAB)';
      return `SOAL ${q.nomor} [Tipe: ${q.tipe}]
Pertanyaan: ${q.pertanyaan}
Kunci Jawaban Ideal: ${q.kunciJawaban}
Rubrik: ${q.rubrik}
Jawaban Siswa: ${stuAns}`;
    })
    .join('\n\n---\n\n');

  const prompt = `Anda adalah guru penilai ujian yang objektif dan adil.
Nilai jawaban essay siswa bernama "${student.nama}" berikut ini untuk setiap soal dengan skala 0 sampai 100.
Panduan penilaian:
- Jika tipe soal "Biasa": nilai berdasarkan ketepatan konsep inti dan kelengkapan jawaban sesuai kunci & rubrik.
- Jika tipe soal "HOTS": nilai berdasarkan kedalaman analisis, penalaran logis, argumen/bukti, dan kemampuan pemecahan masalah; jangan beri nilai penuh jika hanya menyalin definisi dangkal tanpa penalaran.
- Jika siswa tidak menjawab ("(TIDAK MENJAWAB)") atau jawaban melenceng total, beri skor 0.

Berikut daftar soal dan jawaban siswa:
${itemsText}

Kembalikan HANYA JSON valid:
{
  "scores": [
    { "nomor": 1, "skor": 85, "alasan": "Penjelasan singkat mengapa mendapat skor ini" }
  ]
}`;

  const data = await callGeminiJSON({ prompt });
  const rawScores = Array.isArray(data.scores) ? data.scores : [];
  return essayKeys.map((q, idx) => {
    const found = rawScores.find(s => Number(s.nomor) === q.nomor) || rawScores[idx] || {};
    const skor = Math.max(0, Math.min(100, Number(found.skor) || 0));
    return {
      nomor: q.nomor,
      tipe: q.tipe,
      skor,
      alasan: String(found.alasan || '-')
    };
  });
}

// ============================================================================
// STEP 4: TABEL HASIL & EKSPOR EXCEL (.XLSX)
// ============================================================================
function renderHasilTable() {
  const results = appState.results;
  const total = results.length;
  document.getElementById('statTotalSiswa').textContent = total;

  if (!total) {
    document.getElementById('statRataRata').textContent = '0';
    document.getElementById('statTertinggi').textContent = '0';
    document.getElementById('statTerendah').textContent = '0';
    document.getElementById('statKetuntasan').textContent = '0%';
    document.getElementById('hasilNilaiTbody').innerHTML = `<tr><td colspan="15" class="px-4 py-10 text-center text-slate-400">Belum ada hasil penilaian. Silakan proses nilai pada Langkah 3.</td></tr>`;
    return;
  }

  const finals = results.map(r => r.nilaiAkhir);
  const avg = Math.round((finals.reduce((a, b) => a + b, 0) / total) * 100) / 100;
  const max = Math.max(...finals);
  const min = Math.min(...finals);
  const tuntasCount = results.filter(r => r.status === 'Tuntas').length;
  const tuntasPct = Math.round((tuntasCount / total) * 100);

  document.getElementById('statRataRata').textContent = avg;
  document.getElementById('statTertinggi').textContent = max;
  document.getElementById('statTerendah').textContent = min;
  document.getElementById('statKetuntasan').textContent = `${tuntasPct}%`;

  const q = (document.getElementById('searchHasilInput').value || '').toLowerCase();
  const filtered = results.filter(r => r.nama.toLowerCase().includes(q) || r.kelas.toLowerCase().includes(q));

  const tbody = document.getElementById('hasilNilaiTbody');
  tbody.innerHTML = filtered
    .map((r, idx) => {
      const eScore = (i) => (r.essayScores[i] ? r.essayScores[i].skor : '-');
      const statusBadge =
        r.status === 'Tuntas'
          ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">Tuntas</span>`
          : `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">Remedial</span>`;
      const origIdx = results.indexOf(r);
      return `
        <tr class="hover:bg-slate-50">
          <td class="px-3 py-2.5 font-mono text-slate-500">${idx + 1}</td>
          <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(r.nama)}</td>
          <td class="px-3 py-2.5 text-slate-600">${escapeHtml(r.kelas)}</td>
          <td class="px-3 py-2.5 text-center font-mono">${r.pgBenar}/${appState.pgKeys.length}</td>
          <td class="px-3 py-2.5 text-center font-mono font-semibold text-indigo-700">${r.nilaiPG}</td>
          <td class="px-3 py-2.5 text-center font-mono">${eScore(0)}</td>
          <td class="px-3 py-2.5 text-center font-mono">${eScore(1)}</td>
          <td class="px-3 py-2.5 text-center font-mono">${eScore(2)}</td>
          <td class="px-3 py-2.5 text-center font-mono">${eScore(3)}</td>
          <td class="px-3 py-2.5 text-center font-mono">${eScore(4)}</td>
          <td class="px-3 py-2.5 text-center font-mono font-semibold text-violet-700">${r.nilaiEssay}</td>
          <td class="px-3 py-2.5 text-center font-mono font-extrabold bg-indigo-50/70 text-indigo-900">${r.nilaiAkhir}</td>
          <td class="px-3 py-2.5 text-center font-bold">${r.predikat}</td>
          <td class="px-3 py-2.5 text-center">${statusBadge}</td>
          <td class="px-3 py-2.5 text-right">
            <button onclick="openDetailSiswaModal(${origIdx})" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-indigo-700 font-semibold">Detail</button>
          </td>
        </tr>`;
    })
    .join('');
}

function openDetailSiswaModal(resultIdx) {
  const r = appState.results[resultIdx];
  if (!r) return;
  document.getElementById('detailModalTitle').textContent = `${r.nama} (${r.kelas})`;
  document.getElementById('detailModalSubtitle').textContent = `Nilai PG: ${r.nilaiPG} | Nilai Essay: ${r.nilaiEssay} | Nilai Akhir: ${r.nilaiAkhir} (${r.predikat} - ${r.status})`;

  const essayCards = r.essayScores
    .map((es, idx) => {
      const stuAns = r.essayAnswers[idx] || '(Tidak menjawab)';
      return `
        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-900">Essay No. ${es.nomor} <span class="ml-1 px-2 py-0.5 rounded bg-violet-100 text-violet-800 text-[10px]">${es.tipe}</span></span>
            <span class="font-mono font-extrabold text-sm text-indigo-700">Skor: ${es.skor}/100</span>
          </div>
          <div>
            <div class="text-[11px] font-semibold text-slate-500">Jawaban Siswa:</div>
            <div class="text-slate-800 bg-white p-2 rounded-lg border border-slate-200 mt-0.5">${escapeHtml(stuAns)}</div>
          </div>
          <div>
            <div class="text-[11px] font-semibold text-emerald-700">Feedback &amp; Alasan Gemini:</div>
            <div class="text-slate-700 mt-0.5">${escapeHtml(es.alasan)}</div>
          </div>
        </div>`;
    })
    .join('');

  document.getElementById('detailModalBody').innerHTML = essayCards || '<p class="text-slate-500">Tidak ada soal essay.</p>';
  document.getElementById('detailSiswaModal').classList.remove('hidden');
}

function closeDetailSiswaModal() {
  document.getElementById('detailSiswaModal').classList.add('hidden');
}

function exportNilaiToExcel() {
  if (!appState.results.length) {
    alert('Belum ada data nilai untuk diekspor.');
    return;
  }

  const mapel = document.getElementById('cfgMapel').value.trim() || 'Ujian';
  const kelas = document.getElementById('cfgKelas').value.trim() || '-';
  const guru = document.getElementById('cfgGuru').value.trim() || '-';
  const kkm = Number(document.getElementById('cfgKKM').value) || 75;
  const bobotPG = Number(document.getElementById('cfgBobotPG').value) || 60;
  const bobotEs = Number(document.getElementById('cfgBobotEssay').value) || 40;
  const esCount = appState.essayKeys.length || 5;

  const wb = XLSX.utils.book_new();

  // Sheet 1: Rekap Nilai Siswa
  const headerInfo = [
    ['DAFTAR NILAI HASIL UJIAN (AI GEMINI GRADING)'],
    [`Mata Pelajaran: ${mapel}`, `Kelas: ${kelas}`, `Guru: ${guru}`, `KKM: ${kkm}`, `Bobot: PG ${bobotPG}% / Essay ${bobotEs}%`],
    []
  ];

  const colHeaders = ['No', 'Nama Siswa', 'Kelas', 'PG Benar', 'PG Salah', 'Nilai PG'];
  for (let i = 1; i <= esCount; i++) colHeaders.push(`Essay ${i}`);
  colHeaders.push('Nilai Essay', 'Nilai Akhir', 'Predikat', 'Status');

  const dataRows = appState.results.map((r, idx) => {
    const row = [idx + 1, r.nama, r.kelas, r.pgBenar, r.pgSalah, r.nilaiPG];
    for (let i = 0; i < esCount; i++) {
      row.push(r.essayScores[i] ? r.essayScores[i].skor : 0);
    }
    row.push(r.nilaiEssay, r.nilaiAkhir, r.predikat, r.status);
    return row;
  });

  const ws1 = XLSX.utils.aoa_to_sheet([...headerInfo, colHeaders, ...dataRows]);
  ws1['!cols'] = [
    { wch: 5 }, { wch: 26 }, { wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
    ...Array.from({ length: esCount }, () => ({ wch: 10 })),
    { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 12 }
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'Rekap Nilai');

  // Sheet 2: Detail & Feedback AI
  const detailHeaders = ['No', 'Nama Siswa', 'Kelas', 'Jawaban PG Siswa'];
  for (let i = 1; i <= esCount; i++) {
    detailHeaders.push(`Skor Essay ${i}`, `Feedback AI Essay ${i}`);
  }
  const detailRows = appState.results.map((r, idx) => {
    const row = [idx + 1, r.nama, r.kelas, r.pgAnswers.join(',')];
    for (let i = 0; i < esCount; i++) {
      const es = r.essayScores[i];
      row.push(es ? es.skor : 0, es ? es.alasan : '-');
    }
    return row;
  });
  const ws2 = XLSX.utils.aoa_to_sheet([detailHeaders, ...detailRows]);
  ws2['!cols'] = [
    { wch: 5 }, { wch: 24 }, { wch: 12 }, { wch: 28 },
    ...Array.from({ length: esCount * 2 }, (_, i) => ({ wch: i % 2 === 0 ? 12 : 40 }))
  ];
  XLSX.utils.book_append_sheet(wb, ws2, 'Detail & Feedback AI');

  // Sheet 3: Kunci & Rubrik
  const kunciRows = [['--- KUNCI PILIHAN GANDA ---'], ['Nomor', 'Kunci', 'Ringkasan', 'Penjelasan']];
  appState.pgKeys.forEach(q => kunciRows.push([q.nomor, q.kunci, q.ringkasan, q.penjelasan]));
  kunciRows.push([], ['--- KUNCI & RUBRIK ESSAY ---'], ['Nomor', 'Tipe', 'Pertanyaan', 'Kunci Ideal', 'Rubrik']);
  appState.essayKeys.forEach(q => kunciRows.push([q.nomor, q.tipe, q.pertanyaan, q.kunciJawaban, q.rubrik]));
  const ws3 = XLSX.utils.aoa_to_sheet(kunciRows);
  ws3['!cols'] = [{ wch: 10 }, { wch: 12 }, { wch: 40 }, { wch: 45 }, { wch: 45 }];
  XLSX.utils.book_append_sheet(wb, ws3, 'Kunci & Rubrik');

  XLSX.writeFile(wb, `Nilai_${sanitizeFileName(mapel)}_${sanitizeFileName(kelas)}.xlsx`);
}

// ============================================================================
// UTILITIES & PERSISTENCE
// ============================================================================
function normalizeOption(val) {
  const m = String(val || '').toUpperCase().match(/[A-E]/);
  return m ? m[0] : '';
}

function parseCombinedPGString(str) {
  const clean = String(str || '').toUpperCase().trim();
  if (!clean) return [];
  if (clean.includes(',') || clean.includes(';') || clean.includes(' ')) {
    return clean.split(/[\s,;]+/).map(normalizeOption).filter(Boolean);
  }
  return clean.split('').map(normalizeOption).filter(Boolean);
}

function sanitizeFileName(str) {
  return String(str || 'Data').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Data';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function saveExamData() {
  try {
    const payload = {
      pgKeys: appState.pgKeys,
      essayKeys: appState.essayKeys,
      students: appState.students,
      results: appState.results
    };
    localStorage.setItem(STORAGE_KEYS.examData, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSavedExamData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.examData);
    if (!raw) return;
    const data = JSON.parse(raw);
    appState.pgKeys = Array.isArray(data.pgKeys) ? data.pgKeys : [];
    appState.essayKeys = Array.isArray(data.essayKeys) ? data.essayKeys : [];
    appState.students = Array.isArray(data.students) ? data.students : [];
    appState.results = Array.isArray(data.results) ? data.results : [];
    if (appState.pgKeys.length || appState.essayKeys.length) {
      renderKunciEditor();
    }
  } catch {
    // Ignore corrupt cache
  }
}
