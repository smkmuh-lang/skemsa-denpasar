    // ==========================================
    // 2. MODAL & UI CONTROLLERS
    // ==========================================

    function openModal(id) {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    }

    function selectLoginRole(role) {
      currentRole = role;
      closeModal('loginOverlay');
      updateUserRoleUI();
      renderDashboardView();
      renderDatabaseStudents();
      renderPoinLogTable();
    }

    function openLoginOverlay() {
      openModal('loginOverlay');
    }

    function updateUserRoleUI() {
      const lbl = document.getElementById('currentUserLabel');
      const bdg = document.getElementById('headerRoleBadge');
      if (!lbl || !bdg) return;

      const map = {
        'kesiswaan': { label: schoolSettings.kaurKesiswaan, badge: 'KESISWAAN', color: 'bg-slate-200 text-slate-700' },
        'bk': { label: 'Guru Bimbingan Konseling (BK)', badge: 'BK', color: 'bg-amber-100 text-amber-800' },
        'piket': { label: 'Guru Piket Sekolah', badge: 'PIKET', color: 'bg-rose-100 text-rose-800' },
        'kepsek': { label: schoolSettings.kepalaSekolah, badge: 'KEPALA SEKOLAH', color: 'bg-emerald-100 text-emerald-800' },
        'admin': { label: 'Super Administrator', badge: 'SUPER ADMIN', color: 'bg-purple-100 text-purple-800' }
      };

      const info = map[currentRole] || map['kesiswaan'];
      lbl.textContent = info.label;
      bdg.textContent = info.badge;
      bdg.className = `text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${info.color}`;
    }

    function applySchoolSettingsUI() {
      const elHdr = document.getElementById('hdrSchoolName');
      if (elHdr) elHdr.textContent = schoolSettings.namaSekolah;

      const elSub = document.getElementById('hdrSchoolSub');
      if (elSub) {
        elSub.textContent = `${schoolSettings.akreditasi} • NPSN: ${schoolSettings.npsn} • Merit System & Disiplin Karakter`;
      }

      const elDashYear = document.getElementById('dashBannerYear');
      if (elDashYear) {
        elDashYear.textContent = `Tahun Ajaran ${schoolSettings.tahunAjaran} • Semester ${schoolSettings.semester}`;
      }

      const elDashName = document.getElementById('dashBannerSchoolName');
      if (elDashName) {
        elDashName.textContent = `DASHBOARD KESISWAAN ${schoolSettings.namaSekolah}`;
      }

      const elFootName = document.getElementById('footerSchoolName');
      if (elFootName) elFootName.textContent = schoolSettings.namaSekolah;

      const elFootInfo = document.getElementById('footerSchoolInfo');
      if (elFootInfo) {
        elFootInfo.textContent = `NPSN: ${schoolSettings.npsn} • ${schoolSettings.akreditasi} • ${schoolSettings.alamat}`;
      }

      const elKaurRole = document.getElementById('roleUserKaurLabel');
      if (elKaurRole) elKaurRole.textContent = `Kaur Kesiswaan (${schoolSettings.kaurKesiswaan})`;

      const elKepsekRole = document.getElementById('roleUserKepsekLabel');
      if (elKepsekRole) elKepsekRole.textContent = `Kepala Sekolah (${schoolSettings.kepalaSekolah})`;
    }

    function switchTab(tab) {
      const views = ['dashboard', 'database-siswa', 'kedisiplinan', 'ekskul', 'alumni', 'dokumen'];
      views.forEach(v => {
        const viewEl = document.getElementById('view-' + v);
        const btnEl = document.getElementById('tab-btn-' + v);
        if (viewEl) {
          if (v === tab) viewEl.classList.remove('hidden');
          else viewEl.classList.add('hidden');
        }
        if (btnEl) {
          if (v === tab) {
            btnEl.className = "py-2.5 px-3 border-b-2 border-indigo-600 text-indigo-600 font-bold whitespace-nowrap flex items-center gap-1.5";
          } else {
            btnEl.className = "py-2.5 px-3 border-b-2 border-transparent text-slate-500 hover:text-slate-900 whitespace-nowrap flex items-center gap-1.5";
          }
        }
      });

      if (tab === 'dashboard') renderDashboardView();
      if (tab === 'database-siswa') renderDatabaseStudents();
      if (tab === 'kedisiplinan') {
        renderPoinLogTable();
        renderKatalogPoinTable();
      }
      if (tab === 'ekskul') {
        renderEkskulTable();
        renderEkskulPilihanTable();
      }
      if (tab === 'alumni') renderTracerAlumniTable();
      if (tab === 'dokumen') renderDocumentPreview();

      if (window.lucide) lucide.createIcons();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ==========================================
    // 3. PENGATURAN SEKOLAH & TAHUN AJARAN
    // ==========================================

    function openSchoolSettingsModal() {
      document.getElementById('cfgNamaSekolah').value = schoolSettings.namaSekolah;
      document.getElementById('cfgNpsn').value = schoolSettings.npsn;
      document.getElementById('cfgAkreditasi').value = schoolSettings.akreditasi;
      document.getElementById('cfgTahunAjaran').value = schoolSettings.tahunAjaran;
      document.getElementById('cfgSemester').value = schoolSettings.semester;
      document.getElementById('cfgAlamat').value = schoolSettings.alamat;
      document.getElementById('cfgKota').value = schoolSettings.kota;
      document.getElementById('cfgTelp').value = schoolSettings.telp;
      document.getElementById('cfgEmail').value = schoolSettings.email;
      document.getElementById('cfgKepalaSekolah').value = schoolSettings.kepalaSekolah;
      document.getElementById('cfgNbmKepsek').value = schoolSettings.nbmKepsek;
      document.getElementById('cfgKaurKesiswaan').value = schoolSettings.kaurKesiswaan;
      document.getElementById('cfgNbmKaur').value = schoolSettings.nbmKaur;
      document.getElementById('cfgSp1').value = schoolSettings.sp1Threshold;
      document.getElementById('cfgSp2').value = schoolSettings.sp2Threshold;
      document.getElementById('cfgSp3').value = schoolSettings.sp3Threshold;

      openModal('modalSchoolSettings');
    }

    function saveSchoolSettings(e) {
      e.preventDefault();
      schoolSettings.namaSekolah = document.getElementById('cfgNamaSekolah').value.trim();
      schoolSettings.npsn = document.getElementById('cfgNpsn').value.trim();
      schoolSettings.akreditasi = document.getElementById('cfgAkreditasi').value.trim();
      schoolSettings.tahunAjaran = document.getElementById('cfgTahunAjaran').value.trim();
      schoolSettings.semester = document.getElementById('cfgSemester').value;
      schoolSettings.alamat = document.getElementById('cfgAlamat').value.trim();
      schoolSettings.kota = document.getElementById('cfgKota').value.trim();
      schoolSettings.telp = document.getElementById('cfgTelp').value.trim();
      schoolSettings.email = document.getElementById('cfgEmail').value.trim();
      schoolSettings.kepalaSekolah = document.getElementById('cfgKepalaSekolah').value.trim();
      schoolSettings.nbmKepsek = document.getElementById('cfgNbmKepsek').value.trim();
      schoolSettings.kaurKesiswaan = document.getElementById('cfgKaurKesiswaan').value.trim();
      schoolSettings.nbmKaur = document.getElementById('cfgNbmKaur').value.trim();
      schoolSettings.sp1Threshold = parseInt(document.getElementById('cfgSp1').value) || 700;
      schoolSettings.sp2Threshold = parseInt(document.getElementById('cfgSp2').value) || 500;
      schoolSettings.sp3Threshold = parseInt(document.getElementById('cfgSp3').value) || 300;

      saveStateToLocalStorage();
      applySchoolSettingsUI();
      updateUserRoleUI();
      renderDocumentPreview();
      closeModal('modalSchoolSettings');
      alert('Pengaturan identitas sekolah, tahun ajaran, dan pejabat berhasil disimpan!');
    }

    // ==========================================
    // 4. DETAIL BIODATA LENGKAP SISWA (KLIK NAMA)
    // ==========================================

    function openStudentDetailModal(nis) {
      const s = masterStudents.find(x => x.nis.toString() === nis?.toString());
      if (!s) return;
      selectedStudentForDetail = s;

      const saldo = s.saldoAwal + s.plus + s.minus;

      // Header modal
      const imgEl = document.getElementById('detailStudentFoto');
      if (imgEl) imgEl.src = getStudentPhotoUrl(s);

      document.getElementById('detailStudentNama').textContent = s.nama;
      document.getElementById('detailStudentNis').textContent = s.nis;
      document.getElementById('detailStudentNisn').textContent = s.nisn || '-';
      document.getElementById('detailStudentKelasProdi').textContent = `${s.kelas} (${s.prodi})`;

      let badgeBg = "bg-emerald-100 text-emerald-800";
      let badgeText = "Status: Aktif";
      if (s.status === 'alumni') { badgeBg = "bg-purple-100 text-purple-800"; badgeText = "Alumni"; }
      else if (saldo > 1000) { badgeBg = "bg-amber-100 text-amber-800"; badgeText = "Bintang Sekolah"; }
      else if (saldo <= schoolSettings.sp1Threshold) { badgeBg = "bg-rose-100 text-rose-800 font-bold"; badgeText = "Zona SP 1"; }
      document.getElementById('detailStudentBadgeStatus').className = `px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeBg}`;
      document.getElementById('detailStudentBadgeStatus').textContent = badgeText;

      document.getElementById('detailStudentSaldoPoin').textContent = `${saldo} Poin (${s.plus > 0 ? '+' + s.plus : ''} ${s.minus < 0 ? s.minus : ''})`;

      // Tab 1: Biodata
      document.getElementById('detNik').textContent = s.nik || '-';
      document.getElementById('detJk').textContent = s.jenisKelamin || '-';
      document.getElementById('detTtl').textContent = `${s.tempatLahir || '-'}, ${s.tanggalLahir || '-'}`;
      document.getElementById('detGolDarah').textContent = s.golDarah || '-';
      document.getElementById('detTbBb').textContent = `${s.tinggiBadan || '-'} cm / ${s.beratBadan || '-'} kg`;
      document.getElementById('detAnakKe').textContent = `Anak ke-${s.anakKe || '-'} dari ${s.jumlahSaudara || '-'} bersaudara`;
      document.getElementById('detHp').textContent = s.telp || '-';
      document.getElementById('detEmail').textContent = s.email || '-';
      document.getElementById('detPenyakit').textContent = s.penyakit || 'Tidak Ada';
      document.getElementById('detKelainan').textContent = s.kelainan || 'Tidak Ada';

      // Tab 2: Alamat
      document.getElementById('detAlamat').textContent = s.alamat || '-';
      document.getElementById('detKelurahan').textContent = s.kelurahan || '-';
      document.getElementById('detKecamatan').textContent = s.kecamatan || '-';
      document.getElementById('detKabupaten').textContent = s.kabupaten || '-';
      document.getElementById('detJarak').textContent = s.jarakSekolah || '-';
      document.getElementById('detTransportasi').textContent = s.transportasi || '-';
      document.getElementById('detTempatTinggal').textContent = s.tempatTinggal || '-';

      const mapBtn = document.getElementById('detLinkAlamatBtn');
      const mapTxt = document.getElementById('detLinkAlamatText');
      if (s.linkAlamat && s.linkAlamat.startsWith('http')) {
        mapBtn.href = s.linkAlamat;
        mapBtn.classList.remove('hidden');
        mapTxt.textContent = s.linkAlamat;
      } else {
        mapBtn.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((s.alamat || '') + ' ' + (s.kabupaten || 'Denpasar'))}`;
        mapTxt.textContent = s.linkAlamat || s.alamat || 'Buka pencarian lokasi di Google Maps';
      }

      // Tab 3: Ortu
      document.getElementById('detNikAyah').textContent = `NIK: ${s.nikAyah || '-'}`;
      document.getElementById('detNamaAyah').textContent = s.namaAyah || '-';
      document.getElementById('detKerjaAyah').textContent = s.pekerjaanAyah || '-';
      document.getElementById('detDidikAyah').textContent = s.pendidikanAyah || '-';
      document.getElementById('detGajiAyah').textContent = s.penghasilanAyah || '-';
      document.getElementById('detHpAyah').textContent = s.telpAyah || '-';

      const ktpAyahBtn = document.getElementById('detKtpAyahBtn');
      if (s.ktpAyah && s.ktpAyah.startsWith('http')) {
        ktpAyahBtn.href = s.ktpAyah;
        ktpAyahBtn.classList.remove('hidden');
      } else {
        ktpAyahBtn.classList.add('hidden');
      }

      document.getElementById('detNikIbu').textContent = `NIK: ${s.nikIbu || '-'}`;
      document.getElementById('detNamaIbu').textContent = s.namaIbu || '-';
      document.getElementById('detKerjaIbu').textContent = s.pekerjaanIbu || '-';
      document.getElementById('detDidikIbu').textContent = s.pendidikanIbu || '-';
      document.getElementById('detHpIbu').textContent = s.telpIbu || '-';

      // Tab 4: Sekolah
      document.getElementById('detSdNama').textContent = s.sekolahSD || '-';
      document.getElementById('detSdAlamat').textContent = s.alamatSD || '-';
      document.getElementById('detSdIjazah').textContent = s.ijazahSD || '-';

      document.getElementById('detSmpNama').textContent = s.sekolahSMP || '-';
      document.getElementById('detSmpAlamat').textContent = s.alamatSMP || '-';
      document.getElementById('detSmpIjazah').textContent = s.ijazahSMP || '-';

      // Tab 5: Berkas
      document.getElementById('detBiayaPembayaran').textContent = s.biayaPembayaran || 'Lunas Pendaftaran Awal SPMB';
      const buktiBayarBtn = document.getElementById('detBuktiBayarBtn');
      if (s.buktiBayar && s.buktiBayar.startsWith('http')) {
        buktiBayarBtn.href = s.buktiBayar;
        buktiBayarBtn.classList.remove('hidden');
      } else {
        buktiBayarBtn.classList.add('hidden');
      }

      const setLink = (id, url) => {
        const el = document.getElementById(id);
        if (el) {
          if (url && url.startsWith('http')) {
            el.href = url;
            el.classList.remove('opacity-40', 'pointer-events-none');
          } else {
            el.href = '#';
            el.classList.add('opacity-40', 'pointer-events-none');
          }
        }
      };
      setLink('detLinkKkBtn', s.linkKK);
      setLink('detLinkAktaBtn', s.linkAkta);
      setLink('detLinkSdBtn', s.linkIjazahSD);
      setLink('detLinkSmpBtn', s.linkIjazahSMP);

      // Tab 6: Disiplin
      document.getElementById('detModalPoin').textContent = s.saldoAwal;
      document.getElementById('detPlusPoin').textContent = `+${s.plus}`;
      document.getElementById('detMinusPoin').textContent = s.minus;
      document.getElementById('detSaldoPoinLarge').textContent = saldo;

      const historyBody = document.getElementById('detPoinHistoryBody');
      if (historyBody) {
        historyBody.innerHTML = '';
        const logs = poinLogHistory.filter(l => l.nis.toString() === s.nis.toString());
        if (logs.length === 0) {
          historyBody.innerHTML = `<tr><td colspan="6" class="p-3 text-center text-slate-400">Belum ada riwayat pelanggaran atau prestasi (Karakter Bersih).</td></tr>`;
        } else {
          logs.forEach(l => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-50";
            tr.innerHTML = `
              <td class="p-2 font-mono text-slate-600">${l.tgl}</td>
              <td class="p-2 font-mono font-bold ${l.total > 0 ? 'text-emerald-700' : 'text-rose-700'}">${l.kode}</td>
              <td class="p-2 font-medium text-slate-800">${l.ket}</td>
              <td class="p-2 text-center font-mono">${l.qty || 1}</td>
              <td class="p-2 text-right font-mono font-bold ${l.total > 0 ? 'text-emerald-700' : 'text-rose-700'}">${l.total > 0 ? '+' : ''}${l.total}</td>
              <td class="p-2 text-slate-500">${l.pelapor || '-'}</td>
            `;
            historyBody.appendChild(tr);
          });
        }
      }

      // Action buttons
      document.getElementById('btnDetailCetakKartu').onclick = () => {
        closeModal('modalStudentDetail');
        openCardForStudent(s.nis);
      };
      document.getElementById('btnDetailCetakRaport').onclick = () => {
        closeModal('modalStudentDetail');
        openRaportForStudent(s.nis);
      };
      document.getElementById('btnDetailEditStudent').onclick = () => {
        closeModal('modalStudentDetail');
        openEditStudentModal(s.nis);
      };

      switchStudentDetailTab('biodata');
      openModal('modalStudentDetail');
    }

    function switchStudentDetailTab(tab) {
      const tabs = ['biodata', 'alamat', 'ortu', 'sekolah', 'berkas', 'disiplin'];
      tabs.forEach(t => {
        const sub = document.getElementById('sub-det-' + t);
        const btn = document.getElementById('tab-det-' + t);
        if (sub) {
          if (t === tab) sub.classList.remove('hidden');
          else sub.classList.add('hidden');
        }
        if (btn) {
          if (t === tab) {
            btn.className = "px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white whitespace-nowrap font-bold shadow-xs";
          } else {
            btn.className = "px-3.5 py-1.5 rounded-xl text-slate-600 hover:bg-slate-100 whitespace-nowrap font-medium";
          }
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    function promptChangeStudentPhoto() {
      if (!selectedStudentForDetail) return;
      const current = selectedStudentForDetail.foto || '';
      const newUrl = prompt("Masukkan URL Pasfoto baru (Google Drive, URL Web, atau base64 gambar):", current);
      if (newUrl !== null) {
        selectedStudentForDetail.foto = newUrl.trim();
        const imgEl = document.getElementById('detailStudentFoto');
        if (imgEl) imgEl.src = getStudentPhotoUrl(selectedStudentForDetail);
        saveStateToLocalStorage();
        renderDocumentPreview();
      }
    }

    // ==========================================
    // 5. FORM EDIT & TAMBAH SISWA
    // ==========================================

    function openEditStudentModal(nis) {
      const form = document.getElementById('editStudentForm');
      if (form) form.reset();

      const btnHapus = document.getElementById('btnHapusSiswaKesiswaan');

      if (nis) {
        const s = masterStudents.find(x => x.nis.toString() === nis.toString());
        if (!s) return;
        document.getElementById('studentFormOriginalNis').value = s.nis;
        document.getElementById('studentFormNis').value = s.nis;
        document.getElementById('studentFormNisn').value = s.nisn || '';
        document.getElementById('studentFormNik').value = s.nik || '';
        document.getElementById('studentFormNama').value = s.nama;
        document.getElementById('studentFormJk').value = s.jenisKelamin || 'LAKI-LAKI';
        document.getElementById('studentFormKelas').value = s.kelas;
        document.getElementById('studentFormProdi').value = s.prodi;
        document.getElementById('studentFormTempatLahir').value = s.tempatLahir || '';
        document.getElementById('studentFormTanggalLahir').value = s.tanggalLahir || '';
        document.getElementById('studentFormTelp').value = s.telp || '';
        document.getElementById('studentFormEmail').value = s.email || '';
        document.getElementById('studentFormAlamat').value = s.alamat || '';
        document.getElementById('studentFormKelurahan').value = s.kelurahan || '';
        document.getElementById('studentFormKecamatan').value = s.kecamatan || '';
        document.getElementById('studentFormKabupaten').value = s.kabupaten || '';
        document.getElementById('studentFormAyah').value = s.namaAyah || '';
        document.getElementById('studentFormHpAyah').value = s.telpAyah || '';
        document.getElementById('studentFormIbu').value = s.namaIbu || '';
        document.getElementById('studentFormHpIbu').value = s.telpIbu || '';
        document.getElementById('studentFormFoto').value = s.foto || '';
        document.getElementById('studentFormSaldoAwal').value = s.saldoAwal || 1000;
        document.getElementById('studentFormStatus').value = s.status || 'aktif';

        document.getElementById('editStudentModalTitle').textContent = `Edit Data Siswa: ${s.nama}`;
        if (btnHapus) btnHapus.classList.remove('hidden');
      } else {
        document.getElementById('studentFormOriginalNis').value = '';
        const nextNis = 2026000 + masterStudents.length + 1;
        document.getElementById('studentFormNis').value = nextNis;
        document.getElementById('studentFormSaldoAwal').value = 1000;
        document.getElementById('studentFormStatus').value = 'aktif';
        document.getElementById('editStudentModalTitle').textContent = "Tambah Siswa Baru ke Database Kesiswaan";
        if (btnHapus) btnHapus.classList.add('hidden');
      }

      openModal('modalEditStudent');
    }

    function saveStudentForm(e) {
      e.preventDefault();
      const origNis = document.getElementById('studentFormOriginalNis').value;
      const nis = parseInt(document.getElementById('studentFormNis').value);
      const nisn = document.getElementById('studentFormNisn').value.trim();
      const nik = document.getElementById('studentFormNik').value.trim();
      const nama = document.getElementById('studentFormNama').value.trim();
      const jenisKelamin = document.getElementById('studentFormJk').value;
      const kelas = document.getElementById('studentFormKelas').value;
      const prodi = document.getElementById('studentFormProdi').value;
      const tempatLahir = document.getElementById('studentFormTempatLahir').value.trim();
      const tanggalLahir = document.getElementById('studentFormTanggalLahir').value.trim();
      const telp = document.getElementById('studentFormTelp').value.trim();
      const email = document.getElementById('studentFormEmail').value.trim();
      const alamat = document.getElementById('studentFormAlamat').value.trim();
      const kelurahan = document.getElementById('studentFormKelurahan').value.trim();
      const kecamatan = document.getElementById('studentFormKecamatan').value.trim();
      const kabupaten = document.getElementById('studentFormKabupaten').value.trim();
      const namaAyah = document.getElementById('studentFormAyah').value.trim();
      const telpAyah = document.getElementById('studentFormHpAyah').value.trim();
      const namaIbu = document.getElementById('studentFormIbu').value.trim();
      const telpIbu = document.getElementById('studentFormHpIbu').value.trim();
      const foto = document.getElementById('studentFormFoto').value.trim();
      const saldoAwal = parseInt(document.getElementById('studentFormSaldoAwal').value) || 1000;
      const status = document.getElementById('studentFormStatus').value;

      if (origNis) {
        const s = masterStudents.find(x => x.nis.toString() === origNis.toString());
        if (s) {
          s.nis = nis;
          s.nisn = nisn;
          s.nik = nik;
          s.nama = nama;
          s.jenisKelamin = jenisKelamin;
          s.kelas = kelas;
          s.prodi = prodi;
          s.tempatLahir = tempatLahir;
          s.tanggalLahir = tanggalLahir;
          s.telp = telp;
          s.email = email;
          s.alamat = alamat;
          s.kelurahan = kelurahan;
          s.kecamatan = kecamatan;
          s.kabupaten = kabupaten;
          s.namaAyah = namaAyah;
          s.telpAyah = telpAyah;
          s.namaIbu = namaIbu;
          s.telpIbu = telpIbu;
          s.foto = foto;
          s.saldoAwal = saldoAwal;
          s.status = status;
        }
      } else {
        masterStudents.push({
          nis, nisn, nik, nama, jenisKelamin, kelas, prodi,
          tempatLahir, tanggalLahir, telp, email, alamat,
          kelurahan, kecamatan, kabupaten,
          namaAyah, telpAyah, namaIbu, telpIbu, foto,
          saldoAwal, plus: 0, minus: 0, status
        });
      }

      saveStateToLocalStorage();
      populateDropdowns();
      renderDatabaseStudents();
      renderDashboardView();
      closeModal('modalEditStudent');
      alert(`Data siswa ${nama} berhasil disimpan!`);
    }

    function deleteCurrentStudentFromForm() {
      const origNis = document.getElementById('studentFormOriginalNis').value;
      if (!origNis) return;
      const s = masterStudents.find(x => x.nis.toString() === origNis.toString());
      if (!s) return;

      if (!confirm(`Yakin ingin menghapus siswa ${s.nama} (NIS: ${s.nis}) dari database kesiswaan?`)) return;

      masterStudents = masterStudents.filter(x => x.nis.toString() !== origNis.toString());
      saveStateToLocalStorage();
      populateDropdowns();
      renderDatabaseStudents();
      renderDashboardView();
      closeModal('modalEditStudent');
      alert(`Siswa ${s.nama} telah dihapus dari database.`);
    }

    function luluskanKelasXII() {
      const xii = masterStudents.filter(s => s.kelas.startsWith('XII') && s.status !== 'alumni');
      if (xii.length === 0) {
        alert("Tidak ada siswa Kelas XII yang aktif untuk diluluskan.");
        return;
      }
      if (!confirm(`Apakah Anda yakin ingin meluluskan ${xii.length} siswa Kelas XII ke status Alumni?`)) return;

      const currentYear = new Date().getFullYear();
      xii.forEach(s => {
        s.kelas = "Alumni";
        s.status = "alumni";
        if (!tracerAlumniList.some(a => a.nis === s.nis)) {
          tracerAlumniList.push({
            id: `ALM-${currentYear}-${s.nis}`,
            tahun: currentYear.toString(),
            nama: s.nama,
            nis: s.nis,
            status: "Belum Mengisi",
            instansi: "Alumni Baru Lulus"
          });
        }
      });

      saveStateToLocalStorage();
      filterDatabaseCategory('ALUMNI');
      renderDashboardView();
      renderTracerAlumniTable();
      alert(`Selamat! ${xii.length} siswa Kelas XII resmi dinyatakan Lulus dan statusnya dialihkan menjadi Alumni.`);
    }
