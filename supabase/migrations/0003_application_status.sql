-- 0003: status siklus pendaftaran + perkiraan siklus berikutnya.
--
-- Kenapa perlu kolom eksplisit, padahal status bisa diturunkan dari `deadline`?
-- Karena ada satu keadaan yang tidak bisa diturunkan: pengumuman resmi menyatakan
-- pendaftaran SUDAH DITUTUP tetapi tidak pernah menyebut tanggal penutupannya
-- (contoh: Chevening Indonesia hanya menulis "Applications are now closed").
-- Untuk kasus itu tenggat kosong bukan berarti "tidak diketahui", melainkan
-- "ditutup tanpa tanggal".
--
-- Aturan pemakaian:
--   * application_status = null  -> status diturunkan dari deadline (kasus umum)
--   * application_status = 'ditutup' -> eksplisit; deadline boleh kosong
--
-- Status hanya dipakai untuk data_kind = 'resmi'. Data contoh tidak punya
-- status karena tenggatnya ilustratif.

alter table public.opportunities
  add column if not exists application_status text
  check (application_status in ('buka', 'ditutup', 'perlu-cek'));

alter table public.opportunities
  add column if not exists next_cycle text;

comment on column public.opportunities.application_status is
  'Override status siklus bila pengumuman tidak menyebut tanggal pasti. null = turunkan dari deadline.';
comment on column public.opportunities.next_cycle is
  'Perkiraan siklus berikutnya, hanya bila pengumuman resmi menyebutnya.';

-- Audit per-field ikut mencatat dua kolom baru.
create or replace function public.audit_opportunity_changes()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  col text;
  cols text[] := array[
    'title', 'organizer', 'type', 'category', 'country', 'flag', 'levels',
    'funding', 'deadline', 'fields', 'summary', 'description', 'benefits',
    'requirements', 'documents', 'source_url', 'verified_at', 'tags',
    'featured', 'status', 'sort_order', 'data_kind',
    'application_status', 'next_cycle'
  ];
  old_json jsonb := to_jsonb(old);
  new_json jsonb := to_jsonb(new);
begin
  foreach col in array cols loop
    if (old_json->>col) is distinct from (new_json->>col) then
      insert into public.verification_logs
        (opportunity_id, changed_by, field, old_value, new_value)
      values (old.id, auth.uid(), col, old_json->>col, new_json->>col);
    end if;
  end loop;
  return new;
end;
$$;
