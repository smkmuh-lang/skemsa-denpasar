/**
 * ============================================================================
 * SIM KESISWAAN & KEDISIPLINAN - APPLICATION LOGIC & UI HANDLERS
 * SMK Muhammadiyah Denpasar
 * ============================================================================
 */

    // Early global exposure untuk navigasi tab agar selalu responsif sejak awal
    if (typeof window !== 'undefined') {
      window.switchTab = switchTab;
    }

    function loadSchoolSettings() {
      try {
        const raw = localStorage.getItem('kesiswaan_school_settings');
        if (raw) {
          const parsed = JSON.parse(raw);
          schoolSettings = Object.assign({}, DEFAULT_SCHOOL_SETTINGS, parsed);
          if (schoolSettings.npsn === '69587343') schoolSettings.npsn = '69987343';
          if (schoolSettings.alamat && schoolSettings.alamat.includes('Batukaru')) {
            schoolSettings.alamat = "Jl. Batanta No. 80, Kota Denpasar - Bali 80113";
          }
        }
      } catch (e) {
        console.error("Gagal membaca pengaturan sekolah:", e);
      }
      applySchoolSettingsUI();
    }

    function applySchoolSettingsUI() {
      try {
        const elHName = document.getElementById('headerSchoolName');
        if (elHName) elHName.textContent = schoolSettings.namaSekolah || DEFAULT_SCHOOL_SETTINGS.namaSekolah;
        const elNpsn = document.getElementById('metaNpsn');
        if (elNpsn) elNpsn.textContent = schoolSettings.npsn || DEFAULT_SCHOOL_SETTINGS.npsn;
        const elAkr = document.getElementById('metaAkreditasi');
        if (elAkr) elAkr.textContent = schoolSettings.akreditasi || DEFAULT_SCHOOL_SETTINGS.akreditasi;
        try {
          const gTa = localStorage.getItem('smkm_global_tahun_ajaran');
          if (gTa && gTa.trim()) schoolSettings.tahunAjaran = gTa.trim();
        } catch (e) {}
        const elTA = document.getElementById('metaTA');
        if (elTA) elTA.textContent = schoolSettings.tahunAjaran || DEFAULT_SCHOOL_SETTINGS.tahunAjaran;
        document.querySelectorAll('.js-global-ta').forEach(el => { el.textContent = schoolSettings.tahunAjaran || '2026/2027'; });
        const elPengLbl = document.getElementById('dashPengawasanThresholdLabel');
        if (elPengLbl) elPengLbl.textContent = schoolSettings.pengawasanThreshold || 850;
        const elSem = document.getElementById('metaSemester');
        if (elSem) elSem.textContent = schoolSettings.semester || DEFAULT_SCHOOL_SETTINGS.semester;

        const elDashTA = document.getElementById('dashTahunAjaranText');
        if (elDashTA) elDashTA.textContent = `Tahun Ajaran ${schoolSettings.tahunAjaran || '2026/2027'} • Semester ${schoolSettings.semester || 'Ganjil'} • NPSN: ${schoolSettings.npsn || '69987343'}`;

        // Footer elements dinamis (bisa dirubah melalui modal profil sekolah)
        const elFName = document.getElementById('footerSchoolName');
        if (elFName) elFName.textContent = schoolSettings.namaSekolah || DEFAULT_SCHOOL_SETTINGS.namaSekolah;
        const elFNpsn = document.getElementById('footerNpsn');
        if (elFNpsn) elFNpsn.textContent = schoolSettings.npsn || DEFAULT_SCHOOL_SETTINGS.npsn;
        const elFAkr = document.getElementById('footerAkreditasi');
        if (elFAkr) elFAkr.textContent = schoolSettings.akreditasi || DEFAULT_SCHOOL_SETTINGS.akreditasi;
        const elFAlamat = document.getElementById('footerAlamat');
        if (elFAlamat) elFAlamat.textContent = schoolSettings.alamat || DEFAULT_SCHOOL_SETTINGS.alamat;
      } catch (e) {
        console.warn("applySchoolSettingsUI error:", e);
      }
    }

    function openSchoolSettingsModal() {
      try {
        document.getElementById('cfgNamaSekolah').value = schoolSettings.namaSekolah || '';
        document.getElementById('cfgNpsn').value = schoolSettings.npsn || '';
        document.getElementById('cfgAkreditasi').value = schoolSettings.akreditasi || '';
        document.getElementById('cfgTahunAjaran').value = schoolSettings.tahunAjaran || '';
        document.getElementById('cfgSemester').value = schoolSettings.semester || 'Ganjil';
        document.getElementById('cfgAlamat').value = schoolSettings.alamat || '';
        document.getElementById('cfgTelp').value = schoolSettings.telp || '';
        document.getElementById('cfgKepalaSekolah').value = schoolSettings.kepalaSekolah || '';
        document.getElementById('cfgNbmKepsek').value = schoolSettings.nbmKepsek || '';
        document.getElementById('cfgKaurKesiswaan').value = schoolSettings.kaurKesiswaan || '';
        document.getElementById('cfgNbmKaur').value = schoolSettings.nbmKaur || '';
        const elCfgPeng = document.getElementById('cfgPengawasan');
        if (elCfgPeng) elCfgPeng.value = schoolSettings.pengawasanThreshold || 850;
        document.getElementById('cfgSp1').value = schoolSettings.sp1Threshold || 700;
        document.getElementById('cfgSp2').value = schoolSettings.sp2Threshold || 500;
        document.getElementById('cfgSp3').value = schoolSettings.sp3Threshold || 300;
        openModal('modalSchoolSettings');
      } catch (e) {
        console.error(e);
      }
    }

    function saveSchoolSettings(e) {
      if (e) e.preventDefault();
      schoolSettings.namaSekolah = document.getElementById('cfgNamaSekolah').value.trim() || DEFAULT_SCHOOL_SETTINGS.namaSekolah;
      schoolSettings.npsn = document.getElementById('cfgNpsn').value.trim() || DEFAULT_SCHOOL_SETTINGS.npsn;
      schoolSettings.akreditasi = document.getElementById('cfgAkreditasi').value.trim() || DEFAULT_SCHOOL_SETTINGS.akreditasi;
      schoolSettings.tahunAjaran = document.getElementById('cfgTahunAjaran').value.trim() || DEFAULT_SCHOOL_SETTINGS.tahunAjaran;
      try { localStorage.setItem('smkm_global_tahun_ajaran', schoolSettings.tahunAjaran); } catch (e) {}
      schoolSettings.semester = document.getElementById('cfgSemester').value || 'Ganjil';
      schoolSettings.alamat = document.getElementById('cfgAlamat').value.trim() || DEFAULT_SCHOOL_SETTINGS.alamat;
      schoolSettings.telp = document.getElementById('cfgTelp').value.trim() || DEFAULT_SCHOOL_SETTINGS.telp;
      schoolSettings.kepalaSekolah = document.getElementById('cfgKepalaSekolah').value.trim() || DEFAULT_SCHOOL_SETTINGS.kepalaSekolah;
      schoolSettings.nbmKepsek = document.getElementById('cfgNbmKepsek').value.trim() || DEFAULT_SCHOOL_SETTINGS.nbmKepsek;
      schoolSettings.kaurKesiswaan = document.getElementById('cfgKaurKesiswaan').value.trim() || DEFAULT_SCHOOL_SETTINGS.kaurKesiswaan;
      schoolSettings.nbmKaur = document.getElementById('cfgNbmKaur').value.trim() || DEFAULT_SCHOOL_SETTINGS.nbmKaur;
      const elCfgPengSave = document.getElementById('cfgPengawasan');
      schoolSettings.pengawasanThreshold = parseInt(elCfgPengSave ? elCfgPengSave.value : 850) || 850;
      schoolSettings.sp1Threshold = parseInt(document.getElementById('cfgSp1').value) || 700;
      schoolSettings.sp2Threshold = parseInt(document.getElementById('cfgSp2').value) || 500;
      schoolSettings.sp3Threshold = parseInt(document.getElementById('cfgSp3').value) || 300;

      try {
        localStorage.setItem('kesiswaan_school_settings', JSON.stringify(schoolSettings));
      } catch (err) {}

      applySchoolSettingsUI();
      renderDocumentPreview();
      closeModal('modalSchoolSettings');
      alert('Pengaturan profil sekolah & alamat berhasil disimpan!');
    }

    // ==========================================
    // KATALOG ATURAN POIN (BISA DI-EDIT NILAINYA & KATEGORI)
    // ==========================================
    function handleKatalogKategoriChange() {
      const sel = document.getElementById('katalogKategori');
      const customInput = document.getElementById('katalogKategoriCustom');
      if (sel && customInput) {
        if (sel.value === '_custom') {
          customInput.classList.remove('hidden');
          customInput.focus();
        } else {
          customInput.classList.add('hidden');
        }
      }
    }

    function openModalKatalog(tipe) {
      document.getElementById('katalogRuleForm').reset();
      document.getElementById('katalogOriginalKode').value = '';
      document.getElementById('katalogKode').value = '';
      document.getElementById('katalogKode').readOnly = false;
      document.getElementById('katalogTipe').value = tipe;
      document.getElementById('katalogNama').value = '';
      
      const selKat = document.getElementById('katalogKategori');
      const customInput = document.getElementById('katalogKategoriCustom');
      if (customInput) {
        customInput.value = '';
        customInput.classList.add('hidden');
      }
      if (selKat) {
        selKat.value = (tipe === 'Pelanggaran') ? 'Ringan' : 'Karakter';
      }

      const pInput = document.getElementById('katalogPoin');
      pInput.value = (tipe === 'Pelanggaran') ? -50 : 50;

      const hint = document.getElementById('katalogPoinHint');
      if (hint) {
        hint.textContent = (tipe === 'Pelanggaran') ? 'Pelanggaran bertanda minus (-)' : 'Prestasi bertanda plus (+)';
      }

      document.getElementById('katalogModalTitle').textContent = `Tambah Aturan ${tipe}`;
      openModal('modalAddKatalog');
    }

    function adjustKatalogSign() {
      const tipe = document.getElementById('katalogTipe').value;
      const pInput = document.getElementById('katalogPoin');
      const selKat = document.getElementById('katalogKategori');
      const hint = document.getElementById('katalogPoinHint');
      let val = Math.abs(parseInt(pInput.value) || 50);

      if (tipe === 'Pelanggaran') {
        pInput.value = -val;
        if (hint) hint.textContent = 'Pelanggaran bertanda minus (-)';
        if (selKat && ['Keagamaan', 'Akademik', 'Karakter'].includes(selKat.value)) {
          selKat.value = 'Ringan';
        }
      } else {
        pInput.value = val;
        if (hint) hint.textContent = 'Prestasi bertanda plus (+)';
        if (selKat && ['Ringan', 'Sedang', 'Berat', 'Sangat Berat'].includes(selKat.value)) {
          selKat.value = 'Karakter';
        }
      }
    }

    function openEditKatalogRule(kode) {
      const k = katalogPoinMerit.find(x => x.kode === kode);
      if (!k) return;

      document.getElementById('katalogRuleForm').reset();
      document.getElementById('katalogOriginalKode').value = k.kode;
      document.getElementById('katalogKode').value = k.kode;
      document.getElementById('katalogKode').readOnly = false;
      document.getElementById('katalogTipe').value = k.tipe;
      document.getElementById('katalogNama').value = k.nama;

      const selKat = document.getElementById('katalogKategori');
      const customInput = document.getElementById('katalogKategoriCustom');
      if (customInput) {
        customInput.value = '';
        customInput.classList.add('hidden');
      }

      if (selKat) {
        let found = false;
        for (let i = 0; i < selKat.options.length; i++) {
          if (selKat.options[i].value === k.kategori) {
            selKat.selectedIndex = i;
            found = true;
            break;
          }
        }
        if (!found && k.kategori) {
          const opt = document.createElement('option');
          opt.value = k.kategori;
          opt.textContent = k.kategori;
          const otherGroup = selKat.querySelector('optgroup[label="Lainnya"]');
          if (otherGroup) {
            selKat.insertBefore(opt, otherGroup);
          } else {
            selKat.appendChild(opt);
          }
          selKat.value = k.kategori;
        }
      }

      document.getElementById('katalogPoin').value = k.poin;
      const hint = document.getElementById('katalogPoinHint');
      if (hint) {
        hint.textContent = (k.tipe === 'Pelanggaran') ? 'Pelanggaran bertanda minus (-)' : 'Prestasi bertanda plus (+)';
      }

      document.getElementById('katalogModalTitle').textContent = `Edit Aturan & Nilai Poin [${k.kode}]`;
      openModal('modalAddKatalog');
    }

    function saveKatalogRule(e) {
      if (e) e.preventDefault();
      const origKode = document.getElementById('katalogOriginalKode').value.trim();
      const kode = document.getElementById('katalogKode').value.trim().toUpperCase();
      const nama = document.getElementById('katalogNama').value.trim();
      const tipe = document.getElementById('katalogTipe').value;

      let kategori = document.getElementById('katalogKategori').value;
      if (kategori === '_custom') {
        kategori = document.getElementById('katalogKategoriCustom').value.trim() || 'Umum';
      }

      let poin = parseInt(document.getElementById('katalogPoin').value) || 0;
      if (tipe === 'Pelanggaran' && poin > 0) poin = -poin;
      if (tipe === 'Prestasi' && poin < 0) poin = Math.abs(poin);

      if (origKode) {
        // Mode EDIT: update existing in-place
        const idx = katalogPoinMerit.findIndex(x => x.kode === origKode);
        if (idx !== -1) {
          const oldRule = katalogPoinMerit[idx];
          const oldPoin = oldRule.poin;

          if (kode !== origKode && katalogPoinMerit.some((x, i) => i !== idx && x.kode === kode)) {
            alert(`Kode aturan ${kode} sudah digunakan oleh aturan lain! Silakan gunakan kode lain.`);
            return;
          }

          // Cek apakah nilai poin berubah dan ada riwayat siswa terdahulu yang menggunakan aturan ini
          const affectedLogs = (typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory))
            ? poinLogHistory.filter(log => log.kode === origKode)
            : [];

          let updateOldLogs = false;
          if (oldPoin !== poin && affectedLogs.length > 0) {
            updateOldLogs = confirm(
              `PILIHAN PENYESUAIAN NILAI POIN SISWA:\n\n` +
              `Nilai aturan [${origKode}] diubah dari ${oldPoin > 0 ? '+' : ''}${oldPoin} menjadi ${poin > 0 ? '+' : ''}${poin} Poin.\n\n` +
              `Ditemukan ${affectedLogs.length} catatan riwayat pada database siswa yang tercatat menggunakan aturan ini.\n\n` +
              `Apakah Anda ingin memperbarui nilai pada seluruh data siswa sebelumnya agar otomatis mengikuti nilai yang baru?\n\n` +
              `• Klik [OK / Ya] untuk MENYESUAIKAN riwayat dan saldo siswa terdahulu ke nilai baru (${poin > 0 ? '+' : ''}${poin} Poin).\n` +
              `• Klik [Batal / Cancel] untuk HANYA menerapkan nilai baru pada pencatatan selanjutnya (riwayat lama tetap mempertahankan nilai sebelumnya).`
            );
          }

          katalogPoinMerit[idx] = { kode, nama, kategori, tipe, poin };

          if (typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory)) {
            const affectedNisSet = new Set();
            poinLogHistory.forEach(log => {
              if (log.kode === origKode) {
                if (kode !== origKode) log.kode = kode;
                log.ket = nama;
                if (updateOldLogs) {
                  log.nilai = poin;
                  log.total = poin * (log.qty || 1);
                  affectedNisSet.add(log.nis.toString());
                }
              }
            });

            if (updateOldLogs && affectedNisSet.size > 0) {
              affectedNisSet.forEach(nisStr => {
                const student = masterStudents.find(s => s.nis.toString() === nisStr);
                if (student) {
                  const studentLogs = poinLogHistory.filter(l => l.nis.toString() === nisStr);
                  student.plus = studentLogs.filter(l => l.total > 0).reduce((acc, l) => acc + l.total, 0);
                  student.minus = studentLogs.filter(l => l.total < 0).reduce((acc, l) => acc + l.total, 0);
                }
              });
              saveMasterStudentsToLocalStorage();
            }

            try { saveStateToLocalStorage(); } catch (err) {}
          }

          if (updateOldLogs) {
            alert(`Aturan ${kode} berhasil diperbarui! Seluruh ${affectedLogs.length} catatan pada database siswa telah disesuaikan dengan nilai baru (${poin > 0 ? '+' : ''}${poin} Poin).`);
          } else {
            alert(`Aturan ${kode} (${kategori}, ${poin > 0 ? '+' : ''}${poin} Poin) berhasil diperbarui!`);
          }
        } else {
          katalogPoinMerit.push({ kode, nama, kategori, tipe, poin });
          alert(`Aturan ${kode} berhasil disimpan!`);
        }
      } else {
        // Mode TAMBAH
        const exists = katalogPoinMerit.some(x => x.kode === kode);
        if (exists) {
          alert(`Kode aturan ${kode} sudah digunakan! Silakan gunakan kode lain.`);
          return;
        }
        katalogPoinMerit.push({ kode, nama, kategori, tipe, poin });
        alert(`Aturan ${kode} berhasil ditambahkan!`);
      }

      saveKatalogToLocalStorage();
      populateDropdowns();
      renderKatalogPoinTable();
      closeModal('modalAddKatalog');
    }

    function deleteKatalogRule(kode) {
      if (!confirm(`Apakah Anda yakin ingin menghapus aturan poin [${kode}]?`)) return;
      katalogPoinMerit = katalogPoinMerit.filter(k => k.kode !== kode);
      saveKatalogToLocalStorage();
      populateDropdowns();
      renderKatalogPoinTable();
    }

    function saveKatalogToLocalStorage() {
      try {
        localStorage.setItem('kesiswaan_katalog_merit', JSON.stringify(katalogPoinMerit));
      } catch (e) {}
    }

    function recalculateAllStudentsFromKatalog() {
      if (!Array.isArray(katalogPoinMerit)) return;
      const ruleByKode = {};
      katalogPoinMerit.forEach(r => { if (r && r.kode) ruleByKode[r.kode] = r; });

      if (Array.isArray(poinLogHistory)) {
        poinLogHistory.forEach(log => {
          const rule = ruleByKode[log.kode];
          if (rule) {
            const qty = Number(log.qty) || 1;
            log.ket = rule.nama;
            log.nilai = Number(rule.poin) || 0;
            log.total = log.nilai * qty;
          }
        });
      }

      if (Array.isArray(masterStudents) && Array.isArray(poinLogHistory)) {
        masterStudents.forEach(s => {
          const logs = poinLogHistory.filter(l => String(l.nis) === String(s.nis));
          s.plus = logs.filter(l => Number(l.total) > 0).reduce((acc, l) => acc + Number(l.total), 0);
          s.minus = logs.filter(l => Number(l.total) < 0).reduce((acc, l) => acc + Number(l.total), 0);
        });
      }

      try { if (typeof saveStateToLocalStorage === 'function') saveStateToLocalStorage(); } catch (e) {}
      try { if (typeof saveMasterStudentsToLocalStorage === 'function') saveMasterStudentsToLocalStorage(); } catch (e) {}
      try { if (typeof renderDashboardView === 'function') renderDashboardView(); } catch (e) {}
      try { if (typeof renderDatabaseStudents === 'function') renderDatabaseStudents(); } catch (e) {}
      try { if (typeof renderPoinLogTable === 'function') renderPoinLogTable(); } catch (e) {}
      try { if (typeof renderDocumentPreview === 'function') renderDocumentPreview(); } catch (e) {}
    }
    window.recalculateAllStudentsFromKatalog = recalculateAllStudentsFromKatalog;

    function applyNationalMeritCatalog() {
      if (typeof DEFAULT_NATIONAL_KATALOG_MERIT === 'undefined') return;
      if (!confirm('Terapkan Katalog Standar Nasional (Permendikbudristek 46/2023 PPKSP, K3LH SMK, Prestasi Vokasi & Pemulihan BK)?\n\nKatalog aturan (T01–T20 & P01–P15) akan diperbarui dan seluruh nilai poin siswa yang sudah tercatat otomatis dihitung ulang mengikuti bobot terbaru.')) return;
      katalogPoinMerit = JSON.parse(JSON.stringify(DEFAULT_NATIONAL_KATALOG_MERIT));
      try { localStorage.setItem('kesiswaan_katalog_merit_v2_migrated', '1'); } catch (e) {}
      saveKatalogToLocalStorage();
      recalculateAllStudentsFromKatalog();
      renderKatalogPoinTable();
      if (typeof populateDropdowns === 'function') populateDropdowns();
      alert('Katalog Merit System Standar Nasional (35 aturan) berhasil diterapkan & seluruh nilai siswa telah disinkronkan!');
    }
    window.applyNationalMeritCatalog = applyNationalMeritCatalog;

    function loadKatalogFromLocalStorage() {
      try {
        const migrated = localStorage.getItem('kesiswaan_katalog_merit_v2_migrated');
        if (migrated !== '1' && typeof DEFAULT_NATIONAL_KATALOG_MERIT !== 'undefined') {
          katalogPoinMerit = JSON.parse(JSON.stringify(DEFAULT_NATIONAL_KATALOG_MERIT));
          localStorage.setItem('kesiswaan_katalog_merit', JSON.stringify(katalogPoinMerit));
          localStorage.setItem('kesiswaan_katalog_merit_v2_migrated', '1');
          recalculateAllStudentsFromKatalog();
          return;
        }
        const raw = localStorage.getItem('kesiswaan_katalog_merit');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            katalogPoinMerit = parsed;
          }
        }
      } catch (e) {}
    }

    // ==========================================
    // DETAIL SISWA LENGKAP & FOTO SISWA
    // ==========================================
    let currentDetailNis = null;

    function openStudentDetailModal(nis) {
      const s = masterStudents.find(x => x.nis.toString() === nis.toString());
      if (!s) return;
      currentDetailNis = s.nis;

      document.getElementById('dtlNama').textContent = s.nama || '-';
      document.getElementById('dtlNis').textContent = s.nis || '-';
      document.getElementById('dtlNisn').textContent = s.nisn || '-';
      const dtlNisnEl = document.getElementById('dtlNisnDetail');
      if (dtlNisnEl) dtlNisnEl.textContent = s.nisn || '-';

      document.getElementById('dtlNik').textContent = s.nik || '-';
      document.getElementById('dtlKelas').textContent = s.kelas || '-';
      document.getElementById('dtlProdi').textContent = s.prodi || '-';
      document.getElementById('dtlGender').textContent = s.gender || (s.nama && (s.nama.toLowerCase().includes('putri') || s.nama.toLowerCase().includes('dewi') || s.nama.toLowerCase().includes('aisyah')) ? 'Perempuan' : 'Laki-laki');
      document.getElementById('dtlTtl').textContent = s.ttl || (s.tempatLahir ? `${s.tempatLahir}, ${s.tanggalLahir || ''}` : (s.tanggalLahir || '-'));
      
      const elAnakKe = document.getElementById('dtlAnakKe');
      if (elAnakKe) elAnakKe.textContent = (s.anakKe || s.jumlahSaudara) ? `Anak ke-${s.anakKe || '1'} dari ${s.jumlahSaudara || '1'} bersaudara` : '-';

      document.getElementById('dtlTelp').textContent = s.telp || '-';
      document.getElementById('dtlEmail').textContent = s.email || '-';
      document.getElementById('dtlAlamat').textContent = s.alamat || '-';
      
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || '-'; };
      const setLink = (id, url, label) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (url && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('drive.google.com'))) {
          const cleanUrl = url.startsWith('http') ? url : 'https://' + url;
          el.innerHTML = `<a href="${cleanUrl}" target="_blank" class="inline-flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold hover:underline"><i data-lucide="external-link" class="w-3 h-3"></i> ${label || 'Buka Berkas'}</a>`;
        } else {
          el.textContent = url || '-';
        }
      };

      setVal('dtlDesa', s.desa);
      setVal('dtlKecamatan', s.kecamatan);
      setVal('dtlKabupaten', s.kabupaten);
      setVal('dtlJarak', s.jarakSekolah ? `${s.jarakSekolah} km` : '-');
      setVal('dtlTransport', s.transportasi);
      setVal('dtlTinggal', s.tinggalBersama);
      setLink('dtlMaps', s.linkMaps, 'Buka Peta');

      setVal('dtlBb', s.beratBadan ? `${s.beratBadan} kg` : '-');
      setVal('dtlTb', s.tinggiBadan ? `${s.tinggiBadan} cm` : '-');
      setVal('dtlGolDarah', s.golDarah);
      setVal('dtlKelainan', s.kelainanJasmani);
      setVal('dtlPenyakit', s.penyakitBerat);

      setVal('dtlSdNama', s.sdNama);
      setVal('dtlSdAlamat', s.sdAlamat);
      setVal('dtlSdIjazah', s.sdIjazah);

      document.getElementById('dtlSmp').textContent = s.smpAsal || 'SMP / MTs Denpasar';
      setVal('dtlSmpAlamat', s.smpAlamat);
      setVal('dtlSmpIjazah', s.smpIjazah);

      document.getElementById('dtlAyah').textContent = s.namaAyah || '-';
      setVal('dtlNikAyah', s.nikAyah);
      setVal('dtlPekerjaanAyah', s.pekerjaanAyah);
      setVal('dtlPendidikanAyah', s.pendidikanAyah);
      setVal('dtlPenghasilanAyah', s.penghasilanAyah);
      document.getElementById('dtlTelpAyah').textContent = s.telpAyah || '-';

      document.getElementById('dtlIbu').textContent = s.namaIbu || '-';
      setVal('dtlNikIbu', s.nikIbu);
      setVal('dtlPekerjaanIbu', s.pekerjaanIbu);
      setVal('dtlPendidikanIbu', s.pendidikanIbu);
      document.getElementById('dtlTelpIbu').textContent = s.telpIbu || '-';

      setLink('dtlLinkKk', s.linkKk, 'Buka KK');
      setLink('dtlLinkAkte', s.linkAkte, 'Buka Akta');
      setLink('dtlLinkIjazahSd', s.linkIjazahSd, 'Buka Ijazah SD');
      setLink('dtlLinkIjazahSmp', s.linkIjazahSmp, 'Buka Ijazah SMP');
      setLink('dtlLinkPasfoto', s.linkPasfoto, 'Buka Pasfoto');
      setLink('dtlLinkKtpAyah', s.linkKtpAyah, 'Buka KTP Ayah');
      setLink('dtlLinkBuktiBayar', s.linkBuktiBayar, 'Buka Bukti Bayar');

      if (s.linkPasfoto && s.linkPasfoto.startsWith('http') && !s.foto) {
        const fotoEl = document.getElementById('dtlFotoImg');
        if (fotoEl) fotoEl.src = s.linkPasfoto;
      }

      const saldo = (s.saldoAwal || 1000) + (s.plus || 0) + (s.minus || 0);
      document.getElementById('dtlSaldoAwal').textContent = Number(s.saldoAwal || 1000).toLocaleString('id-ID');
      document.getElementById('dtlPlus').textContent = '+' + Number(s.plus || 0).toLocaleString('id-ID');
      document.getElementById('dtlMinus').textContent = Number(s.minus || 0).toLocaleString('id-ID');
      document.getElementById('dtlSaldoAkhir').textContent = Number(saldo).toLocaleString('id-ID');

      const isAlumni = s.status === 'alumni' || s.kelas === 'Alumni';
      const badge = document.getElementById('dtlStatusBadge');
      if (badge) {
        if (isAlumni) {
          badge.className = "text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-full";
          badge.textContent = "Alumni";
        } else if (saldo <= (schoolSettings.sp1Threshold || 700)) {
          badge.className = "text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full";
          badge.textContent = "Peringatan SP";
        } else {
          badge.className = "text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full";
          badge.textContent = "Aktif (Aman)";
        }
      }

      // Tombol pulihkan khusus alumni di popup detail
      const btnPulihkan = document.getElementById('btnDtlPulihkanAlumni');
      if (btnPulihkan) {
        if (isAlumni) {
          btnPulihkan.classList.remove('hidden');
        } else {
          btnPulihkan.classList.add('hidden');
        }
      }

      // Foto siswa
      const elFoto = document.getElementById('dtlFotoImg');
      if (elFoto) {
        elFoto.src = s.foto || "logo-smk-300.png";
      }

      // Render riwayat pelanggaran & prestasi siswa ke tabel popup
      const tbodyLogs = document.getElementById('dtlPelanggaranTableBody');
      if (tbodyLogs) {
        tbodyLogs.innerHTML = '';
        const studentLogs = (typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory))
          ? poinLogHistory.filter(l => l.nis.toString() === s.nis.toString())
          : [];

        if (studentLogs.length === 0) {
          tbodyLogs.innerHTML = `
            <tr>
              <td colspan="5" class="py-4 text-center text-slate-400 italic">
                Belum ada catatan pelanggaran maupun prestasi untuk siswa ini.
              </td>
            </tr>
          `;
        } else {
          studentLogs.forEach(l => {
            const isPlus = l.total > 0;
            const tr = document.createElement('tr');
            tr.className = isPlus ? "hover:bg-emerald-50/50 transition" : "hover:bg-rose-50/50 transition";
            tr.innerHTML = `
              <td class="py-2 px-3 whitespace-nowrap text-slate-600 font-medium">${l.tgl || '-'}</td>
              <td class="py-2 px-2 text-center font-mono font-bold ${isPlus ? 'text-emerald-700' : 'text-rose-700'}">${l.kode || '-'}</td>
              <td class="py-2 px-3 font-medium text-slate-800">${l.ket || '-'}</td>
              <td class="py-2 px-2 text-right font-mono font-bold whitespace-nowrap ${isPlus ? 'text-emerald-700' : 'text-rose-700'}">${isPlus ? '+' + l.total : l.total}</td>
              <td class="py-2 px-2 text-center">
                <button type="button" onclick="hapusPelanggaranSiswa('${l.id}', '${s.nis}')" class="p-1 hover:bg-rose-100 text-rose-600 rounded-lg transition" title="Hapus catatan ${isPlus ? 'prestasi' : 'pelanggaran'} ini">
                  <i data-lucide="trash" class="w-3.5 h-3.5"></i>
                </button>
              </td>
            `;
            tbodyLogs.appendChild(tr);
          });
        }
      }

      openModal('modalStudentDetail');
    }

    function hapusPelanggaranSiswa(logId, nis) {
      if (typeof poinLogHistory === 'undefined' || !Array.isArray(poinLogHistory)) return;
      const logIdx = poinLogHistory.findIndex(l => l.id === logId);
      if (logIdx === -1) {
        alert("Catatan riwayat tidak ditemukan.");
        return;
      }
      const logItem = poinLogHistory[logIdx];
      const s = masterStudents.find(x => x.nis.toString() === nis.toString());

      const tipeTeks = logItem.total < 0 ? "pelanggaran" : "prestasi";
      if (!confirm(`Konfirmasi Hapus:\nApakah Anda yakin ingin menghapus catatan ${tipeTeks} "${logItem.ket}" (${logItem.total > 0 ? '+' : ''}${logItem.total} Poin)?\n\nPoin siswa akan otomatis disesuaikan kembali.`)) {
        return;
      }

      poinLogHistory.splice(logIdx, 1);

      if (s) {
        const studentLogs = poinLogHistory.filter(l => l.nis.toString() === s.nis.toString());
        s.plus = studentLogs.filter(l => l.total > 0).reduce((acc, l) => acc + l.total, 0);
        s.minus = studentLogs.filter(l => l.total < 0).reduce((acc, l) => acc + l.total, 0);
      }

      try { saveStateToLocalStorage(); } catch (e) {}
      saveMasterStudentsToLocalStorage();

      openStudentDetailModal(nis);
      renderDatabaseStudents();
      renderDashboardView();
      renderPoinLogTable();
      renderDocumentPreview();

      alert(`Catatan ${tipeTeks} berhasil dihapus dan saldo poin siswa telah diperbarui!`);
    }

    function resetSemuaPelanggaranSiswa(nis) {
      const s = masterStudents.find(x => x.nis.toString() === nis.toString());
      if (!s) return;

      const countPelanggaran = (typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory))
        ? poinLogHistory.filter(l => l.nis.toString() === nis.toString() && l.total < 0).length
        : 0;

      if (countPelanggaran === 0 && (!s.minus || s.minus === 0)) {
        alert(`Siswa "${s.nama}" tidak memiliki catatan pelanggaran untuk dihapus.`);
        return;
      }

      if (!confirm(`Konfirmasi Reset Pelanggaran:\nApakah Anda yakin ingin MENGHAPUS SEMUA catatan pelanggaran untuk siswa "${s.nama}"?\n\nSemua poin pelanggaran (minus ${s.minus}) akan dihapus dan dikembalikan menjadi 0.`)) {
        return;
      }

      if (typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory)) {
        poinLogHistory = poinLogHistory.filter(l => !(l.nis.toString() === nis.toString() && l.total < 0));
      }
      s.minus = 0;

      try { saveStateToLocalStorage(); } catch (e) {}
      saveMasterStudentsToLocalStorage();

      openStudentDetailModal(nis);
      renderDatabaseStudents();
      renderDashboardView();
      renderPoinLogTable();
      renderDocumentPreview();

      alert(`Seluruh data pelanggaran untuk siswa "${s.nama}" berhasil dihapus! Poin pelanggaran kembali menjadi 0.`);
    }

    function handleStudentPhotoUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        const base64Data = evt.target.result;
        const targetNis = currentDetailNis || (document.getElementById('cardStudentNis') ? parseInt(document.getElementById('cardStudentNis').textContent) : null);
        if (targetNis) {
          const s = masterStudents.find(x => x.nis.toString() === targetNis.toString());
          if (s) {
            s.foto = base64Data;
            saveMasterStudentsToLocalStorage();
          }
        }
        const dtlImg = document.getElementById('dtlFotoImg');
        if (dtlImg) dtlImg.src = base64Data;
        const cardImg = document.getElementById('cardStudentPhoto');
        if (cardImg) cardImg.src = base64Data;
        alert("Foto siswa berhasil diperbarui!");
      };
      reader.readAsDataURL(file);
    }

    function openPrintCardFromDetail() {
      if (currentDetailNis) {
        closeModal('modalStudentDetail');
        openPrintCardModal(currentDetailNis);
      }
    }

    function openRaportFromDetail() {
      if (currentDetailNis) {
        closeModal('modalStudentDetail');
        openRaportForStudent(currentDetailNis);
      }
    }

    function openCatatPoinFromDetail() {
      if (currentDetailNis) {
        closeModal('modalStudentDetail');
        openModalCatatPoin();
        const selSiswa = document.getElementById('catatPoinSiswaSelect');
        if (selSiswa) selSiswa.value = currentDetailNis;
      }
    }

    function openEditStudentFromDetail() {
      if (currentDetailNis) {
        closeModal('modalStudentDetail');
        openEditStudentModal(currentDetailNis);
      }
    }

    // ==========================================
    // PEMULIHAN SISWA DARI ALUMNI KE KELAS XII
    // ==========================================
    function pulihkanSiswaDariAlumni(nis) {
      const s = masterStudents.find(x => x.nis.toString() === nis.toString());
      if (!s) return;
      const defaultKelas = (s.prodi === 'KUL' || s.prodi === 'PH') ? 'XIIB' : 'XIIA';
      const targetKelas = prompt(`Pulihkan "${s.nama}" kembali menjadi siswa aktif Kelas XII.\n\nMasukkan kelas tujuan (XIIA atau XIIB):`, defaultKelas);
      if (!targetKelas) return;

      s.status = 'aktif';
      s.kelas = targetKelas.toUpperCase().trim();
      saveMasterStudentsToLocalStorage();
      renderDatabaseStudents();
      renderDashboardView();
      populateDropdowns();
      if (currentDetailNis && currentDetailNis.toString() === s.nis.toString()) {
        openStudentDetailModal(s.nis);
      }
      alert(`Siswa "${s.nama}" berhasil dipulihkan kembali menjadi siswa aktif ${s.kelas}!`);
    }

    function pulihkanSemuaAlumniKeKelasXII() {
      const alumniList = masterStudents.filter(s => s.status === 'alumni' || s.kelas === 'Alumni');
      if (alumniList.length === 0) {
        alert("Tidak ada siswa berstatus alumni yang perlu dipulihkan saat ini.");
        return;
      }
      if (!confirm(`Konfirmasi: Apakah Anda yakin ingin memulihkan seluruh ${alumniList.length} siswa Alumni kembali menjadi siswa aktif Kelas XII?`)) return;

      alumniList.forEach(s => {
        s.status = 'aktif';
        s.kelas = (s.prodi === 'KUL' || s.prodi === 'PH') ? 'XIIB' : 'XIIA';
      });

      saveMasterStudentsToLocalStorage();
      filterDatabaseCategory('XII');
      renderDashboardView();
      populateDropdowns();
      alert(`Berhasil memulihkan ${alumniList.length} siswa alumni kembali menjadi siswa aktif Kelas XII!`);
    }

    // ==========================================
    // CETAK KARTU TANDA PELAJAR (UKURAN STANDAR SIM / CR80: 85.6mm x 54mm)
    // ==========================================
    const CARD_HEADER_STORAGE_KEY = 'smkm_kartu_pelajar_header_v1';

    function getCardHeaderConfig() {
      const defaults = {
        line1: 'MAJELIS PENDIDIKAN DASAR & MENENGAH PWM BALI',
        line2: schoolSettings.namaSekolah || 'SMK MUHAMMADIYAH DENPASAR',
        line3: `NPSN: ${schoolSettings.npsn || '69987343'} • Terakreditasi ${schoolSettings.akreditasi || 'A (UNGGUL)'}`,
        line4: 'KARTU TANDA PELAJAR',
        tglTerbit: 'Denpasar, 01 Juli 2026'
      };
      try {
        const raw = localStorage.getItem(CARD_HEADER_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return Object.assign({}, defaults, parsed);
        }
      } catch (_) {}
      return defaults;
    }

    function saveCardHeaderConfig(cfg) {
      try {
        localStorage.setItem(CARD_HEADER_STORAGE_KEY, JSON.stringify(cfg));
        if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
          window.SkemsaCloud.pushSingleKey(CARD_HEADER_STORAGE_KEY, JSON.stringify(cfg)).catch(() => {});
        }
      } catch (_) {}
      applyCardHeaderToDOM(cfg);
    }

    function applyCardHeaderToDOM(cfg) {
      const c = cfg || getCardHeaderConfig();
      const l1 = document.getElementById('cardHeaderLine1');
      const l2 = document.getElementById('cardSchoolName');
      const l3 = document.getElementById('cardHeaderLine3');
      const l4 = document.getElementById('cardHeaderLine4');
      const tgl = document.getElementById('cardTglTerbit');
      if (l1) l1.textContent = c.line1;
      if (l2) l2.textContent = c.line2;
      if (l3) l3.textContent = c.line3;
      if (l4) l4.textContent = c.line4;
      if (tgl) tgl.textContent = c.tglTerbit;
    }

    function saveCardHeaderFromInline() {
      const cur = getCardHeaderConfig();
      const cfg = {
        line1: (document.getElementById('cardHeaderLine1')?.textContent || '').trim() || cur.line1,
        line2: (document.getElementById('cardSchoolName')?.textContent || '').trim() || cur.line2,
        line3: (document.getElementById('cardHeaderLine3')?.textContent || '').trim() || cur.line3,
        line4: (document.getElementById('cardHeaderLine4')?.textContent || '').trim() || cur.line4,
        tglTerbit: (document.getElementById('cardTglTerbit')?.textContent || '').trim() || cur.tglTerbit
      };
      saveCardHeaderConfig(cfg);
    }

    function openEditCardHeaderModal() {
      let overlay = document.getElementById('skemsaCardHeaderModal');
      if (overlay) overlay.remove();
      const cfg = getCardHeaderConfig();
      overlay = document.createElement('div');
      overlay.id = 'skemsaCardHeaderModal';
      overlay.className = 'no-print fixed inset-0 z-[85] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4';
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
      overlay.innerHTML = `
        <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="text-base font-black text-slate-900">✏️ Edit Header Kartu Pelajar</h3>
              <p class="text-[11px] text-slate-500">Perubahan otomatis berlaku untuk SEMUA siswa (satuan, PDF, dan cetak massal).</p>
            </div>
            <button type="button" onclick="document.getElementById('skemsaCardHeaderModal').remove()" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 font-bold">✕</button>
          </div>
          <form id="formEditCardHeader" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Baris 1 (Instansi / Majelis)</label>
              <input id="inpCardH1" type="text" required value="${String(cfg.line1 || '').replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Baris 2 (Nama Sekolah)</label>
              <input id="inpCardH2" type="text" required value="${String(cfg.line2 || '').replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Baris 3 (NPSN / Akreditasi / Alamat Singkat)</label>
              <input id="inpCardH3" type="text" required value="${String(cfg.line3 || '').replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Baris 4 (Judul Kartu)</label>
              <input id="inpCardH4" type="text" required value="${String(cfg.line4 || '').replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Kota &amp; Tanggal Terbit Kartu</label>
              <input id="inpCardTgl" type="text" required value="${String(cfg.tglTerbit || '').replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300">
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" onclick="document.getElementById('skemsaCardHeaderModal').remove()" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold">Batal</button>
              <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">Simpan untuk Semua Siswa</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(overlay);
      document.getElementById('formEditCardHeader').onsubmit = (e) => {
        e.preventDefault();
        saveCardHeaderConfig({
          line1: document.getElementById('inpCardH1').value.trim(),
          line2: document.getElementById('inpCardH2').value.trim(),
          line3: document.getElementById('inpCardH3').value.trim(),
          line4: document.getElementById('inpCardH4').value.trim(),
          tglTerbit: document.getElementById('inpCardTgl').value.trim()
        });
        overlay.remove();
        alert('Header Kartu Pelajar berhasil disimpan untuk semua siswa!');
      };
    }

    function loadImageAsDataUrl(src, cropRatio = null) {
      return new Promise((resolve) => {
        if (!src) { resolve(''); return; }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const c = document.createElement('canvas');
            let sx = 0, sy = 0, sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
            if (cropRatio && sw > 0 && sh > 0) {
              const curRatio = sw / sh;
              if (curRatio > cropRatio) {
                const newW = sh * cropRatio;
                sx = (sw - newW) / 2;
                sw = newW;
              } else {
                const newH = sw / cropRatio;
                sy = (sh - newH) / 2;
                sh = newH;
              }
            }
            const targetW = cropRatio ? 300 : Math.min(400, sw);
            const targetH = cropRatio ? Math.round(300 / cropRatio) : Math.round(targetW * (sh / sw));
            c.width = Math.max(1, targetW);
            c.height = Math.max(1, targetH);
            const ctx = c.getContext('2d');
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
            resolve(c.toDataURL('image/png'));
          } catch (_) {
            resolve(src.startsWith('data:') ? src : '');
          }
        };
        img.onerror = () => resolve('');
        img.src = src;
      });
    }

    async function downloadStudentCardPdf() {
      const s = masterStudents.find(x => x.nis.toString() === String(currentDetailNis));
      if (!s) return;

      const safeName = String(s.nama || 'Siswa').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
      const fileName = `Kartu_Pelajar_${s.nis}_${safeName}.pdf`;

      if (window.jspdf && window.jspdf.jsPDF) {
        try {
          const { jsPDF } = window.jspdf;
          // Ukuran tepat standar kartu SIM / KTP / CR80: 85.6mm x 54mm (landscape)
          const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: [85.6, 54]
          });

          const hdr = getCardHeaderConfig();
          const code = s.qrCode || `SMKM-${s.nis}`;
          const normP = normalizeProdi(s.prodi);
          const prodiText = normP === 'DKV' ? 'Desain Komunikasi Visual (DKV)' : normP === 'KUL' ? 'Kuliner / Tata Boga (KUL)' : normP === 'HTL' ? 'Perhotelan (HTL / PH)' : (s.prodi || '-');
          const nisnRaw = String(s.nisn || s.NISN || '').trim();
          const nisnDisp = nisnRaw ? nisnRaw : '-';
          const idLine = `NIS: ${s.nis}  •  NISN: ${nisnDisp}`;
          const ttlText = s.ttl || (s.tempatLahir ? `${s.tempatLahir}, ${s.tanggalLahir || ''}` : 'Denpasar, Bali');
          const alamatText = s.alamat || 'Denpasar, Bali';

          const [logoData, photoData, qrData] = await Promise.all([
            loadImageAsDataUrl(new URL('logo-smk.png', window.location.href).href),
            loadImageAsDataUrl(s.foto || new URL('logo-smk-300.png', window.location.href).href, 3 / 4),
            generateQrDataUrl(code, 240)
          ]);
          const ttdData = getKepsekTtdDataUrl();

          // Background putih kartu
          pdf.setFillColor(255, 255, 255);
          pdf.rect(0, 0, 85.6, 54, 'F');

          // Header Biru Tua Resmi Muhammadiyah + Garis Emas
          pdf.setFillColor(30, 52, 132);
          pdf.rect(0, 0, 85.6, 13.8, 'F');
          pdf.setFillColor(245, 180, 24);
          pdf.rect(0, 13.8, 85.6, 0.7, 'F');

          // Logo SMK di Header
          if (logoData) {
            pdf.addImage(logoData, 'PNG', 2.8, 1.9, 10, 10);
          }

          // Teks Header (Vektor Tajam 100% Tanpa Terpotong)
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(253, 224, 71);
          pdf.setFontSize(5.4);
          pdf.text(String(hdr.line1 || '').toUpperCase(), 14.3, 4.3, { maxWidth: 69 });

          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(8.8);
          pdf.text(String(hdr.line2 || '').toUpperCase(), 14.3, 7.6, { maxWidth: 69 });

          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(226, 232, 240);
          pdf.setFontSize(5.4);
          pdf.text(String(hdr.line3 || ''), 14.3, 10.1, { maxWidth: 69 });

          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(251, 191, 36);
          pdf.setFontSize(6.2);
          pdf.text(String(hdr.line4 || '').toUpperCase(), 14.3, 12.6, { maxWidth: 69 });

          // Foto Siswa 3x4 (Kiri, Center-Cropped Tanpa Gepeng)
          const px = 3.0, py = 16.4, pw = 14.5, ph = 19.3;
          pdf.setDrawColor(199, 210, 254);
          pdf.setLineWidth(0.35);
          pdf.roundedRect(px - 0.3, py - 0.3, pw + 0.6, ph + 0.6, 1.2, 1.2, 'S');
          if (photoData) {
            pdf.addImage(photoData, 'PNG', px, py, pw, ph);
          }

          // Biodata Ringkas (Tengah, Tanpa Caption Berlebih)
          const bx = 19.6;
          const bMaxW = 45.2;
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(15, 23, 42);
          pdf.setFontSize(9.2);
          const nameLines = pdf.splitTextToSize(String(s.nama || ''), bMaxW).slice(0, 2);
          pdf.text(nameLines, bx, 19.6);
          let curY = 19.6 + (nameLines.length * 3.7);

          pdf.setFont('courier', 'bold');
          pdf.setTextColor(51, 65, 85);
          pdf.setFontSize(7.2);
          pdf.text(idLine, bx, curY);
          curY += 3.5;

          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(55, 48, 163);
          pdf.setFontSize(6.8);
          const prodiLines = pdf.splitTextToSize(prodiText, bMaxW).slice(0, 2);
          pdf.text(prodiLines, bx, curY);
          curY += (prodiLines.length * 3.0) + 0.4;

          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(51, 65, 85);
          pdf.setFontSize(6.4);
          pdf.text(String(ttlText), bx, curY, { maxWidth: bMaxW });
          curY += 3.0;

          pdf.setTextColor(100, 116, 139);
          pdf.setFontSize(6.0);
          const addrLines = pdf.splitTextToSize(String(alamatText), bMaxW).slice(0, 2);
          pdf.text(addrLines, bx, curY);

          // QR Code di Kanan Atas (Tajam & Mudah Di-scan HP)
          const qx = 66.4, qy = 16.0, qs = 16.2;
          pdf.setFillColor(255, 255, 255);
          pdf.setDrawColor(203, 213, 225);
          pdf.setLineWidth(0.25);
          pdf.roundedRect(qx - 0.6, qy - 0.6, qs + 1.2, qs + 1.2, 1.4, 1.4, 'FD');
          if (qrData) {
            pdf.addImage(qrData, 'PNG', qx, qy, qs, qs);
          }
          pdf.setFont('courier', 'bold');
          pdf.setTextColor(30, 58, 138);
          pdf.setFontSize(5.8);
          pdf.text(code, qx + qs / 2, qy + qs + 2.6, { align: 'center' });

          // Garis Pemisah Footer
          pdf.setDrawColor(226, 232, 240);
          pdf.setLineWidth(0.25);
          pdf.line(3.0, 38.2, 82.6, 38.2);

          // Footer Kiri
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(51, 65, 85);
          pdf.setFontSize(5.8);
          pdf.text('Absensi • Perpustakaan • Lab', 3.0, 49.4);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(148, 163, 184);
          pdf.setFontSize(5.2);
          pdf.text('Berlaku selama menjadi siswa aktif', 3.0, 51.8);

          // Footer Kanan: Tanggal Terbit + Kepala Sekolah + TTD + Nama + NBM
          const rx = 82.6;
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(71, 85, 105);
          pdf.setFontSize(5.4);
          pdf.text(String(hdr.tglTerbit || 'Denpasar, 01 Juli 2026'), rx, 40.6, { align: 'right' });

          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(51, 65, 85);
          pdf.text('Kepala Sekolah,', rx, 42.8, { align: 'right' });

          if (ttdData) {
            pdf.addImage(ttdData, 'PNG', 58.6, 42.6, 24, 6.8);
          } else {
            pdf.setFont('helvetica', 'italic');
            pdf.setTextColor(148, 163, 184);
            pdf.setFontSize(5.0);
            pdf.text('[ TTD & Stempel ]', rx, 46.8, { align: 'right' });
          }

          const kepsekTxt = `( ${schoolSettings.kepalaSekolah} )`;
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(15, 23, 42);
          pdf.setFontSize(5.8);
          pdf.text(kepsekTxt, rx, 50.3, { align: 'right' });
          const kw = pdf.getTextWidth(kepsekTxt);
          pdf.setDrawColor(15, 23, 42);
          pdf.setLineWidth(0.18);
          pdf.line(rx - kw, 50.7, rx, 50.7);

          pdf.setFont('courier', 'normal');
          pdf.setTextColor(100, 116, 139);
          pdf.setFontSize(5.0);
          pdf.text(`NBM: ${schoolSettings.nbmKepsek || ''}`, rx, 52.5, { align: 'right' });

          // Border tipis pinggir kartu
          pdf.setDrawColor(203, 213, 225);
          pdf.setLineWidth(0.25);
          pdf.roundedRect(0.2, 0.2, 85.2, 53.6, 2.2, 2.2, 'S');

          pdf.save(fileName);
          return;
        } catch (err) {
          console.warn('Vector jsPDF error, fallback to print window:', err);
        }
      }

      // Fallback offline: buka jendela cetak tepat ukuran 85.6mm x 54mm untuk Save as PDF
      const cardEl = document.getElementById('printableCardArea');
      if (!cardEl) return;
      const win = window.open('', '_blank', 'width=560,height=420');
      if (!win) { window.print(); return; }
      win.document.write(`
        <!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>${fileName}</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <style>@page{size:85.6mm 54mm;margin:0;}body{margin:0;padding:0;display:flex;align-items:center;justify-content:center;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;}#printableCardArea{width:85.6mm!important;height:54mm!important;box-shadow:none!important;border-radius:0!important;}</style>
        </head><body>${cardEl.outerHTML}<script>setTimeout(()=>window.print(),450);<\/script></body></html>
      `);
      win.document.close();
    }

    function saveStudentNisnInline(el) {
      const s = masterStudents.find(x => x.nis.toString() === String(currentDetailNis));
      if (!s || !el) return;
      const val = String(el.textContent || '').trim();
      s.nisn = (val && val !== '-') ? val : '';
      try {
        const json = JSON.stringify(masterStudents);
        localStorage.setItem('kesiswaan_master_students', json);
        localStorage.setItem('kesiswaan_master_students_v3', json);
        if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
          window.SkemsaCloud.pushSingleKey('kesiswaan_master_students', json).catch(() => {});
        }
      } catch (_) {}
    }

    function openPrintCardModal(nis) {
      const s = masterStudents.find(x => x.nis.toString() === nis.toString());
      if (!s) return;
      currentDetailNis = s.nis;

      applyCardHeaderToDOM(getCardHeaderConfig());
      document.getElementById('cardKepsek').textContent = `( ${schoolSettings.kepalaSekolah} )`;
      document.getElementById('cardNbmKepsek').textContent = schoolSettings.nbmKepsek;

      document.getElementById('cardStudentNama').textContent = s.nama;
      const nisEl = document.getElementById('cardStudentNis');
      const nisnEl = document.getElementById('cardStudentNisn');
      if (nisEl) nisEl.textContent = s.nis || '-';
      if (nisnEl) nisnEl.textContent = (s.nisn || s.NISN || '').toString().trim() || '-';

      let prodiText = s.prodi;
      const normP = normalizeProdi(s.prodi);
      if (normP === 'DKV') prodiText = "Desain Komunikasi Visual (DKV)";
      else if (normP === 'KUL') prodiText = "Kuliner / Tata Boga (KUL)";
      else if (normP === 'HTL') prodiText = "Perhotelan (HTL / PH)";
      document.getElementById('cardStudentProdi').textContent = prodiText;

      document.getElementById('cardStudentTtl').textContent = s.ttl || (s.tempatLahir ? `${s.tempatLahir}, ${s.tanggalLahir || ''}` : 'Denpasar, Bali');
      document.getElementById('cardStudentAlamat').textContent = s.alamat || 'Denpasar, Bali';

      const cardImg = document.getElementById('cardStudentPhoto');
      if (cardImg) {
        cardImg.src = s.foto || "logo-smk-300.png";
      }

      renderKepsekTtdIntoCard();

      // Generate QR Code Resmi Siswa di Kanan Atas (Format Terpadu: SMKM-<NIS>)
      const qrCodeVal = s.qrCode || `SMKM-${s.nis}`;
      s.qrCode = qrCodeVal;
      const qrTextEl = document.getElementById('cardStudentQrCodeText');
      if (qrTextEl) qrTextEl.textContent = qrCodeVal;
      const qrBox = document.getElementById('cardStudentQrBox');
      if (qrBox) {
        qrBox.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
          generateQrDataUrl(qrCodeVal, 200).then((dataUrl) => {
            if (dataUrl) {
              qrBox.innerHTML = `<img src="${dataUrl}" alt="QR ${qrCodeVal}" title="Klik untuk perbesar QR" onclick="openQrZoomOverlay('${qrCodeVal}', '${String(s.nama || '').replace(/'/g, "\\'")}')" style="width:66px;height:66px;display:block;image-rendering:pixelated;cursor:zoom-in;">`;
            } else {
              new QRCode(qrBox, {
                text: qrCodeVal,
                width: 66,
                height: 66,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.L
              });
            }
          });
        } else {
          qrBox.innerHTML = `<span class="text-[7px] font-mono font-bold text-center">${qrCodeVal}</span>`;
        }
      }

      openModal('modalPrintStudentCard');
    }

    function openQrZoomOverlay(qrCodeVal, studentName) {
      let overlay = document.getElementById('skemsaQrZoomOverlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'skemsaQrZoomOverlay';
        overlay.className = 'no-print fixed inset-0 z-[80] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4';
        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
        document.body.appendChild(overlay);
      }
      generateQrDataUrl(qrCodeVal, 260).then((dataUrl) => {
        overlay.innerHTML = `
          <div class="bg-white rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl space-y-3">
            <div class="text-xs font-extrabold text-slate-900">${studentName || 'QR Kartu Pelajar'}</div>
            <div class="inline-block p-4 bg-white border-2 border-slate-200 rounded-2xl">
              <img src="${dataUrl}" alt="${qrCodeVal}" style="width:220px;height:220px;display:block;image-rendering:pixelated;">
            </div>
            <div class="font-mono text-sm font-black text-indigo-900">${qrCodeVal}</div>
            <div class="text-[11px] text-slate-500">Arahkan kamera HP / Scanner Perpustakaan &amp; Absensi ke QR ini.</div>
            <button type="button" onclick="document.getElementById('skemsaQrZoomOverlay').remove()" class="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">Tutup</button>
          </div>
        `;
      });
    }

    // ==========================================
    // TANDA TANGAN KEPALA SEKOLAH (KHUSUS TEMPLATE CETAK)
    // ==========================================
    const GLOBAL_TTD_KEPSEK_KEY = 'smkm_global_ttd_kepsek';

    function getKepsekTtdDataUrl() {
      try {
        return localStorage.getItem(GLOBAL_TTD_KEPSEK_KEY) || (schoolSettings && schoolSettings.ttdKepsek) || '';
      } catch (_) {
        return (schoolSettings && schoolSettings.ttdKepsek) || '';
      }
    }

    function saveKepsekTtdDataUrl(dataUrl) {
      const val = String(dataUrl || '').trim();
      schoolSettings.ttdKepsek = val;
      try {
        if (val) localStorage.setItem(GLOBAL_TTD_KEPSEK_KEY, val);
        else localStorage.removeItem(GLOBAL_TTD_KEPSEK_KEY);
        localStorage.setItem('kesiswaan_school_settings', JSON.stringify(schoolSettings));
        if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
          window.SkemsaCloud.pushSingleKey(GLOBAL_TTD_KEPSEK_KEY, val).catch(() => {});
        }
      } catch (_) {}
      renderKepsekTtdIntoCard();
      try { if (typeof renderDocumentPreview === 'function') renderDocumentPreview(); } catch (_) {}
    }

    function renderKepsekTtdIntoCard() {
      const box = document.getElementById('cardKepsekTtdBox');
      if (!box) return;
      const ttd = getKepsekTtdDataUrl();
      if (ttd) {
        box.innerHTML = `<img src="${ttd}" alt="TTD Kepala Sekolah" class="max-h-9 max-w-[110px] object-contain" style="mix-blend-mode:multiply;">`;
      } else {
        box.innerHTML = `<span class="text-[7px] italic text-slate-400">[ TTD & Stempel ]</span>`;
      }
    }

    function openKepsekTtdModal() {
      let overlay = document.getElementById('skemsaTtdKepsekModal');
      if (overlay) overlay.remove();
      overlay = document.createElement('div');
      overlay.id = 'skemsaTtdKepsekModal';
      overlay.className = 'no-print fixed inset-0 z-[85] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4';
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

      const currentTtd = getKepsekTtdDataUrl();
      overlay.innerHTML = `
        <div class="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="text-base font-black text-slate-900">✍️ Tanda Tangan Kepala Sekolah (Template Cetak)</h3>
              <p class="text-[11px] text-slate-500">Otomatis tercetak di Kartu Pelajar satuan, Cetak Massal QR, Raport Karakter &amp; SP.</p>
            </div>
            <button type="button" onclick="document.getElementById('skemsaTtdKepsekModal').remove()" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 font-bold">✕</button>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">TTD Tersimpan Saat Ini</div>
              <div class="text-xs font-bold text-slate-800 mt-0.5">${schoolSettings.kepalaSekolah}</div>
            </div>
            <div id="ttdCurrentPreviewBox" class="h-14 min-w-[130px] px-3 bg-white border border-slate-200 rounded-xl flex items-center justify-center">
              ${currentTtd ? `<img src="${currentTtd}" class="max-h-12 max-w-[120px] object-contain" style="mix-blend-mode:multiply;">` : '<span class="text-[10px] italic text-slate-400">Belum ada TTD</span>'}
            </div>
          </div>

          <!-- Cara 1: Upload Gambar / Scan TTD -->
          <div class="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 space-y-2.5">
            <div class="text-xs font-extrabold text-indigo-950">Cara 1: Upload Scan / Foto Tanda Tangan (PNG / JPG)</div>
            <label class="flex items-center gap-2 text-[11px] text-slate-700 font-semibold cursor-pointer">
              <input id="ttdAutoTransparent" type="checkbox" checked class="rounded text-indigo-600">
              <span>Auto-hapus latar kertas putih (jadi transparan rapi saat dicetak)</span>
            </label>
            <input id="ttdFileInput" type="file" accept="image/*" class="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer">
          </div>

          <!-- Cara 2: Tanda Tangan Langsung di Layar -->
          <div class="p-4 rounded-2xl border border-slate-200 bg-white space-y-2.5">
            <div class="flex items-center justify-between">
              <div class="text-xs font-extrabold text-slate-900">Cara 2: Tanda Tangan Langsung di Layar</div>
              <button type="button" id="ttdBtnClearPad" class="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer">Bersihkan Kanvas</button>
            </div>
            <canvas id="ttdDrawCanvas" width="420" height="140" class="w-full h-[140px] border-2 border-dashed border-slate-300 rounded-xl bg-white touch-none cursor-crosshair"></canvas>
            <button type="button" id="ttdBtnSavePad" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">💾 Simpan TTD dari Kanvas</button>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-100">
            <button type="button" id="ttdBtnDelete" class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer">🗑️ Hapus TTD</button>
            <button type="button" onclick="document.getElementById('skemsaTtdKepsekModal').remove()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">Selesai</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const refreshPreview = (url) => {
        const box = document.getElementById('ttdCurrentPreviewBox');
        if (box) {
          box.innerHTML = url
            ? `<img src="${url}" class="max-h-12 max-w-[120px] object-contain" style="mix-blend-mode:multiply;">`
            : '<span class="text-[10px] italic text-slate-400">Belum ada TTD</span>';
        }
      };

      // Handler Upload File + Auto-Hapus Background Putih
      const fileInp = document.getElementById('ttdFileInput');
      fileInp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const removeWhite = document.getElementById('ttdAutoTransparent').checked;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxW = 480;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            if (removeWhite) {
              const idata = ctx.getImageData(0, 0, w, h);
              const d = idata.data;
              for (let i = 0; i < d.length; i += 4) {
                const r = d[i], g = d[i + 1], b = d[i + 2];
                // Pixel terang / latar kertas putih dibuat transparan
                if (r > 215 && g > 215 && b > 215) {
                  d[i + 3] = 0;
                } else if (r > 180 && g > 180 && b > 180) {
                  d[i + 3] = Math.round(d[i + 3] * 0.35);
                }
              }
              ctx.putImageData(idata, 0, 0);
            }
            const outUrl = c.toDataURL('image/png');
            saveKepsekTtdDataUrl(outUrl);
            refreshPreview(outUrl);
            alert('TTD Kepala Sekolah berhasil diunggah dan dipasang ke template cetak!');
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };

      // Handler Signature Pad (Mouse & Touch)
      const canvas = document.getElementById('ttdDrawCanvas');
      const ctx = canvas.getContext('2d');
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      let drawing = false;
      let hasStroke = false;

      const getPos = (ev) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
        return {
          x: (clientX - rect.left) * (canvas.width / rect.width),
          y: (clientY - rect.top) * (canvas.height / rect.height)
        };
      };
      const startDraw = (ev) => {
        ev.preventDefault();
        drawing = true;
        hasStroke = true;
        const p = getPos(ev);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      };
      const moveDraw = (ev) => {
        if (!drawing) return;
        ev.preventDefault();
        const p = getPos(ev);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      };
      const endDraw = () => { drawing = false; };

      canvas.addEventListener('mousedown', startDraw);
      canvas.addEventListener('mousemove', moveDraw);
      window.addEventListener('mouseup', endDraw);
      canvas.addEventListener('touchstart', startDraw, { passive: false });
      canvas.addEventListener('touchmove', moveDraw, { passive: false });
      canvas.addEventListener('touchend', endDraw);

      document.getElementById('ttdBtnClearPad').onclick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        hasStroke = false;
      };
      document.getElementById('ttdBtnSavePad').onclick = () => {
        if (!hasStroke) { alert('Silakan goreskan tanda tangan di kanvas terlebih dahulu.'); return; }
        const outUrl = canvas.toDataURL('image/png');
        saveKepsekTtdDataUrl(outUrl);
        refreshPreview(outUrl);
        alert('TTD Kepala Sekolah dari kanvas berhasil disimpan ke semua template cetak!');
      };
      document.getElementById('ttdBtnDelete').onclick = () => {
        if (!confirm('Hapus gambar TTD Kepala Sekolah dari template cetak?')) return;
        saveKepsekTtdDataUrl('');
        refreshPreview('');
      };
    }

    function generateQrDataUrl(text, size = 200) {
      return new Promise((resolve) => {
        if (typeof QRCode === 'undefined') { resolve(''); return; }
        const tmp = document.createElement('div');
        tmp.style.position = 'fixed';
        tmp.style.left = '-9999px';
        document.body.appendChild(tmp);
        try {
          new QRCode(tmp, {
            text: String(text),
            width: size,
            height: size,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.L
          });
          setTimeout(() => {
            const canvas = tmp.querySelector('canvas');
            const img = tmp.querySelector('img');
            let url = '';
            if (canvas) {
              // Tambahkan quiet zone putih 16px agar kamera HP sangat mudah membaca QR
              const pad = Math.max(12, Math.round(size * 0.08));
              const out = document.createElement('canvas');
              out.width = canvas.width + pad * 2;
              out.height = canvas.height + pad * 2;
              const ctx = out.getContext('2d');
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, out.width, out.height);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(canvas, pad, pad);
              url = out.toDataURL('image/png');
            } else if (img) {
              url = img.src;
            }
            tmp.remove();
            resolve(url);
          }, 35);
        } catch (_) {
          tmp.remove();
          resolve('');
        }
      });
    }

    async function printAllActiveStudentCardsWithQr() {
      const INACTIVE = ['alumni', 'pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti', 'nonaktif', 'lulus'];
      const activeList = masterStudents
        .filter(s => s && !INACTIVE.includes(String(s.status || 'aktif').toLowerCase()) && String(s.kelas || '').toLowerCase() !== 'alumni')
        .sort((a, b) => String(a.kelas || '').localeCompare(String(b.kelas || '')) || String(a.nama || '').localeCompare(String(b.nama || ''), 'id'));

      if (activeList.length === 0) {
        alert('Tidak ada siswa aktif untuk dicetak.');
        return;
      }

      const kelasFilter = prompt(
        `Cetak Massal Kartu Pelajar + QR Code (${activeList.length} siswa aktif).\n\nKetik kelas tertentu (misal: XA, XB, XIA, XIB, XIIA, XIIB) atau ketik ALL untuk mencetak SEMUA ${activeList.length} siswa:`,
        'ALL'
      );
      if (kelasFilter === null) return;
      const kClean = String(kelasFilter || 'ALL').trim().toUpperCase();
      const targetList = kClean === 'ALL' || !kClean
        ? activeList
        : activeList.filter(s => String(s.kelas || '').replace(/\s+/g, '').toUpperCase() === kClean);

      if (targetList.length === 0) {
        alert(`Tidak ditemukan siswa aktif pada kelas "${kelasFilter}".`);
        return;
      }

      const qrMap = {};
      for (const s of targetList) {
        const code = s.qrCode || `SMKM-${s.nis}`;
        s.qrCode = code;
        qrMap[s.nis] = await generateQrDataUrl(code, 200);
      }

      const hdr = getCardHeaderConfig();
      const ttdUrl = getKepsekTtdDataUrl();
      const logoUrl = new URL('logo-smk.png', window.location.href).href;
      const fallbackPhotoUrl = new URL('logo-smk-300.png', window.location.href).href;
      const cardsHtml = targetList.map(s => {
        const code = s.qrCode || `SMKM-${s.nis}`;
        const normP = normalizeProdi(s.prodi);
        const prodiText = normP === 'DKV' ? 'Desain Komunikasi Visual (DKV)' : normP === 'KUL' ? 'Kuliner / Tata Boga (KUL)' : normP === 'HTL' ? 'Perhotelan (HTL)' : (s.prodi || '-');
        const photo = s.foto || fallbackPhotoUrl;
        const nisnDisp = String(s.nisn || s.NISN || '').trim() || '-';
        const ttlText = s.ttl || (s.tempatLahir ? `${s.tempatLahir}, ${s.tanggalLahir || ''}` : 'Denpasar, Bali');
        const alamatText = s.alamat || 'Denpasar, Bali';
        const qrImg = qrMap[s.nis] ? `<img src="${qrMap[s.nis]}" style="width:15.5mm;height:15.5mm;display:block;image-rendering:pixelated;">` : `<div style="font-size:6.5px;font-family:monospace;">${code}</div>`;
        return `
          <div class="id-card">
            <div class="card-hdr">
              <img src="${logoUrl}" class="logo">
              <div class="hdr-txt">
                <div class="sub">${hdr.line1}</div>
                <div class="sch">${hdr.line2}</div>
                <div class="meta">${hdr.line3}</div>
                <div class="ttl-card">${hdr.line4}</div>
              </div>
            </div>
            <div class="card-body">
              <div class="top-row">
                <img src="${photo}" class="photo">
                <div class="bio">
                  <div class="nm">${s.nama}</div>
                  <div class="idline">NIS: ${s.nis} &bull; NISN: ${nisnDisp}</div>
                  <div class="prodi">${prodiText}</div>
                  <div class="subinfo">${ttlText}</div>
                  <div class="addr">${alamatText}</div>
                </div>
                <div class="qr-top">
                  <div class="qr-box">${qrImg}</div>
                  <div class="qr-code">${code}</div>
                </div>
              </div>
              <div class="ftr">
                <div class="ftr-left">
                  <div style="font-weight:700;color:#334155;">Absensi &bull; Perpus &bull; Lab</div>
                  <div style="color:#64748b;">Berlaku selama siswa aktif</div>
                </div>
                <div class="ttd">
                  <div>${hdr.tglTerbit}</div>
                  <div style="font-weight:700;">Kepala Sekolah,</div>
                  ${ttdUrl
                    ? `<div style="height:6.5mm;display:flex;align-items:center;justify-content:flex-end;"><img src="${ttdUrl}" style="max-height:6.5mm;max-width:24mm;object-fit:contain;mix-blend-mode:multiply;"></div>`
                    : `<div style="height:5.5mm;"></div>`}
                  <div style="font-weight:800;text-decoration:underline;">( ${schoolSettings.kepalaSekolah} )</div>
                  <div style="font-family:monospace;color:#475569;">NBM: ${schoolSettings.nbmKepsek}</div>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      const win = window.open('', '_blank', 'width=960,height=760');
      if (!win) { alert('Popup diblokir browser. Izinkan popup untuk mencetak kartu massal.'); return; }
      win.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8">
          <title>Cetak Massal Kartu Pelajar Ukuran SIM (${targetList.length} Siswa) — SKeMSA</title>
          <style>
            @page { size: A4 portrait; margin: 8mm; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 10px; background: #f1f5f9; color: #0f172a; }
            .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; background: #0f172a; color: #fff; padding: 9px 14px; border-radius: 10px; font-size: 12px; }
            .toolbar button { background: #fbbf24; color: #0f172a; border: none; padding: 7px 14px; border-radius: 8px; font-weight: 800; cursor: pointer; }
            .grid { display: grid; grid-template-columns: repeat(2, 85.6mm); justify-content: center; gap: 5mm; }
            .id-card { width: 85.6mm; height: 54mm; box-sizing: border-box; background: #fff; border: 0.35mm solid #cbd5e1; border-radius: 3mm; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; break-inside: avoid; page-break-inside: avoid; }
            .card-hdr { background: linear-gradient(90deg,#1e3a8a,#312e81); color: #fff; padding: 2mm 2.8mm; display: flex; align-items: center; gap: 2mm; border-bottom: 0.6mm solid #fbbf24; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .card-hdr .logo { width: 8.5mm; height: 8.5mm; object-fit: contain; flex-shrink: 0; }
            .hdr-txt { min-width: 0; line-height: 1.15; }
            .card-hdr .sub { font-size: 5.5pt; color: #fde68a; letter-spacing: 0.3px; font-weight: 700; }
            .card-hdr .sch { font-size: 8.5pt; font-weight: 900; }
            .card-hdr .meta { font-size: 5.5pt; color: #e2e8f0; }
            .card-hdr .ttl-card { font-size: 6pt; font-weight: 900; color: #fbbf24; letter-spacing: 0.7px; }
            .card-body { padding: 2mm 2.8mm; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
            .top-row { display: flex; gap: 2.2mm; align-items: flex-start; }
            .photo { width: 14.5mm; height: 19mm; object-fit: cover; border-radius: 1.5mm; border: 0.4mm solid #c7d2fe; background: #f8fafc; flex-shrink: 0; }
            .bio { flex: 1; min-width: 0; line-height: 1.25; }
            .bio .nm { font-size: 8.5pt; font-weight: 900; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .bio .idline { font-family: monospace; font-size: 6.8pt; font-weight: 700; color: #334155; }
            .bio .prodi { font-size: 6.6pt; font-weight: 800; color: #3730a3; }
            .bio .subinfo { font-size: 6.2pt; color: #475569; }
            .bio .addr { font-size: 5.8pt; color: #64748b; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
            .qr-top { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
            .qr-box { padding: 0.8mm; border: 0.3mm solid #cbd5e1; border-radius: 1.5mm; background: #fff; }
            .qr-code { font-family: monospace; font-weight: 800; font-size: 5.5pt; color: #1e3a8a; margin-top: 0.5mm; }
            .ftr { padding-top: 1.2mm; border-top: 0.25mm solid #e2e8f0; display: flex; justify-content: space-between; align-items: flex-end; gap: 2mm; font-size: 5.4pt; line-height: 1.2; }
            .ttd { text-align: right; }
            @media print { body { background: #fff; padding: 0; } .toolbar { display: none !important; } }
          </style>
        </head>
        <body>
          <div class="toolbar">
            <div><strong>Kartu Tanda Pelajar + QR Code SKeMSA</strong> — ${targetList.length} Siswa Aktif (${kClean})</div>
            <button onclick="window.print()">🖨️ Cetak / Simpan PDF (A4)</button>
          </div>
          <div class="grid">${cardsHtml}</div>
        </body>
        </html>
      `);
      win.document.close();
    }

    // ==========================================
    // BACKUP & RESTORE DATA KESISWAAN (JSON & CSV)
    // ==========================================
    function openBackupRestoreModal() {
      openModal('modalBackupRestore');
    }

    function backupAllDataToJson() {
      const backupPayload = {
        app: "SIM_KESISWAAN_SMK_MUHAMMADIYAH_DENPASAR",
        version: "2.0",
        exportDate: new Date().toISOString(),
        schoolSettings: schoolSettings,
        masterStudents: masterStudents,
        katalogPoinMerit: katalogPoinMerit,
        poinLogHistory: poinLogHistory,
        masterEkskulList: masterEkskulList,
        tracerAlumniList: tracerAlumniList
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
      const downloadAnchor = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `BACKUP_KESISWAAN_SMKM_${dateStr}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      alert("Backup berhasil diunduh!");
    }

    function restoreAllDataFromJson(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const payload = JSON.parse(evt.target.result);
          if (!payload.masterStudents || !Array.isArray(payload.masterStudents)) {
            alert("Format berkas backup tidak valid (data siswa tidak ditemukan).");
            return;
          }

          if (payload.schoolSettings) schoolSettings = Object.assign({}, DEFAULT_SCHOOL_SETTINGS, payload.schoolSettings);
          if (payload.masterStudents) masterStudents = payload.masterStudents;
          if (payload.katalogPoinMerit) katalogPoinMerit = payload.katalogPoinMerit;
          if (payload.poinLogHistory) poinLogHistory = payload.poinLogHistory;
          if (payload.masterEkskulList) masterEkskulList = payload.masterEkskulList;
          if (payload.tracerAlumniList) tracerAlumniList = payload.tracerAlumniList;

          saveStateToLocalStorage();
          applySchoolSettingsUI();
          populateDropdowns();
          renderDashboardView();
          renderDatabaseStudents();
          renderPoinLogTable();
          renderKatalogPoinTable();
          renderEkskulTable();
          renderEkskulPilihanTable();
          renderTracerAlumniTable();
          renderDocumentPreview();

          closeModal('modalBackupRestore');
          alert(`Pemulihan berhasil! Seluruh data kesiswaan (${masterStudents.length} siswa) telah dipulihkan.`);
        } catch (err) {
          alert("Gagal memulihkan data: " + err.message);
        }
      };
      reader.readAsText(file);
    }

    function resetToDefaultMasterData() {
      if (!confirm("PERINGATAN: Apakah Anda yakin ingin mengembalikan seluruh data kesiswaan ke setelan awal bawaan? Seluruh perubahan lokal akan direset.")) return;
      localStorage.removeItem('kesiswaan_master_students');
      localStorage.removeItem('kesiswaan_katalog_merit');
      localStorage.removeItem('kesiswaan_poin_history');
      localStorage.removeItem('kesiswaan_school_settings');
      localStorage.removeItem('kesiswaan_ekskul_list');
      localStorage.removeItem('kesiswaan_ekskul_pilihan');
      location.reload();
    }

    // ==========================================
    // EXPORT & IMPORT CSV (SESUAI FORMAT FILE GOOGLE FORM SPMB)
    // ==========================================
    function exportStudentsToCsv() {
      const headers = [
        "NIS",
        "NAMA LENGKAP SISWA",
        "JENIS KELAMIN",
        "NIK SISWA",
        "NISN (NOMOR INDUK SISWA NASIONAL)",
        "TEMPAT LAHIR",
        "TANGGAL LAHIR",
        "NOMOR HANDPHONE SISWA",
        "ALAMAT EMAIL :",
        "PILIHAN PROGRAM STUDY",
        "KELAS",
        "ALAMAT TINGGAL SEKARANG",
        "NAMA SEKOLAH SMP/MTS",
        "NAMA AYAH",
        "NO HANDPHONE AYAH",
        "NAMA IBU",
        "NO HANDPHONE IBU",
        "SALDO POIN AWAL",
        "TOTAL PRESTASI (+)",
        "TOTAL PELANGGARAN (-)",
        "SALDO AKHIR POIN",
        "STATUS"
      ];

      const csvRows = [headers.join(',')];

      masterStudents.forEach(s => {
        const saldo = (s.saldoAwal || 1000) + (s.plus || 0) + (s.minus || 0);
        const row = [
          s.nis,
          `"${(s.nama || '').replace(/"/g, '""')}"`,
          `"${(s.gender || '').replace(/"/g, '""')}"`,
          `"${s.nik || ''}"`,
          `"${s.nisn || ''}"`,
          `"${(s.tempatLahir || '').replace(/"/g, '""')}"`,
          `"${(s.tanggalLahir || '').replace(/"/g, '""')}"`,
          `"${s.telp || ''}"`,
          `"${s.email || ''}"`,
          `"${s.prodi || ''}"`,
          `"${s.kelas || ''}"`,
          `"${(s.alamat || '').replace(/"/g, '""')}"`,
          `"${(s.smpAsal || '').replace(/"/g, '""')}"`,
          `"${(s.namaAyah || '').replace(/"/g, '""')}"`,
          `"${s.telpAyah || ''}"`,
          `"${(s.namaIbu || '').replace(/"/g, '""')}"`,
          `"${s.telpIbu || ''}"`,
          s.saldoAwal || 1000,
          s.plus || 0,
          s.minus || 0,
          saldo,
          `"${s.status || 'aktif'}"`
        ];
        csvRows.push(row.join(','));
      });

      const csvString = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(csvRows.join('\n'));
      const a = document.createElement('a');
      a.setAttribute("href", csvString);
      a.setAttribute("download", `DATA_SISWA_KESISWAAN_SMKM_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    function handleCsvFileImport(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        const text = evt.target.result;
        processImportCsvText(text);
      };
      reader.readAsText(file);
    }

    function processImportCsvText(csvText) {
      const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
      if (lines.length < 2) {
        alert("File CSV tidak memiliki baris data yang cukup.");
        return;
      }

      function parseCSVLine(line) {
        const result = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            result.push(cur.trim().replace(/^["']|["']$/g, ''));
            cur = '';
          } else {
            cur += char;
          }
        }
        result.push(cur.trim().replace(/^["']|["']$/g, ''));
        return result;
      }

      const rawHeaders = parseCSVLine(lines[0]);
      const headerMap = {};
      rawHeaders.forEach((h, idx) => {
        headerMap[h.trim().toUpperCase()] = idx;
      });

      function findCol(keywords) {
        for (const kw of keywords) {
          for (const h in headerMap) {
            if (h.includes(kw)) return headerMap[h];
          }
        }
        return -1;
      }

      const colNama = findCol(["NAMA LENGKAP", "NAMA SISWA", "NAMA"]);
      const colGender = findCol(["JENIS KELAMIN", "GENDER", "JK"]);
      const colNik = findCol(["NIK SISWA", "NIK"]);
      const colNisn = findCol(["NISN"]);
      const colTempatLahir = findCol(["TEMPAT LAHIR"]);
      const colTglLahir = findCol(["TANGGAL LAHIR"]);
      const colHp = findCol(["NOMOR HANDPHONE SISWA", "HANDPHONE SISWA", "NO HP", "TELP"]);
      const colEmail = findCol(["ALAMAT EMAIL", "EMAIL"]);
      const colProdi = findCol(["PROGRAM STUDY", "JURUSAN", "PRODI"]);
      const colAlamat = findCol(["ALAMAT TINGGAL", "ALAMAT"]);
      const colSmp = findCol(["NAMA SEKOLAH SMP", "SMP/MTS", "SMP"]);
      const colAyah = findCol(["NAMA AYAH"]);
      const colHpAyah = findCol(["HANDPHONE AYAH", "HP AYAH"]);
      const colIbu = findCol(["NAMA IBU"]);
      const colHpIbu = findCol(["HANDPHONE IBU", "HP IBU"]);
      const colFoto = findCol(["UPLOAD FOTO", "PASFOTO", "FOTO"]);

      let newCount = 0;
      let highestNis = 1000;
      masterStudents.forEach(s => {
        const n = parseInt(s.nis);
        if (!isNaN(n) && n > highestNis) highestNis = n;
      });

      for (let i = 1; i < lines.length; i++) {
        const row = parseCSVLine(lines[i]);
        if (colNama === -1 || !row[colNama]) continue;

        const nama = row[colNama];
        const exists = masterStudents.find(x => x.nama && x.nama.toLowerCase() === nama.toLowerCase());
        
        let prodi = "DKV";
        if (colProdi !== -1 && row[colProdi]) {
          const rawProdi = row[colProdi].toUpperCase();
          if (rawProdi.includes("KUL") || rawProdi.includes("BOGA") || rawProdi.includes("TATA")) prodi = "KUL";
          else if (rawProdi.includes("HOTEL") || rawProdi.includes("PH") || rawProdi.includes("HTL")) prodi = "PH";
          else prodi = "DKV";
        }

        if (!exists) {
          highestNis++;
          masterStudents.push({
            nis: highestNis,
            nama: nama,
            kelas: prodi === "KUL" ? "XB" : "XA",
            prodi: prodi,
            saldoAwal: 1000,
            plus: 0,
            minus: 0,
            status: "aktif",
            gender: colGender !== -1 ? row[colGender] : "",
            nik: colNik !== -1 ? row[colNik] : "",
            nisn: colNisn !== -1 ? row[colNisn] : "",
            tempatLahir: colTempatLahir !== -1 ? row[colTempatLahir] : "",
            tanggalLahir: colTglLahir !== -1 ? row[colTglLahir] : "",
            telp: colHp !== -1 ? row[colHp] : "",
            email: colEmail !== -1 ? row[colEmail] : "",
            alamat: colAlamat !== -1 ? row[colAlamat] : "",
            smpAsal: colSmp !== -1 ? row[colSmp] : "",
            namaAyah: colAyah !== -1 ? row[colAyah] : "",
            telpAyah: colHpAyah !== -1 ? row[colHpAyah] : "",
            namaIbu: colIbu !== -1 ? row[colIbu] : "",
            telpIbu: colHpIbu !== -1 ? row[colHpIbu] : "",
            foto: colFoto !== -1 ? row[colFoto] : ""
          });
          newCount++;
        }
      }

      saveMasterStudentsToLocalStorage();
      populateDropdowns();
      renderDashboardView();
      renderDatabaseStudents();
      closeModal('modalBackupRestore');
      alert(`Impor CSV Selesai! Sebanyak ${newCount} siswa baru berhasil ditambahkan ke Database Kesiswaan.`);
    }

    // ==========================================
    // PERSISTENCE LOCALSTORAGE & SANITIZER
    // ==========================================
    function saveMasterStudentsToLocalStorage() {
      try {
        const json = JSON.stringify(masterStudents);
        localStorage.setItem('kesiswaan_master_students', json);
        localStorage.setItem('kesiswaan_master_students_v3', json);
      } catch (e) {}
    }

    function sanitizeStudentList(list) {
      if (!Array.isArray(list)) return [];
      return list.map((s, idx) => {
        return Object.assign({
          nis: s.nis || (1000 + idx),
          nama: s.nama || `Siswa ${idx + 1}`,
          kelas: s.kelas || "XA",
          prodi: s.prodi || "DKV",
          saldoAwal: (typeof s.saldoAwal === 'number') ? s.saldoAwal : 1000,
          plus: (typeof s.plus === 'number') ? s.plus : 0,
          minus: (typeof s.minus === 'number') ? s.minus : 0,
          status: s.status || "aktif",
          telp: s.telp || "",
          nik: s.nik || "",
          nisn: s.nisn || "",
          gender: s.gender || "",
          tempatLahir: s.tempatLahir || "",
          tanggalLahir: s.tanggalLahir || "",
          alamat: s.alamat || "",
          smpAsal: s.smpAsal || "",
          namaAyah: s.namaAyah || "",
          telpAyah: s.telpAyah || "",
          namaIbu: s.namaIbu || "",
          telpIbu: s.telpIbu || "",
          foto: s.foto || ""
        }, s);
      });
    }

    function loadMasterStudentsFromLocalStorage() {
      try {
        const raw = localStorage.getItem('kesiswaan_master_students');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            masterStudents = sanitizeStudentList(parsed);
          }
        }
      } catch (e) {}
    }

    function saveEkskulToLocalStorage() {
      try {
        localStorage.setItem('kesiswaan_ekskul_list', JSON.stringify(masterEkskulList));
        localStorage.setItem('kesiswaan_ekskul_pilihan', JSON.stringify(ekskulPilihanSiswa));
      } catch (e) {}
    }

    function loadEkskulFromLocalStorage() {
      try {
        const rawEkskul = localStorage.getItem('kesiswaan_ekskul_list');
        if (rawEkskul) {
          const parsed = JSON.parse(rawEkskul);
          if (Array.isArray(parsed) && parsed.length > 0) masterEkskulList = parsed;
        }
        const rawPilihan = localStorage.getItem('kesiswaan_ekskul_pilihan');
        if (rawPilihan) {
          const parsedP = JSON.parse(rawPilihan);
          if (Array.isArray(parsedP) && parsedP.length > 0) ekskulPilihanSiswa = parsedP;
        }
      } catch (e) {}
    }

    function saveStateToLocalStorage() {
      saveMasterStudentsToLocalStorage();
      saveKatalogToLocalStorage();
      saveEkskulToLocalStorage();
      try {
        localStorage.setItem('kesiswaan_poin_history', JSON.stringify(poinLogHistory));
        localStorage.setItem('kesiswaan_school_settings', JSON.stringify(schoolSettings));
        localStorage.setItem('kesiswaan_tracer_alumni', JSON.stringify(tracerAlumniList));
      } catch (e) {}
    }

    function loadAllStateFromLocalStorage() {
      loadSchoolSettings();
      loadKatalogFromLocalStorage();
      loadMasterStudentsFromLocalStorage();
      loadEkskulFromLocalStorage();
      try {
        const rawLogs = localStorage.getItem('kesiswaan_poin_history');
        if (rawLogs) {
          const parsed = JSON.parse(rawLogs);
          if (Array.isArray(parsed) && parsed.length > 0) poinLogHistory = parsed;
        }
        const rawTracer = localStorage.getItem('kesiswaan_tracer_alumni');
        if (rawTracer) {
          const parsedTracer = JSON.parse(rawTracer);
          if (Array.isArray(parsedTracer) && parsedTracer.length > 0) tracerAlumniList = parsedTracer;
        }
      } catch (e) {}
    }


    // ------------------------------------------
    // 5. HELPER & MODAL FUNCTIONS
    // ------------------------------------------
    function openModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'flex';
        el.style.pointerEvents = 'auto';
        el.classList.remove('hidden');
        el.setAttribute('aria-hidden', 'false');
      }
      try { if (window.lucide) lucide.createIcons(); } catch(e) {}
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'none';
        el.style.pointerEvents = 'none';
        el.classList.add('hidden');
        el.setAttribute('aria-hidden', 'true');
      }
    }
    window.openModal = openModal;
    window.closeModal = closeModal;

    function selectLoginRole(role) {
      currentRole = role;
      closeModal('loginOverlay');
      updateUserRoleUI();
    }

    function openLoginOverlay() {
      openModal('loginOverlay');
      if (window.lucide) lucide.createIcons();
    }

    function updateUserRoleUI() {
      const labels = {
        'kesiswaan': 'Kaur Kesiswaan (Ronny Irvano, S.Kom.)',
        'bk': 'Guru BK (Bimbingan Konseling)',
        'kepsek': 'Kepala Sekolah (D.M. Edy Suprayitno, S.Pd.,Gr.)',
        'piket': 'Guru Piket Sekolah',
        'admin': 'Administrator Utama'
      };
      const badgeText = {
        'kesiswaan': 'KESISWAAN',
        'bk': 'BK / KONSELING',
        'kepsek': 'KEPALA SEKOLAH',
        'piket': 'GURU PIKET',
        'admin': 'SUPER ADMIN'
      };

      document.getElementById('currentUserLabel').textContent = labels[currentRole] || 'Kaur Kesiswaan';
      document.getElementById('headerRoleBadge').textContent = badgeText[currentRole] || 'ADMIN';
      const savedTab = sessionStorage.getItem('kesiswaan_active_tab');
      const validTabs = ['dashboard', 'database-siswa', 'calon-siswa-baru', 'kedisiplinan', 'ekskul', 'alumni', 'dokumen'];
      switchTab(savedTab && validTabs.includes(savedTab) ? savedTab : 'dashboard');
    }

    // ------------------------------------------
    // 6. NAVIGATION SWITCH TAB (PERBAIKAN ERROR KLIK)
    // ------------------------------------------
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
        try { sessionStorage.setItem('kesiswaan_active_tab', tab); } catch (_) {}
        const inactiveCls = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition text-left";
        const tabs = ['dashboard', 'database-siswa', 'calon-siswa-baru', 'kedisiplinan', 'ekskul', 'alumni', 'dokumen'];
        tabs.forEach(t => {
          const v = document.getElementById('view-' + t);
          const b = document.getElementById('tab-btn-' + t);
          if (v) {
            v.classList.add('hidden');
            v.style.display = 'none';
          }
          if (b) {
            b.className = inactiveCls;
          }
        });

        const targetV = document.getElementById('view-' + tab);
        const targetB = document.getElementById('tab-btn-' + tab);
        if (targetV) {
          targetV.classList.remove('hidden');
          targetV.style.display = 'block';
        }
        if (targetB) {
          if (tab === 'calon-siswa-baru') {
            targetB.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 shadow-2xs transition text-left";
          } else if (tab === 'kedisiplinan') {
            targetB.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 ring-1 ring-rose-200/70 shadow-2xs transition text-left";
          } else if (tab === 'ekskul') {
            targetB.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 shadow-2xs transition text-left";
          } else if (tab === 'alumni') {
            targetB.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-purple-50 text-purple-700 ring-1 ring-purple-200/70 shadow-2xs transition text-left";
          } else {
            targetB.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 shadow-2xs transition text-left";
          }
        }
        if (window.innerWidth < 1024) toggleAppSidebar(true);

        try {
          if (tab === 'dashboard') { renderDashboardView(); updateCalonBadgesAndKPI(); }
          else if (tab === 'database-siswa') renderDatabaseStudents();
          else if (tab === 'calon-siswa-baru') { updateCalonBadgesAndKPI(); renderCalonSiswaTable(); }
          else if (tab === 'kedisiplinan') { renderPoinLogTable(); renderKatalogPoinTable(); }
          else if (tab === 'ekskul') { renderEkskulTable(); renderEkskulPilihanTable(); }
          else if (tab === 'alumni') renderTracerAlumniTable();
          else if (tab === 'dokumen') renderDocumentPreview();
        } catch (renderErr) {
          console.warn("Render error on tab " + tab + ":", renderErr);
        }

        try { if (window.lucide) lucide.createIcons(); } catch(e) {}
      } catch (err) {
        console.error("Gagal berpindah tab " + tab + ":", err);
      }
    }

    // ------------------------------------------
    // 7. RENDER VIEW 1: DASHBOARD UTAMA
    // ------------------------------------------
    function renderDashboardView() {
      const activeStudents = masterStudents.filter(s => {
        const st = String(s.status || 'aktif').toLowerCase();
        return !['alumni', 'pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti'].includes(st) && String(s.kelas || '').toLowerCase() !== 'alumni';
      });
      const totalSiswa = activeStudents.length;
      let totalPrestasi = 0;
      let totalKasus = 0;
      let countPengawasan = 0;

      activeStudents.forEach(s => {
        const saldo = s.saldoAwal + s.plus + s.minus;
        totalPrestasi += s.plus;
        if (s.minus < 0) totalKasus++;
        if (saldo <= 850) countPengawasan++;
      });

      const elTotal = document.getElementById('dashTotalSiswa');
      if (elTotal) elTotal.textContent = totalSiswa + " Siswa";
      const elPres = document.getElementById('dashTotalPrestasi');
      if (elPres) elPres.textContent = "+" + Number(totalPrestasi).toLocaleString('id-ID') + " Poin";
      const elKasus = document.getElementById('dashTotalKasus');
      if (elKasus) elKasus.textContent = totalKasus + " Kasus";
      const elPeng = document.getElementById('dashSiswaKasus');
      if (elPeng) elPeng.textContent = countPengawasan + " Siswa";

      // Update DB view title with live count
      const totalAktif = masterStudents.filter(s => s.status === 'aktif').length;
      const dbTitle = document.getElementById('dbViewTitle');
      if (dbTitle) dbTitle.textContent = `PEMANTAUAN SALDO POIN KESISWAAN (${totalSiswa} SISWA)`;
      const filterBtnAll = document.getElementById('filterBtnAllCount');
      if (filterBtnAll) filterBtnAll.textContent = totalSiswa;

      // Render ekskul mini list on dashboard
      const miniList = document.getElementById('dashEkskulMiniList');
      if (miniList) {
        miniList.innerHTML = '';
        const wajibCount = masterStudents.filter(s => s.status === 'aktif').length;
        masterEkskulList.slice(0, 4).forEach(e => {
          const isWajib = e.sifat === 'WAJIB';
          const jml = isWajib ? wajibCount : e.anggota;
          miniList.innerHTML += `
            <div class="flex justify-between items-center p-2 bg-slate-50 rounded-xl border border-slate-200">
              <div><strong class="text-slate-800">${e.nama}</strong><div class="text-[10px] text-slate-500">${e.hari} &middot; ${e.sifat}</div></div>
              <span class="font-mono font-bold ${isWajib ? 'text-indigo-700' : 'text-amber-700'}">${jml} Siswa</span>
            </div>`;
        });
      }

      // 🏆 Top Prestasi Table (Khaila, Azzam, Aisyah, Antika, dll)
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
            <td class="py-2.5 font-bold text-slate-900">${s.nama}</td>
            <td class="py-2.5 font-semibold text-slate-700">${s.kelas}</td>
            <td class="py-2.5 text-center font-mono font-bold text-emerald-700">+${s.plus} Poin</td>
            <td class="py-2.5 text-right font-mono font-black text-indigo-900">${saldo}</td>
          `;
          tbodyTop.appendChild(tr);
        });
      }

      // 🚨 Siswa Dalam Pengawasan Table (Ambang Batas Editable + Override Status + Catatan & Upload BK)
      const tbodyKritis = document.getElementById('dashSiswaKritisBody');
      if (tbodyKritis) {
        tbodyKritis.innerHTML = '';
        const thPengawasan = Number(schoolSettings.pengawasanThreshold) || 850;
        const thSp1 = Number(schoolSettings.sp1Threshold) || 700;
        const thSp2 = Number(schoolSettings.sp2Threshold) || 500;
        const thSp3 = Number(schoolSettings.sp3Threshold) || 300;
        const elPengLbl = document.getElementById('dashPengawasanThresholdLabel');
        if (elPengLbl) elPengLbl.textContent = thPengawasan;

        const bkStore = loadBkStudentRecords();
        const kritisList = masterStudents.filter(s => {
          const saldo = s.saldoAwal + s.plus + s.minus;
          const rec = bkStore[s.nis];
          if (rec && rec.manualStatus && rec.manualStatus !== 'auto') {
            return rec.manualStatus !== 'Aman';
          }
          return saldo <= thPengawasan || (rec && ((rec.catatan && rec.catatan.trim()) || (Array.isArray(rec.files) && rec.files.length > 0)));
        });

        if (kritisList.length === 0) {
          tbodyKritis.innerHTML = `<tr><td colspan="6" class="py-4 text-center text-slate-400">Seluruh siswa berada dalam zona aman karakter (&gt; ${thPengawasan} poin).</td></tr>`;
        } else {
          kritisList.forEach(s => {
            const saldo = s.saldoAwal + s.plus + s.minus;
            const rec = bkStore[s.nis] || {};
            const stInfo = resolvePengawasanStatus(saldo, rec.manualStatus, thPengawasan, thSp1, thSp2, thSp3);
            const fileCount = Array.isArray(rec.files) ? rec.files.length : 0;
            const hasNote = Boolean(rec.catatan && rec.catatan.trim());
            const bkBadgeCount = (hasNote ? 1 : 0) + fileCount;

            const tr = document.createElement('tr');
            tr.className = "hover:bg-rose-50/40 transition";
            tr.innerHTML = `
              <td class="py-2.5 font-mono text-slate-500">${s.nis}</td>
              <td class="py-2.5 font-bold text-slate-900">
                ${s.nama}
                ${hasNote ? `<div class="text-[10px] font-normal text-slate-500 truncate max-w-[180px]" title="${String(rec.catatan).replace(/"/g, '&quot;')}">📝 ${rec.catatan}</div>` : ''}
              </td>
              <td class="py-2.5 font-semibold text-rose-700">${s.kelas}</td>
              <td class="py-2.5 text-center font-mono font-black text-rose-700">${saldo}</td>
              <td class="py-2.5 text-right">
                <select onchange="quickChangePengawasanStatus('${s.nis}', this.value)" title="Ubah status Pengawasan / SP1 / SP2 siswa secara langsung" class="px-2 py-1 rounded-full text-[10px] font-bold border cursor-pointer focus:outline-none ${stInfo.badge}">
                  <option value="auto" ${(!rec.manualStatus || rec.manualStatus === 'auto') ? 'selected' : ''}>${stInfo.autoLabel} (Auto)</option>
                  <option value="Pengawasan BK" ${rec.manualStatus === 'Pengawasan BK' ? 'selected' : ''}>Pengawasan BK</option>
                  <option value="SP 1 & Panggilan Ortu" ${rec.manualStatus === 'SP 1 & Panggilan Ortu' ? 'selected' : ''}>SP 1 &amp; Panggilan Ortu</option>
                  <option value="SP 2 & Panggilan Ortu" ${rec.manualStatus === 'SP 2 & Panggilan Ortu' ? 'selected' : ''}>SP 2 &amp; Panggilan Ortu</option>
                  <option value="SP 3 / Pembinaan Khusus" ${rec.manualStatus === 'SP 3 / Pembinaan Khusus' ? 'selected' : ''}>SP 3 / Pembinaan Khusus</option>
                  <option value="Aman" ${rec.manualStatus === 'Aman' ? 'selected' : ''}>Selesai / Aman</option>
                </select>
              </td>
              <td class="py-2.5 text-center">
                <button type="button" onclick="openModalCatatanBk('${s.nis}')" class="px-2 py-1 rounded-lg text-[10px] font-bold border transition inline-flex items-center gap-1 ${bkBadgeCount > 0 ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}" title="Catat tindak lanjut BK &amp; unggah berkas kerjasama BK">
                  <i data-lucide="file-text" class="w-3 h-3"></i> BK${bkBadgeCount > 0 ? ` (${bkBadgeCount})` : ''}
                </button>
              </td>
            `;
            tbodyKritis.appendChild(tr);
          });
        }
      }

      // 🚨 Dynamic Analisis Pelanggaran Terbanyak
      const violContainer = document.getElementById('dashPelanggaranTerbanyakContainer');
      if (violContainer) {
        const violCounts = {};
        const violLastStudent = {};
        (poinLogHistory || []).forEach(log => {
          if (log.type === 'minus' || Number(log.poin) < 0 || (log.kategori && String(log.kategori).toLowerCase().includes('pelanggaran'))) {
            const key = log.deskripsi || log.namaPelanggaran || log.kasus || 'Pelanggaran Disiplin';
            violCounts[key] = (violCounts[key] || 0) + 1;
            violLastStudent[key] = log.namaSiswa || log.nama || '-';
          }
        });

        const sortedViolations = Object.keys(violCounts).sort((a, b) => violCounts[b] - violCounts[a]).slice(0, 4);

        if (sortedViolations.length === 0) {
          violContainer.innerHTML = '<div class="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-center text-xs">Belum ada catatan pelanggaran siswa. Seluruh siswa tertib.</div>';
        } else {
          violContainer.innerHTML = sortedViolations.map((viol, i) => {
            const count = violCounts[viol];
            const student = violLastStudent[viol];
            const bg = i === 0 ? 'bg-rose-50 border-rose-200 text-rose-900' : (i === 1 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-800');
            const sub = i === 0 ? 'text-rose-700' : (i === 1 ? 'text-amber-700' : 'text-slate-500');
            const badgeBg = i === 0 ? 'text-rose-800' : (i === 1 ? 'text-amber-800' : 'text-slate-800');
            const escV = typeof escapeHTML === 'function' ? escapeHTML(viol) : viol;
            const escS = typeof escapeHTML === 'function' ? escapeHTML(student) : student;
            return `
              <div class="flex justify-between items-center p-2.5 ${bg} rounded-xl border">
                <div>
                  <strong>${i + 1}. ${escV}</strong>
                  <div class="text-[10px] ${sub}">Terkait: ${escS}</div>
                </div>
                <span class="font-mono font-bold ${badgeBg} px-2 py-1 bg-white rounded-lg shadow-2xs">${count} Kasus</span>
              </div>
            `;
          }).join('');
        }
      }

      // Live Tab Kedisiplinan Badge
      const tabBadge = document.getElementById('tabKedisiplinanCountBadge');
      if (tabBadge) tabBadge.textContent = `Log Riwayat Kejadian (${(poinLogHistory || []).length} Kasus)`;

      // 🚨 Top 10 Siswa Sering Alpha (Dari Absensi Buku Guru)
      renderDashTopAlphaBukuGuru();
    }

    function collectKesBukuGuruBuckets() {
      const buckets = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k === 'smkm_buku_guru_state_v1' || k.startsWith('smkm_buku_guru_user_'))) {
          try {
            const parsed = JSON.parse(localStorage.getItem(k) || '{}');
            if (parsed && typeof parsed === 'object') buckets.push({ key: k, data: parsed });
          } catch (_) {}
        }
      }
      return buckets;
    }

    function renderDashTopAlphaBukuGuru() {
      const tbody = document.getElementById('dashTopAlphaBukuGuruBody');
      const badge = document.getElementById('kesAlphaCountBadge');
      if (!tbody) return;

      try {
        const buckets = collectKesBukuGuruBuckets();
        const studentMap = {};
        (masterStudents || []).forEach(s => {
          studentMap[String(s.nis)] = { nis: String(s.nis), nama: s.nama, kelas: s.kelas || '-' };
        });
        buckets.forEach(b => {
          Object.keys(b.data.studentsByKelas || {}).forEach(kls => {
            (b.data.studentsByKelas[kls] || []).forEach(st => {
              const k = String(st.nis);
              if (!studentMap[k]) studentMap[k] = { nis: k, nama: st.nama, kelas: st.kelas || kls };
            });
          });
        });

        const alphaStats = {};
        buckets.forEach(b => {
          const absObj = b.data.absensi || {};
          Object.keys(absObj).forEach(asgId => {
            const datesObj = absObj[asgId] || {};
            Object.keys(datesObj).forEach(tgl => {
              const recs = (datesObj[tgl] && datesObj[tgl].records) || {};
              Object.keys(recs).forEach(nis => {
                if (recs[nis] === 'A') {
                  const key = String(nis);
                  if (!alphaStats[key]) alphaStats[key] = { nis: key, totalAlpha: 0, dates: new Set() };
                  alphaStats[key].totalAlpha++;
                  alphaStats[key].dates.add(tgl);
                }
              });
            });
          });
        });

        const ranked = Object.values(alphaStats)
          .map(x => ({
            nis: x.nis,
            nama: studentMap[x.nis]?.nama || ('Siswa NIS ' + x.nis),
            kelas: studentMap[x.nis]?.kelas || '-',
            totalAlpha: x.totalAlpha,
            hariAlpha: x.dates.size
          }))
          .sort((a, b) => (b.hariAlpha - a.hariAlpha) || (b.totalAlpha - a.totalAlpha))
          .slice(0, 10);

        if (badge) badge.textContent = `${Object.keys(alphaStats).length} Siswa Tercatat Alpha`;

        if (ranked.length === 0) {
          tbody.innerHTML = '<tr><td colspan="7" class="py-5 text-center text-slate-400">Belum ada catatan siswa Alpha (A) dari Buku Guru SKeMSA. Kehadiran siswa terpantau tertib.</td></tr>';
          return;
        }

        tbody.innerHTML = ranked.map((r, i) => {
          const isKritis = r.hariAlpha >= 3 || r.totalAlpha >= 3;
          const escNama = typeof escapeHTML === 'function' ? escapeHTML(r.nama) : r.nama;
          return `
            <tr class="hover:bg-rose-50/40 transition">
              <td class="py-2 px-3 text-center font-mono font-black ${i < 3 ? 'text-rose-600' : 'text-slate-500'}">#${i + 1}</td>
              <td class="py-2 px-3"><div class="font-bold text-slate-900">${escNama}</div><div class="text-[10px] font-mono text-slate-400">NIS ${r.nis}</div></td>
              <td class="py-2 px-3 text-center"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10.5px]">${r.kelas}</span></td>
              <td class="py-2 px-3 text-center font-mono font-black text-rose-700">${r.totalAlpha}x Mapel</td>
              <td class="py-2 px-3 text-center font-mono font-bold text-slate-800">${r.hariAlpha} Hari</td>
              <td class="py-2 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isKritis ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}">${isKritis ? 'Perlu Panggilan BK' : 'Pantauan Wali Kelas'}</span></td>
              <td class="py-2 px-3 text-center">
                <div class="inline-flex items-center gap-1">
                  <button type="button" onclick="openKesDetailAlphaModal('${r.nis}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold">Detail Bolos</button>
                  <button type="button" onclick="openModalCatatanBk('${r.nis}')" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-bold">Catat BK</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
      } catch (e) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-slate-400">Gagal memuat data absensi Buku Guru.</td></tr>';
      }
    }

    function openKesDetailAlphaModal(nis) {
      let modal = document.getElementById('modalKesDetailAlpha');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalKesDetailAlpha';
        modal.className = 'hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4';
        modal.innerHTML = `
          <div class="bg-white rounded-3xl shadow-xl border border-slate-200 max-w-3xl w-full p-5 space-y-4 max-h-[88vh] flex flex-col">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div>
                <h3 id="kesDetailAlphaTitle" class="font-black text-slate-900 text-sm">Rincian Bolos / Alpha Siswa</h3>
                <p id="kesDetailAlphaSub" class="text-[11px] text-slate-500">Daftar hari, mata pelajaran, pola bolos, dan keterangan alasan (tersinkron otomatis ke Buku Guru &amp; Portal).</p>
              </div>
              <button type="button" onclick="document.getElementById('modalKesDetailAlpha').classList.add('hidden')" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">&times;</button>
            </div>
            <div class="overflow-y-auto flex-1">
              <table class="w-full text-xs text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-slate-500 border-y border-slate-200 text-[10px] uppercase">
                    <th class="py-2 px-3">Hari, Tanggal &amp; Pola</th>
                    <th class="py-2 px-3">Mata Pelajaran &amp; Guru</th>
                    <th class="py-2 px-3">Keterangan / Alasan Bolos (Auto-Simpan)</th>
                  </tr>
                </thead>
                <tbody id="kesDetailAlphaBody" class="divide-y divide-slate-100"></tbody>
              </table>
            </div>
            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 shrink-0">
              <button type="button" onclick="document.getElementById('modalKesDetailAlpha').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Tutup</button>
            </div>
          </div>
        `;
        document.body.appendChild(modal);
      }

      const buckets = collectKesBukuGuruBuckets();
      const stObj = (masterStudents || []).find(s => String(s.nis) === String(nis));
      const nama = stObj ? stObj.nama : ('Siswa NIS ' + nis);
      const kelas = stObj ? (stObj.kelas || '-') : '-';

      const hadirDates = new Set();
      buckets.forEach(b => {
        Object.keys(b.data.absensi || {}).forEach(asgId => {
          const dObj = b.data.absensi[asgId] || {};
          Object.keys(dObj).forEach(tgl => {
            if (dObj[tgl]?.records?.[nis] === 'H') hadirDates.add(tgl);
          });
        });
      });

      const rows = [];
      buckets.forEach(b => {
        const bg = b.data;
        const asgMap = {};
        (bg.assignments || []).forEach(a => { asgMap[a.id] = a; });
        Object.keys(bg.absensi || {}).forEach(asgId => {
          const dObj = bg.absensi[asgId] || {};
          Object.keys(dObj).forEach(tgl => {
            if (dObj[tgl]?.records?.[nis] === 'A') {
              const asg = asgMap[asgId] || { mapel: asgId, guru: '-' };
              const note = (dObj[tgl]?.notes && dObj[tgl].notes[nis]) || '';
              const materi = dObj[tgl]?.materi || '-';
              rows.push({ storageKey: b.key, asgId, tgl, mapel: asg.mapel, guru: asg.guru, materi, note, sempatHadir: hadirDates.has(tgl) });
            }
          });
        });
      });
      rows.sort((a, b) => b.tgl.localeCompare(a.tgl));

      const fmtDate = (iso) => {
        try { return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return iso; }
      };

      document.getElementById('kesDetailAlphaTitle').textContent = `Rincian Bolos / Alpha: ${nama} (${kelas})`;
      document.getElementById('kesDetailAlphaSub').textContent = `NIS ${nis} • Total ${rows.length}x Alpha Mapel pada ${new Set(rows.map(r => r.tgl)).size} hari unik`;
      document.getElementById('kesDetailAlphaBody').innerHTML = rows.length === 0
        ? '<tr><td colspan="3" class="py-6 text-center text-slate-400">Tidak ada rincian Alpha.</td></tr>'
        : rows.map(r => `
          <tr class="hover:bg-slate-50">
            <td class="py-2.5 px-3 font-bold text-slate-800 whitespace-nowrap">${fmtDate(r.tgl)}<span class="block text-[10px] font-normal ${r.sempatHadir ? 'text-rose-600 font-bold' : 'text-slate-400'}">${r.sempatHadir ? 'Bolos Jam Mapel (Sempat Hadir)' : 'Alpha Penuh Hari Itu'}</span></td>
            <td class="py-2.5 px-3"><div class="font-bold text-slate-900">${r.mapel}</div><div class="text-[10.5px] text-slate-500">Guru: ${r.guru} &bull; Materi: ${r.materi}</div></td>
            <td class="py-2.5 px-3">
              <input type="text" value="${String(r.note).replace(/"/g, '&quot;')}" onchange="saveKesAlphaNote('${r.storageKey}','${r.asgId}','${r.tgl}','${nis}',this.value)" placeholder="Isi alasan bolos / konfirmasi orang tua..." class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-700 focus:ring-1 focus:ring-indigo-500">
            </td>
          </tr>
        `).join('');

      modal.classList.remove('hidden');
    }

    function saveKesAlphaNote(storageKey, asgId, tgl, nis, val) {
      try {
        const key = storageKey || 'smkm_buku_guru_state_v1';
        const bg = JSON.parse(localStorage.getItem(key) || '{}');
        if (!bg.absensi) bg.absensi = {};
        if (!bg.absensi[asgId]) bg.absensi[asgId] = {};
        if (!bg.absensi[asgId][tgl]) bg.absensi[asgId][tgl] = { materi: '', records: {}, notes: {} };
        if (!bg.absensi[asgId][tgl].notes) bg.absensi[asgId][tgl].notes = {};
        bg.absensi[asgId][tgl].notes[nis] = val;
        const jsonStr = JSON.stringify(bg);
        localStorage.setItem(key, jsonStr);
        if (window.SkemsaCloud && window.SkemsaCloud.isConfigured() && navigator.onLine) {
          window.SkemsaCloud.pushSingleKey(key, jsonStr).catch(() => {});
        }
      } catch (e) {}
    }

    // ------------------------------------------
    // 8. RENDER VIEW 2: DATABASE SISWA
    // ------------------------------------------
    function isStudentMutasiStatus(st) {
      const v = String(st || '').toLowerCase();
      return ['pindah', 'mengundurkan_diri', 'dikeluarkan', 'keluar', 'berhenti'].includes(v);
    }

    function getMutasiLabel(st) {
      const v = String(st || '').toLowerCase();
      if (v === 'pindah') return 'Pindah Sekolah';
      if (v === 'mengundurkan_diri') return 'Mengundurkan Diri';
      if (v === 'dikeluarkan') return 'Dikeluarkan (DO)';
      if (v === 'keluar' || v === 'berhenti') return 'Berhenti / Keluar';
      return 'Aktif';
    }

    function toggleStudentMutasiFields() {
      const sel = document.getElementById('studentFormStatus');
      const box = document.getElementById('studentMutasiBox');
      if (!sel || !box) return;
      const show = isStudentMutasiStatus(sel.value);
      box.classList.toggle('hidden', !show);
      if (show) {
        const tgl = document.getElementById('studentFormTglKeluar');
        if (tgl && !tgl.value) tgl.value = new Date().toISOString().split('T')[0];
      }
    }

    function filterDatabaseCategory(cat) {
      currentFilteredCategory = cat;
      ['ALL', 'X', 'XI', 'XII', 'ALUMNI', 'MUTASI'].forEach(c => {
        const btn = document.getElementById('filter-btn-' + c);
        if (btn) {
          if (c === cat) btn.className = c === 'MUTASI'
            ? "px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold transition"
            : "px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold transition";
          else btn.className = c === 'MUTASI'
            ? "px-3 py-1.5 bg-white text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition"
            : "px-3 py-1.5 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition";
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
        const isMutasi = isStudentMutasiStatus(s.status);
        let matchCat = true;
        if (currentFilteredCategory === 'ALL') matchCat = !isAlumni && !isMutasi;
        else if (currentFilteredCategory === 'X') matchCat = s.kelas.startsWith('X') && !s.kelas.startsWith('XI') && !s.kelas.startsWith('XII') && !isAlumni && !isMutasi;
        else if (currentFilteredCategory === 'XI') matchCat = s.kelas.startsWith('XI') && !isAlumni && !isMutasi;
        else if (currentFilteredCategory === 'XII') matchCat = s.kelas.startsWith('XII') && !isAlumni && !isMutasi;
        else if (currentFilteredCategory === 'ALUMNI') matchCat = isAlumni;
        else if (currentFilteredCategory === 'MUTASI') matchCat = isMutasi;

        const saldo = s.saldoAwal + s.plus + s.minus;
        let matchStatus = true;
        if (statusPoin === 'PRESTASI') matchStatus = s.plus > 0 || saldo > 1000;
        else if (statusPoin === 'AMAN') matchStatus = saldo === 1000 && s.minus === 0;
        else if (statusPoin === 'PENGAWASAN') matchStatus = saldo < 1000 || s.minus < 0;

        let matchJurusan = true;
if (jurusan !== 'ALL') {
          matchJurusan = normalizeProdi(s.prodi) === normalizeProdi(jurusan);
        }

        const matchSearch = (s.nama || '').toLowerCase().includes(search) || 
                            s.nis.toString().includes(search) || 
                            (s.kelas || '').toLowerCase().includes(search) || 
                            (s.prodi || '').toLowerCase().includes(search);

        if (!matchCat || !matchStatus || !matchJurusan || !matchSearch) return;
        count++;

        const thPeng = Number(schoolSettings.pengawasanThreshold) || 850;
        const thSp1 = Number(schoolSettings.sp1Threshold) || 700;
        const thSp2 = Number(schoolSettings.sp2Threshold) || 500;
        const thSp3 = Number(schoolSettings.sp3Threshold) || 300;

        let autoTitle = "AMAN / NAIK SEMESTER";
        let statusBadge = "bg-emerald-100 text-emerald-800 border-emerald-200";
        if (isMutasi) {
          statusBadge = "bg-rose-100 text-rose-800 font-bold border-rose-300";
          autoTitle = `${getMutasiLabel(s.status)}${s.tglKeluar ? ' (' + s.tglKeluar + ')' : ''}`;
        }
        else if (isAlumni) { statusBadge = "bg-purple-100 text-purple-800 border-purple-200"; autoTitle = "Alumni Lulus"; }
        else if (saldo > 1000) { statusBadge = "bg-amber-100 text-amber-900 border-amber-300"; autoTitle = "Bintang Kelas / Sekolah"; }
        else if (saldo <= thSp3) { statusBadge = "bg-rose-200 text-rose-950 font-bold border-rose-400"; autoTitle = "Peringatan SP 3"; }
        else if (saldo <= thSp2) { statusBadge = "bg-orange-100 text-orange-900 font-bold border-orange-300"; autoTitle = "Peringatan SP 2"; }
        else if (saldo <= thSp1) { statusBadge = "bg-rose-100 text-rose-800 font-bold border-rose-300"; autoTitle = "Peringatan SP 1"; }
        else if (saldo <= thPeng) { statusBadge = "bg-amber-50 text-amber-800 font-bold border-amber-200"; autoTitle = "Bimbingan BK"; }

        const selectedPreset = s.statusPreset || 'auto';
        const customText = (s.customStatusText || '').trim();
        const effectiveStatus = (selectedPreset === 'custom' && customText)
          ? customText
          : (selectedPreset !== 'auto' ? selectedPreset : autoTitle);

        if (selectedPreset !== 'auto') {
          if (/bintang/i.test(effectiveStatus)) statusBadge = "bg-amber-100 text-amber-900 border-amber-300";
          else if (/sp\s*3|tinggal|keluar/i.test(effectiveStatus)) statusBadge = "bg-rose-200 text-rose-950 font-bold border-rose-400";
          else if (/sp\s*2/i.test(effectiveStatus)) statusBadge = "bg-orange-100 text-orange-900 font-bold border-orange-300";
          else if (/sp\s*1|peringatan/i.test(effectiveStatus)) statusBadge = "bg-rose-100 text-rose-800 font-bold border-rose-300";
          else if (/bk|pengawasan|percobaan/i.test(effectiveStatus)) statusBadge = "bg-amber-50 text-amber-800 font-bold border-amber-200";
          else if (/alumni|lulus/i.test(effectiveStatus)) statusBadge = "bg-purple-100 text-purple-800 border-purple-200";
          else statusBadge = "bg-emerald-100 text-emerald-800 border-emerald-200";
        }

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-3 text-center font-mono font-bold text-slate-600">${s.nis}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">
            <button onclick="openStudentDetailModal(${s.nis})" class="text-left font-bold text-slate-900 hover:text-indigo-600 transition underline decoration-dotted underline-offset-2 flex items-center gap-1.5 group" title="Klik untuk lihat detail siswa & pasfoto">
              <span>${s.nama}</span>
              <i data-lucide="external-link" class="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition"></i>
            </button>
          </td>
          <td class="py-2.5 px-3 text-center font-semibold text-slate-700">${s.kelas}</td>
          <td class="py-2.5 px-3 text-center font-bold text-indigo-700">${s.prodi}</td>
          <td class="py-2.5 px-3 text-right font-mono text-slate-500">${s.saldoAwal}</td>
          <td class="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">${s.plus > 0 ? '+' + s.plus : '0'}</td>
          <td class="py-2.5 px-3 text-right font-mono font-bold text-rose-700">${s.minus < 0 ? s.minus : '0'}</td>
          <td class="py-2.5 px-3 text-right font-mono font-black text-slate-900 text-sm">${saldo}</td>
          <td class="py-2.5 px-3 text-center">
            <div class="inline-flex flex-col items-center gap-1">
              <div class="flex items-center gap-1">
                <select onchange="onStudentStatusPresetChange(${s.nis}, this.value)" title="Pilih status otomatis atau ubah manual" class="px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer focus:outline-none ${statusBadge}">
                  <option value="auto" ${selectedPreset === 'auto' ? 'selected' : ''}>${autoTitle} (Auto)</option>
                  <option value="AMAN / NAIK SEMESTER" ${selectedPreset === 'AMAN / NAIK SEMESTER' ? 'selected' : ''}>AMAN / NAIK SEMESTER</option>
                  <option value="Bintang Kelas / Sekolah" ${selectedPreset === 'Bintang Kelas / Sekolah' ? 'selected' : ''}>Bintang Kelas / Sekolah</option>
                  <option value="Bimbingan BK" ${selectedPreset === 'Bimbingan BK' ? 'selected' : ''}>Bimbingan BK</option>
                  <option value="Peringatan SP 1" ${selectedPreset === 'Peringatan SP 1' ? 'selected' : ''}>Peringatan SP 1</option>
                  <option value="Peringatan SP 2" ${selectedPreset === 'Peringatan SP 2' ? 'selected' : ''}>Peringatan SP 2</option>
                  <option value="Peringatan SP 3" ${selectedPreset === 'Peringatan SP 3' ? 'selected' : ''}>Peringatan SP 3</option>
                  <option value="Percobaan / Evaluasi" ${selectedPreset === 'Percobaan / Evaluasi' ? 'selected' : ''}>Percobaan / Evaluasi</option>
                  <option value="custom" ${selectedPreset === 'custom' ? 'selected' : ''}>Teks Kustom...</option>
                </select>
                <button type="button" onclick="editStudentCustomStatusText(${s.nis})" class="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition" title="Edit teks status khusus siswa ini">
                  <i data-lucide="pencil" class="w-3 h-3"></i>
                </button>
              </div>
              ${selectedPreset === 'custom' ? `<input type="text" value="${String(customText || effectiveStatus).replace(/"/g, '&quot;')}" onchange="onStudentCustomStatusInput(${s.nis}, this.value)" placeholder="Ketik status kustom..." class="w-40 text-center px-2 py-0.5 text-[10px] font-bold border border-indigo-300 bg-white rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500">` : ''}
            </div>
          </td>
          <td class="py-2.5 px-3 text-center">
            <div class="flex items-center justify-center gap-1">
              ${(s.status === 'alumni' || s.kelas === 'Alumni') ? `
              <button onclick="pulihkanSiswaDariAlumni(${s.nis})" title="Pulihkan Siswa ini kembali ke Kelas XII" class="p-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg font-bold text-[11px] transition flex items-center gap-1">
                <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                <span class="hidden xl:inline">Pulihkan</span>
              </button>
              ` : ''}
              <button onclick="openPrintCardModal(${s.nis})" title="Cetak Kartu Tanda Pelajar dengan Pasfoto" class="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg font-bold text-[11px] transition flex items-center gap-1">
                <i data-lucide="id-card" class="w-3.5 h-3.5"></i>
                <span class="hidden xl:inline">Kartu</span>
              </button>
              <button onclick="openRaportForStudent(${s.nis})" title="Cetak Raport Disiplin" class="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="openEditStudentModal(${s.nis})" title="Edit Data Siswa Lengkap" class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition">
                <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      const elCount = document.getElementById('dbFilteredCount');
      if (elCount) elCount.textContent = `Menampilkan ${count} Siswa`;
      if (window.lucide) lucide.createIcons();
    }

    function luluskanKelasXII() {
      if (!confirm("Konfirmasi: Apakah Anda yakin ingin memindahkan seluruh siswa kelas XIIA dan XIIB ke status ALUMNI? Langkah ini dilakukan pada akhir tahun ajaran.")) return;
      let count = 0;
      masterStudents.forEach(s => {
        if (s.kelas && s.kelas.startsWith('XII')) {
          s.status = 'alumni';
          s.kelas = 'Alumni';
          count++;
        }
      });
      saveMasterStudentsToLocalStorage();
      alert(`Berhasil memindahkan ${count} siswa kelas XII menjadi Alumni!`);
      filterDatabaseCategory('ALUMNI');
      renderDashboardView();
    }

    // ==========================================
    // IMPOR SISWA BARU DARI SPMB KE KESISWAAN
    // ==========================================
    let pendingImportSpmbList = [];

    const defaultSpmbCandidates = [
      { nis: 2026001, nama: "Ronny Irvano", prodi: "DKV", kelas: "XA", telp: "0819999999", status: "aktif" },
      { nis: 2026002, nama: "Bintang Kejora", prodi: "KUL", kelas: "XB", telp: "0818888888", status: "aktif" },
      { nis: 2026003, nama: "Laut Dalam", prodi: "HTL", kelas: "XA", telp: "0817878787", status: "aktif" },
      { nis: 2026004, nama: "Bunga mekar", prodi: "DKV", kelas: "XA", telp: "0811111111", status: "aktif" },
      { nis: 2026005, nama: "Angkasa Raya", prodi: "DKV", kelas: "XA", telp: "0812121212", status: "aktif" },
      { nis: 2026006, nama: "Shella", prodi: "DKV", kelas: "XA", telp: "0817777777", status: "aktif" },
      { nis: 2026008, nama: "Kalong malam", prodi: "KUL", kelas: "XB", telp: "0813333333", status: "aktif" },
      { nis: 2026009, nama: "Anton", prodi: "HTL", kelas: "XA", telp: "0811212121", status: "aktif" }
    ];

    function openImportSpmbModal() {
      refreshImportSpmbData();
      openModal('modalImportSpmb');
      if (window.lucide) lucide.createIcons();
    }

        function refreshImportSpmbData() {
      let raw = null;
      try {
        raw = localStorage.getItem('smkm_spmb_students') || localStorage.getItem('smkm_calon_siswa_2027');
      } catch (e) {
        console.warn("LocalStorage read error:", e);
      }

      let parsedList = [];
      if (raw) {
        try {
          parsedList = JSON.parse(raw);
        } catch (e) {
          parsedList = [];
        }
      }

      if (!parsedList || !Array.isArray(parsedList)) {
        parsedList = [];
      }

      // Filter out only explicit dummy simulation records (never blacklist real student names)
      parsedList = parsedList.filter(s => s && s.nama && !s.isDummy && !(typeof isStudentDeleted === 'function' && isStudentDeleted(s.nama, s.regId, s.nis)));

      pendingImportSpmbList = parsedList.filter(s => {
        return !masterStudents.some(ms => ms.nama.toLowerCase().trim() === s.nama.toLowerCase().trim());
      });

      const countText = document.getElementById('importSpmbCountText');
      const btnConfirm = document.getElementById('btnConfirmImportSpmb');
      const tbody = document.getElementById('importSpmbTableBody');

      if (!tbody) return;
      tbody.innerHTML = '';

      if (pendingImportSpmbList.length === 0) {
        if (countText) countText.textContent = "Semua siswa baru dari SPMB sudah pernah diimpor ke Database Siswa!";
        if (btnConfirm) btnConfirm.disabled = true;
        tbody.innerHTML = `<tr><td colspan="6" class="py-4 text-center text-slate-400 text-xs">Seluruh calon siswa baru SPMB sudah terdaftar di Database Kesiswaan (tidak ada duplikasi).</td></tr>`;
        return;
      }

      if (countText) {
        countText.textContent = `Ditemukan ${pendingImportSpmbList.length} Calon Siswa Baru SPMB Siap Diimpor ke Kelas X:`;
      }
      if (btnConfirm) btnConfirm.disabled = false;

      pendingImportSpmbList.forEach((s, idx) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50";
        tr.innerHTML = `
          <td class="py-2 px-3 text-center text-slate-400 font-mono">${idx + 1}</td>
          <td class="py-2 px-3 font-bold text-slate-900">${s.nama}</td>
          <td class="py-2 px-2 text-center font-bold text-slate-700">${s.prodi}</td>
          <td class="py-2 px-2 text-center">
            <span class="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold rounded-lg text-[10px]">${s.kelas || 'XA'}</span>
          </td>
          <td class="py-2 px-3 text-slate-600 font-mono text-[11px]">${s.telp || '-'}</td>
          <td class="py-2 px-3 text-right font-mono font-bold text-emerald-700">1.000 Poin</td>
        `;
        tbody.appendChild(tr);
      });

      if (window.lucide) lucide.createIcons();
    }

    function confirmExecuteImportSpmb() {
      if (pendingImportSpmbList.length === 0) {
        alert("Tidak ada siswa baru yang perlu diimpor.");
        return;
      }

      let importedCount = 0;
      pendingImportSpmbList.forEach(s => {
        const exists = masterStudents.some(ms => ms.nama.toLowerCase() === s.nama.toLowerCase());
        if (!exists) {
          masterStudents.push({
            nis: s.nis || (2026000 + masterStudents.length + 1),
            nama: s.nama,
            kelas: s.kelas || (s.prodi === 'KUL' ? 'XB' : 'XA'),
            prodi: s.prodi || 'DKV',
            saldoAwal: 1000,
            plus: 0,
            minus: 0,
            status: "aktif",
            telp: s.telp || ""
          });
          importedCount++;
        }
      });

      saveMasterStudentsToLocalStorage();
      populateDropdowns();
      currentFilteredCategory = 'X';
      
      const tabs = ['ALL', 'X', 'XI', 'XII', 'ALUMNI'];
      tabs.forEach(c => {
        const btn = document.getElementById(`filter-btn-${c}`);
        if (btn) {
          if (c === 'X') {
            btn.className = "px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold transition";
          } else {
            btn.className = "px-3 py-1.5 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition";
          }
        }
      });

      renderDatabaseStudents();
      renderDashboardView();
      closeModal('modalImportSpmb');

      alert(`Berhasil mengimpor ${importedCount} siswa baru dari SPMB ke Database Kesiswaan!\n\nTampilan otomatis dialihkan ke filter Kelas X agar Anda dapat langsung meninjau data mereka.`);
    }

    function openEditStudentModal(nis) {
      if (nis) {
        const s = masterStudents.find(x => x.nis === nis);
        if (!s) return;
        document.getElementById('studentFormOriginalNis').value = s.nis;
        document.getElementById('studentFormNis').value = s.nis;
        document.getElementById('studentFormNama').value = s.nama;
        document.getElementById('studentFormKelas').value = s.kelas;
        document.getElementById('studentFormProdi').value = typeof normalizeProdi === 'function' ? normalizeProdi(s.prodi) : s.prodi;
        document.getElementById('studentFormTelp').value = s.telp || '';
        document.getElementById('studentFormSaldoAwal').value = s.saldoAwal || 1000;
        document.getElementById('studentFormStatus').value = s.status || 'aktif';
        const elTglK = document.getElementById('studentFormTglKeluar');
        const elAlsK = document.getElementById('studentFormAlasanKeluar');
        if (elTglK) elTglK.value = s.tglKeluar || '';
        if (elAlsK) elAlsK.value = s.alasanKeluar || '';
        document.getElementById('studentFormMinus').value = s.minus || 0;
        document.getElementById('studentFormPlus').value = s.plus || 0;
        document.getElementById('editStudentModalTitle').textContent = `Edit Siswa: ${s.nama}`;
        document.getElementById('btnHapusSiswaKesiswaan').classList.remove('hidden');
      } else {
        document.getElementById('editStudentForm').reset();
        document.getElementById('studentFormOriginalNis').value = '';
        document.getElementById('studentFormNis').value = 1098 + masterStudents.length;
        document.getElementById('studentFormSaldoAwal').value = 1000;
        document.getElementById('studentFormMinus').value = 0;
        document.getElementById('studentFormPlus').value = 0;
        document.getElementById('editStudentModalTitle').textContent = 'Tambah Siswa Baru ke Database Kesiswaan';
        document.getElementById('btnHapusSiswaKesiswaan').classList.add('hidden');
      }
      toggleStudentMutasiFields();
      openModal('modalEditStudent');
    }

    function saveStudentForm(e) {
      e.preventDefault();
      const origNis = document.getElementById('studentFormOriginalNis').value;
      const nis = parseInt(document.getElementById('studentFormNis').value);
      const nama = document.getElementById('studentFormNama').value.trim();
      const kelas = document.getElementById('studentFormKelas').value;
      const prodi = document.getElementById('studentFormProdi').value;
      const telp = document.getElementById('studentFormTelp').value.trim();
      const saldoAwal = parseInt(document.getElementById('studentFormSaldoAwal').value) || 1000;
      const status = document.getElementById('studentFormStatus').value;
      const tglKeluar = isStudentMutasiStatus(status) ? (document.getElementById('studentFormTglKeluar')?.value || new Date().toISOString().split('T')[0]) : '';
      const alasanKeluar = isStudentMutasiStatus(status) ? (document.getElementById('studentFormAlasanKeluar')?.value || '').trim() : '';

      if (origNis) {
        const s = masterStudents.find(x => x.nis.toString() === origNis.toString());
        if (s) {
          s.nis = nis;
          s.nama = nama;
          s.kelas = kelas;
          s.prodi = prodi;
          s.telp = telp;
          s.saldoAwal = saldoAwal;
          s.status = status;
          s.tglKeluar = tglKeluar;
          s.alasanKeluar = alasanKeluar;
          const fMinus = parseInt(document.getElementById('studentFormMinus')?.value) || 0;
          const fPlus = parseInt(document.getElementById('studentFormPlus')?.value) || 0;
          s.minus = fMinus > 0 ? -fMinus : fMinus;
          s.plus = fPlus < 0 ? Math.abs(fPlus) : fPlus;
          if (s.minus === 0 && typeof poinLogHistory !== 'undefined' && Array.isArray(poinLogHistory)) {
            poinLogHistory = poinLogHistory.filter(l => !(l.nis.toString() === s.nis.toString() && l.total < 0));
            try { saveStateToLocalStorage(); } catch(e) {}
          }
        }
      } else {
        masterStudents.push({
          nis, nama, kelas, prodi, telp, saldoAwal, plus: 0, minus: 0, status
        });
      }

      saveMasterStudentsToLocalStorage();
      closeModal('modalEditStudent');
      renderDatabaseStudents();
      renderDashboardView();
      populateDropdowns();
      alert('Data siswa berhasil disimpan!');
    }

    function deleteCurrentStudentFromForm() {
      const origNis = document.getElementById('studentFormOriginalNis').value;
      if (!origNis) return;
      const nis = parseInt(origNis);
      const s = masterStudents.find(x => x.nis === nis);
      if (!s) return;
      if (!confirm(`⚠️ HAPUS PERMANEN siswa "${s.nama}" (NIS: ${s.nis})?\n\nSaran: Jika siswa berhenti / pindah / dikeluarkan, JANGAN hapus permanen — cukup ubah Status Keaktifan ke "Pindah Sekolah / Mengundurkan Diri / Dikeluarkan (DO)" agar arsip SPP, SP & Dapodik tetap utuh.\n\nLanjutkan hapus permanen (khusus data salah input/ganda)?`)) return;
      masterStudents = masterStudents.filter(x => x.nis !== nis);
      saveMasterStudentsToLocalStorage();
      closeModal('modalEditStudent');
      renderDatabaseStudents();
      renderDashboardView();
      populateDropdowns();
      alert(`Siswa "${s.nama}" telah dihapus.`);
    }

    // ------------------------------------------
    // 9. RENDER VIEW 3: MERIT SYSTEM & KEDISIPLINAN
    // ------------------------------------------
    function switchKedisiplinanTab(tab) {
      ['log', 'pelanggaran', 'prestasi'].forEach(t => {
        const view = document.getElementById('sub-ked-' + t);
        const btn = document.getElementById('btn-ked-' + t);
        if (view) view.classList.add('hidden');
        if (btn) btn.className = "px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition";
      });

      const activeView = document.getElementById('sub-ked-' + tab);
      const activeBtn = document.getElementById('btn-ked-' + tab);
      if (activeView) activeView.classList.remove('hidden');
      if (activeBtn) activeBtn.className = "px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold transition";

      if (tab === 'log') renderPoinLogTable();
      else renderKatalogPoinTable();
      if (window.lucide) lucide.createIcons();
    }

    function renderPoinLogTable() {
      const tbody = document.getElementById('poinLogTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      poinLogHistory.forEach((l, idx) => {
        const isPlus = l.total > 0;
        const tr = document.createElement('tr');
        tr.className = isPlus ? "hover:bg-emerald-50/40 transition" : "hover:bg-rose-50/40 transition";
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono font-bold text-slate-500">${l.id}</td>
          <td class="py-2.5 px-3 font-medium text-slate-600">${l.tgl}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">${l.nama}</td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-500">${l.nis}</td>
          <td class="py-2.5 px-2 text-center font-semibold text-slate-700">${l.kelas}</td>
          <td class="py-2.5 px-2 text-center font-mono font-bold ${isPlus ? 'text-emerald-700' : 'text-rose-700'}">${l.kode}</td>
          <td class="py-2.5 px-4 font-medium text-slate-800">${l.ket}${l.fotoBukti ? ` <button type="button" onclick="openFotoBuktiModal(${idx})" class="ml-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-bold align-middle" title="Lihat Foto Bukti">📷 Foto Bukti</button>` : ''}</td>
          <td class="py-2.5 px-2 text-center font-mono">${l.qty || 1}x</td>
          <td class="py-2.5 px-3 text-right font-mono font-black ${isPlus ? 'text-emerald-700' : 'text-rose-700'}">${isPlus ? '+' + l.total : l.total}</td>
          <td class="py-2.5 px-3 text-slate-600 text-[11px]">${l.pelapor || 'Kesiswaan'}</td>
          <td class="py-2.5 px-2 text-center whitespace-nowrap">
            <button type="button" onclick="openEditPoinLogModal(${idx})" title="Edit Bentuk Pelanggaran / Prestasi" class="p-1 hover:bg-indigo-100 text-indigo-600 rounded mr-0.5">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" onclick="deletePoinLog(${idx})" title="Batalkan Transaksi" class="p-1 hover:bg-rose-100 text-rose-600 rounded">
              <i data-lucide="trash" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    function openEditPoinLogModal(idx) {
      const l = poinLogHistory[idx];
      if (!l) return;
      document.getElementById('editLogIdx').value = idx;
      document.getElementById('editLogInfo').textContent = `${l.id} • ${l.nama} (NIS: ${l.nis} / ${l.kelas})`;
      document.getElementById('editLogTgl').value = l.tgl || '';
      document.getElementById('editLogQty').value = l.qty || 1;
      document.getElementById('editLogPelapor').value = l.pelapor || 'Kesiswaan';

      const sel = document.getElementById('editLogKode');
      if (sel) {
        const pelList = (katalogPoinMerit || []).filter(k => k.tipe === 'Pelanggaran');
        const presList = (katalogPoinMerit || []).filter(k => k.tipe === 'Prestasi');
        sel.innerHTML =
          `<optgroup label="Pelanggaran (- Poin)">` +
          pelList.map(k => `<option value="${k.kode}">[${k.kode}] ${k.nama} (${k.poin})</option>`).join('') +
          `</optgroup>` +
          `<optgroup label="Prestasi & Pemulihan (+ Poin)">` +
          presList.map(k => `<option value="${k.kode}">[${k.kode}] ${k.nama} (+${k.poin})</option>`).join('') +
          `</optgroup>`;
        sel.value = l.kode;
      }
      openModal('modalEditPoinLog');
      if (window.lucide) lucide.createIcons();
    }

    function saveEditedPoinLog(e) {
      e.preventDefault();
      const idx = parseInt(document.getElementById('editLogIdx').value, 10);
      const l = poinLogHistory[idx];
      if (!l) return;
      const newKode = document.getElementById('editLogKode').value;
      const rule = (katalogPoinMerit || []).find(k => k.kode === newKode);
      if (!rule) return;
      const qty = Math.max(1, parseInt(document.getElementById('editLogQty').value, 10) || 1);

      l.kode = rule.kode;
      l.ket = rule.nama;
      l.nilai = Number(rule.poin) || 0;
      l.qty = qty;
      l.total = l.nilai * qty;
      l.tgl = document.getElementById('editLogTgl').value.trim() || l.tgl;
      l.pelapor = document.getElementById('editLogPelapor').value.trim() || 'Kesiswaan';

      closeModal('modalEditPoinLog');
      recalculateAllStudentsFromKatalog();
      alert(`Log ${l.id} berhasil diperbarui ke [${rule.kode}] ${rule.nama} dan saldo poin siswa disesuaikan.`);
    }

    window.openEditPoinLogModal = openEditPoinLogModal;
    window.saveEditedPoinLog = saveEditedPoinLog;

    function deletePoinLog(idx) {
      const l = poinLogHistory[idx];
      if (!l) return;
      if (!confirm(`Hapus catatan transaksi ${l.id} atas nama "${l.nama}" (${l.ket})?`)) return;
      
      // Update saldo siswa
      const s = masterStudents.find(x => x.nis.toString() === l.nis.toString());
      if (s) {
        if (l.total > 0) s.plus -= l.total;
        else s.minus -= l.total;
      }

      poinLogHistory.splice(idx, 1);
      try { saveStateToLocalStorage(); } catch (e) {}
      saveMasterStudentsToLocalStorage();
      renderPoinLogTable();
      renderDashboardView();
      renderDatabaseStudents();
      alert('Transaksi berhasil dihapus dan saldo poin siswa disesuaikan.');
    }

    function renderKatalogPoinTable() {
      const tbodyPel = document.getElementById('katalogPelanggaranTableBody');
      const tbodyPres = document.getElementById('katalogPrestasiTableBody');
      if (tbodyPel) tbodyPel.innerHTML = '';
      if (tbodyPres) tbodyPres.innerHTML = '';

      const getKatBadge = (kategori, tipe) => {
        const kat = (kategori || 'Umum').trim();
        if (tipe === 'Pelanggaran') {
          if (kat === 'Ringan') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Ringan</span>`;
          if (kat === 'Sedang') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200">Sedang</span>`;
          if (kat === 'Berat') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Berat</span>`;
          if (kat === 'Sangat Berat') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300 font-black">Sangat Berat</span>`;
          return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${kat}</span>`;
        } else {
          if (kat === 'Keagamaan') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Keagamaan</span>`;
          if (kat === 'Akademik') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">Akademik</span>`;
          if (kat === 'Karakter') return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">Karakter</span>`;
          return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">${kat}</span>`;
        }
      };

      katalogPoinMerit.forEach(k => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        if (k.tipe === 'Pelanggaran' && tbodyPel) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-rose-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center">${getKatBadge(k.kategori, 'Pelanggaran')}</td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-rose-700">${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button type="button" onclick="openEditKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-indigo-600 transition" title="Edit Aturan, Kategori & Poin"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
                <button type="button" onclick="deleteKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-rose-600 transition" title="Hapus Aturan"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
              </div>
            </td>
          `;
          tbodyPel.appendChild(tr);
        } else if (k.tipe === 'Prestasi' && tbodyPres) {
          tr.innerHTML = `
            <td class="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">${k.kode}</td>
            <td class="py-2.5 px-4 font-bold text-slate-900">${k.nama}</td>
            <td class="py-2.5 px-3 text-center">${getKatBadge(k.kategori, 'Prestasi')}</td>
            <td class="py-2.5 px-3 text-right font-mono font-black text-emerald-700">+${k.poin}</td>
            <td class="py-2.5 px-3 text-center">
              <div class="flex items-center justify-center gap-1">
                <button type="button" onclick="openEditKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-indigo-600 transition" title="Edit Aturan, Kategori & Poin"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
                <button type="button" onclick="deleteKatalogRule('${k.kode}')" class="p-1 text-slate-400 hover:text-rose-600 transition" title="Hapus Aturan"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
              </div>
            </td>
          `;
          tbodyPres.appendChild(tr);
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    function openModalCatatPoin() {
      document.getElementById('catatPoinForm').reset();
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('catatPoinTanggal').value = today;
      document.getElementById('catatPoinQty').value = 1;
      clearCatatPoinFoto();
      populateDropdowns();
      handleKatalogSelectChange();
      openModal('modalCatatPoin');
    }

    function handleKatalogSelectChange() {
      const kode = document.getElementById('catatPoinKatalogSelect').value;
      const k = katalogPoinMerit.find(x => x.kode === kode);
      if (k) {
        document.getElementById('catatPoinNilai').value = k.poin;
        calculateCatatTotal();
      }
    }

    function calculateCatatTotal() {
      const val = parseInt(document.getElementById('catatPoinNilai').value) || 0;
      const qty = parseInt(document.getElementById('catatPoinQty').value) || 1;
      document.getElementById('catatPoinTotal').value = val * qty;
    }

    let pendingCatatPoinFotoDataUrl = '';

    function clearCatatPoinFoto() {
      pendingCatatPoinFotoDataUrl = '';
      const inp = document.getElementById('catatPoinFotoInput');
      if (inp) inp.value = '';
      document.getElementById('catatPoinFotoPreviewWrap')?.classList.add('hidden');
      const info = document.getElementById('catatPoinFotoSizeInfo');
      if (info) info.textContent = 'Auto-kompres ringan (<60 KB)';
    }

    function handleCatatPoinFotoChange(input) {
      const file = input && input.files && input.files[0];
      if (!file) { clearCatatPoinFoto(); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 640;
          const scale = img.width > maxW ? (maxW / img.width) : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          pendingCatatPoinFotoDataUrl = canvas.toDataURL('image/jpeg', 0.65);
          const kb = Math.round((pendingCatatPoinFotoDataUrl.length * 3) / 4 / 1024);
          const prevImg = document.getElementById('catatPoinFotoPreviewImg');
          if (prevImg) prevImg.src = pendingCatatPoinFotoDataUrl;
          document.getElementById('catatPoinFotoPreviewWrap')?.classList.remove('hidden');
          const info = document.getElementById('catatPoinFotoSizeInfo');
          if (info) info.textContent = `Terkompresi: ~${kb} KB (siap simpan)`;
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    function openFotoBuktiModal(idx) {
      const l = poinLogHistory[idx];
      if (!l || !l.fotoBukti) return;
      let ov = document.getElementById('kesiswaanFotoLightbox');
      if (!ov) {
        ov = document.createElement('div');
        ov.id = 'kesiswaanFotoLightbox';
        ov.className = 'fixed inset-0 z-[999] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4';
        ov.onclick = (ev) => { if (ev.target === ov) ov.classList.add('hidden'); };
        ov.innerHTML = `
          <div class="bg-white rounded-3xl max-w-lg w-full p-4 space-y-3 shadow-2xl">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2">
              <div id="kesFotoLbTitle" class="text-xs font-black text-slate-900">Foto Bukti Kejadian</div>
              <button type="button" onclick="document.getElementById('kesiswaanFotoLightbox').classList.add('hidden')" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 font-bold text-xs">Tutup &times;</button>
            </div>
            <img id="kesFotoLbImg" src="" alt="Foto Bukti" class="w-full max-h-[65vh] object-contain rounded-2xl bg-slate-100">
            <div id="kesFotoLbMeta" class="text-[11px] text-slate-600"></div>
          </div>
        `;
        document.body.appendChild(ov);
      }
      document.getElementById('kesFotoLbTitle').textContent = `Foto Bukti — ${l.nama} (${l.kelas})`;
      document.getElementById('kesFotoLbImg').src = l.fotoBukti;
      document.getElementById('kesFotoLbMeta').textContent = `${l.tgl} • ${l.kode}: ${l.ket} • Pelapor: ${l.pelapor || 'Kesiswaan'}`;
      ov.classList.remove('hidden');
    }

    function saveCatatPoin(e) {
      e.preventDefault();
      const nis = parseInt(document.getElementById('catatPoinSiswaSelect').value);
      const tgl = document.getElementById('catatPoinTanggal').value;
      const pelapor = document.getElementById('catatPoinPelapor').value.trim() || 'Kesiswaan';
      const kode = document.getElementById('catatPoinKatalogSelect').value;
      const qty = parseInt(document.getElementById('catatPoinQty').value) || 1;
      const total = parseInt(document.getElementById('catatPoinTotal').value);
      const ketTambahan = document.getElementById('catatPoinKeterangan').value.trim();

      const s = masterStudents.find(x => x.nis === nis);
      const k = katalogPoinMerit.find(x => x.kode === kode);
      if (!s || !k) return;

      const newId = "TRX-00" + (poinLogHistory.length + 1);
      const desc = k.nama + (ketTambahan ? ` (${ketTambahan})` : '');

      poinLogHistory.unshift({
        id: newId,
        tgl,
        nama: s.nama,
        nis: s.nis,
        kelas: s.kelas,
        kode: k.kode,
        ket: desc,
        nilai: k.poin,
        qty,
        total,
        pelapor,
        fotoBukti: pendingCatatPoinFotoDataUrl || ''
      });
      clearCatatPoinFoto();

      // Update student totals
      if (total > 0) s.plus += total;
      else s.minus += total;

      try { saveStateToLocalStorage(); } catch(e) {}
      saveMasterStudentsToLocalStorage();
      closeModal('modalCatatPoin');
      renderPoinLogTable();
      renderDashboardView();
      renderDatabaseStudents();
      alert(`Berhasil mencatat kejadian untuk "${s.nama}" (${k.kode}: ${total > 0 ? '+' : ''}${total} Poin)!`);
    }

    // (Katalog Merit functions handled by scripts_extra.js)

    // ------------------------------------------
    // 10. RENDER VIEW 4: EKSTRAKURIKULER
    // ------------------------------------------
    function switchEkskulSubTab(tab) {
      ['jadwal', 'anggota'].forEach(t => {
        const view = document.getElementById('sub-view-ekskul-' + t);
        const btn = document.getElementById('btn-sub-ekskul-' + t);
        if (view) view.classList.add('hidden');
        if (btn) btn.className = "px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition";
      });

      const activeView = document.getElementById('sub-view-ekskul-' + tab);
      const activeBtn = document.getElementById('btn-sub-ekskul-' + tab);
      if (activeView) activeView.classList.remove('hidden');
      if (activeBtn) activeBtn.className = "px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold transition";
      if (window.lucide) lucide.createIcons();
    }

    const EKSKUL_ABSENSI_KEY = 'kesiswaan_ekskul_absensi_v1';
    let currentAbsensiRecordsDraft = {};

    function getStudentTingkat(kelasStr) {
      const k = String(kelasStr || '').toUpperCase().trim();
      if (/^XII\b|^XII[A-Z0-9]|^12\b/.test(k)) return 'XII';
      if (/^XI\b|^XI[A-Z0-9]|^11\b/.test(k)) return 'XI';
      if (/^X\b|^X[A-Z0-9]|^10\b/.test(k)) return 'X';
      return '';
    }

    function getEkskulWajibTingkat(e) {
      if (e && Array.isArray(e.wajibTingkat) && e.wajibTingkat.length > 0) return e.wajibTingkat;
      return ['X', 'XI'];
    }

    function getEkskulMembers(e) {
      if (!e) return [];
      const activeStudents = (masterStudents || []).filter(s => s && String(s.status || 'aktif').toLowerCase() === 'aktif');
      const isWajib = String(e.sifat || '').toUpperCase() === 'WAJIB';
      if (isWajib) {
        const tingkatList = getEkskulWajibTingkat(e);
        return activeStudents.filter(s => tingkatList.includes(getStudentTingkat(s.kelas)));
      }
      const targetName = String(e.nama || '').trim().toLowerCase();
      const matchedNis = new Set();
      (ekskulPilihanSiswa || []).forEach(p => {
        const pEk = String(p.ekskul || '').trim().toLowerCase();
        if (pEk && (pEk === targetName || pEk.includes(targetName) || targetName.includes(pEk))) {
          if (p.nis) matchedNis.add(String(p.nis).trim());
        }
      });
      return activeStudents.filter(s => matchedNis.has(String(s.nis).trim()));
    }

    function getEkskulAbsensiMap() {
      try {
        const raw = localStorage.getItem(EKSKUL_ABSENSI_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
      } catch (e) { return {}; }
    }

    function saveEkskulAbsensiMap(map) {
      try {
        localStorage.setItem(EKSKUL_ABSENSI_KEY, JSON.stringify(map || {}));
        if (window.SkemsaCloud && typeof window.SkemsaCloud.pushSingleKey === 'function' && window.SkemsaCloud.isConfigured()) {
          window.SkemsaCloud.pushSingleKey(EKSKUL_ABSENSI_KEY).catch(() => {});
        }
      } catch (e) {}
    }

    function renderEkskulTable() {
      const tbody = document.getElementById('ekskulMasterTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      const countBadge = document.getElementById('ekskulCountBadge');
      if (countBadge) countBadge.textContent = masterEkskulList.length;

      const absMap = getEkskulAbsensiMap();

      masterEkskulList.forEach((e, idx) => {
        const isWajib = String(e.sifat || '').toUpperCase() === 'WAJIB';
        const members = getEkskulMembers(e);
        if (isWajib) {
          e.wajibTingkat = getEkskulWajibTingkat(e);
          e.anggota = members.length;
        } else if (members.length > 0) {
          e.anggota = members.length;
        }
        const sifatLabel = isWajib ? `WAJIB (${getEkskulWajibTingkat(e).join(', ')})` : 'Pilihan';
        const sessions = Array.isArray(absMap[e.nama]) ? absMap[e.nama] : [];
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-3 px-3 text-center font-bold text-slate-500">${e.no || idx + 1}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${e.nama}</td>
          <td class="py-3 px-3 font-semibold text-slate-700">${e.hari}</td>
          <td class="py-3 px-3 text-center">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isWajib ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' : 'bg-amber-100 text-amber-800 border border-amber-200'}">${sifatLabel}</span>
          </td>
          <td class="py-3 px-3 text-center font-mono font-bold text-slate-800">${e.anggota} Siswa</td>
          <td class="py-3 px-4 text-slate-600">${e.pembina || '-'}</td>
          <td class="py-3 px-3 text-center">
            <button type="button" onclick="openModalAbsensiEkskul(${idx})" class="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 transition" title="Catat & Lihat Absensi Pertemuan Ekstrakurikuler">
              <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i> Absensi${sessions.length > 0 ? ` (${sessions.length})` : ''}
            </button>
          </td>
          <td class="py-3 px-3 text-center">
            <div class="flex items-center justify-center gap-1">
              <button type="button" onclick="openEditEkskul(${idx})" class="p-1 hover:bg-blue-50 text-blue-600 rounded-lg transition" title="Edit Ekskul (Nama, Hari, Sifat, Kelas Wajib, Pembina)"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="deleteEkskul(${idx})" class="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition" title="Hapus Ekskul"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    function getCheckedTingkatValues(checkboxName) {
      const els = document.querySelectorAll(`input[name="${checkboxName}"]:checked`);
      return Array.from(els).map(el => el.value);
    }

    function onEditEkskulHariSelectChange() {
      const sel = document.getElementById('editEkskulHariSelect');
      const input = document.getElementById('editEkskulHari');
      if (sel && input && sel.value && sel.value !== 'custom') {
        input.value = sel.value;
      }
    }

    function onEditEkskulSifatChange() {
      const sifat = document.getElementById('editEkskulSifat').value;
      const anggotaInput = document.getElementById('editEkskulAnggota');
      const hint = document.getElementById('editEkskulAnggotaHint');
      const tingkatWrap = document.getElementById('editEkskulTingkatWrap');
      if (sifat === 'WAJIB') {
        if (tingkatWrap) tingkatWrap.classList.remove('hidden');
        const checked = getCheckedTingkatValues('editEkskulTingkat');
        const count = (masterStudents || []).filter(s => s && String(s.status || 'aktif').toLowerCase() === 'aktif' && checked.includes(getStudentTingkat(s.kelas))).length;
        if (anggotaInput) {
          anggotaInput.value = count;
          anggotaInput.readOnly = true;
          anggotaInput.classList.add('bg-slate-100', 'text-slate-500');
        }
        if (hint) hint.textContent = checked.length > 0 ? `*Otomatis diisi siswa aktif Kelas ${checked.join(', ')} (${count} siswa)` : `*Centang minimal 1 tingkat kelas wajib`;
      } else {
        if (tingkatWrap) tingkatWrap.classList.add('hidden');
        if (anggotaInput) {
          anggotaInput.readOnly = false;
          anggotaInput.classList.remove('bg-slate-100', 'text-slate-500');
          if (!anggotaInput.value) anggotaInput.value = 10;
        }
        if (hint) hint.textContent = `*Otomatis mengikuti siswa terdaftar di Ekskul Pilihan`;
      }
    }

    function openEditEkskul(idx) {
      const e = masterEkskulList[idx];
      if (!e) return;
      document.getElementById('editEkskulIdx').value = idx;
      document.getElementById('editEkskulNama').value = e.nama || '';
      document.getElementById('editEkskulHari').value = e.hari || '';

      const selHari = document.getElementById('editEkskulHariSelect');
      if (selHari) {
        const hasMatch = Array.from(selHari.options).some(o => o.value === e.hari);
        selHari.value = hasMatch ? e.hari : 'custom';
      }

      const sifat = (e.sifat && e.sifat.toUpperCase() === 'WAJIB') ? 'WAJIB' : 'Pilihan';
      document.getElementById('editEkskulSifat').value = sifat;

      const wajibTingkat = getEkskulWajibTingkat(e);
      document.querySelectorAll('input[name="editEkskulTingkat"]').forEach(cb => {
        cb.checked = wajibTingkat.includes(cb.value);
      });

      document.getElementById('editEkskulAnggota').value = e.anggota || 0;
      document.getElementById('editEkskulPembina').value = e.pembina || '';

      onEditEkskulSifatChange();
      openModal('modalEditEkskul');
    }

    function saveEditEkskul(ev) {
      ev.preventDefault();
      const idx = parseInt(document.getElementById('editEkskulIdx').value);
      if (isNaN(idx) || idx < 0 || idx >= masterEkskulList.length) return;

      const oldNama = masterEkskulList[idx].nama;
      const nama = document.getElementById('editEkskulNama').value.trim();
      const hari = document.getElementById('editEkskulHari').value.trim();
      const sifat = document.getElementById('editEkskulSifat').value;
      const pembina = document.getElementById('editEkskulPembina').value.trim() || '-';
      const wajibTingkat = sifat === 'WAJIB' ? getCheckedTingkatValues('editEkskulTingkat') : [];

      if (!nama) { alert('Nama ekstrakurikuler wajib diisi.'); return; }
      if (!hari) { alert('Hari pelaksanaan wajib diisi.'); return; }
      if (sifat === 'WAJIB' && wajibTingkat.length === 0) {
        alert('Pilih minimal 1 tingkat kelas (misal Kelas X & XI) untuk ekstrakurikuler WAJIB.');
        return;
      }

      masterEkskulList[idx].nama = nama;
      masterEkskulList[idx].hari = hari;
      masterEkskulList[idx].sifat = sifat;
      masterEkskulList[idx].wajibTingkat = wajibTingkat;
      masterEkskulList[idx].anggota = sifat === 'WAJIB'
        ? getEkskulMembers(masterEkskulList[idx]).length
        : (parseInt(document.getElementById('editEkskulAnggota').value) || 0);
      masterEkskulList[idx].pembina = pembina;

      // Sinkronkan nama dan hari ke daftar siswa ekskul pilihan jika nama cocok
      if (typeof ekskulPilihanSiswa !== 'undefined' && Array.isArray(ekskulPilihanSiswa)) {
        ekskulPilihanSiswa.forEach(p => {
          if (p.ekskul && (p.ekskul.toLowerCase() === oldNama.toLowerCase() || p.ekskul.toLowerCase().includes(oldNama.toLowerCase()) || oldNama.toLowerCase().includes(p.ekskul.toLowerCase()))) {
            p.ekskul = nama;
            p.hari = hari;
          }
        });
      }

      // Pindahkan riwayat absensi jika nama berubah
      if (oldNama && oldNama !== nama) {
        const absMap = getEkskulAbsensiMap();
        if (absMap[oldNama] && !absMap[nama]) {
          absMap[nama] = absMap[oldNama];
          delete absMap[oldNama];
          saveEkskulAbsensiMap(absMap);
        }
      }

      saveStateToLocalStorage();
      saveEkskulToLocalStorage();
      closeModal('modalEditEkskul');
      renderEkskulTable();
      renderEkskulPilihanTable();
      renderDashboardView();
      alert(`Ekstrakurikuler "${nama}" berhasil diperbarui!\nSifat: ${sifat === 'WAJIB' ? 'WAJIB (Kelas ' + wajibTingkat.join(', ') + ')' : 'Pilihan'}\nOtomatis tersinkron ke E-Rapor SMK.`);
    }

    function onAddEkskulHariSelectChange() {
      const sel = document.getElementById('ekskulFormHariSelect');
      const input = document.getElementById('ekskulFormHari');
      if (sel && input && sel.value && sel.value !== 'custom') {
        input.value = sel.value;
      }
    }

    function onAddEkskulSifatChange() {
      const sifat = document.getElementById('ekskulFormSifat').value;
      const anggotaInput = document.getElementById('ekskulFormAnggota');
      const hint = document.getElementById('ekskulFormAnggotaHint');
      const tingkatWrap = document.getElementById('addEkskulTingkatWrap');
      if (sifat === 'WAJIB') {
        if (tingkatWrap) tingkatWrap.classList.remove('hidden');
        const checked = getCheckedTingkatValues('addEkskulTingkat');
        const count = (masterStudents || []).filter(s => s && String(s.status || 'aktif').toLowerCase() === 'aktif' && checked.includes(getStudentTingkat(s.kelas))).length;
        if (anggotaInput) {
          anggotaInput.value = count;
          anggotaInput.readOnly = true;
          anggotaInput.classList.add('bg-slate-100', 'text-slate-500');
        }
        if (hint) hint.textContent = checked.length > 0 ? `*Otomatis diisi siswa aktif Kelas ${checked.join(', ')} (${count} siswa)` : `*Centang minimal 1 tingkat kelas wajib`;
      } else {
        if (tingkatWrap) tingkatWrap.classList.add('hidden');
        if (anggotaInput) {
          anggotaInput.readOnly = false;
          anggotaInput.classList.remove('bg-slate-100', 'text-slate-500');
          if (!anggotaInput.value) anggotaInput.value = 10;
        }
        if (hint) hint.textContent = `*Estimasi jumlah siswa yang berminat`;
      }
    }

    function openModalAddEkskul() {
      document.getElementById('ekskulForm').reset();
      const selHari = document.getElementById('ekskulFormHariSelect');
      if (selHari) selHari.value = '';
      document.querySelectorAll('input[name="addEkskulTingkat"]').forEach(cb => {
        cb.checked = (cb.value === 'X' || cb.value === 'XI');
      });
      onAddEkskulSifatChange();
      openModal('modalAddEkskul');
    }

    function saveEkskulForm(e) {
      e.preventDefault();
      const nama = document.getElementById('ekskulFormNama').value.trim();
      const hari = document.getElementById('ekskulFormHari').value.trim();
      const sifat = document.getElementById('ekskulFormSifat').value;
      const wajibTingkat = sifat === 'WAJIB' ? getCheckedTingkatValues('addEkskulTingkat') : [];
      const pembina = document.getElementById('ekskulFormPembina').value.trim() || "-";

      if (!nama) { alert('Nama ekstrakurikuler wajib diisi.'); return; }
      if (!hari) { alert('Hari pelaksanaan wajib diisi.'); return; }
      if (sifat === 'WAJIB' && wajibTingkat.length === 0) {
        alert('Pilih minimal 1 tingkat kelas (misal Kelas X & XI) untuk ekstrakurikuler WAJIB.');
        return;
      }

      const newObj = {
        no: masterEkskulList.length + 1,
        nama, hari, sifat, wajibTingkat, anggota: 0, pembina
      };
      newObj.anggota = sifat === 'WAJIB'
        ? getEkskulMembers(newObj).length
        : (parseInt(document.getElementById('ekskulFormAnggota').value) || 0);

      masterEkskulList.push(newObj);
      saveStateToLocalStorage();
      saveEkskulToLocalStorage();
      closeModal('modalAddEkskul');
      renderEkskulTable();
      renderDashboardView();
      alert(`Ekstrakurikuler "${nama}" (${sifat === 'WAJIB' ? 'WAJIB Kelas ' + wajibTingkat.join(', ') : 'Pilihan'}) berhasil didaftarkan!`);
    }

    // ---- ABSENSI KEGIATAN EKSTRAKURIKULER ----
    function openModalAbsensiEkskul(idx) {
      const e = masterEkskulList[idx];
      if (!e) return;
      document.getElementById('absensiEkskulIdx').value = idx;
      document.getElementById('absensiEkskulTitle').textContent = e.nama;
      const isWajib = String(e.sifat || '').toUpperCase() === 'WAJIB';
      const members = getEkskulMembers(e);
      document.getElementById('absensiEkskulSub').textContent =
        `${isWajib ? 'WAJIB Kelas ' + getEkskulWajibTingkat(e).join(', ') : 'Ekskul Pilihan'} • ${members.length} Siswa Tercatat • Pembina: ${e.pembina || '-'}`;

      const todayIso = new Date().toISOString().slice(0, 10);
      document.getElementById('absensiEkskulTanggal').value = todayIso;
      populateAbsensiEkskulHistorySelect(e.nama);
      loadAbsensiEkskulByDate();
      openModal('modalAbsensiEkskul');
      if (window.lucide) lucide.createIcons();
    }

    function populateAbsensiEkskulHistorySelect(ekskulNama) {
      const sel = document.getElementById('absensiEkskulHistorySelect');
      if (!sel) return;
      const absMap = getEkskulAbsensiMap();
      const sessions = Array.isArray(absMap[ekskulNama]) ? absMap[ekskulNama] : [];
      sel.innerHTML = `<option value="">Riwayat Pertemuan (${sessions.length})...</option>` +
        sessions.slice().sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))).map(sess =>
          `<option value="${sess.tanggal}">${sess.tanggal} — ${(sess.materi || 'Pertemuan').slice(0, 32)}</option>`
        ).join('');
    }

    function onSelectAbsensiEkskulHistory() {
      const sel = document.getElementById('absensiEkskulHistorySelect');
      if (sel && sel.value) {
        document.getElementById('absensiEkskulTanggal').value = sel.value;
        loadAbsensiEkskulByDate();
      }
    }

    function loadAbsensiEkskulByDate() {
      const idx = parseInt(document.getElementById('absensiEkskulIdx').value);
      const e = masterEkskulList[idx];
      if (!e) return;
      const tgl = document.getElementById('absensiEkskulTanggal').value || new Date().toISOString().slice(0, 10);
      const absMap = getEkskulAbsensiMap();
      const sessions = Array.isArray(absMap[e.nama]) ? absMap[e.nama] : [];
      const existing = sessions.find(s => s.tanggal === tgl);

      document.getElementById('absensiEkskulMateri').value = existing ? (existing.materi || '') : '';
      currentAbsensiRecordsDraft = existing && existing.records ? Object.assign({}, existing.records) : {};
      renderAbsensiEkskulRows(e, sessions);
    }

    function renderAbsensiEkskulRows(e, sessions) {
      const tbody = document.getElementById('absensiEkskulTableBody');
      if (!tbody) return;
      const members = getEkskulMembers(e);
      if (members.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400">Belum ada siswa tercatat pada ekstrakurikuler ini. Tambahkan siswa di tab "Daftar Siswa Ekskul Pilihan" terlebih dahulu.</td></tr>`;
        updateAbsensiEkskulSummary(members);
        return;
      }

      tbody.innerHTML = members.map((s, i) => {
        const nisKey = String(s.nis);
        const cur = currentAbsensiRecordsDraft[nisKey] || 'H';
        if (!currentAbsensiRecordsDraft[nisKey]) currentAbsensiRecordsDraft[nisKey] = cur;
        const totalSess = (sessions || []).length;
        const hadirCount = (sessions || []).filter(sess => sess.records && sess.records[nisKey] === 'H').length;
        const btn = (code, label, activeCls) =>
          `<button type="button" onclick="setAbsensiEkskulStatus('${nisKey}','${code}')" class="px-2 py-1 rounded-lg text-[10.5px] font-extrabold border transition ${cur === code ? activeCls : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}">${label}</button>`;
        return `
          <tr class="hover:bg-slate-50/70">
            <td class="py-2 px-3 text-center text-slate-500 font-mono">${i + 1}</td>
            <td class="py-2 px-3"><div class="font-bold text-slate-900">${s.nama}</div><div class="text-[10px] font-mono text-slate-400">NIS: ${s.nis}</div></td>
            <td class="py-2 px-2 text-center font-semibold text-slate-700">${s.kelas}</td>
            <td class="py-2 px-2 text-center font-mono text-[11px] font-bold text-emerald-700">${hadirCount}/${totalSess}</td>
            <td class="py-2 px-3">
              <div class="flex items-center justify-center gap-1">
                ${btn('H', 'H', 'bg-emerald-600 text-white border-emerald-600')}
                ${btn('I', 'I', 'bg-sky-600 text-white border-sky-600')}
                ${btn('S', 'S', 'bg-amber-500 text-white border-amber-500')}
                ${btn('A', 'A', 'bg-rose-600 text-white border-rose-600')}
              </div>
            </td>
          </tr>
        `;
      }).join('');
      updateAbsensiEkskulSummary(members);
    }

    function setAbsensiEkskulStatus(nisKey, code) {
      currentAbsensiRecordsDraft[String(nisKey)] = code;
      const idx = parseInt(document.getElementById('absensiEkskulIdx').value);
      const e = masterEkskulList[idx];
      if (!e) return;
      const absMap = getEkskulAbsensiMap();
      renderAbsensiEkskulRows(e, Array.isArray(absMap[e.nama]) ? absMap[e.nama] : []);
    }

    function markAllAbsensiEkskulHadir() {
      const idx = parseInt(document.getElementById('absensiEkskulIdx').value);
      const e = masterEkskulList[idx];
      if (!e) return;
      getEkskulMembers(e).forEach(s => { currentAbsensiRecordsDraft[String(s.nis)] = 'H'; });
      const absMap = getEkskulAbsensiMap();
      renderAbsensiEkskulRows(e, Array.isArray(absMap[e.nama]) ? absMap[e.nama] : []);
    }

    function updateAbsensiEkskulSummary(members) {
      let h = 0, iz = 0, sa = 0, a = 0;
      (members || []).forEach(s => {
        const st = currentAbsensiRecordsDraft[String(s.nis)] || 'H';
        if (st === 'H') h++; else if (st === 'I') iz++; else if (st === 'S') sa++; else if (st === 'A') a++;
      });
      const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setT('absSumH', h); setT('absSumI', iz); setT('absSumS', sa); setT('absSumA', a);
    }

    function saveAbsensiEkskulSession() {
      const idx = parseInt(document.getElementById('absensiEkskulIdx').value);
      const e = masterEkskulList[idx];
      if (!e) return;
      const tgl = document.getElementById('absensiEkskulTanggal').value;
      if (!tgl) { alert('Pilih tanggal pertemuan terlebih dahulu.'); return; }
      const materi = document.getElementById('absensiEkskulMateri').value.trim() || 'Latihan Rutin';

      const absMap = getEkskulAbsensiMap();
      if (!Array.isArray(absMap[e.nama])) absMap[e.nama] = [];
      const existingIdx = absMap[e.nama].findIndex(s => s.tanggal === tgl);
      const payload = {
        id: 'ABS-EKS-' + tgl + '-' + Date.now(),
        tanggal: tgl,
        materi,
        pembina: e.pembina || '-',
        records: Object.assign({}, currentAbsensiRecordsDraft),
        updatedAt: new Date().toISOString()
      };
      if (existingIdx >= 0) absMap[e.nama][existingIdx] = payload;
      else absMap[e.nama].unshift(payload);

      saveEkskulAbsensiMap(absMap);
      populateAbsensiEkskulHistorySelect(e.nama);
      renderAbsensiEkskulRows(e, absMap[e.nama]);
      renderEkskulTable();
      alert(`Absensi "${e.nama}" tanggal ${tgl} berhasil disimpan & disinkronkan ke Cloud & E-Rapor SMK!`);
    }
    function deleteEkskul(idx) {
      const e = masterEkskulList[idx];
      if (!e) return;
      if (!confirm(`Hapus ekstrakurikuler "${e.nama}" (${e.sifat})?`)) return;
      masterEkskulList.splice(idx, 1);
      masterEkskulList.forEach((item, i) => item.no = i + 1);
      saveStateToLocalStorage();
      renderEkskulTable();
      renderDashboardView();
    }

    function renderEkskulPilihanTable() {
      const tbody = document.getElementById('ekskulPilihanTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      if (!ekskulPilihanSiswa || ekskulPilihanSiswa.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-4 text-center text-slate-400">Belum ada siswa yang didaftarkan ke ekskul pilihan.</td></tr>';
        return;
      }

      ekskulPilihanSiswa.forEach((p, idx) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-3 px-3 text-center font-bold text-slate-500">${idx + 1}</td>
          <td class="py-3 px-3 text-center font-mono text-slate-600">${p.nis}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${p.nama}</td>
          <td class="py-3 px-3 text-center font-semibold text-slate-700">${p.kelas}</td>
          <td class="py-3 px-4 font-bold text-amber-800">${p.ekskul}</td>
          <td class="py-3 px-3 text-slate-600">${p.hari || '-'}</td>
          <td class="py-3 px-3 text-center">
            <button type="button" onclick="hapusSiswaEkskulPilihan(${idx})" class="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition" title="Hapus dari Pilihan"><i data-lucide="trash" class="w-3.5 h-3.5"></i></button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      if (window.lucide) lucide.createIcons();
    }

    function openModalAddEkskulSiswa() {
      const selSiswa = document.getElementById('selectEkskulSiswaNis');
      const selEkskul = document.getElementById('selectEkskulPilihanNama');
      const inputHari = document.getElementById('inputEkskulSiswaHari');

      if (selSiswa) {
        selSiswa.innerHTML = '<option value="">-- Pilih Siswa Aktif --</option>';
        const activeStudents = masterStudents.filter(s => s.status === 'aktif').sort((a,b) => a.nama.localeCompare(b.nama));
        activeStudents.forEach(s => {
          selSiswa.innerHTML += `<option value="${s.nis}">${s.nama} (${s.kelas} - NIS: ${s.nis})</option>`;
        });
      }

      if (selEkskul) {
        selEkskul.innerHTML = '<option value="">-- Pilih Ekstrakurikuler --</option>';
        masterEkskulList.forEach(e => {
          selEkskul.innerHTML += `<option value="${e.nama}" data-hari="${e.hari}">${e.nama} [${e.sifat}] - Hari ${e.hari}</option>`;
        });
      }

      if (inputHari) inputHari.value = '';
      openModal('modalAddEkskulSiswa');
    }

    function onSelectEkskulPilihanChange() {
      const sel = document.getElementById('selectEkskulPilihanNama');
      const inputHari = document.getElementById('inputEkskulSiswaHari');
      if (sel && inputHari) {
        const opt = sel.options[sel.selectedIndex];
        inputHari.value = opt ? (opt.getAttribute('data-hari') || '') : '';
      }
    }

    function saveEkskulSiswaForm(e) {
      e.preventDefault();
      const nis = document.getElementById('selectEkskulSiswaNis').value;
      const ekskul = document.getElementById('selectEkskulPilihanNama').value;
      const hari = document.getElementById('inputEkskulSiswaHari').value;

      const s = masterStudents.find(x => x.nis.toString() === nis.toString());
      if (!s) { alert('Siswa tidak ditemukan.'); return; }

      const exists = ekskulPilihanSiswa.some(p => p.nis.toString() === nis.toString() && p.ekskul.toLowerCase() === ekskul.toLowerCase());
      if (exists) {
        alert(`Siswa "${s.nama}" sudah terdaftar pada ekstrakurikuler "${ekskul}".`);
        return;
      }

      ekskulPilihanSiswa.push({
        no: ekskulPilihanSiswa.length + 1,
        nis: s.nis,
        nama: s.nama,
        kelas: s.kelas,
        ekskul: ekskul,
        hari: hari
      });

      const targetEkskul = masterEkskulList.find(x => x.nama.toLowerCase() === ekskul.toLowerCase());
      if (targetEkskul && targetEkskul.sifat !== 'WAJIB') {
        const count = ekskulPilihanSiswa.filter(p => p.ekskul.toLowerCase() === ekskul.toLowerCase()).length;
        targetEkskul.anggota = count;
      }

      saveStateToLocalStorage();
      closeModal('modalAddEkskulSiswa');
      renderEkskulPilihanTable();
      renderEkskulTable();
      alert(`Siswa "${s.nama}" berhasil didaftarkan ke ekskul "${ekskul}"!`);
    }

    function hapusSiswaEkskulPilihan(idx) {
      const p = ekskulPilihanSiswa[idx];
      if (!p) return;
      if (!confirm(`Hapus pendaftaran ${p.nama} dari ekstrakurikuler ${p.ekskul}?`)) return;
      const ekskulName = p.ekskul;
      ekskulPilihanSiswa.splice(idx, 1);

      const targetEkskul = masterEkskulList.find(x => x.nama.toLowerCase() === ekskulName.toLowerCase());
      if (targetEkskul && targetEkskul.sifat !== 'WAJIB') {
        const count = ekskulPilihanSiswa.filter(x => x.ekskul.toLowerCase() === ekskulName.toLowerCase()).length;
        targetEkskul.anggota = count;
      }

      saveStateToLocalStorage();
      renderEkskulPilihanTable();
      renderEkskulTable();
    }

    // ------------------------------------------
    // 11. RENDER VIEW 5: BKK & TRACER ALUMNI
    // ------------------------------------------
    function renderTracerAlumniTable() {
      const tbody = document.getElementById('tracerAlumniTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      tracerAlumniList.forEach(a => {
        let bmwBadge = "bg-blue-100 text-blue-800";
        if (a.status.includes('Bekerja')) bmwBadge = "bg-emerald-100 text-emerald-800";
        else if (a.status.includes('Kuliah')) bmwBadge = "bg-purple-100 text-purple-800";
        else if (a.status.includes('Wirausaha')) bmwBadge = "bg-amber-100 text-amber-800";

        const tr = document.createElement('tr');
        tr.className = "hover:bg-slate-50 transition";
        tr.innerHTML = `
          <td class="py-3 px-3 text-center font-mono font-bold text-slate-500">${a.id}</td>
          <td class="py-3 px-3 text-center font-bold text-slate-700">${a.tahun}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${a.nama}</td>
          <td class="py-3 px-3 text-center font-mono text-slate-600">${a.nis}</td>
          <td class="py-3 px-4 text-center">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${bmwBadge}">${a.status}</span>
          </td>
          <td class="py-3 px-4 text-slate-700">${a.instansi || '-'}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    function openModalAddTracer() {
      const nama = prompt("Nama Alumni:");
      if (!nama) return;
      const tahun = prompt("Tahun Lulus (Contoh: 2025 / 2026):", "2025");
      const status = prompt("Status BMW (Bekerja / Melanjutkan Kuliah / Wirausaha / Mencari Kerja):", "Bekerja");
      const instansi = prompt("Nama Instansi / Perusahaan / Kampus:", "PT Bali Indah");

      const newId = "ALM-00" + (tracerAlumniList.length + 1);
      tracerAlumniList.push({ id: newId, tahun: tahun || "2025", nama, nis: "-", status: status || "Bekerja", instansi: instansi || "-" });
      try { localStorage.setItem('kesiswaan_tracer_alumni', JSON.stringify(tracerAlumniList)); } catch(e){}
      renderTracerAlumniTable();
      alert("Data tracer alumni berhasil ditambahkan!");
    }

    // ------------------------------------------
    // 12. RENDER VIEW 6: RAPORT DISIPLIN & SP RESMI (PERSIS FORMAT EXCEL)
    // ------------------------------------------
    const KOP_STORAGE_KEY = 'kesiswaan_kop_custom_v1';
    const RAPORT_RECORDS_KEY = 'kesiswaan_raport_records_v1';
    const RAPORT_NOTES_KEY = 'kesiswaan_raport_notes_v1';
    const SKEMSA_ONLINE_BASE_URL = 'https://smkmuh-lang.github.io/skemsa-denpasar';
    let kopCustomSettings = null;

    function getKopCustom() {
      if (!kopCustomSettings) {
        try {
          kopCustomSettings = JSON.parse(localStorage.getItem(KOP_STORAGE_KEY) || '{}') || {};
        } catch (e) {
          kopCustomSettings = {};
        }
      }
      const todayStr = new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'});
      return {
        majelis: kopCustomSettings.majelis || 'MAJELIS PENDIDIKAN DASAR MENENGAH DAN PENDIDIKAN NONFORMAL',
        pdm: kopCustomSettings.pdm || 'PIMPINAN DAERAH MUHAMMADIYAH KOTA DENPASAR',
        namaSekolah: kopCustomSettings.namaSekolah || schoolSettings.namaSekolah || 'SMK MUHAMMADIYAH DENPASAR',
        visi: kopCustomSettings.visi || 'School Of Experts, Mandiri, Sukses dan Berakhlak Islami',
        baris2: kopCustomSettings.baris2 || `Terakreditasi ${schoolSettings.akreditasi || 'A'} "Unggul" \u2022 NPSN: ${schoolSettings.npsn || '69987343'}`,
        baris3: kopCustomSettings.baris3 || `${schoolSettings.alamat || 'Jl. Batanta No. 80, Kota Denpasar'} \u2022 Telp: ${schoolSettings.telp || '0851-1930-8504'}`,
        judulRaport: kopCustomSettings.judulRaport || 'RAPORT REKAM JEJAK KARAKTER & KEDISIPLINAN SISWA',
        subJudulRaport: kopCustomSettings.subJudulRaport || `Tahun Ajaran ${schoolSettings.tahunAjaran || '2026/2027'} \u2022 Semester ${schoolSettings.semester || 'Ganjil'}`,
        kotaTanggal: kopCustomSettings.kotaTanggal || `Denpasar, ${todayStr}`
      };
    }

    function saveKopField(field, el) {
      if (!el) return;
      getKopCustom();
      const val = el.innerText.trim();
      if (val) {
        kopCustomSettings[field] = val;
      } else {
        delete kopCustomSettings[field];
      }
      try {
        localStorage.setItem(KOP_STORAGE_KEY, JSON.stringify(kopCustomSettings));
      } catch (e) {}
    }

    function resetKopCustom() {
      kopCustomSettings = {};
      try {
        localStorage.removeItem(KOP_STORAGE_KEY);
      } catch (e) {}
      renderDocumentPreview();
    }

    function getRaportRecords() {
      try {
        const raw = localStorage.getItem(RAPORT_RECORDS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveRaportRecords(list) {
      try {
        localStorage.setItem(RAPORT_RECORDS_KEY, JSON.stringify(Array.isArray(list) ? list : []));
        if (window.SkemsaCloud && typeof window.SkemsaCloud.pushSingleKey === 'function' && window.SkemsaCloud.isConfigured()) {
          window.SkemsaCloud.pushSingleKey(RAPORT_RECORDS_KEY).catch(() => {});
        }
      } catch (e) {}
    }

    function buildRaportDocId(nis) {
      const taCode = String(schoolSettings.tahunAjaran || '2026/2027').replace(/[^0-9]/g, '').slice(0, 8) || '20262027';
      const semCode = String(schoolSettings.semester || 'Ganjil').toLowerCase().includes('genap') ? 'S2' : 'S1';
      return `DOC-RPT-${String(nis || '0').trim()}-${taCode}-${semCode}`;
    }

    function buildRaportVerifyUrl(nis, docId) {
      return `${SKEMSA_ONLINE_BASE_URL}/siswa-app/index.html?raport=${encodeURIComponent(String(nis || '').trim())}&doc=${encodeURIComponent(docId)}`;
    }

    function getRaportNoteForStudent(nis) {
      try {
        const map = JSON.parse(localStorage.getItem(RAPORT_NOTES_KEY) || '{}') || {};
        return map[String(nis)] || '';
      } catch (e) {
        return '';
      }
    }

    function saveRaportNoteForStudent(nis, el) {
      if (!el) return;
      try {
        const map = JSON.parse(localStorage.getItem(RAPORT_NOTES_KEY) || '{}') || {};
        const val = el.innerText.trim();
        if (val) map[String(nis)] = val;
        else delete map[String(nis)];
        localStorage.setItem(RAPORT_NOTES_KEY, JSON.stringify(map));
      } catch (e) {}
    }

    function computeStudentRaportStatus(s, saldo) {
      if (s.statusPreset === 'custom' && s.customStatusText) return s.customStatusText;
      if (s.statusPreset && s.statusPreset !== 'auto') return s.statusPreset;
      const sp1 = Number(schoolSettings.sp1Threshold) || 700;
      const sp2 = Number(schoolSettings.sp2Threshold) || 500;
      if (saldo > 1000) return 'BINTANG KELAS / SEKOLAH';
      if (saldo <= sp2) return 'PERINGATAN SP 2 / PEMBINAAN KHUSUS';
      if (saldo <= sp1) return 'PERINGATAN SP 1 / PEMANGGILAN ORTU';
      if (saldo <= 850) return 'DALAM PENGAWASAN BK';
      return 'AMAN / BAIK';
    }

    function recordRaportToParentPortal(showToast) {
      const sel = document.getElementById('selectStudentDoc');
      const nis = sel?.value || (masterStudents[0]?.nis);
      const s = masterStudents.find(x => x.nis.toString() === nis?.toString());
      if (!s) return null;

      const saldo = s.saldoAwal + s.plus + s.minus;
      const studentLogs = poinLogHistory.filter(l => l.nis.toString() === s.nis.toString());
      const pelLogs = studentLogs.filter(l => l.total < 0);
      const presLogs = studentLogs.filter(l => l.total > 0);
      const docId = buildRaportDocId(s.nis);
      const statusText = computeStudentRaportStatus(s, saldo);
      const noteText = getRaportNoteForStudent(s.nis) || (saldo <= (Number(schoolSettings.sp1Threshold) || 700)
        ? 'Mohon perhatian dan pendampingan orang tua bersama Guru BK untuk pembinaan kedisiplinan ananda.'
        : 'Pertahankan kedisiplinan, akhlak islami, dan prestasi belajar ananda di sekolah maupun di rumah.');

      const list = getRaportRecords();
      const idx = list.findIndex(r => r.docId === docId);
      const existing = idx >= 0 ? list[idx] : null;
      const rec = {
        docId,
        nis: String(s.nis),
        nama: s.nama,
        kelas: s.kelas,
        prodi: s.prodi || '',
        tahunAjaran: schoolSettings.tahunAjaran || '2026/2027',
        semester: schoolSettings.semester || 'Ganjil',
        saldoAwal: s.saldoAwal,
        plus: s.plus,
        minus: s.minus,
        saldoAkhir: saldo,
        statusText,
        pelanggaranCount: pelLogs.length,
        prestasiCount: presLogs.length,
        catatanSekolah: noteText,
        verifyUrl: buildRaportVerifyUrl(s.nis, docId),
        printedAt: new Date().toISOString(),
        printedBy: schoolSettings.kaurKesiswaan || 'Kaur Kesiswaan',
        ortuAck: existing ? Boolean(existing.ortuAck) : false,
        ortuAckAt: existing ? (existing.ortuAckAt || null) : null,
        ortuAckName: existing ? (existing.ortuAckName || '') : ''
      };

      if (idx >= 0) list[idx] = rec;
      else list.unshift(rec);
      saveRaportRecords(list);
      renderRaportParentStatusBar(s, docId);
      if (showToast) {
        alert(`Raport Karakter "${s.nama}" (${docId}) berhasil dicatat & disinkronkan ke Portal Orang Tua / Siswa.\n\nOrang tua dapat langsung scan QR Code pada raport untuk melihat & mengonfirmasi penerimaan.`);
      }
      return rec;
    }

    function printAndRecordRaport() {
      if (docPreviewMode === 'raport') {
        recordRaportToParentPortal(false);
      }
      setTimeout(() => window.print(), 120);
    }

    function handleRaportStudentPhotoUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const sel = document.getElementById('selectStudentDoc');
      const nis = sel?.value || (masterStudents[0]?.nis);
      const s = masterStudents.find(x => x.nis.toString() === nis?.toString());
      if (!s) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          const maxW = 300;
          const maxH = 400;
          const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          s.foto = canvas.toDataURL('image/jpeg', 0.82);
          saveMasterStudentsToLocalStorage();
          renderDocumentPreview(s.nis);
          alert(`Pasfoto siswa "${s.nama}" berhasil diperbarui & tampil di Raport!`);
        };
        img.onerror = function() {
          s.foto = evt.target.result;
          saveMasterStudentsToLocalStorage();
          renderDocumentPreview(s.nis);
        };
        img.src = evt.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }

    function renderRaportParentStatusBar(s, docId) {
      const bar = document.getElementById('raportParentStatusBar');
      if (!bar) return;
      if (docPreviewMode !== 'raport' || !s) {
        bar.classList.add('hidden');
        return;
      }
      const rec = getRaportRecords().find(r => r.docId === docId);
      bar.classList.remove('hidden');
      if (!rec) {
        bar.innerHTML = `
          <div class="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2 text-slate-600">
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Raport ini <strong>belum dicatat</strong> ke Portal Orang Tua. Klik <strong>Cetak / Simpan PDF</strong> atau <strong>Catat ke Portal Ortu</strong> agar langsung muncul &amp; terverifikasi saat QR discan.</span>
            </div>
            <span class="font-mono text-[10px] font-bold text-slate-500">${docId}</span>
          </div>
        `;
      } else if (rec.ortuAck) {
        const ackTime = rec.ortuAckAt ? new Date(rec.ortuAckAt).toLocaleString('id-ID', {dateStyle:'medium', timeStyle:'short'}) : '-';
        bar.innerHTML = `
          <div class="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2 text-emerald-900">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span><strong>SUDAH DIKETAHUI ORANG TUA</strong> (${rec.ortuAckName || 'Orang Tua / Wali'} &bull; ${ackTime})</span>
            </div>
            <span class="font-mono text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-lg border border-emerald-200">${docId}</span>
          </div>
        `;
      } else {
        const sentTime = rec.printedAt ? new Date(rec.printedAt).toLocaleString('id-ID', {dateStyle:'medium', timeStyle:'short'}) : '-';
        bar.innerHTML = `
          <div class="bg-sky-50 border border-sky-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2 text-sky-900">
              <span class="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
              <span><strong>Tercatat di Portal Orang Tua</strong> (${sentTime}) &bull; Menunggu konfirmasi baca dari Orang Tua via scan QR / Portal Siswa.</span>
            </div>
            <span class="font-mono text-[10px] font-bold text-sky-700 bg-white px-2 py-0.5 rounded-lg border border-sky-200">${docId}</span>
          </div>
        `;
      }
    }

    function renderKopHeaderHtml(includeRaportTitle, docId, qrUrl) {
      const kop = getKopCustom();
      const editCls = 'cursor-text hover:outline-dashed hover:outline-1 hover:outline-indigo-300 focus:outline-solid focus:outline-2 focus:outline-indigo-500 focus:bg-indigo-50/40 rounded px-1 print:outline-none print:bg-transparent';
      return `
          <!-- KOP SURAT RESMI MUHAMMADIYAH (EDITABLE) -->
          <div class="mb-4">
            <div class="grid grid-cols-[76px_1fr_76px] items-center gap-3 pb-2.5">
              <div class="flex items-center justify-center">
                <img src="logo-smk.png" alt="Logo SMK Muhammadiyah Denpasar" class="w-[72px] h-[72px] object-contain">
              </div>
              <div class="text-center leading-tight">
                <div contenteditable="true" onblur="saveKopField('majelis', this)" title="Klik untuk edit baris Majelis" class="text-[9px] font-bold text-slate-700 uppercase tracking-wider ${editCls}">${kop.majelis}</div>
                <div contenteditable="true" onblur="saveKopField('pdm', this)" title="Klik untuk edit baris PDM" class="text-[9.5px] font-extrabold text-slate-800 uppercase tracking-wider mt-0.5 ${editCls}">${kop.pdm}</div>
                <h1 contenteditable="true" onblur="saveKopField('namaSekolah', this)" title="Klik untuk edit nama sekolah" class="text-[19px] sm:text-[21px] font-black text-slate-950 tracking-tight mt-0.5 ${editCls}">${kop.namaSekolah}</h1>
                <div contenteditable="true" onblur="saveKopField('visi', this)" title="Klik untuk edit visi sekolah" class="text-[10px] font-semibold italic text-indigo-800 mt-0.5 ${editCls}">${kop.visi}</div>
                <div contenteditable="true" onblur="saveKopField('baris2', this)" title="Klik untuk edit akreditasi / NPSN" class="text-[9px] font-bold text-slate-600 mt-0.5 ${editCls}">${kop.baris2}</div>
                <div contenteditable="true" onblur="saveKopField('baris3', this)" title="Klik untuk edit alamat / telp" class="text-[9px] text-slate-500 ${editCls}">${kop.baris3}</div>
              </div>
              <div class="flex flex-col items-center justify-center">
                ${qrUrl ? `
                  <div class="p-1 bg-white border border-slate-300 rounded-lg">
                    <img src="${qrUrl}" alt="QR Verifikasi Raport" class="w-[62px] h-[62px] block">
                  </div>
                  <span class="text-[7px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Scan Ortu</span>
                ` : ''}
              </div>
            </div>
            <div class="border-b-[3px] border-slate-900"></div>
            <div class="border-b border-slate-700 mt-[2px]"></div>

            ${includeRaportTitle ? `
            <div class="mt-3.5 text-center">
              <h2 contenteditable="true" onblur="saveKopField('judulRaport', this)" title="Klik untuk edit judul raport" class="text-sm sm:text-[15px] font-black text-slate-900 uppercase tracking-wider ${editCls}">${kop.judulRaport}</h2>
              <div class="flex flex-wrap items-center justify-center gap-2 mt-1 text-[10px] text-slate-600">
                <span contenteditable="true" onblur="saveKopField('subJudulRaport', this)" title="Klik untuk edit tahun ajaran / semester" class="font-semibold ${editCls}">${kop.subJudulRaport}</span>
                ${docId ? `<span class="text-slate-300">&bull;</span><span class="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">No. Dok: ${docId}</span>` : ''}
              </div>
            </div>
            ` : ''}
          </div>
      `;
    }

    function setDocPreviewMode(mode) {
      docPreviewMode = mode;
      const bRaport = document.getElementById('btnDocRaport');
      const bSP = document.getElementById('btnDocSP');
      const spBox = document.getElementById('spEditControlsBox');
      if (mode === 'raport') {
        bRaport.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-indigo-700 shadow-2xs flex items-center gap-1.5 transition";
        bSP.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
        if (spBox) spBox.classList.add('hidden');
      } else {
        bRaport.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition";
        bSP.className = "px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-700 shadow-2xs flex items-center gap-1.5 transition";
        if (spBox) spBox.classList.remove('hidden');
      }
      renderDocumentPreview();
    }

    function updateSpCustomSettings() {
      const nomor = document.getElementById('inputSpNomor')?.value.trim();
      const tgl = document.getElementById('inputSpHariTgl')?.value.trim();
      const waktu = document.getElementById('inputSpWaktu')?.value.trim();
      const tempat = document.getElementById('inputSpTempat')?.value.trim();
      
      if (nomor !== undefined) spCustomSettings.nomorSp = nomor;
      if (tgl !== undefined) spCustomSettings.hariTanggal = tgl;
      if (waktu !== undefined) spCustomSettings.waktu = waktu;
      if (tempat !== undefined) spCustomSettings.tempat = tempat;

      renderDocumentPreview();
    }

    function openRaportForStudent(nis) {
      switchTab('dokumen');
      setDocPreviewMode('raport');
      const sel = document.getElementById('selectStudentDoc');
      if (sel) sel.value = nis;
      renderDocumentPreview(nis);
    }

    function renderDocumentPreview(selectedNis) {
      const sel = document.getElementById('selectStudentDoc');
      const nis = selectedNis || sel?.value || (masterStudents[0]?.nis);
      const s = masterStudents.find(x => x.nis.toString() === nis?.toString());
      const container = document.getElementById('docPreviewContainer');
      if (!s || !container) return;

      const saldo = s.saldoAwal + s.plus + s.minus;
      const studentLogs = poinLogHistory.filter(l => l.nis.toString() === s.nis.toString());
      const pelLogs = studentLogs.filter(l => l.total < 0);
      const presLogs = studentLogs.filter(l => l.total > 0);

      const kop = getKopCustom();
      const editCls = 'cursor-text hover:outline-dashed hover:outline-1 hover:outline-indigo-300 focus:outline-solid focus:outline-2 focus:outline-indigo-500 focus:bg-indigo-50/40 rounded px-1 print:outline-none print:bg-transparent';
      const docId = buildRaportDocId(s.nis);
      const verifyUrl = buildRaportVerifyUrl(s.nis, docId);
      const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(verifyUrl)}`;
      const existingRec = getRaportRecords().find(r => r.docId === docId);

      renderRaportParentStatusBar(s, docId);

      let docHtml = "";
      if (docPreviewMode === 'raport') {
        const studentPhoto = s.foto || (s.linkPasfoto && s.linkPasfoto.startsWith('http') ? s.linkPasfoto : '') || 'logo-smk-300.png';
        const hasRealPhoto = Boolean(s.foto || (s.linkPasfoto && s.linkPasfoto.startsWith('http')));
        const statusText = computeStudentRaportStatus(s, saldo);
        const isWarnStatus = saldo <= (Number(schoolSettings.sp1Threshold) || 700);
        const isStarStatus = saldo > 1000;
        const statusBadgeCls = isWarnStatus
          ? 'bg-rose-100 text-rose-800 border-rose-300'
          : (isStarStatus ? 'bg-indigo-100 text-indigo-800 border-indigo-300' : 'bg-emerald-100 text-emerald-800 border-emerald-300');
        const defaultNote = isWarnStatus
          ? 'Mohon perhatian dan pendampingan orang tua bersama Guru BK untuk pembinaan kedisiplinan ananda.'
          : 'Pertahankan kedisiplinan, akhlak islami, dan prestasi belajar ananda di sekolah maupun di rumah.';
        const savedNote = getRaportNoteForStudent(s.nis) || defaultNote;

        docHtml = `
          ${renderKopHeaderHtml(true, docId, null)}

          <!-- BIODATA SISWA + PASFOTO 3x4 -->
          <div class="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 mb-4 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200">
            <div class="shrink-0 flex flex-col items-center justify-center">
              <div class="w-[84px] h-[112px] rounded-lg border-2 border-slate-300 bg-white overflow-hidden shadow-2xs flex items-center justify-center">
                <img src="${studentPhoto}" alt="Foto ${s.nama}" class="w-full h-full ${hasRealPhoto ? 'object-cover object-top' : 'object-contain p-2 opacity-60'}">
              </div>
            </div>
            <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] content-center w-full">
              <div class="flex border-b border-slate-200/80 pb-1"><span class="w-28 text-slate-500 font-medium shrink-0">Nama Lengkap</span><strong class="text-slate-950 font-extrabold">: ${s.nama}</strong></div>
              <div class="flex border-b border-slate-200/80 pb-1"><span class="w-28 text-slate-500 font-medium shrink-0">Nomor Induk (NIS)</span><strong class="font-mono text-slate-900">: ${s.nis}</strong></div>
              <div class="flex border-b border-slate-200/80 pb-1"><span class="w-28 text-slate-500 font-medium shrink-0">Kelas / Prodi</span><strong class="text-slate-900">: ${s.kelas} (${s.prodi || '-'})</strong></div>
              <div class="flex border-b border-slate-200/80 pb-1"><span class="w-28 text-slate-500 font-medium shrink-0">Tahun Ajaran</span><span class="text-slate-800 font-semibold">: ${schoolSettings.tahunAjaran || '2026/2027'} (${schoolSettings.semester || 'Ganjil'})</span></div>
              <div class="flex border-b border-slate-200/80 pb-1"><span class="w-28 text-slate-500 font-medium shrink-0">Status Karakter</span><span class="ml-0.5"><span class="inline-block text-[9.5px] px-2 py-0.5 rounded-full font-black border ${statusBadgeCls}">${statusText}</span></span></div>
            </div>
          </div>

          <!-- RINGKASAN STATUS POIN -->
          <div class="grid grid-cols-4 gap-2.5 mb-4">
            <div class="p-2.5 rounded-xl border border-slate-200 bg-white text-center">
              <span class="text-[9px] uppercase font-bold text-slate-500 block">Saldo Awal</span>
              <strong class="text-base font-mono font-black text-slate-900">${s.saldoAwal}</strong>
            </div>
            <div class="p-2.5 rounded-xl border border-rose-200 bg-rose-50/50 text-center">
              <span class="text-[9px] uppercase font-bold text-rose-700 block">Pelanggaran (-)</span>
              <strong class="text-base font-mono font-black text-rose-700">${s.minus}</strong>
            </div>
            <div class="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 text-center">
              <span class="text-[9px] uppercase font-bold text-emerald-700 block">Prestasi (+)</span>
              <strong class="text-base font-mono font-black text-emerald-700">+${s.plus}</strong>
            </div>
            <div class="p-2.5 rounded-xl border-2 border-indigo-300 bg-indigo-50/70 text-center">
              <span class="text-[9px] uppercase font-extrabold text-indigo-800 block">Saldo Akhir Poin</span>
              <strong class="text-lg font-mono font-black text-indigo-950">${saldo}</strong>
            </div>
          </div>

          <!-- TABEL PELANGGARAN MINUS POIN (-) -->
          <div class="mb-4 break-inside-avoid">
            <div class="text-[10.5px] font-black uppercase text-rose-900 mb-1.5 flex items-center justify-between">
              <span class="flex items-center gap-1.5"><i data-lucide="alert-octagon" class="w-3.5 h-3.5 text-rose-600"></i> A. CATATAN PELANGGARAN KEDISIPLINAN (-)</span>
              <span class="text-[9.5px] font-bold text-slate-500">${pelLogs.length} Catatan</span>
            </div>
            <table class="w-full text-left border-collapse border border-slate-300 text-[10.5px]">
              <thead class="bg-slate-800 text-white font-bold uppercase text-[9px]">
                <tr>
                  <th class="py-1.5 px-2 border-r border-slate-600 w-24">Tanggal</th>
                  <th class="py-1.5 px-2 border-r border-slate-600 text-center w-14">Kode</th>
                  <th class="py-1.5 px-2 border-r border-slate-600">Bentuk Pelanggaran / Ketidakdisiplinan</th>
                  <th class="py-1.5 px-2 border-r border-slate-600 text-center w-14">Qty</th>
                  <th class="py-1.5 px-2 text-right w-20">Poin (-)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${pelLogs.length > 0 ? pelLogs.map(l => `
                  <tr>
                    <td class="py-1.5 px-2 border-r border-slate-300 font-mono text-slate-600">${l.tgl}</td>
                    <td class="py-1.5 px-2 border-r border-slate-300 font-mono font-bold text-rose-700 text-center">${l.kode}</td>
                    <td class="py-1.5 px-2 border-r border-slate-300 text-slate-800">${l.ket}</td>
                    <td class="py-1.5 px-2 border-r border-slate-300 font-mono text-center">${l.qty || 1}</td>
                    <td class="py-1.5 px-2 text-right font-mono font-bold text-rose-700">${l.total}</td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="py-2.5 px-2 text-center text-slate-500 italic">Tidak ada catatan pelanggaran (Karakter Bersih).</td></tr>`}
              </tbody>
              <tfoot class="border-t border-slate-300 bg-rose-50/60 font-bold">
                <tr>
                  <td colspan="4" class="py-1.5 px-2 text-right uppercase text-[9.5px] text-slate-700">TOTAL POIN PELANGGARAN:</td>
                  <td class="py-1.5 px-2 text-right font-mono text-rose-700">${s.minus}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- TABEL PRESTASI PLUS POIN (+) -->
          <div class="mb-4 break-inside-avoid">
            <div class="text-[10.5px] font-black uppercase text-emerald-900 mb-1.5 flex items-center justify-between">
              <span class="flex items-center gap-1.5"><i data-lucide="award" class="w-3.5 h-3.5 text-emerald-600"></i> B. CATATAN PENGHARGAAN &amp; PRESTASI (+)</span>
              <span class="text-[9.5px] font-bold text-slate-500">${presLogs.length} Catatan</span>
            </div>
            <table class="w-full text-left border-collapse border border-slate-300 text-[10.5px]">
              <thead class="bg-emerald-800 text-white font-bold uppercase text-[9px]">
                <tr>
                  <th class="py-1.5 px-2 border-r border-emerald-700 w-24">Tanggal</th>
                  <th class="py-1.5 px-2 border-r border-emerald-700 text-center w-14">Kode</th>
                  <th class="py-1.5 px-2 border-r border-emerald-700">Bentuk Penghargaan / Prestasi</th>
                  <th class="py-1.5 px-2 border-r border-emerald-700 text-center w-14">Qty</th>
                  <th class="py-1.5 px-2 text-right w-20">Poin (+)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${presLogs.length > 0 ? presLogs.map(l => `
                  <tr>
                    <td class="py-1.5 px-2 border-r border-slate-300 font-mono text-slate-600">${l.tgl}</td>
                    <td class="py-1.5 px-2 border-r border-slate-300 font-mono font-bold text-emerald-700 text-center">${l.kode}</td>
                    <td class="py-1.5 px-2 border-r border-slate-300 text-slate-800">${l.ket}</td>
                    <td class="py-1.5 px-2 border-r border-slate-300 font-mono text-center">${l.qty || 1}</td>
                    <td class="py-1.5 px-2 text-right font-mono font-bold text-emerald-700">+${l.total}</td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="py-2.5 px-2 text-center text-slate-500 italic">Belum ada catatan prestasi tercatat.</td></tr>`}
              </tbody>
              <tfoot class="border-t border-slate-300 bg-emerald-50/60 font-bold">
                <tr>
                  <td colspan="4" class="py-1.5 px-2 text-right uppercase text-[9.5px] text-slate-700">TOTAL POIN PRESTASI:</td>
                  <td class="py-1.5 px-2 text-right font-mono text-emerald-700">+${s.plus}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- CATATAN PEMBINAAN SEKOLAH (EDITABLE) -->
          <div class="mb-5 p-3 rounded-xl border border-slate-300 bg-slate-50/70 break-inside-avoid">
            <div class="text-[9.5px] font-black uppercase tracking-wider text-slate-700 mb-1">C. CATATAN PEMBINAAN &amp; REKOMENDASI SEKOLAH</div>
            <p contenteditable="true" onblur="saveRaportNoteForStudent('${s.nis}', this)" title="Klik untuk mengedit catatan pembinaan siswa ini" class="text-[11px] text-slate-800 leading-relaxed ${editCls}">${savedNote}</p>
          </div>

          <!-- TANDA TANGAN RESMI 3 KOLOM -->
          <div class="grid grid-cols-3 gap-4 text-center text-[11px] mt-4 break-inside-avoid">
            <div>
              <p class="text-slate-600">Diterima &amp; Diketahui,<br><b>Orang Tua / Wali Siswa</b></p>
              <div class="h-14 flex flex-col items-center justify-center">
                ${existingRec?.ortuAck ? `
                  <span class="px-2 py-0.5 rounded border border-emerald-500 text-emerald-700 text-[9px] font-extrabold uppercase">TERKONFIRMASI DIGITAL</span>
                  <span class="text-[8.5px] text-slate-500 mt-0.5">${existingRec.ortuAckAt ? new Date(existingRec.ortuAckAt).toLocaleDateString('id-ID') : ''}</span>
                ` : ''}
              </div>
              <p class="font-bold text-slate-900">${existingRec?.ortuAckName ? `( ${existingRec.ortuAckName} )` : '( ........................................ )'}</p>
              <p class="text-[9px] text-slate-500">Orang Tua / Wali</p>
            </div>
            <div>
              <p class="text-slate-600">Mengetahui,<br><b>Kepala Sekolah</b></p>
              <div class="h-14 flex items-center justify-center">${getKepsekTtdDataUrl() ? `<img src="${getKepsekTtdDataUrl()}" alt="TTD Kepala Sekolah" class="max-h-12 max-w-[130px] object-contain" style="mix-blend-mode:multiply;">` : ''}</div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kepalaSekolah} )</p>
              <p class="text-[9px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKepsek}</p>
            </div>
            <div>
              <p class="text-slate-600"><span contenteditable="true" onblur="saveKopField('kotaTanggal', this)" title="Klik untuk edit kota & tanggal" class="${editCls}">${kop.kotaTanggal}</span><br><b>Kaur Kesiswaan</b></p>
              <div class="h-14"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kaurKesiswaan} )</p>
              <p class="text-[9px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKaur}</p>
            </div>
          </div>

          <!-- QR CODE VERIFIKASI KANAN BAWAH -->
          <div class="mt-5 pt-3 border-t border-dashed border-slate-300 flex items-center justify-end gap-3 break-inside-avoid">
            <div class="text-right font-mono text-[9px] text-slate-600">ID Dokumen: ${docId}</div>
            <div class="p-1 bg-white border border-slate-300 rounded-lg shrink-0">
              <img src="${qrImgUrl}" alt="QR Verifikasi Portal Orang Tua" class="w-14 h-14 block">
            </div>
          </div>
        `;
      } else {
        // Mode Surat Peringatan (SP)
        let spTitle = "SURAT PERINGATAN 1 (SP 1)";
        let defaultNomor = "01";
        if (saldo <= (schoolSettings.sp3Threshold || 300)) {
          spTitle = "SURAT PERINGATAN 3 (SP 3)";
          defaultNomor = "03";
        } else if (saldo <= (schoolSettings.sp2Threshold || 500)) {
          spTitle = "SURAT PERINGATAN 2 (SP 2)";
          defaultNomor = "02";
        }
        const noSurat = spCustomSettings.nomorSp || `SP.${defaultNomor}/SMKM/KESISWAAN/${new Date().getFullYear()}`;
        const spDocId = `DOC-SP${defaultNomor}-${String(s.nis || '0').trim()}-${new Date().getFullYear()}`;
        const spQrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(buildRaportVerifyUrl(s.nis, spDocId))}`;

        docHtml = `
          ${renderKopHeaderHtml(false)}

          <div class="text-center mb-6">
            <h2 class="text-sm font-black uppercase tracking-wider underline text-rose-800">${spTitle}</h2>
            <div class="text-[11px] font-mono text-slate-600 font-bold mt-1">Nomor: ${noSurat}</div>
          </div>

          <div class="space-y-3 text-xs leading-relaxed text-slate-800 mb-6">
            <p>Kepada Yth.<br><b>Bapak/Ibu Orang Tua / Wali dari Siswa:</b></p>
            <table class="ml-4 text-xs">
              <tr><td class="w-28 text-slate-500 font-medium py-0.5">Nama Siswa</td><td>: <b>${s.nama}</b></td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">NIS</td><td class="font-mono">: ${s.nis}</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Kelas / Prodi</td><td>: ${s.kelas} (${s.prodi})</td></tr>
              <tr><td class="text-slate-500 font-medium py-0.5">Sisa Saldo Poin</td><td class="font-mono font-black text-rose-700">: ${saldo} Poin (Batas Poin Aman: 1.000 Poin)</td></tr>
            </table>

            <p class="pt-2">
              Sehubungan dengan rekam jejak kedisiplinan siswa yang bersangkutan berdasarkan Sistem Merit Disiplin Karakter, telah terjadi akumulasi pelanggaran minus <b>${s.minus} poin</b>.
            </p>

            <p>
              Dengan ini pihak sekolah menerbitkan <b>${spTitle}</b> dan mengundang Bapak/Ibu Orang Tua/Wali untuk hadir menghadap Tim Bimbingan Konseling (BK) dan Kaur Kesiswaan guna pembinaan karakter peserta didik:
            </p>

            <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 ml-4 space-y-1">
              <div>Hari, Tanggal : <b>${spCustomSettings.hariTanggal}</b></div>
              <div>Waktu : <b>${spCustomSettings.waktu}</b></div>
              <div>Tempat : <b>${spCustomSettings.tempat}</b></div>
            </div>

            <p class="pt-2">Demikian surat peringatan dan pemanggilan ini kami sampaikan, atas perhatian dan kerjasama Bapak/Ibu kami ucapkan terima kasih.</p>
          </div>

          <!-- TANDA TANGAN RESMI -->
          <div class="grid grid-cols-2 gap-8 text-center text-xs mt-6">
            <div>
              <p class="text-slate-600">&nbsp;<br>Mengetahui,<br><b>Kepala Sekolah,</b></p>
              <div class="h-16 flex items-center justify-center">${getKepsekTtdDataUrl() ? `<img src="${getKepsekTtdDataUrl()}" alt="TTD Kepala Sekolah" class="max-h-14 max-w-[150px] object-contain" style="mix-blend-mode:multiply;">` : ''}</div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kepalaSekolah} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKepsek}</p>
            </div>
            <div>
              <p class="text-slate-600"><span contenteditable="true" onblur="saveKopField('kotaTanggal', this)" title="Klik untuk edit kota & tanggal" class="${editCls}">${kop.kotaTanggal}</span><br>Hormat kami,<br><b>Kaur Kesiswaan,</b></p>
              <div class="h-16"></div>
              <p class="font-extrabold underline text-slate-900">( ${schoolSettings.kaurKesiswaan} )</p>
              <p class="text-[10px] text-slate-500 font-mono">NBM : ${schoolSettings.nbmKaur}</p>
            </div>
          </div>

          <!-- QR CODE VERIFIKASI KANAN BAWAH (SP) -->
          <div class="mt-5 pt-3 border-t border-dashed border-slate-300 flex items-center justify-end gap-3 break-inside-avoid">
            <div class="text-right font-mono text-[9px] text-slate-600">ID Dokumen: ${spDocId}</div>
            <div class="p-1 bg-white border border-slate-300 rounded-lg shrink-0">
              <img src="${spQrImgUrl}" alt="QR Verifikasi Surat Peringatan" class="w-14 h-14 block">
            </div>
          </div>
        `;
            </div>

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
          opt.textContent = `${s.nis} - ${s.nama} (${s.kelas} ${s.prodi})`;
          selSiswa.appendChild(opt);
        });
      }

      // 2. Dropdown Katalog di Form Catat Poin
      const selKatalog = document.getElementById('catatPoinKatalogSelect');
      if (selKatalog) {
        selKatalog.innerHTML = '';
        katalogPoinMerit.forEach(k => {
          const opt = document.createElement('option');
          opt.value = k.kode;
          opt.textContent = `[${k.kode}] ${k.nama} (${k.poin > 0 ? '+' : ''}${k.poin} Poin &bull; ${k.tipe})`;
          selKatalog.appendChild(opt);
        });
      }

      // 3. Dropdown Siswa di Dokumen Raport
      const selDoc = document.getElementById('selectStudentDoc');
      if (selDoc) {
        const curVal = selDoc.value;
        selDoc.innerHTML = '';
        masterStudents.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.nis;
          opt.textContent = `${s.nis} - ${s.nama} (${s.kelas} ${s.prodi})`;
          selDoc.appendChild(opt);
        });
        if (curVal) selDoc.value = curVal;
      }
    }

    // ==========================================
    // LOGIKA IMPOR BIODATA LENGKAP GOOGLE FORM (TAHAP 2 / DAPODIK)
    // ==========================================
    let pendingGformTahap2ParsedList = [];

    function openModalImportBiodataLengkap() {
      pendingGformTahap2ParsedList = [];
      const tb = document.getElementById('tbodyGformTahap2Preview');
      if (tb) {
        tb.innerHTML = `
          <tr>
            <td colspan="10" class="py-8 text-center text-slate-400">
              Belum ada berkas atau teks Google Form Tahap 2 yang diproses. Silakan unggah file atau tempel teks di atas.
            </td>
          </tr>
        `;
      }
      const lbl = document.getElementById('lblGformT2StatsBadge');
      if (lbl) lbl.textContent = "0 Siswa Terdeteksi";

      const btnExec = document.getElementById('btnExecuteGformTahap2Import');
      if (btnExec) btnExec.disabled = true;

      const fnBox = document.getElementById('gformT2UploadFileName');
      if (fnBox) fnBox.classList.add('hidden');

      const inpFile = document.getElementById('inputGformT2File');
      if (inpFile) inpFile.value = '';

      const inpPaste = document.getElementById('inputGformT2PasteText');
      if (inpPaste) inpPaste.value = '';

      switchGformTahap2Tab('file');
      openModal('modalImportBiodataLengkap');
      if (window.lucide) lucide.createIcons();
    }

    function switchGformTahap2Tab(tab) {
      const secFile = document.getElementById('gformT2SectionFile');
      const secPaste = document.getElementById('gformT2SectionPaste');
      const btnFile = document.getElementById('btnGformT2TabFile');
      const btnPaste = document.getElementById('btnGformT2TabPaste');

      const activeClass = "px-3.5 py-1.5 rounded-xl font-bold bg-teal-600 text-white transition flex items-center gap-1.5";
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
      if (window.lucide) lucide.createIcons();
    }

    // Pemeta Baris Google Form Tahap 2 yang Lengkap & Fleksibel
    function mapGoogleFormTahap2Row(rowObj) {
      const norm = {};
      for (const k in rowObj) {
        if (Object.prototype.hasOwnProperty.call(rowObj, k)) {
          const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
          norm[cleanKey] = String(rowObj[k] || '').trim();
        }
      }

      const findVal = (keywords, exact) => {
        for (const k in norm) {
          if (exact) {
            if (k === exact) return norm[k];
          }
          for (const kw of keywords) {
            if (k.includes(kw)) return norm[k];
          }
        }
        return '';
      };

      // 1. Nama Siswa
      let nama = findVal(['namalengkapsiswa', 'namasiswa', 'namalengkap']);
      if (!nama) {
        for (const k in norm) {
          if (k.includes('nama') && !k.includes('ayah') && !k.includes('ibu') && !k.includes('sekolah') && !k.includes('agen')) {
            nama = norm[k];
            break;
          }
        }
      }

      // 2. Gender
      let gender = findVal(['jeniskelamin', 'gender', 'kelamin', 'jk']);
      if (gender) {
        const gLow = gender.toLowerCase();
        if (gLow.includes('p') || gLow.includes('wanita') || gLow.includes('perempuan')) gender = 'Perempuan';
        else if (gLow.includes('l') || gLow.includes('pria') || gLow.includes('laki')) gender = 'Laki-laki';
      }

      // 3. NIK Siswa & NISN
      const nik = findVal(['niksiswa', 'nik']);
      const nisn = findVal(['nisn', 'nomorinduk']);

      // 4. Tempat & Tanggal Lahir
      const tempatLahir = findVal(['tempatlahir']);
      const tanggalLahir = findVal(['tanggallahir', 'tgllahir']);

      // 5. Anak Ke & Jumlah Saudara
      const anakKe = findVal(['anakke']);
      const jumlahSaudara = findVal(['jumlahsaudara', 'saudarakandung']);

      // 6. Kontak & Email
      let telp = findVal(['handphonesiswa', 'hpsiswa', 'wasiswa']);
      if (!telp) {
        for (const k in norm) {
          if ((k.includes('handphone') || k.includes('hp') || k.includes('wa') || k.includes('telp')) && !k.includes('ayah') && !k.includes('ibu')) {
            telp = norm[k];
            break;
          }
        }
      }
      const email = findVal(['alamatemail', 'email']);

      // 7. Pilihan Prodi
      let prodi = 'DKV';
      const rawProdi = (findVal(['programstudy', 'programstudi', 'jurusan', 'prodi', 'piihan']) || '').toUpperCase();
      if (rawProdi.includes('DKV') || rawProdi.includes('DESAIN')) prodi = 'DKV';
      else if (rawProdi.includes('KUL') || rawProdi.includes('BOGA') || rawProdi.includes('KULINER')) prodi = 'KUL';
      else if (rawProdi.includes('HOTEL') || rawProdi.includes('PERHOTELAN') || rawProdi.includes('HTL')) prodi = 'HTL';

      // 8. Alamat & Wilayah
      const alamat = findVal(['alamattinggal', 'alamatsekarang', 'alamat']);
      const desa = findVal(['desakelurahan', 'desa', 'kelurahan']);
      const kecamatan = findVal(['kecamatan']);
      const kabupaten = findVal(['kabupatenkota', 'kabupaten', 'kota']);
      const jarakSekolah = findVal(['jarakksekolah', 'jarak']);
      const transportasi = findVal(['alattransportasi', 'transportasi']);
      const tinggalBersama = findVal(['bertempattinggal', 'tinggalbersama', 'tinggal']);
      const linkMaps = findVal(['linkalamattinggal', 'linkalamat', 'maps']);

      // 9. Fisik & Kesehatan
      const beratBadan = findVal(['beratbadan', 'bb']);
      const tinggiBadan = findVal(['tinggibadan', 'tb']);
      const golDarah = findVal(['golongandarah', 'goldarah']);
      const penyakitBerat = findVal(['penyakitberat', 'penyakit']);
      const kelainanJasmani = findVal(['kelainanjasmani', 'kelainan']);

      // 10. Riwayat SD
      const sdNama = findVal(['namasekolahsd', 'sekolahsdmi', 'sdmi']);
      const sdAlamat = findVal(['alamatsekolahsd', 'alamatsd']);
      const sdIjazah = findVal(['nomorijazahsd', 'ijazahsd']);

      // 11. Riwayat SMP
      const smpAsal = findVal(['namasekolahsmp', 'sekolahsmpmts', 'smpmts', 'asalsmp']);
      const smpAlamat = findVal(['alamatsekolahsmp', 'alamatsmp']);
      const smpIjazah = findVal(['nomorijazahsmp', 'ijazahsmp']);

      // 12. Orang Tua Ayah
      const namaAyah = findVal(['namaayah', 'ayah']);
      const nikAyah = findVal(['nikayah']);
      const pekerjaanAyah = findVal(['pekerjaanayah']);
      const pendidikanAyah = findVal(['pendidikanterakhirayah', 'pendidikanayah']);
      const penghasilanAyah = findVal(['penghasilanayah']);
      const telpAyah = findVal(['handphoneayah', 'hpayah', 'waayah']);

      // 13. Orang Tua Ibu
      const namaIbu = findVal(['namaibu', 'ibu']);
      const nikIbu = findVal(['nikibu']);
      const pekerjaanIbu = findVal(['pekerjaanibu']);
      const pendidikanIbu = findVal(['pendidikanterakhiribu', 'pendidikanibu']);
      const telpIbu = findVal(['handphoneibu', 'hpibu', 'waibu']);

      // 14. Berkas & Dokumen
      const linkKk = findVal(['kartukeluarga', 'linkkk', 'kk']);
      const linkAkte = findVal(['aktekelahiran', 'aktakelahiran', 'akta', 'akte']);
      const linkIjazahSd = findVal(['uploadijazahsd', 'linkijazahsd']);
      const linkIjazahSmp = findVal(['uploadijazahsmp', 'linkijazahsmp']);
      const linkPasfoto = findVal(['uploadfoto', 'pasfototerbaru', 'pasfoto', 'foto3x4']);
      const linkKtpAyah = findVal(['ktpayah', 'linkktpayah']);
      const linkBuktiBayar = findVal(['uploadbuktipembayaran', 'buktibayar', 'buktipembayaran']);
      const bayarAwal = findVal(['biayapembayaranawal', 'pembayaranawal']);

      return {
        nama: nama,
        gender: gender || 'Laki-laki',
        nik: nik || '',
        nisn: nisn || '',
        tempatLahir: tempatLahir || '',
        tanggalLahir: tanggalLahir || '',
        anakKe: anakKe || '',
        jumlahSaudara: jumlahSaudara || '',
        telp: telp || '',
        email: email || '',
        prodi: prodi,
        alamat: alamat || 'Denpasar, Bali',
        desa: desa || '',
        kecamatan: kecamatan || '',
        kabupaten: kabupaten || '',
        jarakSekolah: jarakSekolah || '',
        transportasi: transportasi || '',
        tinggalBersama: tinggalBersama || '',
        linkMaps: linkMaps || '',
        beratBadan: beratBadan || '',
        tinggiBadan: tinggiBadan || '',
        golDarah: golDarah || '',
        penyakitBerat: penyakitBerat || 'Tidak Ada',
        kelainanJasmani: kelainanJasmani || 'Tidak Ada',
        sdNama: sdNama || '',
        sdAlamat: sdAlamat || '',
        sdIjazah: sdIjazah || '',
        smpAsal: smpAsal || 'SMP / MTs Denpasar',
        smpAlamat: smpAlamat || '',
        smpIjazah: smpIjazah || '',
        namaAyah: namaAyah || '',
        nikAyah: nikAyah || '',
        pekerjaanAyah: pekerjaanAyah || '',
        pendidikanAyah: pendidikanAyah || '',
        penghasilanAyah: penghasilanAyah || '',
        telpAyah: telpAyah || '',
        namaIbu: namaIbu || '',
        nikIbu: nikIbu || '',
        pekerjaanIbu: pekerjaanIbu || '',
        pendidikanIbu: pendidikanIbu || '',
        telpIbu: telpIbu || '',
        linkKk: linkKk || '',
        linkAkte: linkAkte || '',
        linkIjazahSd: linkIjazahSd || '',
        linkIjazahSmp: linkIjazahSmp || '',
        linkPasfoto: linkPasfoto || '',
        linkKtpAyah: linkKtpAyah || '',
        linkBuktiBayar: linkBuktiBayar || '',
        bayarAwal: bayarAwal || ''
      };
    }

    // Handler Upload File
    function handleGformTahap2FileUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const fnBox = document.getElementById('gformT2UploadFileName');
      const fnTxt = document.getElementById('txtGformT2FileName');
      if (fnBox && fnTxt) {
        fnBox.classList.remove('hidden');
        fnTxt.textContent = file.name;
      }

      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          parseGformTahap2CsvContent(evt.target.result);
        };
        reader.readAsText(file);
      } else {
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
            processGformTahap2ParsedJsonRows(jsonRows);
          } catch (err) {
            alert("Gagal membaca berkas Excel: " + err.message);
          }
        };
        reader.readAsArrayBuffer(file);
      }
    }

    // Parser CSV Konten
    function parseGformTahap2CsvContent(csvText) {
      const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        alert("Berkas CSV tidak memiliki baris data yang cukup.");
        return;
      }

      const firstLine = lines[0];
      let delimiter = ',';
      if (firstLine.split('\t').length > firstLine.split(',').length) delimiter = '\t';
      else if (firstLine.split(';').length > firstLine.split(',').length) delimiter = ';';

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

      processGformTahap2ParsedJsonRows(jsonRows);
    }

    // Parser Teks yang di-Paste dari Google Sheet
    function parseGformTahap2PastedText() {
      const text = (document.getElementById('inputGformT2PasteText')?.value || '').trim();
      if (!text) {
        alert("Silakan tempel (Ctrl+V) baris biodata dari Google Spreadsheet terlebih dahulu.");
        return;
      }
      parseGformTahap2CsvContent(text);
    }

    function processGformTahap2ParsedJsonRows(jsonRows) {
      if (!Array.isArray(jsonRows) || jsonRows.length === 0) {
        alert("Tidak ada data siswa yang berhasil dibaca.");
        return;
      }

      const parsedList = [];
      jsonRows.forEach(row => {
        const mapped = mapGoogleFormTahap2Row(row);
        if (mapped.nama) {
          parsedList.push(mapped);
        }
      });

      if (parsedList.length === 0) {
        alert("Tidak ditemukan baris dengan nama siswa. Pastikan kolom menyertakan 'NAMA LENGKAP SISWA'.");
        return;
      }

      pendingGformTahap2ParsedList = parsedList;
      renderGformTahap2PreviewTable();
    }

    function renderGformTahap2PreviewTable() {
      const tbody = document.getElementById('tbodyGformTahap2Preview');
      if (!tbody) return;

      let matchedCount = 0;
      let newCount = 0;

      const rowsHtml = pendingGformTahap2ParsedList.map((s, idx) => {
        const existingStudent = masterStudents.find(x => (x.nama || '').toLowerCase().trim() === s.nama.toLowerCase().trim());
        const isMatched = !!existingStudent;
        if (isMatched) matchedCount++;
        else newCount++;

        return `
          <tr class="hover:bg-slate-50 transition border-b border-slate-100 ${isMatched ? 'bg-teal-50/40' : ''}">
            <td class="py-2.5 px-2 text-center">
              <input type="checkbox" class="gform-t2-check rounded border-slate-300 text-teal-600 focus:ring-teal-500" data-idx="${idx}" checked onchange="updateGformTahap2SelectedCount()">
            </td>
            <td class="py-2.5 px-2 text-center text-slate-400 font-mono">${idx + 1}</td>
            <td class="py-2.5 px-2.5 font-bold text-slate-900">${s.nama}</td>
            <td class="py-2.5 px-2 text-center font-bold text-slate-600">${s.gender === 'Perempuan' ? 'P' : 'L'}</td>
            <td class="py-2.5 px-2.5 font-mono text-slate-700">${s.nik || '-'}</td>
            <td class="py-2.5 px-2.5 font-mono text-slate-700">${s.nisn || '-'}</td>
            <td class="py-2.5 px-2 text-center">
              <span class="px-2 py-0.5 rounded text-[10px] font-black ${
                s.prodi === 'DKV' ? 'bg-indigo-100 text-indigo-800' :
                s.prodi === 'KUL' ? 'bg-amber-100 text-amber-800' :
                'bg-emerald-100 text-emerald-800'
              }">${s.prodi}</span>
            </td>
            <td class="py-2.5 px-2.5 text-slate-700">${s.smpAsal}</td>
            <td class="py-2.5 px-2.5 text-slate-700">${s.namaAyah || s.namaIbu || '-'}</td>
            <td class="py-2.5 px-2.5 text-center">
              ${isMatched
                ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-teal-100 text-teal-800 border border-teal-300">Cocok (NIS: ${existingStudent.nis})</span>`
                : '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-100 text-indigo-800 border border-indigo-300">Calon Baru (Kelas X)</span>'}
            </td>
          </tr>
        `;
      }).join('');

      tbody.innerHTML = rowsHtml;

      const lbl = document.getElementById('lblGformT2StatsBadge');
      if (lbl) {
        lbl.textContent = `${pendingGformTahap2ParsedList.length} Siswa Terdeteksi (${matchedCount} Cocok Database, ${newCount} Baru)`;
      }

      updateGformTahap2SelectedCount();
    }

    function toggleSelectAllGformTahap2Rows() {
      const checks = document.querySelectorAll('.gform-t2-check');
      const allChecked = Array.from(checks).every(c => c.checked);
      checks.forEach(c => c.checked = !allChecked);
      updateGformTahap2SelectedCount();
    }

    function updateGformTahap2SelectedCount() {
      const checkedBoxes = document.querySelectorAll('.gform-t2-check:checked');
      const count = checkedBoxes.length;

      const btnExec = document.getElementById('btnExecuteGformTahap2Import');
      if (btnExec) {
        btnExec.disabled = (count === 0);
        btnExec.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i> Eksekusi Impor (${count}) Biodata Lengkap ke Kesiswaan`;
      }
      if (window.lucide) lucide.createIcons();
    }

    // Eksekusi Impor Biodata Lengkap ke Database Kesiswaan
    function executeGformTahap2Import() {
      const checkedBoxes = document.querySelectorAll('.gform-t2-check:checked');
      if (checkedBoxes.length === 0) {
        alert("Pilih minimal 1 siswa untuk diimpor.");
        return;
      }

      const indices = Array.from(checkedBoxes).map(cb => Number(cb.getAttribute('data-idx')));
      let updatedCount = 0;
      let newCount = 0;

      indices.forEach(idx => {
        const s = pendingGformTahap2ParsedList[idx];
        if (!s || !s.nama) return;

        let existing = masterStudents.find(x => (x.nama || '').toLowerCase().trim() === s.nama.toLowerCase().trim());
        if (!existing && s.telp) {
          existing = masterStudents.find(x => (x.telp || '').replace(/[^0-9]/g, '') === s.telp.replace(/[^0-9]/g, ''));
        }

        if (existing) {
          // Update biodata siswa yang sudah ada tanpa merusak riwayat poin & NIS
          Object.assign(existing, {
            nik: s.nik || existing.nik || '',
            nisn: s.nisn || existing.nisn || '',
            gender: s.gender || existing.gender || '',
            tempatLahir: s.tempatLahir || existing.tempatLahir || '',
            tanggalLahir: s.tanggalLahir || existing.tanggalLahir || '',
            anakKe: s.anakKe || existing.anakKe || '',
            jumlahSaudara: s.jumlahSaudara || existing.jumlahSaudara || '',
            telp: s.telp || existing.telp || '',
            email: s.email || existing.email || '',
            alamat: s.alamat || existing.alamat || '',
            desa: s.desa || existing.desa || '',
            kecamatan: s.kecamatan || existing.kecamatan || '',
            kabupaten: s.kabupaten || existing.kabupaten || '',
            jarakSekolah: s.jarakSekolah || existing.jarakSekolah || '',
            transportasi: s.transportasi || existing.transportasi || '',
            tinggalBersama: s.tinggalBersama || existing.tinggalBersama || '',
            linkMaps: s.linkMaps || existing.linkMaps || '',
            beratBadan: s.beratBadan || existing.beratBadan || '',
            tinggiBadan: s.tinggiBadan || existing.tinggiBadan || '',
            golDarah: s.golDarah || existing.golDarah || '',
            penyakitBerat: s.penyakitBerat || existing.penyakitBerat || '',
            kelainanJasmani: s.kelainanJasmani || existing.kelainanJasmani || '',
            sdNama: s.sdNama || existing.sdNama || '',
            sdAlamat: s.sdAlamat || existing.sdAlamat || '',
            sdIjazah: s.sdIjazah || existing.sdIjazah || '',
            smpAsal: s.smpAsal || existing.smpAsal || '',
            smpAlamat: s.smpAlamat || existing.smpAlamat || '',
            smpIjazah: s.smpIjazah || existing.smpIjazah || '',
            namaAyah: s.namaAyah || existing.namaAyah || '',
            nikAyah: s.nikAyah || existing.nikAyah || '',
            pekerjaanAyah: s.pekerjaanAyah || existing.pekerjaanAyah || '',
            pendidikanAyah: s.pendidikanAyah || existing.pendidikanAyah || '',
            penghasilanAyah: s.penghasilanAyah || existing.penghasilanAyah || '',
            telpAyah: s.telpAyah || existing.telpAyah || '',
            namaIbu: s.namaIbu || existing.namaIbu || '',
            nikIbu: s.nikIbu || existing.nikIbu || '',
            pekerjaanIbu: s.pekerjaanIbu || existing.pekerjaanIbu || '',
            pendidikanIbu: s.pendidikanIbu || existing.pendidikanIbu || '',
            telpIbu: s.telpIbu || existing.telpIbu || '',
            linkKk: s.linkKk || existing.linkKk || '',
            linkAkte: s.linkAkte || existing.linkAkte || '',
            linkIjazahSd: s.linkIjazahSd || existing.linkIjazahSd || '',
            linkIjazahSmp: s.linkIjazahSmp || existing.linkIjazahSmp || '',
            linkPasfoto: s.linkPasfoto || existing.linkPasfoto || '',
            linkKtpAyah: s.linkKtpAyah || existing.linkKtpAyah || '',
            linkBuktiBayar: s.linkBuktiBayar || existing.linkBuktiBayar || '',
            bayarAwal: s.bayarAwal || existing.bayarAwal || ''
          });
          updatedCount++;
        } else {
          // Tambahkan sebagai siswa baru Kelas X
          const newNis = 2026000 + masterStudents.length + 1;
          masterStudents.push(Object.assign({
            nis: newNis,
            nama: s.nama,
            kelas: s.prodi === 'KUL' ? 'XB' : 'XA',
            prodi: s.prodi || 'DKV',
            saldoAwal: 1000,
            plus: 0,
            minus: 0,
            status: "aktif"
          }, s));
          newCount++;
        }
      });

      saveMasterStudentsToLocalStorage();
      closeModal('modalImportBiodataLengkap');
      renderDatabaseStudents();
      renderDashboardView();
      populateDropdowns();

      alert(`BERHASIL!\n\nSinkronisasi Biodata Lengkap Google Form Tahap 2 selesai:\n- ${updatedCount} siswa berhasil dilengkapi biodatanya (Buku Induk & Dapodik)\n- ${newCount} siswa baru ditambahkan ke Kelas X\n\nKlik baris siswa mana saja untuk melihat buku induk lengkap beserta tautan berkas Google Drive.`);
    }

    // Unduh Contoh Template CSV Google Form Tahap 2
    function downloadSampleGformTahap2Template() {
      const header = "Timestamp,NAMA LENGKAP SISWA,JENIS KELAMIN,NIK SISWA,NISN (NOMOR INDUK SISWA NASIONAL),TEMPAT LAHIR,TANGGAL LAHIR,ANAK KE:,JUMLAH SAUDARA KANDUNG,NOMOR HANDPHONE SISWA,ALAMAT EMAIL :,PIIHAN PROGRAM STUDY,ALAMAT TINGGAL SEKARANG,DESA/KELURAHAN,KECAMATAN,KABUPATEN/KOTA, JARAK KE SEKOLAH (km),ALAT TRANSPORTASI,BER TEMPAT TINGGAL,BERAT BADAN:,TINGGI BADAN,GOLONGAN DARAH,PENYAKIT BERAT YANG PERNAH ATAU SEDANG DIDERITA,KELAINAN JASMANI ( KALAU ADA DISEBUTKAN),NAMA SEKOLAH SD/MI,ALAMAT SEKOLAH SD/MI,NOMOR IJAZAH SD/MI,NAMA SEKOLAH SMP/MTS,ALAMAT SEKOLAH SMP/MTS,NOMOR IJAZAH SMP/MTS,NAMA AYAH,NIK AYAH,PEKERJAAN AYAH,PENDIDIKAN TERAKHIR AYAH,PENGHASILAN AYAH PER BULAN,NO HANDPHONE AYAH,NAMA IBU,NIK IBU,PEKERJAAN IBU,PENDIDIKAN TERAKHIR IBU,NO HANDPHONE IBU,KARTU KELUARGA,AKTE KELAHIRAN,UPLOAD IJAZAH SD/MI,UPLOAD IJAZAH SMP/MTS,UPLOAD FOTO/PASFOTO TERBARU SISWA (UKURAN 3X4),Saya menyatakan bahwa seluruh data yang diisikan adalah benar dan dapat dipertanggungjawabkan.,MASUKAN LINK ALAMAT TINGGAL,Form Pembayaran Siswa,Nama Siswa,Biaya Pembayaran Awal Pendaftaran SPMB,Upload Bukti Pembayaran,PILIHAN JURUSAN,KTP AYAH,Column 53,Column 47\r\n";
      const row1 = "2026-11-16 10:15:00,Muhammad Alif Pratama,Laki-laki,5171011508080001,0081234567,Denpasar,2008-08-15,1,2,081234567890,alif@gmail.com,DKV (Desain Komunikasi Visual),Jl. Batanta No. 45,Dauh Puri Kauh,Denpasar Barat,Kota Denpasar,2.5,Sepeda Motor,Bersama Orang Tua,55,168,O,Tidak Ada,Tidak Ada,SD Negeri 1 Denpasar,Jl. Veteran No. 1,DN-01/D-SD/06/001234,SMP Negeri 1 Denpasar,Jl. Surapati No. 10,DN-01/D-SMP/06/005678,Bambang Pratama,5171011005750002,Wiraswasta,S1,Rp 5.000.000 - Rp 10.000.000,081398765432,Siti Aminah,5171014506780003,Ibu Rumah Tangga,SMA,085711223344,https://drive.google.com/file/d/sample-kk,https://drive.google.com/file/d/sample-akte,https://drive.google.com/file/d/sample-sd,https://drive.google.com/file/d/sample-smp,https://drive.google.com/file/d/sample-foto,Ya,https://maps.google.com/?q=-8.67,Lunas,Muhammad Alif Pratama,2500000,https://drive.google.com/file/d/sample-bayar,DKV,https://drive.google.com/file/d/sample-ktp,,\r\n";
      
      const blob = new Blob(["\uFEFF" + header + row1], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "Contoh_Respon_Google_Form_Biodata_Lengkap_Kesiswaan.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // ------------------------------------------
    // 13. INITIALIZE KESISWAAN APPLICATION
    // ------------------------------------------
    
    // ==========================================
    // MODULE: POOL KHUSUS CALON SISWA BARU TP 2026/2027
    // ==========================================
    let calonStudentsList = [];

    const defaultInitialCalonStudents = [];

    function readBestSpmbStudentsArray() {
      const keys = ['smkm_spmb_students_data', 'smkm_spmb_students', 'smkm_calon_siswa_2027', 'spmbStudents'];
      for (const k of keys) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch (e) {}
      }
      return [];
    }

    function mapSpmbRowToCalonStudent(s, idx, receiptMap) {
      const nama = String(s.nama || '').trim();
      const kn = nama.toLowerCase();
      const p1 = Number(s.pemb1 || 0);
      const p2 = Number(s.pemb2 || 0);
      const p3 = Number(s.pemb3 || 0);
      const directBayar = Number(s.totalBayar || s.totalDibayar || s.bayar || 0);
      const totalByr = Math.max(directBayar, p1 + p2 + p3, (receiptMap && receiptMap[kn]) || 0);

      let totalTag = Number(s.totalTagihan || s.tagihan || s.totalBiaya || 0);
      if (!totalTag && s.biayaSnapshot) {
        const snap = s.biayaSnapshot;
        totalTag = Number(snap.total || ((Number(snap.pendaftaran)||0) + (Number(snap.upg)||0) + (Number(snap.seragam)||0) + (Number(snap.spp)||0) + (Number(snap.buku)||0)) || 0);
      }

      let stBayar = s.statusBayar || '';
      if (!stBayar || (stBayar === 'Belum Bayar' && totalByr > 0)) {
        if (s.status === 'Lunas' || (totalByr > 0 && (totalTag === 0 || totalByr >= (totalTag - 1000)))) stBayar = 'Lunas';
        else if (totalByr > 0) stBayar = 'Angsuran';
        else stBayar = 'Belum Bayar';
      }

      const rawProdi = String(s.prodi || s.jurusan || 'DKV').trim();
      const normP = rawProdi.toUpperCase().includes('KUL') ? 'Kuliner'
        : (rawProdi.toUpperCase().includes('HTL') || rawProdi.toUpperCase().includes('HOTEL') ? 'Perhotelan' : 'DKV');
      const regId = s.regId || s.noPendaftaran || ('SPMB-2027-' + String(s.no || (idx + 1)).padStart(3, '0'));

      return Object.assign({}, s, {
        regId: regId,
        nis: s.nis || regId,
        nama: nama,
        gender: s.gender || 'L',
        prodi: normP,
        smpAsal: s.smpAsal || s.sekolah || '-',
        telp: s.telp || s.wa || '-',
        totalBayar: totalByr,
        totalTagihan: totalTag,
        statusBayar: stBayar,
        ukuran: s.ukuran || 'M',
        statusSeragam: s.statusSeragam || (stBayar === 'Lunas' ? 'Siap Ambil' : (stBayar === 'Angsuran' ? 'Sebagian' : 'Belum Mengambil'))
      });
    }

    function initCalonStudentsList() {
      try {
        const receiptMap = {};
        try {
          const rawK = localStorage.getItem('smkm_kuitansi_list');
          const kList = rawK ? JSON.parse(rawK) : [];
          if (Array.isArray(kList)) {
            kList.forEach(k => {
              if (k && k.nama) {
                const kn = String(k.nama).trim().toLowerCase();
                receiptMap[kn] = (receiptMap[kn] || 0) + Number(k.bayar || k.total || k.nominal || k.totalMasuk || 0);
              }
            });
          }
        } catch (_) {}

        const parsed = readBestSpmbStudentsArray();
        calonStudentsList = parsed
          .filter(s => s && s.nama && !s.isDummy && !String(s.statusSiswa || '').toLowerCase().includes('mundur') && !(typeof isStudentDeleted === 'function' && isStudentDeleted(s.nama, s.regId, s.nis)))
          .map((s, idx) => mapSpmbRowToCalonStudent(s, idx, receiptMap));
      } catch (e) {
        calonStudentsList = [];
      }
      renderCalonSiswaTable();
      updateCalonBadgesAndKPI();
    }

    async function syncCalonSiswaFromCloud(showAlert) {
      if (window.SkemsaCloud && typeof window.SkemsaCloud.pullSingleKey === 'function' && window.SkemsaCloud.isConfigured() && navigator.onLine) {
        try {
          await window.SkemsaCloud.pullSingleKey('smkm_spmb_students_data');
          await window.SkemsaCloud.pullSingleKey('smkm_spmb_students');
          await window.SkemsaCloud.pullSingleKey('smkm_calon_siswa_2027');
          await window.SkemsaCloud.pullSingleKey('smkm_kuitansi_list');
          await window.SkemsaCloud.pullSingleKey('kesiswaan_raport_records_v1');
        } catch (_) {}
      }
      initCalonStudentsList();
      if (showAlert) {
        alert(`Sinkronisasi SPMB selesai! Ditemukan ${calonStudentsList.length} calon siswa baru.`);
      }
    }
    function saveCalonStudentsState() {
      try {
        localStorage.setItem('smkm_calon_siswa_2027', JSON.stringify(calonStudentsList));
        // CATATAN: Kesiswaan TIDAK menimpa smkm_spmb_students karena SPMB & Bendahara adalah SSOT data calon siswa & pembayaran.
      } catch (err) {
        console.warn("Gagal simpan calon siswa:", err);
      }
      updateCalonBadgesAndKPI();
    }

    function updateCalonBadgesAndKPI() {
      const total = calonStudentsList.length;
      const lunasCount = calonStudentsList.filter(s => (s.statusBayar || 'Lunas') === 'Lunas').length;
      const angsurCount = calonStudentsList.filter(s => (s.statusBayar || '') === 'Angsuran').length;
      const belumCount = calonStudentsList.filter(s => (s.statusBayar || '') === 'Belum Bayar').length;

      const badge = document.getElementById('badgeCountCalonSiswa');
      if (badge) badge.textContent = total;

      const kpiTot = document.getElementById('kpiCalonTotal');
      if (kpiTot) kpiTot.textContent = total;

      const kpiL = document.getElementById('kpiCalonLunas');
      if (kpiL) kpiL.textContent = lunasCount;

      const kpiA = document.getElementById('kpiCalonAngsuran');
      if (kpiA) kpiA.textContent = angsurCount;

      const kpiB = document.getElementById('kpiCalonBelum');
      if (kpiB) kpiB.textContent = belumCount;

const countKul = calonStudentsList.filter(s => normalizeProdi(s.prodi) === 'KUL').length;
      const countDkv = calonStudentsList.filter(s => normalizeProdi(s.prodi) === 'DKV').length;
      const countHtl = calonStudentsList.filter(s => normalizeProdi(s.prodi) === 'HTL').length;

      const elKul = document.getElementById('kpiCalonKuliner');
      if (elKul) elKul.textContent = countKul;
      const elDkv = document.getElementById('kpiCalonDKV');
      if (elDkv) elDkv.textContent = countDkv;
      const elHtl = document.getElementById('kpiCalonPerhotelan');
      if (elHtl) elHtl.textContent = countHtl;

      // Dashboard quick banner elements
      const dTot = document.getElementById('dashCalonTotalText');
      if (dTot) dTot.textContent = total;
      const dLun = document.getElementById('dashCalonLunasText');
      if (dLun) dLun.textContent = lunasCount + " Lunas";
      const dAng = document.getElementById('dashCalonAngsuranText');
      if (dAng) dAng.textContent = angsurCount + " Angsuran";
      const dBel = document.getElementById('dashCalonBelumText');
      if (dBel) dBel.textContent = belumCount + " Belum Bayar";
    }

    function renderCalonSiswaTable() {
      try { updateCalonBadgesAndKPI(); } catch(e) {}
      const tbody = document.getElementById('calonSiswaTableBody');
      if (!tbody) return;

      const fProdi = document.getElementById('filterCalonProdi')?.value || 'ALL';
      const fBayar = document.getElementById('filterCalonBayar')?.value || 'ALL';
      const fGender = document.getElementById('filterCalonGender')?.value || 'ALL';
      const searchQ = (document.getElementById('searchCalonInput')?.value || '').toLowerCase().trim();

      let filtered = calonStudentsList.filter(s => {
        if (fProdi !== 'ALL' && normalizeProdi(s.prodi) !== normalizeProdi(fProdi)) return false;
        if (fBayar !== 'ALL' && (s.statusBayar || 'Lunas') !== fBayar) return false;
        if (fGender !== 'ALL' && s.gender !== fGender) return false;
        if (searchQ) {
          const matchNis = String(s.nis).includes(searchQ);
          const matchNama = (s.nama || '').toLowerCase().includes(searchQ);
          const matchSmp = (s.smpAsal || '').toLowerCase().includes(searchQ);
          const matchTelp = (s.telp || '').includes(searchQ);
          if (!matchNis && !matchNama && !matchSmp && !matchTelp) return false;
        }
        return true;
      });

      const countFooter = document.getElementById('calonSiswaFooterCount');
      if (countFooter) countFooter.textContent = `Menampilkan ${filtered.length} dari ${calonStudentsList.length} Calon Siswa`;

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="11" class="text-center py-12 text-slate-400 italic">
              <i data-lucide="user-x" class="w-8 h-8 mx-auto text-slate-300 mb-2"></i>
              Tidak ada data calon siswa yang cocok dengan filter.
            </td>
          </tr>
        `;
        if (window.lucide) lucide.createIcons();
        return;
      }

      let html = '';
      filtered.forEach((s, idx) => {
        const stBayar = s.statusBayar || 'Lunas';
        let badgeBayar = 'bg-emerald-100 text-emerald-800 border-emerald-300';
        if (stBayar === 'Angsuran') badgeBayar = 'bg-amber-100 text-amber-800 border-amber-300';
        else if (stBayar === 'Belum Bayar') badgeBayar = 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse';

        const stSeragam = s.statusSeragam || 'Belum Mengambil';
        let badgeSeragam = 'bg-slate-100 text-slate-600 border-slate-200';
        if (stSeragam === 'Lengkap') badgeSeragam = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
        else if (stSeragam === 'Sebagian') badgeSeragam = 'bg-amber-100 text-amber-800 border-amber-300';

        html += `
          <tr class="hover:bg-emerald-50/30 transition border-b border-slate-100 text-xs">
            <td class="px-3 py-2.5 text-center text-slate-400">${idx + 1}</td>
            <td class="px-3 py-2.5 font-mono font-bold text-slate-800">${s.nis}</td>
            <td class="px-3 py-2.5 font-bold text-slate-900 whitespace-nowrap">
              ${s.nama}
              <span class="block text-[10px] font-normal text-slate-500">Calon Siswa Baru Kelas X</span>
            </td>
            <td class="px-2 py-2.5 text-center">
              <span class="px-1.5 py-0.5 rounded font-bold text-[10px] ${s.gender === 'P' ? 'bg-pink-100 text-pink-700' : 'bg-sky-100 text-sky-700'}">
                ${s.gender}
              </span>
            </td>
            <td class="px-3 py-2.5 font-semibold text-indigo-700 whitespace-nowrap">${s.prodi}</td>
            <td class="px-3 py-2.5 text-slate-700 whitespace-nowrap">${s.smpAsal || '-'}</td>
            <td class="px-3 py-2.5 font-mono text-slate-600 whitespace-nowrap">${s.telp || '-'}</td>
            <td class="px-3 py-2.5 text-center whitespace-nowrap">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeBayar}" title="Status Sah: Diverifikasi Kasir Bendahara SPMB (Read-Only)">
                <i data-lucide="shield-check" class="w-3 h-3 inline"></i> ${stBayar}
              </span>
            </td>
            <td class="px-3 py-2.5 text-center font-mono font-bold text-slate-700">
              <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">${s.ukuran || 'M'}</span>
            </td>
            <td class="px-3 py-2.5 text-center whitespace-nowrap">
              <span class="px-2 py-0.5 rounded text-[10px] border ${badgeSeragam}">
                ${stSeragam}
              </span>
            </td>
            <td class="px-3 py-2.5 text-center whitespace-nowrap space-x-1">
              <button onclick="kirimWhatsAppCalon(${s.nis})" class="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded border border-emerald-200 text-xs shadow-xs" title="Kirim Pesan WhatsApp">
                <i data-lucide="message-circle" class="w-3.5 h-3.5 inline"></i>
              </button>
              <button onclick="promosikanSatuCalon(${s.nis})" class="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded border border-purple-200 text-xs font-semibold shadow-xs" title="Promosikan ke Rombel Kelas X Aktif">
                <i data-lucide="graduation-cap" class="w-3.5 h-3.5 inline mr-1"></i>Definitif
              </button>
              <button onclick="deleteCalonSiswa(${s.nis})" class="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded border border-rose-200 text-xs shadow-xs" title="Hapus dari Pool Calon Siswa">
                <i data-lucide="trash-2" class="w-3.5 h-3.5 inline"></i>
              </button>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;
      if (window.lucide) lucide.createIcons();
    }

    function toggleCalonStatusBayar(nis) {
      alert("HAK AKSES KEUANGAN DILINDUNGI:\n\nStatus pembayaran siswa dikelola eksklusif oleh Kasir Bendahara di aplikasi SPMB & Kasir Bendahara.\n\nUntuk mencatat cicilan atau pelunasan, silakan lakukan transaksi kuitansi di modul Kasir Bendahara agar saldo 19 pos dan pembukuan resmi sinkron.");
    }

    function openModalTambahCalonSiswaManual() {
      const nextNis = 1100 + calonStudentsList.length + 1;
      const elNis = document.getElementById('calonInputNis');
      if (elNis) elNis.value = nextNis;
      const elNama = document.getElementById('calonInputNama');
      if (elNama) elNama.value = '';
      const elSmp = document.getElementById('calonInputSmp');
      if (elSmp) elSmp.value = '';
      const elTelp = document.getElementById('calonInputTelp');
      if (elTelp) elTelp.value = '';
      openModal('modalTambahCalonSiswaManual');
    }

    function simpanCalonSiswaManual() {
      const nisVal = parseInt(document.getElementById('calonInputNis')?.value);
      const namaVal = (document.getElementById('calonInputNama')?.value || '').trim();
      const genderVal = document.getElementById('calonInputGender')?.value || 'L';
      const prodiVal = document.getElementById('calonInputProdi')?.value || 'Kuliner';
      const smpVal = (document.getElementById('calonInputSmp')?.value || '').trim();
      const telpVal = (document.getElementById('calonInputTelp')?.value || '').trim();
      const bayarVal = document.getElementById('calonInputBayar')?.value || 'Lunas';
      const ukuranVal = document.getElementById('calonInputUkuran')?.value || 'M';

      if (isNaN(nisVal) || !namaVal) {
        alert('Harap lengkapi No. Registrasi / NIS dan Nama Siswa.');
        return;
      }

      const existing = calonStudentsList.find(s => s.nis === nisVal);
      if (existing) {
        alert(`NIS / No. Reg ${nisVal} sudah terdaftar atas nama "${existing.nama}".`);
        return;
      }

      calonStudentsList.push({
        nis: nisVal,
        nama: namaVal,
        gender: genderVal,
        prodi: prodiVal,
        smpAsal: smpVal,
        telp: telpVal,
        statusBayar: bayarVal,
        ukuran: ukuranVal,
        statusSeragam: 'Belum Mengambil'
      });

      saveCalonStudentsState();
      closeModal('modalTambahCalonSiswaManual');
      renderCalonSiswaTable();
      alert(`Calon siswa "${namaVal}" berhasil didaftarkan ke Pool Calon Siswa Baru TP 2026/2027.`);
    }

    function deleteCalonSiswa(nis) {
      const student = calonStudentsList.find(s => s.nis === nis);
      if (!student) return;

      if (!confirm(`Hapus calon siswa "${student.nama}" (NIS: ${student.nis}) dari Pool Prapenerimaan?`)) return;

      calonStudentsList = calonStudentsList.filter(s => s.nis !== nis);
      saveCalonStudentsState();
      renderCalonSiswaTable();
      alert(`Calon siswa "${student.nama}" berhasil dihapus.`);
    }

    function openModalImportCalonSiswa() {
      openModal('modalImportCalonSiswa');
    }

    function prosesImportCalonSiswaExcel(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.SheetNames[0];
          const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);

          if (!rows || rows.length === 0) {
            alert('File Excel kosong atau tidak ada data baris siswa.');
            return;
          }

          let added = 0;
          rows.forEach((r, idx) => {
            const nama = r['Nama'] || r['Nama Siswa'] || r['NAMA LENGKAP SISWA'] || r['Nama Lengkap'] || r['nama'];
            if (!nama) return;

            const nis = parseInt(r['NIS'] || r['No Registrasi'] || r['No'] || (1200 + calonStudentsList.length + idx));
            const genderRaw = r['Gender'] || r['L/P'] || r['JENIS KELAMIN'] || r['Jenis Kelamin'] || 'L';
            const gender = (String(genderRaw).toLowerCase().includes('p') || String(genderRaw).toLowerCase().includes('perempuan')) ? 'P' : 'L';
            const prodiRaw = r['Prodi'] || r['Program Studi'] || r['PIIHAN PROGRAM STUDY'] || r['PILIHAN JURUSAN'] || 'Kuliner';
            let prodi = 'Kuliner';
            if (String(prodiRaw).toUpperCase().includes('DKV')) prodi = 'DKV';
            else if (String(prodiRaw).toUpperCase().includes('HOTEL')) prodi = 'Perhotelan';

            const smp = r['SMP Asal'] || r['Asal Sekolah'] || r['NAMA SEKOLAH SMP/MTS'] || '-';
            const telp = r['No HP'] || r['No WA'] || r['NOMOR HANDPHONE SISWA'] || '';
            const bayarRaw = r['Status Bayar'] || r['Form Pembayaran Siswa'] || 'Lunas';
            let bayar = 'Lunas';
            if (String(bayarRaw).toLowerCase().includes('angsur') || String(bayarRaw).toLowerCase().includes('dp')) bayar = 'Angsuran';
            else if (String(bayarRaw).toLowerCase().includes('belum')) bayar = 'Belum Bayar';

            calonStudentsList.push({
              nis: nis,
              nama: nama,
              gender: gender,
              prodi: prodi,
              smpAsal: smp,
              telp: telp,
              statusBayar: bayar,
              ukuran: 'M',
              statusSeragam: 'Belum Mengambil'
            });
            added++;
          });

          saveCalonStudentsState();
          closeModal('modalImportCalonSiswa');
          renderCalonSiswaTable();
          alert(`Berhasil mengimpor ${added} calon siswa baru dari Excel.`);
        } catch (err) {
          alert('Gagal memproses file Excel: ' + err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    }

    function prosesPasteCalonSiswa() {
      const text = (document.getElementById('pasteCalonTextarea')?.value || '').trim();
      if (!text) {
        alert('Silakan tempel baris data siswa terlebih dahulu.');
        return;
      }

      const lines = text.split('\n');
      let count = 0;
      lines.forEach((line, idx) => {
        const parts = line.split('\t').map(p => p.trim());
        if (parts.length >= 2) {
          const nis = parseInt(parts[0]) || (1300 + calonStudentsList.length + idx);
          const nama = parts[1];
          const gender = (parts[2] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L';
          const prodi = parts[3] || 'Kuliner';
          const smp = parts[4] || '-';
          const telp = parts[5] || '';
          const bayar = parts[6] || 'Lunas';

          calonStudentsList.push({
            nis: nis,
            nama: nama,
            gender: gender,
            prodi: prodi,
            smpAsal: smp,
            telp: telp,
            statusBayar: bayar,
            ukuran: 'M',
            statusSeragam: 'Belum Mengambil'
          });
          count++;
        }
      });

      if (count > 0) {
        saveCalonStudentsState();
        closeModal('modalImportCalonSiswa');
        renderCalonSiswaTable();
        alert(`Berhasil menambahkan ${count} calon siswa baru.`);
      } else {
        alert('Format baris tidak terbaca. Pastikan dipisahkan oleh karakter Tab.');
      }
    }

    function openModalPromosiDefinitif() {
      openModal('modalPromosiDefinitif');
    }

    function eksekusiPromosiDefinitif() {
      const mode = document.getElementById('promosiKriteriaSelect')?.value || 'LUNAS_ONLY';
      let eligible = [];

      if (mode === 'LUNAS_ONLY') {
        eligible = calonStudentsList.filter(s => s.statusBayar === 'Lunas');
      } else if (mode === 'LUNAS_DAN_DP') {
        eligible = calonStudentsList.filter(s => s.statusBayar === 'Lunas' || s.statusBayar === 'Angsuran');
      } else {
        eligible = [...calonStudentsList];
      }

      if (eligible.length === 0) {
        alert('Tidak ada calon siswa yang memenuhi kriteria untuk dipromosikan.');
        return;
      }

      let promotedCount = 0;
      eligible.forEach(s => {
        const existing = masterStudents.find(m => m.nis === s.nis);
        if (!existing) {
          const targetKelas = s.gender === 'P' ? 'XA' : 'XB';
          masterStudents.push({
            nis: s.nis,
            nama: s.nama,
            kelas: targetKelas,
            prodi: normalizeProdi(s.prodi),
            saldoAwal: 1000,
            plus: 0,
            minus: 0,
            status: "aktif",
            telp: s.telp || ''
          });
          promotedCount++;
        }
      });

      saveMasterStudentsToLocalStorage();
      closeModal('modalPromosiDefinitif');
      renderDatabaseStudents();
      renderDashboardView();
      populateDropdowns();

      alert(`Selamat! Sebanyak ${promotedCount} calon siswa telah resmi dipromosikan ke Rombel Kelas X Aktif (XA/XB) dengan saldo awal 1.000 Poin Merit.`);
    }

    function promosikanSatuCalon(nis) {
      const student = calonStudentsList.find(s => s.nis === nis);
      if (!student) return;

      const existing = masterStudents.find(m => m.nis === student.nis);
      if (existing) {
        alert(`Siswa "${student.nama}" (NIS: ${student.nis}) sudah ada di Database Pokok Siswa.`);
        return;
      }

      const targetKelas = student.gender === 'P' ? 'XA' : 'XB';
      masterStudents.push({
        nis: student.nis,
        nama: student.nama,
        kelas: targetKelas,
        prodi: normalizeProdi(student.prodi),
        saldoAwal: 1000,
        plus: 0,
        minus: 0,
        status: "aktif",
        telp: student.telp || ''
      });

      saveMasterStudentsToLocalStorage();
      renderDatabaseStudents();
      renderDashboardView();
      populateDropdowns();

      alert(`Siswa "${student.nama}" berhasil dipromosikan ke Kelas ${targetKelas} aktif.`);
    }

        function confirmResetCalonSiswa() {
      if (!confirm('YAKIN INGIN MENGOSONGKAN POOL CALON SISWA BARU?\n\nSeluruh data calon pendaftar di pool ini akan dihapus menjadi 0 siswa. Database pokok siswa aktif tidak terpengaruh.')) return;

      calonStudentsList = [];
      try {
        localStorage.setItem('smkm_calon_siswa_2027', JSON.stringify([]));
        localStorage.setItem('smkm_spmb_students', JSON.stringify([]));
      } catch (e) {}
      saveCalonStudentsState();
      renderCalonSiswaTable();
      alert('Pool calon siswa baru telah dikosongkan (0 siswa).');
    }

    // Fungsi sinkronisasi bersih langsung dari SPMB
    function sinkronBersihDariSpmb() {
      try {
        const raw = localStorage.getItem('smkm_spmb_students') || localStorage.getItem('smkm_spmb_students_data');
        if (!raw) {
          alert('Belum ada data ekspor yang dikirim dari aplikasi SPMB.\nSilakan buka SPMB dan klik tombol "Ekspor ke Kesiswaan".');
          return;
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          calonStudentsList = parsed.filter(s => s && s.nama && !s.isDummy && !(typeof isStudentDeleted === 'function' && isStudentDeleted(s.nama, s.regId, s.nis)));
          saveCalonStudentsState();
          renderCalonSiswaTable();
          alert(`Sinkronisasi berhasil! Sebanyak ${calonStudentsList.length} siswa resmi SPMB telah dimuat tanpa data dummy.`);
        }
      } catch (err) {
        alert('Gagal sinkron dari SPMB: ' + err.message);
      }
    }

    // Fungsi bersihkan siswa dummy dari master students kesiswaan jika sebelumnya sempat terlanjur diimpor
    function bersihkanDummyDariMasterStudents() {
      const sebelum = masterStudents.length;
      masterStudents = masterStudents.filter(s => !s.isDummy);
      const dihapus = sebelum - masterStudents.length;
      if (dihapus > 0) {
        saveMasterStudentsToLocalStorage();
        renderDatabaseStudents();
        renderDashboardView();
        populateDropdowns();
        alert(`Berhasil membersihkan ${dihapus} siswa dummy dari Database Kesiswaan!`);
      } else {
        alert('Database Kesiswaan sudah bersih (tidak ada siswa dummy).');
      }
    }

    function exportCalonSiswaToExcel() {
      if (typeof XLSX === 'undefined') {
        alert('Library SheetJS belum siap.');
        return;
      }

      const exportData = calonStudentsList.map((s, idx) => ({
        "No": idx + 1,
        "No Registrasi / NIS": s.nis,
        "Nama Siswa": s.nama,
        "Jenis Kelamin": s.gender === 'L' ? 'Laki-laki' : 'Perempuan',
        "Program Studi Pilihan": s.prodi,
        "SMP / MTs Asal": s.smpAsal || '-',
        "No. WhatsApp": s.telp || '-',
        "Status Pembayaran": s.statusBayar || 'Lunas',
        "Request Ukuran": s.ukuran || 'M',
        "Status Seragam": s.statusSeragam || 'Belum Mengambil'
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Calon_Siswa_2026_2027");
      XLSX.writeFile(wb, "POOL_CALON_SISWA_BARU_SMKM_2026_2027.xlsx");
    }

    function exportCalonSiswaUntukSeragam() {
      saveCalonStudentsState();
      const list = calonStudentsList || [];
      if (list.length === 0) {
        alert('Belum ada data calon siswa untuk diekspor.');
        return;
      }
      const payload = {
        source: 'SPMB_KESISWAAN_SMKM',
        tahunAjaran: '2026/2027',
        exportedAt: new Date().toISOString(),
        totalStudents: list.length,
        students: list.map(s => ({
          nis: s.nis,
          nama: s.nama,
          gender: s.gender || 'L',
          kelas: s.kelas || 'X',
          prodi: s.prodi || 'DKV',
          telp: s.telp || '',
          statusBayar: s.statusBayar || 'Lunas',
          totalBayar: s.totalBayar || 0,
          kategori: 'Siswa Baru (2026/2027)',
          requestUkuran: s.requestUkuran || 'M',
          catatan: s.catatan || ''
        }))
      };
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
      const a = document.createElement('a');
      const tgl = new Date().toISOString().split('T')[0];
      a.setAttribute('href', dataStr);
      a.setAttribute('download', `SYNC_SISWA_SPMB_KE_SERAGAM_${tgl}.json`);
      document.body.appendChild(a);
      a.click();
      a.remove();
      alert(`File sinkronisasi berisi ${list.length} data calon siswa berhasil diunduh!\n\nKirimkan file ini ke Laptop Tim Seragam (via WhatsApp atau Flashdisk).`);
    }

    function importUpdateDariGudangSeragam(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const data = JSON.parse(e.target.result);
          const incomingStudents = data.students || (Array.isArray(data) ? data : []);
          if (!Array.isArray(incomingStudents) || incomingStudents.length === 0) {
            alert('Format file update gudang seragam tidak valid atau data kosong.');
            return;
          }
          let matchedCount = 0;
          incomingStudents.forEach(upd => {
            const student = calonStudentsList.find(s => 
              (upd.nis && String(s.nis).trim() === String(upd.nis).trim()) ||
              (upd.nama && s.nama && s.nama.trim().toLowerCase() === upd.nama.trim().toLowerCase())
            );
            if (student) {
              student.statusSeragam = upd.statusSeragam || student.statusSeragam;
              student.seragamDiambilCount = upd.seragamDiambilCount !== undefined ? upd.seragamDiambilCount : student.seragamDiambilCount;
              student.kekuranganItem = upd.kekuranganItem || student.kekuranganItem;
              student.tglSerahTerima = upd.tglSerahTerima || student.tglSerahTerima;
              matchedCount++;
            }
          });
          saveCalonStudentsState();
          renderCalonSiswaTable();
          alert(`Berhasil memperbarui status pembagian seragam untuk ${matchedCount} siswa dari data Gudang!`);
        } catch(err) {
          alert('Gagal memproses file update gudang: ' + err.message);
        }
      };
      reader.readAsText(file);
    }

    function bukaDanSyncSistemSeragam() {
      saveCalonStudentsState();
      const confirmed = confirm("Data Calon Siswa Baru telah disinkronkan ke memori Sistem Seragam.\n\nApakah Anda ingin membuka Aplikasi Sistem Seragam sekarang?");
      if (confirmed) {
        window.open("../sistem-seragam/index.html", "_blank");
      }
    }

    function kirimWhatsAppCalon(nis) {
      const student = calonStudentsList.find(s => s.nis === nis);
      if (!student) return;

      let phone = (student.telp || '').replace(/[^0-9]/g, '');
      if (phone.startsWith('0')) phone = '62' + phone.substring(1);
      if (!phone) {
        alert('Nomor WhatsApp belum terdaftar.');
        return;
      }

      const msg = `Halo ${student.nama},\nKami dari Kesiswaan SMK Muhammadiyah Denpasar menginformasikan bahwa data pendaftaran Anda untuk TP 2026/2027 Program Studi ${student.prodi} telah terverifikasi dengan status pembayaran: *${student.statusBayar}*.\n\nUntuk pengambilan dan pengukuran seragam sekolah, silakan datang ke Ruang Logistik Seragam dengan menunjukkan bukti pendaftaran ini. Terima kasih!`;
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
    }

    // SINKRONISASI DUA ARAH REAL-TIME (STORAGE EVENT)
    window.addEventListener('storage', function(e) {
      if (!e || !e.key) return;
      if (e.key === 'smkm_spmb_students_data' || e.key === 'smkm_spmb_students' || e.key === 'smkm_calon_siswa_2027' || e.key === 'smkm_kuitansi_list' || e.key === 'smkm_deleted_students') {
        try {
          initCalonStudentsList();
          renderCalonSiswaTable();
          renderDashboardView();
        } catch(err) {
          console.warn('Realtime sync kesiswaan error:', err);
        }
      }
    });

    // Global exposure untuk inline onclick handlers
    window.switchTab = switchTab;
    window.openModal = openModal;
    window.closeModal = closeModal;
    window.selectLoginRole = selectLoginRole;
    window.openStudentDetailModal = openStudentDetailModal;
    window.filterDatabaseCategory = filterDatabaseCategory;
    window.renderDatabaseStudents = renderDatabaseStudents;
    window.renderCalonSiswaTable = renderCalonSiswaTable;
    window.toggleCalonStatusBayar = toggleCalonStatusBayar;
    window.promosikanSatuCalon = promosikanSatuCalon;
    window.kirimWhatsAppCalon = kirimWhatsAppCalon;
    window.deleteCalonSiswa = deleteCalonSiswa;

    function setupKesiswaanNavListeners() {
      try {
        const navBtns = document.querySelectorAll('#mainNavTabs button, button[id^="tab-btn-"]');
        navBtns.forEach(btn => {
          btn.style.cursor = 'pointer';
          btn.style.pointerEvents = 'auto';
          btn.onclick = function(e) {
            const id = btn.id || '';
            const tab = id.replace('tab-btn-', '');
            if (tab) switchTab(tab);
          };
        });

        // Pastikan modal tertutup aman di awal
        const modals = document.querySelectorAll('[id^="modal"], [id$="Modal"]');
        modals.forEach(m => {
          if (!m.classList.contains('flex')) {
            m.classList.add('hidden');
            m.style.display = 'none';
            m.style.pointerEvents = 'none';
          }
        });
      } catch (e) {
        console.warn('Error setupKesiswaanNavListeners:', e);
      }
    }
    window.setupKesiswaanNavListeners = setupKesiswaanNavListeners;

    // =========================================================================
    // MODUL PENGAWASAN BK, STATUS SP1/SP2 EDITABLE, CATATAN KHUSUS & UPLOAD FILE BK
    // =========================================================================
    const BK_RECORDS_KEY = 'smkm_kesiswaan_bk_records_v1';

    function loadBkStudentRecords() {
      try {
        const raw = localStorage.getItem(BK_RECORDS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch (e) {}
      return {};
    }

    function saveBkStudentRecords(store) {
      try {
        localStorage.setItem(BK_RECORDS_KEY, JSON.stringify(store));
      } catch (e) {
        alert('Penyimpanan browser penuh! Hapus beberapa lampiran file berukuran besar lalu coba lagi.');
      }
    }

    function resolvePengawasanStatus(saldo, manualStatus, thPeng, thSp1, thSp2, thSp3) {
      let autoLabel = 'Pengawasan BK';
      let badge = 'bg-amber-100 text-amber-800 border-amber-300';
      if (saldo <= thSp3) {
        autoLabel = 'SP 3 / Pembinaan Khusus';
        badge = 'bg-rose-200 text-rose-950 border-rose-400';
      } else if (saldo <= thSp2) {
        autoLabel = 'SP 2 & Panggilan Ortu';
        badge = 'bg-orange-100 text-orange-900 border-orange-300';
      } else if (saldo <= thSp1) {
        autoLabel = 'SP 1 & Panggilan Ortu';
        badge = 'bg-rose-100 text-rose-800 border-rose-300';
      } else if (saldo > thPeng) {
        autoLabel = 'Catatan BK';
        badge = 'bg-indigo-100 text-indigo-800 border-indigo-300';
      }

      if (manualStatus && manualStatus !== 'auto') {
        if (manualStatus.includes('SP 3')) badge = 'bg-rose-200 text-rose-950 border-rose-400';
        else if (manualStatus.includes('SP 2')) badge = 'bg-orange-100 text-orange-900 border-orange-300';
        else if (manualStatus.includes('SP 1')) badge = 'bg-rose-100 text-rose-800 border-rose-300';
        else if (manualStatus === 'Aman') badge = 'bg-emerald-100 text-emerald-800 border-emerald-300';
        else badge = 'bg-amber-100 text-amber-800 border-amber-300';
      }
      return { autoLabel, badge };
    }

    function quickChangePengawasanStatus(nis, newStatus) {
      const store = loadBkStudentRecords();
      if (!store[nis]) store[nis] = { manualStatus: 'auto', pembina: '', catatan: '', files: [] };
      store[nis].manualStatus = newStatus;
      store[nis].updatedAt = new Date().toISOString();
      saveBkStudentRecords(store);
      renderDashboardView();
      if (window.lucide) lucide.createIcons();
    }

    let currentEditingBkFiles = [];

    function openModalCatatanBk(nis) {
      const st = (masterStudents || []).find(x => String(x.nis) === String(nis));
      if (!st) return;
      const saldo = st.saldoAwal + st.plus + st.minus;
      const store = loadBkStudentRecords();
      const rec = store[nis] || { manualStatus: 'auto', pembina: '', catatan: '', files: [] };

      document.getElementById('bkModalNis').value = st.nis;
      document.getElementById('bkModalTitle').textContent = `Catatan BK: ${st.nama}`;
      document.getElementById('bkModalSub').textContent = `NIS: ${st.nis} • Kelas: ${st.kelas} • Sisa Poin: ${saldo}`;
      document.getElementById('bkModalStatus').value = rec.manualStatus || 'auto';
      document.getElementById('bkModalPembina').value = rec.pembina || '';
      document.getElementById('bkModalCatatan').value = rec.catatan || '';
      currentEditingBkFiles = Array.isArray(rec.files) ? JSON.parse(JSON.stringify(rec.files)) : [];
      renderBkFilesList();
      openModal('modalCatatanBkSiswa');
      if (window.lucide) lucide.createIcons();
    }

    function renderBkFilesList() {
      const box = document.getElementById('bkFilesList');
      if (!box) return;
      if (!currentEditingBkFiles || currentEditingBkFiles.length === 0) {
        box.innerHTML = '<div class="text-[11px] text-slate-400 italic">Belum ada file lampiran kerjasama BK yang diunggah.</div>';
        return;
      }
      box.innerHTML = currentEditingBkFiles.map((f, idx) => `
        <div class="flex items-center justify-between gap-2 p-2 bg-white rounded-xl border border-slate-200">
          <div class="min-w-0 flex-1">
            <div class="font-bold text-slate-800 text-[11px] truncate">${f.name}</div>
            <div class="text-[9.5px] text-slate-400">${f.uploadedAt || ''} &bull; ${f.sizeKb || 0} KB</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" onclick="downloadBkFile(${idx})" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold">Unduh</button>
            <button type="button" onclick="deleteBkFile(${idx})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold">Hapus</button>
          </div>
        </div>
      `).join('');
    }

    function handleBkFileUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran file maksimal 2 MB agar tersimpan aman di browser.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = ev => {
        currentEditingBkFiles.push({
          name: file.name,
          type: file.type || 'application/octet-stream',
          sizeKb: Math.max(1, Math.round(file.size / 1024)),
          uploadedAt: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
          dataUrl: ev.target.result
        });
        renderBkFilesList();
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    }

    function downloadBkFile(idx) {
      const f = currentEditingBkFiles[idx];
      if (!f || !f.dataUrl) return;
      const a = document.createElement('a');
      a.href = f.dataUrl;
      a.download = f.name || 'lampiran-bk';
      a.click();
    }

    function deleteBkFile(idx) {
      if (!confirm('Hapus lampiran file ini?')) return;
      currentEditingBkFiles.splice(idx, 1);
      renderBkFilesList();
    }

    function saveCatatanBkSiswa() {
      const nis = document.getElementById('bkModalNis').value;
      if (!nis) return;
      const store = loadBkStudentRecords();
      store[nis] = {
        manualStatus: document.getElementById('bkModalStatus').value || 'auto',
        pembina: document.getElementById('bkModalPembina').value.trim(),
        catatan: document.getElementById('bkModalCatatan').value.trim(),
        files: currentEditingBkFiles,
        updatedAt: new Date().toISOString()
      };
      saveBkStudentRecords(store);
      closeModal('modalCatatanBkSiswa');
      renderDashboardView();
      if (window.lucide) lucide.createIcons();
      alert('Catatan khusus & berkas BK siswa berhasil disimpan!');
    }

    function onStudentStatusPresetChange(nis, val) {
      const s = (masterStudents || []).find(x => String(x.nis) === String(nis));
      if (!s) return;
      s.statusPreset = val;
      if (val === 'custom' && !s.customStatusText) {
        const input = prompt(`Masukkan teks status kustom untuk ${s.nama}:`, 'AMAN / NAIK SEMESTER');
        if (input !== null && input.trim()) {
          s.customStatusText = input.trim();
        } else {
          s.statusPreset = 'auto';
        }
      }
      if (typeof saveAllStateToLocalStorage === 'function') saveAllStateToLocalStorage();
      renderDatabaseStudents();
      if (typeof renderDocumentPreview === 'function') renderDocumentPreview();
    }

    function onStudentCustomStatusInput(nis, val) {
      const s = (masterStudents || []).find(x => String(x.nis) === String(nis));
      if (!s) return;
      s.statusPreset = 'custom';
      s.customStatusText = String(val || '').trim();
      if (typeof saveAllStateToLocalStorage === 'function') saveAllStateToLocalStorage();
      if (typeof renderDocumentPreview === 'function') renderDocumentPreview();
    }

    function editStudentCustomStatusText(nis) {
      const s = (masterStudents || []).find(x => String(x.nis) === String(nis));
      if (!s) return;
      const cur = s.customStatusText || (s.statusPreset && s.statusPreset !== 'auto' ? s.statusPreset : 'AMAN / NAIK SEMESTER');
      const val = prompt(`Edit teks keterangan status untuk ${s.nama}:\n(Kosongkan untuk kembali ke perhitungan poin otomatis)`, cur);
      if (val === null) return;
      if (!val.trim()) {
        s.statusPreset = 'auto';
        s.customStatusText = '';
      } else {
        s.statusPreset = 'custom';
        s.customStatusText = val.trim();
      }
      if (typeof saveAllStateToLocalStorage === 'function') saveAllStateToLocalStorage();
      renderDatabaseStudents();
      if (typeof renderDocumentPreview === 'function') renderDocumentPreview();
    }

    window.onStudentStatusPresetChange = onStudentStatusPresetChange;
    window.onStudentCustomStatusInput = onStudentCustomStatusInput;
    window.editStudentCustomStatusText = editStudentCustomStatusText;
    window.quickChangePengawasanStatus = quickChangePengawasanStatus;
    window.openModalCatatanBk = openModalCatatanBk;
    window.handleBkFileUpload = handleBkFileUpload;
    window.downloadBkFile = downloadBkFile;
    window.deleteBkFile = deleteBkFile;
    window.saveCatatanBkSiswa = saveCatatanBkSiswa;

    function initKesiswaanApp() {
      initCalonStudentsList();
      try { loadAllStateFromLocalStorage(); } catch(e) { console.warn(e); }
      try { recalculateAllStudentsFromKatalog(); } catch(e) { console.warn(e); }
      // Sync jumlah anggota ekskul WAJIB ke jumlah siswa aktif sesungguhnya
      (function syncWajibAnggota() {
        if (Array.isArray(masterEkskulList)) {
          masterEkskulList.forEach(e => { if (String(e.sifat || '').toUpperCase() === 'WAJIB') { e.wajibTingkat = getEkskulWajibTingkat(e); e.anggota = getEkskulMembers(e).length; } });
        }
      })();
      try { populateDropdowns(); } catch(e){}
      try { renderDashboardView(); } catch(e){}
      try { renderDatabaseStudents(); } catch(e){}
      try { renderPoinLogTable(); } catch(e){}
      try { renderKatalogPoinTable(); } catch(e){}
      try { renderEkskulTable(); } catch(e){}
      try { renderEkskulPilihanTable(); } catch(e){}
      try { renderTracerAlumniTable(); } catch(e){}
      try { renderDocumentPreview(); } catch(e){}
      try { if (window.lucide) lucide.createIcons(); } catch(e){}
      setupKesiswaanNavListeners();
      syncCalonSiswaFromCloud(false);
    }

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', initKesiswaanApp);
    } else {
      initKesiswaanApp();
    }
