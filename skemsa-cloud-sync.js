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
  "smkm_bendahara_creds",
  "smkm_admin_auth_pin",
  "smkm_portal_active_session_v1",
  "smkm_student_mobile_session_v1",
  "smkm_last_global_backup",
  "smkm_active_tab"
]);

let _isPullingFromCloud = false;

function isEffectivelyEmptyJson(val) {
  const s = String(val || "").trim();
  return !s || s === "[]" || s === "{}" || s === "null";
}

const SYNC_MODULES = [
  { id: "all", label: "Semua Modul SKeMSA (Gabungan)", prefixes: ["smkm_", "smk_muh_", "kesiswaan_", "smk_muhammadiyah_", "sarpras_", "simtu_", "rapat_", "erapor_"] },
  { id: "buku_guru", label: "Buku Guru (Absensi & Nilai)", prefixes: ["smkm_buku_guru_"] },
  { id: "media_ajar", label: "Media Ajar & LKPD Interaktif", prefixes: ["smkm_media_ajar_"] },
  { id: "perpustakaan", label: "Perpustakaan Digital", prefixes: ["smkm_perpustakaan_"] },
  { id: "bk", label: "BK & Konseling SMK", prefixes: ["smkm_bk_konseling_"] },
  { id: "kesiswaan", label: "SIM Kesiswaan, Merit System & PR IPM", prefixes: ["kesiswaan_", "smkm_ipm_"] },
  { id: "ipm", label: "SIM PR IPM (Proker, Pengurus & Kas IPM)", prefixes: ["smkm_ipm_"] },
  {
    id: "spmb",
    label: "SPMB & Kasir Bendahara",
    prefixes: [
      "smkm_spmb_", "smkm_kuitansi_", "smkm_pos19_", "smkm_master_",
      "smkm_calon_siswa_", "smkm_deleted_",
      "smkm_bast_", "smkm_agent_", "smkm_asec_", "smkm_buku_cashback_",
      "smkm_buku_receipts", "smkm_notes_", "smkm_online_", "smkm_prodi_", "smkm_prospek_",
      "smkm_request_", "smkm_siswa_spmb_",
      "smkm_global_tahun_ajaran", "spmbStudents"
    ]
  },
  { id: "spp", label: "SPP Bulanan & Piutang", prefixes: ["smkm_spp_"] },
  { id: "seragam", label: "Logistik & Sistem Seragam", prefixes: ["smkm_seragam_"] },
  { id: "humas", label: "SIM Humas & Hubin (DUDIKA, PKL, BKK)", prefixes: ["smkm_humas_"] },
  { id: "kurikulum", label: "SIM Kaur Kurikulum & Jadwal Pelajaran", prefixes: ["smkm_kurikulum_"] },
  { id: "sarpras", label: "SIM Kaur Sarpras (Inventaris & Aset)", prefixes: ["sarpras_"] },
  { id: "kaprodi", label: "SIM Kaprodi, RAB Praktik & Pinjam Alat Lab (3 Prodi)", prefixes: ["smkm_kaprodi_", "smkm_pinjam_alat_"] },
  { id: "komite", label: "SIM Komite Sekolah (Permendikbud 75/2016)", prefixes: ["smkm_komite_"] },
  { id: "keuangan_ops", label: "Kas Operasional, Koperasi & Panitia Kegiatan", prefixes: ["smkm_kas_operasional_", "smkm_koperasi_", "smkm_kegiatan_sekolah_"] },
  { id: "erapor", label: "E-Rapor SMK (Nilai & Rapor)", prefixes: ["smk_muh_", "erapor_"] },
  { id: "manajemen", label: "SIM-TU, Izin Keluar, App Siswa, Rapat, Absen Kegiatan & E-Rapor", prefixes: ["simtu_", "smkm_ijin_keluar_", "smkm_wa_security_", "smkm_siswa_app_", "rapat_", "smkm_absen_kegiatan_", "erapor_", "smk_muhammadiyah_"] }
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

  hasCredentials() {
    const c = this.getConfig();
    return Boolean(c.url && c.anonKey);
  },

  isLocalTestEnv() {
    try {
      const proto = String(window.location.protocol || "").toLowerCase();
      const host = String(window.location.hostname || "").toLowerCase();
      return proto === "file:" || host === "localhost" || host === "127.0.0.1";
    } catch (_) {
      return false;
    }
  },

  isLocalCloudEnabled() {
    try { return sessionStorage.getItem("smkm_local_cloud_enabled") === "1"; } catch (_) { return false; }
  },

  setLocalCloudEnabled(enabled) {
    try {
      if (enabled) sessionStorage.setItem("smkm_local_cloud_enabled", "1");
      else sessionStorage.removeItem("smkm_local_cloud_enabled");
    } catch (_) {}
    if (typeof window._renderSkemsaLocalCloudPill === "function") window._renderSkemsaLocalCloudPill();
  },

  isConfigured() {
    if (!this.hasCredentials()) return false;
    if (this.isLocalTestEnv() && !this.isLocalCloudEnabled()) return false;
    return true;
  },

  async _fetch(path, options = {}, cfgOverride = null) {
    const c = cfgOverride || this.getConfig();
    if (!c.url || !c.anonKey) {
      throw new Error("Supabase URL & Publishable/Anon Key belum diatur.");
    }
    const headers = {
      apikey: c.anonKey,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
      ...(options.headers || {})
    };
    const authToken = c.accessToken || (c.anonKey.startsWith("eyJ") ? c.anonKey : "");
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 15000) : null;
    try {
      const resp = await fetch(`${c.url}${path}`, {
        ...options,
        headers,
        signal: controller ? controller.signal : undefined
      });
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Supabase HTTP ${resp.status}: ${txt}`);
      }
      const text = await resp.text();
      if (!text) return null;
      try { return JSON.parse(text); } catch (_) { return text; }
    } finally {
      if (timer) clearTimeout(timer);
    }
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
    let skippedEmpty = 0;
    _isPullingFromCloud = true;
    try {
      rows.forEach((r) => {
        if (keyMatchesModule(r.storage_key, moduleId) && typeof r.storage_value === "string") {
          const existingLocal = localStorage.getItem(r.storage_key);
          const wasSyncedBefore = Boolean(hashes[r.storage_key]);
          // PENGAMAN ANTI-TIMPA DATA KOSONG: hanya lindungi jika perangkat ini BELUM pernah sinkron kunci tsb
          // (Jika sudah pernah sinkron & Cloud kini menjadi [], artinya user lain sengaja menghapus data terakhir!)
          if (!wasSyncedBefore && isEffectivelyEmptyJson(r.storage_value) && !isEffectivelyEmptyJson(existingLocal)) {
            skippedEmpty++;
            return;
          }
          localStorage.setItem(r.storage_key, r.storage_value);
          hashes[r.storage_key] = quickHash(r.storage_value);
          applied++;
        }
      });
      saveHashes(hashes);
    } finally {
      _isPullingFromCloud = false;
    }

    const nowLabel = new Date().toLocaleString("id-ID");
    _isPullingFromCloud = true;
    try { localStorage.setItem(SKEMSA_CLOUD_CFG_KEY, JSON.stringify({ ...cfg, lastSync: `Tarik (${mod.label}): ${nowLabel}` })); } finally { _isPullingFromCloud = false; }
    return {
      count: applied,
      skippedEmpty,
      moduleLabel: mod.label,
      lastSync: nowLabel,
      message: applied === 0
        ? (skippedEmpty > 0 ? `Data lokal dilindungi (${skippedEmpty} kunci kosong di Cloud tidak menimpa data lokal).` : `Belum ada data Cloud untuk "${mod.label}".`)
        : (skippedEmpty > 0 ? `${applied} kunci ditarik (${skippedEmpty} data lokal dilindungi dari timpa kosong).` : "")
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
      const existingLocal = localStorage.getItem(storageKey);
      if (isEffectivelyEmptyJson(val) && !isEffectivelyEmptyJson(existingLocal)) {
        return existingLocal;
      }
      const hashes = loadSavedHashes();
      const lastSyncedHash = hashes[storageKey] || "";
      const curHash = existingLocal !== null ? quickHash(existingLocal) : "";
      if (existingLocal !== null && lastSyncedHash && lastSyncedHash !== curHash) {
        // Lindungi perubahan lokal yang belum terkirim ke Cloud
        return existingLocal;
      }
      _isPullingFromCloud = true;
      try {
        localStorage.setItem(storageKey, val);
        hashes[storageKey] = quickHash(val);
        saveHashes(hashes);
      } catch (_) {
        return existingLocal;
      } finally {
        _isPullingFromCloud = false;
      }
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
    _isPullingFromCloud = true;
    try {
      rows.forEach((r) => {
        if (r.storage_key && typeof r.storage_value === "string" && !EXCLUDED_KEYS.has(r.storage_key)) {
          const existingLocal = localStorage.getItem(r.storage_key);
          if (isEffectivelyEmptyJson(r.storage_value) && !isEffectivelyEmptyJson(existingLocal)) return;
          const lastSyncedHash = hashes[r.storage_key] || "";
          const curHash = existingLocal !== null ? quickHash(existingLocal) : "";
          if (existingLocal !== null && lastSyncedHash && lastSyncedHash !== curHash) return;
          try {
            localStorage.setItem(r.storage_key, r.storage_value);
            hashes[r.storage_key] = quickHash(r.storage_value);
          } catch (_) { return; }
          applied++;
        }
      });
      saveHashes(hashes);
    } finally {
      _isPullingFromCloud = false;
    }
    return applied;
  },

  // Alias kompatibilitas
  async pushAllToCloud() { return this.pushToCloud({ moduleId: "all", onlyChanged: false }); },
  async pullAllFromCloud() { return this.pullFromCloud({ moduleId: "all" }); }
};

// ============================================================================
// UNIVERSAL AUTO-PUSH SUPABASE (DEBOUNCE 2 DETIK + FLOATING STATUS PILL)
// Otomatis mengirim perubahan data dari HP/PC ke Supabase tanpa perlu klik manual!
// ============================================================================
(function initSkemsaUniversalAutoPush() {
  if (typeof window === "undefined" || window.__skemsaAutoPushInstalled) return;
  window.__skemsaAutoPushInstalled = true;

  const pendingKeys = new Set();
  const baseIdsByKey = {}; // Snapshot UID sebelum diedit agar bisa membedakan "ditambah kasir lain" vs "dihapus lokal"
  let debounceTimer = null;
  let toastHideTimer = null;
  let warnedUnconfigured = false;

  const MERGEABLE_ARRAY_KEYS = new Set([
    "smkm_portal_users_v1",
    "smkm_spmb_students_data",
    "smkm_prospek_spmb_v1",
    "smkm_spmb_students",
    "smkm_calon_siswa_2027",
    "spmbStudents",
    "smkm_kuitansi_list",
    "smkm_spmb_pengeluaran",
    "smkm_spmb_pemasukan_lain",
    "smkm_bast_kas_list",
    "smkm_request_orders",
    "kesiswaan_poin_history",
    "kesiswaan_master_students_v3",
    "kesiswaan_master_students"
  ]);

  const MERGEABLE_WRAPPER_KEYS = {
    "smkm_ijin_keluar_siswa_v1": "records",
    "smkm_pinjam_alat_state_v1": "records",
    "smkm_kas_operasional_v1": "transactions"
  };

  function getItemUid(item) {
    if (!item || typeof item !== "object") return null;
    if (item.id !== undefined && item.id !== null && String(item.id).trim() !== "") return "id:" + String(item.id).trim();
    if (item.noKuitansi) return "kuit:" + String(item.noKuitansi).trim();
    if (item.nomor) return "no:" + String(item.nomor).trim();
    if (item.kode) return "kd:" + String(item.kode).trim();
    if (item.nis) return "nis:" + String(item.nis).trim();
    if (item.nama) return "nm:" + String(item.nama).trim().toLowerCase() + "|" + String(item.prodi || item.kelas || "").trim().toLowerCase();
    return null;
  }

  function extractUidSetFromRaw(key, rawVal) {
    try {
      const parsed = JSON.parse(rawVal);
      let arr = null;
      if (MERGEABLE_ARRAY_KEYS.has(key) && Array.isArray(parsed)) arr = parsed;
      else if (MERGEABLE_WRAPPER_KEYS[key] && parsed && Array.isArray(parsed[MERGEABLE_WRAPPER_KEYS[key]])) arr = parsed[MERGEABLE_WRAPPER_KEYS[key]];
      if (!arr) return null;
      const s = new Set();
      arr.forEach((it) => { const u = getItemUid(it); if (u) s.add(u); });
      return s;
    } catch (_) { return null; }
  }

  function smartMergeArrays(localArr, cloudArr, baseUidSet) {
    const localUids = new Set();
    const merged = localArr.map((it) => {
      const u = getItemUid(it);
      if (u) localUids.add(u);
      return it;
    });
    let addedFromOtherUser = 0;
    cloudArr.forEach((cItem) => {
      const u = getItemUid(cItem);
      if (!u || localUids.has(u)) return;
      // Jika UID ini TIDAK ada di snapshot lokal sebelumnya, artinya BARU ditambahkan oleh kasir/user lain!
      if (!baseUidSet || !baseUidSet.has(u)) {
        merged.push(cItem);
        localUids.add(u);
        addedFromOtherUser++;
      }
    });
    return { merged, addedFromOtherUser };
  }

  function smartMergeKeyValue(key, localRaw, cloudRaw) {
    if (!cloudRaw || typeof cloudRaw !== "string") return { finalRaw: localRaw, mergedFromCloud: 0 };
    try {
      const localObj = JSON.parse(localRaw);
      const cloudObj = JSON.parse(cloudRaw);
      const baseSet = baseIdsByKey[key] || null;
      if (MERGEABLE_ARRAY_KEYS.has(key) && Array.isArray(localObj) && Array.isArray(cloudObj)) {
        const res = smartMergeArrays(localObj, cloudObj, baseSet);
        return { finalRaw: JSON.stringify(res.merged), mergedFromCloud: res.addedFromOtherUser };
      }
      const wrapProp = MERGEABLE_WRAPPER_KEYS[key];
      if (wrapProp && localObj && cloudObj && Array.isArray(localObj[wrapProp]) && Array.isArray(cloudObj[wrapProp])) {
        const res = smartMergeArrays(localObj[wrapProp], cloudObj[wrapProp], baseSet);
        const combined = { ...cloudObj, ...localObj, [wrapProp]: res.merged };
        return { finalRaw: JSON.stringify(combined), mergedFromCloud: res.addedFromOtherUser };
      }
    } catch (_) {}
    return { finalRaw: localRaw, mergedFromCloud: 0 };
  }

  // Rekam snapshot UID awal saat halaman dibuka untuk semua kunci array penting
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (MERGEABLE_ARRAY_KEYS.has(k) || MERGEABLE_WRAPPER_KEYS[k]) {
        const s = extractUidSetFromRaw(k, localStorage.getItem(k));
        if (s) baseIdsByKey[k] = s;
      }
    }
  } catch (_) {}

  function showAutoSyncToast(text, tone = "ok") {
    if (typeof document === "undefined" || !document.body) return;
    let el = document.getElementById("skemsaAutoSyncToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "skemsaAutoSyncToast";
      el.className = "no-print";
      el.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:9999;padding:8px 13px;border-radius:999px;font-family:system-ui,-apple-system,sans-serif;font-size:11.5px;font-weight:700;box-shadow:0 8px 24px rgba(15,23,42,.22);transition:opacity .25s ease;pointer-events:none;";
      document.body.appendChild(el);
    }
    if (tone === "ok") {
      el.style.background = "#065f46";
      el.style.color = "#ecfdf5";
    } else if (tone === "warn") {
      el.style.background = "#92400e";
      el.style.color = "#fef3c7";
    } else if (tone === "syncing") {
      el.style.background = "#1e293b";
      el.style.color = "#e2e8f0";
    } else {
      el.style.background = "#9f1239";
      el.style.color = "#ffe4e6";
    }
    el.textContent = text;
    el.style.opacity = "1";
    clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(() => {
      if (el) el.style.opacity = "0";
    }, tone === "warn" ? 4500 : 2600);
  }

  async function flushPendingAutoPush() {
    if (pendingKeys.size === 0) return;
    if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showAutoSyncToast("Offline — data tersimpan lokal, akan otomatis terkirim saat online", "warn");
      return;
    }

    const keysToPush = Array.from(pendingKeys);
    pendingKeys.clear();

    const cfg = window.SkemsaCloud.getConfig();
    const hashes = loadSavedHashes();
    const candidateKeys = keysToPush.filter((k) => {
      const val = localStorage.getItem(k);
      return val !== null && hashes[k] !== quickHash(val);
    });
    if (candidateKeys.length === 0) return;

    showAutoSyncToast("Menyimpan & menggabungkan data Cloud...", "syncing");

    // 1. FETCH LATEST CLOUD FOR MERGEABLE KEYS (ANTI-TIMPA MULTI-KASIR BERSAMAAN!)
    const cloudMap = {};
    const mergeKeys = candidateKeys.filter((k) => MERGEABLE_ARRAY_KEYS.has(k) || MERGEABLE_WRAPPER_KEYS[k]);
    let mergeFetchFailed = false;
    if (mergeKeys.length > 0) {
      try {
        const inList = mergeKeys.map((k) => encodeURIComponent(k)).join(",");
        const cloudRows = await window.SkemsaCloud._fetch(`/rest/v1/skemsa_cloud_store?storage_key=in.(${inList})&select=storage_key,storage_value`, { method: "GET" });
        if (Array.isArray(cloudRows)) {
          cloudRows.forEach((cr) => { if (cr && cr.storage_key) cloudMap[cr.storage_key] = cr.storage_value; });
        }
      } catch (_) {
        // Jangan pernah menimpa Cloud secara mentah bila gagal mengambil data pembanding!
        mergeFetchFailed = true;
        mergeKeys.forEach((k) => pendingKeys.add(k));
        showAutoSyncToast("Gagal mengambil data pembanding Cloud — sinkron ditunda agar data kasir lain aman", "warn");
      }
    }

    // 2. SMART MERGE LOCAL + CLOUD
    let totalMergedFromOthers = 0;
    const rows = [];
    candidateKeys.forEach((k) => {
      if (mergeFetchFailed && (MERGEABLE_ARRAY_KEYS.has(k) || MERGEABLE_WRAPPER_KEYS[k])) return;
      const localVal = localStorage.getItem(k);
      if (localVal === null) return;
      const { finalRaw, mergedFromCloud } = smartMergeKeyValue(k, localVal, cloudMap[k]);
      totalMergedFromOthers += mergedFromCloud;
      if (mergedFromCloud > 0) {
        _isPullingFromCloud = true;
        try { localStorage.setItem(k, finalRaw); } catch (_) {} finally { _isPullingFromCloud = false; }
      }
      const nextUidSet = extractUidSetFromRaw(k, finalRaw);
      if (nextUidSet) baseIdsByKey[k] = nextUidSet;
      rows.push({
        storage_key: k,
        storage_value: finalRaw,
        updated_by: cfg.operatorName,
        updated_at: new Date().toISOString()
      });
    });

    if (rows.length === 0) return;
    try {
      await window.SkemsaCloud._fetch("/rest/v1/skemsa_cloud_store", {
        method: "POST",
        body: JSON.stringify(rows)
      });
      const freshHashes = loadSavedHashes();
      rows.forEach((r) => { freshHashes[r.storage_key] = quickHash(r.storage_value); });
      _isPullingFromCloud = true;
      try {
        saveHashes(freshHashes);
        const nowLabel = new Date().toLocaleString("id-ID");
        localStorage.setItem(SKEMSA_CLOUD_CFG_KEY, JSON.stringify({ ...cfg, lastSync: `Auto-Sync: ${nowLabel}` }));
      } finally {
        _isPullingFromCloud = false;
      }
      showAutoSyncToast(
        totalMergedFromOthers > 0
          ? `☁️ Tersimpan & tergabung otomatis (+${totalMergedFromOthers} data user lain)`
          : `☁️ Tersimpan otomatis ke Cloud (${rows.length} data)`,
        "ok"
      );
    } catch (err) {
      keysToPush.forEach((k) => pendingKeys.add(k));
      showAutoSyncToast("⚠️ Gagal Auto-Sync Cloud (tersimpan aman di perangkat)", "warn");
    }
  }

  const origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    origSetItem.apply(this, arguments);
    if (this !== window.localStorage) return;
    if (_isPullingFromCloud) return;
    if (!keyMatchesModule(key, "all")) return;

    const strVal = String(value ?? "");
    const prevHashes = loadSavedHashes();
    if (prevHashes[key] === quickHash(strVal)) return;

    if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) {
      if (!warnedUnconfigured) {
        warnedUnconfigured = true;
        showAutoSyncToast("⚠️ Cloud Supabase belum diatur di perangkat ini (atur di Portal)", "warn");
      }
      return;
    }

    pendingKeys.add(key);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(flushPendingAutoPush, 2000);
  };

  window.addEventListener("online", () => {
    if (pendingKeys.size > 0) flushPendingAutoPush();
  });

  // ==========================================================================
  // UNIVERSAL AUTO-PULL ON LOAD (2-ARAH OTOMATIS SAAT BROWSER DIBUKA/REFRESH)
  // Jika browser lain baru saja input data (Auto-Push), saat browser ini
  // dibuka atau di-refresh, data terbaru otomatis ditarik & langsung tampil!
  // ==========================================================================
  function detectCurrentModuleId() {
    const p = String(window.location.pathname || "").toLowerCase();
    if (p.includes("buku-guru-app") || p.includes("ijin-keluar-app") || p.includes("siswa-app") || p.includes("pinjam-alat-app")) {
      return null; // Aplikasi ini sudah punya Auto-Pull internal sendiri
    }
    if (p.includes("excel-to-web-app") || p.includes("prospek-spmb")) return "spmb";
    if (p.includes("kesiswaan-app")) return "kesiswaan";
    if (p.includes("spp-app")) return "spp";
    if (p.includes("sistem-seragam")) return "seragam";
    if (p.includes("humas-app")) return "humas";
    if (p.includes("kurikulum-app")) return "kurikulum";
    if (p.includes("sarpras-app")) return "sarpras";
    if (p.includes("ipm-app")) return "ipm";
    if (p.includes("kaprodi-app")) return "kaprodi";
    if (p.includes("komite-app")) return "komite";
    if (p.includes("operasional-app") || p.includes("koperasi-app") || p.includes("kegiatan-sekolah-app")) return "keuangan_ops";
    if (p.includes("e-rapor-smk")) return "erapor";
    if (p.includes("sim-tu-muhammadiyah") || p.includes("resume-rapat-app") || p.includes("absensi-kegiatan-app")) return "manajemen";
    return "all";
  }

  let lastAutoPullCheckAt = 0;

  async function runAutoPullOnLoad(isFocusTrigger = false) {
    const modId = detectCurrentModuleId();
    if (!modId) return;
    if (!window.SkemsaCloud || !window.SkemsaCloud.isConfigured()) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    if (pendingKeys.size > 0) return; // Jangan timpa jika perangkat ini sedang punya antrean edit lokal

    // Cegah loop reload jika baru saja reload dalam 8 detik terakhir
    const lastReload = Number(sessionStorage.getItem("smkm_autopull_reloaded_at") || "0");
    if (Date.now() - lastReload < 8000) return;
    if (isFocusTrigger && Date.now() - lastAutoPullCheckAt < 10000) return;
    lastAutoPullCheckAt = Date.now();

    try {
      const rows = await window.SkemsaCloud._fetch("/rest/v1/skemsa_cloud_store?select=storage_key,storage_value", { method: "GET" });
      if (!Array.isArray(rows) || rows.length === 0) return;

      const hashes = loadSavedHashes();
      let changedCount = 0;
      _isPullingFromCloud = true;
      try {
        rows.forEach((r) => {
          if (!keyMatchesModule(r.storage_key, modId) || typeof r.storage_value !== "string") return;
          const existingLocal = localStorage.getItem(r.storage_key);
          const curHash = existingLocal !== null ? quickHash(existingLocal) : "";
          const lastSyncedHash = hashes[r.storage_key] || "";
          const hasUnsyncedLocalEdit = existingLocal !== null && (!lastSyncedHash || lastSyncedHash !== curHash);

          // Jika Cloud sudah sama persis dengan lokal, lewati
          if (quickHash(r.storage_value) === curHash) {
            if (!lastSyncedHash) hashes[r.storage_key] = curHash;
            return;
          }

          // Jika Cloud kosong [] dan perangkat ini BELUM pernah sinkron sebelumnya (data lokal baru), lindungi lokal
          if (!lastSyncedHash && isEffectivelyEmptyJson(r.storage_value) && !isEffectivelyEmptyJson(existingLocal)) return;

          let finalVal = r.storage_value;
          const isMergeable = MERGEABLE_ARRAY_KEYS.has(r.storage_key) || Boolean(MERGEABLE_WRAPPER_KEYS[r.storage_key]);
          if (hasUnsyncedLocalEdit && existingLocal) {
            if (isMergeable) {
              const mergedRes = smartMergeKeyValue(r.storage_key, existingLocal, r.storage_value);
              if (mergedRes && mergedRes.finalRaw) finalVal = mergedRes.finalRaw;
            } else {
              // Lindungi perubahan lokal yang belum terkirim agar tidak tertimpa saat auto-pull
              pendingKeys.add(r.storage_key);
              return;
            }
          }

          const newHash = quickHash(finalVal);
          if (newHash !== curHash) {
            try {
              localStorage.setItem(r.storage_key, finalVal);
              hashes[r.storage_key] = newHash;
              const nextUid = extractUidSetFromRaw(r.storage_key, finalVal);
              if (nextUid) baseIdsByKey[r.storage_key] = nextUid;
              changedCount++;
            } catch (_) {}
          }
        });
        if (changedCount > 0) saveHashes(hashes);
      } finally {
        _isPullingFromCloud = false;
      }

      if (changedCount > 0) {
        const ae = document.activeElement;
        const isEditingForm = ae && (['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName) || ae.isContentEditable || (ae.closest && ae.closest('form')));
        // Cek apakah ada modal / popup form yang sedang terbuka agar TIDAK PERNAH me-reload dan menghapus ketikan user!
        const hasOpenModal = Array.from(document.querySelectorAll('[id*="modal"], [id*="Modal"], .modal-backdrop')).some((el) => {
          if (!el || el.classList.contains('hidden')) return false;
          const st = window.getComputedStyle(el);
          return st.display !== 'none' && st.visibility !== 'hidden' && el.offsetWidth > 0 && el.offsetHeight > 0;
        });
        if (isEditingForm || hasOpenModal) {
          showAutoSyncToast(`☁️ Pembaruan Cloud tersimpan di latar belakang (form input Anda aman)`, "ok");
          return;
        }
        sessionStorage.setItem("smkm_autopull_reloaded_at", String(Date.now()));
        showAutoSyncToast(`☁️ Sinkron otomatis dari Cloud (${changedCount} pembaruan)...`, "ok");
        setTimeout(() => { window.location.reload(); }, 350);
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { setTimeout(() => runAutoPullOnLoad(false), 400); });
  } else {
    setTimeout(() => runAutoPullOnLoad(false), 400);
  }

  // Otomatis cek pembaruan/penghapusan dari laptop lain saat jendela aplikasi kembali aktif
  window.addEventListener("focus", () => {
    setTimeout(() => runAutoPullOnLoad(true), 500);
  });

  // ==========================================================================
  // PIL MANUAL TOGGLE CLOUD KHUSUS MODE TES LOKAL (DRIVE C / D / LOCALHOST)
  // Di Internet (https://...), Cloud otomatis AKTIF dan pil ini tidak tampil.
  // ==========================================================================
  function renderLocalCloudTogglePill() {
    if (!window.SkemsaCloud || !window.SkemsaCloud.isLocalTestEnv()) return;
    if (!document.body) return;
    let btn = document.getElementById("skemsaLocalCloudTogglePill");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "skemsaLocalCloudTogglePill";
      btn.type = "button";
      btn.className = "no-print";
      btn.style.cssText = "position:fixed;bottom:14px;left:14px;z-index:99990;padding:7px 12px;border-radius:999px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 8px 20px rgba(15,23,42,0.22);display:inline-flex;align-items:center;gap:6px;transition:all 0.2s;";
      btn.onclick = () => {
        const next = !window.SkemsaCloud.isLocalCloudEnabled();
        if (next && !confirm("Aktifkan sinkronisasi Supabase Cloud dari Drive C untuk sesi tes ini?\n\nPerhatian: perubahan data di sesi ini akan ikut tersinkron ke database online.")) {
          return;
        }
        window.SkemsaCloud.setLocalCloudEnabled(next);
        showAutoSyncToast(
          next ? "☁️ Cloud Supabase AKTIF sementara untuk sesi tes lokal ini" : "🧪 Cloud Supabase DIJEDA — Mode Tes Lokal aman",
          next ? "ok" : "warn"
        );
      };
      document.body.appendChild(btn);
    }
    const on = window.SkemsaCloud.isLocalCloudEnabled();
    btn.style.background = on ? "#047857" : "#92400e";
    btn.style.color = "#ffffff";
    btn.style.border = on ? "1px solid #34d399" : "1px solid #fbbf24";
    btn.innerHTML = on
      ? "<span>☁️</span><span>Tes Lokal: Cloud ON (Klik Jeda)</span>"
      : "<span>🧪</span><span>Tes Lokal: Cloud OFF (Klik Aktifkan)</span>";
    btn.title = on
      ? "Cloud Supabase sedang AKTIF di Drive C. Klik untuk menjeda kembali."
      : "Mode Tes Lokal Aman (Drive C): Supabase dijeda agar tidak mengotori database online. Klik untuk mengaktifkan sementara.";
  }

  window._renderSkemsaLocalCloudPill = renderLocalCloudTogglePill;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderLocalCloudTogglePill);
  } else {
    renderLocalCloudTogglePill();
  }

  // ==========================================================================
  // UNIVERSAL LOGOUT BUTTON DI TOPBAR / SIDEBAR SEMUA APLIKASI INTERNAL SKeMSA
  // ==========================================================================
  function performUniversalLogout() {
    if (!confirm("Keluar (Logout) dari akun SKeMSA sekarang?")) return;
    try {
      sessionStorage.removeItem("smkm_portal_active_session_v1");
      localStorage.removeItem("smkm_portal_active_session_v1");
      sessionStorage.removeItem("smkm_admin_verified");
      sessionStorage.removeItem("smkm_bendahara_verified");
    } catch (_) {}
    window.location.href = "../index.html";
  }

  function mountUniversalLogoutButton() {
    if (!document.body) return;
    const p = String(window.location.pathname || "").toLowerCase();
    // Hanya untuk aplikasi internal (bukan Portal Utama & bukan halaman publik siswa/SPMB)
    const isInternalApp = /\/(excel-to-web-app|spp-app|sistem-seragam|kesiswaan-app|buku-guru-app|humas-app|kurikulum-app|sim-tu-muhammadiyah|resume-rapat-app|sarpras-app|kaprodi-app|komite-app|operasional-app|koperasi-app|kegiatan-sekolah-app|bk-konseling-app|perpustakaan-app|pinjam-alat-app|guru-ajar-smk-muhammadiyah|ijin-keluar-app|absensi-kegiatan-app|e-rapor-smk|prospek-spmb)\//i.test(p);
    if (!isInternalApp) return;

    // Jika halaman sudah punya tombol logout sendiri di header/topbar, tidak perlu duplikat
    if (document.getElementById("skemsaUniversalLogoutTopBtn")) return;
    const existingTopLogout = document.querySelector('header [onclick*="logout" i], header [onclick*="Logout"]');
    if (existingTopLogout) return;

    const header = document.querySelector("header");
    if (header) {
      // Cari container kanan di dalam header
      const rightGroup = header.querySelector("div > div:last-child") || header.lastElementChild || header;
      const btn = document.createElement("button");
      btn.id = "skemsaUniversalLogoutTopBtn";
      btn.type = "button";
      btn.className = "no-print";
      btn.style.cssText = "display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:12px;background:#fff1f2;color:#be123c;border:1px solid #fecdd3;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;";
      btn.innerHTML = "<span>🚪</span><span>Logout</span>";
      btn.title = "Keluar (Logout) dari akun SKeMSA dan kembali ke layar login Portal";
      btn.onclick = performUniversalLogout;
      rightGroup.appendChild(btn);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountUniversalLogoutButton, 150));
  } else {
    setTimeout(mountUniversalLogoutButton, 150);
  }
})();
