-- ============================================================================
-- SKEMA DATABASE SUPABASE TERPADU — EKOSISTEM SKeMSA
-- SMK Muhammadiyah Denpasar
-- Jalankan SELURUH script ini 1 kali di Supabase -> SQL Editor -> Run
-- ============================================================================

-- 1. Tabel Sinkronisasi Universal (Menyimpan data Buku Guru, SPMB, SPP,
--    Kesiswaan, BK, Perpustakaan, Seragam, SIM-TU, Sarpras, Rapat, dll.)
CREATE TABLE IF NOT EXISTS public.skemsa_cloud_store (
  storage_key TEXT PRIMARY KEY,
  storage_value TEXT NOT NULL,
  updated_by TEXT DEFAULT 'Admin/Guru SKeMSA',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabel Khusus Media Ajar Interaktif (Multi-Mapel & Multi-LKPD)
CREATE TABLE IF NOT EXISTS public.media_ajar_bab (
  id TEXT PRIMARY KEY,
  mapel TEXT NOT NULL,
  kelas TEXT NOT NULL DEFAULT 'X',
  urutan INT NOT NULL DEFAULT 1,
  judul TEXT NOT NULL,
  subjudul TEXT,
  materi_teks TEXT DEFAULT '',
  tujuan_pembelajaran JSONB DEFAULT '[]'::jsonb,
  video_url TEXT,
  video_checkpoints JSONB DEFAULT '[]'::jsonb,
  ringkasan_kartu JSONB DEFAULT '[]'::jsonb,
  lab_type TEXT DEFAULT 'none',
  lkpd_list JSONB DEFAULT '[]'::jsonb,
  published BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tabel Pengumpulan LKPD & Latihan Siswa (Real-time Multi-Perangkat)
CREATE TABLE IF NOT EXISTS public.media_ajar_lkpd_submissions (
  id TEXT PRIMARY KEY,
  bab_id TEXT NOT NULL REFERENCES public.media_ajar_bab(id) ON DELETE CASCADE,
  lkpd_id TEXT DEFAULT '',
  lkpd_judul TEXT DEFAULT '',
  mapel TEXT NOT NULL,
  nama_siswa TEXT NOT NULL,
  nis TEXT,
  kelas TEXT NOT NULL,
  jawaban JSONB NOT NULL DEFAULT '{}'::jsonb,
  skor_pg NUMERIC DEFAULT 0,
  skor_uraian NUMERIC DEFAULT 0,
  nilai_akhir NUMERIC DEFAULT 0,
  catatan_guru TEXT DEFAULT '',
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'graded')),
  submitted_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lkpd_bab_id ON public.media_ajar_lkpd_submissions(bab_id);
CREATE INDEX IF NOT EXISTS idx_lkpd_kelas ON public.media_ajar_lkpd_submissions(kelas);

-- 4. Aktifkan Row Level Security (RLS) dengan akses aplikasi SKeMSA
ALTER TABLE public.skemsa_cloud_store ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_ajar_bab ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_ajar_lkpd_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "skemsa_store_all" ON public.skemsa_cloud_store;
CREATE POLICY "skemsa_store_all" ON public.skemsa_cloud_store FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "media_bab_all" ON public.media_ajar_bab;
CREATE POLICY "media_bab_all" ON public.media_ajar_bab FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "media_sub_all" ON public.media_ajar_lkpd_submissions;
CREATE POLICY "media_sub_all" ON public.media_ajar_lkpd_submissions FOR ALL USING (true) WITH CHECK (true);

-- 5. Berikan izin akses (GRANT) untuk role anon & authenticated
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.skemsa_cloud_store TO anon, authenticated;
GRANT ALL ON TABLE public.media_ajar_bab TO anon, authenticated;
GRANT ALL ON TABLE public.media_ajar_lkpd_submissions TO anon, authenticated;
