-- 0002: asal data (contoh/resmi) + audit per-field untuk opportunities.

alter table public.opportunities
  add column if not exists data_kind text not null default 'contoh'
  check (data_kind in ('contoh', 'resmi'));

-- Audit per-field: hanya kolom yang berubah yang dicatat.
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
    'featured', 'status', 'sort_order', 'data_kind'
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

drop trigger if exists audit_opportunities on public.opportunities;
create trigger audit_opportunities
  after update on public.opportunities
  for each row execute function public.audit_opportunity_changes();
