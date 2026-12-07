-- =====================================================================
-- Wasla NFC: security lockdown. Run in Supabase > SQL Editor. Safe to re-run.
-- Run AFTER supabase_setup.sql and supabase_owner_update.sql.
--
-- It removes EVERY existing policy on the five app tables (so no old,
-- forgotten permissive rule can leak data) and recreates only these rules:
--   * customers: read businesses and cards, add tap events (nothing else)
--   * an owner: reads only the events, holders and cards of his own venues
--   * the admin: manages everything, but can read private messages
--                ONLY from card A001 (never the clients' messages)
-- =====================================================================

do $$
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'Run supabase_setup.sql first (public.is_admin() is missing)';
  end if;
  if to_regprocedure('public.my_business_ids()') is null then
    raise exception 'Run supabase_owner_update.sql first (public.my_business_ids() is missing)';
  end if;
end $$;

-- 1. drop every existing policy on our tables
do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('businesses', 'cards', 'analytics_events', 'business_owners', 'card_holders')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

alter table public.businesses       enable row level security;
alter table public.cards            enable row level security;
alter table public.analytics_events enable row level security;
alter table public.business_owners  enable row level security;
alter table public.card_holders     enable row level security;

-- 2. businesses and cards: public read (the tap page needs it), admin writes
create policy "businesses public read" on public.businesses
  for select to anon, authenticated using (true);
create policy "businesses admin write" on public.businesses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "cards public read" on public.cards
  for select to anon, authenticated using (true);
create policy "cards admin write" on public.cards
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 3. analytics_events
-- customers can only ADD a valid event (cannot read anything)
create policy "events public insert" on public.analytics_events
  for insert to anon, authenticated
  with check (
    event_type in ('page_view', 'google_click', 'instagram_click', 'whatsapp_click', 'private_feedback')
    and (feedback_message is null or length(feedback_message) <= 1000)
  );

-- an owner reads only the events of his own venues (including his private messages)
create policy "events owner read" on public.analytics_events
  for select to authenticated
  using (business_id::text in (select public.my_business_ids()));

-- the admin reads all events, but private messages only from card A001
create policy "events admin read" on public.analytics_events
  for select to authenticated
  using (
    public.is_admin()
    and (
      event_type <> 'private_feedback'
      or card_id::text in (select c.id::text from public.cards c where c.card_code = 'A001')
    )
  );

-- 4. business_owners: admin manages, an owner sees only his own rows
create policy "owners admin all" on public.business_owners
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "owners read own" on public.business_owners
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 5. card_holders: admin manages, an owner reads holders of his own cards
create policy "holders admin all" on public.card_holders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "holders owner read" on public.card_holders
  for select to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id::text = card_holders.card_id
      and c.business_id::text in (select public.my_business_ids())
  ));

-- 6. final report: the policies now in place
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('businesses', 'cards', 'analytics_events', 'business_owners', 'card_holders')
order by tablename, policyname;
