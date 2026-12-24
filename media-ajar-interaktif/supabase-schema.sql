-- ============================================================================
-- SKEMA DATABASE SUPABASE (OPSI B — MULTI-LKPD & LATIHAN)
-- Aplikasi Media Ajar Interaktif & LKPD - SMK Muhammadiyah Denpasar
-- Jalankan script ini di Supabase SQL Editor untuk mengaktifkan sinkronisasi
-- multi-perangkat (Guru & Siswa) secara real-time.
-- ============================================================================

-- 1. Tabel Bab / Materi Pembelajaran (mendukung multi-mapel bebas & banyak LKPD/Latihan per Bab)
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
  lab_type TEXT DEFAULT 'none', -- 'binary-lab' | 'color-lab' | 'none'
  lkpd_list JSONB DEFAULT '[]'::jsonb, -- Array tak terbatas paket LKPD & Latihan Soal
  published BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabel Pengumpulan LKPD & Latihan Siswa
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

-- 3. Index untuk performa query rekap guru
CREATE INDEX IF NOT EXISTS idx_lkpd_bab_id ON public.media_ajar_lkpd_submissions(bab_id);
CREATE INDEX IF NOT EXISTS idx_lkpd_paket_id ON public.media_ajar_lkpd_submissions(lkpd_id);
CREATE INDEX IF NOT EXISTS idx_lkpd_kelas ON public.media_ajar_lkpd_submissions(kelas);

-- 4. Row Level Security (RLS) - Mode Prototipe Terbuka (sesuaikan saat produksi)
ALTER TABLE public.media_ajar_bab ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_ajar_lkpd_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read bab for all" ON public.media_ajar_bab FOR SELECT USING (true);
CREATE POLICY "Allow write bab for all" ON public.media_ajar_bab FOR ALL USING (true);

CREATE POLICY "Allow read submissions for all" ON public.media_ajar_lkpd_submissions FOR SELECT USING (true);
CREATE POLICY "Allow insert submissions for all" ON public.media_ajar_lkpd_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update submissions for all" ON public.media_ajar_lkpd_submissions FOR UPDATE USING (true);
