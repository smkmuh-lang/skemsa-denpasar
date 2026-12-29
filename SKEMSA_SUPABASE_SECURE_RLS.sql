-- ============================================================================
-- SKEMSA SUPABASE SECURITY UPGRADE (RLS + ROLE-BASED ACCESS + OPTIMISTIC LOCK)
-- SMK Muhammadiyah Denpasar
--
-- CARA PAKAI (AMAN, TANPA MENGHAPUS DATA LAMA):
-- 1. Buat akun email/password staf di Supabase Dashboard -> Authentication -> Users.
-- 2. Jalankan script ini di Supabase -> SQL Editor -> Run.
-- 3. Daftarkan UUID user ke tabel public.staff_roles (contoh ada di bagian bawah).
-- 4. Setelah semua perangkat login via Supabase Auth, rotasi Anon Key jika perlu.
-- ============================================================================

-- 1. Tambahkan kolom versi untuk mencegah timpa data (Optimistic Concurrency)
ALTER TABLE public.skemsa_cloud_store
  ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 1;

-- 2. Cegah penyimpanan kunci PIN/kredensial sensitif ke Cloud
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'no_secret_keys'
  ) THEN
    ALTER TABLE public.skemsa_cloud_store
      ADD CONSTRAINT no_secret_keys
      CHECK (storage_key NOT IN ('smkm_bendahara_creds', 'smkm_admin_auth_pin'));
  END IF;
END $$;

-- 3. Tabel Peran Staf / Panitia (Admin, Verifikator, Bendahara, Guru)
CREATE TABLE IF NOT EXISTS public.staff_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'verifikator', 'bendahara', 'guru', 'tu')),
  modules TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.staff_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "staff_roles_self_read" ON public.staff_roles;
CREATE POLICY "staff_roles_self_read" ON public.staff_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- 4. Tabel Relasional SPMB Online (Pendaftar + Berkas + Verifikasi)
CREATE TABLE IF NOT EXISTS public.spmb_online_pendaftar (
  id BIGSERIAL PRIMARY KEY,
  no_reg TEXT UNIQUE NOT NULL,
  tahun_ajaran TEXT NOT NULL DEFAULT '2026/2027',
  nama TEXT NOT NULL,
  nisn TEXT,
  nik TEXT,
  asal_smp TEXT,
  wa_siswa TEXT,
  wa_ortu TEXT,
  prodi TEXT NOT NULL,
  jalur TEXT NOT NULL,
  rencana_dp NUMERIC DEFAULT 0,
  berkas JSONB NOT NULL DEFAULT '{"kk":false,"akta":false,"ijazah_skl":false,"rapor":false,"pas_foto":false,"bukti_jalur":false}'::jsonb,
  status_verifikasi TEXT NOT NULL DEFAULT 'Terdaftar Online'
    CHECK (status_verifikasi IN ('Terdaftar Online', 'Berkas Kurang', 'Berkas Lengkap', 'Diterima', 'Ditolak', 'Daftar Ulang')),
  catatan_verifikator TEXT DEFAULT '',
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.spmb_online_pendaftar ENABLE ROW LEVEL SECURITY;

-- Calon siswa (anon) hanya boleh mendaftar (INSERT), tidak boleh membaca data pendaftar lain
DROP POLICY IF EXISTS "spmb_anon_insert" ON public.spmb_online_pendaftar;
CREATE POLICY "spmb_anon_insert" ON public.spmb_online_pendaftar
  FOR INSERT TO anon, authenticated
  WITH CHECK (status_verifikasi = 'Terdaftar Online');

-- Hanya Admin / Verifikator / Bendahara terautentikasi yang boleh membaca & memverifikasi
DROP POLICY IF EXISTS "spmb_staff_all" ON public.spmb_online_pendaftar;
CREATE POLICY "spmb_staff_all" ON public.spmb_online_pendaftar
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid() AND r.role IN ('admin', 'verifikator', 'bendahara')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid() AND r.role IN ('admin', 'verifikator', 'bendahara')));

-- 5. Kunci Tabel skemsa_cloud_store hanya untuk Staf Terautentikasi
REVOKE ALL ON public.skemsa_cloud_store FROM anon;
DROP POLICY IF EXISTS "skemsa_store_all" ON public.skemsa_cloud_store;

CREATE POLICY "store_staff_select" ON public.skemsa_cloud_store
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid()));

CREATE POLICY "store_staff_insert" ON public.skemsa_cloud_store
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid()));

CREATE POLICY "store_staff_update" ON public.skemsa_cloud_store
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid()));

CREATE POLICY "store_admin_delete" ON public.skemsa_cloud_store
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.staff_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'));

-- 6. RPC Optimistic Concurrency (menolak tulis jika versi Cloud lebih baru)
CREATE OR REPLACE FUNCTION public.store_put(k TEXT, v TEXT, expected_version BIGINT)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  next_ver BIGINT;
BEGIN
  INSERT INTO public.skemsa_cloud_store(storage_key, storage_value, version, updated_by, updated_at)
  VALUES (k, v, 1, COALESCE(auth.uid()::text, 'staff'), now())
  ON CONFLICT (storage_key) DO UPDATE
    SET storage_value = EXCLUDED.storage_value,
        version = public.skemsa_cloud_store.version + 1,
        updated_by = COALESCE(auth.uid()::text, 'staff'),
        updated_at = now()
    WHERE public.skemsa_cloud_store.version = expected_version
  RETURNING version INTO next_ver;

  IF next_ver IS NULL THEN
    RAISE EXCEPTION 'Konflik versi data untuk kunci % (harap muat ulang dari Cloud)', k USING ERRCODE = '40001';
  END IF;
  RETURN next_ver;
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_put(TEXT, TEXT, BIGINT) TO authenticated;

-- CONTOH DAFTAR ADMIN PERTAMA (ganti UUID dari Authentication -> Users):
-- INSERT INTO public.staff_roles (user_id, nama, role, modules)
-- VALUES ('00000000-0000-0000-0000-000000000000', 'Administrator SKeMSA', 'admin', ARRAY['all'])
-- ON CONFLICT (user_id) DO NOTHING;
