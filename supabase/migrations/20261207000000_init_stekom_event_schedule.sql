-- =====================================================================
-- STEKOM EVENT SCHEDULE - Skema awal
-- Aman dijalankan ulang (idempotent): memakai IF NOT EXISTS / OR REPLACE
-- dan DROP POLICY IF EXISTS sebelum CREATE POLICY.
-- Jalankan di Supabase: SQL Editor > New query > Run, atau via Supabase CLI.
-- =====================================================================

-- ---------- Tabel profil pengguna (1:1 dengan auth.users) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        text not null default 'user'
              check (role in ('super_admin', 'user')),
  created_at  timestamptz not null default now()
);

-- ---------- Tabel jadwal acara ----------
create table if not exists public.events (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 150),
  description  text not null default '' check (char_length(description) <= 2000),
  speaker      text not null default '' check (char_length(speaker) <= 120),
  location     text not null check (char_length(location) between 1 and 150),
  category     text not null default 'Umum' check (char_length(category) between 1 and 50),
  starts_at    timestamptz not null,
  ends_at      timestamptz not null,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint events_time_order check (ends_at > starts_at)
);

create index if not exists events_starts_at_idx on public.events (starts_at);

-- ---------- Trigger updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- ---------- Fungsi cek Super Admin (security definer, tanpa rekursi RLS) ----------
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'super_admin'
  );
$$;

revoke execute on function public.is_super_admin() from public;
grant execute on function public.is_super_admin() to anon, authenticated;

-- ---------- Otomatis membuat profil saat user mendaftar ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.events   enable row level security;

-- profiles: pengguna melihat profilnya sendiri; Super Admin melihat semua.
-- Tidak ada policy INSERT/UPDATE/DELETE untuk pengguna biasa, sehingga
-- role tidak bisa dinaikkan dari sisi klien.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_super_admin()));

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles for update
  to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

-- events: jadwal bersifat publik (dibaca siapa saja),
-- hanya Super Admin yang dapat menambah, mengubah, atau menghapus.
drop policy if exists "events_select_public" on public.events;
create policy "events_select_public"
  on public.events for select
  to anon, authenticated
  using (true);

drop policy if exists "events_insert_admin" on public.events;
create policy "events_insert_admin"
  on public.events for insert
  to authenticated
  with check ((select public.is_super_admin()));

drop policy if exists "events_update_admin" on public.events;
create policy "events_update_admin"
  on public.events for update
  to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

drop policy if exists "events_delete_admin" on public.events;
create policy "events_delete_admin"
  on public.events for delete
  to authenticated
  using ((select public.is_super_admin()));

-- ---------- Hak akses tabel ----------
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;
grant select, update on public.profiles to authenticated;

-- =====================================================================
-- MENJADIKAN SUPER ADMIN PERTAMA (LANGKAH MANUAL, sekali saja):
-- 1. Daftarkan akun melalui halaman /login (atau Supabase Dashboard > Authentication).
-- 2. Jalankan di SQL Editor, ganti email sesuai akun Anda:
--
--    update public.profiles
--    set role = 'super_admin'
--    where id = (select id from auth.users where email = 'admin@contoh.ac.id');
-- =====================================================================
