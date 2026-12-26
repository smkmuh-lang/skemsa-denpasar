# DOKUMENTASI ARSITEKTUR TEKNIS & ROADMAP PENGEMBANGAN SKeMSA
**Sistem Informasi & Ekosistem Lab Terpadu — SMK Muhammadiyah Denpasar**  
**Fokus Dokumen:** Arsitektur teknis internal, bagan proses *Prompt-to-Web*, spesifikasi stack & integrasi (*GitHub–Supabase–Cloudflare–Netlify*), serta peta jalan pengembangan (*Scale-Up Roadmap*) menuju sistem berskala besar.

---

## 1. Bagan Proses: Dari Prompt Menjadi Aplikasi Web (*AI-Assisted Development Lifecycle*)

Berikut alur teknis standar bagaimana sebuah kebutuhan operasional sekolah diubah dari **prompt** menjadi **aplikasi web aktif** di ekosistem SKeMSA:

```mermaid
flowchart TD
    A["1. ANALISIS & PROMPT<br/>Kebutuhan SOP Sekolah / Lab Prodi<br/>(Fitur, Dokumen Cetak, Aturan Data)"]
    B["2. DESAIN ARSITEKTUR & KONTRAK DATA<br/>Struktur Folder Modul, Prefix localStorage,<br/>Skema Tabel Supabase & Integrasi Antar-Modul"]
    C["3. GENERASI & IMPLEMENTASI KODE<br/>HTML5 + Tailwind CSS + Vanilla JS (ES6+)<br/>di Workspace Lokal (scratch/)"]
    D["4. UJI COBA LOKAL & ITERASI<br/>Tes Browser (UI, Cetak A4, QR, Kamera, TTS)<br/>Perbaikan Bug & Penyempurnaan via Prompt"]
    E["5. PACKAGING & VERSION CONTROL<br/>UPDATE_ONLINE_GITHUB_NETLIFY.bat<br/>robocopy bersih ke D:\SKeMSA-App -> git push main"]
    F["6. AUTO-DEPLOY HOSTING (CI/CD)<br/>GitHub Pages (Utama) & Cloudflare (Cadangan)<br/>Aktif HTTPS dalam 30-60 detik"]
    G["7. OPERASIONAL & SINKRONISASI CLOUD<br/>Browser Guru/TU/Siswa <-> Supabase PostgreSQL<br/>+ Backup JSON Mingguan ke Google Drive"]

    A --> B --> C --> D
    D -- "Revisi / Tambah Fitur" --> A
    D -- "Siap Rilis" --> E --> F --> G
```

### Penjelasan Teknis Tiap Tahap
1. **Prompt → Spesifikasi Teknis:** Kebutuhan bisnis (misal: *Surat Keluar editable, Scan QR Kartu Dummy Hotel, Foto Aset Sarpras*) diterjemahkan menjadi spesifikasi UI, struktur objek JSON, dan alur interaksi.
2. **Kontrak Data:** Setiap modul baru diberi *prefix key* unik (`smkm_*`, `simtu_*`, `kesiswaan_*`) agar otomatis ikut dalam mesin sinkronisasi global (`skemsa-cloud-sync.js`) tanpa merusak modul lain.
3. **Pengembangan Lokal (*Zero-Build*):** Kode ditulis langsung dalam file `.html`/`.js` sehingga tidak membutuhkan proses kompilasi; perubahan langsung terlihat dengan `Ctrl + Shift + R`.
4. **Rilis 1-Klik (CI/CD):** Script `.bat` menyalin file produksi bersih ke `D:\SKeMSA-App\`, melakukan `git commit` + `git push origin main` ke GitHub, yang otomatis memicu *webhook deploy* di GitHub Pages dan Cloudflare.

---

## 2. Bagan Arsitektur Sistem Saat Ini (v1.x — *Local-First Static Multi-App*)

```mermaid
flowchart LR
    subgraph DEV["Lapisan Pengembang"]
        SRC["Workspace Source<br/>(HTML5 / Tailwind / JS)"]
        BAT["Automation Script<br/>(.bat + robocopy + Git)"]
        SRC --> BAT
    end

    subgraph VCS_HOST["Lapisan Source & Static Hosting"]
        GH["GitHub Repository<br/>(smkmuh-lang/skemsa-denpasar)"]
        GHP["GitHub Pages (Utama)<br/>Gratis Tanpa Batas Kredit"]
        CF["Cloudflare Workers/Pages<br/>(Cadangan: 500x Deploy/Bln)"]
        NF["Netlify<br/>(Legacy / Pensiun)"]
        BAT -- "git push main" --> GH
        GH -- "Auto-Deploy" --> GHP
        GH -- "Auto-Deploy" --> CF
        GH -. "Opsional" .-> NF
    end

    subgraph CLIENT["Lapisan Pengguna (PC / HP / Lab Offline)"]
        BR["Browser Chrome / Edge<br/>Portal SKeMSA & 17+ Modul"]
        LS["localStorage<br/>(State Instan & Offline)"]
        LAB["PC Lab Offline<br/>PowerShell HttpListener :8090"]
        BR <--> LS
        LAB --> BR
    end

    subgraph CLOUD["Lapisan Cloud & AI Services"]
        SB["Supabase PostgreSQL<br/>(REST API + RLS)"]
        AI["Google Gemini AI API<br/>(Generator Soal & LKPD)"]
        GD["Google Drive Arsip<br/>(Backup Manual .json)"]
    end

    GHP -- "HTTPS Static Assets" --> BR
    CF -. "Fallback HTTPS" .-> BR
    BR <--> |"REST JSON + Smart Diff"| SB
    BR <--> |"HTTPS JSON (Opsional)"| AI
    BR -- "Export/Restore .json" --> GD
```

---

## 3. Stack Teknologi & Bahasa Pemrograman

| Lapisan | Teknologi / Bahasa | Peran Teknis |
| :--- | :--- | :--- |
| **Markup & Print Engine** | **HTML5** + CSS `@media print` + **Iframe Print** | Struktur aplikasi & pencetakan dokumen resmi A4 (Kop Surat, Disposisi, BEO, Guest Folio, Stiker QR) bebas gangguan tampilan layar. |
| **Styling / UI System** | **Tailwind CSS** | Utility-first CSS untuk antarmuka responsif PC/HP; dilengkapi *fallback* lokal (`vendor/tailwind.js`) untuk PC Lab 100% offline. |
| **Application Logic** | **Vanilla JavaScript (ES6+)** | Manajemen state, kalkulasi keuangan/HPP/Night Audit, DOM rendering, kompresi gambar `<canvas>`, ekspor CSV/JSON. |
| **Local Persistence** | **Web Storage API (`localStorage`)** | Penyimpanan offline instan per browser dengan isolasi prefix per modul dan per akun guru. |
| **Cloud Database** | **Supabase (PostgreSQL + PostgREST)** | Sinkronisasi data antar perangkat via HTTPS REST API (`/rest/v1/<table>`) dengan **Row Level Security (RLS)** & `GRANT`. |
| **Hardware & Media API** | **`qrcodejs`**, **`html5-qrcode`**, **Web Speech API** | Generate QR PNG resolusi tinggi (200px), scan QR webcam (`getUserMedia`), serta Text-to-Speech Inggris offline (*Windows Voice Pack*). |
| **Generative AI** | **Google Gemini REST API (3.5 / 3.8+)** | Generator LKPD, soal HOTS, dan rubrik penilaian pada `media-ajar-interaktif` & `penilaian-ai-app`. |
| **OS Automation** | **Windows Batch (`.bat`) & PowerShell `HttpListener`** | Pipeline deploy 1-klik Git, autostart PC Lab DKV, serta server HTTP lokal (`localhost:8090`) untuk Secure Context kamera offline. |

---

## 4. Hubungan Teknis Infrastruktur (GitHub, Supabase, Cloudflare, Netlify)

| Platform | Peran Teknis | Data yang Disimpan | Protokol & Kunci Akses |
| :--- | :--- | :--- | :--- |
| **GitHub** | *Version Control* (`git`) + Hosting *GitHub Pages* | Kode sumber (`.html`, `.js`, `.sql`, `.bat`). **Tidak menyimpan data sekolah.** | HTTPS / OAuth Git. |
| **Supabase** | *Backend-as-a-Service* (PostgreSQL) | Seluruh data operasional sekolah (siswa, guru, keuangan, TU, Sarpras, akun, LKPD). | HTTPS REST API + header `apikey: sb_publishable_...` (atau `Authorization: Bearer` untuk JWT `eyJ...`). |
| **Cloudflare** | *Edge Static Hosting* (Cadangan) | Salinan file statis siap tayang di server edge global. | Auto-deploy via *GitHub Webhook* (500x/bulan, bandwidth unlimited, support repo Private). |
| **Netlify** | *Static Hosting* (Legacy) | Salinan file statis. | Sistem kredit terbatas pada Free Plan; dipensiunkan demi stabilitas jangka panjang. |

---

## 5. Katalog Arsitektur Modul & Kontrak Data

| Domain | Modul & Path | Prefix `localStorage` | Mekanisme Teknis Khusus |
| :--- | :--- | :--- | :--- |
| **Core & Security** | Portal Utama (`index.html`, `skemsa-portal-auth.js`, `skemsa-cloud-sync.js`, `shared-config.js`) | `smkm_portal_*`, `smkm_global_*` | RBAC sederhana per-menu, *Smart Diff* (DJB2 Hash), Popup Pengumuman otomatis dari SIM-TU, Backup/Restore JSON global. |
| **Keuangan & Penerimaan** | SPMB (`excel-to-web-app/`, `spmb-online/`, `spmb-smk/`), SPP (`spp-app/`), Seragam (`sistem-seragam/`) | `smkm_spmb_*`, `spmbStudents`, `smkm_spp_*`, `smkm_seragam_*` | Master data siswa, pencatatan kuitansi, piutang SPP, dan logistik seragam. |
| **Kesiswaan & Layanan** | Kesiswaan (`kesiswaan-app/`), BK (`bk-konseling-app/`), Perpustakaan (`perpustakaan-app/`) | `kesiswaan_*`, `smkm_bk_konseling_*`, `smkm_perpustakaan_*` | Integrasi *read-only* Merit System 1.000 poin (Kesiswaan → BK), live API *Internet Archive* + PDF/Drive viewer. |
| **Tata Usaha & Aset** | SIM-TU (`sim-tu-muhammadiyah/` + `sim-tu-extra.js`), Sarpras (`sarpras-app/`), Rapat (`resume-rapat-app/`) | `simtu_*`, `smkm_sarpras_aset_v1`, `rapat_*` | Iframe A4 print engine, inline `contenteditable`, Kop & TTD editable, foto aset kamera HP terkompresi `<canvas>`, stiker QR PNG + deep-link `?aset=`. |
| **Akademik & Guru** | Buku Guru (`buku-guru-app/`), Media Ajar (`media-ajar-interaktif/`), Penilaian AI (`penilaian-ai-app/`), E-Rapor (`e-rapor-smk/`) | `smkm_buku_guru_user_<user>`, `smkm_media_ajar_*`, `erapor_*` | Isolasi key per-guru (anti-timpa), Dual-Engine AI + Offline LKPD, tabel relasional Supabase (`media_ajar_bab` & `submissions`). |
| **Lab Praktik Prodi** | Hub Siswa (`siswa/`), Lab DKV (`lab-dkv/`), Lab Perhotelan (`lab-perhotelan/`), Lab Kuliner (`lab-kuliner/`) | `smkm_lab_dkv_*`, `smkm_lab_hotel_pms_v2`, `smkm_lab_kuliner_*` | PMS Hotel 100% offline (`vendor/` + `localhost:8090`), EDC QR kamera, F&B/Laundry *Post to Room*, HK Inspection, MICE/BEO, UKK Timer, Speaking Lab TTS Offline. |

### Skema Database Supabase Saat Ini (`SKEMSA_SUPABASE_ALL.sql`)
1. `public.skemsa_cloud_store` — Tabel *key-value* universal (`storage_key PK`, `storage_value`, `updated_by`, `updated_at`).
2. `public.media_ajar_bab` — Master bab, video checkpoint, dan daftar LKPD (`JSONB`).
3. `public.media_ajar_lkpd_submissions` — Pengumpulan jawaban & nilai siswa real-time (`FK -> media_ajar_bab.id`).

---

## 6. Peta Jalan Pengembangan Skala Besar (*Scale-Up Architecture Roadmap*)

Arsitektur saat ini (**v1.x**) sengaja dirancang ringan agar cepat dibangun dan berbiaya Rp 0. Ketika jumlah pengguna, volume data, dan kebutuhan keamanan meningkat, sistem dapat dikembangkan secara **bertahap tanpa menulis ulang semuanya sekaligus** (menggunakan pola ***Strangler Fig Migration***):

```mermaid
flowchart LR
    V1["FASE 1 (SAAT INI — v1.x)<br/>HTML5 + Vanilla JS + Tailwind<br/>localStorage + Supabase Key-Value<br/>Hosting: GitHub Pages / Cloudflare<br/>Biaya: Rp 0"]
    V2["FASE 2 (MENENGAH — v2.x)<br/>Normalisasi Tabel PostgreSQL<br/>Supabase Auth (JWT + RLS Server)<br/>Supabase Storage (Foto & PDF)<br/>Realtime Subscription"]
    V3["FASE 3 (ENTERPRISE — v3.x)<br/>Next.js (App Router) + TypeScript<br/>Backend API Routes & Server Actions<br/>Payment Gateway (QRIS/VA) + WA Bot<br/>PWA / Aplikasi Mobile Orang Tua"]

    V1 --> V2 --> V3
```

### Detail Teknis Setiap Fase Pengembangan

#### Fase 2 — Penguatan Database, Autentikasi & Media (v2.x)
*Target: Siap dipakai ratusan guru/siswa secara bersamaan secara real-time tanpa risiko konflik data.*
1. **Normalisasi Database PostgreSQL:** Memecah data utama dari `skemsa_cloud_store` (JSON besar) menjadi tabel relasional terstruktur (`users`, `students`, `classes`, `tu_letters`, `sarpras_assets`, `spp_invoices`, `grades`) lengkap dengan *Foreign Key* dan *Index*.
2. **Migrasi Autentikasi ke Supabase Auth:** Menggantikan login lokal (`smkm_portal_users_v1`) dengan **Supabase Auth (Email/Password + JWT)** dan kebijakan **RLS berbasis Role** (`admin`, `tu`, `bendahara`, `guru`, `siswa`) yang diverifikasi langsung di server PostgreSQL.
3. **Object Storage untuk Media:** Memindahkan foto aset Sarpras, logo/TTD SIM-TU, dan file PDF Perpustakaan dari `base64` di `localStorage` ke **Supabase Storage Bucket** agar performa browser selalu ringan.
4. **Sinkronisasi Otomatis (*Realtime*):** Menghapus kebutuhan klik manual *Tarik/Kirim Cloud* pada modul kritis (SPMB, SPP, SIM-TU) dengan memanfaatkan *Supabase Realtime WebSocket*.

#### Fase 3 — Transformasi Fullstack Modern (v3.x)
*Target: Ekosistem digital sekolah berskala besar dengan integrasi layanan eksternal.*
1. **Migrasi Bertahap ke Next.js + TypeScript + Tailwind CSS:**
   - Memindahkan modul kritis satu per satu (dimulai dari Portal Auth, SPMB/SPP, lalu SIM-TU) ke arsitektur berbasis komponen (*React Components*) dengan keamanan tipe data (*TypeScript*).
   - Mempertahankan modul Lab Praktik Offline (`lab-perhotelan`, `lab-dkv`, `lab-kuliner`) tetap ringan/PWA agar tetap bisa jalan di PC Lab tanpa internet.
2. **Backend API & Integrasi Pihak Ketiga:**
   - **Payment Gateway (Midtrans / Xendit QRIS & Virtual Account):** Pembayaran SPP & daftar ulang SPMB otomatis lunas tanpa input manual bendahara.
   - **WhatsApp Notification Gateway:** Pengiriman otomatis notifikasi absensi siswa, pengumuman sekolah, dan bukti pembayaran ke nomor orang tua.
   - **Audit Trail & Automated Backup:** Pencatatan log aktivitas (*siapa mengubah data apa & kapan*) serta *scheduled database snapshot* harian otomatis di server.
