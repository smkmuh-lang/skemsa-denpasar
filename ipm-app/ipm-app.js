/**
 * ============================================================================
 * SIM PR IPM — APPLICATION LOGIC & INTEGRASI AUTO-POIN KESISWAAN
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 */

let ipmState = {
  tahunAjaran: "2026/2027",
  skipLegacyTrx: true,
  iuranSemester: "ganjil",
  members: [],
  proker: [],
  kas: []
};

let activeIpmTab = "dashboard";

function escHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtRp(num) {
  const n = Number(num) || 0;
  const sign = n < 0 ? "-" : "";
  return sign + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
}

function getPeriodeFromDate(tgl) {
  const s = String(tgl || "").trim();
  if (/^\d{4}-\d{2}/.test(s)) return s.slice(0, 7);
  return "-";
}

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getGlobalTahunAjaran() {
  try {
    const g = localStorage.getItem("smkm_global_tahun_ajaran");
    if (g && g.trim()) return g.trim();
  } catch (_) {}
  return ipmState.tahunAjaran || "2026/2027";
}

function getSchoolMeta() {
  const def = {
    namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
    alamat: "Jl. Batanta No. 80, Kota Denpasar - Bali 80113",
    npsn: "69987343",
    kepalaSekolah: "D.M. Edy Suprayitno, S.Pd., Gr.",
    nbmKepsek: "1.197.982",
    kaurKesiswaan: "Ronny Irvano, S.Kom.",
    nbmKaur: "1.624.125"
  };
  try {
    const raw = JSON.parse(localStorage.getItem("kesiswaan_school_settings") || "null");
    if (raw && typeof raw === "object") return Object.assign({}, def, raw);
  } catch (_) {}
  return def;
}

// ============================================================================
// LOAD & SAVE STATE
// ============================================================================
function loadIpmState() {
  try {
    const raw = localStorage.getItem(IPM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        ipmState = {
          tahunAjaran: parsed.tahunAjaran || getGlobalTahunAjaran(),
          skipLegacyTrx: parsed.skipLegacyTrx !== false,
          iuranSemester: parsed.iuranSemester === "genap" ? "genap" : "ganjil",
          members: Array.isArray(parsed.members) ? parsed.members : JSON.parse(JSON.stringify(DEFAULT_IPM_MEMBERS)),
          proker: Array.isArray(parsed.proker) ? parsed.proker : JSON.parse(JSON.stringify(DEFAULT_IPM_PROKER)),
          kas: Array.isArray(parsed.kas) ? parsed.kas : JSON.parse(JSON.stringify(DEFAULT_IPM_KAS))
        };
        return;
      }
    }
  } catch (e) {
    console.warn("Gagal membaca data IPM lokal:", e);
  }
  ipmState = {
    tahunAjaran: getGlobalTahunAjaran(),
    skipLegacyTrx: true,
    iuranSemester: "ganjil",
    members: JSON.parse(JSON.stringify(DEFAULT_IPM_MEMBERS)),
    proker: JSON.parse(JSON.stringify(DEFAULT_IPM_PROKER)),
    kas: JSON.parse(JSON.stringify(DEFAULT_IPM_KAS))
  };
  saveIpmState();
}

function saveIpmState() {
  try {
    ipmState.tahunAjaran = getGlobalTahunAjaran();
    localStorage.setItem(IPM_STORAGE_KEY, JSON.stringify(ipmState));
  } catch (e) {
    console.error("Gagal menyimpan state IPM:", e);
  }
}

// ============================================================================
// MASTER SISWA & INTEGRASI AUTO-POIN KESISWAAN
// ============================================================================
function getKesiswaanMasterStudents() {
  try {
    const raw = localStorage.getItem("kesiswaan_master_students_v3") || localStorage.getItem("kesiswaan_master_students");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  if (typeof masterStudents !== "undefined" && Array.isArray(masterStudents)) {
    return JSON.parse(JSON.stringify(masterStudents));
  }
  return [];
}

function getKesiswaanPoinHistory() {
  try {
    const raw = localStorage.getItem("kesiswaan_poin_history");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  if (typeof poinLogHistory !== "undefined" && Array.isArray(poinLogHistory)) {
    return JSON.parse(JSON.stringify(poinLogHistory));
  }
  return [];
}

function hasLegacyIpmPointLog(logs, nisStr) {
  return logs.some((l) => {
    if (String(l.nis) !== nisStr) return false;
    if (String(l.id || "").startsWith("IPM-PGR-")) return false;
    const ket = String(l.ket || "").toLowerCase();
    const kode = String(l.kode || "").toUpperCase();
    return kode === "P11" || (ket.includes("pengurus") && ket.includes("ipm"));
  });
}

function getMemberKesiswaanSyncStatus(member, logs) {
  if (member.peran !== "Pengurus") {
    return { kind: "anggota", label: "Anggota (Non-Poin)", cls: "bg-slate-100 text-slate-600" };
  }
  if (member.status !== "Aktif") {
    return { kind: "nonaktif", label: `${member.status} (0 Poin)`, cls: "bg-amber-50 text-amber-700 border border-amber-200" };
  }
  const nisStr = String(member.nis || "").trim();
  if (!nisStr) {
    return { kind: "no_nis", label: "Belum Ada NIS", cls: "bg-rose-50 text-rose-700 border border-rose-200" };
  }
  const autoLog = logs.find((l) => String(l.id) === `IPM-PGR-${nisStr}`);
  if (autoLog) {
    return { kind: "synced", label: `Auto +${autoLog.total} Poin (P11)`, cls: "bg-emerald-100 text-emerald-800 border border-emerald-200" };
  }
  if (ipmState.skipLegacyTrx && hasLegacyIpmPointLog(logs, nisStr)) {
    return { kind: "legacy", label: "Tercatat (+40 Log Historis)", cls: "bg-sky-100 text-sky-800 border border-sky-200" };
  }
  return { kind: "pending", label: "Siap Sinkron", cls: "bg-amber-100 text-amber-800" };
}

function syncPengurusPoinKeKesiswaan(showAlert = false) {
  const students = getKesiswaanMasterStudents();
  const logs = getKesiswaanPoinHistory();

  // Map pengurus aktif yang berhak mendapat poin
  const activePengurusMap = new Map();
  ipmState.members.forEach((m) => {
    const nisStr = String(m.nis || "").trim();
    if (m.peran === "Pengurus" && m.status === "Aktif" && nisStr) {
      activePengurusMap.set(nisStr, m);
    }
  });

  // 1. Hapus entri auto-sync IPM-PGR-* yang tidak lagi menjadi Pengurus Aktif atau terkena skipLegacyTrx
  let removedCount = 0;
  const cleanedLogs = logs.filter((l) => {
    const idStr = String(l.id || "");
    if (!idStr.startsWith("IPM-PGR-")) return true;
    const nisStr = idStr.replace("IPM-PGR-", "");
    const m = activePengurusMap.get(nisStr);
    if (!m) {
      removedCount++;
      return false;
    }
    if (ipmState.skipLegacyTrx && hasLegacyIpmPointLog(logs, nisStr)) {
      removedCount++;
      return false;
    }
    return true;
  });

  // 2. Tambah / perbarui entri IPM-PGR-<nis> untuk setiap Pengurus Aktif
  let addedCount = 0;
  let updatedCount = 0;
  let skippedLegacyCount = 0;

  activePengurusMap.forEach((m, nisStr) => {
    if (ipmState.skipLegacyTrx && hasLegacyIpmPointLog(cleanedLogs, nisStr)) {
      skippedLegacyCount++;
      return;
    }
    const poin = Math.max(0, parseInt(m.poinKesiswaan, 10) || 40);
    const logId = `IPM-PGR-${nisStr}`;
    const ket = `Pengurus PR IPM (${m.jabatan || "Pengurus"} — ${m.bidang || "PR IPM"})`;
    const stu = students.find((s) => String(s.nis) === nisStr);
    const existingIdx = cleanedLogs.findIndex((l) => String(l.id) === logId);

    const payload = {
      id: logId,
      tgl: existingIdx >= 0 ? (cleanedLogs[existingIdx].tgl || todayIso()) : todayIso(),
      nama: (stu && stu.nama) || m.nama,
      nis: Number(nisStr) || nisStr,
      kelas: (stu && stu.kelas) || m.kelas || "-",
      kode: "P11",
      ket,
      nilai: poin,
      qty: 1,
      total: poin,
      pelapor: "PR IPM (Auto-Sync)",
      source: "ipm_app"
    };

    if (existingIdx >= 0) {
      const prev = cleanedLogs[existingIdx];
      if (prev.total !== payload.total || prev.ket !== payload.ket || prev.kelas !== payload.kelas) {
        cleanedLogs[existingIdx] = payload;
        updatedCount++;
      }
    } else {
      cleanedLogs.push(payload);
      addedCount++;
    }
  });

  // 3. Hitung ulang saldo plus & minus seluruh siswa di Master Siswa Kesiswaan
  if (students.length > 0) {
    students.forEach((s) => {
      const sNis = String(s.nis);
      const sLogs = cleanedLogs.filter((l) => String(l.nis) === sNis);
      s.plus = sLogs.filter((l) => Number(l.total) > 0).reduce((acc, l) => acc + Number(l.total), 0);
      s.minus = sLogs.filter((l) => Number(l.total) < 0).reduce((acc, l) => acc + Number(l.total), 0);
    });
    const stuJson = JSON.stringify(students);
    try {
      localStorage.setItem("kesiswaan_master_students", stuJson);
      localStorage.setItem("kesiswaan_master_students_v3", stuJson);
    } catch (_) {}
  }

  // 4. Simpan log poin kembali ke Kesiswaan
  try {
    localStorage.setItem("kesiswaan_poin_history", JSON.stringify(cleanedLogs));
  } catch (_) {}

  // 5. Update jumlah anggota ekskul IPM di Kesiswaan (jika tersedia)
  try {
    const rawEk = localStorage.getItem("kesiswaan_ekskul_list");
    if (rawEk) {
      const ekList = JSON.parse(rawEk);
      if (Array.isArray(ekList)) {
        const ipmEk = ekList.find((x) => String(x.nama || "").toLowerCase().includes("ipm"));
        if (ipmEk) {
          ipmEk.anggota = ipmState.members.filter((m) => m.status === "Aktif").length;
          localStorage.setItem("kesiswaan_ekskul_list", JSON.stringify(ekList));
        }
      }
    }
  } catch (_) {}

  updateHeaderAndKpis();
  renderMembersTable();

  if (showAlert) {
    alert(
      `Sinkronisasi Poin Pengurus PR IPM ke SIM Kesiswaan berhasil!\n\n` +
      `• Pengurus Aktif: ${activePengurusMap.size} siswa\n` +
      `• Poin Auto-Sync Ditambahkan: ${addedCount} siswa\n` +
      `• Poin Auto-Sync Diperbarui: ${updatedCount} siswa\n` +
      `• Sudah Tercatat di Log Historis Kesiswaan: ${skippedLegacyCount} siswa\n` +
      `• Dihapus (Non-Aktif / Bukan Pengurus): ${removedCount} entri`
    );
  }
}

function toggleSkipLegacyTrx(checked) {
  ipmState.skipLegacyTrx = Boolean(checked);
  saveIpmState();
  syncPengurusPoinKeKesiswaan(false);
}

// ============================================================================
// NAVIGATION & MODALS
// ============================================================================
function switchIpmTab(tab) {
  activeIpmTab = tab;
  ["dashboard", "proker", "pengurus", "kas", "iuran"].forEach((t) => {
    const view = document.getElementById("view-" + t);
    const btn = document.getElementById("tabBtn-" + t);
    if (view) view.classList.toggle("hidden", t !== tab);
    if (btn) {
      btn.className = t === tab
        ? "ipm-tab-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 bg-slate-900 text-white shadow-xs transition"
        : "ipm-tab-btn shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 transition";
    }
  });
  if (tab === "dashboard") renderDashboardPublik();
  if (tab === "proker") renderProkerTable();
  if (tab === "pengurus") renderMembersTable();
  if (tab === "kas") renderKasSection();
  if (tab === "iuran") renderIuranTable();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function openModal(id) {
  document.getElementById(id)?.classList.remove("hidden");
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function closeModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}

// ============================================================================
// KPI HEADER
// ============================================================================
function computeKasTotals(list) {
  let masuk = 0;
  let keluar = 0;
  list.forEach((k) => {
    masuk += Number(k.debit) || 0;
    keluar += Number(k.kredit) || 0;
  });
  return { masuk, keluar, saldo: masuk - keluar };
}

function computeTotalIuranAll() {
  let total = 0;
  ipmState.members.forEach((m) => {
    const iu = m.iuran || {};
    Object.values(iu).forEach((v) => { total += Number(v) || 0; });
  });
  return total;
}

function updateHeaderAndKpis() {
  const ta = getGlobalTahunAjaran();
  const taBadge = document.getElementById("ipmTaBadge");
  if (taBadge) taBadge.textContent = "TA " + ta;

  const pengurusAktif = ipmState.members.filter((m) => m.peran === "Pengurus" && m.status === "Aktif");
  const anggotaAktif = ipmState.members.filter((m) => m.peran !== "Pengurus" && m.status === "Aktif");
  const logs = getKesiswaanPoinHistory();
  const syncedCount = pengurusAktif.filter((m) => {
    const st = getMemberKesiswaanSyncStatus(m, logs);
    return st.kind === "synced" || st.kind === "legacy";
  }).length;

  const elM = document.getElementById("kpiMembers");
  const elMSub = document.getElementById("kpiMembersSub");
  if (elM) elM.textContent = `${pengurusAktif.length} Pengurus`;
  if (elMSub) elMSub.textContent = `${anggotaAktif.length} Anggota • ${syncedCount}/${pengurusAktif.length} Poin Tersinkron`;

  const approved = ipmState.proker.filter((p) => p.keputusan === "Disetujui");
  const avgProg = approved.length > 0
    ? Math.round(approved.reduce((acc, p) => acc + (Number(p.progres) || 0), 0) / approved.length)
    : 0;
  const elP = document.getElementById("kpiProker");
  const elPSub = document.getElementById("kpiProkerSub");
  if (elP) elP.textContent = `${approved.length} / ${ipmState.proker.length} Program`;
  if (elPSub) elPSub.textContent = `Rata-rata progres capaian: ${avgProg}%`;

  const kasTot = computeKasTotals(ipmState.kas);
  const elK = document.getElementById("kpiSaldoKas");
  const elKSub = document.getElementById("kpiSaldoKasSub");
  if (elK) elK.textContent = fmtRp(kasTot.saldo);
  if (elKSub) elKSub.textContent = `Masuk ${fmtRp(kasTot.masuk)} • Keluar ${fmtRp(kasTot.keluar)}`;

  const totalIuran = computeTotalIuranAll();
  const elI = document.getElementById("kpiIuran");
  const elISub = document.getElementById("kpiIuranSub");
  if (elI) elI.textContent = fmtRp(totalIuran);
  if (elISub) elISub.textContent = `Dari ${ipmState.members.length} pengurus/anggota`;
}

// ============================================================================
// TAB 1: DASHBOARD & PANTAUAN PUBLIK
// ============================================================================
function renderDashboardPublik() {
  const approved = ipmState.proker.filter((p) => p.keputusan === "Disetujui");

  // 1. Ringkasan per Bidang
  const bidangBody = document.getElementById("dashBidangBody");
  if (bidangBody) {
    bidangBody.innerHTML = IPM_BIDANG_RAKER.map((bid, idx) => {
      const items = approved.filter((p) => p.bidang === bid);
      const count = items.length;
      const avg = count > 0 ? Math.round(items.reduce((a, b) => a + (Number(b.progres) || 0), 0) / count) : 0;
      let indLabel = "Belum Ada Program";
      let indCls = "bg-slate-100 text-slate-500";
      if (count > 0 && avg >= 100) {
        indLabel = "Tuntas 🏆";
        indCls = "bg-emerald-100 text-emerald-800 border border-emerald-200";
      } else if (count > 0) {
        indLabel = "Sedang Berjalan";
        indCls = "bg-sky-50 text-sky-800 border border-sky-200";
      }
      return `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-2.5 px-3 text-center font-mono font-bold text-slate-500">${idx + 1}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${escHtml(bid)}</td>
          <td class="py-2.5 px-3 text-center font-mono font-black text-indigo-700">${count}</td>
          <td class="py-2.5 px-3">
            <div class="flex items-center gap-2">
              <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full ${avg >= 100 ? "bg-emerald-500" : "bg-indigo-600"} rounded-full transition-all" style="width:${Math.min(100, avg)}%"></div>
              </div>
              <span class="font-mono font-bold text-slate-700 w-9 text-right">${avg}%</span>
            </div>
          </td>
          <td class="py-2.5 px-3 text-center"><span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${indCls}">${indLabel}</span></td>
        </tr>
      `;
    }).join("");
  }

  // 2. Tabel Pantauan Publik
  const fBidang = document.getElementById("filterPublikBidang")?.value || "";
  const fKat = document.getElementById("filterPublikKategori")?.value || "";
  const filtered = approved.filter((p) => {
    if (fBidang && p.bidang !== fBidang) return false;
    if (fKat && p.kategori !== fKat) return false;
    return true;
  });

  const pubBody = document.getElementById("publikTableBody");
  if (!pubBody) return;
  if (filtered.length === 0) {
    pubBody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">Tidak ada program disetujui untuk filter ini.</td></tr>';
    return;
  }

  pubBody.innerHTML = filtered.map((p, idx) => `
    <tr class="hover:bg-slate-50/80 transition">
      <td class="py-2.5 px-2.5 text-center font-mono text-slate-500 font-bold">${idx + 1}</td>
      <td class="py-2.5 px-2.5 font-bold text-slate-800">${escHtml(p.bidang)}</td>
      <td class="py-2.5 px-2.5">
        <div class="font-bold text-slate-900">${escHtml(p.nama)}</div>
        <div class="text-[10.5px] text-slate-500 mt-0.5">PIC: ${escHtml(p.pic || "-")} &bull; Jadwal: ${escHtml(p.jadwal || "-")}</div>
      </td>
      <td class="py-2.5 px-2.5 text-center">
        <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700">${escHtml(p.kategori)}</span>
      </td>
      <td class="py-2.5 px-2.5">
        <select onchange="updateProkerPublik('${p.id}', 'statusPelaksanaan', this.value)" class="w-full px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold">
          ${["Belum Dimulai", "Sedang Berjalan", "Tuntas", "Ditunda"].map((st) => `<option value="${st}" ${p.statusPelaksanaan === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </td>
      <td class="py-2.5 px-2.5">
        <div class="flex items-center gap-1.5">
          <input type="range" min="0" max="100" step="10" value="${Number(p.progres) || 0}" onchange="updateProkerPublik('${p.id}', 'progres', Number(this.value))" class="w-20 accent-indigo-600 cursor-pointer">
          <span class="font-mono font-bold text-slate-800 w-9 text-right">${Number(p.progres) || 0}%</span>
        </div>
      </td>
      <td class="py-2.5 px-2.5">
        <input type="text" value="${escHtml(p.dokumentasi || "")}" onchange="updateProkerPublik('${p.id}', 'dokumentasi', this.value)" placeholder="Link Drive / catatan..." class="w-full px-2.5 py-1 rounded-lg border border-slate-200 focus:border-indigo-400 outline-none text-[11px]">
      </td>
    </tr>
  `).join("");
}

function updateProkerPublik(id, field, value) {
  const item = ipmState.proker.find((p) => p.id === id);
  if (!item) return;
  item[field] = value;
  if (field === "statusPelaksanaan" && value === "Tuntas" && (Number(item.progres) || 0) < 100) {
    item.progres = 100;
  } else if (field === "progres" && value === 100) {
    item.statusPelaksanaan = "Tuntas";
  } else if (field === "progres" && value > 0 && value < 100 && item.statusPelaksanaan === "Belum Dimulai") {
    item.statusPelaksanaan = "Sedang Berjalan";
  }
  saveIpmState();
  updateHeaderAndKpis();
  renderDashboardPublik();
}

// ============================================================================
// TAB 2: DRAF USULAN RAKER & JADWAL PROKER
// ============================================================================
function renderProkerTable() {
  const q = String(document.getElementById("searchProker")?.value || "").trim().toLowerCase();
  const fBid = document.getElementById("filterProkerBidang")?.value || "";
  const fSt = document.getElementById("filterProkerStatus")?.value || "";

  const list = ipmState.proker.filter((p) => {
    if (fBid && p.bidang !== fBid) return false;
    if (fSt && p.keputusan !== fSt) return false;
    if (q) {
      const hay = `${p.bidang} ${p.fokus} ${p.nama} ${p.deskripsi} ${p.pic} ${p.jadwal}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tbody = document.getElementById("prokerTableBody");
  if (!tbody) return;
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada usulan program kerja yang sesuai.</td></tr>';
    return;
  }

  const badgeCls = (k) => {
    if (k === "Disetujui") return "bg-emerald-50 text-emerald-800 border-emerald-300";
    if (k === "Direvisi") return "bg-amber-50 text-amber-800 border-amber-300";
    if (k === "Ditolak") return "bg-rose-50 text-rose-800 border-rose-300";
    return "bg-slate-50 text-slate-700 border-slate-300";
  };

  tbody.innerHTML = list.map((p, idx) => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-2.5 px-2.5 text-center font-mono font-bold text-slate-500">${idx + 1}</td>
      <td class="py-2.5 px-2.5">
        <div class="font-bold text-slate-900">${escHtml(p.bidang)}</div>
        <div class="text-[10.5px] text-slate-500 mt-0.5">${escHtml(p.fokus || "-")}</div>
      </td>
      <td class="py-2.5 px-2.5">
        <div class="font-bold text-slate-900">${escHtml(p.nama)}</div>
        <div class="text-[11px] text-slate-600 mt-0.5">${escHtml(p.deskripsi || "-")}</div>
      </td>
      <td class="py-2.5 px-2.5">
        <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700">${escHtml(p.kategori)}</span>
        <div class="text-[10.5px] text-slate-500 mt-1">${escHtml(p.jadwal || "-")}</div>
      </td>
      <td class="py-2.5 px-2.5">
        <div class="text-[11px] text-slate-800">${escHtml(p.target || "-")}</div>
        <div class="text-[10.5px] font-bold text-indigo-700 mt-0.5">PIC: ${escHtml(p.pic || "-")}</div>
      </td>
      <td class="py-2.5 px-2.5 text-center">
        <select onchange="changeProkerKeputusan('${p.id}', this.value)" class="px-2 py-1 rounded-lg border text-[11px] font-extrabold ${badgeCls(p.keputusan)}">
          ${["Disetujui", "Direvisi", "Usulan", "Ditolak"].map((st) => `<option value="${st}" ${p.keputusan === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </td>
      <td class="py-2.5 px-2.5 text-center whitespace-nowrap">
        <button type="button" onclick="openProkerModal('${p.id}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-700 font-bold text-[10.5px]">Edit</button>
        <button type="button" onclick="deleteProker('${p.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10.5px]">Hapus</button>
      </td>
    </tr>
  `).join("");
}

function changeProkerKeputusan(id, val) {
  const item = ipmState.proker.find((p) => p.id === id);
  if (!item) return;
  item.keputusan = val;
  saveIpmState();
  updateHeaderAndKpis();
  renderProkerTable();
}

function openProkerModal(id = "") {
  const p = id ? ipmState.proker.find((x) => x.id === id) : null;
  document.getElementById("modalProkerTitle").textContent = p ? "Edit Usulan Program Kerja" : "Tambah Usulan Program Kerja";
  document.getElementById("pkrId").value = p ? p.id : "";
  document.getElementById("pkrBidang").value = p ? p.bidang : IPM_BIDANG_RAKER[0];
  document.getElementById("pkrKategori").value = p ? p.kategori : "Mingguan";
  document.getElementById("pkrNama").value = p ? p.nama : "";
  document.getElementById("pkrFokus").value = p ? (p.fokus || "") : "";
  document.getElementById("pkrJadwal").value = p ? (p.jadwal || "") : "";
  document.getElementById("pkrDeskripsi").value = p ? (p.deskripsi || "") : "";
  document.getElementById("pkrTarget").value = p ? (p.target || "") : "";
  document.getElementById("pkrPic").value = p ? (p.pic || "") : "";
  document.getElementById("pkrKeputusan").value = p ? p.keputusan : "Disetujui";
  openModal("modalProker");
}

function saveProkerForm(e) {
  e.preventDefault();
  const id = document.getElementById("pkrId").value.trim();
  const data = {
    bidang: document.getElementById("pkrBidang").value,
    kategori: document.getElementById("pkrKategori").value,
    nama: document.getElementById("pkrNama").value.trim(),
    fokus: document.getElementById("pkrFokus").value.trim(),
    jadwal: document.getElementById("pkrJadwal").value.trim(),
    deskripsi: document.getElementById("pkrDeskripsi").value.trim(),
    target: document.getElementById("pkrTarget").value.trim(),
    pic: document.getElementById("pkrPic").value.trim() || ("Ketua " + document.getElementById("pkrBidang").value),
    keputusan: document.getElementById("pkrKeputusan").value
  };
  if (id) {
    const idx = ipmState.proker.findIndex((x) => x.id === id);
    if (idx >= 0) ipmState.proker[idx] = Object.assign({}, ipmState.proker[idx], data);
  } else {
    ipmState.proker.push(Object.assign({
      id: "PKR-" + Date.now().toString(36).toUpperCase(),
      no: ipmState.proker.length + 1,
      statusPelaksanaan: "Belum Dimulai",
      progres: 0,
      dokumentasi: ""
    }, data));
  }
  saveIpmState();
  closeModal("modalProker");
  updateHeaderAndKpis();
  renderProkerTable();
  renderDashboardPublik();
}

function deleteProker(id) {
  if (!confirm("Hapus program kerja ini?")) return;
  ipmState.proker = ipmState.proker.filter((x) => x.id !== id);
  saveIpmState();
  updateHeaderAndKpis();
  renderProkerTable();
  renderDashboardPublik();
}

// ============================================================================
// TAB 3: PENGURUS & ANGGOTA PR IPM (AUTO-POIN KESISWAAN)
// ============================================================================
function populateMasterStudentDropdown() {
  const sel = document.getElementById("mbrStudentSelect");
  const students = getKesiswaanMasterStudents();
  const lbl = document.getElementById("masterSiswaCountLbl");
  if (lbl) lbl.textContent = String(students.length);
  if (!sel) return;
  const sorted = [...students].sort((a, b) => String(a.kelas || "").localeCompare(String(b.kelas || "")) || String(a.nama || "").localeCompare(String(b.nama || "")));
  sel.innerHTML = '<option value="">-- Pilih Siswa (otomatis isi NIS, Nama, Kelas, Prodi) --</option>' +
    sorted.map((s) => `<option value="${escHtml(s.nis)}">[${escHtml(s.kelas)}] ${escHtml(s.nama)} (NIS ${escHtml(s.nis)} • ${escHtml(s.prodi || "-")})</option>`).join("");
}

function onSelectMasterStudent(nisVal) {
  if (!nisVal) return;
  const s = getKesiswaanMasterStudents().find((x) => String(x.nis) === String(nisVal));
  if (!s) return;
  document.getElementById("mbrNis").value = s.nis;
  document.getElementById("mbrNama").value = s.nama;
  document.getElementById("mbrKelas").value = s.kelas || "";
  document.getElementById("mbrProdi").value = s.prodi || "";
  if (!document.getElementById("mbrPanggilan").value.trim()) {
    document.getElementById("mbrPanggilan").value = String(s.nama || "").split(" ")[0];
  }
}

function onMemberPeranChange() {
  const peran = document.getElementById("mbrPeran").value;
  document.getElementById("mbrPoinWrap")?.classList.toggle("hidden", peran !== "Pengurus");
}

function renderMembersTable() {
  const q = String(document.getElementById("searchMember")?.value || "").trim().toLowerCase();
  const fPeran = document.getElementById("filterMemberPeran")?.value || "";
  const fBid = document.getElementById("filterMemberBidang")?.value || "";
  const logs = getKesiswaanPoinHistory();

  const list = ipmState.members.filter((m) => {
    if (fPeran && m.peran !== fPeran) return false;
    if (fBid && m.bidang !== fBid) return false;
    if (q) {
      const hay = `${m.nis} ${m.nama} ${m.panggilan} ${m.kelas} ${m.prodi} ${m.bidang} ${m.jabatan}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tbody = document.getElementById("membersTableBody");
  if (!tbody) return;
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada data pengurus/anggota untuk filter ini.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map((m, idx) => {
    const syncSt = getMemberKesiswaanSyncStatus(m, logs);
    return `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2.5 px-2.5 text-center font-mono font-bold text-slate-500">${idx + 1}</td>
        <td class="py-2.5 px-2.5">
          <div class="font-bold text-slate-900">${escHtml(m.nama)} <span class="text-[10.5px] font-semibold text-indigo-600">(${escHtml(m.panggilan || "-")})</span></div>
          <div class="text-[10.5px] font-mono text-slate-500">NIS ${escHtml(m.nis || "-")} &bull; Status: <strong>${escHtml(m.status)}</strong></div>
        </td>
        <td class="py-2.5 px-2.5 text-center">
          <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10.5px]">${escHtml(m.kelas || "-")}</span>
          <div class="text-[10px] text-slate-400 mt-0.5">${escHtml(m.prodi || "-")}</div>
        </td>
        <td class="py-2.5 px-2.5 text-center">
          <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${m.peran === "Pengurus" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700"}">${escHtml(m.peran)}</span>
        </td>
        <td class="py-2.5 px-2.5">
          <div class="font-bold text-slate-800">${escHtml(m.jabatan || "-")}</div>
          <div class="text-[10.5px] text-slate-500">${escHtml(m.bidang || "-")}</div>
        </td>
        <td class="py-2.5 px-2.5 text-center">
          <span class="inline-block px-2.5 py-1 rounded-full text-[10.5px] font-bold ${syncSt.cls}">${escHtml(syncSt.label)}</span>
        </td>
        <td class="py-2.5 px-2.5 text-center whitespace-nowrap">
          <button type="button" onclick="openMemberModal('${m.id}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-700 font-bold text-[10.5px]">Edit</button>
          <button type="button" onclick="deleteMember('${m.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10.5px]">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");
}

function openMemberModal(id = "") {
  populateMasterStudentDropdown();
  const m = id ? ipmState.members.find((x) => x.id === id) : null;
  document.getElementById("modalMemberTitle").textContent = m ? "Edit Pengurus / Anggota PR IPM" : "Tambah Pengurus / Anggota PR IPM";
  document.getElementById("mbrId").value = m ? m.id : "";
  document.getElementById("mbrStudentSelect").value = m ? (m.nis || "") : "";
  document.getElementById("mbrNis").value = m ? (m.nis || "") : "";
  document.getElementById("mbrPanggilan").value = m ? (m.panggilan || "") : "";
  document.getElementById("mbrNama").value = m ? (m.nama || "") : "";
  document.getElementById("mbrKelas").value = m ? (m.kelas || "") : "";
  document.getElementById("mbrProdi").value = m ? (m.prodi || "") : "";
  document.getElementById("mbrPeran").value = m ? m.peran : "Pengurus";
  document.getElementById("mbrStatus").value = m ? m.status : "Aktif";
  document.getElementById("mbrBidang").value = m ? m.bidang : IPM_BIDANG_RAKER[0];
  document.getElementById("mbrJabatan").value = m ? (m.jabatan || "") : "Anggota Bidang";
  document.getElementById("mbrPoin").value = m ? (m.poinKesiswaan != null ? m.poinKesiswaan : 40) : 40;
  onMemberPeranChange();
  openModal("modalMember");
}

function saveMemberForm(e) {
  e.preventDefault();
  const id = document.getElementById("mbrId").value.trim();
  const nis = document.getElementById("mbrNis").value.trim();
  const data = {
    nis,
    panggilan: document.getElementById("mbrPanggilan").value.trim() || document.getElementById("mbrNama").value.trim().split(" ")[0],
    nama: document.getElementById("mbrNama").value.trim(),
    kelas: document.getElementById("mbrKelas").value.trim(),
    prodi: document.getElementById("mbrProdi").value.trim(),
    peran: document.getElementById("mbrPeran").value,
    status: document.getElementById("mbrStatus").value,
    bidang: document.getElementById("mbrBidang").value,
    jabatan: document.getElementById("mbrJabatan").value.trim() || (document.getElementById("mbrPeran").value === "Pengurus" ? "Pengurus Bidang" : "Anggota"),
    poinKesiswaan: Math.max(0, parseInt(document.getElementById("mbrPoin").value, 10) || 40),
    periode: getGlobalTahunAjaran()
  };

  if (id) {
    const idx = ipmState.members.findIndex((x) => x.id === id);
    if (idx >= 0) ipmState.members[idx] = Object.assign({}, ipmState.members[idx], data);
  } else {
    const dup = ipmState.members.find((x) => String(x.nis) === nis);
    if (dup && !confirm(`Siswa dengan NIS ${nis} (${dup.nama}) sudah ada di daftar IPM. Tetap tambahkan?`)) return;
    ipmState.members.push(Object.assign({
      id: "IPM-M" + Date.now().toString(36).toUpperCase(),
      iuran: { Juli: 0, Agustus: 0, September: 0, Oktober: 0, November: 0, Desember: 0, Januari: 0, Februari: 0, Maret: 0, April: 0, Mei: 0, Juni: 0 }
    }, data));
  }

  saveIpmState();
  closeModal("modalMember");
  // Otomatis sinkron poin ke Kesiswaan setiap kali data pengurus berubah!
  syncPengurusPoinKeKesiswaan(false);
  renderIuranTable();
}

function deleteMember(id) {
  const m = ipmState.members.find((x) => x.id === id);
  if (!m) return;
  if (!confirm(`Hapus ${m.nama} dari daftar IPM? Jika berstatus Pengurus, poin auto-sync di Kesiswaan juga akan disesuaikan.`)) return;
  ipmState.members = ipmState.members.filter((x) => x.id !== id);
  saveIpmState();
  syncPengurusPoinKeKesiswaan(false);
  renderIuranTable();
}

// ============================================================================
// TAB 4: BUKU KAS IPM & DASHBOARD NERACA BULANAN
// ============================================================================
function populateKasPeriodeFilter() {
  const sel = document.getElementById("kasPeriodeFilter");
  if (!sel) return;
  const cur = sel.value || "ALL";
  const periodes = Array.from(new Set(ipmState.kas.map((k) => getPeriodeFromDate(k.tgl)).filter((p) => p !== "-"))).sort();
  sel.innerHTML = '<option value="ALL">Semua Periode</option>' +
    periodes.map((p) => `<option value="${escHtml(p)}">${escHtml(p)}</option>`).join("");
  sel.value = periodes.includes(cur) ? cur : "ALL";
}

function renderKasSection() {
  populateKasPeriodeFilter();
  const periode = document.getElementById("kasPeriodeFilter")?.value || "ALL";
  const filteredByPeriode = periode === "ALL"
    ? ipmState.kas
    : ipmState.kas.filter((k) => getPeriodeFromDate(k.tgl) === periode);

  const totPeriode = computeKasTotals(filteredByPeriode);
  const totAll = computeKasTotals(ipmState.kas);

  document.getElementById("neracaMasuk").textContent = fmtRp(totPeriode.masuk);
  document.getElementById("neracaKeluar").textContent = fmtRp(totPeriode.keluar);
  const elSel = document.getElementById("neracaSelisih");
  elSel.textContent = fmtRp(totPeriode.saldo);
  elSel.className = "text-lg font-black font-mono-num mt-1 " + (totPeriode.saldo < 0 ? "text-rose-700" : "text-indigo-900");
  document.getElementById("neracaSaldoTotal").textContent = fmtRp(totAll.saldo);

  // Rincian Pengeluaran per Seksi (10 seksi persis Excel)
  const seksiMap = {};
  IPM_SEKSI_KAS.forEach((s) => { seksiMap[s] = 0; });
  filteredByPeriode.forEach((k) => {
    const val = Number(k.kredit) || 0;
    if (val <= 0) return;
    const key = IPM_SEKSI_KAS.includes(k.seksi) ? k.seksi : "Pengeluaran Lain-lain";
    seksiMap[key] = (seksiMap[key] || 0) + val;
  });

  const maxSeksiVal = Math.max(1, ...Object.values(seksiMap));
  const seksiBody = document.getElementById("neracaSeksiBody");
  if (seksiBody) {
    seksiBody.innerHTML = IPM_SEKSI_KAS.map((s) => {
      const v = seksiMap[s] || 0;
      return `
        <tr class="hover:bg-slate-50">
          <td class="py-2 px-3.5 font-semibold text-slate-700">${escHtml(s)}</td>
          <td class="py-2 px-3.5 text-right font-mono font-bold ${v > 0 ? "text-rose-700" : "text-slate-400"}">${fmtRp(v)}</td>
        </tr>
      `;
    }).join("");
  }

  const chartBox = document.getElementById("neracaSeksiChart");
  if (chartBox) {
    const nonZero = IPM_SEKSI_KAS.filter((s) => (seksiMap[s] || 0) > 0);
    if (nonZero.length === 0) {
      chartBox.innerHTML = '<div class="py-8 text-center text-xs text-slate-400">Belum ada pengeluaran pada periode ini.</div>';
    } else {
      chartBox.innerHTML = nonZero
        .sort((a, b) => seksiMap[b] - seksiMap[a])
        .map((s) => {
          const v = seksiMap[s];
          const pct = Math.max(4, Math.round((v / maxSeksiVal) * 100));
          return `
            <div class="space-y-1">
              <div class="flex items-center justify-between text-[11px]">
                <span class="font-bold text-slate-700 truncate pr-2">${escHtml(s)}</span>
                <span class="font-mono font-extrabold text-slate-900 shrink-0">${fmtRp(v)}</span>
              </div>
              <div class="h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-indigo-600 to-amber-500 rounded-full" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join("");
    }
  }

  renderKasTable();
}

function renderKasTable() {
  const periode = document.getElementById("kasPeriodeFilter")?.value || "ALL";
  const q = String(document.getElementById("searchKas")?.value || "").trim().toLowerCase();
  const fSeksi = document.getElementById("filterKasSeksi")?.value || "";

  // Hitung saldo berjalan dari seluruh buku kas terlebih dahulu
  let running = 0;
  const withSaldo = ipmState.kas.map((k) => {
    running += (Number(k.debit) || 0) - (Number(k.kredit) || 0);
    return Object.assign({}, k, { saldoBerjalan: running, periode: getPeriodeFromDate(k.tgl) });
  });

  const filtered = withSaldo.filter((k) => {
    if (periode !== "ALL" && k.periode !== periode) return false;
    if (fSeksi && k.seksi !== fSeksi) return false;
    if (q && !(`${k.ket} ${k.seksi} ${k.tgl}`).toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById("kasTableBody");
  if (!tbody) return;
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="py-6 text-center text-slate-400">Tidak ada transaksi kas untuk filter ini.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map((k) => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-2 px-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">${escHtml(k.tgl || "-")}</td>
      <td class="py-2 px-2.5 font-semibold text-slate-900">${escHtml(k.ket)}</td>
      <td class="py-2 px-2.5 text-right font-mono font-bold ${k.debit > 0 ? "text-emerald-700" : "text-slate-300"} whitespace-nowrap">${k.debit > 0 ? fmtRp(k.debit) : "-"}</td>
      <td class="py-2 px-2.5 text-right font-mono font-bold ${k.kredit > 0 ? "text-rose-700" : "text-slate-300"} whitespace-nowrap">${k.kredit > 0 ? fmtRp(k.kredit) : "-"}</td>
      <td class="py-2 px-2.5 text-right font-mono font-black text-slate-900 whitespace-nowrap">${fmtRp(k.saldoBerjalan)}</td>
      <td class="py-2 px-2.5 text-[11px] text-slate-600">${escHtml(k.seksi || "-")}</td>
      <td class="py-2 px-2.5 text-center font-mono text-[10.5px] text-slate-500">${escHtml(k.periode)}</td>
      <td class="py-2 px-2.5 text-center whitespace-nowrap">
        <button type="button" onclick="openKasModal('${k.id}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 font-bold text-[10.5px]">Edit</button>
        <button type="button" onclick="deleteKas('${k.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10.5px]">Hapus</button>
      </td>
    </tr>
  `).join("");
}

function openKasModal(id = "") {
  const k = id ? ipmState.kas.find((x) => x.id === id) : null;
  document.getElementById("modalKasTitle").textContent = k ? "Edit Transaksi Buku Kas IPM" : "Tambah Transaksi Buku Kas IPM";
  document.getElementById("kasId").value = k ? k.id : "";
  document.getElementById("kasTgl").value = k ? (k.tgl || todayIso()) : todayIso();
  document.getElementById("kasJenis").value = k ? (k.debit > 0 ? "debit" : "kredit") : "kredit";
  document.getElementById("kasKet").value = k ? k.ket : "";
  document.getElementById("kasNominal").value = k ? (k.debit > 0 ? k.debit : k.kredit) : "";
  document.getElementById("kasSeksi").value = k ? (k.seksi || "Bendahara") : "Bendahara";
  openModal("modalKas");
}

function saveKasForm(e) {
  e.preventDefault();
  const id = document.getElementById("kasId").value.trim();
  const jenis = document.getElementById("kasJenis").value;
  const nominal = Math.max(0, Number(document.getElementById("kasNominal").value) || 0);
  const data = {
    tgl: document.getElementById("kasTgl").value,
    ket: document.getElementById("kasKet").value.trim(),
    debit: jenis === "debit" ? nominal : 0,
    kredit: jenis === "kredit" ? nominal : 0,
    seksi: document.getElementById("kasSeksi").value
  };
  if (id) {
    const idx = ipmState.kas.findIndex((x) => x.id === id);
    if (idx >= 0) ipmState.kas[idx] = Object.assign({}, ipmState.kas[idx], data);
  } else {
    ipmState.kas.push(Object.assign({ id: "KAS-" + Date.now().toString(36).toUpperCase() }, data));
  }
  saveIpmState();
  closeModal("modalKas");
  updateHeaderAndKpis();
  renderKasSection();
}

function deleteKas(id) {
  if (!confirm("Hapus transaksi kas ini?")) return;
  ipmState.kas = ipmState.kas.filter((x) => x.id !== id);
  saveIpmState();
  updateHeaderAndKpis();
  renderKasSection();
}

function exportKasCsv() {
  let running = 0;
  const header = ["Tanggal", "Keterangan", "Debit (Pemasukan)", "Kredit (Pengeluaran)", "Saldo Berjalan", "Pengguna Anggaran", "Periode"];
  const rows = ipmState.kas.map((k) => {
    running += (Number(k.debit) || 0) - (Number(k.kredit) || 0);
    return [k.tgl, k.ket, k.debit || 0, k.kredit || 0, running, k.seksi || "", getPeriodeFromDate(k.tgl)]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
  });
  const csv = "\uFEFF" + [header.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `BUKU_KAS_IPM_${todayIso()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ============================================================================
// TAB 5: IURAN KAS PENGURUS IPM
// ============================================================================
function setIuranSemester(sem) {
  ipmState.iuranSemester = sem === "genap" ? "genap" : "ganjil";
  saveIpmState();
  renderIuranTable();
}

function renderIuranTable() {
  const sem = ipmState.iuranSemester || "ganjil";
  const months = sem === "genap" ? IPM_BULAN_GENAP : IPM_BULAN_GANJIL;

  ["ganjil", "genap"].forEach((s) => {
    const btn = document.getElementById("iuranSemBtn-" + s);
    if (btn) {
      btn.className = s === sem
        ? "px-3 py-1 rounded-lg font-extrabold bg-slate-900 text-white transition"
        : "px-3 py-1 rounded-lg font-bold text-slate-600 hover:bg-slate-200 transition";
    }
  });

  const thead = document.getElementById("iuranTableHead");
  if (thead) {
    thead.innerHTML =
      '<th class="py-2.5 px-2.5 text-center w-10">No</th>' +
      '<th class="py-2.5 px-2.5 min-w-[160px]">Nama Pengurus</th>' +
      months.map((b) => `<th class="py-2.5 px-2 text-center w-24">${b}</th>`).join("") +
      '<th class="py-2.5 px-2.5 text-right w-28">Total</th>';
  }

  const colTotals = {};
  months.forEach((b) => { colTotals[b] = 0; });
  let grandTotal = 0;

  const tbody = document.getElementById("iuranTableBody");
  if (tbody) {
    tbody.innerHTML = ipmState.members.map((m, idx) => {
      if (!m.iuran) m.iuran = {};
      let rowTotal = 0;
      const cells = months.map((b) => {
        const val = Number(m.iuran[b]) || 0;
        rowTotal += val;
        colTotals[b] += val;
        return `
          <td class="py-1.5 px-1.5 text-center">
            <input type="number" min="0" step="5000" value="${val || ""}" placeholder="0"
              onchange="updateIuranCell('${m.id}', '${b}', this.value)"
              class="w-20 px-2 py-1 rounded-lg border ${val > 0 ? "border-emerald-300 bg-emerald-50 text-emerald-900 font-bold" : "border-slate-200 bg-white text-slate-600"} text-right font-mono text-[11px] outline-none focus:ring-2 focus:ring-indigo-400">
          </td>
        `;
      }).join("");
      grandTotal += rowTotal;
      return `
        <tr class="hover:bg-slate-50">
          <td class="py-2 px-2.5 text-center font-mono text-slate-500 font-bold">${idx + 1}</td>
          <td class="py-2 px-2.5">
            <div class="font-bold text-slate-900">${escHtml(m.panggilan || m.nama)}</div>
            <div class="text-[10px] text-slate-500 truncate">${escHtml(m.nama)} (${escHtml(m.kelas || "-")})</div>
          </td>
          ${cells}
          <td class="py-2 px-2.5 text-right font-mono font-black ${rowTotal > 0 ? "text-emerald-700" : "text-slate-400"} whitespace-nowrap">${fmtRp(rowTotal)}</td>
        </tr>
      `;
    }).join("");
  }

  const tfoot = document.getElementById("iuranTableFoot");
  if (tfoot) {
    tfoot.innerHTML =
      '<tr>' +
      '<td colspan="2" class="py-2.5 px-3 text-right uppercase text-[11px]">Total Per Bulan</td>' +
      months.map((b) => `<td class="py-2.5 px-2 text-right font-mono text-[11px]">${fmtRp(colTotals[b])}</td>`).join("") +
      `<td class="py-2.5 px-2.5 text-right font-mono text-emerald-800">${fmtRp(grandTotal)}</td>` +
      '</tr>';
  }
}

function updateIuranCell(memberId, bulan, rawVal) {
  const m = ipmState.members.find((x) => x.id === memberId);
  if (!m) return;
  if (!m.iuran) m.iuran = {};
  m.iuran[bulan] = Math.max(0, Number(rawVal) || 0);
  saveIpmState();
  updateHeaderAndKpis();
  renderIuranTable();
}

function setorIuranKeBukuKas() {
  const total = computeTotalIuranAll();
  const nominalStr = prompt("Masukkan nominal rekap Iuran Kas Pengurus IPM yang akan dicatat ke Buku Kas (Debit):", String(total > 0 ? total : 100000));
  if (!nominalStr) return;
  const nominal = Math.max(0, Number(nominalStr) || 0);
  if (nominal <= 0) return alert("Nominal harus lebih dari 0.");
  const ket = prompt("Keterangan pemasukan Buku Kas:", `Iuran Kas Pengurus IPM (${ipmState.iuranSemester === "genap" ? "Semester Genap" : "Semester Ganjil"})`) || "Iuran Kas Pengurus IPM";
  ipmState.kas.push({
    id: "KAS-" + Date.now().toString(36).toUpperCase(),
    tgl: todayIso(),
    ket,
    debit: nominal,
    kredit: 0,
    seksi: "Bendahara"
  });
  saveIpmState();
  updateHeaderAndKpis();
  renderKasSection();
  alert(`Berhasil mencatat ${fmtRp(nominal)} ke Buku Kas IPM!`);
}

// ============================================================================
// BACKUP & RESTORE JSON
// ============================================================================
function exportIpmBackup() {
  const payload = {
    app: "SIM PR IPM — SMK Muhammadiyah Denpasar",
    version: "1.0",
    exportedAt: new Date().toISOString(),
    data: ipmState
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `BACKUP_SIM_IPM_${todayIso()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function importIpmBackup(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      const data = parsed.data || parsed;
      if (!data || !Array.isArray(data.members) || !Array.isArray(data.proker) || !Array.isArray(data.kas)) {
        throw new Error("Format file backup IPM tidak valid.");
      }
      if (!confirm(`Pulihkan data IPM (${data.members.length} pengurus, ${data.proker.length} proker, ${data.kas.length} transaksi kas)?`)) return;
      ipmState = Object.assign(ipmState, data);
      saveIpmState();
      syncPengurusPoinKeKesiswaan(false);
      renderAll();
      alert("Data SIM PR IPM berhasil dipulihkan!");
    } catch (err) {
      alert("Gagal memulihkan backup: " + err.message);
    } finally {
      input.value = "";
    }
  };
  reader.readAsText(file);
}

// ============================================================================
// CETAK LAPORAN RESMI (PANTAUAN, PROKER, PENGURUS, KEUANGAN/LPJ)
// ============================================================================
function buildPrintHeader(title, subtitle) {
  const sch = getSchoolMeta();
  return `
    <div style="border-bottom:3px double #0f172a; padding-bottom:10px; margin-bottom:14px; text-align:center;">
      <div style="font-size:11px; font-weight:700; letter-spacing:1px;">PIMPINAN RANTING IKATAN PELAJAR MUHAMMADIYAH (PR IPM)</div>
      <div style="font-size:16px; font-weight:900; margin-top:2px;">${escHtml(sch.namaSekolah)}</div>
      <div style="font-size:10px; color:#475569;">${escHtml(sch.alamat)} &bull; NPSN: ${escHtml(sch.npsn)} &bull; Tahun Ajaran ${escHtml(getGlobalTahunAjaran())}</div>
    </div>
    <div style="text-align:center; margin-bottom:14px;">
      <div style="font-size:14px; font-weight:900; text-transform:uppercase;">${escHtml(title)}</div>
      <div style="font-size:11px; color:#475569;">${escHtml(subtitle)}</div>
    </div>
  `;
}

function buildPrintSignatures() {
  const sch = getSchoolMeta();
  const ketua = ipmState.members.find((m) => String(m.jabatan || "").toLowerCase().includes("ketua umum"))?.nama || "Ketua Umum PR IPM";
  const bendahara = ipmState.members.find((m) => String(m.jabatan || "").toLowerCase().includes("bendahara"))?.nama || "Bendahara Umum PR IPM";
  return `
    <div style="margin-top:24px; display:grid; grid-template-columns:1fr 1fr; gap:24px; font-size:11px; text-align:center; page-break-inside:avoid;">
      <div>
        <div>Mengetahui,</div>
        <div style="font-weight:700;">Kaur Kesiswaan / Pembina IPM</div>
        <div style="height:52px;"></div>
        <div style="font-weight:800; text-decoration:underline;">${escHtml(sch.kaurKesiswaan)}</div>
        <div style="font-size:10px;">NBM. ${escHtml(sch.nbmKaur || "-")}</div>
      </div>
      <div>
        <div>Denpasar, ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
        <div style="font-weight:700;">Ketua Umum PR IPM</div>
        <div style="height:52px;"></div>
        <div style="font-weight:800; text-decoration:underline;">${escHtml(ketua)}</div>
        <div style="font-size:10px;">Bendahara: ${escHtml(bendahara)}</div>
      </div>
    </div>
  `;
}

function printIpmReport(mode) {
  const area = document.getElementById("printIpmArea");
  if (!area) return;

  let bodyHtml = "";
  const tblStyle = 'width:100%; border-collapse:collapse; font-size:10.5px;';
  const thStyle = 'border:1px solid #334155; background:#0f172a; color:#fff; padding:5px 6px; text-align:left;';
  const tdStyle = 'border:1px solid #cbd5e1; padding:4px 6px; vertical-align:top;';

  if (mode === "keuangan") {
    let running = 0;
    const tot = computeKasTotals(ipmState.kas);
    bodyHtml = buildPrintHeader("LAPORAN KEUANGAN & BUKU KAS PR IPM", `Total Pemasukan: ${fmtRp(tot.masuk)} | Total Pengeluaran: ${fmtRp(tot.keluar)} | Saldo Akhir: ${fmtRp(tot.saldo)}`) +
      `<table style="${tblStyle}">
        <thead><tr>
          <th style="${thStyle}">Tanggal</th>
          <th style="${thStyle}">Keterangan</th>
          <th style="${thStyle}; text-align:right;">Debit</th>
          <th style="${thStyle}; text-align:right;">Kredit</th>
          <th style="${thStyle}; text-align:right;">Saldo</th>
          <th style="${thStyle}">Pengguna Anggaran</th>
        </tr></thead>
        <tbody>
          ${ipmState.kas.map((k) => {
            running += (Number(k.debit) || 0) - (Number(k.kredit) || 0);
            return `<tr>
              <td style="${tdStyle}">${escHtml(k.tgl)}</td>
              <td style="${tdStyle}">${escHtml(k.ket)}</td>
              <td style="${tdStyle}; text-align:right;">${k.debit > 0 ? fmtRp(k.debit) : "-"}</td>
              <td style="${tdStyle}; text-align:right;">${k.kredit > 0 ? fmtRp(k.kredit) : "-"}</td>
              <td style="${tdStyle}; text-align:right; font-weight:700;">${fmtRp(running)}</td>
              <td style="${tdStyle}">${escHtml(k.seksi || "-")}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>` + buildPrintSignatures();
  } else if (mode === "pengurus") {
    bodyHtml = buildPrintHeader("STRUKTUR PENGURUS & ANGGOTA PR IPM", `Total Terdata: ${ipmState.members.length} Siswa (Terintegrasi Poin Merit Kesiswaan Kode P11)`) +
      `<table style="${tblStyle}">
        <thead><tr>
          <th style="${thStyle}; width:28px;">No</th>
          <th style="${thStyle}">NIS</th>
          <th style="${thStyle}">Nama Lengkap</th>
          <th style="${thStyle}">Kelas</th>
          <th style="${thStyle}">Peran</th>
          <th style="${thStyle}">Bidang &amp; Jabatan</th>
          <th style="${thStyle}; text-align:center;">Poin</th>
        </tr></thead>
        <tbody>
          ${ipmState.members.map((m, i) => `<tr>
            <td style="${tdStyle}; text-align:center;">${i + 1}</td>
            <td style="${tdStyle}">${escHtml(m.nis || "-")}</td>
            <td style="${tdStyle}; font-weight:700;">${escHtml(m.nama)}</td>
            <td style="${tdStyle}">${escHtml(m.kelas || "-")}</td>
            <td style="${tdStyle}">${escHtml(m.peran)}</td>
            <td style="${tdStyle}">${escHtml(m.jabatan || "-")} — ${escHtml(m.bidang || "-")}</td>
            <td style="${tdStyle}; text-align:center;">${m.peran === "Pengurus" && m.status === "Aktif" ? "+" + (m.poinKesiswaan || 40) : "-"}</td>
          </tr>`).join("")}
        </tbody>
      </table>` + buildPrintSignatures();
  } else if (mode === "proker") {
    bodyHtml = buildPrintHeader("DRAF USULAN PROGRAM KERJA & KEPUTUSAN RAKER PR IPM", `Total Usulan: ${ipmState.proker.length} Program`) +
      `<table style="${tblStyle}">
        <thead><tr>
          <th style="${thStyle}; width:28px;">No</th>
          <th style="${thStyle}">Bidang</th>
          <th style="${thStyle}">Program Kerja &amp; Deskripsi</th>
          <th style="${thStyle}">Kategori / Jadwal</th>
          <th style="${thStyle}">Target &amp; PIC</th>
          <th style="${thStyle}">Keputusan</th>
        </tr></thead>
        <tbody>
          ${ipmState.proker.map((p, i) => `<tr>
            <td style="${tdStyle}; text-align:center;">${i + 1}</td>
            <td style="${tdStyle}; font-weight:700;">${escHtml(p.bidang)}</td>
            <td style="${tdStyle}"><strong>${escHtml(p.nama)}</strong><br>${escHtml(p.deskripsi || "")}</td>
            <td style="${tdStyle}">${escHtml(p.kategori)}<br>${escHtml(p.jadwal || "-")}</td>
            <td style="${tdStyle}">${escHtml(p.target || "-")}<br><em>PIC: ${escHtml(p.pic || "-")}</em></td>
            <td style="${tdStyle}; font-weight:700;">${escHtml(p.keputusan)}</td>
          </tr>`).join("")}
        </tbody>
      </table>` + buildPrintSignatures();
  } else {
    const approved = ipmState.proker.filter((p) => p.keputusan === "Disetujui");
    bodyHtml = buildPrintHeader("DASHBOARD & PANTAUAN PUBLIK PROGRAM KERJA PR IPM", `Program Disetujui: ${approved.length} Program`) +
      `<table style="${tblStyle}">
        <thead><tr>
          <th style="${thStyle}; width:28px;">No</th>
          <th style="${thStyle}">Bidang</th>
          <th style="${thStyle}">Program Kerja Tetap</th>
          <th style="${thStyle}">Kategori</th>
          <th style="${thStyle}">Status</th>
          <th style="${thStyle}; text-align:center;">Progres</th>
          <th style="${thStyle}">Catatan / Dokumentasi</th>
        </tr></thead>
        <tbody>
          ${approved.map((p, i) => `<tr>
            <td style="${tdStyle}; text-align:center;">${i + 1}</td>
            <td style="${tdStyle}; font-weight:700;">${escHtml(p.bidang)}</td>
            <td style="${tdStyle}">${escHtml(p.nama)}</td>
            <td style="${tdStyle}">${escHtml(p.kategori)}</td>
            <td style="${tdStyle}">${escHtml(p.statusPelaksanaan || "-")}</td>
            <td style="${tdStyle}; text-align:center; font-weight:700;">${Number(p.progres) || 0}%</td>
            <td style="${tdStyle}">${escHtml(p.dokumentasi || "-")}</td>
          </tr>`).join("")}
        </tbody>
      </table>` + buildPrintSignatures();
  }

  area.innerHTML = bodyHtml;
  window.print();
}

// ============================================================================
// INIT
// ============================================================================
function populateSelectOptions() {
  const bidangOpts = IPM_BIDANG_RAKER.map((b) => `<option value="${escHtml(b)}">${escHtml(b)}</option>`).join("");
  ["pkrBidang", "mbrBidang"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = bidangOpts;
  });
  ["filterPublikBidang", "filterProkerBidang", "filterMemberBidang"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '<option value="">Semua Bidang</option>' + bidangOpts;
  });

  const seksiOpts = IPM_SEKSI_KAS.map((s) => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join("");
  const elKasSeksi = document.getElementById("kasSeksi");
  if (elKasSeksi) elKasSeksi.innerHTML = seksiOpts;
  const elFilterKasSeksi = document.getElementById("filterKasSeksi");
  if (elFilterKasSeksi) elFilterKasSeksi.innerHTML = '<option value="">Semua Seksi / Pengguna Anggaran</option>' + seksiOpts;
}

function renderAll() {
  updateHeaderAndKpis();
  renderDashboardPublik();
  renderProkerTable();
  renderMembersTable();
  renderKasSection();
  renderIuranTable();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

document.addEventListener("DOMContentLoaded", () => {
  loadIpmState();
  populateSelectOptions();
  populateMasterStudentDropdown();

  const chk = document.getElementById("chkSkipLegacyTrx");
  if (chk) chk.checked = ipmState.skipLegacyTrx !== false;

  // Auto-sync poin pengurus ke Kesiswaan saat aplikasi dibuka
  syncPengurusPoinKeKesiswaan(false);
  switchIpmTab("dashboard");
  renderAll();
});
