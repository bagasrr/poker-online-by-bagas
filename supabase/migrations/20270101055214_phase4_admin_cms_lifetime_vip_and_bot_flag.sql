-- Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (site_settings, cms_stickers, cms_shop_items),
-- bot-match flag on match_history (exclude bot games from winrate while keeping history),
-- and cms-assets Storage bucket for admin-uploaded stickers/assets.
-- Strict RLS: zero anon/authenticated policies, explicit REVOKE, server-side service_role only.

alter table public.profiles
  add column if not exists role text not null default 'user' check (role in ('user', 'admin')),
  add column if not exists is_lifetime_vip boolean not null default false;

-- Upgrade owner account immediately to Admin + Lifetime VIP
update public.profiles p
set role = 'admin',
    is_lifetime_vip = true,
    club_pass_until = '2099-12-31T23:59:59Z',
    updated_at = now()
from auth.users u
where p.user_id = u.id and lower(u.email) = 'bagasramadhan239@gmail.com';

-- Tag bot matches so they remain recorded in history without inflating PvP winrate
alter table public.match_history
  add column if not exists has_bots boolean not null default false;

create index if not exists idx_match_history_user_bots
  on public.match_history (user_id, has_bots, played_at desc);

-- Singleton website CMS & game feature toggle table
create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  hero_title text not null,
  hero_subtitle text not null,
  announcement_text text not null default '',
  announcement_enabled boolean not null default false,
  maintenance_mode boolean not null default false,
  enabled_games jsonb not null default '{"capsa-banting": true, "domino-gaple": true}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, hero_title, hero_subtitle, announcement_text, announcement_enabled, maintenance_mode, enabled_games)
values (
  'default',
  'Main Big Two & Gaple Bareng Geng',
  'Ruang kartu online privat & publik langsung di browser — tanpa install, riwayat match terekap otomatis.',
  '',
  false,
  false,
  '{"capsa-banting": true, "domino-gaple": true}'::jsonb
)
on conflict (id) do nothing;

-- CMS Stickers (supports built-in emojis and admin-uploaded PNG/WebP/GIF images)
create table if not exists public.cms_stickers (
  id text primary key,
  label text not null,
  emoji text not null default '✨',
  image_url text,
  tone text not null default 'bg-amber-400 text-[#1b0e02] border-amber-200',
  is_premium boolean not null default false,
  price_coins integer not null default 0 check (price_coins >= 0),
  price_idr integer not null default 0 check (price_idr >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);

insert into public.cms_stickers (id, label, emoji, tone, is_premium, price_coins, price_idr, is_active, sort_order)
values
  ('ngakak', 'Hahaha!', '😹', 'bg-amber-400 text-[#1b0e02] border-amber-200', false, 0, 0, true, 10),
  ('bomb', 'Awas Bomb!', '😈', 'bg-rose-600 text-white border-rose-200', false, 0, 0, true, 20),
  ('lama', 'Cepetan woy!', '⏰', 'bg-orange-500 text-white border-orange-200', false, 0, 0, true, 30),
  ('gacor', 'Gacor!', '🔥', 'bg-emerald-500 text-[#052014] border-emerald-200', false, 0, 0, true, 40),
  ('ampun', 'Ampun Bos', '😭', 'bg-sky-500 text-white border-sky-200', false, 0, 0, true, 50),
  ('santai', 'Santai aja', '🥶', 'bg-indigo-500 text-white border-indigo-200', false, 0, 0, true, 60),
  ('sultan', 'Sultan Masuk!', '👑', 'bg-yellow-400 text-[#1c1302] border-yellow-100', true, 500, 9000, true, 70),
  ('kenabomb', 'Kena Bomb!', '💥', 'bg-red-600 text-white border-amber-300', true, 500, 9000, true, 80),
  ('kopi', 'Ngopi dulu', '☕', 'bg-amber-800 text-amber-100 border-amber-400', true, 500, 9000, true, 90),
  ('panik', 'Panik gak tuh?', '🥵', 'bg-fuchsia-600 text-white border-fuchsia-200', true, 500, 9000, true, 100)
on conflict (id) do nothing;

-- CMS Shop Items (themes, bomb FX, sticker packs, Club Pass)
create table if not exists public.cms_shop_items (
  id text primary key,
  type text not null check (type in ('theme', 'sticker_pack', 'bomb_fx', 'club_pass')),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  price_coins integer check (price_coins is null or price_coins >= 0),
  price_idr integer not null check (price_idr > 0),
  badge text not null default '',
  preview_gradient text not null default 'from-emerald-900 via-emerald-950 to-black',
  theme_id text,
  bomb_fx_id text,
  club_pass_days integer,
  is_active boolean not null default true,
  sort_order integer not null default 100,
  updated_at timestamptz not null default now()
);

insert into public.cms_shop_items (id, type, name, tagline, description, price_coins, price_idr, badge, preview_gradient, theme_id, bomb_fx_id, club_pass_days, is_active, sort_order)
values
  ('club-pass-30d', 'club_pass', 'FeltCrew Club Pass (30 Hari)', 'Host-Halo: 1 orang VIP, 1 meja ikut mewah!', 'Semua tema meja VIP langsung terbuka, badge Mahkota VIP emas, bonus +25% FeltCoins tiap ronde, dan saat kamu jadi Host seluruh 4 pemain di mejamu ikut merasakan tema meja VIP.', null, 25000, '👑 PALING HEMAT', 'from-amber-500/35 via-yellow-600/20 to-emerald-950', null, null, 30, true, 10),
  ('theme-royal-gold', 'theme', 'Meja Royal Gold Casino', 'Nuansa ruang VIP Makau & Vegas', 'Latar beludru merah marun & aksen emas mewah dengan permukaan meja royal.', 800, 15000, '✨ TEMA VIP', 'from-rose-950 via-red-900 to-amber-900', 'royal-gold', null, null, true, 20),
  ('theme-neon-cyber', 'theme', 'Meja Neon Cyberpunk', 'Lampu neon ungu-cyan modern', 'Meja gelap futuristik dengan tepi bercahaya cyan dan tombol aksen neon.', 900, 15000, '⚡ TEMA VIP', 'from-indigo-950 via-purple-900 to-cyan-900', 'neon-cyber', null, null, true, 30),
  ('theme-warkop-wood', 'theme', 'Meja Warkop Kayu Klasik', 'Vibe nongkrong hangat bareng geng', 'Permukaan kayu jati hangat ala meja tongkrongan kopi malam hari.', 600, 10000, '☕ FAVORIT', 'from-amber-950 via-stone-800 to-yellow-950', 'warkop-wood', null, null, true, 40),
  ('fx-golden-blast', 'bomb_fx', 'Efek Bomb Ledakan Emas', 'Bikin lawan kaget pas banting Bomb', 'Kilatan cincin emas & aura menyala di layar meja saat kamu menjatuhkan Bomb.', 700, 12000, '💥 EFEK BOMB', 'from-yellow-600/40 via-amber-800/35 to-black', null, 'golden-blast', null, true, 50),
  ('fx-lightning-strike', 'bomb_fx', 'Efek Bomb Petir Biru', 'Aura petir menyambar kartu 2 lawan', 'Kilatan petir elektrik cyan saat kartu Bomb kamu menghancurkan kartu tertinggi.', 750, 12000, '⚡ EFEK BOMB', 'from-sky-500/40 via-indigo-900/40 to-black', null, 'lightning-strike', null, true, 60),
  ('stickers-tengil-pro', 'sticker_pack', 'Pack Stiker Sultan & Tengil', '4 stiker reaksi eksklusif tambahan', 'Buka stiker ekstra "Kena Bomb!", "Sultan", "Kopi Dulu", dan "Ampun Bang" di meja.', 500, 9000, '😹 STIKER', 'from-emerald-800/50 via-teal-900/40 to-black', null, null, null, true, 70)
on conflict (id) do nothing;

-- Strict RLS & service_role-only grants
alter table public.site_settings enable row level security;
alter table public.cms_stickers enable row level security;
alter table public.cms_shop_items enable row level security;

revoke all on table public.site_settings from anon, authenticated;
revoke all on table public.cms_stickers from anon, authenticated;
revoke all on table public.cms_shop_items from anon, authenticated;

grant select, insert, update, delete on table public.site_settings to service_role;
grant select, insert, update, delete on table public.cms_stickers to service_role;
grant select, insert, update, delete on table public.cms_shop_items to service_role;

-- Public read-only Storage bucket for admin-uploaded stickers and CMS assets (uploads strictly via server API with service_role)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cms-assets',
  'cms-assets',
  true,
  1048576,
  array['image/png', 'image/webp', 'image/gif', 'image/jpeg']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
