-- ---------------------------------------------------------------------------
-- 0005: admin bisa membaca seluruh profil tanpa service role key.
--
-- Policy "profiles_select_own" tetap berlaku untuk pengguna biasa. Policy ini
-- hanya menambah akses baca bagi admin agar GET /api/admin/users bisa
-- menampilkan status pengisian profil dengan kunci anon + token admin.
-- Aman dijalankan ulang (idempoten).
-- ---------------------------------------------------------------------------

drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select to authenticated
  using (public.is_admin());
