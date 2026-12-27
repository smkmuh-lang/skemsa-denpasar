/**
 * ============================================================================
 * SKEMSA UNIVERSAL SUPABASE CLOUD SYNC (PER-MODUL & SMART DIFF SYNC)
 * - Mendukung Sinkron Per-Modul (Buku Guru, SPMB, SPP, Kesiswaan, BK, Perpus, dll.)
 * - Mendukung "Kirim yang Berubah Saja" (Smart Diff) agar staf/guru yang bekerja
 *   bersamaan tidak saling menimpa data modul lain!
 * ============================================================================
 */

const SKEMSA_CLOUD_CFG_KEY = "smkm_global_supabase_config_v1";
const SKEMSA_CLOUD_HASH_KEY = "smkm_cloud_last_hashes_v1";

const EXCLUDED_KEYS = new Set([
  SKEMSA_CLOUD_CFG_KEY,
  SKEMSA_CLOUD_HASH_KEY,
  "penilaian_ai_gemini_key",
  "smkm_bendahara_session",
  "smkm_portal_active_session_v1",
  "smkm_last_global_backup"
]);

const SYNC_MODULES = [
  { id: "all", label: "Semua Modul SKeMSA (Gabungan)", prefixes: ["smkm_", "smk_muh_", "kesiswaan_", "smk_muhammadiyah_", "sarpras_", "simtu_", "rapat_", "erapor_"] },
  { id: "buku_guru", label: "Buku Guru (Absensi & Nilai)", prefixes: ["smkm_buku_guru_"] },
  { id: "media_ajar", label: "Media Ajar & LKPD Interaktif", prefixes: ["smkm_media_ajar_"] },
  { id: "perpustakaan", label: "Perpustakaan Digital", prefixes: ["smkm_perpustakaan_"] },
  { id: "bk", label: "BK & Konseling SMK", prefixes: ["smkm_bk_konseling_"] },
  { id: "kesiswaan", label: "SIM Kesiswaan & Merit System", prefixes: ["kesiswaan_"] },
  {
    id: "spmb",
    label: "SPMB & Kasir Bendahara",
    prefixes: [
      "smkm_spmb_", "smkm_kuitansi_", "smkm_pos19_", "smkm_master_",
      "smkm_calon_siswa_", "smkm_deleted_", "smkm_bendahara_creds",
      "smkm_bast_", "smkm_agent_", "smkm_asec_", "smkm_buku_cashback_",
      "smkm_buku_receipts", "smkm_notes_", "smkm_online_", "smkm_prodi_",
      "smkm_request_", "smkm_siswa_spmb_", "smkm_admin_auth_pin",
      "smkm_global_tahun_ajaran", "spmbStudents"
    ]
  },
  { id: "spp", label: "SPP Bulanan & Piutang", prefixes: ["smkm_spp_"] },
  { id: "seragam", label: "Logistik & Sistem Seragam", prefixes: ["smkm_seragam_"] },
  { id: "humas", label: "SIM Humas & Hubin (DUDIKA, PKL, BKK)", prefixes: ["smkm_humas_"] },
  { id: "kurikulum", label: "SIM Kaur Kurikulum & Jadwal Pelajaran", prefixes: ["smkm_kurikulum_"] },
  { id: "kaprodi", label: "SIM Kaprodi, RAB Praktik & Pinjam Alat Lab (3 Prodi)", prefixes: ["smkm_kaprodi_", "smkm_pinjam_alat_"] },
  { id: "komite", label: "SIM Komite Sekolah (Permendikbud 75/2016)", prefixes: ["smkm_komite_"] },
  { id: "keuangan_ops", label: "Kas Operasional, Koperasi & Panitia Kegiatan", prefixes: ["smkm_kas_operasional_", "smkm_koperasi_", "smkm_kegiatan_sekolah_"] },
  { id: "erapor", label: "E-Rapor SMK (Nilai & Rapor)", prefixes: ["smk_muh_", "erapor_"] },
  { id: "manajemen", label: "SIM-TU, Izin Keluar, App Siswa, Sarpras, Rapat, Absen Kegiatan & E-Rapor", prefixes: ["simtu_", "smkm_ijin_keluar_", "smkm_wa_security_", "smkm_siswa_app_", "sarpras_", "rapat_", "smkm_absen_kegiatan_", "erapor_", "smk_muhammadiyah_"] }
];

function normalizeSupabaseUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  try {
    const u = new URL(s.startsWith("http") ? s : "https://" + s);
    return u.origin;
  } catch (_) {
    return s.replace(/\/rest\/v1.*$/i, "").replace(/\/+$/, "");
  }
}

// Hash ringan (DJB2) untuk mendeteksi data mana saja yang berubah sejak sync terakhir
function quickHash(str) {
  let h = 5381;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h) ^ s.charCodeAt(i);
  }
  return `${s.length}:${h >>> 0}`;
}

function loadSavedHashes() {
  try {
    return JSON.parse(localStorage.getItem(SKEMSA_CLOUD_HASH_KEY) || "{}");
  } catch (_) {
    return {};
  }
}

function saveHashes(map) {
  try {
    localStorage.setItem(SKEMSA_CLOUD_HASH_KEY, JSON.stringify(map));
  } catch (_) {}
}

function keyMatchesModule(key, moduleId) {
  if (!key || EXCLUDED_KEYS.has(key)) return false;
  if (moduleId === "all") return true; // Mode "Semua Modul" menyinkronkan 100% seluruh kunci tanpa ada yang terlewat
  const mod = SYNC_MODULES.find((m) => m.id === moduleId) || SYNC_MODULES[0];
  return mod.prefixes.some((p) => key.startsWith(p));
}

window.SkemsaCloud = {
  modules: SYNC_MODULES,

  getConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(SKEMSA_CLOUD_CFG_KEY) || "{}");
      return {
        url: normalizeSupabaseUrl(raw.url),
        anonKey: String(raw.anonKey || "").trim(),
        operatorName: String(raw.operatorName || "Guru / Admin SKeMSA").trim(),
        lastSync: raw.lastSync || ""
      };
    } catch (_) {
      return { url: "", anonKey: "", operatorName: "Guru / Admin SKeMSA", lastSync: "" };
    }
  },

  saveConfig({ url, anonKey, operatorName }) {
    const prev = this.getConfig();
    const next = {
      url: normalizeSupabaseUrl(url),
      anonKey: String(anonKey || "").trim(),
      operatorName: String(operatorName || prev.operatorName || "Guru / Admin SKeMSA").trim(),
      lastSync: prev.lastSync
    };
    localStorage.setItem(SKEMSA_CLOUD_CFG_KEY, JSON.stringify(next));

    try {
      const maCfg = JSON.parse(localStorage.getItem("smkm_media_ajar_config_v1") || "{}");
      maCfg.supabaseUrl = next.url;
      maCfg.supabaseAnonKey = next.anonKey;
      localStorage.setItem("smkm_media_ajar_config_v1", JSON.stringify(maCfg));
    } catch (_) {}

    return next;
  },

  isConfigured() {
    const c = this.getConfig();
    return Boolean(c.url && c.anonKey);
  },

  async _fetch(path, options = {}, cfgOverride = null) {
    const c = cfgOverride || this.getConfig();
    if (!c.url || !c.anonKey) {
      throw new Error("Supabase URL & Publishable/Anon Key belum diatur.");
    }
    const headers = {
      apikey: c.anonKey,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=representation",
      ...(options.headers || {})
    };
    if (c.anonKey.startsWith("eyJ")) {
      headers.Authorization = `Bearer ${c.anonKey}`;
    }
    const resp = await fetch(`${c.url}${path}`, {
      ...options,
      headers
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`Supabase HTTP ${resp.status}: ${txt}`);
    }
    const text = await resp.text();
    return text ? JSON.parse(text) : null;
  },

  async testConnection(url, anonKey) {
    const cleanUrl = normalizeSupabaseUrl(url);
    const cleanKey = String(anonKey || "").trim();
    await this._fetch("/rest/v1/skemsa_cloud_store?select=storage_key&limit=1", { method: "GET" }, { url: cleanUrl, anonKey: cleanKey });
    return true;
  },

  collectLocalKeys(moduleId = "all") {
    const items = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (keyMatchesModule(k, moduleId)) {
        const val = localStorage.getItem(k);
        if (val !== null) items.push({ key: k, value: val });
      }
    }
    return items;
  },

  /**
   * Mendeteksi kunci data lokal yang berubah sejak sinkronisasi terakhir
   */
  getChangedLocalKeys(moduleId = "all") {
    const prevHashes = loadSavedHashes();
    return this.collectLocalKeys(moduleId).filter((it) => prevHashes[it.key] !== quickHash(it.value));
  },

  async pushToCloud({ moduleId = "all", onlyChanged = false } = {}) {
    const cfg = this.getConfig();
    const mod = SYNC_MODULES.find((m) => m.id === moduleId) || SYNC_MODULES[0];
    const items = onlyChanged ? this.getChangedLocalKeys(moduleId) : this.collectLocalKeys(moduleId);

    if (items.length === 0) {
      return {
        count: 0,
        moduleLabel: mod.label,
        message: onlyChanged
          ? `Tidak ada perubahan baru pada "${mod.label}" sejak sinkron terakhir.`
          : `Belum ada data lokal pada "${mod.label}".`
      };
    }

    const rows = items.map((it) => ({
      storage_key: it.key,
      storage_value: it.value,
      updated_by: cfg.operatorName,
      updated_at: new Date().toISOString()
    }));

    await this._fetch("/rest/v1/skemsa_cloud_store", {
      method: "POST",
      body: JSON.stringify(rows)
    });

    // Update hash snapshot untuk kunci yang baru dikirim
    const hashes = loadSavedHashes();
    items.forEach((it) => { hashes[it.key] = quickHash(it.value); });
    saveHashes(hashes);

    const nowLabel = new Date().toLocaleString("id-ID");
    localStorage.setItem(SKEMSA_CLOUD_CFG_KEY, JSON.stringify({ ...cfg, lastSync: `Kirim (${mod.label}): ${nowLabel}` }));
    return { count: rows.length, moduleLabel: mod.label, lastSync: nowLabel };
  },

  async pullFromCloud({ moduleId = "all" } = {}) {
    const cfg = this.getConfig();
    const mod = SYNC_MODULES.find((m) => m.id === moduleId) || SYNC_MODULES[0];
    const rows = await this._fetch("/rest/v1/skemsa_cloud_store?select=storage_key,storage_value,updated_by,updated_at", {
      method: "GET"
    });

    if (!Array.isArray(rows) || rows.length === 0) {
      return { count: 0, moduleLabel: mod.label, message: "Database Cloud masih kosong." };
    }

    const hashes = loadSavedHashes();
    let applied = 0;
    rows.forEach((r) => {
      if (keyMatchesModule(r.storage_key, moduleId) && typeof r.storage_value === "string") {
        localStorage.setItem(r.storage_key, r.storage_value);
        hashes[r.storage_key] = quickHash(r.storage_value);
        applied++;
      }
    });
    saveHashes(hashes);

    const nowLabel = new Date().toLocaleString("id-ID");
    localStorage.setItem(SKEMSA_CLOUD_CFG_KEY, JSON.stringify({ ...cfg, lastSync: `Tarik (${mod.label}): ${nowLabel}` }));
    return {
      count: applied,
      moduleLabel: mod.label,
      lastSync: nowLabel,
      message: applied === 0 ? `Belum ada data Cloud untuk "${mod.label}".` : ""
    };
  },

  // Sinkronisasi 1 kunci spesifik (dipakai Buku Guru Per-Akun agar 100% anti-timpa)
  async pushSingleKey(storageKey, storageValue) {
    const cfg = this.getConfig();
    if (!storageKey) throw new Error("Kunci penyimpanan tidak valid.");
    await this._fetch("/rest/v1/skemsa_cloud_store", {
      method: "POST",
      body: JSON.stringify([{
        storage_key: storageKey,
        storage_value: String(storageValue ?? ""),
        updated_by: cfg.operatorName,
        updated_at: new Date().toISOString()
      }])
    });
    const hashes = loadSavedHashes();
    hashes[storageKey] = quickHash(String(storageValue ?? ""));
    saveHashes(hashes);
    return true;
  },

  async pullSingleKey(storageKey) {
    if (!storageKey) throw new Error("Kunci penyimpanan tidak valid.");
    const rows = await this._fetch(`/rest/v1/skemsa_cloud_store?storage_key=eq.${encodeURIComponent(storageKey)}&select=storage_key,storage_value,updated_at`, {
      method: "GET"
    });
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const val = rows[0].storage_value;
    if (typeof val === "string") {
      localStorage.setItem(storageKey, val);
      const hashes = loadSavedHashes();
      hashes[storageKey] = quickHash(val);
      saveHashes(hashes);
      return val;
    }
    return null;
  },

  async pullPrefixFromCloud(prefix) {
    if (!prefix) return 0;
    const rows = await this._fetch(`/rest/v1/skemsa_cloud_store?storage_key=like.${encodeURIComponent(prefix + "*")}&select=storage_key,storage_value,updated_at`, {
      method: "GET"
    });
    if (!Array.isArray(rows) || rows.length === 0) return 0;
    const hashes = loadSavedHashes();
    let applied = 0;
    rows.forEach((r) => {
      if (r.storage_key && typeof r.storage_value === "string" && !EXCLUDED_KEYS.has(r.storage_key)) {
        localStorage.setItem(r.storage_key, r.storage_value);
        hashes[r.storage_key] = quickHash(r.storage_value);
        applied++;
      }
    });
    saveHashes(hashes);
    return applied;
  },

  // Alias kompatibilitas
  async pushAllToCloud() { return this.pushToCloud({ moduleId: "all", onlyChanged: false }); },
  async pullAllFromCloud() { return this.pullFromCloud({ moduleId: "all" }); }
};
