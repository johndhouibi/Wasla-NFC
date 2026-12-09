-- =====================================================================
-- Wasla NFC: personal cards. Run in Supabase > SQL Editor. Safe to re-run.
-- Replaces avatars.sql (you can run this even if avatars.sql already ran).
-- Requires public.is_admin() from supabase_setup.sql.
-- =====================================================================

do $$
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'Run supabase_setup.sql first (public.is_admin() is missing)';
  end if;
end $$;

-- 1. tables (no change if they already exist)
create table if not exists public.personal_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  slug text not null unique,
  full_name text not null,
  role_title text default '',
  bio text default '',
  avatar_url text default '',
  theme_variant text not null default 'dark_gold' check (theme_variant in ('dark_gold', 'light_minimal')),
  whatsapp_number text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.personal_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.personal_profiles(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'facebook', 'tiktok', 'whatsapp', 'linkedin', 'website', 'custom')),
  label text not null,
  url text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_personal_links_profile_order
  on public.personal_links(profile_id, sort_order);

-- the login email of the card owner (set by the editor, visible to you only)
alter table public.personal_profiles add column if not exists account_email text default '';

-- 2. rules on the data: one profile per account, clean links, length limits
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'personal_profiles_user_id_key') then
    alter table public.personal_profiles add constraint personal_profiles_user_id_key unique (user_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'personal_profiles_slug_format') then
    alter table public.personal_profiles add constraint personal_profiles_slug_format
      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 40) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'personal_profiles_lengths') then
    alter table public.personal_profiles add constraint personal_profiles_lengths
      check (length(full_name) <= 80 and length(coalesce(role_title, '')) <= 80
             and length(coalesce(bio, '')) <= 300 and length(coalesce(whatsapp_number, '')) <= 30) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'personal_links_lengths') then
    alter table public.personal_links add constraint personal_links_lengths
      check (length(label) <= 40 and length(url) <= 500) not valid;
  end if;
end $$;

-- 3. updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_personal_profiles_updated_at on public.personal_profiles;
create trigger trg_personal_profiles_updated_at
before update on public.personal_profiles
for each row execute function public.set_updated_at();

-- 4. at most 12 links per profile
create or replace function public.limit_personal_links()
returns trigger
language plpgsql
as $$
begin
  if (select count(*) from public.personal_links where profile_id = new.profile_id) >= 12 then
    raise exception 'A profile can have at most 12 links';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_limit_personal_links on public.personal_links;
create trigger trg_limit_personal_links
before insert on public.personal_links
for each row execute function public.limit_personal_links();

-- 5. saving links in ONE transaction (all saved, or nothing changes)
create or replace function public.save_personal_links(p_profile_id uuid, p_links jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  delete from public.personal_links where profile_id = p_profile_id;

  insert into public.personal_links (profile_id, platform, label, url, sort_order, is_active)
  select p_profile_id, x.platform, x.label, coalesce(x.url, ''), coalesce(x.sort_order, 0), coalesce(x.is_active, true)
  from jsonb_to_recordset(coalesce(p_links, '[]'::jsonb))
       as x(platform text, label text, url text, sort_order int, is_active boolean);
end;
$$;
revoke all on function public.save_personal_links(uuid, jsonb) from public, anon;
grant execute on function public.save_personal_links(uuid, jsonb) to authenticated;

-- 6. row level security: remove old policies, then recreate only these
alter table public.personal_profiles enable row level security;
alter table public.personal_links    enable row level security;

do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies
           where schemaname = 'public' and tablename in ('personal_profiles', 'personal_links')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- anyone can open a card page
create policy "profiles public read" on public.personal_profiles
  for select to anon, authenticated using (true);
create policy "links public read active" on public.personal_links
  for select to anon, authenticated using (is_active = true);

-- the owner manages his own profile and links
create policy "profiles owner insert" on public.personal_profiles
  for insert to authenticated with check (auth.uid() = user_id);
create policy "profiles owner update" on public.personal_profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles owner delete" on public.personal_profiles
  for delete to authenticated using (auth.uid() = user_id);

create policy "links owner all" on public.personal_links
  for all to authenticated
  using (exists (select 1 from public.personal_profiles p where p.id = personal_links.profile_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.personal_profiles p where p.id = personal_links.profile_id and p.user_id = auth.uid()));

-- you (the admin) can fix or remove any card
create policy "profiles admin all" on public.personal_profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "links admin all" on public.personal_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- visitors can read the public fields only: the owner's account id (user_id) stays private
revoke select on public.personal_profiles from anon;
grant select (id, slug, full_name, role_title, bio, avatar_url, theme_variant, whatsapp_number, created_at, updated_at)
  on public.personal_profiles to anon;

-- 7. profile photos: public bucket, each person writes only in his own folder
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "avatars owner read"   on storage.objects;
drop policy if exists "avatars owner insert" on storage.objects;
drop policy if exists "avatars owner update" on storage.objects;
drop policy if exists "avatars owner delete" on storage.objects;

create policy "avatars owner read" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner update" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- 8. report
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' and tablename in ('personal_profiles', 'personal_links')
order by tablename, policyname;
