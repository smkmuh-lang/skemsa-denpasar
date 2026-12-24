    // ==========================================
    // 6. CSV EXPORT & IMPORT (FORMAT LENGKAP)
    // ==========================================

    const CSV_COLUMNS = [
      "Timestamp",
      "NAMA LENGKAP SISWA",
      "JENIS KELAMIN",
      "NIK SISWA",
      "NISN (NOMOR INDUK SISWA NASIONAL)",
      "TEMPAT LAHIR",
      "TANGGAL LAHIR",
      "ANAK KE:",
      "JUMLAH SAUDARA KANDUNG",
      "NOMOR HANDPHONE SISWA",
      "ALAMAT EMAIL :",
      "PIIHAN PROGRAM STUDY",
      "ALAMAT TINGGAL SEKARANG",
      "DESA/KELURAHAN",
      "KECAMATAN",
      "KABUPATEN/KOTA",
      "JARAK KE SEKOLAH (km)",
      "ALAT TRANSPORTASI",
      "BER TEMPAT TINGGAL",
      "BERAT BADAN:",
      "TINGGI BADAN",
      "GOLONGAN DARAH",
      "PENYAKIT BERAT YANG PERNAH ATAU SEDANG DIDERITA",
      "KELAINAN JASMANI ( KALAU ADA DISEBUTKAN)",
      "NAMA SEKOLAH SD/MI",
      "ALAMAT SEKOLAH SD/MI",
      "NOMOR IJAZAH SD/MI",
      "NAMA SEKOLAH SMP/MTS",
      "ALAMAT SEKOLAH SMP/MTS",
      "NOMOR IJAZAH SMP/MTS",
      "NAMA AYAH",
      "NIK AYAH",
      "PEKERJAAN AYAH",
      "PENDIDIKAN TERAKHIR AYAH",
      "PENGHASILAN AYAH PER BULAN",
      "NO HANDPHONE AYAH",
      "NAMA IBU",
      "NIK IBU",
      "PEKERJAAN IBU",
      "PENDIDIKAN TERAKHIR IBU",
      "NO HANDPHONE IBU",
      "KARTU KELUARGA",
      "AKTE KELAHIRAN",
      "UPLOAD IJAZAH SD/MI",
      "UPLOAD IJAZAH SMP/MTS",
      "UPLOAD FOTO/PASFOTO TERBARU SISWA (UKURAN 3X4)",
      "Saya menyatakan bahwa seluruh data yang diisikan adalah benar dan dapat dipertanggungjawabkan.",
      "MASUKAN LINK ALAMAT TINGGAL",
      "Form Pembayaran Siswa",
      "Nama Siswa",
      "Biaya Pembayaran Awal Pendaftaran SPMB",
      "Upload Bukti Pembayaran",
      "PILIHAN JURUSAN",
      "KTP AYAH",
      "NIS",
      "KELAS",
      "SALDO_POIN"
    ];

    function escapeCsvCell(val) {
      if (val === null || val === undefined) return '';
      let str = val.toString();
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        str = '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    }

    function exportCsvStudents() {
      let rows = [];
      rows.push(CSV_COLUMNS.join(','));

      const now = new Date();
      const defaultTimestamp = `${now.getMonth()+1}/${now.getDate()}/${now.getFullYear()} ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;

      masterStudents.forEach(s => {
        const saldo = (s.saldoAwal || 1000) + (s.plus || 0) + (s.minus || 0);
        let prodiLong = s.prodi;
        if (s.prodi === 'DKV') prodiLong = 'DESAIN KOMUNIKASI VISUAL';
        if (s.prodi === 'KUL') prodiLong = 'KULINER / TATA BOGA';
        if (s.prodi === 'PH') prodiLong = 'PERHOTELAN';

        let rowData = [
          s.timestamp || defaultTimestamp,
          s.nama || '',
          s.jenisKelamin || '',
          s.nik || '',
          s.nisn || '',
          s.tempatLahir || '',
          s.tanggalLahir || '',
          s.anakKe || '1',
          s.jumlahSaudara || '1',
          s.telp || '',
          s.email || '',
          prodiLong,
          s.alamat || '',
          s.kelurahan || '',
          s.kecamatan || '',
          s.kabupaten || '',
          s.jarakSekolah || '',
          s.transportasi || '',
          s.tempatTinggal || '',
          s.beratBadan || '',
          s.tinggiBadan || '',
          s.golDarah || '',
          s.penyakit || 'Tidak ada',
          s.kelainan || 'Tidak ada',
          s.sekolahSD || '',
          s.alamatSD || '',
          s.ijazahSD || '',
          s.sekolahSMP || '',
          s.alamatSMP || '',
          s.ijazahSMP || '',
          s.namaAyah || '',
          s.nikAyah || '',
          s.pekerjaanAyah || '',
          s.pendidikanAyah || '',
          s.penghasilanAyah || '',
          s.telpAyah || '',
          s.namaIbu || '',
          s.nikIbu || '',
          s.pekerjaanIbu || '',
          s.pendidikanIbu || '',
          s.telpIbu || '',
          s.linkKK || '',
          s.linkAkta || '',
          s.linkIjazahSD || '',
          s.linkIjazahSMP || '',
          s.foto || '',
          "YA",
          s.linkAlamat || '',
          '',
          s.nama || '',
          s.biayaPembayaran || '',
          s.buktiBayar || '',
          prodiLong,
          s.ktpAyah || '',
          s.nis,
          s.kelas,
          saldo
        ];

        rows.push(rowData.map(escapeCsvCell).join(','));
      });

      const csvString = rows.join('\r\n');
      const blob = new Blob(["\uFEFF" + csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = now.toISOString().slice(0, 10);
      a.download = `data_siswa_kesiswaan_smkm_${dateStr}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // RFC 4180 CSV parser
    function parseCsvLine(text) {
      let p = '', row = [''], i = 0, r = 0, q = false;
      for (let c of text) {
        if (c === '"') {
          if (q && p === '"') { row[r] += '"'; }
          q = !q;
        } else if (c === ',' && !q) {
          row[++r] = '';
        } else if ((c === '\r' || c === '\n') && !q) {
          // ignore newline if inside cell
        } else {
          row[r] += c;
        }
        p = c;
      }
      return row.map(s => s.trim());
    }

    function parseCsvContent(text) {
      // Split lines respecting quotes
      const lines = [];
      let currentLine = '';
      let insideQuote = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === '"') insideQuote = !insideQuote;
        if ((ch === '\n' || ch === '\r') && !insideQuote) {
          if (ch === '\r' && text[i+1] === '\n') i++;
          if (currentLine.trim()) lines.push(currentLine);
          currentLine = '';
        } else {
          currentLine += ch;
        }
      }
      if (currentLine.trim()) lines.push(currentLine);

      if (lines.length < 2) return [];

      const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase());

      const getCol = (names, row) => {
        for (let name of names) {
          const idx = headers.findIndex(h => h.includes(name.toLowerCase()));
          if (idx !== -1 && row[idx]) return row[idx];
        }
        return '';
      };

      const parsedStudents = [];
      for (let i = 1; i < lines.length; i++) {
        const row = parseCsvLine(lines[i]);
        if (row.length < 2) continue;

        const nama = getCol(['nama lengkap', 'nama siswa', 'nama'], row);
        if (!nama) continue;

        const nisn = getCol(['nisn', 'nomor induk siswa nasional'], row);
        const nik = getCol(['nik siswa', 'nik'], row);
        const jk = getCol(['jenis kelamin', 'kelamin'], row);
        const tempatLahir = getCol(['tempat lahir'], row);
        const tanggalLahir = getCol(['tanggal lahir', 'tgl lahir'], row);
        const anakKe = getCol(['anak ke'], row);
        const saudara = getCol(['saudara kandung', 'jumlah saudara'], row);
        const telp = getCol(['handphone siswa', 'nomor handphone', 'hp siswa', 'telp'], row);
        const email = getCol(['alamat email', 'email'], row);
        const prodiRaw = getCol(['pilihan program study', 'program study', 'pilihan jurusan', 'jurusan', 'prodi'], row);
        const alamat = getCol(['alamat tinggal sekarang', 'alamat tinggal', 'alamat'], row);
        const kelurahan = getCol(['desa/kelurahan', 'kelurahan', 'desa'], row);
        const kecamatan = getCol(['kecamatan'], row);
        const kabupaten = getCol(['kabupaten/kota', 'kabupaten', 'kota'], row);
        const jarak = getCol(['jarak ke sekolah', 'jarak'], row);
        const transportasi = getCol(['alat transportasi', 'transportasi'], row);
        const tempatTinggal = getCol(['ber tempat tinggal', 'tempat tinggal'], row);
        const beratBadan = getCol(['berat badan'], row);
        const tinggiBadan = getCol(['tinggi badan'], row);
        const golDarah = getCol(['golongan darah', 'gol darah'], row);
        const penyakit = getCol(['penyakit berat', 'penyakit'], row);
        const kelainan = getCol(['kelainan jasmani', 'kelainan'], row);
        const sekolahSD = getCol(['nama sekolah sd', 'sekolah sd'], row);
        const alamatSD = getCol(['alamat sekolah sd', 'alamat sd'], row);
        const ijazahSD = getCol(['nomor ijazah sd', 'ijazah sd'], row);
        const sekolahSMP = getCol(['nama sekolah smp', 'sekolah smp'], row);
        const alamatSMP = getCol(['alamat sekolah smp', 'alamat smp'], row);
        const ijazahSMP = getCol(['nomor ijazah smp', 'ijazah smp'], row);
        const namaAyah = getCol(['nama ayah'], row);
        const nikAyah = getCol(['nik ayah'], row);
        const pekerjaanAyah = getCol(['pekerjaan ayah'], row);
        const pendidikanAyah = getCol(['pendidikan terakhir ayah', 'pendidikan ayah'], row);
        const penghasilanAyah = getCol(['penghasilan ayah'], row);
        const telpAyah = getCol(['handphone ayah', 'hp ayah'], row);
        const namaIbu = getCol(['nama ibu'], row);
        const nikIbu = getCol(['nik ibu'], row);
        const pekerjaanIbu = getCol(['pekerjaan ibu'], row);
        const pendidikanIbu = getCol(['pendidikan terakhir ibu', 'pendidikan ibu'], row);
        const telpIbu = getCol(['handphone ibu', 'hp ibu'], row);
        const linkKK = getCol(['kartu keluarga'], row);
        const linkAkta = getCol(['akte kelahiran', 'akta kelahiran'], row);
        const linkIjazahSD = getCol(['upload ijazah sd', 'ijazah sd'], row);
        const linkIjazahSMP = getCol(['upload ijazah smp', 'ijazah smp'], row);
        const foto = getCol(['upload foto', 'pasfoto', 'foto'], row);
        const linkAlamat = getCol(['link alamat tinggal', 'link alamat', 'alamat tinggal'], row);
        const biayaBayar = getCol(['biaya pembayaran', 'form pembayaran'], row);
        const buktiBayar = getCol(['upload bukti pembayaran', 'bukti pembayaran'], row);
        const ktpAyah = getCol(['ktp ayah'], row);

        let prodi = 'DKV';
        const pUpper = (prodiRaw || '').toUpperCase();
        if (pUpper.includes('KULINER') || pUpper.includes('BOGA') || pUpper.includes('KUL')) prodi = 'KUL';
        else if (pUpper.includes('HOTEL') || pUpper.includes('PH')) prodi = 'PH';

        let kelas = 'XA';
        if (prodi === 'KUL') kelas = 'XB';

        const customNis = getCol(['nis'], row);

        parsedStudents.push({
          nis: customNis ? parseInt(customNis) : null,
          nisn, nik, nama,
          jenisKelamin: (jk || '').toUpperCase().includes('PEREMPUAN') ? 'PEREMPUAN' : 'LAKI-LAKI',
          kelas, prodi,
          tempatLahir, tanggalLahir,
          anakKe, jumlahSaudara: saudara,
          telp, email, alamat,
          kelurahan, kecamatan, kabupaten,
          jarakSekolah: jarak, transportasi, tempatTinggal,
          beratBadan, tinggiBadan, golDarah,
          penyakit: penyakit || 'Tidak ada',
          kelainan: kelainan || 'Tidak ada',
          sekolahSD, alamatSD, ijazahSD,
          sekolahSMP, alamatSMP, ijazahSMP,
          namaAyah, nikAyah, pekerjaanAyah, pendidikanAyah, penghasilanAyah, telpAyah,
          namaIbu, nikIbu, pekerjaanIbu, pendidikanIbu, telpIbu,
          linkKK, linkAkta, linkIjazahSD, linkIjazahSMP,
          foto, linkAlamat,
          biayaPembayaran: biayaBayar, buktiBayar, ktpAyah,
          saldoAwal: 1000, plus: 0, minus: 0, status: 'aktif'
        });
      }

      return parsedStudents;
    }

    function openModalImportCsv() {
      pendingImportCsvList = [];
      const fInput = document.getElementById('csvFileInput');
      if (fInput) fInput.value = '';
      const ta = document.getElementById('csvPasteTextarea');
      if (ta) ta.value = '';
      const sec = document.getElementById('csvPreviewSection');
      if (sec) sec.classList.add('hidden');
      const btn = document.getElementById('btnExecuteImportCsv');
      if (btn) btn.disabled = true;

      openModal('modalImportCsv');
    }

    function handleCsvFileSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(evt) {
        const text = evt.target.result;
        document.getElementById('csvPasteTextarea').value = text;
        renderCsvParsedPreview(text);
      };
      reader.readAsText(file);
    }

    function parseCsvFromTextarea() {
      const text = document.getElementById('csvPasteTextarea').value;
      if (!text.trim()) {
        alert("Silakan pilih file CSV atau tempel teks CSV terlebih dahulu.");
        return;
      }
      renderCsvParsedPreview(text);
    }

    function loadSampleCsvToTextarea() {
      const sample = `Timestamp,NAMA LENGKAP SISWA,JENIS KELAMIN,NIK SISWA,NISN (NOMOR INDUK SISWA NASIONAL),TEMPAT LAHIR,TANGGAL LAHIR,ANAK KE:,JUMLAH SAUDARA KANDUNG,NOMOR HANDPHONE SISWA,ALAMAT EMAIL :,PIIHAN PROGRAM STUDY,ALAMAT TINGGAL SEKARANG,DESA/KELURAHAN,KECAMATAN,KABUPATEN/KOTA, JARAK KE SEKOLAH (km),ALAT TRANSPORTASI,BER TEMPAT TINGGAL,BERAT BADAN:,TINGGI BADAN,GOLONGAN DARAH,PENYAKIT BERAT YANG PERNAH ATAU SEDANG DIDERITA,KELAINAN JASMANI ( KALAU ADA DISEBUTKAN),NAMA SEKOLAH SD/MI,ALAMAT SEKOLAH SD/MI,NOMOR IJAZAH SD/MI,NAMA SEKOLAH SMP/MTS,ALAMAT SEKOLAH SMP/MTS,NOMOR IJAZAH SMP/MTS,NAMA AYAH,NIK AYAH,PEKERJAAN AYAH,PENDIDIKAN TERAKHIR AYAH,PENGHASILAN AYAH PER BULAN,NO HANDPHONE AYAH,NAMA IBU,NIK IBU,PEKERJAAN IBU,PENDIDIKAN TERAKHIR IBU,NO HANDPHONE IBU,KARTU KELUARGA,AKTE KELAHIRAN,UPLOAD IJAZAH SD/MI,UPLOAD IJAZAH SMP/MTS,UPLOAD FOTO/PASFOTO TERBARU SISWA (UKURAN 3X4),Saya menyatakan bahwa seluruh data yang diisikan adalah benar dan dapat dipertanggungjawabkan.,MASUKAN LINK ALAMAT TINGGAL,Form Pembayaran Siswa,Nama Siswa,Biaya Pembayaran Awal Pendaftaran SPMB,Upload Bukti Pembayaran,PILIHAN JURUSAN,KTP AYAH,Column 53,Column 47
11/24/2025 11:36:51,ANGEL CHRISTIANE REJEKI,PEREMPUAN,5171036609100004,0108300268,DENPASAR,9/29/2010,1,2,083119899416,vienavi92@yahoo.com,DESAIN KOMUNIKASI VISUAL,JLN RAYA PEMOGAN GANG NUSA INDAH BLOK B NO 26,Pemogan,Denpasar selatan,Denpasar,2km,DIANTAR ORANG TUA/GRAB/GOJEK,DENGAN ORANG TUA,60,161,B,Tidak ada,Tidak ada,PKBM Mirah Pemecutan Mandiri,Jln subur Monang maning denpasar,DN/PA/23/ 0001717,MTS HIDAYATULLAH DENPASAR,JLN RAYA PEMOGAN GANG PERINTIS,-,Rendy gunawan,5171032405820004,Wiraswasta,SMA,>5JT,08995369087,Vivi zulaechah,3323096706920001,Ibu rumah tangga,SMP,083119899416,https://drive.google.com/open?id=1wogIbBtq26qP9MM4A6D-N4n6D51vJLL5,https://drive.google.com/open?id=1Qx2RkBr7PnN6vcWXu9PH5yd33hbYy8cV,https://drive.google.com/open?id=11G6-J6Ldc88vsLrmbKKF0UIMcH3wwGPk,https://drive.google.com/open?id=1Z0-cjqqN3rtUtyafWHH_ZLPHmOVRVYBD,https://drive.google.com/open?id=1nQb6NJ3uJOFQIo2UKHj1pKRNqUM4wbQd,YA,HOUSE OF KHALISA,,ANGEL CHRISTIANIE REJEKI,Seragam (Di Prioritaskan di pembayaran Daftar Ulang                       Rp.2.700.000),https://drive.google.com/open?id=1XWts-yqBDf-A6WMSORTTr5nucPBTTOSS,DESAIN KOMUNIKASI VISUAL,,,
1/15/2026 19:46:08,Trea Awatara Putra,LAKI-LAKI,3273201904110002,0115154251,Denpasar,4/19/2011,1,1,0881023185063,Treaawataraputra@gmail.com,PERHOTELAN,Jln. Gunung Karang gang Kubu Padi no: 2XX ,Pemecutan Kelod,Denpasar Barat,Denpasar,3 KM,MOTOR,DENGAN ORANG TUA,73,170,B,Tidak Ada,Tidak Ada,SD Muhammadiyah 3 Denpasar,JL. Gunung Merbu no: 4 Denpasar,00,SMP Muhammdiyah 2 Denpasar,JL. Gunung Merbu no: 4 Denpasar,00,Andi Bayu Putra,3273203010780007,Swasta,SMA,>5JT,081805797555,Pandan Arum Sri Harto,3273205906770002,Ibu Rumah Tangga,SMA,088987172518,https://drive.google.com/open?id=1KI7x8D-tFH49U1dfL0VzJ0pPv4nvuCPW,https://drive.google.com/open?id=1_XB6T-S4VecjfeRRA-ZkopXZJY0tPw7G,https://drive.google.com/open?id=1zxItmEO3jvLcjjvgzO9CL1IOw7pduhm5,https://drive.google.com/open?id=1OavO-rOt6GoK4A3SXLijFpf-DJYM9Tb9,https://drive.google.com/open?id=1cEs-RY1JEwi3rVGihBKhd1vLFTkhebS0,YA,https://maps.app.goo.gl/7KQhPdQsN75UnEcP9,,Trea Awatara Putra,SPP Juli 2026                                                                                             Rp.300.000,https://drive.google.com/open?id=1Wlrw60u5L4aX26Ael72tPmeCikFiNj-w,PERHOTELAN,https://drive.google.com/open?id=1JL8UGyZj4vlt4XdR7i-N19KuUWBrclMb,,`;
      document.getElementById('csvPasteTextarea').value = sample;
      renderCsvParsedPreview(sample);
    }

    function renderCsvParsedPreview(text) {
      pendingImportCsvList = parseCsvContent(text);
      const sec = document.getElementById('csvPreviewSection');
      const countTxt = document.getElementById('csvPreviewCountText');
      const tbody = document.getElementById('csvPreviewTableBody');
      const btn = document.getElementById('btnExecuteImportCsv');

      if (!pendingImportCsvList || pendingImportCsvList.length === 0) {
        alert("Tidak ada data siswa valid yang ditemukan dari format CSV ini. Pastikan ada baris header dan data.");
        if (sec) sec.classList.add('hidden');
        if (btn) btn.disabled = true;
        return;
      }

      if (sec) sec.classList.remove('hidden');
      if (btn) btn.disabled = false;
      if (countTxt) countTxt.textContent = `Ditemukan ${pendingImportCsvList.length} Siswa Siap Diimpor:`;

      if (tbody) {
        tbody.innerHTML = '';
        pendingImportCsvList.slice(0, 50).forEach((s, idx) => {
          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50";
          tr.innerHTML = `
            <td class="p-2 text-center text-slate-400 font-mono">${idx + 1}</td>
            <td class="p-2 font-bold text-slate-900">${s.nama}</td>
            <td class="p-2 font-mono text-slate-600">${s.nisn || '-'}</td>
            <td class="p-2 font-semibold text-slate-700">${s.jenisKelamin}</td>
            <td class="p-2 font-bold text-indigo-700">${s.prodi}</td>
            <td class="p-2 font-mono text-slate-600">${s.telp || '-'}</td>
          `;
          tbody.appendChild(tr);
        });
      }
    }

    function confirmExecuteImportCsv() {
      if (!pendingImportCsvList || pendingImportCsvList.length === 0) {
        alert("Tidak ada data untuk diimpor.");
        return;
      }

      const updateExisting = document.getElementById('csvUpdateExistingCheck')?.checked ?? true;
      let added = 0;
      let updated = 0;

      pendingImportCsvList.forEach(s => {
        let existing = null;
        if (s.nisn) {
          existing = masterStudents.find(ms => ms.nisn && ms.nisn.toString() === s.nisn.toString());
        }
        if (!existing) {
          existing = masterStudents.find(ms => ms.nama.toLowerCase().trim() === s.nama.toLowerCase().trim());
        }

        if (existing) {
          if (updateExisting) {
            // Update fields from CSV
            Object.keys(s).forEach(k => {
              if (s[k] && k !== 'nis' && k !== 'plus' && k !== 'minus' && k !== 'saldoAwal') {
                existing[k] = s[k];
              }
            });
            updated++;
          }
        } else {
          // Add new student
          const newNis = s.nis || (2026000 + masterStudents.length + 1);
          s.nis = newNis;
          masterStudents.push(s);
          added++;
        }
      });

      saveStateToLocalStorage();
      populateDropdowns();
      renderDatabaseStudents();
      renderDashboardView();
      closeModal('modalImportCsv');

      alert(`Berhasil mengimpor CSV!\n\n• Siswa Baru Ditambahkan: ${added}\n• Siswa Diperbarui: ${updated}\n• Total Siswa di Database: ${masterStudents.length}`);
    }

    // ==========================================
    // 7. BACKUP & RESTORE DATA KESISWAAN
    // ==========================================

    function openModalBackupRestore() {
      openModal('modalBackupRestore');
    }

    function downloadBackupJson() {
      const backupData = {
        app: "SIM KESISWAAN SMK MUHAMMADIYAH DENPASAR",
        version: "2.5.0",
        exportDate: new Date().toISOString(),
        schoolSettings,
        spCustomConfig,
        masterStudents,
        katalogPoinMerit,
        poinLogHistory,
        masterEkskulList,
        tracerAlumniList
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const a = document.createElement('a');
      a.href = dataStr;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = `backup_kesiswaan_smkm_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    function executeRestoreFile() {
      const fileInput = document.getElementById('restoreFileInput');
      const file = fileInput?.files[0];
      if (!file) {
        alert("Silakan pilih file backup (.json) terlebih dahulu.");
        return;
      }

      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const parsed = JSON.parse(e.target.result);
          if (!parsed.masterStudents || !Array.isArray(parsed.masterStudents)) {
            alert("Format file backup tidak valid: masterStudents tidak ditemukan.");
            return;
          }

          if (!confirm(`Konfirmasi Restore:\n\n• Ditemukan ${parsed.masterStudents.length} siswa\n• ${parsed.poinLogHistory ? parsed.poinLogHistory.length : 0} log catatan kejadian\n\nSeluruh data saat ini akan ditimpa dengan data file ini. Lanjutkan?`)) {
            return;
          }

          if (parsed.schoolSettings) schoolSettings = Object.assign({}, defaultSchoolSettings, parsed.schoolSettings);
          if (parsed.spCustomConfig) spCustomConfig = Object.assign({}, defaultSpConfig, parsed.spCustomConfig);
          if (parsed.masterStudents) masterStudents = parsed.masterStudents;
          if (parsed.katalogPoinMerit) katalogPoinMerit = parsed.katalogPoinMerit;
          if (parsed.poinLogHistory) poinLogHistory = parsed.poinLogHistory;
          if (parsed.masterEkskulList) masterEkskulList = parsed.masterEkskulList;
          if (parsed.tracerAlumniList) tracerAlumniList = parsed.tracerAlumniList;

          saveStateToLocalStorage();
          applySchoolSettingsUI();
          updateUserRoleUI();
          populateDropdowns();
          renderDashboardView();
          renderDatabaseStudents();
          renderPoinLogTable();
          renderKatalogPoinTable();
          renderEkskulTable();
          renderTracerAlumniTable();
          renderDocumentPreview();

          closeModal('modalBackupRestore');
          alert("Data kesiswaan berhasil dipulihkan (restore) sepenuhnya!");
        } catch (err) {
          alert("Gagal membaca file JSON: " + err.message);
        }
      };
      reader.readAsText(file);
    }

    function resetToDefaultData() {
      if (!confirm("Peringatan: Seluruh data perubahan akan dihapus dan kembali ke pengaturan awal (98 siswa & aturan standar). Apakah Anda yakin?")) return;

      localStorage.removeItem('kesiswaan_school_settings');
      localStorage.removeItem('kesiswaan_sp_config');
      localStorage.removeItem('kesiswaan_master_students');
      localStorage.removeItem('kesiswaan_katalog_poin');
      localStorage.removeItem('kesiswaan_poin_logs');
      localStorage.removeItem('kesiswaan_ekskul_list');
      localStorage.removeItem('kesiswaan_tracer_list');

      location.reload();
    }

    // ==========================================
    // 8. ATURAN BOBOT POIN (PELANGGARAN & PRESTASI)
    // ==========================================

    function openModalKatalog(tipe) {
      document.getElementById('katalogRuleForm').reset();
      document.getElementById('katalogOriginalKode').value = '';
      document.getElementById('katalogTipe').value = tipe;
      document.getElementById('katalogModalTitle').textContent = `Tambah Aturan Bobot Poin: ${tipe}`;
      adjustKatalogSign();
      openModal('modalAddKatalog');
    }

    function openEditKatalogRule(kode) {
      const k = katalogPoinMerit.find(x => x.kode === kode);
      if (!k) return;

      document.getElementById('katalogOriginalKode').value = k.kode;
      document.getElementById('katalogKode').value = k.kode;
      document.getElementById('katalogNama').value = k.nama;
      document.getElementById('katalogKategori').value = k.kategori || 'Umum';
      document.getElementById('katalogPoin').value = k.poin;
      document.getElementById('katalogTipe').value = k.tipe;
      document.getElementById('katalogModalTitle').textContent = `Edit Nilai Bobot Aturan: [${k.kode}]`;

      openModal('modalAddKatalog');
    }

    function adjustKatalogSign() {
      const tipe = document.getElementById('katalogTipe').value;
      const pInput = document.getElementById('katalogPoin');
      let val = Math.abs(parseInt(pInput.value) || 50);
      if (tipe === 'Pelanggaran') pInput.value = -val;
      else pInput.value = val;
    }

    function saveKatalogRule(e) {
      e.preventDefault();
      const origKode = document.getElementById('katalogOriginalKode').value;
      const kode = document.getElementById('katalogKode').value.trim().toUpperCase();
      const nama = document.getElementById('katalogNama').value.trim();
      const tipe = document.getElementById('katalogTipe').value;
      const kategori = document.getElementById('katalogKategori').value.trim() || 'Umum';
      let poin = parseInt(document.getElementById('katalogPoin').value);

      if (tipe === 'Pelanggaran' && poin > 0) poin = -poin;
      if (tipe === 'Prestasi' && poin < 0) poin = Math.abs(poin);

      if (origKode) {
        const item = katalogPoinMerit.find(x => x.kode === origKode);
        if (item) {
          item.kode = kode;
          item.nama = nama;
          item.tipe = tipe;
          item.kategori = kategori;
          item.poin = poin;
        }
      } else {
        katalogPoinMerit.push({ kode, nama, tipe, kategori, poin });
      }

      saveStateToLocalStorage();
      closeModal('modalAddKatalog');
      renderKatalogPoinTable();
      populateDropdowns();
      alert(`Aturan ${kode} berhasil disimpan dengan bobot ${poin} poin!`);
    }

    function deleteKatalogRule(kode) {
      if (!confirm(`Hapus aturan ${kode} dari katalog poin?`)) return;
      katalogPoinMerit = katalogPoinMerit.filter(x => x.kode !== kode);
      saveStateToLocalStorage();
      renderKatalogPoinTable();
      populateDropdowns();
    }

    // ==========================================
    // 9. LOG KEJADIAN POIN TRANSAKSI
    // ==========================================

    function openModalCatatPoin() {
      const tgl = document.getElementById('catatPoinTanggal');
      if (tgl) tgl.value = new Date().toISOString().slice(0, 10);
      handleKatalogSelectChange();
      openModal('modalCatatPoin');
    }

    function handleKatalogSelectChange() {
      const sel = document.getElementById('catatPoinKatalogSelect');
      const kode = sel ? sel.value : (katalogPoinMerit[0]?.kode);
      const rule = katalogPoinMerit.find(k => k.kode === kode);
      const valInput = document.getElementById('catatPoinNilai');
      if (valInput && rule) {
        valInput.value = rule.poin;
      }
      calculateCatatTotal();
    }

    function calculateCatatTotal() {
      const val = parseInt(document.getElementById('catatPoinNilai')?.value) || 0;
      const qty = parseInt(document.getElementById('catatPoinQty')?.value) || 1;
      const total = val * qty;
      const disp = document.getElementById('catatPoinTotalDisplay');
      if (disp) {
        disp.textContent = (total > 0 ? '+' : '') + total + " Poin";
        disp.className = total > 0 ? "font-mono font-black text-base text-emerald-600" : "font-mono font-black text-base text-rose-600";
      }
    }

    function saveCatatPoin(e) {
      e.preventDefault();
      const tgl = document.getElementById('catatPoinTanggal').value;
      const nis = parseInt(document.getElementById('catatPoinSiswaSelect').value);
      const kode = document.getElementById('catatPoinKatalogSelect').value;
      const qty = parseInt(document.getElementById('catatPoinQty').value) || 1;
      const pelapor = document.getElementById('catatPoinPelapor').value.trim() || 'Guru Piket';

      const s = masterStudents.find(x => x.nis === nis);
      const rule = katalogPoinMerit.find(x => x.kode === kode);
      if (!s || !rule) return;

      const total = rule.poin * qty;

      if (rule.tipe === 'Pelanggaran') s.minus += total;
      else s.plus += total;

      const newId = `TRX-${String(poinLogHistory.length + 1).padStart(4, '0')}`;
      poinLogHistory.unshift({
        id: newId,
        tgl,
        nama: s.nama,
        nis: s.nis,
        kelas: s.kelas,
        kode: rule.kode,
        ket: rule.nama,
        nilai: rule.poin,
        qty,
        total,
        pelapor
      });

      saveStateToLocalStorage();
      closeModal('modalCatatPoin');
      renderDashboardView();
      renderDatabaseStudents();
      renderPoinLogTable();
      alert(`Berhasil mencatat transaksi ${newId} untuk ${s.nama} (${total > 0 ? '+' : ''}${total} Poin).`);
    }

    function deletePoinLog(idx) {
      if (!confirm("Hapus catatan transaksi kejadian ini? Saldo poin siswa akan dikembalikan.")) return;
      const l = poinLogHistory[idx];
      if (l) {
        const s = masterStudents.find(x => x.nis === l.nis);
        if (s) {
          if (l.total < 0) s.minus -= l.total;
          else s.plus -= l.total;
        }
      }
      poinLogHistory.splice(idx, 1);
      saveStateToLocalStorage();
      renderPoinLogTable();
      renderDashboardView();
      renderDatabaseStudents();
      alert('Transaksi berhasil dihapus dan saldo poin siswa disesuaikan.');
    }

    // ==========================================
    // 10. EKSTRAKURIKULER & ALUMNI TRACER
    // ==========================================

    function switchEkskulSubTab(tab) {
      ['jadwal', 'anggota', 'ismuba'].forEach(t => {
        const view = document.getElementById('sub-view-ekskul-' + t);
        const btn = document.getElementById('btn-sub-ekskul-' + t);
        if (view) {
          if (t === tab) view.classList.remove('hidden');
          else view.classList.add('hidden');
        }
        if (btn) {
          if (t === tab) btn.className = "px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold transition";
          else btn.className = "px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition";
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    function openModalAddEkskul() {
      document.getElementById('ekskulForm').reset();
      openModal('modalAddEkskul');
    }

    function saveEkskulForm(e) {
      e.preventDefault();
      const nama = document.getElementById('ekskulFormNama').value.trim();
      const hari = document.getElementById('ekskulFormHari').value.trim() || 'Sabtu';
      const sifat = document.getElementById('ekskulFormSifat').value;
      const anggota = parseInt(document.getElementById('ekskulFormAnggota').value) || 0;
      const pembina = document.getElementById('ekskulFormPembina').value.trim() || 'Guru Pembina';

      masterEkskulList.push({
        no: masterEkskulList.length + 1,
        nama, hari, sifat, anggota, pembina
      });

      saveStateToLocalStorage();
      closeModal('modalAddEkskul');
      renderEkskulTable();
      alert(`Ekstrakurikuler ${nama} berhasil ditambahkan!`);
    }

    function deleteEkskul(idx) {
      if (!confirm("Hapus ekstrakurikuler ini?")) return;
      masterEkskulList.splice(idx, 1);
      masterEkskulList.forEach((e, i) => e.no = i + 1);
      saveStateToLocalStorage();
      renderEkskulTable();
    }

    function openModalAddTracer() {
      const nama = prompt("Nama Lengkap Alumni:");
      if (!nama) return;
      const tahun = prompt("Tahun Kelulusan:", "2026");
      const status = prompt("Status (Bekerja / Kuliah / Wirausaha):", "Bekerja");
      const instansi = prompt("Nama Instansi / Perusahaan / Kampus:", "PT. Industri Pariwisata Bali");

      tracerAlumniList.push({
        id: `ALM-${tahun}-${Date.now().toString().slice(-4)}`,
        tahun: tahun || "2026",
        nama,
        nis: 1000 + tracerAlumniList.length,
        status: status || "Bekerja",
        instansi: instansi || "Industri"
      });

      saveStateToLocalStorage();
      renderTracerAlumniTable();
    }
