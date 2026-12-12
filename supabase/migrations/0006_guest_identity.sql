-- ---------------------------------------------------------------------------
-- 0006: identitas wajib untuk tamu (user anonim).
--
-- Kenapa pakai RPC? RLS melarang user biasa mengubah tabel public.users
-- langsung, dan policy update yang ada hanya untuk admin. Kita tidak ingin
-- membuka celah UPDATE karena itu bisa dipakai untuk mengubah `role`.
-- Fungsi security definer ini menjadi satu-satunya jalan bagi user biasa
-- mengisi identitasnya, dan hanya menyentuh full_name + origin.
-- Aman dijalankan ulang (idempoten).
-- ---------------------------------------------------------------------------

alter table public.users add column if not exists origin text;

comment on column public.users.origin is
  'Asal/instansi tamu; hanya bisa diisi lewat public.set_guest_identity.';

create or replace function public.set_guest_identity(p_name text, p_origin text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_origin text := btrim(coalesce(p_origin, ''));
begin
  if v_uid is null then
    raise exception 'Autentikasi diperlukan.';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Nama wajib diisi antara 2 sampai 80 karakter.';
  end if;

  if char_length(v_origin) < 2 or char_length(v_origin) > 160 then
    raise exception 'Asal wajib diisi antara 2 sampai 160 karakter.';
  end if;

  -- Tolak baris admin (dan baris yang tidak ada) supaya RPC tidak bisa dipakai
  -- untuk mengubah role atau data user lain.
  if not exists (
    select 1 from public.users where id = v_uid and role = 'user'
  ) then
    raise exception 'Identitas hanya bisa diisi oleh user biasa.';
  end if;

  update public.users
     set full_name = v_name,
         origin = v_origin
   where id = v_uid;
end;
$$;

revoke all on function public.set_guest_identity(text, text) from public, anon;
grant execute on function public.set_guest_identity(text, text) to authenticated;
