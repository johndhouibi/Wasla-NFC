-- =====================================================================
-- Wasla NFC: editable packs and prices, orders, website settings.
-- Run in Supabase > SQL Editor. Safe to re-run.
-- Requires public.is_admin() from supabase_setup.sql.
-- =====================================================================

do $$
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'Run supabase_setup.sql first (public.is_admin() is missing)';
  end if;
end $$;

-- 1. website settings (for example the WhatsApp number that receives orders)
create table if not exists public.site_settings (
  key text primary key,
  value text not null default ''
);
insert into public.site_settings (key, value) values ('order_whatsapp', '') on conflict (key) do nothing;

-- 2. packs and prices shown on the website
create table if not exists public.site_packs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('business', 'personal')),
  sort_order int not null default 0,
  name text not null check (length(name) <= 40),
  price numeric(10, 2) not null default 0,
  cards_count int not null default 1 check (cards_count between 0 and 200),
  highlight boolean not null default false,
  active boolean not null default true,
  for_who_fr text not null default '',
  for_who_en text not null default '',
  features_fr text[] not null default '{}',
  features_en text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_packs_updated_at on public.site_packs;
create trigger trg_site_packs_updated_at
before update on public.site_packs
for each row execute function public.set_updated_at();

-- starting packs (only if the table is empty). The personal ones stay hidden until you switch them on.
insert into public.site_packs (kind, sort_order, name, price, cards_count, highlight, active, for_who_fr, for_who_en, features_fr, features_en)
select * from (values
  ('business', 1, 'Start', 99, 3, false, true, 'Un petit café', 'A small café',
    array['3 cartes NFC avec QR code', 'Mise en place : fiche Google, Instagram, WhatsApp', 'Espace client : 12 mois inclus'],
    array['3 NFC cards with QR code', 'Setup: Google listing, Instagram, WhatsApp', 'Owner area: 12 months included']),
  ('business', 2, 'Pro', 229, 8, true, true, 'Un restaurant avec des tables', 'A restaurant with tables',
    array['8 cartes NFC avec QR code', 'Mise en place : fiche Google, Instagram, WhatsApp', 'Espace client : 12 mois inclus'],
    array['8 NFC cards with QR code', 'Setup: Google listing, Instagram, WhatsApp', 'Owner area: 12 months included']),
  ('business', 3, 'Studio', 399, 15, false, true, 'Un grand établissement ou une terrasse', 'A large venue or terrace',
    array['15 cartes NFC avec QR code', 'Votre logo et vos couleurs imprimés', 'Espace client : 12 mois inclus'],
    array['15 NFC cards with QR code', 'Your logo and colors printed', 'Owner area: 12 months included']),
  ('personal', 1, 'Essential', 39, 1, false, false, 'Pour un indépendant', 'For a freelancer',
    array['1 carte NFC noire ou blanche', 'Page personnelle modifiable', 'QR code inclus'],
    array['1 black or white NFC card', 'Editable personal page', 'QR code included']),
  ('personal', 2, 'Team 5', 199, 5, false, false, 'Pour une petite équipe', 'For a small team',
    array['5 cartes NFC', 'Une page personnelle par carte', 'QR codes inclus'],
    array['5 NFC cards', 'One personal page per card', 'QR codes included'])
) as v(kind, sort_order, name, price, cards_count, highlight, active, for_who_fr, for_who_en, features_fr, features_en)
where not exists (select 1 from public.site_packs);

-- 3. orders from the website form
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('business', 'personal')),
  pack_name text not null default '',
  price_text text not null default '',
  lang text not null default 'fr',
  status text not null default 'new' check (status in ('new', 'contacted', 'paid', 'delivered', 'cancelled')),
  customer_name text not null default '',
  phone text not null default '',
  email text not null default '',
  business_name text not null default '',
  city text not null default '',
  address text not null default '',
  google_link text not null default '',
  instagram text not null default '',
  venue_whatsapp text not null default '',
  role_title text not null default '',
  main_link text not null default '',
  wanted_slug text not null default '',
  message text not null default '',
  admin_note text not null default ''
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'orders_lengths') then
    alter table public.orders add constraint orders_lengths check (
      length(customer_name) <= 120 and length(phone) <= 40 and length(email) <= 160
      and length(business_name) <= 160 and length(city) <= 120 and length(address) <= 300
      and length(google_link) <= 500 and length(instagram) <= 200 and length(venue_whatsapp) <= 40
      and length(role_title) <= 120 and length(main_link) <= 500 and length(wanted_slug) <= 60
      and length(message) <= 1000 and length(pack_name) <= 60 and length(reference) <= 20
    );
  end if;
end $$;

-- 4. security: remove old policies on these tables, then recreate only these
alter table public.site_settings enable row level security;
alter table public.site_packs    enable row level security;
alter table public.orders        enable row level security;

do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies
           where schemaname = 'public' and tablename in ('site_settings', 'site_packs', 'orders')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

create policy "settings public read" on public.site_settings
  for select to anon, authenticated using (true);
create policy "settings admin write" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "packs public read active" on public.site_packs
  for select to anon, authenticated using (active = true);
create policy "packs admin all" on public.site_packs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- customers can only ADD an order, never read any
create policy "orders public insert" on public.orders
  for insert to anon, authenticated with check (status = 'new');
create policy "orders admin all" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

select tablename, policyname, cmd from pg_policies
where schemaname = 'public' and tablename in ('site_settings', 'site_packs', 'orders')
order by tablename, policyname;
