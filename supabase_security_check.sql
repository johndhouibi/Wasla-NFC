-- =====================================================================
-- Wasla NFC: security check. Run in Supabase > SQL Editor.
-- It pretends to be each kind of visitor and counts what that visitor can
-- read. Nothing is changed (every test ends with ROLLBACK).
-- Run each block separately (select the block, then Run).
-- =====================================================================

-- ---------- TEST 1: an OWNER (put the owner's email below) ----------
-- Expected: only events of HIS venue(s); private messages only from his cards.
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"OWNER_EMAIL_HERE"}', true);

select b.name as venue_visible,
       count(*) filter (where e.event_type = 'private_feedback') as private_messages_visible,
       count(*) as events_visible
from public.analytics_events e
left join public.businesses b on b.id::text = e.business_id::text
group by b.name;

select count(*) as owner_rows_visible from public.business_owners;   -- expected: his own rows only
rollback;

-- ---------- TEST 2: the ADMIN (put your admin email below) ----------
-- Expected: private_messages_visible > 0 ONLY for the venue that has card A001.
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"YOUR_ADMIN_EMAIL"}', true);

select b.name as venue,
       count(*) filter (where e.event_type = 'private_feedback') as private_messages_visible,
       count(*) as events_visible
from public.analytics_events e
left join public.businesses b on b.id::text = e.business_id::text
group by b.name;
rollback;

-- ---------- TEST 3: a CUSTOMER (not signed in) ----------
-- Expected: 0 rows for events (customers can only add events, never read them).
begin;
set local role anon;
select count(*) as events_visible_to_customers from public.analytics_events;
select count(*) as owners_visible_to_customers from public.business_owners;
rollback;
