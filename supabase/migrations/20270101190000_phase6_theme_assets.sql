-- Phase 6: Dynamic Theme Assets (Desktop & Mobile tables, background, card back, preview, banner, avatar frame, colors)
-- Allows free editable default theme (price_idr >= 0) and updates Club Pass copy to personal-only (removes Host-Halo).

alter table public.cms_shop_items
  add column if not exists theme_assets jsonb not null default '{}'::jsonb;

alter table public.cms_shop_items
  drop constraint if exists cms_shop_items_price_idr_check;

alter table public.cms_shop_items
  add constraint cms_shop_items_price_idr_check check (price_idr >= 0);

insert into public.cms_shop_items (
  id,
  type,
  name,
  tagline,
  description,
  price_coins,
  price_idr,
  badge,
  preview_gradient,
  theme_id,
  bomb_fx_id,
  club_pass_days,
  is_active,
  sort_order,
  theme_assets
)
values (
  'theme-classic-green',
  'theme',
  'Classic Casino Hijau (Default)',
  'Tema bawaan gratis FeltCrew',
  'Meja kasino hijau klasik bawaan FeltCrew — dapat dikustomisasi asetnya lewat Admin.',
  0,
  0,
  'DEFAULT',
  'from-emerald-900 via-emerald-950 to-black',
  'classic-green',
  null,
  null,
  true,
  15,
  '{}'::jsonb
)
on conflict (id) do nothing;

update public.cms_shop_items
set
  tagline = 'Semua tema VIP terbuka + bonus +25% FeltCoins tiap ronde!',
  description = 'Buka seluruh tema meja VIP untuk tampilan pribadimu, badge Mahkota VIP emas, akses semua stiker premium, dan bonus +25% FeltCoins di setiap ronde.',
  updated_at = now()
where id = 'club-pass-30d';
