/**
 * ============================================================================
 * SPMB & KASIR BENDAHARA - APPLICATION LOGIC & UI HANDLERS
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 */

    // Expose early navigation handler on window
    if (typeof window !== 'undefined') {
      window.switchTab = switchTab;
    }

    // ------------------------------------------
    // G. NAVIGATION & USER ROLE
    // ------------------------------------------
    let currentRole = 'operator';
    let currentFilteredCategory = 'ALL';

    function safeCreateIcons() {
      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        try { lucide.createIcons(); } catch (e) {}
      }
    }

    // ==========================================
    // AUTENTIKASI KHUSUS BENDAHARA & MANAJEMEN KASIR
    // ==========================================
    const defaultBendaharaCreds = {
      username: 'bendahara',
      password: '123',
      defaultKasir: 'Siti Kurnia Ningsih, S.Kom',
      adminUser: 'admin',
      adminPass: '123'
    };

    let pendingBendaharaTab = null;

    function getBendaharaCreds() {
      try {
        const saved = localStorage.getItem('smkm_bendahara_creds');
        if (saved) return Object.assign({}, defaultBendaharaCreds, JSON.parse(saved));
      } catch (e) {}
      return Object.assign({}, defaultBendaharaCreds);
    }

    function getPortalSpmbUser() {
      try {
        if (window.SkemsaAuth && typeof window.SkemsaAuth.getSession === 'function') {
          const u = window.SkemsaAuth.getSession();
          if (u && (u.isAdmin || (Array.isArray(u.allowedApps) && u.allowedApps.includes('spmb')))) return u;
        }
        const rawTok = sessionStorage.getItem('smkm_portal_active_session_v1') || localStorage.getItem('smkm_portal_active_session_v1');
        if (!rawTok) return null;
        const tok = JSON.parse(rawTok);
        if (!tok || !tok.username) return null;
        const users = JSON.parse(localStorage.getItem('smkm_portal_users_v1') || '[]');
        const found = Array.isArray(users) ? users.find(u => u && String(u.username || '').toLowerCase() === String(tok.username).toLowerCase()) : null;
        if (found && (found.isAdmin || (Array.isArray(found.allowedApps) && found.allowedApps.includes('spmb')))) return found;
      } catch (e) {}
      return null;
    }

    function getActiveKasirSession() {
      try {
        const saved = localStorage.getItem('smkm_bendahara_session');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.authenticated) return parsed;
        }
      } catch (e) {}
      // SSO Otomatis: jika sudah login di Portal SKeMSA sebagai Admin atau user yang diberi akses SPMB
      const portalU = getPortalSpmbUser();
      if (portalU) {
        return {
          authenticated: true,
          username: portalU.username,
          kasirName: portalU.nama || portalU.username,
          role: portalU.isAdmin ? 'admin' : 'bendahara',
          fromPortalSSO: true
        };
      }
      return null;
    }

    function isBendaharaAuthenticated() {
      if (getPortalSpmbUser()) return true;
      if (typeof currentRole !== 'undefined' && currentRole === 'admin' && sessionStorage.getItem('smkm_admin_verified') === '1') return true;
      const sess = getActiveKasirSession();
      return Boolean(sess && sess.authenticated);
    }

    function getActiveKasirName() {
      const sess = getActiveKasirSession();
      if (sess && sess.kasirName) return sess.kasirName;
      if (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.bendahara) return kuitansiConfig.bendahara;
      return 'Siti Kurnia Ningsih, S.Kom';
    }

    function openBendaharaAuthModal(targetTab) {
      pendingBendaharaTab = targetTab || 'bendahara';
      const modal = document.getElementById('modalBendaharaAuth');
      if (!modal) return;

      const inpUser = document.getElementById('authBendaharaUser');
      const inpPass = document.getElementById('authBendaharaPass');
      const inpKasir = document.getElementById('authBendaharaKasirName');
      const errBox = document.getElementById('authBendaharaError');

      if (inpUser) inpUser.value = 'bendahara';
      if (inpPass) { inpPass.value = ''; }
      if (inpKasir) inpKasir.value = getActiveKasirName();
      if (errBox) errBox.classList.add('hidden');

      const creds = getBendaharaCreds();
      const hint = document.getElementById('authBendaharaPassHint');
      if (hint) {
        if (creds.customPassHash) {
          hint.innerHTML = '<span class="text-emerald-700 font-bold">🔒 Password Kustom Kasir Aktif</span>';
        } else {
          hint.innerHTML = 'Default: <code class="bg-slate-100 px-1 py-0.5 rounded font-bold text-slate-700">123</code> atau <code class="bg-slate-100 px-1 py-0.5 rounded font-bold text-slate-700">bendahara123</code>';
        }
      }

      openModal('modalBendaharaAuth');
      safeCreateIcons();
      setTimeout(() => { if (inpPass) inpPass.focus(); }, 150);
    }

    function toggleAuthPassVisibility() {
      const inp = document.getElementById('authBendaharaPass');
      const icon = document.getElementById('iconTogglePass');
      if (!inp) return;
      if (inp.type === 'password') {
        inp.type = 'text';
      } else {
        inp.type = 'password';
      }
      safeCreateIcons();
    }

    // Helper Hashing SHA-256 (Web Crypto API) untuk Keamanan Kredensial Kasir
    async function sha256Hex(str) {
      if (!str) return '';
      try {
        if (window.crypto && crypto.subtle && window.TextEncoder) {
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

    async function submitBendaharaAuth(e) {
      if (e) e.preventDefault();
      const user = (document.getElementById('authBendaharaUser')?.value || '').trim();
      const pass = (document.getElementById('authBendaharaPass')?.value || '').trim();
      const kasir = (document.getElementById('authBendaharaKasirName')?.value || '').trim() || 'Siti Kurnia Ningsih, S.Kom';
      const errBox = document.getElementById('authBendaharaError');
      const errMsg = document.getElementById('authBendaharaErrorMsg');

      const creds = getBendaharaCreds();
      const passHash = await sha256Hex(pass);

      // 1. PRIORITAS UTAMA: Cocokkan dengan Database Akun Portal SKeMSA (smkm_portal_users_v1)
      let portalMatchedUser = null;
      try {
        const portalUsers = (window.SkemsaAuth && typeof window.SkemsaAuth.getUsers === 'function')
          ? window.SkemsaAuth.getUsers()
          : JSON.parse(localStorage.getItem('smkm_portal_users_v1') || '[]');
        if (Array.isArray(portalUsers)) {
          portalMatchedUser = portalUsers.find(u =>
            u &&
            String(u.username || '').trim().toLowerCase() === user.toLowerCase() &&
            String(u.password || '').trim() === pass &&
            (u.isAdmin || (Array.isArray(u.allowedApps) && u.allowedApps.includes('spmb')))
          ) || null;
        }
      } catch (e) {}

      // 2. Fallback Kompatibilitas Kredensial Lama Kasir
      const hasCustomPass = Boolean(creds.customPassHash);
      const isBendaharaValid = Boolean(portalMatchedUser) || (user.toLowerCase() === 'bendahara' && (
        hasCustomPass ? (passHash === creds.customPassHash) : (
          (creds.passHash && passHash === creds.passHash) ||
          pass === 'bendahara123' || 
          pass === '123' ||
          passHash === 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3' ||
          passHash === '84a861d9a24d86b8bb8d0a3d463d1a4ee11050868f0cbcc67a42a046c827ea8d'
        )
      ));

      const hasCustomAdminPass = Boolean(creds.customAdminPassHash);
      const isAdminValid = Boolean(portalMatchedUser && portalMatchedUser.isAdmin) || (user.toLowerCase() === 'admin' && (
        hasCustomAdminPass ? (passHash === creds.customAdminPassHash) : (
          (creds.adminPassHash && passHash === creds.adminPassHash) ||
          pass === 'skemsa2026' ||
          pass === 'admin123' || 
          pass === '123' || 
          pass === 'admin' ||
          passHash === 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3' ||
          passHash === '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'
        )
      ));

      if (!isBendaharaValid && !isAdminValid) {
        if (errBox) errBox.classList.remove('hidden');
        if (errMsg) errMsg.textContent = "Username atau Password salah! Gunakan akun Portal SKeMSA (Admin / Bendahara yang punya akses SPMB).";
        return;
      }

      // Hapus plain text password dari localStorage dan amankan dengan hash SHA-256
      if (!creds.passHash || creds.password) {
        creds.passHash = passHash;
        delete creds.password; // Hindari plain-text sniffing di Inspect Element
        try { localStorage.setItem('smkm_bendahara_creds', JSON.stringify(creds)); } catch(e){}
      }

      // Sesi berhasil login
      const session = {
        authenticated: true,
        username: user,
        kasirName: kasir,
        loginTime: new Date().toISOString(),
        role: isAdminValid ? 'admin' : 'bendahara'
      };

      try {
        localStorage.setItem('smkm_bendahara_session', JSON.stringify(session));
      } catch (err) {}

      // Sinkronkan nama kasir ke konfigurasi kuitansi agar langsung tercetak
      if (typeof kuitansiConfig !== 'undefined') {
        kuitansiConfig.bendahara = kasir;
        try {
          localStorage.setItem('smkm_kuitansi_config', JSON.stringify(kuitansiConfig));
        } catch (err) {}
      }

      closeModal('modalBendaharaAuth');
      updateKasirUI();

      const tabToOpen = pendingBendaharaTab || 'bendahara';
      pendingBendaharaTab = null;
      switchTab(tabToOpen);
    }

    
    // ==========================================
    // FITUR KEAMANAN: GANTI PASSWORD KASIR BENDAHARA
    // ==========================================
    function openModalGantiPasswordKasir() {
      const modal = document.getElementById('modalGantiPasswordKasir');
      if (!modal) return;
      const inpOld = document.getElementById('inpOldPass');
      const inpNew = document.getElementById('inpNewPass');
      const inpConfirm = document.getElementById('inpConfirmPass');
      const errBox = document.getElementById('gantiPassError');
      if (inpOld) inpOld.value = '';
      if (inpNew) inpNew.value = '';
      if (inpConfirm) inpConfirm.value = '';
      if (errBox) errBox.classList.add('hidden');

      const creds = getBendaharaCreds();
      const hint = document.getElementById('authBendaharaPassHint');
      if (hint) {
        if (creds.customPassHash) {
          hint.innerHTML = '<span class="text-emerald-700 font-bold">🔒 Password Kustom Kasir Aktif</span>';
        } else {
          hint.innerHTML = 'Default: <code class="bg-slate-100 px-1 py-0.5 rounded font-bold text-slate-700">123</code> atau <code class="bg-slate-100 px-1 py-0.5 rounded font-bold text-slate-700">bendahara123</code>';
        }
      }
      openModal('modalGantiPasswordKasir');
      safeCreateIcons();
      setTimeout(() => { if (inpOld) inpOld.focus(); }, 150);
    }

    async function submitGantiPasswordKasir(e) {
      if (e) e.preventDefault();
      const oldPass = (document.getElementById('inpOldPass')?.value || '').trim();
      const newPass = (document.getElementById('inpNewPass')?.value || '').trim();
      const confirmPass = (document.getElementById('inpConfirmPass')?.value || '').trim();
      const errBox = document.getElementById('gantiPassError');
      const errMsg = document.getElementById('gantiPassErrorMsg');

      function showErr(msg) {
        if (errBox && errMsg) {
          errMsg.textContent = msg;
          errBox.classList.remove('hidden');
        } else {
          alert(msg);
        }
      }

      if (newPass.length < 4) {
        return showErr("Password baru minimal 4 karakter!");
      }
      if (newPass !== confirmPass) {
        return showErr("Konfirmasi password baru tidak cocok!");
      }

      const creds = getBendaharaCreds();
      const oldHash = await sha256Hex(oldPass);

      // Verifikasi password lama
      const isOldValid = (
        (creds.customPassHash && oldHash === creds.customPassHash) ||
        (!creds.customPassHash && (
          oldPass === '123' || oldPass === 'bendahara123' ||
          oldHash === 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3' ||
          oldHash === '84a861d9a24d86b8bb8d0a3d463d1a4ee11050868f0cbcc67a42a046c827ea8d'
        ))
      );

      if (!isOldValid) {
        return showErr("Password saat ini salah!");
      }

      // Simpan hash password baru ke localStorage
      const newHash = await sha256Hex(newPass);
      creds.customPassHash = newHash;
      delete creds.password; // Hindari plain-text
      try {
        localStorage.setItem('smkm_bendahara_creds', JSON.stringify(creds));
      } catch (err) {}

      alert("Password Kasir Bendahara berhasil diubah!\n\nDemi keamanan, password default sekarang dinonaktifkan. Silakan gunakan password baru ini.");
      closeModal('modalGantiPasswordKasir');
    }

    function logoutBendaharaKasir() {
      if (confirm("Kunci terminal kasir dan keluar dari akun bendahara?")) {
        try {
          localStorage.removeItem('smkm_bendahara_session');
        } catch (e) {}
        updateKasirUI();
        switchTab('manajemen');
      }
    }

    function updateKasirUI() {
      const isAuth = isBendaharaAuthenticated();
      const kasirName = getActiveKasirName();

      // 1. Badge Kasir di Header Topbar
      const topBadge = document.getElementById('headerKasirBadge');
      const topName = document.getElementById('headerKasirName');
      if (topBadge) {
        if (isAuth) {
          topBadge.classList.remove('hidden');
          topBadge.classList.add('inline-flex');
          if (topName) topName.textContent = kasirName;
        } else {
          topBadge.classList.remove('inline-flex');
          topBadge.classList.add('hidden');
        }
      }

      // 2. Indikator Kunci di Tab Navigasi
      const bLock = document.getElementById('tabLockBendahara');
      const mLock = document.getElementById('tabLockMaster');
      const kLock = document.getElementById('tabLockKasSpmb');
      if (bLock) {
        bLock.innerHTML = isAuth 
          ? '<i data-lucide="shield-check" class="w-3 h-3 text-emerald-500"></i>' 
          : '<i data-lucide="lock" class="w-3 h-3 text-amber-500"></i>';
      }
      if (mLock) {
        mLock.innerHTML = isAuth 
          ? '<i data-lucide="shield-check" class="w-3 h-3 text-emerald-500"></i>' 
          : '<i data-lucide="lock" class="w-3 h-3 text-amber-500"></i>';
      }
      if (kLock) {
        kLock.innerHTML = isAuth 
          ? '<i data-lucide="shield-check" class="w-3 h-3 text-emerald-500"></i>' 
          : '<i data-lucide="lock" class="w-3 h-3 text-amber-500"></i>';
      }

      // 3. Nama Kasir di Subtitle Banner Operator Bendahara
      const viewKasir = document.getElementById('viewBendaharaKasirName');
      if (viewKasir) viewKasir.textContent = kasirName;

      safeCreateIcons();
    }

    // =========================================================================
    // GLOBAL TAHUN AJARAN TERPADU (SINKRON SPMB, SERAGAM, KESISWAAN, SPP, TUTUP BUKU)
    // =========================================================================
    const GLOBAL_TA_KEY = 'smkm_global_tahun_ajaran';

    function getGlobalTahunAjaran() {
      try {
        const saved = localStorage.getItem(GLOBAL_TA_KEY);
        if (saved && saved.trim()) return saved.trim();
      } catch (e) {}
      return '2026/2027';
    }

    function getGlobalSpmbYear() {
      const ta = getGlobalTahunAjaran();
      const m = ta.match(/\d{4}/);
      return m ? m[0] : '2026';
    }

    function applyGlobalTahunAjaranUI() {
      const ta = getGlobalTahunAjaran();
      const yr = getGlobalSpmbYear();
      document.querySelectorAll('.js-global-ta').forEach(el => { el.textContent = ta; });
      document.querySelectorAll('.js-spmb-year').forEach(el => { el.textContent = yr; });
      const inp = document.getElementById('globalTahunAjaranInput');
      if (inp) inp.value = ta;
      const badge = document.getElementById('globalTaCurrentBadge');
      if (badge) badge.textContent = ta;
    }

    function setGlobalTaPreset(ta) {
      const inp = document.getElementById('globalTahunAjaranInput');
      if (inp) inp.value = ta;
      saveGlobalTahunAjaran(ta);
    }

    function saveGlobalTahunAjaran(explicitVal) {
      const inp = document.getElementById('globalTahunAjaranInput');
      const val = String(explicitVal || (inp ? inp.value : '') || '').trim();
      if (!val) { alert('Masukkan Tahun Ajaran (contoh: 2026/2027).'); return; }
      try {
        localStorage.setItem(GLOBAL_TA_KEY, val);
        // Sinkronkan langsung ke storage Sistem Seragam
        const rawSeragam = localStorage.getItem('smkm_seragam_state_v1');
        if (rawSeragam) {
          const ps = JSON.parse(rawSeragam);
          if (ps) {
            ps.settings = ps.settings || {};
            ps.settings.tahunAjaran = val;
            localStorage.setItem('smkm_seragam_state_v1', JSON.stringify(ps));
          }
        }
        // Sinkronkan langsung ke storage SPP Bulanan
        const rawSpp = localStorage.getItem('smkm_spp_app_state_v1');
        if (rawSpp) {
          const pspp = JSON.parse(rawSpp);
          if (pspp) {
            pspp.tahunAjaran = val;
            localStorage.setItem('smkm_spp_app_state_v1', JSON.stringify(pspp));
          }
        }
      } catch (e) {}

      applyGlobalTahunAjaranUI();
      if (typeof showToast === 'function') {
        showToast('Tahun Ajaran Diperbarui!', `Tahun Ajaran aktif diubah ke ${val} dan disinkronkan ke SPMB, Sistem Seragam, SIM Kesiswaan, Tutup Buku, dan SPP Bulanan.`);
      } else {
        alert(`Tahun Ajaran aktif berhasil diperbarui ke ${val} untuk seluruh aplikasi!`);
      }
    }

    window.addEventListener('storage', (e) => {
      if (e.key === GLOBAL_TA_KEY) applyGlobalTahunAjaranUI();
    });
    window.addEventListener('DOMContentLoaded', () => {
      try { applyGlobalTahunAjaranUI(); } catch (e) {}
    });

    function getAdminPin() {
      try {
        return localStorage.getItem('smkm_admin_auth_pin') || 'admin2026';
      } catch (e) { return 'admin2026'; }
    }

    function changeAdminPin() {
      const cur = prompt('Masukkan Password Admin saat ini:', '');
      if (cur === null) return;
      if (cur !== getAdminPin()) {
        alert('Password Admin saat ini salah!');
        return;
      }
      const next = prompt('Masukkan Password Admin baru (minimal 4 karakter):', '');
      if (!next || next.trim().length < 4) {
        alert('Password minimal 4 karakter.');
        return;
      }
      try { localStorage.setItem('smkm_admin_auth_pin', next.trim()); } catch (e) {}
      alert('Password Admin berhasil diperbarui!');
    }

    function selectLoginRole(role) {
      if (role === 'admin' || role === 'manajemen') {
        if (sessionStorage.getItem('smkm_admin_verified') !== '1') {
          const inputPin = prompt(`Masukkan Password untuk masuk sebagai ${role === 'admin' ? 'Administrator Utama' : 'Manajemen / Pimpinan'}:`, '');
          if (inputPin === null) return;
          if (inputPin !== getAdminPin()) {
            alert('Password salah! Akses ditolak.');
            return;
          }
          try { sessionStorage.setItem('smkm_admin_verified', '1'); } catch (e) {}
        }
      }
      if (role === 'bendahara') {
        closeLoginOverlay();
        if (!isBendaharaAuthenticated()) {
          openBendaharaAuthModal('bendahara');
          return;
        }
        currentRole = 'bendahara';
        updateUserRoleUI();
        return;
      }
      currentRole = role;
      closeLoginOverlay();
      updateUserRoleUI();
    }

    function openLoginOverlay() {
      const overlay = document.getElementById('loginOverlay');
      if (overlay) {
        overlay.classList.remove('hidden');
        overlay.style.display = 'flex';
      }
      safeCreateIcons();
    }

    function closeLoginOverlay() {
      const overlay = document.getElementById('loginOverlay');
      if (overlay) {
        overlay.classList.add('hidden');
        overlay.style.display = 'none';
      }
    }

    function updateUserRoleUI() {
      const labels = {
        'admin': 'Administrator Utama',
        'operator': 'Operator Pendaftaran (SPMB)',
        'bendahara': 'Operator Bendahara',
        'manajemen': 'Manajemen / Pimpinan',
        'perlengkapan': 'Koord. Perlengkapan',
        'anggota_perlengkapan': 'Anggota Perlengkapan'
      };
      const lbl = document.getElementById('currentUserLabel');
      const bdg = document.getElementById('headerRoleBadge');
      if (lbl) lbl.textContent = labels[currentRole] || 'Admin';
      if (bdg) bdg.textContent = currentRole === 'anggota_perlengkapan' ? 'ANGGOTA PERLP' : (currentRole || 'ADMIN').toUpperCase();

      applyPerlengkapanRolePermissions();

      if (currentRole === 'operator') switchTab('spmb');
      else if (currentRole === 'bendahara') switchTab('bendahara');
      else if (currentRole === 'perlengkapan') switchTab('perlengkapan');
      else if (currentRole === 'anggota_perlengkapan') {
        switchTab('perlengkapan');
        if (typeof switchPerlengkapanTab === 'function') switchPerlengkapanTab('tanda-terima-buku');
      }
      else if (currentRole === 'manajemen') switchTab('manajemen');
      else switchTab('spmb');
    }

    function applyPerlengkapanRolePermissions() {
      const isAnggotaPerlp = currentRole === 'anggota_perlengkapan';

      // Dashboard Ringkas Keuangan (Omzet, HPP, Laba, Hutang Vendor) hanya untuk Koordinator/Pimpinan/Admin
      const dashPanel = document.getElementById('manajemenSeragamBukuPanel');
      if (dashPanel) dashPanel.classList.toggle('hidden', isAnggotaPerlp);

      // Tab Master Harga RAB Seragam & Katalog Buku (Edit Modal/Harga) disembunyikan dari Anggota Perlengkapan
      const btnMasterSer = document.getElementById('btn-per-master-seragam');
      const btnBukuMaster = document.getElementById('btn-per-buku');
      const btnAddBuku = document.getElementById('btnPerTambahBuku');
      if (btnMasterSer) btnMasterSer.classList.toggle('hidden', isAnggotaPerlp);
      if (btnBukuMaster) btnBukuMaster.classList.toggle('hidden', isAnggotaPerlp);
      if (btnAddBuku) btnAddBuku.classList.toggle('hidden', isAnggotaPerlp);

      // Menu sidebar sensitif (Keuangan/Pengaturan/Master) disembunyikan saat login sebagai Anggota Perlengkapan
      ['tab-btn-manajemen', 'tab-btn-bendahara', 'tab-btn-kas-spmb', 'tab-btn-master', 'tab-btn-pengaturan'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('hidden', isAnggotaPerlp);
      });
    }

    function toggleAppSidebar(forceClose) {
      const sb = document.getElementById('appSidebar');
      const bd = document.getElementById('sidebarBackdrop');
      if (!sb) return;
      const isClosed = sb.classList.contains('-translate-x-full');
      const shouldOpen = forceClose === true ? false : isClosed;
      if (shouldOpen) {
        sb.classList.remove('-translate-x-full');
        if (bd) { bd.classList.remove('hidden'); bd.style.display = 'block'; }
      } else {
        sb.classList.add('-translate-x-full');
        if (bd) { bd.classList.add('hidden'); bd.style.display = 'none'; }
      }
    }

    function switchTab(tab) {
      try {
        if (tab === 'database-siswa') {
          switchTab('spmb');
          return;
        }

        // Proteksi Autentikasi Khusus Operator Bendahara, Kas & Pengeluaran SPMB, serta Master Biaya Diskon
        if (tab === 'bendahara' || tab === 'kas-spmb' || tab === 'master') {
          if (!isBendaharaAuthenticated()) {
            openBendaharaAuthModal(tab);
            return;
          }
        }

        const sidebarInactiveClass = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
        const sidebarActiveClass = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 shadow-2xs transition text-left";

        if (tab === 'master') {
          switchTab('bendahara');
          switchBendaharaSubTab('master-biaya');
          const bBend = document.getElementById('tab-btn-bendahara');
          if (bBend) bBend.className = sidebarInactiveClass;
          const b = document.getElementById('tab-btn-master');
          if (b) b.className = sidebarActiveClass;
          try { localStorage.setItem('smkm_active_tab', 'master'); } catch(e) {}
          if (window.innerWidth < 1024) toggleAppSidebar(true);
          return;
        }

        const tabs = ['spmb', 'bendahara', 'kas-spmb', 'manajemen', 'perlengkapan', 'master', 'agen', 'asec', 'pengaturan'];
        tabs.forEach(t => {
          const v = document.getElementById(`view-${t}`);
          const b = document.getElementById(`tab-btn-${t}`);
          if (v) {
            v.classList.add('hidden');
            v.style.display = 'none';
          }
          if (b) b.className = sidebarInactiveClass;
        });

        const targetV = document.getElementById(`view-${tab}`);
        const targetB = document.getElementById(`tab-btn-${tab}`);
        if (targetV) {
          targetV.classList.remove('hidden');
          targetV.style.display = 'block';
        }
        if (targetB) targetB.className = sidebarActiveClass;
        if (window.innerWidth < 1024) toggleAppSidebar(true);

        try { localStorage.setItem('smkm_active_tab', tab); } catch(e) {}

        try {
          if (tab === 'spmb') renderSpmbTable();
          else if (tab === 'bendahara') renderBendaharaTables();
          else if (tab === 'kas-spmb') renderManajemenDashboard();
          else if (tab === 'manajemen') renderManajemenDashboard();
          else if (tab === 'perlengkapan') {
            try { if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard(); } catch(e) { console.warn(e); }
            try { applyPerlengkapanRolePermissions(); } catch(e) { console.warn(e); }
            try { syncSeragamFromPaidStudents(true); } catch(e) { console.warn(e); }
            try { renderSeragamTable(); } catch(e) { console.warn(e); }
            try { calculateSeragamSummary(); } catch(e) { console.warn(e); }
            try { renderMasterSeragamView(); } catch(e) { console.warn(e); }
            try { renderPerlengkapanMasterTable(); } catch(e) { console.warn(e); }
            try { renderRequestOrderTable(); } catch(e) { console.warn(e); }
          }
          else if (tab === 'master') renderMasterTables();
          else if (tab === 'agen') renderAgentTrackingView();
          else if (tab === 'asec') renderAsecEventView();
        } catch (renderErr) {
          console.error("Error rendering view " + tab + ":", renderErr);
        }

        safeCreateIcons();
      } catch (err) {
        console.error("Error in switchTab:", err);
      }
    }

    // H. RENDER VIEW 1: MANAJEMEN DASHBOARD
    // ------------------------------------------
    function renderManajemenDashboard() {
      // 1. Render Tabel Siswa SPMB & Hitung KPI Keuangan
      const tbodySpmb = document.getElementById('manSpmbTableBody');
      let totalPotensiAll = 0;
      let totalBayarAll = 0;

      if (tbodySpmb) {
        tbodySpmb.innerHTML = '';
        spmbStudents.forEach((s, idx) => {
          const isMundur = s.statusSiswa === 'mundur';
          const calc = calculateStudentTagihan(s);
          const tagihan = calc.total;
          const totalBayar = (s.pemb1 || 0) + (s.pemb2 || 0) + (s.pemb3 || 0);
          const sisa = isMundur ? 0 : Math.max(0, tagihan - totalBayar);
          const lebihBayar = isMundur ? 0 : Math.max(0, totalBayar - tagihan);

          // Siswa mundur tidak dihitung piutang aktif; potensi disamakan dengan kas yang sudah masuk
          totalPotensiAll += isMundur ? totalBayar : tagihan;
          totalBayarAll += totalBayar;

          let sisaDisplay = isMundur ? 'Rp 0 (Mundur)' : formatRupiah(sisa);
          let sisaColor = isMundur ? 'text-rose-500' : 'text-amber-700';
          let badgeStatus = 'badge-belumbayar';
          let badgeText = 'BELUM BAYAR';

          if (isMundur) {
            badgeStatus = 'bg-rose-100 text-rose-800 border border-rose-300';
            badgeText = 'MUNDUR';
          } else if (lebihBayar > 0) {
            sisaDisplay = `+${formatRupiah(lebihBayar)}`;
            sisaColor = 'text-blue-600';
            badgeStatus = 'bg-blue-100 text-blue-800 border border-blue-300';
            badgeText = 'LEBIH BAYAR';
          } else if (sisa <= 0 && totalBayar > 0) {
            sisaDisplay = 'Rp 0';
            sisaColor = 'text-slate-400';
            badgeStatus = 'badge-lunas';
            badgeText = 'LUNAS';
          } else if (totalBayar > 0) {
            badgeStatus = 'badge-mencicil';
            badgeText = 'MENCICIL';
          }

          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50";
          tr.innerHTML = `
            <td class="py-2.5 px-3 font-mono text-slate-400">${idx + 1}</td>
            <td class="py-2.5 px-3 font-bold text-slate-900">${s.nama}</td>
            <td class="py-2.5 px-2 font-bold text-slate-700">${s.prodi}</td>
            <td class="py-2.5 px-2 text-center">${s.gelombang ? 'Gel ' + s.gelombang : 'Normal'}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-indigo-900">${formatRupiah(tagihan)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num text-emerald-700 font-bold">${formatRupiah(totalBayar)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold ${sisaColor}">${sisaDisplay}</td>
            <td class="py-2.5 px-3 text-center">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeStatus}">${badgeText}</span>
            </td>
            <td class="py-2.5 px-3 text-center capitalize font-bold ${s.statusSiswa === 'mundur' ? 'text-rose-600' : 'text-slate-600'}">${s.statusSiswa || 'aktif'}</td>
          `;
          tbodySpmb.appendChild(tr);
        });

        // Hitung Arus Kas Masuk:
        // A. Penerimaan Siswa dari Pendaftaran & Cicilan
        const totalBayarSiswa = totalBayarAll;

        // B. Pemasukan Kas Lain / Petty Cash SPMB
        let totalPemasukanLain = 0;
        if (typeof spmbPemasukanLainList !== 'undefined' && Array.isArray(spmbPemasukanLainList)) {
          totalPemasukanLain = spmbPemasukanLainList.reduce((acc, it) => acc + (parseFloat(it.nominal) || 0), 0);
        }

        const totalKasMasukAll = totalBayarSiswa + totalPemasukanLain;

        // Hitung Beban SPMB dengan Standar Akuntansi (Cash Basis + Kewajiban Vendor):
        // 1. Total Komitmen HPP Seragam Siswa dari Pesanan Seragam (Hanya siswa aktif yang masih ada di SPMB)
        let totalHppSeragam = 0;
        if (typeof seragamDatabase !== 'undefined' && Array.isArray(seragamDatabase)) {
          totalHppSeragam = seragamDatabase.reduce((acc, s) => {
            if (Array.isArray(spmbStudents)) {
              const matched = spmbStudents.find(st => (st.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase());
              if (!matched || matched.statusSiswa === 'mundur') return acc;
            }
            return acc + (parseFloat(s.totalHpp) || 0);
          }, 0);
        }

        // 1b. Total Tagihan Riil Vendor Seragam (RO Seragam + Nota Stok Masuk)
        let totalTagihanVendorRiil = 0;
        let totalTagihanRoSeragam = 0;
        let totalTagihanNotaGudang = 0;
        let totalBayarVendorRoNota = 0;
        const debugDebtSources = [];
        if (typeof requestOrderList !== 'undefined' && Array.isArray(requestOrderList)) {
          requestOrderList.filter(ro => ro.kategori === 'Seragam').forEach(ro => {
            const nomRo = Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
            totalTagihanRoSeragam += nomRo;
            totalTagihanVendorRiil += nomRo;
            totalBayarVendorRoNota += typeof getRoPaidAmount === 'function' ? getRoPaidAmount(ro.id) : 0;
            if (nomRo > 0) debugDebtSources.push(`${ro.id} (${formatRupiah(nomRo)})`);
          });
        }
        if (typeof getSeragamNotaTagihanList === 'function') {
          getSeragamNotaTagihanList().forEach(nota => {
            const nomNota = Number(nota.totalTagihan) || 0;
            totalTagihanNotaGudang += nomNota;
            totalTagihanVendorRiil += nomNota;
            totalBayarVendorRoNota += typeof getRoPaidAmount === 'function' ? getRoPaidAmount(nota.id) : 0;
            if (nomNota > 0) debugDebtSources.push(`${nota.id} (${formatRupiah(nomNota)})`);
          });
        }

        // 2. Pengeluaran Kas Riil (Dipisah antara Bayar Vendor Seragam vs Biaya Operasional Non-Seragam)
        let totalBayarVendorSeragam = 0;
        let totalOpsNonSeragam = 0;
        if (typeof spmbPengeluaranList !== 'undefined' && Array.isArray(spmbPengeluaranList)) {
          spmbPengeluaranList.forEach(it => {
            const nom = parseFloat(it.nominal) || 0;
            const isVendorSeragam = /vendor\s*seragam/i.test(it.kat || '') || String(it.noRo || '').startsWith('NOTA-');
            if (isVendorSeragam) {
              totalBayarVendorSeragam += nom;
            } else {
              totalOpsNonSeragam += nom;
            }
          });
        }

        // Total Kas Keluar Riil = Hanya uang yang benar-benar sudah dibayarkan
        const totalPengeluaranOps = totalBayarVendorSeragam + totalOpsNonSeragam;
        const totalBiayaSpmb = totalPengeluaranOps;
        // 1. Hutang Nota / RO Jatuh Tempo (HANYA dari Tagihan Nota Stok Masuk + RO/PO Seragam - Sudah Dibayar)
        const paidVendorForDebt = Math.max(totalBayarVendorRoNota, totalBayarVendorSeragam);
        const sisaHutangNotaRiil = Math.max(0, totalTagihanVendorRiil - paidVendorForDebt);
        // 2. Estimasi HPP Paket Siswa yang belum ada Nota/PO (Info perencanaan pengadaan saja, BUKAN hutang jatuh tempo)
        const sisaKewajibanHppSiswa = Math.max(0, totalHppSeragam - paidVendorForDebt);
        // Hutang HPP Riil ke Vendor = murni sisa tagihan Nota/RO yang belum dibayar (Rp 0 jika belum ada Nota/RO)
        const sisaHutangHppVendor = sisaHutangNotaRiil;
        // Saldo Kas Riil (Cocok 100% dengan uang fisik di bendahara & bank)
        const saldoKasRiil = totalKasMasukAll - totalPengeluaranOps;
        // Saldo Kas Bebas Netto (Setelah menyisihkan Hutang HPP Nota/RO Riil yang jatuh tempo)
        const saldoKasBersih = saldoKasRiil - sisaHutangHppVendor;

        // Update Stat Cards di Dashboard Manajemen
        const elPotensi = document.getElementById('manTotalPotensi');
        const elPemasukan = document.getElementById('manTotalPemasukan');
        const elPiutang = document.getElementById('manTotalPiutang');
        const elKasBersih = document.getElementById('manTotalKasBersih');
        const elBiayaOpsSub = document.getElementById('manBiayaOpsSub');
        const elPemasukanPersen = document.getElementById('manPemasukanPersen');

        if (elPotensi) elPotensi.textContent = formatRupiah(totalPotensiAll);
        if (elPemasukan) elPemasukan.textContent = formatRupiah(totalKasMasukAll);
        if (elPiutang) elPiutang.textContent = formatRupiah(Math.max(0, totalPotensiAll - totalBayarSiswa));
        if (elKasBersih) {
          elKasBersih.textContent = formatRupiah(saldoKasRiil);
          elKasBersih.className = `text-2xl font-black font-mono-num ${saldoKasRiil >= 0 ? 'text-blue-700' : 'text-rose-600'}`;
        }
        if (elBiayaOpsSub) {
          elBiayaOpsSub.textContent = `Kas Keluar: ${formatRupiah(totalBiayaSpmb)} | Hutang HPP: ${formatRupiah(sisaHutangHppVendor)}`;
        }
        if (elPemasukanPersen) {
          elPemasukanPersen.textContent = `Siswa: ${formatRupiah(totalBayarSiswa)} | Petty Cash: ${formatRupiah(totalPemasukanLain)}`;
        }

        // Update Dedicated Panel: Saldo Kas Bersih & Pengeluaran Beban SPMB
        const kbTotalMasuk = document.getElementById('kbTotalMasuk');
        const kbSubMasukSiswa = document.getElementById('kbSubMasukSiswa');
        const kbSubMasukLain = document.getElementById('kbSubMasukLain');
        const kbTotalBeban = document.getElementById('kbTotalBeban');
        const kbPersenBeban = document.getElementById('kbPersenBeban');
        const kbSubHppSeragam = document.getElementById('kbSubHppSeragam');
        const kbSubOpsSpmb = document.getElementById('kbSubOpsSpmb');
        const kbSaldoBersih = document.getElementById('kbSaldoBersih');
        const kbStatusBadge = document.getElementById('kbStatusBadge');
        const kbNetMargin = document.getElementById('kbNetMargin');

        if (kbTotalMasuk) kbTotalMasuk.textContent = formatRupiah(totalKasMasukAll);
        if (kbSubMasukSiswa) kbSubMasukSiswa.textContent = formatRupiah(totalBayarSiswa);
        if (kbSubMasukLain) kbSubMasukLain.textContent = formatRupiah(totalPemasukanLain);

        if (kbTotalBeban) kbTotalBeban.textContent = formatRupiah(totalBiayaSpmb);
        if (kbPersenBeban) {
          const pctBeban = totalKasMasukAll > 0 ? ((totalBiayaSpmb / totalKasMasukAll) * 100).toFixed(1) : 0;
          kbPersenBeban.textContent = `${pctBeban}% dari Masuk`;
        }
        if (kbSubHppSeragam) kbSubHppSeragam.textContent = formatRupiah(totalBayarVendorSeragam);
        if (kbSubOpsSpmb) kbSubOpsSpmb.textContent = formatRupiah(totalOpsNonSeragam);

        if (kbSaldoBersih) {
          kbSaldoBersih.textContent = formatRupiah(saldoKasRiil);
          kbSaldoBersih.className = `text-2xl font-black font-mono-num ${saldoKasRiil >= 0 ? 'text-blue-800' : 'text-rose-600'}`;
        }

        // Pemisahan Laci Tunai vs Rekening Bank (baca live dari kuitansiList + fallback localStorage)
        let activeKList = (typeof kuitansiList !== 'undefined' && Array.isArray(kuitansiList)) ? kuitansiList : [];
        if (activeKList.length === 0) {
          try {
            const rawK = localStorage.getItem('smkm_kuitansi_list');
            if (rawK) {
              const parsedK = JSON.parse(rawK);
              if (Array.isArray(parsedK) && parsedK.length > 0) activeKList = parsedK;
            }
          } catch (_) {}
        }
        let masukBank = 0;
        let masukTunai = 0;
        activeKList.forEach(k => {
          const nom = parseFloat(k.bayar !== undefined ? k.bayar : (k.total || k.nominal)) || 0;
          const mStr = String(k.metode || k.metodeBayar || k.caraBayar || '');
          if (/transfer|bank|qris|muamalat|rekening|non.?tunai/i.test(mStr)) masukBank += nom;
          else masukTunai += nom;
        });
        if (typeof spmbPemasukanLainList !== 'undefined' && Array.isArray(spmbPemasukanLainList)) {
          spmbPemasukanLainList.forEach(it => {
            const nom = parseFloat(it.nominal) || 0;
            if (/transfer|bank|rekening|muamalat|qris/i.test(it.verif || '')) masukBank += nom;
            else masukTunai += nom;
          });
        }
        let keluarBank = 0;
        let keluarTunai = 0;
        if (typeof spmbPengeluaranList !== 'undefined' && Array.isArray(spmbPengeluaranList)) {
          spmbPengeluaranList.forEach(it => {
            const nom = parseFloat(it.nominal) || 0;
            if (/transfer|bank|rekening|muamalat|qris/i.test(it.verif || '')) keluarBank += nom;
            else keluarTunai += nom;
          });
        }
        const saldoBank = masukBank - keluarBank;
        const saldoTunai = saldoKasRiil - saldoBank;
        const elSaldoTunai = document.getElementById('kbSaldoTunai');
        if (elSaldoTunai) {
          elSaldoTunai.textContent = formatRupiah(saldoTunai);
          elSaldoTunai.parentElement.title = `Masuk Tunai: ${formatRupiah(masukTunai)} | Keluar Tunai: ${formatRupiah(keluarTunai)}`;
        }
        const elSaldoBank = document.getElementById('kbSaldoBank');
        if (elSaldoBank) {
          elSaldoBank.textContent = formatRupiah(saldoBank);
          elSaldoBank.parentElement.title = `Masuk Bank: ${formatRupiah(masukBank)} | Keluar Bank: ${formatRupiah(keluarBank)}`;
        }
        if (typeof renderWeeklyBackupReminder === 'function') renderWeeklyBackupReminder();
        const elCadanganHpp = document.getElementById('kbCadanganHpp');
        if (elCadanganHpp) elCadanganHpp.textContent = formatRupiah(sisaHutangHppVendor);
        const btnClearHpp = document.getElementById('btnClearHutangHpp');
        if (btnClearHpp) {
          btnClearHpp.classList.toggle('hidden', sisaHutangHppVendor <= 0);
        }
        const elCadanganTooltip = document.getElementById('kbCadanganHppTooltip');
        if (elCadanganTooltip) {
          const srcLine = debugDebtSources.length > 0
            ? `<div class="text-[10px] text-rose-300 mt-1 border-t border-slate-700 pt-1">Sumber: ${debugDebtSources.join(', ')}</div>`
            : '';
          elCadanganTooltip.innerHTML = `
            <div class="font-bold text-amber-300 mb-1 border-b border-slate-700 pb-1">Rincian Kewajiban &amp; Cadangan HPP Seragam</div>
            <div class="flex justify-between"><span>1a. Tagihan RO/PO Seragam:</span><strong class="font-mono">${formatRupiah(totalTagihanRoSeragam)}</strong></div>
            <div class="flex justify-between"><span>1b. Nota Stok Masuk (Sistem Seragam):</span><strong class="font-mono">${formatRupiah(totalTagihanNotaGudang)}</strong></div>
            <div class="flex justify-between"><span>2. Sudah Dibayar Vendor:</span><strong class="font-mono text-emerald-300">- ${formatRupiah(paidVendorForDebt)}</strong></div>
            <div class="flex justify-between border-b border-slate-700 pb-1 mb-1"><span>Hutang Nota Jatuh Tempo:</span><strong class="font-mono ${sisaHutangNotaRiil === 0 ? 'text-emerald-300' : 'text-rose-300'}">${formatRupiah(sisaHutangNotaRiil)}${sisaHutangNotaRiil === 0 && totalTagihanVendorRiil > 0 ? ' (LUNAS)' : ''}</strong></div>
            <div class="flex justify-between"><span>3. Estimasi HPP Paket Siswa:</span><strong class="font-mono">${formatRupiah(totalHppSeragam)}</strong></div>
            <div class="flex justify-between text-amber-200 font-bold"><span>Info Est. HPP Belum PO/Nota:</span><strong class="font-mono">${formatRupiah(sisaKewajibanHppSiswa)}</strong></div>
            ${srcLine}
            <div class="text-[10px] text-slate-300 mt-1.5 italic">Hutang HPP hanya dihitung dari Nota/RO vendor yang sudah masuk. Estimasi HPP belum PO/Nota hanya sebagai info perencanaan.</div>
          `;
        }
        const elKasBebas = document.getElementById('kbKasBebas');
        if (elKasBebas) elKasBebas.textContent = formatRupiah(saldoKasBersih);
        if (kbStatusBadge) {
          if (saldoKasRiil >= 0) {
            kbStatusBadge.textContent = sisaHutangNotaRiil > 0 ? "SURPLUS (ADA HUTANG NOTA)" : (sisaKewajibanHppSiswa > 0 ? "SURPLUS (CADANGAN HPP)" : "SURPLUS KAS");
            kbStatusBadge.className = "text-[10px] font-bold px-2 py-0.5 bg-blue-200/80 text-blue-950 rounded-md";
          } else {
            kbStatusBadge.textContent = "DEFISIT ANGGARAN";
            kbStatusBadge.className = "text-[10px] font-bold px-2 py-0.5 bg-rose-200 text-rose-900 rounded-md";
          }
        }
        if (kbNetMargin) {
          const netMarginPct = totalKasMasukAll > 0 ? ((saldoKasBersih / totalKasMasukAll) * 100).toFixed(1) : 0;
          kbNetMargin.textContent = `Net Margin: ${netMarginPct}%`;
        }

        // Mini Visual Allocation Bar
        const barKasBersih = document.getElementById('barKasBersih');
        const barHppSeragam = document.getElementById('barHppSeragam');
        const barOpsSpmb = document.getElementById('barOpsSpmb');
        const lblPctBersih = document.getElementById('lblPctBersih');
        const lblPctSeragam = document.getElementById('lblPctSeragam');
        const lblPctOps = document.getElementById('lblPctOps');

        if (barKasBersih && barHppSeragam && barOpsSpmb) {
          if (totalKasMasukAll > 0) {
            const pctBersih = Math.max(0, (saldoKasBersih / totalKasMasukAll) * 100);
            const pctSeragam = Math.max(0, (sisaHutangHppVendor / totalKasMasukAll) * 100);
            const pctOps = Math.max(0, (totalPengeluaranOps / totalKasMasukAll) * 100);

            barKasBersih.style.width = `${Math.min(100, pctBersih).toFixed(1)}%`;
            barHppSeragam.style.width = `${Math.min(100, pctSeragam).toFixed(1)}%`;
            barOpsSpmb.style.width = `${Math.min(100, pctOps).toFixed(1)}%`;

            if (lblPctBersih) lblPctBersih.textContent = `${pctBersih.toFixed(1)}%`;
            if (lblPctSeragam) lblPctSeragam.textContent = `${pctSeragam.toFixed(1)}%`;
            if (lblPctOps) lblPctOps.textContent = `${pctOps.toFixed(1)}%`;
          } else {
            barKasBersih.style.width = "0%";
            barHppSeragam.style.width = "0%";
            barOpsSpmb.style.width = "0%";
            if (lblPctBersih) lblPctBersih.textContent = "0%";
            if (lblPctSeragam) lblPctSeragam.textContent = "0%";
            if (lblPctOps) lblPctOps.textContent = "0%";
          }
        }

        // Update badge counts for the tabs
        const badgePeng = document.getElementById('badgeCountPengeluaran');
        const badgePem = document.getElementById('badgeCountPemasukan');
        if (badgePeng) badgePeng.textContent = (spmbPengeluaranList || []).length;
        if (badgePem) badgePem.textContent = (spmbPemasukanLainList || []).length;

        // Render Tables
        renderPengeluaranTable();
        renderPemasukanTable();
        renderManajemenSeragamBukuPanel();
      }

      // 2. Render Rekapitulasi Per Program Keahlian (Lengkap dengan Target Quota & Persentase)
      const tbodyProdi = document.getElementById('manRekapProdiBody');
      const tfootProdi = document.getElementById('manRekapProdiFoot');
      if (tbodyProdi) {
        tbodyProdi.innerHTML = '';
        const prodiKeys = ['DKV', 'KUL', 'HTL'];
        const prodiNames = {
          'DKV': 'Desain Komunikasi Visual (DKV)',
          'KUL': 'Kuliner / Tata Boga (KUL)',
          'HTL': 'Perhotelan (HTL)'
        };

        let grandQuota = 0;
        let grandRealisasi = 0;
        let grandLunas = 0;
        let grandCicil = 0;
        let grandKas = 0;

        prodiKeys.forEach(pk => {
          const quota = (prodiQuota && prodiQuota[pk]) ? Number(prodiQuota[pk]) : 36;
          const activeList = spmbStudents.filter(s => s.prodi === pk && s.statusSiswa !== 'mundur');
          const realisasi = activeList.length;
          const persen = quota > 0 ? ((realisasi / quota) * 100) : 0;
          const sisaQuota = Math.max(0, quota - realisasi);

          let lunasCount = 0;
          let cicilCount = 0;
          let kasProdi = 0;

          activeList.forEach(s => {
            const calc = calculateStudentTagihan(s);
            const tagihan = calc.total;
            const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
            kasProdi += totalBayar;
            if (totalBayar >= tagihan && tagihan > 0) lunasCount++;
            else if (totalBayar > 0) cicilCount++;
          });

          grandQuota += quota;
          grandRealisasi += realisasi;
          grandLunas += lunasCount;
          grandCicil += cicilCount;
          grandKas += kasProdi;

          // Visual bar color
          let barColor = 'bg-indigo-600';
          let textColor = 'text-indigo-700';
          if (persen >= 100) { barColor = 'bg-emerald-600'; textColor = 'text-emerald-700'; }
          else if (persen >= 75) { barColor = 'bg-blue-600'; textColor = 'text-blue-700'; }
          else if (persen >= 40) { barColor = 'bg-indigo-600'; textColor = 'text-indigo-700'; }
          else { barColor = 'bg-amber-500'; textColor = 'text-amber-700'; }

          const badgePenuh = persen >= 100 ? `<span class="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">PENUH</span>` : '';

          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50";
          tr.innerHTML = `
            <td class="py-2.5 px-3 font-bold text-slate-800">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span>${prodiNames[pk]}</span>
                ${badgePenuh}
              </div>
            </td>
            <td class="py-2.5 px-2 text-center font-mono font-bold text-indigo-700 bg-indigo-50/40">${quota} Kursi</td>
            <td class="py-2.5 px-2 text-center font-mono font-bold text-slate-900">${realisasi} Siswa</td>
            <td class="py-2.5 px-3">
              <div class="flex items-center justify-between text-xs font-bold ${textColor} mb-1">
                <span>${persen.toFixed(1)}%</span>
                <span class="text-[10px] text-slate-400 font-normal">${realisasi}/${quota}</span>
              </div>
              <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div class="${barColor} h-2 rounded-full transition-all duration-500" style="width: ${Math.min(100, persen).toFixed(1)}%"></div>
              </div>
            </td>
            <td class="py-2.5 px-2 text-center font-mono font-bold ${sisaQuota === 0 ? 'text-emerald-600 font-black' : 'text-slate-600'}">
              ${sisaQuota === 0 ? '<span class="text-emerald-700 font-black">Kuota Penuh</span>' : sisaQuota + ' Kursi'}
            </td>
            <td class="py-2.5 px-2 text-center font-mono font-bold text-emerald-600">${lunasCount}</td>
            <td class="py-2.5 px-2 text-center font-mono font-bold text-amber-600">${cicilCount}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-slate-900">${formatRupiah(kasProdi)}</td>
          `;
          tbodyProdi.appendChild(tr);
        });

        if (tfootProdi) {
          const grandPersen = grandQuota > 0 ? ((grandRealisasi / grandQuota) * 100) : 0;
          const grandSisa = Math.max(0, grandQuota - grandRealisasi);
          tfootProdi.innerHTML = `
            <tr>
              <td class="py-3 px-3 uppercase tracking-wider text-xs">Total (${prodiKeys.length} Program Keahlian)</td>
              <td class="py-3 px-2 text-center font-mono font-black text-indigo-800">${grandQuota} Kursi</td>
              <td class="py-3 px-2 text-center font-mono font-black text-slate-900">${grandRealisasi} Siswa</td>
              <td class="py-3 px-3">
                <div class="flex items-center justify-between text-xs font-black text-indigo-900 mb-1">
                  <span>${grandPersen.toFixed(1)}%</span>
                  <span class="text-[10px] text-slate-500 font-normal">${grandRealisasi}/${grandQuota} Total</span>
                </div>
                <div class="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div class="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style="width: ${Math.min(100, grandPersen).toFixed(1)}%"></div>
                </div>
              </td>
              <td class="py-3 px-2 text-center font-mono font-black text-slate-700">${grandSisa} Kursi</td>
              <td class="py-3 px-2 text-center font-mono font-black text-emerald-700">${grandLunas}</td>
              <td class="py-3 px-2 text-center font-mono font-black text-amber-700">${grandCicil}</td>
              <td class="py-3 px-3 text-right font-mono-num font-black text-emerald-800 text-xs">${formatRupiah(grandKas)}</td>
            </tr>
          `;
        }
      }

      // 3. Render Rekapitulasi Gelombang & Jalur Potongan
      const tbodyGel = document.getElementById('manRekapGelombangBody');
      if (tbodyGel) {
        tbodyGel.innerHTML = '';
        const activeSpmb = (spmbStudents || []).filter(s => String(s.statusSiswa || '').toLowerCase() !== 'mundur');
        const isAfirmasiOrGuru = s => Boolean(s.tm || s.ag);
        const isKhususLain = s => !isAfirmasiOrGuru(s) && Boolean(s.muh || s.pindahan || s.asec || s.goldenTicketAsec);
        const isRegulerMurni = s => !isAfirmasiOrGuru(s) && !isKhususLain(s);

        // Kelompok saling lepas (mutually exclusive): setiap siswa hanya masuk 1 baris agar tidak dobel hitung
        const groups = [
          { label: 'Gelombang 1 (Reguler — Early Bird)', filter: s => isRegulerMurni(s) && String(s.gelombang) === '1' },
          { label: 'Gelombang 2 (Reguler)', filter: s => isRegulerMurni(s) && String(s.gelombang) === '2' },
          { label: 'Gelombang 3 / Normal (Reguler)', filter: s => isRegulerMurni(s) && String(s.gelombang) !== '1' && String(s.gelombang) !== '2' },
          { label: 'Jalur Afirmasi (Tidak Mampu) & Anak Guru', filter: isAfirmasiOrGuru },
          { label: 'Jalur Persyarikatan (Muhammadiyah / ASEC / Pindahan)', filter: isKhususLain }
        ];

        let totalSiswaGel = 0, totalTagihanGel = 0, totalBayarGel = 0;
        groups.forEach(g => {
          const list = activeSpmb.filter(g.filter);
          let sumTagihan = 0;
          let sumBayar = 0;
          list.forEach(s => {
            const calc = calculateStudentTagihan(s);
            const tagihan = calc.total;
            const bayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
            sumTagihan += tagihan;
            sumBayar += bayar;
          });
          totalSiswaGel += list.length;
          totalTagihanGel += sumTagihan;
          totalBayarGel += sumBayar;

          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50";
          tr.innerHTML = `
            <td class="py-2.5 px-3 font-bold text-slate-800">${g.label}</td>
            <td class="py-2.5 px-2 text-center font-mono font-bold text-slate-900">${list.length} Siswa</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-indigo-900">${formatRupiah(sumTagihan)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(sumBayar)}</td>
          `;
          tbodyGel.appendChild(tr);
        });

        const trTot = document.createElement('tr');
        trTot.className = "bg-slate-50 border-t-2 border-slate-200 font-black";
        trTot.innerHTML = `
          <td class="py-2.5 px-3 uppercase text-xs text-slate-900">Total Keseluruhan (Tanpa Dobel Hitung)</td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-900">${totalSiswaGel} Siswa</td>
          <td class="py-2.5 px-3 text-right font-mono-num text-indigo-900">${formatRupiah(totalTagihanGel)}</td>
          <td class="py-2.5 px-3 text-right font-mono-num text-emerald-800">${formatRupiah(totalBayarGel)}</td>
        `;
        tbodyGel.appendChild(trTot);
      }

      // 4. Render Dashboard Khusus Siswa Asal Sekolah Muhammadiyah
      const tbodyMuh = document.getElementById('manMuhTableBody');
      const tfootMuh = document.getElementById('manMuhTableFoot');
      if (tbodyMuh) {
        tbodyMuh.innerHTML = '';
        const allMuh = (spmbStudents || []).filter(isStudentMuhammadiyah);
        const activeMuh = allMuh.filter(s => s.statusSiswa !== 'mundur');

        let sumNormal = 0;
        let sumDiskon = 0;
        let sumNetto = 0;
        let sumBayar = 0;
        let lunasCount = 0;
        let cicilCount = 0;
        let belumBayarCount = 0;
        const prodiMap = { DKV: 0, KUL: 0, HTL: 0 };

        allMuh.forEach((s, idx) => {
          if (prodiMap[s.prodi] !== undefined && s.statusSiswa !== 'mundur') {
            prodiMap[s.prodi]++;
          }

          const calc = calculateStudentTagihan(s);
          const normal = Number(calc.totalTarifDasar) || Number(calc.total) || 0;
          const netto = Number(calc.total) || 0;
          const diskon = Number(calc.totalDiskon) || Math.max(0, normal - netto);
          const bayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
          const sisa = Math.max(0, netto - bayar);
          const isMundur = s.statusSiswa === 'mundur';
          const isLunas = !isMundur && sisa <= 0 && bayar > 0;

          if (!isMundur) {
            sumNormal += normal;
            sumDiskon += diskon;
            sumNetto += netto;
            sumBayar += bayar;
            if (isLunas) lunasCount++;
            else if (bayar > 0) cicilCount++;
            else belumBayarCount++;
          }

          const badgeProdiColor = s.prodi === 'DKV' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : (s.prodi === 'HTL' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200');

          let badgeBayar = '';
          if (isMundur) {
            badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-700 border border-rose-300">MUNDUR</span>`;
          } else if (isLunas) {
            badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">LUNAS</span>`;
          } else if (bayar > 0) {
            badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">MENCICIL</span>`;
          } else {
            badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-300">BELUM BAYAR</span>`;
          }

          const tr = document.createElement('tr');
          tr.className = isMundur ? "bg-rose-50/50 hover:bg-rose-100/50 text-slate-400" : "hover:bg-slate-50";
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
            <td class="py-2.5 px-3 font-bold text-slate-900">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span>${s.nama}</span>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Kader</span>
                ${s.tm ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Afirmasi / Tidak Mampu</span>' : ''}
                ${s.ag ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-200">Anak Guru</span>' : ''}
                ${(s.asec || s.goldenTicketAsec) ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">ASEC</span>' : ''}
                ${s.pindahan ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-50 text-sky-700 border border-sky-200">Pindahan</span>' : ''}
              </div>
            </td>
            <td class="py-2.5 px-3 text-slate-700 font-medium">
              <div class="flex items-center gap-1.5">
                <i data-lucide="school" class="w-3.5 h-3.5 text-emerald-600 shrink-0"></i>
                <span class="capitalize">${s.sekolah || 'SMP Muhammadiyah'}</span>
              </div>
            </td>
            <td class="py-2.5 px-2 text-center">
              <span class="inline-block px-2 py-0.5 rounded-md font-bold text-[10px] border ${badgeProdiColor}">
                ${s.prodi}
              </span>
            </td>
            <td class="py-2.5 px-2 text-center font-mono font-bold text-slate-500 text-[11px]">${s.tm ? 'Afirmasi' : (s.ag ? 'Anak Guru' : (s.gelombang ? 'Gel ' + s.gelombang : 'Reguler'))}</td>
            <td class="py-2.5 px-3 text-right font-mono-num text-slate-500 text-[11px]">${formatRupiah(normal)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-indigo-700 text-[11px]">${formatRupiah(diskon)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-black text-slate-900 text-xs">${formatRupiah(netto)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700 text-xs">${formatRupiah(bayar)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold ${sisa <= 0 ? 'text-slate-400' : 'text-amber-700'} text-xs">${formatRupiah(sisa)}</td>
            <td class="py-2.5 px-3 text-center">${badgeBayar}</td>
            <td class="py-2.5 px-3 text-center font-mono text-slate-500 text-[11px]">
              ${s.telp ? `<a href="https://wa.me/${s.telp.replace(/^0/, '62').replace(/[^0-9]/g, '')}" target="_blank" class="text-emerald-700 hover:underline flex items-center justify-center gap-1"><i data-lucide="phone" class="w-3 h-3 text-emerald-600"></i>${s.telp}</a>` : '-'}
            </td>
          `;
          tbodyMuh.appendChild(tr);
        });

        // Empty state
        if (allMuh.length === 0) {
          const trEmp = document.createElement('tr');
          trEmp.innerHTML = `
            <td colspan="12" class="py-8 text-center text-slate-400">
              <div class="flex flex-col items-center justify-center gap-2">
                <i data-lucide="school" class="w-8 h-8 text-slate-300"></i>
                <p class="font-bold text-xs text-slate-600">Belum ada siswa yang ditandai dari sekolah Muhammadiyah</p>
                <p class="text-[11px] text-slate-400 max-w-sm">Tandai checkbox "Siswa Muhammadiyah" pada formulir pendaftaran SPMB untuk mencatat siswa dan menerapkan diskon persyarikatan.</p>
              </div>
            </td>
          `;
          tbodyMuh.appendChild(trEmp);
        }

        // Summary footer
        if (tfootMuh && allMuh.length > 0) {
          tfootMuh.innerHTML = `
            <tr>
              <td colspan="5" class="py-3 px-3 uppercase tracking-wider text-xs">Total (${activeMuh.length} Siswa Aktif Muhammadiyah)</td>
              <td class="py-3 px-3 text-right font-mono-num text-slate-600 text-[11px]">${formatRupiah(sumNormal)}</td>
              <td class="py-3 px-3 text-right font-mono-num font-black text-indigo-800 text-xs">${formatRupiah(sumDiskon)}</td>
              <td class="py-3 px-3 text-right font-mono-num font-black text-slate-900 text-xs">${formatRupiah(sumNetto)}</td>
              <td class="py-3 px-3 text-right font-mono-num font-black text-emerald-700 text-xs">${formatRupiah(sumBayar)}</td>
              <td class="py-3 px-3 text-right font-mono-num font-black text-amber-700 text-xs">${formatRupiah(Math.max(0, sumNetto - sumBayar))}</td>
              <td colspan="2" class="py-3 px-3 text-center text-[11px] text-slate-600 font-bold">${lunasCount} Lunas | ${cicilCount} Mencicil | ${belumBayarCount} Belum</td>
            </tr>
          `;
        }

        // Update 4 KPI Cards Khusus Siswa Muhammadiyah
        const elTotal = document.getElementById('manMuhTotalSiswa');
        const elPctTotal = document.getElementById('manMuhPctTotal');
        const elDiskon = document.getElementById('manMuhTotalDiskon');
        const elBayar = document.getElementById('manMuhTotalBayar');
        const elPctBayar = document.getElementById('manMuhPctBayar');
        const elLunas = document.getElementById('manMuhStatusLunas');
        const elSisa = document.getElementById('manMuhSisaPiutang');
        const elBadge = document.getElementById('manMuhBadgeCount');
        const elDist = document.getElementById('manMuhProdiDistribution');

        if (elTotal) elTotal.textContent = `${activeMuh.length} Siswa`;
        if (elPctTotal) {
          const pct = spmbStudents.length > 0 ? ((activeMuh.length / spmbStudents.length) * 100).toFixed(1) : 0;
          elPctTotal.textContent = `${pct}% dari total pendaftar SPMB`;
        }
        if (elDiskon) elDiskon.textContent = formatRupiah(sumDiskon);
        if (elBayar) elBayar.textContent = formatRupiah(sumBayar);
        if (elPctBayar) {
          const pctB = sumNetto > 0 ? ((sumBayar / sumNetto) * 100).toFixed(1) : 0;
          elPctBayar.textContent = `${pctB}% dari tagihan netto`;
        }
        if (elLunas) elLunas.textContent = `${lunasCount} Lunas / ${cicilCount} Cicil`;
        if (elSisa) elSisa.textContent = `Sisa Piutang: ${formatRupiah(Math.max(0, sumNetto - sumBayar))}`;
        if (elBadge) elBadge.textContent = `${activeMuh.length} Siswa Terdaftar`;

        if (elDist) {
          elDist.innerHTML = `
            <span class="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">DKV: <strong>${prodiMap.DKV}</strong> Siswa</span>
            <span class="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">KUL: <strong>${prodiMap.KUL}</strong> Siswa</span>
            <span class="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">HTL: <strong>${prodiMap.HTL}</strong> Siswa</span>
          `;
        }
      }
      safeCreateIcons();
    }

    // HANDLER TARGET KUOTA & CETAK SISWA MUHAMMADIYAH
    function openModalEditQuotaProdi() {
      const dkv = document.getElementById('inputQuotaDKV');
      const kul = document.getElementById('inputQuotaKUL');
      const htl = document.getElementById('inputQuotaHTL');
      if (dkv) dkv.value = prodiQuota.DKV || 36;
      if (kul) kul.value = prodiQuota.KUL || 36;
      if (htl) htl.value = prodiQuota.HTL || 36;
      openModal('modalEditQuotaProdi');
    }

    function saveQuotaProdiFromModal(e) {
      if (e && e.preventDefault) e.preventDefault();
      const dkv = parseInt(document.getElementById('inputQuotaDKV')?.value) || 36;
      const kul = parseInt(document.getElementById('inputQuotaKUL')?.value) || 36;
      const htl = parseInt(document.getElementById('inputQuotaHTL')?.value) || 36;

      prodiQuota.DKV = Math.max(1, dkv);
      prodiQuota.KUL = Math.max(1, kul);
      prodiQuota.HTL = Math.max(1, htl);

      saveProdiQuota();
      closeModal('modalEditQuotaProdi');
      renderManajemenDashboard();
      alert(`Target kuota program keahlian berhasil disimpan:\n- DKV: ${prodiQuota.DKV} Siswa\n- KUL: ${prodiQuota.KUL} Siswa\n- HTL: ${prodiQuota.HTL} Siswa\nTotal Kuota: ${prodiQuota.DKV + prodiQuota.KUL + prodiQuota.HTL} Siswa`);
    }

    function resetQuotaProdiToDefault() {
      if (!confirm("Kembalikan target kuota program keahlian ke standar default (36 siswa per prodi / 1 rombel)?")) return;
      prodiQuota = { ...defaultProdiQuota };
      saveProdiQuota();
      const dkv = document.getElementById('inputQuotaDKV');
      const kul = document.getElementById('inputQuotaKUL');
      const htl = document.getElementById('inputQuotaHTL');
      if (dkv) dkv.value = prodiQuota.DKV;
      if (kul) kul.value = prodiQuota.KUL;
      if (htl) htl.value = prodiQuota.HTL;
      renderManajemenDashboard();
      alert("Target kuota berhasil di-reset ke standar default (36 siswa / prodi).");
    }

    function printMuhammadiyahReport() {
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      const allMuh = (spmbStudents || []).filter(isStudentMuhammadiyah);
      const activeMuh = allMuh.filter(s => s.statusSiswa !== 'mundur');

      let totalTagihanNormal = 0;
      let totalDiskon = 0;
      let totalNetto = 0;
      let totalBayar = 0;
      let lunasCount = 0;
      let cicilCount = 0;

      const rowsHtml = allMuh.map((s, idx) => {
        const calc = calculateStudentTagihan(s);
        const normal = Number(calc.totalTarifDasar) || Number(calc.total) || 0;
        const netto = Number(calc.total) || 0;
        const diskon = Number(calc.totalDiskon) || Math.max(0, normal - netto);
        const bayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        const sisa = Math.max(0, netto - bayar);
        const isLunas = sisa <= 0 && bayar > 0;

        if (s.statusSiswa !== 'mundur') {
          totalTagihanNormal += normal;
          totalDiskon += diskon;
          totalNetto += netto;
          totalBayar += bayar;
          if (isLunas) lunasCount++;
          else if (bayar > 0) cicilCount++;
        }

        return `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
            <td style="padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="padding: 6px; font-weight: bold;">${s.nama} ${s.statusSiswa === 'mundur' ? '<span style="color:red;">(Mundur)</span>' : ''}</td>
            <td style="padding: 6px;">${s.sekolah || 'SMP Muhammadiyah'}</td>
            <td style="padding: 6px; text-align: center; font-weight: bold;">${s.prodi}</td>
            <td style="padding: 6px; text-align: center;">${s.gelombang ? 'Gel ' + s.gelombang : 'Reguler'}</td>
            <td style="padding: 6px; text-align: right;">${formatRupiah(normal)}</td>
            <td style="padding: 6px; text-align: right; color: #4338ca;">${formatRupiah(diskon)}</td>
            <td style="padding: 6px; text-align: right; font-weight: bold;">${formatRupiah(netto)}</td>
            <td style="padding: 6px; text-align: right; color: #059669; font-weight: bold;">${formatRupiah(bayar)}</td>
            <td style="padding: 6px; text-align: right;">${formatRupiah(sisa)}</td>
            <td style="padding: 6px; text-align: center; font-weight: bold;">${isLunas ? 'LUNAS' : (bayar > 0 ? 'MENCICIL' : 'BELUM BAYAR')}</td>
          </tr>
        `;
      }).join('');

      const nowStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      printableArea.innerHTML = `
        <div style="font-family: sans-serif; color: #0f172a; padding: 25px;">
          <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 15px;">
            <h2 style="margin: 0; font-size: 18px; text-transform: uppercase;">SMK MUHAMMADIYAH DENPASAR</h2>
            <p style="margin: 3px 0; font-size: 13px; font-weight: bold;">LAPORAN KHUSUS CALON SISWA ASAL SEKOLAH MUHAMMADIYAH</p>
            <p style="margin: 0; font-size: 11px; color: #475569;">Penerimaan Siswa Baru (SPMB) 2026 | Dicetak pada: ${nowStr}</p>
          </div>

          <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 11px; background: #f8fafc; padding: 10px; border-radius: 8px;">
            <div>
              <div>Total Siswa Muhammadiyah: <strong>${allMuh.length} Siswa</strong> (${activeMuh.length} Aktif)</div>
              <div>Status Pembayaran: <strong>${lunasCount} Lunas</strong> / <strong>${cicilCount} Mencicil</strong></div>
            </div>
            <div style="text-align: right;">
              <div>Total Potongan Beasiswa Persyarikatan: <strong>${formatRupiah(totalDiskon)}</strong></div>
              <div>Total Kas Terkumpul: <strong>${formatRupiah(totalBayar)}</strong> (dari Netto ${formatRupiah(totalNetto)})</div>
            </div>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
              <tr style="background: #f1f5f9; border-bottom: 2px solid #cbd5e1; font-size: 10px; text-transform: uppercase;">
                <th style="padding: 6px; text-align: center;">No</th>
                <th style="padding: 6px; text-align: left;">Nama Siswa</th>
                <th style="padding: 6px; text-align: left;">Asal Sekolah</th>
                <th style="padding: 6px; text-align: center;">Prodi</th>
                <th style="padding: 6px; text-align: center;">Gel</th>
                <th style="padding: 6px; text-align: right;">Tagihan Normal</th>
                <th style="padding: 6px; text-align: right;">Diskon Muh</th>
                <th style="padding: 6px; text-align: right;">Tagihan Netto</th>
                <th style="padding: 6px; text-align: right;">Total Bayar</th>
                <th style="padding: 6px; text-align: right;">Sisa</th>
                <th style="padding: 6px; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || '<tr><td colspan="11" style="text-align: center; padding: 15px; color: #94a3b8;">Belum ada calon siswa dari sekolah Muhammadiyah.</td></tr>'}
            </tbody>
            <tfoot>
              <tr style="background: #f8fafc; font-weight: bold; border-top: 2px solid #cbd5e1; font-size: 11px;">
                <td colspan="5" style="padding: 8px;">TOTAL KESELURUHAN</td>
                <td style="padding: 8px; text-align: right;">${formatRupiah(totalTagihanNormal)}</td>
                <td style="padding: 8px; text-align: right; color: #4338ca;">${formatRupiah(totalDiskon)}</td>
                <td style="padding: 8px; text-align: right;">${formatRupiah(totalNetto)}</td>
                <td style="padding: 8px; text-align: right; color: #059669;">${formatRupiah(totalBayar)}</td>
                <td style="padding: 8px; text-align: right;">${formatRupiah(Math.max(0, totalNetto - totalBayar))}</td>
                <td style="padding: 8px; text-align: center;">-</td>
              </tr>
            </tfoot>
          </table>

          <div style="margin-top: 40px; display: flex; justify-content: space-between; font-size: 11px;">
            <div style="text-align: center; width: 200px;">
              <p style="margin-bottom: 50px;">Mengetahui,<br>Kepala SMK Muhammadiyah Denpasar</p>
              <p style="font-weight: bold; text-decoration: underline; margin: 0;">${kuitansiConfig.kepsek || (window.SMKM_SHARED_CONFIG && window.SMKM_SHARED_CONFIG.school && window.SMKM_SHARED_CONFIG.school.kepalaSekolah) || "DM. Edy Suprayitno, S.Pd.,Gr."}</p>
              <p style="margin: 2px 0 0 0; color: #64748b;">NBM / NIP: ${kuitansiConfig.nbmKepsek || (window.SMKM_SHARED_CONFIG && window.SMKM_SHARED_CONFIG.school && window.SMKM_SHARED_CONFIG.school.nbmKepsek) || "1.197.982"}</p>
            </div>
            <div style="text-align: center; width: 200px;">
              <p style="margin-bottom: 50px;">Denpasar, ${nowStr}<br>Ketua Panitia SPMB</p>
              <p style="font-weight: bold; text-decoration: underline; margin: 0;">Panitia SPMB 2026</p>
              <p style="margin: 2px 0 0 0; color: #64748b;">SMK Muhammadiyah Denpasar</p>
            </div>
          </div>
        </div>
      `;

      window.print();
    }

    // ------------------------------------------
    // MODUL PENGELUARAN & SALDO KAS BERSIH SPMB
    // ------------------------------------------
    function renderManajemenSeragamBukuPanel() {
      const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      // 1. Sektor Seragam
      const sList = Array.isArray(seragamDatabase) ? seragamDatabase : [];
      let sOmzet = 0, sHpp = 0;
      sList.forEach(item => {
        const jual = parseFloat(item.jual !== undefined ? item.jual : item.hargaJual) || 0;
        const hpp = parseFloat(item.totalHpp) || ((parseFloat(item.dasar) || 0) + (parseFloat(item.prodiVal) || 0) + (parseFloat(item.rompi) || 0) + (parseFloat(item.celana) || 0) + (parseFloat(item.tsVal) || 0));
        sOmzet += jual;
        sHpp += hpp;
      });
      const sLaba = sOmzet - sHpp;
      setEl('manSeragamSiswaCount', `${sList.length} Pesanan`);
      setEl('manSeragamOmzet', formatRupiah(sOmzet));
      setEl('manSeragamHpp', formatRupiah(sHpp));
      setEl('manSeragamLaba', formatRupiah(sLaba));

      let seragamVendorTagihan = 0, seragamVendorBayar = 0;
      const seragamRos = (Array.isArray(requestOrderList) ? requestOrderList : []).filter(ro => ro.kategori === 'Seragam');
      seragamRos.forEach(ro => {
        seragamVendorTagihan += Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
        seragamVendorBayar += getRoPaidAmount(ro.id);
      });
      if (typeof getSeragamNotaTagihanList === 'function') {
        getSeragamNotaTagihanList().forEach(nota => {
          seragamVendorTagihan += Number(nota.totalTagihan) || 0;
          seragamVendorBayar += getRoPaidAmount(nota.id);
        });
      }
      setEl('manSeragamVendorTagihan', formatRupiah(seragamVendorTagihan));
      setEl('manSeragamVendorBayar', formatRupiah(seragamVendorBayar));
      setEl('manSeragamVendorSisa', formatRupiah(Math.max(0, seragamVendorTagihan - seragamVendorBayar)));

      // 2. Sektor Buku & Atribut
      const bMaster = Array.isArray(masterPerlengkapanItems) ? masterPerlengkapanItems : [];
      const totalMarginUnit = bMaster.reduce((acc, it) => acc + Math.max(0, (Number(it.jual) || 0) - (Number(it.modal) || 0)), 0);
      const bukuRos = (Array.isArray(requestOrderList) ? requestOrderList : []).filter(ro => ro.kategori !== 'Seragam');
      let bukuQty = 0, bukuTagihan = 0, bukuBayar = 0;
      bukuRos.forEach(ro => {
        bukuQty += Number(ro.qty) || 0;
        bukuTagihan += Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
        bukuBayar += getRoPaidAmount(ro.id);
      });
      setEl('manBukuItemCount', `${bMaster.length} Item Master`);
      setEl('manBukuRoQty', `${bukuQty} Pcs`);
      setEl('manBukuRoTagihan', formatRupiah(bukuTagihan));
      setEl('manBukuMarginMaster', formatRupiah(totalMarginUnit));
      setEl('manBukuRoCount', `${bukuRos.length} RO`);
      setEl('manBukuVendorBayar', formatRupiah(bukuBayar));
      setEl('manBukuVendorSisa', formatRupiah(Math.max(0, bukuTagihan - bukuBayar)));
    }

    function switchKasTab(tab) {
      const btnPeng = document.getElementById('btnKasTabPengeluaran');
      const btnPem = document.getElementById('btnKasTabPemasukan');
      const contentPeng = document.getElementById('kasTabContentPengeluaran');
      const contentPem = document.getElementById('kasTabContentPemasukan');

      if (tab === 'pemasukan') {
        if (contentPeng) contentPeng.classList.add('hidden');
        if (contentPem) contentPem.classList.remove('hidden');

        if (btnPem) btnPem.className = "px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs";
        if (btnPeng) btnPeng.className = "px-3.5 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5";
        renderPemasukanTable();
      } else {
        if (contentPem) contentPem.classList.add('hidden');
        if (contentPeng) contentPeng.classList.remove('hidden');

        if (btnPeng) btnPeng.className = "px-3.5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs";
        if (btnPem) btnPem.className = "px-3.5 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5";
        renderPengeluaranTable();
      }
      safeCreateIcons();
    }

    function openModalAddPemasukanSpmb() {
      const tglInput = document.getElementById('pemasukanTgl');
      if (tglInput && !tglInput.value) {
        tglInput.value = new Date().toISOString().split('T')[0];
      }
      openModal('modalAddPemasukanSpmb');
      safeCreateIcons();
    }

    function savePemasukanSpmb(e) {
      if (e && e.preventDefault) e.preventDefault();
      const tgl = document.getElementById('pemasukanTgl')?.value || new Date().toISOString().split('T')[0];
      const verif = document.getElementById('pemasukanVerif')?.value || 'Kas Tunai Bendahara';
      const kat = document.getElementById('pemasukanKat')?.value || 'Subsidi Kas Awal Yayasan / Sekolah (Petty Cash)';
      const desc = document.getElementById('pemasukanDesc')?.value?.trim();
      const nominal = parseFloat(document.getElementById('pemasukanNominal')?.value) || 0;

      if (!desc || nominal <= 0) {
        alert("Mohon masukkan uraian sumber dana dan nominal kas masuk yang valid.");
        return;
      }

      const newId = spmbPemasukanLainList.length > 0 ? Math.max(...spmbPemasukanLainList.map(p => p.id || 0)) + 1 : 1;
      spmbPemasukanLainList.unshift({
        id: newId,
        tgl,
        kat,
        desc,
        nominal,
        verif
      });

      saveSpmbPemasukanLain();
      closeModal('modalAddPemasukanSpmb');
      document.getElementById('formAddPemasukanSpmb')?.reset();
      renderManajemenDashboard();
      alert(`Pemasukan kas/petty cash sebesar ${formatRupiah(nominal)} untuk "${desc}" berhasil dicatat dan langsung menambah saldo kas bersih SPMB.`);
    }

    function deletePemasukanSpmb(id) {
      const item = spmbPemasukanLainList.find(p => p.id === id);
      if (!item) return;
      if (!confirm(`Hapus pemasukan "${item.desc}" sebesar ${formatRupiah(item.nominal)}?`)) return;
      spmbPemasukanLainList = spmbPemasukanLainList.filter(p => p.id !== id);
      saveSpmbPemasukanLain();
      renderManajemenDashboard();
    }

    function resetPemasukanToSample() {
      if (!confirm("Kembalikan daftar pemasukan lain ke data contoh awal (Drop Petty Cash Kas Awal & Sponsorship)?")) return;
      spmbPemasukanLainList = JSON.parse(JSON.stringify(defaultSpmbPemasukanLain));
      saveSpmbPemasukanLain();
      renderManajemenDashboard();
    }

    function renderPemasukanTable() {
      const tbody = document.getElementById('manPemasukanTableBody');
      const tfoot = document.getElementById('manPemasukanTableFoot');
      if (!tbody) return;

      tbody.innerHTML = '';
      const filter = document.getElementById('filterKategoriPemasukan')?.value || 'ALL';

      let filtered = spmbPemasukanLainList || [];
      if (filter !== 'ALL') {
        filtered = filtered.filter(p => (p.kat || '').toLowerCase().includes(filter.toLowerCase()));
      }

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="py-6 text-center text-slate-400 italic">
              Tidak ada data pemasukan kas / petty cash untuk kategori ini. Klik "+ Catat Pemasukan / Petty Cash" untuk menambahkan.
            </td>
          </tr>
        `;
        if (tfoot) tfoot.innerHTML = '';
        return;
      }

      let totalNominal = 0;
      filtered.forEach((p, idx) => {
        const nom = parseFloat(p.nominal) || 0;
        totalNominal += nom;

        let badgeClass = "bg-emerald-100 text-emerald-800 border border-emerald-200";
        if (/petty cash|subsidi|kas awal/i.test(p.kat)) badgeClass = "bg-teal-100 text-teal-800 border border-teal-200";
        else if (/talangan/i.test(p.kat)) badgeClass = "bg-amber-100 text-amber-800 border border-amber-200";
        else if (/sponsor/i.test(p.kat)) badgeClass = "bg-blue-100 text-blue-800 border border-blue-200";
        else if (/event|lomba/i.test(p.kat)) badgeClass = "bg-indigo-100 text-indigo-800 border border-indigo-200";
        else if (/donasi|sumbangan/i.test(p.kat)) badgeClass = "bg-purple-100 text-purple-800 border border-purple-200";

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2 px-3 font-mono text-slate-400 text-center">${idx + 1}</td>
          <td class="py-2 px-3 font-mono text-slate-700 whitespace-nowrap">${p.tgl || '-'}</td>
          <td class="py-2 px-3">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeClass}">${p.kat || '-'}</span>
          </td>
          <td class="py-2 px-3 font-bold text-slate-900">
            ${p.desc || '-'}
            ${p.noRo ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-amber-50 text-amber-800 border border-amber-300 ml-1.5"><i data-lucide="shirt" class="w-3 h-3"></i> ${p.noRo}</span>` : ''}
          </td>
          <td class="py-2 px-3 text-slate-600 text-xs">${p.verif || 'Kas Tunai Bendahara'}</td>
          <td class="py-2 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(nom)}</td>
          <td class="py-2 px-2 text-center">
            <button onclick="deletePemasukanSpmb(${p.id})" title="Hapus Pemasukan" class="text-rose-500 hover:text-rose-700 p-1 rounded-md transition hover:bg-rose-50">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      if (tfoot) {
        tfoot.innerHTML = `
          <tr class="border-t-2 border-slate-300">
            <td colspan="5" class="py-2.5 px-3 text-right font-bold text-slate-700 uppercase tracking-wide">
              Total Pemasukan Non-Siswa & Petty Cash (${filtered.length} Transaksi):
            </td>
            <td class="py-2.5 px-3 text-right font-mono-num font-black text-emerald-800 text-sm">
              ${formatRupiah(totalNominal)}
            </td>
            <td></td>
          </tr>
        `;
      }
      safeCreateIcons();
    }

    // -----------------------------------------------------------------------------
    // INTEGRASI KEUANGAN RO SERAGAM & BIAYA PENGELUARAN SPMB
    // -----------------------------------------------------------------------------
    function getRoPaidAmount(roId) {
      if (!roId) return 0;
      if (!Array.isArray(spmbPengeluaranList)) return 0;
      let total = 0;
      spmbPengeluaranList.forEach(p => {
        if (p.noRo === roId) {
          total += Number(p.nominal) || 0;
        }
      });
      return total;
    }

    function estimateItemHppFromMasterSeragam(kodeItem, peruntukan, ukuran) {
      const ms = (typeof masterSeragamData !== 'undefined' && masterSeragamData) ? masterSeragamData : defaultMasterSeragam;
      const k = String(kodeItem || '').trim().toUpperCase();
      const lp = (peruntukan === 'Putri') ? 'P' : 'L';
      const sz = String(ukuran || '').trim().toUpperCase();
      if (k === 'A9') return Number(ms.hppTS?.[sz] || ms.hppTS?.L || 147000);
      if (k === 'A4A') return Number(ms.hppProdi?.KUL?.[lp] || 165000);
      if (k === 'A4B') return Number(ms.hppProdi?.HTL?.[lp] || 120000);
      if (k === 'A4C') return Number(ms.hppProdi?.DKV?.[lp] || 130000);
      if (k === 'A6') return Number(ms.hppProdi?.HTL?.rompi || ms.hppProdi?.DKV?.rompi || 125000);
      const list = ms.hppDasarItems?.[lp] || [];
      const byKode = list.find(it => String(it.kode || '').trim().toUpperCase() === k);
      if (byKode) return Number(byKode.harga) || 0;
      if (k === 'A1') return lp === 'P' ? 125500 : 95000;
      if (k === 'A2') return lp === 'P' ? 138000 : 133000;
      if (k === 'A3' || k === 'A5') return lp === 'P' ? 147000 : 141500;
      if (k === 'A7') return 114000;
      if (k === 'A8') return 150000;
      if (k === 'B1' || k === 'B2') return 141500;
      if (k === 'B3') return 151500;
      if (k === 'B4') return 107500;
      if (k === 'C2' || k === 'C3' || k === 'C4' || k === 'C5') return 50000;
      return 0;
    }

    function getSeragamNotaTagihanList() {
      try {
        const key = (typeof SMKM_SHARED_CONFIG !== 'undefined' && SMKM_SHARED_CONFIG.storageKeys && SMKM_SHARED_CONFIG.storageKeys.seragamState)
          ? SMKM_SHARED_CONFIG.storageKeys.seragamState
          : 'smkm_seragam_state_v1';
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        const stokList = Array.isArray(parsed?.stokMasuk) ? parsed.stokMasuk : [];
        if (stokList.length === 0) return [];

        const grouped = {};
        stokList.forEach(sm => {
          const nota = String(sm.kodeNota || '').trim();
          if (!nota) return;
          if (!grouped[nota]) {
            grouped[nota] = {
              id: `NOTA-${nota}`,
              kodeNota: nota,
              tanggal: sm.tanggal || '-',
              totalPcs: 0,
              totalTagihan: 0,
              itemsMap: {},
              keterangans: new Set()
            };
          }
          const g = grouped[nota];
          const qty = Number(sm.jumlah) || 0;
          g.totalPcs += qty;
          const rowNetto = (sm.totalHarga !== undefined && Number(sm.totalHarga) > 0)
            ? Number(sm.totalHarga)
            : ((Number(sm.hargaSatuan) > 0 ? Number(sm.hargaSatuan) : estimateItemHppFromMasterSeragam(sm.kodeItem, sm.peruntukan, sm.ukuran)) * qty);
          g.totalTagihan += rowNetto;
          const itemLabel = sm.namaItem || sm.kodeItem || 'Seragam';
          g.itemsMap[itemLabel] = (g.itemsMap[itemLabel] || 0) + qty;
          if (sm.tanggal && sm.tanggal > g.tanggal) g.tanggal = sm.tanggal;
          if (sm.keterangan && String(sm.keterangan).trim()) g.keterangans.add(String(sm.keterangan).trim());
        });

        return Object.values(grouped).map(g => {
          const itemParts = Object.entries(g.itemsMap).map(([name, qty]) => `${name} (${qty})`);
          const summaryText = itemParts.length > 3
            ? `${itemParts.slice(0, 3).join(', ')} (+${itemParts.length - 3} item lainnya)`
            : itemParts.join(', ');
          return {
            id: g.id,
            kodeNota: g.kodeNota,
            tanggal: g.tanggal,
            totalPcs: g.totalPcs,
            totalTagihan: Math.round(g.totalTagihan),
            summaryText: summaryText || 'Stok Seragam',
            keterangan: Array.from(g.keterangans).join('; ')
          };
        }).sort((a, b) => String(a.kodeNota).localeCompare(String(b.kodeNota), 'id', { numeric: true, sensitivity: 'base' }));
      } catch (e) {
        return [];
      }
    }

    function populateRoDropdownInPengeluaran(selectedRoId) {
      const sel = document.getElementById('pengeluaranNoRo');
      if (!sel) return;
      sel.innerHTML = '<option value="">-- Bukan Pembayaran Khusus RO / Nota (Beban Umum) --</option>';

      const seragamNotas = getSeragamNotaTagihanList();
      if (seragamNotas.length > 0) {
        const grpNota = document.createElement('optgroup');
        grpNota.label = "--- TAGIHAN NOTA STOK MASUK (SISTEM SERAGAM) ---";
        seragamNotas.forEach(nota => {
          const paid = getRoPaidAmount(nota.id);
          const opt = document.createElement('option');
          opt.value = nota.id;
          const statusText = paid > 0 ? `[TERBAYAR: ${formatRupiah(paid)}]` : '[BELUM DIBAYAR]';
          opt.textContent = `Nota #${nota.kodeNota} | ${nota.summaryText} (${nota.totalPcs} Pcs) - Tgl ${nota.tanggal} ${statusText}`;
          if (selectedRoId && nota.id === selectedRoId) opt.selected = true;
          grpNota.appendChild(opt);
        });
        sel.appendChild(grpNota);
      }

      if (Array.isArray(requestOrderList) && requestOrderList.length > 0) {
        const seragamRos = requestOrderList.filter(ro => ro.kategori === 'Seragam');
        const otherRos = requestOrderList.filter(ro => ro.kategori !== 'Seragam');

        if (seragamRos.length > 0) {
          const grpSeragam = document.createElement('optgroup');
          grpSeragam.label = "--- [KHUSUS] REQUEST ORDER SERAGAM (KONVEKSI) ---";
          seragamRos.forEach(ro => {
            const total = Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
            const paid = getRoPaidAmount(ro.id);
            const sisa = Math.max(0, total - paid);
            const opt = document.createElement('option');
            opt.value = ro.id;
            const statusText = sisa === 0 ? '[LUNAS]' : (paid > 0 ? `[SISA: ${formatRupiah(sisa)}]` : `[HUTANG: ${formatRupiah(total)}]`);
            opt.textContent = `${ro.id} | ${ro.item} - ${ro.nama} ${statusText}`;
            if (selectedRoId && ro.id === selectedRoId) opt.selected = true;
            grpSeragam.appendChild(opt);
          });
          sel.appendChild(grpSeragam);
        }

        if (otherRos.length > 0) {
          const grpOther = document.createElement('optgroup');
          grpOther.label = "--- REQUEST ORDER BUKU & ATRIBUT ---";
          otherRos.forEach(ro => {
            const total = Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
            const paid = getRoPaidAmount(ro.id);
            const sisa = Math.max(0, total - paid);
            const opt = document.createElement('option');
            opt.value = ro.id;
            const statusText = sisa === 0 ? '[LUNAS]' : (paid > 0 ? `[SISA: ${formatRupiah(sisa)}]` : `[HUTANG: ${formatRupiah(total)}]`);
            opt.textContent = `${ro.id} | ${ro.item} - ${ro.nama} ${statusText}`;
            if (selectedRoId && ro.id === selectedRoId) opt.selected = true;
            grpOther.appendChild(opt);
          });
          sel.appendChild(grpOther);
        }
      }

      if (selectedRoId) {
        sel.value = selectedRoId;
      }
    }

    function onToggleAmbilLabaSeragam(checked) {
      const inpDesc = document.getElementById('pengeluaranDesc');
      if (!inpDesc) return;
      const tag = '(Ambil dari Laba Seragam)';
      const cur = inpDesc.value.trim();
      if (checked) {
        if (!/ambil dari laba seragam/i.test(cur)) {
          inpDesc.value = cur ? `${cur} ${tag}` : tag;
        }
      } else {
        inpDesc.value = cur.replace(/\s*\(?Ambil dari Laba Seragam\)?/gi, '').trim();
      }
    }

    function onPengeluaranKatChange(kat) {
      const container = document.getElementById('containerRoLink');
      if (container) {
        const curVal = document.getElementById('pengeluaranNoRo')?.value || '';
        populateRoDropdownInPengeluaran(curVal);
      }
      if (kat === 'Pengeluaran Sekolah (Ambil dari Laba Seragam)') {
        const chk = document.getElementById('pengeluaranAmbilLabaSeragam');
        if (chk && !chk.checked) {
          chk.checked = true;
          onToggleAmbilLabaSeragam(true);
        }
      }
    }

    function onSelectRoInPengeluaran(roId) {
      const infoBox = document.getElementById('roBillingInfo');
      if (!infoBox) return;

      if (!roId) {
        infoBox.classList.add('hidden');
        return;
      }

      // Cek apakah pilihan berasal dari Nota Stok Masuk Sistem Seragam
      if (String(roId).startsWith('NOTA-')) {
        const nota = getSeragamNotaTagihanList().find(n => n.id === roId);
        if (!nota) {
          infoBox.classList.add('hidden');
          return;
        }
        infoBox.classList.remove('hidden');
        const total = Number(nota.totalTagihan) || 0;
        const paid = getRoPaidAmount(nota.id);
        const sisa = Math.max(0, total - paid);

        const elVendor = document.getElementById('roInfoVendor');
        if (elVendor) elVendor.textContent = `Vendor Seragam (Nota #${nota.kodeNota})`;
        const elItem = document.getElementById('roInfoItem');
        if (elItem) elItem.textContent = nota.summaryText;
        const elPeruntukan = document.getElementById('roInfoPeruntukan');
        if (elPeruntukan) elPeruntukan.textContent = `Total ${nota.totalPcs} Pcs • Tgl ${nota.tanggal}`;
        const elReq = document.getElementById('roInfoRequest');
        if (elReq) elReq.textContent = total > 0 ? formatRupiah(total) : `${nota.totalPcs} Pcs`;
        const elPaid = document.getElementById('roInfoTerbayar');
        if (elPaid) elPaid.textContent = formatRupiah(paid);
        const elSisa = document.getElementById('roInfoSisa');
        if (elSisa) elSisa.textContent = total > 0 ? formatRupiah(sisa) : (paid > 0 ? 'Sudah Dicatat' : 'Input Tagihan');

        const elBadge = document.getElementById('roInfoBadgeStatus');
        if (elBadge) {
          if (total > 0 && sisa === 0) {
            elBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300";
            elBadge.textContent = "Lunas (0 Hutang)";
          } else if (paid > 0) {
            elBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300";
            elBadge.textContent = total > 0 ? `DP / Cicilan (Sisa ${formatRupiah(sisa)})` : `Terbayar ${formatRupiah(paid)}`;
          } else {
            elBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300";
            elBadge.textContent = total > 0 ? `Tagihan ${formatRupiah(total)}` : `Nota Stok #${nota.kodeNota}`;
          }
        }

        const selKat = document.getElementById('pengeluaranKat');
        if (selKat) selKat.value = 'Pembayaran Vendor Seragam';

        const inpDesc = document.getElementById('pengeluaranDesc');
        if (inpDesc) {
          inpDesc.value = `Pembayaran Tagihan Vendor Nota #${nota.kodeNota}: ${nota.summaryText} (${nota.totalPcs} Pcs)`;
        }

        const inpNom = document.getElementById('pengeluaranNominal');
        if (inpNom && total > 0 && !document.getElementById('pengeluaranEditId')?.value) {
          inpNom.value = sisa > 0 ? sisa : total;
        }
        return;
      }

      const ro = (requestOrderList || []).find(r => r.id === roId);
      if (!ro) {
        infoBox.classList.add('hidden');
        return;
      }

      infoBox.classList.remove('hidden');

      const total = Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
      const paid = getRoPaidAmount(ro.id);
      const sisa = Math.max(0, total - paid);

      const elVendor = document.getElementById('roInfoVendor');
      if (elVendor) elVendor.textContent = ro.vendor || 'CV. Konveksi Bintang Dewata';

      const elItem = document.getElementById('roInfoItem');
      if (elItem) elItem.textContent = ro.item || '-';

      const elPeruntukan = document.getElementById('roInfoPeruntukan');
      if (elPeruntukan) elPeruntukan.textContent = `${ro.nama || '-'} (${ro.prodi || 'Umum'})`;

      const elReq = document.getElementById('roInfoRequest');
      if (elReq) elReq.textContent = formatRupiah(total);

      const elPaid = document.getElementById('roInfoTerbayar');
      if (elPaid) elPaid.textContent = formatRupiah(paid);

      const elSisa = document.getElementById('roInfoSisa');
      if (elSisa) elSisa.textContent = formatRupiah(sisa);

      const elBadge = document.getElementById('roInfoBadgeStatus');
      if (elBadge) {
        if (sisa === 0 && total > 0) {
          elBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300";
          elBadge.textContent = "Lunas (0 Hutang)";
        } else if (paid > 0) {
          elBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300";
          elBadge.textContent = `DP / Cicilan (Sisa ${formatRupiah(sisa)})`;
        } else {
          elBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300";
          elBadge.textContent = "Terhutang 100%";
        }
      }

      const selKat = document.getElementById('pengeluaranKat');
      if (selKat && ro.kategori === 'Seragam') {
        selKat.value = 'Pembayaran Vendor Seragam';
      }

      const inpDesc = document.getElementById('pengeluaranDesc');
      if (inpDesc) {
        const prefix = sisa === 0 ? 'Pelunasan Tagihan' : (paid > 0 ? 'Cicilan Pembayaran' : 'Pembayaran Tagihan');
        inpDesc.value = `${prefix} ${ro.id}: ${ro.item} (${ro.vendor || 'Konveksi'}) - ${ro.nama}`;
      }

      const inpNom = document.getElementById('pengeluaranNominal');
      if (inpNom) {
        inpNom.value = sisa > 0 ? sisa : total;
        inpNom.dataset.autoFilled = 'true';
      }
    }

    function setPengeluaranNominalQuick(type) {
      const roId = document.getElementById('pengeluaranNoRo')?.value;
      if (!roId) return;
      const ro = (requestOrderList || []).find(r => r.id === roId);
      if (!ro) return;

      const total = Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
      const paid = getRoPaidAmount(ro.id);
      const sisa = Math.max(0, total - paid);

      const inpNom = document.getElementById('pengeluaranNominal');
      const inpDesc = document.getElementById('pengeluaranDesc');
      if (!inpNom) return;

      if (type === 'sisa') {
        inpNom.value = sisa > 0 ? sisa : total;
        if (inpDesc) inpDesc.value = `Pelunasan Sisa Hutang ${ro.id}: ${ro.item} (${ro.vendor || 'Konveksi'}) - ${ro.nama}`;
      } else if (type === 'dp50') {
        const dpVal = Math.round(total * 0.5);
        inpNom.value = dpVal;
        if (inpDesc) inpDesc.value = `DP 50% Pembayaran ${ro.id}: ${ro.item} (${ro.vendor || 'Konveksi'}) - ${ro.nama}`;
      }
      inpNom.dataset.autoFilled = 'true';
    }

    function openModalBayarRo(roId) {
      openModalAddPengeluaranSpmb();
      const selKat = document.getElementById('pengeluaranKat');
      if (selKat) selKat.value = 'Pembayaran Vendor Seragam';
      populateRoDropdownInPengeluaran(roId);
      const selRo = document.getElementById('pengeluaranNoRo');
      if (selRo) selRo.value = roId;
      onSelectRoInPengeluaran(roId);
    }

    function setSelectValueSafe(sel, val) {
      if (!sel || val === undefined || val === null) return;
      const strVal = String(val).trim();
      const opts = Array.from(sel.options);
      let match = opts.find(o => o.value === strVal || o.text === strVal);
      if (!match && strVal) {
        match = opts.find(o => o.value.toLowerCase().includes(strVal.toLowerCase()) || strVal.toLowerCase().includes(o.value.toLowerCase()));
      }
      if (match) {
        sel.value = match.value;
      } else if (strVal) {
        const opt = document.createElement('option');
        opt.value = strVal;
        opt.textContent = strVal;
        sel.appendChild(opt);
        sel.value = strVal;
      }
    }

    function openModalAddPengeluaranSpmb() {
      const form = document.getElementById('formAddPengeluaranSpmb');
      if (form) form.reset();
      const editIdEl = document.getElementById('pengeluaranEditId');
      if (editIdEl) editIdEl.value = '';
      const titleEl = document.getElementById('modalPengeluaranTitle');
      if (titleEl) titleEl.textContent = 'Catat Pengeluaran Kas SPMB';
      const btnTextEl = document.getElementById('btnSubmitPengeluaranText');
      if (btnTextEl) btnTextEl.textContent = 'Simpan Pengeluaran';

      const tglInput = document.getElementById('pengeluaranTgl');
      if (tglInput) {
        tglInput.value = new Date().toISOString().split('T')[0];
      }
      const selKat = document.getElementById('pengeluaranKat');
      if (selKat) onPengeluaranKatChange(selKat.value);
      populateRoDropdownInPengeluaran('');
      const infoBox = document.getElementById('roBillingInfo');
      if (infoBox) infoBox.classList.add('hidden');

      openModal('modalAddPengeluaranSpmb');
      safeCreateIcons();
    }

    function openModalEditPengeluaranSpmb(id) {
      const item = (spmbPengeluaranList || []).find(p => String(p.id) === String(id));
      if (!item) return;

      const form = document.getElementById('formAddPengeluaranSpmb');
      if (form) form.reset();

      const editIdEl = document.getElementById('pengeluaranEditId');
      if (editIdEl) editIdEl.value = item.id;

      const titleEl = document.getElementById('modalPengeluaranTitle');
      if (titleEl) titleEl.textContent = 'Edit Pengeluaran Kas SPMB';
      const btnTextEl = document.getElementById('btnSubmitPengeluaranText');
      if (btnTextEl) btnTextEl.textContent = 'Simpan Perubahan';

      const tglInput = document.getElementById('pengeluaranTgl');
      if (tglInput) tglInput.value = item.tgl || new Date().toISOString().split('T')[0];

      const selVerif = document.getElementById('pengeluaranVerif');
      setSelectValueSafe(selVerif, item.verif || 'Kas Tunai Bendahara');

      const selKat = document.getElementById('pengeluaranKat');
      setSelectValueSafe(selKat, item.kat || 'Biaya Operasional Tak Terduga');
      if (selKat) onPengeluaranKatChange(selKat.value);

      populateRoDropdownInPengeluaran(item.noRo || '');
      const selRo = document.getElementById('pengeluaranNoRo');
      if (selRo) {
        selRo.value = item.noRo || '';
        if (item.noRo) {
          onSelectRoInPengeluaran(item.noRo);
        } else {
          const infoBox = document.getElementById('roBillingInfo');
          if (infoBox) infoBox.classList.add('hidden');
        }
      }

      // Pastikan uraian & nominal asli tidak tertimpa auto-fill RO
      const inpDesc = document.getElementById('pengeluaranDesc');
      if (inpDesc) inpDesc.value = item.desc || '';
      const chkAmbil = document.getElementById('pengeluaranAmbilLabaSeragam');
      if (chkAmbil) chkAmbil.checked = !!(item.ambilDariLabaSeragam || /ambil dari laba seragam/i.test((item.kat || '') + ' ' + (item.desc || '')));
      const inpNom = document.getElementById('pengeluaranNominal');
      if (inpNom) {
        inpNom.value = parseFloat(item.nominal) || 0;
        inpNom.dataset.autoFilled = 'false';
      }

      openModal('modalAddPengeluaranSpmb');
      safeCreateIcons();
      if (inpNom) {
        setTimeout(() => { inpNom.focus(); inpNom.select(); }, 80);
      }
    }

    function savePengeluaranSpmb(e) {
      if (e && e.preventDefault) e.preventDefault();
      const editId = document.getElementById('pengeluaranEditId')?.value?.trim() || '';
      const tgl = document.getElementById('pengeluaranTgl')?.value || new Date().toISOString().split('T')[0];
      const verif = document.getElementById('pengeluaranVerif')?.value || 'Kas Tunai';
      const kat = document.getElementById('pengeluaranKat')?.value || 'Biaya Operasional Tak Terduga';
      let desc = document.getElementById('pengeluaranDesc')?.value?.trim() || '';
      const nominal = parseFloat(document.getElementById('pengeluaranNominal')?.value) || 0;
      const noRo = document.getElementById('pengeluaranNoRo')?.value || '';
      const ambilDariLabaSeragam = !!(document.getElementById('pengeluaranAmbilLabaSeragam')?.checked || kat === 'Pengeluaran Sekolah (Ambil dari Laba Seragam)' || /ambil dari laba seragam/i.test(desc));
      if (ambilDariLabaSeragam && desc && !/ambil dari laba seragam/i.test(desc)) {
        desc = `${desc} (Ambil dari Laba Seragam)`;
      }

      if (!desc || nominal <= 0) {
        alert("Mohon masukkan keterangan dan nominal pengeluaran yang valid.");
        return;
      }

      let isEdit = false;
      if (editId) {
        const idx = spmbPengeluaranList.findIndex(p => String(p.id) === String(editId));
        if (idx !== -1) {
          spmbPengeluaranList[idx] = {
            ...spmbPengeluaranList[idx],
            tgl,
            kat,
            desc,
            nominal,
            verif,
            noRo,
            ambilDariLabaSeragam
          };
          isEdit = true;
        }
      }

      if (!isEdit) {
        const newId = spmbPengeluaranList.length > 0 ? Math.max(...spmbPengeluaranList.map(p => p.id || 0)) + 1 : 1;
        spmbPengeluaranList.unshift({
          id: newId,
          tgl,
          kat,
          desc,
          nominal,
          verif,
          noRo,
          ambilDariLabaSeragam
        });
      }

      saveSpmbPengeluaran();

      let roAlertInfo = '';
      if (noRo) {
        const ro = (requestOrderList || []).find(r => r.id === noRo);
        if (ro) {
          const total = Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
          const paid = getRoPaidAmount(ro.id);
          const sisa = Math.max(0, total - paid);
          if (sisa === 0 && (ro.status === 'Draft' || ro.status === 'Dipesan ke Vendor')) {
            ro.status = 'Proses Produksi';
            saveRequestOrderList();
          }
          roAlertInfo = `\n\nPenanganan Khusus Seragam (${noRo}):\n- 1. Total Tagihan Request: ${formatRupiah(total)}\n- 2. Total Terbayar Kasir: ${formatRupiah(paid)}\n- 3. Sisa Terhutang Vendor: ${formatRupiah(sisa)}\n- Status Pelunasan: ${sisa === 0 ? 'LUNAS (0 Hutang)' : 'TERHUTANG SEBAGIAN (CICIL/DP)'}`;
        }
      }

      closeModal('modalAddPengeluaranSpmb');
      const editIdEl = document.getElementById('pengeluaranEditId');
      if (editIdEl) editIdEl.value = '';
      document.getElementById('formAddPengeluaranSpmb')?.reset();
      renderManajemenDashboard();
      renderRequestOrderTable();
      if (typeof calculateSeragamSummary === 'function') calculateSeragamSummary();
      alert(isEdit
        ? `Perubahan pengeluaran "${desc}" sebesar ${formatRupiah(nominal)} berhasil disimpan dan Saldo Kas Bersih SPMB otomatis diperbarui.${roAlertInfo}`
        : `Pengeluaran sebesar ${formatRupiah(nominal)} untuk "${desc}" berhasil disimpan dan langsung mengurangi Saldo Kas Bersih SPMB.${roAlertInfo}`);
    }

    function deletePengeluaranSpmb(id) {
      const item = spmbPengeluaranList.find(p => p.id === id);
      if (!item) return;
      if (!confirm(`Hapus pengeluaran "${item.desc}" sebesar ${formatRupiah(item.nominal)}?`)) return;
      spmbPengeluaranList = spmbPengeluaranList.filter(p => p.id !== id);
      saveSpmbPengeluaran();
      renderManajemenDashboard();
      renderRequestOrderTable();
      if (typeof calculateSeragamSummary === 'function') calculateSeragamSummary();
    }

    function resetPengeluaranToSample() {
      if (!confirm("Kembalikan daftar pengeluaran ke data contoh awal (6 transaksi referensi SKeMSA)?")) return;
      spmbPengeluaranList = JSON.parse(JSON.stringify(defaultSpmbPengeluaran));
      saveSpmbPengeluaran();
      renderManajemenDashboard();
    }

    function renderPengeluaranTable() {
      const tbody = document.getElementById('manPengeluaranTableBody');
      const tfoot = document.getElementById('manPengeluaranTableFoot');
      if (!tbody) return;

      tbody.innerHTML = '';
      const filter = document.getElementById('filterKategoriPengeluaran')?.value || 'ALL';

      let filtered = spmbPengeluaranList || [];
      if (filter !== 'ALL') {
        filtered = filtered.filter(p => (p.kat || '').toLowerCase().includes(filter.toLowerCase()));
      }

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="py-6 text-center text-slate-400 italic">
              Tidak ada data pengeluaran kas SPMB untuk kategori ini. Klik "+ Catat Biaya SPMB" untuk menambahkan.
            </td>
          </tr>
        `;
        if (tfoot) tfoot.innerHTML = '';
        return;
      }

      let totalNominal = 0;
      filtered.forEach((p, idx) => {
        const nom = parseFloat(p.nominal) || 0;
        totalNominal += nom;

        let badgeClass = "bg-slate-100 text-slate-700";
        if (/cetak|media|brosur/i.test(p.kat)) badgeClass = "bg-purple-100 text-purple-800 border border-purple-200";
        else if (/persiapan|rapat|konsumsi/i.test(p.kat)) badgeClass = "bg-rose-100 text-rose-800 border border-rose-200";
        else if (/safari|sosialisasi/i.test(p.kat)) badgeClass = "bg-sky-100 text-sky-800 border border-sky-200";
        else if (/iklan|digital|medsos/i.test(p.kat)) badgeClass = "bg-blue-100 text-blue-800 border border-blue-200";
        else if (/server|online/i.test(p.kat)) badgeClass = "bg-indigo-100 text-indigo-800 border border-indigo-200";
        else if (/vendor|seragam/i.test(p.kat)) badgeClass = "bg-amber-100 text-amber-800 border border-amber-200";
        else if (/atk|kertas/i.test(p.kat)) badgeClass = "bg-emerald-100 text-emerald-800 border border-emerald-200";

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2 px-3 font-mono text-slate-400 text-center">${idx + 1}</td>
          <td class="py-2 px-3 font-mono text-slate-700 whitespace-nowrap">${p.tgl || '-'}</td>
          <td class="py-2 px-3">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeClass}">${p.kat || '-'}</span>
          </td>
          <td class="py-2 px-3 font-bold text-slate-900">
            ${p.desc || '-'}
            ${p.noRo ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-black bg-amber-50 text-amber-800 border border-amber-300 ml-1.5"><i data-lucide="shirt" class="w-3 h-3"></i> ${p.noRo}</span>` : ''}
          </td>
          <td class="py-2 px-3 text-slate-600 text-xs">${p.verif || 'Kas Tunai'}</td>
          <td class="py-2 px-3 text-right font-mono-num font-bold text-rose-700">${formatRupiah(nom)}</td>
          <td class="py-2 px-2 text-center whitespace-nowrap">
            <div class="inline-flex items-center justify-center gap-1">
              <button onclick="openModalEditPengeluaranSpmb(${p.id})" title="Edit Nominal / Data Pengeluaran" class="text-blue-600 hover:text-blue-800 p-1 rounded-md transition hover:bg-blue-50">
                <i data-lucide="pencil" class="w-4 h-4"></i>
              </button>
              <button onclick="deletePengeluaranSpmb(${p.id})" title="Hapus Pengeluaran" class="text-rose-500 hover:text-rose-700 p-1 rounded-md transition hover:bg-rose-50">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      if (tfoot) {
        tfoot.innerHTML = `
          <tr class="border-t-2 border-slate-300">
            <td colspan="5" class="py-2.5 px-3 text-right font-bold text-slate-700 uppercase tracking-wide">
              Total Pengeluaran Kas Operasional (${filtered.length} Transaksi):
            </td>
            <td class="py-2.5 px-3 text-right font-mono-num font-black text-rose-800 text-sm">
              ${formatRupiah(totalNominal)}
            </td>
            <td></td>
          </tr>
        `;
      }
      safeCreateIcons();
    }

    function printKasBersihReport() {
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      let totalBayarSiswa = 0;
      (spmbStudents || []).forEach(s => {
        totalBayarSiswa += ((parseFloat(s.pemb1) || 0) + (parseFloat(s.pemb2) || 0) + (parseFloat(s.pemb3) || 0));
      });

      const totalPemasukanLain = (spmbPemasukanLainList || []).reduce((acc, it) => acc + (parseFloat(it.nominal) || 0), 0);
      const totalKasMasukAll = totalBayarSiswa + totalPemasukanLain;

      const totalHppSeragam = (typeof seragamDatabase !== 'undefined' && Array.isArray(seragamDatabase)) 
        ? seragamDatabase.reduce((acc, s) => acc + (parseFloat(s.totalHpp) || 0), 0) 
        : 0;

      const totalPengeluaranOps = (spmbPengeluaranList || []).reduce((acc, it) => acc + (parseFloat(it.nominal) || 0), 0);
      const totalBiayaSpmb = totalHppSeragam + totalPengeluaranOps;
      const saldoKasBersih = totalKasMasukAll - totalBiayaSpmb;
      const netMargin = totalKasMasukAll > 0 ? ((saldoKasBersih / totalKasMasukAll) * 100).toFixed(1) : 0;
      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      let rowsPengHtml = '';
      (spmbPengeluaranList || []).forEach((p, idx) => {
        rowsPengHtml += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
            <td style="padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="padding: 6px; font-family: monospace;">${p.tgl || '-'}</td>
            <td style="padding: 6px;"><strong>${p.kat || '-'}</strong></td>
            <td style="padding: 6px;">${p.desc || '-'}</td>
            <td style="padding: 6px;">${p.verif || 'Kas Tunai'}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #be123c;">${formatRupiah(p.nominal || 0)}</td>
          </tr>
        `;
      });

      let rowsPemHtml = '';
      (spmbPemasukanLainList || []).forEach((p, idx) => {
        rowsPemHtml += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
            <td style="padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="padding: 6px; font-family: monospace;">${p.tgl || '-'}</td>
            <td style="padding: 6px;"><strong>${p.kat || '-'}</strong></td>
            <td style="padding: 6px;">${p.desc || '-'}</td>
            <td style="padding: 6px;">${p.verif || 'Kas Tunai'}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #047857;">${formatRupiah(p.nominal || 0)}</td>
          </tr>
        `;
      });

      printableArea.innerHTML = `
        <div style="font-family: Arial, sans-serif; padding: 24px; color: #1e293b; max-width: 900px; margin: 0 auto;">
${buildOfficialDocumentKopHtml()}

          <div style="text-align: center; margin-bottom: 18px;">
            <h3 style="margin: 0; font-size: 15px; font-weight: 800; text-transform: uppercase; color: #1e293b; text-decoration: underline;">
              BUKU KAS UMUM & SALDO BERSIH SPMB 2026/2027
            </h3>
            <p style="margin: 4px 0 0 0; font-size: 11px; color: #64748b;">Tanggal Cetak: ${todayStr}</p>
          </div>

          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px;">
            <div style="border: 1px solid #10b981; background: #ecfdf5; border-radius: 8px; padding: 12px; text-align: center;">
              <span style="font-size: 11px; font-weight: bold; color: #047857; display: block;">TOTAL KAS MASUK (+)</span>
              <div style="font-size: 16px; font-weight: 900; color: #065f46; margin: 4px 0;">${formatRupiah(totalKasMasukAll)}</div>
              <span style="font-size: 10px; color: #047857;">Siswa: ${formatRupiah(totalBayarSiswa)} | Petty Cash: ${formatRupiah(totalPemasukanLain)}</span>
            </div>
            <div style="border: 1px solid #f43f5e; background: #fff1f2; border-radius: 8px; padding: 12px; text-align: center;">
              <span style="font-size: 11px; font-weight: bold; color: #be123c; display: block;">TOTAL BEBAN SPMB (-)</span>
              <div style="font-size: 16px; font-weight: 900; color: #9f1239; margin: 4px 0;">${formatRupiah(totalBiayaSpmb)}</div>
              <span style="font-size: 10px; color: #be123c;">Seragam: ${formatRupiah(totalHppSeragam)} | Ops: ${formatRupiah(totalPengeluaranOps)}</span>
            </div>
            <div style="border: 1px solid #3b82f6; background: #eff6ff; border-radius: 8px; padding: 12px; text-align: center;">
              <span style="font-size: 11px; font-weight: bold; color: #1d4ed8; display: block;">SALDO KAS BERSIH (=)</span>
              <div style="font-size: 16px; font-weight: 900; color: #1e40af; margin: 4px 0;">${formatRupiah(saldoKasBersih)}</div>
              <span style="font-size: 10px; color: #1d4ed8;">Margin Kas Bersih: ${netMargin}%</span>
            </div>
          </div>

          <h4 style="margin: 0 0 8px 0; font-size: 12px; font-weight: 800; text-transform: uppercase;">1. Rincian Pemasukan Kas Non-Siswa & Petty Cash:</h4>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
              <tr style="background: #f1f5f9; border-top: 1px solid #cbd5e1; border-bottom: 2px solid #94a3b8; font-size: 10px; text-transform: uppercase; font-weight: bold;">
                <th style="padding: 8px; text-align: center; width: 30px;">No</th>
                <th style="padding: 8px; text-align: left; width: 85px;">Tanggal</th>
                <th style="padding: 8px; text-align: left; width: 180px;">Kategori Pos</th>
                <th style="padding: 8px; text-align: left;">Uraian Sumber Dana</th>
                <th style="padding: 8px; text-align: left; width: 90px;">Metode</th>
                <th style="padding: 8px; text-align: right; width: 110px;">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsPemHtml || '<tr><td colspan="6" style="text-align: center; padding: 8px; color: #94a3b8;">Belum ada pos pemasukan lain.</td></tr>'}
            </tbody>
            <tfoot>
              <tr style="background: #f8fafc; border-top: 2px solid #0f172a; font-weight: bold; font-size: 11px;">
                <td colspan="5" style="padding: 8px; text-align: right;">TOTAL PEMASUKAN LAIN / PETTY CASH:</td>
                <td style="padding: 8px; text-align: right; font-family: monospace; color: #047857;">${formatRupiah(totalPemasukanLain)}</td>
              </tr>
            </tfoot>
          </table>

          <h4 style="margin: 0 0 8px 0; font-size: 12px; font-weight: 800; text-transform: uppercase;">2. Rincian Beban Pengeluaran Operasional SPMB:</h4>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <thead>
              <tr style="background: #f1f5f9; border-top: 1px solid #cbd5e1; border-bottom: 2px solid #94a3b8; font-size: 10px; text-transform: uppercase; font-weight: bold;">
                <th style="padding: 8px; text-align: center; width: 30px;">No</th>
                <th style="padding: 8px; text-align: left; width: 85px;">Tanggal</th>
                <th style="padding: 8px; text-align: left; width: 180px;">Kategori Beban</th>
                <th style="padding: 8px; text-align: left;">Uraian / Keterangan</th>
                <th style="padding: 8px; text-align: left; width: 90px;">Metode</th>
                <th style="padding: 8px; text-align: right; width: 110px;">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsPengHtml || '<tr><td colspan="6" style="text-align: center; padding: 8px; color: #94a3b8;">Belum ada pengeluaran operasional.</td></tr>'}
            </tbody>
            <tfoot>
              <tr style="background: #f8fafc; border-top: 2px solid #0f172a; font-weight: bold; font-size: 11px;">
                <td colspan="5" style="padding: 8px; text-align: right;">TOTAL PENGELUARAN OPERASIONAL:</td>
                <td style="padding: 8px; text-align: right; font-family: monospace; color: #be123c;">${formatRupiah(totalPengeluaranOps)}</td>
              </tr>
              <tr style="background: #f8fafc; font-weight: bold; font-size: 11px;">
                <td colspan="5" style="padding: 8px; text-align: right;">ESTIMASI BEBAN PENGADAAN SERAGAM (HPP):</td>
                <td style="padding: 8px; text-align: right; font-family: monospace; color: #d97706;">${formatRupiah(totalHppSeragam)}</td>
              </tr>
              <tr style="background: #e2e8f0; font-weight: 900; font-size: 12px;">
                <td colspan="5" style="padding: 8px; text-align: right;">SISA SALDO KAS BERSIH SPMB:</td>
                <td style="padding: 8px; text-align: right; font-family: monospace; color: #1e40af;">${formatRupiah(saldoKasBersih)}</td>
              </tr>
            </tfoot>
          </table>

          <div style="display: flex; justify-content: space-between; margin-top: 32px; font-size: 12px; page-break-inside: avoid;">
            <div style="text-align: center; width: 220px;">
              <p style="margin: 0 0 55px 0;">Mengetahui,<br><strong>Kepala ${kuitansiConfig.sekolah || 'SMK Muhammadiyah Denpasar'}</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.kepalaSekolah || 'DM. Edy Suprayitno, S.Pd.,Gr'}</p>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKepalaSekolah || '1.197.982'}</p>
            </div>
            <div style="text-align: center; width: 220px;">
              <p style="margin: 0 0 55px 0;">${kuitansiConfig.kota || 'Denpasar'}, ${todayStr}<br><strong>Bendahara SPMB 2026/2027</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbm || '1.624.125'}</p>
            </div>
          </div>
        </div>
      `;

      printableArea.classList.remove('hidden');
      window.print();
      setTimeout(() => {
        printableArea.classList.add('hidden');
      }, 800);
    }

    // ==========================================
    // MODUL NERACA KEUANGAN PROFESIONAL & ARUS KAS BULANAN
    // ==========================================
    let currentNeracaMonth = 'all';
    let currentNeracaTab = 'staffel';

    const SPMB_FINANCIAL_MONTHS = [
      '2026-10', '2026-11', '2026-12',
      '2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06', '2027-07'
    ];

    const SPMB_MONTH_NAMES = {
      '2026-09': 'September 2026',
      '2026-10': 'Oktober 2026',
      '2026-11': 'November 2026',
      '2026-12': 'Desember 2026',
      '2027-01': 'Januari 2027',
      '2027-02': 'Februari 2027',
      '2027-03': 'Maret 2027',
      '2027-04': 'April 2027',
      '2027-05': 'Mei 2027',
      '2027-06': 'Juni 2027',
      '2027-07': 'Juli 2027'
    };

    function getFinancialMonthKey(dateStr) {
      if (!dateStr) return '2026-10';
      const str = String(dateStr).trim();
      const isoMatch = str.match(/^(\d{4})-(\d{1,2})/);
      if (isoMatch) {
        return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}`;
      }
      const dmyMatch = str.match(/^\d{1,2}[\/\-](\d{1,2})[\/\-](\d{4})/);
      if (dmyMatch) {
        return `${dmyMatch[2]}-${dmyMatch[1].padStart(2, '0')}`;
      }
      const dmMatch = str.match(/^\d{1,2}[\/\-](\d{1,2})/);
      if (dmMatch) {
        const moNum = parseInt(dmMatch[1], 10);
        const mo = String(moNum).padStart(2, '0');
        const yr = (moNum >= 9) ? '2026' : '2027';
        return `${yr}-${mo}`;
      }
      return '2026-10';
    }

    function getMonthDisplayName(monthKey) {
      if (!monthKey || monthKey === 'all') return 'Semua Periode (Akumulasi SPMB 2026/2027)';
      if (SPMB_MONTH_NAMES[monthKey]) return SPMB_MONTH_NAMES[monthKey];
      return monthKey;
    }

    function getStudentPaymentTransactions() {
      const transactions = [];
      const studentPaidMap = {};

      if (typeof kuitansiList !== 'undefined' && Array.isArray(kuitansiList) && kuitansiList.length > 0) {
        kuitansiList.forEach((k, idx) => {
          const bayar = parseFloat(k.bayar) || 0;
          if (bayar > 0) {
            const sName = (k.nama || '').trim();
            studentPaidMap[sName.toLowerCase()] = (studentPaidMap[sName.toLowerCase()] || 0) + bayar;

            let itemBreakdown = '';
            if (k.items && typeof k.items === 'object') {
              const parts = [];
              Object.keys(k.items).forEach(pos => {
                const val = parseFloat(k.items[pos]) || 0;
                if (val > 0) parts.push(`${pos} (${formatRupiah(val)})`);
              });
              itemBreakdown = parts.join(', ');
            }
            if (!itemBreakdown) itemBreakdown = 'Pembayaran Kasir Bendahara SPMB';

            transactions.push({
              source: 'kuitansi',
              noBukti: k.noKuitansi || `K-${String(idx + 1).padStart(3, '0')}`,
              tgl: k.tgl || '2026-10-20',
              monthKey: getFinancialMonthKey(k.tgl),
              nama: sName,
              prodi: k.prodi || '-',
              uraian: itemBreakdown,
              metode: k.metode || 'Kas Tunai',
              nominal: bayar
            });
          }
        });
      }

      if (typeof spmbStudents !== 'undefined' && Array.isArray(spmbStudents)) {
        spmbStudents.forEach((s, sIdx) => {
          const sName = (s.nama || '').trim();
          const sTotalBayar = (parseFloat(s.pemb1) || 0) + (parseFloat(s.pemb2) || 0) + (parseFloat(s.pemb3) || 0);
          const alreadyInKuitansi = studentPaidMap[sName.toLowerCase()] || 0;
          const selisih = sTotalBayar - alreadyInKuitansi;

          if (selisih > 0) {
            const mKey = getFinancialMonthKey(s.tglDaftar);
            const tglStr = s.tglDaftar ? (s.tglDaftar.includes('/') && s.tglDaftar.length <= 5 ? `${s.tglDaftar}/${mKey.slice(0, 4)}` : s.tglDaftar) : '2026-10-20';
            transactions.push({
              source: 'siswa_direct',
              noBukti: `REG-${String(s.no || sIdx + 1).padStart(3, '0')}`,
              tgl: tglStr,
              monthKey: mKey,
              nama: sName,
              prodi: s.prodi || '-',
              uraian: 'Pembayaran Registrasi Siswa Baru',
              metode: 'Kas Tunai / Bank',
              nominal: selisih
            });
          }
        });
      }

      return transactions;
    }

    function getPemasukanLainTransactions() {
      const transactions = [];
      if (typeof spmbPemasukanLainList !== 'undefined' && Array.isArray(spmbPemasukanLainList)) {
        spmbPemasukanLainList.forEach((p, idx) => {
          const nom = parseFloat(p.nominal) || 0;
          if (nom > 0) {
            transactions.push({
              id: p.id,
              noBukti: `KM-${String(idx + 1).padStart(3, '0')}`,
              tgl: p.tgl || '2026-10-01',
              monthKey: getFinancialMonthKey(p.tgl),
              kat: p.kat || 'Pemasukan Lain',
              uraian: p.desc || '-',
              metode: p.verif || 'Kas Tunai',
              nominal: nom
            });
          }
        });
      }
      return transactions;
    }

    function getSeragamHppTransactions() {
      const transactions = [];
      if (typeof seragamDatabase !== 'undefined' && Array.isArray(seragamDatabase)) {
        seragamDatabase.forEach((s, idx) => {
          const hpp = parseFloat(s.totalHpp) || 0;
          if (hpp > 0) {
            const spmbItem = (typeof spmbStudents !== 'undefined' && Array.isArray(spmbStudents))
              ? spmbStudents.find(x => (x.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase())
              : null;
            const mKey = getFinancialMonthKey(spmbItem?.tglDaftar || '2026-10');
            const tglStr = spmbItem?.tglDaftar ? (spmbItem.tglDaftar.includes('/') && spmbItem.tglDaftar.length <= 5 ? `${spmbItem.tglDaftar}/${mKey.slice(0, 4)}` : spmbItem.tglDaftar) : '2026-10-20';
            
            let desc = `Paket Seragam Siswa (${s.prodi || 'DKV'} - ${s.lp === 'P' ? 'Putri' : 'Putra'})`;
            if (s.size) desc += ` Size: ${s.size}`;

            transactions.push({
              noBukti: `SRG-${String(idx + 1).padStart(3, '0')}`,
              tgl: tglStr,
              monthKey: mKey,
              nama: s.nama || 'Siswa',
              prodi: s.prodi || '-',
              lp: s.lp || 'L',
              uraian: desc,
              vendor: s.vendor || 'Konveksi Rekanan SMK',
              nominal: hpp
            });
          }
        });
      }
      return transactions;
    }

    function getPengeluaranOpsTransactions() {
      const transactions = [];
      if (typeof spmbPengeluaranList !== 'undefined' && Array.isArray(spmbPengeluaranList)) {
        spmbPengeluaranList.forEach((p, idx) => {
          const nom = parseFloat(p.nominal) || 0;
          if (nom > 0) {
            transactions.push({
              id: p.id,
              noBukti: `KK-${String(idx + 1).padStart(3, '0')}`,
              tgl: p.tgl || '2026-10-05',
              monthKey: getFinancialMonthKey(p.tgl),
              kat: p.kat || 'Pengeluaran SPMB',
              uraian: p.desc || '-',
              metode: p.verif || 'Kas Tunai',
              nominal: nom
            });
          }
        });
      }
      return transactions;
    }

    function buildSpmbMonthlyFinancialSummary() {
      const studentTx = getStudentPaymentTransactions();
      const pemasukanTx = getPemasukanLainTransactions();
      const seragamTx = getSeragamHppTransactions();
      const pengeluaranTx = getPengeluaranOpsTransactions();

      const monthData = {};
      SPMB_FINANCIAL_MONTHS.forEach(m => {
        monthData[m] = {
          monthKey: m,
          monthName: SPMB_MONTH_NAMES[m] || m,
          saldoAwal: 0,
          siswaTx: [],
          pemasukanTx: [],
          seragamTx: [],
          pengeluaranTx: [],
          totSiswa: 0,
          totPemasukanLain: 0,
          totKasMasuk: 0,
          totSeragamHpp: 0,
          totPengeluaranOps: 0,
          totBebanKeluar: 0,
          surplusDefisit: 0,
          saldoAkhir: 0
        };
      });

      studentTx.forEach(tx => {
        const target = monthData[tx.monthKey] || monthData['2026-10'];
        target.siswaTx.push(tx);
        target.totSiswa += tx.nominal;
      });

      pemasukanTx.forEach(tx => {
        const target = monthData[tx.monthKey] || monthData['2026-10'];
        target.pemasukanTx.push(tx);
        target.totPemasukanLain += tx.nominal;
      });

      seragamTx.forEach(tx => {
        const target = monthData[tx.monthKey] || monthData['2026-10'];
        target.seragamTx.push(tx);
        target.totSeragamHpp += tx.nominal;
      });

      pengeluaranTx.forEach(tx => {
        const target = monthData[tx.monthKey] || monthData['2026-10'];
        target.pengeluaranTx.push(tx);
        target.totPengeluaranOps += tx.nominal;
      });

      let runningSaldo = 0;
      SPMB_FINANCIAL_MONTHS.forEach(m => {
        const obj = monthData[m];
        obj.saldoAwal = runningSaldo;
        obj.totKasMasuk = obj.totSiswa + obj.totPemasukanLain;
        obj.totBebanKeluar = obj.totSeragamHpp + obj.totPengeluaranOps;
        obj.surplusDefisit = obj.totKasMasuk - obj.totBebanKeluar;
        obj.saldoAkhir = obj.saldoAwal + obj.surplusDefisit;
        runningSaldo = obj.saldoAkhir;
      });

      const allPeriod = {
        monthKey: 'all',
        monthName: 'Semua Periode (Akumulasi SPMB 2026/2027)',
        saldoAwal: 0,
        siswaTx: studentTx,
        pemasukanTx: pemasukanTx,
        seragamTx: seragamTx,
        pengeluaranTx: pengeluaranTx,
        totSiswa: studentTx.reduce((a, b) => a + b.nominal, 0),
        totPemasukanLain: pemasukanTx.reduce((a, b) => a + b.nominal, 0),
        totSeragamHpp: seragamTx.reduce((a, b) => a + b.nominal, 0),
        totPengeluaranOps: pengeluaranTx.reduce((a, b) => a + b.nominal, 0)
      };
      allPeriod.totKasMasuk = allPeriod.totSiswa + allPeriod.totPemasukanLain;
      allPeriod.totBebanKeluar = allPeriod.totSeragamHpp + allPeriod.totPengeluaranOps;
      allPeriod.surplusDefisit = allPeriod.totKasMasuk - allPeriod.totBebanKeluar;
      allPeriod.saldoAkhir = allPeriod.surplusDefisit;

      return { monthData, allPeriod };
    }

    function openModalNeracaKeuangan(month, initialTab) {
      currentNeracaMonth = month || 'all';
      currentNeracaTab = initialTab || 'staffel';
      const sel = document.getElementById('neracaFilterPeriode');
      if (sel) sel.value = currentNeracaMonth;

      setNeracaTab(currentNeracaTab);
      openModal('modalNeracaKeuangan');
      safeCreateIcons();
    }

    function changeNeracaFilter(month) {
      currentNeracaMonth = month || 'all';
      renderNeracaKeuangan();
    }

    function setNeracaTab(tab) {
      currentNeracaTab = tab || 'staffel';
      const activeCls = "px-3 py-1.5 rounded-lg text-xs font-bold transition bg-white text-indigo-700 shadow-2xs";
      const idleCls = "px-3 py-1.5 rounded-lg text-xs font-bold transition text-slate-600 hover:text-slate-900";
      const btnStaffel = document.getElementById('btnTabNeracaStaffel');
      const btnKomparasi = document.getElementById('btnTabNeracaKomparasi');
      const btnSeragamBuku = document.getElementById('btnTabNeracaSeragamBuku');
      if (btnStaffel) btnStaffel.className = currentNeracaTab === 'staffel' ? activeCls : idleCls;
      if (btnKomparasi) btnKomparasi.className = currentNeracaTab === 'komparasi' ? activeCls : idleCls;
      if (btnSeragamBuku) btnSeragamBuku.className = currentNeracaTab === 'seragam-buku' ? activeCls : idleCls;
      renderNeracaKeuangan();
    }

    function renderNeracaKeuangan() {
      const previewContainer = document.getElementById('neracaDocumentPreview');
      if (!previewContainer) return;

      if (currentNeracaTab === 'seragam-buku') {
        previewContainer.innerHTML = renderNeracaSeragamBukuHtml();
        safeCreateIcons();
        return;
      }

      const { monthData, allPeriod } = buildSpmbMonthlyFinancialSummary();

      if (currentNeracaTab === 'komparasi') {
        previewContainer.innerHTML = renderNeracaKomparasiHtml(monthData, allPeriod);
      } else {
        const summary = currentNeracaMonth === 'all' ? allPeriod : (monthData[currentNeracaMonth] || allPeriod);
        previewContainer.innerHTML = renderNeracaStaffelHtml(summary);
      }
      safeCreateIcons();
    }

    // ==========================================
    // FUNGSI UNIVERSAL PEMBUAT KOP RESMI BER-LOGO DINAMIS
    // (Digunakan untuk Laporan Neraca Staffel, Komparasi 10 Bulan, Rekap Kas, Laporan Agen & Slip)
    // ==========================================
    function buildOfficialDocumentKopHtml() {
      const showLogoLeft = kuitansiConfig.showLogo !== false;
      const logoLeftUrl = kuitansiConfig.logoUrl || "logo-smk.png";
      const showLogoRight = kuitansiConfig.showRightLogo !== false;
      const logoRightUrl = kuitansiConfig.logoRightUrl || "logo-dikdasmen.svg";

      const leftLogoHtml = (showLogoLeft && logoLeftUrl)
        ? `<div style="width: 75px; text-align: center; flex-shrink: 0;"><img src="${logoLeftUrl}" alt="Logo Sekolah" style="width: 60px; height: 60px; object-fit: contain; margin: 0 auto; display: block;" onerror="this.style.display='none';"></div>`
        : `<div style="width: 75px; flex-shrink: 0;"></div>`;

      const rightLogoHtml = (showLogoRight && logoRightUrl)
        ? `<div style="width: 75px; text-align: center; flex-shrink: 0;"><img src="${logoRightUrl}" alt="Logo Majelis" style="width: 60px; height: 60px; object-fit: contain; margin: 0 auto; display: block;" onerror="this.style.display='none';"></div>`
        : `<div style="width: 75px; flex-shrink: 0;"></div>`;

      return `
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 3px double #0f172a; padding-bottom: 12px; margin-bottom: 16px;">
          ${leftLogoHtml}
          <div style="flex: 1; text-align: center; padding: 0 10px;">
            <h3 style="margin: 0; font-size: 13px; font-weight: 800; color: #047857; letter-spacing: 0.5px; text-transform: uppercase;">${kuitansiConfig.yayasan || 'MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL PDM KOTA DENPASAR'}</h3>
            <h1 style="margin: 3px 0; font-size: 20px; font-weight: 900; color: #0f172a; letter-spacing: 1px;">${kuitansiConfig.sekolah || 'SMK MUHAMMADIYAH DENPASAR'}</h1>
            <p style="margin: 0; font-size: 10px; font-weight: 700; color: #1e3a8a;">${kuitansiConfig.akreditasi || 'TERAKREDITASI "A" (UNGGUL)  NSS/NPSN: 69987343'} | ${kuitansiConfig.programKeahlian || 'Kelompok Teknologi, Rekayasa & Seni Budaya'}</p>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #475569;">${kuitansiConfig.alamat || 'Jl. Batanta No. 80, Kota Denpasar - Bali 80113'} | ${kuitansiConfig.kontak || 'Telp: 851-1930-8504 Https://smkmuhdps.sch.id'}</p>
          </div>
          ${rightLogoHtml}
        </div>
      `;
    }

    function renderNeracaStaffelHtml(summary) {
      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const marginPct = summary.totKasMasuk > 0 ? ((summary.surplusDefisit / summary.totKasMasuk) * 100).toFixed(1) : 0;

      let rowsSiswa = '';
      if (summary.siswaTx && summary.siswaTx.length > 0) {
        summary.siswaTx.forEach((tx, idx) => {
          rowsSiswa += `
            <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
              <td style="padding: 6px; text-align: center; color: #64748b;">${idx + 1}</td>
              <td style="padding: 6px; font-family: monospace;">${tx.tgl || '-'}</td>
              <td style="padding: 6px; font-family: monospace; font-weight: bold; color: #1e3a8a;">${tx.noBukti || '-'}</td>
              <td style="padding: 6px; font-weight: bold; color: #0f172a;">${tx.nama || '-'}</td>
              <td style="padding: 6px; text-align: center;"><span style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">${tx.prodi || '-'}</span></td>
              <td style="padding: 6px; color: #334155;">${tx.uraian || '-'}</td>
              <td style="padding: 6px; text-align: center; font-size: 10px; color: #475569;">${tx.metode || 'Kasir'}</td>
              <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #047857;">${formatRupiah(tx.nominal || 0)}</td>
            </tr>
          `;
        });
      } else {
        rowsSiswa = `<tr><td colspan="8" style="padding: 12px; text-align: center; color: #94a3b8; font-style: italic;">Tidak ada catatan penerimaan pembayaran siswa pada periode ini.</td></tr>`;
      }

      let rowsLain = '';
      if (summary.pemasukanTx && summary.pemasukanTx.length > 0) {
        summary.pemasukanTx.forEach((tx, idx) => {
          rowsLain += `
            <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
              <td style="padding: 6px; text-align: center; color: #64748b;">${idx + 1}</td>
              <td style="padding: 6px; font-family: monospace;">${tx.tgl || '-'}</td>
              <td style="padding: 6px; font-family: monospace; font-weight: bold; color: #047857;">${tx.noBukti || '-'}</td>
              <td style="padding: 6px; font-weight: bold; color: #047857;">${tx.kat || '-'}</td>
              <td style="padding: 6px; color: #334155;">${tx.uraian || '-'}</td>
              <td style="padding: 6px; text-align: center; font-size: 10px; color: #475569;">${tx.metode || 'Kas Tunai'}</td>
              <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #047857;">${formatRupiah(tx.nominal || 0)}</td>
            </tr>
          `;
        });
      } else {
        rowsLain = `<tr><td colspan="7" style="padding: 12px; text-align: center; color: #94a3b8; font-style: italic;">Tidak ada penerimaan kas non-siswa / sponsorship pada periode ini.</td></tr>`;
      }

      let rowsSeragam = '';
      if (summary.seragamTx && summary.seragamTx.length > 0) {
        summary.seragamTx.forEach((tx, idx) => {
          rowsSeragam += `
            <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
              <td style="padding: 6px; text-align: center; color: #64748b;">${idx + 1}</td>
              <td style="padding: 6px; font-family: monospace;">${tx.tgl || '-'}</td>
              <td style="padding: 6px; font-family: monospace; font-weight: bold; color: #d97706;">${tx.noBukti || '-'}</td>
              <td style="padding: 6px; font-weight: bold; color: #0f172a;">${tx.nama || '-'}</td>
              <td style="padding: 6px; text-align: center;"><span style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px;">${tx.prodi || '-'} (${tx.lp || 'L'})</span></td>
              <td style="padding: 6px; color: #334155;">${tx.uraian || '-'}</td>
              <td style="padding: 6px; font-size: 10px; color: #475569;">${tx.vendor || 'Konveksi Rekanan'}</td>
              <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #d97706;">${formatRupiah(tx.nominal || 0)}</td>
            </tr>
          `;
        });
      } else {
        rowsSeragam = `<tr><td colspan="8" style="padding: 12px; text-align: center; color: #94a3b8; font-style: italic;">Tidak ada realisasi beban pengadaan seragam pada periode ini.</td></tr>`;
      }

      let rowsPengeluaran = '';
      if (summary.pengeluaranTx && summary.pengeluaranTx.length > 0) {
        summary.pengeluaranTx.forEach((tx, idx) => {
          rowsPengeluaran += `
            <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
              <td style="padding: 6px; text-align: center; color: #64748b;">${idx + 1}</td>
              <td style="padding: 6px; font-family: monospace;">${tx.tgl || '-'}</td>
              <td style="padding: 6px; font-family: monospace; font-weight: bold; color: #be123c;">${tx.noBukti || '-'}</td>
              <td style="padding: 6px; font-weight: bold; color: #be123c;">${tx.kat || '-'}</td>
              <td style="padding: 6px; color: #334155;">${tx.uraian || '-'}</td>
              <td style="padding: 6px; text-align: center; font-size: 10px; color: #475569;">${tx.metode || 'Kas Tunai'}</td>
              <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #be123c;">${formatRupiah(tx.nominal || 0)}</td>
            </tr>
          `;
        });
      } else {
        rowsPengeluaran = `<tr><td colspan="7" style="padding: 12px; text-align: center; color: #94a3b8; font-style: italic;">Tidak ada catatan beban pengeluaran operasional pada periode ini.</td></tr>`;
      }

      return `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #0f172a; line-height: 1.45;">
          <!-- KOP SURAT RESMI BER-LOGO DINAMIS -->
          ${buildOfficialDocumentKopHtml()}

          <!-- DOKUMEN TITLE -->
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 15px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; text-decoration: underline;">
              LAPORAN NERACA ARUS KAS & REALISASI KEUANGAN SPMB 2026/2027
            </h2>
            <div style="display: flex; justify-content: center; align-items: center; gap: 14px; margin-top: 5px; font-size: 11px; color: #475569;">
              <span><strong>Periode:</strong> <span style="color: #1e40af; font-weight: 800;">${summary.monthName}</span></span>
              <span>|</span>
              <span><strong>Tanggal Cetak:</strong> ${todayStr}</span>
              <span>|</span>
              <span><strong>Standar:</strong> Format Akuntansi Terpadu (Basis Kas)</span>
            </div>
          </div>

          <!-- EXECUTIVE KPI METRIC TILES -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px;">
            <div style="border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #475569; display: block; text-transform: uppercase;">I. Saldo Awal Kas</span>
              <div style="font-size: 14px; font-weight: 900; color: #0f172a; font-family: monospace; margin: 3px 0;">${formatRupiah(summary.saldoAwal)}</div>
              <span style="font-size: 9px; color: #64748b;">Kumulatif Bulan Lalu</span>
            </div>
            <div style="border: 1px solid #10b981; background: #ecfdf5; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #047857; display: block; text-transform: uppercase;">II. Arus Kas Masuk (+)</span>
              <div style="font-size: 14px; font-weight: 900; color: #065f46; font-family: monospace; margin: 3px 0;">${formatRupiah(summary.totKasMasuk)}</div>
              <span style="font-size: 9px; color: #047857;">Siswa + Non-Siswa</span>
            </div>
            <div style="border: 1px solid #f43f5e; background: #fff1f2; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #be123c; display: block; text-transform: uppercase;">III. Arus Kas Keluar (-)</span>
              <div style="font-size: 14px; font-weight: 900; color: #9f1239; font-family: monospace; margin: 3px 0;">${formatRupiah(summary.totBebanKeluar)}</div>
              <span style="font-size: 9px; color: #be123c;">Seragam + Ops SPMB</span>
            </div>
            <div style="border: 1px solid #3b82f6; background: #eff6ff; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #1d4ed8; display: block; text-transform: uppercase;">IV. Saldo Kas Bersih (=)</span>
              <div style="font-size: 14px; font-weight: 900; color: #1e40af; font-family: monospace; margin: 3px 0;">${formatRupiah(summary.saldoAkhir)}</div>
              <span style="font-size: 9px; color: #1d4ed8;">Surplus/Margin: ${marginPct}%</span>
            </div>
          </div>

          <!-- BAGIAN I: ARUS KAS MASUK -->
          <div style="margin-bottom: 22px;">
            <div style="background: #065f46; color: white; padding: 6px 12px; font-weight: 800; font-size: 12px; border-radius: 6px 6px 0 0; text-transform: uppercase; letter-spacing: 0.5px;">
              BAGIAN I: ARUS KAS MASUK (CASH INFLOWS)
            </div>
            
            <!-- A. Siswa -->
            <div style="padding: 10px 12px 6px 12px; background: #f0fdf4; border-left: 2px solid #065f46; border-right: 2px solid #065f46;">
              <h4 style="margin: 0; font-size: 11px; font-weight: 800; color: #047857; text-transform: uppercase;">A. Penerimaan dari Pembayaran Siswa Baru (SPMB)</h4>
            </div>
            <table style="width: 100%; border-collapse: collapse; border-left: 2px solid #065f46; border-right: 2px solid #065f46;">
              <thead>
                <tr style="background: #dcfce7; border-top: 1px solid #86efac; border-bottom: 2px solid #16a34a; font-size: 10px; text-transform: uppercase; font-weight: bold; color: #14532d;">
                  <th style="padding: 6px; text-align: center; width: 30px;">No</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">Tanggal</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">No. Bukti</th>
                  <th style="padding: 6px; text-align: left; width: 140px;">Nama Siswa</th>
                  <th style="padding: 6px; text-align: center; width: 60px;">Prodi</th>
                  <th style="padding: 6px; text-align: left;">Rincian Alokasi Pos Pembiayaan</th>
                  <th style="padding: 6px; text-align: center; width: 70px;">Metode</th>
                  <th style="padding: 6px; text-align: right; width: 105px;">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody>
                ${rowsSiswa}
              </tbody>
              <tfoot>
                <tr style="background: #f0fdf4; border-top: 1.5px solid #16a34a; font-weight: bold; font-size: 11px;">
                  <td colspan="7" style="padding: 6px 10px; text-align: right; color: #047857;">Subtotal Penerimaan Siswa Baru:</td>
                  <td style="padding: 6px 10px; text-align: right; font-family: monospace; color: #047857; font-weight: 900;">${formatRupiah(summary.totSiswa)}</td>
                </tr>
              </tfoot>
            </table>

            <!-- B. Non-Siswa & Petty Cash -->
            <div style="padding: 10px 12px 6px 12px; background: #f0fdf4; border-left: 2px solid #065f46; border-right: 2px solid #065f46; border-top: 1px dashed #86efac;">
              <h4 style="margin: 0; font-size: 11px; font-weight: 800; color: #047857; text-transform: uppercase;">B. Penerimaan Kas Non-Siswa, Sponsorship & Petty Cash</h4>
            </div>
            <table style="width: 100%; border-collapse: collapse; border-left: 2px solid #065f46; border-right: 2px solid #065f46; border-bottom: 2px solid #065f46;">
              <thead>
                <tr style="background: #dcfce7; border-top: 1px solid #86efac; border-bottom: 2px solid #16a34a; font-size: 10px; text-transform: uppercase; font-weight: bold; color: #14532d;">
                  <th style="padding: 6px; text-align: center; width: 30px;">No</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">Tanggal</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">No. Bukti</th>
                  <th style="padding: 6px; text-align: left; width: 160px;">Kategori Sumber Dana</th>
                  <th style="padding: 6px; text-align: left;">Uraian Sumber Dana & Keterangan</th>
                  <th style="padding: 6px; text-align: center; width: 85px;">Metode/Kasir</th>
                  <th style="padding: 6px; text-align: right; width: 105px;">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody>
                ${rowsLain}
              </tbody>
              <tfoot>
                <tr style="background: #f0fdf4; border-top: 1.5px solid #16a34a; font-weight: bold; font-size: 11px;">
                  <td colspan="6" style="padding: 6px 10px; text-align: right; color: #047857;">Subtotal Pemasukan Kas Non-Siswa & Petty Cash:</td>
                  <td style="padding: 6px 10px; text-align: right; font-family: monospace; color: #047857; font-weight: 900;">${formatRupiah(summary.totPemasukanLain)}</td>
                </tr>
                <tr style="background: #bbf7d0; border-top: 2px solid #15803d; border-bottom: 2px solid #15803d; font-weight: 900; font-size: 12px;">
                  <td colspan="6" style="padding: 8px 10px; text-align: right; color: #14532d;">TOTAL KAS MASUK PERIODE INI (A + B):</td>
                  <td style="padding: 8px 10px; text-align: right; font-family: monospace; color: #14532d; font-size: 13px;">${formatRupiah(summary.totKasMasuk)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- BAGIAN II: ARUS KAS KELUAR & BEBAN -->
          <div style="margin-bottom: 22px;">
            <div style="background: #9f1239; color: white; padding: 6px 12px; font-weight: 800; font-size: 12px; border-radius: 6px 6px 0 0; text-transform: uppercase; letter-spacing: 0.5px;">
              BAGIAN II: ARUS KAS KELUAR & BEBAN SPMB (CASH OUTFLOWS)
            </div>
            
            <!-- A. Seragam HPP -->
            <div style="padding: 10px 12px 6px 12px; background: #fff1f2; border-left: 2px solid #9f1239; border-right: 2px solid #9f1239;">
              <h4 style="margin: 0; font-size: 11px; font-weight: 800; color: #be123c; text-transform: uppercase;">A. Beban Pengadaan Perlengkapan Seragam Siswa (HPP Vendor)</h4>
            </div>
            <table style="width: 100%; border-collapse: collapse; border-left: 2px solid #9f1239; border-right: 2px solid #9f1239;">
              <thead>
                <tr style="background: #ffe4e6; border-top: 1px solid #fecdd3; border-bottom: 2px solid #e11d48; font-size: 10px; text-transform: uppercase; font-weight: bold; color: #881337;">
                  <th style="padding: 6px; text-align: center; width: 30px;">No</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">Tanggal</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">No. Bukti</th>
                  <th style="padding: 6px; text-align: left; width: 140px;">Nama Siswa</th>
                  <th style="padding: 6px; text-align: center; width: 65px;">Prodi (L/P)</th>
                  <th style="padding: 6px; text-align: left;">Rincian Seragam & Ukuran</th>
                  <th style="padding: 6px; text-align: left; width: 110px;">Rekanan Vendor</th>
                  <th style="padding: 6px; text-align: right; width: 105px;">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody>
                ${rowsSeragam}
              </tbody>
              <tfoot>
                <tr style="background: #fff1f2; border-top: 1.5px solid #e11d48; font-weight: bold; font-size: 11px;">
                  <td colspan="7" style="padding: 6px 10px; text-align: right; color: #be123c;">Subtotal Beban Pengadaan Seragam Siswa (HPP):</td>
                  <td style="padding: 6px 10px; text-align: right; font-family: monospace; color: #be123c; font-weight: 900;">${formatRupiah(summary.totSeragamHpp)}</td>
                </tr>
              </tfoot>
            </table>

            <!-- B. Operasional SPMB -->
            <div style="padding: 10px 12px 6px 12px; background: #fff1f2; border-left: 2px solid #9f1239; border-right: 2px solid #9f1239; border-top: 1px dashed #fecdd3;">
              <h4 style="margin: 0; font-size: 11px; font-weight: 800; color: #be123c; text-transform: uppercase;">B. Beban Pengeluaran Operasional & Promosi SPMB</h4>
            </div>
            <table style="width: 100%; border-collapse: collapse; border-left: 2px solid #9f1239; border-right: 2px solid #9f1239; border-bottom: 2px solid #9f1239;">
              <thead>
                <tr style="background: #ffe4e6; border-top: 1px solid #fecdd3; border-bottom: 2px solid #e11d48; font-size: 10px; text-transform: uppercase; font-weight: bold; color: #881337;">
                  <th style="padding: 6px; text-align: center; width: 30px;">No</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">Tanggal</th>
                  <th style="padding: 6px; text-align: left; width: 75px;">No. Bukti</th>
                  <th style="padding: 6px; text-align: left; width: 160px;">Kategori Beban</th>
                  <th style="padding: 6px; text-align: left;">Uraian Kebutuhan & Keperluan</th>
                  <th style="padding: 6px; text-align: center; width: 85px;">Metode/PIC</th>
                  <th style="padding: 6px; text-align: right; width: 105px;">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody>
                ${rowsPengeluaran}
              </tbody>
              <tfoot>
                <tr style="background: #fff1f2; border-top: 1.5px solid #e11d48; font-weight: bold; font-size: 11px;">
                  <td colspan="6" style="padding: 6px 10px; text-align: right; color: #be123c;">Subtotal Beban Operasional SPMB:</td>
                  <td style="padding: 6px 10px; text-align: right; font-family: monospace; color: #be123c; font-weight: 900;">${formatRupiah(summary.totPengeluaranOps)}</td>
                </tr>
                <tr style="background: #fecdd3; border-top: 2px solid #be123c; border-bottom: 2px solid #be123c; font-weight: 900; font-size: 12px;">
                  <td colspan="6" style="padding: 8px 10px; text-align: right; color: #881337;">TOTAL ARUS KAS KELUAR & BEBAN PERIODE INI (A + B):</td>
                  <td style="padding: 8px 10px; text-align: right; font-family: monospace; color: #881337; font-size: 13px;">${formatRupiah(summary.totBebanKeluar)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- BAGIAN III: REKONSILIASI AKHIR & SURPLUS / (DEFISIT) -->
          <div style="margin-bottom: 24px; border: 2px solid #1e3a8a; border-radius: 8px; overflow: hidden;">
            <div style="background: #1e3a8a; color: white; padding: 7px 12px; font-weight: 800; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">
              BAGIAN III: REKONSILIASI NERACA KAS & SURPLUS / (DEFISIT) BERSIH
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
              <tbody>
                <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
                  <td style="padding: 8px 14px; color: #334155;">1. Saldo Kas Awal (Bulan Lalu)</td>
                  <td style="padding: 8px 14px; text-align: right; font-family: monospace; font-weight: bold; width: 160px; color: #0f172a;">${formatRupiah(summary.saldoAwal)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #cbd5e1; background: #ffffff;">
                  <td style="padding: 8px 14px; color: #047857; font-weight: bold;">2. Ditambah: Total Arus Kas Masuk (+)</td>
                  <td style="padding: 8px 14px; text-align: right; font-family: monospace; font-weight: bold; width: 160px; color: #047857;">+ ${formatRupiah(summary.totKasMasuk)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #cbd5e1; background: #ffffff;">
                  <td style="padding: 8px 14px; color: #be123c; font-weight: bold;">3. Dikurangi: Total Arus Kas Keluar & Beban (-)</td>
                  <td style="padding: 8px 14px; text-align: right; font-family: monospace; font-weight: bold; width: 160px; color: #be123c;">- ${formatRupiah(summary.totBebanKeluar)}</td>
                </tr>
                <tr style="border-bottom: 2px solid #0f172a; background: #eff6ff; font-weight: bold;">
                  <td style="padding: 9px 14px; color: #1e40af;">4. SURPLUS / (DEFISIT) BERSIH PERIODE BERJALAN</td>
                  <td style="padding: 9px 14px; text-align: right; font-family: monospace; font-weight: 900; width: 160px; color: ${summary.surplusDefisit >= 0 ? '#1e40af' : '#be123c'};">${formatRupiah(summary.surplusDefisit)}</td>
                </tr>
                <tr style="background: #1e293b; color: white; font-weight: 900; font-size: 13px;">
                  <td style="padding: 10px 14px;">5. SALDO AKHIR KAS RIIL SPMB PER AKHIR PERIODE</td>
                  <td style="padding: 10px 14px; text-align: right; font-family: monospace; font-weight: 900; width: 160px; color: #38bdf8; font-size: 14px;">${formatRupiah(summary.saldoAkhir)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- LEMBAR PENGESAHAN RESMI (TANDA TANGAN) -->
          <div class="page-break-avoid" style="margin-top: 30px; font-size: 11px; break-inside: avoid; page-break-inside: avoid;">
            <div style="display: flex; justify-content: space-between; text-align: center;">
              <!-- Kiri: Ketua Panitia -->
              <div style="width: 210px;">
                <p style="margin: 0 0 52px 0;">Mengetahui,<br><strong>Ketua Panitia SPMB 2026/2027</strong></p>
                <p style="margin: 0; font-weight: bold; text-decoration: underline; color: #0f172a;">${kuitansiConfig.ketuaPanitia || 'Ronny Irvano, S.Kom'}</p>
                <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKetuaPanitia || '1.624.125'}</p>
              </div>

              <!-- Tengah: Bendahara SPMB -->
              <div style="width: 210px;">
                <p style="margin: 0 0 52px 0;">${kuitansiConfig.kota || 'Denpasar'}, ${todayStr}<br><strong>Bendahara SPMB / Kasir</strong></p>
                <p style="margin: 0; font-weight: bold; text-decoration: underline; color: #0f172a;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
                <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbm || '1.624.125'}</p>
              </div>

              <!-- Kanan: Kepala Sekolah -->
              <div style="width: 210px;">
                <p style="margin: 0 0 52px 0;">Menyetujui,<br><strong>Kepala ${kuitansiConfig.sekolah || 'SMK Muhammadiyah Denpasar'}</strong></p>
                <p style="margin: 0; font-weight: bold; text-decoration: underline; color: #0f172a;">${kuitansiConfig.kepalaSekolah || 'DM. Edy Suprayitno, S.Pd.,Gr'}</p>
                <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKepalaSekolah || '1.197.982'}</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderNeracaKomparasiHtml(monthData, allPeriod) {
      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      let rowsHtml = '';
      SPMB_FINANCIAL_MONTHS.forEach((m, idx) => {
        const item = monthData[m];
        const margin = item.totKasMasuk > 0 ? ((item.surplusDefisit / item.totKasMasuk) * 100).toFixed(1) : 0;
        rowsHtml += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
            <td style="padding: 7px; text-align: center; color: #64748b;">${idx + 1}</td>
            <td style="padding: 7px; font-weight: bold; color: #1e3a8a;">${item.monthName}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; color: #475569;">${formatRupiah(item.saldoAwal)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; color: #047857;">${formatRupiah(item.totSiswa)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; color: #047857;">${formatRupiah(item.totPemasukanLain)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; font-weight: bold; color: #065f46; background: #ecfdf5;">${formatRupiah(item.totKasMasuk)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; color: #be123c;">${formatRupiah(item.totSeragamHpp)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; color: #be123c;">${formatRupiah(item.totPengeluaranOps)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; font-weight: bold; color: #9f1239; background: #fff1f2;">${formatRupiah(item.totBebanKeluar)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; font-weight: bold; color: ${item.surplusDefisit >= 0 ? '#1e40af' : '#be123c'};">${formatRupiah(item.surplusDefisit)}</td>
            <td style="padding: 7px; text-align: right; font-family: monospace; font-weight: 900; color: #0f172a; background: #f8fafc;">${formatRupiah(item.saldoAkhir)}</td>
            <td style="padding: 7px; text-align: center; font-size: 10px; font-weight: bold; color: ${margin >= 0 ? '#047857' : '#be123c'};">${margin}%</td>
          </tr>
        `;
      });

      const grandMargin = allPeriod.totKasMasuk > 0 ? ((allPeriod.surplusDefisit / allPeriod.totKasMasuk) * 100).toFixed(1) : 0;

      return `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #0f172a; line-height: 1.45;">
          <!-- KOP SURAT RESMI BER-LOGO DINAMIS -->
          ${buildOfficialDocumentKopHtml()}

          <!-- DOKUMEN TITLE -->
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 15px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; text-decoration: underline;">
              REKAPITULASI KOMPARASI ARUS KAS SPMB 2026/2027 PER BULAN
            </h2>
            <div style="display: flex; justify-content: center; align-items: center; gap: 14px; margin-top: 5px; font-size: 11px; color: #475569;">
              <span><strong>Periode:</strong> <span style="color: #1e40af; font-weight: 800;">Oktober 2026 s/d Juli 2027 (10 Bulan Berjalan)</span></span>
              <span>|</span>
              <span><strong>Tanggal Cetak:</strong> ${todayStr}</span>
              <span>|</span>
              <span><strong>Standar:</strong> Akuntansi Keuangan Pendidikan Muhammadiyah</span>
            </div>
          </div>

          <!-- TABEL MATRIX KOMPARASI 10 BULAN -->
          <div style="overflow-x: auto; margin-bottom: 24px; border: 1px solid #cbd5e1; border-radius: 8px;">
            <table style="width: 100%; border-collapse: collapse; min-width: 820px;">
              <thead>
                <tr style="background: #1e293b; color: white; font-size: 10px; text-transform: uppercase; font-weight: bold;">
                  <th style="padding: 8px 6px; text-align: center; width: 30px;" rowspan="2">No</th>
                  <th style="padding: 8px 6px; text-align: left; width: 110px;" rowspan="2">Periode Bulan</th>
                  <th style="padding: 8px 6px; text-align: right; width: 95px;" rowspan="2">Saldo Awal</th>
                  <th style="padding: 6px; text-align: center; background: #065f46;" colspan="3">Arus Kas Masuk (+)</th>
                  <th style="padding: 6px; text-align: center; background: #9f1239;" colspan="3">Arus Kas Keluar & Beban (-)</th>
                  <th style="padding: 8px 6px; text-align: right; width: 95px;" rowspan="2">Surplus / (Defisit)</th>
                  <th style="padding: 8px 6px; text-align: right; width: 100px;" rowspan="2">Saldo Akhir</th>
                  <th style="padding: 8px 6px; text-align: center; width: 55px;" rowspan="2">Margin</th>
                </tr>
                <tr style="background: #334155; color: white; font-size: 9px; text-transform: uppercase;">
                  <th style="padding: 4px; text-align: right; width: 85px; background: #047857;">Siswa</th>
                  <th style="padding: 4px; text-align: right; width: 85px; background: #047857;">Lain/Petty</th>
                  <th style="padding: 4px; text-align: right; width: 90px; background: #065f46;">Tot Masuk</th>
                  <th style="padding: 4px; text-align: right; width: 85px; background: #be123c;">Seragam</th>
                  <th style="padding: 4px; text-align: right; width: 85px; background: #be123c;">Ops SPMB</th>
                  <th style="padding: 4px; text-align: right; width: 90px; background: #9f1239;">Tot Keluar</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
              <tfoot>
                <tr style="background: #0f172a; color: white; font-weight: 900; font-size: 11px;">
                  <td colspan="3" style="padding: 8px 10px; text-align: right;">GRAND TOTAL AKUMULASI SPMB 2026/2027:</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #86efac;">${formatRupiah(allPeriod.totSiswa)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #86efac;">${formatRupiah(allPeriod.totPemasukanLain)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #4ade80; background: #064e3b;">${formatRupiah(allPeriod.totKasMasuk)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #fda4af;">${formatRupiah(allPeriod.totSeragamHpp)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #fda4af;">${formatRupiah(allPeriod.totPengeluaranOps)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #fb7185; background: #881337;">${formatRupiah(allPeriod.totBebanKeluar)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #93c5fd;">${formatRupiah(allPeriod.surplusDefisit)}</td>
                  <td style="padding: 8px; text-align: right; font-family: monospace; color: #38bdf8; font-size: 12px;">${formatRupiah(allPeriod.saldoAkhir)}</td>
                  <td style="padding: 8px; text-align: center; color: #38bdf8;">${grandMargin}%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- LEMBAR PENGESAHAN RESMI (TANDA TANGAN) -->
          <div class="page-break-avoid" style="margin-top: 30px; font-size: 11px; break-inside: avoid; page-break-inside: avoid;">
            <div style="display: flex; justify-content: space-between; text-align: center;">
              <!-- Kiri: Ketua Panitia -->
              <div style="width: 210px;">
                <p style="margin: 0 0 52px 0;">Mengetahui,<br><strong>Ketua Panitia SPMB 2026/2027</strong></p>
                <p style="margin: 0; font-weight: bold; text-decoration: underline; color: #0f172a;">${kuitansiConfig.ketuaPanitia || 'Ronny Irvano, S.Kom'}</p>
                <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKetuaPanitia || '1.624.125'}</p>
              </div>

              <!-- Tengah: Bendahara SPMB -->
              <div style="width: 210px;">
                <p style="margin: 0 0 52px 0;">${kuitansiConfig.kota || 'Denpasar'}, ${todayStr}<br><strong>Bendahara SPMB / Kasir</strong></p>
                <p style="margin: 0; font-weight: bold; text-decoration: underline; color: #0f172a;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
                <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbm || '1.624.125'}</p>
              </div>

              <!-- Kanan: Kepala Sekolah -->
              <div style="width: 210px;">
                <p style="margin: 0 0 52px 0;">Menyetujui,<br><strong>Kepala ${kuitansiConfig.sekolah || 'SMK Muhammadiyah Denpasar'}</strong></p>
                <p style="margin: 0; font-weight: bold; text-decoration: underline; color: #0f172a;">${kuitansiConfig.kepalaSekolah || 'DM. Edy Suprayitno, S.Pd.,Gr'}</p>
                <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKepalaSekolah || '1.197.982'}</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function buildSeragamBukuReportData() {
      const p = (typeof masterSeragamData !== 'undefined' && masterSeragamData.pembagian)
        ? masterSeragamData.pembagian
        : defaultMasterSeragam.pembagian;

      const sList = Array.isArray(seragamDatabase) ? seragamDatabase : [];
      let omzetSeragam = 0, hppSeragam = 0;
      sList.forEach(item => {
        omzetSeragam += (parseFloat(item.jual !== undefined ? item.jual : item.hargaJual) || 0);
        hppSeragam += (parseFloat(item.totalHpp) || ((parseFloat(item.dasar) || 0) + (parseFloat(item.prodiVal) || 0) + (parseFloat(item.rompi) || 0) + (parseFloat(item.celana) || 0) + (parseFloat(item.tsVal) || 0)));
      });
      const labaKotorSeragam = omzetSeragam - hppSeragam;
      const cashbackPctSeragam = (p.cashbackPct !== undefined && p.cashbackPct !== null && !isNaN(Number(p.cashbackPct))) ? Number(p.cashbackPct) : 15;
      const cashbackSeragam = hppSeragam * (cashbackPctSeragam / 100);
      const extraFromKas = typeof getSeragamExtraExpensesFromKas === 'function' ? getSeragamExtraExpensesFromKas() : [];
      const extraManual = typeof loadSeragamExtraExpenses === 'function' ? loadSeragamExtraExpenses() : [];
      const extraExpenses = [...extraFromKas, ...extraManual];
      const totalExtraExpenses = extraExpenses.reduce((acc, it) => acc + (parseFloat(it.jumlah) || 0), 0);
      const labaBersihSeragam = (labaKotorSeragam + cashbackSeragam) - totalExtraExpenses;
      const labaSiapBagiSeragam = Math.max(0, labaKotorSeragam - totalExtraExpenses);

      const kopPct = p.koperasiPct ?? 10;
      const opsPct = p.operasionalPct ?? 10;
      const guruPct = p.guruPct ?? 80;
      const koperasiSeragam = labaSiapBagiSeragam * (kopPct / 100);
      const operasionalSeragam = labaSiapBagiSeragam * (opsPct / 100);
      const guruSeragam = labaSiapBagiSeragam * (guruPct / 100);

      let seragamTagihan = 0, seragamBayar = 0;
      (Array.isArray(requestOrderList) ? requestOrderList : []).filter(ro => ro.kategori === 'Seragam').forEach(ro => {
        seragamTagihan += Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
        seragamBayar += typeof getRoPaidAmount === 'function' ? getRoPaidAmount(ro.id) : 0;
      });
      if (typeof getSeragamNotaTagihanList === 'function') {
        getSeragamNotaTagihanList().forEach(nota => {
          seragamTagihan += Number(nota.totalTagihan) || 0;
          seragamBayar += typeof getRoPaidAmount === 'function' ? getRoPaidAmount(nota.id) : 0;
        });
      }
      const seragamSisaHutang = Math.max(0, seragamTagihan - seragamBayar);

      const bList = Array.isArray(masterPerlengkapanItems) ? masterPerlengkapanItems : [];
      let omzetBuku = 0, modalBuku = 0, bosCount = 0, paidBukuCount = 0, totalQtyBuku = 0;
      bList.forEach(item => {
        const isBos = typeof isBukuBosGratis === 'function' ? isBukuBosGratis(item) : /bos/i.test(item.kategori || '');
        const qty = parseInt(item.qty) || 0;
        totalQtyBuku += qty;
        if (isBos) { bosCount++; return; }
        paidBukuCount++;
        omzetBuku += (parseFloat(item.jual) || 0) * qty;
        modalBuku += (parseFloat(item.modal) || 0) * qty;
      });
      const labaKotorBuku = omzetBuku - modalBuku;
      const cashbackPctBuku = typeof getBukuCashbackPct === 'function' ? getBukuCashbackPct() : 0;
      const cashbackBuku = modalBuku * (cashbackPctBuku / 100);
      const labaBersihBuku = labaKotorBuku + cashbackBuku;
      const koperasiBuku = labaKotorBuku * (kopPct / 100);
      const operasionalBuku = labaKotorBuku * (opsPct / 100);
      const guruBuku = labaKotorBuku * (guruPct / 100);

      let bukuTagihan = 0, bukuBayar = 0;
      (Array.isArray(requestOrderList) ? requestOrderList : []).filter(ro => ro.kategori !== 'Seragam').forEach(ro => {
        bukuTagihan += Number(ro.totalBiaya || (ro.biayaSatuan * ro.qty) || 0);
        bukuBayar += typeof getRoPaidAmount === 'function' ? getRoPaidAmount(ro.id) : 0;
      });
      const bukuSisaHutang = Math.max(0, bukuTagihan - bukuBayar);

      const relatedPengeluaran = (Array.isArray(spmbPengeluaranList) ? spmbPengeluaranList : []).filter(it => {
        const txt = `${it.kat || it.kategori || ''} ${it.desc || it.keterangan || ''} ${it.noRo || ''}`;
        return /seragam|konveksi|vendor|nota|buku|lks|perlengkapan|atribut|ro-/i.test(txt);
      });
      const totalPengeluaranKasTerkait = relatedPengeluaran.reduce((acc, it) => acc + (parseFloat(it.nominal) || 0), 0);

      return {
        p: { kopPct, opsPct, guruPct },
        seragam: {
          siswaCount: sList.length, omzet: omzetSeragam, hpp: hppSeragam, labaKotor: labaKotorSeragam,
          cashbackPct: cashbackPctSeragam, cashback: cashbackSeragam, extraExpenses, totalExtraExpenses,
          labaBersih: labaBersihSeragam, labaSiapBagi: labaSiapBagiSeragam,
          koperasi: koperasiSeragam, operasional: operasionalSeragam, guru: guruSeragam,
          tagihan: seragamTagihan, bayar: seragamBayar, sisaHutang: seragamSisaHutang
        },
        buku: {
          bosCount, paidBukuCount, totalQty: totalQtyBuku, omzet: omzetBuku, modal: modalBuku,
          labaKotor: labaKotorBuku, cashbackPct: cashbackPctBuku, cashback: cashbackBuku,
          labaBersih: labaBersihBuku, koperasi: koperasiBuku, operasional: operasionalBuku, guru: guruBuku,
          tagihan: bukuTagihan, bayar: bukuBayar, sisaHutang: bukuSisaHutang
        },
        relatedPengeluaran, totalPengeluaranKasTerkait,
        gabungan: {
          omzet: omzetSeragam + omzetBuku, hppModal: hppSeragam + modalBuku,
          cashback: cashbackSeragam + cashbackBuku, extraExpenses: totalExtraExpenses,
          labaBersih: labaBersihSeragam + labaBersihBuku,
          tagihanVendor: seragamTagihan + bukuTagihan, bayarVendor: seragamBayar + bukuBayar,
          sisaHutangVendor: seragamSisaHutang + bukuSisaHutang
        }
      };
    }

    function renderNeracaSeragamBukuHtml() {
      const d = buildSeragamBukuReportData();
      const s = d.seragam;
      const b = d.buku;
      const g = d.gabungan;
      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      const extraRowsHtml = s.extraExpenses.length > 0
        ? s.extraExpenses.map((ex, i) => `
            <tr>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;padding-left:20px;">${i + 1}. ${ex.keterangan || 'Pengeluaran Sekolah Lain'}</td>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;color:#be123c;font-family:monospace;">- ${formatRupiah(parseFloat(ex.jumlah) || 0)}</td>
            </tr>
          `).join('')
        : `<tr><td colspan="2" style="padding:5px 8px;border:1px solid #e2e8f0;color:#64748b;font-style:italic;">Tidak ada potongan pengeluaran sekolah lain.</td></tr>`;

      const pengRowsHtml = d.relatedPengeluaran.length > 0
        ? d.relatedPengeluaran.map((it, idx) => `
            <tr>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:center;">${idx + 1}</td>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;">${it.tgl || it.tanggal || '-'}</td>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;font-weight:bold;">${it.kat || it.kategori || '-'}</td>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;">${it.desc || it.keterangan || '-'}</td>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;">${it.verif || '-'}</td>
              <td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:bold;color:#be123c;">${formatRupiah(parseFloat(it.nominal) || 0)}</td>
            </tr>
          `).join('')
        : `<tr><td colspan="6" style="padding:8px;border:1px solid #e2e8f0;text-align:center;color:#64748b;font-style:italic;">Belum ada transaksi pengeluaran kas terkait Seragam &amp; Buku di Buku Kas SPMB.</td></tr>`;

      return `
        <div style="font-family:Arial,sans-serif;color:#0f172a;font-size:11px;line-height:1.45;">
          ${buildOfficialDocumentKopHtml()}
          <div style="text-align:center;margin-bottom:14px;">
            <h2 style="margin:0;font-size:15px;font-weight:900;text-transform:uppercase;text-decoration:underline;">LAPORAN KHUSUS NERACA ARUS KAS, LABA &amp; PENGELUARAN SERAGAM DAN BUKU</h2>
            <p style="margin:3px 0 0;font-size:11px;color:#475569;">Tahun Ajaran 2026/2027 &bull; Dicetak pada: ${todayStr}</p>
          </div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;">
            <div style="background:#eef2ff;border:1px solid #c7d2fe;padding:8px 10px;border-radius:8px;">
              <div style="font-size:9px;font-weight:bold;color:#3730a3;text-transform:uppercase;">Total Omzet Seragam + Buku</div>
              <div style="font-size:13px;font-weight:900;color:#1e1b4b;font-family:monospace;">${formatRupiah(g.omzet)}</div>
            </div>
            <div style="background:#fff1f2;border:1px solid #fecdd3;padding:8px 10px;border-radius:8px;">
              <div style="font-size:9px;font-weight:bold;color:#9f1239;text-transform:uppercase;">Total HPP / Modal Beli</div>
              <div style="font-size:13px;font-weight:900;color:#881337;font-family:monospace;">${formatRupiah(g.hppModal)}</div>
            </div>
            <div style="background:#ecfdf5;border:1px solid #a7f3d0;padding:8px 10px;border-radius:8px;">
              <div style="font-size:9px;font-weight:bold;color:#065f46;text-transform:uppercase;">Total Laba Bersih (+Cashback - Potongan)</div>
              <div style="font-size:13px;font-weight:900;color:#064e3b;font-family:monospace;">${formatRupiah(g.labaBersih)}</div>
            </div>
            <div style="background:#fffbeb;border:1px solid #fde68a;padding:8px 10px;border-radius:8px;">
              <div style="font-size:9px;font-weight:bold;color:#92400e;text-transform:uppercase;">Sisa Hutang Vendor (Seragam+Buku)</div>
              <div style="font-size:13px;font-weight:900;color:#78350f;font-family:monospace;">${formatRupiah(g.sisaHutangVendor)}</div>
            </div>
          </div>

          <h3 style="margin:12px 0 6px;font-size:12px;font-weight:900;color:#1e3a8a;border-left:4px solid #4f46e5;padding-left:8px;">I. PERHITUNGAN LABA, POTONGAN &amp; TAGIHAN VENDOR SERAGAM (${s.siswaCount} Siswa)</h3>
          <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
            <thead><tr style="background:#f1f5f9;"><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Komponen Perhitungan Sektor Seragam</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;width:180px;">Nominal (Rp)</th></tr></thead>
            <tbody>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">1. Total Penjualan Paket Seragam (Omzet)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:bold;">${formatRupiah(s.omzet)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">2. Total HPP Belanja Seragam (Dasar + Prodi + Rompi/Celana + TS)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#be123c;">- ${formatRupiah(s.hpp)}</td></tr>
              <tr style="background:#f8fafc;"><td style="padding:5px 8px;border:1px solid #e2e8f0;font-weight:bold;">3. Laba Kotor (Omzet - Total HPP Belanja)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:bold;">${formatRupiah(s.labaKotor)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">4. Tambahan Cashback Vendor (${s.cashbackPct}% dari Total HPP)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#b45309;font-weight:bold;">+ ${formatRupiah(s.cashback)}</td></tr>
              <tr style="background:#fff1f2;"><td colspan="2" style="padding:5px 8px;border:1px solid #e2e8f0;font-weight:bold;color:#9f1239;">5. Pengeluaran Sekolah Lain (Mengambil dari Keuntungan Seragam):</td></tr>
              ${extraRowsHtml}
              <tr style="background:#ecfdf5;"><td style="padding:6px 8px;border:1px solid #a7f3d0;font-weight:900;color:#065f46;">6. KEUNTUNGAN BERSIH SERAGAM ((Omzet - HPP) + Cashback - Pengeluaran Lain)</td><td style="padding:6px 8px;border:1px solid #a7f3d0;text-align:right;font-family:monospace;font-weight:900;color:#065f46;">${formatRupiah(s.labaBersih)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">7. Alokasi Pembagian (Dasar Siap Bagi: ${formatRupiah(s.labaSiapBagi)}) &rarr; Koperasi ${d.p.kopPct}% (${formatRupiah(s.koperasi)}) | Tim ${d.p.opsPct}% (${formatRupiah(s.operasional)}) | Guru/Staff ${d.p.guruPct}% (${formatRupiah(s.guru)})</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;">${formatRupiah(s.labaSiapBagi)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">8. Tagihan Vendor Seragam (RO + Nota Masuk): <b>${formatRupiah(s.tagihan)}</b> | Sudah Dibayar: <b>${formatRupiah(s.bayar)}</b></td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#be123c;font-weight:bold;">Sisa: ${formatRupiah(s.sisaHutang)}</td></tr>
            </tbody>
          </table>

          <h3 style="margin:12px 0 6px;font-size:12px;font-weight:900;color:#92400e;border-left:4px solid #d97706;padding-left:8px;">II. PERHITUNGAN MARGIN BUKU &amp; ATRIBUT (${b.bosCount} Item BOS Gratis, ${b.paidBukuCount} Item Berbayar, Qty Terjual: ${b.totalQty})</h3>
          <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
            <thead><tr style="background:#f1f5f9;"><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Komponen Perhitungan Sektor Buku &amp; LKS</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;width:180px;">Nominal (Rp)</th></tr></thead>
            <tbody>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">1. Buku Paket BOS (Status Gratis / Hak Siswa, tidak mengurangi penjualan)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#059669;font-weight:bold;">Rp 0 (Gratis BOS)</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">2. Total Penjualan Buku LKS &amp; Atribut ke Siswa (Omzet)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:bold;">${formatRupiah(b.omzet)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">3. Total Modal Beli LKS &amp; Atribut (Mengurangi Penjualan Siswa)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#be123c;">- ${formatRupiah(b.modal)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">4. Tambahan Cashback Vendor Buku (${b.cashbackPct}% dari Modal Beli)</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#b45309;font-weight:bold;">+ ${formatRupiah(b.cashback)}</td></tr>
              <tr style="background:#ecfdf5;"><td style="padding:6px 8px;border:1px solid #a7f3d0;font-weight:900;color:#065f46;">5. KEUNTUNGAN BERSIH BUKU ((Omzet - Modal) + Cashback)</td><td style="padding:6px 8px;border:1px solid #a7f3d0;text-align:right;font-family:monospace;font-weight:900;color:#065f46;">${formatRupiah(b.labaBersih)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">6. Alokasi Pembagian Margin Buku &rarr; Koperasi ${d.p.kopPct}% (${formatRupiah(b.koperasi)}) | Tim ${d.p.opsPct}% (${formatRupiah(b.operasional)}) | Guru/Staff ${d.p.guruPct}% (${formatRupiah(b.guru)})</td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;">${formatRupiah(b.labaKotor)}</td></tr>
              <tr><td style="padding:5px 8px;border:1px solid #e2e8f0;">7. Tagihan RO Vendor Buku &amp; Atribut: <b>${formatRupiah(b.tagihan)}</b> | Sudah Dibayar: <b>${formatRupiah(b.bayar)}</b></td><td style="padding:5px 8px;border:1px solid #e2e8f0;text-align:right;font-family:monospace;color:#be123c;font-weight:bold;">Sisa: ${formatRupiah(b.sisaHutang)}</td></tr>
            </tbody>
          </table>

          <h3 style="margin:12px 0 6px;font-size:12px;font-weight:900;color:#9f1239;border-left:4px solid #e11d48;padding-left:8px;">III. DAFTAR PENGELUARAN KAS SPMB TERKAIT SERAGAM &amp; BUKU</h3>
          <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
            <thead><tr style="background:#f1f5f9;"><th style="padding:6px 8px;border:1px solid #cbd5e1;width:28px;text-align:center;">No</th><th style="padding:6px 8px;border:1px solid #cbd5e1;width:85px;">Tanggal</th><th style="padding:6px 8px;border:1px solid #cbd5e1;">Kategori Pos</th><th style="padding:6px 8px;border:1px solid #cbd5e1;">Uraian / Keterangan</th><th style="padding:6px 8px;border:1px solid #cbd5e1;width:110px;">Metode</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;width:120px;">Nominal (Rp)</th></tr></thead>
            <tbody>
              ${pengRowsHtml}
              <tr style="background:#fff1f2;font-weight:900;">
                <td colspan="5" style="padding:6px 8px;border:1px solid #fecdd3;text-align:right;">TOTAL PENGELUARAN KAS TERKAIT SERAGAM &amp; BUKU:</td>
                <td style="padding:6px 8px;border:1px solid #fecdd3;text-align:right;font-family:monospace;color:#be123c;">${formatRupiah(d.totalPengeluaranKasTerkait)}</td>
              </tr>
            </tbody>
          </table>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;text-align:center;margin-top:24px;">
            <div><p style="margin:0;">Mengetahui,<br><strong>Kepala Sekolah</strong></p><div style="height:56px;"></div><p style="margin:0;font-weight:bold;text-decoration:underline;">${kuitansiConfig.kepalaSekolah || 'Kepala SMK Muhammadiyah Denpasar'}</p></div>
            <div><p style="margin:0;">Denpasar, ${todayStr}<br><strong>Bendahara / Penanggung Jawab SPMB</strong></p><div style="height:56px;"></div><p style="margin:0;font-weight:bold;text-decoration:underline;">${kuitansiConfig.bendahara || 'Bendahara SPMB'}</p></div>
          </div>
        </div>
      `;
    }

    // --- BAST SERAH TERIMA UANG KAS HARIAN (BENDAHARA SPMB -> BENDAHARA SEKOLAH) ---
    function loadBastKasList() {
      try {
        const raw = localStorage.getItem('smkm_bast_kas_list');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }

    function saveBastKasList(list) {
      try { localStorage.setItem('smkm_bast_kas_list', JSON.stringify(list)); } catch (e) {}
    }

    function normalizeDateToIso(str) {
      if (!str) return '';
      const s = String(str).trim();
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
      const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
      if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      return '';
    }

    function openModalBastKasHarian() {
      const tglInp = document.getElementById('bastTanggalInput');
      const todayIso = new Date().toISOString().slice(0, 10);
      if (tglInp && !tglInp.value) tglInp.value = todayIso;
      const penInp = document.getElementById('bastPenyerahInput');
      if (penInp && typeof kuitansiConfig !== 'undefined' && kuitansiConfig.bendahara) {
        penInp.value = kuitansiConfig.bendahara;
      }
      recalcBastKasByDate();
      renderBastHistoryTable();
      openModal('modalBastKasHarian');
      safeCreateIcons();
    }

    function collectBastTransactionsForDate(isoDate) {
      let tunaiSum = 0, bankSum = 0, tunaiCount = 0, bankCount = 0;
      const payers = [];
      (Array.isArray(kuitansiList) ? kuitansiList : []).forEach(k => {
        if (normalizeDateToIso(k.tgl) !== isoDate) return;
        const nom = parseFloat(k.bayar !== undefined ? k.bayar : (k.total || k.nominal)) || 0;
        if (nom <= 0) return;
        const isBank = /transfer|bank|qris|muamalat/i.test(k.metode || '');
        if (isBank) { bankSum += nom; bankCount++; }
        else { tunaiSum += nom; tunaiCount++; }
        payers.push({ nama: k.nama || '-', no: k.no || '-', metode: k.metode || 'Tunai', nominal: nom });
      });
      (Array.isArray(spmbPemasukanLainList) ? spmbPemasukanLainList : []).forEach(it => {
        if (normalizeDateToIso(it.tgl) !== isoDate) return;
        const nom = parseFloat(it.nominal) || 0;
        if (nom <= 0) return;
        const isBank = /transfer|bank|rekening|muamalat/i.test(it.verif || '');
        if (isBank) { bankSum += nom; bankCount++; }
        else { tunaiSum += nom; tunaiCount++; }
        payers.push({ nama: it.desc || it.kat || 'Pemasukan Lain', no: 'KAS-LAIN', metode: it.verif || 'Tunai', nominal: nom });
      });
      return { tunaiSum, bankSum, tunaiCount, bankCount, payers };
    }

    function recalcBastKasByDate() {
      const isoDate = document.getElementById('bastTanggalInput')?.value || new Date().toISOString().slice(0, 10);
      const list = loadBastKasList();
      const seq = String(list.filter(x => x.tanggal === isoDate).length + 1).padStart(3, '0');
      const noInp = document.getElementById('bastNomorInput');
      if (noInp) noInp.value = `BAST-KAS/SPMB/${isoDate}/${seq}`;

      const data = collectBastTransactionsForDate(isoDate);
      const tunaiInp = document.getElementById('bastTunaiInput');
      const bankInp = document.getElementById('bastBankInput');
      if (tunaiInp) tunaiInp.value = data.tunaiSum;
      if (bankInp) bankInp.value = data.bankSum;

      const tunaiInfo = document.getElementById('bastTunaiCountInfo');
      if (tunaiInfo) tunaiInfo.textContent = `${data.tunaiCount} transaksi tunai pada tanggal ${isoDate}`;
      const bankInfo = document.getElementById('bastBankCountInfo');
      if (bankInfo) bankInfo.textContent = `${data.bankCount} transaksi transfer pada tanggal ${isoDate}`;
    }

    function saveBastKasHarian(andPrint) {
      const tanggal = document.getElementById('bastTanggalInput')?.value || new Date().toISOString().slice(0, 10);
      const nomor = document.getElementById('bastNomorInput')?.value?.trim() || `BAST-KAS/SPMB/${tanggal}/001`;
      const penyerah = document.getElementById('bastPenyerahInput')?.value?.trim() || 'Bendahara SPMB';
      const penerima = document.getElementById('bastPenerimaInput')?.value?.trim() || 'Bendahara Sekolah';
      const ketua = document.getElementById('bastKetuaInput')?.value?.trim() || 'Ronny Irvano';
      const tunai = Math.max(0, parseFloat(document.getElementById('bastTunaiInput')?.value) || 0);
      const bank = Math.max(0, parseFloat(document.getElementById('bastBankInput')?.value) || 0);
      const catatan = document.getElementById('bastCatatanInput')?.value?.trim() || '-';

      if (tunai <= 0 && bank <= 0) {
        if (!confirm('Nominal tunai dan transfer masih Rp 0. Tetap simpan BAST?')) return;
      }

      const payers = collectBastTransactionsForDate(tanggal).payers;
      const rec = {
        id: 'BAST-' + Date.now(),
        tanggal, nomor, penyerah, penerima, ketua, tunai, bank, catatan, payers,
        createdAt: new Date().toISOString()
      };
      const list = loadBastKasList();
      list.unshift(rec);
      saveBastKasList(list);

      const autoCatat = document.getElementById('bastAutoCatatKasKeluar')?.checked !== false;
      if (autoCatat && tunai > 0 && Array.isArray(spmbPengeluaranList)) {
        const newPengId = spmbPengeluaranList.length > 0 ? Math.max(...spmbPengeluaranList.map(p => Number(p.id) || 0)) + 1 : 1;
        spmbPengeluaranList.unshift({
          id: newPengId,
          bastId: rec.id,
          tgl: tanggal,
          kat: 'Setoran Kas Harian ke Bendahara Sekolah (BAST)',
          desc: `BAST Setor Kas Harian (${nomor}) ke ${penerima}${catatan && catatan !== '-' ? ' — ' + catatan : ''}`,
          nominal: tunai,
          verif: 'Kas Tunai Bendahara',
          noRo: ''
        });
        if (typeof saveSpmbPengeluaran === 'function') saveSpmbPengeluaran();
        if (typeof renderPengeluaranTable === 'function') renderPengeluaranTable();
        if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
      }

      renderBastHistoryTable();

      if (andPrint) {
        printBastRecord(rec);
      } else {
        alert(`BAST "${nomor}" berhasil disimpan${autoCatat && tunai > 0 ? ' dan otomatis tercatat di Kas Keluar SPMB (Laci Tunai berkurang ' + formatRupiah(tunai) + ')' : ''}!`);
      }
    }

    function renderBastHistoryTable() {
      const tbody = document.getElementById('bastHistoryTableBody');
      if (!tbody) return;
      const list = loadBastKasList();
      if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="py-4 text-center text-slate-400 italic">Belum ada riwayat BAST serah terima uang kas harian.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(rec => `
        <tr class="hover:bg-slate-50">
          <td class="py-2 px-3 font-mono">${rec.tanggal}</td>
          <td class="py-2 px-3 font-mono font-bold text-teal-800">${rec.nomor}</td>
          <td class="py-2 px-3 font-semibold text-slate-800">${rec.penerima}</td>
          <td class="py-2 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(rec.tunai)}</td>
          <td class="py-2 px-3 text-right font-mono-num font-semibold text-indigo-700">${formatRupiah(rec.bank)}</td>
          <td class="py-2 px-3 text-center">
            <div class="inline-flex items-center gap-1">
              <button type="button" onclick="printBastById('${rec.id}')" title="Cetak BAST" class="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg"><i data-lucide="printer" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="deleteBastById('${rec.id}')" title="Hapus" class="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          </td>
        </tr>
      `).join('');
      safeCreateIcons();
    }

    function printBastById(id) {
      const rec = loadBastKasList().find(x => x.id === id);
      if (rec) printBastRecord(rec);
    }

    function deleteBastById(id) {
      if (!confirm('Hapus riwayat BAST ini? (Catatan setoran terkait di Pengeluaran SPMB juga akan dihapus)')) return;
      const list = loadBastKasList().filter(x => x.id !== id);
      saveBastKasList(list);
      if (Array.isArray(spmbPengeluaranList)) {
        const beforeLen = spmbPengeluaranList.length;
        spmbPengeluaranList = spmbPengeluaranList.filter(p => p.bastId !== id);
        if (spmbPengeluaranList.length !== beforeLen) {
          if (typeof saveSpmbPengeluaran === 'function') saveSpmbPengeluaran();
          if (typeof renderPengeluaranTable === 'function') renderPengeluaranTable();
          if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
        }
      }
      renderBastHistoryTable();
    }

    function printBastRecord(rec) {
      const tglText = new Date(rec.tanggal + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const payersHtml = (rec.payers && rec.payers.length > 0)
        ? rec.payers.map((p, i) => `
            <tr>
              <td style="text-align:center;">${i + 1}</td>
              <td style="font-family:monospace;">${p.no}</td>
              <td><b>${p.nama}</b></td>
              <td>${p.metode}</td>
              <td style="text-align:right;font-family:monospace;font-weight:bold;">${formatRupiah(p.nominal)}</td>
            </tr>
          `).join('')
        : '<tr><td colspan="5" style="text-align:center;color:#64748b;font-style:italic;">Setoran manual / rekap saldo harian.</td></tr>';

      const w = window.open('', '_blank', 'width=920,height=720');
      if (!w) return alert('Izinkan pop-up untuk mencetak BAST.');
      w.document.write(`<!DOCTYPE html><html><head><title>BAST Kas Harian - ${rec.nomor}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; padding: 28px; font-size: 12px; line-height: 1.5; }
          .title { text-align: center; margin: 14px 0; }
          .title h2 { margin: 0; font-size: 16px; text-decoration: underline; }
          table { width: 100%; border-collapse: collapse; margin: 12px 0; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
          th { background: #f1f5f9; font-size: 11px; }
          .box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 6px; margin: 10px 0; }
          .signs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; text-align: center; margin-top: 28px; }
          .space { height: 60px; }
          @media print { body { padding: 12px; } }
        </style></head><body>
        ${typeof buildOfficialDocumentKopHtml === 'function' ? buildOfficialDocumentKopHtml() : ''}
        <div class="title">
          <h2>BERITA ACARA SERAH TERIMA (BAST) UANG KAS HARIAN SPMB</h2>
          <div style="font-family:monospace;font-weight:bold;margin-top:3px;">Nomor: ${rec.nomor}</div>
        </div>
        <p>Pada hari ini <b>${tglText}</b>, bertempat di SMK Muhammadiyah Denpasar, telah dilaksanakan serah terima uang kas harian penerimaan siswa baru (SPMB) antara:</p>
        <div class="box">
          <div><b>1. PIHAK PERTAMA (Yang Menyerahkan):</b> ${rec.penyerah} — <i>Bendahara SPMB</i></div>
          <div><b>2. PIHAK KEDUA (Yang Menerima):</b> ${rec.penerima} — <i>Bendahara Sekolah</i></div>
        </div>
        <table>
          <thead><tr><th>Rincian Dana Serah Terima Harian</th><th style="text-align:right;width:180px;">Nominal (Rp)</th></tr></thead>
          <tbody>
            <tr><td><b>1. Uang Tunai Fisik Diserahkan</b> (dari Laci Kasir Bendahara SPMB)</td><td style="text-align:right;font-family:monospace;font-weight:bold;font-size:13px;">${formatRupiah(rec.tunai)}</td></tr>
            <tr><td>2. Informasi Mutasi Masuk via Transfer Bank Muamalat (7510035364)</td><td style="text-align:right;font-family:monospace;">${formatRupiah(rec.bank)}</td></tr>
            <tr style="background:#f8fafc;"><td><b>Catatan / Rincian Pecahan:</b> ${rec.catatan || '-'}</td><td style="text-align:right;font-family:monospace;font-weight:bold;">Total Harian: ${formatRupiah(rec.tunai + rec.bank)}</td></tr>
          </tbody>
        </table>
        <div style="font-weight:bold;margin-top:12px;">Lampiran Transaksi Penerimaan Tanggal ${rec.tanggal}:</div>
        <table>
          <thead><tr><th style="width:30px;text-align:center;">No</th><th style="width:110px;">No. Kuitansi</th><th>Nama Siswa / Keterangan</th><th style="width:180px;">Metode</th><th style="text-align:right;width:120px;">Nominal</th></tr></thead>
          <tbody>${payersHtml}</tbody>
        </table>
        <p>Demikian Berita Acara Serah Terima ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagai bukti pertanggungjawaban keuangan harian.</p>
        <div class="signs">
          <div>Yang Menyerahkan,<br><b>Bendahara SPMB</b><div class="space"></div><b>( ${rec.penyerah} )</b></div>
          <div>Mengetahui,<br><b>Ketua Panitia SPMB</b><div class="space"></div><b>( ${rec.ketua} )</b></div>
          <div>Yang Menerima,<br><b>Bendahara Sekolah</b><div class="space"></div><b>( ${rec.penerima} )</b></div>
        </div>
        <script>window.onload = function(){ window.print(); };<\/script>
      </body></html>`);
      w.document.close();
    }

    function printNeracaKeuangan() {
      const docPreview = document.getElementById('neracaDocumentPreview');
      const printableArea = document.getElementById('printableArea');
      if (!docPreview || !printableArea) {
        window.print();
        return;
      }

      printableArea.innerHTML = docPreview.innerHTML;
      printableArea.classList.remove('hidden');
      window.print();
      setTimeout(() => {
        printableArea.classList.add('hidden');
      }, 1000);
    }

    function exportNeracaKeuanganCSV() {
      const { monthData, allPeriod } = buildSpmbMonthlyFinancialSummary();
      let csvContent = '\uFEFF';

      if (currentNeracaTab === 'seragam-buku') {
        const d = buildSeragamBukuReportData();
        csvContent += 'LAPORAN KHUSUS NERACA ARUS KAS LABA & PENGELUARAN SERAGAM DAN BUKU\r\n';
        csvContent += (kuitansiConfig.sekolah || 'SMK MUHAMMADIYAH DENPASAR') + '\r\n\r\n';
        csvContent += 'Sektor,Komponen,Nominal (Rp)\r\n';
        csvContent += `Seragam,"Total Omzet Penjualan",${d.seragam.omzet}\r\n`;
        csvContent += `Seragam,"Total HPP Belanja",${d.seragam.hpp}\r\n`;
        csvContent += `Seragam,"Laba Kotor (Omzet - HPP)",${d.seragam.labaKotor}\r\n`;
        csvContent += `Seragam,"Cashback Vendor (${d.seragam.cashbackPct}%)",${d.seragam.cashback}\r\n`;
        csvContent += `Seragam,"Total Pengeluaran Sekolah Lain",${d.seragam.totalExtraExpenses}\r\n`;
        csvContent += `Seragam,"Keuntungan Bersih Seragam",${d.seragam.labaBersih}\r\n`;
        csvContent += `Seragam,"Tagihan Vendor Seragam",${d.seragam.tagihan}\r\n`;
        csvContent += `Seragam,"Sudah Dibayar Vendor Seragam",${d.seragam.bayar}\r\n`;
        csvContent += `Seragam,"Sisa Hutang Vendor Seragam",${d.seragam.sisaHutang}\r\n`;
        csvContent += `Buku,"Total Omzet LKS & Atribut (BOS Gratis = 0)",${d.buku.omzet}\r\n`;
        csvContent += `Buku,"Total Modal Beli LKS & Atribut",${d.buku.modal}\r\n`;
        csvContent += `Buku,"Cashback Vendor Buku (${d.buku.cashbackPct}%)",${d.buku.cashback}\r\n`;
        csvContent += `Buku,"Keuntungan Bersih Buku",${d.buku.labaBersih}\r\n`;
        csvContent += `Buku,"Tagihan Vendor Buku",${d.buku.tagihan}\r\n`;
        csvContent += `Buku,"Sudah Dibayar Vendor Buku",${d.buku.bayar}\r\n`;
        csvContent += `Buku,"Sisa Hutang Vendor Buku",${d.buku.sisaHutang}\r\n`;
        csvContent += `Gabungan,"Total Pengeluaran Kas SPMB Terkait Seragam & Buku",${d.totalPengeluaranKasTerkait}\r\n`;
      } else if (currentNeracaTab === 'komparasi') {
        csvContent += 'REKAPITULASI KOMPARASI ARUS KAS SPMB 2026/2027 PER BULAN\r\n';
        csvContent += (kuitansiConfig.sekolah || 'SMK MUHAMMADIYAH DENPASAR') + '\r\n\r\n';
        csvContent += 'No,Periode Bulan,Saldo Awal (Rp),Penerimaan Siswa (Rp),Pemasukan Non-Siswa (Rp),Total Kas Masuk (Rp),Beban Seragam HPP (Rp),Beban Ops SPMB (Rp),Total Beban (Rp),Surplus/Defisit (Rp),Saldo Akhir Kas (Rp),Margin (%)\r\n';

        SPMB_FINANCIAL_MONTHS.forEach((m, idx) => {
          const item = monthData[m];
          const margin = item.totKasMasuk > 0 ? ((item.surplusDefisit / item.totKasMasuk) * 100).toFixed(1) : 0;
          csvContent += `"${idx + 1}","${item.monthName}",${item.saldoAwal},${item.totSiswa},${item.totPemasukanLain},${item.totKasMasuk},${item.totSeragamHpp},${item.totPengeluaranOps},${item.totBebanKeluar},${item.surplusDefisit},${item.saldoAkhir},"${margin}%"\r\n`;
        });

        const grandMargin = allPeriod.totKasMasuk > 0 ? ((allPeriod.surplusDefisit / allPeriod.totKasMasuk) * 100).toFixed(1) : 0;
        csvContent += `"","TOTAL AKUMULASI",0,${allPeriod.totSiswa},${allPeriod.totPemasukanLain},${allPeriod.totKasMasuk},${allPeriod.totSeragamHpp},${allPeriod.totPengeluaranOps},${allPeriod.totBebanKeluar},${allPeriod.surplusDefisit},${allPeriod.saldoAkhir},"${grandMargin}%"\r\n`;
      } else {
        const summary = currentNeracaMonth === 'all' ? allPeriod : (monthData[currentNeracaMonth] || allPeriod);
        csvContent += `LAPORAN NERACA ARUS KAS & REALISASI KEUANGAN SPMB 2026/2027\r\n`;
        csvContent += (kuitansiConfig.sekolah || 'SMK MUHAMMADIYAH DENPASAR') + '\r\n';
        csvContent += `Periode: ${summary.monthName}\r\n\r\n`;

        csvContent += '1. ARUS KAS MASUK - SISWA\r\n';
        csvContent += 'No,Tanggal,No Bukti,Nama Siswa,Prodi,Uraian,Metode,Nominal (Rp)\r\n';
        (summary.siswaTx || []).forEach((tx, idx) => {
          csvContent += `"${idx + 1}","${tx.tgl}","${tx.noBukti}","${tx.nama}","${tx.prodi}","${tx.uraian.replace(/"/g, '""')}","${tx.metode}",${tx.nominal}\r\n`;
        });
        csvContent += `,"SUBTOTAL SISWA",,,,,,,${summary.totSiswa}\r\n\r\n`;

        csvContent += '2. ARUS KAS MASUK - NON SISWA & PETTY CASH\r\n';
        csvContent += 'No,Tanggal,No Bukti,Kategori Pos,Uraian,Metode,Nominal (Rp)\r\n';
        (summary.pemasukanTx || []).forEach((tx, idx) => {
          csvContent += `"${idx + 1}","${tx.tgl}","${tx.noBukti}","${tx.kat}","${tx.uraian.replace(/"/g, '""')}","${tx.metode}",${tx.nominal}\r\n`;
        });
        csvContent += `,"SUBTOTAL NON-SISWA",,,,,${summary.totPemasukanLain}\r\n`;
        csvContent += `,"TOTAL ARUS KAS MASUK",,,,,${summary.totKasMasuk}\r\n\r\n`;

        csvContent += '3. ARUS KAS KELUAR - BEBAN SERAGAM (HPP)\r\n';
        csvContent += 'No,Tanggal,No Bukti,Nama Siswa,Prodi,Uraian Seragam,Vendor,Nominal (Rp)\r\n';
        (summary.seragamTx || []).forEach((tx, idx) => {
          csvContent += `"${idx + 1}","${tx.tgl}","${tx.noBukti}","${tx.nama}","${tx.prodi}","${tx.uraian.replace(/"/g, '""')}","${tx.vendor}",${tx.nominal}\r\n`;
        });
        csvContent += `,"SUBTOTAL SERAGAM",,,,,,,${summary.totSeragamHpp}\r\n\r\n`;

        csvContent += '4. ARUS KAS KELUAR - BEBAN OPERASIONAL SPMB\r\n';
        csvContent += 'No,Tanggal,No Bukti,Kategori Beban,Uraian Kebutuhan,Metode,Nominal (Rp)\r\n';
        (summary.pengeluaranTx || []).forEach((tx, idx) => {
          csvContent += `"${idx + 1}","${tx.tgl}","${tx.noBukti}","${tx.kat}","${tx.uraian.replace(/"/g, '""')}","${tx.metode}",${tx.nominal}\r\n`;
        });
        csvContent += `,"SUBTOTAL OPERASIONAL",,,,,${summary.totPengeluaranOps}\r\n`;
        csvContent += `,"TOTAL BEBAN KELUAR",,,,,${summary.totBebanKeluar}\r\n\r\n`;

        csvContent += '5. REKONSILIASI AKHIR\r\n';
        csvContent += `Saldo Awal,,,,,${summary.saldoAwal}\r\n`;
        csvContent += `Total Kas Masuk (+),,,,,${summary.totKasMasuk}\r\n`;
        csvContent += `Total Kas Keluar (-),,,,,${summary.totBebanKeluar}\r\n`;
        csvContent += `Surplus / (Defisit),,,,,${summary.surplusDefisit}\r\n`;
        csvContent += `Saldo Kas Akhir,,,,,${summary.saldoAkhir}\r\n`;
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      const fileName = `Neraca_Keuangan_SPMB_${currentNeracaMonth}_${currentNeracaTab}.csv`;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // ------------------------------------------
    // I. DATABASE SISWA & ALUMNI
    // (Dikelola terpusat pada Aplikasi SIM Kesiswaan & BKK Tracer Alumni)
    // ------------------------------------------
    function filterDatabaseCategory(cat) {}
    function renderDatabaseStudents() {}
    function luluskanKelasXII() {}
    function openEditStudentModal(nis) {}
    function saveEditedStudent(e) { if (e && e.preventDefault) e.preventDefault(); }
    function deleteMasterStudent(nis) {}

    // ------------------------------------------
    // K. RENDER VIEW 4: KOORDINATOR PERLENGKAPAN
    // ------------------------------------------
    // Helper untuk HPP Dasar Total
    function getMasterDasarTotal(lp) {
      if (!masterSeragamData.hppDasarItems || !masterSeragamData.hppDasarItems[lp]) return lp === 'L' ? 1175500 : 1266500;
      return masterSeragamData.hppDasarItems[lp].reduce((acc, it) => acc + (parseFloat(it.harga) || 0), 0);
    }

    function switchPerlengkapanTab(tab) {
      ['seragam', 'master-seragam', 'buku', 'tanda-terima-buku', 'order'].forEach(t => {
        const el = document.getElementById(`sub-per-${t}`);
        const btn = document.getElementById(`btn-per-${t}`);
        if (el) el.classList.add('hidden');
        if (btn) btn.className = "px-3.5 py-1.5 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs hover:bg-slate-50";
      });
      const activeEl = document.getElementById(`sub-per-${tab}`);
      const activeBtn = document.getElementById(`btn-per-${tab}`);
      if (activeEl) activeEl.classList.remove('hidden');
      if (activeBtn) activeBtn.className = "px-3.5 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs";

      if (tab === 'seragam') {
        renderSeragamTable();
        calculateSeragamSummary();
      } else if (tab === 'master-seragam') {
        renderMasterSeragamView();
      } else if (tab === 'buku') {
        renderPerlengkapanMasterTable();
      } else if (tab === 'tanda-terima-buku') {
        renderBukuReceiptTab();
      } else if (tab === 'order') {
        renderRequestOrderTable();
      }
      safeCreateIcons();
    }

    // --- KATALOG BUKU (EDITABLE & PERHITUNGAN MARGIN MODEL SERAGAM) ---
    function isBukuBosGratis(item) {
      return /bos/i.test((item && item.kategori) || '');
    }

    function getBukuCashbackPct() {
      try {
        const raw = localStorage.getItem('smkm_buku_cashback_pct');
        if (raw !== null && raw !== '' && !isNaN(Number(raw))) {
          return Math.min(100, Math.max(0, Number(raw)));
        }
      } catch (e) {}
      return 0;
    }

    function updateBukuCashbackPctLive(val) {
      const pct = Math.min(100, Math.max(0, parseFloat(val) || 0));
      try { localStorage.setItem('smkm_buku_cashback_pct', String(pct)); } catch (e) {}
      calculateBukuSummary();
    }

    function syncBukuQtyFromPaidStudents() {
      const paid = (Array.isArray(spmbStudents) ? spmbStudents : []).filter(s => {
        if (s.statusSiswa === 'mundur') return false;
        const bayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        return bayar > 0;
      });
      const countTotal = paid.length;
      const countByProdi = {
        DKV: paid.filter(s => (s.prodi || '').toUpperCase() === 'DKV').length,
        KUL: paid.filter(s => (s.prodi || '').toUpperCase() === 'KUL').length,
        HTL: paid.filter(s => (s.prodi || '').toUpperCase() === 'HTL').length
      };
      masterPerlengkapanItems.forEach(item => {
        const p = (item.peruntukan || '').toLowerCase();
        if (p.includes('dkv')) item.qty = countByProdi.DKV;
        else if (p.includes('kuliner') || p.includes('kul')) item.qty = countByProdi.KUL;
        else if (p.includes('perhotelan') || p.includes('hotel') || p.includes('htl')) item.qty = countByProdi.HTL;
        else if (p.includes('xi') && !p.includes('x ')) item.qty = item.qty || 0;
        else item.qty = countTotal;
      });
      try { localStorage.setItem('smkm_master_buku', JSON.stringify(masterPerlengkapanItems)); } catch (e) {}
      renderPerlengkapanMasterTable();
      alert(`Qty Terjual berhasil disinkronkan dari ${countTotal} siswa SPMB yang sudah bayar (DKV: ${countByProdi.DKV}, KUL: ${countByProdi.KUL}, HTL: ${countByProdi.HTL}).`);
    }

    function calculateBukuSummary() {
      let totalOmzet = 0;
      let totalModal = 0;

      masterPerlengkapanItems.forEach(item => {
        if (isBukuBosGratis(item)) return; // Buku BOS gratis: modal 0, jual 0
        const modal = parseFloat(item.modal) || 0;
        const jual = parseFloat(item.jual) || 0;
        const qty = parseInt(item.qty) || 0;
        totalOmzet += jual * qty;
        totalModal += modal * qty;
      });

      const labaKotor = totalOmzet - totalModal;
      const cashbackPctVal = getBukuCashbackPct();
      const cashbackVendor = totalModal * (cashbackPctVal / 100);
      const labaBersih = labaKotor + cashbackVendor;

      const inpCb = document.getElementById('bukuCashbackPctInput');
      if (inpCb && document.activeElement !== inpCb) inpCb.value = cashbackPctVal;
      const lblCbSub = document.getElementById('bukuCashbackSubLabel');
      if (lblCbSub) lblCbSub.textContent = `${cashbackPctVal}% dari Total Modal Beli`;

      if (document.getElementById('bukuOmzetDisplay')) document.getElementById('bukuOmzetDisplay').textContent = formatRupiah(totalOmzet);
      if (document.getElementById('bukuModalDisplay')) document.getElementById('bukuModalDisplay').textContent = formatRupiah(totalModal);
      if (document.getElementById('bukuLabaDisplay')) document.getElementById('bukuLabaDisplay').textContent = formatRupiah(labaBersih);
      if (document.getElementById('bukuCashbackDisplay')) document.getElementById('bukuCashbackDisplay').textContent = formatRupiah(cashbackVendor);

      const distCard = document.getElementById('bukuDistributionCard');
      if (distCard) {
        const p = (typeof masterSeragamData !== 'undefined' && masterSeragamData.pembagian) ? masterSeragamData.pembagian : defaultMasterSeragam.pembagian;
        const kopPct = p.koperasiPct ?? 10;
        const opsPct = p.operasionalPct ?? 10;
        const guruPct = p.guruPct ?? 80;
        const pengPct = p.pengurusPct ?? 70;
        const anggPct = p.anggotaPct ?? 30;
        const jmlPengurus = p.jmlPengurus || 7;
        const jmlAnggota = p.jmlAnggota || 8;
        const jmlCashbackOrg = p.jmlCashbackOrg || 14;

        const koperasi = labaKotor * (kopPct / 100);
        const operasional = labaKotor * (opsPct / 100);
        const guruTotal = labaKotor * (guruPct / 100);
        const pengurusTotal = guruTotal * (pengPct / 100);
        const anggotaTotal = guruTotal * (anggPct / 100);
        const pengurusLabaPer = pengurusTotal / jmlPengurus;
        const anggotaLabaPer = anggotaTotal / jmlAnggota;
        const cashbackPer = cashbackVendor / jmlCashbackOrg;

        distCard.innerHTML = `
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 class="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <i data-lucide="pie-chart" class="w-4 h-4 text-emerald-600"></i> Rincian Pembagian Margin Laba &amp; Cashback Buku (Model RAB Seragam)
              </h3>
              <p class="text-xs text-slate-500 mt-0.5">
                Alokasi margin penjualan LKS &amp; atribut (Omzet - Modal Beli; Buku BOS gratis = Rp 0) mengikuti persentase Master Pembagian.
              </p>
            </div>
            <button onclick="switchPerlengkapanTab('master-seragam')" class="text-xs text-amber-700 hover:text-amber-800 font-bold underline flex items-center gap-1">
              Atur Persentase Pembagian <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div class="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl">
              <span class="text-[10px] font-bold text-blue-700 uppercase block mb-1">1. Koperasi Sekolah (${kopPct}%)</span>
              <div class="text-base font-black text-blue-900 font-mono-num">${formatRupiah(koperasi)}</div>
              <span class="text-[10px] text-blue-600">Kas Koperasi Sekolah</span>
            </div>
            <div class="p-3.5 bg-purple-50/70 border border-purple-100 rounded-2xl">
              <span class="text-[10px] font-bold text-purple-700 uppercase block mb-1">2. Operasional Tim (${opsPct}%)</span>
              <div class="text-base font-black text-purple-900 font-mono-num">${formatRupiah(operasional)}</div>
              <span class="text-[10px] text-purple-600">Transport &amp; Logistik Buku</span>
            </div>
            <div class="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl">
              <span class="text-[10px] font-bold text-emerald-700 uppercase block mb-1">3. Guru &amp; Staff (${guruPct}%)</span>
              <div class="text-base font-black text-emerald-900 font-mono-num">${formatRupiah(guruTotal)}</div>
              <span class="text-[10px] text-emerald-600">Total Margin Guru &amp; Staff</span>
            </div>
            <div class="p-3.5 bg-amber-50/70 border border-amber-100 rounded-2xl">
              <span class="text-[10px] font-bold text-amber-700 uppercase block mb-1">4. Cashback Vendor (${cashbackPctVal}%)</span>
              <div class="text-base font-black text-amber-900 font-mono-num">${formatRupiah(cashbackVendor)}</div>
              <span class="text-[10px] text-amber-600">${cashbackPctVal}% dari Total Modal Beli</span>
            </div>
          </div>
          <div class="overflow-x-auto border border-slate-200 rounded-2xl">
            <table class="w-full text-xs text-left">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                  <th class="py-2.5 px-3">Kategori Penerima</th>
                  <th class="py-2.5 px-2 text-center">Porsi (%)</th>
                  <th class="py-2.5 px-2 text-center">Jml Orang</th>
                  <th class="py-2.5 px-3 text-right">Total Bagian Margin</th>
                  <th class="py-2.5 px-3 text-right">Margin / Orang</th>
                  <th class="py-2.5 px-3 text-right">Cashback / Orang</th>
                  <th class="py-2.5 px-3 text-right font-black text-emerald-800 bg-emerald-50/50">Total Diterima / Orang</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 font-medium text-slate-700">
                <tr class="hover:bg-slate-50">
                  <td class="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-indigo-500"></span> Pengurus Inti</td>
                  <td class="py-2.5 px-2 text-center font-bold">${pengPct}% dari Sisa</td>
                  <td class="py-2.5 px-2 text-center font-mono font-bold">${jmlPengurus}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num font-bold">${formatRupiah(pengurusTotal)}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num font-bold text-indigo-700">${formatRupiah(pengurusLabaPer)}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num text-amber-700">${formatRupiah(cashbackPer)}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num font-black text-emerald-800 bg-emerald-50/50">${formatRupiah(pengurusLabaPer + cashbackPer)}</td>
                </tr>
                <tr class="hover:bg-slate-50">
                  <td class="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-400"></span> Anggota Tim</td>
                  <td class="py-2.5 px-2 text-center font-bold">${anggPct}% dari Sisa</td>
                  <td class="py-2.5 px-2 text-center font-mono font-bold">${jmlAnggota}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num font-bold">${formatRupiah(anggotaTotal)}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num font-bold text-indigo-700">${formatRupiah(anggotaLabaPer)}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num text-amber-700">${formatRupiah(cashbackPer)}</td>
                  <td class="py-2.5 px-3 text-right font-mono-num font-black text-emerald-800 bg-emerald-50/50">${formatRupiah(anggotaLabaPer + cashbackPer)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `;
      }
      safeCreateIcons();
    }

    function renderPerlengkapanMasterTable() {
      const tbody = document.getElementById('bukuMasterTableBody');
      const tfoot = document.getElementById('bukuMasterTableFoot');
      if (!tbody) return;
      tbody.innerHTML = '';

      let sumQty = 0, sumModalTotal = 0, sumJualTotal = 0, sumMarginTotal = 0;

      masterPerlengkapanItems.forEach((item, idx) => {
        const isBos = isBukuBosGratis(item);
        const modal = isBos ? 0 : (parseFloat(item.modal) || 0);
        const jual = isBos ? 0 : (parseFloat(item.jual) || 0);
        const laba = isBos ? 0 : (jual - modal);
        const qty = parseInt(item.qty) || 0;
        const totalMargin = laba * qty;

        sumQty += qty;
        sumModalTotal += modal * qty;
        sumJualTotal += jual * qty;
        sumMarginTotal += totalMargin;

        const tr = document.createElement('tr');
        tr.className = isBos ? "hover:bg-emerald-50/30 bg-emerald-50/10" : "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono font-bold text-amber-700">${item.kode}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${item.nama}</td>
          <td class="py-2.5 px-2">
            ${isBos
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">${item.kategori} (Gratis)</span>`
              : `<span class="text-slate-600">${item.kategori}</span>`}
          </td>
          <td class="py-2.5 px-2 text-slate-600">${item.peruntukan}</td>
          <td class="py-2.5 px-3 text-right">
            ${isBos
              ? `<span class="text-[11px] font-bold text-emerald-700 font-mono-num">Rp 0 (BOS)</span>`
              : `<input type="number" step="any" value="${modal}" onchange="updateBukuField(${idx}, 'modal', this.value)" class="w-24 text-right px-2 py-1 border border-slate-300 rounded font-mono-num text-xs">`}
          </td>
          <td class="py-2.5 px-3 text-right">
            ${isBos
              ? `<span class="text-[11px] font-bold text-emerald-700 font-mono-num">Rp 0 (Gratis)</span>`
              : `<input type="number" step="any" value="${jual}" onchange="updateBukuField(${idx}, 'jual', this.value)" class="w-24 text-right px-2 py-1 border border-slate-300 rounded font-mono-num text-xs font-bold text-slate-900">`}
          </td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold ${isBos ? 'text-emerald-600' : (laba >= 0 ? 'text-emerald-700' : 'text-rose-700')}">
            ${isBos ? 'Gratis (BOS)' : formatRupiah(laba)}
          </td>
          <td class="py-2.5 px-2 text-center bg-indigo-50/40 border-x border-indigo-100/60">
            <input type="number" min="0" step="1" value="${qty}" onchange="updateBukuField(${idx}, 'qty', this.value)" class="w-16 text-center px-1.5 py-1 border border-indigo-300 bg-white rounded font-mono font-bold text-xs text-indigo-800">
          </td>
          <td class="py-2.5 px-3 text-right font-mono-num font-black ${totalMargin >= 0 ? 'text-emerald-700' : 'text-rose-700'}">${formatRupiah(totalMargin)}</td>
          <td class="py-2.5 px-2 text-center">
            <input type="number" step="1" value="${item.stok}" onchange="updateBukuField(${idx}, 'stok', this.value)" class="w-16 text-center px-1.5 py-1 border border-slate-300 rounded font-mono font-bold text-xs">
          </td>
          <td class="py-2.5 px-2 text-center">
            <button onclick="deleteBukuItem(${idx})" title="Hapus Item" class="text-rose-500 hover:text-rose-700 p-1"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      if (tfoot) {
        tfoot.innerHTML = `
          <tr>
            <td colspan="4" class="py-2.5 px-3 text-right uppercase text-[10px] tracking-wider text-slate-600">Total Akumulasi Penjualan &amp; Modal LKS/Atribut (BOS = Rp 0):</td>
            <td class="py-2.5 px-3 text-right font-mono-num text-rose-700">${formatRupiah(sumModalTotal)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num text-indigo-700">${formatRupiah(sumJualTotal)}</td>
            <td class="py-2.5 px-3 text-right text-[10px] text-slate-400">-</td>
            <td class="py-2.5 px-2 text-center font-mono font-black text-indigo-800">${sumQty}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-black text-emerald-700">${formatRupiah(sumMarginTotal)}</td>
            <td colspan="2"></td>
          </tr>
        `;
      }
      calculateBukuSummary();
    }

    function updateBukuField(idx, field, val) {
      if (!masterPerlengkapanItems[idx]) return;
      if (field === 'modal' || field === 'jual') {
        masterPerlengkapanItems[idx][field] = parseFloat(val) || 0;
        masterPerlengkapanItems[idx].laba = isBukuBosGratis(masterPerlengkapanItems[idx])
          ? 0
          : ((masterPerlengkapanItems[idx].jual || 0) - (masterPerlengkapanItems[idx].modal || 0));
      } else if (field === 'stok') {
        masterPerlengkapanItems[idx].stok = parseInt(val) || 0;
      } else if (field === 'qty') {
        masterPerlengkapanItems[idx].qty = Math.max(0, parseInt(val) || 0);
      }
      try {
        localStorage.setItem('smkm_master_buku', JSON.stringify(masterPerlengkapanItems));
      } catch (e) {}
      renderPerlengkapanMasterTable();
    }

    function deleteBukuItem(idx) {
      const item = masterPerlengkapanItems[idx];
      if (!item) return;
      if (!confirm(`Hapus item "${item.nama}" dari katalog buku & aksesoris?`)) return;
      masterPerlengkapanItems.splice(idx, 1);
      try {
        localStorage.setItem('smkm_master_buku', JSON.stringify(masterPerlengkapanItems));
      } catch (e) {}
      renderPerlengkapanMasterTable();
    }

    function resetBukuToDefault() {
      if (!confirm("Kembalikan katalog buku & aksesoris ke daftar standar?")) return;
      masterPerlengkapanItems = JSON.parse(JSON.stringify(defaultMasterBuku));
      try {
        localStorage.setItem('smkm_master_buku', JSON.stringify(masterPerlengkapanItems));
      } catch (e) {}
      renderPerlengkapanMasterTable();
      alert("Katalog buku & aksesoris berhasil dikembalikan ke standar!");
    }

    function saveNewBukuItem(e) {
      e.preventDefault();
      const kode = document.getElementById('newBukuKode').value.trim();
      const nama = document.getElementById('newBukuNama').value.trim();
      const kategori = document.getElementById('newBukuKategori').value;
      const peruntukan = document.getElementById('newBukuPeruntukan').value.trim();
      const isBos = /bos/i.test(kategori || '');
      const modal = isBos ? 0 : (parseFloat(document.getElementById('newBukuModal').value) || 0);
      const jual = isBos ? 0 : (parseFloat(document.getElementById('newBukuJual').value) || 0);
      const stok = parseInt(document.getElementById('newBukuStok').value) || 0;

      masterPerlengkapanItems.push({
        kode, nama, kategori, peruntukan, modal, jual, laba: isBos ? 0 : (jual - modal), qty: 0, stok
      });

      try {
        localStorage.setItem('smkm_master_buku', JSON.stringify(masterPerlengkapanItems));
      } catch (err) {}

      closeModal('addBukuModal');
      renderPerlengkapanMasterTable();
      alert(`Item ${nama} berhasil ditambahkan ke katalog perlengkapan!`);
    }

    // --- TANDA TERIMA SISWA UNTUK BUKU ---
    function loadBukuReceiptsMap() {
      try {
        const raw = localStorage.getItem('smkm_buku_receipts');
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }

    function saveBukuReceiptsMap(map) {
      try { localStorage.setItem('smkm_buku_receipts', JSON.stringify(map)); } catch (e) {}
    }

    function getBukuItemsForStudent(student) {
      const prodi = ((student && student.prodi) || '').toUpperCase();
      return (Array.isArray(masterPerlengkapanItems) ? masterPerlengkapanItems : []).filter(item => {
        const p = (item.peruntukan || '').toLowerCase();
        if (p.includes('dkv')) return prodi === 'DKV';
        if (p.includes('kuliner') || p.includes('kul')) return prodi === 'KUL';
        if (p.includes('perhotelan') || p.includes('hotel') || p.includes('htl')) return prodi === 'HTL';
        if (p.includes('xi') && !p.includes('x ')) return false;
        return true;
      });
    }

    function getBukuReceiptStudentKey(student) {
      return student ? (student.id || student.noDaftar || (student.nama || '').trim().toLowerCase()) : '';
    }

    function renderBukuReceiptTab() {
      const sel = document.getElementById('bukuReceiptStudentSelect');
      if (!sel) return;
      const students = (Array.isArray(spmbStudents) ? spmbStudents : []).filter(s => s.statusSiswa !== 'mundur');
      const prevVal = sel.value;
      const receipts = loadBukuReceiptsMap();

      sel.innerHTML = '';
      if (students.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = '-- Belum ada data siswa SPMB --';
        sel.appendChild(opt);
      } else {
        students.forEach((s, i) => {
          const key = getBukuReceiptStudentKey(s);
          const rec = receipts[key];
          const items = getBukuItemsForStudent(s);
          const gotCount = rec && Array.isArray(rec.receivedCodes) ? rec.receivedCodes.length : 0;
          const badge = gotCount >= items.length && items.length > 0 ? ' [LENGKAP]' : (gotCount > 0 ? ` [${gotCount}/${items.length}]` : '');
          const opt = document.createElement('option');
          opt.value = String(i);
          opt.textContent = `${s.nama} (${s.prodi || '-'})${badge}`;
          sel.appendChild(opt);
        });
        if (prevVal && Number(prevVal) < students.length) sel.value = prevVal;
      }

      const dateInp = document.getElementById('bukuReceiptDateInput');
      if (dateInp && !dateInp.value) {
        dateInp.value = new Date().toISOString().slice(0, 10);
      }
      onBukuReceiptStudentChange();
    }

    function getSelectedBukuReceiptStudent() {
      const sel = document.getElementById('bukuReceiptStudentSelect');
      const students = (Array.isArray(spmbStudents) ? spmbStudents : []).filter(s => s.statusSiswa !== 'mundur');
      const idx = sel ? parseInt(sel.value, 10) : 0;
      return (!isNaN(idx) && students[idx]) ? students[idx] : null;
    }

    function onBukuReceiptStudentChange() {
      const student = getSelectedBukuReceiptStudent();
      const tbody = document.getElementById('bukuReceiptTableBody');
      if (!tbody) return;

      if (!student) {
        document.getElementById('bukuReceiptStudentName').textContent = '-';
        document.getElementById('bukuReceiptStudentId').textContent = '-';
        document.getElementById('bukuReceiptStudentProdi').textContent = '-';
        document.getElementById('bukuReceiptStatusBadge').textContent = '-';
        document.getElementById('bukuReceiptSiswaSign').textContent = '-';
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-slate-400">Pilih siswa terlebih dahulu.</td></tr>';
        return;
      }

      const key = getBukuReceiptStudentKey(student);
      const receipts = loadBukuReceiptsMap();
      const rec = receipts[key] || { receivedCodes: [], petugas: 'Tim Perlengkapan / Perpustakaan', tanggal: new Date().toISOString().slice(0, 10) };

      const petugasInp = document.getElementById('bukuReceiptPetugasInput');
      const dateInp = document.getElementById('bukuReceiptDateInput');
      if (petugasInp && rec.petugas) petugasInp.value = rec.petugas;
      if (dateInp && rec.tanggal) dateInp.value = rec.tanggal;

      document.getElementById('bukuReceiptStudentName').textContent = student.nama || '-';
      document.getElementById('bukuReceiptStudentId').textContent = student.noDaftar || student.id || '-';
      document.getElementById('bukuReceiptStudentProdi').textContent = student.prodi || '-';
      document.getElementById('bukuReceiptSiswaSign').textContent = student.nama || '-';
      updateBukuReceiptMeta();

      const items = getBukuItemsForStudent(student);
      const receivedSet = new Set(Array.isArray(rec.receivedCodes) ? rec.receivedCodes : []);
      let receivedCount = 0;
      tbody.innerHTML = '';

      items.forEach((item, idx) => {
        const isChecked = receivedSet.has(item.kode);
        if (isChecked) receivedCount++;
        const isBos = isBukuBosGratis(item);
        const tr = document.createElement('tr');
        tr.className = isChecked ? 'bg-emerald-50/40' : 'hover:bg-slate-50';
        tr.innerHTML = `
          <td class="py-2 px-2 text-center font-mono text-slate-500">${idx + 1}</td>
          <td class="py-2 px-2 text-center">
            <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleBukuReceiptItem('${item.kode}', this.checked)" class="w-4 h-4 accent-emerald-600 cursor-pointer rounded">
          </td>
          <td class="py-2 px-2 font-mono font-bold text-amber-700">${item.kode}</td>
          <td class="py-2 px-2 font-bold text-slate-900">${item.nama}</td>
          <td class="py-2 px-2">
            ${isBos
              ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Buku BOS (Gratis)</span>'
              : `<span class="text-slate-600">${item.kategori}</span>`}
          </td>
          <td class="py-2 px-2 text-center font-mono font-bold">1</td>
          <td class="py-2 px-2 text-xs font-semibold ${isChecked ? 'text-emerald-700' : 'text-slate-400'}">
            ${isChecked ? 'Diterima Baik' : 'Belum Diambil'}
          </td>
        `;
        tbody.appendChild(tr);
      });

      const badgeEl = document.getElementById('bukuReceiptStatusBadge');
      if (badgeEl) {
        if (items.length > 0 && receivedCount === items.length) {
          badgeEl.innerHTML = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Sudah Lengkap (' + receivedCount + '/' + items.length + ')</span>';
        } else if (receivedCount > 0) {
          badgeEl.innerHTML = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Sebagian (' + receivedCount + '/' + items.length + ')</span>';
        } else {
          badgeEl.innerHTML = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">Belum Diambil (0/' + items.length + ')</span>';
        }
      }
    }

    function updateBukuReceiptMeta() {
      const petugas = document.getElementById('bukuReceiptPetugasInput')?.value || 'Tim Perlengkapan / Perpustakaan';
      const tglVal = document.getElementById('bukuReceiptDateInput')?.value || '';
      const petugasSign = document.getElementById('bukuReceiptPetugasSign');
      const tglText = document.getElementById('bukuReceiptTanggalText');
      if (petugasSign) petugasSign.textContent = petugas;
      if (tglText) {
        if (tglVal) {
          const d = new Date(tglVal + 'T00:00:00');
          tglText.textContent = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        } else {
          tglText.textContent = '..................';
        }
      }
    }

    function toggleBukuReceiptItem(kode, checked) {
      const student = getSelectedBukuReceiptStudent();
      if (!student) return;
      const key = getBukuReceiptStudentKey(student);
      const receipts = loadBukuReceiptsMap();
      if (!receipts[key]) receipts[key] = { receivedCodes: [] };
      const set = new Set(receipts[key].receivedCodes || []);
      if (checked) set.add(kode);
      else set.delete(kode);
      receipts[key].receivedCodes = Array.from(set);
      receipts[key].petugas = document.getElementById('bukuReceiptPetugasInput')?.value || 'Tim Perlengkapan / Perpustakaan';
      receipts[key].tanggal = document.getElementById('bukuReceiptDateInput')?.value || new Date().toISOString().slice(0, 10);
      saveBukuReceiptsMap(receipts);
      onBukuReceiptStudentChange();
    }

    function markAllBukuReceiptItems(checked) {
      const student = getSelectedBukuReceiptStudent();
      if (!student) return;
      const key = getBukuReceiptStudentKey(student);
      const receipts = loadBukuReceiptsMap();
      const items = getBukuItemsForStudent(student);
      receipts[key] = {
        receivedCodes: checked ? items.map(it => it.kode) : [],
        petugas: document.getElementById('bukuReceiptPetugasInput')?.value || 'Tim Perlengkapan / Perpustakaan',
        tanggal: document.getElementById('bukuReceiptDateInput')?.value || new Date().toISOString().slice(0, 10)
      };
      saveBukuReceiptsMap(receipts);
      onBukuReceiptStudentChange();
    }

    function saveBukuReceiptStatus() {
      const student = getSelectedBukuReceiptStudent();
      if (!student) return alert('Pilih siswa terlebih dahulu.');
      const key = getBukuReceiptStudentKey(student);
      const receipts = loadBukuReceiptsMap();
      if (!receipts[key]) receipts[key] = { receivedCodes: [] };
      receipts[key].petugas = document.getElementById('bukuReceiptPetugasInput')?.value || 'Tim Perlengkapan / Perpustakaan';
      receipts[key].tanggal = document.getElementById('bukuReceiptDateInput')?.value || new Date().toISOString().slice(0, 10);
      receipts[key].updatedAt = new Date().toISOString();
      saveBukuReceiptsMap(receipts);
      renderBukuReceiptTab();
      alert(`Status tanda terima buku untuk "${student.nama}" berhasil disimpan!`);
    }

    function sendBukuReceiptWA() {
      const student = getSelectedBukuReceiptStudent();
      if (!student) return alert('Pilih siswa terlebih dahulu.');
      const key = getBukuReceiptStudentKey(student);
      const receipts = loadBukuReceiptsMap();
      const rec = receipts[key] || { receivedCodes: [] };
      const set = new Set(rec.receivedCodes || []);
      const items = getBukuItemsForStudent(student);
      const tglText = document.getElementById('bukuReceiptTanggalText')?.textContent || '-';
      const petugas = document.getElementById('bukuReceiptPetugasInput')?.value || 'Tim Perlengkapan';

      const lines = items.map((it, i) => {
        const mark = set.has(it.kode) ? '[v]' : '[ ]';
        const bosTag = isBukuBosGratis(it) ? ' (Gratis BOS)' : '';
        return `${i + 1}. ${mark} ${it.nama}${bosTag}`;
      }).join('\n');

      const msg = `*TANDA TERIMA BUKU PAKET & LKS*\nSMK Muhammadiyah Denpasar\n\nNama: *${student.nama}*\nProdi: ${student.prodi || '-'}\nTanggal: ${tglText}\nPetugas: ${petugas}\n\n*Rincian Buku:*\n${lines}\n\nTerima kasih.`;
      let phone = (student.wa || student.hp || '').replace(/[^0-9]/g, '');
      if (phone.startsWith('0')) phone = '62' + phone.slice(1);
      const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
    }

    function printBukuReceipt() {
      const student = getSelectedBukuReceiptStudent();
      if (!student) return alert('Pilih siswa terlebih dahulu.');
      const key = getBukuReceiptStudentKey(student);
      const receipts = loadBukuReceiptsMap();
      const rec = receipts[key] || { receivedCodes: [] };
      const set = new Set(rec.receivedCodes || []);
      const items = getBukuItemsForStudent(student);
      const tglText = document.getElementById('bukuReceiptTanggalText')?.textContent || '-';
      const petugas = document.getElementById('bukuReceiptPetugasInput')?.value || 'Tim Perlengkapan / Perpustakaan';

      const rowsHtml = items.map((it, i) => {
        const ok = set.has(it.kode);
        const kat = isBukuBosGratis(it) ? 'Buku BOS (Gratis)' : (it.kategori || '-');
        return `
          <tr>
            <td style="text-align:center;">${i + 1}</td>
            <td style="text-align:center;font-weight:bold;">${ok ? '✓' : '-'}</td>
            <td style="font-family:monospace;">${it.kode}</td>
            <td style="font-weight:bold;">${it.nama}</td>
            <td>${kat}</td>
            <td style="text-align:center;">1</td>
            <td>${ok ? 'Diterima Baik' : 'Belum Diambil'}</td>
          </tr>
        `;
      }).join('');

      const w = window.open('', '_blank', 'width=900,height=700');
      if (!w) return alert('Izinkan pop-up untuk mencetak tanda terima.');
      w.document.write(`<!DOCTYPE html><html><head><title>Tanda Terima Buku - ${student.nama}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; padding: 28px; font-size: 12px; }
          .kop { border-bottom: 2px solid #0f172a; padding-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
          h2 { margin: 2px 0; font-size: 18px; }
          .title { text-align: center; margin: 18px 0 12px; }
          .title h3 { margin: 0; font-size: 15px; text-decoration: underline; }
          .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 6px; margin-bottom: 14px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
          th { background: #f1f5f9; font-size: 11px; }
          .notes { border-left: 3px solid #d97706; padding-left: 10px; color: #475569; font-size: 11px; margin-bottom: 28px; }
          .signs { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; text-align: center; margin-top: 24px; }
          .sign-space { height: 64px; }
          @media print { body { padding: 12px; } }
        </style></head><body>
        <div class="kop">
          <div>
            <div style="font-size:10px;font-weight:bold;color:#64748b;">MAJELIS PENDIDIKAN DASAR &amp; MENENGAH PDM KOTA DENPASAR</div>
            <h2>SMK MUHAMMADIYAH DENPASAR</h2>
            <div style="font-size:11px;color:#475569;">Jl. Batanta No. 80, Dauh Puri Kauh, Kec. Denpasar Barat, Kota Denpasar, Bali</div>
          </div>
          <div style="border:1px solid #94a3b8;padding:4px 8px;font-family:monospace;font-weight:bold;font-size:11px;">FORM BUKTI PENYERAHAN BUKU</div>
        </div>
        <div class="title">
          <h3>TANDA TERIMA PENGAMBILAN BUKU PAKET &amp; LKS</h3>
          <div style="font-size:11px;color:#475569;">Tahun Ajaran 2026/2027</div>
        </div>
        <div class="meta">
          <div><strong>Nama Siswa:</strong> ${student.nama || '-'}<br><strong>No. Daftar / ID:</strong> ${student.noDaftar || student.id || '-'}</div>
          <div><strong>Program Studi:</strong> ${student.prodi || '-'}<br><strong>Tanggal Terima:</strong> ${tglText}</div>
        </div>
        <table>
          <thead><tr><th style="width:32px;text-align:center;">No</th><th style="width:48px;text-align:center;">Terima</th><th style="width:72px;">Kode</th><th>Nama Buku / Modul / Atribut</th><th>Kategori</th><th style="width:40px;text-align:center;">Qty</th><th style="width:100px;">Keterangan</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="notes">
          <strong>Catatan:</strong><br>
          1. Harap periksa kembali kelengkapan dan kondisi fisik buku (Buku Paket BOS &amp; LKS) saat penerimaan.<br>
          2. Buku Paket BOS berstatus Gratis (hak pakai siswa); Buku LKS merupakan paket pembelajaran siswa.
        </div>
        <div class="signs">
          <div>Petugas Perlengkapan / Perpustakaan,<div class="sign-space"></div><strong>( ${petugas} )</strong></div>
          <div>Denpasar, ${tglText}<br>Siswa / Wali Siswa,<div class="sign-space"></div><strong>( ${student.nama || '-'} )</strong></div>
        </div>
        <script>window.onload = function(){ window.print(); };<\/script>
      </body></html>`);
      w.document.close();
    }

    // --- PESANAN SERAGAM SISWA & LABA ---
    function saveSeragamDatabase() {
      try {
        localStorage.setItem('smkm_seragam_orders', JSON.stringify(seragamDatabase));
      } catch (e) {}
    }

    // Helper untuk HPP Baju Tapak Suci (TS) dinamis dari Master Seragam
    function getMasterTSPrice(size) {
      if (!size || size === '-') return 0;
      if (masterSeragamData && masterSeragamData.hppTS && masterSeragamData.hppTS[size] !== undefined) {
        return parseFloat(masterSeragamData.hppTS[size]) || 0;
      }
      if (defaultMasterSeragam && defaultMasterSeragam.hppTS && defaultMasterSeragam.hppTS[size] !== undefined) {
        return parseFloat(defaultMasterSeragam.hppTS[size]) || 0;
      }
      return 0;
    }

    // Helper untuk label pilihan dropdown Size TS yang menampilkan harga live dari Master
    function formatTSOptionLabel(size) {
      if (!size || size === '-') return '- (0)';
      const price = getMasterTSPrice(size);
      let priceStr = '';
      if (price >= 1000) {
        const inK = price / 1000;
        priceStr = `${Number.isInteger(inK) ? inK : inK.toFixed(1)}k`;
      } else {
        priceStr = `${price}`;
      }
      return `${size} (${priceStr})`;
    }

    // FUNGSI UTAMA HITUNG RINCIAN HPP & HARGA JUAL SERAGAM OTOMATIS DARI MASTER
    function recalculateSeragamItemFromMaster(item, lp, prodi) {
      if (!item) return item;
      if (lp) item.lp = lp;
      if (prodi) item.prodi = prodi;

      const userLP = item.lp || 'L';
      const userProdi = item.prodi || 'DKV';

      // 1. HPP Dasar sesuai gender (Putra vs Putri beda jilbab/kerudung/rok)
      item.dasar = getMasterDasarTotal(userLP);

      // 2. HPP Prodi (Baju Praktik / Seragam Jurusan)
      if (masterSeragamData.hppProdi && masterSeragamData.hppProdi[userProdi]) {
        item.prodiVal = masterSeragamData.hppProdi[userProdi][userLP] || 0;
        item.rompi = Number(masterSeragamData.hppProdi[userProdi].rompi) || 0;
        item.celana = Number(masterSeragamData.hppProdi[userProdi].celanaTB) || 0;
      } else {
        item.prodiVal = 0;
        item.rompi = 0;
        item.celana = 0;
      }

      // 3. HPP Baju Tapak Suci (TS) selalu diambil dinamis dari Master Seragam
      item.tsVal = getMasterTSPrice(item.size);

      // 4. Harga Jual Paket Seragam dari Master Seragam
      if (masterSeragamData.hargaJual && masterSeragamData.hargaJual[userProdi] && masterSeragamData.hargaJual[userProdi][userLP]) {
        item.jual = masterSeragamData.hargaJual[userProdi][userLP];
      } else {
        item.jual = (userLP === 'L' ? 2100000 : 2200000);
      }

      // 5. Total HPP
      item.totalHpp = (item.dasar || 0) + (item.prodiVal || 0) + (item.rompi || 0) + (item.celana || 0) + (item.tsVal || 0);
      return item;
    }

    function renderSeragamTable() {
      const tbody = document.getElementById('seragamDbTableBody');
      const tfoot = document.getElementById('seragamDbTableFoot');
      if (!tbody) return;
      tbody.innerHTML = '';

      const filterPay = document.getElementById('filterSeragamPayment')?.value || 'all';

      let sumJual = 0, sumDasar = 0, sumProdi = 0, sumRompi = 0, sumCelana = 0, sumTS = 0, sumTotalHpp = 0, sumLaba = 0;
      let renderedRows = 0;

      seragamDatabase.forEach((item, idx) => {
        // 1. Cari data terkait di spmbStudents (Single Source of Truth Identitas)
        const spmbItem = Array.isArray(spmbStudents)
          ? spmbStudents.find(s => (s.nama || '').trim().toLowerCase() === (item.nama || '').trim().toLowerCase())
          : null;

        // 2. OTOMATIS IKUTI DATA SPMB JIKA PRODI ATAU GENDER BERUBAH
        if (spmbItem) {
          const spmbLP = spmbItem.gender || 'L';
          const spmbProdi = spmbItem.prodi || 'DKV';
          item.lp = spmbLP;
          item.prodi = spmbProdi;
        }

        // 3. SELALU SINKRONKAN HPP & HARGA JUAL DENGAN MASTER DATA TERKINI
        recalculateSeragamItemFromMaster(item, item.lp, item.prodi);

        const totalBayar = spmbItem ? ((Number(spmbItem.pemb1) || 0) + (Number(spmbItem.pemb2) || 0) + (Number(spmbItem.pemb3) || 0)) : 0;
        const isMundur = spmbItem && spmbItem.statusSiswa === 'mundur';
        const isPaid = totalBayar > 0;

        const tagihan = spmbItem && typeof calculateStudentTagihan === 'function' ? calculateStudentTagihan(spmbItem) : null;
        const totalTagihan = tagihan ? (tagihan.total !== undefined ? Number(tagihan.total) : (Number(tagihan.totalTagihan) || 0)) : 0;
        const sisaTagihan = Math.max(0, totalTagihan - totalBayar);

        // Periksa apakah ada pembayaran khusus pos seragam di data kuitansi
        let seragamPaidFromKuitansi = 0;
        if (Array.isArray(kuitansiList)) {
          kuitansiList.forEach(k => {
            if ((k.nama || '').trim().toLowerCase() === (item.nama || '').trim().toLowerCase() && k.items) {
              Object.keys(k.items).forEach(posName => {
                if (/seragam/i.test(posName)) {
                  seragamPaidFromKuitansi += (Number(k.items[posName]) || 0);
                }
              });
            }
          });
        }

        const isLunasTotal = Boolean(spmbItem && !isMundur && ((totalTagihan > 0 && totalBayar >= (totalTagihan - 1)) || (totalTagihan === 0 && totalBayar > 0)));
        const isLunasSeragam = Boolean(!isMundur && !isLunasTotal && seragamPaidFromKuitansi >= (item.jual || 0) && (item.jual || 0) > 0);
        const isLunas = isLunasTotal || isLunasSeragam;
        const isCicil = !isMundur && !isLunas && (totalBayar > 0 || seragamPaidFromKuitansi > 0);

        // Terapkan filter jika dipilih
        if (filterPay === 'lunas' && !isLunas) return;
        if (filterPay === 'cicil' && !isCicil) return;
        if (filterPay === 'paid' && !isPaid && seragamPaidFromKuitansi === 0) return;
        if (filterPay === 'unpaid' && (isPaid || seragamPaidFromKuitansi > 0)) return;
        if (filterPay === 'mundur' && !isMundur) return;
        if (filterPay === 'sudah-fitting' && item.fittingStatus !== 'Sudah Fitting') return;
        if (filterPay === 'belum-fitting' && item.fittingStatus === 'Sudah Fitting') return;

        renderedRows++;

        // Recalculate total HPP & Laba row
        const dasar = parseFloat(item.dasar) || 0;
        const prodiVal = parseFloat(item.prodiVal) || 0;
        const rompi = parseFloat(item.rompi) || 0;
        const celana = parseFloat(item.celana) || 0;
        const tsVal = parseFloat(item.tsVal) || 0;
        const jual = parseFloat(item.jual) || 0;
        const totalHpp = item.totalHpp || (dasar + prodiVal + rompi + celana + tsVal);
        const labaSiswa = jual - totalHpp;

        sumJual += jual;
        sumDasar += dasar;
        sumProdi += prodiVal;
        sumRompi += rompi;
        sumCelana += celana;
        sumTS += tsVal;
        sumTotalHpp += totalHpp;
        sumLaba += labaSiswa;

        // Buat badge status Kasir Bendahara
        let paymentBadge = '';
        if (spmbItem) {
          if (isMundur) {
            paymentBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-100 text-rose-700 border border-rose-300 shrink-0" title="PERINGATAN: Siswa Berstatus Mundur di SPMB!"><i data-lucide="alert-triangle" class="w-2.5 h-2.5 text-rose-600"></i> MUNDUR</span>`;
          } else if (isLunasTotal) {
            paymentBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0" title="Lunas di Kasir (${formatRupiah(totalBayar)})"><i data-lucide="check-circle-2" class="w-2.5 h-2.5 text-emerald-600"></i> Lunas</span>`;
          } else if (isLunasSeragam) {
            paymentBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0" title="Lunas Pos Seragam (${formatRupiah(seragamPaidFromKuitansi)})"><i data-lucide="check-circle-2" class="w-2.5 h-2.5 text-emerald-600"></i> Lunas Seragam</span>`;
          } else if (totalBayar > 0) {
            paymentBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800 border border-blue-300 shrink-0" title="Bayar Kasir: ${formatRupiah(totalBayar)} (Sisa Tagihan SPMB: ${formatRupiah(sisaTagihan)})"><i data-lucide="credit-card" class="w-2.5 h-2.5 text-blue-600"></i> Cicil (${formatRupiah(totalBayar)})</span>`;
          } else {
            paymentBadge = `<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-slate-100 text-slate-500 border border-slate-300 shrink-0" title="Belum pernah bayar di kasir">Belum Bayar</span>`;
          }
        } else {
          paymentBadge = `<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-amber-100 text-amber-800 border border-amber-300 shrink-0" title="Siswa diinput manual di seragam">Manual</span>`;
        }

        const tr = document.createElement('tr');
        tr.className = isMundur ? "bg-rose-50/60 hover:bg-rose-100/60 border-l-4 border-rose-500" : "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-2.5 px-2 text-center font-mono text-slate-400">${idx + 1}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold text-slate-900 text-xs">${item.nama}</span>
              ${paymentBadge}
            </div>
          </td>
          <td class="py-2.5 px-2 text-center">
            <span class="inline-block px-2 py-0.5 rounded-md font-bold text-[10px] ${item.lp === 'P' ? 'bg-pink-50 text-pink-700 border border-pink-200' : 'bg-sky-50 text-sky-700 border border-sky-200'}" title="Jenis Kelamin otomatis terkunci dari SPMB: ${item.lp === 'P' ? 'Perempuan (P)' : 'Laki-Laki (L)'}">
              ${item.lp}
            </span>
          </td>
          <td class="py-2.5 px-2 text-center">
            <span class="inline-block px-2 py-0.5 rounded-md font-bold text-[10px] ${item.prodi === 'DKV' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : item.prodi === 'HTL' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}" title="Prodi otomatis terkunci dari SPMB: ${item.prodi}">
              ${item.prodi}
            </span>
          </td>
          <td class="py-2.5 px-2 text-center bg-amber-50/70 border-x border-amber-100">
            <select onchange="onSizeTSChange(${idx}, this.value)" title="Pilih ukuran Baju Tapak Suci (Harga Pokok terhubung otomatis ke Master Seragam)" class="px-2 py-1 border border-amber-300 bg-white rounded font-mono font-bold text-xs text-amber-900 shadow-2xs hover:border-amber-400 focus:ring-1 focus:ring-amber-500">
              <option value="-" ${item.size === '-' ? 'selected' : ''}>${formatTSOptionLabel('-')}</option>
              <option value="S" ${item.size === 'S' ? 'selected' : ''}>${formatTSOptionLabel('S')}</option>
              <option value="M" ${item.size === 'M' ? 'selected' : ''}>${formatTSOptionLabel('M')}</option>
              <option value="L" ${item.size === 'L' ? 'selected' : ''}>${formatTSOptionLabel('L')}</option>
              <option value="XL" ${item.size === 'XL' ? 'selected' : ''}>${formatTSOptionLabel('XL')}</option>
              <option value="XXL" ${item.size === 'XXL' ? 'selected' : ''}>${formatTSOptionLabel('XXL')}</option>
            </select>
          </td>
          <td class="py-2.5 px-2 text-center align-top">
            <select onchange="onFittingStatusChange(${idx}, this.value)" title="Status fitting ukuran seragam siswa" class="w-full px-2 py-1 border rounded-lg text-[10px] font-bold ${item.fittingStatus === 'Sudah Fitting' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300'}">
              <option value="Belum Fitting (Mei)" ${item.fittingStatus !== 'Sudah Fitting' ? 'selected' : ''}>Belum Fitting (Mei)</option>
              <option value="Sudah Fitting" ${item.fittingStatus === 'Sudah Fitting' ? 'selected' : ''}>Sudah Fitting</option>
            </select>
            <div class="mt-1.5 space-y-1 text-left bg-slate-50/90 p-1.5 rounded-lg border border-slate-200/80">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[9px] font-bold text-slate-500">Baju:</span>
                <select onchange="onFittingDetailChange(${idx}, 'fitAtasan', this.value)" title="Ukuran Baju / Atasan (No. 13-17 / S-3XL)" class="px-1 py-0.5 border border-slate-200 bg-white rounded text-[9.5px] font-mono font-bold text-slate-800 w-16">
                  ${['-', '13', '14', '15', '16', '17', 'S', 'M', 'L', 'XL', 'XXL', '3XL'].map(sz => `<option value="${sz}" ${(item.fitAtasan || '-') === sz ? 'selected' : ''}>${sz}</option>`).join('')}
                </select>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-[9px] font-bold text-slate-500">Celana/Rok:</span>
                <select onchange="onFittingDetailChange(${idx}, 'fitBawahan', this.value)" title="Ukuran Bawahan (Celana / Rok)" class="px-1 py-0.5 border border-slate-200 bg-white rounded text-[9.5px] font-mono font-bold text-slate-800 w-16">
                  ${['-', 'S', 'M', 'L', 'XL', 'XXL', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '38'].map(sz => `<option value="${sz}" ${(item.fitBawahan || '-') === sz ? 'selected' : ''}>${sz}</option>`).join('')}
                </select>
              </div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-[9px] font-bold text-slate-500">OR / TS:</span>
                <select onchange="onFittingDetailChange(${idx}, 'fitOlahraga', this.value)" title="Ukuran Baju Olahraga & Tapak Suci" class="px-1 py-0.5 border border-slate-200 bg-white rounded text-[9.5px] font-mono font-bold text-slate-800 w-16">
                  ${['-', 'S', 'M', 'L', 'XL', 'XXL', '3XL'].map(sz => `<option value="${sz}" ${(item.fitOlahraga || item.size || '-') === sz ? 'selected' : ''}>${sz}</option>`).join('')}
                </select>
              </div>
            </div>
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-bold text-slate-800 text-xs" title="Harga Jual Paket (Otomatis dari Master Seragam Prodi ${item.prodi})">
            ${formatRupiah(jual)}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num text-slate-600 text-[11px]" title="HPP Dasar ${item.lp === 'P' ? 'Putri' : 'Putra'} (Otomatis dari Master Seragam)">
            ${formatRupiah(dasar)}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num text-slate-600 text-[11px]" title="Baju Praktik ${item.prodi} (Otomatis dari Master Seragam)">
            ${formatRupiah(prodiVal)}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num text-slate-600 text-[11px]" title="${item.prodi === 'HTL' ? 'Rompi Khusus HTL' : 'Tidak ada rompi'}">
            ${rompi > 0 ? formatRupiah(rompi) : '<span class="text-slate-300 font-normal">-</span>'}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num text-slate-600 text-[11px]" title="${item.prodi === 'KUL' ? 'Celana Khusus Kuliner' : 'Tidak ada celana TB'}">
            ${celana > 0 ? formatRupiah(celana) : '<span class="text-slate-300 font-normal">-</span>'}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-bold text-amber-900 text-[11px] bg-amber-50/70 border-x border-amber-100" title="HPP Baju TS Size ${item.size || '-'} (Otomatis dari Master Seragam)">
            ${tsVal > 0 ? formatRupiah(tsVal) : '<span class="text-slate-300 font-normal">-</span>'}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-black text-rose-700 text-xs">
            ${formatRupiah(totalHpp)}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-black text-emerald-700 text-xs">
            ${formatRupiah(labaSiswa)}
          </td>
          <td class="py-2.5 px-2 text-center">
            <button onclick="deleteSeragamItem(${idx})" title="Keluarkan siswa dari pesanan seragam" class="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition shadow-2xs mx-auto"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      // Tampilkan Empty State jika belum ada siswa di antrean
      if (renderedRows === 0) {
        const trEmpty = document.createElement('tr');
        trEmpty.innerHTML = `
          <td colspan="15" class="py-10 text-center text-slate-400">
            <div class="flex flex-col items-center justify-center gap-2">
              <i data-lucide="inbox" class="w-8 h-8 text-slate-300"></i>
              <p class="font-bold text-xs text-slate-600">Belum Ada Siswa di Antrean Pesanan Seragam (0 Siswa)</p>
              <p class="text-[11px] text-slate-400 max-w-md">Siswa otomatis masuk saat membayar di Kasir Bendahara. Klik tombol <b class="text-emerald-700">"Tarik Siswa Sudah Bayar"</b> untuk memperbarui antrean, atau <b class="text-slate-700">"Sinkron Master"</b> untuk menyelaraskan patokan HPP.</p>
            </div>
          </td>
        `;
        tbody.appendChild(trEmpty);
      }

      if (tfoot) {
        tfoot.innerHTML = `
          <tr>
            <td colspan="6" class="py-3 px-3 uppercase tracking-wider text-xs">Total (${renderedRows} dari ${seragamDatabase.length} Siswa)</td>
            <td class="py-3 px-2 text-right font-mono-num font-black text-indigo-800 text-xs">${formatRupiah(sumJual)}</td>
            <td class="py-3 px-2 text-right font-mono-num text-[11px]">${formatRupiah(sumDasar)}</td>
            <td class="py-3 px-2 text-right font-mono-num text-[11px]">${formatRupiah(sumProdi)}</td>
            <td class="py-3 px-2 text-right font-mono-num text-[11px]">${formatRupiah(sumRompi)}</td>
            <td class="py-3 px-2 text-right font-mono-num text-[11px]">${formatRupiah(sumCelana)}</td>
            <td class="py-3 px-2 text-right font-mono-num font-bold text-amber-900 text-[11px] bg-amber-50 border-x border-amber-100">${formatRupiah(sumTS)}</td>
            <td class="py-3 px-2 text-right font-mono-num font-black text-rose-700 text-xs">${formatRupiah(sumTotalHpp)}</td>
            <td class="py-3 px-2 text-right font-mono-num font-black text-emerald-700 text-xs">${formatRupiah(sumLaba)}</td>
            <td></td>
          </tr>
        `;
      }

      saveSeragamDatabase();
      calculateSeragamSummary();
      safeCreateIcons();
    }

    function onSizeTSChange(idx, newSize) {
      if (!seragamDatabase[idx]) return;
      seragamDatabase[idx].size = newSize;
      recalculateSeragamItemFromMaster(seragamDatabase[idx], seragamDatabase[idx].lp, seragamDatabase[idx].prodi);
      saveSeragamDatabase();
      renderSeragamTable();
    }

    function onFittingStatusChange(idx, statusVal) {
      if (!seragamDatabase[idx]) return;
      seragamDatabase[idx].fittingStatus = statusVal;
      saveSeragamDatabase();
      renderSeragamTable();
    }

    function onFittingDetailChange(idx, field, val) {
      if (!seragamDatabase[idx]) return;
      seragamDatabase[idx][field] = val;
      // Jika mulai mengisi ukuran fitting dan status masih Belum Fitting, tandai otomatis Sudah Fitting
      if (val && val !== '-' && seragamDatabase[idx].fittingStatus !== 'Sudah Fitting') {
        seragamDatabase[idx].fittingStatus = 'Sudah Fitting';
      }
      saveSeragamDatabase();
      renderSeragamTable();
    }

    function markStudentOptOutSeragam(nama, isOptOut) {
      if (!Array.isArray(spmbStudents) || !nama) return;
      const target = spmbStudents.find(s => (s.nama || '').trim().toLowerCase() === (nama || '').trim().toLowerCase());
      if (target) {
        target.optOutSeragam = isOptOut;
        saveSpmbStudentsData();
      }
    }

    function deleteSeragamItem(idx) {
      const item = seragamDatabase[idx];
      if (!item) return;

      const spmbItem = Array.isArray(spmbStudents)
        ? spmbStudents.find(s => (s.nama || '').trim().toLowerCase() === (item.nama || '').trim().toLowerCase())
        : null;
      const totalBayar = spmbItem ? ((spmbItem.pemb1 || 0) + (spmbItem.pemb2 || 0) + (spmbItem.pemb3 || 0)) : 0;

      let msg = `Hapus siswa "${item.nama}" dari daftar pesanan seragam?`;
      if (totalBayar > 0) {
        msg += `\n\nCATATAN INTEGRITAS SINKRONISASI:\nSiswa ini tercatat SUDAH MEMBAYAR di kasir (${formatRupiah(totalBayar)}). Menghapus siswa ini akan menandai statusnya sebagai "Pengecualian Seragam (Opt-Out)" agar tidak ditarik otomatis kembali saat sinkronisasi kasir.`;
      }

      if (!confirm(msg)) return;

      markStudentOptOutSeragam(item.nama, true);
      seragamDatabase.splice(idx, 1);
      saveSeragamDatabase();
      if (typeof calculateSeragamSummary === 'function') calculateSeragamSummary();
      renderSeragamTable();
      safeCreateIcons();
    }

    function purgeUnpaidSeragamStudents() {
      if (!confirm("Hapus semua siswa yang BELUM pernah melakukan pembayaran di Kasir dari daftar pesanan seragam?")) return;
      const beforeCount = seragamDatabase.length;
      seragamDatabase = seragamDatabase.filter(item => {
        const spmbItem = Array.isArray(spmbStudents)
          ? spmbStudents.find(s => (s.nama || '').trim().toLowerCase() === (item.nama || '').trim().toLowerCase())
          : null;
        const totalBayar = spmbItem ? ((spmbItem.pemb1 || 0) + (spmbItem.pemb2 || 0) + (spmbItem.pemb3 || 0)) : 0;
        return totalBayar > 0;
      });
      const removedCount = beforeCount - seragamDatabase.length;
      saveSeragamDatabase();
      if (typeof calculateSeragamSummary === 'function') calculateSeragamSummary();
      renderSeragamTable();
      safeCreateIcons();
      alert(`${removedCount} siswa yang belum membayar berhasil dibersihkan dari daftar pesanan seragam.`);
    }

    function syncSeragamFromPaidStudents(silent = false) {
      if (!Array.isArray(spmbStudents)) return;

      // 1. Bersihkan siswa mundur yang masih ada di pesanan seragam
      let removedMundur = [];
      seragamDatabase = seragamDatabase.filter(item => {
        const spmbItem = spmbStudents.find(s => (s.nama || '').trim().toLowerCase() === (item.nama || '').trim().toLowerCase());
        if (spmbItem && spmbItem.statusSiswa === 'mundur') {
          removedMundur.push(item.nama);
          return false;
        }
        return true;
      });

      // 2. Tarik siswa aktif yang sudah membayar (totalBayar > 0) dan belum opt-out
      let addedCount = 0;
      let updatedCount = 0;
      spmbStudents.forEach(s => {
        const p1 = Number(s.pemb1) || 0;
        const p2 = Number(s.pemb2) || 0;
        const p3 = Number(s.pemb3) || 0;
        let totalBayar = p1 + p2 + p3;

        if (typeof kuitansiList !== 'undefined' && Array.isArray(kuitansiList)) {
          let kTotal = 0;
          kuitansiList.forEach(k => {
            if (k && k.nama && (k.nama.trim().toLowerCase() === (s.nama || '').trim().toLowerCase())) {
              kTotal += Number(k.bayar || k.total || k.nominal || k.totalMasuk || 0);
            }
          });
          if (kTotal > totalBayar) totalBayar = kTotal;
        }

        const isMundur = s.statusSiswa === 'mundur';
        const isOptOut = !!s.optOutSeragam;

        if (!isMundur && totalBayar > 0 && !isOptOut) {
          const existing = seragamDatabase.find(item => (item.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase());
          const currentLP = s.gender || 'L';
          const currentProdi = s.prodi || 'DKV';

          if (existing) {
            // Update jika prodi / gender di SPMB berubah
            if (existing.lp !== currentLP || existing.prodi !== currentProdi) {
              recalculateSeragamItemFromMaster(existing, currentLP, currentProdi);
              updatedCount++;
            }
          } else {
            const newItem = {
              no: seragamDatabase.length + 1,
              nama: s.nama,
              lp: currentLP,
              prodi: currentProdi,
              size: '-',
              autoSynced: true
            };
            recalculateSeragamItemFromMaster(newItem, currentLP, currentProdi);
            seragamDatabase.push(newItem);
            addedCount++;
          }
        }
      });

      saveSeragamDatabase();
      renderSeragamTable();

      if (!silent) {
        let msg = "Laporan Sinkronisasi Seragam Kasir:\n\n";
        if (addedCount > 0) msg += `+${addedCount} siswa yang sudah melakukan pembayaran di Kasir berhasil ditambahkan ke antrian seragam.\n`;
        if (updatedCount > 0) msg += `- ${updatedCount} siswa otomatis disesuaikan prodi/biayanya sesuai data terbaru SPMB.\n`;
        if (removedMundur.length > 0) msg += `- ${removedMundur.length} siswa dengan status "Mundur" (${removedMundur.join(', ')}) otomatis dikeluarkan dari pesanan seragam.\n`;
        if (addedCount === 0 && updatedCount === 0 && removedMundur.length === 0) {
          msg += "- Semua data sudah mutakhir dan sinkron dengan Kasir Bendahara & SPMB.";
        }
        alert(msg);
      }
    }

    function populateQuickPickSeragamStudents() {
      const sel = document.getElementById('quickPickSpmbToSeragam');
      if (!sel || !Array.isArray(spmbStudents)) return;
      sel.innerHTML = '<option value="">-- Pilih Calon Siswa SPMB (Otomatis Isi) --</option>';

      spmbStudents.forEach(s => {
        const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        const inSeragam = seragamDatabase.some(item => (item.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase());
        const isOptOut = !!s.optOutSeragam;

        const calc = typeof calculateStudentTagihan === 'function' ? calculateStudentTagihan(s) : null;
        const tagihan = calc ? (calc.total !== undefined ? Number(calc.total) : (Number(calc.totalTagihan) || 0)) : 0;
        const isLunas = (tagihan > 0 && totalBayar >= (tagihan - 1)) || (tagihan === 0 && totalBayar > 0);

        let tag = '';
        if (s.statusSiswa === 'mundur') tag = ' [MUNDUR]';
        else if (isOptOut) tag = ' [OPT-OUT/DIHAPUS]';
        else if (inSeragam) tag = ' [SUDAH DI SERAGAM]';
        else if (isLunas) tag = ` [LUNAS ${formatRupiah(totalBayar)}]`;
        else if (totalBayar > 0) tag = ` [CICIL ${formatRupiah(totalBayar)}]`;
        else tag = ' [BELUM BAYAR]';

        const opt = document.createElement('option');
        opt.value = s.nama;
        opt.textContent = `${s.nama} (${s.prodi} - ${s.gender === 'P' ? 'Putri' : 'Putra'})${tag}`;
        sel.appendChild(opt);
      });
    }

    function onQuickPickSeragamStudent(nama) {
      if (!nama || !Array.isArray(spmbStudents)) return;
      const s = spmbStudents.find(x => x.nama === nama);
      if (!s) return;
      document.getElementById('newSeragamNama').value = s.nama;
      document.getElementById('newSeragamLP').value = s.gender || 'L';
      document.getElementById('newSeragamProdi').value = s.prodi || 'DKV';
    }

    function resetSeragamOrdersToDefault() {
      if (!confirm("Kosongkan daftar pesanan seragam menjadi 0 siswa?\n\nCatatan:\nAnda dapat menarik kembali siswa yang sudah membayar di kasir kapan saja menggunakan tombol ' Tarik Siswa Sudah Bayar'.")) return;
      seragamDatabase = [];
      saveSeragamDatabase();
      renderSeragamTable();
      alert("Daftar pesanan seragam berhasil dikosongkan (0 siswa).");
    }

    function saveNewSeragamSiswa(e) {
      e.preventDefault();
      const nama = document.getElementById('newSeragamNama').value.trim();
      const lp = document.getElementById('newSeragamLP').value;
      const prodi = document.getElementById('newSeragamProdi').value;
      const size = document.getElementById('newSeragamSize').value;

      markStudentOptOutSeragam(nama, false);

      const newItem = {
        no: seragamDatabase.length + 1,
        nama,
        lp,
        prodi,
        size
      };
      recalculateSeragamItemFromMaster(newItem, lp, prodi);

      seragamDatabase.push(newItem);

      closeModal('addSeragamSiswaModal');
      renderSeragamTable();
      alert(`Pesanan seragam untuk siswa "${nama}" (${prodi}) berhasil ditambahkan!`);
    }

    function updateCashbackPctLive(val) {
      const pct = Math.min(100, Math.max(0, parseFloat(val) || 0));
      if (!masterSeragamData.pembagian) masterSeragamData.pembagian = JSON.parse(JSON.stringify(defaultMasterSeragam.pembagian));
      masterSeragamData.pembagian.cashbackPct = pct;
      try { localStorage.setItem('smkm_master_seragam', JSON.stringify(masterSeragamData)); } catch (e) {}
      const mcfgCb = document.getElementById('mcfg_cashbackPct');
      if (mcfgCb) mcfgCb.value = pct;
      calculateSeragamSummary();
    }

    function openCatatBiayaAmbilLabaSeragam() {
      if (typeof openModalAddPengeluaranSpmb === 'function') {
        openModalAddPengeluaranSpmb();
        const chk = document.getElementById('pengeluaranAmbilLabaSeragam');
        if (chk) {
          chk.checked = true;
          if (typeof onToggleAmbilLabaSeragam === 'function') onToggleAmbilLabaSeragam(true);
        }
      }
    }

    function loadSeragamExtraExpenses() {
      try {
        const raw = localStorage.getItem('smkm_seragam_extra_expenses');
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) { return []; }
    }

    function saveSeragamExtraExpenses(list) {
      try { localStorage.setItem('smkm_seragam_extra_expenses', JSON.stringify(list)); } catch (e) {}
    }

    function getSeragamExtraExpensesFromKas() {
      return (Array.isArray(spmbPengeluaranList) ? spmbPengeluaranList : [])
        .filter(it => it.ambilDariLabaSeragam || /ambil dari laba seragam/i.test(`${it.kat || ''} ${it.desc || ''}`))
        .map(it => ({
          id: it.id,
          keterangan: it.desc || it.kat || 'Pengeluaran (Ambil dari Laba Seragam)',
          jumlah: parseFloat(it.nominal) || 0,
          fromKas: true,
          tgl: it.tgl || '-'
        }));
    }

    function getSeragamExtraExpensesTotal() {
      const kasTotal = getSeragamExtraExpensesFromKas().reduce((acc, it) => acc + (parseFloat(it.jumlah) || 0), 0);
      const manualTotal = loadSeragamExtraExpenses().reduce((acc, it) => acc + (parseFloat(it.jumlah) || 0), 0);
      return kasTotal + manualTotal;
    }

    function renderSeragamExtraExpenses() {
      const container = document.getElementById('seragamExtraExpensesList');
      if (!container) return;
      const fromKas = getSeragamExtraExpensesFromKas();
      const list = loadSeragamExtraExpenses();
      if (fromKas.length === 0 && list.length === 0) {
        container.innerHTML = '<div class="text-[11px] text-slate-400 italic py-1">Belum ada potongan pengeluaran sekolah lain. Catat lewat <b>Catat Biaya SPMB</b> (centang "Ambil dari Laba Seragam") atau klik "+ Tambah Pengeluaran".</div>';
        return;
      }
      const kasHtml = fromKas.map(it => `
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-amber-50/70 p-2 rounded-xl border border-amber-200">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">Biaya SPMB &amp; Neraca</span>
            <span class="text-xs font-bold text-slate-800">${it.keterangan}</span>
            <span class="text-[10px] text-slate-500">(${it.tgl})</span>
          </div>
          <span class="font-mono-num text-xs font-black text-rose-700">- ${formatRupiah(it.jumlah)}</span>
        </div>
      `).join('');
      const manualHtml = list.map((it, idx) => `
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-2 rounded-xl border border-rose-200/70">
          <input type="text" value="${(it.keterangan || '').replace(/"/g, '&quot;')}" oninput="updateSeragamExtraExpense(${idx}, 'keterangan', this.value)" placeholder="Keterangan pengeluaran sekolah..." class="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-1 focus:ring-rose-500">
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] font-bold text-slate-500">Rp</span>
            <input type="number" min="0" step="1000" value="${parseFloat(it.jumlah) || 0}" oninput="updateSeragamExtraExpense(${idx}, 'jumlah', this.value)" placeholder="0" class="w-32 text-right px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-rose-700 focus:ring-1 focus:ring-rose-500">
            <button type="button" onclick="deleteSeragamExtraExpense(${idx})" title="Hapus pengeluaran" class="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      `).join('');
      container.innerHTML = kasHtml + manualHtml;
      safeCreateIcons();
    }

    function addSeragamExtraExpense() {
      const list = loadSeragamExtraExpenses();
      list.push({ keterangan: 'Pengeluaran Sekolah Lain', jumlah: 0 });
      saveSeragamExtraExpenses(list);
      renderSeragamExtraExpenses();
      calculateSeragamSummary();
    }

    function updateSeragamExtraExpense(idx, field, val) {
      const list = loadSeragamExtraExpenses();
      if (!list[idx]) return;
      if (field === 'jumlah') list[idx].jumlah = Math.max(0, parseFloat(val) || 0);
      else list[idx].keterangan = val;
      saveSeragamExtraExpenses(list);
      calculateSeragamSummary();
    }

    function deleteSeragamExtraExpense(idx) {
      const list = loadSeragamExtraExpenses();
      list.splice(idx, 1);
      saveSeragamExtraExpenses(list);
      renderSeragamExtraExpenses();
      calculateSeragamSummary();
    }

    function calculateSeragamSummary() {
      let totalOmzet = 0;
      let totalHpp = 0;

      seragamDatabase.forEach(s => {
        totalOmzet += (parseFloat(s.jual) || 0);
        totalHpp += (parseFloat(s.totalHpp) || 0);
      });

      const labaKotor = totalOmzet - totalHpp;
      const p = masterSeragamData.pembagian || defaultMasterSeragam.pembagian;

      const cashbackPctVal = (p.cashbackPct !== undefined && p.cashbackPct !== null && !isNaN(Number(p.cashbackPct))) ? Number(p.cashbackPct) : 15;
      const cashbackVendor = totalHpp * (cashbackPctVal / 100);
      const totalExtraExpenses = getSeragamExtraExpensesTotal();
      const labaBersih = (labaKotor + cashbackVendor) - totalExtraExpenses;
      const labaSiapBagi = Math.max(0, labaKotor - totalExtraExpenses);

      const extraListEl = document.getElementById('seragamExtraExpensesList');
      if (extraListEl && !extraListEl.contains(document.activeElement)) {
        renderSeragamExtraExpenses();
      }
      const elExtraTotal = document.getElementById('seragamExtraExpensesTotalDisplay');
      if (elExtraTotal) elExtraTotal.textContent = formatRupiah(totalExtraExpenses);
      const elSiapBagi = document.getElementById('seragamLabaSiapBagiDisplay');
      if (elSiapBagi) elSiapBagi.textContent = formatRupiah(labaSiapBagi);
      const elLabaSub = document.getElementById('seragamLabaSubLabel');
      if (elLabaSub) {
        elLabaSub.textContent = totalExtraExpenses > 0
          ? '(Omzet - Total HPP) + Cashback - Pengeluaran Lain'
          : '(Omzet - Total HPP) + Cashback Vendor';
      }

      const inpCb = document.getElementById('seragamCashbackPctInput');
      if (inpCb && document.activeElement !== inpCb) inpCb.value = cashbackPctVal;
      const lblCbSub = document.getElementById('seragamCashbackSubLabel');
      if (lblCbSub) lblCbSub.textContent = `${cashbackPctVal}% dari Total Belanja HPP`;
      const lblKop = document.getElementById('distKoperasiTitleLabel');
      if (lblKop) lblKop.textContent = `1. Koperasi Sekolah (${p.koperasiPct || 10}%)`;
      const lblOps = document.getElementById('distOpsTitleLabel');
      if (lblOps) lblOps.textContent = `2. Operasional Tim (${p.operasionalPct || 10}%)`;
      const lblGuru = document.getElementById('distGuruTitleLabel');
      if (lblGuru) lblGuru.textContent = `3. Guru & Staff (${p.guruPct || 80}%)`;
      const lblDistCb = document.getElementById('distCashbackTitleLabel');
      if (lblDistCb) lblDistCb.textContent = `4. Cashback Vendor (${cashbackPctVal}%)`;
      const lblDistCbSub = document.getElementById('distCashbackSubLabel');
      if (lblDistCbSub) lblDistCbSub.textContent = `${cashbackPctVal}% dari Total Belanja HPP`;
      const lblCbDesc = document.getElementById('seragamCashbackDescPct');
      if (lblCbDesc) lblCbDesc.textContent = cashbackPctVal;
      const koperasi = labaSiapBagi * ((p.koperasiPct || 10) / 100);
      const operasional = labaSiapBagi * ((p.operasionalPct || 10) / 100);
      const guruTotal = labaSiapBagi * ((p.guruPct || 80) / 100);

      const pengurusTotal = guruTotal * ((p.pengurusPct || 70) / 100);
      const anggotaTotal = guruTotal * ((p.anggotaPct || 30) / 100);

      const jmlPengurus = p.jmlPengurus || 7;
      const jmlAnggota = p.jmlAnggota || 8;
      const jmlCashbackOrg = p.jmlCashbackOrg || 14;

      const pengurusLabaPer = pengurusTotal / jmlPengurus;
      const anggotaLabaPer = anggotaTotal / jmlAnggota;
      const cashbackPer = cashbackVendor / jmlCashbackOrg;

      const pengurusTotalPer = pengurusLabaPer + cashbackPer;
      const anggotaTotalPer = anggotaLabaPer + cashbackPer;

      // Update 4 Kartu Finansial
      if (document.getElementById('seragamOmzetDisplay')) document.getElementById('seragamOmzetDisplay').textContent = formatRupiah(totalOmzet);
      if (document.getElementById('seragamHppDisplay')) document.getElementById('seragamHppDisplay').textContent = formatRupiah(totalHpp);
      if (document.getElementById('seragamLabaDisplay')) document.getElementById('seragamLabaDisplay').textContent = formatRupiah(labaBersih);
      if (document.getElementById('seragamCashbackDisplay')) document.getElementById('seragamCashbackDisplay').textContent = formatRupiah(cashbackVendor);
      if (typeof renderManajemenSeragamBukuPanel === 'function') renderManajemenSeragamBukuPanel();

      // Update 4 Pilar Pembagian
      if (document.getElementById('dist_koperasi')) document.getElementById('dist_koperasi').textContent = formatRupiah(koperasi);
      if (document.getElementById('dist_operasional')) document.getElementById('dist_operasional').textContent = formatRupiah(operasional);
      if (document.getElementById('dist_guru_total')) document.getElementById('dist_guru_total').textContent = formatRupiah(guruTotal);
      if (document.getElementById('dist_cashback_total')) document.getElementById('dist_cashback_total').textContent = formatRupiah(cashbackVendor);

      // Update Tabel Guru & Staff
      if (document.getElementById('dist_pengurus_pct_label')) document.getElementById('dist_pengurus_pct_label').textContent = `${p.pengurusPct || 70}% dari Sisa`;
      if (document.getElementById('dist_anggota_pct_label')) document.getElementById('dist_anggota_pct_label').textContent = `${p.anggotaPct || 30}% dari Sisa`;
      if (document.getElementById('dist_pengurus_count')) document.getElementById('dist_pengurus_count').textContent = jmlPengurus;
      if (document.getElementById('dist_pengurus_total')) document.getElementById('dist_pengurus_total').textContent = formatRupiah(pengurusTotal);
      if (document.getElementById('dist_pengurus_laba_per')) document.getElementById('dist_pengurus_laba_per').textContent = formatRupiah(pengurusLabaPer);
      if (document.getElementById('dist_cashback_per')) document.getElementById('dist_cashback_per').textContent = formatRupiah(cashbackPer);
      if (document.getElementById('dist_pengurus_total_per')) document.getElementById('dist_pengurus_total_per').textContent = formatRupiah(pengurusTotalPer);

      if (document.getElementById('dist_anggota_count')) document.getElementById('dist_anggota_count').textContent = jmlAnggota;
      if (document.getElementById('dist_anggota_total')) document.getElementById('dist_anggota_total').textContent = formatRupiah(anggotaTotal);
      if (document.getElementById('dist_anggota_laba_per')) document.getElementById('dist_anggota_laba_per').textContent = formatRupiah(anggotaLabaPer);
      if (document.getElementById('dist_cashback_per2')) document.getElementById('dist_cashback_per2').textContent = formatRupiah(cashbackPer);
      if (document.getElementById('dist_anggota_total_per')) document.getElementById('dist_anggota_total_per').textContent = formatRupiah(anggotaTotalPer);
      if (typeof calculateBukuSummary === 'function') calculateBukuSummary();
    }

    // --- MASTER DATA HARGA SERAGAM (TERPISAH) ---
    function renderMasterSeragamView() {
      const ms = masterSeragamData;

      // 1. Harga Jual
      if (document.getElementById('mj_HTL_L')) document.getElementById('mj_HTL_L').value = ms.hargaJual.HTL.L;
      if (document.getElementById('mj_HTL_P')) document.getElementById('mj_HTL_P').value = ms.hargaJual.HTL.P;
      if (document.getElementById('mj_KUL_L')) document.getElementById('mj_KUL_L').value = ms.hargaJual.KUL.L;
      if (document.getElementById('mj_KUL_P')) document.getElementById('mj_KUL_P').value = ms.hargaJual.KUL.P;
      if (document.getElementById('mj_DKV_L')) document.getElementById('mj_DKV_L').value = ms.hargaJual.DKV.L;
      if (document.getElementById('mj_DKV_P')) document.getElementById('mj_DKV_P').value = ms.hargaJual.DKV.P;

      // 2. HPP TS per Size (Nominal & Keterangan Editable)
      const ketDefaults = { S: 'Baju Tapak Suci Size S', M: 'Baju Tapak Suci Size M', L: 'Baju Tapak Suci Size L', XL: 'Baju Tapak Suci Size XL', XXL: 'Baju Tapak Suci Size XXL' };
      const tsKet = ms.hppTSKet || ketDefaults;
      ['S', 'M', 'L', 'XL', 'XXL'].forEach(sz => {
        const elVal = document.getElementById(`mts_${sz}`);
        if (elVal) elVal.value = ms.hppTS[sz];
        const elKet = document.getElementById(`mts_ket_${sz}`);
        if (elKet) elKet.value = tsKet[sz] !== undefined ? tsKet[sz] : (ketDefaults[sz] || '');
      });

      // 3. HPP Prodi & Aksesoris (Dapat diedit nama & harga, termasuk Rompi DKV)
      ['HTL', 'KUL', 'DKV'].forEach(pk => {
        const cfg = (ms.hppProdi && ms.hppProdi[pk]) ? ms.hppProdi[pk] : {};
        const elL = document.getElementById(`mprodi_${pk}_L`);
        const elP = document.getElementById(`mprodi_${pk}_P`);
        const elNama = document.getElementById(`mnama_${pk}`);
        const elNamaRompi = document.getElementById(`mnamaRompi_${pk}`);
        const elRompi = document.getElementById(`mrompi_${pk}`);
        const elNamaCelana = document.getElementById(`mnamaCelana_${pk}`);
        const elCelana = document.getElementById(`mcelana_${pk}`);

        if (elL) elL.value = cfg.L ?? 0;
        if (elP) elP.value = cfg.P ?? 0;
        if (elNama) elNama.value = cfg.namaBaju !== undefined ? cfg.namaBaju : `Baju Prodi ${pk}`;
        if (elNamaRompi) elNamaRompi.value = cfg.namaRompi !== undefined ? cfg.namaRompi : (pk === 'HTL' ? 'Rompi Endek HTL' : (pk === 'DKV' ? 'Rompi DKV' : ''));
        if (elRompi) elRompi.value = cfg.rompi ?? 0;
        if (elNamaCelana) elNamaCelana.value = cfg.namaCelana !== undefined ? cfg.namaCelana : (pk === 'KUL' ? 'Celana TB Kuliner' : '');
        if (elCelana) elCelana.value = cfg.celanaTB ?? 0;
      });

      // 4. Rincian Dasar L & P
      renderMasterDasarTables();

      // 5. Config Pembagian
      const p = ms.pembagian || defaultMasterSeragam.pembagian;
      if (document.getElementById('mcfg_koperasiPct')) document.getElementById('mcfg_koperasiPct').value = p.koperasiPct;
      if (document.getElementById('mcfg_operasionalPct')) document.getElementById('mcfg_operasionalPct').value = p.operasionalPct;
      if (document.getElementById('mcfg_pengurusPct')) document.getElementById('mcfg_pengurusPct').value = p.pengurusPct;
      if (document.getElementById('mcfg_jmlPengurus')) document.getElementById('mcfg_jmlPengurus').value = p.jmlPengurus;
      if (document.getElementById('mcfg_jmlAnggota')) document.getElementById('mcfg_jmlAnggota').value = p.jmlAnggota;
      if (document.getElementById('mcfg_jmlCashbackOrg')) document.getElementById('mcfg_jmlCashbackOrg').value = p.jmlCashbackOrg;
      if (document.getElementById('mcfg_cashbackPct')) document.getElementById('mcfg_cashbackPct').value = (p.cashbackPct !== undefined ? p.cashbackPct : 15);
    }

    function clearProdiHppField(prodi, fieldType) {
      if (!masterSeragamData.hppProdi || !masterSeragamData.hppProdi[prodi]) return;
      const labelMap = { baju: 'Baju Prodi', rompi: 'Rompi', celana: 'Celana / Aksesoris' };
      if (!confirm(`Hapus / kosongkan nominal ${labelMap[fieldType] || fieldType} untuk prodi ${prodi}?`)) return;

      if (fieldType === 'baju') {
        masterSeragamData.hppProdi[prodi].L = 0;
        masterSeragamData.hppProdi[prodi].P = 0;
        masterSeragamData.hppProdi[prodi].namaBaju = '';
      } else if (fieldType === 'rompi') {
        masterSeragamData.hppProdi[prodi].rompi = 0;
        masterSeragamData.hppProdi[prodi].namaRompi = '';
      } else if (fieldType === 'celana') {
        masterSeragamData.hppProdi[prodi].celanaTB = 0;
        masterSeragamData.hppProdi[prodi].namaCelana = '';
      }
      try { localStorage.setItem('smkm_master_seragam', JSON.stringify(masterSeragamData)); } catch (e) {}
      renderMasterSeragamView();
      seragamDatabase.forEach(item => recalculateSeragamItemFromMaster(item, item.lp, item.prodi));
      saveSeragamDatabase();
      renderSeragamTable();
      calculateSeragamSummary();
    }

    function getMasterKodeItemMapFromSeragam() {
      try {
        const key = (typeof SMKM_SHARED_CONFIG !== 'undefined' && SMKM_SHARED_CONFIG.storageKeys && SMKM_SHARED_CONFIG.storageKeys.seragamState)
          ? SMKM_SHARED_CONFIG.storageKeys.seragamState
          : 'smkm_seragam_state_v1';
        const raw = localStorage.getItem(key);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed?.masterItems) ? parsed.masterItems : [];
        const map = {};
        list.forEach(m => {
          if (m && m.kode) map[String(m.kode).trim().toUpperCase()] = m;
        });
        return map;
      } catch (e) {
        return {};
      }
    }

    function inferKodeFromDasarName(nama, gender) {
      const n = String(nama || '').toLowerCase();
      if (n.includes('putih')) return 'A1';
      if (n.includes('batik')) return 'A2';
      if ((n.includes('celana') || n.includes('rok')) && n.includes('hw')) return 'B3';
      if (n.includes('hw')) return gender === 'L' ? 'A5' : 'A3';
      if (n.includes('abu')) return 'B1';
      if (n.includes('hitam')) return 'B2';
      if (n.includes('kaos') && (n.includes('or') || n.includes('olahraga'))) return 'A7';
      if (n.includes('celana') && (n.includes('or') || n.includes('olahraga'))) return 'B4';
      if (n.includes('olahraga')) return 'A7';
      if (n.includes('kerudung') || n.includes('jilbab')) return 'C2';
      if (n.includes('fortasi')) return 'A8';
      return '';
    }

    function syncHppDasarItemsWithMasterKode() {
      const kodeMap = getMasterKodeItemMapFromSeragam();
      ['L', 'P'].forEach(lp => {
        const arr = masterSeragamData.hppDasarItems?.[lp];
        if (!Array.isArray(arr)) return;
        arr.forEach(it => {
          if (!it.kode) {
            it.kode = inferKodeFromDasarName(it.nama, lp);
          }
          // Jika Putra dan kode masih A3 tetapi di Master Kode Item ada A5 (Baju HW Putra), gunakan A5 jika ada
          if (lp === 'L' && it.kode === 'A3' && kodeMap['A5'] && !String(kodeMap['A5'].kategori || '').toLowerCase().includes('guru')) {
            it.kode = 'A5';
          }
          const kUpper = String(it.kode || '').trim().toUpperCase();
          if (kUpper && kodeMap[kUpper] && kodeMap[kUpper].nama) {
            it.nama = kodeMap[kUpper].nama;
          }
        });
      });
    }

    function renderMasterDasarTables() {
      syncHppDasarItemsWithMasterKode();
      const tbodyL = document.getElementById('masterDasarLTableBody');
      const tbodyP = document.getElementById('masterDasarPTableBody');
      if (!tbodyL || !tbodyP) return;

      tbodyL.innerHTML = '';
      let sumL = 0;
      masterSeragamData.hppDasarItems.L.forEach((it, idx) => {
        sumL += (parseFloat(it.harga) || 0);
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-1.5 px-3 font-medium text-slate-800">
            ${it.kode ? `<span class="inline-block px-1.5 py-0.5 mr-1.5 rounded bg-blue-50 border border-blue-200 text-blue-700 font-mono font-bold text-[10px]">${it.kode}</span>` : ''}
            <span>${it.nama}</span>
          </td>
          <td class="py-1.5 px-3 text-right">
            <input type="number" step="any" value="${it.harga}" onchange="updateMasterDasarPrice('L', ${idx}, this.value)" class="w-24 text-right px-2 py-1 border border-slate-300 rounded font-mono-num text-xs">
          </td>
        `;
        tbodyL.appendChild(tr);
      });
      if (document.getElementById('masterTotalDasarLDisplay')) {
        document.getElementById('masterTotalDasarLDisplay').textContent = `Total: ${formatRupiah(sumL)}`;
      }

      tbodyP.innerHTML = '';
      let sumP = 0;
      masterSeragamData.hppDasarItems.P.forEach((it, idx) => {
        sumP += (parseFloat(it.harga) || 0);
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-1.5 px-3 font-medium text-slate-800">
            ${it.kode ? `<span class="inline-block px-1.5 py-0.5 mr-1.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-mono font-bold text-[10px]">${it.kode}</span>` : ''}
            <span>${it.nama}</span>
          </td>
          <td class="py-1.5 px-3 text-right">
            <input type="number" step="any" value="${it.harga}" onchange="updateMasterDasarPrice('P', ${idx}, this.value)" class="w-24 text-right px-2 py-1 border border-slate-300 rounded font-mono-num text-xs">
          </td>
        `;
        tbodyP.appendChild(tr);
      });
      if (document.getElementById('masterTotalDasarPDisplay')) {
        document.getElementById('masterTotalDasarPDisplay').textContent = `Total: ${formatRupiah(sumP)}`;
      }
    }

    function updateMasterDasarPrice(gender, idx, newPrice) {
      if (!masterSeragamData.hppDasarItems[gender][idx]) return;
      masterSeragamData.hppDasarItems[gender][idx].harga = parseFloat(newPrice) || 0;
      try {
        localStorage.setItem('smkm_master_seragam', JSON.stringify(masterSeragamData));
      } catch (e) {}
      renderMasterDasarTables();
      seragamDatabase.forEach(item => {
        recalculateSeragamItemFromMaster(item, item.lp, item.prodi);
      });
      saveSeragamDatabase();
      renderSeragamTable();
      calculateSeragamSummary();
    }

    function saveMasterSeragamConfig() {
      try {
        // 1. Simpan Harga Jual
        masterSeragamData.hargaJual.HTL.L = parseFloat(document.getElementById('mj_HTL_L').value) || 2600000;
        masterSeragamData.hargaJual.HTL.P = parseFloat(document.getElementById('mj_HTL_P').value) || 2700000;
        masterSeragamData.hargaJual.KUL.L = parseFloat(document.getElementById('mj_KUL_L').value) || 2600000;
        masterSeragamData.hargaJual.KUL.P = parseFloat(document.getElementById('mj_KUL_P').value) || 2700000;
        masterSeragamData.hargaJual.DKV.L = parseFloat(document.getElementById('mj_DKV_L').value) || 2100000;
        masterSeragamData.hargaJual.DKV.P = parseFloat(document.getElementById('mj_DKV_P').value) || 2200000;

        // 2. Simpan TS (Nominal & Keterangan)
        masterSeragamData.hppTS.S = parseFloat(document.getElementById('mts_S').value) || 137000;
        masterSeragamData.hppTS.M = parseFloat(document.getElementById('mts_M').value) || 142000;
        masterSeragamData.hppTS.L = parseFloat(document.getElementById('mts_L').value) || 147000;
        masterSeragamData.hppTS.XL = parseFloat(document.getElementById('mts_XL').value) || 152000;
        masterSeragamData.hppTS.XXL = parseFloat(document.getElementById('mts_XXL').value) || 157000;
        if (!masterSeragamData.hppTSKet) masterSeragamData.hppTSKet = {};
        ['S', 'M', 'L', 'XL', 'XXL'].forEach(sz => {
          const elKet = document.getElementById(`mts_ket_${sz}`);
          if (elKet) masterSeragamData.hppTSKet[sz] = elKet.value.trim();
        });

        // 3. Simpan Prodi (Termasuk nama edit & Rompi DKV)
        ['HTL', 'KUL', 'DKV'].forEach(pk => {
          if (!masterSeragamData.hppProdi[pk]) masterSeragamData.hppProdi[pk] = {};
          masterSeragamData.hppProdi[pk].L = parseFloat(document.getElementById(`mprodi_${pk}_L`)?.value) || 0;
          masterSeragamData.hppProdi[pk].P = parseFloat(document.getElementById(`mprodi_${pk}_P`)?.value) || 0;
          masterSeragamData.hppProdi[pk].rompi = parseFloat(document.getElementById(`mrompi_${pk}`)?.value) || 0;
          masterSeragamData.hppProdi[pk].celanaTB = parseFloat(document.getElementById(`mcelana_${pk}`)?.value) || 0;
          const elNB = document.getElementById(`mnama_${pk}`);
          if (elNB) masterSeragamData.hppProdi[pk].namaBaju = elNB.value.trim();
          const elNR = document.getElementById(`mnamaRompi_${pk}`);
          if (elNR) masterSeragamData.hppProdi[pk].namaRompi = elNR.value.trim();
          const elNC = document.getElementById(`mnamaCelana_${pk}`);
          if (elNC) masterSeragamData.hppProdi[pk].namaCelana = elNC.value.trim();
        });

        // 4. Simpan Pembagian
        masterSeragamData.pembagian.koperasiPct = parseFloat(document.getElementById('mcfg_koperasiPct').value) || 10;
        masterSeragamData.pembagian.operasionalPct = parseFloat(document.getElementById('mcfg_operasionalPct').value) || 10;
        masterSeragamData.pembagian.pengurusPct = parseFloat(document.getElementById('mcfg_pengurusPct').value) || 70;
        masterSeragamData.pembagian.anggotaPct = 100 - masterSeragamData.pembagian.pengurusPct;
        masterSeragamData.pembagian.jmlPengurus = parseInt(document.getElementById('mcfg_jmlPengurus').value) || 7;
        masterSeragamData.pembagian.jmlAnggota = parseInt(document.getElementById('mcfg_jmlAnggota').value) || 8;
        masterSeragamData.pembagian.jmlCashbackOrg = parseInt(document.getElementById('mcfg_jmlCashbackOrg').value) || 14;
        const elCbCfg = document.getElementById('mcfg_cashbackPct');
        if (elCbCfg) masterSeragamData.pembagian.cashbackPct = Math.min(100, Math.max(0, parseFloat(elCbCfg.value) || 0));

        localStorage.setItem('smkm_master_seragam', JSON.stringify(masterSeragamData));

        // Sinkronkan seluruh pesanan seragam siswa otomatis dengan harga master baru
        seragamDatabase.forEach(item => {
          recalculateSeragamItemFromMaster(item, item.lp, item.prodi);
        });
        saveSeragamDatabase();
        renderSeragamTable();
        calculateSeragamSummary();
        renderMasterSeragamView();
        updateAddSeragamModalSizes();

        alert("Master Data Harga Seragam berhasil disimpan dan seluruh pesanan seragam otomatis disinkronkan!");
      } catch (e) {
        alert("Gagal menyimpan Master Data Seragam: " + e.message);
      }
    }

    function applyMasterToOrders() {
      if (!confirm("Terapkan patokan harga jual & HPP terbaru dari Master Data ke semua pesanan seragam siswa?")) return;
      seragamDatabase.forEach(item => {
        recalculateSeragamItemFromMaster(item, item.lp, item.prodi);
      });

      saveSeragamDatabase();
      renderSeragamTable();
      calculateSeragamSummary();
      alert("Seluruh data pesanan seragam siswa berhasil disinkronkan dengan Master Data!");
    }

    function resetMasterSeragamConfig() {
      if (!confirm("Kembalikan Master Data Harga Seragam ke patokan default sesuai file Excel?")) return;
      masterSeragamData = JSON.parse(JSON.stringify(defaultMasterSeragam));
      try {
        localStorage.setItem('smkm_master_seragam', JSON.stringify(masterSeragamData));
      } catch (e) {}
      seragamDatabase.forEach(item => {
        recalculateSeragamItemFromMaster(item, item.lp, item.prodi);
      });
      saveSeragamDatabase();
      renderSeragamTable();
      calculateSeragamSummary();
      renderMasterSeragamView();
      updateAddSeragamModalSizes();
      alert("Master Data Harga Seragam berhasil di-reset ke standar file Excel!");
    }

    function updateAddSeragamModalSizes() {
      const sel = document.getElementById('newSeragamSize');
      if (!sel) return;
      const currentVal = sel.value || 'L';
      const sizes = ['-', 'S', 'M', 'L', 'XL', 'XXL'];
      sel.innerHTML = sizes.map(sz => {
        if (sz === '-') {
          return `<option value="-">- (Tidak Ambil / Custom - Rp 0)</option>`;
        }
        const price = getMasterTSPrice(sz);
        return `<option value="${sz}">Size ${sz} (HPP ${formatRupiah(price)})</option>`;
      }).join('');
      if (sizes.includes(currentVal)) {
        sel.value = currentVal;
      }
    }

    let currentRoCategoryFilter = 'all';

    function filterRequestOrderCategory(cat) {
      currentRoCategoryFilter = cat;
      const cats = ['all', 'seragam', 'buku', 'atribut'];
      cats.forEach(c => {
        const btn = document.getElementById(`btn-ro-cat-${c}`);
        if (btn) {
          if (c.toLowerCase() === cat.toLowerCase()) {
            btn.className = "px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white shadow-2xs transition flex items-center gap-1";
          } else {
            btn.className = "px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition flex items-center gap-1";
          }
        }
      });
      filterRequestOrderTable();
    }

    function filterRequestOrderTable() {
      const tbody = document.getElementById('requestOrderTableBody');
      const tfoot = document.getElementById('requestOrderTableFoot');
      if (!tbody) return;
      tbody.innerHTML = '';

      const q = (document.getElementById('roSearchInput')?.value || '').toLowerCase().trim();
      const statusFilter = document.getElementById('roFilterStatus')?.value || 'all';
      const paymentFilter = document.getElementById('roFilterPayment')?.value || 'all';

      // 1. Hitung Metric KPI Keseluruhan (Global)
      let seragamQty = 0, seragamBiaya = 0, seragamTerbayar = 0, seragamHutang = 0;
      let bukuQty = 0, bukuBiaya = 0, bukuTerbayar = 0, bukuHutang = 0;
      let totalBiayaAll = 0, totalTerbayarAll = 0, totalHutangAll = 0;
      let countDraft = 0, countDipesan = 0, countGudang = 0, countSelesai = 0;
      let countLunas = 0, countHutang = 0;

      requestOrderList.forEach(ro => {
        const qty = Number(ro.qty) || 0;
        const biaya = Number(ro.totalBiaya || (ro.biayaSatuan * qty) || 0);
        const paid = getRoPaidAmount(ro.id);
        const debt = Math.max(0, biaya - paid);

        totalBiayaAll += biaya;
        totalTerbayarAll += paid;
        totalHutangAll += debt;

        if (debt === 0 && biaya > 0) countLunas++;
        else if (debt > 0) countHutang++;

        if (ro.kategori === 'Seragam') {
          seragamQty += qty;
          seragamBiaya += biaya;
          seragamTerbayar += paid;
          seragamHutang += debt;
        } else if (ro.kategori === 'Buku') {
          bukuQty += qty;
          bukuBiaya += biaya;
          bukuTerbayar += paid;
          bukuHutang += debt;
        }

        const st = ro.status || 'Draft';
        if (st === 'Draft') countDraft++;
        else if (st === 'Dipesan ke Vendor' || st === 'Proses Produksi' || st === 'Diproses') countDipesan++;
        else if (st === 'Diterima di Gudang') countGudang++;
        else if (st === 'Selesai Distribusi' || st === 'Selesai') countSelesai++;
      });

      const elSeragamQty = document.getElementById('roSeragamQtyDisplay');
      if (elSeragamQty) elSeragamQty.textContent = `${seragamQty} Stel`;
      const elSeragamBiaya = document.getElementById('roSeragamBiayaDisplay');
      if (elSeragamBiaya) {
        elSeragamBiaya.innerHTML = `
          <div class="text-[11px] font-bold text-amber-900">Req: ${formatRupiah(seragamBiaya)}</div>
          <div class="text-[10px] font-semibold text-emerald-700">Dibayar: ${formatRupiah(seragamTerbayar)}</div>
          <div class="text-[10px] font-bold text-rose-700">Sisa Hutang: ${formatRupiah(seragamHutang)}</div>
        `;
      }

      const elBukuQty = document.getElementById('roBukuQtyDisplay');
      if (elBukuQty) elBukuQty.textContent = `${bukuQty} Eksemplar`;
      const elBukuBiaya = document.getElementById('roBukuBiayaDisplay');
      if (elBukuBiaya) {
        elBukuBiaya.innerHTML = `
          <div class="text-[11px] font-bold text-indigo-900">Req: ${formatRupiah(bukuBiaya)}</div>
          <div class="text-[10px] font-semibold text-emerald-700">Dibayar: ${formatRupiah(bukuTerbayar)}</div>
          <div class="text-[10px] font-bold text-rose-700">Sisa Hutang: ${formatRupiah(bukuHutang)}</div>
        `;
      }

      const elTotalBiaya = document.getElementById('roTotalBiayaDisplay');
      if (elTotalBiaya) {
        elTotalBiaya.innerHTML = `
          <div class="text-lg font-black text-slate-900">${formatRupiah(totalBiayaAll)}</div>
          <div class="text-[10px] font-semibold text-emerald-700">Kas Realisasi: ${formatRupiah(totalTerbayarAll)}</div>
          <div class="text-[10px] font-bold text-rose-700">Total Terhutang: ${formatRupiah(totalHutangAll)}</div>
        `;
      }

      const elStatus = document.getElementById('roStatusLogistikDisplay');
      if (elStatus) {
        elStatus.innerHTML = `
          <div class="flex items-center justify-between text-[10px] mb-0.5">
            <span>Dipesan: <b class="text-amber-700 font-mono-num">${countDipesan}</b></span>
            <span>Gudang: <b class="text-emerald-700 font-mono-num">${countGudang}</b></span>
          </div>
          <div class="flex items-center justify-between text-[10px] border-t border-slate-100 pt-0.5">
            <span class="text-emerald-700 font-bold">Lunas: ${countLunas}</span>
            <span class="text-rose-700 font-bold">Terhutang: ${countHutang}</span>
          </div>
        `;
      }

      // 2. Filter Baris Tabel
      const filtered = requestOrderList.filter(ro => {
        const matchCat = currentRoCategoryFilter === 'all' || ro.kategori === currentRoCategoryFilter;
        let matchStatus = true;
        if (statusFilter !== 'all') {
          if (statusFilter === 'Dipesan ke Vendor') {
            matchStatus = ro.status === 'Dipesan ke Vendor' || ro.status === 'Diproses';
          } else if (statusFilter === 'Selesai Distribusi') {
            matchStatus = ro.status === 'Selesai Distribusi' || ro.status === 'Selesai';
          } else {
            matchStatus = ro.status === statusFilter;
          }
        }

        let matchPayment = true;
        const paid = getRoPaidAmount(ro.id);
        const debt = Math.max(0, Number(ro.totalBiaya || 0) - paid);
        if (paymentFilter === 'lunas') {
          matchPayment = debt === 0 && Number(ro.totalBiaya || 0) > 0;
        } else if (paymentFilter === 'cicil') {
          matchPayment = paid > 0 && debt > 0;
        } else if (paymentFilter === 'hutang') {
          matchPayment = debt > 0;
        }

        const matchQ = !q || 
          (ro.id || '').toLowerCase().includes(q) ||
          (ro.nama || '').toLowerCase().includes(q) ||
          (ro.item || '').toLowerCase().includes(q) ||
          (ro.vendor || '').toLowerCase().includes(q) ||
          (ro.spesifikasi || '').toLowerCase().includes(q);
        return matchCat && matchStatus && matchPayment && matchQ;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="14" class="py-8 text-center text-slate-400">
              <div class="flex flex-col items-center justify-center gap-1.5">
                <i data-lucide="inbox" class="w-7 h-7 text-slate-300"></i>
                <p class="font-bold text-xs text-slate-600">Tidak ada item Request Order yang sesuai kriteria filter.</p>
                <p class="text-[11px] text-slate-400">Gunakan tombol "+ Buat Request Order Baru" atau "Rekap Otomatis dari Siswa".</p>
              </div>
            </td>
          </tr>
        `;
        if (tfoot) tfoot.innerHTML = '';
        safeCreateIcons();
        return;
      }

      let sumFilteredQty = 0;
      let sumFilteredBiaya = 0;
      let sumFilteredTerbayar = 0;
      let sumFilteredHutang = 0;

      filtered.forEach((ro, idx) => {
        const qty = Number(ro.qty) || 0;
        const biaya = Number(ro.totalBiaya || (ro.biayaSatuan * qty) || 0);
        const terbayar = getRoPaidAmount(ro.id);
        const sisaHutang = Math.max(0, biaya - terbayar);

        sumFilteredQty += qty;
        sumFilteredBiaya += biaya;
        sumFilteredTerbayar += terbayar;
        sumFilteredHutang += sisaHutang;

        let badgeCat = '';
        if (ro.kategori === 'Seragam') {
          badgeCat = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 inline-flex items-center gap-1"><i data-lucide="shirt" class="w-3 h-3"></i> Seragam</span>`;
        } else if (ro.kategori === 'Buku') {
          badgeCat = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-100 text-indigo-900 border border-indigo-300 inline-flex items-center gap-1"><i data-lucide="book-open" class="w-3 h-3"></i> Buku</span>`;
        } else {
          badgeCat = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-900 border border-purple-300 inline-flex items-center gap-1"><i data-lucide="tag" class="w-3 h-3"></i> Atribut</span>`;
        }

        let badgeBayar = '';
        if (sisaHutang === 0 && biaya > 0) {
          badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 whitespace-nowrap">Lunas</span>`;
        } else if (terbayar > 0) {
          const persen = Math.round((terbayar / biaya) * 100);
          badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 whitespace-nowrap">DP ${persen}%</span>`;
        } else {
          badgeBayar = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300 whitespace-nowrap">Hutang 100%</span>`;
        }

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-2 font-mono font-bold text-indigo-700">
            <span class="px-1.5 py-0.5 bg-indigo-50 border border-indigo-200 rounded text-[11px]">${ro.id}</span>
          </td>
          <td class="py-2.5 px-2 text-slate-500 font-mono text-[11px]">${ro.tgl}</td>
          <td class="py-2.5 px-2">${badgeCat}</td>
          <td class="py-2.5 px-3">
            <span class="font-bold text-slate-900 block text-xs">${ro.item}</span>
            <span class="text-[10px] text-slate-500 font-medium">${ro.spesifikasi || '-'}</span>
          </td>
          <td class="py-2.5 px-3">
            <span class="font-bold text-slate-900 block text-xs">${ro.nama}</span>
            <span class="text-[10px] text-slate-400 font-semibold uppercase">${ro.prodi ? 'Prodi: ' + ro.prodi : 'Umum / Buffer'}</span>
          </td>
          <td class="py-2.5 px-2 font-medium text-slate-700 text-xs">${ro.vendor || '-'}</td>
          <td class="py-2.5 px-2 text-center font-mono-num font-bold text-xs">
            ${qty} <span class="text-[10px] text-slate-400 font-normal">${ro.satuan || 'Stel'}</span>
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-bold text-slate-900 text-xs" title="1. Total Nilai Request Pesanan">
            ${formatRupiah(biaya)}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-bold text-emerald-700 text-xs" title="2. Total Realisasi Pembayaran Kas Keluar">
            ${formatRupiah(terbayar)}
          </td>
          <td class="py-2.5 px-2 text-right font-mono-num font-bold text-rose-700 text-xs" title="3. Sisa Terhutang ke Vendor">
            ${formatRupiah(sisaHutang)}
          </td>
          <td class="py-2.5 px-2 text-center">
            ${badgeBayar}
          </td>
          <td class="py-2.5 px-2 text-center">
            <select onchange="changeRequestOrderStatus('${ro.id}', this.value)" class="px-2 py-1 rounded-lg border text-[10px] font-bold ${
              (ro.status === 'Selesai Distribusi' || ro.status === 'Selesai') ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
              ro.status === 'Diterima di Gudang' ? 'bg-teal-50 text-teal-800 border-teal-300' :
              ro.status === 'Proses Produksi' ? 'bg-blue-50 text-blue-800 border-blue-300' :
              (ro.status === 'Dipesan ke Vendor' || ro.status === 'Diproses') ? 'bg-amber-50 text-amber-900 border-amber-300' :
              'bg-slate-100 text-slate-700 border-slate-300'
            }">
              <option value="Draft" ${ro.status === 'Draft' ? 'selected' : ''}>Draft</option>
              <option value="Dipesan ke Vendor" ${(ro.status === 'Dipesan ke Vendor' || ro.status === 'Diproses') ? 'selected' : ''}>Dipesan ke Vendor</option>
              <option value="Proses Produksi" ${ro.status === 'Proses Produksi' ? 'selected' : ''}>Proses Produksi</option>
              <option value="Diterima di Gudang" ${ro.status === 'Diterima di Gudang' ? 'selected' : ''}>Diterima di Gudang</option>
              <option value="Selesai Distribusi" ${(ro.status === 'Selesai Distribusi' || ro.status === 'Selesai') ? 'selected' : ''}>Selesai Distribusi</option>
            </select>
          </td>
          <td class="py-2.5 px-2 text-center">
            <button onclick="toggleAccKetuaRo('${ro.id}')" class="px-2 py-1 rounded-lg text-[10px] font-bold border transition ${ro.accKetua ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'}" title="${ro.accKetua ? 'Disetujui Ketua SPMB' : 'Klik untuk ACC Ketua SPMB'}">
              ${ro.accKetua ? `ACC (${ro.accKetuaTgl || 'OK'})` : 'ACC Ketua SPMB'}
            </button>
          </td>
          <td class="py-2.5 px-2 text-center">
            <div class="flex items-center justify-center gap-1">
              <button onclick="openModalBayarRo('${ro.id}')" title="Catat Pembayaran Kas Keluar / Cicil ke Vendor (Buka Catat Biaya SPMB)" class="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg transition">
                <i data-lucide="hand-coins" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="printSingleRequestOrder('${ro.id}')" title="Cetak SPK / Purchase Order" class="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg transition">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="deleteRequestOrder('${ro.id}')" title="Hapus Order" class="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      if (tfoot) {
        tfoot.innerHTML = `
          <tr>
            <td colspan="6" class="py-2.5 px-3 uppercase tracking-wider text-xs">Total (${filtered.length} Request Order)</td>
            <td class="py-2.5 px-2 text-center font-mono-num font-black text-xs">${sumFilteredQty}</td>
            <td class="py-2.5 px-2 text-right font-mono-num font-black text-slate-900 text-xs">${formatRupiah(sumFilteredBiaya)}</td>
            <td class="py-2.5 px-2 text-right font-mono-num font-black text-emerald-800 text-xs">${formatRupiah(sumFilteredTerbayar)}</td>
            <td class="py-2.5 px-2 text-right font-mono-num font-black text-rose-800 text-xs">${formatRupiah(sumFilteredHutang)}</td>
            <td colspan="4"></td>
          </tr>
        `;
      }
      safeCreateIcons();
    }

    function renderRequestOrderTable() {
      filterRequestOrderTable();
    }

    function onReqOrderCategoryChange(cat) {
      const inpTipe = document.getElementById('reqOrderTipe');
      if (inpTipe) inpTipe.value = cat;

      const rSeragam = document.getElementById('lblRadioCatSeragam');
      const rBuku = document.getElementById('lblRadioCatBuku');
      const rAtribut = document.getElementById('lblRadioCatAtribut');
      if (rSeragam) rSeragam.className = cat === 'Seragam' ? "flex items-center justify-center gap-1.5 p-2 rounded-xl border border-amber-300 bg-amber-50/70 cursor-pointer font-bold text-amber-900 text-xs text-center" : "flex items-center justify-center gap-1.5 p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-bold text-slate-700 text-xs text-center";
      if (rBuku) rBuku.className = cat === 'Buku' ? "flex items-center justify-center gap-1.5 p-2 rounded-xl border border-indigo-300 bg-indigo-50/70 cursor-pointer font-bold text-indigo-900 text-xs text-center" : "flex items-center justify-center gap-1.5 p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-bold text-slate-700 text-xs text-center";
      if (rAtribut) rAtribut.className = cat === 'Atribut' ? "flex items-center justify-center gap-1.5 p-2 rounded-xl border border-purple-300 bg-purple-50/70 cursor-pointer font-bold text-purple-900 text-xs text-center" : "flex items-center justify-center gap-1.5 p-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer font-bold text-slate-700 text-xs text-center";

      const selItem = document.getElementById('reqOrderItem');
      const inpVendor = document.getElementById('reqOrderVendor');
      const selSatuan = document.getElementById('reqOrderSatuan');
      const inpBiaya = document.getElementById('reqOrderBiayaSatuan');
      const inpSpesifikasi = document.getElementById('reqOrderSpesifikasi');
      if (!selItem) return;
      selItem.innerHTML = '';

      if (cat === 'Seragam') {
        if (inpVendor) inpVendor.value = "CV. Konveksi Bintang Dewata";
        if (selSatuan) selSatuan.value = "Stel";
        if (inpBiaya) inpBiaya.value = 147000;
        if (inpSpesifikasi) {
          inpSpesifikasi.placeholder = "Misal: Size L, Celana Standar";
          inpSpesifikasi.value = "Size L";
        }

        const seragamItems = [
          { name: "Baju Tapak Suci (TS) Lengkap", hpp: 147000, spec: "Size L (HPP Rp 147.000)" },
          { name: "Baju Praktik DKV (Kemeja Kejuruan)", hpp: 130000, spec: "Bordir SKeMSA DKV" },
          { name: "Baju Chef Praktik Kuliner", hpp: 165000, spec: "Baju Chef Putih Double Breasted" },
          { name: "Celana TB Kuliner", hpp: 141500, spec: "Celana Hitam Praktik Boga" },
          { name: "Rompi Praktik Perhotelan", hpp: 125000, spec: "Rompi Hitam Formal F&B Service" },
          { name: "Seragam Olahraga SKeMSA", hpp: 114000, spec: "Kaos TC + Celana Training Diadora" },
          { name: "Baju Batik Identitas SKeMSA", hpp: 133000, spec: "Batik Printing SKeMSA Motif Bali" },
          { name: "Baju Putih Abu SMK Lengkap", hpp: 236500, spec: "Kemeja Bordir + Celana Abu" },
          { name: "Paket Lengkap 6 Stel Seragam Siswa", hpp: 1332450, spec: "Putih Abu, Batik, HW, OR, Baju Prodi, TS" }
        ];

        seragamItems.forEach(it => {
          const opt = document.createElement('option');
          opt.value = it.name;
          opt.dataset.hpp = it.hpp;
          opt.dataset.spec = it.spec;
          opt.textContent = `${it.name} (${formatRupiah(it.hpp)})`;
          selItem.appendChild(opt);
        });
      } else if (cat === 'Buku') {
        if (inpVendor) inpVendor.value = "Penerbit Erlangga / Percetakan Surya";
        if (selSatuan) selSatuan.value = "Eksemplar";
        if (inpBiaya) inpBiaya.value = 50000;
        if (inpSpesifikasi) {
          inpSpesifikasi.placeholder = "Misal: Kurikulum Merdeka 2026, Semester 1 & 2";
          inpSpesifikasi.value = "Kurikulum Merdeka 2026";
        }

        if (Array.isArray(masterPerlengkapanItems) && masterPerlengkapanItems.length > 0) {
          masterPerlengkapanItems.forEach(b => {
            const opt = document.createElement('option');
            opt.value = b.nama;
            opt.dataset.hpp = b.modal || 50000;
            opt.dataset.spec = `[${b.kode}] ${b.peruntukan || 'Kelas X'}`;
            opt.textContent = `[${b.kode}] ${b.nama} (${formatRupiah(b.modal || 0)})`;
            selItem.appendChild(opt);
          });
        } else {
          const defBooks = [
            { name: "Buku Paket Bahasa Indonesia Merdeka", hpp: 65000, spec: "Kelas X Vokasi" },
            { name: "Buku Paket Matematika Terapan", hpp: 70000, spec: "Kelas X Vokasi" },
            { name: "Buku Paket Bahasa Inggris Vokasi", hpp: 68000, spec: "Kelas X Vokasi" },
            { name: "Modul Praktikum Desain Grafis DKV", hpp: 35000, spec: "Produktif DKV" },
            { name: "Modul Pengolahan Makanan Kontinental", hpp: 35000, spec: "Produktif Kuliner" },
            { name: "Modul Front Office & Housekeeping", hpp: 35000, spec: "Produktif Perhotelan" }
          ];
          defBooks.forEach(b => {
            const opt = document.createElement('option');
            opt.value = b.name;
            opt.dataset.hpp = b.hpp;
            opt.dataset.spec = b.spec;
            opt.textContent = `${b.name} (${formatRupiah(b.hpp)})`;
            selItem.appendChild(opt);
          });
        }
      } else {
        if (inpVendor) inpVendor.value = "Mitra Atribut Sekolah Nusantara";
        if (selSatuan) selSatuan.value = "Set";
        if (inpBiaya) inpBiaya.value = 25000;
        if (inpSpesifikasi) {
          inpSpesifikasi.placeholder = "Misal: Bordir Logo SMKM Standar";
          inpSpesifikasi.value = "Atribut Lengkap";
        }

        const atributs = [
          { name: "Dasi Sekolah + Bordir Logo SMKM", hpp: 15000, spec: "Dasi Navy Bordir" },
          { name: "Topi Hizbul Wathan (HW)", hpp: 20000, spec: "Baret Hijau HW" },
          { name: "Sabuk Kuningan Tapak Suci", hpp: 25000, spec: "Sabuk Gesper Kuningan" },
          { name: "Jas Almamater SKeMSA", hpp: 120000, spec: "Bahan Twist Navy Bordir SKeMSA" }
        ];
        atributs.forEach(a => {
          const opt = document.createElement('option');
          opt.value = a.name;
          opt.dataset.hpp = a.hpp;
          opt.dataset.spec = a.spec;
          opt.textContent = `${a.name} (${formatRupiah(a.hpp)})`;
          selItem.appendChild(opt);
        });
      }

      onReqOrderItemChange();
    }

    function onReqOrderItemChange() {
      const selItem = document.getElementById('reqOrderItem');
      const opt = selItem?.options[selItem.selectedIndex];
      if (opt) {
        if (opt.dataset.hpp) {
          const inpBiaya = document.getElementById('reqOrderBiayaSatuan');
          if (inpBiaya) inpBiaya.value = opt.dataset.hpp;
        }
        if (opt.dataset.spec && !document.getElementById('reqOrderSpesifikasi')?.value) {
          const inpSpec = document.getElementById('reqOrderSpesifikasi');
          if (inpSpec) inpSpec.value = opt.dataset.spec;
        }
      }
      calculateReqOrderTotalLive();
    }

    function onReqOrderTargetChange() {
      const selTarget = document.getElementById('reqOrderSiswa');
      const opt = selTarget?.options[selTarget.selectedIndex];
      if (opt && opt.dataset.sizeTs && opt.dataset.sizeTs !== '-') {
        const inpSpec = document.getElementById('reqOrderSpesifikasi');
        if (document.getElementById('reqOrderTipe')?.value === 'Seragam' && inpSpec) {
          inpSpec.value = `Size ${opt.dataset.sizeTs} (Sesuai Pilihan Siswa)`;
          const hpp = getMasterTSPrice(opt.dataset.sizeTs);
          if (hpp > 0) {
            const inpBiaya = document.getElementById('reqOrderBiayaSatuan');
            if (inpBiaya) inpBiaya.value = hpp;
          }
        }
      }
      calculateReqOrderTotalLive();
    }

    function calculateReqOrderTotalLive() {
      const qty = parseInt(document.getElementById('reqOrderQty')?.value) || 0;
      const hpp = parseFloat(document.getElementById('reqOrderBiayaSatuan')?.value) || 0;
      const total = qty * hpp;
      const display = document.getElementById('reqOrderTotalDisplay');
      if (display) display.textContent = formatRupiah(total);
    }

    function populateReqOrderSiswaDropdown() {
      const sel = document.getElementById('reqOrderSiswa');
      if (!sel) return;
      sel.innerHTML = '';

      const optMassal = document.createElement('option');
      optMassal.value = "Pengadaan Massal Angkatan 2026";
      optMassal.textContent = "[MASSAL] Seluruh Siswa Baru Angkatan 2026";
      sel.appendChild(optMassal);

      const optGudang = document.createElement('option');
      optGudang.value = "Stok Buffer Gudang Sekolah";
      optGudang.textContent = "[GUDANG] Stok Penyangga / Cadangan Gudang Sekolah";
      sel.appendChild(optGudang);

      if (Array.isArray(seragamDatabase) && seragamDatabase.length > 0) {
        seragamDatabase.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.nama;
          opt.dataset.prodi = s.prodi;
          opt.dataset.sizeTs = s.size || '-';
          opt.textContent = `${s.nama} (${s.prodi} - TS: Size ${s.size || "-" })`;
          sel.appendChild(opt);
        });
      } else if (Array.isArray(spmbStudents)) {
        spmbStudents.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.nama;
          opt.dataset.prodi = s.prodi;
          opt.textContent = `${s.nama} (${s.prodi})`;
          sel.appendChild(opt);
        });
      }
    }

    function saveRequestOrder(e) {
      e.preventDefault();
      const kategori = document.getElementById('reqOrderTipe')?.value || 'Seragam';
      const targetVal = document.getElementById('reqOrderSiswa')?.value || 'Pengadaan Massal';
      const selTarget = document.getElementById('reqOrderSiswa');
      const optTarget = selTarget?.options[selTarget.selectedIndex];
      const prodi = optTarget?.dataset?.prodi || 'Semua';

      const item = document.getElementById('reqOrderItem')?.value || 'Item Perlengkapan';
      const spesifikasi = document.getElementById('reqOrderSpesifikasi')?.value || '-';
      const vendor = document.getElementById('reqOrderVendor')?.value || 'Vendor Rekanan';
      const qty = parseInt(document.getElementById('reqOrderQty')?.value) || 1;
      const satuan = document.getElementById('reqOrderSatuan')?.value || 'Stel';
      const biayaSatuan = parseFloat(document.getElementById('reqOrderBiayaSatuan')?.value) || 0;
      const totalBiaya = qty * biayaSatuan;
      const status = document.getElementById('reqOrderStatus')?.value || 'Dipesan ke Vendor';
      const notes = document.getElementById('reqOrderNotes')?.value.trim() || 'Request order resmi perlengkapan';

      const now = new Date();
      const tglStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth()+1).toString().padStart(2, '0')}`;

      const newRo = {
        id: `RO-${Date.now().toString().slice(-4)}`,
        tgl: tglStr,
        kategori,
        nama: targetVal,
        prodi,
        item,
        spesifikasi,
        vendor,
        qty,
        satuan,
        biayaSatuan,
        totalBiaya,
        notes,
        status
      };

      requestOrderList.unshift(newRo);
      saveRequestOrderList();
      closeModal('requestOrderModal');
      renderRequestOrderTable();
      switchPerlengkapanTab('order');
      alert(`Request Order "${newRo.id}" untuk "${item}" berhasil dibuat dan dicatat dalam log pengadaan!`);
    }

    function toggleAccKetuaRo(id) {
      const ro = requestOrderList.find(x => x.id === id);
      if (!ro) return;
      ro.accKetua = !ro.accKetua;
      ro.accKetuaTgl = ro.accKetua ? new Date().toLocaleDateString('id-ID') : '';
      ro.accKetuaNama = ro.accKetua ? 'Ronny Irvano (Ketua SPMB)' : '';
      saveRequestOrderList();
      filterRequestOrderTable();
    }

    function generateBatchPoFromStudents() {
      const activeList = (Array.isArray(seragamDatabase) ? seragamDatabase : []).filter(item => {
        const sp = Array.isArray(spmbStudents)
          ? spmbStudents.find(s => (s.nama || '').trim().toLowerCase() === (item.nama || '').trim().toLowerCase())
          : null;
        return !(sp && sp.statusSiswa === 'mundur');
      });
      if (activeList.length === 0) {
        alert('Belum ada data pesanan seragam siswa aktif. Klik "Tarik Siswa Sudah Bayar" di tab Pesanan Seragam terlebih dahulu.');
        return;
      }
      const list = activeList.filter(item => item.fittingStatus === 'Sudah Fitting');
      if (list.length === 0) {
        alert('Belum ada siswa berstatus "Sudah Fitting". Ubah Status Fitting siswa menjadi "Sudah Fitting" di tab Pesanan Seragam setelah siswa mencoba baju contoh sebelum membuat PO!');
        return;
      }

      const byProdi = {};
      list.forEach(it => {
        const pk = (it.prodi || 'DKV').toUpperCase();
        if (!byProdi[pk]) byProdi[pk] = { qty: 0, totalHpp: 0, sizes: {}, atasan: {}, bawahan: {}, olahraga: {}, names: [] };
        byProdi[pk].qty += 1;
        byProdi[pk].totalHpp += (parseFloat(it.totalHpp) || 0);
        const sz = it.size || '-';
        const sAtas = it.fitAtasan || '-';
        const sBawah = it.fitBawahan || '-';
        const sOr = it.fitOlahraga || sz;
        byProdi[pk].sizes[sz] = (byProdi[pk].sizes[sz] || 0) + 1;
        byProdi[pk].atasan[sAtas] = (byProdi[pk].atasan[sAtas] || 0) + 1;
        byProdi[pk].bawahan[sBawah] = (byProdi[pk].bawahan[sBawah] || 0) + 1;
        byProdi[pk].olahraga[sOr] = (byProdi[pk].olahraga[sOr] || 0) + 1;
        byProdi[pk].names.push(it.nama);
      });

      const prodiKeys = Object.keys(byProdi);
      if (!confirm(`Buat ${prodiKeys.length} PO kolektif otomatis dari ${list.length} siswa seragam aktif (Prodi: ${prodiKeys.join(', ')})?`)) return;

      const tglStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
      const ts = Date.now().toString().slice(-4);
      prodiKeys.forEach((pk, idx) => {
        const grp = byProdi[pk];
        const fmtGrp = obj => Object.entries(obj).map(([k, c]) => `${k}:${c}`).join(', ');
        const avgHpp = grp.qty > 0 ? Math.round(grp.totalHpp / grp.qty) : 0;
        requestOrderList.unshift({
          id: `PO-${pk}-${ts}${idx + 1}`,
          tgl: tglStr,
          kategori: 'Seragam',
          nama: `Kolektif ${grp.qty} Siswa (${pk})`,
          prodi: pk,
          item: `Paket Seragam Siswa Prodi ${pk} (Batch PO)`,
          spesifikasi: `Baju [${fmtGrp(grp.atasan)}] | Celana/Rok [${fmtGrp(grp.bawahan)}] | OR/TS [${fmtGrp(grp.olahraga)}]`,
          vendor: 'Konveksi Mitra Seragam',
          qty: grp.qty,
          satuan: 'Paket',
          biayaSatuan: avgHpp,
          totalBiaya: grp.totalHpp,
          status: 'Draft',
          accKetua: false,
          accKetuaTgl: '',
          accKetuaNama: ''
        });
      });

      saveRequestOrderList();
      filterRequestOrderTable();
      alert(`Berhasil membuat ${prodiKeys.length} Request Order / PO kolektif (Status: Draft, menunggu ACC Ketua SPMB).`);
    }

    function changeRequestOrderStatus(id, newStatus) {
      const ro = requestOrderList.find(x => x.id === id);
      if (!ro) return;
      if (newStatus === 'Dipesan ke Vendor' && !ro.accKetua) {
        alert('Request Order ini belum di-ACC Ketua SPMB. Klik tombol "ACC Ketua SPMB" terlebih dahulu sebelum memesan ke vendor.');
        filterRequestOrderTable();
        return;
      }
      ro.status = newStatus;
      saveRequestOrderList();
      filterRequestOrderTable();
    }

    function deleteRequestOrder(id) {
      const idx = requestOrderList.findIndex(x => x.id === id);
      if (idx < 0) return;
      const ro = requestOrderList[idx];
      if (!confirm(`Hapus request order "${ro.id}" (${ro.item})?`)) return;
      requestOrderList.splice(idx, 1);
      saveRequestOrderList();
      filterRequestOrderTable();
    }

    function openModalRekapKebutuhan() {
      const container = document.getElementById('rekapKebutuhanContainer');
      if (!container) return;

      const sizeCounts = { 'S': 0, 'M': 0, 'L': 0, 'XL': 0, 'XXL': 0, 'Custom': 0 };
      const prodiCounts = { 'DKV': 0, 'KUL': 0, 'HTL': 0 };
      let totalSiswa = 0;

      const dataSource = (Array.isArray(seragamDatabase) && seragamDatabase.length > 0) ? seragamDatabase : spmbStudents;

      dataSource.forEach(s => {
        totalSiswa++;
        const sz = s.size || '-';
        if (sizeCounts[sz] !== undefined) sizeCounts[sz]++;
        else sizeCounts['Custom']++;

        const p = s.prodi || 'DKV';
        if (prodiCounts[p] !== undefined) prodiCounts[p]++;
      });

      container.innerHTML = `
        <div class="p-3.5 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-black text-amber-900 text-xs flex items-center gap-1.5">
              <i data-lucide="shirt" class="w-4 h-4"></i> 1. REKAP KEBUTUHAN SERAGAM TAPAK SUCI (TS) DARI ${totalSiswa} SISWA
            </span>
            <span class="text-[10px] font-bold text-amber-700 bg-white px-2 py-0.5 rounded-full border border-amber-200">Vendor: CV. Konveksi Bintang Dewata</span>
          </div>
          <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
            <div class="bg-white p-2 rounded-xl border border-amber-200">
              <span class="text-[10px] text-slate-500 font-bold block">Size S</span>
              <span class="text-base font-black text-slate-900 font-mono-num">${sizeCounts.S}</span> <span class="text-[9px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-amber-200">
              <span class="text-[10px] text-slate-500 font-bold block">Size M</span>
              <span class="text-base font-black text-slate-900 font-mono-num">${sizeCounts.M}</span> <span class="text-[9px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-amber-200">
              <span class="text-[10px] text-slate-500 font-bold block">Size L</span>
              <span class="text-base font-black text-slate-900 font-mono-num">${sizeCounts.L}</span> <span class="text-[9px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-amber-200">
              <span class="text-[10px] text-slate-500 font-bold block">Size XL</span>
              <span class="text-base font-black text-slate-900 font-mono-num">${sizeCounts.XL}</span> <span class="text-[9px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-amber-200">
              <span class="text-[10px] text-slate-500 font-bold block">Size XXL</span>
              <span class="text-base font-black text-slate-900 font-mono-num">${sizeCounts.XXL}</span> <span class="text-[9px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-amber-200">
              <span class="text-[10px] text-slate-500 font-bold block">Custom / -</span>
              <span class="text-base font-black text-slate-900 font-mono-num">${sizeCounts.Custom}</span> <span class="text-[9px] text-slate-400">stel</span>
            </div>
          </div>
        </div>

        <div class="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-2xl space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-black text-indigo-900 text-xs flex items-center gap-1.5">
              <i data-lucide="shirt" class="w-4 h-4"></i> 2. REKAP KEBUTUHAN SERAGAM KEJURUAN PRODI
            </span>
            <span class="text-[10px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-full border border-indigo-200">Vendor: Mitra Garmen</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="bg-white p-2.5 rounded-xl border border-indigo-200">
              <span class="text-[10px] text-slate-500 font-bold block">Kemeja DKV</span>
              <span class="text-base font-black text-indigo-900 font-mono-num">${prodiCounts.DKV}</span> <span class="text-[10px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2.5 rounded-xl border border-indigo-200">
              <span class="text-[10px] text-slate-500 font-bold block">Baju Chef + Celana TB</span>
              <span class="text-base font-black text-indigo-900 font-mono-num">${prodiCounts.KUL}</span> <span class="text-[10px] text-slate-400">stel</span>
            </div>
            <div class="bg-white p-2.5 rounded-xl border border-indigo-200">
              <span class="text-[10px] text-slate-500 font-bold block">Rompi HTL</span>
              <span class="text-base font-black text-indigo-900 font-mono-num">${prodiCounts.HTL}</span> <span class="text-[10px] text-slate-400">stel</span>
            </div>
          </div>
        </div>

        <div class="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-black text-emerald-900 text-xs flex items-center gap-1.5">
              <i data-lucide="book-open" class="w-4 h-4"></i> 3. REKAP KEBUTUHAN BUKU & MODUL
            </span>
            <span class="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200">Penerbit Erlangga / Percetakan Surya</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="bg-white p-2.5 rounded-xl border border-emerald-200">
              <span class="text-[10px] text-slate-500 font-bold block">Buku Paket Wajib (Semua)</span>
              <span class="text-base font-black text-emerald-900 font-mono-num">${totalSiswa}</span> <span class="text-[10px] text-slate-400">paket</span>
            </div>
            <div class="bg-white p-2.5 rounded-xl border border-emerald-200">
              <span class="text-[10px] text-slate-500 font-bold block">Modul Produktif DKV</span>
              <span class="text-base font-black text-emerald-900 font-mono-num">${prodiCounts.DKV}</span> <span class="text-[10px] text-slate-400">eks</span>
            </div>
            <div class="bg-white p-2.5 rounded-xl border border-emerald-200">
              <span class="text-[10px] text-slate-500 font-bold block">Modul Kuliner & HTL</span>
              <span class="text-base font-black text-emerald-900 font-mono-num">${prodiCounts.KUL + prodiCounts.HTL}</span> <span class="text-[10px] text-slate-400">eks</span>
            </div>
          </div>
        </div>
      `;

      openModal('modalRekapKebutuhanPerlengkapan');
      safeCreateIcons();
    }

    function generateBatchRequestOrderFromSiswa() {
      const now = new Date();
      const tglStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth()+1).toString().padStart(2, '0')}`;

      const sizeCounts = { 'S': 0, 'M': 0, 'L': 0, 'XL': 0, 'XXL': 0 };
      const prodiCounts = { 'DKV': 0, 'KUL': 0, 'HTL': 0 };
      let totalSiswa = 0;
      const dataSource = (Array.isArray(seragamDatabase) && seragamDatabase.length > 0) ? seragamDatabase : spmbStudents;

      dataSource.forEach(s => {
        totalSiswa++;
        if (sizeCounts[s.size] !== undefined) sizeCounts[s.size]++;
        const p = s.prodi || 'DKV';
        if (prodiCounts[p] !== undefined) prodiCounts[p]++;
      });

      const newBatch = [];

      Object.keys(sizeCounts).forEach(sz => {
        const count = sizeCounts[sz];
        if (count > 0) {
          const hpp = getMasterTSPrice(sz);
          newBatch.push({
            id: `RO-${Date.now().toString().slice(-4)}-${sz}`,
            tgl: tglStr,
            kategori: "Seragam",
            nama: `Kebutuhan Angkatan 2026 (Size ${sz})`,
            prodi: "Semua",
            item: `Baju Tapak Suci (TS) Size ${sz}`,
            spesifikasi: `Ukuran ${sz} sesuai data ukur ${count} siswa`,
            vendor: "CV. Konveksi Bintang Dewata",
            qty: count,
            satuan: "Stel",
            biayaSatuan: hpp,
            totalBiaya: count * hpp,
            notes: "Rekapitulasi otomatis dari siswa terdaftar di kasir",
            status: "Dipesan ke Vendor"
          });
        }
      });

      if (prodiCounts.DKV > 0) {
        newBatch.push({
          id: `RO-${Date.now().toString().slice(-4)}-DKV`,
          tgl: tglStr,
          kategori: "Seragam",
          nama: "Siswa Baru DKV",
          prodi: "DKV",
          item: "Baju Praktik DKV (Kemeja Kejuruan)",
          spesifikasi: "Bordir Logo & Identitas DKV",
          vendor: "CV. Konveksi Bintang Dewata",
          qty: prodiCounts.DKV,
          satuan: "Stel",
          biayaSatuan: 130000,
          totalBiaya: prodiCounts.DKV * 130000,
          notes: "Pemesanan massal baju praktik kejuruan DKV",
          status: "Dipesan ke Vendor"
        });
      }

      if (prodiCounts.KUL > 0) {
        newBatch.push({
          id: `RO-${Date.now().toString().slice(-4)}-KUL`,
          tgl: tglStr,
          kategori: "Seragam",
          nama: "Siswa Baru Kuliner",
          prodi: "KUL",
          item: "Baju Chef Praktik Kuliner & Celana TB",
          spesifikasi: "Baju Chef Putih + Celana Hitam TB",
          vendor: "CV. Garment Pelangi Bali",
          qty: prodiCounts.KUL,
          satuan: "Stel",
          biayaSatuan: 306500,
          totalBiaya: prodiCounts.KUL * 306500,
          notes: "Pemesanan massal seragam kejuruan boga",
          status: "Dipesan ke Vendor"
        });
      }

      if (prodiCounts.HTL > 0) {
        newBatch.push({
          id: `RO-${Date.now().toString().slice(-4)}-HTL`,
          tgl: tglStr,
          kategori: "Seragam",
          nama: "Siswa Baru Perhotelan",
          prodi: "HTL",
          item: "Rompi Praktik Perhotelan (F&B)",
          spesifikasi: "Rompi Hitam Formal Hotelier",
          vendor: "CV. Konveksi Bintang Dewata",
          qty: prodiCounts.HTL,
          satuan: "Stel",
          biayaSatuan: 125000,
          totalBiaya: prodiCounts.HTL * 125000,
          notes: "Pemesanan massal rompi hotelier",
          status: "Dipesan ke Vendor"
        });
      }

      if (totalSiswa > 0) {
        newBatch.push({
          id: `RO-${Date.now().toString().slice(-4)}-BK`,
          tgl: tglStr,
          kategori: "Buku",
          nama: "Paket Buku Rombel Kelas X",
          prodi: "Semua",
          item: "Buku Paket Wajib Kurikulum Merdeka",
          spesifikasi: "PAI, Bahasa Indonesia, Bahasa Inggris, Matematika",
          vendor: "Penerbit Erlangga / Percetakan Surya",
          qty: totalSiswa,
          satuan: "Paket",
          biayaSatuan: 250000,
          totalBiaya: totalSiswa * 250000,
          notes: "Pengadaan buku paket pokok siswa baru",
          status: "Dipesan ke Vendor"
        });
      }

      newBatch.forEach(ro => requestOrderList.unshift(ro));
      saveRequestOrderList();
      closeModal('modalRekapKebutuhanPerlengkapan');
      renderRequestOrderTable();
      alert(`Berhasil membuat ${newBatch.length} Request Order agregat untuk seluruh kebutuhan siswa!`);
    }

    function printSingleRequestOrder(id) {
      const ro = requestOrderList.find(x => x.id === id);
      if (!ro) return;

      const content = document.getElementById('printableSpkPoContent');
      if (!content) return;

      const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      content.innerHTML = `
        <div style="border-bottom: 3px double #0f172a; padding-bottom: 12px; margin-bottom: 15px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h2 style="font-size: 15px; font-weight: 900; margin: 0; color: #0f172a;">SMK MUHAMMADIYAH 1 DENPASAR</h2>
            <p style="font-size: 10px; color: #475569; margin: 2px 0 0 0;">Unit Logistik & Perlengkapan Sekolah | SPMB 2026/2027</p>
            <p style="font-size: 9px; color: #64748b; margin: 1px 0 0 0;">Jl. Batanta No. 80, Kota Denpasar - Bali 80113 | Telp: 851-1930-8504 Https://smkmuhdps.sch.id</p>
          </div>
          <div style="text-align: right;">
            <div style="display: inline-block; padding: 4px 10px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; font-family: monospace; font-weight: bold; font-size: 12px; color: #1e293b;">
              PO: ${ro.id}
            </div>
            <div style="font-size: 10px; color: #64748b; margin-top: 3px;">Tgl: ${ro.tgl}</div>
          </div>
        </div>

        <div style="text-align: center; margin-bottom: 16px;">
          <h3 style="font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 0; letter-spacing: 0.5px;">SURAT PERINTAH KERJA PENGADAAN (PURCHASE ORDER)</h3>
          <p style="font-size: 11px; color: #475569; margin: 2px 0 0 0;">Kategori: <b>${ro.kategori}</b> | Vendor Rekanan: <b>${ro.vendor || 'Mitra Rekanan'}</b></p>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 16px;">
          <thead>
            <tr style="background: #f8fafc; border-top: 1px solid #cbd5e1; border-bottom: 2px solid #94a3b8; text-align: left;">
              <th style="padding: 6px 8px;">No</th>
              <th style="padding: 6px 8px;">Item Pengadaan</th>
              <th style="padding: 6px 8px;">Spesifikasi / Detail Ukuran</th>
              <th style="padding: 6px 8px;">Peruntukan</th>
              <th style="padding: 6px 8px; text-align: center;">Qty</th>
              <th style="padding: 6px 8px; text-align: right;">HPP Satuan</th>
              <th style="padding: 6px 8px; text-align: right;">Total Estimasi</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px; font-family: monospace;">1</td>
              <td style="padding: 8px; font-weight: bold;">${ro.item}</td>
              <td style="padding: 8px; color: #475569;">${ro.spesifikasi || '-'}</td>
              <td style="padding: 8px;">${ro.nama} (${ro.prodi || '-'})</td>
              <td style="padding: 8px; text-align: center; font-family: monospace; font-weight: bold;">${ro.qty} ${ro.satuan || 'Stel'}</td>
              <td style="padding: 8px; text-align: right; font-family: monospace;">${formatRupiah(ro.biayaSatuan || 0)}</td>
              <td style="padding: 8px; text-align: right; font-family: monospace; font-weight: bold; color: #047857;">${formatRupiah(ro.totalBiaya || 0)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr style="border-top: 2px solid #94a3b8; font-weight: bold; background: #f8fafc;">
              <td colspan="4" style="padding: 8px; text-transform: uppercase;">Total Nilai Purchase Order</td>
              <td style="padding: 8px; text-align: center; font-family: monospace;">${ro.qty} ${ro.satuan || 'Stel'}</td>
              <td></td>
              <td style="padding: 8px; text-align: right; font-family: monospace; font-size: 12px; color: #047857;">${formatRupiah(ro.totalBiaya || 0)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; font-size: 11px; margin-bottom: 12px;">
          <div style="font-weight: bold; margin-bottom: 4px; color: #0f172a; text-transform: uppercase;">Status Pembayaran & Tagihan Kas SPMB:</div>
          <table style="width: 100%; font-size: 10.5px;">
            <tr>
              <td style="width: 160px; color: #475569;">1. Nilai Tagihan Request:</td>
              <td style="font-family: monospace; font-weight: bold;">${formatRupiah(ro.totalBiaya || 0)}</td>
              <td style="width: 160px; color: #475569;">3. Sisa Terhutang Vendor:</td>
              <td style="font-family: monospace; font-weight: bold; color: ${(Math.max(0, (ro.totalBiaya || 0) - getRoPaidAmount(ro.id)) > 0) ? '#b91c1c' : '#047857'};">${formatRupiah(Math.max(0, (ro.totalBiaya || 0) - getRoPaidAmount(ro.id)))}</td>
            </tr>
            <tr>
              <td style="color: #475569;">2. Realisasi Pembayaran Kas:</td>
              <td style="font-family: monospace; font-weight: bold; color: #047857;">${formatRupiah(getRoPaidAmount(ro.id))}</td>
              <td style="color: #475569;">Status Pelunasan:</td>
              <td style="font-weight: bold; color: ${(Math.max(0, (ro.totalBiaya || 0) - getRoPaidAmount(ro.id)) > 0) ? '#b45309' : '#047857'};">${Math.max(0, (ro.totalBiaya || 0) - getRoPaidAmount(ro.id)) === 0 ? 'LUNAS (0 Hutang)' : (getRoPaidAmount(ro.id) > 0 ? 'CICILAN / DP (' + formatRupiah(getRoPaidAmount(ro.id)) + ' Terbayar)' : 'TERHUTANG PENUH (100%)')}</td>
            </tr>
          </table>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; font-size: 11px; margin-bottom: 20px;">
          <b>Catatan Khusus Vendor:</b> ${ro.notes || 'Pengerjaan sesuai standar mutu dan ukuran sekolah.'}
        </div>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; font-size: 11px; margin-top: 30px; gap: 15px;">
          <div>
            <p style="margin: 0; color: #64748b;">Mitra Vendor Penerima,</p>
            <div style="height: 50px;"></div>
            <p style="margin: 0; font-weight: bold; text-decoration: underline;">${ro.vendor || '(Mitra Vendor)'}</p>
            <p style="margin: 0; font-size: 10px; color: #64748b;">Penanggung Jawab Produksi</p>
          </div>
          <div>
            <p style="margin: 0; color: #64748b;">Mengetahui Bendahara,</p>
            <div style="height: 50px;"></div>
            <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
            <p style="margin: 0; font-size: 10px; color: #64748b;">Bendahara Sekolah</p>
          </div>
          <div>
            <p style="margin: 0; color: #64748b;">Denpasar, ${dateStr}</p>
            <div style="height: 50px;"></div>
            <p style="margin: 0; font-weight: bold; text-decoration: underline;">Koord. Perlengkapan</p>
            <p style="margin: 0; font-size: 10px; color: #64748b;">Tim Pengadaan SKeMSA</p>
          </div>
        </div>
      `;

      openModal('modalCetakSpkPo');
      safeCreateIcons();
    }

    function printFilteredRequestOrders() {
      const q = (document.getElementById('roSearchInput')?.value || '').toLowerCase().trim();
      const statusFilter = document.getElementById('roFilterStatus')?.value || 'all';

      const filtered = requestOrderList.filter(ro => {
        const matchCat = currentRoCategoryFilter === 'all' || ro.kategori === currentRoCategoryFilter;
        let matchStatus = true;
        if (statusFilter !== 'all') {
          if (statusFilter === 'Dipesan ke Vendor') {
            matchStatus = ro.status === 'Dipesan ke Vendor' || ro.status === 'Diproses';
          } else if (statusFilter === 'Selesai Distribusi') {
            matchStatus = ro.status === 'Selesai Distribusi' || ro.status === 'Selesai';
          } else {
            matchStatus = ro.status === statusFilter;
          }
        }
        const matchQ = !q || (ro.id || '').toLowerCase().includes(q) || (ro.nama || '').toLowerCase().includes(q) || (ro.item || '').toLowerCase().includes(q);
        return matchCat && matchStatus && matchQ;
      });

      if (filtered.length === 0) {
        alert("Tidak ada item request order yang sesuai filter untuk dicetak!");
        return;
      }

      const content = document.getElementById('printableSpkPoContent');
      if (!content) return;

      const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      let sumQty = 0;
      let sumBiaya = 0;

      let rowsHtml = '';
      filtered.forEach((ro, idx) => {
        const qty = Number(ro.qty) || 0;
        const biaya = Number(ro.totalBiaya || (ro.biayaSatuan * qty) || 0);
        sumQty += qty;
        sumBiaya += biaya;

        rowsHtml += `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 6px 8px; font-family: monospace;">${idx + 1}</td>
            <td style="padding: 6px 8px; font-family: monospace; font-weight: bold; color: #3730a3;">${ro.id}</td>
            <td style="padding: 6px 8px;"><b>${ro.item}</b><br><span style="font-size: 10px; color: #64748b;">${ro.spesifikasi || '-'}</span></td>
            <td style="padding: 6px 8px;">${ro.nama} (${ro.prodi || '-'})</td>
            <td style="padding: 6px 8px;">${ro.vendor || '-'}</td>
            <td style="padding: 6px 8px; text-align: center; font-family: monospace; font-weight: bold;">${qty} ${ro.satuan || 'Stel'}</td>
            <td style="padding: 6px 8px; text-align: right; font-family: monospace; font-weight: bold; color: #047857;">${formatRupiah(biaya)}</td>
            <td style="padding: 6px 8px; text-align: center; font-size: 10px; font-weight: bold;">${ro.status}</td>
            <td style="padding: 6px 8px; text-align: center; font-size: 10px; font-weight: bold; color: ${ro.accKetua ? '#047857' : '#b45309'};">${ro.accKetua ? `ACC (${ro.accKetuaTgl || 'OK'})` : 'Belum ACC'}</td>
          </tr>
        `;
      });

      content.innerHTML = `
        <div style="border-bottom: 3px double #0f172a; padding-bottom: 12px; margin-bottom: 15px; display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h2 style="font-size: 15px; font-weight: 900; margin: 0; color: #0f172a;">SMK MUHAMMADIYAH 1 DENPASAR</h2>
            <p style="font-size: 10px; color: #475569; margin: 2px 0 0 0;">Unit Logistik & Perlengkapan Sekolah | SPMB 2026/2027</p>
            <p style="font-size: 9px; color: #64748b; margin: 1px 0 0 0;">Jl. Batanta No. 80, Kota Denpasar - Bali 80113 | Telp: 851-1930-8504 Https://smkmuhdps.sch.id</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 11px; font-weight: bold; color: #0f172a;">REKAP PURCHASE ORDER (SPK)</div>
            <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Tgl: ${dateStr}</div>
          </div>
        </div>

        <div style="text-align: center; margin-bottom: 16px;">
          <h3 style="font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 0; letter-spacing: 0.5px;">DAFTAR REKAPITULASI REQUEST ORDER PENGADAAN</h3>
          <p style="font-size: 11px; color: #475569; margin: 2px 0 0 0;">Filter Kategori: <b>${currentRoCategoryFilter.toUpperCase()}</b> | Status: <b>${statusFilter.toUpperCase()}</b></p>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 16px;">
          <thead>
            <tr style="background: #f8fafc; border-top: 1px solid #cbd5e1; border-bottom: 2px solid #94a3b8; text-align: left;">
              <th style="padding: 6px 8px;">No</th>
              <th style="padding: 6px 8px;">No RO</th>
              <th style="padding: 6px 8px;">Item Pengadaan</th>
              <th style="padding: 6px 8px;">Peruntukan</th>
              <th style="padding: 6px 8px;">Vendor</th>
              <th style="padding: 6px 8px; text-align: center;">Qty</th>
              <th style="padding: 6px 8px; text-align: right;">Estimasi Biaya</th>
              <th style="padding: 6px 8px; text-align: center;">Status</th>
              <th style="padding: 6px 8px; text-align: center;">ACC Ketua</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tfoot>
            <tr style="border-top: 2px solid #94a3b8; font-weight: bold; background: #f8fafc;">
              <td colspan="5" style="padding: 8px; text-transform: uppercase;">Total (${filtered.length} Item Pengadaan)</td>
              <td style="padding: 8px; text-align: center; font-family: monospace;">${sumQty}</td>
              <td style="padding: 8px; text-align: right; font-family: monospace; font-size: 11px; color: #047857;">${formatRupiah(sumBiaya)}</td>
              <td colspan="2"></td>
            </tr>
          </tfoot>
        </table>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; font-size: 11px; margin-top: 30px; gap: 16px;">
          <div>
            <p style="margin: 0; color: #64748b;">Mengetahui Bendahara Sekolah,</p>
            <div style="height: 50px;"></div>
            <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
            <p style="margin: 0; font-size: 10px; color: #64748b;">Bendahara SPMB</p>
          </div>
          <div>
            <p style="margin: 0; color: #64748b;">Menyetujui, Ketua SPMB,</p>
            <div style="height: 50px;"></div>
            <p style="margin: 0; font-weight: bold; text-decoration: underline;">Ronny Irvano</p>
            <p style="margin: 0; font-size: 10px; color: #64748b;">Ketua Panitia SPMB 2026/2027</p>
          </div>
          <div>
            <p style="margin: 0; color: #64748b;">Denpasar, ${dateStr}</p>
            <div style="height: 50px;"></div>
            <p style="margin: 0; font-weight: bold; text-decoration: underline;">Koordinator Perlengkapan</p>
            <p style="margin: 0; font-size: 10px; color: #64748b;">Tim Pengadaan SPMB 2026/2027</p>
          </div>
        </div>
      `;

      openModal('modalCetakSpkPo');
      safeCreateIcons();
    }

    function openModal(id) {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === 'studentModal') {
        const tglInp = document.getElementById('spmbTgl');
        if (tglInp) {
          const now = new Date();
          const d = String(now.getDate()).padStart(2, '0');
          const m = String(now.getMonth() + 1).padStart(2, '0');
          const y = now.getFullYear();
          tglInp.value = `${d}/${m}/${y}`;
        }
      } else if (id === 'requestOrderModal') {
        populateReqOrderSiswaDropdown();
        onReqOrderCategoryChange('Seragam');
      } else if (id === 'addSeragamSiswaModal') {
        if (typeof populateQuickPickSeragamStudents === 'function') {
          populateQuickPickSeragamStudents();
        }
        updateAddSeragamModalSizes();
      } else if (id === 'modalEditQuotaProdi') {
        const dkv = document.getElementById('inputQuotaDKV');
        const kul = document.getElementById('inputQuotaKUL');
        const htl = document.getElementById('inputQuotaHTL');
        if (dkv) dkv.value = prodiQuota.DKV || 36;
        if (kul) kul.value = prodiQuota.KUL || 36;
        if (htl) htl.value = prodiQuota.HTL || 36;
      } else if (id === 'modalAddPengeluaranSpmb') {
        const tglInput = document.getElementById('pengeluaranTgl');
        if (tglInput && !tglInput.value) {
          tglInput.value = new Date().toISOString().split('T')[0];
        }
      } else if (id === 'modalAddPemasukanSpmb') {
        const tglInput = document.getElementById('pemasukanTgl');
        if (tglInput && !tglInput.value) {
          tglInput.value = new Date().toISOString().split('T')[0];
        }
      }
      el.classList.remove('hidden');
      el.style.display = 'flex';
      el.style.pointerEvents = 'auto';
      safeCreateIcons();
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add('hidden');
      el.style.display = 'none';
      el.style.pointerEvents = 'none';
    }
    window.openModal = openModal;
    window.closeModal = closeModal;

        // M. RENDER VIEW 7: SPMB & OPERATOR PENDAFTARAN
    // ------------------------------------------
    let spmbViewMode = 'biodata'; // 'biodata' (Front Office) atau 'keuangan' (Simulasi Biaya)

    function setSpmbViewMode(mode) {
      spmbViewMode = mode;
      const btnBio = document.getElementById('btnSpmbModeBiodata');
      const btnKeu = document.getElementById('btnSpmbModeKeuangan');

      if (mode === 'biodata') {
        if (btnBio) btnBio.className = "px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-blue-700 shadow-2xs flex items-center gap-1 transition";
        if (btnKeu) btnKeu.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 transition";
      } else {
        if (btnBio) btnBio.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 transition";
        if (btnKeu) btnKeu.className = "px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-blue-700 shadow-2xs flex items-center gap-1 transition";
      }

      renderSpmbTable();
    }

    function filterSpmbTable() {
      renderSpmbTable();
    }

    function renderSpmbTable() {
      const thead = document.getElementById('spmbTableHeader');
      const tbody = document.getElementById('spmbStudentTableBody');
      if (!tbody) return;

      if (typeof renderBannerBackupSpmb === 'function') {
        renderBannerBackupSpmb();
        updateBackupHeaderBadges();
      }

      const q = (document.getElementById('spmbSearchInput')?.value || '').toLowerCase().trim();
      const prodiFilter = document.getElementById('spmbFilterProdi')?.value || '';
      const gelFilter = document.getElementById('spmbFilterGelombang')?.value || '';

      // 1. Render Header Sesuai Mode Tampilan
      if (thead) {
        if (spmbViewMode === 'biodata') {
          thead.innerHTML = `
            <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
              <th class="py-3 px-3 text-center w-10">No</th>
              <th class="py-3 px-3">Tgl Daftar</th>
              <th class="py-3 px-3">Nama Calon Siswa</th>
              <th class="py-3 px-3">No. Telp / WA</th>
              <th class="py-3 px-3">Asal Sekolah</th>
              <th class="py-3 px-2 text-center">Jurusan</th>
              <th class="py-3 px-2 text-center">Gelombang</th>
              <th class="py-3 px-2 text-center">Jalur / Kriteria</th>
              <th class="py-3 px-2 text-center">Status Bayar</th>
              <th class="py-3 px-2 text-center">Status</th>
              <th class="py-3 px-3 text-center">Aksi Pendaftaran</th>
            </tr>
          `;
        } else {
          thead.innerHTML = `
            <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
              <th class="py-3 px-3 text-center w-10">No</th>
              <th class="py-3 px-3">Nama Siswa</th>
              <th class="py-3 px-2 text-center">Prodi</th>
              <th class="py-3 px-2 text-center">Gel</th>
              <th class="py-3 px-2 text-center">Kriteria</th>
              <th class="py-3 px-3 text-right">Diskon Khusus</th>
              <th class="py-3 px-3 text-right bg-blue-50/50 text-blue-950 font-bold">Tagihan Netto</th>
              <th class="py-3 px-3 text-right text-emerald-700 font-bold">Total Bayar</th>
              <th class="py-3 px-3 text-right font-bold">Sisa Tagihan</th>
              <th class="py-3 px-3 text-center">Status</th>
              <th class="py-3 px-3 text-center">Aksi</th>
            </tr>
          `;
        }
      }

      // 2. Filter Siswa
      const filtered = spmbStudents.filter(s => {
        const matchQ = (s.nama || '').toLowerCase().includes(q) || 
                       (s.sekolah || '').toLowerCase().includes(q) || 
                       (s.telp || '').includes(q);
        const matchProdi = !prodiFilter || normalizeProdi(s.prodi) === normalizeProdi(prodiFilter);
        let matchGel = true;
        if (gelFilter === 'normal') {
          matchGel = !s.gelombang;
        } else if (gelFilter) {
          matchGel = s.gelombang === gelFilter;
        }
        return matchQ && matchProdi && matchGel;
      });

      tbody.innerHTML = '';
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" class="py-6 text-center text-slate-400 text-xs">Tidak ada data pendaftar yang sesuai filter pencarian.</td></tr>`;
        return;
      }

      filtered.forEach((s, idx) => {
        const calc = calculateStudentTagihan(s);
        const tagihan = calc.total;
        const totalBayar = (s.pemb1 || 0) + (s.pemb2 || 0) + (s.pemb3 || 0);
        const sisa = Math.max(0, tagihan - totalBayar);

        let kriteriaBadge = [];
        if (s.muh) kriteriaBadge.push('<span class="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-[9px]">Muh</span>');
        if (s.tm) kriteriaBadge.push('<span class="px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded font-bold text-[9px]">Afirmasi</span>');
        if (s.ag) kriteriaBadge.push('<span class="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded font-bold text-[9px]">Anak Guru</span>');
        if (s.pindahan) kriteriaBadge.push('<span class="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[9px]">Pindahan</span>');
        const kriteriaText = kriteriaBadge.length > 0 ? kriteriaBadge.join(' ') : '<span class="text-slate-400 text-[10px]">Reguler</span>';

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";

        if (spmbViewMode === 'biodata') {
          // TAMPILAN MODE BIODATA SISWA (FRONT OFFICE - TANPA DATA NOMINAL RUPIAH)
          tr.innerHTML = `
            <td class="py-2.5 px-3 font-mono text-slate-400 text-center">${idx + 1}</td>
            <td class="py-2.5 px-3 font-mono text-[11px] text-slate-500">${s.tglDaftar || '-'}</td>
            <td class="py-2.5 px-3">
              <button type="button" onclick="openRiwayatSiswaModal('${s.nama.replace(/'/g, "\\'")}')" class="text-left font-bold text-slate-900 hover:text-indigo-600 hover:underline flex items-center gap-1 group transition cursor-pointer" title="Lihat Riwayat & Rekap Keuangan Siswa">
                <span>${s.nama}</span>
                <i data-lucide="external-link" class="w-3 h-3 text-slate-400 group-hover:text-indigo-600 opacity-60 group-hover:opacity-100 transition"></i>
              </button>
              <span class="text-[10px] text-slate-400 font-medium">${s.gender === 'P' ? 'Perempuan (P)' : 'Laki-Laki (L)'}</span>
            </td>
            <td class="py-2.5 px-3 font-mono text-slate-700 font-semibold">${s.telp || '-'}</td>
            <td class="py-2.5 px-3 text-slate-600 font-medium">${s.sekolah || '-'}</td>
            <td class="py-2.5 px-2 text-center">
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-bold ${s.prodi === 'DKV' ? 'bg-indigo-100 text-indigo-800' : (s.prodi === 'KUL' ? 'bg-amber-100 text-amber-800' : 'bg-teal-100 text-teal-800')}">${s.prodi}</span>
            </td>
            <td class="py-2.5 px-2 text-center">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${s.gelombang ? 'Gel ' + s.gelombang : 'Normal'}</span>
            </td>
            <td class="py-2.5 px-2 text-center text-[10px]">${kriteriaText}</td>
            <td class="py-2.5 px-2 text-center">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${sisa <= 0 ? 'badge-lunas' : (totalBayar > 0 ? 'badge-mencicil' : 'badge-belumbayar')}">${sisa <= 0 ? 'LUNAS' : (totalBayar > 0 ? 'MENCICIL' : 'BELUM BAYAR')}</span>
            </td>
            <td class="py-2.5 px-2 text-center capitalize font-semibold text-[11px] ${s.statusSiswa === 'mundur' ? 'text-rose-600 font-bold' : 'text-slate-600'}">${s.statusSiswa || 'aktif'}</td>
            <td class="py-2.5 px-3 text-center">
                            <div class="flex items-center justify-center gap-1.5">
                <button onclick="openEditSpmbModal(${s.id})" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-bold text-[10px] flex items-center gap-1 transition" title="Edit Biodata / Gelombang">
                  <i data-lucide="edit-3" class="w-3 h-3"></i> Edit
                </button>
                <button onclick="openModalInputKasBendahara('${s.nama}')" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[10px] flex items-center gap-1 transition shadow-2xs" title="Input Pembayaran Kas 19 Pos untuk ${s.nama}">
                  <i data-lucide="wallet" class="w-3 h-3"></i> + Bayar Kas
                </button>
                <button onclick="openStudentReceipt('${s.nama}')" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold text-[10px] flex items-center gap-1 transition" title="Lihat Kuitansi Siswa">
                  <i data-lucide="receipt" class="w-3 h-3"></i> Kwitansi
                </button>
                <button onclick="deleteSpmbStudent(${s.id})" class="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition" title="Hapus Data Siswa">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          `;
        } else {
          // TAMPILAN MODE SIMULASI KEUANGAN LENGKAP
          tr.innerHTML = `
            <td class="py-2.5 px-3 font-mono text-slate-400 text-center">${idx + 1}</td>
            <td class="py-2.5 px-3">
              <button type="button" onclick="openRiwayatSiswaModal('${s.nama.replace(/'/g, "\\'")}')" class="text-left font-bold text-slate-900 hover:text-indigo-600 hover:underline flex items-center gap-1 group transition cursor-pointer" title="Lihat Riwayat & Rekap Keuangan Siswa">
                <span>${s.nama}</span>
                <i data-lucide="external-link" class="w-3 h-3 text-slate-400 group-hover:text-indigo-600 opacity-60 group-hover:opacity-100 transition"></i>
              </button>
            </td>
            <td class="py-2.5 px-2 text-center font-bold text-slate-700">${s.prodi}</td>
            <td class="py-2.5 px-2 text-center">${s.gelombang ? 'Gel ' + s.gelombang : 'Normal'}</td>
            <td class="py-2.5 px-2 text-center text-[10px] text-slate-500">${kriteriaText}</td>
            <td class="py-2.5 px-3 text-right font-mono-num text-slate-500">${s.diskonKhusus > 0 ? formatRupiah(s.diskonKhusus) : '-'}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-blue-900 bg-blue-50/40">${formatRupiah(tagihan)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(totalBayar)}</td>
            <td class="py-2.5 px-3 text-right font-mono-num font-bold ${sisa <= 0 ? 'text-slate-400' : 'text-amber-700'}">${formatRupiah(sisa)}</td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${sisa <= 0 ? 'badge-lunas' : (totalBayar > 0 ? 'badge-mencicil' : 'badge-belumbayar')}">${sisa <= 0 ? 'LUNAS' : (totalBayar > 0 ? 'MENCICIL' : 'BELUM BAYAR')}</span></td>
            <td class="py-2.5 px-3 text-center">
                            <div class="flex items-center justify-center gap-1.5">
                <button onclick="openEditSpmbModal(${s.id})" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-bold text-[10px] flex items-center gap-1 transition" title="Edit Data">
                  <i data-lucide="edit-3" class="w-3 h-3"></i> Edit
                </button>
                <button onclick="openModalInputKasBendahara('${s.nama}')" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[10px] flex items-center gap-1 transition shadow-2xs" title="Input Pembayaran Kas 19 Pos untuk ${s.nama}">
                  <i data-lucide="wallet" class="w-3 h-3"></i> + Bayar Kas
                </button>
                <button onclick="openStudentReceipt('${s.nama}')" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold text-[10px] flex items-center gap-1 transition" title="Lihat Kuitansi">
                  <i data-lucide="receipt" class="w-3 h-3"></i> Kwitansi
                </button>
                <button onclick="deleteSpmbStudent(${s.id})" class="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition" title="Hapus Data Siswa">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          `;
        }
        tbody.appendChild(tr);
      });
      safeCreateIcons();
    }

    // BUKA MODAL EDIT DATA CALON SISWA SPMB
    function syncGelombangDropdownLabels() {
      const diskonList = (typeof masterDiskon !== 'undefined' && Array.isArray(masterDiskon)) ? masterDiskon : [];
      const formatGelOpt = (gelNum, fallbackGed) => {
        const rule = diskonList.find(d => d.id === gelNum || new RegExp(`gelombang\\s*${gelNum}`, 'i').test(d.nama || ''));
        const pend = rule ? (Number(rule.pend) || 0) : 0;
        const ged = rule ? (Number(rule.gedung) || 0) : fallbackGed;
        const spp = rule ? (Number(rule.spp) || 0) : 0;
        const upp = rule ? (Number(rule.upp) || 0) : 0;
        const parts = [];
        if (pend > 0) parts.push(`Pendaftaran ${pend}%`);
        if (ged > 0) parts.push(`Diskon Gedung ${ged}%`);
        if (spp > 0) parts.push(`SPP ${spp}%`);
        if (upp > 0) parts.push(`UPP ${upp}%`);
        if (parts.length === 0) return `Gelombang ${gelNum} (Biaya Normal / Reguler)`;
        return `Gelombang ${gelNum} (${parts.join(', ')})`;
      };

      ['spmbGelombang', 'editSpmbGelombang'].forEach(selId => {
        const sel = document.getElementById(selId);
        if (!sel) return;
        const opt1 = sel.querySelector('option[value="1"]');
        const opt2 = sel.querySelector('option[value="2"]');
        const opt3 = sel.querySelector('option[value="3"]');
        if (opt1) opt1.textContent = formatGelOpt(1, 50);
        if (opt2) opt2.textContent = formatGelOpt(2, 25);
        if (opt3) opt3.textContent = formatGelOpt(3, 0);
      });
    }

    function openEditSpmbModal(id) {
      const s = spmbStudents.find(x => x.id === id);
      if (!s) return;

      document.getElementById('editSpmbId').value = s.id;
      document.getElementById('editSpmbNama').value = s.nama;
      document.getElementById('editSpmbTgl').value = s.tglDaftar || "24/10/2026";
      document.getElementById('editSpmbTelp').value = s.telp || "";
      document.getElementById('editSpmbSekolah').value = s.sekolah || "";
      document.getElementById('editSpmbAgen').value = s.agen || "";
      document.getElementById('editSpmbGender').value = s.gender || "L";
      document.getElementById('editSpmbProdi').value = s.prodi || "DKV";
      syncGelombangDropdownLabels();
      document.getElementById('editSpmbGelombang').value = s.gelombang || "";
      document.getElementById('editSpmbMuh').checked = !!s.muh;
      document.getElementById('editSpmbTM').checked = !!s.tm;
      document.getElementById('editSpmbAG').checked = !!s.ag;
      document.getElementById('editSpmbPindahan').checked = !!s.pindahan;
      document.getElementById('editSpmbStatusSiswa').value = s.statusSiswa || "aktif";
      document.getElementById('editSpmbDiskonKhusus').value = s.diskonKhusus || 0;

      openModal('editSpmbModal');
      safeCreateIcons();
    }

    // SIMPAN PERUBAHAN DATA CALON SISWA SPMB
    function saveEditedSpmbStudent(e) {
      e.preventDefault();
      const id = parseInt(document.getElementById('editSpmbId').value);
      const s = spmbStudents.find(x => x.id === id);
      if (!s) return;

      const oldNama = s.nama;
      const newNama = document.getElementById('editSpmbNama').value.trim();

      s.nama = newNama;
      s.tglDaftar = document.getElementById('editSpmbTgl').value.trim();
      s.telp = document.getElementById('editSpmbTelp').value.trim();
      s.sekolah = document.getElementById('editSpmbSekolah').value.trim();
      s.agen = document.getElementById('editSpmbAgen').value.trim();
      s.gender = document.getElementById('editSpmbGender').value;
      s.prodi = document.getElementById('editSpmbProdi').value;
      s.gelombang = document.getElementById('editSpmbGelombang').value;
      s.muh = document.getElementById('editSpmbMuh').checked;
      s.tm = document.getElementById('editSpmbTM').checked;
      s.ag = document.getElementById('editSpmbAG').checked;
      s.pindahan = document.getElementById('editSpmbPindahan').checked;
      s.statusSiswa = document.getElementById('editSpmbStatusSiswa').value;
      s.diskonKhusus = parseFloat(document.getElementById('editSpmbDiskonKhusus').value) || 0;

      // Perbarui snapshot jika prodi berubah
      if (!s.biayaSnapshot || s.biayaSnapshot.prodi !== s.prodi) {
        s.biayaSnapshot = JSON.parse(JSON.stringify(masterProdi[s.prodi] || defaultMasterProdi[s.prodi] || defaultMasterProdi['DKV']));
      }

      // 1. Sinkronisasi nama/prodi/telp ke masterStudents (Database Pokok Siswa)
      const ms = masterStudents.find(x => x.nama.toLowerCase() === oldNama.toLowerCase());
      if (ms) {
        ms.nama = s.nama;
        ms.prodi = s.prodi;
        ms.telp = s.telp;
      }

      // 2. Sinkronisasi ke kuitansiList jika pernah diterbitkan kuitansi
      kuitansiList.forEach(k => {
        if (k.nama.toLowerCase() === oldNama.toLowerCase()) {
          k.nama = s.nama;
          k.prodi = s.prodi;
        }
      });

      // 3. Sinkronisasi otomatis ke seragamDatabase jika siswa ada di pesanan seragam (Otomatis ikuti prodi & gender baru)
      if (Array.isArray(seragamDatabase)) {
        const seragamItem = seragamDatabase.find(x => (x.nama || '').trim().toLowerCase() === oldNama.trim().toLowerCase());
        if (seragamItem) {
          seragamItem.nama = s.nama;
          if (typeof recalculateSeragamItemFromMaster === 'function') {
            recalculateSeragamItemFromMaster(seragamItem, s.gender, s.prodi);
          }
          saveSeragamDatabase();
        }
      }

      saveSpmbStudentsData();
      closeModal('editSpmbModal');
      renderSpmbTable();
      renderManajemenDashboard();
      renderBendaharaTables();
      renderDatabaseStudents();
      if (typeof syncSeragamFromPaidStudents === 'function') syncSeragamFromPaidStudents(true);

      alert(`Data calon siswa ${s.nama} (${s.prodi} - Gel ${s.gelombang || 'Normal'}) berhasil diperbarui!`);
    }

    // HAPUS SISWA DARI SISTEM SPMB DENGAN VALIDASI KEUANGAN CERDAS
    function deleteSpmbStudent(id) {
      const s = spmbStudents.find(x => x.id === id);
      if (!s) return;

      const totalBayar = (s.pemb1 || 0) + (s.pemb2 || 0) + (s.pemb3 || 0);

      // Kasus 1: Siswa sudah pernah melakukan pembayaran di kasir bendahara
      if (totalBayar > 0) {
        const confirmWithdraw = confirm(
` PERINGATAN INTEGRITAS KEUANGAN KASIR:\n\n` +
          `Calon siswa "${s.nama}" memiliki riwayat pembayaran sah sebesar ${formatRupiah(totalBayar)} (Kuitansi tercatat di Bendahara).\n\n` +
          `Untuk menjaga saldo kas dan neraca tetap akurat serta dapat diaudit, data siswa yang sudah membayar TIDAK BOLEH dihapus fisik.\n\n` +
          `Apakah Anda ingin mengubah status siswa ini menjadi "MUNDUR"?\n\n` +
          `- Klik [OK] untuk mengubah status siswa menjadi "MUNDUR"\n` +
          `- Klik [Batal] untuk membatalkan aksi ini`
        );
        if (confirmWithdraw) {
          s.statusSiswa = 'mundur';
          saveSpmbStudentsData();
          renderSpmbTable();
          renderManajemenDashboard();
          renderBendaharaTables();
          renderDatabaseStudents();
          if (typeof syncSeragamFromPaidStudents === 'function') syncSeragamFromPaidStudents(true);
          alert(`Status pendaftar "${s.nama}" telah berhasil diubah menjadi MUNDUR.`);
        }
        return;
      }

      // Kasus 2: Siswa belum bayar sama sekali (Data Uji Coba / Salah Input / Latihan)
      const confirmDelete = confirm(
        `KONFIRMASI PENGHAPUSAN DATA SISWA:\n\n` +
        `Nama Siswa: ${s.nama}\n` +
        `Program Studi: ${s.prodi}\n` +
        `Gelombang: ${s.gelombang ? 'Gelombang ' + s.gelombang : 'Normal'}\n` +
        `Status Pembayaran: Belum ada pembayaran (Rp 0)\n\n` +
        `Data ini aman untuk dihapus. Apakah Anda yakin ingin menghapus data calon siswa ini secara permanen?`
      );
      if (!confirmDelete) return;

      spmbStudents = spmbStudents.filter(x => x.id !== id);
      masterStudents = masterStudents.filter(x => x.nama.toLowerCase() !== s.nama.toLowerCase());
      
      // Catat ke tombstone agar modul Seragam & Kesiswaan tidak membangkitkan siswa yang sudah dihapus
      if (typeof recordDeletedStudent === 'function') {
        recordDeletedStudent(s.nama, s.regId, s.nis);
      }
      try {
        const rawOn = localStorage.getItem('smkm_online_registrations');
        if (rawOn) {
          const listOn = JSON.parse(rawOn);
          if (Array.isArray(listOn)) {
            const cleanOn = listOn.filter(o => (o.nama || o.namaLengkap || '').trim().toLowerCase() !== s.nama.trim().toLowerCase());
            localStorage.setItem('smkm_online_registrations', JSON.stringify(cleanOn));
          }
        }
      } catch (e) {}

      saveSpmbStudentsData();

      renderSpmbTable();
      renderManajemenDashboard();
      renderBendaharaTables();
      renderDatabaseStudents();
      if (typeof syncSeragamFromPaidStudents === 'function') syncSeragamFromPaidStudents(true);
      alert(`Data calon siswa "${s.nama}" berhasil dihapus.`);
    }

    // HAPUS TOTAL DATA UJI COBA (SUPER ADMIN / RESET TESTING)
    function forceDeleteSpmbStudent(id) {
      const s = spmbStudents.find(x => x.id === id);
      if (!s) return;

      const totalBayar = (s.pemb1 || 0) + (s.pemb2 || 0) + (s.pemb3 || 0);

      if (totalBayar > 0) {
        const promptInput = prompt(
        `HAPUS TOTAL DATA UJI COBA / LATIHAN:\n\n` +
          `Siswa "${s.nama}" memiliki transaksi kas masuk sebesar ${formatRupiah(totalBayar)}.\n\n` +
          `Menghapus data ini akan sekaligus MENGHAPUS seluruh lembar kuitansi atas nama siswa ini dari pembukuan Kasir Bendahara!\n\n` +
          `Ketik kata "HAPUS" untuk mengonfirmasi:`
        );
        if (promptInput !== "HAPUS" && promptInput !== "hapus") {
          alert("Penghapusan dibatalkan. Konfirmasi tidak sesuai.");
          return;
        }
      } else {
        if (!confirm(`Apakah Anda yakin ingin menghapus data siswa "${s.nama}"?`)) return;
      }

      // Hapus dari spmbStudents
      spmbStudents = spmbStudents.filter(x => x.id !== id);
      // Hapus dari masterStudents jika ada
      masterStudents = masterStudents.filter(x => x.nama.toLowerCase() !== s.nama.toLowerCase());
      // Hapus kuitansi terkait dari kuitansiList jika data latihan
      kuitansiList = kuitansiList.filter(k => k.nama.toLowerCase() !== s.nama.toLowerCase());

      // Catat ke tombstone agar modul Seragam & Kesiswaan tidak membangkitkan siswa yang sudah dihapus
      if (typeof recordDeletedStudent === 'function') {
        recordDeletedStudent(s.nama, s.regId, s.nis);
      }
      try {
        const rawOn = localStorage.getItem('smkm_online_registrations');
        if (rawOn) {
          const listOn = JSON.parse(rawOn);
          if (Array.isArray(listOn)) {
            const cleanOn = listOn.filter(o => (o.nama || o.namaLengkap || '').trim().toLowerCase() !== s.nama.trim().toLowerCase());
            localStorage.setItem('smkm_online_registrations', JSON.stringify(cleanOn));
          }
        }
      } catch (e) {}

      saveSpmbStudentsData();
      saveKuitansiList();

      closeModal('editSpmbModal');
      renderSpmbTable();
      renderManajemenDashboard();
      renderBendaharaTables();
      renderDatabaseStudents();
      alert(`Data siswa "${s.nama}" beserta seluruh simulasi kuitansi terkait telah berhasil dihapus.`);
    }

    // ------------------------------------------
    // EKSPOR KE APLIKASI KESISWAAN
    // ------------------------------------------
    let currentExportJson = "";

        function exportSpmbToKesiswaan() {
      // Ambil hanya calon siswa berstatus 'aktif' (bukan 'mundur')
      const activeCandidates = spmbStudents.filter(s => s.statusSiswa !== 'mundur');
      
      // Ambil kuitansi kas masuk bendahara untuk memastikan nominal dan status bayar akurat
      const receiptsByStudent = {};
      if (typeof kuitansiList !== 'undefined' && Array.isArray(kuitansiList)) {
        kuitansiList.forEach(k => {
          if (k && k.nama) {
            const key = k.nama.trim().toLowerCase();
            const nom = Number(k.bayar || k.total || k.nominal || k.totalMasuk || 0);
            receiptsByStudent[key] = (receiptsByStudent[key] || 0) + nom;
          }
        });
      }

      const exportList = activeCandidates.map((s, idx) => {
        let prodi = s.prodi || "DKV";
        let kelas = prodi === 'KUL' ? "XB" : "XA";
        let nis = s.nis || (2026000 + (s.id ? (s.id % 10000) : (idx + 1)));

        const p1 = Number(s.pemb1) || 0;
        const p2 = Number(s.pemb2) || 0;
        const p3 = Number(s.pemb3) || 0;
        const pKuitansi = receiptsByStudent[(s.nama || '').trim().toLowerCase()] || 0;
        const pNominal = Number(s.nominalBayar) || Number(s.bayar) || Number(s.totalBayar) || 0;

        const totalBayar = Math.max(p1 + p2 + p3, pKuitansi, pNominal);

        let tagihan = 5500000;
        if (typeof calculateStudentTagihan === 'function') {
          tagihan = calculateStudentTagihan(s).total || 5500000;
        } else if (s.biayaSnapshot && s.biayaSnapshot.total) {
          tagihan = Number(s.biayaSnapshot.total) || 5500000;
        } else if (s.tagihan) {
          tagihan = Number(s.tagihan) || 5500000;
        }

        let statusBayar = 'Belum Bayar';
        const rawStatus = String(s.statusBayar || s.status || '').toLowerCase();
        if (totalBayar >= (tagihan - 1000) || rawStatus === 'lunas') {
          statusBayar = 'Lunas';
        } else if (totalBayar > 0 || rawStatus.includes('angsur') || rawStatus.includes('cicil') || rawStatus.includes('dp') || rawStatus.includes('bayar')) {
          statusBayar = 'Angsuran';
        } else {
          statusBayar = 'Belum Bayar';
        }

        return {
          nis: nis,
          nisn: s.nisn || '',
          nama: s.nama,
          gender: s.gender || 'L',
          prodi: prodi === 'KUL' ? 'Kuliner' : (prodi === 'HTL' ? 'Perhotelan' : 'DKV'),
          kelas: kelas,
          telp: s.telp || '',
          smpAsal: s.sekolah || s.smpAsal || '-',
          gelombang: s.gelombang || '1',
          totalBayar: totalBayar,
          tagihan: tagihan,
          statusBayar: statusBayar,
          ukuran: s.ukuran || 'M',
          statusSeragam: totalBayar > 0 ? (statusBayar === 'Lunas' ? 'Lengkap' : 'Sebagian') : 'Belum Mengambil',
          status: 'aktif'
        };
      });

      currentExportJson = JSON.stringify(exportList, null, 2);

      // Simpan ke seluruh kunci localStorage terkait agar Kesiswaan & Seragam membaca data bersih
      try {
        localStorage.setItem('smkm_spmb_students', JSON.stringify(exportList));
        localStorage.setItem('smkm_calon_siswa_2027', JSON.stringify(exportList));
        localStorage.setItem('spmbStudents', JSON.stringify(exportList));
      } catch (e) {
        console.warn("LocalStorage error:", e);
      }

      const summary = document.getElementById('exportSummaryText');
      if (summary) {
        summary.textContent = `${exportList.length} Siswa Baru Siap Disinkronkan ke Kesiswaan`;
      }

      const preview = document.getElementById('exportJsonPreview');
      if (preview) {
        preview.value = currentExportJson;
      }

      openModal('modalExportSpmb');
      if (window.lucide) lucide.createIcons();
    }

    function exportDatabaseToKesiswaan() {
      exportSpmbToKesiswaan();
    }

    function copyExportJsonToClipboard() {
      if (!currentExportJson) return;
      navigator.clipboard.writeText(currentExportJson).then(() => {
      alert("Data JSON berhasil disalin ke Clipboard! Anda bisa menempelkannya di menu Import Kesiswaan.");
      }).catch(err => {
        const preview = document.getElementById('exportJsonPreview');
        if (preview) {
          preview.select();
          document.execCommand('copy');
      alert("Data JSON disalin ke Clipboard!");
        }
      });
    }

    function downloadExportJsonFile() {
      if (!currentExportJson) return;
      const blob = new Blob([currentExportJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smkm_siswa_spmb_export_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // FUNGSI SIMPAN SISWA BARU DARI OPERATOR PENDAFTARAN (FOKUS BIODATA)
    function saveSpmbStudent(e) {
      e.preventDefault();
      const nama = document.getElementById('spmbNama').value.trim();
      const nisn = (document.getElementById('spmbNisn')?.value || '').trim();
      const tglDaftar = document.getElementById('spmbTgl').value.trim();
      const telp = document.getElementById('spmbTelp').value.trim();
      const sekolah = document.getElementById('spmbSekolah').value.trim();
      const agen = document.getElementById('spmbAgen').value.trim();
      const gender = document.getElementById('spmbGender').value;
      const prodi = document.getElementById('spmbProdi').value;
      const gelombang = document.getElementById('spmbGelombang').value;
      const muh = document.getElementById('spmbMuh').checked;
      const tm = document.getElementById('spmbTM').checked;
      const ag = document.getElementById('spmbAG').checked;
      const pindahan = document.getElementById('spmbPindahan').checked;

      const newId = Date.now();
      const nextNo = spmbStudents.length + 1;

      const prodiMaster = masterProdi[prodi] || defaultMasterProdi[prodi] || defaultMasterProdi['DKV'];
      const snapshot = JSON.parse(JSON.stringify(prodiMaster));

      if (!snapshot.pendaftaran) snapshot.pendaftaran = 250000;
      const diskonKhususInput = parseFloat(document.getElementById('spmbDiskonKhusus')?.value) || 0;
      const diskonKhususAwal = diskonKhususInput > 0 ? diskonKhususInput : (Number(prodiMaster.diskonKhususMaster) || 0);

      // 1. Simpan ke database SPMB (dengan snapshot biaya aktif saat pendaftaran)
      spmbStudents.push({
        id: newId, 
        no: nextNo, 
        tglDaftar: tglDaftar || "27/10/2026", 
        nama, 
        nisn,
        telp, 
        sekolah, 
        agen, 
        gender, 
        prodi,
        pindahan, 
        gelombang, 
        muh, 
        tm, 
        ag, 
        biayaSnapshot: snapshot,
        diskonKhusus: diskonKhususAwal, 
        pemb1: 0, 
        pemb2: 0, 
        pemb3: 0, 
        statusSiswa: "aktif"
      });
      saveSpmbStudentsData();

      // 2. Otomatis masuk ke Database Pokok Siswa
      masterStudents.push({
        nis: 1098 + spmbStudents.length,
        nama,
        kelas: pindahan ? "XIB" : "XA",
        prodi,
        telp: telp || "-",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      });

      closeModal('studentModal');
      renderSpmbTable();
      renderManajemenDashboard();
      renderDatabaseStudents();
      renderBendaharaTables();
      
      alert(`Berhasil mendaftarkan calon siswa baru: ${nama} (${prodi} - Gel ${gelombang || 'Normal'}). Rincian tagihan siap diproses oleh Operator Bendahara.`);
    }

    // ==========================================
    // LOGIKA IMPOR GOOGLE FORM (EXCEL / CSV / PASTE TEXT)
    // ==========================================
    let pendingGformParsedStudents = [];

    function openModalImportGoogleForm() {
      pendingGformParsedStudents = [];
      const tb = document.getElementById('tbodyGformPreview');
      if (tb) {
        tb.innerHTML = `
          <tr>
            <td colspan="9" class="py-8 text-center text-slate-400">
              Belum ada file atau teks Google Form yang diproses. Silakan unggah file atau tempel teks di atas.
            </td>
          </tr>
        `;
      }
      const lbl = document.getElementById('lblGformStatsBadge');
      if (lbl) lbl.textContent = "0 Siswa Terdeteksi";

      const btnExec = document.getElementById('btnExecuteGformImport');
      if (btnExec) btnExec.disabled = true;

      const fnBox = document.getElementById('gformUploadFileName');
      if (fnBox) fnBox.classList.add('hidden');

      const inpFile = document.getElementById('inputGformFile');
      if (inpFile) inpFile.value = '';

      const inpPaste = document.getElementById('inputGformPasteText');
      if (inpPaste) inpPaste.value = '';

      switchGformTab('file');
      openModal('modalImportGoogleForm');
      safeCreateIcons();
    }

    function switchGformTab(tab) {
      const secFile = document.getElementById('gformSectionFile');
      const secPaste = document.getElementById('gformSectionPaste');
      const btnFile = document.getElementById('btnGformTabFile');
      const btnPaste = document.getElementById('btnGformTabPaste');

      const activeClass = "px-3.5 py-1.5 rounded-xl font-bold bg-emerald-600 text-white transition flex items-center gap-1.5";
      const inactiveClass = "px-3.5 py-1.5 rounded-xl font-bold bg-slate-100 text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5";

      if (tab === 'file') {
        if (secFile) secFile.classList.remove('hidden');
        if (secPaste) secPaste.classList.add('hidden');
        if (btnFile) btnFile.className = activeClass;
        if (btnPaste) btnPaste.className = inactiveClass;
      } else {
        if (secFile) secFile.classList.add('hidden');
        if (secPaste) secPaste.classList.remove('hidden');
        if (btnFile) btnFile.className = inactiveClass;
        if (btnPaste) btnPaste.className = activeClass;
      }
      safeCreateIcons();
    }

    // Helper Pemeta Baris Google Form yang Sangat Fleksibel
    function mapGoogleFormRowToStudent(rowObj) {
      const normalized = {};
      for (const k in rowObj) {
        if (Object.prototype.hasOwnProperty.call(rowObj, k)) {
          const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
          normalized[cleanKey] = String(rowObj[k] || '').trim();
        }
      }

      // 1. Nama Lengkap Siswa
      let nama = '';
      for (const k in normalized) {
        if (k.includes('namalengkap') || k.includes('namasiswa') || k === 'nama') {
          nama = normalized[k];
          break;
        }
      }
      if (!nama) {
        for (const k in normalized) {
          if (k.includes('nama') && !k.includes('orangtua') && !k.includes('ortu') && !k.includes('agen') && !k.includes('referral')) {
            nama = normalized[k];
            break;
          }
        }
      }

      // 2. Asal Sekolah
      let asalSekolah = '';
      for (const k in normalized) {
        if (k.includes('asalsekolah') || k.includes('asalsmp') || k.includes('sekolah') || k.includes('smp') || k.includes('mts')) {
          asalSekolah = normalized[k];
          break;
        }
      }

      // 3. No. HP / WA Siswa
      let waSiswa = '';
      for (const k in normalized) {
        if ((k.includes('handphone') || k.includes('hp') || k.includes('wa') || k.includes('telp')) && k.includes('siswa')) {
          waSiswa = normalized[k];
          break;
        }
      }
      if (!waSiswa) {
        for (const k in normalized) {
          if ((k.includes('handphone') || k.includes('hp') || k.includes('wa') || k.includes('telp')) && !k.includes('orangtua') && !k.includes('ortu')) {
            waSiswa = normalized[k];
            break;
          }
        }
      }

      // 4. No. HP / WA Orang Tua
      let waOrtu = '';
      for (const k in normalized) {
        if ((k.includes('handphone') || k.includes('hp') || k.includes('wa') || k.includes('telp')) && (k.includes('orangtua') || k.includes('ortu'))) {
          waOrtu = normalized[k];
          break;
        }
      }

      // 5. Pilihan Program Studi (Support "piihan", "pilihan", "programstudy", "jurusan")
      let prodi = 'DKV';
      let rawProdi = '';
      for (const k in normalized) {
        if (k.includes('programstudy') || k.includes('programstudi') || k.includes('jurusan') || k.includes('piihan') || k.includes('pilihan') || k.includes('prodi')) {
          rawProdi = normalized[k];
          break;
        }
      }
      prodi = normalizeProdi(rawProdi);

      // 6. Referral Agen / Sumber Informasi
      let agen = '';
      for (const k in normalized) {
        if (k.includes('referral') || k.includes('agen') || k.includes('sumber')) {
          if (normalized[k]) agen = normalized[k];
        }
      }

      // 7. Tanggal / Timestamp
      let tglDaftar = new Date().toISOString().slice(0, 10);
      for (const k in normalized) {
        if (k.includes('timestamp') || k.includes('waktu') || k.includes('tanggal')) {
          const val = normalized[k];
          if (val) {
            const d = new Date(val);
            if (!isNaN(d.getTime())) {
              tglDaftar = d.toISOString().slice(0, 10);
            }
          }
          break;
        }
      }

      return {
        nama: nama,
        asalSekolah: asalSekolah || 'SMP Mitra Denpasar',
        wa: waSiswa || '-',
        waOrtu: waOrtu || '-',
        prodi: prodi,
        agen: agen || '-',
        tglDaftar: tglDaftar,
        alasanDiskon: agen ? `Google Form (Ref: ${agen})` : 'Google Form QR Code Brosur'
      };
    }

    // Handler Upload File (.xlsx, .xls, .csv)
    function handleGformFileUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const fnBox = document.getElementById('gformUploadFileName');
      const fnTxt = document.getElementById('txtGformFileName');
      if (fnBox && fnTxt) {
        fnBox.classList.remove('hidden');
        fnTxt.textContent = file.name;
      }

      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          parseGformCsvContent(evt.target.result);
        };
        reader.readAsText(file);
      } else {
        // XLSX / XLS file
        if (typeof XLSX === 'undefined') {
          alert("Pustaka pembaca Excel sedang dimuat atau koneksi offline. Silakan simpan berkas sebagai .CSV atau gunakan tab 'Tempel Teks dari Google Sheets'.");
          return;
        }

        const reader = new FileReader();
        reader.onload = function(evt) {
          try {
            const data = new Uint8Array(evt.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
            processGformParsedJsonRows(jsonRows);
          } catch (err) {
            alert("Gagal membaca berkas Excel: " + err.message);
          }
        };
        reader.readAsArrayBuffer(file);
      }
    }

    // Parser CSV Konten
    function parseGformCsvContent(csvText) {
      const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        alert("Berkas CSV tidak memiliki baris data yang cukup.");
        return;
      }

      // Deteksi Delimiter (Koma, Titik Koma, atau Tab)
      const firstLine = lines[0];
      let delimiter = ',';
      if (firstLine.split('\t').length > firstLine.split(',').length) delimiter = '\t';
      else if (firstLine.split(';').length > firstLine.split(',').length) delimiter = ';';

      // Split CSV baris pertama untuk Header
      const parseCsvLine = (line) => {
        const regex = new RegExp(`(?:^|${delimiter})(?:"([^"]*(?:""[^"]*)*)"|([^"${delimiter}]*))`, 'g');
        const matches = [];
        let match;
        while ((match = regex.exec(line)) !== null) {
          let val = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2];
          matches.push(val ? val.trim() : '');
        }
        return matches;
      };

      const headers = parseCsvLine(lines[0]);
      const jsonRows = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (cols.length === 0 || (cols.length === 1 && !cols[0])) continue;
        const rowObj = {};
        headers.forEach((h, idx) => {
          rowObj[h || `col_${idx}`] = cols[idx] || '';
        });
        jsonRows.push(rowObj);
      }

      processGformParsedJsonRows(jsonRows);
    }

    // Parser Teks yang di-Paste dari Google Sheet
    function parseGformPastedText() {
      const text = (document.getElementById('inputGformPasteText')?.value || '').trim();
      if (!text) {
        alert("Silakan tempel (Ctrl+V) baris data dari Google Spreadsheet terlebih dahulu.");
        return;
      }
      parseGformCsvContent(text);
    }

    function processGformParsedJsonRows(jsonRows) {
      if (!Array.isArray(jsonRows) || jsonRows.length === 0) {
        alert("Tidak ada data siswa yang berhasil dibaca.");
        return;
      }

      const parsedList = [];
      jsonRows.forEach(row => {
        const mapped = mapGoogleFormRowToStudent(row);
        if (mapped.nama) {
          parsedList.push(mapped);
        }
      });

      if (parsedList.length === 0) {
        alert("Tidak ditemukan baris dengan nama siswa. Pastikan judul kolom menyertakan 'NAMA LENGKAP SISWA'.");
        return;
      }

      pendingGformParsedStudents = parsedList;
      renderGformPreviewTable();
    }

    function renderGformPreviewTable() {
      const tbody = document.getElementById('tbodyGformPreview');
      if (!tbody) return;

      const skipDuplicate = document.getElementById('chkGformSkipDuplicate')?.checked !== false;

      let newCount = 0;
      let dupCount = 0;

      const rowsHtml = pendingGformParsedStudents.map((s, idx) => {
        const isDuplicate = (spmbStudents || []).some(x => (x.nama || '').toLowerCase().trim() === s.nama.toLowerCase().trim());
        if (isDuplicate) dupCount++;
        else newCount++;

        const isChecked = isDuplicate ? !skipDuplicate : true;

        return `
          <tr class="hover:bg-slate-50 transition border-b border-slate-100 ${isDuplicate ? 'bg-amber-50/40' : ''}">
            <td class="py-2.5 px-2.5 text-center">
              <input type="checkbox" class="gform-row-check rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" data-idx="${idx}" ${isChecked ? 'checked' : ''} onchange="updateGformSelectedCount()">
            </td>
            <td class="py-2.5 px-2.5 text-center text-slate-400 font-mono">${idx + 1}</td>
            <td class="py-2.5 px-2.5 font-bold text-slate-900">${s.nama}</td>
            <td class="py-2.5 px-2.5 text-slate-700">${s.asalSekolah}</td>
            <td class="py-2.5 px-2.5 font-bold">
              <span class="px-2 py-0.5 rounded text-[10px] font-black ${
                s.prodi === 'DKV' ? 'bg-indigo-100 text-indigo-800' :
                s.prodi === 'KUL' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }">${s.prodi}</span>
            </td>
            <td class="py-2.5 px-2.5 font-mono text-slate-700">${s.wa}</td>
            <td class="py-2.5 px-2.5 font-mono text-slate-700">${s.waOrtu}</td>
            <td class="py-2.5 px-2.5 text-slate-600 text-[10px]">${s.agen || '-'}</td>
            <td class="py-2.5 px-2.5 text-center">
              ${isDuplicate
                ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300">Sudah Terdaftar</span>'
                : '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">Baru</span>'}
            </td>
          </tr>
        `;
      }).join('');

      tbody.innerHTML = rowsHtml;

      const lbl = document.getElementById('lblGformStatsBadge');
      if (lbl) {
        lbl.textContent = `${pendingGformParsedStudents.length} Siswa Terdeteksi (${newCount} Baru, ${dupCount} Terdaftar)`;
      }

      updateGformSelectedCount();
    }

    function recalculateGformPreview() {
      renderGformPreviewTable();
    }

    function toggleSelectAllGformRows() {
      const checks = document.querySelectorAll('.gform-row-check');
      const allChecked = Array.from(checks).every(c => c.checked);
      checks.forEach(c => c.checked = !allChecked);
      updateGformSelectedCount();
    }

    function updateGformSelectedCount() {
      const checkedBoxes = document.querySelectorAll('.gform-row-check:checked');
      const count = checkedBoxes.length;

      const btnExec = document.getElementById('btnExecuteGformImport');
      if (btnExec) {
        btnExec.disabled = (count === 0);
        btnExec.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i> Eksekusi Impor (${count}) Siswa ke Database SPMB`;
      }
      safeCreateIcons();
    }

    // Eksekusi Impor Siswa dari Google Form ke Database SPMB & Kasir
    function executeGoogleFormImport() {
      const checkedBoxes = document.querySelectorAll('.gform-row-check:checked');
      if (checkedBoxes.length === 0) {
        alert("Pilih minimal 1 siswa untuk diimpor.");
        return;
      }

      const indices = Array.from(checkedBoxes).map(cb => Number(cb.getAttribute('data-idx')));
      let importedCount = 0;

      indices.forEach(idx => {
        const s = pendingGformParsedStudents[idx];
        if (!s || !s.nama) return;

        const newId = Date.now() + Math.floor(Math.random() * 1000) + importedCount;

        // 1. Masuk ke SPMB Students (dengan mapping lengkap: sekolah, telp, gelombang, snapshot biaya)
        const prodiCode = typeof normalizeProdi === 'function' ? normalizeProdi(s.prodi) : (s.prodi || 'DKV');
        const prodiMaster = masterProdi[prodiCode] || defaultMasterProdi[prodiCode] || defaultMasterProdi['DKV'];
        const snapshot = JSON.parse(JSON.stringify(prodiMaster));
        if (!snapshot.pendaftaran) snapshot.pendaftaran = 250000;
        const sekolahVal = s.asalSekolah || s.sekolah || 'SMP Mitra Denpasar';
        const telpVal = (s.wa && s.wa !== '-') ? s.wa : (s.telp || '');
        const regIdVal = 'SPMB-2027-' + String(spmbStudents.length + 1).padStart(3, '0');

        spmbStudents.push({
          id: newId,
          no: spmbStudents.length + 1,
          regId: regIdVal,
          nama: s.nama,
          gender: s.gender || 'L',
          prodi: prodiCode,
          sekolah: sekolahVal,
          asalSekolah: sekolahVal,
          telp: telpVal,
          wa: telpVal,
          waOrtu: s.waOrtu !== '-' ? s.waOrtu : '',
          tglDaftar: s.tglDaftar || new Date().toISOString().slice(0, 10),
          gelombang: '1',
          jalur: 'Reguler Gelombang 1',
          diskonKhusus: 0,
          diskon: 0,
          biayaSnapshot: snapshot,
          alasanDiskon: s.alasanDiskon || 'Google Form QR Code Brosur',
          ukuranSeragam: s.ukuranSeragam || 'M',
          statusSiswa: 'aktif',
          pemb1: 0,
          pemb2: 0,
          pemb3: 0,
          catatan: `Impor Google Form (${s.agen && s.agen !== '-' ? 'Ref: ' + s.agen : 'QR Brosur'})`
        });

        // 2. Masuk ke Database Pokok Siswa
        if (typeof masterStudents !== 'undefined' && Array.isArray(masterStudents)) {
          masterStudents.push({
            nis: 1098 + spmbStudents.length,
            nama: s.nama,
            kelas: "XA",
            prodi: s.prodi || 'DKV',
            telp: s.wa !== '-' ? s.wa : '-',
            saldoAwal: 1000,
            plus: 0,
            minus: 0,
            status: "aktif"
          });
        }

        importedCount++;
      });

      saveSpmbStudentsData();
      closeModal('modalImportGoogleForm');

      if (typeof renderSpmbTable === 'function') renderSpmbTable();
      if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
      if (typeof renderDatabaseStudents === 'function') renderDatabaseStudents();
      if (typeof renderBendaharaTables === 'function') renderBendaharaTables();

      alert(`BERHASIL!\n\nSebanyak ${importedCount} calon siswa dari Google Form telah berhasil dimasukkan ke Database SPMB & Kasir Bendahara!\n\nSaat orang tua siswa datang ke loket sekolah, nama siswa sudah ada di daftar dan siap dicatat pembayarannya serta diterbitkan kuitansi sah.`);
    }

    // Unduh File Contoh Format Google Form CSV
    function downloadSampleGformExcelTemplate() {
      const csvContent = "Timestamp,NAMA LENGKAP SISWA,ASAL SEKOLAH,NOMOR HANDPHONE SISWA,NOMOR HANDPHONE ORANG TUA,PIIHAN PROGRAM STUDY,Sumber informasi tentang sekolah ,Apakah Anda ingin dikabari saat pendaftaran resmi dibuka? ,Nama Referral Agen,status siswa\r\n" +
        "2026-11-16 09:30:00,Muhammad Alif Pratama,SMP Negeri 1 Denpasar,081234567890,081398765432,DKV (Desain Komunikasi Visual),Brosur QR Code,Ya,Pak Wayan (Guru SMP),aktif\r\n" +
        "2026-11-16 10:15:00,Ni Putu Cantika Dewi,SMP Negeri 3 Denpasar,085711223344,085788990011,Kuliner (Tata Boga),Brosur QR Code,Ya,Bu Siti,aktif\r\n" +
        "2026-11-16 11:00:00,I Kadek Bagus Wira,SMP Saraswati 1 Dps,087855667788,087844332211,Perhotelan (Hospitality),Instagram SKeMSA,Ya,-,aktif\r\n";

      const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "Contoh_Data_Google_Form_SPMB_SKeMSA.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // ------------------------------------------
    // N. RENDER VIEW: MASTER BIAYA & DISKON (EDITABLE DENGAN PERSISTENSI)
    // ------------------------------------------
    const DEFAULT_TABEL2_NOTE = 'Jika mengubah Diskon Gedung Gelombang 1 menjadi 100% (Promo Bebas Uang Gedung s.d. 25 Januari), pastikan mengembalikan ke default 50% setelah tanggal 25 Januari berakhir.';

    function getTabel2Note() {
      try {
        const saved = localStorage.getItem('smkm_notes_tabel2_kasir');
        return (saved !== null && saved.trim() !== '') ? saved : DEFAULT_TABEL2_NOTE;
      } catch (e) { return DEFAULT_TABEL2_NOTE; }
    }

    function syncTabel2NoteUI() {
      const note = getTabel2Note();
      const inp = document.getElementById('masterDiskonNoteInput');
      if (inp && document.activeElement !== inp) inp.value = note;
      const disp = document.getElementById('kasirDiskonNoteDisplay');
      if (disp) disp.textContent = note;
    }

    function saveTabel2NoteFromMaster() {
      const inp = document.getElementById('masterDiskonNoteInput');
      const val = (inp?.value || '').trim() || DEFAULT_TABEL2_NOTE;
      try { localStorage.setItem('smkm_notes_tabel2_kasir', val); } catch (e) {}
      syncTabel2NoteUI();
      alert('Template Notes Kasir (Tabel 2) berhasil disimpan dan disinkronkan ke form Kasir Bendahara!');
    }

    function editTabel2NotePrompt() {
      const cur = getTabel2Note();
      const next = prompt('Edit Template Notes Kasir (Aturan Tabel 2 / Promo Tanggal):', cur);
      if (next === null) return;
      const clean = next.trim() || DEFAULT_TABEL2_NOTE;
      try { localStorage.setItem('smkm_notes_tabel2_kasir', clean); } catch (e) {}
      syncTabel2NoteUI();
    }

    function resetTabel2Note() {
      try { localStorage.setItem('smkm_notes_tabel2_kasir', DEFAULT_TABEL2_NOTE); } catch (e) {}
      syncTabel2NoteUI();
    }

    function renderMasterTables() {
      syncTabel2NoteUI();
      // TABEL 1: MASTER KOMPONEN BIAYA SEKOLAH (SINKRON 100% 19 POS NERACA)
      const tbody1 = document.getElementById('masterProdiTableBody');
      if (tbody1 && Array.isArray(pos19Master)) {
        tbody1.innerHTML = '';
        pos19Master.forEach((p, idx) => {
          const dkvVal = p.targetDKV !== undefined ? p.targetDKV : (p.target || 0);
          const kulVal = p.targetKUL !== undefined ? p.targetKUL : (p.target || 0);
          const htlVal = p.targetHTL !== undefined ? p.targetHTL : (p.target || 0);

          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50 transition";
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono text-slate-400 font-bold">${idx + 1}</td>
            <td class="py-2.5 px-3">
              <input type="text" value="${p.key || ''}" onchange="updateMasterPosField(${idx}, 'key', this.value)"
                class="w-24 px-2 py-1 border border-slate-300 rounded-lg font-mono text-[11px] font-bold text-indigo-700 bg-white focus:ring-2 focus:ring-emerald-500" title="Edit Kode Pos">
            </td>
            <td class="py-2.5 px-3">
              <input type="text" value="${p.name || ''}" onchange="updateMasterPosField(${idx}, 'name', this.value)"
                class="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-bold text-xs text-slate-900 bg-white focus:ring-2 focus:ring-emerald-500">
            </td>
            <td class="py-2.5 px-3">
              <input type="text" value="${p.kategori || ''}" onchange="updateMasterPosField(${idx}, 'kategori', this.value)"
                class="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs text-slate-700 bg-white">
            </td>
            <td class="py-2.5 px-3 text-right">
              <input type="number" step="any" min="0" value="${dkvVal}" oninput="updateMasterPosProdi(${idx}, 'DKV', this.value)"
                class="w-28 text-right px-2 py-1.5 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500">
            </td>
            <td class="py-2.5 px-3 text-right">
              <input type="number" step="any" min="0" value="${kulVal}" oninput="updateMasterPosProdi(${idx}, 'KUL', this.value)"
                class="w-28 text-right px-2 py-1.5 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500">
            </td>
            <td class="py-2.5 px-3 text-right">
              <input type="number" step="any" min="0" value="${htlVal}" oninput="updateMasterPosProdi(${idx}, 'HTL', this.value)"
                class="w-28 text-right px-2 py-1.5 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500">
            </td>
            <td class="py-2.5 px-3 text-center">
              <select onchange="updateMasterPosField(${idx}, 'isPokok', this.value === 'true')"
                class="px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-300 bg-white">
                <option value="true" ${p.isPokok ? 'selected' : ''}>Pos Pokok</option>
                <option value="false" ${!p.isPokok ? 'selected' : ''}>Pos Tambahan</option>
              </select>
            </td>
            <td class="py-2.5 px-3 text-center">
              <button type="button" onclick="deleteMasterPos(${idx})" class="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition" title="Hapus Pos ${p.name}">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </td>
          `;
          tbody1.appendChild(tr);
        });

        updateMasterTableFooters();
      }

      // Update badge jumlah pos aktif
      const badge = document.getElementById('badgeJumlahPosBiaya');
      if (badge && Array.isArray(pos19Master)) {
        badge.textContent = `${pos19Master.length} Pos Aktif`;
      }

      // TABEL 2: MASTER PERSENTASE DISKON
      const tbody2 = document.getElementById('masterDiskonTableBody');
      if (tbody2) {
        tbody2.innerHTML = '';
        masterDiskon.forEach((d, idx) => {
          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50 transition";
          tr.innerHTML = `
            <td class="py-2.5 px-3 font-bold text-slate-800">${d.nama}</td>
            <td class="py-2.5 px-3 text-center"><input type="number" min="0" max="100" step="any" value="${d.pend !== undefined ? d.pend : 0}" oninput="updateMasterDiskonField(${idx},'pend',this.value)" class="w-16 text-center px-1 py-1 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-indigo-700 focus:ring-2 focus:ring-indigo-500"> %</td>
            <td class="py-2.5 px-3 text-center"><input type="number" min="0" max="100" step="any" value="${d.gedung !== undefined ? d.gedung : 0}" oninput="updateMasterDiskonField(${idx},'gedung',this.value)" class="w-16 text-center px-1 py-1 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-indigo-700 focus:ring-2 focus:ring-indigo-500"> %</td>
            <td class="py-2.5 px-3 text-center"><input type="number" min="0" max="100" step="any" value="${d.spp !== undefined ? d.spp : 0}" oninput="updateMasterDiskonField(${idx},'spp',this.value)" class="w-16 text-center px-1 py-1 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-indigo-700 focus:ring-2 focus:ring-indigo-500"> %</td>
            <td class="py-2.5 px-3 text-center"><input type="number" min="0" max="100" step="any" value="${d.upp !== undefined ? d.upp : 0}" oninput="updateMasterDiskonField(${idx},'upp',this.value)" class="w-16 text-center px-1 py-1 border border-slate-300 rounded-lg font-mono-num text-xs font-bold text-indigo-700 focus:ring-2 focus:ring-indigo-500"> %</td>
            <td class="py-2.5 px-3 text-slate-600 text-xs"><input type="text" value="${d.aturan || ''}" oninput="updateMasterDiskonField(${idx},'aturan',this.value)" class="w-full px-2 py-1 border border-slate-200 rounded-lg text-xs"></td>
          `;
          tbody2.appendChild(tr);
        });
      }
      if (typeof syncGelombangDropdownLabels === 'function') syncGelombangDropdownLabels();
      safeCreateIcons();
    }

    // UPDATE FOOTER TOTAL TABEL 1 SECARA REAL-TIME
    function updateMasterTableFooters() {
      let totDKV = 0;
      let totKUL = 0;
      let totHTL = 0;
      if (Array.isArray(pos19Master)) {
        pos19Master.forEach(p => {
          if (p.key === 'titipan') return; // pos titipan fleksibel tidak masuk total tagihan
          totDKV += (Number(p.targetDKV !== undefined ? p.targetDKV : p.target) || 0);
          totKUL += (Number(p.targetKUL !== undefined ? p.targetKUL : p.target) || 0);
          totHTL += (Number(p.targetHTL !== undefined ? p.targetHTL : p.target) || 0);
        });
      }
      const elDKV = document.getElementById('footTotalDKV');
      if (elDKV) elDKV.textContent = formatRupiah(totDKV);
      const elKUL = document.getElementById('footTotalKUL');
      if (elKUL) elKUL.textContent = formatRupiah(totKUL);
      const elHTL = document.getElementById('footTotalHTL');
      if (elHTL) elHTL.textContent = formatRupiah(totHTL);
    }

    function updateMasterPosProdi(idx, prodi, val) {
      if (!pos19Master[idx]) return;
      const num = parseFloat(val) || 0;
      if (prodi === 'DKV') pos19Master[idx].targetDKV = num;
      else if (prodi === 'KUL') pos19Master[idx].targetKUL = num;
      else if (prodi === 'HTL') pos19Master[idx].targetHTL = num;

      // Update target patokan pos (prioritas DKV atau sinkronkan)
      if (prodi === 'DKV' || !pos19Master[idx].target || pos19Master[idx].target === pos19Master[idx].targetDKV) {
        pos19Master[idx].target = num;
      }
      updateMasterTableFooters();
      savePosMasterState();

      // Sinkronkan ke input di Sub-Tab 4 (Kelola 19 Pos) secara real-time
      const rowInp = document.getElementById('master19PosTableBody')?.querySelectorAll('tr')?.[idx]?.querySelector('input[type="number"]');
      if (rowInp) {
        rowInp.value = pos19Master[idx].target;
      }
    }

    function migrateKuitansiPosName(oldName, newName) {
      if (!oldName || !newName || oldName === newName || !Array.isArray(kuitansiList)) return;
      let changed = false;
      kuitansiList.forEach(k => {
        if (k && k.items && Object.prototype.hasOwnProperty.call(k.items, oldName)) {
          const val = Number(k.items[oldName]) || 0;
          k.items[newName] = (Number(k.items[newName]) || 0) + val;
          delete k.items[oldName];
          changed = true;
        }
      });
      if (changed && typeof saveKuitansiList === 'function') saveKuitansiList();
    }

    function applyMasterPosFieldChange(idx, field, val) {
      if (!pos19Master[idx]) return false;
      if (field === 'key') {
        const newKey = String(val || '').trim();
        if (!newKey) {
          alert('Kode Pos tidak boleh kosong!');
          return false;
        }
        const dup = pos19Master.some((p, i) => i !== idx && (p.key || '').toLowerCase() === newKey.toLowerCase());
        if (dup) {
          alert(`Kode Pos "${newKey}" sudah digunakan oleh pos lain!`);
          return false;
        }
        pos19Master[idx].key = newKey;
      } else if (field === 'name') {
        const oldName = pos19Master[idx].name;
        const newName = String(val || '').trim();
        if (!newName) {
          alert('Nama Pos tidak boleh kosong!');
          return false;
        }
        pos19Master[idx].name = newName;
        migrateKuitansiPosName(oldName, newName);
      } else if (field === 'target') {
        const num = parseFloat(val) || 0;
        pos19Master[idx].target = num;
        pos19Master[idx].targetDKV = num;
        pos19Master[idx].targetKUL = num;
        pos19Master[idx].targetHTL = num;
      } else if (field === 'isPokok') {
        pos19Master[idx].isPokok = (val === true || val === 'true');
      } else {
        pos19Master[idx][field] = String(val || '').trim();
      }
      savePosMasterState();
      if (typeof renderBendaharaTables === 'function') renderBendaharaTables();
      if (typeof renderRekapPosFullTable === 'function') renderRekapPosFullTable();
      return true;
    }

    function updateMasterPosField(idx, field, val) {
      const ok = applyMasterPosFieldChange(idx, field, val);
      if (!ok && typeof renderMasterTables === 'function') renderMasterTables();
      if (ok && typeof renderMaster19PosTable === 'function') renderMaster19PosTable();
    }

    function savePosMasterState() {
      try {
        localStorage.setItem('smkm_pos19_master', JSON.stringify(pos19Master));
      } catch (e) {}
      posKeysMapping = pos19Master;
      syncMasterProdiFromPos();
      recalculateNeracaFromKuitansi();

      // Perbarui snapshot tagihan calon siswa yang belum pernah bayar cicilan agar langsung mengikuti tarif master baru
      if (typeof spmbStudents !== 'undefined' && Array.isArray(spmbStudents)) {
        let anyMod = false;
        spmbStudents.forEach(s => {
          const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
          if (totalBayar === 0) {
            s.biayaSnapshot = JSON.parse(JSON.stringify(masterProdi[s.prodi] || defaultMasterProdi[s.prodi] || defaultMasterProdi['DKV']));
            anyMod = true;
          }
        });
        if (anyMod && typeof saveSpmbStudentsData === 'function') {
          saveSpmbStudentsData();
        }
      }
    }

    function updateMasterDiskonField(idx, field, val) {
      if (!masterDiskon[idx]) return;
      masterDiskon[idx][field] = field === 'aturan' ? val : (parseFloat(val) || 0);

      // Auto-save diam-diam ke localStorage
      try {
        localStorage.setItem('smkm_master_diskon', JSON.stringify(masterDiskon));
      } catch (e) {}

      // Sinkronkan tampilan tagihan & target kasir secara real-time saat persentase diskon diubah
      if (field !== 'aturan') {
        if (typeof syncGelombangDropdownLabels === 'function') syncGelombangDropdownLabels();
        if (typeof renderBendaharaTables === 'function') renderBendaharaTables();
        if (typeof renderSpmbTable === 'function') renderSpmbTable();
        if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
        const modalKas = document.getElementById('modalInputKasBendahara');
        if (modalKas && !modalKas.classList.contains('hidden') && typeof onKasSiswaChanged === 'function') {
          onKasSiswaChanged();
        }
      }
    }

    function saveMasterProdi() {
      savePosMasterState();
      renderMasterTables();
      renderMaster19PosTable();
      renderKasModalPosInputs();
      renderBendaharaTables();
      showToast("Tabel 1 Tersimpan!", "Master Komponen Biaya Sekolah berhasil disimpan dan disinkronkan ke Kasir, Neraca, dan Kuitansi.");
    }

    function saveMasterDiskon() {
      try {
        localStorage.setItem('smkm_master_diskon', JSON.stringify(masterDiskon));
        renderMasterTables();
        renderBendaharaTables();
        renderSpmbTable();
        if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
        showToast("Tabel 2 Tersimpan!", "Master Persentase Diskon berhasil disimpan dan seluruh perhitungan tagihan kasir telah disinkronkan.");
      } catch (e) {
        console.error("Gagal simpan masterDiskon:", e);
        alert("Gagal menyimpan ke penyimpanan lokal browser.");
      }
    }

    function saveAllMasterData() {
      saveMasterProdi();
      saveMasterDiskon();
    }

    function resetMasterDiskonToDefault() {
      const confirmed = confirm(
        "PERINGATAN: KEMBALIKAN PERSENTASE DISKON KE STANDAR BAWAAN?\n\n" +
        "Apakah Anda benar-benar yakin ingin mengembalikan Tabel 2 ke persentase acuan bawaan sistem?\n\n" +
        "- Gelombang 1: Gedung 50%\n" +
        "- Gelombang 2: Gedung 25%\n" +
        "- Gelombang 3: 0% (Biaya Normal)\n" +
        "- Siswa Muhammadiyah: Gedung 75%\n" +
        "- Anak Guru: Gedung 100%, SPP 50%, UPP 50%\n" +
        "- Siswa Tidak Mampu: Gedung 100%, SPP 50%, UPP 50%"
      );
      if (!confirmed) return;
      masterDiskon = JSON.parse(JSON.stringify(defaultMasterDiskon));
      try {
        localStorage.setItem('smkm_master_diskon', JSON.stringify(masterDiskon));
      } catch (e) {}
      renderMasterTables();
      renderBendaharaTables();
      renderSpmbTable();
      if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
      showToast("Reset Diskon Selesai", "Tabel 2 Master Persentase Diskon telah dikembalikan ke standar bawaan.");
    }

    function resetMasterProdiToDefault() {
      const confirmed = confirm(
        "PERINGATAN: KEMBALIKAN KE TARIF STANDAR BAWAAN?\n\n" +
        "Apakah Anda benar-benar yakin ingin membatalkan semua perubahan biaya dan mengembalikan tabel ke angka acuan bawaan sistem?\n\n" +
        "- Seluruh angka custom yang sudah Anda edit akan digantikan kembali oleh tarif standar sistem.\n" +
        "- Jika Anda hanya ingin menyimpan perubahan yang sudah diedit, tekan 'BATAL' lalu tekan tombol hijau 'Simpan Perubahan Biaya'."
      );
      if (!confirmed) return;
      pos19Master = JSON.parse(JSON.stringify(defaultPosKeysMapping));
      savePosMasterState();
      renderMasterTables();
      renderMaster19PosTable();
      renderKasModalPosInputs();
      renderBendaharaTables();
      showToast("Reset Default Selesai", "Master Biaya dan Pos telah dikembalikan ke standar awal bawaan sistem.");
    }

    function closeGlobalToast() {
      const toast = document.getElementById('globalAppToast');
      if (!toast) return;
      clearTimeout(toast._timeout);
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
      setTimeout(() => {
        toast.classList.add('hidden');
      }, 300);
    }

    // Floating Toast Notification Utility
    function showToast(title, message) {
      let toast = document.getElementById('globalAppToast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'globalAppToast';
        document.body.appendChild(toast);
      }
      toast.className = 'fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 transition-all transform duration-300 max-w-md border border-slate-700/60 translate-y-0 opacity-100';
      toast.innerHTML = `
        <div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <i data-lucide="check-circle" class="w-5 h-5"></i>
        </div>
        <div class="text-xs flex-1">
          <div class="font-black text-slate-100">${title}</div>
          <div class="text-slate-300 font-medium mt-0.5 leading-snug">${message}</div>
        </div>
        <button type="button" onclick="closeGlobalToast()" class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition ml-2" title="Tutup Notifikasi">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      `;
      toast.classList.remove('hidden', 'pointer-events-none', 'opacity-0', 'translate-y-4');
      if (window.lucide) lucide.createIcons();

      clearTimeout(toast._timeout);
      toast._timeout = setTimeout(() => {
        closeGlobalToast();
      }, 3500);
    }

    // ------------------------------------------
    // N. MODUL OPERATOR BENDAHARA & KAS MASUK (19 POS & KUITANSI)
    // ------------------------------------------

    // Helper Konversi Angka ke Terbilang Bahasa Indonesia Resmi
    function angkaKeTerbilang(nilai) {
      const angka = Math.floor(Math.abs(Number(nilai) || 0));
      if (angka === 0) return "Nol Rupiah";

      const satuan = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];

      function sebut(n) {
        if (n < 12) {
          return satuan[n];
        } else if (n < 20) {
          return sebut(n - 10) + " Belas";
        } else if (n < 100) {
          const sisa = n % 10;
          return sebut(Math.floor(n / 10)) + " Puluh" + (sisa ? " " + sebut(sisa) : "");
        } else if (n < 200) {
          const sisa = n - 100;
          return "Seratus" + (sisa ? " " + sebut(sisa) : "");
        } else if (n < 1000) {
          const sisa = n % 100;
          return sebut(Math.floor(n / 100)) + " Ratus" + (sisa ? " " + sebut(sisa) : "");
        } else if (n < 2000) {
          const sisa = n - 1000;
          return "Seribu" + (sisa ? " " + sebut(sisa) : "");
        } else if (n < 1000000) {
          const sisa = n % 1000;
          return sebut(Math.floor(n / 1000)) + " Ribu" + (sisa ? " " + sebut(sisa) : "");
        } else if (n < 1000000000) {
          const sisa = n % 1000000;
          return sebut(Math.floor(n / 1000000)) + " Juta" + (sisa ? " " + sebut(sisa) : "");
        } else if (n < 1000000000000) {
          const sisa = n % 1000000000;
          return sebut(Math.floor(n / 1000000000)) + " Miliar" + (sisa ? " " + sebut(sisa) : "");
        } else {
          return "Jumlah Nominal Besar";
        }
      }

      return sebut(angka).trim() + " Rupiah";
    }

    // 19 POS PEMBIAYAAN KAS MASUK SEKOLAH (DEFAULT ACUAN DENGAN TARGET PER PRODI)
    const defaultPosKeysMapping = [
      { key: "pendaftaran", name: "Pendaftaran", kategori: "SPMB Pokok", target: 250000, targetDKV: 250000, targetKUL: 250000, targetHTL: 250000, isPokok: true, order: 1 },
      { key: "fortasi", name: "Fortasi (Orientasi)", kategori: "Orientasi Siswa", target: 350000, targetDKV: 350000, targetKUL: 350000, targetHTL: 350000, isPokok: true, order: 2 },
      { key: "upg", name: "UPG (Gedung)", kategori: "Gedung & Fasilitas", target: 1300000, targetDKV: 1300000, targetKUL: 1300000, targetHTL: 1300000, isPokok: true, order: 3 },
      { key: "upp", name: "UPP (Pengembangan)", kategori: "Pengembangan", target: 700000, targetDKV: 700000, targetKUL: 700000, targetHTL: 700000, isPokok: true, order: 4 },
      { key: "uis", name: "UIS (Iuran Siswa)", kategori: "Iuran Siswa", target: 200000, targetDKV: 200000, targetKUL: 200000, targetHTL: 200000, isPokok: true, order: 5 },
      { key: "spp", name: "SPP Bulanan", kategori: "SPP Bulanan", target: 300000, targetDKV: 300000, targetKUL: 300000, targetHTL: 300000, isPokok: true, order: 6 },
      { key: "seragam", name: "Seragam 6 Stell", kategori: "Perlengkapan Siswa", target: 2100000, targetDKV: 2100000, targetKUL: 2600000, targetHTL: 2600000, isPokok: true, order: 7 },
      { key: "buku", name: "Buku Paket & LKS", kategori: "Buku Pembelajaran", target: 350000, targetDKV: 350000, targetKUL: 350000, targetHTL: 350000, isPokok: true, order: 8 },
      { key: "alat", name: "Praktik / Biaya Alat", kategori: "Praktikum Kejuruan", target: 400000, targetDKV: 400000, targetKUL: 400000, targetHTL: 400000, isPokok: true, order: 9 },
      { key: "titipan", name: "Uang Muka / Titipan", kategori: "Titipan Awal", target: 0, targetDKV: 0, targetKUL: 0, targetHTL: 0, isPokok: true, order: 10 },
      { key: "ipm", name: "IPM, TS, HW", kategori: "Organisasi Siswa", target: 150000, targetDKV: 150000, targetKUL: 150000, targetHTL: 150000, isPokok: false, order: 11 },
      { key: "tpq", name: "Ekskul TPQ", kategori: "Ekstrakurikuler", target: 100000, targetDKV: 100000, targetKUL: 100000, targetHTL: 100000, isPokok: false, order: 12 },
      { key: "raport", name: "Raport/Tatib", kategori: "Administrasi", target: 75000, targetDKV: 75000, targetKUL: 75000, targetHTL: 75000, isPokok: false, order: 13 },
      { key: "kalender", name: "Kalender", kategori: "Atribut Tahunan", target: 50000, targetDKV: 50000, targetKUL: 50000, targetHTL: 50000, isPokok: false, order: 14 },
      { key: "ujian", name: "Ujian Semester", kategori: "Evaluasi", target: 250000, targetDKV: 250000, targetKUL: 250000, targetHTL: 250000, isPokok: false, order: 15 },
      { key: "phbi", name: "PHBI", kategori: "Kegiatan Hari Besar", target: 100000, targetDKV: 100000, targetKUL: 100000, targetHTL: 100000, isPokok: false, order: 16 },
      { key: "outbond", name: "Outbond", kategori: "Pengembangan Diri", target: 150000, targetDKV: 150000, targetKUL: 150000, targetHTL: 150000, isPokok: false, order: 17 },
      { key: "dkmu", name: "Aplikasi DKMU", kategori: "Sistem Digital", target: 120000, targetDKV: 120000, targetKUL: 120000, targetHTL: 120000, isPokok: false, order: 18 },
      { key: "komite", name: "Komite", kategori: "Iuran Paguyuban", target: 150000, targetDKV: 150000, targetKUL: 150000, targetHTL: 150000, isPokok: false, order: 19 }
    ];

    // Master Pos yang dapat diedit bebas oleh Bendahara & tersimpan di Browser Storage
    let pos19Master = [];
    try {
      const saved19 = localStorage.getItem('smkm_pos19_master');
      pos19Master = saved19 ? JSON.parse(saved19) : JSON.parse(JSON.stringify(defaultPosKeysMapping));
      if (Array.isArray(pos19Master)) {
        pos19Master.forEach(p => {
          if (p.targetDKV === undefined) p.targetDKV = p.target || 0;
          if (p.targetKUL === undefined) p.targetKUL = (p.key === 'seragam' ? 2600000 : (p.target || 0));
          if (p.targetHTL === undefined) p.targetHTL = (p.key === 'seragam' ? 2600000 : (p.target || 0));
        });

        // SINKRONISASI BIAYA DARI masterProdi JIKA ADA PERUBAHAN DI MASTER BIAYA
        if (typeof masterProdi !== 'undefined' && masterProdi) {
          pos19Master.forEach(p => {
            const mDkv = masterProdi.DKV ? (masterProdi.DKV[p.key] !== undefined ? masterProdi.DKV[p.key] : (p.key === 'upg' ? masterProdi.DKV.gedung : undefined)) : undefined;
            const mKul = masterProdi.KUL ? (masterProdi.KUL[p.key] !== undefined ? masterProdi.KUL[p.key] : (p.key === 'upg' ? masterProdi.KUL.gedung : undefined)) : undefined;
            const mHtl = masterProdi.HTL ? (masterProdi.HTL[p.key] !== undefined ? masterProdi.HTL[p.key] : (p.key === 'upg' ? masterProdi.HTL.gedung : undefined)) : undefined;

            if (mDkv !== undefined) p.targetDKV = Number(mDkv);
            if (mKul !== undefined) p.targetKUL = Number(mKul);
            if (mHtl !== undefined) p.targetHTL = Number(mHtl);
            if (p.targetDKV !== undefined) {
              p.target = p.targetDKV;
            }
          });
        }
        try { localStorage.setItem('smkm_pos19_master', JSON.stringify(pos19Master)); } catch(e){}
      }
    } catch (e) {
      pos19Master = JSON.parse(JSON.stringify(defaultPosKeysMapping));
    }

    // Proxy referensi agar kompatibel dengan seluruh kode yang membaca posKeysMapping
    let posKeysMapping = pos19Master;

    // Fungsi sinkronisasi pos19Master ke masterProdi (Database Biaya SPMB)
    function syncMasterProdiFromPos() {
      if (typeof masterProdi === 'undefined' || !masterProdi) return;
      ['DKV', 'KUL', 'HTL'].forEach(prodi => {
        if (!masterProdi[prodi]) masterProdi[prodi] = {};
        if (Array.isArray(pos19Master)) {
          pos19Master.forEach(p => {
            const val = prodi === 'KUL' ? (p.targetKUL !== undefined ? p.targetKUL : p.target) : (prodi === 'HTL' ? (p.targetHTL !== undefined ? p.targetHTL : p.target) : (p.targetDKV !== undefined ? p.targetDKV : p.target));
            masterProdi[prodi][p.key] = Number(val) || 0;
          });
          masterProdi[prodi].gedung = masterProdi[prodi]['upg'] || 1300000;
        }
      });
      try { localStorage.setItem('smkm_master_prodi', JSON.stringify(masterProdi)); } catch(e){}
    }

    // Inisialisasi Neraca Pos
    let neraca19Pos = pos19Master.map((p, idx) => ({
      no: idx + 1,
      key: p.key,
      pos: p.name,
      kategori: p.kategori,
      target: p.target || 0,
      total: 0,
      sah: 0,
      persen: 0
    }));

    // DATA CONTOH SIMULASI LATIHAN (Tersedia untuk dimuat via tombol "Muat Data Simulasi")
    // Disesuaikan eksklusif untuk 3 calon siswa SPMB real: Rabu Malam, Kamis Siang, Udara Malam Panas
    const sampleKuitansiLatihan = [
      {
        noKuitansi: "K-001",
        tgl: "19/10/2026",
        nama: "Rabu Malam",
        prodi: "DKV",
        penyetor: "Orang Tua Siswa",
        metode: "Tunai (Kasir)",
        bayar: 3500000,
        tagihan: 6445000,
        sisa: 2945000,
        catatan: "Pembayaran Tahap 1 SPMB (Pendaftaran, Fortasi, UPG, Seragam)",
        items: {
          "Uang Muka / Titipan": 1000000,
          "Pendaftaran": 250000,
          "Fortasi": 350000,
          "UPG": 50000,
          "Seragam 6 Stell": 1500000,
          "Buku Paket & LKS": 350000
        }
      },
      {
        noKuitansi: "K-002",
        tgl: "21/10/2026",
        nama: "Kamis Siang",
        prodi: "KUL",
        penyetor: "Wali Siswa",
        metode: "Transfer Bank Muamalat (7510035364 a.n. SMK Muhammadiyah Penerimaan SPP)",
        bayar: 4000000,
        tagihan: 4620000,
        sisa: 620000,
        catatan: "Pembayaran Tahap 1 SPMB Jurusan Kuliner",
        items: {
          "Uang Muka / Titipan": 1500000,
          "Pendaftaran": 250000,
          "Fortasi": 350000,
          "Seragam 6 Stell": 1500000,
          "SPP": 400000
        }
      },
      {
        noKuitansi: "K-003",
        tgl: "22/10/2026",
        nama: "Rabu Malam",
        prodi: "DKV",
        penyetor: "Orang Tua Siswa",
        metode: "Tunai (Kasir)",
        bayar: 4391000,
        tagihan: 6445000,
        sisa: 0,
        catatan: "Pelunasan Administrasi & Tambahan Seragam / Buku",
        items: {
          "Uang Muka / Titipan": 1282000,
          "Pendaftaran": 250000,
          "Fortasi": 350000,
          "UPP": 700000,
          "UIS": 10000,
          "SPP": 400000,
          "Buku Paket & LKS": 1150000,
          "Seragam 6 Stell": 249000
        }
      },
      {
        noKuitansi: "K-004",
        tgl: "29/10/2026",
        nama: "Udara Malam Panas",
        prodi: "HTL",
        penyetor: "Wali Siswa",
        metode: "Tunai (Kasir)",
        bayar: 4000000,
        tagihan: 5795000,
        sisa: 1795000,
        catatan: "Pembayaran Awal SPMB Perhotelan",
        items: {
          "Uang Muka / Titipan": 1000000,
          "Pendaftaran": 250000,
          "Fortasi": 350000,
          "Seragam 6 Stell": 2000000,
          "SPP": 400000
        }
      }
    ];

    // DAFTAR KUITANSI KAS AKTIF (Dimulai dari Bersih Data / Saring Otomatis Kuitansi Siswa Dummy)
    let kuitansiList = [];
    try {
      const savedKuitansi = localStorage.getItem('smkm_kuitansi_list');
      if (savedKuitansi) {
        let parsedK = JSON.parse(savedKuitansi);
        if (Array.isArray(parsedK)) {
          const dummyNames = ['ronny irvano', 'bintang kejora', 'laut dalam', 'kacau negara ini', 'shella', 'angkasa raya', 'bunga mekar', 'kalong malam', 'anton'];
          const hasDummyK = parsedK.some(k => k && dummyNames.includes((k.nama || '').trim().toLowerCase()));
          if (hasDummyK) {
            parsedK = parsedK.filter(k => k && !dummyNames.includes((k.nama || '').trim().toLowerCase()));
            try { localStorage.setItem('smkm_kuitansi_list', JSON.stringify(parsedK)); } catch(e){}
          }
          kuitansiList = parsedK;
        }
      }
    } catch (e) {}

    let activeReceiptToPrint = null;

    // Simpan daftar kuitansi ke localStorage
    function saveKuitansiList() {
      try {
        localStorage.setItem('smkm_kuitansi_list', JSON.stringify(kuitansiList));
      } catch (e) {}
    }

    // Update label formulir input kas modal sesuai nama 19 pos terkini
    function updateKasModalPosLabels() {
      if (!pos19Master) return;
      if (typeof renderKasModalPosInputs === 'function') {
        renderKasModalPosInputs();
      }
      pos19Master.forEach((p, idx) => {
        const lbl = document.getElementById(`label_pos_${p.key}`);
        if (lbl) {
          lbl.textContent = `${idx + 1}. ${p.name}`;
          lbl.title = p.name;
        }
      });
    }

    // SINKRONISASI NERACA POS DARI REAL-TIME KUITANSI (DINAMIS MENGIKUTI POS AKTIF)
    function recalculateNeracaFromKuitansi() {
      // 1. Sinkronkan neraca19Pos dengan pos19Master secara dinamis
      if (typeof pos19Master !== 'undefined' && Array.isArray(pos19Master)) {
        neraca19Pos = pos19Master.map((m, idx) => ({
          no: idx + 1,
          key: m.key,
          pos: m.name,
          kategori: m.kategori,
          target: m.target || 0,
          total: 0,
          sah: 0,
          persen: 0
        }));
      } else {
        neraca19Pos.forEach(p => {
          p.sah = 0;
          p.total = 0;
          p.persen = 0;
        });
      }

      // 2. Akumulasi tiap pos dari seluruh kuitansi yang sah
      let totalAllSah = 0;
      kuitansiList.forEach(k => {
        if (k.items) {
          Object.keys(k.items).forEach(posName => {
            const pNameClean = posName.toLowerCase().trim();
            const found = neraca19Pos.find(p => 
              p.pos.toLowerCase().trim() === pNameClean || 
              p.key.toLowerCase().trim() === pNameClean ||
              pNameClean.includes(p.key.toLowerCase().trim()) ||
              pNameClean.includes(p.pos.toLowerCase().trim()) ||
              (typeof defaultPosKeysMapping !== 'undefined' && defaultPosKeysMapping.find(d => d.key === p.key && d.name.toLowerCase().trim() === pNameClean))
            );
            if (found) {
              const val = Number(k.items[posName]) || 0;
              found.sah += val;
              found.total += val;
              totalAllSah += val;
            }
          });
        }
      });

      // 3. Hitung persentase porsi
      neraca19Pos.forEach(p => {
        p.persen = totalAllSah > 0 ? ((p.sah / totalAllSah) * 100).toFixed(1) : 0;
      });

      return totalAllSah;
    }

    // RESET NERACA KAS KE ANGKA NOL (BERSIHKAN DATA LATIHAN)
    function resetNeracaKeNol(silent = false) {
      if (!silent) {
        const confirmed = confirm(
          "KONFIRMASI RESET NERACA & KASIR (FILE LATIHAN):\n\n" +
          "Apakah Anda yakin ingin mereset seluruh neraca dan transaksi pembayaran menjadi angka NOL (bersih data)?\n\n" +
          "- Seluruh riwayat kuitansi akan dikosongkan (0 lembar)\n" +
          "- Pembayaran seluruh siswa SPMB akan kembali Rp 0 (Belum Bayar)\n" +
          "- Saldo 19 Pos Pembiayaan akan kembali Rp 0\n\n" +
          "Data nama & pendaftaran calon siswa tetap ada dan siap untuk latihan transaksi kasir baru."
        );
        if (!confirmed) return;
      }

      // 1. Kosongkan kuitansi
      kuitansiList = [];
      saveKuitansiList();

      // 2. Bersihkan pembayaran di data siswa SPMB
      spmbStudents.forEach(s => {
        s.pemb1 = 0;
        s.pemb2 = 0;
        s.pemb3 = 0;
      });

      // 3. Reset 19 Pos
      neraca19Pos.forEach(p => {
        p.total = 0;
        p.sah = 0;
        p.persen = 0;
      });

      // 4. Render ulang seluruh modul
      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();

      if (!silent) {
        alert("Berhasil! Seluruh neraca kas, 19 pos pembiayaan, dan riwayat pembayaran siswa telah di-reset menjadi Rp 0 (bersih data latihan).");
      }
    }

    // MUAT DATA CONTOH SIMULASI KASIR (4 KUITANSI 3 SISWA REAL)
    function muatDataSimulasiKas() {
      const confirmed = confirm(
        "MUAT DATA SIMULASI CONTOH (4 KUITANSI SISWA REAL):\n\n" +
        "Apakah Anda ingin memuat data contoh kuitansi & neraca simulasi untuk 3 calon siswa SPMB real (Rabu Malam, Kamis Siang, Udara Malam Panas)?\n\n" +
        "- Memuat 4 lembar kuitansi kasir (Total Rp 15.891.000)\n" +
        "- Mengisi riwayat pembayaran siswa SPMB (3 siswa real)\n" +
        "- Memperbarui neraca kas & 19 pos pembiayaan"
      );
      if (!confirmed) return;

      // Salin kuitansi simulasi
      kuitansiList = JSON.parse(JSON.stringify(sampleKuitansiLatihan));
      saveKuitansiList();

      // Reset lalu update pembayaran siswa yang sesuai
      spmbStudents.forEach(s => {
        s.pemb1 = 0;
        s.pemb2 = 0;
        s.pemb3 = 0;
      });

      const s1 = spmbStudents.find(x => x.nama === "Rabu Malam" || (x.nama || '').toLowerCase().includes("rabu"));
      if (s1) { s1.pemb1 = 3500000; s1.pemb2 = 4391000; }
      const s2 = spmbStudents.find(x => x.nama === "Kamis Siang" || (x.nama || '').toLowerCase().includes("kamis"));
      if (s2) { s2.pemb1 = 4000000; }
      const s3 = spmbStudents.find(x => x.nama === "Udara Malam Panas" || (x.nama || '').toLowerCase().includes("udara"));
      if (s3) { s3.pemb1 = 4000000; }

      saveSpmbStudentsData();

      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();

      alert("Berhasil! Data contoh transaksi (4 kuitansi & neraca Rp 15.891.000 untuk 3 siswa real: Rabu Malam, Kamis Siang, Udara Malam Panas) telah dimuat. Anda dapat meresetnya kembali ke angka nol kapan saja.");
    }
// RENDER UTAMA VIEW OPERATOR BENDAHARA
    function renderBendaharaTables() {
      const totalSah = recalculateNeracaFromKuitansi();

      if (typeof renderBannerBackupBendahara === 'function') {
        renderBannerBackupBendahara();
        updateBackupHeaderBadges();
      }

      // 1. Update KPI Stat Cards
      const cardTotalKas = document.getElementById('bendaharaTotalKas');
      if (cardTotalKas) cardTotalKas.textContent = formatRupiah(totalSah);

      const cardTotalKuitansi = document.getElementById('bendaharaTotalKuitansi');
      if (cardTotalKuitansi) cardTotalKuitansi.textContent = `${kuitansiList.length} Lembar`;

      // Hitung total tagihan dan piutang SPMB
      let totalTagihanSpmb = 0;
      let totalBayarSpmb = 0;
      spmbStudents.forEach(s => {
        const calc = calculateStudentTagihan(s);
        const tagihan = calc.total;
        totalTagihanSpmb += tagihan;
        totalBayarSpmb += ((s.pemb1||0) + (s.pemb2||0) + (s.pemb3||0));
      });

      const cardTagihan = document.getElementById('bendaharaTotalTagihan');
      if (cardTagihan) cardTagihan.textContent = formatRupiah(totalTagihanSpmb);

      const cardPiutang = document.getElementById('bendaharaTotalPiutang');
      if (cardPiutang) cardPiutang.textContent = formatRupiah(Math.max(0, totalTagihanSpmb - totalSah));

      // 2. Render Tabel 19 Pos
      const tbodyNeraca = document.getElementById('neracaTableBody');
      if (tbodyNeraca) {
        tbodyNeraca.innerHTML = '';
        neraca19Pos.forEach(p => {
          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50 transition";
          tr.innerHTML = `
            <td class="py-2 px-2 text-slate-400 font-mono text-center">${p.no}</td>
            <td class="py-2 px-2 font-semibold text-slate-800">${p.pos}</td>
            <td class="py-2 px-3 text-right font-mono-num text-slate-600">${formatRupiah(p.total)}</td>
            <td class="py-2 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(p.sah)}</td>
            <td class="py-2 px-2 text-right font-mono-num text-slate-500 font-semibold">${p.persen}%</td>
          `;
          tbodyNeraca.appendChild(tr);
        });

        const footSah = document.getElementById('footNeracaSah');
        if (footSah) footSah.textContent = formatRupiah(totalSah);
        const footPersen = document.getElementById('footNeracaPersen');
        if (footPersen) footPersen.textContent = totalSah > 0 ? "100%" : "0%";
        const footTercatat = document.getElementById('footNeracaTercatat');
        if (footTercatat) footTercatat.textContent = formatRupiah(totalSah);
      }

      // Cek apakah ada kuitansi dengan saldo titipan belum dialokasikan
      const titipanPendingList = kuitansiList.filter(k => {
        if (!k.items) return false;
        const val = Number(k.items['Uang Muka / Titipan'] || k.items['titipan'] || 0);
        return val > 0;
      });

      const bannerTitipan = document.getElementById('bannerTitipanBelumDialokasikan');
      if (bannerTitipan) {
        if (titipanPendingList.length > 0) {
          const totalTitipanPending = titipanPendingList.reduce((acc, k) => acc + (Number(k.items['Uang Muka / Titipan'] || k.items['titipan'] || 0)), 0);
          bannerTitipan.classList.remove('hidden');
          bannerTitipan.innerHTML = `
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <i data-lucide="alert-triangle" class="w-5 h-5 text-amber-700"></i>
                </div>
                <div>
                  <h4 class="font-black text-amber-950 text-xs sm:text-sm uppercase tracking-wide flex items-center gap-1.5">
                    Terdapat ${titipanPendingList.length} Transaksi Uang Titipan Belum Dialokasikan ke Pos Definitif
                  </h4>
                  <p class="text-[11px] text-amber-800">
                    Total dana mengendap di Pos Titipan: <strong class="font-mono-num font-black text-amber-950">${formatRupiah(totalTitipanPending)}</strong>. Uang kas sudah sah masuk, namun rincian pos (Pendaftaran, Gedung, Seragam, dll.) belum diproses kasir.
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button onclick="filterKuitansiTitipanOnly()" class="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition">
                  <i data-lucide="filter" class="w-3.5 h-3.5"></i> Tampilkan Kuitansi Titipan
                </button>
              </div>
            </div>
          `;
        } else {
          bannerTitipan.classList.add('hidden');
        }
      }

      // 3. Render Tabel Kuitansi Sah
      filterKuitansiTable();

      // 4. Render Status Tiap Calon Siswa SPMB (Sub-tab 2)
      renderStatusSiswaBendahara();

      // 5. Render Laporan Rincian Pos (Sub-tab 3)
      renderRekapPosFullTable();

      // 6. Sinkronkan label pos modal kas
      updateKasModalPosLabels();

      safeCreateIcons();
    }

    // FILTER DAN RENDER DAFTAR KUITANSI
    function filterKuitansiTable() {
      const tbodyKuitansi = document.getElementById('kuitansiTableBody');
      if (!tbodyKuitansi) return;

      const q = (document.getElementById('kuitansiSearchInput')?.value || '').toLowerCase().trim();
      const prodiFilter = document.getElementById('kuitansiFilterProdi')?.value || '';
      const statusFilter = document.getElementById('kuitansiFilterStatus')?.value || '';

      tbodyKuitansi.innerHTML = '';

      const filtered = kuitansiList.filter(k => {
        const matchQ = k.nama.toLowerCase().includes(q) || k.noKuitansi.toLowerCase().includes(q);
        const matchProdi = !prodiFilter || k.prodi === prodiFilter;
        let matchStatus = true;
        const titipanVal = Number(k.items ? (k.items['Uang Muka / Titipan'] || k.items['titipan'] || 0) : 0);
        if (statusFilter === 'titipan_pending') {
          matchStatus = titipanVal > 0;
        } else if (statusFilter === 'dialokasikan') {
          matchStatus = titipanVal <= 0;
        }
        return matchQ && matchProdi && matchStatus;
      });

      if (filtered.length === 0) {
        if (kuitansiList.length === 0) {
          tbodyKuitansi.innerHTML = `
            <tr>
              <td colspan="7" class="py-8 text-center text-slate-400 text-xs">
                <div class="flex flex-col items-center justify-center gap-2">
                  <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <i data-lucide="inbox" class="w-5 h-5"></i>
                  </div>
                  <div class="font-bold text-slate-600">Belum Ada Transaksi Kas Masuk (Data Bersih Latihan)</div>
                  <div class="text-[11px] text-slate-400 max-w-xs">Seluruh neraca kas dimulai dari Rp 0. Klik tombol di bawah untuk mencatat pembayaran kuitansi pertama calon siswa.</div>
                  <div class="flex items-center gap-2 mt-2">
                    <button onclick="openModalInputKasBendahara()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                      <i data-lucide="plus" class="w-3.5 h-3.5"></i> + Input Kas Pertama
                    </button>
                    <button onclick="muatDataSimulasiKas()" class="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                      <i data-lucide="database" class="w-3.5 h-3.5"></i> Muat Contoh Simulasi
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          `;
        } else {
          tbodyKuitansi.innerHTML = `<tr><td colspan="7" class="py-4 text-center text-slate-400 text-xs">Tidak ada data kuitansi yang sesuai filter pencarian.</td></tr>`;
        }
        safeCreateIcons();
        return;
      }

      filtered.forEach(k => {
        // Tentukan alokasi pos utama yang dibayar
        let alokasiText = "-";
        const titipanVal = Number(k.items ? (k.items['Uang Muka / Titipan'] || k.items['titipan'] || 0) : 0);

        if (k.items && Object.keys(k.items).length > 0) {
          const keys = Object.keys(k.items).filter(x => Number(k.items[x]) > 0);
          alokasiText = keys.slice(0, 2).join(', ') + (keys.length > 2 ? ` +${keys.length - 2}` : '');
        }

        let titipanBadge = '';
        let btnAlokasi = '';
        if (titipanVal > 0) {
          titipanBadge = `
            <div class="mt-1">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300">
                <i data-lucide="clock" class="w-3 h-3 text-amber-600"></i> Titipan Belum Terbagi: ${formatRupiah(titipanVal)}
              </span>
            </div>
          `;
          btnAlokasi = `
            <button onclick='openModalAlokasiTitipan("${k.noKuitansi}")' title="Alokasikan Saldo Titipan ke Pos-Pos Definitif" class="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-2xs transition">
              <i data-lucide="split" class="w-3 h-3"></i> Alokasi Pos
            </button>
          `;
        } else if (k.alokasiStatus === 'selesai') {
          titipanBadge = `
            <div class="mt-0.5">
              <span class="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                <i data-lucide="check-check" class="w-2.5 h-2.5"></i> Dialokasikan Penuh
              </span>
            </div>
          `;
        }

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-2 font-mono font-bold text-indigo-700">
            <span class="px-1.5 py-0.5 bg-indigo-50 border border-indigo-200 rounded">${k.noKuitansi}</span>
          </td>
          <td class="py-2.5 px-2 text-slate-500 font-mono text-[11px]">${k.tgl}</td>
          <td class="py-2.5 px-2">
            <button type="button" onclick="openRiwayatSiswaModal('${k.nama.replace(/'/g, "\\'")}')" class="text-left font-bold text-slate-900 hover:text-indigo-600 hover:underline flex items-center gap-1 group transition cursor-pointer" title="Lihat Riwayat & Rincian Pembayaran Siswa">
              <span>${k.nama}</span>
              <i data-lucide="external-link" class="w-3 h-3 text-slate-400 group-hover:text-indigo-600 opacity-60 group-hover:opacity-100 transition"></i>
            </button>
            <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
              <span class="text-[10px] text-slate-400 uppercase font-semibold">${k.prodi}</span>
              <button type="button" onclick='quickSwitchMetodeKuitansi("${k.noKuitansi}")' title="Klik untuk ubah cepat Metode Pembayaran (Tunai ↔ Transfer Bank)" class="px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer ${/transfer|bank|qris/i.test(k.metode || '') ? 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100' : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'}">${/transfer|bank/i.test(k.metode || '') ? '🏦 Transfer Bank' : (/qris/i.test(k.metode || '') ? '📱 QRIS' : '💵 Tunai (Kasir)')} ⇄</button>
            </div>
            ${titipanBadge}
          </td>
          <td class="py-2.5 px-2 text-slate-600 text-[11px] font-medium truncate max-w-[140px]" title="${alokasiText}">${alokasiText}</td>
          <td class="py-2.5 px-2 text-center">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
              ${k.kasir || (typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.bendahara : 'Ronny Irvano, S.Kom')}
            </span>
          </td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(k.bayar)}</td>
          <td class="py-2.5 px-2 text-center">
            <div class="flex items-center justify-center gap-1">
              ${btnAlokasi}
              <button onclick='sendReceiptViaWhatsApp("${k.noKuitansi}")' title="Kirim Rincian Kuitansi via WhatsApp ke Nomor Orang Tua" class="px-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition">
                <i data-lucide="message-circle" class="w-3 h-3 text-emerald-600"></i> WA
              </button>
              <button onclick='openReceiptModalByName("${k.noKuitansi}")' title="Cetak Kuitansi Sah" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-2xs transition">
                <i data-lucide="printer" class="w-3 h-3"></i> Cetak
              </button>
              <button onclick='editKuitansiByNo("${k.noKuitansi}")' title="Edit Rincian 19 Pos Kuitansi Ini" class="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition">
                <i data-lucide="edit-3" class="w-3 h-3"></i> Edit
              </button>
              <button onclick='deleteKuitansiByNo("${k.noKuitansi}")' title="Hapus Kuitansi" class="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        `;
        tbodyKuitansi.appendChild(tr);
      });
      safeCreateIcons();
    }

    function switchBendaharaSubTab(tab) {
      const tabMap = {
        'kuitansi-neraca': 'btn-ben-kuitansi',
        'status-siswa': 'btn-ben-siswa',
        'rekap-pos': 'btn-ben-rekap',
        'master-pos': 'btn-ben-master-pos',
        'master-biaya': 'btn-ben-master-biaya'
      };

      Object.keys(tabMap).forEach(t => {
        const v = document.getElementById(`sub-ben-${t}`);
        const b = document.getElementById(tabMap[t]);
        if (v) v.classList.add('hidden');
        if (b) {
          b.className = "px-4 py-2 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold transition flex items-center gap-1.5";
        }
      });

      const activeV = document.getElementById(`sub-ben-${tab}`);
      const activeB = document.getElementById(tabMap[tab]);
      if (activeV) activeV.classList.remove('hidden');
      if (activeB) {
        activeB.className = "px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs";
      }

      if (tab === 'master-pos') {
        renderMaster19PosTable();
      } else if (tab === 'master-biaya') {
        renderMasterTables();
      } else if (tab === 'kuitansi-neraca') {
        renderBendaharaTables();
      } else if (tab === 'rekap-pos') {
        renderRekapPosFullTable();
      } else if (tab === 'status-siswa') {
        renderStatusSiswaBendahara();
      }
      safeCreateIcons();
    }

    // RENDER SUB-TAB 4: MASTER POS PEMBIAYAAN (EDITABLE, BISA DITAMBAH / DIHAPUS)
    function renderMaster19PosTable() {
      const tbody = document.getElementById('master19PosTableBody');
      if (!tbody || !Array.isArray(pos19Master)) return;
      tbody.innerHTML = '';

      pos19Master.forEach((p, idx) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2 px-3 text-center font-mono text-slate-400 font-bold">${idx + 1}</td>
          <td class="py-2 px-3">
            <input type="text" value="${p.key || ''}" onchange="updatePosField(${idx}, 'key', this.value)" class="w-24 px-2 py-1 border border-slate-300 rounded-lg font-mono text-[11px] font-bold text-indigo-700 bg-white focus:ring-2 focus:ring-emerald-500" title="Edit Kode Pos">
          </td>
          <td class="py-2 px-3">
            <input type="text" value="${p.name || ''}" onchange="updatePosField(${idx}, 'name', this.value)" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-bold text-xs text-slate-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
          </td>
          <td class="py-2 px-3">
            <input type="text" value="${p.kategori || ''}" onchange="updatePosField(${idx}, 'kategori', this.value)" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs text-slate-700 bg-white">
          </td>
          <td class="py-2 px-3 text-right">
            <input type="number" step="any" value="${p.target || 0}" oninput="updatePosField(${idx}, 'target', this.value)" class="w-32 px-2.5 py-1.5 border border-slate-300 rounded-xl font-mono-num text-xs text-right font-bold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500">
          </td>
          <td class="py-2 px-3 text-center">
            <select onchange="updatePosField(${idx}, 'isPokok', this.value === 'true')" class="px-2 py-1 rounded-lg text-[10px] font-bold border border-slate-300 bg-white">
              <option value="true" ${p.isPokok ? 'selected' : ''}>Pos Pokok</option>
              <option value="false" ${!p.isPokok ? 'selected' : ''}>Pos Tambahan</option>
            </select>
          </td>
          <td class="py-2 px-3 text-center">
            <button type="button" onclick="deleteMasterPos(${idx})" class="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition" title="Hapus Pos ${p.name}">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      safeCreateIcons();
    }

    function updatePosField(idx, field, val) {
      const ok = applyMasterPosFieldChange(idx, field, val);
      if (!ok) renderMaster19PosTable();
      if (typeof renderMasterTables === 'function') {
        renderMasterTables();
      }
    }

    function saveMaster19Pos() {
      savePosMasterState();
      renderMasterTables();
      renderMaster19PosTable();
      renderKasModalPosInputs();
      renderBendaharaTables();
      renderRekapPosFullTable();
      alert("Pengaturan Pos Pembiayaan berhasil disimpan dan disinkronkan ke seluruh sistem kasir!");
    }

    function resetMaster19PosToDefault() {
      const confirmed = confirm(
        "PERINGATAN: KEMBALIKAN POS KE STANDAR BAWAAN?\n\n" +
        "Apakah Anda yakin ingin mengembalikan seluruh nama pos, kategori, dan target biaya ke standar asli sistem?\n\n" +
        "Semua perubahan custom Anda akan ditimpa oleh data bawaan. Lanjutkan?"
      );
      if (!confirmed) return;
      pos19Master = JSON.parse(JSON.stringify(defaultPosKeysMapping));
      savePosMasterState();
      renderMasterTables();
      renderMaster19PosTable();
      renderKasModalPosInputs();
      renderBendaharaTables();
      renderRekapPosFullTable();
      alert("Pos Pembiayaan berhasil di-reset ke standar default bawaan sistem!");
    }

    // MODAL TAMBAH POS BARU
    function openModalAddPos() {
      const form = document.getElementById('formAddMasterPos');
      if (form) form.reset();
      openModal('modalAddMasterPos');
      safeCreateIcons();
    }

    function submitAddMasterPos(e) {
      e.preventDefault();
      const name = (document.getElementById('addPosName').value || '').trim();
      if (!name) {
        alert("Nama Pos Pembiayaan wajib diisi!");
        return;
      }
      const kategori = (document.getElementById('addPosKategori').value || 'Penunjang Sekolah').trim();
      const target = parseFloat(document.getElementById('addPosTarget').value) || 0;
      const dkvInp = document.getElementById('addPosTargetDKV').value;
      const kulInp = document.getElementById('addPosTargetKUL').value;
      const htlInp = document.getElementById('addPosTargetHTL').value;

      const targetDKV = dkvInp !== "" ? (parseFloat(dkvInp) || 0) : target;
      const targetKUL = kulInp !== "" ? (parseFloat(kulInp) || 0) : target;
      const targetHTL = htlInp !== "" ? (parseFloat(htlInp) || 0) : target;
      const isPokok = document.getElementById('addPosIsPokok').value === 'true';

      // Buat key yang aman dan unik
      let baseKey = name.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 15).replace(/^_+|_+$/g, '');
      if (!baseKey) baseKey = 'pos';
      let uniqueKey = baseKey;
      let counter = 1;
      while (pos19Master.some(p => p.key === uniqueKey)) {
        uniqueKey = `${baseKey}_${counter++}`;
      }

      const newPos = {
        key: uniqueKey,
        name: name,
        kategori: kategori,
        target: target,
        targetDKV: targetDKV,
        targetKUL: targetKUL,
        targetHTL: targetHTL,
        isPokok: isPokok,
        order: pos19Master.length + 1
      };

      pos19Master.push(newPos);
      savePosMasterState();

      closeModal('modalAddMasterPos');
      renderMasterTables();
      renderMaster19PosTable();
      renderKasModalPosInputs();
      renderBendaharaTables();
      renderRekapPosFullTable();

      showToast("Pos Baru Ditambahkan!", `Pos pembiayaan "${name}" berhasil ditambahkan dan disinkronkan ke Master Biaya, Neraca, Kasir, dan Kuitansi.`);
    }

    // HAPUS POS DARI MASTER
    function deleteMasterPos(idx) {
      if (!pos19Master[idx]) return;
      const p = pos19Master[idx];
      const confirmed = confirm(
        `KONFIRMASI HAPUS POS:\n\nApakah Anda yakin ingin menghapus pos pembiayaan:\n"${p.name}" (Kode: ${p.key})?\n\n` +
        `Perhatian: Pos ini akan dihapus dari Master Biaya, Neraca Pos, Formulir Kasir, dan Kuitansi Pembayaran.`
      );
      if (!confirmed) return;

      pos19Master.splice(idx, 1);
      pos19Master.forEach((item, i) => { item.order = i + 1; });

      savePosMasterState();

      renderMasterTables();
      renderMaster19PosTable();
      renderKasModalPosInputs();
      renderBendaharaTables();
      renderRekapPosFullTable();

      showToast("Pos Dihapus!", `Pos pembiayaan "${p.name}" telah berhasil dihapus dari sistem.`);
    }

    // RENDER SUB-TAB 2: STATUS PEMBAYARAN TIAP CALON SISWA SPMB
    function renderStatusSiswaBendahara() {
      const tbody = document.getElementById('statusSiswaTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      const searchInput = document.getElementById('statusSiswaSearchInput');
      const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
      const statusSelect = document.getElementById('statusSiswaFilterSelect');
      const filterStatus = statusSelect ? statusSelect.value : '';

      const filtered = spmbStudents.filter(s => {
        const matchQ = !q || (s.nama || '').toLowerCase().includes(q) || (s.prodi || '').toLowerCase().includes(q) || (s.asalSekolah || '').toLowerCase().includes(q);
        if (!matchQ) return false;

        if (filterStatus) {
          const calc = calculateStudentTagihan(s);
          const tagihan = calc.total;
          const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
          const sisa = Math.max(0, tagihan - totalBayar);
          const lebihBayar = Math.max(0, totalBayar - tagihan);
          if (filterStatus === 'lebih_bayar' && lebihBayar <= 0) return false;
          if (filterStatus === 'lunas' && (sisa > 0 || lebihBayar > 0)) return false;
          if (filterStatus === 'mencicil' && (sisa <= 0 || totalBayar <= 0)) return false;
          if (filterStatus === 'belum_bayar' && totalBayar > 0) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="py-6 text-center text-slate-400 text-xs">Tidak ada data siswa yang cocok dengan filter pencarian.</td></tr>`;
        return;
      }

      filtered.forEach((s, idx) => {
        const calc = calculateStudentTagihan(s);
        const tagihan = calc.total;
        const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        const sisa = Math.max(0, tagihan - totalBayar);
        const lebihBayar = Math.max(0, totalBayar - tagihan);
        const safeNama = (s.nama || '').replace(/'/g, "\\'");

        let sisaDisplay = formatRupiah(sisa);
        let sisaColor = 'text-amber-700';
        let badgeStatus = 'badge-belumbayar';
        let badgeText = 'BELUM BAYAR';

        if (lebihBayar > 0) {
          sisaDisplay = `+${formatRupiah(lebihBayar)}`;
          sisaColor = 'text-blue-600';
          badgeStatus = 'bg-blue-100 text-blue-800 border border-blue-300';
          badgeText = 'LEBIH BAYAR';
        } else if (sisa <= 0 && totalBayar > 0) {
          sisaDisplay = 'Rp 0';
          sisaColor = 'text-slate-400';
          badgeStatus = 'badge-lunas';
          badgeText = 'LUNAS';
        } else if (totalBayar > 0) {
          badgeStatus = 'badge-mencicil';
          badgeText = 'MENCICIL';
        }

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
          <td class="py-2.5 px-3">
            <button type="button" onclick="openRiwayatSiswaModal('${safeNama}')" class="text-left font-bold text-slate-900 hover:text-indigo-600 hover:underline flex items-center gap-1.5 group transition cursor-pointer" title="Klik untuk lihat riwayat lengkap dan ekspor Excel">
              <span>${s.nama}</span>
              <i data-lucide="external-link" class="w-3 h-3 text-slate-400 group-hover:text-indigo-600 opacity-60 group-hover:opacity-100 transition"></i>
            </button>
            <span class="text-[10px] text-slate-400 block">${s.asalSekolah || s.telp || ''}</span>
          </td>
          <td class="py-2.5 px-2 font-bold text-slate-700">${s.prodi}</td>
          <td class="py-2.5 px-2 text-center">${s.gelombang ? 'Gel ' + s.gelombang : 'Normal'}</td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold text-slate-700">${formatRupiah(tagihan)}</td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(totalBayar)}</td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold ${sisaColor}">${sisaDisplay}</td>
          <td class="py-2.5 px-2 text-center">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeStatus}">${badgeText}</span>
          </td>
          <td class="py-2.5 px-3 text-center">
            <div class="flex items-center justify-center gap-1.5">
              <button onclick="openRiwayatSiswaModal('${safeNama}')" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition" title="Riwayat Pembayaran & Rekap 19 Pos">
                <i data-lucide="history" class="w-3 h-3"></i> Riwayat
              </button>
              <button onclick="openModalInputKasBendahara('${safeNama}')" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-2xs transition" title="Input Pembayaran Kas 19 Pos untuk ${safeNama}">
                <i data-lucide="wallet" class="w-3 h-3"></i> + Bayar
              </button>
              <button onclick="openStudentReceipt('${safeNama}')" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold flex items-center gap-1 transition" title="Kwitansi Resmi">
                <i data-lucide="receipt" class="w-3 h-3"></i> Kwitansi
              </button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });
      safeCreateIcons();
    }

    // RENDER SUB-TAB 3: RINCIAN ALOKASI 19 POS
    function renderRekapPosFullTable() {
      const tbody = document.getElementById('rekapPosFullTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      neraca19Pos.forEach(p => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-2.5 px-3 text-center font-mono text-slate-400">${p.no}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${p.pos}</td>
          <td class="py-2.5 px-3 text-slate-500">${p.kategori}</td>
          <td class="py-2.5 px-3 text-right font-mono-num text-slate-600">${formatRupiah(p.total)}</td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(p.sah)}</td>
          <td class="py-2.5 px-3 text-right font-mono-num font-bold text-slate-700">${p.persen}%</td>
        `;
        tbody.appendChild(tr);
      });
    }

    // EDIT TRANSAKSI KUITANSI 19 POS
    function editKuitansiByNo(noKuitansi) {
      const k = kuitansiList.find(x => x.noKuitansi === noKuitansi);
      if (!k) return;

      const form = document.getElementById('kasPaymentForm');
      form.dataset.isEditing = "true";
      form.dataset.editingNoKuitansi = k.noKuitansi;

      openModalInputKasBendahara(k.nama);

      // Pastikan mode editing tetap aktif setelah openModal
      form.dataset.isEditing = "true";
      form.dataset.editingNoKuitansi = k.noKuitansi;

      document.getElementById('kasNoKuitansi').value = k.noKuitansi;
      if (k.tgl) document.getElementById('kasTgl').value = k.tgl;
      if (k.metode) {
        const selM = document.getElementById('kasMetode');
        if (selM) {
          const opts = Array.from(selM.options);
          const exact = opts.find(o => o.value === k.metode);
          if (exact) selM.value = exact.value;
          else if (/transfer|bank/i.test(k.metode)) selM.value = (opts.find(o => /transfer|bank/i.test(o.value)) || opts[0]).value;
          else if (/qris/i.test(k.metode)) selM.value = (opts.find(o => /qris/i.test(o.value)) || opts[0]).value;
          else if (/potongan|beasiswa|yayasan/i.test(k.metode)) selM.value = (opts.find(o => /beasiswa/i.test(o.value)) || opts[0]).value;
          else selM.value = opts[0].value;
        }
      }
      if (k.penyetor) document.getElementById('kasPenyetor').value = k.penyetor;
      if (k.catatan) document.getElementById('kasCatatan').value = k.catatan;

      // Re-trigger agar pos lock state tidak mengunci item kuitansi yang sedang diedit
      onKasSiswaChanged();

      // Isi nilai 19 pos dari item kuitansi yang sedang diedit (cocokkan fleksibel agar tidak kosong 0)
      let filledEditTotal = 0;
      pos19Master.forEach(p => {
        const inp = document.getElementById(`pos_${p.key}`);
        if (inp) {
          let val = 0;
          if (k.items && typeof k.items === 'object') {
            if (k.items[p.name] !== undefined) val = Number(k.items[p.name]) || 0;
            else if (k.items[p.key] !== undefined) val = Number(k.items[p.key]) || 0;
            else {
              const pNameNorm = String(p.name || '').toLowerCase().trim();
              const pKeyNorm = String(p.key || '').toLowerCase().trim();
              const matched = Object.keys(k.items).find(x => {
                const xn = x.toLowerCase().trim();
                return xn === pNameNorm || xn === pKeyNorm || (pKeyNorm.length >= 3 && xn.includes(pKeyNorm)) || (pNameNorm.length >= 4 && xn.includes(pNameNorm));
              });
              if (matched) val = Number(k.items[matched]) || 0;
            }
          }
          if (val > 0) {
            filledEditTotal += val;
            inp.value = val;
            inp.disabled = false;
            inp.readOnly = false;
            inp.className = "w-full px-2.5 py-1.5 border-2 border-indigo-400 rounded-xl font-mono-num font-bold text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500";
          }
        }
      });

      // Fallback jika k.items kosong / tidak cocok nama pos namun k.bayar > 0
      const origBayar = Number(k.bayar || k.total || 0);
      if (filledEditTotal <= 0 && origBayar > 0) {
        const fallbackInp = document.getElementById(origBayar <= 300000 ? 'pos_pendaftaran' : 'pos_titipan') || document.getElementById('pos_titipan') || document.getElementById('pos_pendaftaran');
        if (fallbackInp) {
          fallbackInp.value = origBayar;
          fallbackInp.disabled = false;
          fallbackInp.readOnly = false;
          fallbackInp.className = "w-full px-2.5 py-1.5 border-2 border-indigo-400 rounded-xl font-mono-num font-bold text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500";
        }
      }

      // Update tampilan judul dan tombol
      const mTitle = document.getElementById('kasModalTitle');
      if (mTitle) mTitle.textContent = `Edit Pembayaran Kas Masuk (${k.noKuitansi})`;
      const submitText = document.getElementById('kasModalSubmitText');
      if (submitText) submitText.textContent = `Simpan Perubahan Kuitansi (${k.noKuitansi})`;

      calculateKasModalLive();
      safeCreateIcons();
    }

    function deleteKuitansiByNo(noKuitansi) {
      const k = kuitansiList.find(x => x.noKuitansi === noKuitansi);
      if (!k) return;
      if (!confirm(`Hapus kuitansi ${noKuitansi} (${k.nama}) sebesar ${formatRupiah(k.bayar)}?\n\nSaldo neraca 19 pos dan riwayat pembayaran siswa akan disesuaikan otomatis.`)) return;

      kuitansiList = kuitansiList.filter(x => x.noKuitansi !== noKuitansi);
      saveKuitansiList();

      // Kurangi dan sinkronkan ulang riwayat pembayaran siswa langsung dari kuitansiList
      const s = spmbStudents.find(x => x.nama.toLowerCase() === k.nama.toLowerCase());
      if (s) {
        const studentK = kuitansiList.filter(x => (x.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase());
        s.pemb1 = studentK[0] ? Number(studentK[0].bayar || studentK[0].total || 0) : 0;
        s.pemb2 = studentK[1] ? Number(studentK[1].bayar || studentK[1].total || 0) : 0;
        let p3Sum = 0;
        for (let i = 2; i < studentK.length; i++) {
          p3Sum += Number(studentK[i].bayar || studentK[i].total || 0);
        }
        s.pemb3 = p3Sum;
        saveSpmbStudentsData();
      }
      recalculateNeracaFromKuitansi();
      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();
      alert(`Kuitansi ${noKuitansi} berhasil dihapus.`);
    }

    // FUNGSI MENGHITUNG TARGET BIAYA PER POS SPESIFIK SISWA (SESUAI PRODI & MASTER DISKON)
    function getStudentPosTarget(key, calc) {
      if (key === 'titipan') return 0; // Pos titipan/uang muka fleksibel tanpa batas pagu
      if (calc && calc.posDetails && calc.posDetails[key] !== undefined) {
        return calc.posDetails[key];
      }
      if (calc) {
        if (key === 'pendaftaran') return calc.pendNet !== undefined ? calc.pendNet : 250000;
        if (key === 'upg') return calc.gedNet !== undefined ? calc.gedNet : 1300000;
        if (key === 'seragam') return calc.seragamNet !== undefined ? calc.seragamNet : 2100000;
        if (key === 'upp') return calc.uppNet !== undefined ? calc.uppNet : 700000;
        if (key === 'spp') return calc.sppNet !== undefined ? calc.sppNet : 300000;
        if (key === 'alat') return calc.alatNet !== undefined ? calc.alatNet : (posObj ? (Number(posObj.target) || 0) : 0);
      }
      const posObj = (typeof pos19Master !== 'undefined' && Array.isArray(pos19Master)) ? pos19Master.find(p => p.key === key) : null;
      return posObj ? (Number(posObj.target) || 0) : 0;
    }

    // RENDER DINAMIS INPUT FIELD POS DI DALAM MODAL KAS BENDAHARA
    function renderKasModalPosInputs() {
      const pokokGrid = document.getElementById('kasModalPosPokokGrid');
      const tambahanGrid = document.getElementById('kasModalPosTambahanGrid');
      if (!pokokGrid || !tambahanGrid || !Array.isArray(pos19Master)) return;

      pokokGrid.innerHTML = '';
      tambahanGrid.innerHTML = '';

      let pokokCount = 0;
      let tambahanCount = 0;

      pos19Master.forEach((p, idx) => {
        const isPokok = p.isPokok !== false;
        const targetGrid = isPokok ? pokokGrid : tambahanGrid;
        const bgClass = isPokok ? "bg-slate-50/70" : "bg-white";

        if (isPokok) pokokCount++; else tambahanCount++;

        const div = document.createElement('div');
        div.className = `${bgClass} p-2 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between`;
        div.innerHTML = `
          <div class="flex items-center justify-between gap-1 mb-1">
            <label id="label_pos_${p.key}" class="block text-[11px] font-bold text-slate-700 truncate" title="${p.name}">
              ${idx + 1}. ${p.name}
            </label>
          </div>
          <input type="number" id="pos_${p.key}" min="0" step="any" value="0" oninput="calculateKasModalLive()"
            class="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-mono-num font-bold text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500 text-xs">
          <div id="hint_pos_${p.key}" class="text-[9.5px] mt-0.5 text-slate-400 font-normal truncate">
            Target: ${formatRupiah(p.target || 0)}
          </div>
        `;
        targetGrid.appendChild(div);
      });

      const titlePokok = document.getElementById('titleKasPosPokok');
      if (titlePokok) {
        titlePokok.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i> Pos Utama Pendaftaran & Awal Masuk Sekolah (${pokokCount} Pos Pokok)`;
      }
      const titleTambahan = document.getElementById('titleKasPosTambahan');
      if (titleTambahan) {
        titleTambahan.innerHTML = `<i data-lucide="layers" class="w-4 h-4 text-slate-500"></i> Pos Penunjang, Iuran & Semester (${tambahanCount} Pos Tambahan)`;
      }
      safeCreateIcons();
    }

    // FUNGSI MENGHITUNG RIWAYAT PEMBAYARAN PER POS DARI KUITANSI RESMI SEBELUMNYA
    function getStudentPaidHistoryPerPos(studentName, excludeNoKuitansi = null) {
      const paidMap = {};
      if (!studentName) return paidMap;
      const sNameClean = studentName.trim().toLowerCase();

      // Inisialisasi setiap pos
      if (Array.isArray(pos19Master)) {
        pos19Master.forEach(p => { paidMap[p.key] = 0; });
      }

      let hasReceipts = false;
      if (Array.isArray(kuitansiList)) {
        kuitansiList.forEach(k => {
          if ((k.nama || '').trim().toLowerCase() === sNameClean) {
            if (excludeNoKuitansi && k.noKuitansi === excludeNoKuitansi) {
              return; // Lewati kuitansi yang sedang diedit
            }
            hasReceipts = true;
            if (k.items && typeof k.items === 'object') {
              Object.keys(k.items).forEach(posName => {
                const val = Number(k.items[posName]) || 0;
                if (val <= 0) return;
                const pNameLower = posName.trim().toLowerCase();
                const matchedPos = pos19Master.find(p => 
                  p.name.trim().toLowerCase() === pNameLower || 
                  p.key.trim().toLowerCase() === pNameLower ||
                  pNameLower.includes(p.key.trim().toLowerCase()) ||
                  pNameLower.includes(p.name.trim().toLowerCase()) ||
                  (p.key === 'pendaftaran' && /daftar/i.test(pNameLower)) ||
                  (p.key === 'seragam' && /seragam/i.test(pNameLower)) ||
                  (p.key === 'fortasi' && /fortasi/i.test(pNameLower)) ||
                  (p.key === 'upg' && (/gedung/i.test(pNameLower) || /upg/i.test(pNameLower))) ||
                  (p.key === 'upp' && (/pengembangan/i.test(pNameLower) || /upp/i.test(pNameLower))) ||
                  (p.key === 'uis' && (/iuran\s*siswa/i.test(pNameLower) || /uis/i.test(pNameLower))) ||
                  (p.key === 'spp' && /spp/i.test(pNameLower)) ||
                  (p.key === 'buku' && (/buku/i.test(pNameLower) || /lks/i.test(pNameLower))) ||
                  (p.key === 'alat' && (/alat/i.test(pNameLower) || /praktik/i.test(pNameLower))) ||
                  (p.key === 'titipan' && (/titip/i.test(pNameLower) || /muka/i.test(pNameLower))) ||
                  (p.key === 'ipm' && (/ipm/i.test(pNameLower) || /hw/i.test(pNameLower) || /ts/i.test(pNameLower))) ||
                  (p.key === 'tpq' && /tpq/i.test(pNameLower)) ||
                  (p.key === 'raport' && (/raport/i.test(pNameLower) || /tatib/i.test(pNameLower))) ||
                  (p.key === 'kalender' && /kalender/i.test(pNameLower)) ||
                  (p.key === 'ujian' && /ujian/i.test(pNameLower)) ||
                  (p.key === 'phbi' && /phbi/i.test(pNameLower)) ||
                  (p.key === 'outbond' && /outbond/i.test(pNameLower)) ||
                  (p.key === 'dkmu' && /dkmu/i.test(pNameLower)) ||
                  (p.key === 'komite' && /komite/i.test(pNameLower))
                );
                if (matchedPos) {
                  paidMap[matchedPos.key] = (paidMap[matchedPos.key] || 0) + val;
                }
              });
            }
          }
        });
      }

      // Fallback untuk siswa yang memiliki total pemb1/pemb2/pemb3 tapi belum tercatat rinci di kuitansiList
      const s = spmbStudents.find(x => (x.nama || '').trim().toLowerCase() === sNameClean);
      if (s) {
        const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        if (!hasReceipts && totalBayar > 0) {
          const calc = calculateStudentTagihan(s);
          const pendTarget = getStudentPosTarget('pendaftaran', calc);
          if (totalBayar >= pendTarget && pendTarget > 0) {
            paidMap['pendaftaran'] = pendTarget;
            const remaining = totalBayar - pendTarget;
            if (remaining > 0) {
              const seragamTarget = getStudentPosTarget('seragam', calc);
              paidMap['seragam'] = Math.min(remaining, seragamTarget);
            }
          }
        }
      }

      return paidMap;
    }

    // BUKA MODAL INPUT PEMBAYARAN KAS BENDAHARA
    function openModalInputKasBendahara(preselectedName) {
      syncTabel2NoteUI();
      // Pastikan label pos mengikuti master 19 pos
      updateKasModalPosLabels();

      // Reset mode edit
      const form = document.getElementById('kasPaymentForm');
      if (form) {
        form.dataset.isEditing = "false";
        delete form.dataset.editingNoKuitansi;
      }

      const mTitle = document.getElementById('kasModalTitle');
      if (mTitle) mTitle.textContent = "Input Pembayaran Kas Masuk & Cetak Kuitansi";
      const submitText = document.getElementById('kasModalSubmitText');
      if (submitText) submitText.textContent = "Simpan Transaksi & Terbitkan Kuitansi";

      // 1. Tentukan nomor kuitansi berikutnya otomatis
      const nextNum = kuitansiList.length + 1;
      const nextNoKuitansi = `K-${String(nextNum).padStart(3, '0')}`;
      document.getElementById('kasNoKuitansi').value = nextNoKuitansi;
      const nowKas = new Date();
      const dKas = String(nowKas.getDate()).padStart(2, '0');
      const mKas = String(nowKas.getMonth() + 1).padStart(2, '0');
      const yKas = nowKas.getFullYear();
      document.getElementById('kasTgl').value = `${dKas}/${mKas}/${yKas}`;
      document.getElementById('kasCatatan').value = "";

      // 2. Populasi dropdown siswa SPMB
      const selSiswa = document.getElementById('kasSelectSiswa');
      selSiswa.innerHTML = '';
      spmbStudents.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.nama;
        opt.textContent = `${s.nama} (${s.prodi}) - Status: ${s.statusSiswa || 'Aktif'}`;
        selSiswa.appendChild(opt);
      });

      if (preselectedName) {
        selSiswa.value = preselectedName;
      }

      // Render field input pos dinamis sesuai master terkini
      renderKasModalPosInputs();

      // 3. Reset seluruh pos ke 0
      posKeysMapping.forEach(p => {
        const inp = document.getElementById(`pos_${p.key}`);
        if (inp) inp.value = 0;
      });

      // 4. Update data finansial siswa & kunci pos yang sudah lunas
      onKasSiswaChanged();

      openModal('modalInputKasBendahara');
      safeCreateIcons();
    }

    // UPDATE DATA SAAT SISWA DIPILIH DI MODAL KAS (KUNCI POS YANG SUDAH LUNAS)
    function onKasSiswaChanged() {
      const selName = document.getElementById('kasSelectSiswa').value;
      const s = spmbStudents.find(x => x.nama === selName) || spmbStudents[0];
      if (!s) return;

      const calc = calculateStudentTagihan(s);
      const tagihan = calc.total;
      const totalBayarLalu = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
      const sisaAwal = Math.max(0, tagihan - totalBayarLalu);

      document.getElementById('kasSiswaProdiBadge').textContent = s.prodi;
      document.getElementById('kasSiswaTagihan').textContent = formatRupiah(tagihan);
      document.getElementById('kasSiswaSudahBayar').textContent = formatRupiah(totalBayarLalu);
      document.getElementById('kasSiswaSisaAwal').textContent = formatRupiah(sisaAwal);

      // Simpan referensi sementara di form
      const form = document.getElementById('kasPaymentForm');
      form.dataset.currentTagihan = tagihan;
      form.dataset.currentBayarLalu = totalBayarLalu;
      form.dataset.currentSisaAwal = sisaAwal;

      const isEditing = form.dataset.isEditing === "true";
      const editNo = form.dataset.editingNoKuitansi || null;

      // Ambil riwayat pembayaran per pos sebelumnya
      const paidHistory = getStudentPaidHistoryPerPos(s.nama, editNo);

      // Sinkronkan setiap input pos 19: KUNCI jika sudah lunas
      let pendaftaranSudahLunas = false;
      const lockedPosNames = [];

      posKeysMapping.forEach((p, idx) => {
        const inp = document.getElementById(`pos_${p.key}`);
        const lbl = document.getElementById(`label_pos_${p.key}`);
        const hint = document.getElementById(`hint_pos_${p.key}`);
        if (!inp) return;

        const target = getStudentPosTarget(p.key, calc);
        const paid = paidHistory[p.key] || 0;
        const sisaPos = Math.max(0, target - paid);

        // Khusus Pos Titipan: tidak ada target tetap, tidak dikunci kecuali siswa sudah lunas total
        if (p.key === 'titipan') {
          inp.disabled = false;
          inp.readOnly = false;
          inp.className = "w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-mono-num font-bold text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500";
          if (hint) {
            hint.className = "text-[9.5px] mt-0.5 text-slate-500 font-medium truncate";
            hint.textContent = (paid > 0) ? `Titipan Sebelumnya: ${formatRupiah(paid)}` : "Uang muka/titipan fleksibel";
          }
          if (lbl) lbl.textContent = `${idx + 1}. ${p.name}`;
          return;
        }

        // 1. Pos yang SUDAH LUNAS di pembayaran sebelumnya (target > 0 dan paid >= target && paid > 0)
        // Pos Pendaftaran atau pos lainnya yang sudah dibayar pada kuitansi sebelumnya dikunci
        if (target > 0 && paid >= target && paid > 0) {
          if (!isEditing) inp.value = 0;
          inp.disabled = true;
          inp.readOnly = true;
          inp.className = "w-full px-2.5 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-800 font-mono-num font-bold rounded-xl cursor-not-allowed select-none";
          inp.title = `Pos ${p.name} SUDAH LUNAS di kuitansi sebelumnya (${formatRupiah(paid)}). Terkunci otomatis dari pembayaran ganda.`;
          if (p.key === 'pendaftaran') pendaftaranSudahLunas = true;
          lockedPosNames.push(`${idx + 1}. ${p.name}`);
          if (hint) {
            hint.className = "text-[9.5px] mt-0.5 text-emerald-700 font-bold flex items-center gap-0.5 truncate";
            hint.innerHTML = `<span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span> Lunas: ${formatRupiah(paid)}`;
          }
          if (lbl) {
            lbl.innerHTML = `${idx + 1}. ${p.name} <span class="text-[9px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">LUNAS</span>`;
          }
          return;
        }

        // 2. Pos yang Sedang MENCICIL (Sudah ada pembayaran tapi belum lunas)
        if (target > 0 && paid > 0 && paid < target) {
          inp.disabled = false;
          inp.readOnly = false;
          inp.className = "w-full px-2.5 py-1.5 border-2 border-amber-300 rounded-xl font-mono-num font-bold text-slate-900 bg-amber-50/30 focus:ring-2 focus:ring-amber-500";
          inp.title = `Sudah dibayar: ${formatRupiah(paid)}. Sisa tagihan pos: ${formatRupiah(sisaPos)}`;
          if (hint) {
            hint.className = "text-[9.5px] mt-0.5 text-amber-700 font-bold flex items-center gap-0.5 truncate";
            hint.innerHTML = `<span class="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span> Sudah: ${formatRupiah(paid)} | Sisa: ${formatRupiah(sisaPos)}`;
          }
          if (lbl) {
            lbl.innerHTML = `${idx + 1}. ${p.name} <span class="text-[9px] font-black text-amber-700 bg-amber-100 px-1 py-0.2 rounded shrink-0">SISA ${formatRupiah(sisaPos)}</span>`;
          }
          return;
        }

        // 3. Pos yang Bebas Biaya / Diskon 100% (target === 0 padahal tarif dasar > 0, atau upg/spp/upp = 0)
        const baseTarifPos = (calc && calc.posTarifDasar && calc.posTarifDasar[p.key] !== undefined)
          ? Number(calc.posTarifDasar[p.key]) || 0
          : (Number(p.target) || 0);
        const isDiskon100 = target === 0 && (baseTarifPos > 0 || p.key === 'upg' || p.key === 'spp' || p.key === 'upp') && p.key !== 'pendaftaran';
        if (isDiskon100 || (target === 0 && p.key === 'pendaftaran' && baseTarifPos > 0 && calc && calc.discPend >= 100)) {
          if (!isEditing) inp.value = 0;
          inp.disabled = true;
          inp.readOnly = true;
          inp.className = "w-full px-2.5 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-700 font-mono-num font-bold rounded-xl cursor-not-allowed select-none";
          inp.title = `Pos ${p.name} LUNAS (Diskon 100% dari Master Diskon/Gelombang).`;
          lockedPosNames.push(`${idx + 1}. ${p.name} (Lunas Diskon 100%)`);
          if (hint) {
            hint.className = "text-[9.5px] mt-0.5 text-emerald-700 font-bold flex items-center gap-0.5 truncate";
            hint.innerHTML = `<span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span> Lunas (Diskon 100% / Bebas Biaya)`;
          }
          if (lbl) {
            lbl.innerHTML = `${idx + 1}. ${p.name} <span class="text-[9px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">LUNAS</span>`;
          }
          return;
        }

        // 4. Pos yang BELUM DIBAYAR (Normal / Terbuka untuk diisi kasir)
        inp.disabled = false;
        inp.readOnly = false;
        inp.className = "w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-mono-num font-bold text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500";
        inp.title = target > 0 ? `Target biaya: ${formatRupiah(target)}` : "";
        if (hint) {
          hint.className = "text-[9.5px] mt-0.5 text-slate-400 font-normal truncate";
          hint.textContent = target > 0 ? `Target: ${formatRupiah(target)}` : "-";
        }
        if (lbl) {
          lbl.textContent = `${idx + 1}. ${p.name}`;
        }
      });

      // Tampilkan notifikasi banner proteksi jika ada pos yang terkunci
      const lockBanner = document.getElementById('kasLockStatusBanner');
      const lockBannerText = document.getElementById('kasLockStatusBannerText');
      if (lockBanner && lockBannerText) {
        if (lockedPosNames.length > 0) {
          lockBanner.classList.remove('hidden');
          lockBannerText.innerHTML = `Pos <b>${lockedPosNames.join(', ')}</b> telah <b>terkunci otomatis</b> karena sudah lunas di kuitansi sebelumnya (mencegah dobel bayar).`;
        } else {
          lockBanner.classList.add('hidden');
        }
      }

      // Update label tombol preset pengisian cepat
      const btnPend = document.getElementById('btnPresetPendaftaran');
      if (btnPend) {
        if (pendaftaranSudahLunas) {
          btnPend.disabled = true;
          btnPend.title = `Pendaftaran calon siswa ${s.nama} sudah lunas di pembayaran sebelumnya. Formulir terkunci.`;
          btnPend.className = "px-2.5 py-1 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg text-[10px] font-bold cursor-not-allowed line-through";
          btnPend.innerHTML = `<i data-lucide="lock" class="w-3 h-3 inline mr-0.5"></i> 1. Pendaftaran (Sudah Lunas)`;
        } else {
          btnPend.disabled = false;
          btnPend.title = "Isi pos pendaftaran sesuai master";
          btnPend.className = "px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-bold transition";
          const pendTarget = getStudentPosTarget('pendaftaran', calc);
          btnPend.textContent = `1. Pendaftaran Saja (${formatRupiah(pendTarget)})`;
        }
      }
      const hintEl = document.getElementById('kasPresetMasterHint');
      if (hintEl) {
        hintEl.innerHTML = `Master <b>${s.prodi}</b>: Pend <b>${formatRupiah(calc.pendNet)}</b> &bull; Gedung <b>${formatRupiah(calc.gedNet)}</b> &bull; Seragam <b>${formatRupiah(calc.seragamNet)}</b> &bull; SPP <b>${formatRupiah(calc.sppNet)}</b>`;
      }

      calculateKasModalLive();
      safeCreateIcons();
    }

    // KALKULASI REAL-TIME INPUT POS DI MODAL KAS BENDAHARA
    function calculateKasModalLive() {
      let sumMasuk = 0;
      posKeysMapping.forEach(p => {
        const inp = document.getElementById(`pos_${p.key}`);
        if (inp && !inp.disabled) {
          sumMasuk += (parseFloat(inp.value) || 0);
        }
      });

      const sisaAwal = parseFloat(document.getElementById('kasPaymentForm').dataset.currentSisaAwal) || 0;
      const sisaAkhir = Math.max(0, sisaAwal - sumMasuk);

      document.getElementById('kasModalTotalBayar').textContent = formatRupiah(sumMasuk);
      document.getElementById('kasModalTerbilangLive').textContent = angkaKeTerbilang(sumMasuk);
      document.getElementById('kasModalSisaAkhir').textContent = formatRupiah(sisaAkhir);

      const badge = document.getElementById('kasModalStatusBadge');
      if (sumMasuk === 0) {
        badge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold badge-mencicil";
        badge.textContent = "BELUM ADA PEMBAYARAN";
      } else if (sisaAkhir <= 0) {
        badge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold badge-lunas";
        badge.textContent = "LUNAS TOTAL";
      } else {
        badge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold badge-mencicil";
        badge.textContent = `MENCICIL (SISA ${formatRupiah(sisaAkhir)})`;
      }
    }

    // PRESET CEPAT NILAI POS YANG 100% DISINKRONKAN DENGAN TABEL MASTER BIAYA & DISKON
    function setKasPreset(type) {
      const sisaAwal = parseFloat(document.getElementById('kasPaymentForm').dataset.currentSisaAwal) || 0;
      const selName = document.getElementById('kasSelectSiswa').value;
      const s = spmbStudents.find(x => x.nama === selName) || spmbStudents[0];
      const calc = s ? calculateStudentTagihan(s) : null;
      const form = document.getElementById('kasPaymentForm');
      const isEditing = form ? form.dataset.isEditing === "true" : false;
      const editNo = form ? form.dataset.editingNoKuitansi : null;
      const paidHistory = getStudentPaidHistoryPerPos(s ? s.nama : '', editNo);

      // Reset semua input pos yang TIDAK terkunci ke 0
      posKeysMapping.forEach(p => {
        const inp = document.getElementById(`pos_${p.key}`);
        if (inp && !inp.disabled) inp.value = 0;
      });

      if (type === 'pendaftaran') {
        const target = getStudentPosTarget('pendaftaran', calc);
        const paid = paidHistory['pendaftaran'] || 0;
        if (paid >= target && target > 0) {
          alert(`INFO STATUS POS:\n\nBiaya Pendaftaran untuk "${s ? s.nama : 'siswa'}" SUDAH LUNAS pada kuitansi sebelumnya (${formatRupiah(paid)}).\nIsian terkunci otomatis agar tidak terjadi dobel pembayaran.`);
          return;
        }
        if (target === 0) {
          alert(`INFO MASTER DISKON:\n\nCalon siswa "${s ? s.nama : ''}" berhak atas BEBAS BIAYA PENDAFTARAN (Diskon 100% dari Gelombang/Afirmasi/Master Diskon).\nNominal pos pendaftaran diisi Rp 0.`);
          return;
        }
        const sisaPend = Math.max(0, target - paid);
        const inp = document.getElementById('pos_pendaftaran');
        if (inp && !inp.disabled) inp.value = sisaPend;
        const cat = document.getElementById('kasCatatan');
        if (cat) {
          cat.value = `Pembayaran Biaya Pendaftaran SPMB (${formatRupiah(sisaPend)})`;
        }
      } else if (type === 'tahap1_lengkap') {
        // Paket Tahap 1: Lunas Pendaftaran, Fortasi, SPP + Seragam 2.000.000 + Buku 500.000 + Gedung 400.000
        const targetPend = getStudentPosTarget('pendaftaran', calc);
        const paidPend = paidHistory['pendaftaran'] || 0;
        const sisaPend = Math.max(0, targetPend - paidPend);

        const targetFortasi = getStudentPosTarget('fortasi', calc) || 350000;
        const paidFortasi = paidHistory['fortasi'] || 0;
        const sisaFortasi = Math.max(0, targetFortasi - paidFortasi);

        const targetSpp = getStudentPosTarget('spp', calc);
        const paidSpp = paidHistory['spp'] || 0;
        const sisaSpp = Math.max(0, targetSpp - paidSpp);

        const targetGed = getStudentPosTarget('upg', calc);
        const paidGed = paidHistory['upg'] || 0;
        const sisaGed = Math.max(0, targetGed - paidGed);
        const isiGed = targetGed > 0 ? Math.min(400000, sisaGed) : 0;

        const targetSeragam = getStudentPosTarget('seragam', calc);
        const paidSeragam = paidHistory['seragam'] || 0;
        const sisaSeragam = Math.max(0, targetSeragam - paidSeragam);
        const isiSeragam = targetSeragam > 0 ? Math.min(2000000, sisaSeragam) : 2000000;

        const paidBuku = paidHistory['buku'] || 0;
        const isiBuku = Math.max(0, 500000 - paidBuku);

        const inpPend = document.getElementById('pos_pendaftaran');
        if (inpPend && !inpPend.disabled) inpPend.value = sisaPend;

        const inpFortasi = document.getElementById('pos_fortasi');
        if (inpFortasi && !inpFortasi.disabled) inpFortasi.value = sisaFortasi;

        const inpSpp = document.getElementById('pos_spp');
        if (inpSpp && !inpSpp.disabled) inpSpp.value = sisaSpp;

        const inpUpg = document.getElementById('pos_upg');
        if (inpUpg && !inpUpg.disabled) inpUpg.value = isiGed;

        const inpSeragam = document.getElementById('pos_seragam');
        if (inpSeragam && !inpSeragam.disabled) inpSeragam.value = isiSeragam;

        const inpBuku = document.getElementById('pos_buku');
        if (inpBuku && !inpBuku.disabled) inpBuku.value = isiBuku;

        const cat = document.getElementById('kasCatatan');
        if (cat) {
          const parts = [];
          if (sisaPend > 0 && inpPend && !inpPend.disabled) parts.push(`Pend: ${formatRupiah(sisaPend)}`);
          if (sisaFortasi > 0 && inpFortasi && !inpFortasi.disabled) parts.push(`Fortasi: ${formatRupiah(sisaFortasi)}`);
          if (sisaSpp > 0 && inpSpp && !inpSpp.disabled) parts.push(`SPP: ${formatRupiah(sisaSpp)}`);
          if (isiGed > 0 && inpUpg && !inpUpg.disabled) parts.push(`Gedung: ${formatRupiah(isiGed)}`);
          if (isiSeragam > 0 && inpSeragam && !inpSeragam.disabled) parts.push(`Seragam: ${formatRupiah(isiSeragam)}`);
          if (isiBuku > 0 && inpBuku && !inpBuku.disabled) parts.push(`Buku: ${formatRupiah(isiBuku)}`);

          if (paidPend >= targetPend && targetPend > 0) {
            cat.value = `Pembayaran Cicilan Tahap 1 SPMB (${s ? s.prodi : ''} - ${parts.join(', ')}) [Pendaftaran Lunas Sebelumnya]`;
          } else {
            cat.value = `Pembayaran Paket Tahap 1 SPMB (${s ? s.prodi : ''} - ${parts.join(', ')})`;
          }
        }
      } else if (type === 'lunas_auto_split') {
        if (sisaAwal <= 0) {
          alert("Calon siswa ini sudah berstatus LUNAS TOTAL (tidak ada sisa tagihan yang perlu dilunasi).");
          return;
        }
        let remaining = sisaAwal;

        const priorityKeys = (typeof pos19Master !== 'undefined' && Array.isArray(pos19Master)) ? pos19Master.filter(p => p.key !== 'titipan').map(p => p.key) : [
          'pendaftaran', 'fortasi', 'upg', 'seragam', 'upp', 'uis', 'spp', 'buku', 'alat', 'raport', 'kalender', 'ipm', 'komite', 'ujian', 'tpq', 'phbi', 'outbond', 'dkmu'
        ];

        priorityKeys.forEach(k => {
          if (remaining <= 0) return;
          const inp = document.getElementById(`pos_${k}`);
          if (!inp || inp.disabled) return; // Lewati pos yang terkunci/sudah lunas
          const target = getStudentPosTarget(k, calc);
          const paid = paidHistory[k] || 0;
          const sisaPos = Math.max(0, target - paid);
          if (sisaPos > 0) {
            const take = Math.min(remaining, sisaPos);
            inp.value = take;
            remaining -= take;
          }
        });

        // Jika masih ada sisa dana, alokasikan ke pos SPP (jika tidak terkunci) atau Titipan
        if (remaining > 0) {
          const sppInp = document.getElementById('pos_spp');
          if (sppInp && !sppInp.disabled) {
            sppInp.value = (parseFloat(sppInp.value) || 0) + remaining;
            remaining = 0;
          } else {
            const titipanInp = document.getElementById('pos_titipan');
            if (titipanInp) {
              titipanInp.value = (parseFloat(titipanInp.value) || 0) + remaining;
              remaining = 0;
            }
          }
        }

        const cat = document.getElementById('kasCatatan');
        if (cat) cat.value = `Pelunasan Sisa SPMB Hari H (Auto-Split Pos Master & Diskon ${s ? s.prodi : ''})`;
      } else if (type === 'titipan_lunas') {
        if (sisaAwal <= 0) {
          alert("Calon siswa ini sudah berstatus LUNAS TOTAL (tidak ada sisa tagihan yang perlu dilunasi).");
          return;
        }
        const inp = document.getElementById('pos_titipan');
        if (inp) inp.value = sisaAwal;
        const cat = document.getElementById('kasCatatan');
        if (cat) cat.value = `Penerimaan Uang Titipan Pelunasan Penuh SPMB (${formatRupiah(sisaAwal)} - Menunggu Alokasi Pos Definitif)`;
      } else if (type === 'titipan_custom') {
        const nominalStr = prompt("Masukkan nominal uang titipan / uang muka pembayaran dari siswa (Rp):", "2000000");
        if (nominalStr !== null) {
          const nom = parseFloat(nominalStr.replace(/[^0-9]/g, '')) || 0;
          if (nom > 0) {
            const inp = document.getElementById('pos_titipan');
            if (inp) inp.value = nom;
            const cat = document.getElementById('kasCatatan');
            if (cat) cat.value = `Penerimaan Uang Titipan / Pembayaran Di Muka (${formatRupiah(nom)})`;
          }
        }
      } else if (type === 'reset') {
        posKeysMapping.forEach(p => {
          const inp = document.getElementById(`pos_${p.key}`);
          if (inp && !inp.disabled) inp.value = 0;
        });
        const cat = document.getElementById('kasCatatan');
        if (cat) cat.value = "";
      }

      calculateKasModalLive();
    }

    // SIMPAN TRANSAKSI PEMBAYARAN & TERBITKAN KUITANSI
    function saveKasPayment(e) {
      e.preventDefault();

      const selName = document.getElementById('kasSelectSiswa').value;
      const s = spmbStudents.find(x => x.nama === selName);
      if (!s) {
        alert("Pilih siswa yang valid!");
        return;
      }

      const form = document.getElementById('kasPaymentForm');
      const isEditing = form.dataset.isEditing === "true";
      const editNo = form.dataset.editingNoKuitansi;
      const calc = calculateStudentTagihan(s);
      const paidHistory = getStudentPaidHistoryPerPos(s.nama, editNo);

      // Validasi dan kumpulkan item pos dengan nominal > 0
      const itemsObj = {};
      let totalMasuk = 0;

      for (const p of posKeysMapping) {
        const inp = document.getElementById(`pos_${p.key}`);
        const val = parseFloat(inp?.value) || 0;
        if (val > 0) {
          const target = getStudentPosTarget(p.key, calc);
          const paidBefore = paidHistory[p.key] || 0;

          // Cek 1: Pos yang disabled tidak boleh diisi (sudah lunas di kuitansi sebelumnya)
          if (inp && inp.disabled) {
            alert(`TRANSAKSI DITOLAK:\n\nPos "${p.name}" terkunci karena sudah LUNAS pada kuitansi sebelumnya (${formatRupiah(paidBefore)}).\nTidak diperkenankan melakukan dobel pembayaran untuk pos yang sudah lunas.`);
            return;
          }

          // Cek 2: Target pos sudah terpenuhi
          if (target > 0 && paidBefore >= target) {
            alert(`TRANSAKSI DITOLAK:\n\nPos "${p.name}" sudah LUNAS pada kuitansi sebelumnya (${formatRupiah(paidBefore)} dari pagu ${formatRupiah(target)}).\nHarap kosongkan nominal pada pos ini.`);
            return;
          }

          // Cek 3: Input melebihi sisa pagu pos (toleransi Rp 100)
          if (target > 0 && (paidBefore + val) > (target + 100)) {
            const sisaBoleh = Math.max(0, target - paidBefore);
            alert(`TRANSAKSI MELEBIHI TAGIHAN POS:\n\nPos "${p.name}" memiliki sisa tagihan maksimal ${formatRupiah(sisaBoleh)} (sudah dibayar ${formatRupiah(paidBefore)} dari pagu ${formatRupiah(target)}).\n\nNominal yang Anda input (${formatRupiah(val)}) melebihi target pos. Harap sesuaikan nominalnya.`);
            return;
          }

          itemsObj[p.name] = val;
          totalMasuk += val;
        }
      }

      if (totalMasuk <= 0 && isEditing && editNo) {
        const prevK = kuitansiList.find(x => x.noKuitansi === editNo);
        if (prevK && Number(prevK.bayar || prevK.total || 0) > 0) {
          totalMasuk = Number(prevK.bayar || prevK.total || 0);
          if (prevK.items && typeof prevK.items === 'object' && Object.keys(prevK.items).length > 0) {
            Object.assign(itemsObj, prevK.items);
          } else {
            itemsObj['Pendaftaran'] = totalMasuk;
          }
        }
      }

      if (totalMasuk <= 0) {
        alert("Masukkan nominal pembayaran pada minimal salah satu pos yang belum lunas (Pendaftaran, Fortasi, UPG, Seragam, Titipan, dll.)!");
        return;
      }

      const noKuitansi = document.getElementById('kasNoKuitansi').value;
      const nowSave = new Date();
      const fallbackToday = `${String(nowSave.getDate()).padStart(2, '0')}/${String(nowSave.getMonth() + 1).padStart(2, '0')}/${nowSave.getFullYear()}`;
      const tgl = document.getElementById('kasTgl').value || fallbackToday;
      const metode = document.getElementById('kasMetode').value;
      const penyetor = document.getElementById('kasPenyetor').value || "Orang Tua / Wali Siswa";
      const catatan = document.getElementById('kasCatatan').value || "Pembayaran Kas Masuk SPMB";

      const tagihan = parseFloat(form.dataset.currentTagihan) || 0;
      const bayarLalu = parseFloat(form.dataset.currentBayarLalu) || 0;
      const totalBayarBaru = bayarLalu + totalMasuk;
      const sisaBaru = Math.max(0, tagihan - totalBayarBaru);

      const receiptData = {
        noKuitansi,
        tgl,
        nama: s.nama,
        prodi: s.prodi,
        penyetor,
        metode,
        bayar: totalMasuk,
        tagihan,
        sisa: sisaBaru,
        catatan,
        kasir: getActiveKasirName(),
        items: itemsObj
      };

      if (isEditing && editNo) {
        // Mode Perbarui Kuitansi yang sudah ada
        const idx = kuitansiList.findIndex(x => x.noKuitansi === editNo);
        if (idx !== -1) {
          kuitansiList[idx] = receiptData;
        }
        form.dataset.isEditing = "false";
        delete form.dataset.editingNoKuitansi;
      } else {
        // Mode Kuitansi Baru
        kuitansiList.unshift(receiptData);
      }

      // Re-sinkronisasi pembayaran siswa deterministik langsung dari seluruh kuitansiList
      if (s) {
        const studentK = kuitansiList.filter(x => (x.nama || '').trim().toLowerCase() === (s.nama || '').trim().toLowerCase());
        s.pemb1 = studentK[0] ? Number(studentK[0].bayar || studentK[0].total || 0) : 0;
        s.pemb2 = studentK[1] ? Number(studentK[1].bayar || studentK[1].total || 0) : 0;
        let p3Sum = 0;
        for (let i = 2; i < studentK.length; i++) {
          p3Sum += Number(studentK[i].bayar || studentK[i].total || 0);
        }
        s.pemb3 = p3Sum;
      }

      saveKuitansiList();
      saveSpmbStudentsData();

      // 3. Tutup modal input
      closeModal('modalInputKasBendahara');

      // 4. Update seluruh tampilan
      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();
      if (typeof syncSeragamFromPaidStudents === 'function') syncSeragamFromPaidStudents(true);

      // 5. Buka kuitansi resmi jika checkbox dicentang
      const autoPrint = document.getElementById('kasCheckAutoPrint')?.checked;
      if (autoPrint) {
        openReceiptModal(receiptData);
      } else {
        alert(`Pembayaran Kuitansi ${noKuitansi} untuk ${s.nama} senilai ${formatRupiah(totalMasuk)} berhasil divalidasi sah!`);
      }
    }

    // BUKA KUITANSI BERDASARKAN NOMOR KUITANSI
    function editCurrentReceiptBeforePrint() {
      if (!activeReceiptToPrint || !activeReceiptToPrint.noKuitansi) {
        alert('Data kuitansi tidak ditemukan.');
        return;
      }
      const no = activeReceiptToPrint.noKuitansi;
      closeModal('modalCetakKuitansi');
      if (typeof editKuitansiByNo === 'function') {
        editKuitansiByNo(no);
      }
    }

    function openReceiptModalByName(noKuitansi) {
      const rcpt = kuitansiList.find(k => k.noKuitansi === noKuitansi);
      if (rcpt) {
        openReceiptModal(rcpt);
      } else {
        alert(`Kuitansi ${noKuitansi} tidak ditemukan.`);
      }
    }

    // BUKA KUITANSI RESMI SISWA (DIPANGGIL DARI TABEL SPMB & STATUS SISWA)
    function openStudentReceipt(siswaNama) {
      const rcpt = kuitansiList.find(k => k.nama.toLowerCase() === siswaNama.toLowerCase());
      if (rcpt) {
        openReceiptModal(rcpt);
      } else {
        // Jika belum ada kuitansi, tawarkan kasir langsung input pembayaran
        if (confirm(`Calon siswa ${siswaNama} belum memiliki bukti pembayaran kuitansi. Buka form kas masuk untuk input pembayaran pos (Fortasi, UPG, Seragam)?`)) {
          openModalInputKasBendahara(siswaNama);
        }
      }
    }

    // FORMAT & TAMPILKAN MODAL CETAK KUITANSI RESMI
        // ==========================================
    // PENGATURAN KOP SEKOLAH, LAPORAN & KUITANSI DINAMIS
    // ==========================================
    const defaultKuitansiConfig = {
      showLogo: true,
      logoUrl: "logo-smk.png",
      showRightLogo: true,
      logoRightUrl: "logo-dikdasmen.svg",
      yayasan: "MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL",
      sekolah: "SMK MUHAMMADIYAH DENPASAR",
      singkatan: "SMK MUHAMMADIYAH DENPASAR",
      programKeahlian: "Desain Komunikasi Visual (DKV) | Kuliner (Boga) | Perhotelan",
      akreditasi: 'TERAKREDITASI "A" (UNGGUL)  NSS/NPSN: 69987343',
      alamat: "Jl. Batanta No. 80, Kota Denpasar - Bali 80113",
      kontak: "Telp: 851-1930-8504 Https://smkmuhdps.sch.id",
      kota: "Denpasar",
      kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr",
      nbmKepalaSekolah: "1.197.982",
      ketuaPanitia: "Ronny Irvano, S.Kom",
      nbmKetuaPanitia: "1.624.125",
      bendahara: "Siti Kurnia Ningsih, S.Kom",
      nbm: "1.624.125"
    };

    let kuitansiConfig = Object.assign({}, defaultKuitansiConfig);

    try {
      const savedCfg = localStorage.getItem('smkm_kuitansi_config');
      if (savedCfg) {
        const parsed = JSON.parse(savedCfg);
        if (parsed && typeof parsed === 'object') {
          // Auto-sinkronisasi ke setting resmi jika konfigurasi lama belum diperbarui
          if (!parsed.bendahara || parsed.bendahara.includes("Rahmawati") || parsed.bendahara.includes("Rokhayah") || (parsed.alamat && parsed.alamat.includes("No. 3")) || (parsed.akreditasi && parsed.akreditasi.includes("50103642")) || (parsed.ketuaPanitia && parsed.ketuaPanitia.includes("Subhan"))) {
            kuitansiConfig = Object.assign({}, defaultKuitansiConfig);
            localStorage.setItem('smkm_kuitansi_config', JSON.stringify(defaultKuitansiConfig));
          } else {
            kuitansiConfig = Object.assign({}, defaultKuitansiConfig, parsed);
          }
        }
      }
    } catch (e) {
      console.warn("Gagal memuat konfigurasi kop kuitansi:", e);
    }

    // Fungsi preset & upload Logo Kop Kuitansi
    function setKopLogoPreset(url) {
      const inp = document.getElementById('inputKopLogoUrl');
      const prv = document.getElementById('previewKopLogo');
      if (inp) inp.value = url;
      if (prv) prv.src = url;
    }

    function updateKopLogoPreview(url) {
      const prv = document.getElementById('previewKopLogo');
      if (prv) prv.src = url.trim() || 'logo-smk.png';
    }

    function handleKopLogoUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert("Pilih berkas gambar yang valid (PNG, JPG, SVG).");
        return;
      }
      const reader = new FileReader();
      reader.onload = function(evt) {
        const dataUrl = evt.target.result;
        const inp = document.getElementById('inputKopLogoUrl');
        const prv = document.getElementById('previewKopLogo');
        if (inp) inp.value = dataUrl;
        if (prv) prv.src = dataUrl;
      };
      reader.readAsDataURL(file);
    }

    function setKopRightLogoPreset(url) {
      const inp = document.getElementById('inputKopRightLogoUrl');
      const prv = document.getElementById('previewKopRightLogo');
      if (inp) inp.value = url;
      if (prv) prv.src = url;
    }

    function updateKopRightLogoPreview(url) {
      const prv = document.getElementById('previewKopRightLogo');
      if (prv) prv.src = url.trim() || 'logo-dikdasmen.svg';
    }

    function handleKopRightLogoUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert("Pilih berkas gambar yang valid (PNG, JPG, SVG).");
        return;
      }
      const reader = new FileReader();
      reader.onload = function(evt) {
        const dataUrl = evt.target.result;
        const inp = document.getElementById('inputKopRightLogoUrl');
        const prv = document.getElementById('previewKopRightLogo');
        if (inp) inp.value = dataUrl;
        if (prv) prv.src = dataUrl;
      };
      reader.readAsDataURL(file);
    }

    // Fungsi deteksi tahun kuitansi (otomatis dari tanggal transaksi atau tahun saat ini)
    function getReceiptYear(k) {
      if (k && k.tgl) {
        const match = k.tgl.match(/\b(20\d{2})\b/);
        if (match) return match[1];
      }
      return new Date().getFullYear().toString();
    }

    // Terapkan data kop, logo, dan cap stempel ke DOM kuitansi
    function applyKuitansiConfigToDOM(k) {
      // 1. Terapkan Logo SMK (Kiri)
      const elLogoLeft = document.getElementById('rcptLogoSmk');
      const elLogoLeftCont = document.getElementById('rcptLogoLeftContainer');
      const showLogo = kuitansiConfig.showLogo !== false;
      const logoUrl = kuitansiConfig.logoUrl || "logo-smk.png";
      if (elLogoLeft) {
        if (showLogo && logoUrl) {
          elLogoLeft.src = logoUrl;
          elLogoLeft.style.display = 'block';
          if (elLogoLeftCont) elLogoLeftCont.style.visibility = 'visible';
        } else {
          elLogoLeft.style.display = 'none';
          if (elLogoLeftCont) elLogoLeftCont.style.visibility = 'hidden';
        }
      }

      // 2. Terapkan Logo Pendamping Dikdasmen (Kanan)
      const elLogoRight = document.getElementById('rcptLogoDikdasmen');
      const elLogoRightCont = document.getElementById('rcptLogoRightContainer');
      const showRightLogo = kuitansiConfig.showRightLogo !== false;
      const logoRightUrl = kuitansiConfig.logoRightUrl || "logo-dikdasmen.svg";
      if (elLogoRight) {
        if (showRightLogo && logoRightUrl) {
          elLogoRight.src = logoRightUrl;
          elLogoRight.style.display = 'block';
          if (elLogoRightCont) elLogoRightCont.style.visibility = 'visible';
        } else {
          elLogoRight.style.display = 'none';
          if (elLogoRightCont) {
            elLogoRightCont.style.visibility = showLogo ? 'hidden' : 'collapse';
          }
        }
      }

      // 3. Teks Kop
      const elYayasan = document.getElementById('rcptKopYayasan');
      if (elYayasan) elYayasan.textContent = kuitansiConfig.yayasan;

      const elSekolah = document.getElementById('rcptKopSekolah');
      if (elSekolah) elSekolah.textContent = kuitansiConfig.sekolah;

      const elAkreditasi = document.getElementById('rcptKopAkreditasi');
      if (elAkreditasi) elAkreditasi.textContent = kuitansiConfig.akreditasi;

      const elAlamat = document.getElementById('rcptKopAlamat');
      if (elAlamat) elAlamat.textContent = kuitansiConfig.alamat;

      const elKontak = document.getElementById('rcptKopKontak');
      if (elKontak) elKontak.textContent = kuitansiConfig.kontak;

      const elKota = document.getElementById('rcptKopKota');
      if (elKota) elKota.textContent = kuitansiConfig.kota;

      const elBendahara = document.getElementById('rcptKopBendahara');
      if (elBendahara) elBendahara.textContent = (k && k.kasir) ? k.kasir : (kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom');

      const elNbm = document.getElementById('rcptKopNbm');
      if (elNbm) elNbm.textContent = kuitansiConfig.nbm;

      // Cap stempel dinamis mengikuti tahun transaksi kuitansi
      const year = getReceiptYear(k);
      const elStampYear = document.getElementById('rcptStampYear');
      if (elStampYear) elStampYear.textContent = `BENDAHARA SPMB ${year}`;

      const elStampSekolah = document.getElementById('rcptStampSekolah');
      if (elStampSekolah) elStampSekolah.textContent = (kuitansiConfig.singkatan || "SMK MUHAMMADIYAH DPS").toUpperCase();

      const elNoBukti = document.getElementById('rcptNoBukti');
      if (elNoBukti && k) elNoBukti.textContent = `${k.noKuitansi}/SPMB/${year}`;
    }

    // Buka modal edit kop kuitansi & identitas laporan sekolah
    function openModalEditKopKuitansi() {
      const chkLogo = document.getElementById('inputKopShowLogo');
      if (chkLogo) chkLogo.checked = kuitansiConfig.showLogo !== false;

      const inpLogo = document.getElementById('inputKopLogoUrl');
      if (inpLogo) inpLogo.value = kuitansiConfig.logoUrl || "logo-smk.png";

      const prvLogo = document.getElementById('previewKopLogo');
      if (prvLogo) prvLogo.src = kuitansiConfig.logoUrl || "logo-smk.png";

      const chkRight = document.getElementById('inputKopShowRightLogo');
      if (chkRight) chkRight.checked = kuitansiConfig.showRightLogo !== false;

      const inpRightLogo = document.getElementById('inputKopRightLogoUrl');
      if (inpRightLogo) inpRightLogo.value = kuitansiConfig.logoRightUrl || "logo-dikdasmen.svg";

      const prvRightLogo = document.getElementById('previewKopRightLogo');
      if (prvRightLogo) prvRightLogo.src = kuitansiConfig.logoRightUrl || "logo-dikdasmen.svg";

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };

      setVal('inputKopYayasan', kuitansiConfig.yayasan);
      setVal('inputKopSekolah', kuitansiConfig.sekolah);
      setVal('inputKopSingkatan', kuitansiConfig.singkatan);
      setVal('inputKopProgramKeahlian', kuitansiConfig.programKeahlian);
      setVal('inputKopAkreditasi', kuitansiConfig.akreditasi);
      setVal('inputKopAlamat', kuitansiConfig.alamat);
      setVal('inputKopKontak', kuitansiConfig.kontak);
      setVal('inputKopKota', kuitansiConfig.kota);
      setVal('inputKopKepalaSekolah', kuitansiConfig.kepalaSekolah);
      setVal('inputKopNbmKepala', kuitansiConfig.nbmKepalaSekolah);
      setVal('inputKopKetuaPanitia', kuitansiConfig.ketuaPanitia);
      setVal('inputKopNbmKetua', kuitansiConfig.nbmKetuaPanitia);
      setVal('inputKopBendahara', kuitansiConfig.bendahara);
      setVal('inputKopNbm', kuitansiConfig.nbm);

      openModal('modalEditKopKuitansi');
      safeCreateIcons();
    }

    // Simpan konfigurasi kop sekolah, laporan & kuitansi
    function saveKopKuitansiConfig(e) {
      e.preventDefault();

      const chkLogo = document.getElementById('inputKopShowLogo');
      kuitansiConfig.showLogo = chkLogo ? chkLogo.checked : true;

      const inpLogo = document.getElementById('inputKopLogoUrl');
      kuitansiConfig.logoUrl = (inpLogo && inpLogo.value.trim()) ? inpLogo.value.trim() : defaultKuitansiConfig.logoUrl;

      const chkRight = document.getElementById('inputKopShowRightLogo');
      kuitansiConfig.showRightLogo = chkRight ? chkRight.checked : true;
      const inpRightLogo = document.getElementById('inputKopRightLogoUrl');
      kuitansiConfig.logoRightUrl = (inpRightLogo && inpRightLogo.value.trim()) ? inpRightLogo.value.trim() : defaultKuitansiConfig.logoRightUrl;

      const getVal = (id, def) => {
        const el = document.getElementById(id);
        return (el && el.value.trim()) ? el.value.trim() : def;
      };

      kuitansiConfig.yayasan = getVal('inputKopYayasan', defaultKuitansiConfig.yayasan);
      kuitansiConfig.sekolah = getVal('inputKopSekolah', defaultKuitansiConfig.sekolah);
      kuitansiConfig.singkatan = getVal('inputKopSingkatan', defaultKuitansiConfig.singkatan);
      kuitansiConfig.programKeahlian = getVal('inputKopProgramKeahlian', defaultKuitansiConfig.programKeahlian);
      kuitansiConfig.akreditasi = getVal('inputKopAkreditasi', defaultKuitansiConfig.akreditasi);
      kuitansiConfig.alamat = getVal('inputKopAlamat', defaultKuitansiConfig.alamat);
      kuitansiConfig.kontak = getVal('inputKopKontak', defaultKuitansiConfig.kontak);
      kuitansiConfig.kota = getVal('inputKopKota', defaultKuitansiConfig.kota);
      kuitansiConfig.kepalaSekolah = getVal('inputKopKepalaSekolah', defaultKuitansiConfig.kepalaSekolah);
      kuitansiConfig.nbmKepalaSekolah = getVal('inputKopNbmKepala', defaultKuitansiConfig.nbmKepalaSekolah);
      kuitansiConfig.ketuaPanitia = getVal('inputKopKetuaPanitia', defaultKuitansiConfig.ketuaPanitia);
      kuitansiConfig.nbmKetuaPanitia = getVal('inputKopNbmKetua', defaultKuitansiConfig.nbmKetuaPanitia);
      kuitansiConfig.bendahara = getVal('inputKopBendahara', defaultKuitansiConfig.bendahara);
      kuitansiConfig.nbm = getVal('inputKopNbm', defaultKuitansiConfig.nbm);

      try {
        localStorage.setItem('smkm_kuitansi_config', JSON.stringify(kuitansiConfig));
      } catch (err) {
        console.warn("Gagal menyimpan ke localStorage:", err);
      }

      applyKuitansiConfigToDOM(activeReceiptToPrint);
      if (typeof renderNeracaKeuangan === 'function') renderNeracaKeuangan();
      if (typeof renderAgentTrackingView === 'function') renderAgentTrackingView();

      closeModal('modalEditKopKuitansi');
      alert("Pengaturan Kop Sekolah & Pejabat Penandatangan berhasil diperbarui untuk seluruh cetakan!");
    }

    // Kembalikan ke default
        // EKSPOR PROFIL KOP SEKOLAH KE FORMAT JSON (CADANGAN PERMANEN MANDIRI)
    function exportKopConfigJson() {
      try {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(kuitansiConfig, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `PROFIL_KOP_SMK_MUHAMMADIYAH_DENPASAR.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      } catch (err) {
        alert("Gagal mengunduh profil kop: " + err.message);
      }
    }

    // IMPOR PROFIL KOP SEKOLAH DARI FORMAT JSON
    function importKopConfigJson(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const imported = JSON.parse(evt.target.result);
          if (imported && typeof imported === 'object') {
            kuitansiConfig = Object.assign({}, defaultKuitansiConfig, imported);
            localStorage.setItem('smkm_kuitansi_config', JSON.stringify(kuitansiConfig));
            openModalEditKopKuitansi();
            applyKuitansiConfigToDOM(activeReceiptToPrint);
            if (typeof renderNeracaKeuangan === 'function') renderNeracaKeuangan();
            if (typeof renderAgentTrackingView === 'function') renderAgentTrackingView();
            alert("Profil Kop Sekolah & Pejabat Penandatangan berhasil dipulihkan dari file JSON!");
          }
        } catch (err) {
          alert("Format file JSON tidak valid.");
        }
      };
      reader.readAsText(file);
    }

    function resetKopKuitansiDefault() {
      if (!confirm("Kembalikan seluruh logo dan identitas kop sekolah ke pengaturan standar resmi SMK Muhammadiyah Denpasar?")) return;
      kuitansiConfig = Object.assign({}, defaultKuitansiConfig);
      try {
        localStorage.removeItem('smkm_kuitansi_config');
      } catch (err) {}

      openModalEditKopKuitansi();
    }

    function openReceiptModal(k) {
      applyKuitansiConfigToDOM(k);
      activeReceiptToPrint = k;

      // Kop & Identitas Bukti
      document.getElementById('rcptNoBukti').textContent = `${k.noKuitansi}/SPMB/2026`;
      document.getElementById('rcptTanggal').textContent = k.tgl;
      document.getElementById('rcptMetode').textContent = k.metode || "Tunai (Kasir)";
      document.getElementById('rcptPenyetor').textContent = k.penyetor || "Orang Tua / Wali Siswa";
      document.getElementById('rcptNamaSiswa').textContent = k.nama;
      document.getElementById('rcptProdi').textContent = `${k.prodi} (${k.prodi === 'DKV' ? 'Desain Komunikasi Visual' : (k.prodi === 'KUL' ? 'Kuliner' : 'Perhotelan')})`;
      const matchedS = (typeof spmbStudents !== 'undefined' && Array.isArray(spmbStudents))
        ? spmbStudents.find(st => (st.nama || '').trim().toLowerCase() === (k.nama || '').trim().toLowerCase())
        : null;
      const asecDiscVal = matchedS
        ? (Number(matchedS.asecDiscountTotal) || ((Number(matchedS.asecHadiahGedung) || 0) + (Number(matchedS.asecHadiahFormulir) || 0)))
        : 0;

      let catatanFinal = k.catatan || "Pembayaran Administrasi SPMB";
      if (matchedS && matchedS.goldenTicketAsec && matchedS.goldenTicketDesc && !catatanFinal.includes('ASEC')) {
        catatanFinal += ` | ${matchedS.goldenTicketDesc}`;
      }
      if (!catatanFinal.includes('Dapodik')) {
        catatanFinal += ' | Info: Mohon lengkapi Biodata Dapodik Tahap 2 (NIK, NISN, Alamat, Data Ortu) melalui Portal / Formulir Online Sekolah.';
      }
      document.getElementById('rcptCatatan').textContent = catatanFinal;

      // Render Baris Pos Pembayaran
      const tbody = document.getElementById('rcptItemsBody');
      tbody.innerHTML = '';

      if (k.items && Object.keys(k.items).length > 0) {
        let no = 1;
        Object.keys(k.items).forEach(posName => {
          const val = Number(k.items[posName]) || 0;
          if (val > 0) {
            const matchedPos = (Array.isArray(pos19Master) ? pos19Master : []).find(
              p => (p.name || '').toLowerCase() === posName.toLowerCase() || (p.key || '').toLowerCase() === posName.toLowerCase()
            );
            const displayLabel = matchedPos
              ? `<span class="font-mono text-[10px] text-slate-500 mr-1">[${matchedPos.key}]</span>${matchedPos.name}`
              : posName;
            const tr = document.createElement('tr');
            tr.innerHTML = `
              <td class="py-1.5 px-3 text-center text-slate-500 font-mono">${no++}</td>
              <td class="py-1.5 px-3 font-semibold text-slate-800">${displayLabel}</td>
              <td class="py-1.5 px-3 text-right font-mono-num font-bold text-slate-900">${formatRupiah(val)}</td>
            `;
            tbody.appendChild(tr);
          }
        });
      } else {
        tbody.innerHTML = `
          <tr>
            <td class="py-1.5 px-3 text-center text-slate-500 font-mono">1</td>
            <td class="py-1.5 px-3 font-semibold text-slate-800">Pembayaran Administrasi SPMB Terpadu</td>
            <td class="py-1.5 px-3 text-right font-mono-num font-bold text-slate-900">${formatRupiah(k.bayar)}</td>
          </tr>
        `;
      }

      if (matchedS && matchedS.goldenTicketAsec && asecDiscVal > 0) {
        const trAsec = document.createElement('tr');
        trAsec.className = "bg-amber-50/70";
        trAsec.innerHTML = `
          <td class="py-1.5 px-3 text-center text-amber-700 font-mono font-bold">★</td>
          <td class="py-1.5 px-3 font-bold text-amber-900">
            Pengurangan Khusus Biaya dari ASEC (Golden Ticket)
            <span class="block text-[10px] font-normal text-amber-700">${matchedS.goldenTicketDesc || 'Potongan Prestasi Juara ASEC'}</span>
          </td>
          <td class="py-1.5 px-3 text-right font-mono-num font-black text-emerald-700">- ${formatRupiah(asecDiscVal)}</td>
        `;
        tbody.appendChild(trAsec);
      }

      document.getElementById('rcptTotalBayar').textContent = formatRupiah(k.bayar);
      document.getElementById('rcptTerbilang').textContent = angkaKeTerbilang(k.bayar);

      // Status Tagihan Siswa
      document.getElementById('rcptTagihan').textContent = formatRupiah(k.tagihan || 0);
      document.getElementById('rcptAkumulasi').textContent = formatRupiah(k.bayar || 0);
      document.getElementById('rcptSisa').textContent = formatRupiah(k.sisa || 0);

      document.getElementById('rcptTtdDate').textContent = k.tgl;

      openModal('modalCetakKuitansi');
      updateKuitansiPrintFormatUI();
      safeCreateIcons();
    }

    // ==========================================
    // SISTEM CETAK KUITANSI A4 (2 RANGKAP ATAS-BAWAH) & A5
    // ==========================================
    let kuitansiPrintFormat = localStorage.getItem('smkm_kuitansi_print_format') || 'a4_two';

    function setKuitansiPrintFormat(format) {
      kuitansiPrintFormat = format;
      try {
        localStorage.setItem('smkm_kuitansi_print_format', format);
      } catch (e) {}

      updateKuitansiPrintFormatUI();
    }

    function updateKuitansiPrintFormatUI() {
      const btnTwo = document.getElementById('btnFormatA4Two');
      const btnA5 = document.getElementById('btnFormatA5Single');
      const btnA4 = document.getElementById('btnFormatA4Single');
      const lblDesc = document.getElementById('formatKeteranganText');
      const topBtn = document.getElementById('btnTopPrintKuitansi');
      const btmBtn = document.getElementById('btnBottomPrintKuitansi');
      const previewTwo = document.getElementById('kuitansiA4TwoPreview');
      const previewSingle = document.getElementById('kuitansiPaperView');

      const activeClass = "px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 bg-indigo-600 text-white shadow-2xs";
      const inactiveClass = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5";

      if (btnTwo) btnTwo.className = kuitansiPrintFormat === 'a4_two' ? activeClass : inactiveClass;
      if (btnA5) btnA5.className = kuitansiPrintFormat === 'a5_single' ? activeClass : inactiveClass;
      if (btnA4) btnA4.className = kuitansiPrintFormat === 'a4_single' ? activeClass : inactiveClass;

      let btnLabel = "Cetak A4 (2 Kuitansi)";
      if (kuitansiPrintFormat === 'a4_two') {
        btnLabel = "Cetak A4 (2 Kuitansi)";
        if (lblDesc) lblDesc.innerHTML = `<i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 inline mr-1"></i>1 lembar A4 tercetak <strong>2 kuitansi</strong> (Siswa & Bendahara) dengan garis potong tengah.`;
        if (previewTwo) {
          previewTwo.classList.remove('hidden');
          if (activeReceiptToPrint) {
            previewTwo.innerHTML = renderReceiptA4TwoCopies(activeReceiptToPrint);
          }
        }
        if (previewSingle) previewSingle.classList.add('hidden');
      } else if (kuitansiPrintFormat === 'a5_single') {
        btnLabel = "Cetak A5 (1 Kuitansi)";
        if (lblDesc) lblDesc.innerHTML = `<i data-lucide="file" class="w-3.5 h-3.5 text-indigo-600 inline mr-1"></i>Format kuitansi satuan untuk kertas <strong>A5 (14,8 Ã— 21 cm)</strong> atau setengah Folio.`;
        if (previewTwo) previewTwo.classList.add('hidden');
        if (previewSingle) previewSingle.classList.remove('hidden');
      } else {
        btnLabel = "Cetak A4 (1 Kuitansi Utuh)";
        if (lblDesc) lblDesc.innerHTML = `<i data-lucide="maximize" class="w-3.5 h-3.5 text-amber-600 inline mr-1"></i>Format kuitansi 1 lembar utuh memenuhi halaman A4.`;
        if (previewTwo) previewTwo.classList.add('hidden');
        if (previewSingle) previewSingle.classList.remove('hidden');
      }

      if (topBtn) topBtn.innerHTML = `<i data-lucide="printer" class="w-3.5 h-3.5"></i> ${btnLabel}`;
      if (btmBtn) btmBtn.innerHTML = `<i data-lucide="printer" class="w-4 h-4"></i> ${btnLabel}`;
      safeCreateIcons();
    }

    function generateSingleReceiptHtml(k, copyType = 'siswa') {
      if (!k) return '';
      const year = getReceiptYear(k);
      const noBukti = `${k.noKuitansi}/SPMB/${year}`;
      const prodiDesc = k.prodi ? `${k.prodi} (${k.prodi === 'DKV' ? 'Desain Komunikasi Visual' : (k.prodi === 'KUL' ? 'Kuliner' : (k.prodi === 'HTL' ? 'Perhotelan' : k.prodi))})` : '-';
      const kasirName = k.kasir || (typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.bendahara : 'Siti Kurnia Ningsih, S.Kom');
      const nbmKasir = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.nbm) ? kuitansiConfig.nbm : '1.624.125';
      const kota = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.kota) ? kuitansiConfig.kota : 'Denpasar';
      const tglTtd = k.tgl || new Date().toLocaleDateString('id-ID');
      const terbilangStr = typeof angkaKeTerbilang === 'function' ? angkaKeTerbilang(k.bayar) : '';

      // Logo & Kop
      const showLogo = typeof kuitansiConfig !== 'undefined' && kuitansiConfig.showLogo !== false;
      const logoSmk = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.logoUrl) ? kuitansiConfig.logoUrl : 'logo-smk.png';
      const showRight = typeof kuitansiConfig !== 'undefined' && kuitansiConfig.showRightLogo !== false;
      const logoDikdas = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.logoRightUrl) ? kuitansiConfig.logoRightUrl : 'logo-dikdasmen.svg';

      const yayasan = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.yayasan) ? kuitansiConfig.yayasan : 'MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL';
      const sekolah = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.sekolah) ? kuitansiConfig.sekolah : 'SMK MUHAMMADIYAH DENPASAR';
      const akreditasi = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.akreditasi) ? kuitansiConfig.akreditasi : 'TERAKREDITASI "A" (UNGGUL) NSS/NPSN: 69987343';
      const alamat = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.alamat) ? kuitansiConfig.alamat : 'Jl. Batanta No. 80, Denpasar - Bali 80113';
      const kontak = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.kontak) ? kuitansiConfig.kontak : 'Telp: 851-1930-8504';

      const isSiswa = copyType === 'siswa';
      const badgeTitle = isSiswa ? 'LEMBAR 1 : UNTUK SISWA / ORANG TUA (ASLI)' : 'LEMBAR 2 : UNTUK ARSIP BENDAHARA / KASIR SEKOLAH (SALINAN)';
      const badgeBg = isSiswa ? '#f0fdf4' : '#eff6ff';
      const badgeColor = isSiswa ? '#166534' : '#1e40af';
      const badgeBorder = isSiswa ? '#bbf7d0' : '#bfdbfe';

      let itemRows = '';
      if (k.items && Object.keys(k.items).length > 0) {
        let no = 1;
        Object.keys(k.items).forEach(posName => {
          const val = Number(k.items[posName]) || 0;
          if (val > 0) {
            itemRows += `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 2.5px 6px; text-align: center; font-family: monospace; font-size: 10px; width: 28px;">${no++}</td>
                <td style="padding: 2.5px 6px; font-weight: 600; font-size: 10px; color: #1e293b;">${posName}</td>
                <td style="padding: 2.5px 6px; text-align: right; font-family: monospace; font-weight: bold; font-size: 10px; color: #0f172a; width: 120px;">${formatRupiah(val)}</td>
              </tr>
            `;
          }
        });
      }
      if (!itemRows) {
        itemRows = `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 2.5px 6px; text-align: center; font-family: monospace; font-size: 10px; width: 28px;">1</td>
            <td style="padding: 2.5px 6px; font-weight: 600; font-size: 10px; color: #1e293b;">Pembayaran Administrasi SPMB Terpadu</td>
            <td style="padding: 2.5px 6px; text-align: right; font-family: monospace; font-weight: bold; font-size: 10px; color: #0f172a; width: 120px;">${formatRupiah(k.bayar)}</td>
          </tr>
        `;
      }

      return `
        <div style="box-sizing: border-box; border: 1.5px solid #475569; border-radius: 8px; padding: 8px 12px; background: #ffffff; font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #0f172a; line-height: 1.25; page-break-inside: avoid;">
          
          <!-- HEADER BADGE LEMBAR -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #cbd5e1; padding-bottom: 2.5px; margin-bottom: 5px;">
            <span style="font-size: 8.5px; font-weight: 800; background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; padding: 1.5px 7px; border-radius: 4px; letter-spacing: 0.5px;">
              ${badgeTitle}
            </span>
            <span style="font-size: 9px; font-family: monospace; font-weight: bold; color: #475569;">
              KUITANSI RESMI SPMB
            </span>
          </div>

          <!-- KOP KUITANSI -->
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1.5px solid #1e293b; padding-bottom: 4px; margin-bottom: 5px;">
            ${showLogo ? `<div style="width: 44px; text-align: center; flex-shrink: 0;"><img src="${logoSmk}" style="width: 40px; height: 40px; object-fit: contain; display: block; margin: 0 auto;"></div>` : ''}
            <div style="flex: 1; text-align: center; line-height: 1.2;">
              <div style="font-size: 8px; font-weight: bold; color: #334155; text-transform: uppercase;">${yayasan}</div>
              <div style="font-size: 12px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.3px; margin: 1px 0;">${sekolah}</div>
              <div style="font-size: 7.5px; font-weight: bold; color: #475569;">${akreditasi}</div>
              <div style="font-size: 7.5px; color: #64748b; margin-top: 1px;">${alamat} | ${kontak}</div>
            </div>
            ${showRight ? `<div style="width: 44px; text-align: center; flex-shrink: 0;"><img src="${logoDikdas}" style="width: 38px; height: 38px; object-fit: contain; display: block; margin: 0 auto;"></div>` : ''}
          </div>

          <!-- JUDUL BUKTI & NOMOR -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; padding: 1px 2px;">
            <span style="font-size: 9.5px; font-weight: 900; text-transform: uppercase; color: #0f172a; letter-spacing: 0.5px;">BUKTI PEMBAYARAN KAS & KUITANSI RESMI</span>
            <span style="font-size: 9.5px; font-family: monospace; font-weight: bold; color: #312e81; background: #eef2ff; border: 1px solid #c7d2fe; padding: 1px 6px; border-radius: 4px;">NO: ${noBukti}</span>
          </div>

          <!-- DATA TRANSAKSI -->
          <table style="width: 100%; font-size: 9px; border-collapse: collapse; margin-bottom: 5px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 5px;">
            <tr>
              <td style="padding: 2px 5px; width: 17%; color: #64748b; font-weight: 500;">Tanggal:</td>
              <td style="padding: 2px 5px; width: 33%; font-weight: bold; color: #0f172a;">${k.tgl || '-'}</td>
              <td style="padding: 2px 5px; width: 17%; color: #64748b; font-weight: 500;">Metode:</td>
              <td style="padding: 2px 5px; width: 33%; font-weight: bold; color: #0f172a;">${k.metode || 'Tunai (Kasir)'}</td>
            </tr>
            <tr>
              <td style="padding: 2px 5px; color: #64748b; font-weight: 500;">Nama Siswa:</td>
              <td style="padding: 2px 5px; font-weight: bold; text-transform: uppercase; color: #312e81;">${k.nama || '-'}</td>
              <td style="padding: 2px 5px; color: #64748b; font-weight: 500;">Penyetor:</td>
              <td style="padding: 2px 5px; font-weight: bold; color: #0f172a;">${k.penyetor || 'Orang Tua / Wali Siswa'}</td>
            </tr>
            <tr>
              <td style="padding: 2px 5px; color: #64748b; font-weight: 500;">Prodi:</td>
              <td style="padding: 2px 5px; font-weight: bold; color: #0f172a;">${prodiDesc}</td>
              <td style="padding: 2px 5px; color: #64748b; font-weight: 500;">Keterangan:</td>
              <td style="padding: 2px 5px; color: #334155;">${k.catatan || 'Pembayaran Administrasi SPMB'}</td>
            </tr>
          </table>

          <!-- TABEL RINCIAN POS -->
          <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 1px solid #cbd5e1; margin-bottom: 4px;">
            <thead>
              <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; font-weight: bold; color: #334155;">
                <th style="padding: 2px 5px; text-align: center; width: 28px;">No</th>
                <th style="padding: 2px 5px; text-align: left;">Rincian Pos Pembiayaan</th>
                <th style="padding: 2px 5px; text-align: right; width: 120px;">Jumlah Dibayar</th>
              </tr>
            </thead>
            <tbody>
              ${itemRows}
            </tbody>
            <tfoot>
              <tr style="background: #f8fafc; border-top: 1.5px solid #475569; font-weight: 900;">
                <td colspan="2" style="padding: 2.5px 5px; text-align: right; text-transform: uppercase; font-size: 9px;">TOTAL PEMBAYARAN SAH:</td>
                <td style="padding: 2.5px 5px; text-align: right; font-family: monospace; font-size: 10.5px; color: #047857;">${formatRupiah(k.bayar)}</td>
              </tr>
            </tfoot>
          </table>

          <!-- TERBILANG -->
          <div style="padding: 2px 5px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; font-size: 8.5px; margin-bottom: 4px;">
            <span style="font-weight: bold; color: #64748b; text-transform: uppercase; font-size: 7.5px;">Terbilang: </span>
            <span style="font-style: italic; font-weight: bold; color: #0f172a; text-transform: capitalize;">${terbilangStr}</span>
          </div>

          <!-- STATUS TUNGGAKAN & TANDA TANGAN -->
          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 3px;">
            
            <!-- Sisi Kiri: Rekap Tagihan Singkat & TTD Penyetor -->
            <div style="width: 48%;">
              <div style="display: flex; gap: 6px; font-size: 8px; background: #f1f5f9; padding: 2px 4px; border-radius: 4px; border: 1px solid #e2e8f0; margin-bottom: 5px;">
                <div>Tagihan: <strong>${formatRupiah(k.tagihan || 0)}</strong></div>
                <div>Sudah: <strong style="color: #047857;">${formatRupiah(k.bayar || 0)}</strong></div>
                <div>Sisa: <strong style="color: ${(k.sisa || 0) > 0 ? '#b91c1c' : '#64748b'};">${formatRupiah(k.sisa || 0)}</strong></div>
              </div>
              <div style="text-align: center; font-size: 8.5px;">
                <div style="font-weight: 600; color: #334155;">Penyetor / Orang Tua Siswa,</div>
                <div style="height: 24px;"></div>
                <div style="font-weight: bold; text-decoration: underline; color: #0f172a;">( ........................................ )</div>
              </div>
            </div>

            <!-- Tengah: Mini Stempel Resmi -->
            <div style="text-align: center;">
              <div class="receipt-stamp-compact">
                <div>LUNAS / DITERIMA</div>
                <div style="font-size: 7px; font-weight: bold;">BENDAHARA SPMB ${year}</div>
                <div style="font-size: 6px; font-family: monospace;">${(typeof kuitansiConfig !== 'undefined' && kuitansiConfig.singkatan ? kuitansiConfig.singkatan : "SMK MUHAMMADIYAH DPS").toUpperCase()}</div>
              </div>
            </div>

            <!-- Sisi Kanan: TTD Bendahara -->
            <div style="width: 40%; text-align: center; font-size: 8.5px;">
              <div style="color: #334155;">${kota}, ${tglTtd}</div>
              <div style="font-weight: 600; color: #334155;">Kasir / Bendahara Sekolah,</div>
              <div style="height: 24px;"></div>
              <div style="font-weight: bold; text-decoration: underline; color: #0f172a;">( ${kasirName} )</div>
              <div style="font-size: 7.5px; color: #64748b; font-family: monospace;">NBM: ${nbmKasir}</div>
            </div>

          </div>

        </div>
      `;
    }

    function renderReceiptA4TwoCopies(k) {
      if (!k) return '';
      const copy1 = generateSingleReceiptHtml(k, 'siswa');
      const copy2 = generateSingleReceiptHtml(k, 'arsip');

      return `
        <div style="width: 100%; max-width: 760px; margin: 0 auto; box-sizing: border-box; font-family: 'Plus Jakarta Sans', Arial, sans-serif;">
          <!-- LEMBAR 1: SISWA / ORANG TUA -->
          <div style="margin-bottom: 4px; page-break-inside: avoid; break-inside: avoid;">
            ${copy1}
          </div>

          <!-- GARIS PEMISAH POTONG TENGAH A4 -->
          <div style="text-align: center; margin: 6px 0; border-top: 1.5px dashed #64748b; position: relative; page-break-inside: avoid; break-inside: avoid;">
            <span style="position: absolute; top: -7px; left: 50%; transform: translateX(-50%); background: #ffffff; padding: 0 8px; font-size: 8.5px; color: #475569; font-weight: 800; letter-spacing: 0.5px;">
              ✂ POTONG DI SINI (GUNTING TENGAH KERTAS A4)
            </span>
          </div>

          <!-- LEMBAR 2: ARSIP KASIR / BENDAHARA -->
          <div style="margin-top: 4px; page-break-inside: avoid; break-inside: avoid;">
            ${copy2}
          </div>
        </div>
      `;
    }

    // CETAK KUITANSI SEKARANG MENGGUNAKAN WINDOW.PRINT
    function printCurrentReceipt() {
      const receiptCard = document.getElementById('kuitansiPaperView');
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      // Pastikan data kuitansi yang aktif tersedia
      if (!activeReceiptToPrint && Array.isArray(kuitansiList) && kuitansiList.length > 0) {
        activeReceiptToPrint = kuitansiList[0];
      }

      if (kuitansiPrintFormat === 'a4_two') {
        printableArea.innerHTML = renderReceiptA4TwoCopies(activeReceiptToPrint);
      } else if (kuitansiPrintFormat === 'a5_single') {
        printableArea.innerHTML = `
          <div style="max-width: 680px; margin: 0 auto; padding-top: 5mm;">
            ${generateSingleReceiptHtml(activeReceiptToPrint, 'siswa')}
          </div>
        `;
      } else {
        printableArea.innerHTML = receiptCard ? receiptCard.innerHTML : (activeReceiptToPrint ? generateSingleReceiptHtml(activeReceiptToPrint, 'siswa') : '');
      }

      printableArea.classList.remove('hidden');

      // Memberi jeda 50ms agar peramban selesai menyusun layout kuitansi ganda sebelum jendela cetak muncul
      setTimeout(() => {
        window.print();
        setTimeout(() => {
          printableArea.classList.add('hidden');
        }, 800);
      }, 50);
    }

    // CETAK REKAPITULASI LAPORAN KAS BENDAHARA
    function printKasRekap() {
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      const totalSah = recalculateNeracaFromKuitansi();

      let tablePosRows = '';
      neraca19Pos.forEach(p => {
        tablePosRows += `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 6px; text-align: center;">${p.no}</td>
            <td style="padding: 6px; font-weight: bold;">${p.pos}</td>
            <td style="padding: 6px; text-align: right;">${formatRupiah(p.total)}</td>
            <td style="padding: 6px; text-align: right; font-weight: bold; color: #047857;">${formatRupiah(p.sah)}</td>
            <td style="padding: 6px; text-align: right;">${p.persen}%</td>
          </tr>
        `;
      });

      let tableKuitansiRows = '';
      kuitansiList.forEach(k => {
        tableKuitansiRows += `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 6px; font-weight: bold;">${k.noKuitansi}</td>
            <td style="padding: 6px;">${k.tgl}</td>
            <td style="padding: 6px; font-weight: bold;">${k.nama} (${k.prodi})</td>
            <td style="padding: 6px; text-align: right; font-weight: bold;">${formatRupiah(k.bayar)}</td>
            <td style="padding: 6px; text-align: right;">${formatRupiah(k.sisa)}</td>
          </tr>
        `;
      });

      printableArea.innerHTML = `
        <div style="font-family: sans-serif; color: #0f172a; padding: 20px;">
          <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px;">
            <h2 style="margin: 0; font-size: 18px; text-transform: uppercase;">SMK MUHAMMADIYAH DENPASAR</h2>
            <p style="margin: 2px 0; font-size: 12px; font-weight: bold;">BUKU LAPORAN KAS MASUK 19 POS & REKAP KUITANSI SPMB</p>
            <p style="margin: 0; font-size: 11px; color: #64748b;">Dicetak pada: 24 Oktober 2026 | Petugas: Siti Kurnia Ningsih, S.Kom (Bendahara)</p>
          </div>

          <div style="margin-bottom: 20px;">
            <h3 style="font-size: 14px; margin-bottom: 8px;">1. Rekapitulasi Realisasi 19 Pos Pembiayaan:</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
              <thead>
                <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; text-align: left;">
                  <th style="padding: 6px; text-align: center;">No</th>
                  <th style="padding: 6px;">Pos Pembiayaan</th>
                  <th style="padding: 6px; text-align: right;">Tercatat</th>
                  <th style="padding: 6px; text-align: right;">Penerimaan Sah</th>
                  <th style="padding: 6px; text-align: right;">Porsi</th>
                </tr>
              </thead>
              <tbody>${tablePosRows}</tbody>
              <tfoot>
                <tr style="background: #f1f5f9; font-weight: bold; border-top: 2px solid #000;">
                  <td colspan="3" style="padding: 8px; text-align: right;">TOTAL KAS MASUK SAH:</td>
                  <td style="padding: 8px; text-align: right; color: #047857; font-size: 13px;">${formatRupiah(totalSah)}</td>
                  <td style="padding: 8px; text-align: right;">100%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style="margin-bottom: 20px;">
            <h3 style="font-size: 14px; margin-bottom: 8px;">2. Daftar Kuitansi Pembayaran Siswa Tervalidasi:</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
              <thead>
                <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; text-align: left;">
                  <th style="padding: 6px;">No. Kuitansi</th>
                  <th style="padding: 6px;">Tanggal</th>
                  <th style="padding: 6px;">Nama Siswa & Prodi</th>
                  <th style="padding: 6px; text-align: right;">Nominal Bayar</th>
                  <th style="padding: 6px; text-align: right;">Sisa Tunggakan</th>
                </tr>
              </thead>
              <tbody>${tableKuitansiRows}</tbody>
            </table>
          </div>

          <div style="margin-top: 30px; display: flex; justify-content: space-between; font-size: 12px; text-align: center;">
            <div style="width: 200px;">
              <p>Mengetahui,</p>
              <p>Kepala SMK Muhammadiyah Denpasar</p>
              <div style="height: 50px;"></div>
              <p style="font-weight: bold; text-decoration: underline;">( DM. Edy Suprayitno, S.Pd.,Gr )</p>
              <p style="font-size: 10px; color: #64748b;">NBM. 1.197.982</p>
            </div>
            <div style="width: 200px;">
              <p>Denpasar, 24 Oktober 2026</p>
              <p>Kasir / Bendahara Sekolah</p>
              <div style="height: 50px;"></div>
              <p style="font-weight: bold; text-decoration: underline;">( Ronny Irvano, S.Kom )</p>
              <p style="font-size: 10px; color: #64748b;">NBM. 1.624.125</p>
            </div>
          </div>
        </div>
      `;

      window.print();
    }

    // ==========================================
    // MODUL BACKUP & RESTORE HARIAN (SOP OPERATOR)
    // ==========================================
    let pendingRestorePayload = null;

    function getIndonesianDateStr(d = new Date()) {
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }

    function renderWeeklyBackupReminder() {
      const box = document.getElementById('manWeeklyBackupReminder');
      const txt = document.getElementById('manWeeklyBackupText');
      if (!box) return;
      try {
        const dismissed = sessionStorage.getItem('smkm_weekly_backup_dismissed');
        if (dismissed === '1') { box.classList.add('hidden'); return; }
      } catch (e) {}

      const st = typeof getBackupStatus === 'function' ? getBackupStatus('spmb') : { date: null };
      let daysSince = 999;
      if (st && st.date) {
        const lastMs = new Date(st.date + 'T00:00:00').getTime();
        const nowMs = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00').getTime();
        daysSince = Math.floor((nowMs - lastMs) / 86400000);
      }
      if (daysSince >= 7) {
        if (txt) {
          txt.textContent = st && st.date
            ? `Pengingat Backup Mingguan: Terakhir backup ${daysSince} hari lalu (${st.date}). Unduh cadangan JSON agar data SPMB aman.`
            : 'Pengingat Backup Mingguan: Anda belum pernah mengunduh cadangan JSON data SPMB. Disarankan backup rutin setiap minggu.';
        }
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }

    function dismissWeeklyBackupReminder() {
      try { sessionStorage.setItem('smkm_weekly_backup_dismissed', '1'); } catch (e) {}
      const box = document.getElementById('manWeeklyBackupReminder');
      if (box) box.classList.add('hidden');
    }

    function getBackupStatus(type) {
      const todayStr = new Date().toISOString().slice(0, 10);
      const key = type === 'bendahara' ? 'smkm_last_backup_bendahara' : 'smkm_last_backup_spmb';
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return { isToday: false, date: null, time: null };
        const parsed = JSON.parse(raw);
        const isToday = parsed.date === todayStr;
        return { ...parsed, isToday };
      } catch (e) {
        return { isToday: false, date: null, time: null };
      }
    }

    function triggerJsonDownload(dataObj, filename) {
      const jsonStr = JSON.stringify(dataObj, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function appendBackupHistory(type, filename, summary) {
      try {
        let hist = JSON.parse(localStorage.getItem('smkm_backup_history') || '[]');
        const now = new Date();
        hist.unshift({
          id: 'BK-' + now.getTime(),
          type: type,
          date: now.toISOString().slice(0, 10),
          time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          filename: filename,
          summary: summary,
          operator: type === 'bendahara' ? 'Operator Bendahara' : (type === 'spmb' ? 'Operator SPMB' : (type === 'restore' ? 'Pemulihan (Restore)' : 'Sistem Lengkap'))
        });
        if (hist.length > 20) hist = hist.slice(0, 20);
        localStorage.setItem('smkm_backup_history', JSON.stringify(hist));
      } catch (e) {
        console.warn("Gagal menyimpan log riwayat backup:", e);
      }
    }

    function executeDailyBackup(type) {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
      const timeDisplay = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      let backupPayload = {};
      let filename = "";
      let summaryText = "";

      if (type === 'bendahara') {
        filename = `BACKUP_HARIAN_BENDAHARA_${dateStr}_${timeStr}.json`;
        const totalKas = (kuitansiList || []).reduce((acc, k) => acc + (Number(k.bayar) || 0), 0);
        summaryText = `${kuitansiList.length} Lembar Kuitansi (Total Kas: ${formatRupiah(totalKas)})`;

        backupPayload = {
          app: "SMK_MUHAMMADIYAH_DENPASAR_SIM",
          version: "2.5",
          backupType: "BENDAHARA_HARIAN",
          backupDate: dateStr,
          backupTime: timeDisplay,
          timestamp: now.getTime(),
          operator: "Operator Bendahara / Kasir SPMB",
          summary: {
            totalKuitansi: kuitansiList.length,
            totalKas: totalKas,
            pos19Count: (pos19Master || []).length
          },
          kuitansiList: kuitansiList,
          pos19Master: pos19Master,
          masterProdi: masterProdi,
          masterDiskon: masterDiskon,
          kuitansiConfig: kuitansiConfig,
          spmbStudents: spmbStudents
        };

        const record = {
          date: dateStr,
          time: timeDisplay,
          timestamp: now.getTime(),
          operator: "Operator Bendahara",
          filename: filename,
          kuitansiCount: kuitansiList.length,
          totalKas: totalKas
        };
        localStorage.setItem('smkm_last_backup_bendahara', JSON.stringify(record));
        appendBackupHistory('bendahara', filename, summaryText);

      } else if (type === 'spmb') {
        filename = `BACKUP_HARIAN_SPMB_${dateStr}_${timeStr}.json`;
        const activeCount = (spmbStudents || []).filter(s => s.statusSiswa !== 'mundur').length;
        summaryText = `${spmbStudents.length} Calon Siswa (${activeCount} Aktif)`;

        backupPayload = {
          app: "SMK_MUHAMMADIYAH_DENPASAR_SIM",
          version: "2.5",
          backupType: "SPMB_PENDAFTARAN_HARIAN",
          backupDate: dateStr,
          backupTime: timeDisplay,
          timestamp: now.getTime(),
          operator: "Operator Pendaftaran (SPMB)",
          summary: {
            totalSiswa: spmbStudents.length,
            siswaAktif: activeCount,
            siswaMundur: spmbStudents.length - activeCount
          },
          spmbStudents: spmbStudents,
          masterProdi: masterProdi,
          masterDiskon: masterDiskon
        };

        const record = {
          date: dateStr,
          time: timeDisplay,
          timestamp: now.getTime(),
          operator: "Operator SPMB",
          filename: filename,
          studentCount: spmbStudents.length
        };
        localStorage.setItem('smkm_last_backup_spmb', JSON.stringify(record));
        appendBackupHistory('spmb', filename, summaryText);

      } else if (type === 'full') {
        filename = `BACKUP_FULL_SMKM_DENPASAR_${dateStr}_${timeStr}.json`;
        const totalKas = (kuitansiList || []).reduce((acc, k) => acc + (Number(k.bayar) || 0), 0);
        summaryText = `Semua Modul Terpadu (${spmbStudents.length} Siswa, ${kuitansiList.length} Kuitansi)`;

        backupPayload = {
          app: "SMK_MUHAMMADIYAH_DENPASAR_SIM",
          version: "2.5",
          backupType: "FULL_SYSTEM_BACKUP",
          backupDate: dateStr,
          backupTime: timeDisplay,
          timestamp: now.getTime(),
          operator: "Administrator / All Operators",
          summary: {
            totalSiswa: spmbStudents.length,
            totalKuitansi: kuitansiList.length,
            totalKas: totalKas
          },
          spmbStudents: spmbStudents,
          masterProdi: masterProdi,
          masterDiskon: masterDiskon,
          kuitansiList: kuitansiList,
          pos19Master: pos19Master,
          kuitansiConfig: kuitansiConfig,
          masterSeragamData: typeof masterSeragamData !== 'undefined' ? masterSeragamData : null,
          masterPerlengkapanItems: typeof masterPerlengkapanItems !== 'undefined' ? masterPerlengkapanItems : null,
          seragamDatabase: typeof seragamDatabase !== 'undefined' ? seragamDatabase : null,
          requestOrderList: typeof requestOrderList !== 'undefined' ? requestOrderList : null,
          spmbPengeluaranList: typeof spmbPengeluaranList !== 'undefined' ? spmbPengeluaranList : null,
          spmbPemasukanLainList: typeof spmbPemasukanLainList !== 'undefined' ? spmbPemasukanLainList : null,
          prodiQuota: typeof prodiQuota !== 'undefined' ? prodiQuota : null,
          asecEventList: typeof asecEventList !== 'undefined' ? asecEventList : null,
          asecConfig: typeof asecConfig !== 'undefined' ? asecConfig : null
        };

        const recBen = {
          date: dateStr,
          time: timeDisplay,
          timestamp: now.getTime(),
          operator: "Operator Bendahara (Full)",
          filename: filename,
          kuitansiCount: kuitansiList.length,
          totalKas: totalKas
        };
        const recSpmb = {
          date: dateStr,
          time: timeDisplay,
          timestamp: now.getTime(),
          operator: "Operator SPMB (Full)",
          filename: filename,
          studentCount: spmbStudents.length
        };
        localStorage.setItem('smkm_last_backup_bendahara', JSON.stringify(recBen));
        localStorage.setItem('smkm_last_backup_spmb', JSON.stringify(recSpmb));
        appendBackupHistory('full', filename, summaryText);
      }

      triggerJsonDownload(backupPayload, filename);
      updateBackupStatusUI();
      renderBackupHistoryTable();

      alert(`BACKUP HARIAN BERHASIL!\n\nFile: ${filename}\nRingkasan: ${summaryText}\nWaktu: ${timeDisplay} WITA\n\nFile cadangan telah diunduh ke folder Download komputer Anda. Simpan file ini di tempat aman sesuai SOP harian.`);
    }

    function copyBackupToClipboard(type) {
      let payload = {};
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeDisplay = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      if (type === 'bendahara') {
        payload = {
          app: "SMK_MUHAMMADIYAH_DENPASAR_SIM",
          backupType: "BENDAHARA_HARIAN",
          date: dateStr,
          kuitansiList,
          pos19Master,
          masterProdi,
          masterDiskon,
          kuitansiConfig,
          spmbStudents
        };
      } else if (type === 'spmb') {
        payload = {
          app: "SMK_MUHAMMADIYAH_DENPASAR_SIM",
          backupType: "SPMB_PENDAFTARAN_HARIAN",
          date: dateStr,
          spmbStudents,
          masterProdi,
          masterDiskon
        };
      } else {
        payload = {
          app: "SMK_MUHAMMADIYAH_DENPASAR_SIM",
          backupType: "FULL_SYSTEM_BACKUP",
          date: dateStr,
          spmbStudents,
          masterProdi,
          masterDiskon,
          kuitansiList,
          pos19Master,
          kuitansiConfig
        };
      }

      navigator.clipboard.writeText(JSON.stringify(payload, null, 2)).then(() => {
        alert("Teks data cadangan (JSON) berhasil disalin ke Clipboard!");
      }).catch(() => {
        alert("Gagal menyalin ke clipboard. Gunakan tombol 'Unduh File' di atas.");
      });
    }

    function downloadBackupCsv(type) {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);

      if (type === 'bendahara') {
        const activePos = Array.isArray(pos19Master) && pos19Master.length > 0 ? pos19Master : defaultPosKeysMapping;
        const posHeaderNames = activePos.map(p => `"${(p.name || p.key || '').replace(/"/g, '""')}"`).join(',');
        let csv = `No Kuitansi,Tanggal,Nama Siswa,Prodi,Penyetor,Metode,Total Bayar,${posHeaderNames},Catatan\n`;
        (kuitansiList || []).forEach(k => {
          const items = k.items || {};
          const posValues = activePos.map(p => {
            const val = items[p.name] !== undefined ? items[p.name] : (items[p.key] !== undefined ? items[p.key] : 0);
            return Number(val) || 0;
          }).join(',');
          csv += `"${k.noKuitansi || ''}",` +
                 `"${k.tgl || ''}",` +
                 `"${(k.nama || '').replace(/"/g, '""')}",` +
                 `"${k.prodi || ''}",` +
                 `"${(k.penyetor || '').replace(/"/g, '""')}",` +
                 `"${k.metode || ''}",` +
                 `${Number(k.bayar) || 0},` +
                 `${posValues},` +
                 `"${(k.catatan || '').replace(/"/g, '""')}"\n`;
        });
        const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `REKAP_KAS_KUITANSI_${dateStr}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else if (type === 'spmb') {
        let csv = 'No,Tanggal Daftar,Nama Siswa,Gender,Prodi,Gelombang,Telepon,Asal Sekolah,Status Siswa\n';
        (spmbStudents || []).forEach((s, idx) => {
          csv += `"${idx + 1}","${s.tglDaftar || ''}","${(s.nama || '').replace(/"/g, '""')}","${s.gender || ''}","${s.prodi || ''}","${s.gelombang || ''}","${s.telp || ''}","${(s.sekolah || '').replace(/"/g, '""')}","${s.statusSiswa || 'aktif'}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `REKAP_SISWA_SPMB_${dateStr}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    }

    function quickSwitchMetodeKuitansi(noKuitansi) {
      const k = kuitansiList.find(x => x.noKuitansi === noKuitansi);
      if (!k) return;
      const isCurrentlyTransfer = /transfer|bank/i.test(k.metode || '');
      const nextMetode = isCurrentlyTransfer
        ? 'Tunai (Kasir)'
        : 'Transfer Bank Muamalat (7510035364 a.n. SMK Muhammadiyah Penerimaan SPP)';
      const nextLabel = isCurrentlyTransfer ? 'Tunai (Cash Kasir)' : 'Transfer Bank Muamalat';
      if (!confirm(`Ubah metode pembayaran kuitansi ${k.noKuitansi} (${k.nama} — ${formatRupiah(k.bayar)}) menjadi:\n\n${nextLabel}?`)) return;
      k.metode = nextMetode;
      saveKuitansiList();
      if (typeof syncStudentPaymentsFromKuitansi === 'function') syncStudentPaymentsFromKuitansi();
      if (typeof recalculateNeracaFromKuitansi === 'function') recalculateNeracaFromKuitansi();
      if (typeof renderBendaharaTables === 'function') renderBendaharaTables();
      if (typeof renderSpmbTable === 'function') renderSpmbTable();
      if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
      if (typeof filterKuitansiTable === 'function') filterKuitansiTable();
    }

    function downloadLiveLaporanSpmbDocx() {
      const all = Array.isArray(spmbStudents) ? spmbStudents : [];
      const active = all.filter(s => String(s.statusSiswa || '').toLowerCase() !== 'mundur');
      const kList = Array.isArray(kuitansiList) ? kuitansiList : [];
      const expList = Array.isArray(spmbPengeluaranList) ? spmbPengeluaranList : [];
      const ta = (typeof globalTahunAjaran !== 'undefined' && globalTahunAjaran) ? globalTahunAjaran : '2026/2027';
      const tglCetak = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const isoDate = new Date().toISOString().slice(0, 10);

      let totalPotensi = 0, totalBayarSiswa = 0, totalPiutang = 0;
      let dkv = 0, kul = 0, htl = 0, muh = 0, nonMuh = 0, tmCount = 0, agCount = 0, asecCount = 0, lunasCount = 0;

      const studentRowsHtml = active.map((s, idx) => {
        const calc = typeof calculateStudentTagihan === 'function' ? calculateStudentTagihan(s) : { total: 0 };
        const tagihan = Number(calc.total) || 0;
        const bayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        const sisa = Math.max(0, tagihan - bayar);
        const status = (tagihan > 0 && sisa <= 1000) ? 'Lunas' : (bayar > 0 ? 'Angsuran' : 'Belum Bayar');

        totalPotensi += tagihan;
        totalBayarSiswa += bayar;
        totalPiutang += sisa;
        if (status === 'Lunas') lunasCount++;

        const p = String(s.prodi || '').toUpperCase();
        if (p.includes('DKV') || p.includes('DESAIN')) dkv++;
        else if (p.includes('KUL') || p.includes('BOGA')) kul++;
        else if (p.includes('HTL') || p.includes('HOTEL') || p.includes('PH')) htl++;

        const isM = typeof isStudentMuhammadiyah === 'function' ? isStudentMuhammadiyah(s) : Boolean(s.muh);
        if (isM) muh++; else nonMuh++;
        if (s.tm) tmCount++;
        if (s.ag) agCount++;
        if (s.asec || s.goldenTicketAsec) asecCount++;

        const tags = [];
        if (isM) tags.push('Alumni Muh.');
        if (s.tm) tags.push('Kurang Mampu');
        if (s.ag) tags.push('Anak Guru');
        if (s.asec || s.goldenTicketAsec) tags.push('ASEC');
        if (s.pindahan) tags.push('Pindahan');

        return `<tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td><strong>${s.nama || '-'}</strong></td>
          <td style="text-align:center;">${s.prodi || '-'}</td>
          <td>${s.sekolah || s.asalSekolah || '-'}</td>
          <td>${tags.length ? tags.join(', ') : 'Reguler'}</td>
          <td style="text-align:right;">${formatRupiah(tagihan)}</td>
          <td style="text-align:right;">${formatRupiah(bayar)}</td>
          <td style="text-align:right;">${formatRupiah(sisa)}</td>
          <td style="text-align:center;">${status}</td>
        </tr>`;
      }).join('') || '<tr><td colspan="9" style="text-align:center;">Belum ada siswa aktif terdaftar.</td></tr>';

      let kasTunai = 0, kasTransfer = 0, kasQris = 0, kasLain = 0;
      const posTotals = {};
      const kuitansiRowsHtml = kList.map((k, idx) => {
        const nom = Number(k.bayar) || 0;
        const m = String(k.metode || 'Tunai');
        if (/transfer|bank/i.test(m)) kasTransfer += nom;
        else if (/qris/i.test(m)) kasQris += nom;
        else if (/potongan|beasiswa|yayasan/i.test(m)) kasLain += nom;
        else kasTunai += nom;

        if (k.items && typeof k.items === 'object') {
          Object.entries(k.items).forEach(([pn, pv]) => {
            const v = Number(pv) || 0;
            if (v > 0) posTotals[pn] = (posTotals[pn] || 0) + v;
          });
        }
        return `<tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${k.noKuitansi || '-'}</td>
          <td style="text-align:center;">${k.tgl || '-'}</td>
          <td>${k.nama || '-'}</td>
          <td>${m}</td>
          <td style="text-align:right;">${formatRupiah(nom)}</td>
        </tr>`;
      }).join('') || '<tr><td colspan="6" style="text-align:center;">Belum ada kuitansi kas masuk.</td></tr>';

      const totalKasKuitansi = kasTunai + kasTransfer + kasQris + kasLain;
      const totalKasEfektif = Math.max(totalKasKuitansi, totalBayarSiswa);
      const totalPengeluaran = expList.reduce((acc, x) => acc + (Number(x.nominal) || 0), 0);
      const saldoKasBersih = totalKasEfektif - totalPengeluaran;

      const posRowsHtml = Object.entries(posTotals)
        .sort((a, b) => b[1] - a[1])
        .map(([pn, pv], idx) => `<tr><td style="text-align:center;">${idx + 1}</td><td>${pn}</td><td style="text-align:right;">${formatRupiah(pv)}</td></tr>`)
        .join('') || '<tr><td colspan="3" style="text-align:center;">Belum ada alokasi 19 pos.</td></tr>';

      const bendaharaName = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.bendahara) ? kuitansiConfig.bendahara : 'Bendahara SPMB';

      const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>Laporan Resmi SPMB &amp; Keuangan TA ${ta}</title>
<style>
  @page { size: A4; margin: 1.8cm; }
  body { font-family: Calibri, Arial, sans-serif; font-size: 10.5pt; color: #0f172a; line-height: 1.4; }
  h1, h2, h3 { margin: 0; color: #0f172a; }
  .kop { text-align: center; border-bottom: 3px double #0f172a; padding-bottom: 10px; margin-bottom: 16px; }
  .section-title { background: #1e293b; color: #ffffff; padding: 6px 10px; font-weight: bold; font-size: 11pt; margin-top: 16px; margin-bottom: 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 9.5pt; }
  th, td { border: 1px solid #94a3b8; padding: 5px 7px; }
  th { background: #f1f5f9; font-weight: bold; text-align: left; }
  .summary-grid td { width: 25%; vertical-align: top; background: #f8fafc; }
  .num { font-size: 12pt; font-weight: bold; color: #0f172a; }
  .muted { font-size: 8.5pt; color: #475569; }
</style>
</head>
<body>
  <div class="kop">
    <div style="font-size:11pt;font-weight:bold;">MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL</div>
    <div style="font-size:14pt;font-weight:bold;">SMK MUHAMMADIYAH DENPASAR</div>
    <div style="font-size:9pt;">NPSN: 69987343 &bull; Jl. Batanta No. 80, Denpasar, Bali</div>
    <div style="font-size:12pt;font-weight:bold;margin-top:8px;">LAPORAN RESMI SPMB &amp; KEUANGAN (DATA LIVE)</div>
    <div style="font-size:9.5pt;">Tahun Ajaran ${ta} &bull; Dicetak: ${tglCetak}</div>
  </div>

  <div class="section-title">1. RINGKASAN PENDAFTARAN SISWA BARU</div>
  <table class="summary-grid">
    <tr>
      <td><div class="muted">Total Pendaftar Aktif</div><div class="num">${active.length} Siswa</div><div class="muted">Lunas: ${lunasCount} siswa</div></td>
      <td><div class="muted">Per Jurusan (Prodi)</div><div class="num">DKV: ${dkv} | KUL: ${kul} | HTL: ${htl}</div><div class="muted">Kuota: ${prodiQuota.DKV}/${prodiQuota.KUL}/${prodiQuota.HTL}</div></td>
      <td><div class="muted">Proporsi Muhammadiyah</div><div class="num">${muh} Siswa (${active.length ? Math.round((muh/active.length)*100) : 0}%)</div><div class="muted">Non-Muhammadiyah: ${nonMuh} siswa</div></td>
      <td><div class="muted">Jalur Afirmasi / Khusus</div><div class="num">TM: ${tmCount} | AG: ${agCount} | ASEC: ${asecCount}</div><div class="muted">Tidak Mampu / Anak Guru / ASEC</div></td>
    </tr>
  </table>

  <div class="section-title">2. RINGKASAN KEUANGAN &amp; ARUS KAS SPMB</div>
  <table>
    <tr><th style="width:55%;">Komponen Keuangan</th><th style="text-align:right;">Nominal (Rp)</th></tr>
    <tr><td>Total Potensi Tagihan Seluruh Siswa Aktif</td><td style="text-align:right;font-weight:bold;">${formatRupiah(totalPotensi)}</td></tr>
    <tr><td>Total Pemasukan Kas Masuk — <strong>Tunai (Cash Kasir)</strong></td><td style="text-align:right;">${formatRupiah(kasTunai)}</td></tr>
    <tr><td>Total Pemasukan Kas Masuk — <strong>Transfer Bank</strong></td><td style="text-align:right;">${formatRupiah(kasTransfer)}</td></tr>
    <tr><td>Total Pemasukan Kas Masuk — <strong>QRIS / Lainnya</strong></td><td style="text-align:right;">${formatRupiah(kasQris + kasLain)}</td></tr>
    <tr style="background:#ecfdf5;"><td><strong>TOTAL PEMASUKAN KAS SAH TERVALIDASI</strong></td><td style="text-align:right;font-weight:bold;color:#047857;">${formatRupiah(totalKasEfektif)}</td></tr>
    <tr><td>Total Sisa Piutang Belum Terbayar</td><td style="text-align:right;font-weight:bold;color:#b91c1c;">${formatRupiah(totalPiutang)}</td></tr>
    <tr><td>Total Pengeluaran Operasional SPMB (${expList.length} transaksi)</td><td style="text-align:right;">${formatRupiah(totalPengeluaran)}</td></tr>
    <tr style="background:#eff6ff;"><td><strong>SALDO KAS BERSIH SPMB SAAT INI</strong></td><td style="text-align:right;font-weight:bold;color:#1d4ed8;">${formatRupiah(saldoKasBersih)}</td></tr>
  </table>

  <div class="section-title">3. REKAPITULASI KAS MASUK PER POS PEMBIAYAAN (19 POS)</div>
  <table>
    <tr><th style="width:36px;text-align:center;">No</th><th>Nama Pos Pembiayaan</th><th style="text-align:right;width:150px;">Total Masuk</th></tr>
    ${posRowsHtml}
  </table>

  <div class="section-title">4. DAFTAR CALON SISWA BARU AKTIF (${active.length} SISWA)</div>
  <table>
    <tr>
      <th style="width:28px;text-align:center;">No</th>
      <th>Nama Siswa</th>
      <th style="text-align:center;width:48px;">Prodi</th>
      <th>Asal Sekolah</th>
      <th>Kriteria</th>
      <th style="text-align:right;">Tagihan</th>
      <th style="text-align:right;">Terbayar</th>
      <th style="text-align:right;">Sisa</th>
      <th style="text-align:center;">Status</th>
    </tr>
    ${studentRowsHtml}
  </table>

  <div class="section-title">5. RIWAYAT KUITANSI KAS MASUK SAH (${kList.length} KUITANSI)</div>
  <table>
    <tr>
      <th style="width:28px;text-align:center;">No</th>
      <th>No. Kuitansi</th>
      <th style="text-align:center;">Tanggal</th>
      <th>Nama Siswa</th>
      <th>Metode Pembayaran</th>
      <th style="text-align:right;">Nominal</th>
    </tr>
    ${kuitansiRowsHtml}
  </table>

  <table style="border:none;margin-top:24px;">
    <tr>
      <td style="border:none;width:50%;text-align:center;">Mengetahui,<br>Kepala SMK Muhammadiyah Denpasar<br><br><br><br><strong>Edy Suprayitno, S.Pd</strong></td>
      <td style="border:none;width:50%;text-align:center;">Denpasar, ${tglCetak}<br>Bendahara / Operator SPMB<br><br><br><br><strong>${bendaharaName}</strong></td>
    </tr>
  </table>
</body>
</html>`;

      const blob = new Blob(['\ufeff' + htmlDoc], { type: 'application/msword;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Laporan_Live_SPMB_Keuangan_SKeMSA_${isoDate}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // =========================================================================
    // LAPORAN KHUSUS PENERIMAAN TUNAI VS TRANSFER BANK (AUDIT & REKONSILIASI)
    // =========================================================================
    function parseReceiptDateToIso(tglStr) {
      const s = String(tglStr || '').trim();
      if (!s) return '';
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
      const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
      if (m) {
        const dd = String(m[1]).padStart(2, '0');
        const mm = String(m[2]).padStart(2, '0');
        const yy = m[3].length === 2 ? ('20' + m[3]) : m[3];
        return `${yy}-${mm}-${dd}`;
      }
      return '';
    }

    function collectTunaiTransferData(dateFrom, dateTo, includePemasukanLain) {
      let srcK = (typeof kuitansiList !== 'undefined' && Array.isArray(kuitansiList)) ? kuitansiList : [];
      if (srcK.length === 0) {
        try {
          const raw = localStorage.getItem('smkm_kuitansi_list');
          if (raw) {
            const p = JSON.parse(raw);
            if (Array.isArray(p)) srcK = p;
          }
        } catch (_) {}
      }

      const transferRows = [];
      const tunaiRows = [];
      const lainnyaRows = [];

      const inRange = (iso) => {
        if (!dateFrom && !dateTo) return true;
        if (!iso) return true;
        if (dateFrom && iso < dateFrom) return false;
        if (dateTo && iso > dateTo) return false;
        return true;
      };

      srcK.forEach(k => {
        const iso = parseReceiptDateToIso(k.tgl);
        if (!inRange(iso)) return;
        const nom = Number(k.bayar !== undefined ? k.bayar : (k.total || k.nominal || 0)) || 0;
        const mStr = String(k.metode || k.metodeBayar || 'Tunai (Kasir)');
        const posSummary = (k.items && typeof k.items === 'object')
          ? Object.entries(k.items).filter(([, v]) => Number(v) > 0).map(([pn, v]) => `${pn} (${formatRupiah(v)})`).join(', ')
          : (k.catatan || 'Pembayaran SPMB');
        const row = {
          noRef: k.noKuitansi || '-',
          tgl: k.tgl || '-',
          iso,
          nama: k.nama || '-',
          prodi: k.prodi || '-',
          sumber: 'Kuitansi Siswa',
          rincian: posSummary || '-',
          penyetor: k.penyetor || '-',
          kasir: k.kasir || (typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.bendahara : 'Bendahara'),
          metode: mStr,
          nominal: nom
        };
        if (/transfer|bank|muamalat|rekening/i.test(mStr)) transferRows.push(row);
        else if (/qris|potongan|beasiswa|yayasan/i.test(mStr)) lainnyaRows.push(row);
        else tunaiRows.push(row);
      });

      if (includePemasukanLain && typeof spmbPemasukanLainList !== 'undefined' && Array.isArray(spmbPemasukanLainList)) {
        spmbPemasukanLainList.forEach((it, idx) => {
          const iso = parseReceiptDateToIso(it.tgl);
          if (!inRange(iso)) return;
          const nom = Number(it.nominal) || 0;
          const mStr = String(it.verif || 'Kas Tunai');
          const row = {
            noRef: `PM-${String(idx + 1).padStart(3, '0')}`,
            tgl: it.tgl || '-',
            iso,
            nama: it.desc || it.kat || 'Pemasukan Lain',
            prodi: 'NON-SISWA',
            sumber: it.kat || 'Pemasukan Lain',
            rincian: it.desc || '-',
            penyetor: '-',
            kasir: 'Bendahara',
            metode: mStr,
            nominal: nom
          };
          if (/transfer|bank|muamalat|rekening/i.test(mStr)) transferRows.push(row);
          else if (/qris/i.test(mStr)) lainnyaRows.push(row);
          else tunaiRows.push(row);
        });
      }

      const sumArr = arr => arr.reduce((a, r) => a + (Number(r.nominal) || 0), 0);
      const totalTransfer = sumArr(transferRows);
      const totalTunai = sumArr(tunaiRows);
      const totalLainnya = sumArr(lainnyaRows);
      return {
        transferRows,
        tunaiRows,
        lainnyaRows,
        totalTransfer,
        totalTunai,
        totalLainnya,
        grandTotal: totalTransfer + totalTunai + totalLainnya,
        totalCount: transferRows.length + tunaiRows.length + lainnyaRows.length
      };
    }

    function openModalLaporanTunaiTransfer() {
      let ov = document.getElementById('modalLaporanTunaiTransfer');
      if (ov) ov.remove();
      ov = document.createElement('div');
      ov.id = 'modalLaporanTunaiTransfer';
      ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;padding:16px;';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = `
        <div style="background:#fff;border-radius:24px;width:100%;max-width:1020px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.45);border:1px solid #cbd5e1;">
          <div style="padding:16px 22px;background:linear-gradient(90deg,#0f172a,#1e3a8a,#065f46);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">🏦 Laporan Khusus Penerimaan Tunai &amp; Transfer Bank</h3>
              <p style="margin:2px 0 0 0;font-size:11px;color:#cbd5e1;">Pemisahan otomatis untuk rekonsiliasi mutasi Bank Muamalat &amp; cek fisik laci kasir.</p>
            </div>
            <button type="button" onclick="document.getElementById('modalLaporanTunaiTransfer').remove()" style="padding:6px 11px;border-radius:10px;background:rgba(255,255,255,0.16);color:#fff;border:none;font-size:14px;font-weight:900;cursor:pointer;">✕</button>
          </div>
          <div style="padding:12px 22px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;font-size:12px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <label style="font-weight:700;color:#334155;">Periode:</label>
              <input type="date" id="lapTtFrom" onchange="renderLaporanTunaiTransferBody()" style="padding:5px 8px;border:1px solid #cbd5e1;border-radius:10px;font-size:11px;background:#fff;">
              <span style="color:#64748b;">s/d</span>
              <input type="date" id="lapTtTo" onchange="renderLaporanTunaiTransferBody()" style="padding:5px 8px;border:1px solid #cbd5e1;border-radius:10px;font-size:11px;background:#fff;">
              <button type="button" onclick="document.getElementById('lapTtFrom').value='';document.getElementById('lapTtTo').value='';renderLaporanTunaiTransferBody();" style="padding:5px 10px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:700;color:#334155;cursor:pointer;">Semua</button>
              <label style="display:inline-flex;align-items:center;gap:5px;margin-left:6px;font-size:11px;font-weight:700;color:#334155;cursor:pointer;">
                <input type="checkbox" id="lapTtIncLain" checked onchange="renderLaporanTunaiTransferBody()"> Sertakan Pemasukan Lain
              </label>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" onclick="exportLaporanTunaiTransferExcel()" style="padding:7px 12px;border-radius:10px;background:#059669;color:#fff;border:none;font-size:11px;font-weight:800;cursor:pointer;">📊 Ekspor Excel</button>
              <button type="button" onclick="printLaporanTunaiTransfer()" style="padding:7px 14px;border-radius:10px;background:#1e293b;color:#fff;border:none;font-size:11px;font-weight:800;cursor:pointer;">🖨️ Cetak / PDF</button>
            </div>
          </div>
          <div id="lapTunaiTransferBody" style="padding:18px 22px;overflow-y:auto;flex:1;font-size:12px;" class="space-y-5"></div>
        </div>
      `;
      document.body.appendChild(ov);
      renderLaporanTunaiTransferBody();
    }

    function renderLaporanTunaiTransferBody() {
      const box = document.getElementById('lapTunaiTransferBody');
      if (!box) return;
      const from = document.getElementById('lapTtFrom')?.value || '';
      const to = document.getElementById('lapTtTo')?.value || '';
      const incLain = document.getElementById('lapTtIncLain')?.checked ?? true;
      const d = collectTunaiTransferData(from, to, incLain);

      const buildTable = (rows, emptyMsg, accentBg, accentText, subtotalLbl, subtotalVal) => `
        <div class="rounded-2xl border border-slate-200 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border-collapse">
              <thead>
                <tr class="${accentBg} ${accentText} border-b border-slate-200 text-[10px] uppercase">
                  <th class="py-2 px-2.5 text-center w-9">No</th>
                  <th class="py-2 px-2.5">No. Kuitansi</th>
                  <th class="py-2 px-2.5">Tanggal</th>
                  <th class="py-2 px-2.5">Nama Siswa / Sumber</th>
                  <th class="py-2 px-2.5">Rincian Pos</th>
                  <th class="py-2 px-2.5">Kasir</th>
                  <th class="py-2 px-2.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${rows.length ? rows.map((r, i) => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-2 px-2.5 text-center text-slate-400 font-mono">${i + 1}</td>
                    <td class="py-2 px-2.5 font-mono font-bold text-indigo-700">${r.noRef}</td>
                    <td class="py-2 px-2.5 font-mono text-slate-600">${r.tgl}</td>
                    <td class="py-2 px-2.5">
                      <div class="font-bold text-slate-900">${r.nama}</div>
                      <div class="text-[10px] text-slate-400">${r.prodi} • ${r.metode}</div>
                    </td>
                    <td class="py-2 px-2.5 text-[11px] text-slate-600 max-w-[240px]">${r.rincian}</td>
                    <td class="py-2 px-2.5 text-[11px] text-slate-600">${r.kasir}</td>
                    <td class="py-2 px-2.5 text-right font-mono-num font-extrabold text-slate-900">${formatRupiah(r.nominal)}</td>
                  </tr>
                `).join('') : `<tr><td colspan="7" class="py-6 text-center text-slate-400 italic">${emptyMsg}</td></tr>`}
              </tbody>
              <tfoot>
                <tr class="${accentBg} border-t-2 border-slate-200 font-black ${accentText}">
                  <td colspan="6" class="py-2.5 px-3 text-right uppercase text-[11px]">${subtotalLbl} (${rows.length} transaksi)</td>
                  <td class="py-2.5 px-2.5 text-right font-mono-num text-sm">${formatRupiah(subtotalVal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      `;

      box.innerHTML = `
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
            <div class="text-[10px] font-extrabold uppercase text-sky-800">🏦 Transfer Bank</div>
            <div class="text-xl font-black font-mono-num text-sky-900 mt-0.5">${formatRupiah(d.totalTransfer)}</div>
            <div class="text-[10.5px] text-sky-700">${d.transferRows.length} transaksi (Rek. Muamalat)</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div class="text-[10px] font-extrabold uppercase text-emerald-800">💵 Tunai (Laci Kasir)</div>
            <div class="text-xl font-black font-mono-num text-emerald-900 mt-0.5">${formatRupiah(d.totalTunai)}</div>
            <div class="text-[10.5px] text-emerald-700">${d.tunaiRows.length} transaksi (Cash Fisik)</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="text-[10px] font-extrabold uppercase text-purple-800">📱 QRIS / Lainnya</div>
            <div class="text-xl font-black font-mono-num text-purple-900 mt-0.5">${formatRupiah(d.totalLainnya)}</div>
            <div class="text-[10.5px] text-purple-700">${d.lainnyaRows.length} transaksi</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-slate-900 text-white">
            <div class="text-[10px] font-extrabold uppercase text-slate-300">Grand Total Penerimaan</div>
            <div class="text-xl font-black font-mono-num text-white mt-0.5">${formatRupiah(d.grandTotal)}</div>
            <div class="text-[10.5px] text-slate-300">${d.totalCount} total transaksi</div>
          </div>
        </div>

        <div class="space-y-2">
          <h4 class="text-xs font-black uppercase text-sky-900 flex items-center gap-1.5">🏦 Bagian A — Penerimaan Transfer Bank (Rek. Muamalat 7510035364)</h4>
          ${buildTable(d.transferRows, 'Belum ada penerimaan via Transfer Bank pada periode ini.', 'bg-sky-50', 'text-sky-900', 'Total Penerimaan Transfer Bank', d.totalTransfer)}
        </div>

        <div class="space-y-2">
          <h4 class="text-xs font-black uppercase text-emerald-900 flex items-center gap-1.5">💵 Bagian B — Penerimaan Tunai / Cash Laci Kasir</h4>
          ${buildTable(d.tunaiRows, 'Belum ada penerimaan Tunai pada periode ini.', 'bg-emerald-50', 'text-emerald-900', 'Total Penerimaan Tunai', d.totalTunai)}
        </div>

        ${d.lainnyaRows.length > 0 ? `
          <div class="space-y-2">
            <h4 class="text-xs font-black uppercase text-purple-900 flex items-center gap-1.5">📱 Bagian C — Penerimaan QRIS / Beasiswa / Lainnya</h4>
            ${buildTable(d.lainnyaRows, 'Tidak ada transaksi.', 'bg-purple-50', 'text-purple-900', 'Total QRIS / Lainnya', d.totalLainnya)}
          </div>
        ` : ''}
      `;
    }

    function printLaporanTunaiTransfer() {
      const from = document.getElementById('lapTtFrom')?.value || '';
      const to = document.getElementById('lapTtTo')?.value || '';
      const incLain = document.getElementById('lapTtIncLain')?.checked ?? true;
      const d = collectTunaiTransferData(from, to, incLain);
      const periodeLbl = (from || to) ? `${from || 'Awal'} s/d ${to || 'Sekarang'}` : 'Seluruh Periode Aktif';
      const tglCetak = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const bendaharaName = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.bendahara) ? kuitansiConfig.bendahara : 'Bendahara SPMB';
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) { window.print(); return; }

      const mkRows = (rows, emptyTxt) => rows.length ? rows.map((r, i) => `
        <tr>
          <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${i + 1}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;font-family:monospace;font-weight:bold;">${r.noRef}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${r.tgl}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;"><strong>${r.nama}</strong> (${r.prodi})</td>
          <td style="border:1px solid #cbd5e1;padding:5px;font-size:10px;">${r.rincian}</td>
          <td style="border:1px solid #cbd5e1;padding:5px;text-align:right;font-weight:bold;">${formatRupiah(r.nominal)}</td>
        </tr>
      `).join('') : `<tr><td colspan="6" style="border:1px solid #cbd5e1;padding:8px;text-align:center;color:#64748b;">${emptyTxt}</td></tr>`;

      printableArea.innerHTML = `
        <div style="font-family:Arial,sans-serif;color:#0f172a;padding:12px;">
          <div style="text-align:center;border-bottom:3px double #0f172a;padding-bottom:8px;margin-bottom:14px;">
            <div style="font-size:12px;font-weight:bold;">SMK MUHAMMADIYAH DENPASAR</div>
            <div style="font-size:15px;font-weight:900;margin-top:2px;">LAPORAN PENERIMAAN KAS TUNAI &amp; TRANSFER BANK (SPMB)</div>
            <div style="font-size:11px;color:#475569;">Periode: ${periodeLbl} &bull; Dicetak: ${tglCetak}</div>
          </div>

          <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:11px;">
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #94a3b8;padding:6px;text-align:left;">Transfer Bank (${d.transferRows.length} trx)</th>
              <th style="border:1px solid #94a3b8;padding:6px;text-align:left;">Tunai Kasir (${d.tunaiRows.length} trx)</th>
              <th style="border:1px solid #94a3b8;padding:6px;text-align:left;">QRIS / Lainnya (${d.lainnyaRows.length} trx)</th>
              <th style="border:1px solid #94a3b8;padding:6px;text-align:left;">GRAND TOTAL (${d.totalCount} trx)</th>
            </tr>
            <tr>
              <td style="border:1px solid #94a3b8;padding:7px;font-size:13px;font-weight:900;color:#0369a1;">${formatRupiah(d.totalTransfer)}</td>
              <td style="border:1px solid #94a3b8;padding:7px;font-size:13px;font-weight:900;color:#047857;">${formatRupiah(d.totalTunai)}</td>
              <td style="border:1px solid #94a3b8;padding:7px;font-size:13px;font-weight:900;color:#6d28d9;">${formatRupiah(d.totalLainnya)}</td>
              <td style="border:1px solid #94a3b8;padding:7px;font-size:13px;font-weight:900;">${formatRupiah(d.grandTotal)}</td>
            </tr>
          </table>

          <h4 style="margin:12px 0 6px 0;font-size:12px;text-transform:uppercase;">A. Penerimaan Transfer Bank (Rek. Bank Muamalat 7510035364)</h4>
          <table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:14px;">
            <thead><tr style="background:#e0f2fe;"><th style="border:1px solid #94a3b8;padding:5px;width:28px;">No</th><th style="border:1px solid #94a3b8;padding:5px;">No. Kuitansi</th><th style="border:1px solid #94a3b8;padding:5px;">Tanggal</th><th style="border:1px solid #94a3b8;padding:5px;">Nama Siswa / Sumber</th><th style="border:1px solid #94a3b8;padding:5px;">Rincian Pos</th><th style="border:1px solid #94a3b8;padding:5px;text-align:right;">Nominal</th></tr></thead>
            <tbody>${mkRows(d.transferRows, 'Tidak ada penerimaan Transfer Bank.')}</tbody>
            <tfoot><tr style="background:#e0f2fe;font-weight:bold;"><td colspan="5" style="border:1px solid #94a3b8;padding:6px;text-align:right;">SUBTOTAL TRANSFER BANK</td><td style="border:1px solid #94a3b8;padding:6px;text-align:right;">${formatRupiah(d.totalTransfer)}</td></tr></tfoot>
          </table>

          <h4 style="margin:12px 0 6px 0;font-size:12px;text-transform:uppercase;">B. Penerimaan Tunai / Cash Laci Kasir</h4>
          <table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:14px;">
            <thead><tr style="background:#d1fae5;"><th style="border:1px solid #94a3b8;padding:5px;width:28px;">No</th><th style="border:1px solid #94a3b8;padding:5px;">No. Kuitansi</th><th style="border:1px solid #94a3b8;padding:5px;">Tanggal</th><th style="border:1px solid #94a3b8;padding:5px;">Nama Siswa / Sumber</th><th style="border:1px solid #94a3b8;padding:5px;">Rincian Pos</th><th style="border:1px solid #94a3b8;padding:5px;text-align:right;">Nominal</th></tr></thead>
            <tbody>${mkRows(d.tunaiRows, 'Tidak ada penerimaan Tunai.')}</tbody>
            <tfoot><tr style="background:#d1fae5;font-weight:bold;"><td colspan="5" style="border:1px solid #94a3b8;padding:6px;text-align:right;">SUBTOTAL TUNAI KASIR</td><td style="border:1px solid #94a3b8;padding:6px;text-align:right;">${formatRupiah(d.totalTunai)}</td></tr></tfoot>
          </table>

          <div style="display:flex;justify-content:space-between;margin-top:28px;text-align:center;font-size:11px;">
            <div style="width:45%;">Mengetahui,<br>Kepala SMK Muhammadiyah Denpasar<br><br><br><br><strong>Edy Suprayitno, S.Pd</strong></div>
            <div style="width:45%;">Denpasar, ${tglCetak}<br>Bendahara / Kasir SPMB<br><br><br><br><strong>${bendaharaName}</strong></div>
          </div>
        </div>
      `;
      const ov = document.getElementById('modalLaporanTunaiTransfer');
      if (ov) ov.style.display = 'none';
      window.print();
      if (ov) ov.style.display = 'flex';
    }

    function exportLaporanTunaiTransferExcel() {
      if (typeof XLSX === 'undefined') { alert('Library Excel belum termuat.'); return; }
      const from = document.getElementById('lapTtFrom')?.value || '';
      const to = document.getElementById('lapTtTo')?.value || '';
      const incLain = document.getElementById('lapTtIncLain')?.checked ?? true;
      const d = collectTunaiTransferData(from, to, incLain);
      const wb = XLSX.utils.book_new();

      const summaryRows = [
        { Kategori: 'Transfer Bank (Rek. Muamalat)', Jumlah_Transaksi: d.transferRows.length, Total_Nominal: d.totalTransfer },
        { Kategori: 'Tunai (Laci Kasir)', Jumlah_Transaksi: d.tunaiRows.length, Total_Nominal: d.totalTunai },
        { Kategori: 'QRIS / Lainnya', Jumlah_Transaksi: d.lainnyaRows.length, Total_Nominal: d.totalLainnya },
        { Kategori: 'GRAND TOTAL PENERIMAAN', Jumlah_Transaksi: d.totalCount, Total_Nominal: d.grandTotal }
      ];
      const mapRow = (r, i) => ({ No: i + 1, No_Kuitansi: r.noRef, Tanggal: r.tgl, Nama: r.nama, Prodi: r.prodi, Metode: r.metode, Rincian_Pos: r.rincian, Kasir: r.kasir, Nominal: r.nominal });

      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Ringkasan');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.transferRows.length ? d.transferRows.map(mapRow) : [{ Info: 'Belum ada transaksi Transfer Bank' }]), 'Transfer_Bank');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.tunaiRows.length ? d.tunaiRows.map(mapRow) : [{ Info: 'Belum ada transaksi Tunai' }]), 'Tunai_Kasir');
      XLSX.writeFile(wb, `LAPORAN_TUNAI_TRANSFER_SPMB_${new Date().toISOString().slice(0, 10)}.xlsx`);
    }

    function renderBannerBackupBendahara() {
      const el = document.getElementById('bannerBackupBendahara');
      if (!el) return;
      const status = getBackupStatus('bendahara');
      const dateStr = getIndonesianDateStr();

      if (!status.isToday) {
        el.className = "rounded-2xl border border-amber-300 bg-amber-50/90 px-3.5 py-2.5 transition-all shadow-2xs";
        el.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-300">
                <i data-lucide="shield-alert" class="w-4 h-4 text-amber-600"></i>
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider bg-amber-500 text-white">BELUM BACKUP HARI INI</span>
                  <span class="text-xs font-extrabold text-amber-950 truncate">Cadangkan data kas &amp; kuitansi sebelum tutup kerja</span>
                  <span class="text-[11px] font-medium text-amber-700 hidden md:inline">• ${dateStr}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" onclick="executeDailyBackup('bendahara')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 shadow-2xs transition">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Backup Sekarang
              </button>
              <button type="button" onclick="openModalBackupCenter('bendahara')" class="px-2.5 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition">
                <i data-lucide="settings" class="w-3.5 h-3.5"></i> Pulihkan
              </button>
            </div>
          </div>
        `;
      } else {
        el.className = "rounded-2xl border border-emerald-300 bg-emerald-50/90 px-3.5 py-2.5 transition-all shadow-2xs";
        el.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-300">
                <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider bg-emerald-600 text-white">BACKUP KAS AMAN</span>
                  <span class="text-xs font-extrabold text-emerald-950 truncate">Pukul ${status.time} WITA (${status.kuitansiCount || 0} kuitansi • ${formatRupiah(status.totalKas || 0)})</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" onclick="executeDailyBackup('bendahara')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition" title="Unduh backup terbaru jika ada transaksi baru">
                <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Backup Ulang
              </button>
              <button type="button" onclick="openModalBackupCenter('bendahara')" class="px-2.5 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition">
                <i data-lucide="folder-archive" class="w-3.5 h-3.5"></i> Pusat Cadangan
              </button>
            </div>
          </div>
        `;
      }
      safeCreateIcons();
    }

    function renderSpmbHeaderKpiStrip() {
      const strip = document.getElementById('spmbHeaderKpiStrip');
      if (!strip) return;
      const all = Array.isArray(spmbStudents) ? spmbStudents : [];
      const active = all.filter(s => String(s.statusSiswa || '').toLowerCase() !== 'mundur');
      let dkv = 0, kul = 0, htl = 0, muh = 0;
      active.forEach(s => {
        const p = String(s.prodi || '').toUpperCase();
        if (p.includes('DKV') || p.includes('DESAIN')) dkv++;
        else if (p.includes('KUL') || p.includes('BOGA')) kul++;
        else if (p.includes('HTL') || p.includes('HOTEL') || p.includes('PH')) htl++;
        if (typeof isStudentMuhammadiyah === 'function' ? isStudentMuhammadiyah(s) : Boolean(s.muh)) muh++;
      });
      strip.innerHTML = `
        <span class="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-extrabold">Total Aktif: ${active.length} Siswa</span>
        <span class="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold">DKV: ${dkv}</span>
        <span class="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-bold">Kuliner: ${kul}</span>
        <span class="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 font-bold">Perhotelan: ${htl}</span>
        <span class="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">Alumni Muh.: ${muh}</span>
        <span class="ml-auto px-2.5 py-1 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 font-bold">Gelombang 1 Aktif</span>
      `;
    }

    function copyShortDaftarLinkFromKasir(btnEl) {
      const origin = (window.location.origin && window.location.origin !== 'null' && !window.location.protocol.startsWith('file'))
        ? window.location.origin + window.location.pathname.replace(/\/excel-to-web-app\/.*$/i, '')
        : 'https://smkmuh-lang.github.io/skemsa-denpasar';
      const url = origin.replace(/\/+$/, '') + '/daftar/';
      const done = () => {
        if (btnEl) {
          const old = btnEl.innerHTML;
          btnEl.innerHTML = '<i data-lucide="check" class="w-4 h-4 text-emerald-600"></i> <span class="text-emerald-700">Link Tersalin!</span>';
          safeCreateIcons();
          setTimeout(() => { btnEl.innerHTML = old; safeCreateIcons(); }, 2200);
        } else {
          alert('Link pendaftaran tersalin:\n' + url);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(() => {
          prompt('Salin link pendaftaran online:', url);
        });
      } else {
        prompt('Salin link pendaftaran online:', url);
      }
    }

    function renderBannerBackupSpmb() {
      renderSpmbHeaderKpiStrip();
      const el = document.getElementById('bannerBackupSpmb');
      if (!el) return;
      const status = getBackupStatus('spmb');
      const dateStr = getIndonesianDateStr();

      if (!status.isToday) {
        el.className = "rounded-2xl border border-amber-300 bg-amber-50/90 px-3.5 py-2.5 transition-all shadow-2xs";
        el.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-300">
                <i data-lucide="shield-alert" class="w-4 h-4 text-amber-600"></i>
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider bg-amber-500 text-white">BELUM BACKUP HARI INI</span>
                  <span class="text-xs font-extrabold text-amber-950 truncate">Cadangkan data SPMB sebelum tutup kerja</span>
                  <span class="text-[11px] font-medium text-amber-700 hidden md:inline">• ${dateStr}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" onclick="executeDailyBackup('spmb')" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 shadow-2xs transition">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Backup Sekarang
              </button>
              <button type="button" onclick="openModalBackupCenter('spmb')" class="px-2.5 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition">
                <i data-lucide="settings" class="w-3.5 h-3.5"></i> Pulihkan
              </button>
            </div>
          </div>
        `;
      } else {
        el.className = "rounded-2xl border border-emerald-300 bg-emerald-50/90 px-3.5 py-2.5 transition-all shadow-2xs";
        el.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-300">
                <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider bg-emerald-600 text-white">BACKUP AMAN</span>
                  <span class="text-xs font-extrabold text-emerald-950 truncate">Tercadang Pukul ${status.time} WITA (${status.studentCount || 0} siswa)</span>
                  <span class="text-[11px] font-mono text-emerald-700 hidden lg:inline truncate">${status.filename}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" onclick="executeDailyBackup('spmb')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition" title="Unduh backup terbaru jika ada pendaftar baru">
                <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Backup Ulang
              </button>
              <button type="button" onclick="openModalBackupCenter('spmb')" class="px-2.5 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition">
                <i data-lucide="folder-archive" class="w-3.5 h-3.5"></i> Pusat Cadangan
              </button>
            </div>
          </div>
        `;
      }
      safeCreateIcons();
    }

    function updateBackupHeaderBadges() {
      const statusBendahara = getBackupStatus('bendahara');
      const badgeBen = document.getElementById('badgePendingBackupBendahara');
      const iconBen = document.getElementById('iconHeaderBackupBendahara');
      if (badgeBen && iconBen) {
        if (!statusBendahara.isToday) {
          badgeBen.className = "inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-500 text-white uppercase tracking-wider animate-pulse";
          badgeBen.textContent = "Wajib";
          iconBen.className = "w-4 h-4 text-amber-600";
        } else {
          badgeBen.className = "inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-600 text-white uppercase tracking-wider";
          badgeBen.textContent = "Aman";
          iconBen.className = "w-4 h-4 text-emerald-600";
        }
      }

      const statusSpmb = getBackupStatus('spmb');
      const badgeSpmb = document.getElementById('badgePendingBackupSpmb');
      const iconSpmb = document.getElementById('iconHeaderBackupSpmb');
      if (badgeSpmb && iconSpmb) {
        if (!statusSpmb.isToday) {
          badgeSpmb.className = "inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-500 text-white uppercase tracking-wider animate-pulse";
          badgeSpmb.textContent = "Wajib";
          iconSpmb.className = "w-4 h-4 text-amber-600";
        } else {
          badgeSpmb.className = "inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-600 text-white uppercase tracking-wider";
          badgeSpmb.textContent = "Aman";
          iconSpmb.className = "w-4 h-4 text-emerald-600";
        }
      }
    }

    function openModalBackupCenter(context = 'bendahara') {
      openModal('modalBackupCenter');
      const todayDateEl = document.getElementById('backupModalTodayDate');
      if (todayDateEl) todayDateEl.textContent = getIndonesianDateStr();

      let targetTab = 'tab-backup-bendahara';
      if (context === 'spmb') targetTab = 'tab-backup-spmb';
      else if (context === 'full') targetTab = 'tab-backup-full';
      else if (context === 'restore') targetTab = 'tab-backup-restore';
      else if (context === 'history') targetTab = 'tab-backup-history';

      switchBackupTab(targetTab);
      renderModalBackupSummary();
      renderBackupHistoryTable();
      safeCreateIcons();
    }

    function switchBackupTab(tabId) {
      const tabs = ['tab-backup-bendahara', 'tab-backup-spmb', 'tab-backup-full', 'tab-backup-restore', 'tab-backup-history'];
      tabs.forEach(t => {
        const el = document.getElementById(t);
        if (el) el.classList.add('hidden');
        const btn = document.getElementById('btn' + t.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(''));
        if (btn) {
          btn.className = "py-3 px-3 border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-1.5 whitespace-nowrap transition";
        }
      });

      const activeEl = document.getElementById(tabId);
      if (activeEl) activeEl.classList.remove('hidden');

      const activeBtn = document.getElementById('btn' + tabId.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(''));
      if (activeBtn) {
        if (tabId === 'tab-backup-bendahara') activeBtn.className = "py-3 px-3 border-b-2 border-emerald-600 text-emerald-700 font-bold flex items-center gap-1.5 whitespace-nowrap transition";
        else if (tabId === 'tab-backup-spmb') activeBtn.className = "py-3 px-3 border-b-2 border-blue-600 text-blue-700 font-bold flex items-center gap-1.5 whitespace-nowrap transition";
        else if (tabId === 'tab-backup-full') activeBtn.className = "py-3 px-3 border-b-2 border-purple-600 text-purple-700 font-bold flex items-center gap-1.5 whitespace-nowrap transition";
        else if (tabId === 'tab-backup-restore') activeBtn.className = "py-3 px-3 border-b-2 border-amber-600 text-amber-700 font-bold flex items-center gap-1.5 whitespace-nowrap transition";
        else if (tabId === 'tab-backup-history') activeBtn.className = "py-3 px-3 border-b-2 border-slate-700 text-slate-900 font-bold flex items-center gap-1.5 whitespace-nowrap transition";
      }
      safeCreateIcons();
    }

    function renderModalBackupSummary() {
      // Summary Bendahara
      const totalKas = (kuitansiList || []).reduce((acc, k) => acc + (Number(k.bayar) || 0), 0);
      const elKuitansi = document.getElementById('bModTotalKuitansi');
      if (elKuitansi) elKuitansi.textContent = `${kuitansiList.length} Lembar`;
      const elKas = document.getElementById('bModTotalKas');
      if (elKas) elKas.textContent = formatRupiah(totalKas);
      const elPos = document.getElementById('bModTotalPosCount');
      if (elPos) elPos.textContent = "${(pos19Master || []).length} Pos Aktif";

      const statusBen = getBackupStatus('bendahara');
      const elStatBen = document.getElementById('bModStatusBendahara');
      const cardBen = document.getElementById('bModCardStatusBen');
      const iconBen = document.getElementById('bModIconStatusBen');
      if (elStatBen && cardBen) {
        if (statusBen.isToday) {
          cardBen.className = "p-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 flex items-center justify-between";
          elStatBen.innerHTML = `<span class="text-emerald-800 font-black">SUDAH DIBACKUP HARI INI (${statusBen.time} WITA)</span>`;
          if (iconBen) iconBen.innerHTML = `<i data-lucide="check-circle" class="w-6 h-6 text-emerald-600"></i>`;
        } else {
          cardBen.className = "p-4 rounded-2xl border border-amber-300 bg-amber-50/80 flex items-center justify-between";
          elStatBen.innerHTML = `<span class="text-amber-800 font-black">BELUM DIBACKUP HARI INI (WAJIB SEBELUM PULANG)</span>`;
          if (iconBen) iconBen.innerHTML = `<i data-lucide="alert-triangle" class="w-6 h-6 text-amber-600"></i>`;
        }
      }

      // Summary SPMB
      const activeSiswa = (spmbStudents || []).filter(s => s.statusSiswa !== 'mundur').length;
      const mundurSiswa = (spmbStudents || []).length - activeSiswa;
      const elTotSiswa = document.getElementById('bModTotalSiswa');
      if (elTotSiswa) elTotSiswa.textContent = `${spmbStudents.length} Siswa`;
      const elAktif = document.getElementById('bModSiswaAktif');
      if (elAktif) elAktif.textContent = `${activeSiswa} Aktif`;
      const elMundur = document.getElementById('bModSiswaMundur');
      if (elMundur) elMundur.textContent = `${mundurSiswa} Siswa`;

      const statusSpmb = getBackupStatus('spmb');
      const elStatSpmb = document.getElementById('bModStatusSpmb');
      const cardSpmb = document.getElementById('bModCardStatusSpmb');
      const iconSpmb = document.getElementById('bModIconStatusSpmb');
      if (elStatSpmb && cardSpmb) {
        if (statusSpmb.isToday) {
          cardSpmb.className = "p-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 flex items-center justify-between";
          elStatSpmb.innerHTML = `<span class="text-emerald-800 font-black">SUDAH DIBACKUP HARI INI (${statusSpmb.time} WITA)</span>`;
          if (iconSpmb) iconSpmb.innerHTML = `<i data-lucide="check-circle" class="w-6 h-6 text-emerald-600"></i>`;
        } else {
          cardSpmb.className = "p-4 rounded-2xl border border-amber-300 bg-amber-50/80 flex items-center justify-between";
          elStatSpmb.innerHTML = `<span class="text-amber-800 font-black">BELUM DIBACKUP HARI INI (WAJIB SEBELUM PULANG)</span>`;
          if (iconSpmb) iconSpmb.innerHTML = `<i data-lucide="alert-triangle" class="w-6 h-6 text-amber-600"></i>`;
        }
      }

      safeCreateIcons();
    }

    function handleRestoreFileChosen(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const data = JSON.parse(evt.target.result);
          if (!data || typeof data !== 'object') {
            throw new Error("Struktur file JSON tidak valid.");
          }
          const hasStudents = Array.isArray(data.spmbStudents);
          const hasKuitansi = Array.isArray(data.kuitansiList);

          if (!hasStudents && !hasKuitansi && !data.app) {
            throw new Error("File ini bukan berkas cadangan resmi aplikasi SMK Muhammadiyah Denpasar.");
          }

          pendingRestorePayload = {
            file: file.name,
            data: data
          };

          const pBox = document.getElementById('restorePreviewBox');
          if (pBox) pBox.classList.remove('hidden');

          const fn = document.getElementById('restorePreviewFilename');
          if (fn) fn.textContent = file.name;

          const dt = document.getElementById('restorePreviewDate');
          if (dt) dt.textContent = (data.backupDate || '-') + (data.backupTime ? ' ' + data.backupTime : '');

          const op = document.getElementById('restorePreviewOperator');
          if (op) op.textContent = data.operator || (data.backupType || 'Cadangan Sistem');

          const sc = document.getElementById('restorePreviewSiswaCount');
          if (sc) sc.textContent = hasStudents ? `${data.spmbStudents.length} Siswa Terarsip` : 'Tidak ada data siswa';

          const kc = document.getElementById('restorePreviewKuitansiCount');
          if (kc) kc.textContent = hasKuitansi ? `${data.kuitansiList.length} Lembar Kuitansi` : 'Tidak ada data kuitansi';

          const pc = document.getElementById('restorePreviewPosCount');
          if (pc) pc.textContent = Array.isArray(data.pos19Master) ? `${data.pos19Master.length} Pos Pembiayaan` : (data.summary && data.summary.pos19Count ? `${data.summary.pos19Count} Pos` : '19 Pos Standar');

          const tk = document.getElementById('restorePreviewTotalKas');
          if (tk) {
            const tot = (data.summary && data.summary.totalKas !== undefined) ? data.summary.totalKas : (hasKuitansi ? data.kuitansiList.reduce((acc, k) => acc + (Number(k.bayar) || 0), 0) : 0);
            tk.textContent = formatRupiah(tot);
          }
          // Indikator Isolasi Database
          const scopeBox = document.getElementById('restorePreviewScopeNotice');
          const bType = data.backupType || (hasKuitansi && !data.masterProdi ? 'BENDAHARA_HARIAN' : (hasStudents && !hasKuitansi ? 'SPMB_PENDAFTARAN_HARIAN' : 'FULL_SYSTEM_BACKUP'));
          if (scopeBox) {
            scopeBox.classList.remove('hidden');
            if (bType === 'BENDAHARA_HARIAN') {
              scopeBox.className = "p-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 flex items-start gap-2.5";
              scopeBox.innerHTML = `
                <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></i>
                <div>
                  <strong class="font-bold block text-emerald-900">Isolasi Database Kasir Terproteksi:</strong>
                  File ini memulihkan transaksi kas, 19 pos, dan kuitansi. <u>Data calon siswa baru yang diinput di loket Pendaftaran (SPMB) TIDAK AKAN HILANG atau terhapus</u>. Status pembayaran siswa akan disinkronkan otomatis sesuai kuitansi ini.
                </div>
              `;
            } else if (bType === 'SPMB_ONLINE_IMPORT') {
        // --- IMPOR AMAN PENDAFTAR ONLINE (GABUNG / MERGE, TIDAK MENIMPA DATA LAMA) ---
        if (Array.isArray(d.spmbStudents)) {
          let maxId = spmbStudents.reduce((m, s) => Math.max(m, Number(s.id) || 0), 0);
          let added = 0;
          let skippedDup = 0;
          d.spmbStudents.forEach((inc) => {
            const incNisn = String(inc.nisn || '').trim();
            const incNama = String(inc.nama || '').trim().toLowerCase();
            const exists = spmbStudents.some((ex) => {
              const exNisn = String(ex.nisn || '').trim();
              const exNama = String(ex.nama || '').trim().toLowerCase();
              return (incNisn && exNisn && incNisn === exNisn) || (incNama && exNama && incNama === exNama);
            });
            if (exists) {
              skippedDup++;
              return;
            }
            maxId += 1;
            spmbStudents.push({
              ...inc,
              id: maxId,
              pemb1: 0,
              pemb2: 0,
              pemb3: 0
            });
            added++;
          });
          if (added > 0) saveSpmbStudentsData();
          restoredItems.push(`${added} Pendaftar Online Ditambahkan (${skippedDup} duplikat dilewati, data lama tetap aman)`);
        }
        syncStudentPaymentsFromKuitansi();
        restoredItems.push("Data Siswa & Kuitansi Kasir Tetap Utuh");

      } else if (bType === 'SPMB_PENDAFTARAN_HARIAN') {
              scopeBox.className = "p-3 rounded-xl border border-blue-300 bg-blue-50 text-blue-950 flex items-start gap-2.5";
              scopeBox.innerHTML = `
                <i data-lucide="shield-check" class="w-4 h-4 text-blue-600 shrink-0 mt-0.5"></i>
                <div>
                  <strong class="font-bold block text-blue-900">Isolasi Database SPMB Terproteksi:</strong>
                  File ini memulihkan biodata calon siswa dan master diskon. <u>Seluruh transaksi kuitansi dan neraca kas di loket Bendahara 100% AMAN & UTUH</u>, tanpa terhapus sama sekali.
                </div>
              `;
            } else {
              scopeBox.className = "p-3 rounded-xl border border-purple-300 bg-purple-50 text-purple-950 flex items-start gap-2.5";
              scopeBox.innerHTML = `
                <i data-lucide="database" class="w-4 h-4 text-purple-600 shrink-0 mt-0.5"></i>
                <div>
                  <strong class="font-bold block text-purple-900">Cadangan Penuh Seluruh Sistem:</strong>
                  File ini memulihkan seluruh modul sekolah secara bersamaan (Siswa, Kasir, 19 Pos, Seragam, dan Pengaturan).
                </div>
              `;
            }
          }

          safeCreateIcons();
        } catch (err) {
          alert("Gagal membaca file cadangan: " + err.message);
          pendingRestorePayload = null;
          const pBox = document.getElementById('restorePreviewBox');
          if (pBox) pBox.classList.add('hidden');
        }
      };
      reader.readAsText(file);
    }

    // FUNGSI SINKRONISASI PEMBAYARAN SISWA DARI KUITANSI YANG ADA
    function syncStudentPaymentsFromKuitansi() {
      if (!Array.isArray(spmbStudents) || !Array.isArray(kuitansiList)) return;

      // 1. Reset cicilan seluruh siswa
      spmbStudents.forEach(s => {
        s.pemb1 = 0;
        s.pemb2 = 0;
        s.pemb3 = 0;
      });

      // 2. Terapkan pembayaran secara kronologis dari kuitansi
      const chronoKuitansi = [...kuitansiList].reverse();
      chronoKuitansi.forEach(k => {
        const s = spmbStudents.find(x => (x.nama || '').toLowerCase().trim() === (k.nama || '').toLowerCase().trim());
        if (s) {
          const bayar = Number(k.bayar) || 0;
          if (s.pemb1 === 0) s.pemb1 = bayar;
          else if (s.pemb2 === 0) s.pemb2 = bayar;
          else s.pemb3 = (s.pemb3 || 0) + bayar;
        }
      });

      saveSpmbStudentsData();
    }

    function executeRestoreChosenBackup() {
      if (!pendingRestorePayload || !pendingRestorePayload.data) {
        alert("Pilih file cadangan (.json) yang sah terlebih dahulu!");
        return;
      }

      const chk = document.getElementById('chkConfirmRestore');
      if (chk && !chk.checked) {
        alert("Centang persetujuan pemulihan data terlebih dahulu.");
        return;
      }

      if (!confirm(`APAKAH ANDA YAKIN INGIN MEMULIHKAN DATA DARI BERKAS:\n"${pendingRestorePayload.file}"?\n\nPERHATIAN: Data aktif saat ini di peramban akan disinkronkan sesuai data cadangan ini.`)) {
        return;
      }

      const d = pendingRestorePayload.data;
      const bType = d.backupType || (d.kuitansiList && !d.masterProdi ? 'BENDAHARA_HARIAN' : (d.spmbStudents && !d.kuitansiList ? 'SPMB_PENDAFTARAN_HARIAN' : 'FULL_SYSTEM_BACKUP'));
      const restoredItems = [];

      if (bType === 'BENDAHARA_HARIAN') {
        // --- RESTORE KHUSUS OPERATOR BENDAHARA (ISOLASI DATA KAS) ---
        if (Array.isArray(d.kuitansiList)) {
          kuitansiList = d.kuitansiList;
          saveKuitansiList();
          restoredItems.push(`${kuitansiList.length} Lembar Kuitansi Kas`);
        }
        if (Array.isArray(d.pos19Master)) {
          pos19Master = d.pos19Master;
          posKeysMapping = pos19Master;
          try { localStorage.setItem('smkm_pos19_master', JSON.stringify(pos19Master)); } catch(e){}
          restoredItems.push(`${pos19Master.length} Pos Master Pembiayaan`);
        }
        if (d.masterProdi && typeof d.masterProdi === 'object') {
          masterProdi = d.masterProdi;
          saveMasterProdi();
          restoredItems.push("Master Biaya Jurusan");
        }
        if (Array.isArray(d.masterDiskon)) {
          masterDiskon = d.masterDiskon;
          saveMasterDiskon();
          restoredItems.push("Master Persentase Diskon");
        }
        if (d.kuitansiConfig && typeof d.kuitansiConfig === 'object') {
          kuitansiConfig = d.kuitansiConfig;
          try { localStorage.setItem('smkm_kuitansi_config', JSON.stringify(kuitansiConfig)); } catch(e){}
          restoredItems.push("Kop, Cap & Logo Kuitansi");
        }

        // PENTING: Jangan hapus siswa baru yang diinput oleh Operator Pendaftaran (SPMB)!
        // Gabungkan siswa lama yang ada di file kuitansi jika belum ada di database saat ini
        if (Array.isArray(d.spmbStudents)) {
          let mergedCount = 0;
          d.spmbStudents.forEach(oldS => {
            const exists = spmbStudents.find(x => (x.nama || '').toLowerCase().trim() === (oldS.nama || '').toLowerCase().trim());
            if (!exists) {
              spmbStudents.push(oldS);
              mergedCount++;
            } else {
              if (oldS.biayaSnapshot && !exists.biayaSnapshot) {
                exists.biayaSnapshot = oldS.biayaSnapshot;
              }
              if (oldS.potonganKhusus !== undefined && exists.potonganKhusus === undefined) {
                exists.potonganKhusus = oldS.potonganKhusus;
              }
              if (oldS.kriteriaPotongan !== undefined && exists.kriteriaPotongan === undefined) {
                exists.kriteriaPotongan = oldS.kriteriaPotongan;
              }
            }
          });
          if (mergedCount > 0) restoredItems.push(`${mergedCount} Siswa Lama Disinkronkan`);
        }

        // Rekalkulasi status pelunasan siswa langsung dari kuitansi yang dipulihkan
        syncStudentPaymentsFromKuitansi();
        restoredItems.push("Status Pembayaran Siswa Disinkronkan");
      } else if (bType === 'SPMB_ONLINE_IMPORT') {
        // --- IMPOR AMAN PENDAFTAR ONLINE (GABUNG / MERGE, TIDAK MENIMPA DATA LAMA) ---
        if (Array.isArray(d.spmbStudents)) {
          let maxId = spmbStudents.reduce((m, s) => Math.max(m, Number(s.id) || 0), 0);
          let added = 0;
          let skippedDup = 0;
          d.spmbStudents.forEach((inc) => {
            const incNisn = String(inc.nisn || '').trim();
            const incNama = String(inc.nama || '').trim().toLowerCase();
            const exists = spmbStudents.some((ex) => {
              const exNisn = String(ex.nisn || '').trim();
              const exNama = String(ex.nama || '').trim().toLowerCase();
              return (incNisn && exNisn && incNisn === exNisn) || (incNama && exNama && incNama === exNama);
            });
            if (exists) {
              skippedDup++;
              return;
            }
            maxId += 1;
            spmbStudents.push({
              ...inc,
              id: maxId,
              pemb1: 0,
              pemb2: 0,
              pemb3: 0
            });
            added++;
          });
          if (added > 0) saveSpmbStudentsData();
          restoredItems.push(`${added} Pendaftar Online Ditambahkan (${skippedDup} duplikat dilewati, data lama tetap aman)`);
        }
        syncStudentPaymentsFromKuitansi();
        restoredItems.push("Data Siswa & Kuitansi Kasir Tetap Utuh");

      } else if (bType === 'SPMB_PENDAFTARAN_HARIAN') {
        // --- RESTORE KHUSUS OPERATOR PENDAFTARAN (ISOLASI DATA SPMB) ---
        // PENTING: Kuitansi kasir Bendahara TIDAK DISENTUH atau DIHAPUS sama sekali!
        if (Array.isArray(d.spmbStudents)) {
          spmbStudents = d.spmbStudents;
          saveSpmbStudentsData();
          restoredItems.push(`${spmbStudents.length} Data Calon Siswa SPMB`);
        }
        if (d.masterProdi && typeof d.masterProdi === 'object') {
          masterProdi = d.masterProdi;
          saveMasterProdi();
          restoredItems.push("Master Biaya Jurusan");
        }
        if (Array.isArray(d.masterDiskon)) {
          masterDiskon = d.masterDiskon;
          saveMasterDiskon();
          restoredItems.push("Master Persentase Diskon");
        }

        // Sinkronkan pembayaran siswa yang dipulihkan dari kuitansi kasir yang sedang berjalan
        syncStudentPaymentsFromKuitansi();
        restoredItems.push("Kuitansi Kasir Bendahara Tetap Utuh & Terkoneksi");

      } else {
        // --- RESTORE LENGKAP SELURUH SISTEM (FULL RESTORE) ---
        if (Array.isArray(d.spmbStudents)) {
          spmbStudents = d.spmbStudents;
          saveSpmbStudentsData();
          restoredItems.push(`${spmbStudents.length} Data Siswa SPMB`);
        }
        if (d.masterProdi && typeof d.masterProdi === 'object') {
          masterProdi = d.masterProdi;
          saveMasterProdi();
          restoredItems.push("Master Biaya Jurusan");
        }
        if (Array.isArray(d.masterDiskon)) {
          masterDiskon = d.masterDiskon;
          saveMasterDiskon();
          restoredItems.push("Master Persentase Diskon");
        }
        if (Array.isArray(d.kuitansiList)) {
          kuitansiList = d.kuitansiList;
          saveKuitansiList();
          restoredItems.push(`${kuitansiList.length} Lembar Kuitansi Kas`);
        }
        if (Array.isArray(d.pos19Master)) {
          pos19Master = d.pos19Master;
          posKeysMapping = pos19Master;
          try { localStorage.setItem('smkm_pos19_master', JSON.stringify(pos19Master)); } catch(e){}
          restoredItems.push("19 Pos Master Pembiayaan");
        }
        if (d.kuitansiConfig && typeof d.kuitansiConfig === 'object') {
          kuitansiConfig = d.kuitansiConfig;
          try { localStorage.setItem('smkm_kuitansi_config', JSON.stringify(kuitansiConfig)); } catch(e){}
          restoredItems.push("Kop & Logo Kuitansi");
        }
        if (d.masterSeragamData) {
          masterSeragamData = d.masterSeragamData;
          try { localStorage.setItem('smkm_master_seragam', JSON.stringify(masterSeragamData)); } catch(e){}
        }
        if (d.masterPerlengkapanItems) {
          masterPerlengkapanItems = d.masterPerlengkapanItems;
          try { localStorage.setItem('smkm_master_buku', JSON.stringify(masterPerlengkapanItems)); } catch(e){}
        }
        if (d.seragamDatabase) {
          seragamDatabase = d.seragamDatabase;
          try { localStorage.setItem('smkm_seragam_orders', JSON.stringify(seragamDatabase)); } catch(e){}
        }
        if (d.requestOrderList && Array.isArray(d.requestOrderList)) {
          requestOrderList = d.requestOrderList;
          try { localStorage.setItem('smkm_request_orders', JSON.stringify(requestOrderList)); } catch(e){}
          restoredItems.push('Daftar Request Order Pengadaan (' + requestOrderList.length + ' item)');
        }
        if (d.spmbPengeluaranList && Array.isArray(d.spmbPengeluaranList)) {
          spmbPengeluaranList = d.spmbPengeluaranList;
          try { localStorage.setItem('smkm_spmb_pengeluaran', JSON.stringify(spmbPengeluaranList)); } catch(e){}
        }
        if (d.spmbPemasukanLainList && Array.isArray(d.spmbPemasukanLainList)) {
          spmbPemasukanLainList = d.spmbPemasukanLainList;
          try { localStorage.setItem('smkm_spmb_pemasukan_lain', JSON.stringify(spmbPemasukanLainList)); } catch(e){}
        }
        if (d.asecEventList && Array.isArray(d.asecEventList)) {
          asecEventList = d.asecEventList;
          try { localStorage.setItem('smkm_asec_event_list', JSON.stringify(asecEventList)); } catch(e){}
          restoredItems.push('Data Peserta ASEC (' + asecEventList.length + ' peserta)');
        }
        if (d.asecConfig && typeof d.asecConfig === 'object') {
          asecConfig = Object.assign({}, defaultAsecConfig, d.asecConfig);
          try { localStorage.setItem('smkm_asec_config', JSON.stringify(asecConfig)); } catch(e){}
          restoredItems.push('Konfigurasi Event & Kop ASEC');
        }
        if (d.prodiQuota && typeof d.prodiQuota === 'object') {
          prodiQuota = d.prodiQuota;
          try { localStorage.setItem('smkm_prodi_quota', JSON.stringify(prodiQuota)); } catch(e){}
        }
      }

      // Sync and Re-render all views
      syncMasterProdiFromPos();
      recalculateNeracaFromKuitansi();
      if (typeof renderKasModalPosInputs === 'function') renderKasModalPosInputs();
      if (typeof renderMasterTables === 'function') renderMasterTables();
      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();
      updateBackupStatusUI();

      appendBackupHistory('restore', pendingRestorePayload.file, `Pulihkan: ${restoredItems.join(', ')}`);
      renderBackupHistoryTable();

      closeModal('modalBackupCenter');

      alert(`PEMULIHAN DATA BERHASIL!\n\nKomponen yang dipulihkan:\n  - ${restoredItems.join("\n  - ")}\n\nSeluruh data, neraca kas, dan tabel siswa telah diperbarui.`);
    }

    function renderBackupHistoryTable() {
      const tbody = document.getElementById('tbodyBackupHistory');
      if (!tbody) return;
      let hist = [];
      try {
        hist = JSON.parse(localStorage.getItem('smkm_backup_history') || '[]');
      } catch (e) {
        hist = [];
      }

      if (hist.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="py-6 text-center text-slate-400 font-sans">Belum ada riwayat aktivitas backup atau restore di browser ini.</td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = '';
      hist.forEach((h, idx) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        const isRestore = h.type === 'restore';
        const typeBadge = isRestore
          ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">RESTORE</span>'
          : (h.type === 'bendahara'
            ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">BENDAHARA</span>'
            : (h.type === 'spmb'
              ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">SPMB</span>'
              : '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">LENGKAP</span>'));

        tr.innerHTML = `
          <td class="py-2.5 px-3 text-center text-slate-400 font-mono">${idx + 1}</td>
          <td class="py-2.5 px-3 text-slate-700 whitespace-nowrap">${h.date} <span class="text-slate-400">${h.time}</span></td>
          <td class="py-2.5 px-3 whitespace-nowrap">${typeBadge} <span class="text-slate-600 text-[11px] ml-1 font-sans">${h.operator || ''}</span></td>
          <td class="py-2.5 px-3 font-mono text-slate-800 truncate max-w-[180px]" title="${h.filename}">${h.filename}</td>
          <td class="py-2.5 px-3 text-slate-600 text-[11px] font-sans">${h.summary || '-'}</td>
          <td class="py-2.5 px-3 text-center">
            <span class="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
              <i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i> Sukses
            </span>
          </td>
        `;
        tbody.appendChild(tr);
      });
      safeCreateIcons();
    }

    function clearBackupHistory() {
      if (confirm("Apakah Anda yakin ingin membersihkan seluruh catatan log riwayat backup di peramban ini? (File fisik yang sudah Anda unduh tetap aman).")) {
        localStorage.removeItem('smkm_backup_history');
        renderBackupHistoryTable();
      }
    }

    function initBackupSystem() {
      renderBannerBackupBendahara();
      renderBannerBackupSpmb();
      updateBackupHeaderBadges();
      renderModalBackupSummary();
    }

    // Initialize Application
    window.addEventListener('DOMContentLoaded', () => {
      try { initBackupSystem(); } catch (e) { console.error(e); }
      try { renderSpmbTable(); } catch (e) { console.error(e); }
      try { renderBendaharaTables(); } catch (e) { console.error(e); }
      try { renderManajemenDashboard(); } catch (e) { console.error(e); }
      try { renderSeragamTable(); } catch (e) { console.error(e); }
      try { calculateSeragamSummary(); } catch (e) { console.error(e); }
      try { renderMasterSeragamView(); } catch (e) { console.error(e); }
      try { updateAddSeragamModalSizes(); } catch (e) { console.error(e); }
      try { renderPerlengkapanMasterTable(); } catch (e) { console.error(e); }
      try { renderRequestOrderTable(); } catch (e) { console.error(e); }
      try { syncMasterProdiFromPos(); } catch (e) { console.error(e); }
      try { renderKasModalPosInputs(); } catch (e) { console.error(e); }
      try { renderMasterTables(); } catch (e) { console.error(e); }
      try { renderAgentTrackingView(); } catch (e) { console.error(e); }
      try { renderAsecEventView(); } catch (e) { console.error(e); }
      try { updateKasirUI(); } catch (e) { console.error(e); }
      try {
        let savedTab = localStorage.getItem('smkm_active_tab') || 'manajemen';
        if ((savedTab === 'bendahara' || savedTab === 'master') && !isBendaharaAuthenticated()) {
          savedTab = 'manajemen';
        }
        switchTab(savedTab);
      } catch (e) { switchTab('manajemen'); }

      // Programmatic event listeners on nav buttons
      try {
        const navBtns = document.querySelectorAll('#mainNavTabs button');
        navBtns.forEach(btn => {
          btn.style.cursor = 'pointer';
          btn.style.pointerEvents = 'auto';
          btn.onclick = function(e) {
            const id = btn.id || '';
            const t = id.replace('tab-btn-', '');
            if (t) switchTab(t);
          };
        });
      } catch(e) {}

      safeCreateIcons();
    });
    window.switchTab = switchTab;
  
// ==========================================
    // J. MODUL PELACAKAN AGEN SISWA & MANAJEMEN KOMISI ASEC
    // ==========================================
    let currentAgentSubTab = 'rekap';
    let filterAgentStudentSearch = '';
    let filterAgentStudentAgen = 'all';
    let filterAgentStudentStatus = 'all';
    let activeSlipPayoutData = null;

    const defaultAgentFeeConfig = {
      feeReguler: 100000, // Rp 100.000 / siswa untuk mitra agen biasa
      feeAsec: 150000,    // Rp 150.000 / siswa untuk koordinator ASEC
      posSumberDana: "Pendaftaran (Rp 250.000)"
    };

    let agentFeeConfig = Object.assign({}, defaultAgentFeeConfig);
    try {
      const savedFeeCfg = localStorage.getItem('smkm_agent_fee_config');
      if (savedFeeCfg) {
        agentFeeConfig = Object.assign({}, defaultAgentFeeConfig, JSON.parse(savedFeeCfg));
      }
    } catch (e) {
      console.warn("Gagal memuat konfigurasi fee agen:", e);
    }

    let agentPayoutsList = [];
    try {
      const savedPayouts = localStorage.getItem('smkm_agent_payouts');
      if (savedPayouts) {
        agentPayoutsList = JSON.parse(savedPayouts);
      }
    } catch (e) {
      console.warn("Gagal memuat riwayat pencairan fee:", e);
    }

    function saveAgentPayoutsData() {
      try {
        localStorage.setItem('smkm_agent_payouts', JSON.stringify(agentPayoutsList));
      } catch (e) {
        console.warn("Gagal menyimpan payout fee:", e);
      }
    }

    function saveAgentFeeConfig() {
      try {
        localStorage.setItem('smkm_agent_fee_config', JSON.stringify(agentFeeConfig));
      } catch (e) {
        console.warn("Gagal menyimpan config fee agen:", e);
      }
    }

    function switchAgentSubTab(tab) {
      currentAgentSubTab = tab;
      const tabs = ['rekap', 'siswa', 'payouts'];
      tabs.forEach(t => {
        const btn = document.getElementById(`tabBtnAgent${t.charAt(0).toUpperCase() + t.slice(1)}`);
        const panel = document.getElementById(`agentPanel${t.charAt(0).toUpperCase() + t.slice(1)}`);
        if (btn) {
          if (t === tab) {
            btn.className = "py-2.5 px-4 font-bold text-xs border-b-2 border-purple-600 text-purple-700 transition flex items-center gap-1.5";
          } else {
            btn.className = "py-2.5 px-4 font-bold text-xs border-b-2 border-transparent text-slate-500 hover:text-slate-800 transition flex items-center gap-1.5";
          }
        }
        if (panel) {
          if (t === tab) {
            panel.classList.remove('hidden');
          } else {
            panel.classList.add('hidden');
          }
        }
      });

      if (tab === 'rekap') renderAgentRekapTable();
      else if (tab === 'siswa') renderAgentStudentTable();
      else if (tab === 'payouts') renderAgentPayoutTable();
      safeCreateIcons();
    }

    function getAgentTrackingSummary() {
      const agentMap = {};
      const feeReguler = parseFloat(agentFeeConfig.feeReguler) || 100000;
      const feeAsec = parseFloat(agentFeeConfig.feeAsec) || 150000;
      const nominalPendaftaran = 250000;

      (spmbStudents || []).forEach(s => {
        const rawAgen = (s.agen || '').trim();
        const agenKey = rawAgen ? rawAgen.toLowerCase() : '_mandiri_';
        const agenName = rawAgen || 'Pendaftaran Mandiri (Tanpa Agen)';
        const isAsec = /asec/i.test(agenName);

        if (!agentMap[agenKey]) {
          agentMap[agenKey] = {
            key: agenKey,
            name: agenName,
            isAsec: isAsec,
            type: isAsec ? 'Koordinator ASEC' : (rawAgen ? 'Mitra Agen' : 'Mandiri'),
            tarifPerSiswa: isAsec ? feeAsec : (rawAgen ? feeReguler : 0),
            students: [],
            totalSiswa: 0,
            siswaAktif: 0,
            siswaMundur: 0,
            totalDanaPendaftaran: 0,
            totalHakFee: 0,
            feeSudahCair: 0,
            feeBelumCair: 0
          };
        }

        const item = agentMap[agenKey];
        item.students.push(s);
        item.totalSiswa++;

        const isMundur = s.statusSiswa === 'mundur';
        if (isMundur) {
          item.siswaMundur++;
        } else {
          item.siswaAktif++;
          item.totalDanaPendaftaran += nominalPendaftaran;

          if (rawAgen) {
            const studentFee = s.feeNominal !== undefined ? parseFloat(s.feeNominal) : item.tarifPerSiswa;
            item.totalHakFee += studentFee;
            if (s.feeCair) {
              item.feeSudahCair += studentFee;
            } else {
              item.feeBelumCair += studentFee;
            }
          }
        }
      });

      return agentMap;
    }

    function renderAgentTrackingView() {
      const summary = getAgentTrackingSummary();
      const keys = Object.keys(summary);
      const regularKeys = keys.filter(k => k !== '_mandiri_');

      let totalSiswaAgen = 0;
      let totalHakFeeAll = 0;
      let totalFeeCairAll = 0;
      let totalFeeBelumCairAll = 0;
      let totalDanaPendaftaranAgen = 0;

      regularKeys.forEach(k => {
        const item = summary[k];
        totalSiswaAgen += item.siswaAktif;
        totalHakFeeAll += item.totalHakFee;
        totalFeeCairAll += item.feeSudahCair;
        totalFeeBelumCairAll += item.feeBelumCair;
        totalDanaPendaftaranAgen += item.totalDanaPendaftaran;
      });

      const totalStudentsAll = (spmbStudents || []).filter(s => s.statusSiswa !== 'mundur').length;
      const pctAgen = totalStudentsAll > 0 ? ((totalSiswaAgen / totalStudentsAll) * 100).toFixed(1) : 0;
      const sisaKasSekolah = Math.max(0, totalDanaPendaftaranAgen - totalHakFeeAll);

      const elTotSiswa = document.getElementById('statAgentTotalSiswa');
      const elTotAgen = document.getElementById('statAgentTotalAgen');
      const elPct = document.getElementById('statAgentPct');
      const elDanaDaftar = document.getElementById('statAgentDanaDaftar');
      const elTotFee = document.getElementById('statAgentTotalHakFee');
      const elSisaKas = document.getElementById('statAgentSisaKasSekolah');
      const elFeeCair = document.getElementById('statAgentFeeCair');
      const elFeeBelumCair = document.getElementById('statAgentFeeBelumCair');
      const elTarifReg = document.getElementById('lblTarifReguler');
      const elTarifAsec = document.getElementById('lblTarifAsec');

      if (elTotSiswa) elTotSiswa.textContent = `${totalSiswaAgen} Siswa`;
      if (elTotAgen) elTotAgen.textContent = `${regularKeys.length} Agen / Tim`;
      if (elPct) elPct.textContent = `${pctAgen}% dari ${totalStudentsAll} Siswa`;
      if (elDanaDaftar) elDanaDaftar.textContent = formatRupiah(totalDanaPendaftaranAgen);
      if (elTotFee) elTotFee.textContent = formatRupiah(totalHakFeeAll);
      if (elSisaKas) elSisaKas.textContent = formatRupiah(sisaKasSekolah);
      if (elFeeCair) elFeeCair.textContent = formatRupiah(totalFeeCairAll);
      if (elFeeBelumCair) elFeeBelumCair.textContent = formatRupiah(totalFeeBelumCairAll);
      if (elTarifReg) elTarifReg.textContent = formatRupiah(agentFeeConfig.feeReguler || 100000);
      if (elTarifAsec) elTarifAsec.textContent = formatRupiah(agentFeeConfig.feeAsec || 150000);

      // Populate filter dropdown
      const selAgent = document.getElementById('filterAgentDropdown');
      if (selAgent) {
        const curVal = selAgent.value;
        let optHtml = '<option value="all">Semua Agen & ASEC</option>';
        regularKeys.forEach(k => {
          const item = summary[k];
          optHtml += `<option value="${k}">${item.name} (${item.type})</option>`;
        });
        optHtml += '<option value="_mandiri_">Pendaftaran Mandiri (Tanpa Agen)</option>';
        selAgent.innerHTML = optHtml;
        if (curVal) selAgent.value = curVal;
      }

      if (currentAgentSubTab === 'rekap') renderAgentRekapTable();
      else if (currentAgentSubTab === 'siswa') renderAgentStudentTable();
      else if (currentAgentSubTab === 'payouts') renderAgentPayoutTable();
    }

    function renderAgentRekapTable() {
      const summary = getAgentTrackingSummary();
      const keys = Object.keys(summary).filter(k => k !== '_mandiri_');
      const tbody = document.getElementById('agentRekapTableBody');
      const tfoot = document.getElementById('agentRekapTableFoot');
      if (!tbody) return;

      if (keys.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="10" class="py-8 text-center text-slate-400">
              Belum ada data pendaftar yang didaftarkan melalui agen atau ASEC.
            </td>
          </tr>
        `;
        if (tfoot) tfoot.innerHTML = '';
        return;
      }

      let grandSiswa = 0;
      let grandDanaDaftar = 0;
      let grandHakFee = 0;
      let grandFeeCair = 0;
      let grandFeeBelumCair = 0;
      let grandSisaKas = 0;

      let html = '';
      keys.forEach((k, idx) => {
        const item = summary[k];
        const sisaKas = Math.max(0, item.totalDanaPendaftaran - item.totalHakFee);

        grandSiswa += item.siswaAktif;
        grandDanaDaftar += item.totalDanaPendaftaran;
        grandHakFee += item.totalHakFee;
        grandFeeCair += item.feeSudahCair;
        grandFeeBelumCair += item.feeBelumCair;
        grandSisaKas += sisaKas;

        const isAsec = item.isAsec;
        const typeBadge = isAsec
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-800 border border-purple-200">ASEC</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Mitra Agen</span>';

        const canCairkan = item.feeBelumCair > 0;

        html += `
          <tr class="hover:bg-slate-50 transition border-b border-slate-100">
            <td class="py-3 px-3 text-center text-slate-400 font-medium">${idx + 1}</td>
            <td class="py-3 px-3 font-bold text-slate-900 flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg ${isAsec ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'} flex items-center justify-center font-black text-xs">
                ${(item.name.charAt(0) || 'A').toUpperCase()}
              </div>
              <div>
                <div class="font-bold text-slate-900">${item.name}</div>
                <div class="text-[10px] text-slate-400 font-mono">Tarif: ${formatRupiah(item.tarifPerSiswa)}/siswa</div>
              </div>
            </td>
            <td class="py-3 px-3 text-center">${typeBadge}</td>
            <td class="py-3 px-3 text-center">
              <span class="inline-block px-2.5 py-0.5 rounded-lg font-bold text-xs ${item.siswaAktif > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}">
                ${item.siswaAktif} Siswa
              </span>
              ${item.siswaMundur > 0 ? `<div class="text-[9px] text-rose-500 font-semibold">${item.siswaMundur} mundur</div>` : ''}
            </td>
            <td class="py-3 px-3 text-right font-mono font-medium text-slate-700">${formatRupiah(item.totalDanaPendaftaran)}</td>
            <td class="py-3 px-3 text-right font-mono font-bold text-amber-700">${formatRupiah(item.totalHakFee)}</td>
            <td class="py-3 px-3 text-right font-mono font-bold text-emerald-700">${formatRupiah(item.feeSudahCair)}</td>
            <td class="py-3 px-3 text-right font-mono font-bold ${item.feeBelumCair > 0 ? 'text-rose-600' : 'text-slate-400'}">
              ${formatRupiah(item.feeBelumCair)}
            </td>
            <td class="py-3 px-3 text-right font-mono font-black text-blue-700 bg-blue-50/40">${formatRupiah(sisaKas)}</td>
            <td class="py-3 px-3 text-center">
              <div class="flex items-center justify-center gap-1.5">
                ${canCairkan ? `
                  <button onclick="openModalCairkanFee('${item.key}')" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 shadow-2xs transition" title="Cairkan Fee">
                    <i data-lucide="banknote" class="w-3.5 h-3.5"></i> Cairkan
                  </button>
                ` : `
                  <span class="px-2.5 py-1 bg-slate-100 text-slate-400 rounded-lg text-[10px] font-bold">Lunas</span>
                `}
                <button onclick="filterByAgentAndSwitch('${item.key}')" class="p-1 hover:bg-slate-200 text-slate-600 rounded-lg transition" title="Lihat Siswa">
                  <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;

      if (tfoot) {
        tfoot.innerHTML = `
          <tr class="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
            <td colspan="3" class="py-3 px-3 text-right uppercase tracking-wider text-[11px]">TOTAL REKAPITULASI:</td>
            <td class="py-3 px-3 text-center font-bold font-mono text-xs">${grandSiswa} Siswa</td>
            <td class="py-3 px-3 text-right font-bold font-mono text-xs text-slate-900">${formatRupiah(grandDanaDaftar)}</td>
            <td class="py-3 px-3 text-right font-bold font-mono text-xs text-amber-700">${formatRupiah(grandHakFee)}</td>
            <td class="py-3 px-3 text-right font-bold font-mono text-xs text-emerald-700">${formatRupiah(grandFeeCair)}</td>
            <td class="py-3 px-3 text-right font-bold font-mono text-xs text-rose-700">${formatRupiah(grandFeeBelumCair)}</td>
            <td class="py-3 px-3 text-right font-black font-mono text-xs text-blue-800 bg-blue-100/50">${formatRupiah(grandSisaKas)}</td>
            <td class="py-3 px-3 text-center">-</td>
          </tr>
        `;
      }
      safeCreateIcons();
    }

    function filterByAgentAndSwitch(agentKey) {
      filterAgentStudentAgen = agentKey;
      const sel = document.getElementById('filterAgentDropdown');
      if (sel) sel.value = agentKey;
      switchAgentSubTab('siswa');
    }

    function handleAgentStudentFilterChange() {
      const qInput = document.getElementById('filterAgentStudentSearchInput');
      const selAgent = document.getElementById('filterAgentDropdown');
      const selStatus = document.getElementById('filterAgentFeeStatusDropdown');

      filterAgentStudentSearch = qInput ? qInput.value.trim().toLowerCase() : '';
      filterAgentStudentAgen = selAgent ? selAgent.value : 'all';
      filterAgentStudentStatus = selStatus ? selStatus.value : 'all';

      renderAgentStudentTable();
    }

    function renderAgentStudentTable() {
      const tbody = document.getElementById('agentStudentTableBody');
      if (!tbody) return;

      const feeReguler = parseFloat(agentFeeConfig.feeReguler) || 100000;
      const feeAsec = parseFloat(agentFeeConfig.feeAsec) || 150000;

      let list = (spmbStudents || []).filter(s => {
        const rawAgen = (s.agen || '').trim();
        const agenKey = rawAgen ? rawAgen.toLowerCase() : '_mandiri_';

        // Filter search
        if (filterAgentStudentSearch) {
          const matchNama = (s.nama || '').toLowerCase().includes(filterAgentStudentSearch);
          const matchSekolah = (s.sekolah || '').toLowerCase().includes(filterAgentStudentSearch);
          const matchAgen = rawAgen.toLowerCase().includes(filterAgentStudentSearch);
          if (!matchNama && !matchSekolah && !matchAgen) return false;
        }

        // Filter agen
        if (filterAgentStudentAgen !== 'all') {
          if (filterAgentStudentAgen === '_mandiri_') {
            if (rawAgen) return false;
          } else {
            if (agenKey !== filterAgentStudentAgen) return false;
          }
        }

        // Filter status fee
        if (filterAgentFeeStatusDropdown) {
          const statusVal = filterAgentStudentStatus;
          if (statusVal === 'belum' && s.feeCair) return false;
          if (statusVal === 'sudah' && !s.feeCair) return false;
        }

        return true;
      });

      if (list.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="10" class="py-8 text-center text-slate-400">
              Tidak ada data siswa yang sesuai dengan filter.
            </td>
          </tr>
        `;
        return;
      }

      let html = '';
      list.forEach((s, idx) => {
        const rawAgen = (s.agen || '').trim();
        const isAsec = /asec/i.test(rawAgen);
        const feeDefault = isAsec ? feeAsec : (rawAgen ? feeReguler : 0);
        const feeNominal = s.feeNominal !== undefined ? parseFloat(s.feeNominal) : feeDefault;
        const isMundur = s.statusSiswa === 'mundur';
        const feeCair = Boolean(s.feeCair);

        let agenDisplay = '<span class="text-slate-400 italic">Mandiri (Tanpa Agen)</span>';
        if (rawAgen) {
          agenDisplay = `
            <div class="font-bold text-slate-900 flex items-center gap-1.5">
              ${isAsec ? '<span class="text-purple-600 font-bold text-[10px]">ASEC:</span>' : '<span class="text-blue-600 font-bold text-[10px]">Agen:</span>'}
              <span>${rawAgen}</span>
            </div>
          `;
        }

        let statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Aktif</span>';
        if (isMundur) {
          statusBadge = '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">Mundur</span>';
        }

        let feeStatusBadge = '-';
        if (rawAgen && !isMundur) {
          feeStatusBadge = feeCair
            ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">Sudah Cair</span>'
            : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Belum Cair</span>';
        }

        html += `
          <tr class="hover:bg-slate-50 transition border-b border-slate-100">
            <td class="py-3 px-3 text-center text-slate-400 font-medium">${idx + 1}</td>
            <td class="py-3 px-3">
              <div class="font-bold text-slate-900">${s.nama || '-'}</div>
              <div class="text-[10px] text-slate-400">Telp: ${s.telp || '-'} | Gel: ${s.gelombang || 'Inden'}</div>
            </td>
            <td class="py-3 px-3 font-bold text-slate-700">${s.prodi || '-'}</td>
            <td class="py-3 px-3 text-slate-600">${s.sekolah || '-'}</td>
            <td class="py-3 px-3">${agenDisplay}</td>
            <td class="py-3 px-3 text-center">${statusBadge}</td>
            <td class="py-3 px-3 text-right font-mono font-bold ${rawAgen && !isMundur ? 'text-purple-800' : 'text-slate-400'}">
              ${rawAgen && !isMundur ? formatRupiah(feeNominal) : '-'}
            </td>
            <td class="py-3 px-3 text-center">${feeStatusBadge}</td>
            <td class="py-3 px-3 text-center text-[11px] font-mono text-slate-500">${s.feeTglCair || '-'}</td>
            <td class="py-3 px-3 text-center">
              ${rawAgen && !isMundur ? `
                <button onclick="toggleStudentFeeStatus(${s.id})" class="px-2.5 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1 mx-auto ${feeCair ? 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'}">
                  ${feeCair ? 'Batalkan Cair' : 'Tandai Cair'}
                </button>
              ` : '<span class="text-slate-300">-</span>'}
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;
      safeCreateIcons();
    }

    function toggleStudentFeeStatus(studentId) {
      const s = (spmbStudents || []).find(x => x.id === studentId);
      if (!s) return;

      const feeReguler = parseFloat(agentFeeConfig.feeReguler) || 100000;
      const feeAsec = parseFloat(agentFeeConfig.feeAsec) || 150000;
      const isAsec = /asec/i.test(s.agen || '');

      s.feeCair = !s.feeCair;
      if (s.feeCair) {
        s.feeTglCair = new Date().toISOString().slice(0, 10);
        if (s.feeNominal === undefined) {
          s.feeNominal = isAsec ? feeAsec : feeReguler;
        }
      } else {
        s.feeTglCair = '';
      }

      saveSpmbStudentsData();
      renderAgentTrackingView();
    }

    function renderAgentPayoutTable() {
      const tbody = document.getElementById('agentPayoutTableBody');
      if (!tbody) return;

      if (!agentPayoutsList || agentPayoutsList.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="9" class="py-8 text-center text-slate-400">
              Belum ada riwayat kas keluar pencairan fee agen.
            </td>
          </tr>
        `;
        return;
      }

      let html = '';
      agentPayoutsList.slice().reverse().forEach((p, idx) => {
        html += `
          <tr class="hover:bg-slate-50 transition border-b border-slate-100">
            <td class="py-3 px-3 text-center text-slate-400 font-medium">${idx + 1}</td>
            <td class="py-3 px-3 font-mono font-bold text-purple-900">${p.voucher || '-'}</td>
            <td class="py-3 px-3 font-mono text-slate-600">${p.tgl || '-'}</td>
            <td class="py-3 px-3 font-bold text-slate-900">
              ${p.agen || '-'}
              ${p.isAsec ? '<span class="ml-1 text-[10px] text-purple-600 font-black">ASEC</span>' : ''}
            </td>
            <td class="py-3 px-3 text-center">
              <span class="inline-block px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-bold text-xs">
                ${p.studentCount || 1} Siswa
              </span>
            </td>
            <td class="py-3 px-3 text-right font-mono font-black text-emerald-700">${formatRupiah(p.totalNominal || 0)}</td>
            <td class="py-3 px-3 text-slate-700 font-medium">${p.method || 'Kas Tunai'}</td>
            <td class="py-3 px-3 text-slate-600 text-[11px]">${p.catatan || '-'}</td>
            <td class="py-3 px-3 text-center">
              <div class="flex items-center justify-center gap-1.5">
                <button onclick="openSlipFeeModal(${p.id})" class="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold text-[11px] flex items-center gap-1 transition">
                  <i data-lucide="printer" class="w-3.5 h-3.5"></i> Slip
                </button>
                <button onclick="cancelAgentPayout(${p.id})" class="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition" title="Batalkan Pencairan">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;
      safeCreateIcons();
    }

    function openModalTarifAgent() {
      const inpReg = document.getElementById('inputFeeReguler');
      const inpAsec = document.getElementById('inputFeeAsec');
      if (inpReg) inpReg.value = agentFeeConfig.feeReguler || 100000;
      if (inpAsec) inpAsec.value = agentFeeConfig.feeAsec || 150000;
      openModal('modalTarifAgent');
      safeCreateIcons();
    }

    function saveTarifAgentConfig(e) {
      e.preventDefault();
      const inpReg = document.getElementById('inputFeeReguler');
      const inpAsec = document.getElementById('inputFeeAsec');

      agentFeeConfig.feeReguler = parseFloat(inpReg ? inpReg.value : 100000) || 100000;
      agentFeeConfig.feeAsec = parseFloat(inpAsec ? inpAsec.value : 150000) || 150000;

      saveAgentFeeConfig();
      closeModal('modalTarifAgent');
      renderAgentTrackingView();
      alert("Pengaturan tarif komisi agen & ASEC berhasil disimpan!");
    }

    let activeCairkanStudents = [];

    function openModalCairkanFee(agentKey) {
      const summary = getAgentTrackingSummary();
      const agentData = summary[agentKey];
      if (!agentData) return;

      document.getElementById('cairkanAgentKey').value = agentKey;
      document.getElementById('cairkanAgentName').textContent = `${agentData.name} (${agentData.type})`;
      document.getElementById('cairkanAgentRate').textContent = `${formatRupiah(agentData.tarifPerSiswa)} / siswa`;

      const todayStr = new Date().toISOString().slice(0, 10);
      document.getElementById('inputCairkanTgl').value = todayStr;
      document.getElementById('inputCairkanCatatan').value = `Fee Komisi SPMB - ${agentData.name}`;

      // Siswa yang belum dicairkan
      const eligibleStudents = agentData.students.filter(s => s.statusSiswa !== 'mundur' && !s.feeCair);
      activeCairkanStudents = eligibleStudents;

      const container = document.getElementById('cairkanStudentChecklist');
      if (eligibleStudents.length === 0) {
        container.innerHTML = `<div class="text-xs text-slate-500 py-2 text-center">Semua komisi siswa untuk agen ini telah dicairkan.</div>`;
      } else {
        let chkHtml = '';
        eligibleStudents.forEach(s => {
          const studentFee = s.feeNominal !== undefined ? parseFloat(s.feeNominal) : agentData.tarifPerSiswa;
          chkHtml += `
            <label class="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:bg-purple-50/50 cursor-pointer text-xs">
              <div class="flex items-center gap-2">
                <input type="checkbox" name="cairkanStudentItem" value="${s.id}" data-fee="${studentFee}" checked onchange="updateCairkanCalculation()" class="rounded border-slate-300 text-purple-600 focus:ring-purple-500">
                <span class="font-bold text-slate-800">${s.nama} (${s.prodi})</span>
              </div>
              <span class="font-mono font-bold text-purple-700">${formatRupiah(studentFee)}</span>
            </label>
          `;
        });
        container.innerHTML = chkHtml;
      }

      updateCairkanCalculation();
      openModal('modalCairkanFeeAgent');
      safeCreateIcons();
    }

    function toggleSelectAllCairkanStudents() {
      const chks = document.querySelectorAll('input[name="cairkanStudentItem"]');
      if (!chks || chks.length === 0) return;
      const allChecked = Array.from(chks).every(c => c.checked);
      chks.forEach(c => c.checked = !allChecked);
      updateCairkanCalculation();
    }

    function updateCairkanCalculation() {
      const chks = document.querySelectorAll('input[name="cairkanStudentItem"]:checked');
      let total = 0;
      let count = 0;
      chks.forEach(c => {
        total += parseFloat(c.getAttribute('data-fee')) || 0;
        count++;
      });

      const lblNominal = document.getElementById('lblCairkanTotalNominal');
      const lblCount = document.getElementById('lblCairkanCountSiswa');
      const btnSubmit = document.getElementById('btnSubmitCairkan');

      if (lblNominal) lblNominal.textContent = formatRupiah(total);
      if (lblCount) lblCount.textContent = `${count} siswa terpilih`;
      if (btnSubmit) btnSubmit.disabled = count === 0;
    }

    function submitCairkanFeeAgent(e) {
      e.preventDefault();
      const agentKey = document.getElementById('cairkanAgentKey').value;
      const summary = getAgentTrackingSummary();
      const agentData = summary[agentKey];
      if (!agentData) return;

      const chks = document.querySelectorAll('input[name="cairkanStudentItem"]:checked');
      if (chks.length === 0) {
        alert("Pilih minimal 1 siswa yang akan dicairkan komisi-nya.");
        return;
      }

      const selectedStudentIds = Array.from(chks).map(c => parseInt(c.value));
      const tgl = document.getElementById('inputCairkanTgl').value || new Date().toISOString().slice(0, 10);
      const method = document.getElementById('inputCairkanMetode').value;
      const catatan = document.getElementById('inputCairkanCatatan').value.trim();
      const autoLog = document.getElementById('chkAutoLogPengeluaran').checked;

      let totalNominal = 0;
      const studentNames = [];

      selectedStudentIds.forEach(id => {
        const s = (spmbStudents || []).find(x => x.id === id);
        if (s) {
          s.feeCair = true;
          s.feeTglCair = tgl;
          const fee = s.feeNominal !== undefined ? parseFloat(s.feeNominal) : agentData.tarifPerSiswa;
          s.feeNominal = fee;
          totalNominal += fee;
          studentNames.push(s.nama);
        }
      });

      const voucherNo = `VCR-FEE-${Date.now().toString().slice(-6)}`;
      const payoutId = Date.now();

      const payoutRecord = {
        id: payoutId,
        voucher: voucherNo,
        tgl: tgl,
        agen: agentData.name,
        isAsec: agentData.isAsec,
        studentCount: selectedStudentIds.length,
        studentIds: selectedStudentIds,
        studentNames: studentNames,
        totalNominal: totalNominal,
        method: method,
        catatan: catatan,
        autoLogged: autoLog
      };

      agentPayoutsList.push(payoutRecord);
      saveAgentPayoutsData();
      saveSpmbStudentsData();

      // Catat ke pengeluaran SPMB jika dicentang
      if (autoLog) {
        spmbPengeluaranList.push({
          id: Date.now(),
          tgl: tgl,
          kat: "Fee & Insentif Agen/ASEC",
          desc: `Pencairan Fee ${agentData.type} ${agentData.name} (${selectedStudentIds.length} Siswa: ${studentNames.join(', ')})`,
          nominal: totalNominal,
          verif: method
        });
        saveSpmbPengeluaran();
      }

      closeModal('modalCairkanFeeAgent');
      renderAgentTrackingView();

      // Buka slip pencairan
      openSlipFeeModal(payoutId);
    }

    function cancelAgentPayout(payoutId) {
      const idx = agentPayoutsList.findIndex(p => p.id === payoutId);
      if (idx === -1) return;
      const p = agentPayoutsList[idx];

      if (!confirm(`Batalkan pencairan fee voucher ${p.voucher} sebesar ${formatRupiah(p.totalNominal)}? Status komisi siswa akan dikembalikan ke 'Belum Cair'.`)) return;

      // Kembalikan status siswa
      (p.studentIds || []).forEach(id => {
        const s = (spmbStudents || []).find(x => x.id === id);
        if (s) {
          s.feeCair = false;
          s.feeTglCair = '';
        }
      });
      saveSpmbStudentsData();

      // Hapus dari spmbPengeluaranList jika auto-logged
      if (p.autoLogged) {
        const expIdx = spmbPengeluaranList.findIndex(e => e.kat === "Fee & Insentif Agen/ASEC" && e.desc.includes(p.voucher || p.agen));
        if (expIdx !== -1) {
          spmbPengeluaranList.splice(expIdx, 1);
          saveSpmbPengeluaran();
        }
      }

      agentPayoutsList.splice(idx, 1);
      saveAgentPayoutsData();

      renderAgentTrackingView();
      alert("Pencairan fee berhasil dibatalkan.");
    }

    function openSlipFeeModal(payoutId) {
      const payout = agentPayoutsList.find(p => p.id === payoutId);
      if (!payout) return;

      activeSlipPayoutData = payout;
      const container = document.getElementById('slipFeeAgentPrintArea');
      if (!container) return;

      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const terbilangStr = terbilang(payout.totalNominal) + ' Rupiah';

      let rowsStudent = '';
      (payout.studentNames || []).forEach((name, i) => {
        const s = (spmbStudents || []).find(x => x.nama === name);
        rowsStudent += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
            <td style="padding: 5px; text-align: center;">${i + 1}</td>
            <td style="padding: 5px; font-weight: bold;">${name}</td>
            <td style="padding: 5px; text-align: center;">${s ? s.prodi : '-'}</td>
            <td style="padding: 5px;">${s ? s.sekolah : '-'}</td>
            <td style="padding: 5px; text-align: right; font-family: monospace; font-weight: bold; color: #047857;">
              ${formatRupiah(payout.totalNominal / payout.studentCount)}
            </td>
          </tr>
        `;
      });

      container.innerHTML = `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #0f172a; max-width: 680px; margin: 0 auto; line-height: 1.4;">
          <!-- KOP RESMI SEKOLAH DINAMIS -->
          ${buildOfficialDocumentKopHtml()}

          <!-- JUDUL SLIP -->
          <div style="text-align: center; margin-bottom: 16px;">
            <h2 style="margin: 0; font-size: 14px; font-weight: 900; text-transform: uppercase; text-decoration: underline; letter-spacing: 0.5px;">
              SLIP TANDA TERIMA FEE AGEN / KOORDINATOR ASEC
            </h2>
            <div style="font-size: 10px; color: #64748b; margin-top: 3px;">
              No. Bukti Kas: <strong style="color: #0f172a; font-family: monospace;">${payout.voucher}</strong> | Tanggal: ${payout.tgl}
            </div>
          </div>

          <!-- RINCIAN TRANSAKSI -->
          <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 14px;">
            <tr>
              <td style="width: 150px; padding: 4px 0; color: #475569;">Telah Diterima Dari</td>
              <td style="width: 10px;">:</td>
              <td style="padding: 4px 0; font-weight: bold;">Panitia SPMB 2026/2027 ${kuitansiConfig.sekolah || 'SMK Muhammadiyah Denpasar'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #475569;">Nama Agen / Penerima</td>
              <td>:</td>
              <td style="padding: 4px 0; font-weight: bold; color: #1e3a8a; font-size: 12px;">
                ${payout.agen} ${payout.isAsec ? '(Koordinator ASEC)' : '(Mitra Agen)'}
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #475569;">Alokasi Sumber Dana</td>
              <td>:</td>
              <td style="padding: 4px 0; font-weight: bold;">Dana Pendaftaran Siswa (Biaya Pendaftaran Rp 250.000 / Siswa)</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #475569;">Banyaknya Uang</td>
              <td>:</td>
              <td style="padding: 6px 8px; background: #f8fafc; border: 1px dashed #cbd5e1; font-style: italic; font-weight: bold; color: #047857; text-transform: capitalize;">
                "${terbilangStr}"
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #475569;">Metode Pembayaran</td>
              <td>:</td>
              <td style="padding: 4px 0; font-weight: bold;">${payout.method} | Catatan: ${payout.catatan || '-'}</td>
            </tr>
          </table>

          <!-- DAFTAR SISWA RUJUKAN -->
          <div style="margin-bottom: 16px;">
            <div style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #475569; margin-bottom: 6px;">
              Daftar Siswa Rujukan (${payout.studentCount} Siswa):
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 10px; border: 1px solid #cbd5e1;">
              <thead>
                <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1;">
                  <th style="padding: 5px; text-align: center; width: 30px;">No</th>
                  <th style="padding: 5px; text-align: left;">Nama Siswa</th>
                  <th style="padding: 5px; text-align: center; width: 60px;">Prodi</th>
                  <th style="padding: 5px; text-align: left;">Asal Sekolah</th>
                  <th style="padding: 5px; text-align: right; width: 100px;">Fee (Rp)</th>
                </tr>
              </thead>
              <tbody>
                ${rowsStudent}
              </tbody>
              <tfoot>
                <tr style="background: #ecfdf5; font-weight: bold; border-top: 1px solid #cbd5e1;">
                  <td colspan="4" style="padding: 6px; text-align: right;">TOTAL FEE DITERIMA:</td>
                  <td style="padding: 6px; text-align: right; font-family: monospace; font-size: 12px; color: #047857;">
                    ${formatRupiah(payout.totalNominal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- TANDA TANGAN -->
          <div style="margin-top: 26px; display: flex; justify-content: space-between; text-align: center; font-size: 11px;">
            <div style="width: 180px;">
              <p style="margin: 0 0 45px 0;">Penerima Fee,<br><strong>Agen / Koordinator</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${payout.agen}</p>
              <p style="margin: 2px 0 0 0; font-size: 9px; color: #64748b;">Tanda Tangan & Nama Terang</p>
            </div>
            <div style="width: 180px;">
              <p style="margin: 0 0 45px 0;">${kuitansiConfig.kota || 'Denpasar'}, ${payout.tgl}<br><strong>Bendahara SPMB</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
              <p style="margin: 2px 0 0 0; font-size: 9px; color: #64748b;">NBM. ${kuitansiConfig.nbm || '1.624.125'}</p>
            </div>
          </div>
        </div>
      `;

      openModal('modalSlipFeeAgent');
      safeCreateIcons();
    }

    function printSlipFeeCurrent() {
      const printableArea = document.getElementById('printableArea');
      const slipArea = document.getElementById('slipFeeAgentPrintArea');
      if (!printableArea || !slipArea) return;

      printableArea.innerHTML = slipArea.innerHTML;
      printableArea.classList.remove('hidden');
      window.print();
      setTimeout(() => {
        printableArea.classList.add('hidden');
      }, 1000);
    }

    function printLaporanAgentAsec() {
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      const summary = getAgentTrackingSummary();
      const keys = Object.keys(summary).filter(k => k !== '_mandiri_');
      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      let grandSiswa = 0;
      let grandDanaDaftar = 0;
      let grandHakFee = 0;
      let grandFeeCair = 0;
      let grandFeeBelumCair = 0;
      let grandSisaKas = 0;

      let rowsRekap = '';
      keys.forEach((k, idx) => {
        const item = summary[k];
        const sisaKas = Math.max(0, item.totalDanaPendaftaran - item.totalHakFee);

        grandSiswa += item.siswaAktif;
        grandDanaDaftar += item.totalDanaPendaftaran;
        grandHakFee += item.totalHakFee;
        grandFeeCair += item.feeSudahCair;
        grandFeeBelumCair += item.feeBelumCair;
        grandSisaKas += sisaKas;

        rowsRekap += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 10px;">
            <td style="padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="padding: 6px; font-weight: bold;">${item.name}</td>
            <td style="padding: 6px; text-align: center;">${item.type}</td>
            <td style="padding: 6px; text-align: center; font-weight: bold;">${item.siswaAktif}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace;">${formatRupiah(item.totalDanaPendaftaran)}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #b45309;">${formatRupiah(item.totalHakFee)}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace; color: #047857;">${formatRupiah(item.feeSudahCair)}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace; color: #be123c;">${formatRupiah(item.feeBelumCair)}</td>
            <td style="padding: 6px; text-align: right; font-family: monospace; font-weight: bold; color: #1e40af;">${formatRupiah(sisaKas)}</td>
          </tr>
        `;
      });

      let rowsSiswa = '';
      let sNo = 0;
      (spmbStudents || []).forEach(s => {
        const rawAgen = (s.agen || '').trim();
        if (!rawAgen) return;
        sNo++;
        const isAsec = /asec/i.test(rawAgen);
        const feeDefault = isAsec ? (agentFeeConfig.feeAsec || 150000) : (agentFeeConfig.feeReguler || 100000);
        const fee = s.feeNominal !== undefined ? parseFloat(s.feeNominal) : feeDefault;

        rowsSiswa += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 9px;">
            <td style="padding: 4px; text-align: center;">${sNo}</td>
            <td style="padding: 4px; font-weight: bold;">${s.nama}</td>
            <td style="padding: 4px; text-align: center;">${s.prodi}</td>
            <td style="padding: 4px;">${s.sekolah || '-'}</td>
            <td style="padding: 4px; font-weight: bold; color: #4338ca;">${rawAgen}</td>
            <td style="padding: 4px; text-align: right; font-family: monospace;">${formatRupiah(fee)}</td>
            <td style="padding: 4px; text-align: center; font-weight: bold; color: ${s.feeCair ? '#047857' : '#b45309'};">
              ${s.feeCair ? 'SUDAH CAIR' : 'PENDING'}
            </td>
            <td style="padding: 4px; text-align: center; font-family: monospace;">${s.feeTglCair || '-'}</td>
          </tr>
        `;
      });

      printableArea.innerHTML = `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #0f172a; padding: 24px; max-width: 900px; margin: 0 auto; line-height: 1.4;">
          <!-- KOP RESMI SEKOLAH DINAMIS -->
          ${buildOfficialDocumentKopHtml()}

          <!-- DOKUMEN TITLE -->
          <div style="text-align: center; margin-bottom: 18px;">
            <h2 style="margin: 0; font-size: 14px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; text-decoration: underline;">
              LAPORAN RESMI KINERJA & REALISASI KOMISI AGEN / ASEC SPMB 2026/2027
            </h2>
            <div style="margin-top: 4px; font-size: 10px; color: #475569;">
              Alokasi Sumber Dana: <strong>Biaya Pendaftaran Siswa (Rp 250.000 / Siswa)</strong> | Tanggal Cetak: ${todayStr}
            </div>
          </div>

          <!-- SUMMARY TILES -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px;">
            <div style="border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #64748b; display: block;">Siswa via Agen & ASEC</span>
              <div style="font-size: 16px; font-weight: 900; color: #0f172a; margin-top: 2px;">${grandSiswa} Siswa</div>
            </div>
            <div style="border: 1px solid #10b981; background: #ecfdf5; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #047857; display: block;">Dana Pendaftaran Masuk</span>
              <div style="font-size: 16px; font-weight: 900; color: #065f46; margin-top: 2px;">${formatRupiah(grandDanaDaftar)}</div>
            </div>
            <div style="border: 1px solid #f59e0b; background: #fffbeb; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #b45309; display: block;">Total Hak Komisi (Fee)</span>
              <div style="font-size: 16px; font-weight: 900; color: #92400e; margin-top: 2px;">${formatRupiah(grandHakFee)}</div>
            </div>
            <div style="border: 1px solid #3b82f6; background: #eff6ff; border-radius: 8px; padding: 10px; text-align: center;">
              <span style="font-size: 10px; font-weight: bold; color: #1d4ed8; display: block;">Sisa Kas Bersih Sekolah</span>
              <div style="font-size: 16px; font-weight: 900; color: #1e40af; margin-top: 2px;">${formatRupiah(grandSisaKas)}</div>
            </div>
          </div>

          <!-- BAGIAN 1: REKAPITULASI AGEN -->
          <h4 style="margin: 0 0 6px 0; font-size: 11px; font-weight: 800; text-transform: uppercase;">
            1. Rekapitulasi Perolehan Siswa & Alokasi Komisi per Mitra Agen / ASEC:
          </h4>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #cbd5e1;">
            <thead>
              <tr style="background: #1e293b; color: white; font-size: 9px; text-transform: uppercase;">
                <th style="padding: 6px 4px; text-align: center; width: 25px;">No</th>
                <th style="padding: 6px; text-align: left;">Nama Agen / Tim</th>
                <th style="padding: 6px; text-align: center; width: 110px;">Afiliasi</th>
                <th style="padding: 6px; text-align: center; width: 60px;">Jml Siswa</th>
                <th style="padding: 6px; text-align: right; width: 100px;">Dana Pendaftaran</th>
                <th style="padding: 6px; text-align: right; width: 95px;">Hak Total Fee</th>
                <th style="padding: 6px; text-align: right; width: 90px;">Sudah Cair</th>
                <th style="padding: 6px; text-align: right; width: 90px;">Belum Cair</th>
                <th style="padding: 6px; text-align: right; width: 100px;">Sisa Kas Sekolah</th>
              </tr>
            </thead>
            <tbody>
              ${rowsRekap}
            </tbody>
            <tfoot>
              <tr style="background: #0f172a; color: white; font-weight: bold; font-size: 10px;">
                <td colspan="3" style="padding: 6px; text-align: right;">TOTAL:</td>
                <td style="padding: 6px; text-align: center;">${grandSiswa}</td>
                <td style="padding: 6px; text-align: right; font-family: monospace;">${formatRupiah(grandDanaDaftar)}</td>
                <td style="padding: 6px; text-align: right; font-family: monospace; color: #fde68a;">${formatRupiah(grandHakFee)}</td>
                <td style="padding: 6px; text-align: right; font-family: monospace; color: #86efac;">${formatRupiah(grandFeeCair)}</td>
                <td style="padding: 6px; text-align: right; font-family: monospace; color: #fca5a5;">${formatRupiah(grandFeeBelumCair)}</td>
                <td style="padding: 6px; text-align: right; font-family: monospace; color: #93c5fd;">${formatRupiah(grandSisaKas)}</td>
              </tr>
            </tfoot>
          </table>

          <!-- BAGIAN 2: DAFTAR SISWA RUJUKAN -->
          <h4 style="margin: 0 0 6px 0; font-size: 11px; font-weight: 800; text-transform: uppercase;">
            2. Rincian Siswa Terdaftar via Agen & Status Pencairan Komisi:
          </h4>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: 1px solid #cbd5e1;">
            <thead>
              <tr style="background: #f1f5f9; font-size: 9px; text-transform: uppercase; font-weight: bold;">
                <th style="padding: 5px; text-align: center; width: 25px;">No</th>
                <th style="padding: 5px; text-align: left;">Nama Siswa</th>
                <th style="padding: 5px; text-align: center; width: 50px;">Prodi</th>
                <th style="padding: 5px; text-align: left;">Asal Sekolah</th>
                <th style="padding: 5px; text-align: left; width: 120px;">Agen Perujuk</th>
                <th style="padding: 5px; text-align: right; width: 85px;">Fee (Rp)</th>
                <th style="padding: 5px; text-align: center; width: 80px;">Status Fee</th>
                <th style="padding: 5px; text-align: center; width: 75px;">Tgl Cair</th>
              </tr>
            </thead>
            <tbody>
              ${rowsSiswa || '<tr><td colspan="8" style="padding: 8px; text-align: center; color: #94a3b8;">Belum ada siswa rujukan.</td></tr>'}
            </tbody>
          </table>

          <!-- TANDA TANGAN RESMI -->
          <div style="margin-top: 30px; display: flex; justify-content: space-between; text-align: center; font-size: 11px; page-break-inside: avoid;">
            <div style="width: 210px;">
              <p style="margin: 0 0 50px 0;">Mengetahui,<br><strong>Ketua Panitia SPMB 2026/2027</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.ketuaPanitia || 'Ronny Irvano, S.Kom'}</p>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKetuaPanitia || '1.624.125'}</p>
            </div>
            <div style="width: 210px;">
              <p style="margin: 0 0 50px 0;">${kuitansiConfig.kota || 'Denpasar'}, ${todayStr}<br><strong>Bendahara SPMB / Kasir</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.bendahara || 'Siti Kurnia Ningsih, S.Kom'}</p>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbm || '1.624.125'}</p>
            </div>
            <div style="width: 210px;">
              <p style="margin: 0 0 50px 0;">Menyetujui,<br><strong>Kepala ${kuitansiConfig.sekolah || 'SMK Muhammadiyah Denpasar'}</strong></p>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${kuitansiConfig.kepalaSekolah || 'DM. Edy Suprayitno, S.Pd.,Gr'}</p>
              <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">NBM. ${kuitansiConfig.nbmKepalaSekolah || '1.197.982'}</p>
            </div>
          </div>
        </div>
      `;

      printableArea.classList.remove('hidden');
      window.print();
      setTimeout(() => {
        printableArea.classList.add('hidden');
      }, 1000);
    }

    function exportAgentReportCSV() {
      const summary = getAgentTrackingSummary();
      const keys = Object.keys(summary).filter(k => k !== '_mandiri_');

      let csvContent = '\uFEFF';
      csvContent += 'LAPORAN REKAPITULASI KOMISI FEE AGEN DAN ASEC SPMB 2026/2027\r\n';
      csvContent += `${kuitansiConfig.sekolah || 'SMK MUHAMMADIYAH DENPASAR'}\r\n\r\n`;

      csvContent += '1. REKAPITULASI AGEN\r\n';
      csvContent += 'No,Nama Agen,Afiliasi,Jml Siswa,Dana Pendaftaran (Rp),Hak Total Fee (Rp),Sudah Dicairkan (Rp),Belum Dicairkan (Rp),Sisa Kas Bersih Sekolah (Rp)\r\n';

      keys.forEach((k, idx) => {
        const item = summary[k];
        const sisa = Math.max(0, item.totalDanaPendaftaran - item.totalHakFee);
        csvContent += `"${idx + 1}","${item.name}","${item.type}",${item.siswaAktif},${item.totalDanaPendaftaran},${item.totalHakFee},${item.feeSudahCair},${item.feeBelumCair},${sisa}\r\n`;
      });

      csvContent += '\r\n2. RINCIAN SISWA RUJUKAN\r\n';
      csvContent += 'No,Nama Siswa,Prodi,Asal Sekolah,Agen Perujuk,Fee Agen (Rp),Status Fee,Tanggal Cair\r\n';

      let sNo = 0;
      (spmbStudents || []).forEach(s => {
        const rawAgen = (s.agen || '').trim();
        if (!rawAgen) return;
        sNo++;
        const isAsec = /asec/i.test(rawAgen);
        const feeDefault = isAsec ? (agentFeeConfig.feeAsec || 150000) : (agentFeeConfig.feeReguler || 100000);
        const fee = s.feeNominal !== undefined ? parseFloat(s.feeNominal) : feeDefault;
        csvContent += `"${sNo}","${s.nama}","${s.prodi}","${s.sekolah || '-'}","${rawAgen}",${fee},"${s.feeCair ? 'Sudah Cair' : 'Belum Cair'}","${s.feeTglCair || '-'}"\r\n`;
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Laporan_Fee_Agen_ASEC_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // ==========================================
    // DATA & MODUL ASEC 2027 (SPORT, ART & ENTREPRENEURSHIP SMP SE-BALI)
    // ==========================================
    // ==========================================
    // MODUL STRATEGIS: ASEC 2027 (AJANG SPORT, ART, ENTREPRENEUR TINGKAT SMP SE-BALI)
    // DENGAN SINKRONISASI OTOMATIS KE MASTER DATA PRODI (DKV, KUL, HTL)
    // ==========================================
    // ==========================================
    // KONFIGURASI NAMA KOMPETISI & KOP SURAT ASEC (DINAMIS & TAHUNAN)
    // ==========================================
    const defaultAsecConfig = {
      namaKompetisi: "Ayodhya Sport, Art & Entrepreneurship Competition (ASEC)",
      singkatan: "SKeMSA ASEC",
      tahunEvent: "2027",
      tahunAjaran: "2026/2027",
      subTema: "Ajang Prestasi & Talenta Sport, Art & Entrepreneurship SMP se-Bali",
      deskripsi: "Pusat manajemen peserta lomba tingkat SMP se-Bali: <strong>Sport (Futsal Cup)</strong>, <strong>Art (Fruit Carving Boga & Desain Poster Digital DKV)</strong>, dan <strong>Entrepreneurship (Business Pitching)</strong>. Pemenang dianugerahi <strong>Golden Ticket SKeMSA</strong> dengan integrasi langsung ke pendaftaran SPMB.",
      useSchoolKop: true,
      kopYayasan: "MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL",
      kopSekolah: "SMK MUHAMMADIYAH DENPASAR",
      kopAkreditasi: 'TERAKREDITASI "A" (UNGGUL)  NSS/NPSN: 69987343',
      kopAlamat: "Jl. Batanta No. 80, Kota Denpasar - Bali 80113",
      kopKontak: "Telp: 851-1930-8504 Https://smkmuhdps.sch.id",
      kopKota: "Denpasar",
      ketuaPanitia: "Ronny Irvano, S.Kom",
      nbmKetuaPanitia: "1.624.125",
      jabatanKetua: "Ketua Panitia ASEC & SPMB",
      kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr",
      nbmKepalaSekolah: "1.197.982"
    };

    let asecConfig = (() => {
      try {
        const saved = localStorage.getItem('smkm_asec_config');
        if (saved) {
          const parsed = JSON.parse(saved);
          return Object.assign({}, defaultAsecConfig, parsed);
        }
      } catch (e) {
        console.warn("Gagal membaca smkm_asec_config:", e);
      }
      return Object.assign({}, defaultAsecConfig);
    })();

    function saveAsecConfigData() {
      try {
        localStorage.setItem('smkm_asec_config', JSON.stringify(asecConfig));
      } catch (e) {
        console.warn("Gagal menyimpan smkm_asec_config:", e);
      }
    }

    function applyAsecConfigToUI() {
      if (!asecConfig) return;

      const nama = asecConfig.namaKompetisi || defaultAsecConfig.namaKompetisi;
      const singkatan = asecConfig.singkatan || defaultAsecConfig.singkatan;
      const tahun = asecConfig.tahunEvent || defaultAsecConfig.tahunEvent;
      const ajaran = asecConfig.tahunAjaran || defaultAsecConfig.tahunAjaran;
      const subTema = asecConfig.subTema || defaultAsecConfig.subTema;
      const deskripsi = asecConfig.deskripsi || defaultAsecConfig.deskripsi;

      // 1. Navigation Tab
      const tabNav = document.getElementById('tabNavAsecTitle');
      if (tabNav) tabNav.textContent = `Event ${singkatan}`;
      const quickNav = document.getElementById('quickNavAsecTitle');
      if (quickNav) quickNav.textContent = `Event ${singkatan} ${tahun}`;

      // 2. View Header
      const elBadgeSub = document.getElementById('asecBadgeSub');
      if (elBadgeSub) elBadgeSub.textContent = subTema;
      const elTagline = document.getElementById('asecHeaderTagline');
      if (elTagline) elTagline.textContent = `${singkatan} ${tahun}`;
      const elTitle = document.getElementById('asecHeaderTitle');
      if (elTitle) elTitle.textContent = `TRACKER PESERTA & PIPELINE SISWA BARU ${singkatan.toUpperCase()} ${tahun}`;
      const elDesc = document.getElementById('asecHeaderDesc');
      if (elDesc) elDesc.innerHTML = deskripsi;

      // 3. Strategy Banner
      const elStrategy = document.getElementById('asecStrategyTitle');
      if (elStrategy) elStrategy.textContent = `Konsep Rencana Strategi ${singkatan} ${tahun}: ${subTema}`;
      const elGtBadge = document.getElementById('asecGoldenTicketBadge');
      if (elGtBadge) elGtBadge.innerHTML = `<i data-lucide="ticket" class="w-3 h-3"></i> Pemenang Diberikan Golden Ticket ${singkatan}`;

      // 4. KPI Card
      const elKpiTicket = document.getElementById('lblKpiTicketTitle');
      if (elKpiTicket) elKpiTicket.textContent = `Golden Ticket ${singkatan}`;

      // 5. Modals
      const elModalTitle = document.getElementById('modalAsecTitle');
      if (elModalTitle) elModalTitle.textContent = `Form Peserta ${singkatan} ${tahun}`;
      const elClaimSub = document.getElementById('modalClaimSubtitle');
      if (elClaimSub) elClaimSub.textContent = `Pendaftaran otomatis siswa baru dari ajang ${singkatan} ${tahun}.`;
      const elClaimCard = document.getElementById('claimAsecCardHeader');
      if (elClaimCard) elClaimCard.textContent = `GOLDEN TICKET ${singkatan.toUpperCase()} ${tahun}`;

      safeCreateIcons();
    }

    function openModalEditAsecConfig() {
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };

      setVal('inputAsecNamaKompetisi', asecConfig.namaKompetisi || defaultAsecConfig.namaKompetisi);
      setVal('inputAsecSingkatan', asecConfig.singkatan || defaultAsecConfig.singkatan);
      setVal('inputAsecTahunEvent', asecConfig.tahunEvent || defaultAsecConfig.tahunEvent);
      setVal('inputAsecTahunAjaran', asecConfig.tahunAjaran || defaultAsecConfig.tahunAjaran);
      setVal('inputAsecSubTema', asecConfig.subTema || defaultAsecConfig.subTema);
      setVal('inputAsecDeskripsi', asecConfig.deskripsi || defaultAsecConfig.deskripsi);

      // KOP Info
      setVal('inputAsecKopYayasan', asecConfig.kopYayasan || kuitansiConfig.yayasan || defaultAsecConfig.kopYayasan);
      setVal('inputAsecKopSekolah', asecConfig.kopSekolah || kuitansiConfig.sekolah || defaultAsecConfig.kopSekolah);
      setVal('inputAsecKopAkreditasi', asecConfig.kopAkreditasi || kuitansiConfig.akreditasi || defaultAsecConfig.kopAkreditasi);
      setVal('inputAsecKopAlamat', asecConfig.kopAlamat || kuitansiConfig.alamat || defaultAsecConfig.kopAlamat);
      setVal('inputAsecKopKontak', asecConfig.kopKontak || kuitansiConfig.kontak || defaultAsecConfig.kopKontak);
      setVal('inputAsecKopKota', asecConfig.kopKota || kuitansiConfig.kota || defaultAsecConfig.kopKota);

      // Penandatangan
      setVal('inputAsecKetuaPanitia', asecConfig.ketuaPanitia || kuitansiConfig.ketuaPanitia || defaultAsecConfig.ketuaPanitia);
      setVal('inputAsecNbmKetua', asecConfig.nbmKetuaPanitia || kuitansiConfig.nbmKetuaPanitia || defaultAsecConfig.nbmKetuaPanitia);
      setVal('inputAsecJabatanKetua', asecConfig.jabatanKetua || defaultAsecConfig.jabatanKetua);
      setVal('inputAsecKepalaSekolah', asecConfig.kepalaSekolah || kuitansiConfig.kepalaSekolah || defaultAsecConfig.kepalaSekolah);
      setVal('inputAsecNbmKepala', asecConfig.nbmKepalaSekolah || kuitansiConfig.nbmKepalaSekolah || defaultAsecConfig.nbmKepalaSekolah);

      openModal('modalEditAsecConfig');
      safeCreateIcons();
    }

    function saveAsecConfig(e) {
      if (e && e.preventDefault) e.preventDefault();

      const getVal = (id, def) => {
        const el = document.getElementById(id);
        return (el && el.value.trim()) ? el.value.trim() : def;
      };

      asecConfig.namaKompetisi = getVal('inputAsecNamaKompetisi', defaultAsecConfig.namaKompetisi);
      asecConfig.singkatan = getVal('inputAsecSingkatan', defaultAsecConfig.singkatan);
      asecConfig.tahunEvent = getVal('inputAsecTahunEvent', defaultAsecConfig.tahunEvent);
      asecConfig.tahunAjaran = getVal('inputAsecTahunAjaran', defaultAsecConfig.tahunAjaran);
      asecConfig.subTema = getVal('inputAsecSubTema', defaultAsecConfig.subTema);
      asecConfig.deskripsi = getVal('inputAsecDeskripsi', defaultAsecConfig.deskripsi);

      asecConfig.kopYayasan = getVal('inputAsecKopYayasan', defaultAsecConfig.kopYayasan);
      asecConfig.kopSekolah = getVal('inputAsecKopSekolah', defaultAsecConfig.kopSekolah);
      asecConfig.kopAkreditasi = getVal('inputAsecKopAkreditasi', defaultAsecConfig.kopAkreditasi);
      asecConfig.kopAlamat = getVal('inputAsecKopAlamat', defaultAsecConfig.kopAlamat);
      asecConfig.kopKontak = getVal('inputAsecKopKontak', defaultAsecConfig.kopKontak);
      asecConfig.kopKota = getVal('inputAsecKopKota', defaultAsecConfig.kopKota);

      asecConfig.ketuaPanitia = getVal('inputAsecKetuaPanitia', defaultAsecConfig.ketuaPanitia);
      asecConfig.nbmKetuaPanitia = getVal('inputAsecNbmKetua', defaultAsecConfig.nbmKetuaPanitia);
      asecConfig.jabatanKetua = getVal('inputAsecJabatanKetua', defaultAsecConfig.jabatanKetua);
      asecConfig.kepalaSekolah = getVal('inputAsecKepalaSekolah', defaultAsecConfig.kepalaSekolah);
      asecConfig.nbmKepalaSekolah = getVal('inputAsecNbmKepala', defaultAsecConfig.nbmKepalaSekolah);

      saveAsecConfigData();
      applyAsecConfigToUI();
      renderAsecEventView();
      closeModal('modalEditAsecConfig');
      alert(`Pengaturan Kompetisi & KOP ASEC (${asecConfig.singkatan} ${asecConfig.tahunEvent}) berhasil disimpan!`);
    }

    function syncAsecKopFromSchool() {
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
      };
      setVal('inputAsecKopYayasan', kuitansiConfig.yayasan || defaultKuitansiConfig.yayasan);
      setVal('inputAsecKopSekolah', kuitansiConfig.sekolah || defaultKuitansiConfig.sekolah);
      setVal('inputAsecKopAkreditasi', kuitansiConfig.akreditasi || defaultKuitansiConfig.akreditasi);
      setVal('inputAsecKopAlamat', kuitansiConfig.alamat || defaultKuitansiConfig.alamat);
      setVal('inputAsecKopKontak', kuitansiConfig.kontak || defaultKuitansiConfig.kontak);
      setVal('inputAsecKopKota', kuitansiConfig.kota || defaultKuitansiConfig.kota);
      setVal('inputAsecKetuaPanitia', kuitansiConfig.ketuaPanitia || defaultKuitansiConfig.ketuaPanitia);
      setVal('inputAsecNbmKetua', kuitansiConfig.nbmKetuaPanitia || defaultKuitansiConfig.nbmKetuaPanitia);
      setVal('inputAsecKepalaSekolah', kuitansiConfig.kepalaSekolah || defaultKuitansiConfig.kepalaSekolah);
      setVal('inputAsecNbmKepala', kuitansiConfig.nbmKepalaSekolah || defaultKuitansiConfig.nbmKepalaSekolah);
      alert("Data KOP dan Penandatangan berhasil disinkronkan dari profil master KOP sekolah!");
    }

    function resetAsecConfigDefault() {
      if (!confirm("Kembalikan seluruh identitas kompetisi dan KOP ASEC ke pengaturan standar awal?")) return;
      asecConfig = Object.assign({}, defaultAsecConfig);
      saveAsecConfigData();
      openModalEditAsecConfig();
      applyAsecConfigToUI();
      renderAsecEventView();
    }

    function buildAsecDocumentKopHtml() {
      const showLogoLeft = kuitansiConfig.showLogo !== false;
      const logoLeftUrl = kuitansiConfig.logoUrl || "logo-smk.png";
      const showLogoRight = kuitansiConfig.showRightLogo !== false;
      const logoRightUrl = kuitansiConfig.logoRightUrl || "logo-dikdasmen.svg";

      const leftLogoHtml = (showLogoLeft && logoLeftUrl)
        ? `<div style="width: 75px; text-align: center; flex-shrink: 0;"><img src="${logoLeftUrl}" alt="Logo Sekolah" style="width: 60px; height: 60px; object-fit: contain; margin: 0 auto; display: block;" onerror="this.style.display='none';"></div>`
        : `<div style="width: 75px; flex-shrink: 0;"></div>`;

      const rightLogoHtml = (showLogoRight && logoRightUrl)
        ? `<div style="width: 75px; text-align: center; flex-shrink: 0;"><img src="${logoRightUrl}" alt="Logo Majelis" style="width: 60px; height: 60px; object-fit: contain; margin: 0 auto; display: block;" onerror="this.style.display='none';"></div>`
        : `<div style="width: 75px; flex-shrink: 0;"></div>`;

      const yayasan = (asecConfig && asecConfig.kopYayasan) ? asecConfig.kopYayasan : (kuitansiConfig.yayasan || 'MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL');
      const sekolah = (asecConfig && asecConfig.kopSekolah) ? asecConfig.kopSekolah : (kuitansiConfig.sekolah || 'SMK MUHAMMADIYAH DENPASAR');
      const akreditasi = (asecConfig && asecConfig.kopAkreditasi) ? asecConfig.kopAkreditasi : (kuitansiConfig.akreditasi || 'TERAKREDITASI "A" (UNGGUL)  NSS/NPSN: 69987343');
      const alamat = (asecConfig && asecConfig.kopAlamat) ? asecConfig.kopAlamat : (kuitansiConfig.alamat || 'Jl. Batanta No. 80, Kota Denpasar - Bali 80113');
      const kontak = (asecConfig && asecConfig.kopKontak) ? asecConfig.kopKontak : (kuitansiConfig.kontak || 'Telp: 851-1930-8504 Https://smkmuhdps.sch.id');

      return `
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 3px double #0f172a; padding-bottom: 12px; margin-bottom: 16px;">
          ${leftLogoHtml}
          <div style="flex: 1; text-align: center; padding: 0 10px;">
            <h3 style="margin: 0; font-size: 13px; font-weight: 800; color: #047857; letter-spacing: 0.5px; text-transform: uppercase;">${yayasan}</h3>
            <h1 style="margin: 3px 0; font-size: 20px; font-weight: 900; color: #0f172a; letter-spacing: 1px;">${sekolah}</h1>
            <p style="margin: 0; font-size: 10px; font-weight: 700; color: #1e3a8a;">${akreditasi} | Kelompok Teknologi, Rekayasa & Seni Budaya</p>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #475569;">${alamat} | ${kontak}</p>
          </div>
          ${rightLogoHtml}
        </div>
      `;
    }

    const defaultAsecEventList = [];
    const LEGACY_DUMMY_ASEC_NAMES = new Set([
      "Tim Futsal Spensa A", "Tim Futsal Spentri", "Tim Mentari Jaya", "Garuda Muda Spentu",
      "Gryffindor Futsal", "Matsandesa Futsal", "Ni Putu Ayu Maharani", "Kadek Dwi Lestari",
      "Chelsea Amanda", "I Komang Yogi Pratama", "I Gede Arya Wijaya", "Ni Made Cindy Kartika",
      "Rizky Ramadhan", "Tim Creative Spensix", "Green Entrepreneur Club", "Eco Craft Team"
    ]);

    let asecEventList = (() => {
      try {
        const saved = localStorage.getItem('smkm_asec_event_list');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const cleaned = parsed.filter(item => !LEGACY_DUMMY_ASEC_NAMES.has(String(item.peserta || '').trim()));
            if (cleaned.length !== parsed.length) {
              try { localStorage.setItem('smkm_asec_event_list', JSON.stringify(cleaned)); } catch (e) {}
            }
            return cleaned;
          }
        }
      } catch (e) {
        console.warn("Gagal membaca smkm_asec_event_list:", e);
      }
      return [];
    })();

    function clearGhostHutangHpp() {
      const roSeragam = Array.isArray(requestOrderList) ? requestOrderList.filter(ro => ro.kategori === 'Seragam') : [];
      const notaList = typeof getSeragamNotaTagihanList === 'function' ? getSeragamNotaTagihanList() : [];
      const rincian = [
        ...roSeragam.map(r => `- RO Seragam: ${r.id} (${formatRupiah(r.totalBiaya || (r.biayaSatuan * r.qty) || 0)})`),
        ...notaList.map(n => `- Nota Stok Sistem Seragam: ${n.id} (${formatRupiah(n.totalTagihan)})`)
      ];
      const msg = rincian.length > 0
        ? `Ditemukan sumber Hutang HPP tersimpan di browser:\n${rincian.join('\n')}\n\nHapus data sisa RO/Nota Seragam ini agar Hutang HPP kembali Rp 0?`
        : `Bersihkan sisa data RO/Nota Seragam yang tersimpan di browser agar Hutang HPP menjadi Rp 0?`;
      if (!confirm(msg)) return;

      // 1. Bersihkan RO kategori Seragam
      if (Array.isArray(requestOrderList)) {
        requestOrderList = requestOrderList.filter(ro => ro.kategori !== 'Seragam');
        saveRequestOrderList();
      }
      // 2. Bersihkan nota stokMasuk tersisa di localStorage Sistem Seragam
      try {
        const key = (typeof SMKM_SHARED_CONFIG !== 'undefined' && SMKM_SHARED_CONFIG.storageKeys && SMKM_SHARED_CONFIG.storageKeys.seragamState)
          ? SMKM_SHARED_CONFIG.storageKeys.seragamState
          : 'smkm_seragam_state_v1';
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.stokMasuk)) {
            parsed.stokMasuk = [];
            localStorage.setItem(key, JSON.stringify(parsed));
          }
        }
      } catch (e) {}

      if (typeof renderRequestOrderTable === 'function') renderRequestOrderTable();
      if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();
      alert('Sisa data RO & Nota Stok Seragam berhasil dibersihkan. Hutang HPP kini Rp 0.');
    }

    function saveAsecEventData() {
      try {
        localStorage.setItem('smkm_asec_event_list', JSON.stringify(asecEventList));
      } catch (e) {
        console.warn("Gagal menyimpan smkm_asec_event_list:", e);
      }
    }

    // Helper sinkronisasi aktif ke Master Data Prodi
    function getAsecMasterProdi(prodiKey) {
      const p = prodiKey || 'DKV';
      if (typeof masterProdi !== 'undefined' && masterProdi[p]) {
        return masterProdi[p];
      }
      if (typeof defaultMasterProdi !== 'undefined' && defaultMasterProdi[p]) {
        return defaultMasterProdi[p];
      }
      return { pendaftaran: 250000, gedung: 1300000, spp: 300000, alat: 400000, seragam: 2100000, upp: 700000 };
    }

    function updateAsecModalMasterFeePreview() {
      const prodi = document.getElementById('formAsecProdiMinat')?.value || 'DKV';
      const m = getAsecMasterProdi(prodi);
      const gedungVal = Number(m.gedung || 1300000);
      const pendVal = Number(m.pendaftaran || 250000);

      const elBtnFillGedung = document.getElementById('btnAsecFillMasterGedung');
      if (elBtnFillGedung) elBtnFillGedung.textContent = `Set Master Gedung (${formatRupiah(gedungVal)})`;

      const elBtnFillPend = document.getElementById('btnAsecFillMasterPend');
      if (elBtnFillPend) elBtnFillPend.textContent = `Bebas Formulir (${formatRupiah(pendVal)})`;

      calculateAsecRewardTotal();
    }

    function setAsecNominalToMasterGedung() {
      const prodi = document.getElementById('formAsecProdiMinat')?.value || 'DKV';
      const m = getAsecMasterProdi(prodi);
      const inp = document.getElementById('formAsecHadiahNominal');
      if (inp) {
        inp.value = Number(m.gedung || 1300000);
        calculateAsecRewardTotal();
      }
    }

    function setAsecFormulirToMaster() {
      const prodi = document.getElementById('formAsecProdiMinat')?.value || 'DKV';
      const m = getAsecMasterProdi(prodi);
      const inp = document.getElementById('formAsecHadiahFormulir');
      if (inp) {
        inp.value = Number(m.pendaftaran || 250000);
        calculateAsecRewardTotal();
      }
    }

    function setAsecNominalValue(val) {
      const inp = document.getElementById('formAsecHadiahNominal');
      if (inp) {
        inp.value = Number(val);
        calculateAsecRewardTotal();
      }
    }

    function setAsecFormulirValue(val) {
      const inp = document.getElementById('formAsecHadiahFormulir');
      if (inp) {
        inp.value = Number(val);
        calculateAsecRewardTotal();
      }
    }

    function calculateAsecRewardTotal() {
      const inpHadiah = document.getElementById('formAsecHadiahNominal');
      const inpFormulir = document.getElementById('formAsecHadiahFormulir');
      const valHadiah = (inpHadiah && inpHadiah.value !== '') ? Number(inpHadiah.value) : 0;
      const valFormulir = (inpFormulir && inpFormulir.value !== '') ? Number(inpFormulir.value) : 0;
      const total = valHadiah + valFormulir;
      const elTotal = document.getElementById('asecRewardTotalPreview');
      if (elTotal) elTotal.textContent = formatRupiah(total);
    }

    function updateClaimAsecLivePreview() {
      const inpHadiah = document.getElementById('claimAsecInputHadiahNominal');
      const inpFormulir = document.getElementById('claimAsecInputFormulir');
      const valHadiah = (inpHadiah && inpHadiah.value !== '') ? Number(inpHadiah.value) : 0;
      const valFormulir = (inpFormulir && inpFormulir.value !== '') ? Number(inpFormulir.value) : 0;
      const total = valHadiah + valFormulir;
      const elLiveTotal = document.getElementById('claimAsecLiveTotal');
      if (elLiveTotal) elLiveTotal.textContent = formatRupiah(total);
    }

    function handleAsecHadiahTipeRadioChange() {
      const radGedung = document.getElementById('hadiahTipeGedung');
      const prodi = document.getElementById('formAsecProdiMinat')?.value || 'DKV';
      const m = getAsecMasterProdi(prodi);
      const inpHadiah = document.getElementById('formAsecHadiahNominal');
      const inpFormulir = document.getElementById('formAsecHadiahFormulir');

      if (radGedung && radGedung.checked) {
        if (inpHadiah) inpHadiah.value = Number(m.gedung || 1300000);
        if (inpFormulir) inpFormulir.value = Number(m.pendaftaran || 250000);
      } else {
        if (inpHadiah && (!inpHadiah.value || Number(inpHadiah.value) === 0)) inpHadiah.value = 1000000;
        if (inpFormulir && !inpFormulir.value) inpFormulir.value = Number(m.pendaftaran || 250000);
      }
      calculateAsecRewardTotal();
    }

    function resetAsecEventDefault() {
      if (!confirm("Muat ulang seluruh data contoh 16 peserta lomba ASEC 2027 (Sport, Art, Entrepreneur SMP se-Bali)?")) return;
      asecEventList = JSON.parse(JSON.stringify(defaultAsecEventList));
      saveAsecEventData();
      renderAsecEventView();
      alert("Data peserta ASEC 2027 berhasil di-reset ke standar awal!");
    }

    // =========================================================================
    // JENIS LOMBA EVENT ASEC (EDITABLE: TAMBAH, EDIT JUDUL/DESKRIPSI, HAPUS)
    // =========================================================================
    const ASEC_LOMBA_STORAGE_KEY = 'smkm_asec_lomba_cards_v1';
    const DEFAULT_ASEC_LOMBA_CARDS = [
      { id: 1, kategori: 'Sport', judul: 'Ajang Sport (Futsal Cup)', deskripsi: 'Turnamen futsal antar-SMP se-Bali. Membangun sportivitas, mental juara, dan menjaring bibit atlet muda berprestasi untuk tim SKeMSA.' },
      { id: 2, kategori: 'Art', judul: 'Ajang Art (Kuliner & Poster DKV)', deskripsi: 'Kompetisi Fruit Carving Boga (Kreativitas Tata Boga / Kuliner) & Desain Poster Digital DKV unjuk keahlian visual grafis siswa SMP se-Bali.' },
      { id: 3, kategori: 'Entrepreneur', judul: 'Entrepreneur (Business Pitching)', deskripsi: 'Ajang presentasi ide usaha & wirausaha kreatif SMP. Mendorong jiwa wirausahawan muda yang relevan dengan pembelajaran vokasi SMK.' }
    ];

    let asecLombaCards = (() => {
      try {
        const raw = localStorage.getItem(ASEC_LOMBA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      return JSON.parse(JSON.stringify(DEFAULT_ASEC_LOMBA_CARDS));
    })();

    function saveAsecLombaCards() {
      try { localStorage.setItem(ASEC_LOMBA_STORAGE_KEY, JSON.stringify(asecLombaCards)); } catch (e) {}
    }

    function renderAsecLombaCards() {
      const grid = document.getElementById('asecLombaCardsGrid');
      if (!grid) return;
      if (asecLombaCards.length === 0) {
        grid.innerHTML = `<div class="md:col-span-3 p-4 bg-white/80 rounded-xl border border-dashed border-amber-300 text-center text-xs text-slate-500">Belum ada jenis lomba. Klik <strong>+ Tambah Jenis Lomba</strong> untuk menambahkan cabang lomba baru.</div>`;
      } else {
        grid.innerHTML = asecLombaCards.map((item, idx) => `
          <div class="p-3 bg-white rounded-xl border border-amber-200/80 shadow-2xs space-y-2 flex flex-col">
            <div class="flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-md bg-amber-100 text-amber-800 font-black text-[10px] flex items-center justify-center shrink-0">${idx + 1}</span>
              <input type="text" value="${String(item.judul || '').replace(/"/g, '&quot;')}" oninput="updateAsecLombaCard(${idx}, 'judul', this.value)" placeholder="Nama Jenis Lomba..." class="flex-1 min-w-0 font-extrabold text-amber-950 text-xs px-1.5 py-0.5 border border-transparent hover:border-amber-200 focus:border-amber-400 focus:bg-amber-50/30 rounded-lg focus:outline-none">
              <button type="button" onclick="deleteAsecLombaCard(${idx})" class="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition shrink-0" title="Hapus Jenis Lomba">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-[9.5px] font-bold text-slate-400 uppercase">Kategori:</span>
              <input type="text" value="${String(item.kategori || '').replace(/"/g, '&quot;')}" oninput="updateAsecLombaCard(${idx}, 'kategori', this.value)" placeholder="Sport / Art / dll" class="w-28 text-[10.5px] font-bold text-indigo-700 bg-indigo-50/60 px-2 py-0.5 rounded-md border border-indigo-200/70 focus:outline-none focus:border-indigo-400">
            </div>
            <textarea rows="3" oninput="updateAsecLombaCard(${idx}, 'deskripsi', this.value)" placeholder="Deskripsi singkat cabang lomba..." class="w-full text-[11px] text-slate-600 leading-relaxed p-1.5 border border-slate-100 hover:border-amber-200 focus:border-amber-400 rounded-lg focus:outline-none resize-none bg-slate-50/50 focus:bg-white">${item.deskripsi || ''}</textarea>
          </div>
        `).join('');
      }

      // Sinkronkan datalist cabang lomba pada form peserta ASEC
      const dl = document.getElementById('asecCabangSuggestions');
      if (dl) {
        dl.innerHTML = asecLombaCards.map(c => `<option value="${String(c.judul || '').replace(/"/g, '&quot;')}">${c.judul} (${c.kategori || 'Umum'})</option>`).join('');
      }
      safeCreateIcons();
    }

    function addAsecLombaCard() {
      asecLombaCards.push({
        id: Date.now(),
        kategori: 'Umum',
        judul: 'Jenis Lomba Baru',
        deskripsi: 'Deskripsi singkat lomba dan kriteria peserta.'
      });
      saveAsecLombaCards();
      renderAsecLombaCards();
    }

    function updateAsecLombaCard(idx, field, val) {
      if (!asecLombaCards[idx]) return;
      asecLombaCards[idx][field] = val;
      saveAsecLombaCards();
      const dl = document.getElementById('asecCabangSuggestions');
      if (dl && (field === 'judul' || field === 'kategori')) {
        dl.innerHTML = asecLombaCards.map(c => `<option value="${String(c.judul || '').replace(/"/g, '&quot;')}">${c.judul} (${c.kategori || 'Umum'})</option>`).join('');
      }
    }

    function deleteAsecLombaCard(idx) {
      const item = asecLombaCards[idx];
      if (!item) return;
      if (!confirm(`Hapus jenis lomba "${item.judul}"?`)) return;
      asecLombaCards.splice(idx, 1);
      saveAsecLombaCards();
      renderAsecLombaCards();
    }

    // Render Utama View ASEC
    function renderAsecEventView() {
      renderAsecLombaCards();
      // 0. Update UI dari Config
      if (typeof applyAsecConfigToUI === 'function') applyAsecConfigToUI();

      // 1. Hitung Statistik KPI
      const totalPeserta = asecEventList.length;
      const futsalCount = asecEventList.filter(x => x.kat === 'Sport').length;
      const artCount = asecEventList.filter(x => x.kat === 'Art').length;
      const entrCount = asecEventList.filter(x => x.kat === 'Entrepreneur').length;

      const smpSet = new Set(asecEventList.map(x => (x.smp || '').trim()).filter(Boolean));
      const goldenTicketCount = asecEventList.filter(x => x.tiket === 'Ya').length;
      const claimedCount = asecEventList.filter(x => x.claimedToSpmb).length;

      const setText = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };

      // Set KPI cards (support both kpiAsec and statAsec IDs)
      setText('kpiAsecTotalPeserta', totalPeserta);
      setText('statAsecTotalPeserta', totalPeserta);
      setText('statAsecSubPeserta', `Sport: ${futsalCount} | Art: ${artCount} | Entr: ${entrCount}`);

      setText('kpiAsecTotalSmp', smpSet.size);
      setText('statAsecTotalSmp', smpSet.size);

      setText('kpiAsecGoldenTicket', goldenTicketCount);
      setText('statAsecTotalTiket', goldenTicketCount);

      setText('kpiAsecClaimedSpmb', claimedCount);
      setText('statAsecTotalClosing', claimedCount);
      setText('statAsecSubClosing', `${claimedCount} Siswa Terdaftar di SPMB`);

      setText('kpiAsecSubFutsal', `${futsalCount} Tim`);
      setText('kpiAsecSubArt', `${artCount} Siswa`);
      setText('kpiAsecSubEntr', `${entrCount} Tim`);

      const pctClosing = goldenTicketCount > 0 ? Math.round((claimedCount / goldenTicketCount) * 100) : 0;
      setText('kpiAsecClosingPct', `${pctClosing}% Closing`);

      // 2. Render Tabel Peserta
      applyAsecFilters();
    }

    function applyAsecFilters() {
      const q = (document.getElementById('inputAsecSearch')?.value || '').trim().toLowerCase();
      const filterCabang = document.getElementById('filterAsecCabang')?.value || 'all';
      const filterKat = document.getElementById('filterAsecKat')?.value || 'all';
      const filterTiket = document.getElementById('filterAsecTiket')?.value || 'all';
      const filterMinat = document.getElementById('filterAsecMinat')?.value || 'all';

      let filtered = asecEventList.filter(r => {
        if (q) {
          const matchNama = (r.peserta || '').toLowerCase().includes(q);
          const matchSmp = (r.smp || '').toLowerCase().includes(q);
          const matchCabang = (r.cabang || '').toLowerCase().includes(q);
          if (!matchNama && !matchSmp && !matchCabang) return false;
        }
        if (filterCabang !== 'all' && r.cabang !== filterCabang) return false;
        if (filterKat !== 'all' && r.kat !== filterKat) return false;
        if (filterTiket !== 'all' && r.tiket !== filterTiket) return false;
        if (filterMinat !== 'all' && r.minat !== filterMinat) return false;
        return true;
      });

      const tbody = document.getElementById('asecTableBody');
      if (!tbody) return;

      const lblCount = document.getElementById('lblAsecFilteredCount');
      if (lblCount) lblCount.textContent = `Menampilkan ${filtered.length} dari ${asecEventList.length} peserta lomba ASEC`;

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="10" class="py-12 text-center text-slate-400">
              <i data-lucide="trophy" class="w-10 h-10 mx-auto text-slate-300 mb-2"></i>
              <p class="font-bold text-slate-600">Tidak ada peserta ASEC yang sesuai filter.</p>
              <p class="text-xs text-slate-400 mt-1">Coba sesuaikan kata kunci pencarian atau reset filter di atas.</p>
            </td>
          </tr>
        `;
        safeCreateIcons();
        return;
      }

      tbody.innerHTML = filtered.map((r, idx) => {
        const cleanWa = (r.wa || '').replace(/[^0-9]/g, '');
        const waLink = cleanWa ? `https://wa.me/${cleanWa.startsWith('0') ? '62' + cleanWa.substring(1) : cleanWa}` : '#';

        const isJuara1 = (r.prestasi || '').includes('Juara 1');
        const isJuara = (r.prestasi || '').includes('Juara');

        // Sinkronisasi dinamis ke Master Data
        const prodiKey = r.prodiMinat || 'DKV';
        const pMaster = getAsecMasterProdi(prodiKey);
        const gedungFee = Number(pMaster.gedung || 1300000);
        const pendFee = Number(pMaster.pendaftaran || 250000);
        const nomHadiah = r.hadiahNominal !== undefined ? Number(r.hadiahNominal) : (r.hadiahTipe === 'gedung' ? gedungFee : 1000000);
        const nomFormulir = r.hadiahFormulir !== undefined ? Number(r.hadiahFormulir) : (r.tiket === 'Ya' ? pendFee : 0);
        const totalKeringanan = nomHadiah + nomFormulir;

        return `
          <tr class="hover:bg-amber-50/30 transition border-b border-slate-100">
            <td class="py-3 px-3 text-center font-bold text-slate-500">${idx + 1}</td>
            <td class="py-3 px-3">
              <span class="font-extrabold text-slate-900 block">${r.cabang}</span>
              <span class="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                r.kat === 'Sport' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                r.kat === 'Art' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                'bg-amber-100 text-amber-800 border border-amber-200'
              }">${r.kat}</span>
            </td>
            <td class="py-3 px-3">
              <span class="font-bold text-slate-800">${r.smp}</span>
            </td>
            <td class="py-3 px-3">
              <span class="font-black text-slate-900">${r.peserta}</span>
            </td>
            <td class="py-3 px-3">
              <a href="${waLink}" target="_blank" class="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold hover:underline">
                <i data-lucide="phone" class="w-3.5 h-3.5"></i> ${r.wa}
              </a>
            </td>
            <td class="py-3 px-3 text-center">
              <span class="px-2.5 py-1 rounded-lg text-[11px] font-black inline-block ${
                isJuara1 ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                isJuara ? 'bg-blue-100 text-blue-900 border border-blue-300' :
                'bg-slate-100 text-slate-700 border border-slate-200'
              }">${r.prestasi}</span>
            </td>
            <td class="py-3 px-3 text-center">
              ${r.tiket === 'Ya' ? `
                <div class="inline-block p-1.5 bg-gradient-to-r from-amber-50 to-amber-100/80 rounded-xl border border-amber-300/80 text-left shadow-2xs">
                  <span class="inline-flex items-center gap-1 font-black text-amber-900 text-[10px]">
                    <i data-lucide="ticket" class="w-3 h-3 text-amber-600"></i> Golden Ticket
                  </span>
                  <div class="text-[10px] text-amber-900 font-bold mt-0.5">
                    Pot. Gedung: ${formatRupiah(nomHadiah)}
                  </div>
                  <div class="text-[9px] text-emerald-700 font-semibold">
                    ${nomFormulir > 0 ? '+ Bebas Formulir (' + formatRupiah(nomFormulir) + ')' : 'Formulir Normal'}
                  </div>
                  <div class="text-[9px] text-slate-700 font-mono font-bold mt-0.5 pt-0.5 border-t border-amber-200">
                    Total: ${formatRupiah(totalKeringanan)}
                  </div>
                </div>
              ` : `
                <span class="text-slate-400 font-semibold text-[11px]">Reguler</span>
              `}
            </td>
            <td class="py-3 px-3 text-center">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
                r.minat === 'Tertarik' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                r.minat === 'Pertimbangkan' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                'bg-slate-100 text-slate-600 border border-slate-200'
              }">${r.minat}</span>
              ${r.prodiMinat ? `<span class="block mt-1 font-mono font-bold text-[10px] text-indigo-700">Prodi: ${r.prodiMinat}</span>` : ''}
            </td>
            <td class="py-3 px-3">
              <span class="text-[11px] font-medium text-slate-700 block">${r.follow || '-'}</span>
              ${r.claimedToSpmb ? `
                <span class="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i> Terdaftar SPMB
                </span>
              ` : r.tiket === 'Ya' ? `
                <button onclick="openModalClaimGoldenTicket(${r.id})" class="mt-1 px-2 py-0.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black rounded text-[10px] shadow-2xs transition flex items-center gap-1">
                  <i data-lucide="ticket" class="w-3 h-3 text-slate-950"></i> Daftarkan SPMB
                </button>
              ` : `
                <span class="text-[10px] text-slate-400 italic">Pipeline Belum Closing</span>
              `}
            </td>
            <td class="py-3 px-3 text-center">
              <div class="flex items-center justify-center gap-1.5">
                <button onclick="openModalEditAsec(${r.id})" class="p-1 hover:bg-amber-100 text-amber-800 rounded-lg transition" title="Edit Peserta ASEC">
                  <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="deleteAsecItem(${r.id})" class="p-1 hover:bg-rose-100 text-rose-600 rounded-lg transition" title="Hapus Peserta">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      safeCreateIcons();
    }

    function handleAsecSearch(val) {
      applyAsecFilters();
    }

    function toggleAsecTiketSelect() {
      const selTiket = document.getElementById('formAsecTiket');
      const container = document.getElementById('containerAsecGoldenTicket');
      if (!selTiket || !container) return;
      if (selTiket.value === 'Ya') {
        container.classList.remove('hidden');
        container.style.display = 'block';
        calculateAsecRewardTotal();
      } else {
        container.classList.add('hidden');
        container.style.display = 'none';
      }
    }

    function handleAsecCabangChange() {
      const cabang = document.getElementById('formAsecCabang')?.value;
      const katSelect = document.getElementById('formAsecKat');
      if (!cabang || !katSelect) return;
      if (cabang.includes('Futsal')) katSelect.value = 'Sport';
      else if (cabang.includes('Fruit') || cabang.includes('Poster')) katSelect.value = 'Art';
      else if (cabang.includes('Business')) katSelect.value = 'Entrepreneur';
    }

    function openModalAddAsec() {
      const elTitle = document.getElementById('modalAsecTitle');
      if (elTitle) elTitle.textContent = "Tambah Peserta Lomba ASEC 2027";

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      };

      setVal('formAsecId', '');
      setVal('formAsecCabang', 'Turnamen Futsal Cup');
      setVal('formAsecKat', 'Sport');
      setVal('formAsecSmp', '');
      setVal('formAsecPeserta', '');
      setVal('formAsecWa', '08');
      setVal('formAsecPrestasi', 'Peserta');
      setVal('formAsecTiket', 'Tidak');

      const radGedung = document.getElementById('hadiahTipeGedung');
      if (radGedung) radGedung.checked = true;

      const pMaster = getAsecMasterProdi('DKV');
      setVal('formAsecHadiahNominal', Number(pMaster.gedung || 1300000));
      setVal('formAsecHadiahFormulir', Number(pMaster.pendaftaran || 250000));
      setVal('formAsecMinat', 'Tertarik');
      setVal('formAsecProdiMinat', 'DKV');
      setVal('formAsecFollow', 'Follow-Up Brosur');

      toggleAsecTiketSelect();
      calculateAsecRewardTotal();
      updateAsecModalMasterFeePreview();
      openModal('modalAsecEvent');
      safeCreateIcons();
    }

    function openModalEditAsec(id) {
      const item = asecEventList.find(x => x.id === Number(id));
      if (!item) return;

      const elTitle = document.getElementById('modalAsecTitle');
      if (elTitle) elTitle.textContent = `Edit Peserta ASEC: ${item.peserta}`;

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val !== undefined ? val : '';
      };

      setVal('formAsecId', item.id);
      setVal('formAsecCabang', item.cabang);
      setVal('formAsecKat', item.kat);
      setVal('formAsecSmp', item.smp);
      setVal('formAsecPeserta', item.peserta);
      setVal('formAsecWa', item.wa);
      setVal('formAsecPrestasi', item.prestasi);
      setVal('formAsecTiket', item.tiket || 'Tidak');

      const radGed = document.getElementById('hadiahTipeGedung');
      const radNom = document.getElementById('hadiahTipeNominal');
      if (item.hadiahTipe === 'nominal') {
        if (radNom) radNom.checked = true;
      } else {
        if (radGed) radGed.checked = true;
      }

      const pMaster = getAsecMasterProdi(item.prodiMinat || 'DKV');
      const defaultNom = item.hadiahTipe === 'nominal' ? (item.hadiahNominal || 1000000) : Number(pMaster.gedung || 1300000);
      const defaultForm = item.tiket === 'Ya' ? Number(pMaster.pendaftaran || 250000) : 0;

      setVal('formAsecHadiahNominal', item.hadiahNominal !== undefined ? item.hadiahNominal : defaultNom);
      setVal('formAsecHadiahFormulir', item.hadiahFormulir !== undefined ? item.hadiahFormulir : defaultForm);
      setVal('formAsecMinat', item.minat);
      setVal('formAsecProdiMinat', item.prodiMinat || 'DKV');
      setVal('formAsecFollow', item.follow);

      toggleAsecTiketSelect();
      calculateAsecRewardTotal();
      updateAsecModalMasterFeePreview();
      openModal('modalAsecEvent');
      safeCreateIcons();
    }

    function saveAsecItem(e) {
      if (e) e.preventDefault();
      const id = document.getElementById('formAsecId')?.value;
      const cabang = document.getElementById('formAsecCabang')?.value || 'Turnamen Futsal Cup';
      const kat = document.getElementById('formAsecKat')?.value || 'Sport';
      const smp = (document.getElementById('formAsecSmp')?.value || '').trim();
      const peserta = (document.getElementById('formAsecPeserta')?.value || '').trim();
      const wa = (document.getElementById('formAsecWa')?.value || '').trim();
      const prestasi = (document.getElementById('formAsecPrestasi')?.value || '').trim() || 'Peserta';
      const tiket = document.getElementById('formAsecTiket')?.value || 'Tidak';

      const hadiahTipe = document.getElementById('hadiahTipeNominal')?.checked ? 'nominal' : 'gedung';
      const inpHadiahNom = document.getElementById('formAsecHadiahNominal');
      const hadiahNominal = (inpHadiahNom && inpHadiahNom.value !== '') ? parseFloat(inpHadiahNom.value) : 0;
      const inpHadiahForm = document.getElementById('formAsecHadiahFormulir');
      const hadiahFormulir = (inpHadiahForm && inpHadiahForm.value !== '') ? parseFloat(inpHadiahForm.value) : 0;

      const minat = document.getElementById('formAsecMinat')?.value || 'Tertarik';
      const prodiMinat = document.getElementById('formAsecProdiMinat')?.value || 'DKV';
      const follow = (document.getElementById('formAsecFollow')?.value || '').trim() || 'Follow-Up Brosur';

      if (!smp || !peserta) {
        alert("Mohon lengkapi asal SMP dan nama peserta lomba.");
        return;
      }

      if (id) {
        const idx = asecEventList.findIndex(x => x.id === Number(id));
        if (idx !== -1) {
          asecEventList[idx] = Object.assign({}, asecEventList[idx], {
            cabang, kat, smp, peserta, wa, prestasi, tiket, hadiahTipe, hadiahNominal, hadiahFormulir, minat, prodiMinat, follow
          });
          alert("Data peserta lomba ASEC berhasil diperbarui.");
        }
      } else {
        const newId = asecEventList.length > 0 ? Math.max(...asecEventList.map(x => x.id)) + 1 : 1;
        asecEventList.push({
          id: newId,
          cabang, kat, smp, peserta, wa, prestasi, tiket, hadiahTipe, hadiahNominal, hadiahFormulir, minat, prodiMinat, follow,
          claimedToSpmb: false,
          spmbNis: null
        });
        alert("Peserta lomba ASEC baru berhasil ditambahkan.");
      }

      saveAsecEventData();
      closeModal('modalAsecEvent');
      renderAsecEventView();
    }

    function deleteAsecItem(id) {
      const item = asecEventList.find(x => x.id === Number(id));
      if (!item) return;
      if (confirm(`Hapus data peserta lomba "${item.peserta}" (${item.smp})?`)) {
        asecEventList = asecEventList.filter(x => x.id !== Number(id));
        saveAsecEventData();
        renderAsecEventView();
        alert("Data peserta ASEC berhasil dihapus.");
      }
    }

    // Modal Konfirmasi 1-Click Golden Ticket ke SPMB (Terhubung Master Data)
    let activeClaimAsecId = null;
    function openModalClaimGoldenTicket(id) {
      const item = asecEventList.find(x => x.id === Number(id));
      if (!item) return;

      activeClaimAsecId = item.id;
      const elNama = document.getElementById('claimAsecNama');
      if (elNama) elNama.textContent = item.peserta;

      const elSmp = document.getElementById('claimAsecSmp');
      if (elSmp) elSmp.textContent = `${item.smp} - Cabang: ${item.cabang} (${item.prestasi})`;

      const prodiKey = item.prodiMinat || 'DKV';
      const elProdi = document.getElementById('claimAsecProdi');
      if (elProdi) elProdi.textContent = `Target Prodi: ${prodiKey} (SKeMSA 2027)`;

      const pMaster = getAsecMasterProdi(prodiKey);
      const gedungFee = Number(pMaster.gedung || 1300000);
      const pendFee = Number(pMaster.pendaftaran || 250000);

      const inpHadiah = document.getElementById('claimAsecInputHadiahNominal');
      if (inpHadiah) {
        const nomVal = item.hadiahNominal !== undefined ? item.hadiahNominal : (item.hadiahTipe === 'nominal' ? 1000000 : gedungFee);
        inpHadiah.value = nomVal;
      }

      const inpFormulir = document.getElementById('claimAsecInputFormulir');
      if (inpFormulir) {
        const formVal = item.hadiahFormulir !== undefined ? item.hadiahFormulir : pendFee;
        inpFormulir.value = formVal;
      }

      updateClaimAsecLivePreview();

      const btnConfirm = document.getElementById('btnConfirmClaimAsec');
      if (btnConfirm) {
        btnConfirm.onclick = () => confirmClaimGoldenTicket(item.id);
      }

      openModal('modalClaimGoldenTicket');
      safeCreateIcons();
    }

    function confirmClaimGoldenTicket(id) {
      const item = asecEventList.find(x => x.id === Number(id));
      if (!item) {
        alert("Data peserta ASEC tidak ditemukan.");
        return;
      }
      if (item.claimedToSpmb) {
        alert("Peserta ini sudah didaftarkan ke SPMB sebelumnya.");
        return;
      }

      const prodi = item.prodiMinat || 'DKV';
      const prodiMaster = getAsecMasterProdi(prodi);
      const snapshot = JSON.parse(JSON.stringify(prodiMaster));

      const masterGedungAsli = Number(snapshot.gedung || 1300000);
      const masterPendAsli = Number(snapshot.pendaftaran || 250000);

      // Baca nilai manual langsung dari input modal klaim
      const inpHadiah = document.getElementById('claimAsecInputHadiahNominal');
      const inpFormulir = document.getElementById('claimAsecInputFormulir');
      const nomHadiahFinal = inpHadiah ? Number(inpHadiah.value || 0) : Number(item.hadiahNominal || 0);
      const nomFormulirFinal = inpFormulir ? Number(inpFormulir.value || 0) : Number(item.hadiahFormulir || 0);

      item.hadiahNominal = nomHadiahFinal;
      item.hadiahFormulir = nomFormulirFinal;

      snapshot.gedung = Math.max(0, masterGedungAsli - nomHadiahFinal);
      snapshot.pendaftaran = Math.max(0, masterPendAsli - nomFormulirFinal);

      let diskonKhususAwal = 0;
      if (nomHadiahFinal > masterGedungAsli) {
        diskonKhususAwal = nomHadiahFinal - masterGedungAsli;
      }

      const totalKeringanan = nomHadiahFinal + nomFormulirFinal;
      const descTicket = `Golden Ticket ASEC: Potongan Gedung ${formatRupiah(nomHadiahFinal)} & Formulir ${formatRupiah(nomFormulirFinal)} (Total Hemat ${formatRupiah(totalKeringanan)})`;

      const newId = Date.now();
      const nextNo = spmbStudents.length + 1;
      const todayStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });

      // 1. Tambahkan ke Database SPMB
      spmbStudents.push({
        id: newId,
        no: nextNo,
        tglDaftar: todayStr,
        nama: item.peserta,
        telp: item.wa || "-",
        sekolah: item.smp,
        agen: "Event ASEC 2027 (" + item.cabang + ")",
        gender: "L",
        prodi: prodi,
        pindahan: false,
        gelombang: "1",
        muh: item.smp && item.smp.toLowerCase().includes("muhammadiyah"),
        tm: false,
        ag: false,
        biayaSnapshot: snapshot,
        diskonKhusus: diskonKhususAwal,
        pemb1: 0,
        pemb2: 0,
        pemb3: 0,
        statusSiswa: "aktif",
        goldenTicketAsec: true,
        goldenTicketDesc: descTicket,
        asecHadiahGedung: nomHadiahFinal,
        asecHadiahFormulir: nomFormulirFinal,
        asecDiscountTotal: totalKeringanan
      });
      saveSpmbStudentsData();

      // 2. Tambahkan ke Database Pokok Siswa (Buku Kas Pokok)
      masterStudents.push({
        nis: 1098 + spmbStudents.length,
        nama: item.peserta,
        kelas: "XA",
        prodi: prodi,
        telp: item.wa || "-",
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif"
      });
      if (typeof saveMasterStudents === 'function') saveMasterStudents();

      // 3. Update status klaim di ASEC item
      item.claimedToSpmb = true;
      item.spmbNis = newId;
      saveAsecEventData();

      closeModal('modalClaimGoldenTicket');
      renderAsecEventView();
      if (typeof renderSpmbTable === 'function') renderSpmbTable();
      if (typeof renderManajemenDashboard === 'function') renderManajemenDashboard();

      if (confirm(`Selamat! Calon siswa "${item.peserta}" (${item.smp}) berhasil didaftarkan ke Database SPMB dengan Golden Ticket SKeMSA!\n\nSkema Keringanan: ${descTicket}\n\nBuka tab Operator Pendaftaran (SPMB) sekarang?`)) {
        switchTab('spmb');
      }
    }
    function printRekapAsecEvent() {
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const totalPeserta = asecEventList.length;
      const totalTiket = asecEventList.filter(x => x.tiket === 'Ya').length;
      const uniqueSmp = [...new Set(asecEventList.map(x => x.smp).filter(Boolean))].length;
      const totalClosing = asecEventList.filter(x => x.claimedToSpmb).length;

      let rowsHtml = '';
      asecEventList.forEach((r, idx) => {
        rowsHtml += `
          <tr style="border-bottom: 1px solid #cbd5e1; font-size: 10px;">
            <td style="padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="padding: 6px;">
              <strong>${r.cabang}</strong>
              <span style="font-size: 9px; color: #64748b; display: block;">${r.kat}</span>
            </td>
            <td style="padding: 6px; font-weight: bold;">${r.smp}</td>
            <td style="padding: 6px;">${r.peserta}</td>
            <td style="padding: 6px; font-family: monospace;">${r.wa}</td>
            <td style="padding: 6px; text-align: center; font-weight: bold;">${r.prestasi}</td>
            <td style="padding: 6px; text-align: center;">
              ${r.tiket === 'Ya' 
                ? `<strong style="color: #b45309;">Golden Ticket</strong><br><small style="color: #047857;">${r.hadiahTipe === 'gedung' ? 'Free Gedung' : 'Pot. Rp ' + Number(r.hadiahNominal||0).toLocaleString('id-ID')}</small>`
                : '<span style="color: #94a3b8;">Reguler</span>'}
            </td>
            <td style="padding: 6px; text-align: center;">
              ${r.minat} (${r.prodiMinat || 'DKV'})
            </td>
            <td style="padding: 6px; text-align: center;">
              ${r.claimedToSpmb ? '<span style="color: #047857; font-weight: bold;">Terdaftar SPMB</span>' : (r.follow || '-')}
            </td>
          </tr>
        `;
      });

      const cfgSingkatan = (asecConfig && asecConfig.singkatan) ? asecConfig.singkatan : "ASEC";
      const cfgTahun = (asecConfig && asecConfig.tahunEvent) ? asecConfig.tahunEvent : "2027";
      const cfgNamaKompetisi = (asecConfig && asecConfig.namaKompetisi) ? asecConfig.namaKompetisi : "AYODHYA SPORT, ART & ENTREPRENEURSHIP COMPETITION";
      const cfgTahunAjaran = (asecConfig && asecConfig.tahunAjaran) ? asecConfig.tahunAjaran : "2026/2027";
      const cfgSubTema = (asecConfig && asecConfig.subTema) ? asecConfig.subTema : "Ajang Sport, Art & Entrepreneurship SMP se-Bali";

      const kopHtml = (typeof buildAsecDocumentKopHtml === 'function') ? buildAsecDocumentKopHtml() : buildOfficialDocumentKopHtml();

      printableArea.innerHTML = `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #0f172a; padding: 24px; max-width: 900px; margin: 0 auto; line-height: 1.4;">
          ${kopHtml}

          <div style="text-align: center; margin-bottom: 18px;">
            <h2 style="margin: 0; font-size: 14px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; text-decoration: underline;">
              REKAPITULASI RESMI PESERTA & HASIL LOMBA ${cfgSingkatan.toUpperCase()} ${cfgTahun}
            </h2>
            <div style="font-size: 11px; font-weight: bold; color: #b45309; margin-top: 2px;">
              ${cfgNamaKompetisi.toUpperCase()} TINGKAT SMP SE-BALI
            </div>
            <div style="margin-top: 3px; font-size: 10px; color: #475569;">
              Tahun Pelajaran: <strong>${cfgTahunAjaran}</strong> | ${cfgSubTema} | Hadiah Golden Ticket ${cfgSingkatan}
            </div>
            <div style="font-size: 9px; color: #64748b; margin-top: 2px;">Tanggal Cetak: ${todayStr}</div>
          </div>

          <!-- RINGKASAN KPI DOKUMEN -->
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10px; border: 1px solid #cbd5e1;">
            <tr style="background: #f8fafc; font-weight: bold; text-align: center;">
              <td style="padding: 6px; border: 1px solid #cbd5e1;">Total Peserta: ${totalPeserta}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1;">SMP Mitra Terlibat: ${uniqueSmp}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1; color: #b45309;">Peraih Golden Ticket: ${totalTiket}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1; color: #047857;">Siswa Masuk SPMB: ${totalClosing}</td>
            </tr>
          </table>

          <!-- TABEL PESERTA LOMBA -->
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <thead>
              <tr style="background: #0f172a; color: white; font-size: 10px; text-align: left;">
                <th style="padding: 6px; text-align: center; width: 28px;">No</th>
                <th style="padding: 6px;">Cabang & Kategori</th>
                <th style="padding: 6px;">Asal SMP / MTs</th>
                <th style="padding: 6px;">Nama Peserta / Tim</th>
                <th style="padding: 6px;">No. WA</th>
                <th style="padding: 6px; text-align: center;">Prestasi</th>
                <th style="padding: 6px; text-align: center;">Hadiah Golden Ticket</th>
                <th style="padding: 6px; text-align: center;">Minat & Target</th>
                <th style="padding: 6px; text-align: center;">Status Closing</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <!-- TANDA TANGAN RESMI -->
          <div style="display: flex; justify-content: space-between; margin-top: 30px; font-size: 11px; page-break-inside: avoid;">
            <div style="text-align: center; width: 220px;">
              <p style="margin: 0; color: #475569;">Mengetahui,</p>
              <p style="margin: 2px 0 0 0; font-weight: bold;">Kepala Sekolah</p>
              <div style="height: 55px;"></div>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${(asecConfig && asecConfig.kepalaSekolah) ? asecConfig.kepalaSekolah : (kuitansiConfig.kepalaSekolah || 'DM. Edy Suprayitno, S.Pd.,Gr')}</p>
              <p style="margin: 0; font-size: 10px; color: #475569;">NBM: ${(asecConfig && asecConfig.nbmKepalaSekolah) ? asecConfig.nbmKepalaSekolah : (kuitansiConfig.nbmKepalaSekolah || '1.197.982')}</p>
            </div>

            <div style="text-align: center; width: 240px;">
              <p style="margin: 0; color: #475569;">${(asecConfig && asecConfig.kopKota) ? asecConfig.kopKota : (kuitansiConfig.kota || 'Denpasar')}, ${todayStr}</p>
              <p style="margin: 2px 0 0 0; font-weight: bold;">${(asecConfig && asecConfig.jabatanKetua) ? asecConfig.jabatanKetua : 'Ketua Panitia ' + cfgSingkatan}</p>
              <div style="height: 55px;"></div>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${(asecConfig && asecConfig.ketuaPanitia) ? asecConfig.ketuaPanitia : (kuitansiConfig.ketuaPanitia || 'Ronny Irvano, S.Kom')}</p>
              <p style="margin: 0; font-size: 10px; color: #475569;">NBM: ${(asecConfig && asecConfig.nbmKetuaPanitia) ? asecConfig.nbmKetuaPanitia : (kuitansiConfig.nbmKetuaPanitia || '1.624.125')}</p>
            </div>
          </div>
        </div>
      `;

      printableArea.classList.remove('hidden');
      window.print();
      setTimeout(() => {
        printableArea.classList.add('hidden');
      }, 1000);
    }

    // Ekspor CSV ASEC
    function exportAsecCSV() {
      if (!asecEventList || asecEventList.length === 0) {
        alert("Belum ada data peserta ASEC untuk diekspor.");
        return;
      }

      let csv = "No,Cabang Lomba,Kategori,Asal SMP/MTs,Nama Peserta/Tim,No WhatsApp,Prestasi,Golden Ticket,Tipe Hadiah,Nominal Potongan,Minat Siswa,Target Prodi,Tindak Lanjut Closing,Terdaftar SPMB\n";

      asecEventList.forEach((r, idx) => {
        const row = [
          idx + 1,
          `"${(r.cabang || '').replace(/"/g, '""')}"`,
          `"${(r.kat || '').replace(/"/g, '""')}"`,
          `"${(r.smp || '').replace(/"/g, '""')}"`,
          `"${(r.peserta || '').replace(/"/g, '""')}"`,
          `"'${(r.wa || '').replace(/"/g, '""')}"`,
          `"${(r.prestasi || '').replace(/"/g, '""')}"`,
          `"${(r.tiket || '').replace(/"/g, '""')}"`,
          `"${(r.hadiahTipe || '').replace(/"/g, '""')}"`,
          r.hadiahNominal || 0,
          `"${(r.minat || '').replace(/"/g, '""')}"`,
          `"${(r.prodiMinat || '').replace(/"/g, '""')}"`,
          `"${(r.follow || '').replace(/"/g, '""')}"`,
          r.claimedToSpmb ? "Ya" : "Tidak"
        ];
        csv += row.join(",") + "\n";
      });

      const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
            const cfgSingk = (asecConfig && asecConfig.singkatan ? asecConfig.singkatan : 'ASEC').replace(/[^a-zA-Z0-9]/g, '_');
      const cfgThn = (asecConfig && asecConfig.tahunEvent) ? asecConfig.tahunEvent : '2027';
      link.setAttribute("download", `Rekap_Peserta_${cfgSingk}_${cfgThn}_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // ==========================================
    // MODUL ALOKASI DANA TITIPAN KE POS DEFINITIF
    // ==========================================
    let activeAlokasiNoKuitansi = null;
    let activeAlokasiSaldoTitipan = 0;

    function filterKuitansiTitipanOnly() {
      const sel = document.getElementById('kuitansiFilterStatus');
      if (sel) {
        sel.value = 'titipan_pending';
        filterKuitansiTable();
      }
    }

    function openModalAlokasiTitipan(noKuitansi) {
      const k = kuitansiList.find(x => x.noKuitansi === noKuitansi);
      if (!k) {
        alert("Kuitansi tidak ditemukan!");
        return;
      }

      activeAlokasiNoKuitansi = noKuitansi;
      const titipanVal = Number(k.items ? (k.items['Uang Muka / Titipan'] || k.items['titipan'] || 0) : 0);
      activeAlokasiSaldoTitipan = titipanVal;

      if (titipanVal <= 0) {
        alert(`Kuitansi ${noKuitansi} (${k.nama}) tidak memiliki saldo di Pos Uang Muka / Titipan.`);
        return;
      }

      // 1. Isi Header Identitas Siswa
      document.getElementById('alokasiBadgeNoKuitansi').textContent = k.noKuitansi;
      document.getElementById('alokasiSiswaNama').textContent = k.nama;
      document.getElementById('alokasiSiswaProdi').textContent = `${k.prodi} | ${k.penyetor || 'Wali Siswa'}`;
      document.getElementById('alokasiTglBayar').textContent = k.tgl;
      document.getElementById('alokasiMetode').textContent = k.metode || 'Tunai (Kasir)';
      document.getElementById('alokasiKasirAwal').textContent = k.kasir || (typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.bendahara : 'Ronny Irvano, S.Kom');
      document.getElementById('alokasiSaldoTitipanAwal').textContent = formatRupiah(titipanVal);
      document.getElementById('alokasiKasirPemroses').value = getActiveKasirName();
      document.getElementById('alokasiCatatan').value = `Alokasi dana titipan ${k.noKuitansi} ke pos definitif`;

      // 2. Render Pos Pokok & Pos Penunjang (Kecuali pos titipan itu sendiri)
      const gridPokok = document.getElementById('gridAlokasiPosPokok');
      const gridPenunjang = document.getElementById('gridAlokasiPosPenunjang');

      if (gridPokok) gridPokok.innerHTML = '';
      if (gridPenunjang) gridPenunjang.innerHTML = '';

      pos19Master.forEach(p => {
        if (p.key === 'titipan') return; // Pos titipan adalah sumber, bukan tujuan

        const fieldHtml = `
          <div>
            <label class="block font-bold text-slate-700 mb-0.5 truncate text-[11px]" title="${p.name}">
              ${p.order}. ${p.name}
              <span class="text-[9px] text-slate-400 font-normal block font-mono">Tarif: ${formatRupiah(p.target || 0)}</span>
            </label>
            <input type="number" id="alokasi_pos_${p.key}" data-key="${p.key}" data-name="${p.name}" data-target="${p.target || 0}" value="0" min="0" step="any" oninput="calculateAlokasiLive()" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-mono-num font-bold text-slate-900 bg-white">
          </div>
        `;

        if (p.isPokok && gridPokok) {
          gridPokok.insertAdjacentHTML('beforeend', fieldHtml);
        } else if (!p.isPokok && gridPenunjang) {
          gridPenunjang.insertAdjacentHTML('beforeend', fieldHtml);
        }
      });

      // Hitung kalkulasi awal
      calculateAlokasiLive();

      openModal('modalAlokasiTitipan');
      safeCreateIcons();
    }

    function calculateAlokasiLive() {
      let sumDistributed = 0;
      const inputs = document.querySelectorAll('#modalAlokasiTitipan input[id^="alokasi_pos_"]');
      inputs.forEach(inp => {
        sumDistributed += (parseFloat(inp.value) || 0);
      });

      const sisa = activeAlokasiSaldoTitipan - sumDistributed;

      const elDist = document.getElementById('alokasiLiveTerdistribusi');
      const elSisa = document.getElementById('alokasiLiveSisa');
      const valMsg = document.getElementById('alokasiValidationMsg');
      const btnSubmit = document.getElementById('btnSubmitAlokasiTitipan');

      if (elDist) elDist.textContent = formatRupiah(sumDistributed);

      if (elSisa) {
        if (sisa === 0) {
          elSisa.textContent = "Rp 0 (Pas 100%)";
          elSisa.className = "text-sm font-black text-emerald-700 font-mono-num";
          if (valMsg) valMsg.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600"></i> <span class="text-emerald-700">Saldo titipan teralokasi sempurna tanpa sisa.</span>`;
          if (btnSubmit) btnSubmit.disabled = false;
        } else if (sisa > 0) {
          elSisa.textContent = `${formatRupiah(sisa)} (Sisa)`;
          elSisa.className = "text-sm font-black text-amber-700 font-mono-num";
          if (valMsg) valMsg.innerHTML = `<i data-lucide="info" class="w-4 h-4 text-amber-600"></i> <span class="text-amber-700">Masih ada sisa titipan ${formatRupiah(sisa)}. Sisa ini akan tetap mengendap di Pos Titipan.</span>`;
          if (btnSubmit) btnSubmit.disabled = false;
        } else {
          elSisa.textContent = `- ${formatRupiah(Math.abs(sisa))} (Berlebih!)`;
          elSisa.className = "text-sm font-black text-rose-700 font-mono-num";
          if (valMsg) valMsg.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 text-rose-600"></i> <span class="text-rose-700">Total alokasi melebihi saldo titipan yang ada! Kurangi nominal pos.</span>`;
          if (btnSubmit) btnSubmit.disabled = true;
        }
      }

      safeCreateIcons();
    }

    function resetFormAlokasiTitipan() {
      const inputs = document.querySelectorAll('#modalAlokasiTitipan input[id^="alokasi_pos_"]');
      inputs.forEach(inp => inp.value = 0);
      calculateAlokasiLive();
    }

    function autoDistributeTitipanStandar() {
      if (!activeAlokasiNoKuitansi) return;
      const k = kuitansiList.find(x => x.noKuitansi === activeAlokasiNoKuitansi);
      if (!k) return;

      let remaining = activeAlokasiSaldoTitipan;

      // Reset semua input pos ke 0
      const inputs = document.querySelectorAll('#modalAlokasiTitipan input[id^="alokasi_pos_"]');
      inputs.forEach(inp => inp.value = 0);

      // Urutan prioritas alokasi pos pokok SMK Muhammadiyah
      const priorityKeys = [
        'pendaftaran', // 1. Pendaftaran (250rb)
        'fortasi',     // 2. Fortasi / Orientasi (350rb)
        'upg',         // 3. UPG / Gedung (500rb)
        'seragam',     // 4. Seragam 6 Stell (1.5jt - 2.1jt)
        'upp',         // 5. UPP Pengembangan (300rb)
        'uis',         // 6. UIS Iuran Siswa (200rb)
        'spp',         // 7. SPP Bulanan (350rb)
        'buku',        // 8. Buku Paket & LKS (350rb)
        'alat',        // 9. Praktik Alat (400rb)
        'raport',      // 10. Raport/Tatib (75rb)
        'kalender',    // 11. Kalender (50rb)
        'ipm',         // 12. IPM/HW (150rb)
        'komite',      // 13. Komite (150rb)
        'ujian'        // 14. Ujian Semester (250rb)
      ];

      priorityKeys.forEach(key => {
        if (remaining <= 0) return;
        const inp = document.getElementById(`alokasi_pos_${key}`);
        if (!inp) return;

        const target = parseFloat(inp.dataset.target) || 0;
        if (target > 0) {
          const take = Math.min(remaining, target);
          inp.value = take;
          remaining -= take;
        }
      });

      // Jika masih ada sisa dana titipan (misal titipan pelunasan lebih besar dari target pokok),
      // masukkan kelebihan ke pos SPP (SPP bulan-bulan berikutnya) atau pos UPG
      if (remaining > 0) {
        const sppInp = document.getElementById('alokasi_pos_spp');
        if (sppInp) {
          sppInp.value = (parseFloat(sppInp.value) || 0) + remaining;
          remaining = 0;
        }
      }

      calculateAlokasiLive();
    }

    function submitAlokasiTitipan() {
      if (!activeAlokasiNoKuitansi) return;
      const k = kuitansiList.find(x => x.noKuitansi === activeAlokasiNoKuitansi);
      if (!k) return;

      let sumDistributed = 0;
      const allocatedItems = {};

      const inputs = document.querySelectorAll('#modalAlokasiTitipan input[id^="alokasi_pos_"]');
      inputs.forEach(inp => {
        const val = parseFloat(inp.value) || 0;
        if (val > 0) {
          const name = inp.dataset.name || inp.dataset.key;
          allocatedItems[name] = val;
          sumDistributed += val;
        }
      });

      if (sumDistributed <= 0) {
        alert("Masukkan nominal pada minimal salah satu pos tujuan yang akan dialokasikan!");
        return;
      }

      if (sumDistributed > activeAlokasiSaldoTitipan) {
        alert("Total alokasi melebihi saldo titipan yang tersedia!");
        return;
      }

      const sisaTitipan = activeAlokasiSaldoTitipan - sumDistributed;
      const kasirPemroses = getActiveKasirName();
      const tglAlokasi = new Date().toLocaleDateString('id-ID');
      const catatanExtra = (document.getElementById('alokasiCatatan')?.value || '').trim();

      // Perbarui items kuitansi
      if (!k.items) k.items = {};

      // 1. Kurangi atau hapus pos titipan
      if (sisaTitipan > 0) {
        k.items['Uang Muka / Titipan'] = sisaTitipan;
        k.alokasiStatus = 'parsial';
      } else {
        delete k.items['Uang Muka / Titipan'];
        delete k.items['titipan'];
        k.alokasiStatus = 'selesai';
      }

      // 2. Tambahkan pos-pos yang dialokasikan
      Object.keys(allocatedItems).forEach(posName => {
        k.items[posName] = (Number(k.items[posName]) || 0) + allocatedItems[posName];
      });

      // 3. Catat audit trail kasir dan tanggal alokasi
      k.alokasiTgl = tglAlokasi;
      k.alokasiKasir = kasirPemroses;
      k.catatan = (k.catatan ? `${k.catatan} | ` : '') + (catatanExtra || `Alokasi pos oleh ${kasirPemroses} (${tglAlokasi})`);

      // 4. Simpan ke storage dan perbarui neraca
      saveKuitansiList();
      recalculateNeracaFromKuitansi();

      // 5. Update seluruh tampilan
      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();
      if (typeof syncSeragamFromPaidStudents === 'function') syncSeragamFromPaidStudents(true);

      const wantPrint = document.getElementById('alokasiCetakUlangCheck')?.checked;
      const wantWa = document.getElementById('alokasiKirimWaCheck')?.checked;
      closeModal('modalAlokasiTitipan');

      if (wantWa) {
        sendReceiptViaWhatsApp(k.noKuitansi);
      } else if (wantPrint) {
        openReceiptModal(k);
      } else {
        alert(`Sukses! Saldo titipan ${k.noKuitansi} (${k.nama}) senilai ${formatRupiah(sumDistributed)} telah berhasil didistribusikan ke pos-pos definitif.`);
      }
    }

    // KIRIM RINCIAN KUITANSI RESMI VIA WHATSAPP KE ORANG TUA / SISWA
    function sendReceiptViaWhatsApp(noKuitansi) {
      const k = noKuitansi ? kuitansiList.find(x => x.noKuitansi === noKuitansi) : activeReceiptToPrint;
      if (!k) return;

      const s = (typeof spmbStudents !== 'undefined' && Array.isArray(spmbStudents)) 
        ? spmbStudents.find(x => x.nama.toLowerCase() === k.nama.toLowerCase()) 
        : null;
      const telp = (s && s.telp) ? s.telp : '';
      const cleanPhone = telp.replace(/^0/, '62').replace(/[^0-9]/g, '');

      let rincianText = '';
      if (k.items && Object.keys(k.items).length > 0) {
        Object.keys(k.items).forEach(pos => {
          const val = Number(k.items[pos]) || 0;
          if (val > 0) {
            rincianText += `  - ${pos}: ${formatRupiah(val)}\n`;
          }
        });
      } else {
        rincianText += `  - Administrasi SPMB Terpadu: ${formatRupiah(k.bayar)}\n`;
      }

      const namaKasir = k.alokasiKasir || k.kasir || getActiveKasirName();
      const namaSekolah = (typeof kuitansiConfig !== 'undefined' && kuitansiConfig.sekolah) ? kuitansiConfig.sekolah : 'SMK MUHAMMADIYAH DENPASAR';

      const msg = `*BUKTI PEMBAYARAN RESMI SPMB*\n` +
        `*${namaSekolah.toUpperCase()}*\n` +
        `----------------------------------------\n` +
        `No. Kuitansi: *${k.noKuitansi}*\n` +
        `Tanggal: ${k.tgl}\n` +
        `Nama Siswa: *${k.nama}* (${k.prodi})\n` +
        `Penyetor: ${k.penyetor || 'Orang Tua / Wali Siswa'}\n` +
        `Status Pembayaran: *LUNAS TOTAL*\n\n` +
        `*Rincian Alokasi Pos Pembiayaan Resmi:*\n` +
        `${rincianText}\n` +
        `*Total Dana Disetor: ${formatRupiah(k.bayar)}*\n` +
        `Kasir Bertugas: *${namaKasir}*\n` +
        `----------------------------------------\n` +
        `_Catatan: Orang tua/wali siswa tidak perlu repot datang ke sekolah. Lembar kuitansi fisik asli berstempel basah akan diserahkan bersamaan saat pengambilan seragam sekolah atau hari pertama masuk sekolah (Fortasi/MPLS)._\n\n` +
        `Terima kasih atas amanah dan kepercayaan Bapak/Ibu kepada ${namaSekolah}.`;

      const waUrl = cleanPhone 
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;

      window.open(waUrl, '_blank');
    }

    // Fungsi Demonstrasi Simulasi Langsung untuk Pengguna
    function simulasiUangTitipanSiswa(nama = "Ahmad Fauzan", nominalTitipan = 5000000, prodi = "DKV") {
      let s = spmbStudents.find(x => x.nama.toLowerCase() === nama.toLowerCase());
      if (!s) {
        s = {
          no: spmbStudents.length + 1,
          nama: nama,
          gender: "L",
          prodi: prodi,
          asalSekolah: "SMP Negeri 2 Denpasar",
          jalur: "Reguler",
          gelombang: "Gelombang 1",
          kategori: "Reguler",
          statusSiswa: "Lunas",
          pemb1: nominalTitipan,
          pemb2: 0,
          pemb3: 0
        };
        spmbStudents.unshift(s);
        saveSpmbStudentsData();
      } else {
        s.pemb1 = nominalTitipan;
        s.statusSiswa = "Lunas";
        saveSpmbStudentsData();
      }

      const nextNum = kuitansiList.length + 1;
      const noKuitansi = `K-${String(nextNum).padStart(3, '0')}`;
      const receiptData = {
        noKuitansi: noKuitansi,
        tgl: new Date().toLocaleDateString('id-ID'),
        nama: s.nama,
        prodi: s.prodi,
        penyetor: "Orang Tua / Wali Siswa",
        metode: "Tunai (Kasir)",
        bayar: nominalTitipan,
        tagihan: nominalTitipan,
        sisa: 0,
        catatan: "Penerimaan Uang Titipan Pelunasan Penuh SPMB (Menunggu Alokasi Pos Definitif)",
        kasir: getActiveKasirName(),
        items: {
          "Uang Muka / Titipan": nominalTitipan
        }
      };

      kuitansiList.unshift(receiptData);
      saveKuitansiList();
      recalculateNeracaFromKuitansi();
      renderBendaharaTables();
      renderSpmbTable();
      renderManajemenDashboard();

      alert(`Simulasi berhasil dibuat!\n\nSiswa: ${s.nama}\nNo. Kuitansi: ${noKuitansi}\nNominal Titipan: ${formatRupiah(nominalTitipan)}\n\nKuitansi ini sekarang berstatus Titipan Belum Terbagi. Anda dapat mengklik tombol "Alokasi Pos" pada baris kuitansi tersebut untuk mengalokasikannya ke pos-pos definitif.`);
    }
    // ==========================================
    // MODUL RIWAYAT PEMBAYARAN SISWA & EKSPOR EXCEL
    // ==========================================
    let currentRiwayatStudent = null;
    let currentRiwayatCalc = null;
    let currentRiwayatReceipts = [];
    let currentRiwayatPaidMap = {};

    function openRiwayatSiswaModal(identifier) {
      if (!identifier) return;
      const clean = identifier.toString().trim().toLowerCase();
      const student = spmbStudents.find(s => 
        (s.nama && s.nama.trim().toLowerCase() === clean) ||
        (s.id && s.id.toString().trim().toLowerCase() === clean) ||
        (s.noDaftar && s.noDaftar.toString().trim().toLowerCase() === clean)
      ) || {
        nama: identifier,
        prodi: '-',
        gelombang: '1',
        asalSekolah: '-',
        telp: '-',
        pemb1: 0, pemb2: 0, pemb3: 0
      };

      currentRiwayatStudent = student;
      const calc = calculateStudentTagihan(student);
      currentRiwayatCalc = calc;

      // Ambil seluruh kuitansi kasir atas nama siswa ini
      const sName = (student.nama || '').trim().toLowerCase();
      const receipts = (Array.isArray(kuitansiList) ? kuitansiList : []).filter(k => 
        (k.nama || '').trim().toLowerCase() === sName
      );
      currentRiwayatReceipts = receipts;

      // Hitung realisasi per 19 pos
      const paidMap = getStudentPaidHistoryPerPos(student.nama);
      currentRiwayatPaidMap = paidMap;

      let totalBayarKuitansi = receipts.reduce((acc, k) => acc + (Number(k.bayar) || 0), 0);
      const totalBayarDirect = (Number(student.pemb1) || 0) + (Number(student.pemb2) || 0) + (Number(student.pemb3) || 0);
      const totalBayar = totalBayarKuitansi > 0 ? totalBayarKuitansi : totalBayarDirect;

      const tagihan = Number(calc.total) || 0;
      const sisaTunggakan = Math.max(0, tagihan - totalBayar);
      const lebihBayarTotal = Math.max(0, totalBayar - tagihan);

      // Hitung saldo titipan belum dialokasikan jika ada
      let saldoTitipanBelumBagi = 0;
      receipts.forEach(k => {
        if (k.items) {
          const t = Number(k.items['Uang Muka / Titipan'] || k.items['titipan'] || 0);
          if (t > 0) saldoTitipanBelumBagi += t;
        }
      });

      // Populate Header & Identitas Siswa
      const elNama = document.getElementById('riwayatSiswaNama');
      if (elNama) elNama.textContent = student.nama || '-';

      const elProdi = document.getElementById('riwayatSiswaProdi');
      if (elProdi) {
        const catInfo = calc && calc.diskonKategori ? ` • ${calc.diskonKategori}` : '';
        elProdi.textContent = student.prodi ? `${student.prodi} (Gel. ${student.gelombang || '1'}${catInfo})` : '-';
      }

      const elAsalSekolah = document.getElementById('riwayatSiswaAsalSekolah');
      if (elAsalSekolah) elAsalSekolah.textContent = student.asalSekolah || '-';

      const elTelp = document.getElementById('riwayatSiswaTelp');
      if (elTelp) elTelp.textContent = student.telp || '-';

      const elStatusBadge = document.getElementById('riwayatSiswaStatusBadge');
      if (elStatusBadge) {
        if (lebihBayarTotal > 0) {
          elStatusBadge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-300";
          elStatusBadge.innerHTML = '<i data-lucide="info" class="w-3 h-3 inline mr-1"></i>LEBIH BAYAR';
        } else if (sisaTunggakan <= 0 && tagihan > 0) {
          elStatusBadge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300";
          elStatusBadge.innerHTML = '<i data-lucide="check-circle" class="w-3 h-3 inline mr-1"></i>LUNAS';
        } else if (totalBayar > 0) {
          elStatusBadge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300";
          elStatusBadge.innerHTML = '<i data-lucide="clock" class="w-3 h-3 inline mr-1"></i>MENCICIL';
        } else {
          elStatusBadge.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300";
          elStatusBadge.innerHTML = '<i data-lucide="alert-circle" class="w-3 h-3 inline mr-1"></i>BELUM BAYAR';
        }
      }

      // Populate 4 KPI Cards
      const elTagihan = document.getElementById('riwayatKpiTagihan');
      if (elTagihan) elTagihan.textContent = formatRupiah(tagihan);

      const elTagihanDesc = document.getElementById('riwayatKpiTagihanDesc');
      if (elTagihanDesc && calc) {
        if (calc.totalDiskon > 0) {
          elTagihanDesc.innerHTML = `<span class="text-indigo-600 font-bold">Hemat ${formatRupiah(calc.totalDiskon)}</span> (${calc.diskonKategori})`;
        } else {
          elTagihanDesc.textContent = "Tarif Normal Bawaan Master";
        }
      }

      const elSudahBayar = document.getElementById('riwayatKpiSudahBayar');
      if (elSudahBayar) elSudahBayar.textContent = formatRupiah(totalBayar);

      const elSisa = document.getElementById('riwayatKpiSisa');
      if (elSisa) {
        if (lebihBayarTotal > 0) {
          elSisa.textContent = `+${formatRupiah(lebihBayarTotal)}`;
          elSisa.className = "text-base sm:text-lg font-black font-mono-num text-blue-600";
        } else {
          elSisa.textContent = formatRupiah(sisaTunggakan);
          elSisa.className = sisaTunggakan <= 0 ? "text-base sm:text-lg font-black font-mono-num text-emerald-600" : "text-base sm:text-lg font-black font-mono-num text-rose-600";
        }
      }

      const elTitipan = document.getElementById('riwayatKpiTitipan');
      if (elTitipan) {
        elTitipan.textContent = formatRupiah(saldoTitipanBelumBagi);
        elTitipan.className = saldoTitipanBelumBagi > 0 ? "text-base sm:text-lg font-black font-mono-num text-amber-600" : "text-base sm:text-lg font-black font-mono-num text-slate-400";
      }

      // Populate Tabel 1: Kuitansi Resmi
      const tbReceipts = document.getElementById('riwayatKuitansiTableBody');
      if (tbReceipts) {
        tbReceipts.innerHTML = '';
        if (receipts.length === 0) {
          tbReceipts.innerHTML = `
            <tr>
              <td colspan="7" class="py-6 text-center text-slate-400">
                <div class="flex flex-col items-center justify-center gap-1.5">
                  <i data-lucide="receipt" class="w-6 h-6 text-slate-300"></i>
                  <span class="text-xs">Belum ada transaksi kuitansi pembayaran resmi kasir.</span>
                  <button type="button" onclick="openInputKasFromRiwayat()" class="mt-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs">
                    <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> + Input Pembayaran Pertama
                  </button>
                </div>
              </td>
            </tr>
          `;
        } else {
          receipts.forEach((rc, i) => {
            let rincianList = [];
            if (rc.items && typeof rc.items === 'object') {
              Object.entries(rc.items).forEach(([k, v]) => {
                if (Number(v) > 0) rincianList.push(`${k}: ${formatRupiah(v)}`);
              });
            }
            const rincianStr = rincianList.length > 0 ? rincianList.join(', ') : 'Pembayaran Kas SPMB';

            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-50 transition border-b border-slate-100";
            tr.innerHTML = `
              <td class="py-2.5 px-3 text-center font-mono text-slate-400">${i + 1}</td>
              <td class="py-2.5 px-3 font-mono font-bold text-indigo-700">${rc.noKuitansi}</td>
              <td class="py-2.5 px-3 text-slate-600 font-mono text-xs">${rc.tgl || '-'}</td>
              <td class="py-2.5 px-3 text-slate-700"><span class="px-2 py-0.5 rounded-full bg-slate-100 border text-[10px] font-bold uppercase">${rc.metode || 'KAS'}</span></td>
              <td class="py-2.5 px-3 text-slate-600 text-xs max-w-[220px] truncate" title="${rincianStr}">${rincianStr}</td>
              <td class="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(rc.bayar)}</td>
              <td class="py-2.5 px-3 text-center">
                <button type="button" onclick="openReceiptModalByName('${rc.noKuitansi}')" class="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition" title="Buka & Cetak Kuitansi Resmi Ini">
                  <i data-lucide="printer" class="w-3 h-3"></i> Cetak
                </button>
              </td>
            `;
            tbReceipts.appendChild(tr);
          });
        }
      }

      // Populate Tabel 2: 19 Pos Pembiayaan Breakdown
      const tbPos = document.getElementById('riwayat19PosTableBody');
      if (tbPos) {
        tbPos.innerHTML = '';
        let totalTarget19 = 0;
        let totalBayar19 = 0;
        let totalSisa19 = 0;
        let totalLebih19 = 0;

        pos19Master.forEach((p, idx) => {
          const target = getStudentPosTarget(p.key, calc);
          const paid = Number(paidMap[p.key]) || 0;
          const sisa = Math.max(0, target - paid);
          const lebihPos = Math.max(0, paid - target);

          totalTarget19 += target;
          totalBayar19 += paid;
          totalSisa19 += sisa;
          totalLebih19 += lebihPos;

          let badgePos = '';
          let sisaCol = '';
          if (lebihPos > 0) {
            badgePos = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300" title="Kelebihan bayar pada pos ini: alihkan ke pos lain atau SPP">LEBIH BAYAR</span>';
            sisaCol = `<span class="text-blue-600 font-bold">+${formatRupiah(lebihPos)}</span>`;
          } else if (target === 0 && paid === 0) {
            badgePos = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500">BEBAS / OPSIONAL</span>';
            sisaCol = `<span class="text-slate-400">Rp 0</span>`;
          } else if (sisa <= 0) {
            badgePos = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">LUNAS</span>';
            sisaCol = `<span class="text-slate-400">Rp 0</span>`;
          } else if (paid > 0) {
            badgePos = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">MENCICIL</span>';
            sisaCol = `<span class="text-rose-600 font-bold">${formatRupiah(sisa)}</span>`;
          } else {
            badgePos = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">BELUM BAYAR</span>';
            sisaCol = `<span class="text-rose-600 font-bold">${formatRupiah(sisa)}</span>`;
          }

          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50 transition border-b border-slate-100";
          tr.innerHTML = `
            <td class="py-2 px-3 text-center font-mono text-slate-400">${idx + 1}</td>
            <td class="py-2 px-3 font-semibold text-slate-900">${p.name}</td>
            <td class="py-2 px-3 text-slate-500 text-xs">${p.kategori || 'Pokok'}</td>
            <td class="py-2 px-3 text-right font-mono-num font-bold text-slate-700">${formatRupiah(target)}</td>
            <td class="py-2 px-3 text-right font-mono-num font-bold text-emerald-700">${formatRupiah(paid)}</td>
            <td class="py-2 px-3 text-right font-mono-num font-bold">${sisaCol}</td>
            <td class="py-2 px-3 text-center">${badgePos}</td>
          `;
          tbPos.appendChild(tr);
        });

        // Summary row in tfoot
        const tfPos = document.getElementById('riwayat19PosTableFoot');
        if (tfPos) {
          const sisaSummaryText = totalLebih19 > 0 
            ? `<span class="text-blue-600 font-bold">+${formatRupiah(totalLebih19)} (Lebih)</span>` 
            : `<span class="text-rose-700">${formatRupiah(totalSisa19)}</span>`;
          const badgeSummaryText = totalLebih19 > 0 
            ? '<span class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">LEBIH BAYAR</span>'
            : (totalSisa19 <= 0 ? 'LUNAS' : 'BELUM LUNAS');

          tfPos.innerHTML = `
            <tr class="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
              <td colspan="3" class="py-2.5 px-3 text-right uppercase tracking-wider text-xs">Total 19 Pos:</td>
              <td class="py-2.5 px-3 text-right font-mono-num text-xs">${formatRupiah(totalTarget19)}</td>
              <td class="py-2.5 px-3 text-right font-mono-num text-xs text-emerald-700">${formatRupiah(totalBayar19)}</td>
              <td class="py-2.5 px-3 text-right font-mono-num text-xs">${sisaSummaryText}</td>
              <td class="py-2.5 px-3 text-center text-[11px]">${badgeSummaryText}</td>
            </tr>
          `;
        }
      }

      openModal('modalRiwayatSiswa');
      safeCreateIcons();
    }

    // EKSPOR RIWAYAT INDIVIDUAL SISWA KE FILE EXCEL (.XLSX)
    function exportRiwayatSiswaExcel() {
      if (!currentRiwayatStudent) {
        alert('Data siswa belum dipilih.');
        return;
      }
      if (typeof XLSX === 'undefined') {
        alert('Pustaka SheetJS (XLSX) tidak terdeteksi.');
        return;
      }

      const s = currentRiwayatStudent;
      const calc = currentRiwayatCalc || calculateStudentTagihan(s);
      const paidMap = currentRiwayatPaidMap || getStudentPaidHistoryPerPos(s.nama);
      const receipts = currentRiwayatReceipts || [];

      let totalBayarKuitansi = receipts.reduce((acc, k) => acc + (Number(k.bayar) || 0), 0);
      const totalBayarDirect = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
      const totalBayar = totalBayarKuitansi > 0 ? totalBayarKuitansi : totalBayarDirect;
      const tagihan = Number(calc.total) || 0;
      const sisaTunggakan = Math.max(0, tagihan - totalBayar);
      const statusLunas = sisaTunggakan <= 0 ? 'LUNAS' : (totalBayar > 0 ? 'MENCICIL' : 'BELUM BAYAR');

      const wb = XLSX.utils.book_new();

      // Sheet 1: Profil & Rekap 19 Pos
      const sheetData1 = [
        ["REKAP RIWAYAT PEMBAYARAN KAS SISWA SPMB"],
        [typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.sekolah : "SMK MUHAMMADIYAH DENPASAR"],
        ["Tanggal Ekspor: " + new Date().toLocaleString('id-ID')],
        [],
        ["BIODATA SISWA"],
        ["Nama Lengkap", s.nama || "-"],
        ["Program Keahlian (Prodi)", s.prodi || "-"],
        ["Gelombang", s.gelombang ? "Gelombang " + s.gelombang : "Gelombang 1"],
        ["Asal Sekolah", s.asalSekolah || "-"],
        ["No. Telepon / WhatsApp", s.telp || "-"],
        ["Status Pembayaran", statusLunas],
        [],
        ["IKHTISAR KEUANGAN (RUPIAH)"],
        ["Total Kewajiban Tagihan", tagihan],
        ["Total Sudah Dibayar", totalBayar],
        ["Sisa Tunggakan", sisaTunggakan],
        [],
        ["RINCIAN REALISASI 19 POS PEMBIAYAAN"],
        ["No", "Nama Pos Pembiayaan", "Kategori", "Pagu / Tagihan (Rp)", "Realisasi Bayar (Rp)", "Sisa Tagihan (Rp)", "Status"]
      ];

      let sumTarget = 0, sumPaid = 0, sumSisa = 0;
      pos19Master.forEach((p, idx) => {
        const target = getStudentPosTarget(p.key, calc);
        const paid = Number(paidMap[p.key]) || 0;
        const sisa = Math.max(0, target - paid);
        sumTarget += target;
        sumPaid += paid;
        sumSisa += sisa;
        let st = (target === 0 && paid === 0) ? 'BEBAS' : (sisa <= 0 ? 'LUNAS' : (paid > 0 ? 'MENCICIL' : 'BELUM BAYAR'));
        sheetData1.push([idx + 1, p.name, p.kategori || "Pokok", target, paid, sisa, st]);
      });

      sheetData1.push(["", "TOTAL KESELURUHAN", "", sumTarget, sumPaid, sumSisa, sumSisa <= 0 ? "LUNAS" : "BELUM LUNAS"]);

      const ws1 = XLSX.utils.aoa_to_sheet(sheetData1);
      ws1['!cols'] = [
        { wch: 6 },
        { wch: 35 },
        { wch: 18 },
        { wch: 20 },
        { wch: 20 },
        { wch: 20 },
        { wch: 15 }
      ];
      XLSX.utils.book_append_sheet(wb, ws1, "Rekap 19 Pos");

      // Sheet 2: Riwayat Transaksi Kuitansi
      const sheetData2 = [
        ["DAFTAR KUITANSI PEMBAYARAN RESMI KASIR"],
        ["Nama Siswa: " + (s.nama || "-")],
        [],
        ["No", "No. Kuitansi", "Tanggal", "Metode", "Total Bayar (Rp)", "Kasir / Petugas", "Rincian Alokasi Pos"]
      ];

      if (receipts.length === 0) {
        sheetData2.push(["-", "Belum ada transaksi kuitansi", "-", "-", 0, "-", "-"]);
      } else {
        receipts.forEach((rc, idx) => {
          let rincianArr = [];
          if (rc.items && typeof rc.items === 'object') {
            Object.entries(rc.items).forEach(([k, v]) => {
              if (Number(v) > 0) rincianArr.push(`${k}: ${v}`);
            });
          }
          sheetData2.push([
            idx + 1,
            rc.noKuitansi || "-",
            rc.tgl || "-",
            rc.metode || "KAS",
            Number(rc.bayar) || 0,
            rc.kasir || (typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.bendahara : "-"),
            rincianArr.join(" | ")
          ]);
        });
      }

      const ws2 = XLSX.utils.aoa_to_sheet(sheetData2);
      ws2['!cols'] = [
        { wch: 6 },
        { wch: 22 },
        { wch: 14 },
        { wch: 12 },
        { wch: 18 },
        { wch: 25 },
        { wch: 45 }
      ];
      XLSX.utils.book_append_sheet(wb, ws2, "Riwayat Kuitansi");

      const safeFileName = (s.nama || "Siswa").replace(/[^a-zA-Z0-9_\-]/g, "_");
      const dateStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `Riwayat_Pembayaran_${safeFileName}_${dateStr}.xlsx`);
    }

    // EKSPOR REKAP KESELURUHAN STATUS SISWA KE FILE EXCEL (.XLSX)
    function exportSemuaStatusSiswaExcel() {
      if (typeof XLSX === 'undefined') {
        alert('Pustaka SheetJS (XLSX) tidak terdeteksi.');
        return;
      }

      const wb = XLSX.utils.book_new();
      const rows = [
        ["REKAPITULASI STATUS PEMBAYARAN DAN TUNGGAKAN SISWA SPMB"],
        [typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.sekolah : "SMK MUHAMMADIYAH DENPASAR"],
        ["Tanggal Ekspor: " + new Date().toLocaleString('id-ID')],
        [],
        ["No", "Nama Calon Siswa", "Program Keahlian", "Gelombang", "Asal Sekolah", "No. Telepon", "Total Tagihan (Rp)", "Sudah Dibayar (Rp)", "Sisa Tunggakan (Rp)", "Status"]
      ];

      let totalTagihanAll = 0;
      let totalBayarAll = 0;
      let totalSisaAll = 0;

      spmbStudents.forEach((s, idx) => {
        const calc = calculateStudentTagihan(s);
        const tagihan = Number(calc.total) || 0;
        const totalBayar = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
        const sisa = Math.max(0, tagihan - totalBayar);
        const status = sisa <= 0 ? 'LUNAS' : (totalBayar > 0 ? 'MENCICIL' : 'BELUM BAYAR');

        totalTagihanAll += tagihan;
        totalBayarAll += totalBayar;
        totalSisaAll += sisa;

        rows.push([
          idx + 1,
          s.nama || "-",
          s.prodi || "-",
          s.gelombang ? "Gel " + s.gelombang : "Normal",
          s.asalSekolah || "-",
          s.telp || "-",
          tagihan,
          totalBayar,
          sisa,
          status
        ]);
      });

      rows.push(["", "TOTAL SELURUH SISWA", "", "", "", "", totalTagihanAll, totalBayarAll, totalSisaAll, ""]);

      const ws = XLSX.utils.aoa_to_sheet(rows);
      ws['!cols'] = [
        { wch: 6 },
        { wch: 30 },
        { wch: 22 },
        { wch: 12 },
        { wch: 25 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 14 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, "Status Siswa SPMB");

      const dateStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `Rekap_Status_Pembayaran_Siswa_${dateStr}.xlsx`);
    }

    // CETAK RINGKASAN RIWAYAT SISWA KE FORMAT STANDAR A4
    function printRiwayatSiswa() {
      if (!currentRiwayatStudent) return;
      const printableArea = document.getElementById('printableArea');
      if (!printableArea) {
        window.print();
        return;
      }

      const s = currentRiwayatStudent;
      const calc = currentRiwayatCalc || calculateStudentTagihan(s);
      const paidMap = currentRiwayatPaidMap || getStudentPaidHistoryPerPos(s.nama);
      const receipts = currentRiwayatReceipts || [];

      let totalBayarKuitansi = receipts.reduce((acc, k) => acc + (Number(k.bayar) || 0), 0);
      const totalBayarDirect = (Number(s.pemb1) || 0) + (Number(s.pemb2) || 0) + (Number(s.pemb3) || 0);
      const totalBayar = totalBayarKuitansi > 0 ? totalBayarKuitansi : totalBayarDirect;
      const tagihan = Number(calc.total) || 0;
      const sisaTunggakan = Math.max(0, tagihan - totalBayar);
      const statusLunas = sisaTunggakan <= 0 ? 'LUNAS' : (totalBayar > 0 ? 'MENCICIL' : 'BELUM BAYAR');

      let posRowsHtml = '';
      pos19Master.forEach((p, idx) => {
        const target = getStudentPosTarget(p.key, calc);
        const paid = Number(paidMap[p.key]) || 0;
        const sisa = Math.max(0, target - paid);
        let st = (target === 0 && paid === 0) ? 'BEBAS' : (sisa <= 0 ? 'LUNAS' : (paid > 0 ? 'MENCICIL' : 'BELUM BAYAR'));
        posRowsHtml += `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
            <td style="padding: 4px 6px; text-align: center;">${idx + 1}</td>
            <td style="padding: 4px 6px; font-weight: 600;">${p.name}</td>
            <td style="padding: 4px 6px; text-align: right;">${formatRupiah(target)}</td>
            <td style="padding: 4px 6px; text-align: right; color: #047857;">${formatRupiah(paid)}</td>
            <td style="padding: 4px 6px; text-align: right; font-weight: bold; color: ${sisa <= 0 ? '#64748b' : '#b91c1c'};">${formatRupiah(sisa)}</td>
            <td style="padding: 4px 6px; text-align: center; font-weight: bold;">${st}</td>
          </tr>
        `;
      });

      let rcptRowsHtml = '';
      if (receipts.length === 0) {
        rcptRowsHtml = '<tr><td colspan="5" style="padding: 6px; text-align: center; color: #94a3b8; font-size: 11px;">Belum ada catatan kuitansi</td></tr>';
      } else {
        receipts.forEach((rc, i) => {
          rcptRowsHtml += `
            <tr style="border-bottom: 1px solid #e2e8f0; font-size: 11px;">
              <td style="padding: 4px 6px; text-align: center;">${i + 1}</td>
              <td style="padding: 4px 6px; font-family: monospace; font-weight: bold;">${rc.noKuitansi}</td>
              <td style="padding: 4px 6px;">${rc.tgl || '-'}</td>
              <td style="padding: 4px 6px; text-align: right; font-weight: bold; color: #047857;">${formatRupiah(rc.bayar)}</td>
              <td style="padding: 4px 6px;">${rc.metode || 'KAS'}</td>
            </tr>
          `;
        });
      }

      printableArea.innerHTML = `
        <div style="font-family: Arial, sans-serif; color: #0f172a; padding: 20px; max-width: 800px; margin: 0 auto; background: white;">
          <div style="text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 15px;">
            <h2 style="margin: 0; font-size: 18px; text-transform: uppercase;">${typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.sekolah : "SMK MUHAMMADIYAH DENPASAR"}</h2>
            <p style="margin: 3px 0; font-size: 12px; color: #475569;">${typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.alamat : "Jl. Batanta No. 80, Kota Denpasar - Bali"}</p>
            <h3 style="margin: 8px 0 0; font-size: 14px; text-decoration: underline;">SURAT KETERANGAN RIWAYAT PEMBAYARAN KAS SISWA</h3>
          </div>

          <table style="width: 100%; font-size: 12px; margin-bottom: 15px;">
            <tr>
              <td style="width: 25%; font-weight: bold;">Nama Calon Siswa</td>
              <td style="width: 2%;">:</td>
              <td style="width: 35%; font-weight: bold;">${s.nama || '-'}</td>
              <td style="width: 20%; font-weight: bold;">Status Pelunasan</td>
              <td style="width: 2%;">:</td>
              <td style="width: 16%; font-weight: bold; color: ${sisaTunggakan <= 0 ? '#047857' : '#b91c1c'};">${statusLunas}</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">Program Keahlian</td>
              <td>:</td>
              <td>${s.prodi || '-'} (Gel. ${s.gelombang || '1'})</td>
              <td style="font-weight: bold;">Total Tagihan</td>
              <td>:</td>
              <td style="font-weight: bold;">${formatRupiah(tagihan)}</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">Asal Sekolah</td>
              <td>:</td>
              <td>${s.asalSekolah || '-'}</td>
              <td style="font-weight: bold;">Sudah Dibayar</td>
              <td>:</td>
              <td style="font-weight: bold; color: #047857;">${formatRupiah(totalBayar)}</td>
            </tr>
            <tr>
              <td style="font-weight: bold;">No. Telepon / WA</td>
              <td>:</td>
              <td>${s.telp || '-'}</td>
              <td style="font-weight: bold;">Sisa Tunggakan</td>
              <td>:</td>
              <td style="font-weight: bold; color: ${sisaTunggakan <= 0 ? '#64748b' : '#b91c1c'};">${formatRupiah(sisaTunggakan)}</td>
            </tr>
          </table>

          <h4 style="font-size: 12px; margin: 15px 0 6px; text-transform: uppercase;">A. Rincian Realisasi 19 Pos Pembiayaan</h4>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
            <thead>
              <tr style="background: #f1f5f9; font-size: 11px; text-align: left; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
                <th style="padding: 5px 6px; text-align: center; width: 30px;">No</th>
                <th style="padding: 5px 6px;">Pos Pembiayaan</th>
                <th style="padding: 5px 6px; text-align: right;">Pagu / Tagihan</th>
                <th style="padding: 5px 6px; text-align: right;">Sudah Dibayar</th>
                <th style="padding: 5px 6px; text-align: right;">Sisa Tagihan</th>
                <th style="padding: 5px 6px; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>${posRowsHtml}</tbody>
          </table>

          <h4 style="font-size: 12px; margin: 15px 0 6px; text-transform: uppercase;">B. Daftar Kuitansi Pembayaran Masuk</h4>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
              <tr style="background: #f1f5f9; font-size: 11px; text-align: left; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
                <th style="padding: 5px 6px; text-align: center; width: 30px;">No</th>
                <th style="padding: 5px 6px;">No. Kuitansi</th>
                <th style="padding: 5px 6px;">Tanggal</th>
                <th style="padding: 5px 6px; text-align: right;">Nominal</th>
                <th style="padding: 5px 6px;">Metode</th>
              </tr>
            </thead>
            <tbody>${rcptRowsHtml}</tbody>
          </table>

          <table style="width: 100%; font-size: 11px; margin-top: 25px;">
            <tr>
              <td style="width: 50%; text-align: center;">
                <p style="margin: 0;">Mengetahui,</p>
                <p style="margin: 0; font-weight: bold;">Orang Tua / Calon Siswa</p>
                <div style="height: 50px;"></div>
                <p style="margin: 0; font-weight: bold; text-decoration: underline;">( ${s.nama || '..............................'} )</p>
              </td>
              <td style="width: 50%; text-align: center;">
                <p style="margin: 0;">${typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.kota : "Denpasar"}, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
                <p style="margin: 0; font-weight: bold;">Bendahara Penerimaan SPMB</p>
                <div style="height: 50px;"></div>
                <p style="margin: 0; font-weight: bold; text-decoration: underline;">${typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.bendahara : "Siti Kurnia Ningsih, S.Kom"}</p>
                <p style="margin: 0; color: #64748b;">NBM: ${typeof kuitansiConfig !== 'undefined' ? kuitansiConfig.nbm : "1.624.125"}</p>
              </td>
            </tr>
          </table>
        </div>
      `;

      printableArea.classList.remove('hidden');
      window.print();
      printableArea.classList.add('hidden');
    }

    // BUKA MODAL INPUT KAS DARI MODAL RIWAYAT
    function openInputKasFromRiwayat() {
      if (!currentRiwayatStudent) return;
      const studentName = currentRiwayatStudent.nama;
      closeModal('modalRiwayatSiswa');
      openModalInputKasBendahara(studentName);
    }

    // =========================================================================
    // ANTREAN PENDAFTAR ONLINE (AUTO-PULL SUPABASE CLOUD -> 1-KLIK TARIK KE KASIR)
    // =========================================================================
    let cachedOnlineQueue = [];

    async function fetchOnlineRegistrationsQueue() {
      const byKey = new Map();
      const addRec = (r, sourceTag) => {
        if (!r || !r.nama) return;
        const cleanNama = String(r.nama || '').trim();
        const cleanNisn = String(r.nisn || '').trim();
        const k = cleanNisn ? `NISN:${cleanNisn}` : `NAMA:${cleanNama.toLowerCase()}`;
        if (!byKey.has(k)) {
          byKey.set(k, Object.assign({}, r, { _source: sourceTag || r._source || 'online' }));
        }
      };

      // 1. Dari localStorage lokal (Form SPMB Online)
      try {
        const localArr = JSON.parse(localStorage.getItem('smkm_online_registrations') || '[]');
        if (Array.isArray(localArr)) localArr.forEach(r => addRec(r, 'online_local'));
      } catch (_) {}

      // 2. Dari localStorage lokal (Prospek QR Agen Guru: smkm_prospek_spmb_v1)
      const ingestLeads = (leadsArr, src) => {
        if (!Array.isArray(leadsArr)) return;
        leadsArr.forEach(l => {
          if (!l || !l.nama) return;
          addRec({
            id: l.id || Date.now(),
            noReg: l.id || `PROSPEK-${String(l.nama).slice(0, 6).toUpperCase()}`,
            tglDaftar: (l.createdAt || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
            nama: l.nama,
            nisn: l.nisn || '',
            smp: l.asalSmp || l.smp || '-',
            waSiswa: l.wa || '',
            waOrtu: l.wa || '',
            namaOrtu: l.namaOrtu || '-',
            prodi: l.prodi || 'DKV',
            jalur: l.jalur || 'Reguler Gelombang 1',
            ukuranSeragam: l.ukuranSeragam || 'M',
            agenRef: l.agenRef || 'Agen QR Guru',
            totalBiaya: 9393000,
            diskon: 1300000,
            estimasiDp: 3750000,
            _leadId: l.id,
            _source: src
          }, src);
        });
      };
      try {
        ingestLeads(JSON.parse(localStorage.getItem('smkm_prospek_spmb_v1') || '[]'), 'prospek');
      } catch (_) {}

      // 3. Tarik dari Supabase Cloud (seluruh baris smkm_online_reg_* DAN smkm_prospek_spmb_v1)
      try {
        const cfg = JSON.parse(localStorage.getItem('smkm_global_supabase_config_v1') || '{}');
        if (cfg && cfg.url && cfg.anonKey && navigator.onLine) {
          const url = String(cfg.url).replace(/\/+$/, '');
          const headers = { apikey: String(cfg.anonKey).trim(), 'Content-Type': 'application/json' };
          if (String(cfg.anonKey).trim().startsWith('eyJ')) headers.Authorization = `Bearer ${String(cfg.anonKey).trim()}`;
          const [resReg, resProspek] = await Promise.all([
            fetch(`${url}/rest/v1/skemsa_cloud_store?storage_key=like.smkm_online_reg_*&select=storage_key,storage_value,updated_at&order=updated_at.desc`, { headers }),
            fetch(`${url}/rest/v1/skemsa_cloud_store?storage_key=eq.smkm_prospek_spmb_v1&select=storage_key,storage_value`, { headers })
          ]);
          if (resReg && resReg.ok) {
            const rows = await resReg.json();
            if (Array.isArray(rows)) {
              rows.forEach(row => {
                try {
                  const parsed = JSON.parse(row.storage_value);
                  parsed._cloudKey = row.storage_key;
                  addRec(parsed, 'online_cloud');
                } catch (_) {}
              });
            }
          }
          if (resProspek && resProspek.ok) {
            const pRows = await resProspek.json();
            if (Array.isArray(pRows) && pRows[0] && pRows[0].storage_value) {
              try {
                const leadsCloud = JSON.parse(pRows[0].storage_value);
                localStorage.setItem('smkm_prospek_spmb_v1', pRows[0].storage_value);
                ingestLeads(leadsCloud, 'prospek');
              } catch (_) {}
            }
          }
        }
      } catch (e) {
        console.warn('Gagal menarik antrean online dari Cloud:', e);
      }

      cachedOnlineQueue = Array.from(byKey.values()).sort((a, b) => String(b.tglDaftar || '').localeCompare(String(a.tglDaftar || '')));
      updateOnlineQueueBadge();
      return cachedOnlineQueue;
    }

    async function deleteOnlineQueueItem(idx) {
      const r = cachedOnlineQueue[idx];
      if (!r) return;
      if (!confirm(`Hapus permanen data antrean "${r.nama}" (${r.noReg || '-'}) dari daftar antrean & Cloud?`)) return;

      // 1. Hapus dari localStorage smkm_online_registrations
      try {
        const arr = JSON.parse(localStorage.getItem('smkm_online_registrations') || '[]');
        if (Array.isArray(arr)) {
          const filtered = arr.filter(x =>
            String(x.noReg || '') !== String(r.noReg || '') &&
            String(x.nama || '').trim().toLowerCase() !== String(r.nama || '').trim().toLowerCase()
          );
          localStorage.setItem('smkm_online_registrations', JSON.stringify(filtered));
        }
      } catch (_) {}

      // 2. Jika berasal dari Prospek QR Agen, hapus juga dari smkm_prospek_spmb_v1 (lokal + Cloud)
      if (r._source === 'prospek' || r._leadId) {
        try {
          const leads = JSON.parse(localStorage.getItem('smkm_prospek_spmb_v1') || '[]');
          if (Array.isArray(leads)) {
            const nextLeads = leads.filter(l =>
              String(l.id || '') !== String(r._leadId || r.noReg || '') &&
              String(l.nama || '').trim().toLowerCase() !== String(r.nama || '').trim().toLowerCase()
            );
            const jsonLeads = JSON.stringify(nextLeads);
            localStorage.setItem('smkm_prospek_spmb_v1', jsonLeads);
            if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
              await window.SkemsaCloud.pushSingleKey('smkm_prospek_spmb_v1', jsonLeads).catch(() => {});
            }
          }
        } catch (_) {}
      }

      // 3. Hapus baris smkm_online_reg_* di Supabase Cloud bila ada
      try {
        const cfg = JSON.parse(localStorage.getItem('smkm_global_supabase_config_v1') || '{}');
        const cloudKey = r._cloudKey || (r.noReg ? `smkm_online_reg_${String(r.noReg).replace(/[^a-zA-Z0-9_-]/g, '')}` : '');
        if (cfg && cfg.url && cfg.anonKey && cloudKey && navigator.onLine) {
          const url = String(cfg.url).replace(/\/+$/, '');
          const headers = { apikey: String(cfg.anonKey).trim() };
          if (String(cfg.anonKey).trim().startsWith('eyJ')) headers.Authorization = `Bearer ${String(cfg.anonKey).trim()}`;
          await fetch(`${url}/rest/v1/skemsa_cloud_store?storage_key=eq.${encodeURIComponent(cloudKey)}`, { method: 'DELETE', headers });
        }
      } catch (_) {}

      await refreshOnlineQueueModalBody();
    }

    function isOnlineRegAlreadyInKasir(rec) {
      if (!rec) return false;
      const rNisn = String(rec.nisn || '').trim();
      const rNama = String(rec.nama || '').trim().toLowerCase();
      return (typeof spmbStudents !== 'undefined' ? spmbStudents : []).some(ex => {
        const eNisn = String(ex.nisn || '').trim();
        const eNama = String(ex.nama || '').trim().toLowerCase();
        return (rNisn && eNisn && rNisn === eNisn) || (rNama && eNama && rNama === eNama);
      });
    }

    function updateOnlineQueueBadge() {
      const badge = document.getElementById('badgeOnlineQueueCount');
      const pendingCount = cachedOnlineQueue.filter(r => !isOnlineRegAlreadyInKasir(r)).length;
      if (badge) {
        badge.textContent = String(pendingCount);
        badge.className = pendingCount > 0
          ? 'px-1.5 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white animate-pulse'
          : 'px-1.5 py-0.5 rounded-full text-[9px] font-black bg-sky-600 text-white';
      }
      const headerBadge = document.getElementById('badgeHeaderOnlineQueue');
      if (headerBadge) {
        headerBadge.textContent = String(pendingCount);
        headerBadge.className = pendingCount > 0
          ? 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white animate-pulse'
          : 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-sky-600 text-white';
      }
      renderSpmbHeaderKpiStrip();
      const banner = document.getElementById('bannerOnlineQueueAlert');
      const bTitle = document.getElementById('bannerOnlineQueueTitle');
      if (banner) {
        if (pendingCount > 0) {
          banner.classList.remove('hidden');
          if (bTitle) bTitle.textContent = `${pendingCount} Pendaftar Online Baru Menunggu Verifikasi Kasir`;
        } else {
          banner.classList.add('hidden');
        }
      }
    }

    async function openOnlineRegistrationsQueueModal() {
      try { if (typeof toggleSidebar === 'function' && window.innerWidth < 1024) toggleSidebar(true); } catch (_) {}
      let ov = document.getElementById('modalOnlineQueueSpmb');
      if (ov) ov.remove();
      ov = document.createElement('div');
      ov.id = 'modalOnlineQueueSpmb';
      ov.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;padding:16px;';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = `
        <div style="background:#ffffff;border-radius:24px;width:100%;max-width:860px;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.4);border:1px solid #cbd5e1;">
          <div style="padding:16px 24px;background:linear-gradient(90deg,#0c4a6e,#312e81,#0f172a);color:#ffffff;display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">🌐 Antrean Pendaftar Online (SPMB Online &rarr; Kasir)</h3>
              <p style="margin:2px 0 0 0;font-size:11px;color:#bae6fd;">Tarik biodata pendaftar dari HP/Online ke Kasir dalam 1 klik tanpa mengetik ulang.</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" onclick="refreshOnlineQueueModalBody()" style="padding:6px 12px;border-radius:10px;background:rgba(255,255,255,0.18);color:#fff;border:none;font-size:11px;font-weight:800;cursor:pointer;">🔄 Refresh Cloud</button>
              <button type="button" onclick="document.getElementById('modalOnlineQueueSpmb').remove()" style="padding:6px 10px;border-radius:10px;background:rgba(255,255,255,0.15);color:#fff;border:none;font-size:13px;font-weight:900;cursor:pointer;">✕</button>
            </div>
          </div>
          <div id="onlineQueueModalBody" style="padding:20px;overflow-y:auto;flex:1;font-size:12px;" class="space-y-3">
            <div style="padding:40px 0;text-align:center;color:#64748b;font-weight:600;">Memuat antrean pendaftar online dari Cloud Supabase...</div>
          </div>
        </div>
      `;
      document.body.appendChild(ov);
      await refreshOnlineQueueModalBody();
    }

    if (typeof window !== 'undefined') {
      window.openOnlineRegistrationsQueueModal = openOnlineRegistrationsQueueModal;
      window.refreshOnlineQueueModalBody = refreshOnlineQueueModalBody;
      window.importSingleOnlineRegToKasir = importSingleOnlineRegToKasir;
      window.deleteOnlineQueueItem = deleteOnlineQueueItem;
    }

    async function refreshOnlineQueueModalBody() {
      const body = document.getElementById('onlineQueueModalBody');
      if (!body) return;
      body.innerHTML = '<div class="py-10 text-center text-slate-400 font-semibold">Menarik data pendaftar online terbaru...</div>';
      const list = await fetchOnlineRegistrationsQueue();
      if (list.length === 0) {
        body.innerHTML = `
          <div class="py-10 text-center space-y-2">
            <div class="text-sm font-extrabold text-slate-700">Belum ada pendaftar online yang masuk.</div>
            <p class="text-xs text-slate-500">Begitu calon siswa mengisi Form SPMB Online (<code>spmb-smk</code>), datanya otomatis muncul di sini dan siap ditarik ke Kasir.</p>
          </div>
        `;
        return;
      }

      body.innerHTML = list.map((r, idx) => {
        const imported = isOnlineRegAlreadyInKasir(r);
        const waNum = String(r.waOrtu || r.waSiswa || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
        return `
          <div class="p-4 rounded-2xl border ${imported ? 'bg-emerald-50/50 border-emerald-200' : 'bg-white border-slate-200 shadow-2xs'} flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-mono font-extrabold text-[11px] px-2 py-0.5 rounded bg-slate-900 text-amber-300">${r.noReg || '-'}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">${r.prodi || 'DKV'}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${r.jalur || 'Reguler'}</span>
                ${r.agenRef ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">🤝 Agen: ${r.agenRef}</span>` : ''}
                ${imported
                  ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">✓ Sudah di Kasir</span>'
                  : '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-200">Menunggu Verifikasi Kasir</span>'}
              </div>
              <div class="text-sm font-black text-slate-900">${r.nama} <span class="text-[11px] font-mono font-semibold text-slate-500">(NISN: ${r.nisn || '-'})</span></div>
              <div class="text-[11px] text-slate-600">
                Asal SMP: <strong>${r.smp || '-'}</strong> &bull; Ortu: <strong>${r.namaOrtu || '-'}</strong> (${r.waOrtu || r.waSiswa || '-'}) &bull; Seragam: <strong>${r.ukuranSeragam || 'M'}</strong>
              </div>
              <div class="text-[11px] font-mono text-emerald-700 font-bold">
                Total Master: Rp ${Number(r.totalBiaya || 0).toLocaleString('id-ID')} &bull; Diskon: Rp ${Number(r.diskon || 0).toLocaleString('id-ID')} &bull; Rencana DP: Rp ${Number(r.estimasiDp || 0).toLocaleString('id-ID')}
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              ${waNum ? `<a href="https://wa.me/${waNum}?text=${encodeURIComponent('Assalamualaikum, kami dari Panitia SPMB SMK Muhammadiyah Denpasar. Data pendaftaran online ananda ' + r.nama + ' (' + (r.noReg || '') + ') sudah kami terima. Silakan konfirmasi jadwal pembayaran DP/verifikasi berkas.')}" target="_blank" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold">💬 WA</a>` : ''}
              ${imported ? `
                <button type="button" onclick="document.getElementById('modalOnlineQueueSpmb').remove(); openModalInputKasBendahara('${String(r.nama || '').replace(/'/g, "\\'")}');" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">
                  🧾 Bayar / Kuitansi
                </button>
              ` : `
                <button type="button" onclick="importSingleOnlineRegToKasir(${idx})" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer shadow-xs">
                  + Tarik ke Kasir &amp; Bayar
                </button>
              `}
              <button type="button" onclick="deleteOnlineQueueItem(${idx})" title="Hapus data tes / antrean ini secara permanen" class="px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer">
                🗑️ Hapus
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function importSingleOnlineRegToKasir(idx) {
      const r = cachedOnlineQueue[idx];
      if (!r) return;
      if (isOnlineRegAlreadyInKasir(r)) {
        document.getElementById('modalOnlineQueueSpmb')?.remove();
        openModalInputKasBendahara(r.nama);
        return;
      }

      const maxId = spmbStudents.reduce((m, s) => Math.max(m, Number(s.id) || 0), 0);
      const pKey = String(r.prodi || 'DKV').toUpperCase() === 'PH' ? 'HTL' : String(r.prodi || 'DKV').toUpperCase();
      const gelMatch = String(r.jalur || '').match(/Gelombang\s*(\d)/i);
      const gelNum = gelMatch ? Number(gelMatch[1]) : 1;
      const isMuh = /muhammadiyah/i.test(String(r.jalur || ''));

      const newStudent = {
        id: maxId + 1,
        noReg: r.noReg || `REG-${maxId + 1}`,
        nama: r.nama,
        nisn: r.nisn || '',
        nik: r.nik || '',
        tempatLahir: r.tempatLahir || '',
        tglLahir: r.tglLahir || '',
        kelamin: r.kelamin || 'L',
        agama: r.agama || 'Islam',
        smp: r.smp || '',
        alamat: r.alamat || '',
        namaOrtu: r.namaOrtu || '',
        wa: r.waOrtu || r.waSiswa || '',
        waSiswa: r.waSiswa || '',
        prodi: pKey,
        gel: gelNum,
        muhammadiyah: isMuh ? 'Ya' : 'Tidak',
        anakGuru: 'Tidak',
        tidakMampu: 'Tidak',
        ukuranSeragam: r.ukuranSeragam || 'M',
        agen: r.agenRef || 'Online Mandiri',
        statusSiswa: 'Daftar',
        tglDaftar: r.tglDaftar || new Date().toISOString().slice(0, 10),
        pemb1: 0,
        pemb2: 0,
        pemb3: 0,
        catatan: `Tarik dari SPMB Online (${r.noReg || '-'}) • Jalur: ${r.jalur || '-'}`
      };

      spmbStudents.push(newStudent);
      if (typeof saveSpmbStudentsData === 'function') saveSpmbStudentsData();
      if (typeof renderSpmbTable === 'function') renderSpmbTable();
      updateOnlineQueueBadge();

      document.getElementById('modalOnlineQueueSpmb')?.remove();
      if (confirm(`Berhasil menarik "${r.nama}" (${pKey}) ke Database SPMB Utama!\n\nBuka loket Kasir sekarang untuk input pembayaran DP & cetak kuitansi?`)) {
        openModalInputKasBendahara(r.nama);
      }
    }

    // Auto-cek jumlah antrean pendaftar online & dukung deep-link #perlengkapan dari Portal Utama
    window.addEventListener('DOMContentLoaded', () => {
      if (window.location.hash === '#perlengkapan') {
        setTimeout(() => {
          try { closeLoginOverlay(); } catch (_) {}
          try { switchTab('perlengkapan'); } catch (_) {}
        }, 250);
      }
      setTimeout(() => { fetchOnlineRegistrationsQueue().catch(() => {}); }, 1200);
    });
