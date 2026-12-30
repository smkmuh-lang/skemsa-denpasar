import { DB } from './db.js?v=3';
import { closeModal, formatDateID, todayISO, showToast } from './utils.js';
import { renderDashboard } from './modules/dashboard.js?v=3';
import { renderKalender } from './modules/kalender.js';
import { renderDatabaseMaster } from './modules/database-master.js?v=2';
import { renderKurikulum } from './modules/kurikulum.js';
import { renderPerangkatAjar } from './modules/perangkat-ajar.js';
import { renderJurnalAbsensi } from './modules/jurnal-absensi.js';
import { renderScanKartu, stopScannerIfRunning } from './modules/scan-kartu.js';
import { renderPembuatSoal } from './modules/pembuat-soal.js';
import { renderKokurikuler } from './modules/kokurikuler.js';

let currentRoute = 'dashboard';

export function navigateTo(route) {
  stopScannerIfRunning();
  currentRoute = route;
  const main = document.getElementById('app-main');
  if (!main) return;

  // Update active nav styling
  document.querySelectorAll('[data-route]').forEach(el => {
    if (el.getAttribute('data-route') === route) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });

  // Close mobile sidebar
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar && !sidebar.classList.contains('-translate-x-full') && window.innerWidth < 1024) {
    sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
  }

  switch (route) {
    case 'dashboard':
      renderDashboard(main, navigateTo);
      break;
    case 'kalender':
      renderKalender(main);
      break;
    case 'database':
      renderDatabaseMaster(main);
      break;
    case 'kurikulum':
      renderKurikulum(main);
      break;
    case 'perangkat-ajar':
      renderPerangkatAjar(main, 'modul');
      break;
    case 'asesmen':
      renderPerangkatAjar(main, 'asesmen');
      break;
    case 'jurnal-absensi':
      renderJurnalAbsensi(main, 'jurnal');
      break;
    case 'scan-kartu':
      renderScanKartu(main);
      break;
    case 'pembuat-soal':
      renderPembuatSoal(main);
      break;
    case 'kokurikuler':
      renderKokurikuler(main);
      break;
    default:
      renderDashboard(main, navigateTo);
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }
  main.scrollTop = 0;
}

async function handleSyncSkemsa(silent = false) {
  const badge = document.getElementById('topbar-sync-badge');
  try {
    if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
      await Promise.all([
        window.SkemsaCloud.pullSingleKey('kesiswaan_master_students').catch(() => false),
        window.SkemsaCloud.pullSingleKey('smkm_portal_users_v1').catch(() => false),
        window.SkemsaCloud.pullSingleKey('smkm_kurikulum_state_v1').catch(() => false),
        window.SkemsaCloud.pullSingleKey('smkm_buku_guru_state_v1').catch(() => false)
      ]);
    }
  } catch (_) {}

  const db = DB.syncFromSkemsaMaster();
  const schoolNameEl = document.getElementById('topbar-school');
  if (schoolNameEl) schoolNameEl.textContent = `${db.school.nama} • NPSN ${db.school.npsn}`;
  if (badge) {
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span> ${db.teachers.length} Guru &bull; ${db.students.length} Siswa`;
  }
  navigateTo(currentRoute);
  if (!silent) {
    showToast(`Sinkronisasi selesai: ${db.teachers.length} guru & ${db.students.length} siswa aktif SKeMSA.`, 'success');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const db = DB.syncFromSkemsaMaster();
  const schoolNameEl = document.getElementById('topbar-school');
  if (schoolNameEl) schoolNameEl.textContent = `${db.school.nama} • NPSN ${db.school.npsn}`;

  const badge = document.getElementById('topbar-sync-badge');
  if (badge) {
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span> ${db.teachers.length} Guru &bull; ${db.students.length} Siswa`;
  }

  const dateEl = document.getElementById('topbar-date');
  const updateClock = () => {
    const now = new Date();
    if (dateEl) {
      dateEl.textContent = `${formatDateID(todayISO())} • ${now.toTimeString().slice(0, 8)} WITA`;
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  document.querySelectorAll('[data-route]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-route')));
  });

  // Mobile sidebar toggle
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const toggleBtn = document.getElementById('btn-toggle-sidebar');
  const closeBtn = document.getElementById('btn-close-sidebar');
  const toggleSidebar = (open) => {
    if (!sidebar || !backdrop) return;
    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
    }
  };
  if (toggleBtn) toggleBtn.onclick = () => toggleSidebar(sidebar.classList.contains('-translate-x-full'));
  if (closeBtn) closeBtn.onclick = () => toggleSidebar(false);
  if (backdrop) backdrop.onclick = () => toggleSidebar(false);

  // Sync button
  const syncBtn = document.getElementById('btn-sync-skemsa');
  if (syncBtn) syncBtn.onclick = () => handleSyncSkemsa(false);

  // Modal close handlers
  const modalCloseBtn = document.getElementById('app-modal-close');
  const modalOverlay = document.getElementById('app-modal');
  if (modalCloseBtn) modalCloseBtn.onclick = closeModal;
  if (modalOverlay) {
    modalOverlay.onclick = (e) => {
      if (e.target === modalOverlay) closeModal();
    };
  }

  navigateTo('dashboard');
  // Auto-pull background dari Supabase bila online
  handleSyncSkemsa(true);
});
