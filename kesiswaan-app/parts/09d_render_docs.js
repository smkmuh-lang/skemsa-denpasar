    // ==========================================
    // 11. RENDER DASHBOARD & DATABASE SISWA
    // ==========================================

    function renderDashboardView() {
      const totalSiswa = masterStudents.length;
      let totalPrestasi = 0;
      let totalKasus = 0;
      let countPengawasan = 0;

      masterStudents.forEach(s => {
        const saldo = s.saldoAwal + s.plus + s.minus;
        totalPrestasi += s.plus;
        if (s.minus < 0) totalKasus++;
        if (saldo <= schoolSettings.bkThreshold) countPengawasan++;
      });

      const elTotal = document.getElementById('dashTotalSiswa');
      if (elTotal) elTotal.textContent = totalSiswa + " Siswa";
      const elPres = document.getElementById('dashTotalPrestasi');
      if (elPres) elPres.textContent = "+" + Number(totalPrestasi).toLocaleString('id-ID') + " Poin";
      const elKasus = document.getElementById('dashTotalKasus');
      if (elKasus) elKasus.textContent = totalKasus + " Kasus";
      const elPeng = document.getElementById('dashSiswaKasus');
      if (elPeng) elPeng.textContent = countPengawasan + " Siswa";

      // Top Prestasi Table (Khaila, Azzam, Aisyah, Antika, dll)
      const tbodyTop = document.getElementById('dashTopPrestasiBody');
      if (tbodyTop) {
        tbodyTop.innerHTML = '';
        const topList = [...masterStudents].sort((a,b) => b.plus - a.plus).slice(0, 10);
        topList.forEach((s, idx) => {
          const saldo = s.saldoAwal + s.plus + s.minus;
          const tr = document.createElement('tr');
          tr.className = "hover:bg-amber-50/40 transition";
          tr.innerHTML = `
            <td class="py-2.5 font-bold text-amber-600">#${idx + 1}</td>
            <td class="py-2.5">
              <button onclick="openStudentDetailModal('${s.nis}')" class="text-left font-bold text-slate-900 hover:text-indigo-600 hover:underline cursor-pointer flex items-center gap-1.5" title="Klik untuk lihat detail biodata lengkap">
                ${s.nama}
              </button>
            </td>
            <td class="py-2.5 font-semibold text-slate-700">${s.kelas}</td>
            <td class="py-2.5 text-center font-mono font-bold text-emerald-700">+${s.plus} Poin</td>
            <td class="py-2.5 text-right font-mono font-black text-indigo-900">${saldo}</td>
          `;
          tbodyTop.appendChild(tr);
        });
      }

      // Siswa Dalam Pengawasan Table (Poin <= 850)
      const tbodyKritis = document.getElementById('dashSiswaKritisBody');
      if (tbodyKritis) {
        tbodyKritis.innerHTML = '';
        const kritisList = masterStudents.filter(s => (s.saldoAwal + s.plus + s.minus) <= schoolSettings.bkThreshold);
        if (kritisList.length === 0) {
          tbodyKritis.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-slate-400">Seluruh siswa berada dalam zona aman karakter (> 850 poin).</td></tr>';
        } else {
          kritisList.forEach(s => {
            const saldo = s.saldoAwal + s.plus + s.minus;
            let statusBadge = "bg-amber-100 text-amber-800";
            let statusText = "Pengawasan BK";
            if (saldo <= schoolSettings.sp1Threshold) {
              statusBadge = "bg-rose-100 text-rose-800 font-bold";
              statusText = "SP 1 & Panggilan Ortu";
            }

            const tr = document.createElement('tr');
            tr.className = "hover:bg-rose-50/40 transition";
            tr.innerHTML = `
              <td class="py-2.5 font-mono text-slate-500">${s.nis}</td>
              <td class="py-2.5">
                <button onclick="openStudentDetailModal('${s.nis}')" class="text-left font-bold text-slate-900 hover:text-rose-600 hover:underline cursor-pointer flex items-center gap-1.5" title="Klik untuk lihat detail biodata & pelanggaran">
                  ${s.nama}
                </button>
              </td>
              <td class="py-2.5 font-semibold text-rose-700">${s.kelas}</td>
              <td class="py-2.5 text-center font-mono font-black text-rose-700">${saldo}</td>
              <td class="py-2.5 text-right"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadge}">${statusText}</span></td>
            `;
            tbodyKritis.appendChild(tr);
          });
        }
      }
    }

    function filterDatabaseCategory(cat) {
      currentFilteredCategory = cat;
      const tabs = ['ALL', 'X', 'XI', 'XII', 'ALUMNI'];
      tabs.forEach(c => {
        const btn = document.getElementById(`filter-btn-${c}`);
        if (btn) {
          if (c === cat) btn.className = "px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold transition";
          else btn.className = "px-3 py-1.5 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition";
        }
      });
      renderDatabaseStudents();
    }

    function renderDatabaseStudents() {
      const tbody = document.getElementById('dbStudentTableBody');
      if (!tbody) return;

      const search = (document.getElementById('searchDbInput')?.value || '').toLowerCase().trim();
      const statusPoin = document.getElementById('filterStatusPoin')?.value || 'ALL';
      const jurusan = document.getElementById('filterJurusan')?.value || 'ALL';
      tbody.innerHTML = '';
      let count = 0;

      masterStudents.forEach(s => {
        const isAlumni = s.status === 'alumni' || s.kelas === 'Alumni';
        let matchCat = true;
        if (currentFilteredCategory === 'X') matchCat = s.kelas.startsWith('X') && !s.kelas.startsWith('XI') && !s.kelas.startsWith('XII') && !isAlumni;
        else if (currentFilteredCategory === 'XI') matchCat = s.kelas.startsWith('XI') && !isAlumni;
        else if (currentFilteredCategory === 'XII') matchCat = s.kelas.startsWith('XII') && !isAlumni;
        else if (currentFilteredCategory === 'ALUMNI') matchCat = isAlumni;

        const saldo = (s.saldoAwal || 1000) + (s.plus || 0) + (s.minus || 0);
        let matchStatus = true;
        if (statusPoin === 'PRESTASI') matchStatus = s.plus > 0 || saldo > 1000;
        else if (statusPoin === 'AMAN') matchStatus = saldo === 1000 && s.minus === 0;
        else if (statusPoin === 'PENGAWASAN') matchStatus = saldo < 1000 || s.minus < 0;

        let matchJurusan = true;
        if (jurusan !== 'ALL') {
          matchJurusan = s.prodi === jurusan;
        }

        const matchSearch = (s.nama || '').toLowerCase().includes(search) || 
                            s.nis.toString().includes(search) || 
                            (s.nisn || '').toString().includes(search) ||
                            (s.kelas || '').toLowerCase().includes(search) || 
                            (s.prodi || '').toLowerCase().includes(search);

        if (!matchCat || !matchStatus || !matchJurusan || !matchSearch) return;
        count++;

        let statusBadge = "bg-emerald-100 text-emerald-800";
        let statusTitle = "AMAN / NAIK KELAS";
        if (isAlumni) { statusBadge = "bg-purple-100 text-purple-800"; statusTitle = "Alumni Lulus"; }
        else if (saldo > 1000) { statusBadge = "bg-amber-100 text-amber-900"; statusTitle = "⭐ Bintang Sekolah"; }
        else if (saldo <= schoolSettings.sp1Threshold) { statusBadge = "bg-rose-100 text-rose-800 font-bold"; statusTitle = "🚨 Peringatan SP 1"; }
        else if (saldo <= schoolSettings.bkThreshold) { statusBadge = "bg-amber-50 text-amber-800 font-bold"; statusTitle = "⚠️ Bimbingan BK"; }

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-3 text-center font-mono font-bold text-slate-600">${s.nis}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">
            <button onclick="openStudentDetailModal('${s.nis}')" class="text-left font-bold text-slate-900 hover:text-indigo-600 hover:underline cursor-pointer flex items-center gap-1.5" title="Klik untuk buka biodata lengkap & berkas">
              ${s.nama}
              ${s.plus > 0 ? '<span class="ml-1 text-[10px] text-amber-600 font-bold">⭐</span>' : ''}
            </button>
          </td>
          <td class="py-2.5 px-3 text-center font-semibold text-slate-700">${s.kelas}</td>
          <td class="py-2.5 px-3 text-center font-bold text-indigo-700">${s.prodi}</td>
          <td class="py-2.5 px-3 text-right font-mono text-slate-500">${s.saldoAwal || 1000}</td>
          <td class="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">${s.plus > 0 ? '+' + s.plus : '0'}</td>
          <td class="py-2.5 px-3 text-right font-mono font-bold text-rose-700">${s.minus < 0 ? s.minus : '0'}</td>
          <td class="py-2.5 px-3 text-right font-mono font-black text-slate-900 text-sm">${saldo}</td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBadge}">${statusTitle}</span>
          </td>
          <td class="py-2.5 px-3 text-center">
            <div class="flex items-center justify-center gap-1">
              <button onclick="openStudentDetailModal('${s.nis}')" title="Detail Biodata Lengkap" class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="user" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="openCardForStudent('${s.nis}')" title="Cetak Kartu Tanda Pelajar" class="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="id-card" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="openRaportForStudent('${s.nis}')" title="Cetak Raport Disiplin" class="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="openEditStudentModal('${s.nis}')" title="Edit Data Siswa" class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      if (window.lucide) lucide.createIcons();
    }

    // ==========================================
    // 12. RENDER TABLES: LOG, KATALOG, EKSKUL, ALUMNI
    // ==========================================

    function renderPoinLogTable() {
      const tbody = document.getElementById('poinLogTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      poinLogHistory.forEach((l, idx) => {
        const isPelanggaran = l.total < 0;
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono font-bold text-slate-500">${l.id}</td>
          <td class="py-2.5 px-3 font-mono text-slate-600">${l.tgl}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">${l.nama}</td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-600">${l.nis}</td>
          <td class="py-2.5 px-2 text-center font-semibold text-slate-700">${l.kelas}</td>
          <td class="py-2.5 px-2 text-center font-mono font-bold ${isPelanggaran ? 'text-rose-700' : 'text-emerald-700'}">${l.kode}</td>
          <td class="py-2.5 px-4 font-medium text-slate-800">${l.ket}</td>
          <td class="py-2.5 px-2 text-center font-mono">${l.qty || 1}</td>
          <td class="py-2.5 px-3 text-right font-mono font-black ${isPelanggaran ? 'text-rose-700' : 'text-emerald-700'}">${isPelanggaran ? l.total : '+' + l.total}</td>
          <td class="py-2.5 px-3 text-slate-500">${l.pelapor || '-'}</td>
          <td class="py-2.5 px-2 text-center">
            <button onclick="deletePoinLog(${idx})" title="Hapus transaksi" class="p-1 text-slate-400 hover:text-rose-600 transition"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    function renderKatalogPoinTable() {
      const tbodyPel = document.getElementById('katalogPelanggaranTableBody');
      const tbodyPres = document.getElementById('katalogPrestasiTableBody');
      if (tbodyPel) tbodyPel.innerHTML = '';
      if (tbodyPres) tbodyPres.innerHTML = '';

      katalogPoinMerit.forEach(k => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        if (k.tipe === 'Pelanggaran' && tbodyPel) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-rose-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${k.kategori || 'Umum'}</span></td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-rose-700">${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <button onclick="openEditKatalogRule('${k.kode}')" title="Edit Nilai Bobot Poin" class="p-1 text-indigo-600 hover:text-indigo-800 mr-2"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
              <button onclick="deleteKatalogRule('${k.kode}')" title="Hapus Aturan" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
            </td>
          `;
          tbodyPel.appendChild(tr);
        } else if (k.tipe === 'Prestasi' && tbodyPres) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">${k.kategori || 'Umum'}</span></td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-700">+${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <button onclick="openEditKatalogRule('${k.kode}')" title="Edit Nilai Bobot Poin" class="p-1 text-indigo-600 hover:text-indigo-800 mr-2"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
              <button onclick="deleteKatalogRule('${k.kode}')" title="Hapus Aturan" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
            </td>
          `;
          tbodyPres.appendChild(tr);
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    function renderEkskulTable() {
      const tbody = document.getElementById('ekskulMasterTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';
      masterEkskulList.forEach((e, idx) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-3 px-3 text-center font-mono text-slate-500">${e.no}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${e.nama}</td>
          <td class="py-3 px-3 text-slate-700">${e.hari}</td>
          <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${e.sifat === 'WAJIB' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'}">${e.sifat}</span></td>
          <td class="py-3 px-3 text-center font-mono font-bold text-indigo-700">${e.anggota} Siswa</td>
          <td class="py-3 px-4 text-slate-700">${e.pembina}</td>
          <td class="py-3 px-3 text-center">
            <button onclick="deleteEkskul(${idx})" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    function renderEkskulPilihanTable() {
      const tbody = document.getElementById('ekskulPilihanTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';
      ekskulPilihanSiswa.forEach(p => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-2.5 px-3 text-center font-mono text-slate-500">${p.no}</td>
          <td class="py-2.5 px-3 text-center font-mono font-bold text-slate-700">${p.nis}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">${p.nama}</td>
          <td class="py-2.5 px-3 text-center font-semibold text-slate-700">${p.kelas}</td>
          <td class="py-2.5 px-4 font-bold text-amber-700">${p.ekskul}</td>
          <td class="py-2.5 px-3 text-slate-700">${p.hari}</td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    function renderTracerAlumniTable() {
      const tbody = document.getElementById('tracerAlumniTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';
      tracerAlumniList.forEach(a => {
        let badge = "bg-emerald-100 text-emerald-800";
        if (a.status.includes("Kuliah")) badge = "bg-indigo-100 text-indigo-800";
        if (a.status.includes("Wirausaha")) badge = "bg-amber-100 text-amber-800";

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-3 px-3 text-center font-mono font-bold text-slate-600">${a.id}</td>
          <td class="py-3 px-3 text-center font-mono text-slate-700">${a.tahun}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${a.nama}</td>
          <td class="py-3 px-3 text-center font-mono text-slate-600">${a.nis}</td>
          <td class="py-3 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badge}">${a.status}</span></td>
          <td class="py-3 px-4 font-medium text-slate-800">${a.instansi}</td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    // ==========================================
    // 13. CETAK DOKUMEN: RAPORT, SP & KARTU PELAJAR
    // ==========================================

    function setDocPreviewMode(mode) {
      docPreviewMode = mode;
      const bRaport = document.getElementById('btnDocRaport');
      const bSP = document.getElementById('btnDocSP');
      const bKartu = document.getElementById('btnDocKartu');
      const pnlSp = document.getElementById('spEditPanel');
      const pnlKartu = document.getElementById('kartuControlPanel');

      if (bRaport) bRaport.className = mode === 'raport' ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-indigo-700 shadow-2xs flex items-center gap-1.5 transition" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
      if (bSP) bSP.className = mode === 'sp' ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-700 shadow-2xs flex items-center gap-1.5 transition" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
      if (bKartu) bKartu.className = mode === 'kartu' ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-blue-700 shadow-2xs flex items-center gap-1.5 transition" : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";

      if (pnlSp) {
        if (mode === 'sp') {
          pnlSp.classList.remove('hidden');
          // Fill inputs
          document.getElementById('spEditJudul').value = spCustomConfig.judul;
          document.getElementById('spEditNomor').value = spCustomConfig.nomor;
          document.getElementById('spEditTglSurat').value = spCustomConfig.tglSurat;
          document.getElementById('spEditPerihal').value = spCustomConfig.perihal;
          document.getElementById('spEditHariTgl').value = spCustomConfig.hariTgl;
          document.getElementById('spEditWaktu').value = spCustomConfig.waktu;
          document.getElementById('spEditTempat').value = spCustomConfig.tempat;
          document.getElementById('spEditCatatan').value = spCustomConfig.catatanKhusus || '';
        } else {
          pnlSp.classList.add('hidden');
        }
      }

      if (pnlKartu) {
        if (mode === 'kartu') pnlKartu.classList.remove('hidden');
        else pnlKartu.classList.add('hidden');
      }

      renderDocumentPreview();
    }

    function updateSpConfigFromInput() {
      spCustomConfig.judul = document.getElementById('spEditJudul').value.trim();
      spCustomConfig.nomor = document.getElementById('spEditNomor').value.trim();
      spCustomConfig.tglSurat = document.getElementById('spEditTglSurat').value.trim();
      spCustomConfig.perihal = document.getElementById('spEditPerihal').value.trim();
      spCustomConfig.hariTgl = document.getElementById('spEditHariTgl').value.trim();
      spCustomConfig.waktu = document.getElementById('spEditWaktu').value.trim();
      spCustomConfig.tempat = document.getElementById('spEditTempat').value.trim();
      spCustomConfig.catatanKhusus = document.getElementById('spEditCatatan').value.trim();

      saveStateToLocalStorage();
      renderDocumentPreview();
    }

    function resetSpConfigToDefault() {
      spCustomConfig = Object.assign({}, defaultSpConfig);
      saveStateToLocalStorage();
      setDocPreviewMode('sp');
    }

    function openRaportForStudent(nis) {
      switchTab('dokumen');
      setDocPreviewMode('raport');
      const sel = document.getElementById('selectStudentDoc');
      if (sel) sel.value = nis;
      renderDocumentPreview(nis);
    }

    function openCardForStudent(nis) {
      switchTab('dokumen');
      setDocPreviewMode('kartu');
      const sel = document.getElementById('selectStudentDoc');
      if (nis && sel) sel.value = nis;
      renderDocumentPreview(nis);
    }

    function toggleCardSide(side) {
      cardPreviewSide = side;
      ['Both', 'Front', 'Back'].forEach(s => {
        const btn = document.getElementById('btnCard' + s);
        if (btn) {
          if (s.toLowerCase() === side) {
            btn.className = "px-3 py-1.5 bg-blue-600 text-white font-bold rounded-xl text-xs";
          } else {
            btn.className = "px-3 py-1.5 bg-white text-slate-700 border border-slate-200 font-bold rounded-xl text-xs";
          }
        }
      });
      renderDocumentPreview();
    }

    function printCollectiveCards() {
      const sel = document.getElementById('selectStudentDoc');
      const currentNis = sel?.value;
      const currentS = masterStudents.find(x => x.nis.toString() === currentNis?.toString()) || masterStudents[0];
      const targetKelas = currentS ? currentS.kelas : 'XA';

      const studentsToPrint = masterStudents.filter(s => s.kelas === targetKelas);

      let gridHtml = `
        <div class="no-print mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl flex justify-between items-center text-xs">
          <div>
            <strong>Mode Cetak Kartu Kolektif Kelas: ${targetKelas} (${studentsToPrint.length} Siswa)</strong>
            <p class="text-slate-500 text-[11px]">Siap dicetak pada kertas A4 (potong sesuai garis kartu).</p>
          </div>
          <button onclick="window.print()" class="px-3.5 py-1.5 bg-blue-600 text-white font-bold rounded-xl">Cetak Sekarang</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center">
      `;

      studentsToPrint.forEach(s => {
        gridHtml += renderSingleCardHtml(s, 'front');
        gridHtml += renderSingleCardHtml(s, 'back');
      });

      gridHtml += `</div>`;

      const container = document.getElementById('docPreviewContainer');
      if (container) {
        container.innerHTML = gridHtml;
        if (window.lucide) lucide.createIcons();
      }
    }

    function renderSingleCardHtml(s, side) {
      const photoUrl = getStudentPhotoUrl(s);
      let prodiLabel = s.prodi;
      if (s.prodi === 'DKV') prodiLabel = "Desain Komunikasi Visual";
      if (s.prodi === 'KUL') prodiLabel = "Kuliner (Tata Boga)";
      if (s.prodi === 'PH') prodiLabel = "Perhotelan";

      if (side === 'front') {
        return `
          <!-- KARTU TAMPAK DEPAN (CR80) -->
          <div class="id-card-box bg-white border-2 border-slate-300 rounded-2xl shadow-md p-3.5 flex flex-col justify-between relative overflow-hidden select-none text-[11px]">
            <!-- Background Decorative Header -->
            <div class="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 rounded-full pointer-events-none"></div>
            <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-600 via-indigo-600 to-sky-500"></div>

            <!-- Kop Kartu -->
            <div class="flex items-center gap-2 border-b border-slate-200 pb-2">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-rose-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                <i data-lucide="shield-check" class="w-5 h-5"></i>
              </div>
              <div class="leading-tight">
                <div class="text-[9px] font-black tracking-widest text-indigo-700 uppercase">KARTU TANDA PELAJAR</div>
                <div class="text-xs font-black text-slate-900 tracking-tight">${schoolSettings.namaSekolah}</div>
                <div class="text-[8px] text-slate-500 font-semibold">NPSN: ${schoolSettings.npsn} • ${schoolSettings.akreditasi}</div>
              </div>
            </div>

            <!-- Body Kartu: Pasfoto & Data Siswa -->
            <div class="flex items-center gap-3 my-1">
              <!-- Pasfoto 3x4 Siswa -->
              <div class="w-20 h-24 rounded-xl border border-slate-300 overflow-hidden bg-slate-100 shrink-0 shadow-2xs">
                <img src="${photoUrl}" alt="Foto ${s.nama}" class="w-full h-full object-cover" onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'80\' height=\'100\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394a3b8\' stroke-width=\'1.5\'><path d=\'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2\'></path><circle cx=\'12\' cy=\'7\' r=\'4\'></circle></svg>'">
              </div>

              <!-- Biodata Singkat -->
              <div class="flex-1 space-y-0.5 leading-tight overflow-hidden">
                <div class="font-black text-slate-900 text-xs truncate uppercase">${s.nama}</div>
                <div class="text-[10px] text-indigo-700 font-bold">${prodiLabel} (${s.kelas})</div>
                
                <div class="text-[9px] text-slate-600 pt-1 space-y-0.5">
                  <div class="flex"><span class="w-14 font-semibold text-slate-500">NIS / NISN</span>: <strong class="font-mono text-slate-800 ml-1">${s.nis} / ${s.nisn || '-'}</strong></div>
                  <div class="flex"><span class="w-14 font-semibold text-slate-500">TTL</span>: <span class="truncate ml-1">${s.tempatLahir || 'Denpasar'}, ${s.tanggalLahir || '-'}</span></div>
                  <div class="flex"><span class="w-14 font-semibold text-slate-500">JK / Gol</span>: <span class="ml-1">${s.jenisKelamin === 'PEREMPUAN' ? 'P' : 'L'} • Gol: ${s.golDarah || '-'}</span></div>
                </div>
              </div>
            </div>

            <!-- Footer Barcode & QR -->
            <div class="border-t border-slate-200 pt-1.5 flex items-center justify-between text-[8px] text-slate-500">
              <div>
                <span class="font-mono font-bold text-slate-800 tracking-widest text-[9px]">||||| ||| |||| || |||</span>
                <span class="block text-[7px] text-slate-400">NIS: ${s.nis}</span>
              </div>
              <div class="text-right">
                <span class="font-bold text-slate-700 block">Berlaku Selama:</span>
                <span class="text-[8px] text-indigo-700 font-bold">Menjadi Peserta Didik</span>
              </div>
            </div>
          </div>
        `;
      } else {
        return `
          <!-- KARTU TAMPAK BELAKANG (CR80) -->
          <div class="id-card-box bg-slate-50 border-2 border-slate-300 rounded-2xl shadow-md p-3.5 flex flex-col justify-between relative overflow-hidden select-none text-[11px]">
            <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-500 via-indigo-600 to-rose-600"></div>

            <div class="text-center border-b border-slate-200 pb-1.5">
              <span class="text-[10px] font-black uppercase tracking-wider text-slate-800">KETENTUAN KARTU TANDA PELAJAR</span>
            </div>

            <!-- Tata Tertib 5 Poin -->
            <div class="text-[8px] leading-tight text-slate-600 space-y-1 my-1 px-1">
              <div>1. Kartu ini adalah bukti identitas sah siswa SMK Muhammadiyah Denpasar.</div>
              <div>2. Wajib dibawa setiap hari dan saat mengikuti kegiatan sekolah.</div>
              <div>3. Tidak boleh dipinjamkan atau dialihkan kepada siapapun.</div>
              <div>4. Apabila kartu ini hilang atau rusak, segera lapor ke Bagian Kesiswaan.</div>
              <div>5. Barang siapa menemukan kartu ini mohon mengembalikan ke alamat sekolah.</div>
            </div>

            <!-- Tanda Tangan & Cap Digital Kepala Sekolah -->
            <div class="border-t border-slate-200 pt-1 flex items-end justify-between">
              <div class="text-[7px] text-slate-500 leading-tight">
                <strong>${schoolSettings.namaSekolah}</strong><br>
                ${schoolSettings.alamat}<br>
                Telp: ${schoolSettings.telp}
              </div>
              <div class="text-center text-[8px] shrink-0">
                <span class="text-slate-500 block">${schoolSettings.kota}, ${schoolSettings.tahunAjaran.slice(0,4)}</span>
                <span class="font-bold text-slate-700">Kepala Sekolah,</span>
                <div class="h-5"></div>
                <strong class="font-bold underline text-slate-900 block text-[8px]">${schoolSettings.kepalaSekolah}</strong>
                <span class="font-mono text-[7px] text-slate-500">NBM: ${schoolSettings.nbmKepsek}</span>
              </div>
            </div>
          </div>
        `;
      }
    }

    function renderDocumentPreview(selectedNis) {
      const sel = document.getElementById('selectStudentDoc');
      const nis = selectedNis || sel?.value || (masterStudents[0]?.nis);
      const s = masterStudents.find(x => x.nis.toString() === nis?.toString()) || masterStudents[0];
      const container = document.getElementById('docPreviewContainer');
      if (!s || !container) return;

      const saldo = (s.saldoAwal || 1000) + (s.plus || 0) + (s.minus || 0);
      const studentLogs = poinLogHistory.filter(l => l.nis.toString() === s.nis.toString());
      const pelLogs = studentLogs.filter(l => l.total < 0);
      const presLogs = studentLogs.filter(l => l.total > 0);

      let docHtml = "";

      if (docPreviewMode === 'raport') {
        docHtml = `
          <!-- KOP SURAT RESMI RAPORT -->
          <div class="border-b-2 border-slate-900 pb-3 mb-6 text-center">
            <h1 class="text-xl font-black text-slate-900 tracking-tight">${schoolSettings.namaSekolah}</h1>
            <div class="text-xs font-bold text-slate-700 uppercase tracking-widest mt-0.5">${schoolSettings.akreditasi} • NPSN: ${schoolSettings.npsn}</div>
            <h2 class="text-sm font-extrabold text-slate-900 uppercase tracking-wider mt-2 underline">LAPORAN REKAM JEJAK KEDISIPLINAN & PRESTASI SISWA</h2>
            <div class="text-[11px] text-slate-500 mt-0.5">Tahun Ajaran ${schoolSettings.tahunAjaran} • Semester ${schoolSettings.semester}</div>
          </div>

          <!-- BIODATA SISWA -->
          <div class="grid grid-cols-2 gap-4 mb-5 pb-3 border-b border-slate-200 text-xs">
            <div class="space-y-1">
              <div class="flex"><span class="w-32 text-slate-500 font-medium">Nomor Induk (NIS)</span><strong class="font-mono text-slate-900">: ${s.nis}</strong></div>
              <div class="flex"><span class="w-32 text-slate-500 font-medium">NISN Siswa</span><strong class="font-mono text-slate-900">: ${s.nisn || '-'}</strong></div>
              <div class="flex"><span class="w-32 text-slate-500 font-medium">Nama Lengkap Siswa</span><strong class="text-slate-900">: ${s.nama}</strong></div>
            </div>
            <div class="space-y-1">
              <div class="flex"><span class="w-28 text-slate-500 font-medium">Kelas / Jurusan</span><strong class="text-slate-900">: ${s.kelas} (${s.prodi})</strong></div>
              <div class="flex"><span class="w-28 text-slate-500 font-medium">Tahun Ajaran</span><span class="text-slate-800">: ${schoolSettings.tahunAjaran}</span></div>
              <div class="flex"><span class="w-28 text-slate-500 font-medium">Semester</span><span class="text-slate-800">: ${schoolSettings.semester}</span></div>
            </div>
          </div>

          <!-- RINGKASAN STATUS POIN -->
          <div class="mb-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div class="text-[11px] font-black uppercase text-slate-700 mb-2 border-b border-slate-200 pb-1">RINGKASAN STATUS POIN DISIPLIN</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div>
                <span class="text-[10px] uppercase font-bold text-slate-500 block">Saldo Awal</span>
                <strong class="text-sm font-mono text-slate-900">${s.saldoAwal || 1000}</strong>
              </div>
              <div>
                <span class="text-[10px] uppercase font-bold text-rose-700 block">Poin Pelanggaran (-)</span>
                <strong class="text-sm font-mono text-rose-700">${s.minus}</strong>
              </div>
              <div>
                <span class="text-[10px] uppercase font-bold text-emerald-700 block">Poin Prestasi (+)</span>
                <strong class="text-sm font-mono text-emerald-700">+${s.plus}</strong>
              </div>
              <div>
                <span class="text-[10px] uppercase font-bold text-indigo-700 block">Sisa Saldo Akhir</span>
                <strong class="text-base font-mono font-black text-indigo-900">${saldo}</strong>
              </div>
            </div>
          </div>

          <!-- TABEL PELANGGARAN MINUS POIN (-) -->
          <div class="mb-6">
            <div class="text-[11px] font-black uppercase text-rose-800 mb-1 flex items-center gap-1.5">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> CATATAN PELANGGARAN MINUS POIN (-)
            </div>
            <table class="w-full text-left border border-slate-300 text-[11px]">
              <thead class="bg-rose-50 border-b border-slate-300 font-bold uppercase text-[9px]">
                <tr>
                  <th class="p-2 border-r border-slate-300">Tanggal</th>
                  <th class="p-2 border-r border-slate-300 text-center">Kode</th>
                  <th class="p-2 border-r border-slate-300">Bentuk Pelanggaran</th>
                  <th class="p-2 border-r border-slate-300 text-center">Qty</th>
                  <th class="p-2 text-right">Poin (-)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${pelLogs.length > 0 ? pelLogs.map(l => `
                  <tr>
                    <td class="p-2 border-r border-slate-300 font-mono text-slate-600">${l.tgl}</td>
                    <td class="p-2 border-r border-slate-300 font-mono font-bold text-rose-700 text-center">${l.kode}</td>
                    <td class="p-2 border-r border-slate-300 text-slate-800">${l.ket}</td>
                    <td class="p-2 border-r border-slate-300 font-mono text-center">${l.qty || 1}</td>
                    <td class="p-2 text-right font-mono font-bold text-rose-700">${l.total}</td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="p-3 text-center text-slate-400">Tidak ada catatan pelanggaran (Karakter Bersih).</td></tr>`}
              </tbody>
              <tfoot class="border-t border-slate-300 bg-slate-50 font-bold">
                <tr>
                  <td colspan="4" class="p-2 text-right uppercase text-[10px]">TOTAL POIN PELANGGARAN:</td>
                  <td class="p-2 text-right font-mono text-rose-700">${s.minus}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- TABEL PRESTASI PLUS POIN (+) -->
          <div class="mb-8">
            <div class="text-[11px] font-black uppercase text-emerald-800 mb-1 flex items-center gap-1.5">
              <i data-lucide="award" class="w-3.5 h-3.5"></i> CATATAN PENGHARGAAN & PRESTASI PLUS POIN (+)
            </div>
            <table class="w-full text-left border border-slate-300 text-[11px]">
              <thead class="bg-emerald-50 border-b border-slate-300 font-bold uppercase text-[9px]">
                <tr>
                  <th class="p-2 border-r border-slate-300">Tanggal</th>
                  <th class="p-2 border-r border-slate-300 text-center">Kode</th>
                  <th class="p-2 border-r border-slate-300">Bentuk Penghargaan / Prestasi</th>
                  <th class="p-2 border-r border-slate-300 text-center">Qty</th>
                  <th class="p-2 text-right">Poin (+)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${presLogs.length > 0 ? presLogs.map(l => `
                  <tr>
                    <td class="p-2 border-r border-slate-300 font-mono text-slate-600">${l.tgl}</td>
                    <td class="p-2 border-r border-slate-300 font-mono font-bold text-emerald-700 text-center">${l.kode}</td>
                    <td class="p-2 border-r border-slate-300 text-slate-800">${l.ket}</td>
                    <td class="p-2 border-r border-slate-300 font-mono text-center">${l.qty || 1}</td>
                    <td class="p-2 text-right font-mono font-bold text-emerald-700">+${l.total}</td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="p-3 text-center text-slate-400">Tidak ada catatan prestasi.</td></tr>`}
              </tbody>
              <tfoot class="border-t border-slate-300 bg-slate-50 font-bold">
                <tr>
                  <td colspan="4" class="p-2 text-right uppercase text-[10px]">TOTAL POIN PRESTASI:</td>
                  <td class="p-2 text-right font-mono text-emerald-700">+${s.plus}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- TANDA TANGAN RESMI RAPORT -->
          <div class="text-right text-xs mb-3 text-slate-600">${schoolSettings.kota}, ${spCustomConfig.tglSurat}</div>
          <div class="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kepalaSekolah} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKepsek}</p>
            </div>
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kaurKesiswaan} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKaur}</p>
            </div>
          </div>
        `;
      } else if (docPreviewMode === 'sp') {
        docHtml = `
          <!-- KOP SURAT RESMI SP -->
          <div class="border-b-2 border-slate-900 pb-3 mb-6 text-center">
            <h1 class="text-xl font-black text-slate-900 tracking-tight">${schoolSettings.namaSekolah}</h1>
            <div class="text-xs font-bold text-slate-700 uppercase tracking-widest mt-0.5">${schoolSettings.akreditasi} • NPSN: ${schoolSettings.npsn}</div>
            <div class="text-[10px] text-slate-500">${schoolSettings.alamat} • Telp: ${schoolSettings.telp}</div>
          </div>

          <div class="text-center mb-6">
            <h2 class="text-sm font-black uppercase tracking-wider underline text-rose-800">${spCustomConfig.judul}</h2>
            <div class="text-[11px] font-mono text-slate-600 font-bold mt-1">${spCustomConfig.nomor}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">Perihal: ${spCustomConfig.perihal}</div>
          </div>

          <div class="space-y-3 text-xs leading-relaxed text-slate-800 mb-6">
            <p>Kepada Yth.<br><b>Bapak/Ibu Orang Tua / Wali dari Siswa:</b></p>
            <table class="ml-4 text-xs">
              <tr><td class="w-32 text-slate-500 font-medium py-0.5">Nama Lengkap Siswa</td><td>: <b>${s.nama}</b></td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">NIS / NISN</td><td class="font-mono">: ${s.nis} / ${s.nisn || '-'}</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Kelas / Prodi</td><td>: ${s.kelas} (${s.prodi})</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Sisa Saldo Poin</td><td class="font-mono font-black text-rose-700">: ${saldo} Poin (Batas Aman: 1.000 Poin)</td></tr>
            </table>

            <p class="pt-2">
              Sehubungan dengan rekam jejak kedisiplinan siswa yang bersangkutan berdasarkan Sistem Merit Disiplin Karakter, telah terjadi pelanggaran dengan rincian akumulasi minus <b>${s.minus} poin</b>.
            </p>

            ${spCustomConfig.catatanKhusus ? `
              <div class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 text-xs">
                <strong>Catatan Pelanggaran Khusus:</strong> ${spCustomConfig.catatanKhusus}
              </div>
            ` : ''}

            <p>
              Dengan ini pihak sekolah menerbitkan <b>${spCustomConfig.judul}</b> dan mengundang Bapak/Ibu Orang Tua/Wali untuk hadir menghadap guna pembinaan karakter peserta didik:
            </p>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 ml-4 space-y-1">
              <div>Hari, Tanggal : <b>${spCustomConfig.hariTgl}</b></div>
              <div>Waktu : <b>${spCustomConfig.waktu}</b></div>
              <div>Tempat : <b>${spCustomConfig.tempat}</b></div>
              <div>Menghadap : <b>${spCustomConfig.menghadap}</b></div>
            </div>

            <p class="pt-2">Demikian surat peringatan dan pemanggilan ini kami sampaikan, atas perhatian dan kerjasama Bapak/Ibu kami ucapkan terima kasih.</p>
          </div>

          <!-- TANDA TANGAN RESMI SP -->
          <div class="text-right text-xs mb-3 text-slate-600">${schoolSettings.kota}, ${spCustomConfig.tglSurat}</div>
          <div class="grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kepalaSekolah} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKepsek}</p>
            </div>
            <div>
              <p class="text-slate-600">Hormat kami,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kaurKesiswaan} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKaur}</p>
            </div>
          </div>
        `;
      } else if (docPreviewMode === 'kartu') {
        docHtml = `
          <div class="space-y-6">
            <div class="no-print text-center pb-2 border-b border-slate-200">
              <h3 class="font-bold text-slate-800 text-sm">Pratinjau Kartu Tanda Pelajar: ${s.nama} (${s.kelas})</h3>
              <p class="text-slate-500 text-xs">Gunakan tombol Cetak di atas untuk mencetak kartu tanda pelajar ini.</p>
            </div>

            <div class="flex flex-col md:flex-row items-center justify-center gap-8 py-4">
              ${cardPreviewSide === 'both' || cardPreviewSide === 'front' ? renderSingleCardHtml(s, 'front') : ''}
              ${cardPreviewSide === 'both' || cardPreviewSide === 'back' ? renderSingleCardHtml(s, 'back') : ''}
            </div>
          </div>
        `;
      }

      container.innerHTML = docHtml;
      if (window.lucide) lucide.createIcons();
    }

    function populateDropdowns() {
      // 1. Dropdown Siswa di Form Catat Poin
      const selSiswa = document.getElementById('catatPoinSiswaSelect');
      if (selSiswa) {
        selSiswa.innerHTML = '';
        masterStudents.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.nis;
          opt.textContent = `${s.nis} - ${s.nama} (${s.kelas})`;
          selSiswa.appendChild(opt);
        });
      }

      // 2. Dropdown Katalog Aturan di Form Catat Poin
      const selKatalog = document.getElementById('catatPoinKatalogSelect');
      if (selKatalog) {
        selKatalog.innerHTML = '';
        katalogPoinMerit.forEach(k => {
          const opt = document.createElement('option');
          opt.value = k.kode;
          opt.textContent = `[${k.kode}] ${k.nama} (${k.poin > 0 ? '+' : ''}${k.poin} Poin • ${k.tipe})`;
          selKatalog.appendChild(opt);
        });
      }

      // 3. Dropdown Siswa di Menu Cetak Dokumen
      const selDoc = document.getElementById('selectStudentDoc');
      if (selDoc) {
        const currentVal = selDoc.value;
        selDoc.innerHTML = '';
        masterStudents.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.nis;
          opt.textContent = `${s.nis} - ${s.nama} (${s.kelas} - ${s.prodi})`;
          selDoc.appendChild(opt);
        });
        if (currentVal && masterStudents.some(s => s.nis.toString() === currentVal.toString())) {
          selDoc.value = currentVal;
        }
      }
    }

    // ==========================================
    // 14. INITIALIZATION ON LOAD
    // ==========================================

    document.addEventListener('DOMContentLoaded', () => {
      loadStateFromLocalStorage();
      applySchoolSettingsUI();
      updateUserRoleUI();
      populateDropdowns();

      renderDashboardView();
      renderDatabaseStudents();
      renderPoinLogTable();
      renderKatalogPoinTable();
      renderEkskulTable();
      renderEkskulPilihanTable();
      renderTracerAlumniTable();
      renderDocumentPreview();

      if (window.lucide) lucide.createIcons();
    });
