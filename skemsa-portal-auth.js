/**
 * ============================================================================
 * SKEMSA PORTAL ACCESS CONTROL — LOGIN PER-GURU & HAK AKSES PER-MENU
 * Data akun tersimpan di smkm_portal_users_v1 (ikut tersinkron ke Supabase!)
 * ============================================================================
 */

const PORTAL_USERS_KEY = "smkm_portal_users_v1";
const PORTAL_SESSION_KEY = "smkm_portal_active_session_v1";

const ALL_APP_IDS = [
  "spmb", "spp", "tutup_buku", "rab_spmb",
  "kesiswaan", "bk", "seragam",
  "simtu", "rapat", "sarpras",
  "buku_guru", "media_ajar", "perpustakaan", "erapor", "guru_ajar", "penilaian_ai", "sertifikat"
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
    allowedApps: ["buku_guru", "media_ajar", "perpustakaan", "erapor", "penilaian_ai", "sertifikat"]
  },
  {
    id: "usr-tu",
    username: "tu",
    password: "tu123",
    nama: "Staf TU & Perpustakaan",
    jabatan: "Tata Usaha & Perpus",
    isAdmin: false,
    allowedApps: ["perpustakaan", "simtu", "rapat", "sarpras"]
  }
];

window.SkemsaAuth = {
  getUsers() {
    try {
      const saved = JSON.parse(localStorage.getItem(PORTAL_USERS_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) return saved;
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
    const idx = users.findIndex((u) => u.id === userObj.id || u.username.toLowerCase() === userObj.username.toLowerCase());
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...userObj };
    } else {
      users.push({
        id: "usr-" + Date.now(),
        ...userObj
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
    return Array.isArray(user.allowedApps) && user.allowedApps.includes(appId);
  }
};
