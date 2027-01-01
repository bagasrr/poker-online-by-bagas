-- Phase 5B: Admin feature toggles for Public Room Spectate Mode and Public Room Live Chat.
alter table public.site_settings
  add column if not exists spectate_enabled boolean not null default true,
  add column if not exists live_chat_enabled boolean not null default true;
