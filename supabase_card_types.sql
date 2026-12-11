-- =====================================================================
-- Wasla NFC: card types (business or personal). Run in Supabase > SQL Editor.
-- Safe to re-run. Run AFTER supabase_personal.sql.
-- A physical card (A001, A002...) can now be set to "business" (shows a venue)
-- or "personal" (shows a person's personal card page).
-- =====================================================================

do $$
begin
  if to_regclass('public.personal_profiles') is null then
    raise exception 'Run supabase_personal.sql first (personal_profiles is missing)';
  end if;
end $$;

alter table public.cards add column if not exists card_type text not null default 'business';
alter table public.cards add column if not exists personal_profile_id uuid
  references public.personal_profiles(id) on delete set null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'cards_card_type_check') then
    alter table public.cards add constraint cards_card_type_check
      check (card_type in ('business', 'personal'));
  end if;
  -- a card is either a business card or a personal card, never both
  if not exists (select 1 from pg_constraint where conname = 'cards_type_consistency') then
    alter table public.cards add constraint cards_type_consistency
      check (
        (card_type = 'business' and personal_profile_id is null)
        or (card_type = 'personal' and business_id is null)
      );
  end if;
end $$;

create index if not exists idx_cards_personal_profile on public.cards (personal_profile_id);

-- report
select card_code, card_type, business_id, personal_profile_id from public.cards order by card_code;
