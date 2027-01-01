// app.js - Logika Aplikasi E-Rapor SMK Muhammadiyah Denpasar

// Inisialisasi State
let schoolInfo = {};
let classList = [];
let activeClassId = "XI_A";
let students = [];
let mapelList = [];
let ekskulList = [];
let activeStudentIndex = 0;
let currentSearchTerm = "";
let p5Projects = [];
let coverConfig = {};
let parsedSiswaImportList = null;
let confirmCallback = null;

function showCustomConfirm(title, message, onConfirm, btnText = "Lanjutkan", btnType = "primary") {
  const modal = document.getElementById("customConfirmModal");
  const titleElem = document.getElementById("customConfirmTitle");
  const msgElem = document.getElementById("customConfirmMessage");
  const actBtn = document.getElementById("customConfirmActionBtn");

  if (!modal) {
    if (confirm(message)) onConfirm();
    return;
  }

  titleElem.innerHTML = title;
  msgElem.innerText = message;
  actBtn.innerText = btnText;
  actBtn.className = "btn btn-" + btnType;

  confirmCallback = onConfirm;
  actBtn.onclick = () => {
    const cb = confirmCallback;
    closeCustomConfirm();
    if (typeof cb === "function") {
      cb();
    }
  };

  modal.classList.add("active");
}

function closeCustomConfirm() {
  const modal = document.getElementById("customConfirmModal");
  if (modal) modal.classList.remove("active");
  confirmCallback = null;
}

// Icon Set SVG (Standard ASCII - Bebas dari Masalah Karakter/Mojibake)
const ICONS = {
  logo: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  upload: '<svg class="icon" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  reset: '<svg class="icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><polyline points="3 3 3 8 8 8"/></svg>',
  edit: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  trash: '<svg class="icon" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  print: '<svg class="icon" viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  save: '<svg class="icon" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  backup: '<svg class="icon" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  restore: '<svg class="icon" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  excel: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>',
  pdf: '<svg class="icon" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
  user: '<svg class="icon" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  school: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  calendar: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  info: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  book: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  folder: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
  search: '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  settings: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  cover: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
};

// Inisialisasi Aplikasi
document.addEventListener("DOMContentLoaded", () => {
  try { loadData(); } catch (e) { console.error("Error in loadData:", e); }
  try { setupEventListeners(); } catch (e) { console.error("Error in setupEventListeners:", e); }
  try { renderAll(); } catch (e) { console.error("Error in renderAll:", e); }
  try { initFirebase(); } catch (e) { console.error("Error in initFirebase:", e); }
});

// =============================================================================
// PENGELOLAAN MAPEL PER TINGKAT (FASE E vs FASE F) & MODE AKSES / PIN WALI KELAS
// =============================================================================
let currentAccessRole = "ADMIN"; // "ADMIN" atau classId (misal "XI_A")
let rolePins = {}; // { ADMIN: "1234", XI_A: "1101", ... }

function getTingkatForClass(classId) {
  const c = (classList || []).find(x => x.id === classId);
  if (c && c.tingkat) return c.tingkat;
  if (String(classId).startsWith("XII")) return "XII";
  if (String(classId).startsWith("XI")) return "XI";
  return "X";
}

function getDefaultMapelForTingkat(tingkat) {
  if (tingkat === "XI" || tingkat === "XII") {
    if (typeof defaultMapelListFaseF !== "undefined") {
      return JSON.parse(JSON.stringify(defaultMapelListFaseF));
    }
  }
  if (typeof defaultMapelListFaseE !== "undefined") {
    return JSON.parse(JSON.stringify(defaultMapelListFaseE));
  }
  return JSON.parse(JSON.stringify(defaultMapelList));
}

function getMapelListForClass(classId) {
  const tingkat = getTingkatForClass(classId);
  const key = "smk_muh_mapel_" + tingkat;
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {}
  }
  // Fallback ke legacy key jika tingkat X dan pernah disimpan sebelumnya
  if (tingkat === "X") {
    const legacy = localStorage.getItem("smk_muh_mapel_list");
    if (legacy) {
      try {
        const parsedLeg = JSON.parse(legacy);
        if (Array.isArray(parsedLeg) && parsedLeg.length > 0) return parsedLeg;
      } catch (e) {}
    }
  }
  return getDefaultMapelForTingkat(tingkat);
}

function saveMapelListForClass(classId, list) {
  const tingkat = getTingkatForClass(classId);
  localStorage.setItem("smk_muh_mapel_" + tingkat, JSON.stringify(list));
  localStorage.setItem("smk_muh_mapel_list", JSON.stringify(list));
}

function loadRoleAccessState() {
  try {
    const savedRole = localStorage.getItem("smk_muh_access_role");
    if (savedRole) currentAccessRole = savedRole;
    const savedPins = localStorage.getItem("smk_muh_role_pins");
    if (savedPins) rolePins = JSON.parse(savedPins) || {};
  } catch (e) {}
}

function updateRoleAccessUI() {
  const txt = document.getElementById("roleAccessText");
  const pill = document.getElementById("roleAccessPill");
  if (!txt) return;
  if (currentAccessRole === "ADMIN") {
    txt.innerText = "Admin / Kurikulum";
    if (pill) pill.style.borderColor = "";
  } else {
    const c = (classList || []).find(x => x.id === currentAccessRole);
    txt.innerText = c ? ("Wali " + c.nama.replace("Kelas ", "")) : ("Wali " + currentAccessRole);
    if (pill) pill.style.borderColor = "#38bdf8";
  }
}

function isClassEditable(classId) {
  if (!currentAccessRole || currentAccessRole === "ADMIN") return true;
  return currentAccessRole === classId;
}

function requireClassWriteAccess(classId) {
  if (isClassEditable(classId)) return true;
  const targetC = (classList || []).find(x => x.id === classId);
  const roleC = (classList || []).find(x => x.id === currentAccessRole);
  showToast(`Mode Akses aktif saat ini adalah Wali ${roleC ? roleC.nama : currentAccessRole}. Klik pill "Akses" di pojok kanan atas untuk berpindah ke Admin atau Wali ${targetC ? targetC.nama : classId}.`, "danger");
  return false;
}

function requireAdminRole(actionLabel) {
  if (!currentAccessRole || currentAccessRole === "ADMIN") return true;
  showToast(`Tindakan "${actionLabel}" hanya diizinkan untuk Mode Admin / Kurikulum. Klik pill "Akses" di atas untuk beralih peran.`, "danger");
  return false;
}

function openRoleAccessModal() {
  const modal = document.getElementById("roleAccessModal");
  const body = document.getElementById("roleAccessModalBody");
  if (!modal || !body) return;

  const roles = [{ id: "ADMIN", label: "Admin / Kurikulum (Akses Penuh 6 Kelas)" }];
  (classList || []).forEach(c => {
    roles.push({ id: c.id, label: `Wali ${c.nama}${c.waliKelas ? ' (' + c.waliKelas + ')' : ''}` });
  });

  body.innerHTML = `
    <p style="font-size: 0.85rem; color: #475569; margin-bottom: 14px; background: #eff6ff; padding: 10px 12px; border-radius: 6px; border: 1px solid #bfdbfe;">
      Pilih peran Anda untuk mencegah kesalahan edit lintas kelas (seperti salah menekan Reset atau mengubah nilai kelas lain). PIN bersifat opsional (kosongkan jika tidak perlu PIN).
    </p>
    <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
      ${roles.map(r => {
        const isCurrent = (currentAccessRole === r.id);
        const hasPin = !!(rolePins[r.id]);
        return `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-radius: 8px; border: 1.5px solid ${isCurrent ? '#0284c7' : '#e2e8f0'}; background: ${isCurrent ? '#f0f9ff' : '#ffffff'}; gap: 10px; flex-wrap: wrap;">
            <div>
              <strong style="color: #0f172a; font-size: 0.9rem;">${r.label}</strong>
              <div style="font-size: 0.76rem; color: #64748b;">${hasPin ? 'Dilindungi PIN 4 digit' : 'Tanpa PIN (akses langsung)'}</div>
            </div>
            <div style="display: flex; gap: 6px; align-items: center;">
              <input type="password" maxlength="6" id="pinCheck_${r.id}" class="form-control" placeholder="${hasPin ? 'Masukkan PIN' : 'Set PIN (opsional)'}" style="width: 115px; padding: 4px 8px; font-size: 0.8rem;">
              <button type="button" class="btn btn-sm ${isCurrent ? 'btn-primary' : 'btn-outline'}" onclick="selectAccessRole('${r.id}')">
                ${isCurrent ? 'Aktif' : 'Pilih'}
              </button>
              <button type="button" class="btn btn-sm btn-outline" onclick="saveRolePinConfig('${r.id}')" title="Simpan/Ubah PIN untuk peran ini" style="font-size: 0.75rem;">
                Simpan PIN
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  modal.classList.add("active");
}

function closeRoleAccessModal() {
  const modal = document.getElementById("roleAccessModal");
  if (modal) modal.classList.remove("active");
}

function selectAccessRole(roleId) {
  const expectedPin = rolePins[roleId];
  if (expectedPin) {
    const inp = document.getElementById("pinCheck_" + roleId);
    const entered = inp ? inp.value.trim() : "";
    if (entered !== expectedPin) {
      showToast("PIN salah! Masukkan PIN yang benar untuk peran ini.", "danger");
      if (inp) inp.focus();
      return;
    }
  }
  currentAccessRole = roleId;
  localStorage.setItem("smk_muh_access_role", currentAccessRole);
  if (roleId !== "ADMIN" && roleId !== activeClassId && (classList || []).some(c => c.id === roleId)) {
    switchClass(roleId);
  }
  updateRoleAccessUI();
  closeRoleAccessModal();
  showToast(`Berhasil masuk sebagai ${roleId === 'ADMIN' ? 'Admin / Kurikulum' : 'Wali Kelas ' + roleId}.`);
}

function saveRolePinConfig(roleId) {
  const inp = document.getElementById("pinCheck_" + roleId);
  const newPin = inp ? inp.value.trim() : "";
  if (newPin === "") {
    delete rolePins[roleId];
    showToast("PIN untuk peran ini dihapus (akses tanpa PIN).");
  } else {
    rolePins[roleId] = newPin;
    showToast("PIN untuk peran ini berhasil disimpan!");
  }
  localStorage.setItem("smk_muh_role_pins", JSON.stringify(rolePins));
  openRoleAccessModal();
}
// Load Data dari LocalStorage atau default
function loadData() {
  try {
    const savedSchool = localStorage.getItem("smk_muh_school_info");
    const savedStudents = localStorage.getItem("smk_muh_students");
    const savedMapel = localStorage.getItem("smk_muh_mapel_list");
    const savedEkskul = localStorage.getItem("smk_muh_ekskul_list");

    if (savedSchool) {
      try {
        schoolInfo = JSON.parse(savedSchool);
      } catch (e) {
        schoolInfo = JSON.parse(JSON.stringify(defaultSchoolInfo));
      }
    } else {
      schoolInfo = JSON.parse(JSON.stringify(defaultSchoolInfo));
    }
    if (!schoolInfo || !schoolInfo.namaSekolah) {
      schoolInfo = JSON.parse(JSON.stringify(defaultSchoolInfo));
    }
    if (!schoolInfo.logoSekolah) {
      schoolInfo.logoSekolah = defaultSchoolInfo.logoSekolah || "logo-smk.png";
    }

    // Load Konfigurasi Teks & Logo Cover (Logo Tut Wuri di atas, Logo SMK di bawah)
    const savedCover = localStorage.getItem("smk_muh_cover_config");
    if (savedCover) {
      try {
        coverConfig = Object.assign({}, defaultCoverConfig, JSON.parse(savedCover));
      } catch (e) {
        coverConfig = JSON.parse(JSON.stringify(defaultCoverConfig));
      }
    } else {
      coverConfig = JSON.parse(JSON.stringify(defaultCoverConfig));
    }
    if (!coverConfig.logoTutWuri) {
      coverConfig.logoTutWuri = (typeof defaultCoverConfig !== 'undefined' && defaultCoverConfig.logoTutWuri) ? defaultCoverConfig.logoTutWuri : "logo-tutwuri.svg";
    }

        // 1. Load Konfigurasi 6 Kelas Resmi SMK Muhammadiyah Denpasar
    const savedClasses = localStorage.getItem("smk_muh_classes");
    if (savedClasses) {
      try {
        classList = JSON.parse(savedClasses);
      } catch (e) {
        classList = JSON.parse(JSON.stringify(defaultClasses));
      }
    } else {
      classList = JSON.parse(JSON.stringify(defaultClasses));
    }
    if (!Array.isArray(classList) || classList.length === 0) {
      classList = JSON.parse(JSON.stringify(defaultClasses));
    }

    // Sanitasi data classList agar tidak ada dummy "-"
    classList.forEach(c => {
      if (c.waliKelas === "-") c.waliKelas = "";
      if (c.nipWali === "-") c.nipWali = "";
    });

    // Sanitasi schoolInfo.namaWali jika masih tersisa dummy "Ronny Irvano, S.Kom"
    if (schoolInfo.namaWali === "Ronny Irvano, S.Kom") {
      schoolInfo.namaWali = "";
      schoolInfo.nbmWali = "";
    }

    // 2. Tentukan Kelas yang Sedang Aktif
    const savedActive = localStorage.getItem("smk_muh_active_class");
    if (savedActive && classList.some(c => c.id === savedActive)) {
      activeClassId = savedActive;
    } else {
      activeClassId = "XI_A"; // Default aktif di Kelas XI A
    }

    const curClass = classList.find(c => c.id === activeClassId) || classList[0];
    if (curClass) {
      schoolInfo.kelas = curClass.nama.replace("Kelas ", "").trim();
      schoolInfo.fase = curClass.fase || (curClass.tingkat === "X" ? "E" : "F");
      schoolInfo.namaWali = (curClass.waliKelas && curClass.waliKelas !== "-") ? curClass.waliKelas : "";
      schoolInfo.nbmWali = (curClass.nipWali && curClass.nipWali !== "-") ? curClass.nipWali : "";
    }

    // 3. Load Data Siswa untuk Kelas Aktif (Tanpa Validasi Reset Dummy!)
    const savedClassStudents = localStorage.getItem("smk_muh_students_" + activeClassId);
    if (savedClassStudents !== null) {
      try {
        students = JSON.parse(savedClassStudents);
        if (!Array.isArray(students)) students = [];
      } catch (e) {
        students = [];
      }
    } else if (savedStudents && activeClassId === "XI_A") {
      try {
        const legacy = JSON.parse(savedStudents);
        if (Array.isArray(legacy) && !legacy.some(s => s && s.nama === "Adam Putra Setiawan")) {
          students = legacy;
        } else {
          students = [];
        }
      } catch (e) {
        students = [];
      }
    } else {
      students = [];
    }

    loadRoleAccessState();
    mapelList = getMapelListForClass(activeClassId);

    if (savedEkskul) {
      try {
        ekskulList = JSON.parse(savedEkskul);
      } catch (e) {
        ekskulList = JSON.parse(JSON.stringify(defaultEkskulList));
      }
    } else {
      ekskulList = JSON.parse(JSON.stringify(defaultEkskulList));
    }
    if (!ekskulList || !Array.isArray(ekskulList) || ekskulList.length === 0) {
      ekskulList = JSON.parse(JSON.stringify(defaultEkskulList));
    }

    // Sanitasi data seluruh siswa agar terbebas dari undefined property
    students.forEach((s, idx) => {
      const def = defaultStudents[idx] || {};
      if (!s.nama || typeof s.nama !== "string" || s.nama.trim() === "") s.nama = def.nama || `Siswa ${idx + 1}`;
      if (!s.nis) s.nis = def.nis || `${474 + idx}`;
      if (!s.nisn) s.nisn = def.nisn || "-";
      if (!s.jk) s.jk = def.jk || "L";
      if (!s.jurusan) s.jurusan = def.jurusan || "Desain Komunikasi Visual (DKV)";
      if (!s.nilai || typeof s.nilai !== "object") s.nilai = JSON.parse(JSON.stringify(def.nilai || {}));
      if (!s.capaian || typeof s.capaian !== "object") s.capaian = JSON.parse(JSON.stringify(def.capaian || {}));
      if (!s.absensi || typeof s.absensi !== "object") s.absensi = { sakit: 0, izin: 0, alpa: 0 };
      if (!Array.isArray(s.ekskul)) s.ekskul = [];
      while (s.ekskul.length < 4) {
        const eIdx = s.ekskul.length;
        const defaultEkstra = ekskulList[eIdx] || { nama: "", defaultKeterangan: "-" };
        s.ekskul.push({
          nama: defaultEkstra.nama || "",
          predikat: "-",
          keterangan: defaultEkstra.defaultKeterangan || "-"
        });
      }
    });

    const savedP5 = localStorage.getItem("smk_muh_p5_projects");
    if (savedP5) {
      try {
        p5Projects = JSON.parse(savedP5);
      } catch (e) {
        p5Projects = typeof defaultP5Projects !== 'undefined' ? JSON.parse(JSON.stringify(defaultP5Projects)) : [];
      }
    } else {
      p5Projects = typeof defaultP5Projects !== 'undefined' ? JSON.parse(JSON.stringify(defaultP5Projects)) : [];
    }
    if (!p5Projects || !Array.isArray(p5Projects) || p5Projects.length === 0) {
      p5Projects = typeof defaultP5Projects !== 'undefined' ? JSON.parse(JSON.stringify(defaultP5Projects)) : [];
    }
  } catch (err) {
    console.error("Gagal memuat data dari LocalStorage:", err);
    schoolInfo = JSON.parse(JSON.stringify(defaultSchoolInfo));
    students = JSON.parse(JSON.stringify(defaultStudents));
    mapelList = getDefaultMapelForTingkat(getTingkatForClass(activeClassId));
    ekskulList = JSON.parse(JSON.stringify(defaultEkskulList));
    p5Projects = typeof defaultP5Projects !== 'undefined' ? JSON.parse(JSON.stringify(defaultP5Projects)) : [];
  }

  syncEkskulFromKesiswaan(false);
  calculateAllStats();
}

// ==========================================
// SINKRONISASI OTOMATIS EKSTRAKURIKULER & ABSENSI DARI SIM KESISWAAN
// ==========================================
function getKesiswaanTingkat(kelasStr) {
  const k = String(kelasStr || '').toUpperCase().trim();
  if (/^XII\b|^XII[A-Z0-9]|^12\b/.test(k)) return 'XII';
  if (/^XI\b|^XI[A-Z0-9]|^11\b/.test(k)) return 'XI';
  if (/^X\b|^X[A-Z0-9]|^10\b/.test(k)) return 'X';
  return '';
}

function syncEkskulFromKesiswaan(forceOverwrite = false) {
  try {
    const rawMaster = localStorage.getItem('kesiswaan_ekskul_list');
    if (!rawMaster) return 0;
    const masterList = JSON.parse(rawMaster);
    if (!Array.isArray(masterList) || masterList.length === 0) return 0;

    let pilihanList = [];
    try {
      const rawPil = localStorage.getItem('kesiswaan_ekskul_pilihan');
      const parsedPil = rawPil ? JSON.parse(rawPil) : [];
      pilihanList = Array.isArray(parsedPil) ? parsedPil : [];
    } catch (_) {}

    let absensiMap = {};
    try {
      const rawAbs = localStorage.getItem('kesiswaan_ekskul_absensi_v1');
      const parsedAbs = rawAbs ? JSON.parse(rawAbs) : {};
      if (parsedAbs && typeof parsedAbs === 'object') absensiMap = parsedAbs;
    } catch (_) {}

    const curClassObj = (classList && classList.find(c => c.id === activeClassId)) || {};
    const curTingkat = getKesiswaanTingkat(curClassObj.tingkat || curClassObj.nama || schoolInfo.kelas || '');
    let syncedCount = 0;

    (students || []).forEach(s => {
      if (!s) return;
      const nisStr = String(s.nis || '').trim();
      const namaLow = String(s.nama || '').trim().toLowerCase();
      const matchedEkskuls = [];

      // 1. Ekstrakurikuler WAJIB sesuai tingkat kelas (default hanya X & XI; XII tidak wajib)
      masterList.forEach(e => {
        if (!e || !e.nama) return;
        const isWajib = String(e.sifat || '').toUpperCase() === 'WAJIB';
        if (isWajib) {
          const wTingkat = (Array.isArray(e.wajibTingkat) && e.wajibTingkat.length > 0) ? e.wajibTingkat : ['X', 'XI'];
          if (!curTingkat || wTingkat.includes(curTingkat)) {
            matchedEkskuls.push(e.nama);
          }
        }
      });

      // 2. Ekstrakurikuler PILIHAN yang diikuti siswa
      pilihanList.forEach(p => {
        if (!p || !p.ekskul) return;
        const matchNis = nisStr && String(p.nis || '').trim() === nisStr;
        const matchNama = namaLow && String(p.nama || '').trim().toLowerCase() === namaLow;
        if ((matchNis || matchNama) && !matchedEkskuls.some(x => x.toLowerCase() === String(p.ekskul).toLowerCase())) {
          matchedEkskuls.push(p.ekskul);
        }
      });

      // Jangan timpa manual kecuali forceOverwrite atau belum pernah diisi predikat/masih default
      const hasManualPred = Array.isArray(s.ekskul) && s.ekskul.some(item => item && item.predikat && item.predikat !== '-' && !item.fromKesiswaan);
      if (hasManualPred && !forceOverwrite) return;

      const built = matchedEkskuls.slice(0, 4).map(ekNama => {
        const sessions = Array.isArray(absensiMap[ekNama]) ? absensiMap[ekNama] : [];
        let pred = 'B';
        let ket = `Mengikuti kegiatan ${ekNama} dengan baik.`;
        if (sessions.length > 0) {
          const hadir = sessions.filter(sess => sess.records && sess.records[nisStr] === 'H').length;
          const pct = Math.round((hadir / sessions.length) * 100);
          if (pct >= 85) {
            pred = 'A';
            ket = `Sangat aktif mengikuti kegiatan ${ekNama} (Kehadiran ${pct}%).`;
          } else if (pct >= 70) {
            pred = 'B';
            ket = `Aktif mengikuti kegiatan ${ekNama} (Kehadiran ${pct}%).`;
          } else {
            pred = 'C';
            ket = `Cukup aktif mengikuti kegiatan ${ekNama} (Kehadiran ${pct}%). Perlu peningkatan kehadiran.`;
          }
        }
        return { nama: ekNama, predikat: pred, keterangan: ket, fromKesiswaan: true };
      });

      while (built.length < 4) {
        built.push({ nama: '', predikat: '-', keterangan: '-', fromKesiswaan: true });
      }
      s.ekskul = built;
      syncedCount++;
    });

    if (forceOverwrite) {
      persistData();
      if (typeof renderKarakterSheet === 'function') renderKarakterSheet();
      if (typeof renderLegerTable === 'function') renderLegerTable();
      if (typeof showToast === 'function') showToast(`Ekstrakurikuler ${syncedCount} siswa berhasil disinkronkan dari Kesiswaan!`);
    }
    return syncedCount;
  } catch (err) {
    console.warn('Gagal sinkron ekskul dari Kesiswaan:', err);
    return 0;
  }
}

// Simpan Data ke LocalStorage
function persistData() {
  try {
    calculateAllStats();
    localStorage.setItem("smk_muh_school_info", JSON.stringify(schoolInfo));
    localStorage.setItem("smk_muh_classes", JSON.stringify(classList));
    localStorage.setItem("smk_muh_active_class", activeClassId);
    localStorage.setItem("smk_muh_students_" + activeClassId, JSON.stringify(students));
    localStorage.setItem("smk_muh_students", JSON.stringify(students));
    saveMapelListForClass(activeClassId, mapelList);
    localStorage.setItem("smk_muh_ekskul_list", JSON.stringify(ekskulList));
    if (p5Projects && p5Projects.length > 0) {
      localStorage.setItem("smk_muh_p5_projects", JSON.stringify(p5Projects));
    }
    if (coverConfig) {
      localStorage.setItem("smk_muh_cover_config", JSON.stringify(coverConfig));
    }
    if (isCloudConnected && typeof syncClassDataToCloud === "function") {
      syncClassDataToCloud(activeClassId);
    }
    showToast("Data berhasil disimpan!");
  } catch (err) {
    console.error("Gagal menyimpan data:", err);
    showToast("Gagal menyimpan data ke penyimpanan lokal.", "danger");
  }
}

function getStudentRanking(s) {
  if (s && s.useManualRanking && s.rankingManual) {
    return s.rankingManual;
  }
  return (s && s.rankingAuto) ? s.rankingAuto : 1;
}

// Kalkulasi Total, Rata-rata, dan Ranking Siswa Secara Dinamis Real-Time
function calculateAllStats() {
  students.forEach(s => {
    let total = 0;
    let count = 0;
    mapelList.forEach(m => {
      const val = parseFloat(s.nilai?.[m.id]);
      if (!isNaN(val)) {
        total += val;
        count++;
      }
    });
    s.totalNilai = Math.round(total);
    s.rataRata = count > 0 ? parseFloat((total / count).toFixed(2)) : 0;
  });

  // Urutkan untuk ranking otomatis berdasarkan rata-rata & total nilai
  const sorted = [...students].sort((a, b) => {
    if (b.rataRata !== a.rataRata) return b.rataRata - a.rataRata;
    return b.totalNilai - a.totalNilai;
  });

  sorted.forEach((s, idx) => {
    const found = students.find(item => item.nis === s.nis);
    if (found) {
      if (idx > 0 && sorted[idx].rataRata === sorted[idx - 1].rataRata && sorted[idx].totalNilai === sorted[idx - 1].totalNilai) {
        found.rankingAuto = sorted[idx - 1].rankingAuto;
      } else {
        found.rankingAuto = idx + 1;
      }
    }
  });
}

// Setup Event Listeners
function setupEventListeners() {
  try { setupMapelDropZone(); } catch (e) { console.warn("setupMapelDropZone error:", e); }
  try { setupSiswaDropZone(); } catch (e) { console.warn("setupSiswaDropZone error:", e); }

  // Tab Switcher
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tabId = btn.getAttribute("data-tab");
      switchTab(tabId);
    });
  });

  // Student Selector
  const studentSelect = document.getElementById("studentSelect");
  if (studentSelect) {
    studentSelect.addEventListener("change", (e) => {
      activeStudentIndex = parseInt(e.target.value);
      renderCoverSheet();
      renderRaporSheet();
      renderKarakterSheet();
      renderP5Sheet();
    });
  }

  // Search Data Induk
  const searchInput = document.getElementById("searchInduk");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentSearchTerm = e.target.value.toLowerCase();
      renderIndukSheet();
    });
  }

  // Import JSON File Listener
  const importFileInput = document.getElementById("importFileInput");
  if (importFileInput) {
    importFileInput.addEventListener("change", handleImportJSON);
  }
}

// Switch Tab
function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".sheet-pane").forEach(p => p.classList.remove("active"));

  const targetBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  const targetPane = document.getElementById(tabId);

  if (targetBtn) targetBtn.classList.add("active");
  if (targetPane) targetPane.classList.add("active");
}


// --- Multi-Class & Helper Functions (SMK Muhammadiyah Denpasar) ---

function getDefaultKenaikanText(tingkat) {
  if (tingkat === "XII") return "Lulus dari Satuan Pendidikan SMK";
  if (tingkat === "XI") return "Naik Ke kelas XII";
  return "Naik Ke kelas XI";
}

function getEmptyStateCardHTML(title, desc) {
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };
  const safeTitle = title || `Belum Ada Siswa di ${curClass.nama}`;
  const safeDesc = desc || `Database kelas ini masih bersih kosong (0 siswa). Silakan import data siswa menggunakan template Excel atau tambahkan siswa baru secara manual.`;
  return `
    <div class="empty-state-card" style="text-align: center; padding: 48px 24px; background: #ffffff; border-radius: 12px; border: 2px dashed #cbd5e1; max-width: 620px; margin: 32px auto; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="font-size: 3rem; margin-bottom: 12px; color: #1e3a8a;">${ICONS.book}</div>
      <h3 style="color: #1e3a8a; font-size: 1.25rem; font-weight: 800; margin-bottom: 8px;">${safeTitle}</h3>
      <p style="color: #64748b; font-size: 0.92rem; line-height: 1.6; margin-bottom: 24px;">
        ${safeDesc}
      </p>
      <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
        <button class="btn btn-primary" onclick="openImportSiswaModal()">
          ${ICONS.upload} Import Siswa Massal (Excel)
        </button>
        <button class="btn btn-outline" onclick="openEditStudentModal()">
          ${ICONS.plus} Tambah Siswa Manual
        </button>
        <button class="btn btn-outline" onclick="downloadTemplateSiswaExcel()">
          ${ICONS.excel} Unduh Template Excel
        </button>
      </div>
    </div>
  `;
}

function renderClassDropdown() {
  const classSelect = document.getElementById("classSelect");
  if (!classSelect) return;

  classSelect.innerHTML = "";
  if (!Array.isArray(classList) || classList.length === 0) {
    classList = JSON.parse(JSON.stringify(defaultClasses));
  }

  classList.forEach(c => {
    let count = 0;
    if (c.id === activeClassId) {
      count = (students && Array.isArray(students)) ? students.length : 0;
    } else {
      const raw = localStorage.getItem("smk_muh_students_" + c.id);
      if (raw) {
        try {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) count = arr.length;
        } catch (e) { count = 0; }
      }
    }

    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.nama} (${count} Siswa)`;
    if (c.id === activeClassId) opt.selected = true;
    classSelect.appendChild(opt);
  });
}

function switchClass(newClassId) {
  if (!newClassId || newClassId === activeClassId) return;

  // 1. Simpan data siswa kelas saat ini sebelum berpindah
  try {
    localStorage.setItem("smk_muh_students_" + activeClassId, JSON.stringify(students));
  } catch (e) {
    console.error("Gagal menyimpan data siswa kelas lama:", e);
  }

  // 2. Ubah activeClassId
  activeClassId = newClassId;
  localStorage.setItem("smk_muh_active_class", activeClassId);

  // 3. Update schoolInfo dengan data kelas baru
  const curClass = classList.find(c => c.id === activeClassId) || classList[0];
  if (curClass) {
    schoolInfo.kelas = curClass.nama.replace("Kelas ", "").trim();
    schoolInfo.fase = curClass.fase || (curClass.tingkat === "X" ? "E" : "F");
    schoolInfo.namaWali = (curClass.waliKelas && curClass.waliKelas !== "-") ? curClass.waliKelas : "";
    schoolInfo.nbmWali = (curClass.nipWali && curClass.nipWali !== "-") ? curClass.nipWali : "";
    localStorage.setItem("smk_muh_school_info", JSON.stringify(schoolInfo));
  }

  // 4. Muat data siswa untuk kelas baru
  const rawSaved = localStorage.getItem("smk_muh_students_" + activeClassId);
  if (rawSaved !== null) {
    try {
      students = JSON.parse(rawSaved);
      if (!Array.isArray(students)) students = [];
    } catch (e) {
      students = [];
    }
  } else {
    students = [];
  }

  activeStudentIndex = 0;
  calculateAllStats();
  renderAll();
  showToast(`Beralih ke ${curClass ? curClass.nama : activeClassId} (${students.length} Siswa)`);
}

function openManageClassesModal() {
  const modal = document.getElementById("manageClassesModal");
  if (!modal) return;
  renderManageClassesModalBody();
  modal.classList.add("active");
}

function closeManageClassesModal() {
  const modal = document.getElementById("manageClassesModal");
  if (modal) modal.classList.remove("active");
}

function renderManageClassesModalBody() {
  const container = document.getElementById("manageClassesModalBody");
  if (!container) return;

  let rows = "";
  classList.forEach((c, idx) => {
    let count = 0;
    if (c.id === activeClassId) {
      count = (students && Array.isArray(students)) ? students.length : 0;
    } else {
      const raw = localStorage.getItem("smk_muh_students_" + c.id);
      if (raw) {
        try {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) count = arr.length;
        } catch (e) { count = 0; }
      }
    }

    const isActive = (c.id === activeClassId);
    const badgeActive = isActive 
      ? '<span style="background: #0284c7; color: #fff; padding: 3px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 700;">KELAS AKTIF</span>' 
      : `<button type="button" class="btn btn-outline btn-sm" onclick="switchClassFromModal('${c.id}')" style="font-size: 0.75rem; padding: 2px 8px;">Pilih Kelas</button>`;

    rows += `
      <tr style="${isActive ? 'background: #eff6ff; font-weight: 600;' : ''}">
        <td class="text-center" style="font-size: 0.82rem; color: #64748b;">${idx + 1}</td>
        <td>
          <input type="text" class="input-text" id="class_nama_${idx}" value="${c.nama}" style="font-weight: 700; min-width: 120px;" placeholder="Nama Kelas">
        </td>
        <td>
          <select class="select-custom" id="class_tingkat_${idx}" onchange="autoUpdateFase(${idx})" style="padding: 4px 6px; font-size: 0.82rem;">
            <option value="X" ${c.tingkat === 'X' ? 'selected' : ''}>X</option>
            <option value="XI" ${c.tingkat === 'XI' ? 'selected' : ''}>XI</option>
            <option value="XII" ${c.tingkat === 'XII' ? 'selected' : ''}>XII</option>
          </select>
        </td>
        <td>
          <select class="select-custom" id="class_fase_${idx}" style="padding: 4px 6px; font-size: 0.82rem;">
            <option value="E" ${c.fase === 'E' ? 'selected' : ''}>E</option>
            <option value="F" ${c.fase === 'F' ? 'selected' : ''}>F</option>
          </select>
        </td>
        <td>
          <input type="text" class="input-text" id="class_jurusan_${idx}" value="${c.jurusan || 'Desain Komunikasi Visual (DKV)'}" style="font-size: 0.82rem; min-width: 160px;" placeholder="Jurusan / Program Keahlian">
        </td>
        <td>
          <input type="text" class="input-text" id="class_wali_${idx}" value="${c.waliKelas && c.waliKelas !== '-' ? c.waliKelas : ''}" style="font-size: 0.82rem; min-width: 140px;" placeholder="Nama Wali Kelas">
        </td>
        <td>
          <input type="text" class="input-text" id="class_nip_${idx}" value="${c.nipWali && c.nipWali !== '-' ? c.nipWali : ''}" style="font-size: 0.82rem; min-width: 90px;" placeholder="NBM / NIP">
        </td>
        <td class="text-center">
          <span style="display: inline-block; padding: 3px 8px; border-radius: 10px; font-size: 0.8rem; font-weight: 700; ${count > 0 ? 'background: #dcfce7; color: #15803d;' : 'background: #f1f5f9; color: #94a3b8;'}">
            ${count} Siswa
          </span>
        </td>
        <td class="text-center">
          <div style="display: flex; gap: 4px; justify-content: center; align-items: center;">
            ${badgeActive}
            <button type="button" class="btn btn-outline btn-sm" onclick="clearClassStudentsById('${c.id}', '${c.nama}')" title="Kosongkan data siswa kelas ini saja" style="color: #b91c1c; border-color: #fecaca; padding: 2px 6px; font-size: 0.75rem;">
              Kosongkan
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  container.innerHTML = `
    <div style="margin-bottom: 12px; font-size: 0.88rem; color: #475569; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
      <div>
        Anda dapat mengubah nama kelas, tingkat (X/XI/XII), wali kelas, serta berpindah atau mengosongkan data siswa per kelas.
      </div>
      <button type="button" class="btn btn-outline btn-sm" onclick="addNewClassToConfig()" style="color: #0284c7; border-color: #38bdf8;">
        + Tambah Kelas Baru
      </button>
    </div>
    <div style="overflow-x: auto; border: 1px solid #e2e8f0; border-radius: 8px;">
      <table class="custom-table" style="margin-bottom: 0; min-width: 850px; font-size: 0.85rem;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="width: 35px;" class="text-center">No</th>
            <th style="width: 140px;">Nama Kelas</th>
            <th style="width: 65px;" class="text-center">Tingkat</th>
            <th style="width: 65px;" class="text-center">Fase</th>
            <th>Program Keahlian (Jurusan)</th>
            <th style="width: 160px;">Wali Kelas</th>
            <th style="width: 110px;">NBM/NIP</th>
            <th style="width: 80px;" class="text-center">Jumlah Siswa</th>
            <th style="width: 130px;" class="text-center">Aksi / Status</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

function autoUpdateFase(idx) {
  const tingSelect = document.getElementById("class_tingkat_" + idx);
  const faseSelect = document.getElementById("class_fase_" + idx);
  if (tingSelect && faseSelect) {
    if (tingSelect.value === "X") {
      faseSelect.value = "E";
    } else {
      faseSelect.value = "F";
    }
  }
}

function switchClassFromModal(classId) {
  closeManageClassesModal();
  switchClass(classId);
}

function clearClassStudentsById(classId, className) {
  showCustomConfirm(
    "Kosongkan Data Siswa Kelas",
    `Apakah Anda yakin ingin MENGOSONGKAN seluruh data siswa pada "${className}"?\n\nSetelah dikosongkan, kelas ini akan memiliki 0 siswa.`,
    () => {
      localStorage.setItem("smk_muh_students_" + classId, JSON.stringify([]));
      if (classId === activeClassId) {
        students = [];
        activeStudentIndex = 0;
        calculateAllStats();
        persistData();
        renderAll();
      }
      renderManageClassesModalBody();
      renderClassDropdown();
      showToast(`Data siswa pada ${className} berhasil dikosongkan (0 siswa).`);
    },
    "Kosongkan Siswa",
    "danger"
  );
}

function addNewClassToConfig() {
  const newNum = classList.length + 1;
  const newId = "KELAS_" + Date.now();
  classList.push({
    id: newId,
    nama: "Kelas Baru " + newNum,
    tingkat: "X",
    fase: "E",
    jurusan: "Desain Komunikasi Visual (DKV)",
    waliKelas: "-",
    nipWali: "-"
  });
  renderManageClassesModalBody();
  showToast("Baris kelas baru ditambahkan. Klik 'Simpan Pengaturan Kelas' untuk menyimpan.");
}

function saveClassesModalForm() {
  classList.forEach((c, idx) => {
    const namaIn = document.getElementById("class_nama_" + idx);
    const tingIn = document.getElementById("class_tingkat_" + idx);
    const faseIn = document.getElementById("class_fase_" + idx);
    const jurIn = document.getElementById("class_jurusan_" + idx);
    const waliIn = document.getElementById("class_wali_" + idx);
    const nipIn = document.getElementById("class_nip_" + idx);

    if (namaIn) c.nama = namaIn.value.trim() || c.nama;
    if (tingIn) c.tingkat = tingIn.value;
    if (faseIn) c.fase = faseIn.value;
    if (jurIn) c.jurusan = jurIn.value.trim() || c.jurusan;
    if (waliIn) c.waliKelas = waliIn.value.trim();
    if (nipIn) c.nipWali = nipIn.value.trim();
  });

  localStorage.setItem("smk_muh_classes", JSON.stringify(classList));

  // Sinkronkan info kelas aktif
  const curClass = classList.find(c => c.id === activeClassId) || classList[0];
  if (curClass) {
    schoolInfo.kelas = curClass.nama.replace("Kelas ", "").trim();
    schoolInfo.fase = curClass.fase || (curClass.tingkat === "X" ? "E" : "F");
    schoolInfo.namaWali = (curClass.waliKelas && curClass.waliKelas !== "-") ? curClass.waliKelas : "";
    schoolInfo.nbmWali = (curClass.nipWali && curClass.nipWali !== "-") ? curClass.nipWali : "";
    localStorage.setItem("smk_muh_school_info", JSON.stringify(schoolInfo));
  }

  renderClassDropdown();
  renderHeader();
  renderCoverSheet();
  renderIndukSheet();
  renderPengaturanSheet();
  closeManageClassesModal();
  showToast("Pengaturan kelas berhasil disimpan!");
}

function confirmClearCurrentClassStudents() {
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };
  showCustomConfirm(
    "Kosongkan Siswa Kelas Ini",
    `Apakah Anda yakin ingin MENGOSONGKAN SELURUH SISWA di ${curClass.nama}?\n\nJumlah siswa saat ini: ${students.length} siswa.\nSetelah ini kelas akan menjadi bersih kosong (0 siswa) dan Anda dapat mengimpor data baru.`,
    () => {
      students = [];
      activeStudentIndex = 0;
      calculateAllStats();
      persistData();
      renderAll();
      showToast(`Seluruh siswa di ${curClass.nama} telah dikosongkan (0 siswa).`);
    },
    "Ya, Kosongkan Siswa",
    "danger"
  );
}

function confirmResetAllClassesToEmpty() {
  if (!requireAdminRole("Kosongkan Semua 6 Kelas")) return;
  showCustomConfirm(
    "KOSONGKAN SELURUH 6 KELAS",
    "PERINGATAN: Anda akan MENGOSONGKAN SELURUH SISWA di SEMUA KELAS (X A, X B, XI A, XI B, XII A, XII B)!\n\nSetelah ini, semua kelas akan dimulai dari kondisi BERSIH KOSONG (0 SISWA) tanpa data lama.\n\nApakah Anda benar-benar yakin ingin melanjutkan?",
    () => {
      classList.forEach(c => {
        localStorage.setItem("smk_muh_students_" + c.id, JSON.stringify([]));
      });
      students = [];
      activeStudentIndex = 0;
      calculateAllStats();
      persistData();
      renderAll();
      renderManageClassesModalBody();
      showToast("Seluruh database siswa di 6 kelas telah BERSIH KOSONG (0 siswa)!");
    },
    "Ya, Bersihkan Seluruh Kelas",
    "danger"
  );
}

// Render Semua Komponen
function renderAll() {
  try { renderClassDropdown(); } catch (e) { console.error("Error in renderClassDropdown:", e); }
  try { renderHeader(); } catch (e) { console.error("Error in renderHeader:", e); }
  try { renderStudentDropdown(); } catch (e) { console.error("Error in renderStudentDropdown:", e); }
  try { renderCoverSheet(); } catch (e) { console.error("Error in renderCoverSheet:", e); }
  try { renderIndukSheet(); } catch (e) { console.error("Error in renderIndukSheet:", e); }
  try { renderLegerSheet(); } catch (e) { console.error("Error in renderLegerSheet:", e); }
  try { renderRaporSheet(); } catch (e) { console.error("Error in renderRaporSheet:", e); }
  try { renderKarakterSheet(); } catch (e) { console.error("Error in renderKarakterSheet:", e); }
  try { renderP5Sheet(); } catch (e) { console.error("Error in renderP5Sheet:", e); }
  try { renderPengaturanSheet(); } catch (e) { console.error("Error in renderPengaturanSheet:", e); }
}

// Header & Quick Stats
function renderHeader() {
  const schoolNameElem = document.getElementById("headerSchoolName");
  const schoolSubElem = document.getElementById("headerSchoolSub");
  const headerLogoImg = document.getElementById("headerLogoImg");
  const headerLogoSekunderImg = document.getElementById("headerLogoSekunderImg");

  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A", fase: "F" };

  if (schoolNameElem) schoolNameElem.textContent = schoolInfo.namaSekolah || "SMK Muhammadiyah Denpasar";
  if (schoolSubElem) {
    schoolSubElem.innerHTML = `E-Rapor Kurikulum Merdeka Fase ${schoolInfo.fase || curClass.fase || 'F'} | ${curClass.nama} | <span class="badge-semester" onclick="openSemesterBackupModal()" title="Klik untuk mengubah semester atau mencadangkan data">${ICONS.calendar} Semester: ${schoolInfo.semester || '2 / Genap'} (T.P ${schoolInfo.tahunPelajaran || '2025/2026'})</span>`;
  }
  if (headerLogoImg) headerLogoImg.src = schoolInfo.logoSekolah || "logo-smk.png";
  if (headerLogoSekunderImg) headerLogoSekunderImg.src = schoolInfo.logoSekunder || (typeof defaultSchoolInfo !== 'undefined' ? defaultSchoolInfo.logoSekunder : 'logo-dikdasmen.svg');

  // Quick Stats
  const statTotal = document.getElementById("statTotalSiswa");
  const statRata = document.getElementById("statRataKelas");
  const statTertinggi = document.getElementById("statTertinggi");
  const statWali = document.getElementById("statWaliKelas");

  const studentCount = (students && Array.isArray(students)) ? students.length : 0;
  if (statTotal) statTotal.textContent = studentCount;
  
  if (students && students.length > 0) {
    const totalSemua = students.reduce((acc, curr) => acc + (parseFloat(curr.rataRata) || 0), 0);
    const avgKelas = (totalSemua / students.length).toFixed(2);
    if (statRata) statRata.textContent = avgKelas;

    const validStudents = [...students].filter(s => s && s.nama && typeof s.nama === "string" && s.nama.trim().length > 0);
    if (validStudents.length > 0) {
      validStudents.sort((a, b) => (parseFloat(b.rataRata) || 0) - (parseFloat(a.rataRata) || 0));
      const highest = validStudents[0];
      const firstName = highest.nama.trim().split(/\s+/)[0] || highest.nama;
      if (statTertinggi) statTertinggi.textContent = `${firstName} (${highest.rataRata || 0})`;
    } else {
      if (statTertinggi) statTertinggi.textContent = "-";
    }
  } else {
    if (statRata) statRata.textContent = "-";
    if (statTertinggi) statTertinggi.textContent = "-";
  }

    updateRoleAccessUI();
  const curClassForWali = (classList && classList.find(c => c.id === activeClassId)) || {};
  const activeWaliName = (curClassForWali.waliKelas && curClassForWali.waliKelas !== "-") ? curClassForWali.waliKelas : (schoolInfo.namaWali || "-");
  if (statWali) statWali.textContent = (activeWaliName && activeWaliName !== "-") ? activeWaliName : "-";
}

// Dropdown Pemilihan Siswa
function renderStudentDropdown() {
  const studentSelect = document.getElementById("studentSelect");
  if (!studentSelect) return;

  studentSelect.innerHTML = "";
  if (!students || students.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "-- Belum Ada Siswa (0 Siswa) --";
    studentSelect.appendChild(opt);
    return;
  }

  students.forEach((s, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${idx + 1}. ${s.nama} (${s.nis})`;
    if (idx === activeStudentIndex) opt.selected = true;
    studentSelect.appendChild(opt);
  });
}

// Sheet 1: Cover Rapor (Dengan Logo Tut Wuri di Atas, Logo SMK di Bawahnya, & Teks Editable)
function renderCoverSheet() {
  const container = document.getElementById("coverSheetContent");
  if (!container) return;

  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A", fase: "F" };

  if (!students || students.length === 0) {
    container.innerHTML = getEmptyStateCardHTML(
      `Belum Ada Siswa di ${curClass.nama}`,
      `Lembar cover rapor memerlukan data siswa. Database kelas ini masih kosong (0 siswa). Silakan import data siswa dari Excel atau tambah siswa baru secara manual.`
    );
    return;
  }

  const student = students[activeStudentIndex] || students[0];
  if (!student) return;

  const tutWuriSrc = (coverConfig && coverConfig.logoTutWuri) ? coverConfig.logoTutWuri : (typeof defaultCoverConfig !== 'undefined' ? defaultCoverConfig.logoTutWuri : 'logo-tutwuri.svg');
  const smkLogoSrc = (schoolInfo && schoolInfo.logoSekolah) ? schoolInfo.logoSekolah : 'logo-smk.png';

  container.innerHTML = `
    <!-- Toolbar Kontrol Cover -->
    <div class="no-print" style="max-width: 820px; margin: 0 auto 14px auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px 14px; border-radius: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-weight: 700; color: #166534; font-size: 0.9rem;">Lembar Cover Rapor Siswa</span>
        <span style="font-size: 0.78rem; background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 12px; font-weight: 600;">✍️ Teks Dapat Diklik &amp; Diedit Langsung</span>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button type="button" class="btn btn-outline btn-sm" onclick="openEditCoverModal()" title="Buka formulir untuk mengubah semua teks sampul cover">
          ${ICONS.edit} Formulir Edit Teks Cover
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="resetCoverTextToDefault()" title="Kembalikan seluruh teks cover ke format bawaan sekolah">
          ${ICONS.reset} Reset Teks Cover
        </button>
        <button type="button" class="btn btn-primary btn-sm" onclick="printWithCustomPDFTitle('cover')">
          ${ICONS.print} Cetak Cover (A4)
        </button>
      </div>
    </div>

    <div class="paper-sheet cover-sheet">
      <div class="cover-corner tl"></div>
      <div class="cover-corner tr"></div>
      <div class="cover-corner bl"></div>
      <div class="cover-corner br"></div>

      <div class="cover-header">
        <!-- Logo Vertikal: Tut Wuri Handayani di Paling Atas, Logo SMK Dibawahnya -->
        <div class="cover-logos-vertical">
          <!-- 1. Logo Tut Wuri Handayani (Paling Atas) -->
          <div style="display: flex; flex-direction: column; align-items: center;">
            <img id="coverLogoTutWuriImg" src="${tutWuriSrc}" alt="Logo Tut Wuri Handayani" class="cover-logo-img" title="Logo Tut Wuri Handayani (Paling Atas - Klik untuk ganti file)" onclick="triggerLogoTutWuriUpload()">
            <div class="no-print" style="margin-top: 3px;">
              <span class="cover-change-logo-hint" onclick="triggerLogoTutWuriUpload()" title="Klik untuk mengunggah logo Tut Wuri Handayani baru">${ICONS.upload} Ganti Logo Tut Wuri</span>
            </div>
          </div>

          <!-- 2. Logo SMK Muhammadiyah Denpasar (Dibawahnya) -->
          <div style="display: flex; flex-direction: column; align-items: center;">
            <img id="coverLogoSmkImg" src="${smkLogoSrc}" alt="Logo SMK Muhammadiyah Denpasar" class="cover-logo-img" title="Logo SMK Muhammadiyah Denpasar (Dibawahnya - Klik untuk ganti file)" onclick="triggerLogoUpload()">
            <div class="no-print" style="margin-top: 3px;">
              <span class="cover-change-logo-hint" onclick="triggerLogoUpload()" title="Klik untuk mengunggah logo SMK baru">${ICONS.upload} Ganti Logo SMK</span>
            </div>
          </div>
        </div>

        <!-- Judul & Teks Sampul Cover (Dapat Diedit Langsung) -->
        <div class="cover-titles">
          <h2 class="cover-editable-text" contenteditable="true" data-field="instansi" onblur="saveCoverInlineText('instansi', this.innerText)" title="Klik untuk langsung mengedit teks">${coverConfig.instansi || 'KEMENTERIAN PENDIDIKAN, KEBUDAYAAN, RISET, DAN TEKNOLOGI'}</h2>
          <h2 class="cover-editable-text" contenteditable="true" data-field="subInstansi" onblur="saveCoverInlineText('subInstansi', this.innerText)" title="Klik untuk langsung mengedit teks">${coverConfig.subInstansi || 'MAJELIS PENDIDIKAN DASAR DAN MENENGAH PDM KOTA DENPASAR'}</h2>
          <h1 class="cover-editable-text" contenteditable="true" data-field="judul" onblur="saveCoverInlineText('judul', this.innerText)" title="Klik untuk langsung mengedit teks" style="margin: 8px 0;">${coverConfig.judul || 'RAPOR PESERTA DIDIK'}</h1>
          <h2 class="cover-editable-text" contenteditable="true" data-field="jenjang" onblur="saveCoverInlineText('jenjang', this.innerText)" title="Klik untuk langsung mengedit teks">${coverConfig.jenjang || 'SEKOLAH MENENGAH KEJURUAN (SMK)'}</h2>
          <div class="cover-subtitle cover-editable-text" contenteditable="true" data-field="namaSekolah" onblur="saveCoverInlineText('namaSekolah', this.innerText)" title="Klik untuk langsung mengedit teks">${(coverConfig.namaSekolah || schoolInfo.namaSekolah || 'SMK MUHAMMADIYAH DENPASAR').toUpperCase()}</div>
        </div>
      </div>

      <!-- Kotak Identitas Siswa Cover (Dapat Diedit Langsung) -->
      <div class="cover-student-box">
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelNama" onblur="saveCoverInlineText('labelNama', this.innerText)" title="Klik untuk edit label">${coverConfig.labelNama || 'Nama Peserta Didik'}</div>
          <div class="info-colon">:</div>
          <div class="info-val cover-editable-text" contenteditable="true" onblur="saveStudentNameInline('${student.nis}', this.innerText)" title="Klik untuk edit nama siswa" style="font-size: 1.15rem; color: #1e3a8a; font-weight: bold;">${student.nama}</div>
        </div>
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelNis" onblur="saveCoverInlineText('labelNis', this.innerText)" title="Klik untuk edit label">${coverConfig.labelNis || 'Nomor Induk Siswa (NIS)'}</div>
          <div class="info-colon">:</div>
          <div class="info-val">${student.nis}</div>
        </div>
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelNisn" onblur="saveCoverInlineText('labelNisn', this.innerText)" title="Klik untuk edit label">${coverConfig.labelNisn || 'NISN'}</div>
          <div class="info-colon">:</div>
          <div class="info-val">${student.nisn}</div>
        </div>
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelJurusan" onblur="saveCoverInlineText('labelJurusan', this.innerText)" title="Klik untuk edit label">${coverConfig.labelJurusan || 'Program Keahlian'}</div>
          <div class="info-colon">:</div>
          <div class="info-val cover-editable-text" contenteditable="true" onblur="saveStudentJurusanInline('${student.nis}', this.innerText)" title="Klik untuk edit jurusan" style="color: #0f172a; font-weight: 600;">${student.jurusan || 'Desain Komunikasi Visual (DKV)'}</div>
        </div>
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelKelas" onblur="saveCoverInlineText('labelKelas', this.innerText)" title="Klik untuk edit label">${coverConfig.labelKelas || 'Kelas / Fase'}</div>
          <div class="info-colon">:</div>
          <div class="info-val">${schoolInfo.kelas} / Fase ${schoolInfo.fase}</div>
        </div>
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelSemester" onblur="saveCoverInlineText('labelSemester', this.innerText)" title="Klik untuk edit label">${coverConfig.labelSemester || 'Semester'}</div>
          <div class="info-colon">:</div>
          <div class="info-val">${schoolInfo.semester}</div>
        </div>
        <div class="info-row">
          <div class="info-label cover-editable-text" contenteditable="true" data-field="labelTahun" onblur="saveCoverInlineText('labelTahun', this.innerText)" title="Klik untuk edit label">${coverConfig.labelTahun || 'Tahun Pelajaran'}</div>
          <div class="info-colon">:</div>
          <div class="info-val">${schoolInfo.tahunPelajaran}</div>
        </div>
      </div>

      <!-- Footer Sampul Cover (Dapat Diedit Langsung) -->
      <div class="cover-footer">
        <h3 class="cover-editable-text" contenteditable="true" data-field="footerSekolah" onblur="saveCoverInlineText('footerSekolah', this.innerText)" title="Klik untuk edit">${coverConfig.footerSekolah || schoolInfo.namaSekolah}</h3>
        <p class="cover-editable-text" contenteditable="true" data-field="footerNpsnAkred" onblur="saveCoverInlineText('footerNpsnAkred', this.innerText)" title="Klik untuk edit">${coverConfig.footerNpsnAkred || ('NPSN: ' + schoolInfo.npsn + ' | Akreditasi: ' + schoolInfo.akreditasi)}</p>
        <p class="cover-editable-text" contenteditable="true" data-field="footerAlamat" onblur="saveCoverInlineText('footerAlamat', this.innerText)" title="Klik untuk edit">${coverConfig.footerAlamat || (schoolInfo.alamat + ', ' + schoolInfo.kecamatan + ', ' + schoolInfo.kabupatenKota + ' - ' + schoolInfo.provinsi)}</p>
        <p class="cover-editable-text" contenteditable="true" data-field="footerKontak" onblur="saveCoverInlineText('footerKontak', this.innerText)" title="Klik untuk edit">${coverConfig.footerKontak || ('Telepon: ' + schoolInfo.teleponSekolah + ' | Email: ' + schoolInfo.email)}</p>
        <div class="year-badge cover-editable-text" contenteditable="true" data-field="footerTahunBadge" onblur="saveCoverInlineText('footerTahunBadge', this.innerText)" title="Klik untuk edit">${coverConfig.footerTahunBadge || ('TAHUN PELAJARAN ' + schoolInfo.tahunPelajaran)}</div>
      </div>
    </div>
  `;
}

// Handler Penyimpanan Teks Cover Secara Langsung (Inline ContentEditable)
function saveCoverInlineText(field, value) {
  if (!coverConfig) coverConfig = Object.assign({}, defaultCoverConfig);
  coverConfig[field] = value.trim();
  try {
    localStorage.setItem("smk_muh_cover_config", JSON.stringify(coverConfig));
  } catch(e) {}
  showToast("Teks cover diperbarui!", "success");
}

function saveStudentNameInline(nis, newName) {
  const st = students.find(s => s.nis === nis);
  if (st && newName.trim()) {
    st.nama = newName.trim();
    persistData();
    renderStudentDropdown();
    showToast("Nama siswa diperbarui!", "success");
  }
}

function saveStudentJurusanInline(nis, newJurusan) {
  const st = students.find(s => s.nis === nis);
  if (st && newJurusan.trim()) {
    st.jurusan = newJurusan.trim();
    persistData();
    showToast("Program keahlian siswa diperbarui!", "success");
  }
}

// Dialog Modal Form Edit Teks Cover
function openEditCoverModal() {
  const modalBody = document.getElementById("coverEditModalBody");
  if (!modalBody) return;

  if (!coverConfig) coverConfig = Object.assign({}, defaultCoverConfig);

  modalBody.innerHTML = `
    <p style="font-size: 0.85rem; color: #475569; margin-bottom: 14px; background: #f0fdf4; padding: 10px 14px; border-radius: 6px; border: 1px solid #bbf7d0;">
      ${ICONS.info} Anda dapat menyesuaikan teks instansi kementerian, judul rapor, nama sekolah, label biodata, serta alamat dan kontak pada halaman sampul cover.
    </p>

    <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; margin-bottom: 14px;">
      <h4 style="color: #1e3a8a; margin: 0 0 10px 0; font-size: 0.95rem; font-weight: 700;">1. Judul &amp; Instansi Sampul Depan</h4>
      <div class="form-group" style="margin-bottom: 10px;">
        <label style="font-size: 0.78rem; font-weight: 600;">Instansi / Kementerian Atas</label>
        <input type="text" id="edit_cover_instansi" class="form-control" value="${coverConfig.instansi || ''}">
      </div>
      <div class="form-group" style="margin-bottom: 10px;">
        <label style="font-size: 0.78rem; font-weight: 600;">Lembaga / Majelis Pendamping</label>
        <input type="text" id="edit_cover_subInstansi" class="form-control" value="${coverConfig.subInstansi || ''}">
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 220px;" class="form-group">
          <label style="font-size: 0.78rem; font-weight: 600;">Judul Rapor</label>
          <input type="text" id="edit_cover_judul" class="form-control" value="${coverConfig.judul || 'RAPOR PESERTA DIDIK'}">
        </div>
        <div style="flex: 1; min-width: 220px;" class="form-group">
          <label style="font-size: 0.78rem; font-weight: 600;">Jenjang Pendidikan</label>
          <input type="text" id="edit_cover_jenjang" class="form-control" value="${coverConfig.jenjang || 'SEKOLAH MENENGAH KEJURUAN (SMK)'}">
        </div>
      </div>
      <div class="form-group" style="margin-top: 10px; margin-bottom: 0;">
        <label style="font-size: 0.78rem; font-weight: 600;">Nama Sekolah Cover (Tengah)</label>
        <input type="text" id="edit_cover_namaSekolah" class="form-control" value="${coverConfig.namaSekolah || schoolInfo.namaSekolah || ''}">
      </div>
    </div>

    <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; margin-bottom: 14px;">
      <h4 style="color: #1e3a8a; margin: 0 0 10px 0; font-size: 0.95rem; font-weight: 700;">2. Label-Label Identitas Siswa</h4>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px;">
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label Nama Siswa</label>
          <input type="text" id="edit_cover_labelNama" class="form-control" value="${coverConfig.labelNama || 'Nama Peserta Didik'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label NIS</label>
          <input type="text" id="edit_cover_labelNis" class="form-control" value="${coverConfig.labelNis || 'Nomor Induk Siswa (NIS)'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label NISN</label>
          <input type="text" id="edit_cover_labelNisn" class="form-control" value="${coverConfig.labelNisn || 'NISN'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label Jurusan / Keahlian</label>
          <input type="text" id="edit_cover_labelJurusan" class="form-control" value="${coverConfig.labelJurusan || 'Program Keahlian'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label Kelas / Fase</label>
          <input type="text" id="edit_cover_labelKelas" class="form-control" value="${coverConfig.labelKelas || 'Kelas / Fase'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label Semester</label>
          <input type="text" id="edit_cover_labelSemester" class="form-control" value="${coverConfig.labelSemester || 'Semester'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600;">Label Tahun Pelajaran</label>
          <input type="text" id="edit_cover_labelTahun" class="form-control" value="${coverConfig.labelTahun || 'Tahun Pelajaran'}">
        </div>
      </div>
    </div>

    <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px;">
      <h4 style="color: #1e3a8a; margin: 0 0 10px 0; font-size: 0.95rem; font-weight: 700;">3. Bagian Bawah / Footer Sampul</h4>
      <div class="form-group" style="margin-bottom: 10px;">
        <label style="font-size: 0.78rem; font-weight: 600;">Nama Sekolah (Footer)</label>
        <input type="text" id="edit_cover_footerSekolah" class="form-control" value="${coverConfig.footerSekolah || ''}">
      </div>
      <div class="form-group" style="margin-bottom: 10px;">
        <label style="font-size: 0.78rem; font-weight: 600;">NPSN &amp; Akreditasi</label>
        <input type="text" id="edit_cover_footerNpsnAkred" class="form-control" value="${coverConfig.footerNpsnAkred || ''}">
      </div>
      <div class="form-group" style="margin-bottom: 10px;">
        <label style="font-size: 0.78rem; font-weight: 600;">Alamat Sekolah</label>
        <input type="text" id="edit_cover_footerAlamat" class="form-control" value="${coverConfig.footerAlamat || ''}">
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <div style="flex: 2; min-width: 220px;" class="form-group">
          <label style="font-size: 0.78rem; font-weight: 600;">Kontak Telepon &amp; Email</label>
          <input type="text" id="edit_cover_footerKontak" class="form-control" value="${coverConfig.footerKontak || ''}">
        </div>
        <div style="flex: 1; min-width: 180px;" class="form-group">
          <label style="font-size: 0.78rem; font-weight: 600;">Badge Tahun Pelajaran</label>
          <input type="text" id="edit_cover_footerTahunBadge" class="form-control" value="${coverConfig.footerTahunBadge || ''}">
        </div>
      </div>
    </div>
  `;

  document.getElementById("coverEditModal").classList.add("active");
}

function closeCoverEditModal() {
  document.getElementById("coverEditModal").classList.remove("active");
}

function saveCoverModalForm() {
  const fields = [
    'instansi', 'subInstansi', 'judul', 'jenjang', 'namaSekolah',
    'labelNama', 'labelNis', 'labelNisn', 'labelJurusan', 'labelKelas', 'labelSemester', 'labelTahun',
    'footerSekolah', 'footerNpsnAkred', 'footerAlamat', 'footerKontak', 'footerTahunBadge'
  ];

  fields.forEach(f => {
    const el = document.getElementById(`edit_cover_${f}`);
    if (el) coverConfig[f] = el.value.trim();
  });

  try {
    localStorage.setItem("smk_muh_cover_config", JSON.stringify(coverConfig));
  } catch(e) {}

  closeCoverEditModal();
  renderCoverSheet();
  showToast("Seluruh teks cover berhasil diperbarui!");
}

function resetCoverTextToDefault() {
  showCustomConfirm(
    "Reset Teks Cover",
    "Kembalikan seluruh susunan teks cover ke format bawaan resmi sekolah?",
    () => {
      coverConfig = JSON.parse(JSON.stringify(defaultCoverConfig));
      try {
        localStorage.setItem("smk_muh_cover_config", JSON.stringify(coverConfig));
      } catch(e) {}
      closeCoverEditModal();
      renderCoverSheet();
      showToast("Teks cover telah dikembalikan ke format standar.");
    },
    "Reset Cover",
    "danger"
  );
}

// Sheet 2: Data Induk Siswa
function renderIndukSheet() {
  const tbody = document.getElementById("indukTableBody");
  if (!tbody) return;

  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };
  const titleSpan = document.getElementById("bukuIndukTitleText");
  if (titleSpan) {
    titleSpan.textContent = `Buku Induk Siswa ${curClass.nama}`;
  }

  if (!students || students.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="12" class="text-center" style="padding: 40px 16px; background: #f8fafc;">
          <div style="font-size: 2.2rem; margin-bottom: 8px; color: #1e3a8a;">${ICONS.folder}</div>
          <div style="font-size: 1.05rem; font-weight: 700; color: #1e3a8a; margin-bottom: 6px;">
            Database ${curClass.nama} Bersih Kosong (0 Siswa)
          </div>
          <p style="font-size: 0.88rem; color: #64748b; max-width: 500px; margin: 0 auto 16px auto;">
            Kelas ini siap menerima data siswa baru. Anda dapat mengimpor seluruh siswa sekaligus dari file Excel atau menambahkan siswa satu per satu.
          </p>
          <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
            <button class="btn btn-primary btn-sm" onclick="openImportSiswaModal()">
              ${ICONS.upload} Import Siswa Massal (Excel)
            </button>
            <button class="btn btn-outline btn-sm" onclick="openEditStudentModal()">
              ${ICONS.plus} Tambah Siswa Manual
            </button>
            <button class="btn btn-outline btn-sm" onclick="downloadTemplateSiswaExcel()">
              ${ICONS.excel} Unduh Template Excel
            </button>
          </div>
        </td>
      </tr>
    `;
    const totalElem = document.getElementById("indukTotalCount");
    if (totalElem) totalElem.textContent = `0 Siswa (${curClass.nama})`;
    return;
  }

  const filtered = students.filter(s => {
    if (!currentSearchTerm) return true;
    return (
      s.nama.toLowerCase().includes(currentSearchTerm) ||
      s.nis.toLowerCase().includes(currentSearchTerm) ||
      s.nisn.toLowerCase().includes(currentSearchTerm) ||
      (s.alamat && s.alamat.toLowerCase().includes(currentSearchTerm))
    );
  });

  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" class="text-center" style="padding: 24px; color: #94a3b8;">Tidak ada data siswa yang cocok dengan pencarian.</td></tr>`;
    return;
  }

  filtered.forEach((s, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="text-center font-bold">${idx + 1}</td>
      <td><strong>${s.nama}</strong></td>
      <td class="text-center">${s.nis}</td>
      <td class="text-center">${s.nisn}</td>
      <td class="text-center">${s.jk === 'L' ? 'Laki-Laki' : 'Perempuan'}</td>
      <td>${s.ttl || '-'}</td>
      <td>${s.agama || 'Islam'}</td>
      <td>${s.jurusan || '-'}</td>
      <td>${s.alamat || '-'}</td>
      <td>${s.namaAyah || '-'} / ${s.namaIbu || '-'}</td>
      <td class="text-center">${s.telepon || '-'}</td>
      <td class="text-center">
        <div style="display: flex; gap: 4px; justify-content: center;">
          <button class="btn btn-outline btn-sm" onclick="openEditStudentModal('${String(s.nis).replace(/'/g, "\\'")}')" title="Edit Biodata">${ICONS.edit} Edit</button>
          <button class="btn btn-outline btn-sm" onclick="selectAndGoToCover('${String(s.nis).replace(/'/g, "\\'")}')" title="Lihat Cover">${ICONS.cover} Cover</button>
          <button class="btn btn-danger btn-sm" onclick="deleteStudent('${String(s.nis).replace(/'/g, "\\'")}')" title="Hapus Siswa">${ICONS.trash} Hapus</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const totalElem = document.getElementById("indukTotalCount");
  if (totalElem) totalElem.textContent = `${filtered.length} dari ${students.length} Siswa`;
}

// Sheet 3: Leger Nilai & Rekapitulasi
function renderLegerSheet() {
  const container = document.getElementById("legerTableContainer");
  if (!container) return;

  const mapelA = mapelList.filter(m => m.kelompok === "A");
  const mapelB = mapelList.filter(m => m.kelompok === "B");

  // Bangun Header Mapel Dinamis
  let mapelHeaders = "";
  mapelList.forEach(m => {
    mapelHeaders += `<th title="${m.nama} (Klik untuk unduh template / input / impor nilai)" onclick="openMapelPortalModal('${m.id}')" style="min-width: 48px; cursor: pointer;">${m.kode || m.id.toUpperCase()}</th>`;
  });

  // Bangun Header 4 Ekstrakurikuler Dinamis
  let ekskulHeaders = "";
  for (let i = 0; i < 4; i++) {
    const e = ekskulList[i] || { kode: `EKS${i+1}`, nama: `Ekstra ${i+1}` };
    const label = e.kode || (e.nama ? e.nama.substring(0, 4) : `EKS${i+1}`);
    const fullName = e.nama || `Ekstra ${i+1} (Kosong)`;
    ekskulHeaders += `<th style="font-size: 0.68rem; cursor: pointer;" title="${fullName} - Klik untuk edit" onclick="openEditEkskulModal()">${label}</th>`;
  }

  // Bangun Baris Siswa
  let rows = "";
  students.forEach((s, idx) => {
    let scoresCols = "";
    mapelList.forEach(m => {
      const score = (s.nilai && s.nilai[m.id] !== undefined) ? s.nilai[m.id] : "-";
      let colorClass = "";
      if (typeof score === "number") {
        if (score >= 85) colorClass = "style='color: #166534; font-weight: 700;'";
        else if (score < 75) colorClass = "style='color: #991b1b; font-weight: 700;'";
      }
      scoresCols += `<td class="text-center" ${colorClass}>${score}</td>`;
    });

    let ekskulCells = "";
    for (let i = 0; i < 4; i++) {
      const ek = s.ekskul && s.ekskul[i] ? s.ekskul[i] : { predikat: "-" };
      const pred = ek.predikat || "-";
      let pColor = "";
      if (pred === "A" || pred === "B") pColor = "style='color: #166534; font-weight: 700;'";
      const eName = ek.nama || ekskulList[i]?.nama || `Ekstra ${i+1}`;
      ekskulCells += `<td class="text-center" ${pColor} title="${eName}: ${pred}">${pred}</td>`;
    }

    rows += `
      <tr onclick="openEditNilaiModal('${s.nis}')">
        <td class="text-center font-bold">${idx + 1}</td>
        <td class="text-center">${s.nis}</td>
        <td><strong>${s.nama}</strong></td>
        ${scoresCols}
        <td class="text-center font-bold" style="background:#e0f2fe;">${s.totalNilai}</td>
        <td class="text-center font-bold" style="background:#dbeafe;">${s.rataRata}</td>
        <td class="text-center font-bold" style="background:#fef08a; color: #854d0e;">#${getStudentRanking(s)}</td>
        ${ekskulCells}
        <td class="text-center">${s.absensi?.sakit ?? 0}</td>
        <td class="text-center">${s.absensi?.izin ?? 0}</td>
        <td class="text-center">${s.absensi?.alpa ?? 0}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); openEditNilaiModal('${s.nis}')">${ICONS.edit} Nilai</button>
        </td>
      </tr>
    `;
  });

  // Hitung Statistik Nilai Bawah
  let statJumlah = "";
  let statMax = "";
  let statMin = "";
  let statAvg = "";

  mapelList.forEach(m => {
    const values = students.map(s => (s.nilai && s.nilai[m.id] !== undefined) ? parseFloat(s.nilai[m.id]) : NaN).filter(v => !isNaN(v));
    const sum = values.reduce((a, b) => a + b, 0);
    const max = values.length ? Math.max(...values) : 0;
    const min = values.length ? Math.min(...values) : 0;
    const avg = values.length ? (sum / values.length).toFixed(1) : 0;

    statJumlah += `<td class="text-center font-bold">${sum}</td>`;
    statMax += `<td class="text-center font-bold">${max}</td>`;
    statMin += `<td class="text-center font-bold">${min}</td>`;
    statAvg += `<td class="text-center font-bold">${avg}</td>`;
  });

  const grandTotal = students.reduce((acc, curr) => acc + (curr.totalNilai || 0), 0);
  const grandAvg = (students.reduce((acc, curr) => acc + (curr.rataRata || 0), 0) / (students.length || 1)).toFixed(2);

  container.innerHTML = `
    <table class="leger-table">
      <thead>
        <tr>
          <th rowspan="2" style="width: 35px;">No</th>
          <th rowspan="2" style="width: 55px;">NIS</th>
          <th rowspan="2" style="min-width: 180px;">Nama Peserta Didik</th>
          <th colspan="${mapelA.length}" class="sub" style="background: #1d4ed8; cursor: pointer;" onclick="openEditMapelModal()" title="Klik untuk edit nama mapel">Kelompok A (Umum) <span class="no-print">${ICONS.edit}</span></th>
          <th colspan="${mapelB.length}" class="sub" style="background: #0284c7; cursor: pointer;" onclick="openEditMapelModal()" title="Klik untuk edit nama mapel">Kelompok B (Kejuruan) <span class="no-print">${ICONS.edit}</span></th>
          <th rowspan="2" style="width: 55px; background: #0369a1;">Total</th>
          <th rowspan="2" style="width: 55px; background: #0284c7;">Rata2</th>
          <th rowspan="2" style="width: 45px; background: #b45309;">Rank</th>
          <th colspan="4" class="sub" style="background: #475569; cursor: pointer;" onclick="openEditEkskulModal()" title="Klik untuk edit nama kegiatan ekstra">Ekstrakurikuler (4) <span class="no-print">${ICONS.edit}</span></th>
          <th colspan="3" class="sub" style="background: #475569;">Kehadiran</th>
          <th rowspan="2" style="width: 60px;">Aksi</th>
        </tr>
        <tr>
          ${mapelHeaders}
          ${ekskulHeaders}
          <th style="font-size: 0.68rem;">S</th>
          <th style="font-size: 0.68rem;">I</th>
          <th style="font-size: 0.68rem;">A</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
      <tfoot>
        <tr class="leger-stat-row">
          <td colspan="3" class="text-right">JUMLAH TOTAL NILAI:</td>
          ${statJumlah}
          <td class="text-center font-bold">${grandTotal}</td>
          <td colspan="9"></td>
        </tr>
        <tr class="leger-stat-row">
          <td colspan="3" class="text-right">NILAI TERTINGGI (MAX):</td>
          ${statMax}
          <td colspan="10"></td>
        </tr>
        <tr class="leger-stat-row">
          <td colspan="3" class="text-right">NILAI TERENDAH (MIN):</td>
          ${statMin}
          <td colspan="10"></td>
        </tr>
        <tr class="leger-stat-row" style="background: #e2e8f0;">
          <td colspan="3" class="text-right">RATA-RATA KELAS:</td>
          ${statAvg}
          <td></td>
          <td class="text-center font-bold" style="color: #1e3a8a;">${grandAvg}</td>
          <td colspan="8"></td>
        </tr>
      </tfoot>
    </table>
  `;
}

// Sheet 4: Laporan Hasil Belajar (Rapor Nilai)
function renderRaporSheet() {
  const container = document.getElementById("raporSheetContent");
  if (!container) return;

  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };

  if (!students || students.length === 0) {
    container.innerHTML = getEmptyStateCardHTML(
      `Belum Ada Siswa di ${curClass.nama}`,
      `Lembar rapor hasil belajar memerlukan data siswa. Silakan import siswa dari file Excel atau tambahkan siswa baru.`
    );
    return;
  }

  const student = students[activeStudentIndex] || students[0];
  if (!student) return;

  // Pisahkan Kelompok A dan B
  const mapelA = mapelList.filter(m => m.kelompok === "A");
  const mapelB = mapelList.filter(m => m.kelompok === "B");

  const buildRows = (list, startIndex) => {
    return list.map((m, idx) => {
      const score = (student.nilai && student.nilai[m.id] !== undefined) ? student.nilai[m.id] : "-";
      const capaian = (student.capaian && student.capaian[m.id]) ? student.capaian[m.id] : `Menunjukkan pemahaman yang baik dalam pembelajaran ${m.nama}.`;
      return `
        <tr>
          <td class="text-center">${startIndex + idx}</td>
          <td>
            <strong>${m.nama}</strong>
          </td>
          <td class="text-center font-bold" style="font-size: 0.95rem;">${score}</td>
          <td style="font-size: 0.82rem; line-height: 1.45;">${capaian}</td>
        </tr>
      `;
    }).join("");
  };

  container.innerHTML = `
    <div class="paper-sheet">
      <!-- Kop Rapor Resmi (Tanpa Logo - Logo Hanya Ada di Halaman Cover) -->
      <div class="rapor-kop">
        <div class="kop-text">
          <p style="font-size: 0.85rem; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 2px; color: #1e3a8a;">MAJELIS PENDIDIKAN DASAR DAN MENENGAH PDM KOTA DENPASAR</p>
          <h2>LAPORAN HASIL BELAJAR (RAPOR)</h2>
          <p style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-bottom: 2px;">${schoolInfo.namaSekolah.toUpperCase()}</p>
          <p style="font-size: 0.82rem; color: #475569;">${schoolInfo.alamat} | Telp: ${schoolInfo.teleponSekolah}</p>
        </div>
      </div>

      <!-- Metadata Siswa -->
      <div class="rapor-meta-grid">
        <div class="meta-item">
          <span class="m-label">Nama Peserta Didik</span>
          <span class="m-colon">:</span>
          <span class="m-val">${student.nama}</span>
        </div>
        <div class="meta-item">
          <span class="m-label">Kelas / Fase</span>
          <span class="m-colon">:</span>
          <span class="m-val">${schoolInfo.kelas} / Fase ${schoolInfo.fase}</span>
        </div>
        <div class="meta-item">
          <span class="m-label">NIS / NISN</span>
          <span class="m-colon">:</span>
          <span class="m-val">${student.nis} / ${student.nisn}</span>
        </div>
        <div class="meta-item">
          <span class="m-label">Semester</span>
          <span class="m-colon">:</span>
          <span class="m-val">${schoolInfo.semester}</span>
        </div>
        <div class="meta-item">
          <span class="m-label">Sekolah</span>
          <span class="m-colon">:</span>
          <span class="m-val">${schoolInfo.namaSekolah}</span>
        </div>
        <div class="meta-item">
          <span class="m-label">Tahun Pelajaran</span>
          <span class="m-colon">:</span>
          <span class="m-val">${schoolInfo.tahunPelajaran}</span>
        </div>
      </div>

      <!-- Tabel Nilai -->
      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th style="width: 40px;">No</th>
              <th style="width: 250px;">Mata Pelajaran</th>
              <th style="width: 80px;">Nilai Akhir</th>
              <th>Capaian Kompetensi</th>
            </tr>
          </thead>
          <tbody>
            <tr class="group-row">
              <td colspan="4">A. KELOMPOK MATA PELAJARAN UMUM</td>
            </tr>
            ${buildRows(mapelA, 1)}
            <tr class="group-row">
              <td colspan="4">B. KELOMPOK MATA PELAJARAN KEJURUAN</td>
            </tr>
            ${buildRows(mapelB, 1)}
          </tbody>
          <tfoot>
            <tr style="background: #f8fafc; font-weight: bold;">
              <td colspan="2" class="text-right">TOTAL NILAI & RATA-RATA:</td>
              <td class="text-center" style="font-size: 1rem; color: #1e3a8a;">${student.totalNilai}</td>
              <td>Rata-rata Nilai: <strong>${student.rataRata}</strong> | Peringkat Kelas: <strong>Ke-${getStudentRanking(student)}</strong> dari ${students.length} siswa</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Area Tanda Tangan -->
      <div class="signature-section">
        <div class="sig-box">
          <p>Mengetahui,</p>
          <p>Orang Tua / Wali Siswa</p>
          <div class="sig-space"></div>
          <div class="sig-name">....................................................</div>
        </div>
        <div class="sig-box">
          <p>${schoolInfo.tempatCetak}, ${schoolInfo.pembagianRaport}</p>
          <p>Wali Kelas,</p>
          <div class="sig-space"></div>
          <div class="sig-name">${schoolInfo.namaWali || '....................................................'}</div>
          <div class="sig-nbm">${schoolInfo.nbmWali ? ('NBM. ' + schoolInfo.nbmWali) : 'NBM. -'}</div>
        </div>
      </div>

      <div class="signature-center">
        <div class="sig-box">
          <p>Mengetahui,</p>
          <p>Kepala SMK Muhammadiyah Denpasar</p>
          <div class="sig-space"></div>
          <div class="sig-name">${schoolInfo.namaKepala}</div>
          <div class="sig-nbm">NBM. ${schoolInfo.nbmKepala}</div>
        </div>
      </div>
    </div>
  `;
}

// Sheet 5: Ekstrakurikuler, Karakter & Kenaikan Kelas
function renderKarakterSheet() {
  const container = document.getElementById("karakterSheetContent");
  if (!container) return;

  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A", tingkat: "XI" };

  if (!students || students.length === 0) {
    container.innerHTML = getEmptyStateCardHTML(
      `Belum Ada Siswa di ${curClass.nama}`,
      `Lembar perkembangan karakter, ekstrakurikuler, dan catatan wali kelas memerlukan data siswa.`
    );
    return;
  }

  const student = students[activeStudentIndex] || students[0];
  if (!student) return;

  let ekskulRows = "";
  for (let i = 0; i < 4; i++) {
    const e = student.ekskul && student.ekskul[i] ? student.ekskul[i] : { nama: "", predikat: "-", keterangan: "-" };
    const globalName = ekskulList[i]?.nama || "";
    const displayName = e.fromKesiswaan ? (e.nama || "") : (e.nama || globalName);
    const isBlank = !displayName || displayName.trim() === "";
    
    ekskulRows += `
      <tr>
        <td class="text-center font-bold">${i + 1}</td>
        <td>
          <strong>${isBlank ? '<span style="color: #94a3b8; font-style: italic;">(Ekstrakurikuler 4: Belum dinamai / Ekstra Pilihan)</span>' : displayName}</strong>
        </td>
        <td class="text-center font-bold" style="font-size: 0.95rem;">${e.predikat || "-"}</td>
        <td>${e.keterangan || "-"}</td>
      </tr>
    `;
  }

  container.innerHTML = `
    <div class="paper-sheet">
      <!-- Kop Rapor Resmi (Tanpa Logo - Logo Hanya Ada di Halaman Cover) -->
      <div class="rapor-kop">
        <div class="kop-text">
          <p style="font-size: 0.85rem; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 2px; color: #1e3a8a;">MAJELIS PENDIDIKAN DASAR DAN MENENGAH PDM KOTA DENPASAR</p>
          <h2>LAPORAN PENGEMBANGAN DIRI &amp; PRESTASI</h2>
          <p style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-bottom: 2px;">${schoolInfo.namaSekolah.toUpperCase()}</p>
          <p style="font-size: 0.82rem; color: #475569;">${schoolInfo.alamat} | Telp: ${schoolInfo.teleponSekolah}</p>
        </div>
      </div>

      <!-- Metadata Siswa -->
      <div class="rapor-meta-grid">
        <div class="meta-item"><span class="m-label">Nama Siswa</span><span class="m-colon">:</span><span class="m-val">${student.nama}</span></div>
        <div class="meta-item"><span class="m-label">Kelas / Fase</span><span class="m-colon">:</span><span class="m-val">${schoolInfo.kelas} / Fase ${schoolInfo.fase}</span></div>
        <div class="meta-item"><span class="m-label">NIS / NISN</span><span class="m-colon">:</span><span class="m-val">${student.nis} / ${student.nisn}</span></div>
        <div class="meta-item"><span class="m-label">Semester / Tahun</span><span class="m-colon">:</span><span class="m-val">${schoolInfo.semester} - T.P ${schoolInfo.tahunPelajaran}</span></div>
      </div>

      <!-- Bagian 1: Ekstrakurikuler -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <h3 style="font-size: 0.95rem; font-weight: 700; color: #1e3a8a; margin: 0;">A. KEGIATAN EKSTRAKURIKULER (4)</h3>
        <div class="no-print" style="display: flex; gap: 6px;">
          <button class="btn btn-outline btn-sm" onclick="syncEkskulFromKesiswaan(true)" title="Tarik otomatis ekstrakurikuler &amp; kehadiran dari SIM Kesiswaan">🔄 Sync dari Kesiswaan</button>
          <button class="btn btn-outline btn-sm" onclick="openEditEkskulModal()">${ICONS.edit} Kelola Nama Ekstra</button>
          <button class="btn btn-primary btn-sm" onclick="openEditNilaiModalForActive('ekskul')">${ICONS.edit} Edit Nilai Ekstra Siswa Ini</button>
        </div>
      </div>
      <table class="custom-table" style="margin-bottom: 24px;">
        <thead>
          <tr>
            <th style="width: 40px;">No</th>
            <th style="width: 250px;">Kegiatan Ekstrakurikuler</th>
            <th style="width: 90px;">Predikat</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${ekskulRows}
        </tbody>
      </table>

      <!-- Bagian 2: Praktik Kerja Lapangan / Mitra DU/DI -->
      <h3 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 8px; color: #1e3a8a;">B. PRAKTIK KERJA LAPANGAN / MITRA DU/DI</h3>
      <table class="custom-table" style="margin-bottom: 24px;">
        <thead>
          <tr>
            <th style="width: 40px;">No</th>
            <th>Mitra DU/DI</th>
            <th>Lokasi</th>
            <th style="width: 100px;">Lama (Bulan)</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="text-center">1</td>
            <td>${student.dudi?.mitra || "-"}</td>
            <td>${student.dudi?.lokasi || "-"}</td>
            <td class="text-center">${student.dudi?.lama || "-"}</td>
            <td>${student.dudi?.keterangan || "-"}</td>
          </tr>
        </tbody>
      </table>

      <!-- Bagian 3: Ketidakhadiran -->
      <h3 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 8px; color: #1e3a8a;">C. KETIDAKHADIRAN (PRESENSI)</h3>
      <table class="custom-table" style="max-width: 420px; margin-bottom: 24px;">
        <thead>
          <tr>
            <th>Alasan Ketidakhadiran</th>
            <th style="width: 120px;">Jumlah Hari</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Sakit (S)</td><td class="text-center font-bold">${student.absensi?.sakit ?? 0} Hari</td></tr>
          <tr><td>Izin (I)</td><td class="text-center font-bold">${student.absensi?.izin ?? 0} Hari</td></tr>
          <tr><td>Tanpa Keterangan (A)</td><td class="text-center font-bold">${student.absensi?.alpa ?? 0} Hari</td></tr>
        </tbody>
      </table>

      <!-- Bagian 4: Keputusan Kenaikan Kelas -->
      <h3 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 8px; color: #1e3a8a;">D. KEPUTUSAN HASIL BELAJAR AKHIR TAHUN</h3>
      <div style="background: #f0fdf4; border: 2px solid #86efac; border-radius: 8px; padding: 14px 20px; margin-bottom: 24px;">
        <p style="font-size: 0.92rem; color: #166534;">
          Berdasarkan hasil capaian pembelajaran seluruh mata pelajaran dan kriteria ketuntasan SMK Muhammadiyah Denpasar, peserta didik:
        </p>
        <p style="font-size: 1.15rem; font-weight: 800; color: #14532d; margin-top: 6px;">
          Dinyatakan: <span style="text-decoration: underline; background: #bbf7d0; padding: 2px 8px; border-radius: 4px;">${student.kenaikan || getDefaultKenaikanText(curClass.tingkat)}</span>
        </p>
      </div>

      <!-- Bagian 5: Catatan Wali Kelas -->
      <h3 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 8px; color: #1e3a8a;">E. CATATAN & MOTIVASI WALI KELAS</h3>
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #1e3a8a; border-radius: 6px; padding: 14px 18px; font-style: italic; font-size: 0.92rem; line-height: 1.6; margin-bottom: 12px;">
        "${student.catatanWali || "Tetap semangat dan terus tingkatkan prestasimu di jenjang berikutnya!"}"
      </div>
    </div>
  `;
}

// Sheet 6: Rapor P5
function renderP5Sheet() {
  const container = document.getElementById("p5SheetContent");
  if (!container) return;

  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };

  if (!students || students.length === 0) {
    container.innerHTML = getEmptyStateCardHTML(
      `Belum Ada Siswa di ${curClass.nama}`,
      `Lembar rapor projek P5 memerlukan data siswa. Silakan import siswa dari file Excel atau tambahkan siswa baru.`
    );
    return;
  }

  const student = students[activeStudentIndex] || students[0];
  if (!student) return;

  const activeP5List = (p5Projects && p5Projects.length > 0) ? p5Projects : (typeof defaultP5Projects !== 'undefined' ? defaultP5Projects : []);

  let projectsHtml = "";
  activeP5List.forEach(p => {
    let subHtml = "";
    p.subelemen.forEach(sub => {
      subHtml += `
        <tr>
          <td><strong>${sub.elemen}</strong></td>
          <td>${sub.target}</td>
          <td class="text-center"><span class="p5-badge">${sub.capaian}</span></td>
        </tr>
      `;
    });

    projectsHtml += `
      <div class="p5-project-block">
        <div class="p5-header">
          <h4 style="font-size: 1rem; color: #1e3a8a; font-weight: 800;">${p.nomor} | ${p.tema}</h4>
          <span style="font-size: 0.8rem; color: #64748b; font-weight: 600;">Tema Kurikulum Merdeka</span>
        </div>
        <p style="font-weight: 600; color: #0f172a; margin-bottom: 6px;">Judul Projek: ${p.judul}</p>
        <div class="p5-desc">${p.deskripsi}</div>
        
        <table class="custom-table" style="font-size: 0.82rem;">
          <thead>
            <tr>
              <th style="width: 220px;">Dimensi Profil Pelajar</th>
              <th>Sasaran Pembelajaran / Sub-elemen</th>
              <th style="width: 150px;">Capaian Fase ${schoolInfo.fase || curClass.fase || "E"}</th>
            </tr>
          </thead>
          <tbody>
            ${subHtml}
          </tbody>
        </table>
      </div>
    `;
  });

  container.innerHTML = `
    <div class="paper-sheet">
      <!-- Toolbar P5 -->
      <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
        <span style="font-weight: 700; color: #1e3a8a; font-size: 0.95rem;">
          RAPOR PROJEK PENGUATAN PROFIL PELAJAR PANCASILA (P5)
        </span>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-outline btn-sm" onclick="openP5EditorModal()" title="Edit Tema, Judul, & Deskripsi Projek P5">
             Kelola &amp; Edit Projek P5
          </button>
          <button class="btn btn-primary btn-sm" onclick="window.print()">
             Cetak Rapor P5 (A4)
          </button>
        </div>
      </div>

      <!-- Kop P5 Resmi (Tanpa Logo - Logo Hanya Ada di Halaman Cover) -->
      <div class="rapor-kop">
        <div class="kop-text">
          <p style="font-size: 0.85rem; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 2px; color: #1e3a8a;">MAJELIS PENDIDIKAN DASAR DAN MENENGAH PDM KOTA DENPASAR</p>
          <h2>RAPOR PROJEK PENGUATAN PROFIL PELAJAR PANCASILA (P5)</h2>
          <p style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-bottom: 2px;">${schoolInfo.namaSekolah.toUpperCase()}</p>
          <p style="font-size: 0.82rem; color: #475569;">${schoolInfo.alamat} | Telp: ${schoolInfo.teleponSekolah}</p>
        </div>
      </div>

      <!-- Metadata Siswa -->
      <div class="rapor-meta-grid">
        <div class="meta-item"><span class="m-label">Nama Siswa</span><span class="m-colon">:</span><span class="m-val">${student.nama}</span></div>
        <div class="meta-item"><span class="m-label">Kelas / Fase</span><span class="m-colon">:</span><span class="m-val">${schoolInfo.kelas} / Fase ${schoolInfo.fase}</span></div>
        <div class="meta-item"><span class="m-label">NIS / NISN</span><span class="m-colon">:</span><span class="m-val">${student.nis} / ${student.nisn}</span></div>
        <div class="meta-item"><span class="m-label">Semester / Tahun</span><span class="m-colon">:</span><span class="m-val">${schoolInfo.semester} - T.P ${schoolInfo.tahunPelajaran}</span></div>
      </div>

      <!-- Keterangan Skala Nilai P5 -->
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 16px; margin-bottom: 20px; font-size: 0.8rem; display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
        <span><strong>MB</strong> : Mulai Berkembang</span>
        <span><strong>SB</strong> : Sedang Berkembang</span>
        <span><strong>BSH</strong> : Berkembang Sesuai Harapan</span>
        <span><strong>SAB</strong> : Sangat Berkembang</span>
      </div>

      <!-- Daftar Projek -->
      ${projectsHtml}
    </div>
  `;
}

// Sheet 7: Pengaturan & Data Sekolah
function renderPengaturanSheet() {
  const container = document.getElementById("pengaturanSheetContent");
  if (!container) return;

  container.innerHTML = `
    <!-- Card Manajemen Semester & Backup Data -->
    <div class="dashboard-card" style="max-width: 900px; margin: 0 auto 24px auto; border-top: 4px solid var(--primary);">
      <div class="dashboard-card-header">
        <h2>${ICONS.folder} Manajemen Semester &amp; Backup Data Rapor</h2>
        <span style="font-size: 0.82rem; color: #64748b;">Cadangkan data terpisah tiap semester, simpan PDF otomatis, atau ekspor Excel</span>
      </div>
      <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 16px; line-height: 1.45;">
        Atur semester dan tahun pelajaran aktif, unduh file backup per semester yang bisa dibuka/diedit kembali kapan saja, atau simpan rapor siswa ke file PDF terpisah dengan penamaan otomatis.
      </p>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <button type="button" class="btn btn-primary" onclick="openSemesterBackupModal()">
          ${ICONS.calendar} Buka Pusat Kelola Semester &amp; Backup
        </button>
        <button type="button" class="btn btn-outline" onclick="exportSemesterBackupJSON()">
          ${ICONS.backup} Backup Semester (.json)
        </button>
        <button type="button" class="btn btn-outline" onclick="exportLegerToExcel()">
          ${ICONS.excel} Ekspor Leger ke Excel (.xls)
        </button>
      </div>
    </div>

    <!-- Card Sinkronisasi Google Firebase Multi-User Realtime -->
    <div class="dashboard-card" style="max-width: 900px; margin: 0 auto 24px auto; border-top: 4px solid #0284c7;">
      <div class="dashboard-card-header">
        <h2>
          <svg class="icon" viewBox="0 0 24 24"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
          Google Firebase Multi-User Realtime Cloud
        </h2>
        <span id="sheetCloudStatusBadge" style="font-size: 0.82rem; font-weight: 700; padding: 4px 10px; border-radius: 12px; background: #f1f5f9; color: #64748b;">&#9898; Lokal (Offline)</span>
      </div>
      <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 16px; line-height: 1.45;">
        Sinkronisasikan data rapor secara online sehingga seluruh guru mata pelajaran dan wali kelas di 6 kelas dapat berkolaborasi dari laptop masing-masing secara bersamaan tanpa saling menimpa data.
      </p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; font-size: 0.84rem;">
        <div>Project ID Cloud: <b id="sheetCloudProjectName" style="color: #0284c7;">Belum Terhubung</b></div>
        <div style="color: #64748b; font-size: 0.8rem; margin-top: 4px;">Data tersimpan aman di Google Cloud Firestore dan tetap dapat dibuka/diedit saat offline.</div>
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <button type="button" class="btn btn-primary" onclick="openFirebaseConfigModal()">
          <svg class="icon" viewBox="0 0 24 24"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
          Buka Pengaturan &amp; Hubungkan Firebase
        </button>
        <button type="button" class="btn btn-outline" onclick="syncAllLocalToCloud()">
          <svg class="icon" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Unggah Semua Data ke Cloud
        </button>
        <button type="button" class="btn btn-outline" onclick="pullAllFromCloud()">
          <svg class="icon" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Tarik Data Terbaru dari Cloud
        </button>
      </div>
    </div>

    <!-- Card Pengaturan Logo Halaman Cover (2 Logo) -->
    <div class="dashboard-card" style="max-width: 900px; margin: 0 auto 24px auto;">
      <div class="dashboard-card-header">
        <h2>${ICONS.logo} Pengaturan Logo Halaman Cover Rapor (2 Logo)</h2>
        <span style="font-size: 0.82rem; color: #64748b;">Logo hanya tampil di Halaman Cover Rapor (Logo Tut Wuri Handayani di posisi paling atas, Logo SMK dibawahnya)</span>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-top: 10px;">
        <!-- Card Logo 1: Tut Wuri Handayani (Paling Atas di Cover) -->
        <div class="logo-uploader-card" style="margin: 0; padding: 20px;">
          <div class="logo-preview-box" style="width: 100px; height: 100px;">
            <img id="settingLogoTutWuriPreview" src="${(coverConfig && coverConfig.logoTutWuri) ? coverConfig.logoTutWuri : 'logo-tutwuri.svg'}" alt="Preview Logo Tut Wuri">
          </div>
          <h4 style="font-size: 0.95rem; font-weight: 700; color: #1e3a8a; margin-bottom: 4px;">Logo 1: Tut Wuri Handayani (Paling Atas)</h4>
          <p style="font-size: 0.78rem; color: #64748b; margin-bottom: 14px;">
            Lambang Kementerian Pendidikan, tampil di posisi paling atas pada sampul cover rapor.
          </p>
          <div style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="triggerLogoTutWuriUpload()">
              ${ICONS.upload} Ganti Logo Tut Wuri
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="resetLogoTutWuri()">
              ${ICONS.reset} Reset
            </button>
          </div>
        </div>

        <!-- Card Logo 2: SMK Muhammadiyah Denpasar (Dibawahnya) -->
        <div class="logo-uploader-card" style="margin: 0; padding: 20px;">
          <div class="logo-preview-box" style="width: 100px; height: 100px;">
            <img id="settingLogoPreview" src="${schoolInfo.logoSekolah || 'logo-smk.png'}" alt="Preview Logo SMK">
          </div>
          <h4 style="font-size: 0.95rem; font-weight: 700; color: #1e3a8a; margin-bottom: 4px;">Logo 2: SMK Muhammadiyah Denpasar</h4>
          <p style="font-size: 0.78rem; color: #64748b; margin-bottom: 14px;">
            Lambang resmi sekolah, tampil di posisi bawah logo Tut Wuri pada sampul cover rapor.
          </p>
          <div style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="triggerLogoUpload()">
              ${ICONS.upload} Ganti Logo SMK
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="resetLogoSekolah()">
              ${ICONS.reset} Reset
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Card Pengaturan Mata Pelajaran & Ekstrakurikuler -->
    <div class="dashboard-card" style="max-width: 900px; margin: 0 auto 24px auto;">
      <div class="dashboard-card-header">
        <h2>${ICONS.book} Pengaturan Mata Pelajaran &amp; Ekstrakurikuler</h2>
        <span style="font-size: 0.82rem; color: #64748b;">Kelola nama pelajaran dan 4 kegiatan ekstrakurikuler</span>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px;">
          <h4 style="color: #1e3a8a; font-size: 0.95rem; font-weight: 700; margin-bottom: 6px;">Mata Pelajaran (${mapelList.length} Mapel)</h4>
          <p style="font-size: 0.82rem; color: #64748b; margin-bottom: 14px;">
            Ubah nama lengkap mata pelajaran, kode singkatan untuk Leger, kelompok (Umum / Kejuruan), serta nilai KKM.
          </p>
          <button type="button" class="btn btn-primary btn-sm" onclick="openEditMapelModal()">
            ${ICONS.edit} Edit Nama Mata Pelajaran
          </button>
        </div>

        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px;">
          <h4 style="color: #1e3a8a; font-size: 0.95rem; font-weight: 700; margin-bottom: 6px;">Ekstrakurikuler (4 Kegiatan)</h4>
          <p style="font-size: 0.82rem; color: #64748b; margin-bottom: 14px;">
            Ubah nama 4 kegiatan ekstrakurikuler sekolah, termasuk slot ke-4 sebagai ekstra kosong untuk kegiatan baru.
          </p>
          <button type="button" class="btn btn-primary btn-sm" onclick="openEditEkskulModal()">
            ${ICONS.edit} Edit Nama Ekstrakurikuler
          </button>
        </div>
      </div>
    </div>

    <!-- Card Daftar Wali Kelas untuk 6 Kelas SMK Muhammadiyah (Tabel Otomatis & Terintegrasi) -->
    <div class="dashboard-card" style="max-width: 900px; margin: 0 auto 24px auto; border-top: 4px solid #0284c7;">
      <div class="dashboard-card-header">
        <h2>${ICONS.user} Daftar Wali Kelas &amp; NBM (6 Kelas SMK Muhammadiyah)</h2>
        <span style="font-size: 0.82rem; color: #64748b;">Tersinkronisasi otomatis per kelas di rapor, leger, dan buku induk</span>
      </div>
      <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 14px; line-height: 1.5;">
        Setiap kelas memiliki data Wali Kelas tersendiri. Isi nama Wali Kelas dan NBM/NIP untuk masing-masing kelas pada tabel di bawah ini. Ketika Anda berpindah kelas, identitas Wali Kelas dan NBM akan <strong>otomatis berubah sesuai kelas yang aktif</strong>.
      </p>

      <div style="overflow-x: auto; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 14px;">
        <table class="custom-table" style="margin-bottom: 0; min-width: 680px; font-size: 0.88rem;">
          <thead>
            <tr style="background: #f8fafc;">
              <th style="width: 40px;" class="text-center">No</th>
              <th style="width: 140px;">Nama Kelas</th>
              <th style="width: 100px;" class="text-center">Tingkat/Fase</th>
              <th>Nama Wali Kelas</th>
              <th style="width: 160px;">NBM / NIP</th>
              <th style="width: 110px;" class="text-center">Status / Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${(() => {
              let rows = "";
              classList.forEach((c, idx) => {
                const isActive = (c.id === activeClassId);
                const activeBadge = isActive 
                  ? '<span style="background: #0284c7; color: #fff; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; font-weight: 700;">KELAS AKTIF</span>' 
                  : `<button type="button" class="btn btn-outline btn-sm" onclick="switchClass('${c.id}')" style="font-size: 0.75rem; padding: 2px 8px;" title="Jadikan ${c.nama} sebagai kelas aktif">Pilih Kelas</button>`;

                rows += `
                  <tr style="${isActive ? 'background: #eff6ff; font-weight: 600;' : ''}">
                    <td class="text-center" style="color: #64748b;">${idx + 1}</td>
                    <td><strong>${c.nama}</strong></td>
                    <td class="text-center">
                      <span style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 0.78rem; font-weight: 600;">
                        ${c.tingkat || 'X'} / Fase ${c.fase || 'E'}
                      </span>
                    </td>
                    <td>
                      <input type="text" class="form-control" id="class_wali_sheet7_${c.id}" value="${c.waliKelas && c.waliKelas !== '-' ? c.waliKelas : ''}" placeholder="Nama Wali ${c.nama}" style="font-size: 0.85rem; padding: 6px 10px;">
                    </td>
                    <td>
                      <input type="text" class="form-control" id="class_nip_sheet7_${c.id}" value="${c.nipWali && c.nipWali !== '-' ? c.nipWali : ''}" placeholder="NBM / NIP" style="font-size: 0.85rem; padding: 6px 10px;">
                    </td>
                    <td class="text-center">
                      ${activeBadge}
                    </td>
                  </tr>
                `;
              });
              return rows;
            })()}
          </tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: flex-end;">
        <button type="button" class="btn btn-primary" onclick="saveSchoolSettings()">
          ${ICONS.save} Simpan Semua Wali Kelas
        </button>
      </div>
    </div>

    <!-- Card Identitas Sekolah -->
    <div class="dashboard-card" style="max-width: 900px; margin: 0 auto;">
      <div class="dashboard-card-header">
        <h2>${ICONS.school} Pengaturan Identitas Sekolah &amp; Rapor</h2>
        <button class="btn btn-primary" onclick="saveSchoolSettings()">${ICONS.save} Simpan Perubahan Sekolah</button>
      </div>

      <form id="formSchoolSettings" onsubmit="event.preventDefault(); saveSchoolSettings();">
        <div class="form-grid">
          <div class="form-group">
            <label>Nama Sekolah</label>
            <input type="text" id="setNamaSekolah" class="form-control" value="${schoolInfo.namaSekolah}">
          </div>
          <div class="form-group">
            <label>NPSN</label>
            <input type="text" id="setNpsn" class="form-control" value="${schoolInfo.npsn || '50103178'}">
          </div>
          <div class="form-group">
            <label>Akreditasi</label>
            <input type="text" id="setAkreditasi" class="form-control" value="${schoolInfo.akreditasi || 'B (Baik)'}">
          </div>
          <div class="form-group">
            <label>Kelas Aktif</label>
            <input type="text" id="setKelas" class="form-control" value="${schoolInfo.kelas}" placeholder="Contoh: XI A">
          </div>
          <div class="form-group">
            <label>Fase</label>
            <input type="text" id="setFase" class="form-control" value="${schoolInfo.fase}" placeholder="Contoh: E / F">
          </div>
          <div class="form-group">
            <label>Semester</label>
            <input type="text" id="setSemester" class="form-control" value="${schoolInfo.semester}">
          </div>
          <div class="form-group">
            <label>Tahun Pelajaran</label>
            <input type="text" id="setTahunPelajaran" class="form-control" value="${schoolInfo.tahunPelajaran}">
          </div>
          <div class="form-group">
            <label>Tanggal Pembagian Rapor</label>
            <input type="text" id="setPembagianRaport" class="form-control" value="${schoolInfo.pembagianRaport}">
          </div>
          <div class="form-group">
            <label>Tempat Cetak Titimangsa</label>
            <input type="text" id="setTempatCetak" class="form-control" value="${schoolInfo.tempatCetak || 'Denpasar'}">
          </div>
        </div>

        <h3 style="font-size: 1rem; color: #1e3a8a; margin: 20px 0 10px 0; border-top: 1px solid #e2e8f0; padding-top: 15px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <span>Wali Kelas Aktif &amp; Pimpinan Sekolah</span>
          <span style="font-size: 0.8rem; background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 12px; font-weight: 700;">
            Wali Kelas untuk: ${(() => {
              const cur = classList.find(c => c.id === activeClassId);
              return cur ? cur.nama : 'Kelas Aktif';
            })()}
          </span>
        </h3>
        <div class="form-grid">
          <div class="form-group">
            <label>Nama Wali Kelas (${(() => {
              const cur = classList.find(c => c.id === activeClassId);
              return cur ? cur.nama : 'Kelas Aktif';
            })()})</label>
            <input type="text" id="setNamaWali" class="form-control" value="${(() => {
              const cur = classList.find(c => c.id === activeClassId);
              const w = (cur && cur.waliKelas && cur.waliKelas !== '-') ? cur.waliKelas : (schoolInfo.namaWali && schoolInfo.namaWali !== 'Ronny Irvano, S.Kom' ? schoolInfo.namaWali : '');
              return w;
            })()}" placeholder="Masukkan Nama Wali Kelas">
          </div>
          <div class="form-group">
            <label>NBM / NIP Wali Kelas (${(() => {
              const cur = classList.find(c => c.id === activeClassId);
              return cur ? cur.nama : 'Kelas Aktif';
            })()})</label>
            <input type="text" id="setNbmWali" class="form-control" value="${(() => {
              const cur = classList.find(c => c.id === activeClassId);
              const n = (cur && cur.nipWali && cur.nipWali !== '-') ? cur.nipWali : (schoolInfo.nbmWali && schoolInfo.nbmWali !== '1.624.125' ? schoolInfo.nbmWali : '');
              return n;
            })()}" placeholder="Nomor NBM / NIP">
          </div>
          <div class="form-group">
            <label>Nama Kepala Sekolah</label>
            <input type="text" id="setNamaKepala" class="form-control" value="${schoolInfo.namaKepala || 'D.M. Edy Suprayitno, S.Pd., Gr.'}">
          </div>
          <div class="form-group">
            <label>NBM Kepala Sekolah</label>
            <input type="text" id="setNbmKepala" class="form-control" value="${schoolInfo.nbmKepala || '1.197.982'}">
          </div>
        </div>

        <h3 style="font-size: 1rem; color: #1e3a8a; margin: 20px 0 10px 0; border-top: 1px solid #e2e8f0; padding-top: 15px;">Alamat & Kontak Sekolah</h3>
        <div class="form-grid">
          <div class="form-group" style="grid-column: span 2;">
            <label>Alamat Sekolah</label>
            <input type="text" id="setAlamat" class="form-control" value="${schoolInfo.alamat}">
          </div>
          <div class="form-group">
            <label>Kecamatan</label>
            <input type="text" id="setKecamatan" class="form-control" value="${schoolInfo.kecamatan}">
          </div>
          <div class="form-group">
            <label>Kabupaten / Kota</label>
            <input type="text" id="setKabupatenKota" class="form-control" value="${schoolInfo.kabupatenKota}">
          </div>
          <div class="form-group">
            <label>Nomor Telepon</label>
            <input type="text" id="setTelepon" class="form-control" value="${schoolInfo.teleponSekolah}">
          </div>
          <div class="form-group">
            <label>Email Sekolah</label>
            <input type="text" id="setEmail" class="form-control" value="${schoolInfo.email}">
          </div>
        </div>
      </form>
    </div>
  `;
}

// Simpan Pengaturan Sekolah
function saveSchoolSettings() {
  schoolInfo.namaSekolah = document.getElementById("setNamaSekolah").value;
  schoolInfo.npsn = document.getElementById("setNpsn").value;
  schoolInfo.akreditasi = document.getElementById("setAkreditasi").value;
  schoolInfo.semester = document.getElementById("setSemester").value;
  schoolInfo.tahunPelajaran = document.getElementById("setTahunPelajaran").value;
  schoolInfo.pembagianRaport = document.getElementById("setPembagianRaport").value;
  schoolInfo.tempatCetak = document.getElementById("setTempatCetak").value;
  schoolInfo.namaKepala = document.getElementById("setNamaKepala").value;
  schoolInfo.nbmKepala = document.getElementById("setNbmKepala").value;
  schoolInfo.alamat = document.getElementById("setAlamat").value;
  schoolInfo.kecamatan = document.getElementById("setKecamatan").value;
  schoolInfo.kabupatenKota = document.getElementById("setKabupatenKota").value;
  schoolInfo.teleponSekolah = document.getElementById("setTelepon").value;
  schoolInfo.email = document.getElementById("setEmail").value;

  // 1. Simpan wali kelas untuk setiap kelas dari tabel Sheet 7 jika ada
  classList.forEach(c => {
    const wIn = document.getElementById("class_wali_sheet7_" + c.id);
    const nIn = document.getElementById("class_nip_sheet7_" + c.id);
    if (wIn) c.waliKelas = wIn.value.trim();
    if (nIn) c.nipWali = nIn.value.trim();
  });

  // 2. Simpan wali kelas aktif dari form input jika diisi
  const activeWaliIn = document.getElementById("setNamaWali");
  const activeNbmIn = document.getElementById("setNbmWali");
  const setKelasIn = document.getElementById("setKelas");
  const setFaseIn = document.getElementById("setFase");
  const curClass = classList.find(c => c.id === activeClassId);
  if (curClass) {
    if (activeWaliIn) curClass.waliKelas = activeWaliIn.value.trim();
    if (activeNbmIn) curClass.nipWali = activeNbmIn.value.trim();
    if (setKelasIn && setKelasIn.value.trim()) {
      const valK = setKelasIn.value.trim();
      curClass.nama = valK.startsWith("Kelas ") ? valK : ("Kelas " + valK);
    }
    if (setFaseIn && setFaseIn.value.trim()) {
      curClass.fase = setFaseIn.value.trim();
    }
    schoolInfo.namaWali = curClass.waliKelas || "";
    schoolInfo.nbmWali = curClass.nipWali || "";
    schoolInfo.kelas = curClass.nama.replace("Kelas ", "").trim();
    schoolInfo.fase = curClass.fase || (curClass.tingkat === "X" ? "E" : "F");
  }

  localStorage.setItem("smk_muh_classes", JSON.stringify(classList));
  localStorage.setItem("smk_muh_school_info", JSON.stringify(schoolInfo));

  persistData();
  renderAll();
  showToast("Pengaturan sekolah & wali kelas berhasil disimpan!");
}

// Buka dialog pemilihan file gambar logo
function triggerLogoUpload() {
  const fileInput = document.getElementById("logoFileInput");
  if (fileInput) fileInput.click();
}

// Handle saat pengguna memilih file logo baru
function handleLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Mohon pilih file gambar yang valid (PNG, JPG, JPEG, SVG, WebP)!");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Ukuran gambar terlalu besar. Maksimal 5 MB.");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64Data = e.target.result;
    schoolInfo.logoSekolah = base64Data;
    persistData();
    renderAll();
    showToast("Logo sekolah berhasil diganti dengan file terbaru!");
  };
  reader.readAsDataURL(file);
  event.target.value = "";
}

// Kembalikan logo ke default
function resetLogoSekolah() {
  showCustomConfirm(
    "Kembalikan Logo Bawaan",
    "Kembalikan logo ke logo resmi bawaan SMK Muhammadiyah Denpasar?",
    () => {
      schoolInfo.logoSekolah = (typeof defaultSchoolInfo !== 'undefined' && defaultSchoolInfo.logoSekolah) ? defaultSchoolInfo.logoSekolah : "logo-smk.png";
      persistData();
      renderAll();
      showToast("Logo sekolah telah dikembalikan ke logo bawaan.");
    },
    "Kembalikan Logo",
    "primary"
  );
}

// Handler Logo 1: Tut Wuri Handayani (Paling Atas di Cover)
function triggerLogoTutWuriUpload() {
  const input = document.getElementById("logoTutWuriFileInput");
  if (input) input.click();
}

function handleLogoTutWuriUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Mohon pilih file gambar yang valid (PNG, JPG, JPEG, SVG, WebP)!");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Ukuran gambar terlalu besar. Maksimal 5 MB.");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    if (!coverConfig) coverConfig = Object.assign({}, defaultCoverConfig);
    coverConfig.logoTutWuri = e.target.result;
    persistData();
    renderCoverSheet();
    const preview = document.getElementById("settingLogoTutWuriPreview");
    if (preview) preview.src = coverConfig.logoTutWuri;
    showToast("Logo Tut Wuri Handayani berhasil diperbarui!");
  };
  reader.readAsDataURL(file);
  event.target.value = "";
}

function resetLogoTutWuri() {
  showCustomConfirm(
    "Kembalikan Logo Tut Wuri Handayani",
    "Kembalikan logo Tut Wuri Handayani ke lambang resmi bawaan?",
    () => {
      if (!coverConfig) coverConfig = Object.assign({}, defaultCoverConfig);
      coverConfig.logoTutWuri = (typeof defaultCoverConfig !== 'undefined' && defaultCoverConfig.logoTutWuri) ? defaultCoverConfig.logoTutWuri : "logo-tutwuri.svg";
      persistData();
      renderCoverSheet();
      const preview = document.getElementById("settingLogoTutWuriPreview");
      if (preview) preview.src = coverConfig.logoTutWuri;
      showToast("Logo Tut Wuri Handayani telah dikembalikan ke bawaan.");
    },
    "Kembalikan Logo Tut Wuri",
    "primary"
  );
}

// Modal Biodata Siswa (Tambah / Edit)
function openEditStudentModal(nis) {
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A", tingkat: "XI", jurusan: "Desain Komunikasi Visual (DKV)" };
  const isEdit = nis !== undefined && nis !== null && String(nis).trim() !== "";
  const cleanNis = isEdit ? String(nis).trim() : "";
  const student = isEdit ? students.find(s => String(s.nis).trim() === cleanNis) : {
    no: students.length + 1,
    nama: "",
    nis: "",
    nisn: "",
    ttl: "",
    jk: "L",
    agama: "Islam",
    statusKeluarga: "Anak Kandung",
    anakKe: 1,
    alamat: "",
    telepon: "",
    sekolahAsal: "",
    namaAyah: "",
    namaIbu: "",
    alamatOrtu: "",
    jurusan: curClass.jurusan || "Desain Komunikasi Visual (DKV)",
    nilai: { pai: 80, ppkn: 75, indo: 75, pjok: 80, sejarah: 85, seni: 80, arab: 80, bali: 85, muhammadiyah: 85, mtk: 75, inggris: 80, informatika: 75, ipas: 80, kejuruan: 80 },
    capaian: {},
    ekskul: [ { nama: "HIZBUL WATHAN", predikat: "B", keterangan: "Aktif" }, { nama: "TAPAK SUCI", predikat: "B", keterangan: "BAIK" } ],
    absensi: { sakit: 0, izin: 0, alpa: 0 },
    kenaikan: getDefaultKenaikanText(curClass.tingkat),
    catatanWali: ""
  };

  if (isEdit && !student) {
    showToast("Data siswa tidak ditemukan.", "danger");
    return;
  }

  const modalBody = document.getElementById("studentModalBody");
  const modalTitle = document.getElementById("studentModalTitle");
  if (!modalBody || !modalTitle) return;

  modalTitle.textContent = isEdit ? `Edit Biodata Siswa: ${student.nama}` : "Tambah Siswa Baru";

  modalBody.innerHTML = `
    <form id="formStudentBio">
      <input type="hidden" id="bioOriginalNis" value="${isEdit ? student.nis : ''}">
      <div class="form-grid">
        <div class="form-group">
          <label>Nama Lengkap Siswa *</label>
          <input type="text" id="bioNama" class="form-control" value="${student.nama}" required>
        </div>
        <div class="form-group">
          <label>Nomor Induk Siswa (NIS) *</label>
          <input type="text" id="bioNis" class="form-control" value="${student.nis}" required>
        </div>
        <div class="form-group">
          <label>NISN *</label>
          <input type="text" id="bioNisn" class="form-control" value="${student.nisn}" required>
        </div>
        <div class="form-group">
          <label>Jenis Kelamin</label>
          <select id="bioJk" class="form-control">
            <option value="L" ${student.jk === 'L' ? 'selected' : ''}>Laki-Laki</option>
            <option value="P" ${student.jk === 'P' ? 'selected' : ''}>Perempuan</option>
          </select>
        </div>
        <div class="form-group">
          <label>Tempat, Tanggal Lahir</label>
          <input type="text" id="bioTtl" class="form-control" placeholder="Contoh: Denpasar, 14 Mei 2008" value="${student.ttl || ''}">
        </div>
        <div class="form-group">
          <label>Agama</label>
          <input type="text" id="bioAgama" class="form-control" value="${student.agama || 'Islam'}">
        </div>
        <div class="form-group">
          <label>Program Keahlian / Jurusan</label>
          <select id="bioJurusan" class="form-control">
            <option value="Desain Komunikasi Visual (DKV)" ${student.jurusan?.includes('DKV') ? 'selected' : ''}>Desain Komunikasi Visual (DKV)</option>
            <option value="Perhotelan" ${student.jurusan?.includes('Perhotelan') ? 'selected' : ''}>Perhotelan</option>
          </select>
        </div>
        <div class="form-group">
          <label>Anak Ke-</label>
          <input type="number" id="bioAnakKe" class="form-control" value="${student.anakKe || 1}">
        </div>
        <div class="form-group">
          <label>Status di Keluarga</label>
          <input type="text" id="bioStatusKeluarga" class="form-control" value="${student.statusKeluarga || 'Anak Kandung'}">
        </div>
        <div class="form-group">
          <label>No. HP / Telepon</label>
          <input type="text" id="bioTelepon" class="form-control" value="${student.telepon || ''}">
        </div>
        <div class="form-group">
          <label>Sekolah Asal</label>
          <input type="text" id="bioSekolahAsal" class="form-control" value="${student.sekolahAsal || ''}">
        </div>
      </div>

      <div class="form-group" style="margin-bottom: 16px;">
        <label>Alamat Lengkap Siswa</label>
        <textarea id="bioAlamat" class="form-control" rows="2">${student.alamat || ''}</textarea>
      </div>

      <h4 style="font-size: 0.95rem; color: #1e3a8a; margin: 15px 0 10px 0; border-top: 1px solid #e2e8f0; padding-top: 10px;">Data Orang Tua / Wali</h4>
      <div class="form-grid">
        <div class="form-group">
          <label>Nama Ayah</label>
          <input type="text" id="bioNamaAyah" class="form-control" value="${student.namaAyah || ''}">
        </div>
        <div class="form-group">
          <label>Pekerjaan Ayah</label>
          <input type="text" id="bioPekerjaanAyah" class="form-control" value="${student.pekerjaanAyah || ''}" placeholder="Wiraswasta / Karyawan / PNS">
        </div>
        <div class="form-group">
          <label>Nama Ibu</label>
          <input type="text" id="bioNamaIbu" class="form-control" value="${student.namaIbu || ''}">
        </div>
        <div class="form-group">
          <label>Pekerjaan Ibu</label>
          <input type="text" id="bioPekerjaanIbu" class="form-control" value="${student.pekerjaanIbu || ''}" placeholder="Ibu Rumah Tangga / Guru / Pedagang">
        </div>
        <div class="form-group" style="grid-column: span 2;">
          <label>Alamat Orang Tua</label>
          <input type="text" id="bioAlamatOrtu" class="form-control" value="${student.alamatOrtu || ''}">
        </div>
      </div>
    </form>
  `;

  const footerActions = document.getElementById("studentModalFooterActions");
  if (footerActions) {
    if (isEdit) {
      footerActions.innerHTML = `
        <button type="button" class="btn btn-danger btn-sm" onclick="deleteStudent('${String(student.nis).replace(/'/g, "\\'")}')">
          ${ICONS.trash} Hapus Siswa Ini
        </button>
      `;
    } else {
      footerActions.innerHTML = "";
    }
  }

  document.getElementById("studentModal").classList.add("active");
}

function closeStudentModal() {
  document.getElementById("studentModal").classList.remove("active");
}

function saveStudentBio() {
  const origNis = document.getElementById("bioOriginalNis").value;
  const nama = document.getElementById("bioNama").value.trim();
  const nis = document.getElementById("bioNis").value.trim();
  const nisn = document.getElementById("bioNisn").value.trim();

  if (!nama || !nis || !nisn) {
    alert("Mohon isi Nama, NIS, dan NISN siswa!");
    return;
  }

  let student;
  if (origNis) {
    student = students.find(s => String(s.nis).trim() === String(origNis).trim());
    if (!student) {
      showToast("Data siswa tidak ditemukan.", "danger");
      return;
    }
  } else {
    // Siswa baru
    const existing = students.find(s => s.nis === nis);
    if (existing) {
      alert("NIS sudah digunakan oleh siswa lain!");
      return;
    }
    student = {
      no: students.length + 1,
      nilai: { pai: 80, ppkn: 75, indo: 75, pjok: 80, sejarah: 85, seni: 80, arab: 80, bali: 85, muhammadiyah: 85, mtk: 75, inggris: 80, informatika: 75, ipas: 80, kejuruan: 80 },
      capaian: {},
      ekskul: [ { nama: "HIZBUL WATHAN", predikat: "B", keterangan: "Aktif" }, { nama: "TAPAK SUCI", predikat: "B", keterangan: "BAIK" } ],
      absensi: { sakit: 0, izin: 0, alpa: 0 },
      kenaikan: "Naik Ke kelas XI",
      catatanWali: "Selamat atas kenaikan kelasmu! Tingkatkan prestasimu di kelas berikutnya."
    };
    students.push(student);
  }

  student.nama = nama;
  student.nis = nis;
  student.nisn = nisn;
  student.jk = document.getElementById("bioJk").value;
  student.ttl = document.getElementById("bioTtl").value;
  student.agama = document.getElementById("bioAgama").value;
  student.jurusan = document.getElementById("bioJurusan").value;
  student.anakKe = parseInt(document.getElementById("bioAnakKe").value) || 1;
  student.statusKeluarga = document.getElementById("bioStatusKeluarga").value;
  student.telepon = document.getElementById("bioTelepon").value;
  student.sekolahAsal = document.getElementById("bioSekolahAsal").value;
  student.alamat = document.getElementById("bioAlamat").value;
  student.namaAyah = document.getElementById("bioNamaAyah").value;
  student.pekerjaanAyah = document.getElementById("bioPekerjaanAyah") ? document.getElementById("bioPekerjaanAyah").value.trim() : "";
  student.namaIbu = document.getElementById("bioNamaIbu").value;
  student.pekerjaanIbu = document.getElementById("bioPekerjaanIbu") ? document.getElementById("bioPekerjaanIbu").value.trim() : "";
  student.alamatOrtu = document.getElementById("bioAlamatOrtu").value;

  closeStudentModal();
  persistData();
  renderAll();
}

// Hapus Siswa
function deleteStudent(nis) {
  const cleanNis = String(nis !== undefined && nis !== null ? nis : "").trim();
  const target = students.find(s => String(s.nis).trim() === cleanNis || (cleanNis === "" && s.nama === nis));
  if (!target) {
    showToast("Data siswa tidak ditemukan.", "danger");
    return;
  }

  showCustomConfirm(
    "Hapus Data Siswa",
    `Apakah Anda yakin ingin menghapus data siswa "${target.nama}" (NIS: ${target.nis}) dari buku induk?\n\nSemua nilai dan catatan raport siswa ini juga akan dibersihkan dari sistem.`,
    () => {
      closeStudentModal();
      students = students.filter(s => String(s.nis).trim() !== String(target.nis).trim());
      students.forEach((s, idx) => { s.no = idx + 1; });
      if (activeStudentIndex >= students.length) {
        activeStudentIndex = Math.max(0, students.length - 1);
      }
      calculateAllStats();
      persistData();
      renderAll();
      showToast(`Data siswa "${target.nama}" telah berhasil dihapus.`);
    },
    "Hapus Siswa",
    "danger"
  );
}

// =============================================================================
// MODUL IMPOR SISWA MASSAL (BUKU INDUK & RAPOR KELAS)
// =============================================================================

function openImportSiswaModal() {
  const modal = document.getElementById("importSiswaModal");
  if (!modal) return;
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };
  const countElem = document.getElementById("importSiswaCurrentCount");
  if (countElem) {
    countElem.textContent = `Target: ${curClass.nama} | Total Saat Ini: ${students.length} Siswa`;
  }
  switchSiswaImportTab("file");
  modal.classList.add("active");
}

function closeImportSiswaModal() {
  const modal = document.getElementById("importSiswaModal");
  if (modal) modal.classList.remove("active");
}

function switchSiswaImportTab(tabKey) {
  const tabs = [
    { key: "file", btn: "btnTabSiswaFile", pane: "siswaTabFile" },
    { key: "paste", btn: "btnTabSiswaPaste", pane: "siswaTabPaste" },
    { key: "template", btn: "btnTabSiswaTemplate", pane: "siswaTabTemplate" }
  ];
  tabs.forEach(t => {
    const btn = document.getElementById(t.btn);
    const pane = document.getElementById(t.pane);
    if (btn) {
      if (t.key === tabKey) btn.classList.add("active");
      else btn.classList.remove("active");
    }
    if (pane) {
      if (t.key === tabKey) pane.classList.add("active");
      else pane.classList.remove("active");
    }
  });
}

function setupMapelDropZone() {
  const dropZone = document.getElementById("mapelDropZone");
  if (!dropZone) return;

  ["dragenter", "dragover"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add("dragover");
    }, false);
  });

  ["dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove("dragover");
    }, false);
  });

  dropZone.addEventListener("drop", async (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove("dragover");
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (files && files.length > 0) {
      await processMapelIncomingFiles(files);
    }
  }, false);
}

async function processMapelIncomingFile(file) {
  if (!file) return;
  await processMapelIncomingFiles([file]);
}

function setupSiswaDropZone() {
  const dropZone = document.getElementById("siswaDropZone");
  if (!dropZone) return;

  ["dragenter", "dragover"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add("dragover");
    }, false);
  });

  ["dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove("dragover");
    }, false);
  });

  dropZone.addEventListener("drop", async (e) => {
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (files && files.length > 0) {
      await processSiswaIncomingFile(files[0]);
    }
  }, false);
}

function triggerSiswaFileInput() {
  const input = document.getElementById("siswaImportFileInput");
  if (input) input.click();
}

async function handleSiswaImportFileInput(event) {
  const files = event.target.files;
  if (files && files.length > 0) {
    await processSiswaIncomingFile(files[0]);
    event.target.value = "";
  }
}

async function processSiswaIncomingFile(file) {
  const fileName = file.name || "File Siswa";
  const ext = fileName.split(".").pop().toLowerCase();

  try {
    const buffer = await file.arrayBuffer();

    if (ext === "xlsx") {
      await parseXLSXSiswaFile(buffer, fileName);
    } else {
      // Periksa apakah sebenarnya ZIP/XLSX yang dinamai .xls
      const firstBytes = new Uint8Array(buffer.slice(0, 4));
      if (firstBytes[0] === 0x50 && firstBytes[1] === 0x4B) {
        await parseXLSXSiswaFile(buffer, fileName);
        return;
      }

      // Format teks (HTML table, XML Spreadsheet, CSV, TSV)
      const text = new TextDecoder("utf-8").decode(buffer);
      parseTextSiswaData(text, fileName);
    }
  } catch (err) {
    console.error("Gagal membaca file siswa:", err);
    showToast("Gagal memproses file: " + (err.message || "Format tidak sesuai"), "danger");
  }
}

async function parseXLSXSiswaFile(arrayBuffer, fileName) {
  const entries = await readZipEntries(arrayBuffer);

  // 1. Baca shared strings
  let sharedStrings = [];
  if (entries["xl/sharedStrings.xml"]) {
    const ssText = await entries["xl/sharedStrings.xml"].extract();
    const ssDoc = new DOMParser().parseFromString(ssText, "text/xml");
    const siNodes = ssDoc.querySelectorAll("si");
    siNodes.forEach(si => {
      let t = "";
      const tNodes = si.querySelectorAll("t");
      tNodes.forEach(tn => { t += tn.textContent; });
      sharedStrings.push(t);
    });
  }

  // 2. Baca sheet1 (atau sheet pertama yang ada)
  let sheetKey = "xl/worksheets/sheet1.xml";
  if (!entries[sheetKey]) {
    sheetKey = Object.keys(entries).find(k => k.startsWith("xl/worksheets/sheet") && k.endsWith(".xml"));
  }
  if (!sheetKey || !entries[sheetKey]) {
    throw new Error("Worksheet tidak ditemukan di dalam file Excel (.xlsx)");
  }

  const sheetText = await entries[sheetKey].extract();
  const sDoc = new DOMParser().parseFromString(sheetText, "text/xml");
  const rowNodes = sDoc.querySelectorAll("row");

  function colLetterToIndex(colStr) {
    let col = 0;
    for (let i = 0; i < colStr.length; i++) {
      col = col * 26 + (colStr.charCodeAt(i) - 64);
    }
    return col - 1;
  }

  function getCellValue(cell) {
    if (!cell) return "";
    const type = cell.getAttribute("t");
    const isNode = cell.querySelector("is t, is");
    if (isNode) return isNode.textContent.trim();
    const vNode = cell.querySelector("v");
    const rawVal = vNode ? vNode.textContent.trim() : "";
    if (type === "s" && rawVal !== "") {
      const idx = parseInt(rawVal);
      return sharedStrings[idx] !== undefined ? sharedStrings[idx] : rawVal;
    }
    return rawVal;
  }

  const rows = [];
  rowNodes.forEach(row => {
    const cells = row.querySelectorAll("c");
    const rowArr = [];
    cells.forEach(cell => {
      const rAttr = cell.getAttribute("r") || "";
      const colMatch = rAttr.match(/^([A-Z]+)/);
      if (colMatch) {
        const colIdx = colLetterToIndex(colMatch[1]);
        rowArr[colIdx] = getCellValue(cell);
      } else {
        rowArr.push(getCellValue(cell));
      }
    });
    for (let i = 0; i < rowArr.length; i++) {
      if (rowArr[i] === undefined) rowArr[i] = "";
    }
    if (rowArr.some(v => v.trim() !== "")) {
      rows.push(rowArr);
    }
  });

  processRawSiswaRows(rows, fileName);
}

function parseTextSiswaData(text, fileName) {
  let rows = [];

  // 1. Deteksi apakah berkas adalah Frameset Web Page keluaran Excel
  if (text.includes("Excel Workbook Frameset") || (text.includes("<frameset") && (text.includes("sheet001") || text.includes("<frame")))) {
    handleExcelFramesetUpload(text, fileName);
    return;
  }

  // 2. Format SpreadsheetML 2003 XML (<?xml ... <Workbook ...)
  if (text.includes("<?xml") && (text.includes("<Workbook") || text.includes("urn:schemas-microsoft-com:office:spreadsheet"))) {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(text, "text/xml");
      const rowNodes = xmlDoc.querySelectorAll("Row, row");
      rowNodes.forEach(r => {
        const rowArr = [];
        let colIdx = 0;
        const cellNodes = r.querySelectorAll("Cell, cell");
        cellNodes.forEach(c => {
          const sIndex = c.getAttribute("ss:Index") || c.getAttribute("Index");
          if (sIndex) {
            colIdx = parseInt(sIndex) - 1;
          }
          const dataNode = c.querySelector("Data, data");
          const val = dataNode ? dataNode.textContent.trim() : c.textContent.trim();
          rowArr[colIdx] = val;
          colIdx++;
        });
        for (let i = 0; i < rowArr.length; i++) {
          if (rowArr[i] === undefined || rowArr[i] === null) rowArr[i] = "";
        }
        if (rowArr.some(v => v !== "")) {
          rows.push(rowArr);
        }
      });
    } catch (e) {
      console.warn("Gagal parse sebagai SpreadsheetML XML:", e);
    }
  }

  // 3. Format HTML Table (sheet001.htm, tabel HTML standard, dsb.)
  if (rows.length === 0 && (text.includes("<table") || text.includes("<tr") || text.includes("<html"))) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "text/html");
      const trNodes = doc.querySelectorAll("tr");
      trNodes.forEach(tr => {
        const cells = tr.querySelectorAll("th, td");
        const rowArr = [];
        cells.forEach(c => rowArr.push(c.textContent.trim()));
        if (rowArr.some(v => v !== "")) {
          rows.push(rowArr);
        }
      });
    } catch (e) {
      console.warn("Gagal parse sebagai HTML table:", e);
    }
  }

  // 4. Format CSV / TSV / Teks Tab-Separated
  if (rows.length === 0) {
    const lines = text.split(/\r?\n/).filter(l => l.trim() !== "");
    if (lines.length === 0) throw new Error("File kosong atau tidak memiliki baris data.");

    const firstLine = lines[0];
    let sep = "\t";
    if (firstLine.includes("\t")) {
      sep = "\t";
    } else if (firstLine.includes(";")) {
      sep = ";";
    } else if (firstLine.includes(",")) {
      sep = ",";
    }

    lines.forEach(line => {
      let parts = [];
      if (sep === "\t") {
        parts = line.split("\t");
      } else {
        const re = new RegExp(`(?:^|${sep})(\"(?:[^\"]+|\"\")*\"|[^${sep}]*)`, "g");
        let m;
        while ((m = re.exec(line)) !== null) {
          let val = m[1] || "";
          if (val.startsWith("\"") && val.endsWith("\"")) {
            val = val.substring(1, val.length - 1).replace(/\"\"/g, "\"");
          }
          parts.push(val.trim());
          if (re.lastIndex >= line.length) break;
        }
      }
      if (parts.length > 0 && parts.some(p => p.trim() !== "")) {
        rows.push(parts);
      }
    });
  }

  processRawSiswaRows(rows, fileName);
}

function handleExcelFramesetUpload(text, fileName) {
  const match = text.match(/<frame[^>]+src=["']([^"']+)["']/i);
  const targetFile = match ? match[1] : "sheet001.htm";

  const container = document.getElementById("siswaImportPreviewContainer");
  if (container) {
    container.innerHTML = `
      <div style="background: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 18px; margin-top: 10px; box-shadow: var(--shadow-sm);">
        <div style="font-weight: 700; color: #b45309; font-size: 1.05rem; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
          ${ICONS.info} Berkas Terdeteksi: Format Bingkai (Frameset) Microsoft Excel
        </div>
        <p style="font-size: 0.9rem; color: #78350f; line-height: 1.5; margin-bottom: 12px;">
          Berkas yang Anda unggah (<strong>${fileName}</strong>) disimpan oleh Microsoft Excel dalam mode <em>Web Page Frameset</em>. Data tabel siswa Anda sebenarnya tersimpan di dalam folder pendukung di komputer Anda pada berkas:
          <br><strong style="background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; display: inline-block; margin-top: 6px; font-family: monospace;">${targetFile}</strong>
        </p>
        <div style="background: #ffffff; border: 1px solid #fde68a; border-radius: 6px; padding: 12px 14px; margin-bottom: 14px; font-size: 0.85rem; color: #451a03; line-height: 1.6;">
          <strong>Pilih salah satu cara tercepat untuk melanjutkan:</strong>
          <ol style="margin: 6px 0 0 18px; padding: 0;">
            <li style="margin-bottom: 6px;"><strong>Opsi 1 (Paling Cepat): Salin-Tempel dari Excel</strong><br>
              Buka file Anda di Microsoft Excel, blok seluruh tabel siswa (tekan <code>Ctrl+C</code>), lalu klik tombol di bawah untuk menempel (<code>Ctrl+V</code>) di Tab 2.
            </li>
            <li style="margin-bottom: 6px;"><strong>Opsi 2: Pilih Berkas sheet001.htm</strong><br>
              Klik kembali area unggah file, buka folder pendukung <code style="background: #f1f5f9; padding: 2px 5px; border-radius: 3px;">..._files</code> di komputer Anda, lalu pilih berkas <strong>sheet001.htm</strong>. Sistem akan langsung memprosesnya.
            </li>
            <li><strong>Opsi 3: Unduh Format Baru</strong><br>
              Unduh kembali template dengan mengklik tombol <strong>Format Excel (.xls)</strong> di tab 3 yang telah diperbarui ke format SpreadsheetML mandiri (tanpa frameset).
            </li>
          </ol>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="switchSiswaImportTab('paste')">
            <svg class="icon" viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
            Buka Tab Salin-Tempel (Copy-Paste)
          </button>
          <button class="btn btn-outline" onclick="triggerSiswaFileInput()">
            Pilih Berkas Lain / sheet001.htm
          </button>
        </div>
      </div>
    `;
  }
  showToast("File ini adalah berkas frameset Excel. Gunakan tab Salin-Tempel atau pilih sheet001.htm.", "warning", 8000);
}

function processSiswaPastedText() {
  const textarea = document.getElementById("siswaPasteTextarea");
  if (!textarea || !textarea.value.trim()) {
    showToast("Kotak teks tempel masih kosong. Salin baris tabel dari Excel terlebih dahulu.", "danger");
    return;
  }
  try {
    parseTextSiswaData(textarea.value, "Teks Hasil Tempel");
  } catch (e) {
    showToast("Gagal memproses teks tempel: " + e.message, "danger");
  }
}

function processRawSiswaRows(rows, sourceName) {
  if (!rows || rows.length === 0) {
    showToast("Tidak ada baris data yang ditemukan.", "danger");
    return;
  }

  // 1. Deteksi Baris Header Secara Cerdas
  let headerRowIdx = -1;
  let colIdx = {
    nis: -1,
    nisn: -1,
    nama: -1,
    jk: -1,
    ttl: -1,
    agama: -1,
    jurusan: -1,
    alamat: -1,
    ayah: -1,
    pekerjaanAyah: -1,
    ibu: -1,
    pekerjaanIbu: -1,
    telepon: -1,
    sekolahAsal: -1
  };

  for (let r = 0; r < Math.min(15, rows.length); r++) {
    const rawRow = rows[r];
    if (!rawRow) continue;

    const filled = rawRow.filter(c => String(c).trim() !== "");
    if (filled.length < 3) continue;

    const row = rawRow.map(c => String(c).toLowerCase().trim());
    const hasNama = row.some(c => (c.includes("nama") || c.includes("siswa") || c.includes("peserta")) && !c.includes("ayah") && !c.includes("ibu") && !c.includes("ortu"));
    const hasNis = row.some(c => c.includes("nis") || c === "no induk" || c.includes("nomor induk"));
    const hasJk = row.some(c => c.includes("jk") || c.includes("kelamin") || c.includes("gender") || c === "l/p" || c === "lp");

    if (hasNama && (hasNis || hasJk || row.some(c => c.includes("ttl") || c.includes("lahir") || c.includes("agama")))) {
      headerRowIdx = r;
      row.forEach((col, idx) => {
        const cleanCol = col.replace(/[^a-z0-9]/g, "");
        if (cleanCol.includes("nisn")) {
          colIdx.nisn = idx;
        } else if (cleanCol === "nis" || cleanCol.includes("noinduk") || cleanCol.includes("nomorinduk") || (cleanCol.includes("induk") && !cleanCol.includes("buku") && !cleanCol.includes("data"))) {
          colIdx.nis = idx;
        } else if (cleanCol.includes("ayah") || cleanCol.includes("bapak")) {
          colIdx.ayah = idx;
        } else if (cleanCol.includes("ibu")) {
          colIdx.ibu = idx;
        } else if ((cleanCol.includes("nama") || cleanCol.includes("siswa") || cleanCol.includes("peserta")) && !cleanCol.includes("ayah") && !cleanCol.includes("ibu") && !cleanCol.includes("ortu") && !cleanCol.includes("sekolah")) {
          if (colIdx.nama === -1) colIdx.nama = idx;
        } else if (cleanCol.includes("jk") || cleanCol.includes("kelamin") || cleanCol.includes("gender") || cleanCol.includes("sex") || cleanCol === "lp") {
          colIdx.jk = idx;
        } else if (cleanCol.includes("ttl") || cleanCol.includes("tanggallahir") || cleanCol.includes("tempat") || cleanCol.includes("lahir")) {
          colIdx.ttl = idx;
        } else if (cleanCol.includes("agama")) {
          colIdx.agama = idx;
        } else if (cleanCol.includes("jurusan") || cleanCol.includes("keahlian") || cleanCol.includes("prodi") || cleanCol.includes("program")) {
          colIdx.jurusan = idx;
        } else if (cleanCol.includes("alamat") || cleanCol.includes("tinggal")) {
          colIdx.alamat = idx;
        } else if (cleanCol.includes("pekerjaan")) {
          if (cleanCol.includes("ibu")) colIdx.pekerjaanIbu = idx;
          else colIdx.pekerjaanAyah = idx;
        } else if (cleanCol.includes("telepon") || cleanCol.includes("telp") || cleanCol.includes("hp") || cleanCol.includes("wa") || cleanCol.includes("kontak") || cleanCol.includes("handphone")) {
          colIdx.telepon = idx;
        } else if (cleanCol.includes("asal") || cleanCol.includes("smp") || cleanCol.includes("sekolah")) {
          colIdx.sekolahAsal = idx;
        }
      });
      break;
    }
  }

  // Jika tidak ditemukan baris header, gunakan pemetaan default (sesuai template Buku Induk)
  const dataStartRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 0;
  if (headerRowIdx === -1) {
    colIdx = {
      nis: 1, nisn: 2, nama: 3, jk: 4, ttl: 5, agama: 6, jurusan: 7, alamat: 8, ayah: 9, pekerjaanAyah: 10, ibu: 11, pekerjaanIbu: 12, telepon: 13, sekolahAsal: 14
    };
  } else if (colIdx.nama === -1) {
    colIdx.nama = 3;
  }

  const candidates = [];
  for (let r = dataStartRow; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;

    const getVal = (idx) => (idx !== -1 && row[idx] !== undefined) ? String(row[idx]).trim() : "";

    let rawNama = getVal(colIdx.nama);
    if (!rawNama) {
      row.forEach((cell, ci) => {
        const str = String(cell).trim();
        if (ci !== colIdx.nis && ci !== colIdx.nisn && isNaN(str) && str.length > 3 && !rawNama) {
          rawNama = str;
        }
      });
    }

    if (!rawNama) continue;

    const lowerNama = rawNama.toLowerCase();
    if (lowerNama.includes("nama") || lowerNama.includes("peserta didik") || lowerNama.includes("kementerian") || lowerNama.includes("buku induk")) {
      continue;
    }

    let rawNis = getVal(colIdx.nis);
    let rawNisn = getVal(colIdx.nisn);
    let rawJk = getVal(colIdx.jk).toUpperCase();
    let rawTtl = getVal(colIdx.ttl);
    let rawAgama = getVal(colIdx.agama);
    let rawJurusan = getVal(colIdx.jurusan);
    let rawAlamat = getVal(colIdx.alamat);
    let rawAyah = getVal(colIdx.ayah);
    let rawPekerjaanAyah = getVal(colIdx.pekerjaanAyah);
    let rawIbu = getVal(colIdx.ibu);
    let rawPekerjaanIbu = getVal(colIdx.pekerjaanIbu);
    let rawTelepon = getVal(colIdx.telepon);
    let rawSekolahAsal = getVal(colIdx.sekolahAsal);

    if (rawJk.startsWith("L") || rawJk.includes("LAKI") || rawJk.includes("PRIA")) {
      rawJk = "L";
    } else if (rawJk.startsWith("P") || rawJk.includes("PEREMPUAN") || rawJk.includes("WANITA")) {
      rawJk = "P";
    } else {
      rawJk = "L";
    }

    if (rawAyah.includes("/")) {
      const parts = rawAyah.split("/");
      rawAyah = parts[0].trim();
      if (!rawIbu && parts[1]) rawIbu = parts[1].trim();
    }

    if (!rawAgama) rawAgama = "Islam";
    if (!rawJurusan) rawJurusan = "Desain Komunikasi Visual (DKV)";
    if (!rawNis) rawNis = String(474 + candidates.length);

    candidates.push({
      nama: rawNama,
      nis: rawNis,
      nisn: rawNisn,
      jk: rawJk,
      ttl: rawTtl || "-",
      agama: rawAgama,
      jurusan: rawJurusan,
      alamat: rawAlamat || "-",
      namaAyah: rawAyah || "-",
      pekerjaanAyah: rawPekerjaanAyah || "-",
      namaIbu: rawIbu || "-",
      pekerjaanIbu: rawPekerjaanIbu || "-",
      telepon: rawTelepon || "-",
      sekolahAsal: rawSekolahAsal || "-"
    });
  }

  if (candidates.length === 0) {
    showToast("Tidak ada data siswa yang valid dalam file atau teks tersebut.", "danger");
    return;
  }

  parsedSiswaImportList = candidates;
  renderSiswaImportPreview(candidates, sourceName);
}

function renderSiswaImportPreview(candidates, sourceName) {
  const container = document.getElementById("siswaImportPreviewContainer");
  if (!container) return;

  const modeReplace = document.getElementById("siswaModeReplace") ? document.getElementById("siswaModeReplace").checked : true;

  let existCount = 0;
  let newCount = 0;
  candidates.forEach(c => {
    if (students.some(s => s.nis === c.nis || (c.nisn && s.nisn === c.nisn))) {
      existCount++;
    } else {
      newCount++;
    }
  });

  let html = `
    <div style="background: #ffffff; border: 1.5px solid #38bdf8; border-radius: 8px; padding: 16px; box-shadow: var(--shadow-md);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">
        <div>
          <div style="font-weight: 700; color: #1e3a8a; font-size: 1rem;">
            ${ICONS.check} Pratinjau: ${candidates.length} Data Siswa Terdeteksi
          </div>
          <div style="font-size: 0.82rem; color: #64748b;">
            Sumber: <strong>${sourceName}</strong> | Mode: <span class="badge ${modeReplace ? 'badge-primary' : 'badge-warning'}" style="font-size: 0.75rem; padding: 2px 8px;">${modeReplace ? 'Timpa Seluruh Siswa' : 'Gabungkan / Perbarui'}</span>
          </div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-outline btn-sm" onclick="cancelSiswaImportPreview()">
            Batal
          </button>
          <button class="btn btn-primary" onclick="applySiswaImport()">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            Terapkan &amp; Simpan ${candidates.length} Siswa
          </button>
        </div>
      </div>

      <div style="display: flex; gap: 10px; margin-bottom: 12px; font-size: 0.82rem; flex-wrap: wrap;">
        <span class="summary-pill success">${ICONS.check} ${candidates.length} Siswa Siap Diimpor</span>
        ${existCount > 0 ? `<span class="summary-pill info">${existCount} Siswa Cocok dengan NIS/NISN yang Ada</span>` : ''}
        ${newCount > 0 ? `<span class="summary-pill warning">${newCount} Siswa Baru</span>` : ''}
      </div>

      <div class="table-responsive" style="max-height: 340px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 6px;">
        <table class="custom-table" style="font-size: 0.82rem; margin-bottom: 0;">
          <thead style="position: sticky; top: 0; z-index: 2;">
            <tr>
              <th style="width: 35px;">No</th>
              <th>Nama Lengkap Peserta Didik</th>
              <th style="width: 60px;">NIS</th>
              <th style="width: 90px;">NISN</th>
              <th style="width: 45px;">JK</th>
              <th>Tempat, Tanggal Lahir</th>
              <th style="width: 70px;">Agama</th>
              <th>Program Keahlian</th>
              <th>Alamat</th>
              <th>Orang Tua</th>
              <th style="width: 90px;">No. HP</th>
            </tr>
          </thead>
          <tbody>
            ${candidates.map((c, i) => {
              const isMatch = students.some(s => s.nis === c.nis || (c.nisn && s.nisn === c.nisn));
              return `
                <tr style="${isMatch ? 'background: #f8fafc;' : ''}">
                  <td class="text-center font-bold">${i + 1}</td>
                  <td><strong>${c.nama}</strong> ${isMatch ? '<span style="font-size: 0.7rem; color: #0284c7; font-weight: normal;">(Ada)</span>' : ''}</td>
                  <td class="text-center">${c.nis}</td>
                  <td class="text-center">${c.nisn || '-'}</td>
                  <td class="text-center"><span class="badge ${c.jk === 'L' ? 'badge-primary' : 'badge-danger'}" style="padding: 1px 6px;">${c.jk}</span></td>
                  <td>${c.ttl}</td>
                  <td class="text-center">${c.agama}</td>
                  <td>${c.jurusan}</td>
                  <td>${c.alamat}</td>
                  <td>${c.namaAyah} / ${c.namaIbu}</td>
                  <td class="text-center">${c.telepon}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div style="font-size: 0.78rem; color: #64748b; margin-top: 8px;">
        Periksa kembali daftar siswa di atas. Klik tombol <strong>"Terapkan &amp; Simpan Siswa"</strong> untuk memasukkan seluruh siswa ke dalam rapor.
      </div>
    </div>
  `;

  container.innerHTML = html;
}

function cancelSiswaImportPreview() {
  parsedSiswaImportList = null;
  const container = document.getElementById("siswaImportPreviewContainer");
  if (container) {
    container.innerHTML = `
      <div style="text-align: center; padding: 24px; color: #94a3b8; font-size: 0.88rem; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px;">
        Pratinjau dibatalkan. Silakan pilih file Excel (.xlsx / .xls), CSV, atau tempel teks kembali.
      </div>
    `;
  }
}

function applySiswaImport() {
  if (!parsedSiswaImportList || parsedSiswaImportList.length === 0) {
    showToast("Belum ada data siswa yang diproses untuk diimpor.", "danger");
    return;
  }

  const modeReplace = document.getElementById("siswaModeReplace") ? document.getElementById("siswaModeReplace").checked : true;

  if (modeReplace) {
    showCustomConfirm(
      "Ganti Seluruh Siswa Kelas Ini",
      `Apakah Anda yakin ingin MENGGANTI SELURUH DAFTAR SISWA saat ini (${students.length} siswa) dengan ${parsedSiswaImportList.length} siswa yang baru diimpor?\n\nSemua nilai dan lembar rapor akan disiapkan otomatis untuk daftar siswa baru ini.`,
      () => {
        executeReplaceSiswaImport();
      },
      "Ya, Ganti Seluruh Siswa",
      "primary"
    );
  } else {
    executeMergeSiswaImport();
  }
}

function executeReplaceSiswaImport() {
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A", tingkat: "XI", jurusan: "Desain Komunikasi Visual (DKV)" };
  const newStudents = parsedSiswaImportList.map((cand, idx) => {
    const st = {
      no: idx + 1,
      nama: cand.nama,
      nis: cand.nis || String(474 + idx),
      nisn: cand.nisn || "",
      ttl: cand.ttl || "-",
      jk: cand.jk || "L",
      agama: cand.agama || "Islam",
      statusKeluarga: "Anak Kandung",
      anakKe: 1,
      alamat: cand.alamat || "-",
      telepon: cand.telepon || "-",
      sekolahAsal: cand.sekolahAsal || "-",
      namaAyah: cand.namaAyah || "-",
      namaIbu: cand.namaIbu || "-",
      pekerjaanAyah: cand.pekerjaanAyah || "-",
      pekerjaanIbu: cand.pekerjaanIbu || "-",
      alamatOrtu: cand.alamat || "-",
      jurusan: (cand.jurusan && cand.jurusan !== "-") ? cand.jurusan : (curClass.jurusan || "Desain Komunikasi Visual (DKV)"),
      nilai: {},
      capaian: {},
      ekskul: [
        { nama: (ekskulList[0] && ekskulList[0].nama) || "HIZBUL WATHAN", predikat: "B", keterangan: "Aktif dalam kepanduan" },
        { nama: (ekskulList[1] && ekskulList[1].nama) || "TAPAK SUCI", predikat: "B", keterangan: "BAIK" },
        { nama: (ekskulList[2] && ekskulList[2].nama) || "TAHFIDZ", predikat: "-", keterangan: "-" },
        { nama: (ekskulList[3] && ekskulList[3].nama) || "", kode: "EKS4", defaultKeterangan: "-" }
      ],
      absensi: { sakit: 0, izin: 0, alpa: 0 },
      kenaikan: getDefaultKenaikanText(curClass.tingkat),
      catatanWali: "Selamat atas hasil belajarmu. Tingkatkan kedisiplinan dan semangat belajar di semester berikutnya.",
      rankingManual: null
    };

    mapelList.forEach(m => {
      st.nilai[m.id] = 80;
    });

    return st;
  });

  students = newStudents;
  activeStudentIndex = 0;
  calculateAllStats();
  persistData();
  renderAll();
  closeImportSiswaModal();
  showToast(`Berhasil menerapkan database baru dengan ${students.length} siswa di ${curClass.nama}!`);
}

function executeMergeSiswaImport() {
  let addedCount = 0;
  let updatedCount = 0;

  parsedSiswaImportList.forEach((cand) => {
    let existing = students.find(s => s.nis === cand.nis || (cand.nisn && s.nisn === cand.nisn));
    if (existing) {
      if (cand.nama) existing.nama = cand.nama;
      if (cand.nisn) existing.nisn = cand.nisn;
      if (cand.jk) existing.jk = cand.jk;
      if (cand.ttl && cand.ttl !== "-") existing.ttl = cand.ttl;
      if (cand.agama) existing.agama = cand.agama;
      if (cand.jurusan && cand.jurusan !== "-") existing.jurusan = cand.jurusan;
      if (cand.alamat && cand.alamat !== "-") existing.alamat = cand.alamat;
      if (cand.namaAyah && cand.namaAyah !== "-") existing.namaAyah = cand.namaAyah;
      if (cand.pekerjaanAyah && cand.pekerjaanAyah !== "-") existing.pekerjaanAyah = cand.pekerjaanAyah;
      if (cand.namaIbu && cand.namaIbu !== "-") existing.namaIbu = cand.namaIbu;
      if (cand.pekerjaanIbu && cand.pekerjaanIbu !== "-") existing.pekerjaanIbu = cand.pekerjaanIbu;
      if (cand.telepon && cand.telepon !== "-") existing.telepon = cand.telepon;
      if (cand.sekolahAsal && cand.sekolahAsal !== "-") existing.sekolahAsal = cand.sekolahAsal;
      updatedCount++;
    } else {
      const newSt = {
        no: students.length + 1,
        nama: cand.nama,
        nis: cand.nis,
        nisn: cand.nisn || "",
        ttl: cand.ttl || "-",
        jk: cand.jk || "L",
        agama: cand.agama || "Islam",
        statusKeluarga: "Anak Kandung",
        anakKe: 1,
        alamat: cand.alamat || "-",
        telepon: cand.telepon || "-",
        sekolahAsal: cand.sekolahAsal || "-",
        namaAyah: cand.namaAyah || "-",
        namaIbu: cand.namaIbu || "-",
        pekerjaanAyah: cand.pekerjaanAyah || "-",
        pekerjaanIbu: cand.pekerjaanIbu || "-",
        alamatOrtu: cand.alamat || "-",
        jurusan: cand.jurusan || "Desain Komunikasi Visual (DKV)",
        nilai: {},
        capaian: {},
        ekskul: [
          { nama: (ekskulList[0] && ekskulList[0].nama) || "HIZBUL WATHAN", predikat: "B", keterangan: "Aktif dalam kepanduan" },
          { nama: (ekskulList[1] && ekskulList[1].nama) || "TAPAK SUCI", predikat: "B", keterangan: "BAIK" },
          { nama: (ekskulList[2] && ekskulList[2].nama) || "TAHFIDZ", predikat: "-", keterangan: "-" },
          { nama: (ekskulList[3] && ekskulList[3].nama) || "", kode: "EKS4", defaultKeterangan: "-" }
        ],
        absensi: { sakit: 0, izin: 0, alpa: 0 },
        kenaikan: getDefaultKenaikanText((classList.find(c => c.id === activeClassId) || {}).tingkat || "X"),
        catatanWali: "Selamat atas hasil belajarmu. Tingkatkan kedisiplinan dan semangat belajar di semester berikutnya.",
        rankingManual: null
      };
      mapelList.forEach(m => {
        newSt.nilai[m.id] = 80;
      });
      students.push(newSt);
      addedCount++;
    }
  });

  students.forEach((s, i) => s.no = i + 1);
  if (activeStudentIndex >= students.length) activeStudentIndex = 0;

  calculateAllStats();
  persistData();
  renderAll();
  closeImportSiswaModal();
  showToast(`Impor gabung selesai: ${addedCount} siswa baru ditambahkan, ${updatedCount} siswa diperbarui.`);
}

function downloadTemplateSiswaExcel() {
  const fileName = "TEMPLATE_IMPORT_DATA_SISWA_SMK_MUHAMMADIYAH.xls";
  const sampleData = [
    { no: 1, nis: "474", nisn: "3102173150", nama: "Adam Putra Setiawan", jk: "L", ttl: "Denpasar, 14 Mei 2008", agama: "Islam", jurusan: "Desain Komunikasi Visual (DKV)", alamat: "Jl. Teuku Umar Barat No. 25, Denpasar", ayah: "Setiawan", pekAyah: "Wiraswasta", ibu: "Siti Rahmawati", pekIbu: "Ibu Rumah Tangga", telp: "081234567891", smp: "SMP Muhammadiyah 1 Denpasar" },
    { no: 2, nis: "475", nisn: "108095877", nama: "Alvino Gitara", jk: "L", ttl: "Denpasar, 20 Juni 2008", agama: "Islam", jurusan: "Desain Komunikasi Visual (DKV)", alamat: "Jl. Gunung Agung No. 12, Denpasar", ayah: "Gitara", pekAyah: "Karyawan Swasta", ibu: "Nurul", pekIbu: "Guru", telp: "081234567892", smp: "SMP Muhammadiyah 2 Denpasar" },
    { no: 3, nis: "476", nisn: "3103456789", nama: "Ayu Lestari", jk: "P", ttl: "Denpasar, 10 Maret 2008", agama: "Islam", jurusan: "Desain Komunikasi Visual (DKV)", alamat: "Jl. Diponegoro No. 44, Denpasar", ayah: "Lestari", pekAyah: "PNS", ibu: "Wayan Sukma", pekIbu: "Pedagang", telp: "081234567893", smp: "SMP Negeri 2 Denpasar" }
  ];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\r\n' +
    '<?mso-application progid="Excel.Sheet"?>\r\n' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
    ' xmlns:o="urn:schemas-microsoft-com:office:office"\r\n' +
    ' xmlns:x="urn:schemas-microsoft-com:office:excel"\r\n' +
    ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
    ' xmlns:html="http://www.w3.org/TR/REC-html40">\r\n' +
    ' <Styles>\r\n' +
    '  <Style ss:ID="Default" ss:Name="Normal">\r\n' +
    '   <Alignment ss:Vertical="Center"/>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="11"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="H1">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#1E3A8A"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="H2">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10" ss:Italic="1" ss:Color="#475569"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="TH">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>\r\n' +
    '   <Borders>\r\n' +
    '    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '   </Borders>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>\r\n' +
    '   <Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="CellData">\r\n' +
    '   <Borders>\r\n' +
    '    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '   </Borders>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="CellCenterText">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
    '   <Borders>\r\n' +
    '    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '   </Borders>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
    '   <NumberFormat ss:Format="@"/>\r\n' +
    '  </Style>\r\n' +
    ' </Styles>\r\n' +
    ' <Worksheet ss:Name="Template Siswa">\r\n' +
    '  <Table ss:DefaultRowHeight="20">\r\n' +
    '   <Column ss:Width="30"/>\r\n' +
    '   <Column ss:Width="65"/>\r\n' +
    '   <Column ss:Width="95"/>\r\n' +
    '   <Column ss:Width="200"/>\r\n' +
    '   <Column ss:Width="50"/>\r\n' +
    '   <Column ss:Width="150"/>\r\n' +
    '   <Column ss:Width="80"/>\r\n' +
    '   <Column ss:Width="180"/>\r\n' +
    '   <Column ss:Width="200"/>\r\n' +
    '   <Column ss:Width="140"/>\r\n' +
    '   <Column ss:Width="120"/>\r\n' +
    '   <Column ss:Width="140"/>\r\n' +
    '   <Column ss:Width="120"/>\r\n' +
    '   <Column ss:Width="110"/>\r\n' +
    '   <Column ss:Width="160"/>\r\n' +
    '   <Row ss:Height="24">\r\n' +
    '    <Cell ss:MergeAcross="14" ss:StyleID="H1"><Data ss:Type="String">FORMAT BLANKO IMPOR DATA INDUK SISWA</Data></Cell>\r\n' +
    '   </Row>\r\n' +
    '   <Row ss:Height="18">\r\n' +
    '    <Cell ss:MergeAcross="14" ss:StyleID="H2"><Data ss:Type="String">' + (schoolInfo.namaSekolah || "SMK MUHAMMADIYAH DENPASAR").toUpperCase() + '</Data></Cell>\r\n' +
    '   </Row>\r\n' +
    '   <Row ss:Height="16">\r\n' +
    '    <Cell ss:MergeAcross="14" ss:StyleID="H2"><Data ss:Type="String">Petunjuk: Jangan mengubah nama judul kolom pada baris ke-4. Format teks aktif agar angka 0 tidak hilang.</Data></Cell>\r\n' +
    '   </Row>\r\n' +
    '   <Row ss:Height="26">\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">No</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">NIS</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">NISN</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Lengkap Peserta Didik</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Jenis Kelamin</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Tempat, Tanggal Lahir</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Agama</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Program Keahlian</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Alamat Tempat Tinggal</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Ayah</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Pekerjaan Ayah</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Ibu</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Pekerjaan Ibu</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">No. Telepon / HP</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Sekolah Asal</Data></Cell>\r\n' +
    '   </Row>\r\n';

  sampleData.forEach(s => {
    xml += '   <Row ss:Height="20">\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + s.no + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + s.nis + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + s.nisn + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.nama + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + s.jk + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.ttl + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + s.agama + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.jurusan + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.alamat + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.ayah + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.pekAyah + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.ibu + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.pekIbu + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + s.telp + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.smp + '</Data></Cell>\r\n' +
      '   </Row>\r\n';
  });

  xml += '  </Table>\r\n </Worksheet>\r\n</Workbook>';

  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Template Excel Data Siswa berhasil diunduh (" + fileName + ")");
}

function downloadTemplateSiswaCSV() {
  const fileName = "TEMPLATE_IMPORT_DATA_SISWA_SMK_MUHAMMADIYAH.csv";
  const headers = [
    "No", "NIS", "NISN", "Nama Lengkap Peserta Didik", "Jenis Kelamin (L/P)",
    "Tempat Tanggal Lahir", "Agama", "Program Keahlian", "Alamat",
    "Nama Ayah", "Pekerjaan Ayah", "Nama Ibu", "Pekerjaan Ibu", "No HP", "Sekolah Asal"
  ];
  const rows = [
    ["1", "474", "3102173150", "Adam Putra Setiawan", "L", "Denpasar, 14 Mei 2008", "Islam", "Desain Komunikasi Visual (DKV)", "Jl. Teuku Umar Barat No. 25, Denpasar", "Setiawan", "Wiraswasta", "Siti Rahmawati", "Ibu Rumah Tangga", "081234567891", "SMP Muhammadiyah 1 Denpasar"],
    ["2", "475", "108095877", "Alvino Gitara", "L", "Denpasar, 20 Juni 2008", "Islam", "Desain Komunikasi Visual (DKV)", "Jl. Gunung Agung No. 12, Denpasar", "Gitara", "Karyawan Swasta", "Nurul", "Guru", "081234567892", "SMP Muhammadiyah 2 Denpasar"],
    ["3", "476", "3103456789", "Ayu Lestari", "P", "Denpasar, 10 Maret 2008", "Islam", "Desain Komunikasi Visual (DKV)", "Jl. Diponegoro No. 44, Denpasar", "Lestari", "PNS", "Wayan Sukma", "Pedagang", "081234567893", "SMP Negeri 2 Denpasar"]
  ];

  let csvContent = headers.join(";") + "\r\n";
  rows.forEach(r => {
    csvContent += r.map(val => `"${val.replace(/"/g, '""')}"`).join(";") + "\r\n";
  });

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast("Template CSV Data Siswa berhasil diunduh (" + fileName + ")");
}

// Buka Modal Edit Nilai Siswa
function openEditNilaiModal(nis, focusSection) {
  const cleanNis = String(nis !== undefined && nis !== null ? nis : "").trim();
  const student = students.find(s => String(s.nis).trim() === cleanNis);
  if (!student) {
    showToast("Data siswa tidak ditemukan.", "danger");
    return;
  }
  if (!student.nilai) student.nilai = {};
  if (!student.capaian) student.capaian = {};

  const modalBody = document.getElementById("nilaiModalBody");
  const modalTitle = document.getElementById("nilaiModalTitle");
  if (!modalBody || !modalTitle) return;

  modalTitle.textContent = `Update Nilai & Ekstra: ${student.nama} (${student.nis})`;

  let scoreInputs = "";
  mapelList.forEach(m => {
    const val = student.nilai[m.id] !== undefined ? student.nilai[m.id] : 75;
    const cap = student.capaian[m.id] || "";
    scoreInputs += `
      <div style="border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 12px; background: #fbfcfe;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <label style="font-weight: 700; color: #1e3a8a;">${m.nama} (${m.kelompok === 'A' ? 'Umum' : 'Kejuruan'})</label>
            <button type="button" class="btn btn-outline btn-sm" style="padding: 1px 6px; font-size: 0.7rem;" onclick="openEditMapelModal()" title="Edit Nama Mata Pelajaran">${ICONS.edit} Ganti Nama</button>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 0.8rem; color: #64748b;">Nilai Akhir:</span>
            <input type="number" id="score_${m.id}" class="form-control" value="${val}" min="0" max="100" style="width: 80px; text-align: center; font-weight: bold;">
          </div>
        </div>
        <div class="form-group">
          <label style="font-size: 0.78rem; color: #475569;">Deskripsi Capaian Kompetensi:</label>
          <textarea id="capaian_${m.id}" class="form-control" style="min-height: 55px; font-size: 0.82rem;">${cap}</textarea>
        </div>
      </div>
    `;
  });

  // Ekstrakurikuler Siswa (4 Ekstra)
  let ekskulInputs = "";
  for (let i = 0; i < 4; i++) {
    const ek = student.ekskul && student.ekskul[i] ? student.ekskul[i] : { nama: "", predikat: "-", keterangan: "-" };
    const defaultName = ekskulList[i]?.nama || "";
    const currentName = ek.nama || defaultName;
    const placeholder = i === 3 ? "Ekstra 4: Nama Kegiatan (Kosong / Pilihan)" : `Nama Ekstrakurikuler ${i + 1}`;

    ekskulInputs += `
      <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; margin-bottom: 8px;">
        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <div style="width: 25px; font-weight: bold; color: #1e3a8a;">${i + 1}.</div>
          <div style="flex: 2; min-width: 180px;" class="form-group">
            <label style="font-size: 0.75rem; color: #475569;">Nama Kegiatan Ekstrakurikuler</label>
            <input type="text" id="modal_ekskul_nama_${i}" class="form-control" value="${currentName}" placeholder="${placeholder}">
          </div>
          <div style="width: 120px;" class="form-group">
            <label style="font-size: 0.75rem; color: #475569;">Predikat Nilai</label>
            <select id="modal_ekskul_pred_${i}" class="form-control" style="font-weight: bold; text-align: center;">
              <option value="-" ${ek.predikat === '-' ? 'selected' : ''}>- (Kosong)</option>
              <option value="A" ${ek.predikat === 'A' ? 'selected' : ''}>A (Sangat Baik)</option>
              <option value="B" ${ek.predikat === 'B' ? 'selected' : ''}>B (Baik)</option>
              <option value="C" ${ek.predikat === 'C' ? 'selected' : ''}>C (Cukup)</option>
              <option value="D" ${ek.predikat === 'D' ? 'selected' : ''}>D (Kurang)</option>
            </select>
          </div>
          <div style="flex: 2; min-width: 180px;" class="form-group">
            <label style="font-size: 0.75rem; color: #475569;">Keterangan Keikutsertaan</label>
            <input type="text" id="modal_ekskul_ket_${i}" class="form-control" value="${ek.keterangan || '-'}" placeholder="Contoh: BAIK / Cukup aktif">
          </div>
        </div>
      </div>
    `;
  }

  modalBody.innerHTML = `
    <input type="hidden" id="nilaiActiveNis" value="${student.nis}">

    <!-- Navigasi Cepat Bagian Nilai & Ekstra -->
    <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0;">
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('nilaiSectionAbsensi')?.scrollIntoView({behavior:'smooth', block:'start'})">Absensi &amp; Kenaikan</button>
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('nilaiSectionEkskul')?.scrollIntoView({behavior:'smooth', block:'start'})">Ekstrakurikuler</button>
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('nilaiSectionDudi')?.scrollIntoView({behavior:'smooth', block:'start'})">PKL / DU/DI</button>
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('nilaiSectionCatatan')?.scrollIntoView({behavior:'smooth', block:'start'})">Catatan Wali</button>
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('nilaiSectionMapel')?.scrollIntoView({behavior:'smooth', block:'start'})">Nilai Mapel (${mapelList.length})</button>
    </div>

    <div id="nilaiSectionAbsensi" style="display: flex; gap: 16px; margin-bottom: 16px; background: #e0f2fe; padding: 12px 16px; border-radius: 8px; flex-wrap: wrap;">
      <div class="form-group" style="width: 110px;">
        <label>Sakit (Hari)</label>
        <input type="number" id="absenSakit" class="form-control" value="${student.absensi?.sakit ?? 0}" min="0">
      </div>
      <div class="form-group" style="width: 110px;">
        <label>Izin (Hari)</label>
        <input type="number" id="absenIzin" class="form-control" value="${student.absensi?.izin ?? 0}" min="0">
      </div>
      <div class="form-group" style="width: 110px;">
        <label>Alpa (Hari)</label>
        <input type="number" id="absenAlpa" class="form-control" value="${student.absensi?.alpa ?? 0}" min="0">
      </div>
      <div class="form-group" style="flex: 1; min-width: 220px;">
        <label>Status Kenaikan Kelas</label>
        <input type="text" id="statusKenaikan" class="form-control" value="${student.kenaikan || 'Naik Ke kelas XI'}">
      </div>
    </div>

    <!-- Kegiatan Ekstrakurikuler (4) -->
    <div id="nilaiSectionEkskul" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
        <label style="font-weight: 700; color: #1e3a8a; font-size: 0.9rem; margin: 0;">Kegiatan Ekstrakurikuler (4 Slot Termasuk 1 Ekstra Kosong):</label>
        <button type="button" class="btn btn-outline btn-sm" onclick="openEditEkskulModal()">${ICONS.edit} Kelola Master Nama Ekstra</button>
      </div>
      ${ekskulInputs}
    </div>

    <!-- Data PKL / Mitra DU/DI -->
    <div id="nilaiSectionDudi" style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
      <label style="font-weight: 700; color: #1e3a8a; font-size: 0.85rem; margin-bottom: 8px; display: block;">Praktik Kerja Lapangan / Mitra DU/DI:</label>
      <div class="form-grid" style="margin-bottom: 0;">
        <div class="form-group">
          <label style="font-size: 0.78rem;">Nama Mitra DU/DI</label>
          <input type="text" id="dudiMitra" class="form-control" placeholder="Contoh: PT. Bali Media Grafika" value="${student.dudi?.mitra || '-'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.78rem;">Lokasi</label>
          <input type="text" id="dudiLokasi" class="form-control" placeholder="Contoh: Denpasar" value="${student.dudi?.lokasi || '-'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.78rem;">Lama (Bulan)</label>
          <input type="text" id="dudiLama" class="form-control" placeholder="Contoh: 3 Bulan" value="${student.dudi?.lama || '-'}">
        </div>
        <div class="form-group">
          <label style="font-size: 0.78rem;">Keterangan</label>
          <input type="text" id="dudiKeterangan" class="form-control" placeholder="Contoh: Sangat Baik" value="${student.dudi?.keterangan || '-'}">
        </div>
      </div>
    </div>

    <div id="nilaiSectionCatatan" class="form-group" style="margin-bottom: 20px;">
      <label>Catatan & Motivasi Wali Kelas:</label>
      <textarea id="waliNotes" class="form-control" rows="3">${student.catatanWali || ''}</textarea>
    </div>

    <div id="nilaiSectionMapel" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
      <h4 style="font-size: 1rem; color: #1e3a8a; margin: 0; font-weight: 700;">Daftar Mata Pelajaran & Capaian</h4>
      <button type="button" class="btn btn-outline btn-sm" onclick="openEditMapelModal()">${ICONS.edit} Edit Nama Semua Mapel</button>
    </div>
    ${scoreInputs}
  `;

  document.getElementById("nilaiModal").classList.add("active");
  if (focusSection === "ekskul") {
    setTimeout(() => {
      document.getElementById("nilaiSectionEkskul")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }
}

function closeNilaiModal() {
  document.getElementById("nilaiModal").classList.remove("active");
}

function saveStudentNilai() {
  const nis = document.getElementById("nilaiActiveNis").value;
  const student = students.find(s => s.nis === nis);
  if (!student) return;

  mapelList.forEach(m => {
    const scoreVal = parseFloat(document.getElementById(`score_${m.id}`).value) || 0;
    const capVal = document.getElementById(`capaian_${m.id}`).value.trim();
    student.nilai[m.id] = scoreVal;
    if (capVal) {
      student.capaian[m.id] = capVal;
    }
  });

  student.absensi = {
    sakit: parseInt(document.getElementById("absenSakit").value) || 0,
    izin: parseInt(document.getElementById("absenIzin").value) || 0,
    alpa: parseInt(document.getElementById("absenAlpa").value) || 0
  };

  // Simpan 4 Ekstrakurikuler Siswa
  student.ekskul = [];
  for (let i = 0; i < 4; i++) {
    const n = document.getElementById(`modal_ekskul_nama_${i}`) ? document.getElementById(`modal_ekskul_nama_${i}`).value.trim() : "";
    const p = document.getElementById(`modal_ekskul_pred_${i}`) ? document.getElementById(`modal_ekskul_pred_${i}`).value : "-";
    const k = document.getElementById(`modal_ekskul_ket_${i}`) ? document.getElementById(`modal_ekskul_ket_${i}`).value.trim() : "-";
    student.ekskul.push({
      nama: n,
      predikat: p,
      keterangan: k
    });
  }

  const dudiMitra = document.getElementById("dudiMitra") ? document.getElementById("dudiMitra").value.trim() : "-";
  const dudiLokasi = document.getElementById("dudiLokasi") ? document.getElementById("dudiLokasi").value.trim() : "-";
  const dudiLama = document.getElementById("dudiLama") ? document.getElementById("dudiLama").value.trim() : "-";
  const dudiKeterangan = document.getElementById("dudiKeterangan") ? document.getElementById("dudiKeterangan").value.trim() : "-";

  student.dudi = {
    mitra: dudiMitra,
    lokasi: dudiLokasi,
    lama: dudiLama,
    keterangan: dudiKeterangan
  };

  student.kenaikan = document.getElementById("statusKenaikan").value.trim();
  student.catatanWali = document.getElementById("waliNotes").value.trim();

  closeNilaiModal();
  persistData();
  renderAll();
}

// Pintasan dari tabel ke Cover
function selectAndGoToCover(nis) {
  const idx = students.findIndex(s => s.nis === nis);
  if (idx !== -1) {
    activeStudentIndex = idx;
    const studentSelect = document.getElementById("studentSelect");
    if (studentSelect) studentSelect.value = idx;
    renderCoverSheet();
    renderRaporSheet();
    renderKarakterSheet();
    renderP5Sheet();
    switchTab("sheet-cover");
  }
}

// Navigasi Siswa Sebelumnya / Berikutnya
function prevStudent() {
  if (!students || students.length === 0) {
    showToast("Belum ada data siswa di kelas ini.", "warning");
    return;
  }
  activeStudentIndex = (activeStudentIndex - 1 + students.length) % students.length;
  const studentSelect = document.getElementById("studentSelect");
  if (studentSelect) studentSelect.value = activeStudentIndex;
  renderCoverSheet();
  renderRaporSheet();
  renderKarakterSheet();
  renderP5Sheet();
}

function nextStudent() {
  if (!students || students.length === 0) {
    showToast("Belum ada data siswa di kelas ini.", "warning");
    return;
  }
  activeStudentIndex = (activeStudentIndex + 1) % students.length;
  const studentSelect = document.getElementById("studentSelect");
  if (studentSelect) studentSelect.value = activeStudentIndex;
  renderCoverSheet();
  renderRaporSheet();
  renderKarakterSheet();
  renderP5Sheet();
}

// Buka modal edit biodata untuk siswa yang sedang aktif dipilih
function openEditStudentModalForActive() {
  const student = students[activeStudentIndex] || students[0];
  if (!student) {
    showToast("Belum ada data siswa di kelas ini. Silakan tambah siswa terlebih dahulu.", "warning");
    return;
  }
  openEditStudentModal(student.nis);
}

// Buka modal edit nilai untuk siswa yang sedang aktif dipilih
function openEditNilaiModalForActive(focusSection) {
  const student = students[activeStudentIndex] || students[0];
  if (!student) {
    showToast("Belum ada data siswa di kelas ini. Silakan tambah siswa terlebih dahulu.", "warning");
    return;
  }
  openEditNilaiModal(student.nis, focusSection);
}

// ==========================================
// MODAL & PENGELOLAAN NAMA MATA PELAJARAN (CRUD)
// ==========================================
function syncMapelInputsFromDOM() {
  mapelList.forEach(m => {
    const namaElem = document.getElementById(`edit_mapel_nama_${m.id}`);
    const kodeElem = document.getElementById(`edit_mapel_kode_${m.id}`);
    const kelompokElem = document.getElementById(`edit_mapel_kelompok_${m.id}`);
    const kkmElem = document.getElementById(`edit_mapel_kkm_${m.id}`);

    if (namaElem && namaElem.value.trim()) m.nama = namaElem.value.trim();
    if (kodeElem && kodeElem.value.trim()) m.kode = kodeElem.value.trim().toUpperCase();
    if (kelompokElem) m.kelompok = kelompokElem.value;
    if (kkmElem) m.kkm = parseInt(kkmElem.value) || 75;
  });
}

function openEditMapelModal() {
  const modalBody = document.getElementById("mapelModalBody");
  if (!modalBody) return;

  let rowsHtml = "";
  mapelList.forEach((m, idx) => {
    rowsHtml += `
      <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
        <div style="display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap;">
          <div style="width: 28px; height: 38px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #1e3a8a; background: #e0e7ff; border-radius: 6px; font-size: 0.85rem;">
            ${idx + 1}
          </div>
          <div style="flex: 3; min-width: 200px;" class="form-group">
            <label style="font-size: 0.76rem; font-weight: 600; color: #334155;">Nama Mata Pelajaran</label>
            <input type="text" id="edit_mapel_nama_${m.id}" class="form-control" value="${m.nama}">
          </div>
          <div style="width: 95px;" class="form-group">
            <label style="font-size: 0.76rem; font-weight: 600; color: #334155;">Kode Leger</label>
            <input type="text" id="edit_mapel_kode_${m.id}" class="form-control" value="${m.kode || m.id.toUpperCase()}" style="text-align: center; font-weight: bold; text-transform: uppercase;">
          </div>
          <div style="width: 125px;" class="form-group">
            <label style="font-size: 0.76rem; font-weight: 600; color: #334155;">Kelompok</label>
            <select id="edit_mapel_kelompok_${m.id}" class="form-control">
              <option value="A" ${m.kelompok === 'A' ? 'selected' : ''}>A (Umum)</option>
              <option value="B" ${m.kelompok === 'B' ? 'selected' : ''}>B (Kejuruan)</option>
            </select>
          </div>
          <div style="width: 65px;" class="form-group">
            <label style="font-size: 0.76rem; font-weight: 600; color: #334155;">KKM</label>
            <input type="number" id="edit_mapel_kkm_${m.id}" class="form-control" value="${m.kkm || 75}" min="0" max="100" style="text-align: center;">
          </div>
          <div style="padding-bottom: 2px;">
            <button type="button" class="btn btn-danger btn-sm" onclick="deleteMapel('${m.id}')" title="Hapus mata pelajaran ${m.nama}" style="padding: 7px 10px; display: inline-flex; align-items: center; gap: 4px;">
              ${ICONS.trash} Hapus
            </button>
          </div>
        </div>
      </div>
    `;
  });

  modalBody.innerHTML = `
    <!-- Seksi Form Tambah Mapel Baru -->
    <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px;">
      <h4 style="margin: 0 0 10px 0; color: #166534; font-size: 0.95rem; font-weight: 700; display: flex; align-items: center; gap: 6px;">
        ${ICONS.plus} Tambah Mata Pelajaran Baru
      </h4>
      <div style="display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap;">
        <div style="flex: 3; min-width: 200px;" class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600; color: #166534;">Nama Mata Pelajaran</label>
          <input type="text" id="new_mapel_nama" class="form-control" placeholder="Contoh: Projek Kreatif &amp; Kewirausahaan (PKK)" style="background: #ffffff;">
        </div>
        <div style="width: 95px;" class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600; color: #166534;">Kode Leger</label>
          <input type="text" id="new_mapel_kode" class="form-control" placeholder="PKK" style="text-align: center; font-weight: bold; text-transform: uppercase; background: #ffffff;">
        </div>
        <div style="width: 125px;" class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600; color: #166534;">Kelompok</label>
          <select id="new_mapel_kelompok" class="form-control" style="background: #ffffff;">
            <option value="A">A (Umum)</option>
            <option value="B" selected>B (Kejuruan)</option>
          </select>
        </div>
        <div style="width: 65px;" class="form-group">
          <label style="font-size: 0.76rem; font-weight: 600; color: #166534;">KKM</label>
          <input type="number" id="new_mapel_kkm" class="form-control" value="75" min="0" max="100" style="text-align: center; background: #ffffff;">
        </div>
        <div style="padding-bottom: 2px;">
          <button type="button" class="btn btn-success" onclick="addNewMapel()" style="padding: 7px 14px; font-weight: 600; display: inline-flex; align-items: center; gap: 5px;">
            ${ICONS.plus} Tambah Mapel
          </button>
        </div>
      </div>
      <p style="font-size: 0.75rem; color: #15803d; margin: 8px 0 0 0;">
        * Mapel baru otomatis terintegrasi ke Sheet 3 (Leger Nilai), Sheet 4 (Rapor Siswa), Ekspor Excel (.xls), dan Portal Nilai Guru.
      </p>
    </div>

    <!-- Seksi Daftar Mapel Aktif -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 6px;">
      <h4 style="margin: 0; font-size: 0.95rem; color: #1e3a8a; font-weight: 700;">
        Daftar Mata Pelajaran Aktif (${mapelList.length} Mapel)
      </h4>
      <span style="font-size: 0.8rem; color: #64748b; background: #f1f5f9; padding: 2px 8px; border-radius: 4px;">
        Kelompok A (Umum): <strong>${mapelList.filter(m => m.kelompok === 'A').length}</strong> | Kelompok B (Kejuruan): <strong>${mapelList.filter(m => m.kelompok === 'B').length}</strong>
      </span>
    </div>
    <div style="max-height: 420px; overflow-y: auto; padding-right: 4px;">
      ${rowsHtml}
    </div>
  `;

  document.getElementById("mapelModal").classList.add("active");
}

function closeMapelModal() {
  document.getElementById("mapelModal").classList.remove("active");
}

function addNewMapel() {
  const namaInput = document.getElementById("new_mapel_nama");
  const kodeInput = document.getElementById("new_mapel_kode");
  const kelompokInput = document.getElementById("new_mapel_kelompok");
  const kkmInput = document.getElementById("new_mapel_kkm");

  const nama = namaInput ? namaInput.value.trim() : "";
  let kode = kodeInput ? kodeInput.value.trim().toUpperCase() : "";
  const kelompok = kelompokInput ? kelompokInput.value : "B";
  const kkm = parseInt(kkmInput?.value) || 75;

  if (!nama) {
    showToast("Silakan ketik nama mata pelajaran terlebih dahulu!", "warning");
    if (namaInput) namaInput.focus();
    return;
  }

  // Simpan input mapel yang sedang diedit agar tidak hilang
  syncMapelInputsFromDOM();

  // Generate ID unik berbasis nama
  let baseId = nama.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').substring(0, 15);
  if (!baseId) baseId = "mapel_" + Date.now().toString().slice(-4);
  let finalId = baseId;
  let counter = 1;
  while (mapelList.some(m => m.id === finalId)) {
    finalId = `${baseId}_${counter++}`;
  }

  if (!kode) {
    kode = finalId.substring(0, 6).toUpperCase();
  }

  const newMapel = {
    id: finalId,
    kode: kode,
    nama: nama,
    kelompok: kelompok,
    kkm: kkm
  };

  mapelList.push(newMapel);

  // Inisialisasi nilai dan capaian default untuk seluruh siswa di database
  students.forEach(st => {
    if (!st.nilai) st.nilai = {};
    if (!st.capaian) st.capaian = {};
    if (st.nilai[finalId] === undefined) st.nilai[finalId] = 75;
    if (st.capaian[finalId] === undefined) {
      st.capaian[finalId] = `Menunjukkan pemahaman yang baik dalam pembelajaran ${nama}.`;
    }
  });

  calculateAllStats();
  persistData();
  renderAll();
  openEditMapelModal();
  showToast(`Mata pelajaran "${nama}" (${kode}) berhasil ditambahkan!`);
}

function deleteMapel(id) {
  const mapel = mapelList.find(m => m.id === id);
  if (!mapel) return;

  if (mapelList.length <= 1) {
    showToast("Minimal harus tersisa 1 mata pelajaran!", "warning");
    return;
  }

  syncMapelInputsFromDOM();

  showCustomConfirm(
    "Hapus Mata Pelajaran",
    `Apakah Anda yakin ingin menghapus mata pelajaran "${mapel.nama}" (${mapel.kode || mapel.id})?\n\nNilai dan deskripsi capaian seluruh siswa untuk mapel ini akan dihapus dari leger dan rapor.`,
    () => {
      mapelList = mapelList.filter(m => m.id !== id);
      students.forEach(st => {
        if (st.nilai && st.nilai[id] !== undefined) delete st.nilai[id];
        if (st.capaian && st.capaian[id] !== undefined) delete st.capaian[id];
      });
      calculateAllStats();
      persistData();
      renderAll();
      openEditMapelModal();
      showToast(`Mata pelajaran "${mapel.nama}" berhasil dihapus.`);
    },
    "Hapus Mapel",
    "danger"
  );
}

function saveMapelNames() {
  syncMapelInputsFromDOM();
  closeMapelModal();
  calculateAllStats();
  persistData();
  renderAll();
  showToast("Seluruh pengaturan mata pelajaran berhasil disimpan!");
}

function resetDefaultMapel() {
  showCustomConfirm(
    "Reset Daftar Mata Pelajaran",
    "Kembalikan seluruh daftar mata pelajaran ke 14 mapel bawaan standar SMK Muhammadiyah Denpasar?",
    () => {
      mapelList = getDefaultMapelForTingkat(getTingkatForClass(activeClassId));
      calculateAllStats();
      persistData();
      renderAll();
      openEditMapelModal();
      showToast("Daftar mata pelajaran telah dikembalikan ke 14 mapel bawaan.");
    },
    "Reset Mapel",
    "danger"
  );
}

// ==========================================
// MODAL & PENGELOLAAN NAMA EKSTRAKURIKULER
// ==========================================
function openEditEkskulModal() {
  const modalBody = document.getElementById("ekskulModalBody");
  if (!modalBody) return;

  let rowsHtml = "";
  for (let i = 0; i < 4; i++) {
    const e = ekskulList[i] || { id: i + 1, nama: "", kode: `EKS${i+1}`, defaultKeterangan: "-" };
    const labelTitle = i === 3 ? "Ekstrakurikuler 4 (1 Ekstra Kosong / Tambahan Baru)" : `Ekstrakurikuler ${i + 1}`;
    const placeholderText = i === 3 ? "Contoh: FUTSAL / PMR / KESENIAN TARI (Bisa dikosongkan)" : "Nama Kegiatan Ekstrakurikuler";

    rowsHtml += `
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; margin-bottom: 12px;">
        <h4 style="font-size: 0.92rem; color: #1e3a8a; margin-bottom: 10px; font-weight: 700;">${labelTitle}</h4>
        <div class="form-grid" style="margin-bottom: 0;">
          <div class="form-group" style="grid-column: span 2;">
            <label style="font-size: 0.78rem; font-weight: 600;">Nama Kegiatan Ekstrakurikuler</label>
            <input type="text" id="edit_ekskul_nama_${i}" class="form-control" value="${e.nama}" placeholder="${placeholderText}">
          </div>
          <div class="form-group">
            <label style="font-size: 0.78rem; font-weight: 600;">Kode Singkatan Leger</label>
            <input type="text" id="edit_ekskul_kode_${i}" class="form-control" value="${e.kode || `EKS${i+1}`}" style="text-align: center; font-weight: bold;">
          </div>
          <div class="form-group" style="grid-column: span 3;">
            <label style="font-size: 0.78rem; font-weight: 600;">Keterangan Standar Bawaan</label>
            <input type="text" id="edit_ekskul_ket_${i}" class="form-control" value="${e.defaultKeterangan || '-'}">
          </div>
        </div>
      </div>
    `;
  }

  modalBody.innerHTML = `
    <p style="font-size: 0.85rem; color: #475569; margin-bottom: 14px; background: #f1f5f9; padding: 10px 14px; border-radius: 6px;">
      ${ICONS.info} Anda dapat mengubah nama kegiatan ekstrakurikuler. Tersedia <strong>4 slot</strong>, termasuk slot ke-4 sebagai <strong>1 ekstra kosong</strong> yang dapat Anda isi dengan nama kegiatan baru atau dibiarkan kosong sesuai kebutuhan sekolah.
    </p>
    ${rowsHtml}
    <div style="background: #e0f2fe; border: 1px solid #bae6fd; border-radius: 6px; padding: 10px 14px; font-size: 0.82rem; color: #0369a1;">
      ${ICONS.check} Menyimpan nama di sini otomatis memperbarui kolom tabel di <strong>Sheet 3 (Leger)</strong> dan tabel <strong>Sheet 5 (Laporan Pengembangan Diri)</strong>.
    </div>
  `;

  document.getElementById("ekskulModal").classList.add("active");
}

function closeEkskulModal() {
  document.getElementById("ekskulModal").classList.remove("active");
}

function saveEkskulNames() {
  for (let i = 0; i < 4; i++) {
    const nama = document.getElementById(`edit_ekskul_nama_${i}`) ? document.getElementById(`edit_ekskul_nama_${i}`).value.trim() : "";
    const kode = document.getElementById(`edit_ekskul_kode_${i}`) ? document.getElementById(`edit_ekskul_kode_${i}`).value.trim().toUpperCase() : `EKS${i+1}`;
    const ket = document.getElementById(`edit_ekskul_ket_${i}`) ? document.getElementById(`edit_ekskul_ket_${i}`).value.trim() : "-";

    if (!ekskulList[i]) {
      ekskulList[i] = { id: i + 1, nama, kode, defaultKeterangan: ket };
    } else {
      ekskulList[i].nama = nama;
      ekskulList[i].kode = kode;
      ekskulList[i].defaultKeterangan = ket;
    }

    // Sinkronkan nama ke seluruh siswa
    students.forEach(s => {
      if (s.ekskul && s.ekskul[i]) {
        if (!s.ekskul[i].nama || s.ekskul[i].nama === "" || s.ekskul[i].nama === defaultEkskulList[i]?.nama) {
          s.ekskul[i].nama = nama;
        }
      }
    });
  }

  closeEkskulModal();
  persistData();
  renderAll();
  const nilaiModalEl = document.getElementById("nilaiModal");
  const activeNisEl = document.getElementById("nilaiActiveNis");
  if (nilaiModalEl && nilaiModalEl.classList.contains("active") && activeNisEl && activeNisEl.value) {
    openEditNilaiModal(activeNisEl.value, "ekskul");
  }
  showToast("Nama kegiatan ekstrakurikuler berhasil diperbarui!");
}

function resetDefaultEkskul() {
  showCustomConfirm(
    "Reset Kegiatan Ekstrakurikuler",
    "Kembalikan daftar kegiatan ekstrakurikuler ke bawaan standar?",
    () => {
      ekskulList = JSON.parse(JSON.stringify(defaultEkskulList));
      closeEkskulModal();
      persistData();
      renderAll();
      showToast("Kegiatan ekstrakurikuler telah dikembalikan ke bawaan.");
    },
    "Reset Ekstra",
    "danger"
  );
}

// ==========================================
// KELOLA & EDIT PROJEK P5
// ==========================================
function openP5EditorModal() {
  const modal = document.getElementById("p5EditorModal");
  const body = document.getElementById("p5EditorModalBody");
  if (!modal || !body) return;

  const list = (p5Projects && p5Projects.length > 0) ? p5Projects : (typeof defaultP5Projects !== 'undefined' ? defaultP5Projects : []);
  
  let html = `<div style="display:flex; flex-direction:column; gap:16px;">`;
  list.forEach((p, pIdx) => {
    html += `
      <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; background: #f8fafc;">
        <h4 style="color: #1e3a8a; margin-bottom: 10px; font-size: 0.95rem;">${p.nomor || 'Projek ' + (pIdx + 1)}</h4>
        <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 10px; margin-bottom: 10px;">
          <div>
            <label style="font-size: 0.8rem; font-weight: 600; color: #475569;">Tema Projek:</label>
            <input type="text" class="form-control" id="p5_tema_${pIdx}" value="${(p.tema || '').replace(/"/g, '&quot;')}">
          </div>
          <div>
            <label style="font-size: 0.8rem; font-weight: 600; color: #475569;">Judul Projek:</label>
            <input type="text" class="form-control" id="p5_judul_${pIdx}" value="${(p.judul || '').replace(/"/g, '&quot;')}">
          </div>
        </div>
        <div style="margin-bottom: 10px;">
          <label style="font-size: 0.8rem; font-weight: 600; color: #475569;">Deskripsi Projek:</label>
          <textarea class="form-control" rows="3" id="p5_desc_${pIdx}">${(p.deskripsi || '').replace(/</g, '&lt;')}</textarea>
        </div>
        <div>
          <label style="font-size: 0.8rem; font-weight: 600; color: #475569; margin-bottom: 6px; display: block;">Dimensi, Target, & Capaian:</label>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${(p.subelemen || []).map((sub, sIdx) => `
              <div style="display: grid; grid-template-columns: 2fr 3fr 1.5fr; gap: 8px;">
                <input type="text" class="form-control" id="p5_sub_el_${pIdx}_${sIdx}" value="${(sub.elemen || '').replace(/"/g, '&quot;')}" placeholder="Dimensi / Elemen">
                <input type="text" class="form-control" id="p5_sub_tgt_${pIdx}_${sIdx}" value="${(sub.target || '').replace(/"/g, '&quot;')}" placeholder="Target Capaian">
                <select class="form-control" id="p5_sub_cap_${pIdx}_${sIdx}">
                  <option value="Mulai Berkembang" ${sub.capaian === 'Mulai Berkembang' ? 'selected' : ''}>Mulai Berkembang (MB)</option>
                  <option value="Sedang Berkembang" ${sub.capaian === 'Sedang Berkembang' ? 'selected' : ''}>Sedang Berkembang (SB)</option>
                  <option value="Berkembang Sesuai Harapan" ${sub.capaian === 'Berkembang Sesuai Harapan' ? 'selected' : ''}>Berkembang Sesuai Harapan (BSH)</option>
                  <option value="Sangat Berkembang" ${sub.capaian === 'Sangat Berkembang' ? 'selected' : ''}>Sangat Berkembang (SAB)</option>
                </select>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  });
  html += `</div>`;

  body.innerHTML = html;
  modal.classList.add("active");
}

function closeP5EditorModal() {
  const modal = document.getElementById("p5EditorModal");
  if (modal) modal.classList.remove("active");
}

function saveP5ProjectsFromModal() {
  const list = (p5Projects && p5Projects.length > 0) ? p5Projects : (typeof defaultP5Projects !== 'undefined' ? defaultP5Projects : []);
  list.forEach((p, pIdx) => {
    const temaInp = document.getElementById(`p5_tema_${pIdx}`);
    const judulInp = document.getElementById(`p5_judul_${pIdx}`);
    const descInp = document.getElementById(`p5_desc_${pIdx}`);
    if (temaInp) p.tema = temaInp.value.trim();
    if (judulInp) p.judul = judulInp.value.trim();
    if (descInp) p.deskripsi = descInp.value.trim();

    if (Array.isArray(p.subelemen)) {
      p.subelemen.forEach((sub, sIdx) => {
        const elInp = document.getElementById(`p5_sub_el_${pIdx}_${sIdx}`);
        const tgtInp = document.getElementById(`p5_sub_tgt_${pIdx}_${sIdx}`);
        const capInp = document.getElementById(`p5_sub_cap_${pIdx}_${sIdx}`);
        if (elInp) sub.elemen = elInp.value.trim();
        if (tgtInp) sub.target = tgtInp.value.trim();
        if (capInp) sub.capaian = capInp.value;
      });
    }
  });

  p5Projects = list;
  try {
    localStorage.setItem("smk_muh_p5_projects", JSON.stringify(p5Projects));
  } catch (e) {}

  renderP5Sheet();
  closeP5EditorModal();
  showToast("Perubahan Projek P5 berhasil disimpan!");
}

function resetDefaultP5Projects() {
  showCustomConfirm(
    "Reset Projek P5",
    "Kembalikan tema, judul, dan dimensi Projek P5 ke standar kurikulum merdeka?",
    () => {
      p5Projects = typeof defaultP5Projects !== 'undefined' ? JSON.parse(JSON.stringify(defaultP5Projects)) : [];
      try {
        localStorage.removeItem("smk_muh_p5_projects");
      } catch (e) {}
      renderP5Sheet();
      closeP5EditorModal();
      showToast("Projek P5 berhasil dikembalikan ke standar bawaan.");
    },
    "Reset ke Bawaan",
    "danger"
  );
}

// ==========================================
// PUSAT KELOLA SEMESTER & BACKUP DATA
// ==========================================

// Buka Modal Kelola Semester & Backup Terpisah
function openSemesterBackupModal() {
  const modal = document.getElementById("semesterBackupModal");
  if (!modal) return;

  const semSelect = document.getElementById("modalSemesterSelect");
  const tahunInput = document.getElementById("modalTahunInput");
  const kelasInput = document.getElementById("modalKelasInput");
  const tglInput = document.getElementById("modalTanggalRaporInput");
  const tempatInput = document.getElementById("modalTempatInput");
  const backupNameInput = document.getElementById("customBackupFileNameInput");

  if (semSelect) semSelect.value = schoolInfo.semester || "2 / Genap";
  if (tahunInput) tahunInput.value = schoolInfo.tahunPelajaran || "2025/2026";
  if (kelasInput) kelasInput.value = schoolInfo.kelas || "X B";
  if (tglInput) tglInput.value = schoolInfo.pembagianRaport || "13 Juni 2026";
  if (tempatInput) tempatInput.value = schoolInfo.tempatCetak || "Denpasar";

  const safeKelas = (schoolInfo.kelas || "XB").replace(/[^a-zA-Z0-9]/g, "_");
  const safeSemester = (schoolInfo.semester || "Genap").replace(/[^a-zA-Z0-9]/g, "_");
  const safeTahun = (schoolInfo.tahunPelajaran || "2025-2026").replace(/[^a-zA-Z0-9]/g, "-");
  if (backupNameInput) {
    backupNameInput.value = `BACKUP_RAPOR_SMK_MUHAMMADIYAH_KELAS_${safeKelas}_SEMESTER_${safeSemester}_${safeTahun}.json`;
  }

  modal.classList.add("active");
}

function closeSemesterBackupModal() {
  const modal = document.getElementById("semesterBackupModal");
  if (modal) modal.classList.remove("active");
}

// Terapkan Pengaturan Semester
function applySemesterSettings() {
  const semSelect = document.getElementById("modalSemesterSelect");
  const tahunInput = document.getElementById("modalTahunInput");
  const kelasInput = document.getElementById("modalKelasInput");
  const tglInput = document.getElementById("modalTanggalRaporInput");
  const tempatInput = document.getElementById("modalTempatInput");

  if (semSelect) schoolInfo.semester = semSelect.value;
  if (tahunInput && tahunInput.value.trim()) schoolInfo.tahunPelajaran = tahunInput.value.trim();
  if (kelasInput && kelasInput.value.trim()) schoolInfo.kelas = kelasInput.value.trim();
  if (tglInput && tglInput.value.trim()) schoolInfo.pembagianRaport = tglInput.value.trim();
  if (tempatInput && tempatInput.value.trim()) schoolInfo.tempatCetak = tempatInput.value.trim();

  persistData();
  renderAll();
  closeSemesterBackupModal();
  showToast("Pengaturan semester berhasil diterapkan ke seluruh rapor!");
}

// Backup E-Rapor Format JSON (Bisa Diedit Kembali)
function exportSemesterBackupJSON() {
  const backupNameInput = document.getElementById("customBackupFileNameInput");
  let fileName = backupNameInput ? backupNameInput.value.trim() : "";
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };
  if (!fileName) {
    const safeKelas = (curClass.nama || "Kelas_XIA").replace(/[^a-zA-Z0-9]/g, "_");
    const safeSemester = (schoolInfo.semester || "Genap").replace(/[^a-zA-Z0-9]/g, "_");
    const safeTahun = (schoolInfo.tahunPelajaran || "2025-2026").replace(/[^a-zA-Z0-9]/g, "-");
    fileName = `BACKUP_RAPOR_SMK_MUHAMMADIYAH_KELAS_${safeKelas}_SEMESTER_${safeSemester}_${safeTahun}.json`;
  }
  if (!fileName.toLowerCase().endsWith(".json")) fileName += ".json";

  // Ambil data seluruh 6 kelas untuk backup lengkap sekolah
  const allClassStudents = {};
  if (Array.isArray(classList)) {
    classList.forEach(c => {
      const raw = localStorage.getItem("smk_muh_students_" + c.id);
      if (raw) {
        try { allClassStudents[c.id] = JSON.parse(raw); } catch (e) { allClassStudents[c.id] = []; }
      } else if (c.id === activeClassId) {
        allClassStudents[c.id] = students;
      } else {
        allClassStudents[c.id] = [];
      }
    });
  }

  const exportPayload = {
    version: "2.1",
    appName: "E-Rapor SMK Muhammadiyah Denpasar",
    exportedAt: new Date().toISOString(),
    schoolInfo: schoolInfo,
    classList: classList,
    activeClassId: activeClassId,
    allClassStudents: allClassStudents,
    students: students,
    mapelList: mapelList,
    ekskulList: ekskulList,
    coverConfig: coverConfig,
    p5Projects: (p5Projects && p5Projects.length) ? p5Projects : (typeof defaultP5Projects !== 'undefined' ? defaultP5Projects : [])
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", fileName);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast("File backup semester (" + fileName + ") berhasil diunduh!");
}

// Trigger Import Backup
function triggerImportSemesterJSON() {
  const fileInput = document.getElementById("semesterBackupFileInput");
  if (fileInput) fileInput.click();
}

function handleImportSemesterJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.students && Array.isArray(data.students)) {
        if (data.classList && Array.isArray(data.classList)) {
          classList = data.classList;
          localStorage.setItem("smk_muh_classes", JSON.stringify(classList));
        }
        if (data.allClassStudents && typeof data.allClassStudents === "object") {
          Object.keys(data.allClassStudents).forEach(cid => {
            localStorage.setItem("smk_muh_students_" + cid, JSON.stringify(data.allClassStudents[cid]));
          });
        }
        if (data.activeClassId) {
          activeClassId = data.activeClassId;
          localStorage.setItem("smk_muh_active_class", activeClassId);
        }
        students = data.students;
        if (data.schoolInfo) schoolInfo = data.schoolInfo;
        if (data.mapelList && Array.isArray(data.mapelList)) mapelList = data.mapelList;
        if (data.ekskulList && Array.isArray(data.ekskulList)) ekskulList = data.ekskulList;
        if (data.coverConfig) coverConfig = data.coverConfig;
        activeStudentIndex = 0;
        persistData();
        renderAll();
        closeSemesterBackupModal();
        showToast(`Data Semester ${schoolInfo.semester} (${schoolInfo.tahunPelajaran}) berhasil dimuat! (${students.length} siswa)`);
      } else {
        alert("Format file tidak valid atau data siswa tidak ditemukan.");
      }
    } catch (err) {
      alert("Gagal membaca file backup: " + err.message);
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

// Ekspor Leger ke Excel (.xls) yang bisa langsung dibuka dan diedit
function exportLegerToExcel() {
  const safeKelas = (schoolInfo.kelas || "XB").replace(/[^a-zA-Z0-9]/g, "_");
  const safeSemester = (schoolInfo.semester || "Genap").replace(/[^a-zA-Z0-9]/g, "_");
  const safeTahun = (schoolInfo.tahunPelajaran || "2025-2026").replace(/[^a-zA-Z0-9]/g, "-");
  const fileName = `LEGER_NILAI_SMK_MUHAMMADIYAH_KELAS_${safeKelas}_${safeSemester}_${safeTahun}.xls`;

  let excelContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>Leger Nilai</x:Name>
              <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
      <style>
        table { border-collapse: collapse; font-family: Arial, sans-serif; }
        th { background-color: #1e3a8a; color: #ffffff; border: 1px solid #000000; padding: 6px; font-size: 10pt; text-align: center; }
        td { border: 1px solid #000000; padding: 5px; font-size: 9.5pt; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .title { font-size: 13pt; font-weight: bold; text-align: center; }
        .sub-title { font-size: 10pt; text-align: center; }
      </style>
    </head>
    <body>
      <table>
        <tr><td colspan="${mapelList.length + 12}" class="title">LEGER NILAI HASIL BELAJAR SISWA</td></tr>
        <tr><td colspan="${mapelList.length + 12}" class="sub-title">${(schoolInfo.namaSekolah || "SMK MUHAMMADIYAH DENPASAR").toUpperCase()}</td></tr>
        <tr><td colspan="${mapelList.length + 12}" class="sub-title">Kelas: ${schoolInfo.kelas} | Semester: ${schoolInfo.semester} | Tahun Pelajaran: ${schoolInfo.tahunPelajaran}</td></tr>
        <tr><td colspan="${mapelList.length + 12}"></td></tr>
        <thead>
          <tr>
            <th rowspan="2">No</th>
            <th rowspan="2">NIS</th>
            <th rowspan="2">NISN</th>
            <th rowspan="2">Nama Peserta Didik</th>
            <th colspan="${mapelList.length}">Mata Pelajaran</th>
            <th rowspan="2">Total Nilai</th>
            <th rowspan="2">Rata-rata</th>
            <th rowspan="2">Ranking</th>
            <th colspan="4">Ekstrakurikuler</th>
            <th colspan="3">Ketidakhadiran</th>
            <th rowspan="2">Catatan Wali Kelas</th>
          </tr>
          <tr>
            ${mapelList.map(m => `<th>${m.nama}</th>`).join('')}
            ${[0,1,2,3].map(i => `<th>${ekskulList[i]?.nama || 'Ekstra ' + (i+1)}</th>`).join('')}
            <th>S</th><th>I</th><th>A</th>
          </tr>
        </thead>
        <tbody>
          ${students.map((s, idx) => `
            <tr>
              <td class="text-center">${idx + 1}</td>
              <td class="text-center" style="mso-number-format:'\\@';">${s.nis}</td>
              <td class="text-center" style="mso-number-format:'\\@';">${s.nisn}</td>
              <td>${s.nama}</td>
              ${mapelList.map(m => `<td class="text-center">${s.nilai[m.id] !== undefined ? s.nilai[m.id] : '-'}</td>`).join('')}
              <td class="text-center" style="font-weight:bold;">${s.totalNilai}</td>
              <td class="text-center" style="font-weight:bold;">${s.rataRata}</td>
              <td class="text-center" style="font-weight:bold;">${getStudentRanking(s)}</td>
              ${[0,1,2,3].map(i => `<td class="text-center">${s.ekskul && s.ekskul[i] ? s.ekskul[i].predikat : '-'}</td>`).join('')}
              <td class="text-center">${s.absensi?.sakit ?? 0}</td>
              <td class="text-center">${s.absensi?.izin ?? 0}</td>
              <td class="text-center">${s.absensi?.alpa ?? 0}</td>
              <td>${(s.catatanWali || '').replace(/</g, '&lt;')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([excelContent], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast("File Excel Leger Nilai berhasil diunduh (" + fileName + ")");
}

// Ekspor Buku Induk Siswa ke Excel (.xls)
function exportBukuIndukToExcel() {
  const curClass = (classList && classList.find(c => c.id === activeClassId)) || { nama: "Kelas XI A" };
  const safeKelas = (curClass.nama || "Kelas_XIA").replace(/[^a-zA-Z0-9]/g, "_");
  const safeTahun = (schoolInfo.tahunPelajaran || "2025-2026").replace(/[^a-zA-Z0-9]/g, "-");
  const fileName = `BUKU_INDUK_SISWA_SMK_MUHAMMADIYAH_${safeKelas}_${safeTahun}.xls`;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\r\n' +
    '<?mso-application progid="Excel.Sheet"?>\r\n' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
    ' xmlns:o="urn:schemas-microsoft-com:office:office"\r\n' +
    ' xmlns:x="urn:schemas-microsoft-com:office:excel"\r\n' +
    ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
    ' xmlns:html="http://www.w3.org/TR/REC-html40">\r\n' +
    ' <Styles>\r\n' +
    '  <Style ss:ID="Default" ss:Name="Normal">\r\n' +
    '   <Alignment ss:Vertical="Center"/>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="11"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="H1">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#1E3A8A"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="H2">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10" ss:Italic="1" ss:Color="#475569"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="TH">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>\r\n' +
    '   <Borders>\r\n' +
    '    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '   </Borders>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>\r\n' +
    '   <Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="CellData">\r\n' +
    '   <Borders>\r\n' +
    '    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '   </Borders>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
    '  </Style>\r\n' +
    '  <Style ss:ID="CellCenterText">\r\n' +
    '   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
    '   <Borders>\r\n' +
    '    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
    '   </Borders>\r\n' +
    '   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
    '   <NumberFormat ss:Format="@"/>\r\n' +
    '  </Style>\r\n' +
    ' </Styles>\r\n' +
    ' <Worksheet ss:Name="Buku Induk">\r\n' +
    '  <Table ss:DefaultRowHeight="20">\r\n' +
    '   <Column ss:Width="30"/>\r\n' +
    '   <Column ss:Width="65"/>\r\n' +
    '   <Column ss:Width="95"/>\r\n' +
    '   <Column ss:Width="200"/>\r\n' +
    '   <Column ss:Width="50"/>\r\n' +
    '   <Column ss:Width="150"/>\r\n' +
    '   <Column ss:Width="80"/>\r\n' +
    '   <Column ss:Width="180"/>\r\n' +
    '   <Column ss:Width="200"/>\r\n' +
    '   <Column ss:Width="140"/>\r\n' +
    '   <Column ss:Width="120"/>\r\n' +
    '   <Column ss:Width="140"/>\r\n' +
    '   <Column ss:Width="120"/>\r\n' +
    '   <Column ss:Width="110"/>\r\n' +
    '   <Column ss:Width="160"/>\r\n' +
    '   <Row ss:Height="24">\r\n' +
    '    <Cell ss:MergeAcross="14" ss:StyleID="H1"><Data ss:Type="String">BUKU INDUK PESERTA DIDIK</Data></Cell>\r\n' +
    '   </Row>\r\n' +
    '   <Row ss:Height="18">\r\n' +
    '    <Cell ss:MergeAcross="14" ss:StyleID="H2"><Data ss:Type="String">' + (schoolInfo.namaSekolah || "SMK MUHAMMADIYAH DENPASAR").toUpperCase() + '</Data></Cell>\r\n' +
    '   </Row>\r\n' +
    '   <Row ss:Height="16">\r\n' +
    '    <Cell ss:MergeAcross="14" ss:StyleID="H2"><Data ss:Type="String">Kelas: ' + (schoolInfo.kelas || "X B") + ' | Tahun Pelajaran: ' + (schoolInfo.tahunPelajaran || "2025/2026") + '</Data></Cell>\r\n' +
    '   </Row>\r\n' +
    '   <Row ss:Height="26">\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">No</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">NIS</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">NISN</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Lengkap Peserta Didik</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Jenis Kelamin</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Tempat, Tanggal Lahir</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Agama</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Program Keahlian</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Alamat Tempat Tinggal</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Ayah</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Pekerjaan Ayah</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Ibu</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Pekerjaan Ibu</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">No. Telepon / HP</Data></Cell>\r\n' +
    '    <Cell ss:StyleID="TH"><Data ss:Type="String">Sekolah Asal</Data></Cell>\r\n' +
    '   </Row>\r\n';

  students.forEach((s, idx) => {
    const safeXml = (v) => String(v !== undefined && v !== null && v !== "" ? v : "-").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    xml += '   <Row ss:Height="20">\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + (idx + 1) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + safeXml(s.nis) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + safeXml(s.nisn) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.nama) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + (s.jk === 'L' ? 'L' : 'P') + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.ttl) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + safeXml(s.agama || 'Islam') + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.jurusan) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.alamat) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.namaAyah) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.pekerjaanAyah) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.namaIbu) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.pekerjaanIbu) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellCenterText"><Data ss:Type="String">' + safeXml(s.telepon) + '</Data></Cell>\r\n' +
      '    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + safeXml(s.sekolahAsal) + '</Data></Cell>\r\n' +
      '   </Row>\r\n';
  });

  xml += '  </Table>\r\n </Worksheet>\r\n</Workbook>';

  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("File Excel Buku Induk berhasil diunduh (" + fileName + ")");
}

// Simpan Rapor ke File PDF dengan Nama File Otomatis Sesuai Semester & Siswa
function printWithCustomPDFTitle(reportType) {
  const originalTitle = document.title;
  const safeKelas = (schoolInfo.kelas || "XB").replace(/[^a-zA-Z0-9]/g, "_");
  const safeSemester = (schoolInfo.semester || "Genap").replace(/[^a-zA-Z0-9]/g, "_");
  const safeTahun = (schoolInfo.tahunPelajaran || "2025-2026").replace(/[^a-zA-Z0-9]/g, "-");
  const student = students[activeStudentIndex] || students[0];
  const safeNama = student ? student.nama.replace(/[^a-zA-Z0-9]/g, "_") : "SISWA";
  const safeNis = student ? student.nis : "";

  let targetTitle = "";
  if (reportType === "rapor-nilai") {
    switchTab("sheet-rapor");
    targetTitle = `RAPOR_NILAI_${safeKelas}_${safeSemester}_${safeTahun}_${safeNama}_${safeNis}`;
  } else if (reportType === "rapor-ekskul") {
    switchTab("sheet-karakter");
    targetTitle = `RAPOR_EKSKUL_${safeKelas}_${safeSemester}_${safeTahun}_${safeNama}_${safeNis}`;
  } else if (reportType === "cover") {
    switchTab("sheet-cover");
    targetTitle = `COVER_RAPOR_${safeKelas}_${safeSemester}_${safeTahun}_${safeNama}_${safeNis}`;
  } else if (reportType === "rapor-lengkap") {
    document.body.classList.add("print-all-mode");
    targetTitle = `RAPOR_LENGKAP_${safeKelas}_${safeSemester}_${safeTahun}_${safeNama}_${safeNis}`;
  } else if (reportType === "leger") {
    switchTab("sheet-leger");
    targetTitle = `LEGER_NILAI_KELAS_${safeKelas}_${safeSemester}_${safeTahun}`;
  } else if (reportType === "induk") {
    switchTab("sheet-induk");
    targetTitle = `BUKU_INDUK_SISWA_KELAS_${safeKelas}_${safeTahun}`;
  } else {
    targetTitle = `E-RAPOR_${safeKelas}_${safeSemester}_${safeTahun}_${safeNama}`;
  }

  document.title = targetTitle;
  closeSemesterBackupModal();

  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
      document.body.classList.remove("print-all-mode");
    }, 1000);
  }, 150);
}

// Mulai Semester Baru
function startNewSemester() {
  showCustomConfirm(
    "Mulai Semester Baru",
    "Fitur ini akan mencadangkan data semester saat ini terlebih dahulu, lalu menyiapkan semester baru dengan mempertahankan daftar siswa dan mata pelajaran, serta mengosongkan nilai/kehadiran.\n\nApakah Anda ingin melanjutkan?",
    () => {
      // Otomatis unduh cadangan semester saat ini
      exportSemesterBackupJSON();

      const nextSemester = (schoolInfo.semester && (schoolInfo.semester.includes("1") || schoolInfo.semester.toLowerCase().includes("ganjil"))) 
        ? "2 / Genap" 
        : "1 / Ganjil";
      
      schoolInfo.semester = nextSemester;
      
      // Reset nilai siswa untuk semester baru
      students.forEach(s => {
        s.nilai = {};
        mapelList.forEach(m => {
          s.nilai[m.id] = 0;
        });
        s.totalNilai = 0;
        s.rataRata = 0;
        s.rankingAuto = 1;
        s.rankingManual = 1;
        s.absensi = { sakit: 0, izin: 0, alpa: 0 };
        s.catatanWali = "";
        if (Array.isArray(s.ekskul)) {
          s.ekskul.forEach(e => {
            e.predikat = "-";
            e.keterangan = "-";
          });
        }
      });

      calculateAllStats();
      persistData();
      renderAll();
      closeSemesterBackupModal();
      showToast(`Semester Baru (${nextSemester}) berhasil dimulai! Data siswa tetap tersimpan.`);
    },
    "Mulai Semester Baru",
    "primary"
  );
}

// Print Handler Standar
function printActive() {
  printWithCustomPDFTitle("active");
}

// Cetak 1 Set Rapor Lengkap Siswa Sekaligus (Cover + Nilai + Karakter + P5)
function printFullStudentReport() {
  printWithCustomPDFTitle("rapor-lengkap");
}

// Export Database ke file JSON
function exportDataJSON() {
  exportSemesterBackupJSON();
}

// Import Database dari JSON
function triggerImportJSON() {
  triggerImportSemesterJSON();
}

function handleImportJSON(event) {
  handleImportSemesterJSON(event);
}

// Export Leger ke CSV
function exportLegerCSV() {
  exportLegerToExcel();
}

// Reset ke Data Awal
function resetDefaultData() {
  if (!requireAdminRole("Reset Database")) return;
  showCustomConfirm(
    "Reset Seluruh Database",
    "Apakah Anda yakin ingin mereset seluruh database kembali ke data awal bawaan sekolah? Semua perubahan manual akan dikembalikan.",
    () => {
      schoolInfo = JSON.parse(JSON.stringify(defaultSchoolInfo));
      students = JSON.parse(JSON.stringify(defaultStudents));
      mapelList = getDefaultMapelForTingkat(getTingkatForClass(activeClassId));
      ekskulList = JSON.parse(JSON.stringify(defaultEkskulList));
      coverConfig = typeof defaultCoverConfig !== 'undefined' ? JSON.parse(JSON.stringify(defaultCoverConfig)) : {};
      localStorage.removeItem("smk_muh_cover_config");
      p5Projects = typeof defaultP5Projects !== 'undefined' ? JSON.parse(JSON.stringify(defaultP5Projects)) : [];
      localStorage.removeItem("smk_muh_p5_projects");
      activeStudentIndex = 0;
      persistData();
      renderAll();
      showToast("Database telah dikembalikan ke data awal bawaan sekolah.");
    },
    "Ya, Reset Database",
    "danger"
  );
}

// =============================================================================
// MODUL PUSAT NILAI GURU MATA PELAJARAN (TEMPLATE & IMPOR NILAI BERBASIS DUMP)
// =============================================================================

let currentMapelPortalId = "mtk";
let currentMapelPortalClassId = null;
let parsedMapelImportData = null;

// Helper: Ambil data siswa untuk kelas tertentu (Memory atau LocalStorage)
function getStudentsForClass(classId) {
  if (classId === activeClassId && Array.isArray(students)) {
    return students;
  }
  const raw = localStorage.getItem("smk_muh_students_" + classId);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      console.error("Error parsing students for class " + classId, e);
    }
  }
  return [];
}

// Helper: Simpan data siswa untuk kelas tertentu dan picu sinkronisasi cloud jika terhubung
function saveStudentsForClass(classId, updatedStudents) {
  localStorage.setItem("smk_muh_students_" + classId, JSON.stringify(updatedStudents));
  if (classId === activeClassId) {
    students = updatedStudents;
    localStorage.setItem("smk_muh_students", JSON.stringify(updatedStudents));
  }
  if (isCloudConnected && typeof syncClassDataToCloud === "function") {
    syncClassDataToCloud(classId);
  }
}

// Materi Pokok Resmi Tiap Mapel untuk Rumus Deskripsi Otomatis
const mapelStandardMateri = {
  pai: "Al Qur'an Hadits, Fikih, Akidah Akhlak, dan Tarikh",
  ppkn: "menguraikan identitas individu dan kelompok, menjelaskan kolaborasi budaya di Indonesia serta kearifan lokal",
  indo: "mengevaluasi informasi dalam teks negosiasi serta menganalisis ide pokok dari teks biografi secara akurat dan kritis",
  pjok: "teknik dalam permainan olahraga dan latihan kebugaran jasmani serta memahami prinsip kesehatan dan pola hidup aktif",
  sejarah: "kehidupan masyarakat pada masa kerajaan hindu budha dan kerajaan islam di nusantara",
  seni: "mendokumentasikan ide dan pengalaman ke dalam jurnal visual serta solusi artistik melalui design thinking",
  arab: "konsep Qira'ah, Kitabah, Sima'i dan Tamrinat",
  bali: "Aksara, Satua, Mirengang lan latihan basa Bali",
  muhammadiyah: "struktur organisasi muhammadiyah untuk menjadi generasi cerdas, islami, berkemajuan dan pelajar yang teladan",
  mtk: "Persamaan dan Pertidaksamaan Linear, Eksponen, serta Barisan dan Deret",
  inggris: "menggunakan teks lisan, tulisan dan visual dalam bahasa Inggris untuk berkomunikasi sesuai konteks dan situasi",
  informatika: "konsep dasar informatika yang meliputi sistem komputer, jaringan komputer, analisis data, dan pemrograman sederhana",
  ipas: "ciri-ciri makhluk hidup berdasarkan peranannya dan interaksi antar komponen ekosistem serta mitigasi lingkungan",
  kejuruan: "unsur dan prinsip desain komunikasi visual serta mampu menerapkannya pada karya visual menggunakan perangkat lunak desain"
};

// 1. Rumus Konversi Skala 4.00 (dari file dump: =C7/100*4)
function hitungKonversiDump(score) {
  if (score === null || score === undefined || isNaN(score)) return "-";
  return (parseFloat(score) / 100 * 4).toFixed(2);
}

// 2. Rumus Predikat Otomatis (dari file dump asli: IF berjenjang)
function hitungPredikatDump(score) {
  if (score === null || score === undefined || isNaN(score)) return "-";
  const s = parseFloat(score);
  if (s >= 96) return "A";
  if (s >= 91) return "A-";
  if (s >= 86) return "B+";
  if (s >= 81) return "B";
  if (s >= 75) return "B-";
  if (s >= 70) return "C+";
  if (s >= 65) return "C";
  if (s >= 60) return "C-";
  if (s >= 55) return "D+";
  return "D";
}

// 3. Rumus Deskripsi Rapor Otomatis (dari file dump: VLOOKUP Predikat ke Tabel Deskripsi)
function hitungDeskripsiDump(predikat, mapelId) {
  const materi = mapelStandardMateri[mapelId] || "materi pokok pembelajaran pada semester ini";
  if (predikat === "A" || predikat === "A-") {
    return `Murid sangat mampu memahami pelajaran ${materi}`;
  } else if (predikat === "B+") {
    return `Murid mampu memahami pelajaran ${materi}`;
  } else if (predikat === "B") {
    return `Murid cukup mampu memahami pelajaran ${materi}`;
  } else if (predikat === "B-" || predikat === "C+") {
    return `Murid kurang mampu memahami pelajaran ${materi}`;
  } else {
    return `Murid sangat kurang mampu memahami pelajaran ${materi}`;
  }
}

function openMapelPortalModal(targetMapelId, targetClassId) {
  if (targetMapelId && mapelList.some(m => m.id === targetMapelId)) {
    currentMapelPortalId = targetMapelId;
  } else if (!currentMapelPortalId || !mapelList.some(m => m.id === currentMapelPortalId)) {
    currentMapelPortalId = mapelList[0]?.id || "pai";
  }

  currentMapelPortalClassId = targetClassId || currentMapelPortalClassId || activeClassId;
  if (!classList.some(c => c.id === currentMapelPortalClassId)) {
    currentMapelPortalClassId = activeClassId;
  }

  // Populate Select Kelas Sasaran
  const classSelectElem = document.getElementById("mapelPortalClassSelect");
  if (classSelectElem) {
    classSelectElem.innerHTML = classList.map(c => {
      const cStudents = getStudentsForClass(c.id);
      const selected = c.id === currentMapelPortalClassId ? "selected" : "";
      return `<option value="${c.id}" ${selected}>${c.nama} (${cStudents.length} Siswa)</option>`;
    }).join("");
  }

  // Populate Select Mapel
  const selectElem = document.getElementById("mapelPortalSelect");
  if (selectElem) {
    selectElem.innerHTML = mapelList.map(m => {
      const selected = m.id === currentMapelPortalId ? "selected" : "";
      return `<option value="${m.id}" ${selected}>${m.nama} (${m.kode}) - Kelompok ${m.kelompok}</option>`;
    }).join("");
  }

  updateMapelPortalHeader();
  resetMapelImportView();
  
  // Set tab aktif default ke Unduh
  switchMapelPortalTab("download");

  const modal = document.getElementById("mapelPortalModal");
  if (modal) modal.classList.add("active");
}

function closeMapelPortalModal() {
  const modal = document.getElementById("mapelPortalModal");
  if (modal) modal.classList.remove("active");
  parsedMapelImportData = null;
  const banner = document.getElementById("mapelDetectedClassBanner");
  if (banner) banner.style.display = "none";
}

function onMapelPortalClassChange() {
  const classSelectElem = document.getElementById("mapelPortalClassSelect");
  if (classSelectElem) {
    currentMapelPortalClassId = classSelectElem.value;
  }
  updateMapelPortalHeader();
  resetMapelImportView();

  const activeTabPane = document.querySelector(".portal-tab-pane.active");
  if (activeTabPane && activeTabPane.id === "portalTabDirect") {
    renderMapelDirectGrid();
  }
}

function onMapelPortalChange() {
  const selectElem = document.getElementById("mapelPortalSelect");
  if (selectElem) {
    currentMapelPortalId = selectElem.value;
  }
  updateMapelPortalHeader();
  resetMapelImportView();

  const activeTabPane = document.querySelector(".portal-tab-pane.active");
  if (activeTabPane && activeTabPane.id === "portalTabDirect") {
    renderMapelDirectGrid();
  }
}

function updateMapelPortalHeader() {
  const m = mapelList.find(x => x.id === currentMapelPortalId) || mapelList[0];
  if (!m) return;

  const targetCid = currentMapelPortalClassId || activeClassId;
  const targetClass = classList.find(c => c.id === targetCid) || { nama: "Kelas Target", tingkat: "X" };
  const targetStudents = getStudentsForClass(targetCid);

  const titleElem = document.getElementById("portalMapelTitle");
  if (titleElem) {
    titleElem.innerText = m.nama;
  }
  const badgeElem = document.getElementById("portalMapelBadge");
  if (badgeElem) {
    badgeElem.innerText = `Kode: ${m.kode} | KKM/KKTP: ${m.kkm || 75} | Kelompok: ${m.kelompok}`;
  }

  const targetClassBadge = document.getElementById("portalTargetClassBadgeText");
  if (targetClassBadge) {
    targetClassBadge.innerText = `Kelas Terpilih: ${targetClass.nama} (${targetStudents.length} Siswa)`;
  }

  // Hitung statistik nilai mapel ini untuk kelas terpilih
  let totalScore = 0;
  let count = 0;
  let maxScore = -1;
  let minScore = 999;

  targetStudents.forEach(s => {
    const score = s.nilai && s.nilai[m.id] !== undefined ? parseFloat(s.nilai[m.id]) : null;
    if (score !== null && !isNaN(score)) {
      totalScore += score;
      count++;
      if (score > maxScore) maxScore = score;
      if (score < minScore) minScore = score;
    }
  });

  const avg = count > 0 ? (totalScore / count).toFixed(2) : "-";
  const statElem = document.getElementById("portalMapelStats");
  if (statElem) {
    statElem.innerHTML = `
      <span>Kelas: <b>${targetClass.nama}</b></span>
      <span>Terisi: <b>${count}/${targetStudents.length} Siswa</b></span>
      <span>Rata-rata: <b>${avg}</b></span>
      <span>Tertinggi: <b>${maxScore >= 0 ? maxScore : "-"}</b></span>
      <span>Terendah: <b>${minScore <= 100 ? minScore : "-"}</b></span>
    `;
  }
}

function switchMapelPortalTab(tabName) {
  document.querySelectorAll(".portal-tab-btn").forEach(btn => {
    if (btn.getAttribute("data-tab") === tabName) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  document.querySelectorAll(".portal-tab-pane").forEach(pane => {
    pane.classList.remove("active");
  });

  if (tabName === "download") {
    document.getElementById("portalTabDownload")?.classList.add("active");
  } else if (tabName === "import") {
    document.getElementById("portalTabImport")?.classList.add("active");
  } else if (tabName === "direct") {
    document.getElementById("portalTabDirect")?.classList.add("active");
    renderMapelDirectGrid();
  }
}

function getFileNamaForMapel(m) {
  const mapFileNames = {
    pai: "PAI",
    ppkn: "PPKN",
    indo: "BAHASA_INDONESIA",
    pjok: "PJOK",
    sejarah: "SEJARAH",
    seni: "SENI_BUDAYA",
    arab: "BAHASA_ARAB",
    bali: "BAHASA_BALI",
    muhammadiyah: "KEMUHAMMADIYAHAN",
    mtk: "MATEMATIKA",
    inggris: "BAHASA_INGGRIS",
    informatika: "INFORMATIKA",
    ipas: "PROJEK_IPAS",
    kejuruan: "KEJURUAN_DKV"
  };
  return mapFileNames[m.id] || (m.kode || m.id).toUpperCase().replace(/[^A-Z0-9]/g, "_");
}

// GENERATOR TEMPLATE DINAMIS 100% STANDALONE (DALAM MEMORI BROWSER - 1 SHEET OTOMATIS BERBASIS KELAS)
function generateMapelSpreadsheetML(m, customClassId) {
  const fileNama = getFileNamaForMapel(m);
  const materi = mapelStandardMateri[m.id] || "materi pokok pembelajaran semester ini";
  const targetCid = customClassId || currentMapelPortalClassId || activeClassId;
  const curClass = (classList && classList.find(c => c.id === targetCid)) || { nama: "Kelas X B", tingkat: "X", fase: "E" };
  const sheetName = (curClass.nama ? curClass.nama.replace("Kelas ", "").trim() : "X B").replace(/[\\/*?:[\]]/g, "");
  const className = curClass.nama ? curClass.nama.toUpperCase() : "KELAS X B";
  const fase = curClass.fase || (curClass.tingkat === "X" ? "E" : "F");
  const targetStudents = getStudentsForClass(targetCid);

  const safeXml = (v) => String(v !== undefined && v !== null ? v : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  let xml = '<?xml version="1.0"?>\r\n' +
'<?mso-application progid="Excel.Sheet"?>\r\n' +
'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
' xmlns:o="urn:schemas-microsoft-com:office:office"\r\n' +
' xmlns:x="urn:schemas-microsoft-com:office:excel"\r\n' +
' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
' xmlns:html="http://www.w3.org/TR/REC-html40">\r\n' +
' <DocumentProperties xmlns="urn:schemas-microsoft-com:office:office">\r\n' +
'  <Version>16.00</Version>\r\n' +
' </DocumentProperties>\r\n' +
' <OfficeDocumentSettings xmlns="urn:schemas-microsoft-com:office:office">\r\n' +
'  <AllowPNG/>\r\n' +
' </OfficeDocumentSettings>\r\n' +
' <ExcelWorkbook xmlns="urn:schemas-microsoft-com:office:excel">\r\n' +
'  <WindowHeight>8000</WindowHeight>\r\n' +
'  <WindowWidth>20000</WindowWidth>\r\n' +
'  <ProtectStructure>False</ProtectStructure>\r\n' +
'  <ProtectWindows>False</ProtectWindows>\r\n' +
' </ExcelWorkbook>\r\n' +
' <Styles>\r\n' +
'  <Style ss:ID="Default" ss:Name="Normal">\r\n' +
'   <Alignment ss:Vertical="Center"/>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="H1">\r\n' +
'   <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="13" ss:Bold="1" ss:Color="#1E3A8A"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="H2">\r\n' +
'   <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#475569"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="H3">\r\n' +
'   <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="9" ss:Italic="1" ss:Color="#047857"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="ColHeader">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>\r\n' +
'   <Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="ColHeaderGreen">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>\r\n' +
'   <Interior ss:Color="#059669" ss:Pattern="Solid"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="DataText">\r\n' +
'   <Alignment ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="DataCenter">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="DataScore">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#10B981"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#10B981"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#10B981"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#10B981"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#0F172A"/>\r\n' +
'   <Interior ss:Color="#F0FDF4" ss:Pattern="Solid"/>\r\n' +
'   <NumberFormat ss:Format="0"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="DataKonv">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#475569"/>\r\n' +
'   <NumberFormat ss:Format="0.00"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="DataPred">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#1E3A8A"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="DataDesk">\r\n' +
'   <Alignment ss:Vertical="Center" ss:WrapText="1"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
'  </Style>\r\n' +
' </Styles>\r\n' +
' <Worksheet ss:Name="' + safeXml(sheetName) + '">\r\n' +
'  <Table ss:DefaultRowHeight="20">\r\n' +
'   <Column ss:Width="32"/>\r\n' +
'   <Column ss:Width="65"/>\r\n' +
'   <Column ss:Width="210"/>\r\n' +
'   <Column ss:Width="95"/>\r\n' +
'   <Column ss:Width="85"/>\r\n' +
'   <Column ss:Width="65"/>\r\n' +
'   <Column ss:Width="400"/>\r\n' +
'   <Column ss:Width="20"/>\r\n' +
'   <Column ss:Width="65"/>\r\n' +
'   <Column ss:Width="65"/>\r\n' +
'   <Column ss:Width="420"/>\r\n' +
'   <Row ss:Height="24">\r\n' +
'    <Cell ss:MergeAcross="6" ss:StyleID="H1"><Data ss:Type="String">BLANKO NILAI MATA PELAJARAN: ' + safeXml(m.nama.toUpperCase()) + '</Data></Cell>\r\n' +
'   </Row>\r\n' +
'   <Row ss:Height="18">\r\n' +
'    <Cell ss:MergeAcross="6" ss:StyleID="H2"><Data ss:Type="String">SMK MUHAMMADIYAH DENPASAR - ' + safeXml(className) + ' (FASE ' + safeXml(fase) + ') | SEMESTER 2 GENAP TP 2025/2026</Data></Cell>\r\n' +
'   </Row>\r\n' +
'   <Row ss:Height="18">\r\n' +
'    <Cell ss:MergeAcross="6" ss:StyleID="H3"><Data ss:Type="String">Petunjuk Guru: CUKUP MENGISI NILAI ANGKA (0-100) di kolom Angka. Konversi, Predikat, dan Deskripsi terhitung otomatis!</Data></Cell>\r\n' +
'   </Row>\r\n' +
'   <Row ss:Height="10"/>\r\n' +
'   <Row ss:Height="26">\r\n' +
'    <Cell ss:StyleID="ColHeader"><Data ss:Type="String">No</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeader"><Data ss:Type="String">NIS</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeader"><Data ss:Type="String">Nama Peserta Didik</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeaderGreen"><Data ss:Type="String">Angka (0-100)</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeader"><Data ss:Type="String">Konversi (4.00)</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeader"><Data ss:Type="String">Predikat</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeader"><Data ss:Type="String">Deskripsi Capaian Pembelajaran (Otomatis)</Data></Cell>\r\n' +
'    <Cell/>\r\n' +
'    <Cell ss:StyleID="ColHeaderGreen"><Data ss:Type="String">Nilai Min</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeaderGreen"><Data ss:Type="String">Predikat</Data></Cell>\r\n' +
'    <Cell ss:StyleID="ColHeaderGreen"><Data ss:Type="String">Tabel Acuan Deskripsi Capaian Pembelajaran</Data></Cell>\r\n' +
'   </Row>\r\n';

  // Tabel acuan lookup disortir ascending nilai minimum agar VLOOKUP TRUE berjalan 100% presisi di Excel
  const lookupTable = [
    { min: 0,  pred: "D",  text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 55, pred: "D+", text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 60, pred: "C-", text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 65, pred: "C",  text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 70, pred: "C+", text: "Murid kurang mampu memahami pelajaran " + materi },
    { min: 75, pred: "B-", text: "Murid kurang mampu memahami pelajaran " + materi },
    { min: 81, pred: "B",  text: "Murid cukup mampu memahami pelajaran " + materi },
    { min: 86, pred: "B+", text: "Murid mampu memahami pelajaran " + materi },
    { min: 91, pred: "A-", text: "Murid sangat mampu memahami pelajaran " + materi },
    { min: 96, pred: "A",  text: "Murid sangat mampu memahami pelajaran " + materi }
  ];

  const rowCount = Math.max(targetStudents.length, targetStudents.length === 0 ? 30 : 10);
  for (let idx = 0; idx < rowCount; idx++) {
    const s = idx < targetStudents.length ? targetStudents[idx] : null;
    const no = idx + 1;
    const nis = s ? (s.nis || "") : "";
    const nama = s ? s.nama : "";
    const sc = (s && s.nilai && s.nilai[m.id] !== undefined && s.nilai[m.id] !== null && s.nilai[m.id] !== "") ? s.nilai[m.id] : "";

    let scCell = "";
    if (sc !== "") {
      scCell = '    <Cell ss:StyleID="DataScore"><Data ss:Type="Number">' + sc + '</Data></Cell>\r\n';
    } else {
      scCell = '    <Cell ss:StyleID="DataScore"/>\r\n';
    }

    const konvFormula = '=IF(RC[-1]="","-",RC[-1]/100*4)';
    const predFormula = '=IF(RC[-2]="","-",VLOOKUP(RC[-2],R6C9:R15C11,2,TRUE))';
    const deskFormula = '=IF(RC[-3]="","-",VLOOKUP(RC[-3],R6C9:R15C11,3,TRUE))';

    const konvData = sc !== "" ? '<Data ss:Type="Number">' + (sc/100*4).toFixed(2) + '</Data>' : '<Data ss:Type="String">-</Data>';
    const predData = sc !== "" ? '<Data ss:Type="String">' + safeXml(hitungPredikatDump(sc)) + '</Data>' : '<Data ss:Type="String">-</Data>';
    const deskData = sc !== "" ? '<Data ss:Type="String">' + safeXml(hitungDeskripsiDump(hitungPredikatDump(sc), m.id)) + '</Data>' : '<Data ss:Type="String">-</Data>';

    const lkp = idx < lookupTable.length ? lookupTable[idx] : null;
    let lkpCells = "";
    if (lkp) {
      lkpCells = '    <Cell ss:StyleID="DataCenter"><Data ss:Type="Number">' + lkp.min + '</Data></Cell>\r\n' +
                 '    <Cell ss:StyleID="DataCenter"><Data ss:Type="String">' + safeXml(lkp.pred) + '</Data></Cell>\r\n' +
                 '    <Cell ss:StyleID="DataText"><Data ss:Type="String">' + safeXml(lkp.text) + '</Data></Cell>\r\n';
    }

    xml += '   <Row ss:Height="22">\r\n' +
           '    <Cell ss:StyleID="DataCenter"><Data ss:Type="Number">' + no + '</Data></Cell>\r\n' +
           '    <Cell ss:StyleID="DataCenter"><Data ss:Type="String">' + safeXml(nis) + '</Data></Cell>\r\n' +
           '    <Cell ss:StyleID="DataText"><Data ss:Type="String">' + safeXml(nama) + '</Data></Cell>\r\n' +
           scCell +
           '    <Cell ss:StyleID="DataKonv" ss:Formula="' + safeXml(konvFormula) + '">' + konvData + '</Cell>\r\n' +
           '    <Cell ss:StyleID="DataPred" ss:Formula="' + safeXml(predFormula) + '">' + predData + '</Cell>\r\n' +
           '    <Cell ss:StyleID="DataDesk" ss:Formula="' + safeXml(deskFormula) + '">' + deskData + '</Cell>\r\n' +
           '    <Cell/>\r\n' +
           lkpCells +
           '   </Row>\r\n';
  }

  xml += '  </Table>\r\n' +
' </Worksheet>\r\n' +
'</Workbook>';

  return xml;
}

function generateMasterSpreadsheetML() {
  const targetCid = currentMapelPortalClassId || activeClassId;
  const curClass = (classList && classList.find(c => c.id === targetCid)) || { nama: "Kelas X B" };
  const targetStudents = getStudentsForClass(targetCid);
  const sheetName = (curClass.nama ? curClass.nama.replace("Kelas ", "").trim() : "X B").replace(/[\\/*?:[\]]/g, "");

  let xml = '<?xml version="1.0"?>\r\n' +
'<?mso-application progid="Excel.Sheet"?>\r\n' +
'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
' xmlns:o="urn:schemas-microsoft-com:office:office"\r\n' +
' xmlns:x="urn:schemas-microsoft-com:office:excel"\r\n' +
' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
' xmlns:html="http://www.w3.org/TR/REC-html40">\r\n' +
' <Styles>\r\n' +
'  <Style ss:ID="Default" ss:Name="Normal">\r\n' +
'   <Alignment ss:Vertical="Center"/>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="10"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="H1">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#1E3A8A"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="TH">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>\r\n' +
'   </Borders>\r\n' +
'   <Font ss:FontName="Calibri" ss:Size="9" ss:Bold="1" ss:Color="#FFFFFF"/>\r\n' +
'   <Interior ss:Color="#1E3A8A" ss:Pattern="Solid"/>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="CellData">\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="CellCenter">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'  </Style>\r\n' +
'  <Style ss:ID="CellScore">\r\n' +
'   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>\r\n' +
'   <Borders>\r\n' +
'    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>\r\n' +
'   </Borders>\r\n' +
'   <Interior ss:Color="#F0FDF4" ss:Pattern="Solid"/>\r\n' +
'  </Style>\r\n' +
' </Styles>\r\n' +
' <Worksheet ss:Name="' + sheetName + '">\r\n' +
'  <Table ss:DefaultRowHeight="20">\r\n' +
'   <Column ss:Width="30"/>\r\n' +
'   <Column ss:Width="65"/>\r\n' +
'   <Column ss:Width="190"/>\r\n';

  mapelList.forEach(() => {
    xml += '   <Column ss:Width="42"/>\r\n';
  });
  xml += '   <Column ss:Width="50"/>\r\n   <Column ss:Width="45"/>\r\n';

  xml += '   <Row ss:Height="24">\r\n' +
'    <Cell ss:MergeAcross="' + (mapelList.length + 4) + '" ss:StyleID="H1"><Data ss:Type="String">LEGER NILAI SEMUA MATA PELAJARAN - ' + curClass.nama.toUpperCase() + '</Data></Cell>\r\n' +
'   </Row>\r\n' +
'   <Row ss:Height="28">\r\n' +
'    <Cell ss:StyleID="TH"><Data ss:Type="String">No</Data></Cell>\r\n' +
'    <Cell ss:StyleID="TH"><Data ss:Type="String">NIS</Data></Cell>\r\n' +
'    <Cell ss:StyleID="TH"><Data ss:Type="String">Nama Peserta Didik</Data></Cell>\r\n';

  mapelList.forEach(m => {
    xml += '    <Cell ss:StyleID="TH"><Data ss:Type="String">' + (m.kode || m.id).toUpperCase() + '</Data></Cell>\r\n';
  });

  xml += '    <Cell ss:StyleID="TH"><Data ss:Type="String">Rata</Data></Cell>\r\n' +
'    <Cell ss:StyleID="TH"><Data ss:Type="String">Rank</Data></Cell>\r\n' +
'   </Row>\r\n';

  targetStudents.forEach((s, idx) => {
    xml += '   <Row ss:Height="20">\r\n' +
'    <Cell ss:StyleID="CellCenter"><Data ss:Type="Number">' + (idx + 1) + '</Data></Cell>\r\n' +
'    <Cell ss:StyleID="CellCenter"><Data ss:Type="String">' + (s.nis || "") + '</Data></Cell>\r\n' +
'    <Cell ss:StyleID="CellData"><Data ss:Type="String">' + s.nama.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + '</Data></Cell>\r\n';

    mapelList.forEach(m => {
      const val = (s.nilai && s.nilai[m.id] !== undefined && s.nilai[m.id] !== null && s.nilai[m.id] !== "") ? s.nilai[m.id] : "";
      if (val !== "") {
        xml += '    <Cell ss:StyleID="CellScore"><Data ss:Type="Number">' + val + '</Data></Cell>\r\n';
      } else {
        xml += '    <Cell ss:StyleID="CellScore"/>\r\n';
      }
    });

    xml += '    <Cell ss:StyleID="CellCenter" ss:Formula="=ROUND(AVERAGE(RC[-' + (mapelList.length + 1) + ']:RC[-2]),2)"><Data ss:Type="Number">' + (s.rataRata || 0) + '</Data></Cell>\r\n' +
'    <Cell ss:StyleID="CellCenter"><Data ss:Type="Number">' + getStudentRanking(s) + '</Data></Cell>\r\n' +
'   </Row>\r\n';
  });

  xml += '  </Table>\r\n' +
' </Worksheet>\r\n' +
'</Workbook>';

  return xml;
}

// =============================================================================
// GENERATOR FILE .XLSX ASLI (PURE VANILLA JS OPENXML ZIP - 100% OFFLINE & TANPA WARNING EXCEL)
// =============================================================================
function crc32Bytes(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function createUncompressedZipBlob(fileEntries) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  fileEntries.forEach(entry => {
    const nameBytes = enc.encode(entry.name);
    const dataBytes = typeof entry.content === "string" ? enc.encode(entry.content) : entry.content;
    const crc = crc32Bytes(dataBytes);
    const size = dataBytes.length;

    const lfh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true);      // STORE (method 0)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, dataBytes);

    const cdh = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.length + size;
  });

  const cdSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, fileEntries.length, true);
  ev.setUint16(10, fileEntries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
}

function buildMapelWorksheetXml(m, targetCid) {
  const materi = mapelStandardMateri[m.id] || "materi pokok pembelajaran semester ini";
  const curClass = (classList && classList.find(c => c.id === targetCid)) || { nama: "Kelas X B", tingkat: "X", fase: "E" };
  const className = curClass.nama ? curClass.nama.toUpperCase() : "KELAS X B";
  const fase = curClass.fase || (curClass.tingkat === "X" ? "E" : "F");
  const targetStudents = getStudentsForClass(targetCid);

  const esc = (v) => String(v !== undefined && v !== null ? v : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const strCell = (ref, val, styleId) => `<c r="${ref}" t="inlineStr"${styleId ? ` s="${styleId}"` : ""}><is><t>${esc(val)}</t></is></c>`;
  const numCell = (ref, val, styleId) => `<c r="${ref}"${styleId ? ` s="${styleId}"` : ""}><v>${val}</v></c>`;
  const fmlCell = (ref, formula, cachedVal, isNum, styleId) => {
    const typeAttr = isNum ? "" : ' t="str"';
    const valTag = (cachedVal !== undefined && cachedVal !== null && cachedVal !== "") ? `<v>${esc(cachedVal)}</v>` : "";
    return `<c r="${ref}"${typeAttr}${styleId ? ` s="${styleId}"` : ""}><f>${esc(formula)}</f>${valTag}</c>`;
  };

  const lookupTable = [
    { min: 0,  pred: "D",  text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 55, pred: "D+", text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 60, pred: "C-", text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 65, pred: "C",  text: "Murid sangat kurang mampu memahami pelajaran " + materi },
    { min: 70, pred: "C+", text: "Murid kurang mampu memahami pelajaran " + materi },
    { min: 75, pred: "B-", text: "Murid kurang mampu memahami pelajaran " + materi },
    { min: 81, pred: "B",  text: "Murid cukup mampu memahami pelajaran " + materi },
    { min: 86, pred: "B+", text: "Murid mampu memahami pelajaran " + materi },
    { min: 91, pred: "A-", text: "Murid sangat mampu memahami pelajaran " + materi },
    { min: 96, pred: "A",  text: "Murid sangat mampu memahami pelajaran " + materi }
  ];

  let rowsXml = "";
  rowsXml += `<row r="1" ht="24" customHeight="1">${strCell("A1", "BLANKO NILAI MATA PELAJARAN: " + m.nama.toUpperCase(), 1)}</row>`;
  rowsXml += `<row r="2" ht="18" customHeight="1">${strCell("A2", `SMK MUHAMMADIYAH DENPASAR - ${className} (FASE ${fase}) | SEMESTER ${schoolInfo.semester || '2 / Genap'} TP ${schoolInfo.tahunPelajaran || '2025/2026'}`, 2)}</row>`;
  rowsXml += `<row r="3" ht="18" customHeight="1">${strCell("A3", "Petunjuk Guru: CUKUP MENGISI NILAI ANGKA (0-100) di kolom D (Angka). Konversi, Predikat, dan Deskripsi terhitung otomatis!", 2)}</row>`;
  rowsXml += `<row r="4" ht="10" customHeight="1"></row>`;
  rowsXml += `<row r="5" ht="26" customHeight="1">` +
    strCell("A5", "No", 3) +
    strCell("B5", "NIS", 3) +
    strCell("C5", "Nama Peserta Didik", 3) +
    strCell("D5", "Angka (0-100)", 4) +
    strCell("E5", "Konversi (4.00)", 3) +
    strCell("F5", "Predikat", 3) +
    strCell("G5", "Deskripsi Capaian Pembelajaran (Otomatis)", 3) +
    strCell("I5", "Nilai Min", 4) +
    strCell("J5", "Predikat", 4) +
    strCell("K5", "Tabel Acuan Deskripsi Capaian Pembelajaran", 4) +
    `</row>`;

  const rowCount = Math.max(targetStudents.length, targetStudents.length === 0 ? 30 : 10);
  for (let idx = 0; idx < rowCount; idx++) {
    const rNum = idx + 6;
    const s = idx < targetStudents.length ? targetStudents[idx] : null;
    const nis = s ? (s.nis || "") : "";
    const nama = s ? s.nama : "";
    const sc = (s && s.nilai && s.nilai[m.id] !== undefined && s.nilai[m.id] !== null && s.nilai[m.id] !== "") ? s.nilai[m.id] : "";

    const konvF = `IF(D${rNum}="","-",D${rNum}/100*4)`;
    const predF = `IF(D${rNum}="","-",VLOOKUP(D${rNum},$I$6:$K$15,2,TRUE))`;
    const deskF = `IF(D${rNum}="","-",VLOOKUP(D${rNum},$I$6:$K$15,3,TRUE))`;

    const konvCached = sc !== "" ? (parseFloat(sc) / 100 * 4).toFixed(2) : "-";
    const predCached = sc !== "" ? hitungPredikatDump(sc) : "-";
    const deskCached = sc !== "" ? hitungDeskripsiDump(predCached, m.id) : "-";

    let lkpXml = "";
    if (idx < lookupTable.length) {
      const lkp = lookupTable[idx];
      lkpXml = numCell(`I${rNum}`, lkp.min, 5) + strCell(`J${rNum}`, lkp.pred, 5) + strCell(`K${rNum}`, lkp.text, 5);
    }

    rowsXml += `<row r="${rNum}" ht="22" customHeight="1">` +
      numCell(`A${rNum}`, idx + 1, 5) +
      strCell(`B${rNum}`, nis, 5) +
      strCell(`C${rNum}`, nama, 5) +
      (sc !== "" ? numCell(`D${rNum}`, sc, 6) : `<c r="D${rNum}" s="6"/>`) +
      fmlCell(`E${rNum}`, konvF, konvCached, sc !== "", 5) +
      fmlCell(`F${rNum}`, predF, predCached, false, 5) +
      fmlCell(`G${rNum}`, deskF, deskCached, false, 5) +
      lkpXml +
      `</row>`;
  }

  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<cols>' +
    '<col min="1" max="1" width="5" customWidth="1"/>' +
    '<col min="2" max="2" width="10" customWidth="1"/>' +
    '<col min="3" max="3" width="32" customWidth="1"/>' +
    '<col min="4" max="4" width="15" customWidth="1"/>' +
    '<col min="5" max="5" width="14" customWidth="1"/>' +
    '<col min="6" max="6" width="10" customWidth="1"/>' +
    '<col min="7" max="7" width="55" customWidth="1"/>' +
    '<col min="8" max="8" width="3" customWidth="1"/>' +
    '<col min="9" max="9" width="10" customWidth="1"/>' +
    '<col min="10" max="10" width="10" customWidth="1"/>' +
    '<col min="11" max="11" width="58" customWidth="1"/>' +
    '</cols>' +
    `<sheetData>${rowsXml}</sheetData>` +
    '</worksheet>';
}

function buildXLSXBlobFromSheets(sheetsData) {
  const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const files = [];

  let contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';

  let workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>';

  let wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>';

  sheetsData.forEach((sh, i) => {
    const id = i + 1;
    const safeName = sh.name.replace(/[\\/*?:\[\]]/g, "").substring(0, 31);
    contentTypes += `<Override PartName="/xl/worksheets/sheet${id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`;
    workbookXml += `<sheet name="${esc(safeName)}" sheetId="${id}" r:id="rId${id}"/>`;
    wbRels += `<Relationship Id="rId${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${id}.xml"/>`;
    files.push({ name: `xl/worksheets/sheet${id}.xml`, content: sh.xml });
  });

  contentTypes += '</Types>';
  workbookXml += '</sheets></workbook>';
  wbRels += '</Relationships>';

  const rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';

  const stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="4">' +
    '<font><sz val="11"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="13"/><color rgb="FF1E3A8A"/><name val="Calibri"/></font>' +
    '<font><sz val="10"/><color rgb="FF475569"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
    '</fonts>' +
    '<fills count="5">' +
    '<fill><patternFill patternType="none"/></fill>' +
    '<fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF1E3A8A"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF059669"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFF0FDF4"/></patternFill></fill>' +
    '</fills>' +
    '<borders count="2">' +
    '<border><left/><right/><top/><bottom/><diagonal/></border>' +
    '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom></border>' +
    '</borders>' +
    '<cellXfs count="7">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="3" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="3" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="0" fillId="4" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
    '</cellXfs>' +
    '</styleSheet>';

  files.push({ name: "[Content_Types].xml", content: contentTypes });
  files.push({ name: "_rels/.rels", content: rootRels });
  files.push({ name: "xl/workbook.xml", content: workbookXml });
  files.push({ name: "xl/_rels/workbook.xml.rels", content: wbRels });
  files.push({ name: "xl/styles.xml", content: stylesXml });

  return createUncompressedZipBlob(files);
}

function downloadMapelTemplate(format) {
  const m = mapelList.find(x => x.id === currentMapelPortalId) || mapelList[0];
  if (!m) return;
  const fileNama = getFileNamaForMapel(m);
  const targetCid = currentMapelPortalClassId || activeClassId;
  const curClass = (classList && classList.find(c => c.id === targetCid)) || { nama: "Kelas X B" };
  const classSlug = (curClass.nama ? curClass.nama.replace("Kelas ", "").trim() : "XB").replace(/\s+/g, '_');
  const sheetName = (curClass.nama ? curClass.nama.replace("Kelas ", "").trim() : "X B").replace(/[\\/*?:\[\]]/g, "");
  const targetStudents = getStudentsForClass(targetCid);

  if (format === "xlsx") {
    const blob = buildXLSXBlobFromSheets([{ name: sheetName, xml: buildMapelWorksheetXml(m, targetCid) }]);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "TEMPLATE_NILAI_" + fileNama + "_KELAS_" + classSlug + ".xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Template Excel Asli (.xlsx) Dinamis " + m.nama + " (" + curClass.nama + ") berhasil dibuat dan diunduh!");
  } else if (format === "xls") {
    const xml = generateMapelSpreadsheetML(m, targetCid);
    const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "TEMPLATE_NILAI_" + fileNama + "_KELAS_" + classSlug + ".xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Template Excel XML (.xls) " + m.nama + " (" + curClass.nama + ") berhasil diunduh.");
  } else if (format === "csv") {
    let csv = "\uFEFFNo,NIS,NISN,Nama Peserta Didik,Nilai Akhir (0-100),Konversi (4.00),Predikat,Deskripsi Capaian Pembelajaran\r\n";
    targetStudents.forEach((s, idx) => {
      const sc = (s.nilai && s.nilai[m.id] !== undefined) ? s.nilai[m.id] : "";
      const konv = hitungKonversiDump(sc);
      const pred = hitungPredikatDump(sc);
      const cap = (s.capaian && s.capaian[m.id]) ? s.capaian[m.id] : hitungDeskripsiDump(pred, m.id);
      csv += '"' + (idx + 1) + '","' + (s.nis || "") + '","' + (s.nisn || "") + '","' + s.nama.replace(/"/g, '""') + '","' + sc + '","' + konv + '","' + pred + '","' + cap.replace(/"/g, '""') + '"\r\n';
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "TEMPLATE_NILAI_" + fileNama + "_KELAS_" + classSlug + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Template CSV " + m.nama + " (" + curClass.nama + ") berhasil diunduh.");
  }
}

function downloadMultiSheetMapelWorkbook() {
  const m = mapelList.find(x => x.id === currentMapelPortalId) || mapelList[0];
  if (!m) return;
  const fileNama = getFileNamaForMapel(m);
  const sheetsData = (classList || []).map(c => ({
    name: (c.nama ? c.nama.replace("Kelas ", "").trim() : c.id).replace(/[\\/*?:\[\]]/g, ""),
    xml: buildMapelWorksheetXml(m, c.id)
  }));
  const blob = buildXLSXBlobFromSheets(sheetsData);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "WORKBOOK_6_KELAS_" + fileNama + ".xlsx";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`Workbook 6 Sheet Kelas (.xlsx) untuk ${m.nama} berhasil diunduh!`);
}

function downloadMasterMapelTemplate() {
  const targetCid = currentMapelPortalClassId || activeClassId;
  const curClass = (classList && classList.find(c => c.id === targetCid)) || { nama: "Kelas X B" };
  const classSlug = (curClass.nama ? curClass.nama.replace("Kelas ", "").trim() : "XB").replace(/\s+/g, '_');

  const xml = generateMasterSpreadsheetML();
  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "BLANKO_NILAI_SEMUA_MAPEL_KELAS_" + classSlug + ".xls";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast("Master Blanko Semua Mapel " + curClass.nama + " (.xls) berhasil diunduh.");
}

function downloadAllMapelTemplatesForClass(targetCid) {
  const cid = targetCid || currentMapelPortalClassId || activeClassId;
  const curClass = classList.find(c => c.id === cid) || { nama: "Kelas" };
  const classSlug = (curClass.nama ? curClass.nama.replace("Kelas ", "").trim() : cid).replace(/\s+/g, '_');

  showToast(`Menyiapkan 14 template nilai untuk ${curClass.nama}...`);

  let index = 0;
  function downloadNext() {
    if (index >= mapelList.length) {
      showToast(`Selesai! Seluruh 14 template nilai ${curClass.nama} berhasil diunduh.`, "success");
      return;
    }
    const m = mapelList[index];
    const fileNama = getFileNamaForMapel(m);
    const xml = generateMapelSpreadsheetML(m, cid);
    const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "BLANKO_NILAI_" + fileNama + "_KELAS_" + classSlug + ".xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    index++;
    setTimeout(downloadNext, 250);
  }
  downloadNext();
}

// STANDALONE VANILLA OPENXML (.xlsx) UNPACKER FOR BROWSER
async function readZipEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65536); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("Format file bukan ZIP/XLSX valid");

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  const entries = {};
  let curOffset = cdOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(curOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(curOffset + 10, true);
    const compSize = view.getUint32(curOffset + 20, true);
    const uncompSize = view.getUint32(curOffset + 24, true);
    const fnLen = view.getUint16(curOffset + 28, true);
    const extraLen = view.getUint16(curOffset + 30, true);
    const commentLen = view.getUint16(curOffset + 32, true);
    const localOffset = view.getUint32(curOffset + 42, true);

    const fnBytes = bytes.subarray(curOffset + 46, curOffset + 46 + fnLen);
    const filename = new TextDecoder().decode(fnBytes);

    const localFnLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localFnLen + localExtraLen;

    entries[filename] = {
      method,
      compSize,
      uncompSize,
      dataOffset: dataStart,
      extract: async function() {
        const rawSlice = bytes.subarray(dataStart, dataStart + compSize);
        if (method === 0) {
          return new TextDecoder().decode(rawSlice);
        } else if (method === 8) {
          if (typeof DecompressionStream !== "undefined") {
            const ds = new DecompressionStream("deflate-raw");
            const writer = ds.writable.getWriter();
            writer.write(rawSlice);
            writer.close();
            const res = await new Response(ds.readable).arrayBuffer();
            return new TextDecoder().decode(res);
          } else {
            throw new Error("Browser Anda belum mendukung DecompressionStream");
          }
        }
        throw new Error("Metode kompresi ZIP tidak didukung: " + method);
      }
    };

    curOffset += 46 + fnLen + extraLen + commentLen;
  }

  return entries;
}

let batchMapelImportQueue = [];

function detectMapelFromText(fileName, fullText, targetClassId) {
  const targetMapels = targetClassId ? getMapelListForClass(targetClassId) : mapelList;
  const textUpper = (fullText || "").toUpperCase();
  const fileUpper = (fileName || "").toUpperCase();

  // 1. Cek baris judul resmi: BLANKO NILAI MATA PELAJARAN: ...
  const titleMatch = textUpper.match(/BLANKO NILAI MATA PELAJARAN\s*:\s*([^\r\n<]+)/);
  if (titleMatch && titleMatch[1]) {
    const titleName = titleMatch[1].trim();
    const exact = targetMapels.find(m => m.nama.toUpperCase() === titleName || titleName.includes(m.nama.toUpperCase()));
    if (exact) return { mapel: exact, source: "Judul Template (" + exact.nama + ")" };
  }

  // 2. Cek nama file terhadap getFileNamaForMapel, kode, atau nama mapel
  for (const m of targetMapels) {
    const fSlug = getFileNamaForMapel(m).toUpperCase();
    if (fileUpper.includes("_" + fSlug + "_") || fileUpper.includes("_" + fSlug + ".") || fileUpper.includes(fSlug)) {
      return { mapel: m, source: "Nama File (" + m.nama + ")" };
    }
  }

  for (const m of targetMapels) {
    if (m.nama.length > 3 && textUpper.includes(m.nama.toUpperCase())) {
      return { mapel: m, source: "Isi Dokumen (" + m.nama + ")" };
    }
  }
  return null;
}

function handleMapelImportFile(event) {
  const files = event.target.files;
  if (!files || files.length === 0) return;
  processMapelIncomingFiles(files);
}

async function processMapelIncomingFiles(fileListInput) {
  const files = Array.from(fileListInput || []);
  if (files.length === 0) return;

  batchMapelImportQueue = [];
  for (const file of files) {
    const fileName = file.name || "File";
    try {
      if (fileName.toLowerCase().endsWith(".xlsx")) {
        const buf = await file.arrayBuffer();
        const sheets = await extractAllSheetsFromXLSX(buf, fileName);
        sheets.forEach(sh => {
          batchMapelImportQueue.push({
            fileName: sheets.length > 1 ? `${fileName} [Sheet: ${sh.sheetName}]` : fileName,
            sheetName: sh.sheetName,
            extractedRows: sh.extractedRows,
            fullText: sh.rawText
          });
        });
      } else {
        const text = await file.text();
        const rows = extractRowsFromTextOrXml(text);
        batchMapelImportQueue.push({
          fileName,
          sheetName: "",
          extractedRows: rows,
          fullText: text
        });
      }
    } catch (err) {
      console.error("Gagal membaca file " + fileName + ":", err);
      showToast("Gagal membaca " + fileName + ": " + err.message, "danger");
    }
  }

  if (batchMapelImportQueue.length === 0) {
    showToast("Tidak ada data yang dapat diproses.", "danger");
    return;
  }

  if (batchMapelImportQueue.length === 1) {
    const single = batchMapelImportQueue[0];
    processExtractedRowsAndPreview(single.extractedRows, single.fileName, single.fullText, single.sheetName);
  } else {
    renderBatchImportPreview(batchMapelImportQueue);
  }
}

function handleMapelPasteText() {
  const pasteElem = document.getElementById("mapelPasteTextarea");
  if (!pasteElem || !pasteElem.value.trim()) {
    showToast("Kotak teks paste masih kosong.", "danger");
    return;
  }
  parseAndPreviewMapelFile(pasteElem.value, "Teks Hasil Salin/Paste");
}

// SMART CLASS DETECTOR: Mendeteksi kelas target dari nama file, sheet name, header teks, atau kecocokan NIS siswa di 6 kelas
function detectClassFromExtractedData(extractedRows, fileName, fullText, sheetName) {
  if (!classList || classList.length === 0) return null;

  const combinedText = ((fileName || "") + " " + (sheetName || "") + " " + (fullText || "")).toUpperCase();

  const classScores = classList.map(c => {
    const cStudents = getStudentsForClass(c.id);
    let matchScore = 0;
    let nisMatches = 0;
    let nameMatches = 0;

    const cleanClassName = c.nama.toUpperCase();
    const slugName = c.id.replace("_", " ").toUpperCase();
    const compactSlug = c.id.replace("_", "").toUpperCase();
    const shortName = cleanClassName.replace("KELAS ", "").trim();

    if (sheetName && sheetName.trim().toUpperCase() === shortName) {
      matchScore += 30;
    }
    if (combinedText.includes(cleanClassName) || combinedText.includes("KELAS " + slugName) || combinedText.includes(compactSlug)) {
      matchScore += 10;
    }

    if (cStudents && cStudents.length > 0 && extractedRows && extractedRows.length > 0) {
      extractedRows.forEach(row => {
        if (row.nis) {
          const cleanRowNis = String(row.nis).trim();
          if (cleanRowNis && cStudents.some(s => String(s.nis).trim() === cleanRowNis)) {
            matchScore += 5;
            nisMatches++;
          }
        }
        if (row.nama) {
          const cleanRowNama = row.nama.trim().toUpperCase();
          if (cleanRowNama.length > 3 && cStudents.some(s => s.nama && s.nama.trim().toUpperCase() === cleanRowNama)) {
            matchScore += 3;
            nameMatches++;
          }
        }
      });
    }

    return {
      classInfo: c,
      score: matchScore,
      nisMatches,
      nameMatches,
      totalStudents: cStudents ? cStudents.length : 0
    };
  });

  classScores.sort((a, b) => b.score - a.score);
  const topMatch = classScores[0];
  return (topMatch && topMatch.score > 0) ? topMatch : null;
}

// Ekstrak seluruh sheet dari file .xlsx (mendukung SheetJS jika online + parser ZIP bawaan saat offline)
async function extractAllSheetsFromXLSX(arrayBuffer, fileName) {
  // Jika SheetJS tersedia (online), gunakan SheetJS agar mendukung semua variasi format .xlsx
  if (typeof XLSX !== "undefined" && XLSX.read) {
    const wb = XLSX.read(arrayBuffer, { type: "array" });
    return wb.SheetNames.map(shName => {
      const ws = wb.Sheets[shName];
      const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      const rawText = aoa.map(r => r.join(" ")).join("\n");
      const extractedRows = extractRowsFromAOA(aoa);
      return { sheetName: shName, extractedRows, rawText };
    }).filter(s => s.extractedRows.length > 0);
  }

  // Fallback parser ZIP/OpenXML bawaan (100% Offline)
  const entries = await readZipEntries(arrayBuffer);

  const sharedStrings = [];
  if (entries["xl/sharedStrings.xml"]) {
    const sstXml = await entries["xl/sharedStrings.xml"].extract();
    const doc = new DOMParser().parseFromString(sstXml, "text/xml");
    doc.querySelectorAll("si").forEach(si => {
      let full = "";
      si.querySelectorAll("t").forEach(t => { full += t.textContent; });
      sharedStrings.push(full);
    });
  }

  // Ambil daftar nama sheet dari xl/workbook.xml
  const sheetNamesMap = {};
  if (entries["xl/workbook.xml"]) {
    const wbXml = await entries["xl/workbook.xml"].extract();
    const wbDoc = new DOMParser().parseFromString(wbXml, "text/xml");
    wbDoc.querySelectorAll("sheet").forEach((sh, i) => {
      sheetNamesMap[i + 1] = sh.getAttribute("name") || `Sheet${i + 1}`;
    });
  }

  const sheetKeys = Object.keys(entries)
    .filter(k => k.startsWith("xl/worksheets/sheet") && k.endsWith(".xml"))
    .sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, "")) || 0;
      const nb = parseInt(b.replace(/\D/g, "")) || 0;
      return na - nb;
    });

  if (sheetKeys.length === 0) throw new Error("Tidak menemukan lembar kerja (worksheet) dalam file Excel");

  const results = [];
  for (let sIdx = 0; sIdx < sheetKeys.length; sIdx++) {
    const k = sheetKeys[sIdx];
    const sheetNum = parseInt(k.replace(/\D/g, "")) || (sIdx + 1);
    const sheetName = sheetNamesMap[sheetNum] || `Sheet${sheetNum}`;
    const sheetXml = await entries[k].extract();
    const sheetDoc = new DOMParser().parseFromString(sheetXml, "text/xml");
    const rows = sheetDoc.querySelectorAll("row");

    function getCellValue(cElem) {
      if (!cElem) return "";
      const type = cElem.getAttribute("t");
      const isNode = cElem.querySelector("is");
      if (isNode) {
        let txt = "";
        isNode.querySelectorAll("t").forEach(t => { txt += t.textContent; });
        return txt;
      }
      const v = cElem.querySelector("v");
      if (!v) return "";
      const raw = v.textContent.trim();
      if (type === "s") {
        const idx = parseInt(raw);
        return sharedStrings[idx] !== undefined ? sharedStrings[idx] : "";
      }
      return raw;
    }

    function colLetterToIdx(colStr) {
      let col = 0;
      for (let i = 0; i < colStr.length; i++) col = col * 26 + (colStr.charCodeAt(i) - 64);
      return col - 1;
    }

    const aoa = [];
    rows.forEach(row => {
      const arr = [];
      row.querySelectorAll("c").forEach(c => {
        const ref = c.getAttribute("r") || "";
        const colMatch = ref.match(/^([A-Z]+)/);
        const cIdx = colMatch ? colLetterToIdx(colMatch[1]) : arr.length;
        arr[cIdx] = getCellValue(c).trim();
      });
      if (arr.some(v => v)) aoa.push(arr);
    });

    const extractedRows = extractRowsFromAOA(aoa);
    if (extractedRows.length > 0) {
      const rawText = aoa.map(r => r.join(" ")).join("\n");
      results.push({ sheetName, extractedRows, rawText });
    }
  }

  return results;
}

function extractRowsFromAOA(aoa) {
  let headerIdx = -1;
  let colNIS = -1, colNama = -1, colNilai = -1, colDesk = -1;

  for (let r = 0; r < Math.min(15, aoa.length); r++) {
    const row = aoa[r] || [];
    let tNIS = -1, tNama = -1, tNilai = -1, tDesk = -1;
    row.forEach((cell, idx) => {
      const val = String(cell || "").trim().toUpperCase();
      if (val === "NIS" || val === "NO. INDUK" || val === "NO INDUK" || val === "NISN") tNIS = idx;
      else if (tNama === -1 && val.includes("NAMA") && !val.includes("SEKOLAH") && !val.includes("GURU")) tNama = idx;
      else if (tNilai === -1 && (val.includes("ANGKA") || val === "NILAI" || val.includes("NILAI AKHIR") || val.includes("SKOR") || val.includes("PENGETAHUAN")) && !val.includes("BLANKO") && !val.includes("PREDIKAT")) tNilai = idx;
      else if (tDesk === -1 && (val.includes("DESKRIPSI") || val.includes("CAPAIAN") || val.includes("KOMPETENSI"))) tDesk = idx;
    });
    if (tNama !== -1 && tNilai !== -1) {
      colNIS = tNIS; colNama = tNama; colNilai = tNilai; colDesk = tDesk;
      headerIdx = r;
      break;
    }
  }

  if (headerIdx === -1) return [];
  const extracted = [];
  for (let i = headerIdx + 1; i < aoa.length; i++) {
    const row = aoa[i] || [];
    const nama = String(row[colNama] || "").trim();
    const nis = colNIS !== -1 ? String(row[colNIS] || "").trim() : "";
    const nilaiRaw = row[colNilai] !== undefined ? String(row[colNilai]).trim() : "";
    const capaian = colDesk !== -1 ? String(row[colDesk] || "").trim() : "";
    if (nama && !nama.toUpperCase().includes("NAMA PESERTA") && !nama.toUpperCase().includes("PETUNJUK") && !nama.toUpperCase().includes("TABEL ACUAN")) {
      extracted.push({ nis, nama, nilaiRaw, capaian });
    }
  }
  return extracted;
}

async function parseXLSXFileAndPreview(arrayBuffer, fileName) {
  const sheets = await extractAllSheetsFromXLSX(arrayBuffer, fileName);
  if (sheets.length === 0) {
    showToast("Tidak menemukan data siswa dan nilai yang valid dalam file XLSX.", "danger");
    return;
  }
  if (sheets.length === 1) {
    processExtractedRowsAndPreview(sheets[0].extractedRows, fileName, sheets[0].rawText, sheets[0].sheetName);
  } else {
    batchMapelImportQueue = sheets.map(sh => ({
      fileName: `${fileName} [Sheet: ${sh.sheetName}]`,
      sheetName: sh.sheetName,
      extractedRows: sh.extractedRows,
      fullText: sh.rawText
    }));
    renderBatchImportPreview(batchMapelImportQueue);
  }
}

// Smart Student Matcher (Presisi & Tahan terhadap Variasi Ejaan)
function findStudentMatch(rawNama, rawNis, rawNisn, customStudents) {
  const targetList = Array.isArray(customStudents) ? customStudents : students;

  if (rawNis) {
    const cleanNis = String(rawNis).trim();
    const st = targetList.find(s => String(s.nis).trim() === cleanNis);
    if (st) return st;
  }
  if (rawNisn) {
    const cleanNisn = String(rawNisn).trim();
    const st = targetList.find(s => s.nisn && String(s.nisn).trim() === cleanNisn);
    if (st) return st;
  }

  if (!rawNama) return null;
  const cleanNama = rawNama.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!cleanNama) return null;

  let st = targetList.find(s => s.nama.trim().toLowerCase().replace(/[^a-z0-9]/g, "") === cleanNama);
  if (st) return st;

  st = targetList.find(s => {
    const sName = s.nama.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    return sName.includes(cleanNama) || cleanNama.includes(sName);
  });
  if (st) return st;

  return null;
}

function extractRowsFromTextOrXml(text) {
  let extractedRows = [];

  if (text.includes("<table") || text.includes("<tr") || text.includes("<html") || text.includes("<Row") || text.includes("<Workbook")) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "text/html");
      const rows = doc.querySelectorAll("tr, Row, row");

      let headerRowIndex = -1;
      let colNIS = -1, colNama = -1, colNilai = -1, colCapaian = -1;

      for (let r = 0; r < rows.length; r++) {
        const cells = rows[r].querySelectorAll("th, td, Cell, cell");
        if (cells.length < 3) continue;

        let tempNIS = -1, tempNama = -1, tempNilai = -1, tempCapaian = -1, curCol = 0;
        cells.forEach(cell => {
          const idxAttr = cell.getAttribute("ss:Index") || cell.getAttribute("index");
          if (idxAttr) curCol = parseInt(idxAttr) - 1;
          const txt = cell.textContent.trim().toUpperCase();

          if (txt === "NIS" || txt === "NO. INDUK" || txt === "NO INDUK" || txt === "NISN") tempNIS = curCol;
          else if (tempNama === -1 && txt.includes("NAMA") && !txt.includes("SEKOLAH") && !txt.includes("GURU")) tempNama = curCol;
          else if (tempNilai === -1 && (txt.includes("ANGKA") || txt === "NILAI" || txt.includes("NILAI AKHIR") || txt.includes("SKOR") || txt.includes("PENGETAHUAN")) && !txt.includes("BLANKO") && !txt.includes("PREDIKAT")) tempNilai = curCol;
          else if (tempCapaian === -1 && (txt.includes("DESKRIPSI") || txt.includes("CAPAIAN") || txt.includes("KOMPETENSI"))) tempCapaian = curCol;
          curCol++;
        });

        if (tempNama !== -1 && tempNilai !== -1) {
          colNIS = tempNIS; colNama = tempNama; colNilai = tempNilai; colCapaian = tempCapaian;
          headerRowIndex = r;
          break;
        }
      }

      if (headerRowIndex !== -1 && colNama !== -1 && colNilai !== -1) {
        for (let i = headerRowIndex + 1; i < rows.length; i++) {
          const dataCells = rows[i].querySelectorAll("th, td, Cell, cell");
          if (dataCells.length < 2) continue;
          const rowData = {};
          let curCol = 0;
          dataCells.forEach(cell => {
            const idxAttr = cell.getAttribute("ss:Index") || cell.getAttribute("index");
            if (idxAttr) curCol = parseInt(idxAttr) - 1;
            const dataTag = cell.querySelector("Data, data");
            rowData[curCol] = dataTag ? dataTag.textContent.trim() : cell.textContent.trim();
            curCol++;
          });

          const nama = rowData[colNama] || "";
          const nis = colNIS !== -1 ? (rowData[colNIS] || "") : "";
          const nilaiRaw = rowData[colNilai] !== undefined ? rowData[colNilai] : "";
          const capaian = colCapaian !== -1 ? (rowData[colCapaian] || "") : "";

          if (nama && !nama.toUpperCase().includes("NAMA PESERTA") && !nama.toUpperCase().includes("PETUNJUK") && !nama.toUpperCase().includes("TABEL ACUAN")) {
            extractedRows.push({ nis, nama, nilaiRaw, capaian });
          }
        }
      }
    } catch (err) {
      console.error("Gagal parsing table:", err);
    }
  }

  if (extractedRows.length === 0) {
    const rawLines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    let delimiter = ",";

    for (let i = 0; i < Math.min(10, rawLines.length); i++) {
      const line = rawLines[i];
      if (line.toUpperCase().includes("NAMA") && (line.toUpperCase().includes("ANGKA") || line.toUpperCase().includes("NILAI") || line.toUpperCase().includes("PENGETAHUAN"))) {
        if (line.includes("\t")) delimiter = "\t";
        else if (line.includes(";")) delimiter = ";";
        else delimiter = ",";
        break;
      }
    }

    function parseCSVLine(line, delim) {
      const result = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') inQuotes = !inQuotes;
        else if (char === delim && !inQuotes) { result.push(cur.trim()); cur = ""; }
        else cur += char;
      }
      result.push(cur.trim());
      return result;
    }

    let headerLineIdx = -1, colNIS = -1, colNama = -1, colNilai = -1, colDesk = -1;
    for (let i = 0; i < Math.min(15, rawLines.length); i++) {
      const parts = parseCSVLine(rawLines[i], delimiter);
      let tNIS = -1, tNama = -1, tNilai = -1, tDesk = -1;
      parts.forEach((p, idx) => {
        const txt = p.replace(/"/g, "").trim().toUpperCase();
        if (txt === "NIS" || txt === "NO. INDUK" || txt === "NO INDUK" || txt === "NISN") tNIS = idx;
        else if (tNama === -1 && txt.includes("NAMA") && !txt.includes("SEKOLAH") && !txt.includes("GURU")) tNama = idx;
        else if (tNilai === -1 && (txt.includes("ANGKA") || txt === "NILAI" || txt.includes("NILAI AKHIR") || txt.includes("SKOR") || txt.includes("PENGETAHUAN")) && !txt.includes("BLANKO") && !txt.includes("PREDIKAT")) tNilai = idx;
        else if (tDesk === -1 && (txt.includes("DESKRIPSI") || txt.includes("CAPAIAN") || txt.includes("KOMPETENSI"))) tDesk = idx;
      });
      if (tNama !== -1 && tNilai !== -1) {
        colNIS = tNIS; colNama = tNama; colNilai = tNilai; colDesk = tDesk;
        headerLineIdx = i;
        break;
      }
    }

    if (headerLineIdx !== -1) {
      for (let i = headerLineIdx + 1; i < rawLines.length; i++) {
        const parts = parseCSVLine(rawLines[i], delimiter);
        if (parts.length < 2) continue;
        const nama = colNama !== -1 && parts[colNama] ? parts[colNama].replace(/"/g, "").trim() : "";
        const nis = colNIS !== -1 && parts[colNIS] ? parts[colNIS].replace(/"/g, "").trim() : "";
        const nilaiRaw = colNilai !== -1 && parts[colNilai] ? parts[colNilai].replace(/"/g, "").trim() : "";
        const capaian = colDesk !== -1 && parts[colDesk] ? parts[colDesk].replace(/"/g, "").trim() : "";
        if (nama && !nama.toUpperCase().includes("NAMA PESERTA") && !nama.toUpperCase().includes("PETUNJUK") && !nama.toUpperCase().includes("TABEL ACUAN")) {
          extractedRows.push({ nis, nama, nilaiRaw, capaian });
        }
      }
    } else {
      for (let i = 0; i < rawLines.length; i++) {
        const parts = parseCSVLine(rawLines[i].trim(), delimiter);
        if (parts.length < 2) continue;
        let rowNIS = "", rowNama = "", rowNilai = "", rowCapaian = "";
        if (/^\d+$/.test(parts[0].trim()) && parts.length >= 3) {
          if (/^\d{2,}$/.test(parts[1].trim()) && isNaN(parts[2].trim())) {
            rowNIS = parts[1].replace(/"/g, "").trim();
            rowNama = parts[2].replace(/"/g, "").trim();
            rowNilai = parts[3] ? parts[3].replace(/"/g, "").trim() : "";
            rowCapaian = parts[6] ? parts[6].replace(/"/g, "").trim() : "";
          } else {
            rowNama = parts[1].replace(/"/g, "").trim();
            rowNilai = parts[2] ? parts[2].replace(/"/g, "").trim() : "";
            rowCapaian = parts[5] ? parts[5].replace(/"/g, "").trim() : "";
          }
        }
        if (rowNama && !rowNama.toUpperCase().includes("NAMA PESERTA") && !rowNama.toUpperCase().includes("PETUNJUK")) {
          extractedRows.push({ nis: rowNIS, nama: rowNama, nilaiRaw: rowNilai, capaian: rowCapaian });
        }
      }
    }
  }
  return extractedRows;
}

function parseAndPreviewMapelFile(text, fileName) {
  const extractedRows = extractRowsFromTextOrXml(text);
  processExtractedRowsAndPreview(extractedRows, fileName, text, "");
}

function analyzeRowsForClassAndMapel(extractedRows, fileName, fullText, sheetName) {
  const detectedClass = detectClassFromExtractedData(extractedRows, fileName, fullText, sheetName);
  const targetCid = (detectedClass && detectedClass.classInfo) ? detectedClass.classInfo.id : (currentMapelPortalClassId || activeClassId);
  const targetClass = classList.find(c => c.id === targetCid) || { id: targetCid, nama: "Kelas Target" };

  const detectedMapel = detectMapelFromText(fileName, fullText, targetCid);
  const classMapels = getMapelListForClass(targetCid);
  const m = (detectedMapel && detectedMapel.mapel) ? detectedMapel.mapel : (classMapels.find(x => x.id === currentMapelPortalId) || classMapels[0] || mapelList[0]);

  const targetStudents = getStudentsForClass(targetCid);
  const matchedItems = [];
  let countMatched = 0, countChanged = 0, countUnmatched = 0, countAnomalies = 0;
  const matchedStudentNisSet = new Set();

  extractedRows.forEach(row => {
    let targetStudent = null;
    if (row.nis) {
      const cleanNis = String(row.nis).trim();
      targetStudent = targetStudents.find(s => String(s.nis).trim() === cleanNis);
    }
    if (!targetStudent && row.nama) {
      const cleanNama = row.nama.trim().toUpperCase();
      targetStudent = targetStudents.find(s => s.nama && s.nama.trim().toUpperCase() === cleanNama);
    }

    let parsedVal = null;
    let isAnomaly = false;
    let anomalyReason = "";

    if (row.nilaiRaw !== undefined && row.nilaiRaw !== "" && row.nilaiRaw !== "-") {
      const rawStr = String(row.nilaiRaw).replace(",", ".").trim();
      const num = Number(rawStr);
      if (isNaN(num)) {
        isAnomaly = true;
        anomalyReason = `Bukan angka ("${row.nilaiRaw}")`;
        countAnomalies++;
      } else if (num < 0 || num > 100) {
        isAnomaly = true;
        anomalyReason = `Di luar rentang 0-100 (${num})`;
        countAnomalies++;
      } else {
        parsedVal = Math.round(num);
      }
    }

    const konversiVal = hitungKonversiDump(parsedVal);
    const predikatVal = hitungPredikatDump(parsedVal);
    let deskripsiVal = (row.capaian && !row.capaian.trim().startsWith("Murid ") && row.capaian.trim().length > 5)
      ? row.capaian.trim()
      : hitungDeskripsiDump(predikatVal, m.id);

    if (targetStudent) {
      countMatched++;
      matchedStudentNisSet.add(String(targetStudent.nis).trim());
      const oldScore = targetStudent.nilai && targetStudent.nilai[m.id] !== undefined ? targetStudent.nilai[m.id] : "-";
      const oldCapaian = targetStudent.capaian && targetStudent.capaian[m.id] !== undefined ? targetStudent.capaian[m.id] : "";
      const isScoreChanged = parsedVal !== null && parsedVal !== oldScore;
      const isCapaianChanged = deskripsiVal && deskripsiVal !== oldCapaian;
      if (isScoreChanged || isCapaianChanged) countChanged++;

      matchedItems.push({
        matched: true, student: targetStudent, nis: targetStudent.nis, nama: targetStudent.nama,
        oldScore, newScore: parsedVal, rawScoreStr: row.nilaiRaw, isAnomaly, anomalyReason,
        konversi: konversiVal, predikat: predikatVal, oldCapaian, newCapaian: deskripsiVal,
        isScoreChanged, isCapaianChanged, status: isAnomaly ? "Anomali" : (isScoreChanged ? "Berubah" : "Tetap")
      });
    } else {
      countUnmatched++;
      matchedItems.push({
        matched: false, nis: row.nis || "-", nama: row.nama || "Siswa Tidak Dikenal",
        oldScore: "-", newScore: parsedVal, rawScoreStr: row.nilaiRaw, isAnomaly, anomalyReason,
        konversi: konversiVal, predikat: predikatVal, oldCapaian: "-", newCapaian: deskripsiVal,
        status: "Tidak Ditemukan"
      });
    }
  });

  // Cek siswa di Buku Induk kelas tersebut yang kosong/terlewat di file Excel
  const missingStudents = targetStudents.filter(s => !matchedStudentNisSet.has(String(s.nis).trim()));
  const emptyScoreStudents = matchedItems.filter(it => it.matched && it.newScore === null && !it.isAnomaly);

  return {
    mapelId: m.id, mapelNama: m.nama, detectedMapel,
    targetClassId: targetCid, targetClassName: targetClass.nama, detectedClass,
    fileName, items: matchedItems,
    countMatched, countChanged, countUnmatched, countAnomalies,
    missingStudents, emptyScoreStudents
  };
}

function processExtractedRowsAndPreview(extractedRows, fileName, fullText, sheetName) {
  if (!extractedRows || extractedRows.length === 0) {
    showToast("Format data tidak terdeteksi. Pastikan memuat kolom Nama Siswa dan Nilai Angka.", "danger");
    resetMapelImportView();
    return;
  }

  const prevSelectedMapelId = currentMapelPortalId;
  const analysis = analyzeRowsForClassAndMapel(extractedRows, fileName, fullText, sheetName);

  // Auto-switch kelas dropdown
  if (analysis.detectedClass && analysis.detectedClass.classInfo) {
    currentMapelPortalClassId = analysis.detectedClass.classInfo.id;
    const classSelectElem = document.getElementById("mapelPortalClassSelect");
    if (classSelectElem) classSelectElem.value = currentMapelPortalClassId;
  }

  // Auto-switch mapel dropdown jika terdeteksi
  const mapelBanner = document.getElementById("mapelDetectedMapelBanner");
  if (analysis.detectedMapel && analysis.detectedMapel.mapel) {
    const detM = analysis.detectedMapel.mapel;
    const wasDifferent = (detM.id !== prevSelectedMapelId);
    currentMapelPortalId = detM.id;
    const mapelSelectElem = document.getElementById("mapelPortalSelect");
    if (mapelSelectElem) mapelSelectElem.value = detM.id;
    updateMapelPortalHeader();

    if (mapelBanner) {
      mapelBanner.style.display = "flex";
      mapelBanner.style.cssText = "display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; padding: 10px 14px; border-radius: 8px; margin-top: 12px; background: " + (wasDifferent ? "#fffbeb; border: 1.5px solid #f59e0b;" : "#eff6ff; border: 1.5px solid #38bdf8;");
      mapelBanner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span style="background: ${wasDifferent ? '#d97706' : '#0284c7'}; color: #fff; padding: 2px 8px; border-radius: 10px; font-size: 0.75rem; font-weight: 700;">
            &#10004; MAPEL TERDETEKSI OTOMATIS
          </span>
          <strong style="color: #0f172a; font-size: 0.9rem;">${detM.nama} (${detM.kode})</strong>
          <span style="font-size: 0.78rem; color: #475569;">dari ${analysis.detectedMapel.source}</span>
        </div>
        ${wasDifferent ? '<span style="font-size: 0.78rem; color: #b45309; font-weight: 700;">Dropdown mapel otomatis dipindahkan agar tidak salah timpa!</span>' : ''}
      `;
    }
  } else if (mapelBanner) {
    mapelBanner.style.display = "none";
  }

  // Banner deteksi kelas
  const bannerElem = document.getElementById("mapelDetectedClassBanner");
  if (bannerElem) {
    if (analysis.detectedClass && analysis.detectedClass.classInfo) {
      const det = analysis.detectedClass;
      const totalCocok = det.nisMatches + det.nameMatches;
      bannerElem.style.display = "flex";
      bannerElem.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <span class="detected-class-badge">&#10004; KELAS TERDETEKSI OTOMATIS</span>
          <span style="font-size: 0.9rem; color: #15803d; font-weight: 700;">${det.classInfo.nama} (${totalCocok} Siswa Cocok)</span>
        </div>
        <div style="font-size: 0.8rem; color: #166534;">Target impor: <b>${det.classInfo.nama}</b></div>
      `;
    } else {
      bannerElem.style.display = "none";
    }
  }

  parsedMapelImportData = analysis;
  const previewContainer = document.getElementById("mapelImportPreview");
  if (!previewContainer) return;

  let anomalyHtml = "";
  if (analysis.countAnomalies > 0 || analysis.missingStudents.length > 0 || analysis.emptyScoreStudents.length > 0) {
    anomalyHtml = `
      <div style="background: #fffbeb; border: 1.5px solid #f59e0b; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; font-size: 0.82rem; color: #92400e;">
        <strong>Peringatan Validasi Anomali Data:</strong>
        <ul style="margin: 4px 0 0 18px; padding: 0;">
          ${analysis.countAnomalies > 0 ? `<li>Ditemukan <b>${analysis.countAnomalies} nilai tidak valid</b> (di luar rentang 0-100 atau bukan angka) — ditandai merah dan tidak akan menimpa nilai lama.</li>` : ''}
          ${analysis.emptyScoreStudents.length > 0 ? `<li>Terdapat <b>${analysis.emptyScoreStudents.length} siswa</b> dengan kolom nilai kosong di file Excel (${analysis.emptyScoreStudents.slice(0, 4).map(s => s.nama).join(", ")}${analysis.emptyScoreStudents.length > 4 ? ", ..." : ""}).</li>` : ''}
          ${analysis.missingStudents.length > 0 ? `<li>Terdapat <b>${analysis.missingStudents.length} siswa di Buku Induk ${analysis.targetClassName}</b> yang belum tercantum di file ini (${analysis.missingStudents.slice(0, 4).map(s => s.nama).join(", ")}${analysis.missingStudents.length > 4 ? ", ..." : ""}).</li>` : ''}
        </ul>
      </div>
    `;
  }

  let previewHtml = `
    <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; margin-top: 10px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
        <span style="font-weight: 700; color: #1e3a8a;">Pratinjau Impor: ${fileName} &rarr; ${analysis.mapelNama} (${analysis.targetClassName})</span>
        <div class="import-summary-bar">
          <span class="summary-pill info">Total: <b>${extractedRows.length}</b></span>
          <span class="summary-pill success">Cocok: <b>${analysis.countMatched}</b></span>
          <span class="summary-pill warning">Berubah: <b>${analysis.countChanged}</b></span>
          ${analysis.countAnomalies > 0 ? `<span class="summary-pill danger">Anomali: <b>${analysis.countAnomalies}</b></span>` : ""}
          ${analysis.countUnmatched > 0 ? `<span class="summary-pill danger">Tidak Ditemukan: <b>${analysis.countUnmatched}</b></span>` : ""}
        </div>
      </div>
      ${anomalyHtml}
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; display: flex; gap: 20px; align-items: center; flex-wrap: wrap;">
        <div style="font-size: 0.82rem; color: #166534; font-weight: 600;">Rumus Otomatis Aktif: Angka, Konversi, Predikat, &amp; Deskripsi Capaian</div>
        <div style="display: flex; gap: 14px; font-size: 0.82rem;">
          <label style="cursor: pointer; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="optApplyNilai" checked> Terapkan Nilai Angka</label>
          <label style="cursor: pointer; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="optApplyCapaian" checked> Terapkan Deskripsi Capaian</label>
        </div>
      </div>
      <div style="max-height: 320px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 6px;">
        <table class="preview-table">
          <thead>
            <tr>
              <th style="width: 38px; text-align: center;">No</th>
              <th style="width: 60px; text-align: center;">NIS</th>
              <th>Nama Siswa</th>
              <th style="width: 70px; text-align: center;">Lama</th>
              <th style="width: 85px; text-align: center; background: #e0f2fe; color: #0369a1;">Baru</th>
              <th style="width: 65px; text-align: center;">Konv</th>
              <th style="width: 60px; text-align: center;">Pred</th>
              <th>Deskripsi Capaian Pembelajaran</th>
              <th style="width: 95px; text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${analysis.items.map((item, idx) => {
              const rowBg = item.isAnomaly ? "#fef2f2" : (item.matched ? (item.isScoreChanged ? "#fefce8" : "#ffffff") : "#fef2f2");
              const badgeClass = item.isAnomaly ? "danger" : (item.matched ? (item.isScoreChanged ? "warning" : "info") : "danger");
              const scoreDisplay = item.isAnomaly ? `<span style="color:#dc2626;" title="${item.anomalyReason}">${item.rawScoreStr} (!)</span>` : (item.newScore !== null ? item.newScore : "-");
              return `
                <tr style="background: ${rowBg};">
                  <td style="text-align: center;">${idx + 1}</td>
                  <td style="text-align: center; font-weight: 600;">${item.nis}</td>
                  <td><b>${item.nama}</b></td>
                  <td style="text-align: center; color: #94a3b8;">${item.oldScore}</td>
                  <td style="text-align: center; font-weight: 700; color: #0284c7;">${scoreDisplay}</td>
                  <td style="text-align: center; color: #64748b;">${item.konversi}</td>
                  <td style="text-align: center; font-weight: 700; color: #1e3a8a;">${item.predikat}</td>
                  <td style="font-size: 0.8rem; color: #334155;">${item.isAnomaly ? `<span style="color:#dc2626;">${item.anomalyReason}</span>` : item.newCapaian}</td>
                  <td style="text-align: center;"><span class="preview-badge ${badgeClass}">${item.status}</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px;">
        <button class="btn btn-outline" onclick="resetMapelImportView()">Batal</button>
        <button class="btn btn-primary" onclick="applyMapelImport()" ${analysis.countMatched === 0 ? "disabled" : ""}>
          <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
          Simpan &amp; Terapkan Nilai Mapel (${analysis.countMatched} Siswa ke ${analysis.targetClassName})
        </button>
      </div>
    </div>
  `;
  previewContainer.innerHTML = previewHtml;
}

function renderBatchImportPreview(queue) {
  const analyses = queue.map(q => analyzeRowsForClassAndMapel(q.extractedRows, q.fileName, q.fullText, q.sheetName));
  parsedMapelImportData = { isBatch: true, analyses };

  const previewContainer = document.getElementById("mapelImportPreview");
  if (!previewContainer) return;

  const totalMatched = analyses.reduce((acc, a) => acc + a.countMatched, 0);
  const totalAnomalies = analyses.reduce((acc, a) => acc + a.countAnomalies, 0);

  previewContainer.innerHTML = `
    <div style="background: #ffffff; border: 1.5px solid #0284c7; border-radius: 8px; padding: 16px; margin-top: 10px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
        <div>
          <strong style="color: #1e3a8a; font-size: 1rem;">Batch Impor Multi-File / Multi-Sheet (${analyses.length} Item Terdeteksi)</strong>
          <div style="font-size: 0.82rem; color: #64748b;">Setiap file/sheet otomatis dipetakan ke Kelas dan Mata Pelajaran yang sesuai.</div>
        </div>
        <div class="import-summary-bar">
          <span class="summary-pill success">Total Cocok: <b>${totalMatched} Siswa</b></span>
          ${totalAnomalies > 0 ? `<span class="summary-pill danger">Anomali: <b>${totalAnomalies}</b></span>` : ""}
        </div>
      </div>

      <div style="max-height: 320px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 6px;">
        <table class="preview-table">
          <thead>
            <tr>
              <th style="width: 35px;">No</th>
              <th>Sumber File / Sheet</th>
              <th>Kelas Target</th>
              <th>Mata Pelajaran</th>
              <th style="text-align: center;">Cocok</th>
              <th style="text-align: center;">Berubah</th>
              <th style="text-align: center;">Anomali/Kosong</th>
            </tr>
          </thead>
          <tbody>
            ${analyses.map((a, idx) => `
              <tr>
                <td style="text-align: center;">${idx + 1}</td>
                <td style="font-size: 0.82rem;"><b>${a.fileName}</b></td>
                <td><span class="preview-badge info">${a.targetClassName}</span></td>
                <td><b>${a.mapelNama}</b></td>
                <td style="text-align: center; font-weight: 700; color: #15803d;">${a.countMatched}</td>
                <td style="text-align: center; font-weight: 700; color: #b45309;">${a.countChanged}</td>
                <td style="text-align: center; font-size: 0.8rem; color: ${a.countAnomalies > 0 ? '#dc2626' : '#64748b'};">
                  ${a.countAnomalies} anomali / ${a.missingStudents.length} belum ada
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px;">
        <button class="btn btn-outline" onclick="resetMapelImportView()">Batal</button>
        <button class="btn btn-primary" onclick="applyMapelImport()" ${totalMatched === 0 ? "disabled" : ""}>
          <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
          Terapkan Semua ke Database (${analyses.length} File/Sheet)
        </button>
      </div>
    </div>
  `;
}

function resetMapelImportView() {
  parsedMapelImportData = null;
  batchMapelImportQueue = [];
  const preview = document.getElementById("mapelImportPreview");
  if (preview) {
    preview.innerHTML = `
      <div style="text-align: center; padding: 24px; color: #94a3b8; font-size: 0.88rem;">
        Belum ada file yang dipilih atau teks yang ditempel. Unggah 1 atau banyak file Excel (.xlsx / .xls) atau tempel teks di atas untuk melihat pratinjau nilai sebelum disimpan.
      </div>
    `;
  }
  const mapelBanner = document.getElementById("mapelDetectedMapelBanner");
  if (mapelBanner) mapelBanner.style.display = "none";
  const banner = document.getElementById("mapelDetectedClassBanner");
  if (banner) banner.style.display = "none";
  const fileInput = document.getElementById("mapelImportFileInput");
  if (fileInput) fileInput.value = "";
  const pasteElem = document.getElementById("mapelPasteTextarea");
  if (pasteElem) pasteElem.value = "";
}

function applySingleAnalysisToDatabase(analysis, applyNilai, applyCapaian) {
  const targetCid = analysis.targetClassId;
  if (!requireClassWriteAccess(targetCid)) return 0;

  const targetStudents = getStudentsForClass(targetCid);
  const mapelId = analysis.mapelId;
  let updateCount = 0;

  analysis.items.forEach(item => {
    if (item.matched && !item.isAnomaly) {
      const st = targetStudents.find(s =>
        (item.nis && String(s.nis).trim() === String(item.nis).trim()) ||
        (s.nama && item.nama && s.nama.trim().toUpperCase() === item.nama.trim().toUpperCase())
      );
      if (st) {
        if (!st.nilai) st.nilai = {};
        if (!st.capaian) st.capaian = {};
        if (applyNilai && item.newScore !== null && !isNaN(item.newScore)) {
          st.nilai[mapelId] = item.newScore;
        }
        if (applyCapaian && item.newCapaian && item.newCapaian !== "-") {
          st.capaian[mapelId] = item.newCapaian;
        }
        if (typeof syncStudentMapelToCloud === "function") {
          syncStudentMapelToCloud(targetCid, st.nis, mapelId, st.nilai[mapelId], st.capaian[mapelId]);
        }
        updateCount++;
      }
    }
  });

  saveStudentsForClass(targetCid, targetStudents);
  return updateCount;
}

function applyMapelImport() {
  if (!parsedMapelImportData) {
    showToast("Tidak ada data impor yang aktif.", "danger");
    return;
  }

  const applyNilai = document.getElementById("optApplyNilai")?.checked ?? true;
  const applyCapaian = document.getElementById("optApplyCapaian")?.checked ?? true;

  if (parsedMapelImportData.isBatch) {
    let totalUpdated = 0;
    parsedMapelImportData.analyses.forEach(a => {
      totalUpdated += applySingleAnalysisToDatabase(a, applyNilai, applyCapaian);
    });
    calculateAllStats();
    renderAll();
    showToast(`Batch impor selesai! Total ${totalUpdated} nilai siswa berhasil disimpan ke kelas masing-masing.`);
    closeMapelPortalModal();
    return;
  }

  const updateCount = applySingleAnalysisToDatabase(parsedMapelImportData, applyNilai, applyCapaian);
  if (parsedMapelImportData.targetClassId === activeClassId) {
    calculateAllStats();
    persistData();
    renderAll();
  } else {
    renderClassDropdown();
  }

  showToast(`Berhasil menerapkan nilai & deskripsi ${parsedMapelImportData.mapelNama} untuk ${updateCount} siswa ke ${parsedMapelImportData.targetClassName}!`);
  closeMapelPortalModal();
}

// INPUT NILAI LANGSUNG (GRID CEPAT 1 MAPEL DENGAN RUMUS OTOMATIS)
function renderMapelDirectGrid() {
  const m = mapelList.find(x => x.id === currentMapelPortalId) || mapelList[0];
  const container = document.getElementById("mapelDirectGridContainer");
  if (!container || !m) return;

  const targetCid = currentMapelPortalClassId || activeClassId;
  const targetClass = classList.find(c => c.id === targetCid) || { nama: "Kelas" };
  const targetStudents = getStudentsForClass(targetCid);

  let html = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
      <div>
        <span style="font-weight: 700; color: #1e3a8a; font-size: 0.95rem;">
          Input Nilai Langsung: ${m.nama} (${m.kode}) &mdash; <span style="color: #0284c7;">${targetClass.nama}</span>
        </span>
        <div style="font-size: 0.8rem; color: #64748b;">
          Ketik angka nilai lalu tekan <b>Enter</b> untuk berpindah baris. Deskripsi otomatis diperbarui seketika!
        </div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-sm btn-outline" onclick="autoFillMapelCapaian()">
          <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          Segarkan Deskripsi Otomatis
        </button>
        <button class="btn btn-sm btn-success" onclick="saveMapelDirectGrid()">
          <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
          Simpan Nilai (${targetClass.nama})
        </button>
      </div>
    </div>

    <div style="max-height: 400px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 6px;">
      <table class="grid-input-table">
        <thead>
          <tr>
            <th style="width: 35px; text-align: center;">No</th>
            <th style="width: 55px; text-align: center;">NIS</th>
            <th style="width: 175px;">Nama Peserta Didik</th>
            <th style="width: 80px; text-align: center; background: #059669;">Angka</th>
            <th style="width: 65px; text-align: center;">Konversi</th>
            <th style="width: 65px; text-align: center;">Predikat</th>
            <th>Uraian Capaian Kompetensi (Deskripsi Rapor Otomatis)</th>
          </tr>
        </thead>
        <tbody>
  `;

  targetStudents.forEach((s, idx) => {
    const scoreVal = s.nilai && s.nilai[m.id] !== undefined ? s.nilai[m.id] : "";
    const konv = hitungKonversiDump(scoreVal);
    const pred = hitungPredikatDump(scoreVal);
    let capVal = s.capaian && s.capaian[m.id] !== undefined ? s.capaian[m.id] : hitungDeskripsiDump(pred, m.id);

    html += `
      <tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td style="text-align: center; font-weight: bold;">${s.nis}</td>
        <td><b>${s.nama}</b></td>
        <td style="text-align: center;">
          <input type="number" min="0" max="100" class="grid-score-input" id="directScore_${idx}" value="${scoreVal}" oninput="onDirectScoreInput(${idx})" onkeydown="handleGridScoreKeyDown(event, ${idx})">
        </td>
        <td style="text-align: center; font-weight: 600; color: #475569;" id="directKonv_${idx}">${konv}</td>
        <td style="text-align: center; font-weight: bold; color: #1e3a8a;" id="directPred_${idx}">${pred}</td>
        <td>
          <input type="text" class="grid-capaian-input" id="directCap_${idx}" value="${capVal}" placeholder="Uraian kompetensi raport otomatis...">
        </td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  container.innerHTML = html;
}

function onDirectScoreInput(idx) {
  const scoreInput = document.getElementById(`directScore_${idx}`);
  const konvElem = document.getElementById(`directKonv_${idx}`);
  const predElem = document.getElementById(`directPred_${idx}`);
  const capInput = document.getElementById(`directCap_${idx}`);
  if (!scoreInput) return;

  const num = parseFloat(scoreInput.value);
  const konv = hitungKonversiDump(num);
  const pred = hitungPredikatDump(num);
  const desk = hitungDeskripsiDump(pred, currentMapelPortalId);

  if (konvElem) konvElem.innerText = konv;
  if (predElem) predElem.innerText = pred;
  if (capInput) capInput.value = desk;
}

function handleGridScoreKeyDown(event, currentIndex) {
  if (event.key === "Enter" || event.key === "ArrowDown") {
    event.preventDefault();
    const nextElem = document.getElementById(`directScore_${currentIndex + 1}`);
    if (nextElem) {
      nextElem.focus();
      nextElem.select();
    }
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    const prevElem = document.getElementById(`directScore_${currentIndex - 1}`);
    if (prevElem) {
      prevElem.focus();
      prevElem.select();
    }
  }
}

function autoFillMapelCapaian() {
  const m = mapelList.find(x => x.id === currentMapelPortalId) || mapelList[0];
  if (!m) return;
  const targetCid = currentMapelPortalClassId || activeClassId;
  const targetStudents = getStudentsForClass(targetCid);

  targetStudents.forEach((s, idx) => {
    onDirectScoreInput(idx);
  });

  showToast("Deskripsi capaian seluruh siswa telah diperbarui otomatis sesuai rumus predikat!");
}

function saveMapelDirectGrid() {
  const m = mapelList.find(x => x.id === currentMapelPortalId) || mapelList[0];
  if (!m) return;
  const targetCid = currentMapelPortalClassId || activeClassId;
  const targetClass = classList.find(c => c.id === targetCid) || { nama: "Kelas Target" };
  const targetStudents = getStudentsForClass(targetCid);

  targetStudents.forEach((s, idx) => {
    const scoreInput = document.getElementById(`directScore_${idx}`);
    const capInput = document.getElementById(`directCap_${idx}`);

    if (!s.nilai) s.nilai = {};
    if (!s.capaian) s.capaian = {};

    if (scoreInput && scoreInput.value !== "") {
      const num = parseFloat(scoreInput.value);
      if (!isNaN(num)) s.nilai[m.id] = Math.max(0, Math.min(100, Math.round(num)));
    }
    if (capInput) {
      s.capaian[m.id] = capInput.value.trim();
    }
  });

  saveStudentsForClass(targetCid, targetStudents);

  if (targetCid === activeClassId) {
    calculateAllStats();
    persistData();
    renderAll();
  } else {
    renderClassDropdown();
  }

  showToast(`Nilai & deskripsi ${m.nama} berhasil disimpan ke database ${targetClass.nama}!`);
}

// Toast Notifikasi
function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  if (type === "danger") toast.style.borderLeftColor = "#ef4444";
  const icon = type === 'danger' ? '&#10008;' : '&#10004;';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// =============================================================================
// MODUL GOOGLE FIREBASE MULTI-USER REALTIME CLOUD INTEGRATION
// =============================================================================
let firebaseApp = null;
let firestoreDb = null;
let isCloudConnected = false;
let cloudUnsubscribers = [];
let isRemoteUpdating = false;

function updateCloudStatusUI(connected, projectId, errorMsg) {
  const pill = document.getElementById("cloudStatusPill");
  const dot = document.getElementById("cloudStatusDot");
  const text = document.getElementById("cloudStatusText");

  const modalLabel = document.getElementById("cloudModalStatusLabel");
  const modalDetail = document.getElementById("cloudModalProjectDetail");
  const modalBadge = document.getElementById("cloudModalBadge");
  const btnUp = document.getElementById("btnSyncUpCloud");
  const btnDown = document.getElementById("btnSyncDownCloud");
  const btnDisc = document.getElementById("btnDisconnectCloud");

  const sheetBadge = document.getElementById("sheetCloudStatusBadge");
  const sheetProject = document.getElementById("sheetCloudProjectName");

  if (connected) {
    if (pill) pill.classList.add("cloud-active");
    if (dot) dot.style.backgroundColor = "#10b981";
    if (text) text.innerText = "Online (Cloud)";

    if (modalLabel) modalLabel.innerHTML = "🟢 Terhubung Cloud (Multi-User Realtime Aktif)";
    if (modalDetail) modalDetail.innerText = `Project ID: ${projectId || "Firebase Cloud"}. Perubahan disinkronkan langsung ke seluruh pengguna.`;
    if (modalBadge) {
      modalBadge.style.background = "#15803d";
      modalBadge.style.color = "#ffffff";
      modalBadge.innerText = "Terhubung";
    }
    if (btnUp) btnUp.disabled = false;
    if (btnDown) btnDown.disabled = false;
    if (btnDisc) btnDisc.disabled = false;

    if (sheetBadge) {
      sheetBadge.style.background = "#dcfce7";
      sheetBadge.style.color = "#15803d";
      sheetBadge.innerText = "🟢 Terhubung Realtime";
    }
    if (sheetProject) sheetProject.innerText = projectId || "Firebase Cloud";
  } else {
    if (pill) pill.classList.remove("cloud-active");
    if (dot) dot.style.backgroundColor = errorMsg ? "#f59e0b" : "#94a3b8";
    if (text) text.innerText = errorMsg ? "Koneksi Bermasalah" : "Offline";

    if (modalLabel) modalLabel.innerHTML = errorMsg ? "🟠 Koneksi Firebase Gagal" : "⚪ Mode Offline (Tersimpan Lokal di Perangkat)";
    if (modalDetail) modalDetail.innerText = errorMsg ? `Keterangan: ${errorMsg}. Periksa kembali config atau aturan Firestore.` : "Data rapor tersimpan aman di browser Anda. Hubungkan ke Firebase untuk sinkronisasi realtime.";
    if (modalBadge) {
      modalBadge.style.background = errorMsg ? "#fef3c7" : "#cbd5e1";
      modalBadge.style.color = errorMsg ? "#b45309" : "#334155";
      modalBadge.innerText = errorMsg ? "Error" : "Offline";
    }
    if (btnUp) btnUp.disabled = true;
    if (btnDown) btnDown.disabled = true;
    if (btnDisc) btnDisc.disabled = !localStorage.getItem("smk_muh_firebase_config");

    if (sheetBadge) {
      sheetBadge.style.background = "#f1f5f9";
      sheetBadge.style.color = "#64748b";
      sheetBadge.innerText = "⚪ Lokal (Offline)";
    }
    if (sheetProject) sheetProject.innerText = "Belum Terhubung";
  }
}

function flashCloudSyncDot() {
  const dot = document.getElementById("cloudStatusDot");
  if (dot) {
    dot.classList.remove("dot-pulsing");
    void dot.offsetWidth;
    dot.classList.add("dot-pulsing");
    setTimeout(() => dot.classList.remove("dot-pulsing"), 1000);
  }
}

function openFirebaseConfigModal() {
  const modal = document.getElementById("firebaseConfigModal");
  if (modal) modal.classList.add("active");

  const inputElem = document.getElementById("firebaseConfigInput");
  const saved = localStorage.getItem("smk_muh_firebase_config");
  if (inputElem && saved && !inputElem.value) {
    try {
      inputElem.value = JSON.stringify(JSON.parse(saved), null, 2);
    } catch (e) {
      inputElem.value = saved;
    }
  }
}

function closeFirebaseConfigModal() {
  const modal = document.getElementById("firebaseConfigModal");
  if (modal) modal.classList.remove("active");
}

function parseFirebaseConfig(rawText) {
  if (!rawText || !rawText.trim()) throw new Error("Konfigurasi Firebase masih kosong.");
  const trimmed = rawText.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      return JSON.parse(trimmed);
    } catch (e) {}
  }

  const extract = (key) => {
    const regex = new RegExp(key + "\\s*:\\s*['\"]([^'\"]+)['\"]", "i");
    const m = trimmed.match(regex);
    return m ? m[1] : null;
  };

  const apiKey = extract("apiKey");
  const authDomain = extract("authDomain");
  const projectId = extract("projectId");
  const storageBucket = extract("storageBucket");
  const messagingSenderId = extract("messagingSenderId");
  const appId = extract("appId");

  if (!apiKey || !projectId) {
    throw new Error("Format config tidak valid. Pastikan memuat apiKey dan projectId.");
  }

  return { apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId };
}

async function saveAndConnectFirebase() {
  const inputElem = document.getElementById("firebaseConfigInput");
  if (!inputElem) return;
  try {
    const config = parseFirebaseConfig(inputElem.value);
    localStorage.setItem("smk_muh_firebase_config", JSON.stringify(config));
    await connectFirebase(config, true);
  } catch (err) {
    showToast("Gagal membaca konfigurasi: " + err.message, "danger");
    updateCloudStatusUI(false, null, err.message);
  }
}

async function connectFirebase(config, showToasts = false) {
  if (typeof firebase === "undefined" || !firebase.initializeApp) {
    updateCloudStatusUI(false, null, "Pustaka Firebase SDK belum dapat dimuat");
    if (showToasts) showToast("Pustaka Firebase SDK belum dimuat. Pastikan ada koneksi internet saat pertama membuka file.", "danger");
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebaseApp = firebase.initializeApp(config);
    } else {
      firebaseApp = firebase.app();
    }
    firestoreDb = firebase.firestore();

    const testDoc = await firestoreDb.collection("smk_muh_erapor").doc("config").get();

    isCloudConnected = true;
    updateCloudStatusUI(true, config.projectId);
    startRealtimeCloudListeners();

    if (showToasts) {
      showToast("Berhasil terhubung ke Firebase Cloud (" + config.projectId + ")! Sinkronisasi Realtime Aktif.");
    }
  } catch (err) {
    isCloudConnected = false;
    updateCloudStatusUI(false, config.projectId, err.message);
    if (showToasts) {
      showToast("Gagal terhubung ke Firebase: " + err.message, "danger");
    }
  }
}

function disconnectFirebase() {
  cloudUnsubscribers.forEach(unsub => {
    try { unsub(); } catch (e) {}
  });
  cloudUnsubscribers = [];
  localStorage.removeItem("smk_muh_firebase_config");
  isCloudConnected = false;
  firestoreDb = null;
  updateCloudStatusUI(false, null);
  showToast("Koneksi cloud diputuskan. Aplikasi beralih ke Mode Offline (Lokal).");
}

function startRealtimeCloudListeners() {
  if (!firestoreDb) return;
  cloudUnsubscribers.forEach(unsub => {
    try { unsub(); } catch (e) {}
  });
  cloudUnsubscribers = [];

  try {
    const unsubConfig = firestoreDb.collection("smk_muh_erapor").doc("config").onSnapshot(doc => {
      if (isRemoteUpdating || !doc.exists) return;
      const data = doc.data();
      if (data && data.schoolInfo) {
        schoolInfo = data.schoolInfo;
        localStorage.setItem("smk_muh_school_info", JSON.stringify(schoolInfo));
        renderHeader();
      }
      if (data && Array.isArray(data.classList)) {
        classList = data.classList;
        localStorage.setItem("smk_muh_classes", JSON.stringify(classList));
        renderClassDropdown();
      }
      flashCloudSyncDot();
    }, err => {
      console.warn("Realtime listener config error:", err);
    });
    cloudUnsubscribers.push(unsubConfig);

    classList.forEach(c => {
      const unsubClass = firestoreDb.collection("smk_muh_erapor").doc("students_" + c.id).onSnapshot(doc => {
        if (isRemoteUpdating || !doc.exists) return;
        const data = doc.data();
        if (data && Array.isArray(data.students)) {
          localStorage.setItem("smk_muh_students_" + c.id, JSON.stringify(data.students));
          if (c.id === activeClassId) {
            isRemoteUpdating = true;
            students = data.students;
            localStorage.setItem("smk_muh_students", JSON.stringify(data.students));
            renderAll();
            calculateAllStats();
            isRemoteUpdating = false;
          }
          renderClassDropdown();
          flashCloudSyncDot();
        }
      }, err => {
        console.warn("Realtime listener error class " + c.id + ":", err);
      });
      cloudUnsubscribers.push(unsubClass);
    });
  } catch (err) {
    console.error("Gagal memulai listener cloud:", err);
  }
}

async function syncClassDataToCloud(classId) {
  if (!firestoreDb || !isCloudConnected) return;
  try {
    const classStudents = getStudentsForClass(classId);
    await firestoreDb.collection("smk_muh_erapor").doc("students_" + classId).set({
      classId,
      students: classStudents,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    flashCloudSyncDot();
  } catch (err) {
    console.error("Gagal sinkronisasi kelas " + classId + " ke cloud:", err);
  }
}

async function syncAllLocalToCloud() {
  if (!firestoreDb || !isCloudConnected) {
    showToast("Belum terhubung ke Firebase Cloud.", "danger");
    return;
  }
  showToast("Mengunggah seluruh data lokal ke Firebase Cloud...");
  try {
    await firestoreDb.collection("smk_muh_erapor").doc("config").set({
      schoolInfo,
      classList,
      mapelList,
      ekskulList,
      p5Projects,
      coverConfig,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    for (const c of classList) {
      const cStudents = getStudentsForClass(c.id);
      await firestoreDb.collection("smk_muh_erapor").doc("students_" + c.id).set({
        classId: c.id,
        className: c.nama,
        students: cStudents,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }

    flashCloudSyncDot();
    showToast("Sukses! Seluruh data (6 kelas, pengaturan, logo) berhasil diunggah ke Cloud.", "success");
  } catch (err) {
    showToast("Gagal mengunggah data: " + err.message, "danger");
  }
}

async function pullAllFromCloud() {
  if (!firestoreDb || !isCloudConnected) {
    showToast("Belum terhubung ke Firebase Cloud.", "danger");
    return;
  }
  showToast("Mengunduh seluruh data dari Firebase Cloud...");
  try {
    isRemoteUpdating = true;

    const configDoc = await firestoreDb.collection("smk_muh_erapor").doc("config").get();
    if (configDoc.exists) {
      const data = configDoc.data();
      if (data.schoolInfo) {
        schoolInfo = data.schoolInfo;
        localStorage.setItem("smk_muh_school_info", JSON.stringify(schoolInfo));
      }
      if (Array.isArray(data.classList)) {
        classList = data.classList;
        localStorage.setItem("smk_muh_classes", JSON.stringify(classList));
      }
      if (Array.isArray(data.mapelList)) {
        mapelList = data.mapelList;
        saveMapelListForClass(activeClassId, mapelList);
      }
      if (Array.isArray(data.ekskulList)) {
        ekskulList = data.ekskulList;
        localStorage.setItem("smk_muh_ekskul_list", JSON.stringify(ekskulList));
      }
      if (data.coverConfig) {
        coverConfig = data.coverConfig;
        localStorage.setItem("smk_muh_cover_config", JSON.stringify(coverConfig));
      }
    }

    for (const c of classList) {
      const classDoc = await firestoreDb.collection("smk_muh_erapor").doc("students_" + c.id).get();
      if (classDoc.exists) {
        const cData = classDoc.data();
        if (Array.isArray(cData.students)) {
          localStorage.setItem("smk_muh_students_" + c.id, JSON.stringify(cData.students));
          if (c.id === activeClassId) {
            students = cData.students;
            localStorage.setItem("smk_muh_students", JSON.stringify(students));
          }
        }
      }
    }

    isRemoteUpdating = false;
    calculateAllStats();
    renderAll();
    renderClassDropdown();
    flashCloudSyncDot();
    showToast("Sukses! Data lokal telah disinkronkan dengan data terbaru dari Cloud.", "success");
  } catch (err) {
    isRemoteUpdating = false;
    showToast("Gagal mengunduh data: " + err.message, "danger");
  }
}

function initFirebase() {
  const saved = localStorage.getItem("smk_muh_firebase_config");
  if (saved) {
    try {
      const config = JSON.parse(saved);
      connectFirebase(config, false);
    } catch (e) {
      console.warn("Config Firebase tersimpan tidak valid:", e);
      updateCloudStatusUI(false, null);
    }
  } else {
    updateCloudStatusUI(false, null);
  }
}

// Sinkronisasi Per-Siswa & Per-Mapel (Dot Notation) agar kolaborasi 6 wali kelas & 14 guru mapel tidak saling menimpa
async function syncStudentMapelToCloud(classId, nis, mapelId, score, capaian) {
  if (!firestoreDb || !isCloudConnected || !nis || !mapelId) return;
  try {
    const docRef = firestoreDb.collection("smk_muh_erapor")
      .doc("classes")
      .collection(classId)
      .doc(String(nis).trim());
    const payload = {
      nis: String(nis).trim(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    if (score !== undefined && score !== null) payload[`nilai.${mapelId}`] = score;
    if (capaian !== undefined && capaian !== null) payload[`capaian.${mapelId}`] = capaian;
    await docRef.set(payload, { merge: true });
    flashCloudSyncDot();
  } catch (err) {
    console.warn("Per-student dot-notation cloud sync skipped:", err.message);
  }
}

// Alias kompatibilitas agar tidak pernah terjadi ReferenceError
function updateSchoolNameUI() { renderHeader(); }
function renderClassNavigation() { renderClassDropdown(); }
function renderStudentTable() { renderAll(); }
function recalculateClassStats() { calculateAllStats(); }
function updateClassButtonsStudentCount() { renderClassDropdown(); }