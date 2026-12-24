# MANUAL OPERASIONAL & TROUBLESHOOTING
## Ekosistem SKeMSA Aplikasi Terpadu (Online: GitHub • Supabase • Netlify)
**SMK Muhammadiyah Denpasar — Tahun Ajaran 2026/2027**

---

## 1. Memahami Hubungan GitHub, Supabase, dan Netlify

Agar tidak pernah bingung, ingatlah analogi 3 bagian sederhana ini:

```text
[ Laptop Admin (Edit File) ]
            │
            ▼  (Klik 2x UPDATE_ONLINE_GITHUB_NETLIFY.bat)
[ GitHub: smkmuh-lang/skemsa-denpasar ]  ◄── LEMARI FILE KODE PROGRAM (HTML/CSS/JS)
            │
            ▼  (Otomatis dalam ±15 detik)
[ Netlify: https://skemsa-denpasar.netlify.app ]  ◄── ETALASE WEBSITE ONLINE (Dibuka Guru & Siswa)
            │
            ▼  (Saat klik Tarik / Kirim di tombol Cloud Supabase)
[ Supabase: https://xxxx.supabase.co ]  ◄── LEMARI DATA SEKOLAH (Siswa, Guru, Nilai, Kas, BK, Perpus)
```

| Platform | Peran | Kapan Dipakai? |
| :--- | :--- | :--- |
| **GitHub** | Menyimpan **file kode aplikasi** (`index.html`, `.js`, folder aplikasi). Wajib diset **Private**. | Hanya saat **Admin meng-update / memperbaiki kode aplikasi**. |
| **Netlify** | Menampilkan kode dari GitHub menjadi **website online HTTPS** (`skemsa-denpasar.netlify.app`). | Dibuka **setiap hari** oleh Guru, Staf, & Siswa dari laptop/HP. |
| **Supabase** | Menyimpan **database operasional sekolah** (nama siswa, absensi, nilai, SPMB, SPP, BK, perpustakaan, daftar akun guru). | Dipakai **setiap hari** lewat tombol **Cloud Supabase** (Tarik / Kirim data). |

---

## 2. SOP Ketika Ada Perbaikan atau Penambahan Fitur File

Setiap kali ada perbaikan kode atau penambahan materi/fitur di folder `C:\Users\user\.gemini\antigravity\scratch\`:

1. **Klik dua kali** file **`UPDATE_ONLINE_GITHUB_NETLIFY.bat`** di folder `scratch`.
2. Tunggu sampai jendela hitam menampilkan **`main -> main`** dan tulisan **SELESAI**.
   - Script ini otomatis menyalin file bersih ke `D:\SKeMSA-App\` lalu mengirimnya ke GitHub `smkmuh-lang/skemsa-denpasar`.
3. **Jika Netlify sudah terhubung ke GitHub (`smkmuh-lang/skemsa-denpasar`):**
   - Tunggu ±15–20 detik → website `https://skemsa-denpasar.netlify.app` **otomatis terupdate**.
4. **Jika Netlify masih mode upload manual (`Build and deploy > Files`):**
   - Buka dashboard proyek di `app.netlify.com` → klik **Build and deploy > Files** (atau tombol **↑ Publish**) → upload folder `D:\SKeMSA-App\`.
5. **Di browser (Chrome/Edge/HP):** tekan **`Ctrl + Shift + R`** untuk memuat tampilan terbaru.

---

## 3. Sistem Login, Password Per-Guru & Hak Akses Menu

Karena website sudah online, Portal Utama dilengkapi **Layar Login** dan **Pengaturan Hak Akses Per-Menu** (data akun otomatis tersinkron ke Supabase!).

### Akun Default Awal *(Segera ganti password Admin di menu Akun Guru!)*
| Peran | Username | Password Default | Menu yang Bisa Diakses |
| :--- | :--- | :--- | :--- |
| **Admin / Kepsek** | `admin` | `skemsa2026` | **Semua 17 Menu** + Tombol **Akun Guru** + Cloud Supabase |
| **Bendahara** | `bendahara` | `bendahara123` | SPMB Utama, SPP Bulanan, Tutup Buku SPMB, RAB SPMB |
| **Guru BK / Kesiswaan** | `bk` | `bk123` | SIM Kesiswaan, BK & Konseling SMK, Sistem Seragam |
| **Guru Mapel** | `guru` | `guru123` | Buku Guru, Media Ajar & LKPD, Perpustakaan, E-Rapor, Penilaian AI, Sertifikat |
| **TU & Perpustakaan** | `tu` | `tu123` | Perpustakaan Digital, SIM-TU, Resume Rapat, Sarpras |

### Cara Menambah Akun & Memilih Menu untuk Masing-Masing Guru
1. Login sebagai **`admin`**.
2. Klik tombol **Akun Guru** (kuning) di header atas.
3. Isi **Username**, **Password/PIN**, **Nama Lengkap**, dan **Jabatan** guru tersebut.
4. **Centang** aplikasi mana saja yang boleh diakses oleh guru tersebut → klik **Simpan Akun**.
5. Klik **Cloud Supabase → Kirim yang Terupdate** agar akun baru tersebut langsung bisa dipakai login dari laptop/HP guru yang bersangkutan!

> **Catatan untuk Siswa:** Siswa tidak perlu login Portal Utama. Cukup bagikan link langsung ke `https://skemsa-denpasar.netlify.app/media-ajar-interaktif/` atau `.../perpustakaan-app/`.

---

## 4. Alur Kerja Harian Multi-Laptop (Agar Data Tidak Saling Timpa)

1. **Setup Awal di Laptop/HP Guru Baru (Cukup 1 Kali Saja):**
   - Buka `https://skemsa-denpasar.netlify.app` → login dengan akun guru.
   - Klik **Cloud Supabase** → masukkan **Project URL** (`.supabase.co`) & **Publishable/Anon Key** → klik **Simpan & Tes** → klik **Tarik dari Cloud**.
2. **Pagi / Sebelum Mulai Input:**
   - Klik **Cloud Supabase** → klik **Tarik dari Cloud** untuk mengambil data terbaru dari staf/guru lain.
3. **Selesai Input / Sore Hari:**
   - **Khusus Buku Guru (Mode Anti-Timpa Per-Akun):** Cukup klik tombol **Simpan (Cloud)** langsung di kiri bawah sidebar Buku Guru! Setiap akun guru memiliki ruang penyimpanan terpisah (`smkm_buku_guru_user_<username>`), sehingga **20 guru input nilai bersamaan tidak akan pernah saling menimpa**. Admin dapat melihat data seluruh guru lewat dropdown di sidebar kiri bawah Buku Guru setelah klik **Tarik**.
   - **Untuk modul lain (SPMB, SPP, BK, Kesiswaan, Perpus):** Kembali ke Portal Utama → klik **Cloud Supabase** → pilih **Target Modul yang baru dikerjakan** → klik tombol hijau **Kirim yang Terupdate**.

---

## 5. Panduan Troubleshooting (Masalah Umum & Solusi Cepat)

| No | Gejala / Pesan Error | Penyebab | Solusi Cepat |
| :-: | :--- | :--- | :--- |
| 1 | `HTTP 401: Forbidden use of secret API key in browser` | Memasukkan **Secret Key** (`sb_secret_...` / `service_role`) ke kolom Supabase Key. | Ganti dengan **Publishable Key** (`sb_publishable_...`) atau **Legacy `anon` public key** (`eyJ...`) di *Supabase → Settings → API Keys*. |
| 2 | `HTTP 404: PGRST125 Invalid path specified` | Kolom Supabase URL ikut terisi `/rest/v1` atau path lain di belakangnya. | Isi URL hanya sampai `.supabase.co` saja (contoh: `https://xxxx.supabase.co`). |
| 3 | `HTTP 404: PGRST205 Could not find table 'public.skemsa_cloud_store'` | Script SQL belum dijalankan di Supabase. | Buka *Supabase → SQL Editor* → paste & **Run** seluruh isi file `SKEMSA_SUPABASE_ALL.sql`. |
| 4 | `HTTP 401: 42501 permission denied for table skemsa_cloud_store` | Role `anon` belum diberi izin `GRANT`. | Jalankan perintah `GRANT ALL ON TABLE public.skemsa_cloud_store TO anon, authenticated;` di SQL Editor Supabase. |
| 5 | `HTTP 404: <!DOCTYPE html> ... Netlify Page not found` | Salah memasukkan alamat **Netlify** ke dalam kolom **Supabase Project URL**. | Ganti kolom URL dengan alamat **`.supabase.co`**, bukan `.netlify.app`. |
| 6 | Muncul **`This site is private`** saat dibuka di HP/browser lain | Pengaturan *Visitor Access* di Netlify masih dikunci untuk tim/pemilik. | Di *Netlify → Project configuration → Access & security → Visitor access*, ubah menjadi **Public**. |
| 7 | Tampilan Netlify tidak berubah (`last published ...m ago`) setelah push GitHub | Proyek Netlify masih mode upload manual (`Files`), belum terhubung ke repo GitHub. | Di Netlify klik **Build and deploy → Connect to Git (GitHub)** → pilih repo `smkmuh-lang/skemsa-denpasar` (branch `main`), atau upload manual di **Build and deploy > Files**. |
| 8 | Di Chrome muncul *"Tidak ada aplikasi yang cocok dengan pencarian"* | Cache lama atau Autofill Chrome mengisi kotak pencarian. | Tekan `Ctrl + Shift + R` (Hard Reload), atau klik ikon kunci di address bar Chrome dan hapus sandi tersimpan lama untuk situs tersebut. |
| 9 | `127.0.0.1 can't reach page` saat login Git di `.bat` | OAuth callback browser terputus/terblokir firewall. | Gunakan tab **Token** pada pop-up login GitHub dengan Personal Access Token (`ghp_...`, centang `repo`). |
| 10 | Database Supabase gagal diakses setelah libur panjang (> 7 hari) | Paket gratis Supabase otomatis *pause* jika 7 hari tanpa aktivitas. | Login ke `supabase.com` → buka proyek `skemsa-denpasar` → klik tombol **Restore Project** (data 100% aman, tidak hilang). |
