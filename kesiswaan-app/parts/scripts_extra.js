    // ==========================================
    // PENGATURAN PROFIL SEKOLAH & TAHUN AJARAN
    // ==========================================
    const DEFAULT_SCHOOL_SETTINGS = {
      namaSekolah: "SMK MUHAMMADIYAH DENPASAR",
      npsn: "69587343",
      akreditasi: "A (UNGGUL)",
      tahunAjaran: "2026/2027",
      semester: "Ganjil",
      alamat: "Jl. Batukaru No. 44 Pemecutan, Denpasar Barat",
      kota: "Denpasar",
      telp: "(0361) 422615",
      email: "smkmuhammadiyah.dps@gmail.com",
      kepalaSekolah: "DM. Edy Suprayitno, S.Pd.,Gr.",
      nbmKepsek: "1.197.982",
      kaurKesiswaan: "Ronny Irvano, S.Kom.",
      nbmKaur: "1.624.125",
      sp1Threshold: 700,
      sp2Threshold: 500,
      sp3Threshold: 300,
      batasPoinAman: 1000
    };

    let schoolSettings = Object.assign({}, DEFAULT_SCHOOL_SETTINGS);

    // Variabel SP yang bisa diedit langsung
    let spCustomSettings = {
      nomorSp: "",
      hariTanggal: "Senin, 02 November 2026",
      waktu: "Pukul 09.00 WITA - Selesai",
      tempat: "Ruang Bimbingan Konseling (BK) SMK Muhammadiyah Denpasar",
      catatanTambahan: ""
    };

    function loadSchoolSettings() {
      try {
        const raw = localStorage.getItem('kesiswaan_school_settings');
        if (raw) {
          const parsed = JSON.parse(raw);
          schoolSettings = Object.assign({}, DEFAULT_SCHOOL_SETTINGS, parsed);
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
        const elTA = document.getElementById('metaTA');
        if (elTA) elTA.textContent = schoolSettings.tahunAjaran || DEFAULT_SCHOOL_SETTINGS.tahunAjaran;
        const elSem = document.getElementById('metaSemester');
        if (elSem) elSem.textContent = schoolSettings.semester || DEFAULT_SCHOOL_SETTINGS.semester;

        const elDashTA = document.getElementById('dashTahunAjaranText');
        if (elDashTA) elDashTA.textContent = `Tahun Ajaran ${schoolSettings.tahunAjaran || '2026/2027'} • Semester ${schoolSettings.semester || 'Ganjil'} • NPSN: ${schoolSettings.npsn || '69587343'}`;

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
      schoolSettings.semester = document.getElementById('cfgSemester').value || 'Ganjil';
      schoolSettings.alamat = document.getElementById('cfgAlamat').value.trim() || DEFAULT_SCHOOL_SETTINGS.alamat;
      schoolSettings.telp = document.getElementById('cfgTelp').value.trim() || DEFAULT_SCHOOL_SETTINGS.telp;
      schoolSettings.kepalaSekolah = document.getElementById('cfgKepalaSekolah').value.trim() || DEFAULT_SCHOOL_SETTINGS.kepalaSekolah;
      schoolSettings.nbmKepsek = document.getElementById('cfgNbmKepsek').value.trim() || DEFAULT_SCHOOL_SETTINGS.nbmKepsek;
      schoolSettings.kaurKesiswaan = document.getElementById('cfgKaurKesiswaan').value.trim() || DEFAULT_SCHOOL_SETTINGS.kaurKesiswaan;
      schoolSettings.nbmKaur = document.getElementById('cfgNbmKaur').value.trim() || DEFAULT_SCHOOL_SETTINGS.nbmKaur;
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

    function loadKatalogFromLocalStorage() {
      try {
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
      document.getElementById('dtlNik').textContent = s.nik || '-';
      document.getElementById('dtlKelas').textContent = s.kelas || '-';
      document.getElementById('dtlProdi').textContent = s.prodi || '-';
      document.getElementById('dtlGender').textContent = s.gender || (s.nama && (s.nama.toLowerCase().includes('putri') || s.nama.toLowerCase().includes('dewi') || s.nama.toLowerCase().includes('aisyah')) ? 'Perempuan' : 'Laki-laki');
      document.getElementById('dtlTtl').textContent = s.ttl || (s.tempatLahir ? `${s.tempatLahir}, ${s.tanggalLahir || ''}` : 'Denpasar, Bali');
      document.getElementById('dtlTelp').textContent = s.telp || '-';
      document.getElementById('dtlEmail').textContent = s.email || '-';
      document.getElementById('dtlAlamat').textContent = s.alamat || 'Denpasar, Bali';
      document.getElementById('dtlSmp').textContent = s.smpAsal || 'SMP / MTs Denpasar';
      document.getElementById('dtlAyah').textContent = s.namaAyah || '-';
      document.getElementById('dtlTelpAyah').textContent = s.telpAyah || '-';
      document.getElementById('dtlIbu').textContent = s.namaIbu || '-';
      document.getElementById('dtlTelpIbu').textContent = s.telpIbu || '-';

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
    // CETAK KARTU TANDA PELAJAR
    // ==========================================
    function openPrintCardModal(nis) {
      const s = masterStudents.find(x => x.nis.toString() === nis.toString());
      if (!s) return;
      currentDetailNis = s.nis;

      document.getElementById('cardSchoolName').textContent = schoolSettings.namaSekolah;
      document.getElementById('cardNpsn').textContent = schoolSettings.npsn;
      document.getElementById('cardAkreditasi').textContent = schoolSettings.akreditasi;
      document.getElementById('cardKepsek').textContent = `( ${schoolSettings.kepalaSekolah} )`;
      document.getElementById('cardNbmKepsek').textContent = schoolSettings.nbmKepsek;

      document.getElementById('cardStudentNama').textContent = s.nama;
      document.getElementById('cardStudentNis').textContent = s.nis;
      document.getElementById('cardStudentNisn').textContent = s.nisn || '-';
      
      let prodiText = s.prodi;
      if (s.prodi === 'DKV') prodiText = "Desain Komunikasi Visual (DKV)";
      else if (s.prodi === 'KUL') prodiText = "Kuliner / Tata Boga (KUL)";
      else if (s.prodi === 'PH' || s.prodi === 'HTL') prodiText = "Perhotelan (PH)";
      document.getElementById('cardStudentProdi').textContent = prodiText;

      document.getElementById('cardStudentTtl').textContent = s.ttl || (s.tempatLahir ? `${s.tempatLahir}, ${s.tanggalLahir || ''}` : 'Denpasar, Bali');
      document.getElementById('cardStudentAlamat').textContent = s.alamat || 'Denpasar, Bali';

      const cardImg = document.getElementById('cardStudentPhoto');
      if (cardImg) {
        cardImg.src = s.foto || "logo-smk-300.png";
      }

      openModal('modalPrintStudentCard');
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
        localStorage.setItem('kesiswaan_master_students', JSON.stringify(masterStudents));
      } catch (e) {}
    }

    function sanitizeStudentList(list) {
      if (!Array.isArray(list)) return [];
      return list.map((s, idx) => {
        return {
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
        };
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

    function saveStateToLocalStorage() {
      saveMasterStudentsToLocalStorage();
      saveKatalogToLocalStorage();
      try {
        localStorage.setItem('kesiswaan_poin_history', JSON.stringify(poinLogHistory));
        localStorage.setItem('kesiswaan_school_settings', JSON.stringify(schoolSettings));
      } catch (e) {}
    }

    function loadAllStateFromLocalStorage() {
      loadSchoolSettings();
      loadKatalogFromLocalStorage();
      loadMasterStudentsFromLocalStorage();
      try {
        const rawLogs = localStorage.getItem('kesiswaan_poin_history');
        if (rawLogs) {
          const parsed = JSON.parse(rawLogs);
          if (Array.isArray(parsed) && parsed.length > 0) poinLogHistory = parsed;
        }
      } catch (e) {}
    }

    function openModalAddEkskulSiswa() {
      const namaSiswa = prompt("Masukkan Nama / NIS Siswa:");
      if (!namaSiswa) return;
      const ekskul = prompt("Pilih Ekstrakurikuler Pilihan (Food Carving / Seni Tari / Jurnalistik):", "Food Carving & Seni Kuliner");
      if (!ekskul) return;
      alert(`Siswa "${namaSiswa}" berhasil didaftarkan ke ekstrakurikuler "${ekskul}"!`);
    }
