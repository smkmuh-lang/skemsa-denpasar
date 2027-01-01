/**
 * ============================================================================
 * SKEMSA PORTAL ACCESS CONTROL — LOGIN PER-GURU & HAK AKSES PER-MENU
 * Data akun tersimpan di smkm_portal_users_v1 (ikut tersinkron ke Supabase!)
 * ============================================================================
 */

const PORTAL_USERS_KEY = "smkm_portal_users_v1";
const PORTAL_DELETED_USERS_KEY = "smkm_portal_deleted_users_v1";
const PORTAL_SESSION_KEY = "smkm_portal_active_session_v1";

const ALL_APP_IDS = [
  "spmb", "prospek_spmb", "asec_2027", "spmb_online", "dikdasmen", "spp", "tutup_buku", "rab_spmb", "komite", "operasional", "koperasi", "kegiatan_sekolah",
  "kesiswaan", "ipm", "bk", "seragam", "perlengkapan",
  "humas", "simtu", "ijin_keluar", "absensi_kegiatan", "rapat", "sarpras",
  "kurikulum", "kaprodi", "pinjam_alat", "buku_guru", "media_ajar", "perpustakaan", "siswa_hub", "siswa_mobile", "erapor", "guru_ajar", "penilaian_ai", "sertifikat",
  "doc_panduan", "doc_teknis"
];

const GURU_DEFAULT_APP_IDS = [
  "buku_guru", "erapor", "media_ajar", "guru_ajar", "perpustakaan", "siswa_hub", "penilaian_ai", "sertifikat", "prospek_spmb", "asec_2027", "doc_panduan"
];

const SKEMSA_REAL_TEACHER_ACCOUNTS = [
  { id: "usr-guru-edy", username: "edy", password: "skemsa2026", nama: "Dewa Made Edy Suprayitno, S.Pd., Gr", nbm: "1.197.982", jabatan: "Kepala Sekolah / Guru Bahasa Inggris", staffCategory: "guru", accountType: "admin", isAdmin: true, allowedApps: [...ALL_APP_IDS] },
  { id: "usr-guru-julian", username: "julian", password: "skemsa2026", nama: "Yadi Julian Bayhaki, SH., Gr", nbm: "1.441.079", jabatan: "Kaur Kurikulum / Wali Kelas XII B", staffCategory: "guru", accountType: "admin", isAdmin: false, allowedApps: ["kurikulum", ...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-mahardjono", username: "mahardjono", password: "skemsa2026", nama: "Mahardjono, BA., SE", nbm: "", jabatan: "Kaprodi Perhotelan", staffCategory: "guru", accountType: "admin", isAdmin: false, allowedApps: ["kaprodi", "pinjam_alat", ...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-alit", username: "alit", password: "skemsa2026", nama: "Raden Alit Yulianto Dewa, A.Md., S.Sos", nbm: "", jabatan: "Kaprodi Kuliner", staffCategory: "guru", accountType: "admin", isAdmin: false, allowedApps: ["kaprodi", "pinjam_alat", ...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-nia", username: "nia", password: "skemsa2026", nama: "Siti Kurnia Ningsih, S.Kom", nbm: "", jabatan: "Kaprodi DKV / Wali Kelas XI A / Bendahara", staffCategory: "guru", accountType: "admin", isAdmin: false, allowedApps: ["kaprodi", "pinjam_alat", "spmb", "spp", "tutup_buku", "rab_spmb", ...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-disna", username: "disna", password: "skemsa2026", nama: "Hanif Fatul Disnaira Yusdiana, S.Par", nbm: "", jabatan: "Guru Kuliner / Wali Kelas X B", staffCategory: "guru", accountType: "guru", isAdmin: false, allowedApps: [...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-ronny", username: "ronny", password: "skemsa2026", nama: "Ronny Irvano, S.Kom", nbm: "", jabatan: "Kaur Kesiswaan / Wali Kelas X B", staffCategory: "guru", accountType: "admin", isAdmin: false, allowedApps: ["kesiswaan", "ipm", "bk", "seragam", ...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-dessy", username: "dessy", password: "skemsa2026", nama: "Dessy Erina Fitriyana, S.Pd.", nbm: "", jabatan: "Guru Bahasa Indonesia / Wali Kelas X A", staffCategory: "guru", accountType: "guru", isAdmin: false, allowedApps: [...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-brenda", username: "brenda", password: "skemsa2026", nama: "Brenda Ayu Cahyaningtyas, M.Pd", nbm: "", jabatan: "Guru Matematika / Wali Kelas XII B", staffCategory: "guru", accountType: "guru", isAdmin: false, allowedApps: [...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-erwin", username: "erwin", password: "skemsa2026", nama: "Ir. Erwin Mohammad Fauzi", nbm: "", jabatan: "Guru Kemuhammadiyahan & Sejarah", staffCategory: "guru", accountType: "guru", isAdmin: false, allowedApps: [...GURU_DEFAULT_APP_IDS] },
  { id: "usr-guru-rika", username: "rika", password: "skemsa2026", nama: "Rika Ayu Fitriana, S.Psi", nbm: "", jabatan: "Guru Bahasa Arab & Bahasa Bali / BK", staffCategory: "guru", accountType: "guru", isAdmin: false, allowedApps: ["bk", ...GURU_DEFAULT_APP_IDS] }
];

const DEFAULT_PORTAL_USERS = [
  {
    id: "usr-admin",
    username: "admin",
    password: "skemsa2026",
    nama: "Administrator / Kepala Sekolah",
    nbm: "1.197.982",
    jabatan: "Admin Utama",
    accountType: "admin",
    isAdmin: true,
    allowedApps: [...ALL_APP_IDS]
  },
  ...SKEMSA_REAL_TEACHER_ACCOUNTS,
  {
    id: "usr-bendahara",
    username: "bendahara",
    password: "bendahara123",
    nama: "Bendahara Sekolah",
    jabatan: "Keuangan & SPMB",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["spmb", "spp", "tutup_buku", "rab_spmb"]
  },
  {
    id: "usr-bk",
    username: "bk",
    password: "bk123",
    nama: "Guru BK & Kesiswaan",
    jabatan: "Kesiswaan & BK",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["kesiswaan", "ipm", "bk", "seragam"]
  },
  {
    id: "usr-guru",
    username: "guru",
    password: "guru123",
    nama: "Guru Mapel SKeMSA",
    jabatan: "Guru Pengajar",
    accountType: "guru",
    isAdmin: false,
    allowedApps: [...GURU_DEFAULT_APP_IDS]
  },
  {
    id: "usr-tu",
    username: "tu",
    password: "tu123",
    nama: "Staf TU & Perpustakaan",
    jabatan: "Tata Usaha & Perpus",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["perpustakaan", "simtu", "rapat"]
  },
  {
    id: "usr-kaprodi-dkv",
    username: "kaprodi_dkv",
    password: "dkv123",
    nama: "Kaprodi DKV",
    jabatan: "Ketua Program Keahlian DKV",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["kaprodi", "buku_guru", "media_ajar", "siswa_hub", "erapor"]
  },
  {
    id: "usr-kaprodi-kul",
    username: "kaprodi_kul",
    password: "kul123",
    nama: "Kaprodi Kuliner",
    jabatan: "Ketua Program Keahlian Kuliner",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["kaprodi", "buku_guru", "media_ajar", "siswa_hub", "erapor"]
  },
  {
    id: "usr-kaprodi-htl",
    username: "kaprodi_htl",
    password: "htl123",
    nama: "Kaprodi Perhotelan",
    jabatan: "Ketua Program Keahlian Perhotelan",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["kaprodi", "buku_guru", "media_ajar", "siswa_hub", "erapor"]
  },
  {
    id: "usr-bendahara-ops",
    username: "bendahara_ops",
    password: "ops123",
    nama: "Bendahara Operasional",
    jabatan: "Bendahara Kas Operasional",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["operasional", "kegiatan_sekolah", "seragam"]
  },
  {
    id: "usr-koperasi",
    username: "koperasi",
    password: "kop123",
    nama: "Pengurus Koperasi Sekolah",
    jabatan: "Koperasi SKeMSA",
    accountType: "admin",
    isAdmin: false,
    allowedApps: ["koperasi", "seragam"]
  }
];

function inferAccountType(u) {
  if (!u) return "admin";
  if (u.accountType === "guru" || u.accountType === "admin") return u.accountType;
  if (u.isAdmin) return "admin";
  const uname = String(u.username || "").toLowerCase();
  const jab = String(u.jabatan || "").toLowerCase();
  const isAdminRole = /admin|kepsek|kepala|bendahara|kaur|kaprodi|koperasi|komite|tu\b|tata usaha|bk\b|kesiswaan|humas|sarpras|kurikulum/.test(uname + " " + jab);
  if (isAdminRole) return "admin";
  if (uname === "guru" || uname.startsWith("guru") || /guru|pengajar|mapel/.test(jab)) return "guru";
  return "admin";
}

function inferStaffCategory(u) {
  if (!u) return "staf";
  if (u.staffCategory === "guru" || u.staffCategory === "staf") return u.staffCategory;
  const uname = String(u.username || "").trim().toLowerCase();
  const nonGuruUsernames = new Set(["admin", "bendahara", "bendahara_ops", "koperasi", "tu", "security", "satpam", "kebersihan", "ob"]);
  if (nonGuruUsernames.has(uname)) return "staf";
  const jab = String(u.jabatan || "").toLowerCase();
  const isNonGuru = /kebersihan|security|satpam|penjaga|\bob\b|cleaning|tata usaha|staf tu|bendahara kas|koperasi|komite|admin utama/.test(uname + " " + jab);
  if (isNonGuru && !/guru|kaprodi|kaur|wali kelas/.test(jab)) return "staf";
  return "guru";
}

function isTeacherAccount(u) {
  return inferStaffCategory(u) === "guru";
}

window.SkemsaAuth = {
  GURU_DEFAULT_APP_IDS,
  inferAccountType,
  inferStaffCategory,
  isTeacherAccount,

  getDeletedUsernames() {
    try {
      const raw = JSON.parse(localStorage.getItem(PORTAL_DELETED_USERS_KEY) || "[]");
      return Array.isArray(raw) ? raw.map((x) => String(x || "").trim().toLowerCase()).filter(Boolean) : [];
    } catch (_) {
      return [];
    }
  },

  saveDeletedUsernames(list) {
    try {
      const uniq = Array.from(new Set((Array.isArray(list) ? list : []).map((x) => String(x || "").trim().toLowerCase()).filter(Boolean)));
      localStorage.setItem(PORTAL_DELETED_USERS_KEY, JSON.stringify(uniq));
    } catch (_) {}
  },

  getUsers() {
    try {
      const saved = JSON.parse(localStorage.getItem(PORTAL_USERS_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) {
        let repaired = false;
        const clean = saved.map((u, i) => {
          const next = { ...u };
          if (!next.id) {
            repaired = true;
            next.id = `usr-fix-${i}-${Date.now().toString(36)}`;
          }
          const inferred = inferAccountType(next);
          if (next.accountType !== inferred) {
            repaired = true;
            next.accountType = inferred;
          }
          return next;
        });
        if (repaired) this.saveUsers(clean);
        // Pastikan akun guru bawaan tersedia HANYA jika belum pernah sengaja dihapus Admin
        let addedReal = false;
        const deletedSet = new Set(this.getDeletedUsernames());
        const existingU = new Set(clean.map((x) => String(x.username || "").toLowerCase()));
        SKEMSA_REAL_TEACHER_ACCOUNTS.forEach((rt) => {
          const uLow = rt.username.toLowerCase();
          if (!existingU.has(uLow) && !deletedSet.has(uLow)) {
            clean.push(JSON.parse(JSON.stringify(rt)));
            existingU.add(uLow);
            addedReal = true;
          }
        });
        if (addedReal) this.saveUsers(clean);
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
    const token = { username: found.username, accountType: inferAccountType(found), loginAt: new Date().toISOString() };
    sessionStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(token));
    localStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(token));
    return found;
  },

  loginWithType(username, password) {
    const user = this.login(username, password);
    if (!user) {
      return { ok: false, user: null, error: "Username atau password salah. Hubungi Admin Sekolah." };
    }
    return { ok: true, user, error: "" };
  },

  logout() {
    sessionStorage.removeItem(PORTAL_SESSION_KEY);
    localStorage.removeItem(PORTAL_SESSION_KEY);
    sessionStorage.removeItem("smkm_admin_verified");
    sessionStorage.removeItem("smkm_bendahara_verified");
  },

  logoutAndRedirect(targetUrl) {
    if (!confirm("Keluar (Logout) dari akun SKeMSA sekarang?")) return;
    this.logout();
    const isRootPortal = !/\/(excel-to-web-app|spp-app|sistem-seragam|kesiswaan-app|ipm-app|asec-2027|buku-guru-app|humas-app|kurikulum-app|sim-tu-muhammadiyah|resume-rapat-app|sarpras-app|kaprodi-app|komite-app|operasional-app|koperasi-app|kegiatan-sekolah-app|bk-konseling-app|perpustakaan-app|pinjam-alat-app|guru-ajar-smk-muhammadiyah|ijin-keluar-app|absensi-kegiatan-app|e-rapor-smk|prospek-spmb)\//i.test(window.location.pathname || "");
    window.location.href = targetUrl || (isRootPortal ? "./index.html" : "../index.html");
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
    if (cleanUsername) {
      const deleted = this.getDeletedUsernames().filter((u) => u !== cleanUsername);
      this.saveDeletedUsernames(deleted);
    }
    this.saveUsers(users);
    return users;
  },

  deleteUser(userId) {
    const users = this.getUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) return users;
    const uLow = String(target.username || "").trim().toLowerCase();
    if (uLow === "admin") {
      throw new Error("Akun Admin utama tidak boleh dihapus.");
    }
    if (uLow) {
      const deleted = this.getDeletedUsernames();
      deleted.push(uLow);
      this.saveDeletedUsernames(deleted);
    }
    const next = users.filter((u) => u.id !== userId);
    this.saveUsers(next);
    return next;
  },

  canAccessApp(user, appId) {
    if (!user) return false;
    if (user.isAdmin) return true;
    if (appId === "doc_panduan" || appId === "ijin_keluar" || appId === "pinjam_alat" || appId === "siswa_mobile") return true;
    return Array.isArray(user.allowedApps) && user.allowedApps.includes(appId);
  }
};

// Otomatis pasang tombol Logout di sidebar aplikasi internal SKeMSA yang belum punya tombol Logout sendiri
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const mountAutoLogout = () => {
    const p = String(window.location.pathname || "").toLowerCase();
    // Skip Portal Utama & halaman publik/siswa tanpa login
    if (!/\/[^/]+-app\/|\/guru-ajar-smk-muhammadiyah\/|\/e-rapor-smk\//i.test(p)) return;
    if (document.querySelector('[onclick*="logout" i], [onclick*="Logout"], #skemsaAutoLogoutBtn')) return;
    const aside = document.querySelector("aside");
    if (!aside) return;
    const footer = aside.querySelector(":scope > div:last-child") || aside;
    const btn = document.createElement("button");
    btn.id = "skemsaAutoLogoutBtn";
    btn.type = "button";
    btn.className = "no-print w-full mt-2 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer";
    btn.innerHTML = '<span>🚪</span><span>Logout / Keluar</span>';
    btn.title = "Keluar dari akun SKeMSA dan kembali ke layar login Portal";
    btn.onclick = () => window.SkemsaAuth.logoutAndRedirect("../index.html");
    footer.appendChild(btn);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAutoLogout);
  else mountAutoLogout();
})();
