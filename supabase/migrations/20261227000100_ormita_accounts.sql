-- ORMITA account foundation: isolated development migration.
begin;
create table public.ormita_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  display_name text not null default '' check (char_length(display_name) <= 120),
  locale text not null default 'ar' check (locale in ('ar','en')),
  created_at timestamptz not null default now()
);
create table public.ormita_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  product text not null check (product in ('analytics','bi-studio','villa-studio','container-studio','tools')),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object' and octet_length(settings::text) <= 65536),
  created_at timestamptz not null default now()
);
create index ormita_projects_owner_idx on public.ormita_projects(owner_id);
-- Entitlements are server-managed; no browser writes, no payment activation.
create table public.ormita_entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  product text not null check (product in ('analytics','bi-studio','villa-studio','container-studio','tools')),
  access_level text not null check (access_level in ('free','paid')),
  expires_at timestamptz,
  primary key (user_id, product)
);
alter table public.ormita_profiles enable row level security;
alter table public.ormita_projects enable row level security;
alter table public.ormita_entitlements enable row level security;
revoke all on public.ormita_profiles, public.ormita_projects, public.ormita_entitlements from public, anon, authenticated;
grant select on public.ormita_profiles to authenticated;
grant insert (display_name,locale) on public.ormita_profiles to authenticated;
grant update (display_name,locale) on public.ormita_profiles to authenticated;
grant select, delete on public.ormita_projects to authenticated;
grant insert (product,title,settings) on public.ormita_projects to authenticated;
grant update (title,settings) on public.ormita_projects to authenticated;
grant select on public.ormita_entitlements to authenticated;
grant select, insert, update, delete on public.ormita_profiles, public.ormita_projects, public.ormita_entitlements to service_role;
create policy ormita_profiles_read on public.ormita_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy ormita_profiles_insert on public.ormita_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy ormita_profiles_update on public.ormita_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy ormita_projects_read on public.ormita_projects for select to authenticated using ((select auth.uid()) = owner_id);
create policy ormita_projects_insert on public.ormita_projects for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy ormita_projects_update on public.ormita_projects for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy ormita_projects_delete on public.ormita_projects for delete to authenticated using ((select auth.uid()) = owner_id);
create policy ormita_entitlements_read on public.ormita_entitlements for select to authenticated using ((select auth.uid()) = user_id);
commit;
