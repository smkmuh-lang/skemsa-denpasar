# Panduan Step-by-Step Online-kan Ekosistem SKeMSA dengan Supabase

Panduan ini menjelaskan cara **memindahkan proyek dari folder `scratch`**, menghubungkan seluruh aplikasi SKeMSA ke **1 Database Cloud Supabase (Gratis)**, dan **meng-online-kan aplikasi secara gratis** agar bisa diakses seluruh guru & siswa dari sekolah maupun dari rumah.

---

## Langkah 1: Pindahkan Proyek dari Folder `scratch` ke Folder Permanen

Sebaiknya pindahkan hanya folder aplikasi aktif (tanpa file backup `.zip` atau file uji coba) ke folder permanen, misalnya `D:\SKeMSA-App\` (atau `C:\SKeMSA-App\`).

### Daftar Folder & File yang Wajib Disalin ke `D:\SKeMSA-App\`
**File utama di root:**
- `index.html` (Portal Utama SKeMSA)
- `shared-config.js`
- `skemsa-cloud-sync.js`
- `SKEMSA_SUPABASE_ALL.sql`
- `PANDUAN_ONLINE_SUPABASE_SKEMSA.md`

**Folder aplikasi aktif:**
- `buku-guru-app\`
- `media-ajar-interaktif\`
- `perpustakaan-app\`
- `bk-konseling-app\`
- `kesiswaan-app\`
- `excel-to-web-app\` (SPMB & Kasir)
- `spp-app\`
- `sistem-seragam\`
- `e-rapor-smk\`
- `sim-tu-muhammadiyah\`
- `resume-rapat-app\`
- `sarpras-app\`
- `penilaian-ai-app\`
- `sertifikat-juara-smk\`

*(Folder seperti `Backups`, `*-Copy`, `*.zip`, dan file `test_*.html` tidak perlu disalin ke folder produksi).*

---

## Langkah 2: Buat Akun & Proyek Supabase (Gratis, Tanpa Kartu Kredit)

1. Buka **[https://supabase.com](https://supabase.com)** → klik **Start your project**.
2. Daftar/Login menggunakan **email sekolah/pribadi** atau akun **GitHub**.
3. Klik **New Project**:
   - **Name:** `skemsa-denpasar`
   - **Database Password:** buat password kuat (simpan di catatan)
   - **Region:** pilih **Southeast Asia (Singapore)** agar cepat diakses dari Indonesia
   - Klik **Create new project** dan tunggu ±1–2 menit hingga status aktif (*Active*).

---

## Langkah 3: Buat Tabel Database Otomatis (1 Kali Saja)

1. Di dashboard Supabase sebelah kiri, klik menu **SQL Editor**.
2. Klik **New query**.
3. Buka file `SKEMSA_SUPABASE_ALL.sql` di folder proyek, **copy seluruh isinya**, lalu **paste** ke SQL Editor Supabase.
4. Klik tombol **Run** (pojok kanan bawah) → pastikan muncul tulisan **`Success. No rows returned`**.

---

## Langkah 4: Ambil Project URL & Anon Public Key

1. Di dashboard Supabase sebelah kiri, klik **Project Settings** (ikon gerigi di bawah) → pilih **API** (atau **Data API / API Keys**).
2. Salin 2 informasi ini:
   - **Project URL** (contoh: `https://abcdefghijkl.supabase.co`)
   - **anon public key** (string panjang berawalan `eyJ...`)

---

## Langkah 5: Hubungkan di Portal Utama SKeMSA (1 Kali untuk Semua Aplikasi)

1. Buka `index.html` (Portal Utama SKeMSA).
2. Klik tombol **Cloud Supabase** di kanan atas header.
3. Masukkan **Supabase Project URL**, **Supabase Anon Public Key**, dan **Nama Guru / Operator**.
4. Klik **Simpan & Tes Koneksi** → pastikan muncul pesan:
   `✅ Terhubung ke Supabase! Tabel skemsa_cloud_store siap digunakan.`
5. Dari komputer utama (yang sudah berisi data siswa/guru), klik **Kirim Semua ke Cloud** untuk mengunggah data awal ke Supabase.

---

## Langkah 6: Online-kan Aplikasi Secara Gratis (Agar Semua Guru Bisa Akses dari Mana Saja)

Cara paling cepat dan **100% gratis** (tanpa perlu install XAMPP/server di sekolah):

### Opsi Termudah: Netlify Drop (2 Menit Jadi!)
1. Buka **[https://app.netlify.com/drop](https://app.netlify.com/drop)** (login gratis dengan email/GitHub).
2. **Drag & drop** folder `D:\SKeMSA-App\` langsung ke kotak upload di layar browser.
3. Tunggu ±30 detik → Netlify langsung memberikan link online HTTPS gratis, misalnya:
   `https://skemsa-denpasar.netlify.app` *(nama link bisa diubah di Site Settings → Change site name)*.
4. Bagikan link tersebut ke seluruh Guru & Staf SMK Muhammadiyah Denpasar!

*(Alternatif lain yang juga gratis: unggah folder ke **GitHub** lalu sambungkan ke **Vercel** agar tiap kali ada update kode langsung ter-publish otomatis).*

---

## Langkah 7: Alur Kerja Harian Guru (Agar Data Selalu Sinkron)

1. **Saat guru pertama kali membuka web SKeMSA di laptop/HP-nya:**
   - Klik **Cloud Supabase** di Portal Utama → masukkan URL & Anon Key sekolah (cukup 1 kali saja per perangkat).
   - Klik **Tarik Data dari Cloud** → seluruh data siswa, mapel, dan jadwal langsung muncul di perangkat guru tersebut.
2. **Setelah selesai input Absensi / Nilai / Konseling / Peminjaman:**
   - Kembali ke Portal Utama → klik **Cloud Supabase** → klik **Kirim Semua ke Cloud**.
3. **Catatan Paket Gratis Supabase:**
   - Jika tidak ada aktivitas sama sekali selama **7 hari** (misal libur panjang), proyek Supabase otomatis *pause*. Datanya **aman tidak hilang**, cukup login ke dashboard Supabase lalu klik **Restore Project**.
