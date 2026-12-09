-- 1. Table des profils personnels (Personal Tap)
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

-- 2. Table des liens (Instagram, Facebook, TikTok, WhatsApp, LinkedIn, etc.)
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

-- Index bach l'lecture par slug tkoun sri3a
create index if not exists idx_personal_links_profile_order
  on public.personal_links(profile_id, sort_order);

-- Auto-update updated_at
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

-- 3. Row Level Security (RLS)
alter table public.personal_profiles enable row level security;
alter table public.personal_links enable row level security;

-- Ay we7ed y9ad ychouf page publique mte3 profil
create policy "Public can read personal profiles"
on public.personal_profiles for select
using (true);

create policy "Public can read active links"
on public.personal_links for select
using (is_active = true);

-- El propriétaire barka y9ad ycréi w ymodifii w yfasakh profilou w liens mte3ou
create policy "Owner can insert own profile"
on public.personal_profiles for insert
with check (auth.uid() = user_id);

create policy "Owner can update own profile"
on public.personal_profiles for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Owner can delete own profile"
on public.personal_profiles for delete
using (auth.uid() = user_id);

create policy "Owner can manage own links"
on public.personal_links for all
using (
  exists (
    select 1 from public.personal_profiles p
    where p.id = personal_links.profile_id
      and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.personal_profiles p
    where p.id = personal_links.profile_id
      and p.user_id = auth.uid()
  )
);