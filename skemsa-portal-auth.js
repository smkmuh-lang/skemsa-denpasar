/**
 * ============================================================================
 * SKEMSA PORTAL ACCESS CONTROL — LOGIN PER-GURU & HAK AKSES PER-MENU
 * Data akun tersimpan di smkm_portal_users_v1 (ikut tersinkron ke Supabase!)
 * ============================================================================
 */

const PORTAL_USERS_KEY = "smkm_portal_users_v1";
const PORTAL_SESSION_KEY = "smkm_portal_active_session_v1";

const ALL_APP_IDS = [
  "spmb", "spp", "tutup_buku", "rab_spmb", "komite", "operasional", "koperasi", "kegiatan_sekolah",
  "kesiswaan", "bk", "seragam",
  "humas", "simtu", "absensi_kegiatan", "rapat", "sarpras",
  "kurikulum", "kaprodi", "buku_guru", "media_ajar", "perpustakaan", "siswa_hub", "erapor", "guru_ajar", "penilaian_ai", "sertifikat",
  "doc_panduan", "doc_teknis"
];

const DEFAULT_PORTAL_USERS = [
  {
    id: "usr-admin",
    username: "admin",
    password: "skemsa2026",
    nama: "Administrator / Kepala Sekolah",
    jabatan: "Admin Utama",
    isAdmin: true,
    allowedApps: [...ALL_APP_IDS]
  },
  {
    id: "usr-bendahara",
    username: "bendahara",
    password: "bendahara123",
    nama: "Bendahara Sekolah",
    jabatan: "Keuangan & SPMB",
    isAdmin: false,
    allowedApps: ["spmb", "spp", "tutup_buku", "rab_spmb"]
  },
  {
    id: "usr-bk",
    username: "bk",
    password: "bk123",
    nama: "Guru BK & Kesiswaan",
    jabatan: "Kesiswaan & BK",
    isAdmin: false,
    allowedApps: ["kesiswaan", "bk", "seragam"]
  },
  {
    id: "usr-guru",
    username: "guru",
    password: "guru123",
    nama: "Guru Mapel SKeMSA",
    jabatan: "Guru Pengajar",
    isAdmin: false,
    allowedApps: ["buku_guru", "media_ajar", "perpustakaan", "siswa_hub", "erapor", "penilaian_ai", "sertifikat"]
  },
  {
    id: "usr-tu",
    username: "tu",
    password: "tu123",
    nama: "Staf TU & Perpustakaan",
    jabatan: "Tata Usaha & Perpus",
    isAdmin: false,
    allowedApps: ["perpustakaan", "simtu", "rapat", "sarpras"]
  },
  {
    id: "usr-kaprodi-dkv",
    username: "kaprodi_dkv",
    password: "dkv123",
    nama: "Kaprodi DKV",
    jabatan: "Ketua Program Keahlian DKV",
    isAdmin: false,
    allowedApps: ["kaprodi", "buku_guru", "media_ajar", "siswa_hub", "erapor"]
  },
  {
    id: "usr-kaprodi-kul",
    username: "kaprodi_kul",
    password: "kul123",
    nama: "Kaprodi Kuliner",
    jabatan: "Ketua Program Keahlian Kuliner",
    isAdmin: false,
    allowedApps: ["kaprodi", "buku_guru", "media_ajar", "siswa_hub", "erapor"]
  },
  {
    id: "usr-kaprodi-htl",
    username: "kaprodi_htl",
    password: "htl123",
    nama: "Kaprodi Perhotelan",
    jabatan: "Ketua Program Keahlian Perhotelan",
    isAdmin: false,
    allowedApps: ["kaprodi", "buku_guru", "media_ajar", "siswa_hub", "erapor"]
  },
  {
    id: "usr-bendahara-ops",
    username: "bendahara_ops",
    password: "ops123",
    nama: "Bendahara Operasional",
    jabatan: "Bendahara Kas Operasional",
    isAdmin: false,
    allowedApps: ["operasional", "kegiatan_sekolah", "seragam"]
  },
  {
    id: "usr-koperasi",
    username: "koperasi",
    password: "kop123",
    nama: "Pengurus Koperasi Sekolah",
    jabatan: "Koperasi SKeMSA",
    isAdmin: false,
    allowedApps: ["koperasi", "seragam"]
  }
];

window.SkemsaAuth = {
  getUsers() {
    try {
      const saved = JSON.parse(localStorage.getItem(PORTAL_USERS_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) {
        let repaired = false;
        const clean = saved.map((u, i) => {
          if (!u.id) {
            repaired = true;
            return { ...u, id: `usr-fix-${i}-${Date.now().toString(36)}` };
          }
          return u;
        });
        if (repaired) this.saveUsers(clean);
        return clean;
      }
    } catch (_) {}
    localStorage.setItem(PORTAL_USERS_KEY, JSON.stringify(DEFAULT_PORTAL_USERS));
    return JSON.parse(JSON.stringify(DEFAULT_PORTAL_USERS));
  },

  saveUsers(list) {
    localStorage.setItem(PORTAL_USERS_KEY, JSON.stringify(list));
  },

  getSession() {
    try {
      const sess = JSON.parse(sessionStorage.getItem(PORTAL_SESSION_KEY) || localStorage.getItem(PORTAL_SESSION_KEY) || "null");
      if (!sess || !sess.username) return null;
      const fresh = this.getUsers().find((u) => u.username.toLowerCase() === sess.username.toLowerCase());
      return fresh || null;
    } catch (_) {
      return null;
    }
  },

  login(username, password) {
    const u = String(username || "").trim().toLowerCase();
    const p = String(password || "").trim();
    const found = this.getUsers().find(
      (acc) => acc.username.toLowerCase() === u && acc.password === p
    );
    if (!found) return null;
    const token = { username: found.username, loginAt: new Date().toISOString() };
    sessionStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(token));
    localStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(token));
    return found;
  },

  logout() {
    sessionStorage.removeItem(PORTAL_SESSION_KEY);
    localStorage.removeItem(PORTAL_SESSION_KEY);
  },

  upsertUser(userObj) {
    const users = this.getUsers();
    const cleanId = String(userObj.id || "").trim();
    const cleanUsername = String(userObj.username || "").trim().toLowerCase();
    const idx = users.findIndex((u) =>
      (cleanId && u.id === cleanId) ||
      (cleanUsername && String(u.username || "").trim().toLowerCase() === cleanUsername)
    );
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...userObj, id: users[idx].id };
    } else {
      const { id: _ignored, ...rest } = userObj;
      users.push({
        ...rest,
        id: "usr-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6)
      });
    }
    this.saveUsers(users);
    return users;
  },

  deleteUser(userId) {
    const users = this.getUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) return users;
    if (target.username.toLowerCase() === "admin") {
      throw new Error("Akun Admin utama tidak boleh dihapus.");
    }
    const next = users.filter((u) => u.id !== userId);
    this.saveUsers(next);
    return next;
  },

  canAccessApp(user, appId) {
    if (!user) return false;
    if (user.isAdmin) return true;
    if (appId === "doc_panduan") return true;
    return Array.isArray(user.allowedApps) && user.allowedApps.includes(appId);
  }
};
