# 📘 BUKU PANDUAN RESMI OPERASIONAL SISTEM TERPADU
## SPMB, KESISWAAN, DAN PENGELOLAAN & DISTRIBUSI SERAGAM
### SMK MUHAMMADIYAH DENPASAR — TAHUN AJARAN 2026/2027

---

## DAFTAR ISI
1. [BAB 1: Arsitektur Ekosistem & Integrasi Multi-Laptop](#bab-1-arsitektur-ekosistem--integrasi-multi-laptop)
2. [BAB 2: Standar Operasional Koordinator SPMB & Keuangan](#bab-2-standar-operasional-koordinator-spmb--keuangan)
3. [BAB 3: Standar Operasional Koordinator Kesiswaan](#bab-3-standar-operasional-koordinator-kesiswaan)
4. [BAB 4: Standar Operasional Koordinator Seragam & Logistik Gudang](#bab-4-standar-operasional-koordinator-seragam--logistik-gudang)
5. [BAB 5: Prosedur Sinkronisasi Beda Laptop & Disaster Recovery](#bab-5-prosedur-sinkronisasi-beda-laptop--disaster-recovery)
6. [BAB 6: Katalog Master Kode Baku Seragam & Standar Ukuran](#bab-6-katalog-master-kode-baku-seragam--standar-ukuran)
7. [BAB 7: Tanya-Jawab Operasional & Troubleshooting Checklist](#bab-7-tanya-jawab-operasional--troubleshooting-checklist)

---

# BAB 1: ARSITEKTUR EKOSISTEM & INTEGRASI MULTI-LAPTOP

### 1.1 Filosofi Pemisahan Sistem (*Separation of Duties*)
Untuk menjaga akuntabilitas keuangan dan kelancaran fisik di lapangan, SMK Muhammadiyah Denpasar memisahkan pencatatan administrasi menjadi **2 entitas mandiri yang saling terhubung secara cerdas**:

```
┌─────────────────────────────────────────────────────────────┐
│                 💻 LAPTOP A: RUANG SPMB & TU                │
│             (Fokus: Finansial & Administrasi Calon Siswa)   │
│                                                             │
│  • Pendaftaran Siswa Baru (SPMB Online)                     │
│  • Kas Penerimaan Pembayaran Biaya Masuk & Seragam         │
│  • Pool Khusus Calon Siswa Baru (Kesiswaan)                 │
│  • Dashboard Manajerial: Total Kas Seragam vs HPP Budget    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                🔄 TRANSFER FILE SINKRONISASI
                (Via Flashdisk / WhatsApp Tim)
                1. SYNC_SISWA_SPMB_KE_SERAGAM_[Tgl].json
                2. UPDATE_DARI_GUDANG_SERAGAM_[Tgl].json
                               │
┌──────────────────────────────▼──────────────────────────────┐
│             👕 LAPTOP B: RUANG LOGISTIK & SERAGAM           │
│             (Fokus: Fisik Barang, Fitting & Distribusi)     │
│                                                             │
│  • Input Nota Pembelian Grosir Konveksi (Stok Masuk)        │
│  • Retur Seragam Cacat / Rusak ke Supplier                  │
│  • Cek Ukuran Fisik per Item (A1 s/d C5)                    │
│  • Verifikasi Izin Serah Baju (Lunas vs Belum Bayar)        │
│  • Cetak Kwitansi Tanda Terima Bertandatangan Siswa         │
│  • Pencatatan Request Ukuran Khusus / Custom                │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Tiga Prinsip Keamanan Data Sekolah
1. **Prinsip Non-Destruktif (Anti-Overwrite):**
   Proses penarikan data calon siswa dari Laptop A ke Laptop B **TIDAK AKAN PERNAH menghapus atau me-reset seragam yang kemarin sudah diserahkan kepada siswa**.
2. **Kemandirian Operasional (100% Offline Capable):**
   Kedua laptop dapat beroperasi penuh tanpa bergantung pada internet sekolah. Pertukaran data dilakukan dengan berkas terenkripsi ringan berbasis JSON/Excel.
3. **Perlindungan Snapshot Harian Otomatis:**
   Sistem seragam secara otomatis menyimpan salinan memori 7 hari terakhir pada jam pembukaan harian, sehingga kesalahan manusia (*human error*) dapat dipulihkan dalam 1 klik.

---

# BAB 2: STANDAR OPERASIONAL KOORDINATOR SPMB & KEUANGAN

> **Penanggung Jawab:** Tim Pendaftaran Siswa Baru (SPMB) & Bendahara Penerimaan Sekolah.  
> **Aplikasi yang Digunakan:** `spmb-online/index.html` dan `excel-to-web-app/index.html`.

### 2.1 Alur Penerimaan & Verifikasi Pembayaran Seragam
Setiap calon siswa baru yang mendaftar wajib menyelesaikan administrasi keuangan seragam sebelum diizinkan mengambil seragam fisik di gudang.

```
[Siswa Mendaftar] ──> [Bayar ke Kasir SPMB] ──> [Input Kuitansi Kas]
                                                        │
                      ┌─────────────────────────────────┴─────────────────┐
                      ▼                                                   ▼
            [Status: LUNAS]                                     [Status: BELUM BAYAR / ANGSURAN]
                   │                                                              │
   (Diizinkan Mengambil Seragam Lengkap)                       (Kunci Fisik Seragam di Gudang)
```

### 2.2 Navigasi Menu SPMB & Keuangan Terpadu
1. **Menu Pendaftaran Siswa Baru (`spmb-online`):**
   - Menginput data calon siswa: Nama Lengkap, NISN/No Pendaftaran, Jalur Masuk, Jenis Kelamin, Pilihan Jurusan (Kuliner, DKV, Perhotelan), dan No WhatsApp Orang Tua.
   - Mengisi perkiraan ukuran paket awal (S, M, L, XL, XXL) sebagai referensi pemesanan bahan konveksi.
2. **Menu Kas & Pembayaran Siswa (`excel-to-web-app`):**
   - **Kategori Pembayaran Seragam:** Pilih pos penerimaan `Seragam Siswa Baru`.
   - **Input Nilai Pembayaran:**
     - Jika membayar penuh: Set status **Lunas**.
     - Jika membayar sebagian (DP): Set status **Angsuran** dan ketik nominal yang disetor.
     - Jika belum ada setoran: Biarkan status **Belum Bayar**.
3. **Dashboard Perlengkapan & Seragam (Tingkat Manajerial):**
   - Menampilkan total penerimaan kas seragam vs HPP pengadaan konveksi.
   - Memberikan laporan persentase siswa yang sudah melunasi kewajiban seragam.

### 2.3 Prosedur Ekspor Data ke Tim Seragam (Setiap Pagi / Saat Ada Siswa Lunas Baru)
1. Buka aplikasi Kesiswaan / SPMB pada Laptop A.
2. Masuk ke navigasi **Pool Khusus Calon Siswa Baru TP 2026/2027**.
3. Klik tombol biru **`[📤 Ekspor ke Laptop Seragam]`**.
4. Berkas bernama `SYNC_SISWA_SPMB_KE_SERAGAM_[Tanggal].json` akan otomatis terunduh di folder *Downloads*.
5. Kirimkan berkas tersebut ke Laptop Tim Seragam melalui WhatsApp Web atau salin ke flashdisk.

---

# BAB 3: STANDAR OPERASIONAL KOORDINATOR KESISWAAN

> **Penanggung Jawab:** Wakil Kepala Sekolah Bidang Kesiswaan & Staf Tata Tertib.  
> **Aplikasi yang Digunakan:** `kesiswaan-app/index.html`.

### 3.1 Manajemen Pool Khusus Calon Siswa Baru TP 2026/2027
Agar data buku induk definitif, presensi harian, dan sistem poin merit kelas X, XI, XII yang sedang berjalan tidak tercampur, calon siswa baru ditempatkan di wadah khusus prapenerimaan (*Pool Calon Siswa*).

#### Keuntungan Pool Khusus:
- Tidak mengacaukan statistik absensi siswa aktif berjalan.
- Data ukuran seragam dan status pembayaran terisolasi rapi sampai Masa Fortasi (MPLS) selesai.
- Saat tahun ajaran baru resmi dimulai, terdapat tombol 1-klik untuk mempromosikan calon siswa ke kelas definitif (X Kuliner, X DKV, X Perhotelan).

### 3.2 Navigasi & Operasional Menu Kesiswaan
1. **Navigasi Pool Calon Siswa Baru:**
   - Memantau total calon siswa yang terdaftar per program studi.
   - Melihat indikator:
     - 🟢 **Lunas Administrasi** (Siap Ambil Seragam).
     - 🟡 **Angsuran / DP** (Kebijakan Khusus Pimpinan).
     - 🔴 **Belum Bayar** (Kunci Pengambilan Seragam).
2. **Fitur Ekspor & Update Gudang (Beda Laptop):**
   - Tombol **`+ Tambah Calon Manual`**: Digunakan jika ada calon siswa yang mendaftar langsung di meja kesiswaan tanpa lewat formulir online.
   - Tombol **`Ekspor ke Laptop Seragam`**: Menghasilkan berkas sinkronisasi resmi untuk tim seragam.
   - Tombol **`Update dari Gudang`**: Digunakan di sore hari untuk membaca berkas `UPDATE_DARI_GUDANG_SERAGAM_[Tanggal].json` dari tim gudang. Sistem kesiswaan otomatis mengupdate kolom:
     - *Status Seragam:* Lengkap / Kurang / Belum Mengambil.
     - *Jumlah Item yang Sudah Diterima:* (misal: 4 dari 5 item).
     - *Kekurangan Seragam:* (misal: Baju Batik A2 masih tunggu konveksi).
3. **Komunikasi Orang Tua / Siswa (WhatsApp Gateway):**
   - Setiap baris siswa memiliki ikon WhatsApp hijau.
   - Sekali klik, sistem otomatis menyusun pesan resmi undangan pengambilan seragam lengkap dengan rincian status bayar siswa.

---

# BAB 4: STANDAR OPERASIONAL KOORDINATOR SERAGAM & LOGISTIK GUDANG

> **Penanggung Jawab:** Koordinator Seragam, Petugas Gudang, & Tim Fitting Seragam.  
> **Aplikasi yang Digunakan:** `sistem-seragam/index.html`.

Aplikasi ini adalah pusat kendali fisik seluruh inventaris seragam sekolah.

```
┌────────────────────────────────────────────────────────────────────────┐
│               NAVIGASI UTAMA SISTEM PENGELOLAAN SERAGAM                │
├────────────────────────────────────────────────────────────────────────┤
│ [📊 Dashboard]    Ringkasan Real-Time Stok, Sisa Fisik Rak, & Nilai Aset│
│ [📥 Stok Masuk]   Input Nota Pembelian dari Toko / Penjahit Konveksi   │
│ [🔄 Retur Gudang] Input Pengembalian Barang Cacat / Salah Jahit        │
│ [👥 Status Siswa] Distribusi Seragam, Mode Cepat & Matriks A1-C5       │
│ [🖨️ Tanda Terima] Cetak Kwitansi Resmi Bukti Penyerahan & Kirim WA    │
│ [📝 Request]      Pencatatan Pesanan Ukuran Khusus / Custom (Jumbo/Kecil)│
│ [🏷️ Master Item]  Katalog Kode Seragam (Kode, Nama, Kategori, Ukuran)  │
│ [⚙️ Pengaturan]   Identitas Sekolah, Snapshot Cadangan, & Clear Data   │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 4.1 Modul 1: Dashboard & Monitoring Real-Time Stok (Tab 1)
Menampilkan 4 kartu KPI utama di bagian atas:
1. **Total Stok Masuk:** Akumulasi seluruh seragam yang masuk dari faktur nota konveksi.
2. **Total Keluar ke Siswa:** Jumlah pakaian fisik yang telah diserahkan ke tangan siswa.
3. **Total Retur Supplier:** Pakaian cacat yang dikembalikan ke pihak penjahit.
4. **Sisa Stok Fisik di Rak:** Kuantitas bersih yang wajib ada secara fisik di lemari/rak gudang.
   $$\text{Sisa Stok} = \text{Total Masuk} - \text{Total Keluar} - \text{Total Retur}$$

> **Fitur Penting:** Tabel rekapitulasi pada dashboard dilengkapi kolom pencarian dan filter peruntukan (Semua / Putra Saja / Putri Saja). Jika ada sisa stok bernilai kurang dari 5 pcs, baris otomatis berwarna oranye sebagai peringatan *Restock*.

---

### 4.2 Modul 2: Input Stok Masuk Berdasarkan Nota Pembelian (Tab 2)
Digunakan setiap kali kiriman seragam dari konveksi/penjahit datang ke sekolah.

#### Langkah Operasional Input Nota:
1. Klik menu **Input Stok Masuk (Nota Pembelian)**.
2. Klik tombol **`+ Catat Stok Masuk`**.
3. Isi kolom formulir:
   - **Tanggal Nota:** Tanggal faktur pengiriman barang.
   - **Nomor / Kode Nota:** Misal `NOTA-001`, `NOTA-KONVEKSI-05`.
   - **Kode & Nama Item:** Pilih dari dropdown master (misal: `A1 - A1 Putih`).
   - **Peruntukan:** Otomatis terisi sesuai master (*Umum / Putra / Putri*).
   - **Pilihan Ukuran:** Pilih ukuran fisik barang yang masuk (misal: `14`, `15`, `S`, `M`, `L`, `XL`, atau `All` untuk aksesoris).
   - **Jumlah (Pcs):** Kuantitas barang yang diterima fisik.
   - **Keterangan:** Misal *"Pengiriman gelombang 1 bahan katun"*.
4. Klik **`Simpan Stok Masuk`**. Stok di dashboard otomatis bertambah real-time.

---

### 4.3 Modul 3: Pencatatan Retur Gudang ke Supplier (Tab 3)
Digunakan apabila ditemukan seragam dengan kancing lepas, jahitan sobek, noda kain, atau salah ukuran dari penjahit.

#### Langkah Operasional Retur:
1. Buka menu **Retur Stok Gudang**.
2. Klik tombol **`+ Catat Retur Baru`**.
3. Pilih kode item seragam, nomor nota asal barang, ukuran spesifik yang diretur, jumlah pcs, dan alasan retur (misal: *"Resleting rusak"*).
4. Klik **`Simpan Retur`**. Kuantitas stok gudang akan otomatis dipotong agar hitungan audit fisik tetap akurat.

---

### 4.4 Modul 4: Distribusi Siswa & Penyerahan Fisik Seragam (Tab 4)
Menu ini menyediakan **2 Mode Tampilan Fleksibel**:
- **Mode 1 (Tampilan Ringkas & Cepat - Default):** Sangat mudah dibaca. Menampilkan kolom:
  - *Identitas Siswa:* NIS, Nama, Jurusan, Jenis Kelamin.
  - *Status Bayar:* Lunas (Hijau), Angsuran (Kuning), Belum Bayar (Merah).
  - *Seragam yang SUDAH Diterima:* Ditampilkan dalam tag hijau (misal: `A1: 15`, `A2: 15`, `C1: All`).
  - *Seragam yang BELUM Diterima (Kekurangan):* Ditampilkan dalam tag oranye/merah tebal sehingga petugas langsung tahu baju apa yang harus dicari di rak.
- **Mode 2 (Tampilan Matriks Lengkap A1-C5):** Menampilkan tabel matriks 29 kolom untuk petugas yang ingin memeriksa detail ukuran seluruh item seragam secara mendalam.

#### 4 Kartu KPI Filter Cepat (1-Klik):
Di atas tabel terdapat 4 kartu statistik interaktif. Klik salah satu kartu untuk menyaring data siswa seketika:
- 🔴 **Belum Mengambil:** Siswa yang belum menerima 1 potong baju pun.
- 🟡 **Kurang Seragam:** Siswa yang baru menerima sebagian (ada baju yang masih menunggu stok).
- 🟢 **Sudah Lengkap:** Siswa yang seluruh paket seragam wajibnya telah terpenuhi.
- 🔵 **Seluruh Siswa:** Menampilkan seluruh siswa terdaftar.

#### Alur Penyerahan Fisik Seragam ke Siswa:
1. Saat siswa datang ke ruang logistik, cari namanya pada kolom pencarian (bisa ketik Nama atau NIS).
2. Periksa badge **Status Pembayaran**:
   - Jika **Lunas:** Petugas dapat langsung menyerahkan seragam.
   - Jika **Belum Bayar:** Sistem akan menampilkan peringatan kuning tebal: *"Peringatan Administrasi: Siswa belum menyelesaikan pembayaran seragam!"*. Penyerahan harus dikonfirmasi terlebih dahulu kepada bendahara.
3. Klik tombol biru **`[👕 Serah Seragam]`** pada baris siswa terkait.
4. Muncul jendela *Modal Serah Terima Seragam*:
   - Terdapat daftar seluruh seragam wajib siswa sesuai program studinya.
   - Petugas memilih ukuran yang diserahkan untuk setiap item (tersedia tombol cepat *[Centang Semua Paket Lengkap]*).
   - Masukkan nama petugas yang melayani dan tanggal penyerahan.
5. Klik **`Simpan Penyerahan Seragam`**.
   - Stok gudang otomatis terpotong saat itu juga.
   - Status kelengkapan siswa otomatis berubah (Lengkap / Kurang).

---

### 4.5 Modul 5: Cetak Tanda Terima Fisik & WhatsApp Notifikasi (Tab 5)
1. **Cetak Bukti Fisik Kwitansi:**
   - Pilih siswa dari dropdown pemilih siswa.
   - Halaman kwitansi resmi langsung terformat rapi dengan kop sekolah SMK Muhammadiyah Denpasar, logo resmi, rincian seragam yang sudah diserahkan, catatan kekurangan yang belum diserahkan, dan kolom tanda tangan 2 pihak (Petugas Gudang & Siswa/Orang Tua).
   - Klik tombol **`[🖨️ Cetak Kwitansi]`** untuk mencetak ke printer (*print/PDF*).
2. **Kirim Konfirmasi WhatsApp Otomatis:**
   - Klik tombol hijau **`[Kirim Bukti via WhatsApp]`**.
   - Sistem membuka pratinjau pesan WhatsApp yang sudah tersusun otomatis secara personal (menyebut nama siswa, seragam yang diambil, seragam yang kurang, dan tanggal pengambilan).
   - Klik **`Buka WhatsApp`** untuk langsung membuka obrolan ke nomor siswa/wali murid.

---

### 4.6 Modul 6: Permohonan Request Ukuran Khusus / Custom (Tab 6)
Digunakan jika postur tubuh siswa membutuhkan ukuran di luar standar baku sekolah (misal: ukuran sangat kecil nomor 12, atau ukuran sangat besar jumbo 4L/5L).

#### Alur Request Ukuran:
1. Klik menu **Request Ukuran Khusus**.
2. Klik tombol **`+ Catat Permohonan Ukuran`**.
3. Pilih siswa, pilih item seragam yang diminta, masukkan ukuran kustom yang diinginkan, dan catat lingkar dada/panjang celana pada kolom keterangan.
4. Status request dapat diubah langsung pada tabel:
   - 🟡 **Menunggu Konveksi** (Sedang dipesankan ke penjahit).
   - 🔵 **Dalam Proses Jahit**.
   - 🟢 **Selesai / Siap Ambil** (Barang sudah sampai di gudang dan siap diserahkan).

---

### 4.7 Modul 7: Master Katalog Kode Item Seragam (Tab 7)
Katalog baku seragam sekolah bersifat fleksibel dan dapat dikelola secara mandiri (*Fully Editable*).

```
┌────────────────────────────────────────────────────────────────────────┐
│             FITUR PENGELOLAAN MASTER ITEM SERAGAM                      │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Edit Kode Item       Ubah kode (misal A4a menjadi A4-KUL).          │
│                         Sistem otomatis memigrasikan data siswa!       │
│ 2. Edit Nama & Kategori Ubah nama seragam & kelompok kategori.         │
│ 3. Edit Peruntukan      Ubah peruntukan: Umum, Putra Saja, Putri Saja. │
│ 4. Edit Jurusan         Tentukan apakah khusus Kuliner, DKV, Hotel.    │
│ 5. Edit Pilihan Ukuran  Sesuaikan daftar ukuran standar dengan preset. │
│ 6. Tambah Item Baru     Tombol [+ Tambah Master Item] untuk seragam baru│
│ 7. Reset Baku Sekolah   Tombol [🔄 Reset Baku] kembalikan ke default.  │
└────────────────────────────────────────────────────────────────────────┘
```

#### Preset Cepat Pilihan Ukuran pada Form Master:
Untuk mempercepat pengetikan ukuran baru, disediakan tombol chip preset:
- `+ Baju (13-20, S-XXXL)` $\rightarrow$ Otomatis mengisi ukuran 13 sampai 20 dan S sampai XXXL.
- `+ Celana/Rok (26-40 & 7-15)` $\rightarrow$ Otomatis mengisi nomor celana putra dan rok putri.
- `+ S, M, L, XL, XXL, XXXL` $\rightarrow$ Standar ukuran umum.
- `+ All (Aksesoris / Standar)` $\rightarrow$ Standar sabuk, jilbab, dasi, songkok.

---

### 4.8 Modul 8: Pengaturan, Backup, & Auto-Daily Snapshot (Tab 8)
1. **Identitas Sekolah & Kop Cetak:**
   Mengatur nama sekolah, alamat, tahun ajaran aktif, nama petugas gudang *default*, dan format template pesan WhatsApp.
2. **Panel Auto-Daily Snapshot (Pemulihan Cadangan Harian):**
   - Menampilkan daftar titik cadangan 7 hari terakhir lengkap dengan jam, tanggal, jumlah siswa, dan jumlah transaksi nota masuk.
   - Tombol **`[Pulihkan]`**: Sekali klik untuk membatalkan kesalahan dan kembali ke kondisi snapshot terpilih.
   - Tombol **`[+ Buat Snapshot Sekarang (Checkpoint)]`**: Digunakan sebelum melakukan impor atau pembersihan data besar.
3. **Backup & Restore File:**
   - **Backup JSON:** Mengunduh seluruh basis data aplikasi menjadi file cadangan `.json`.
   - **Pulihkan JSON:** Mengunggah file cadangan untuk restorasi total.
   - **Pusat Pembersihan Data (Clear Data):** Opsi membersihkan data siswa lama dengan perlindungan unduh backup otomatis terlebih dahulu.

---

# BAB 5: PROSEDUR SINKRONISASI BEDA LAPTOP & DISASTER RECOVERY

Bab ini adalah panduan teknis operasional harian ketika aplikasi dijalankan pada **Laptop A (SPMB/Kesiswaan)** dan **Laptop B (Tim Seragam/Gudang)** yang berbeda fisik.

---

### 5.1 Siklus Sinkronisasi Harian (Pagi & Sore)

```mermaid
sequenceDiagram
    autonumber
    actor AdminSPMB as 💻 Laptop A (SPMB)
    actor Gudang as 👕 Laptop B (Seragam)

    Note over AdminSPMB,Gudang: PAGI HARI (Sebelum Pengambilan Seragam)
    AdminSPMB->>AdminSPMB: Ekspor file SYNC_SISWA_SPMB_KE_SERAGAM_[Tgl].json
    AdminSPMB-->>Gudang: Kirim via WhatsApp Tim / Flashdisk
    Gudang->>Gudang: Klik "Tarik Siswa SPMB" -> Upload File JSON
    Note over Gudang: 🛡️ Smart-Merge Aktif: Siswa baru masuk, status bayar lunas terupdate,<br/>dan seragam yang kemarin sudah diserahkan TETAP AMAN 100%!

    Note over Gudang: SIANG HARI (Pelayanan Fisik di Gudang)
    Gudang->>Gudang: Penyerahan Baju, Cek Ukuran, & Cetak Kwitansi

    Note over AdminSPMB,Gudang: SORE HARI (Penutupan Buku & Laporan)
    Gudang->>Gudang: Klik "Kirim ke SPMB" -> Unduh UPDATE_DARI_GUDANG_SERAGAM_[Tgl].json
    Gudang-->>AdminSPMB: Kirim file via WhatsApp Tim
    AdminSPMB->>AdminSPMB: Klik "Update dari Gudang" pada Pool Kesiswaan
    Note over AdminSPMB: Dashboard Kesiswaan langsung terupdate:<br/>Mengetahui berapa siswa yang sudah lengkap & sisa stok!
```

---

### 5.2 Langkah Demi Langkah di Laptop Tim Seragam (Laptop B)
1. Buka aplikasi Sistem Seragam di Google Chrome atau Microsoft Edge.
2. Di toolbar atas, klik tombol **`[📥 Tarik Siswa SPMB]`**.
3. Pada jendela yang muncul, perhatikan banner hijau:  
   *`🛡️ Jaminan Perlindungan Smart-Merge Non-Destruktif Aktif`*.
4. Pada baris **Cara 1: Unggah File Sinkronisasi dari Laptop SPMB (.json)**, klik **`[Pilih File JSON SPMB]`**.
5. Pilih file `SYNC_SISWA_SPMB_KE_SERAGAM_...json` yang dikirimkan oleh tim SPMB.
6. Sistem memproses dalam 1 detik dan menampilkan **Jendela Laporan Hasil Smart-Merge**:
   - 🟢 **Siswa Baru Ditambahkan:** Menampilkan jumlah pendaftar baru yang baru masuk.
   - 🔵 **Status Bayar Diperbarui:** Menampilkan berapa siswa yang statusnya berubah menjadi *Lunas*.
   - 🛡️ **Riwayat Seragam Terlindungi:** Memastikan bahwa siswa yang kemarin sudah mengambil baju tetap utuh (0 terhapus).
   - 👥 **Total Siswa Aktif Sekarang:** Jumlah total siswa terdaftar di sistem.
7. Klik **`Mengerti & Selesai`**. Data langsung siap digunakan untuk melayani siswa.

---

### 5.3 Prosedur Ekspor Balasan ke Dashboard SPMB (Sore Hari)
1. Setelah pelayanan seragam selesai di sore hari, buka tab **Status Siswa & Seragam**.
2. Di sebelah tombol *Tarik Siswa SPMB*, klik tombol biru langit **`[📤 Kirim ke SPMB]`**.
3. File `UPDATE_DARI_GUDANG_SERAGAM_[Tanggal].json` otomatis terunduh.
4. Kirimkan file ini ke staf SPMB/Kesiswaan.
5. Staf SPMB cukup membuka aplikasi kesiswaannya dan menekan tombol **`[Update dari Gudang]`**. Dashboard sekolah langsung sinkron menampilkan data siswa yang bajunya sudah lengkap maupun yang masih kurang.

---

### 5.4 Penanganan Insiden & Pemulihan Cadangan (Disaster Recovery)

| Kasus Insiden | Penyebab | Tindakan Solusi Cepat |
| :--- | :--- | :--- |
| **Salah Klik / Data Siswa Terhapus** | Petugas tidak sengaja menekan menu reset atau hapus siswa | 1. Buka **Tab 8 (Pengaturan)**.<br>2. Lihat panel **Auto-Daily Snapshot**.<br>3. Cari snapshot sebelum kejadian (misal: snapshot pagi).<br>4. Klik tombol **`[Pulihkan]`**. Seluruh data kembali normal seketika. |
| **Laptop Mati Mendadak / Baterai Habis** | Gangguan daya listrik saat pembagian seragam | Cukup nyalakan kembali laptop dan buka browser. Seluruh data terakhir **otomatis tersimpan permanen di memori lokal** dan tidak akan hilang. |
| **Muncul Siswa dengan NIS Ganda** | Input manual ganda di dua menu berbeda | Buka tab **Status Siswa**, cari nama siswa, klik tombol merah **`[🗑️]`** pada baris duplikat yang belum memiliki riwayat seragam. |
| **Ganti Laptop Baru untuk Tim Seragam** | Laptop lama diservis atau rusak | 1. Di laptop lama, klik **Pengaturan** $\rightarrow$ **`[Backup JSON]`**.<br>2. Pindahkan file backup ke laptop baru.<br>3. Buka sistem seragam di laptop baru, klik **Pengaturan** $\rightarrow$ **`[Pulihkan dari File JSON]`**. |

---

# BAB 6: KATALOG MASTER KODE BAKU SERAGAM & STANDAR UKURAN

Berikut adalah susunan katalog resmi seragam SMK Muhammadiyah Denpasar:

### 6.1 Kelompok A: Seragam Atasan Siswa
| Kode | Nama Resmi Seragam | Kategori | Peruntukan | Pilihan Standar Ukuran | Keterangan Jurusan |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **A1** | A1 Putih | Baju Siswa | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Semua Jurusan |
| **A2** | A2 Batik | Baju Siswa | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Semua Jurusan |
| **A3** | A3 HW (Hizbul Wathan) | Baju Siswa | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Semua Jurusan |
| **A4a** | A4a Kuliner | Baju Prodi | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Khusus Jurusan Kuliner |
| **A4b** | A4b Perhotelan | Baju Prodi | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Khusus Jurusan Perhotelan |
| **A4c** | A4c DKV | Baju Prodi | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Khusus Jurusan DKV |
| **A6** | A6 Rompi Endek | Baju Siswa | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Semua Jurusan |
| **A7** | A7 Kaos Olahraga | Baju Siswa | Umum | 13, 14, 15, 16, 17, 18, 19, 20, S, M, L, XL, XXL, XXXL | Semua Jurusan |
| **A8** | A8 Kaos Fortasi | Baju TS / Fortasi | Umum | S, M, L, XL, XXL, XXXL, 5 | Semua Jurusan |
| **A9** | A9 Baju TS (Tapak Suci) | Baju TS / Fortasi | Umum | S, M, L, XL, XXL, XXXL | Semua Jurusan |

---

### 6.2 Kelompok B: Seragam Bawahan Siswa
| Kode | Nama Resmi Seragam | Kategori | Peruntukan | Pilihan Standar Ukuran |
| :---: | :--- | :--- | :---: | :--- |
| **B1** | B1 Abu-Abu (Celana/Rok) | Bawahan Siswa | Umum | 7, 8, 9, 10, 11, 12, 13, 14, 15, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40 |
| **B2** | B2 Hitam (Celana/Rok) | Bawahan Siswa | Umum | 7, 8, 9, 10, 11, 12, 13, 14, 15, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40 |
| **B3** | B3 HW Cokelat (Celana/Rok) | Bawahan Siswa | Umum | 7, 8, 9, 10, 11, 12, 13, 14, 15, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40 |
| **B4** | B4 Training Olahraga | Bawahan Siswa | Umum | 7, 8, 9, 10, 11, 12, 13, 14, 15, 26-40, S, M, L, XL, XXL |

---

### 6.3 Kelompok C: Aksesoris Siswa
| Kode | Nama Resmi Seragam | Kategori | Peruntukan | Pilihan Standar Ukuran |
| :---: | :--- | :--- | :---: | :--- |
| **C1** | C1 Sabuk HW | Aksesoris | Umum | All |
| **C2** | C2 Kerudung Putih | Aksesoris | Khusus Putri | All |
| **C3** | C3 Kerudung Abu-Abu | Aksesoris | Khusus Putri | All |
| **C4** | C4 Kerudung Hitam | Aksesoris | Khusus Putri | All |
| **C5** | C5 Kerudung HW | Aksesoris | Khusus Putri | All |

---

### 6.4 Kelompok F: Seragam Guru, Bahan Kain, & Lainnya
| Kode | Nama Resmi Item | Kategori | Peruntukan | Standar Ukuran |
| :---: | :--- | :--- | :---: | :--- |
| **F1** | FGM Putra | Seragam Guru | Putra | M, L, XL, XXL, All |
| **F2** | FGM Putri | Seragam Guru | Putri | M, L, XL, XXL, All |
| **F3** | Jilbab FGM dan HW | Aksesoris Guru | Umum | A, All |
| **F4** | Majelis Putra | Seragam Guru | Putra | M, L, XL, All |
| **F5** | Majelis Putri | Seragam Guru | Putri | M, L, XL, All |
| **F6** | Kain FGM | Bahan Kain Guru | Umum | All, 3.5m |
| **F7** | Kain Batik Majelis | Bahan Kain Guru | Umum | All, 3.5m |
| **F8** | Sampel Celana HW | Bawahan Guru | Umum | All |
| **F9** | Kain Celana HW | Bahan Kain Guru | Umum | All, 3m |
| **F10** | Kain Baju HW | Bahan Kain Guru | Umum | All, 3m |
| **F11** | Celana HW Guru | Bawahan Guru | Umum | 34, 37, 39, All |
| **F12** | Songkok Bordir Logo | Aksesoris Guru | Umum | All |
| **F13** | Fortasi Guru | Baju Guru | Umum | S, M, L, XL, XXL, All |

---

# BAB 7: TANYA-JAWAB OPERASIONAL & TROUBLESHOOTING CHECKLIST

### Q1: "Apakah aplikasi ini memerlukan koneksi internet untuk bekerja?"
> **Jawaban:** **TIDAK.** Seluruh aplikasi (`sistem-seragam`, `kesiswaan-app`, dan `excel-to-web-app`) dirancang murni berbasis HTML, CSS, dan JavaScript lokal (*Client-Side Engine*). Anda dapat membuka dan menjalankan sistem secara penuh di tengah gudang tanpa sinyal internet atau Wi-Fi.

### Q2: "Apakah aman mematikan laptop tanpa menekan tombol simpan khusus?"
> **Jawaban:** **SANGAT AMAN.** Setiap kali Anda selesai menginput nota masuk, mencatat retur, atau membagikan baju ke siswa, sistem secara otomatis mengeksekusi fungsi `saveAppState()` ke penyimpanan permanen browser (`localStorage`). Anda dapat langsung menutup browser atau mematikan laptop kapan saja.

### Q3: "Mengapa siswa tidak muncul saat dicari di menu penyerahan seragam?"
> **Pemeriksaan Cepat:**
> 1. Pastikan data calon siswa baru sudah ditarik dari SPMB (klik tombol *Tarik Siswa SPMB*).
> 2. Periksa filter status KPI di bagian atas: pastikan memilih **Seluruh Siswa** (bukan sedang terfilter di *Sudah Lengkap*).
> 3. Periksa ejaan nama atau gunakan pencarian nomor NIS.

### Q4: "Bagaimana jika siswa ingin menukar ukuran seragam setelah dibawa pulang?"
> **Langkah Penukaran:**
> 1. Buka menu **Status Siswa & Seragam**.
> 2. Cari nama siswa tersebut, lalu klik ukuran item yang ingin ditukar (misal pada kolom A1 tertulis `14`).
> 3. Jendela edit ukuran cepat (*Quick Edit*) akan terbuka.
> 4. Ubah nomor `14` menjadi `15`.
> 5. Klik **`Simpan Perubahan`**. Stok ukuran 14 di gudang otomatis bertambah kembali 1 pcs, dan stok ukuran 15 otomatis terpotong 1 pcs.

---

### PANDUAN RINGKAS PETUGAS GUDANG (TEMPEL DI MEJA LOGISTIK)
```
┌────────────────────────────────────────────────────────────────────────┐
│               CHECKLIST 3 MENIT PETUGAS LOGISTIK SERAGAM               │
├────────────────────────────────────────────────────────────────────────┤
│ 1. [PAGI]      Buka Browser Chrome -> Buka Sistem Seragam              │
│ 2. [SINKRON]   Klik "Tarik Siswa SPMB" -> Upload File JSON dari SPMB   │
│ 3. [LAYANI]    Cari Nama Siswa -> Cek Status Lunas -> Klik Serah Baju  │
│ 4. [CETAK]     Pilih Siswa di Menu Cetak -> Print Kwitansi Tanda Terima│
│ 5. [SORE]      Klik "Kirim ke SPMB" -> Kirim File Hasil ke Tim SPMB    │
│ 6. [SELESAI]   Tutup Browser. Data otomatis aman 100%!                 │
└────────────────────────────────────────────────────────────────────────┘
```

---
*Buku Panduan ini disusun secara resmi oleh Tim Pengembang Sistem Informasi Sekolah SMK Muhammadiyah Denpasar untuk menjamin tata kelola operasional logistik seragam yang akuntabel, transparan, dan modern.*
