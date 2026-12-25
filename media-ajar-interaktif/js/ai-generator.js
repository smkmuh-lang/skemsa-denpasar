/**
 * ============================================================================
 * GENERATOR OTOMATIS LKPD & LATIHAN SOAL (DUAL ENGINE)
 * Referensi: penilaian-ai-app (Gemini JSON API) & guru-ajar-smk-muhammadiyah
 * - Jika Gemini API Key aktif: menghasilkan soal kontekstual langsung dari teks materi.
 * - Jika offline / tanpa API Key: menggunakan Smart Generator berbasis materi bab.
 * ============================================================================
 */

window.LkpdGenerator = {
  getGeminiConfig() {
    const storeCfg = window.MediaStore?.state?.config || {};
    // Juga cek jika guru sudah menyimpan API Key di penilaian-ai-app
    const sharedKey = (localStorage.getItem("penilaian_ai_gemini_key") || "").trim();
    const sharedModel = (localStorage.getItem("penilaian_ai_gemini_model") || "").trim();
    return {
      apiKey: (storeCfg.geminiApiKey || sharedKey || "").trim(),
      model: (storeCfg.geminiModel || sharedModel || "gemini-3.8-flash").trim()
    };
  },

  async fetchAvailableModels(apiKey) {
    const key = String(apiKey || "").trim();
    if (!key) throw new Error("Masukkan Gemini API Key terlebih dahulu.");
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
    const models = (data.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => m.name.replace(/^models\//, ""))
      .filter((name) => /^gemini-/i.test(name));
    if (!models.length) throw new Error("Tidak ditemukan model Gemini aktif.");
    return models;
  },

  async callGeminiJSON({ prompt, apiKeyOverride = null, modelOverride = null }) {
    const cfg = this.getGeminiConfig();
    const apiKey = (apiKeyOverride || cfg.apiKey || "").trim();
    const model = (modelOverride || cfg.model || "gemini-3.8-flash").trim();
    if (!apiKey) throw new Error("Gemini API Key belum diatur.");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json"
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
    }
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return JSON.parse(cleaned);
  },

  async testConnection(apiKey, model) {
    return this.callGeminiJSON({
      apiKeyOverride: apiKey,
      modelOverride: model,
      prompt: 'Balas dengan JSON persis: {"status":"ok","pesan":"Koneksi Gemini AI berhasil!"}'
    });
  },

  /**
   * Generate 1 paket LKPD / Latihan Soal lengkap berdasarkan data Bab
   */
  async generateForBab(bab, options = {}) {
    const {
      kategori = "LKPD",
      judul = "",
      jumlahPg = 3,
      jumlahUraian = 2,
      sertakanPraktik = true,
      levelKognitif = "Campuran (C2 - C4 HOTS)",
      mode = "auto" // 'auto' | 'ai' | 'offline'
    } = options;

    const cfg = this.getGeminiConfig();
    const useAI = mode === "ai" || (mode === "auto" && Boolean(cfg.apiKey));

    if (useAI && cfg.apiKey) {
      try {
        return await this.generateWithGemini(bab, {
          kategori,
          judul,
          jumlahPg,
          jumlahUraian,
          sertakanPraktik,
          levelKognitif
        });
      } catch (err) {
        if (mode === "ai") throw err;
        console.warn("Gemini gagal, beralih ke Smart Offline Generator:", err);
      }
    }

    return this.generateOfflineSmart(bab, {
      kategori,
      judul,
      jumlahPg,
      jumlahUraian,
      sertakanPraktik,
      levelKognitif
    });
  },

  async generateWithGemini(bab, opts) {
    const mapelObj = window.MediaStore?.getMapelById?.(bab.mapel);
    const mapelNama = mapelObj
      ? `${mapelObj.nama} Kelas ${mapelObj.tingkat || "X"} SMK`
      : `${bab.mapel} Kelas X SMK`;
    const materiKonteks = [
      `Judul Bab: ${bab.judul}`,
      `Deskripsi: ${bab.subjudul || "-"}`,
      `Tujuan Pembelajaran:\n- ${(bab.tujuanPembelajaran || []).join("\n- ")}`,
      `Teks/Ringkasan Materi:\n${bab.materiTeks || (bab.ringkasanKartu || []).map((k) => `${k.judul}: ${k.isi}`).join("\n")}`
    ].join("\n\n");

    const prompt = `Anda adalah guru SMK profesional untuk mata pelajaran ${mapelNama} di SMK Muhammadiyah Denpasar.
Buatkan 1 paket ${opts.kategori} interaktif berbasis Kurikulum Merdeka dengan level kognitif: ${opts.levelKognitif}.

MATERI ACUAN:
${materiKonteks}

KETENTUAN SOAL:
- Buat tepat ${opts.jumlahPg} soal tipe "pg" (Pilihan Ganda dengan 4 opsi singkat, jelas, tidak pakai huruf A./B. di awal opsi, dan field "kunci" berupa angka index 0..3 serta field "pembahasan").
- Buat tepat ${opts.jumlahUraian} soal tipe "uraian" (HOTS / studi kasus kontekstual SMK, sertakan "pembahasan" sebagai panduan rubrik guru).
${opts.sertakanPraktik ? '- Tambahkan 1 soal tipe "link" untuk pengumpulan hasil praktik/karya siswa (Canva/Figma/Google Drive/Flowchart).' : "- Tidak perlu soal tipe link."}
- Total "bobot" semua soal harus berjumlah tepat 100.

Balas HANYA dalam format JSON valid berikut:
{
  "judul": "Judul ${opts.kategori} yang menarik",
  "instruksi": "Instruksi singkat pengerjaan untuk siswa",
  "soal": [
    {
      "id": "q1",
      "tipe": "pg",
      "level": "C3 (Aplikasi)",
      "bobot": 20,
      "pertanyaan": "...",
      "opsi": ["Opsi 1", "Opsi 2", "Opsi 3", "Opsi 4"],
      "kunci": 1,
      "pembahasan": "..."
    }
  ]
}`;

    const result = await this.callGeminiJSON({ prompt });
    const soal = Array.isArray(result.soal)
      ? result.soal.map((s, idx) => ({
          id: `q${idx + 1}_${Date.now().toString(36).slice(-3)}`,
          tipe: ["pg", "uraian", "link"].includes(s.tipe) ? s.tipe : "uraian",
          level: s.level || opts.levelKognitif,
          bobot: Number(s.bobot) || Math.round(100 / Math.max(1, result.soal.length)),
          pertanyaan: String(s.pertanyaan || "").trim(),
          opsi: Array.isArray(s.opsi) ? s.opsi.map((o) => String(o).replace(/^[A-E]\.\s*/i, "")) : [],
          kunci: typeof s.kunci === "number" ? s.kunci : 0,
          pembahasan: String(s.pembahasan || "").trim()
        }))
      : [];

    return {
      id: `lkpd-${Date.now()}`,
      kategori: opts.kategori,
      judul: opts.judul || result.judul || `${opts.kategori} — ${bab.judul}`,
      instruksi: result.instruksi || "Kerjakan setiap soal dengan cermat berdasarkan materi bab, lalu klik Kumpulkan.",
      levelKognitif: opts.levelKognitif,
      sumber: "Gemini AI",
      soal
    };
  },

  /**
   * Smart Offline Generator (tanpa API Key) — mengekstrak konsep dari materi Bab
   */
  generateOfflineSmart(bab, opts) {
    const isInf = bab.mapel === "informatika";
    const tujuan = (bab.tujuanPembelajaran || []).filter(Boolean);
    const konsep = (bab.ringkasanKartu || []).filter((k) => k.judul && k.isi);
    const totalItems = Number(opts.jumlahPg) + Number(opts.jumlahUraian) + (opts.sertakanPraktik ? 1 : 0);
    const bobotPerSoal = Math.max(5, Math.floor(100 / Math.max(1, totalItems)));
    const soal = [];
    let qNum = 1;

    // 1. Generate Soal PG dari Konsep & Tujuan Bab
    for (let i = 0; i < Number(opts.jumlahPg); i++) {
      const k = konsep[i % Math.max(1, konsep.length)];
      if (k) {
        const distractors = konsep
          .filter((other) => other.judul !== k.judul)
          .map((other) => other.judul)
          .slice(0, 3);
        while (distractors.length < 3) {
          distractors.push(
            isInf
              ? ["Kompilasi Manual", "Pengulangan Acak", "Penyimpanan Sementara"][distractors.length]
              : ["Kontras Nol", "Skala Acak", "Distorsi Piksel"][distractors.length]
          );
        }
        const opsi = [k.judul, ...distractors];
        const kunciIdx = i % 4;
        // Putar posisi kunci agar bervariasi
        if (kunciIdx > 0) {
          const tmp = opsi[0];
          opsi[0] = opsi[kunciIdx];
          opsi[kunciIdx] = tmp;
        }
        soal.push({
          id: `q${qNum++}`,
          tipe: "pg",
          level: i === 0 ? "C2 (Pemahaman)" : "C3 (Aplikasi)",
          bobot: bobotPerSoal,
          pertanyaan: `Pada materi "${bab.judul}", konsep yang dimaksud dengan "${k.isi}" adalah...`,
          opsi,
          kunci: kunciIdx,
          pembahasan: `Jawaban tepat adalah ${k.judul}: ${k.isi}`
        });
      } else {
        const t = tujuan[i % Math.max(1, tujuan.length)] || bab.judul;
        soal.push({
          id: `q${qNum++}`,
          tipe: "pg",
          level: "C3 (Aplikasi)",
          bobot: bobotPerSoal,
          pertanyaan: `Langkah paling tepat untuk mencapai kompetensi "${t}" pada bab ${bab.judul} adalah...`,
          opsi: [
            `Menganalisis konsep dasar ${bab.judul} lalu mempraktikkannya secara bertahap`,
            "Menghafal istilah tanpa memahami penerapannya",
            "Melewatkan tahap perencanaan dan langsung menebak hasil",
            "Mengabaikan evaluasi terhadap hasil pekerjaan"
          ],
          kunci: 0,
          pembahasan: `Penguasaan materi ${bab.judul} di SMK membutuhkan pemahaman konsep sekaligus praktik terstruktur.`
        });
      }
    }

    // 2. Generate Soal Uraian HOTS dari Materi
    const uraianPrompts = isInf
      ? [
          `Analisislah satu permasalahan di lingkungan sekolah yang dapat diselesaikan menggunakan konsep "${bab.judul}", lalu tuliskan langkah-langkah penyelesaiannya secara sistematis!`,
          `Berdasarkan materi "${bab.judul}", jelaskan kesalahan umum yang sering terjadi saat praktik dan bagaimana cara mencegahnya!`
        ]
      : [
          `Analisislah penerapan "${bab.judul}" pada sebuah poster/media promosi yang pernah kamu lihat. Apa kelebihan dan bagian yang bisa diperbaiki?`,
          `Jika kamu diminta merancang media visual bertema kegiatan SMK Muhammadiyah Denpasar dengan menerapkan "${bab.judul}", jelaskan konsep dan alasan pilihan desainmu!`
        ];

    for (let i = 0; i < Number(opts.jumlahUraian); i++) {
      soal.push({
        id: `q${qNum++}`,
        tipe: "uraian",
        level: "C4 (Analisis HOTS)",
        bobot: bobotPerSoal,
        pertanyaan: uraianPrompts[i % uraianPrompts.length],
        pembahasan: "Rubrik: Ketepatan konsep (50%), kejelasan analisis & contoh nyata (50%)."
      });
    }

    // 3. Generate Soal Praktik / Link Karya
    if (opts.sertakanPraktik) {
      soal.push({
        id: `q${qNum++}`,
        tipe: "link",
        level: "C5 (Mencipta / Praktik)",
        bobot: Math.max(10, 100 - bobotPerSoal * (soal.length)),
        pertanyaan: isInf
          ? `Tugas Praktik (${bab.judul}): Lampirkan link dokumen/screenshot hasil latihan praktik atau flowchart kamu (Google Drive / Canva / Dokumen).`
          : `Tugas Karya DKV (${bab.judul}): Lampirkan link hasil desain/sketsa digital kamu (Canva / Figma / Google Drive) yang menerapkan materi bab ini.`,
        pembahasan: "Rubrik: Kesesuaian dengan materi bab, kreativitas, dan kerapian hasil akhir."
      });
    }

    return {
      id: `lkpd-${Date.now()}`,
      kategori: opts.kategori,
      judul: opts.judul || `${opts.kategori} — ${bab.judul}`,
      instruksi: `Kerjakan ${opts.kategori} ini sesuai materi "${bab.judul}". Soal pilihan ganda dinilai otomatis, sedangkan uraian dan praktik akan dikoreksi oleh guru.`,
      levelKognitif: opts.levelKognitif,
      sumber: "Smart Generator (Offline)",
      soal
    };
  }
};
