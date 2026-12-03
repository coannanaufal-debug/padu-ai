-- 0001_init.sql — Skema awal Supabase/Postgres untuk Padu AI.
-- Jalankan lewat Supabase SQL Editor atau `supabase db push`.
-- Aman dijalankan ulang (idempoten) untuk objek-objek di bawah.

-- ---------------------------------------------------------------------------
-- 1. Tabel
-- ---------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.opportunities (
  id text primary key,
  title text not null,
  organizer text,
  type text,
  category text,
  country text,
  flag text,
  levels text[],
  funding text,
  deadline text,
  fields text[],
  summary text,
  description text,
  benefits text[],
  requirements jsonb,
  documents text[],
  source_url text,
  verified_at text,
  tags text[],
  featured boolean default false,
  sort_order integer default 0,
  status text not null default 'published' check (status in ('published', 'draft')),
  verified_by text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.saved_opportunities (
  user_id uuid references public.users(id) on delete cascade,
  opportunity_id text references public.opportunities(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.document_checklist (
  user_id uuid references public.users(id) on delete cascade,
  opportunity_id text references public.opportunities(id) on delete cascade,
  items text[] not null default '{}',
  updated_at timestamptz default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.learning_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  opportunity_id text references public.opportunities(id) on delete cascade,
  version integer not null default 1,
  payload jsonb not null,
  generated_at timestamptz default now(),
  unique (user_id, opportunity_id, version)
);

create table if not exists public.review_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  opportunity_id text references public.opportunities(id) on delete cascade,
  document_type text,
  file_name text,
  notes text,
  paid boolean default false,
  status text default 'menunggu' check (status in ('menunggu', 'selesai')),
  submitted_at timestamptz default now()
);

create table if not exists public.review_results (
  order_id uuid primary key references public.review_orders(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz default now()
);

create table if not exists public.verification_logs (
  id bigint generated always as identity primary key,
  opportunity_id text,
  changed_by uuid,
  changed_at timestamptz default now(),
  field text,
  old_value text,
  new_value text
);

create table if not exists public.rate_limits (
  user_id uuid references public.users(id) on delete cascade,
  bucket text,
  window_start timestamptz,
  count integer default 0,
  primary key (user_id, bucket, window_start)
);

-- ---------------------------------------------------------------------------
-- 2. Helper: cek role admin (SECURITY DEFINER agar bisa membaca public.users)
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.document_checklist enable row level security;
alter table public.learning_plans enable row level security;
alter table public.review_orders enable row level security;
alter table public.review_results enable row level security;
alter table public.verification_logs enable row level security;
alter table public.rate_limits enable row level security;

-- opportunities: publik hanya melihat yang published; admin melihat semua.
drop policy if exists "opportunities_select_published" on public.opportunities;
create policy "opportunities_select_published" on public.opportunities
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists "opportunities_select_admin" on public.opportunities;
create policy "opportunities_select_admin" on public.opportunities
  for select to authenticated
  using (public.is_admin());

-- opportunities: tulis hanya admin.
drop policy if exists "opportunities_insert_admin" on public.opportunities;
create policy "opportunities_insert_admin" on public.opportunities
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "opportunities_update_admin" on public.opportunities;
create policy "opportunities_update_admin" on public.opportunities
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "opportunities_delete_admin" on public.opportunities;
create policy "opportunities_delete_admin" on public.opportunities
  for delete to authenticated
  using (public.is_admin());

-- users: lihat diri sendiri atau admin; update hanya admin (role tidak bisa diubah user).
drop policy if exists "users_select_own_or_admin" on public.users;
create policy "users_select_own_or_admin" on public.users
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "users_update_admin" on public.users;
create policy "users_update_admin" on public.users
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
-- Sengaja tidak ada policy INSERT: baris users dibuat oleh trigger handle_new_user.

-- Tabel milik user: akses penuh hanya untuk pemiliknya.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "saved_opportunities_select_own" on public.saved_opportunities;
create policy "saved_opportunities_select_own" on public.saved_opportunities
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "saved_opportunities_insert_own" on public.saved_opportunities;
create policy "saved_opportunities_insert_own" on public.saved_opportunities
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "saved_opportunities_update_own" on public.saved_opportunities;
create policy "saved_opportunities_update_own" on public.saved_opportunities
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "saved_opportunities_delete_own" on public.saved_opportunities;
create policy "saved_opportunities_delete_own" on public.saved_opportunities
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "document_checklist_select_own" on public.document_checklist;
create policy "document_checklist_select_own" on public.document_checklist
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "document_checklist_insert_own" on public.document_checklist;
create policy "document_checklist_insert_own" on public.document_checklist
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "document_checklist_update_own" on public.document_checklist;
create policy "document_checklist_update_own" on public.document_checklist
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "document_checklist_delete_own" on public.document_checklist;
create policy "document_checklist_delete_own" on public.document_checklist
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "learning_plans_select_own" on public.learning_plans;
create policy "learning_plans_select_own" on public.learning_plans
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "learning_plans_insert_own" on public.learning_plans;
create policy "learning_plans_insert_own" on public.learning_plans
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "learning_plans_update_own" on public.learning_plans;
create policy "learning_plans_update_own" on public.learning_plans
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "learning_plans_delete_own" on public.learning_plans;
create policy "learning_plans_delete_own" on public.learning_plans
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "review_orders_select_own" on public.review_orders;
create policy "review_orders_select_own" on public.review_orders
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "review_orders_insert_own" on public.review_orders;
create policy "review_orders_insert_own" on public.review_orders
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "review_orders_update_own" on public.review_orders;
create policy "review_orders_update_own" on public.review_orders
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "review_orders_delete_own" on public.review_orders;
create policy "review_orders_delete_own" on public.review_orders
  for delete to authenticated using (auth.uid() = user_id);

-- review_results tidak punya kolom user_id: kepemilikan diikuti dari review_orders.
drop policy if exists "review_results_select_own" on public.review_results;
create policy "review_results_select_own" on public.review_results
  for select to authenticated
  using (
    exists (
      select 1 from public.review_orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );
drop policy if exists "review_results_insert_own" on public.review_results;
create policy "review_results_insert_own" on public.review_results
  for insert to authenticated
  with check (
    exists (
      select 1 from public.review_orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );
drop policy if exists "review_results_update_own" on public.review_results;
create policy "review_results_update_own" on public.review_results
  for update to authenticated
  using (
    exists (
      select 1 from public.review_orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.review_orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );
drop policy if exists "review_results_delete_own" on public.review_results;
create policy "review_results_delete_own" on public.review_results
  for delete to authenticated
  using (
    exists (
      select 1 from public.review_orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "rate_limits_select_own" on public.rate_limits;
create policy "rate_limits_select_own" on public.rate_limits
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "rate_limits_insert_own" on public.rate_limits;
create policy "rate_limits_insert_own" on public.rate_limits
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "rate_limits_update_own" on public.rate_limits;
create policy "rate_limits_update_own" on public.rate_limits
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "rate_limits_delete_own" on public.rate_limits;
create policy "rate_limits_delete_own" on public.rate_limits
  for delete to authenticated using (auth.uid() = user_id);

-- verification_logs: hanya admin.
drop policy if exists "verification_logs_select_admin" on public.verification_logs;
create policy "verification_logs_select_admin" on public.verification_logs
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Trigger
-- ---------------------------------------------------------------------------

-- Buat baris public.users otomatis saat user auth terdaftar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Perbarui kolom updated_at.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at_profiles on public.profiles;
create trigger set_updated_at_profiles
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at_opportunities on public.opportunities;
create trigger set_updated_at_opportunities
  before update on public.opportunities
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at_document_checklist on public.document_checklist;
create trigger set_updated_at_document_checklist
  before update on public.document_checklist
  for each row execute function public.set_updated_at();

-- Audit perubahan opportunities.
create or replace function public.audit_opportunity_changes()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.verification_logs
    (opportunity_id, changed_by, field, old_value, new_value)
  values (old.id, auth.uid(), 'record', old::text, new::text);
  return new;
end;
$$;

drop trigger if exists audit_opportunities on public.opportunities;
create trigger audit_opportunities
  after update on public.opportunities
  for each row execute function public.audit_opportunity_changes();

-- ---------------------------------------------------------------------------
-- 5. Index
-- ---------------------------------------------------------------------------

create index if not exists opportunities_status_sort_order_idx
  on public.opportunities (status, sort_order);
create index if not exists saved_opportunities_user_id_idx
  on public.saved_opportunities (user_id);
create index if not exists document_checklist_user_id_idx
  on public.document_checklist (user_id);
create index if not exists review_orders_user_id_idx
  on public.review_orders (user_id);
create index if not exists learning_plans_user_id_idx
  on public.learning_plans (user_id);

-- ---------------------------------------------------------------------------
-- 6. Grants (RLS tetap menjadi pembatas utama)
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.opportunities to anon;
grant select, insert, update, delete on public.opportunities to authenticated;

grant select, update on public.users to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.saved_opportunities to authenticated;
grant select, insert, update, delete on public.document_checklist to authenticated;
grant select, insert, update, delete on public.learning_plans to authenticated;
grant select, insert, update, delete on public.review_orders to authenticated;
grant select, insert, update, delete on public.review_results to authenticated;
grant select on public.verification_logs to authenticated;
grant select, insert, update, delete on public.rate_limits to authenticated;

-- ---------------------------------------------------------------------------
-- 7. Service role (server-only)
-- ---------------------------------------------------------------------------

-- Migrasi dijalankan via Management API sehingga role service_role tidak
-- otomatis menerima default privileges. RLS tetap tidak berlaku untuknya,
-- tetapi hak akses tabel tetap harus diberikan secara eksplisit.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
