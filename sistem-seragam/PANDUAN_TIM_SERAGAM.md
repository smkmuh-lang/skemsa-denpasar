# PANDUAN PENGGUNAAN SISTEM PENGELOLAAN & DISTRIBUSI SERAGAM
### SMK Muhammadiyah Denpasar — Tahun Ajaran 2026/2027
**Folder Khusus Tim Seragam:** `C:\Users\user\.gemini\antigravity\scratch\sistem-seragam\`

---

## 1. Analisis Alur Data & Rekomendasi Hubungan Antar-Aplikasi

### Pertanyaan Pokok Pengguna:
> *"Bagaimana sebaiknya hubungan backup siswa, setelah siswa membayar baik lunas maupun belum, masuk ke kesiswaan, dan akan ditarik data ke seragam? Apakah sebaiknya data seragam menarik dari kesiswaan khusus hanya siswa baru, atau ditambahkan di navigasi kesiswaan calon siswa kelas X agar tidak digabung ke kelas X yang ada? Saran terbaikmu apa?"*

### Rekomendasi Arsitektur Terbaik:
```
[ 1. SPMB & KEUANGAN ]
  - Pendaftaran Calon Siswa Baru
  - Pembayaran Formulir & Biaya Daftar Ulang / Angsuran Seragam
          │
          ▼
[ 2. KESISWAAN: Pool "Calon Siswa Baru TP 2026/2027" ]
  - Terpisah dari Rombel Aktif Kelas X, XI, XII
  - Membawa atribut: NIS, Nama, Jurusan, Status Bayar (Lunas / Angsuran / Belum)
  - Belum di-generate absensi reguler atau poin pelanggaran
          │
          ▼
[ 3. SISTEM SERAGAM: Tarik Data Cerdas (Smart Upsert) ]
  - Opsi 1 (Rekomendasi): Tarik Khusus Siswa Baru yang Lunas / DP
  - Opsi 2: Tarik Semua Siswa Baru (estimasi kebutuhan penjahit)
  - Opsi 3: Tarik Seluruh Siswa (termasuk kelas XI & XII)
```

#### Alasan Kuat Mengapa Calon Siswa Baru Harus Dipisah di Navigasi Kesiswaan:
1. **Tidak Mencemari Rombel Aktif yang Sedang Berjalan:**
   - Siswa kelas X aktif tahun berjalan masih belajar dan belum naik ke kelas XI. Jika calon siswa baru langsung dicampur ke kelas X, daftar presensi, rekap poin pelanggaran, dan buku induk kesiswaan akan berantakan.
2. **Fleksibilitas Siswa Mundur / Batal:**
   - Dalam SPMB, selalu ada kemungkinan calon siswa membatalkan pendaftaran atau belum melunasi biaya sebelum hari pertama masuk sekolah (Fortasi/MPLS). Memisahkan calon siswa baru membuat pembatalan tidak merusak data kelas definitif.
3. **Status Pembayaran Menjadi Kunci Gatekeeper di Seragam:**
   - Tim Seragam hanya boleh menyerahkan seragam fisik kepada siswa yang berstatus **"Lunas"** atau **"Angsuran"**. Jika berstatus **"Belum Bayar"**, sistem otomatis memberikan peringatan (*warning*) dan mengunci penyerahan fisik baju (hanya boleh mencatat request ukuran).

---

## 2. Fitur Baru & Peningkatan Sistem Seragam

### A. Tiga Pilihan Tarik / Import Siswa Baru
Di tab **"Distribusi Siswa"** $\rightarrow$ tombol **"📥 Import Siswa Baru"**, kini tersedia:
1. **Opsi Sinkronisasi Langsung dari SPMB / Kesiswaan:**
   - **Mode 1 (Rekomendasi): Khusus Siswa Baru Lunas / DP** $\rightarrow$ Hanya menarik calon siswa baru yang sudah membayar.
   - **Mode 2: Semua Siswa Baru TP 2026/2027** $\rightarrow$ Menarik seluruh calon siswa (termasuk yang belum bayar, berguna untuk estimasi pesanan ke penjahit).
   - **Mode 3: Seluruh Siswa Sekolah** $\rightarrow$ Menarik kelas X, XI, XII (jika ada pesanan seragam pengganti kelas atas).
2. **Unggah File Excel/CSV:** Unggah file dari Dapodik, SPMB, atau spreadsheet kesiswaan.
3. **Tempel Langsung (Copy-Paste):** Salin baris dari Google Sheets lalu tempel instan.

### B. Status Pembayaran Seragam & Proteksi Serah Terima
- Setiap siswa memiliki status: **Lunas (Hijau)**, **Angsuran (Kuning)**, atau **Belum Bayar (Merah berkedip)**.
- Status dapat diubah cepat hanya dengan **klik badge status bayar** di tabel atau melalui form siswa.
- Pada form serah terima seragam (*Checklist 20 item*), jika siswa **Belum Bayar**, akan muncul banner peringatan kuning agar petugas keuangan memverifikasi bukti transfer/kas terlebih dahulu.

### C. Tambah Siswa Manual
- Tombol **"+ Tambah Siswa Manual"** tersedia di Dashboard dan Distribusi Siswa.
- Mendukung penetapan langsung paket ukuran awal (S, M, L, XL, XXL) yang secara otomatis langsung mengurangi stok gudang.

### D. Edit Ukuran Per Kode Item (A1 s/d C5) & Pengurangan Stok Otomatis
- **Edit Cepat Langsung di Tabel Matriks:**
  - Klik sel seragam siswa (misal ukuran `15` atau `-`), maka pop-up **Quick Edit Ukuran** akan muncul.
  - Memilih ukuran baru akan otomatis memotong stok gudang untuk ukuran baru dan mengembalikan stok ukuran lama.
  - Tombol **"Kosongkan"** membatalkan penyerahan seragam dan mengembalikan stok ke gudang.

### E. Hapus (Delete) Setiap Siswa
- Tombol ikon tempat sampah merah di setiap baris siswa.
- Saat siswa dihapus, seluruh seragam yang pernah diserahkan ke siswa tersebut **otomatis dikembalikan ke stok gudang**, menjaga akurasi pembukuan stok fisik.

### F. Pusat Pembersihan Data (Clear All Data — Siap Import Siswa Baru)
- **Bersihkan Data Siswa Saja (Sangat Direkomendasikan):**
  - Mengosongkan seluruh daftar siswa lama (siswa = 0).
  - Seluruh baju yang pernah keluar otomatis dikembalikan utuh ke stok gudang.
  - Riwayat nota pembelian vendor dan retur tetap aman tersimpan.
  - Sistem bersih sempurna dan siap mengimpor data siswa baru TP 2026/2027!
- **Kosongkan Seluruh Transaksi (Clean Slate Total):**
  - Mengosongkan data siswa, nota masuk, retur, dan request ukuran (semua = 0).
- **Reset Demo:**
  - Mengembalikan ke data simulasi bawaan.

### G. Backup & Laporan
- **Backup JSON:** Cadangkan seluruh data sistem (`BACKUP_SISTEM_SERAGAM_SMKM_YYYY-MM-DD.json`).
- **Ekspor Excel:** Matriks seragam siswa per ukuran, rekapitulasi sisa stok gudang, riwayat nota, dan retur.
- **Tanda Terima & WhatsApp:** Cetak bukti pengambilan resmi serta kirim notifikasi rincian seragam langsung ke nomor WA wali siswa.

---

## 3. Catatan Penyempurnaan & Perbaikan Teknis (5 Pilar Stabilitas)
1. **Standarisasi Ukuran & Peruntukan Aksesoris (C1 s/d C5):**
   - Aksesoris sabuk (C1) dan kerudung (C2-C5) distandarisasikan menggunakan ukuran `"All"`.
   - Peruntukan C1 Sabuk HW dipaksa `"Umum"`, dan C2-C5 dipaksa `"Putri"`.
   - Mengeliminasi duplikasi baris dan mencegah saldo stok minus di tabel rekapitulasi.
2. **Pemisahan Fortasi Guru dari Seragam Siswa:**
   - Fortasi Guru dialihkan dari kode `A5` menjadi `F13` (kelompok guru).
   - Logika status kelengkapan siswa (`updateStudentCompletionStatus`) menyaring murni seragam siswa sehingga siswa dapat mencapai status **"Lengkap"** secara valid.
3. **Standarisasi String-Safe NIS:**
   - Seluruh pemanggilan fungsi dan komparasi NIS menggunakan format `String(s.nis) === String(nis)`.
   - Aman terhadap NIS yang memiliki awalan angka nol (misal `00123`) atau karakter alfanumerik.
4. **Validasi Ukuran Spesifik pada Form Retur:**
   - Dropdown retur gudang otomatis mengambil ukuran yang valid sesuai master item (bukan lagi string bebas `"All"`), sehingga stok yang diretur berkurang tepat pada ukuran fisik yang rusak/reject.
5. **Auto-Backup Sebelum Reset / Pembersihan:**
   - Tombol *Clear Siswa* dan *Reset Total* secara otomatis mengunduh file cadangan `.json` ke komputer sebelum data dihapus, memberikan perlindungan berlapis terhadap ketidaksengajaan petugas.

---

## 4. Cara Menjalankan Aplikasi
1. Buka File Explorer di Windows, lalu buka folder:
   `C:\Users\user\.gemini\antigravity\scratch\sistem-seragam\`
2. Klik ganda file `index.html`.
3. Aplikasi akan langsung berjalan di peramban web (Google Chrome / Edge / Firefox) secara offline tanpa memerlukan koneksi internet atau server tambahan.

---
*Tim Pengelolaan & Distribusi Seragam — SMK Muhammadiyah Denpasar*
