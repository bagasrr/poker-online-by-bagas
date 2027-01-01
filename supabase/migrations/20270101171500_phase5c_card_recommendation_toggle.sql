-- Phase 5C: Admin toggle for card/domino move recommendations (default OFF).
alter table public.site_settings
  add column if not exists card_recommendation_enabled boolean not null default false;
