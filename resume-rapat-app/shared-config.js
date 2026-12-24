/**
 * ============================================================================
 * SMKM TERPADU - SHARED CONFIGURATION & UNIVERSAL UTILITIES
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 * Single Source of Truth (SSOT) untuk Profil Sekolah, Kunci Sinkronisasi LocalStorage,
 * Normalisasi Prodi, Pembersihan Input (XSS Prevention), dan Generator ID Registrasi.
 * Digunakan secara seragam oleh 3 modul:
 * 1. SPMB & Kasir Bendahara (excel-to-web-app)
 * 2. SIM Kesiswaan & Kedisiplinan (kesiswaan-app)
 * 3. Sistem Pengelolaan Seragam Sekolah (sistem-seragam)
 */

const SMKM_SHARED_CONFIG = {
  // 1. Identitas Legalitas Resmi Sekolah (Tersinkronisasi 100% Lintas Modul)
  school: {
    namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
    namaSekolahSingkat: "SMK MUHAMMADIYAH",
    npsn: "69987343",
    akreditasi: "TERAKREDITASI \"A\" (UNGGUL)",
    tahunAjaran: "2026/2027",
    semester: "Ganjil",
    alamat: "Jl. Batanta No. 80, Kota Denpasar - Bali 80113",
    kota: "Denpasar",
    provinsi: "Bali",
    kodePos: "80113",
    telp: "(0361) 422615",
    whatsapp: "851-1930-8504",
    kontak: "Telp: (0361) 422615 / WA: 0851-1930-8504",
    email: "smkmuhammadiyah.dps@gmail.com",
    website: "https://smkmuhdps.sch.id",
    kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr.",
    nbmKepsek: "1.197.982",
    kaurKesiswaan: "Ronny Irvano, S.Kom.",
    nbmKaur: "1.624.125",
    bendaharaDefault: "Siti Kurnia Ningsih, S.Kom",
    programKeahlian: "Kelompok Teknologi, Rekayasa & Seni Budaya",
    daftarProdi: [
      { kode: "DKV", nama: "Desain Komunikasi Visual", kuota: 36 },
      { kode: "KUL", nama: "Kuliner / Tata Boga", kuota: 36 },
      { kode: "HTL", nama: "Perhotelan", kuota: 36 }
    ]
  },

  // 2. Standarisasi Kunci LocalStorage Terpadu (Single Source of Truth)
  storageKeys: {
    // Calon Siswa Baru (PPDB / SPMB)
    spmbStudentsLive: "smkm_spmb_students_data",    // Data kaya SPMB (snapshot 19 pos & riwayat kuitansi)
    spmbStudentsExport: "smkm_spmb_students",       // SSOT Ekspor Baku untuk Kesiswaan & Gudang Seragam
    calonSiswa2027: "smkm_calon_siswa_2027",        // Alias Kesiswaan
    deletedStudents: "smkm_deleted_students",       // Tombstone Siswa Dihapus di SPMB (Mencegah data zombie/hantu)

    // Keuangan & Kuitansi Kasir Bendahara (Data Owner: SPMB & Kasir)
    kuitansiList: "smkm_kuitansi_list",
    kuitansiCounter: "smkm_kuitansi_counter",
    kuitansiConfig: "smkm_kuitansi_config",
    pos19Master: "smkm_pos19_master",
    masterDiskon: "smkm_master_diskon",
    masterProdi: "smkm_master_prodi",
    pemasukanLain: "smkm_spmb_pemasukan_lain",
    bendaharaCreds: "smkm_bendahara_creds",
    bendaharaSession: "smkm_bendahara_session",

    // Kesiswaan & Kedisiplinan Siswa (Data Owner: SIM Kesiswaan)
    kesiswaanStudents: "kesiswaan_master_students_v3",
    kesiswaanSchoolSettings: "kesiswaan_school_settings",
    kesiswaanPelanggaranMaster: "kesiswaan_pelanggaran_master",
    kesiswaanPrestasiMaster: "kesiswaan_prestasi_master",
    kesiswaanLogPoin: "kesiswaan_log_poin_v3",
    kesiswaanTracerAlumni: "kesiswaan_tracer_alumni",

    // Sistem Seragam Sekolah (Data Owner: Tim Gudang & Logistik)
    seragamState: "smkm_seragam_state_v1"
  }
};

/**
 * Normalisasi Kode Program Studi Lintas Modul
 * Mendukung variasi kode dan penamaan input:
 * - KULINER: 'KUL', 'BOGA', 'KULINER' -> 'KUL'
 * - PERHOTELAN: 'HTL', 'PH', 'HOTEL', 'PERHOTELAN' -> 'HTL'
 * - DESAIN KOMUNIKASI VISUAL: lainnya / 'DKV' -> 'DKV'
 */
function normalizeProdi(val) {
  const v = String(val || '').toUpperCase().trim();
  if (v.includes('KUL') || v.includes('BOGA') || v.includes('KULINER')) return 'KUL';
  if (v.includes('HTL') || v.includes('PH') || v.includes('HOTEL') || v.includes('PERHOTELAN')) return 'HTL';
  return 'DKV';
}

/**
 * Format Angka Menjadi Rupiah Indonesia Standar
 * Contoh: 400000 -> "Rp 400.000"
 */
function formatRupiah(num) {
  const n = Number(num);
  if (isNaN(n) || !isFinite(n)) return "Rp 0";
  const parts = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return 'Rp ' + parts;
}

/**
 * Normalisasi Nomor Telepon / WhatsApp ke Format Internasional 62...
 * Contoh: 08123456789 -> 628123456789
 */
function normalizePhoneWA(phone) {
  if (!phone) return '';
  let clean = String(phone).replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  } else if (!clean.startsWith('62') && clean.length > 0) {
    clean = '62' + clean;
  }
  return clean;
}

/**
 * Sanitasi String untuk Mencegah Serangan XSS pada innerHTML Rendering
 */
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generator ID Registrasi Siswa Baru Permanen (SSOT Primary Key)
 * Contoh: seq 1 -> "SPMB-2027-001"
 */
function generateRegId(seq, year = '2027') {
  const num = parseInt(seq, 10) || 1;
  return `SPMB-${year}-${String(num).padStart(3, '0')}`;
}

/**
 * Helper Hash Kriptografi SHA-256 (Web Crypto API dengan fallback)
 */
async function sha256Hex(str) {
  if (!str) return '';
  try {
    if (typeof window !== 'undefined' && window.crypto && crypto.subtle && window.TextEncoder) {
      const buffer = new TextEncoder().encode(str);
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return 'f_' + Math.abs(h);
}

/**
 * Catat siswa yang dihapus ke tombstone localStorage agar modul lain tidak membangkitkannya kembali
 */
function recordDeletedStudent(nama, regId = null, nis = null) {
  try {
    const key = (SMKM_SHARED_CONFIG && SMKM_SHARED_CONFIG.storageKeys && SMKM_SHARED_CONFIG.storageKeys.deletedStudents) || "smkm_deleted_students";
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const entries = [];
    if (nama) entries.push(String(nama).trim().toLowerCase());
    if (regId) entries.push(String(regId).trim().toLowerCase());
    if (nis) entries.push(String(nis).trim().toLowerCase());

    let changed = false;
    entries.forEach(e => {
      if (e && !list.includes(e)) {
        list.push(e);
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(key, JSON.stringify(list));
    }
  } catch(e) {}
}

/**
 * Cek apakah siswa ada di daftar tombstone terhapus
 */
function isStudentDeleted(nama, regId = null, nis = null) {
  try {
    const key = (SMKM_SHARED_CONFIG && SMKM_SHARED_CONFIG.storageKeys && SMKM_SHARED_CONFIG.storageKeys.deletedStudents) || "smkm_deleted_students";
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const list = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) return false;
    const normNama = nama ? String(nama).trim().toLowerCase() : '';
    const normReg = regId ? String(regId).trim().toLowerCase() : '';
    const normNis = nis ? String(nis).trim().toLowerCase() : '';
    return (normNama && list.includes(normNama)) ||
           (normReg && list.includes(normReg)) ||
           (normNis && list.includes(normNis));
  } catch(e) {
    return false;
  }
}

// Global window exposure jika di lingkungan browser
if (typeof window !== 'undefined') {
  window.SMKM_SHARED_CONFIG = SMKM_SHARED_CONFIG;
  window.normalizeProdi = normalizeProdi;
  window.formatRupiah = formatRupiah;
  window.normalizePhoneWA = normalizePhoneWA;
  window.escapeHTML = escapeHTML;
  window.generateRegId = generateRegId;
  window.sha256Hex = sha256Hex;
  window.recordDeletedStudent = recordDeletedStudent;
  window.isStudentDeleted = isStudentDeleted;
}

// Support CommonJS/Node jika di-require untuk testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SMKM_SHARED_CONFIG,
    normalizeProdi,
    formatRupiah,
    normalizePhoneWA,
    escapeHTML,
    generateRegId,
    sha256Hex,
    recordDeletedStudent,
    isStudentDeleted
  };
}
