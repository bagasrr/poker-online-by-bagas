-- Phase 3A & 3B: Social Casino virtual economy (non-cashable FeltCoins), match history,
-- cosmetic inventory, Club Pass (Host-Halo), and Midtrans QRIS order tracking.
-- Strict RLS: zero anon/authenticated policies, explicit REVOKE, server-side service_role only.

alter table public.profiles
  add column if not exists coins bigint not null default 500 check (coins >= 0),
  add column if not exists rank_points integer not null default 0 check (rank_points >= 0),
  add column if not exists streak_days integer not null default 0 check (streak_days >= 0),
  add column if not exists last_daily_claim_at timestamptz,
  add column if not exists daily_quests jsonb not null default '{}'::jsonb,
  add column if not exists equipped_theme text not null default 'classic-green',
  add column if not exists equipped_bomb_fx text not null default 'default',
  add column if not exists club_pass_until timestamptz;

create index if not exists idx_profiles_leaderboard
  on public.profiles (rank_points desc, coins desc);

create table if not exists public.match_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  room_code text not null,
  round_id text not null,
  game_type text not null default 'capsa-banting',
  finish_rank smallint not null check (finish_rank between 1 and 4),
  players_summary jsonb not null default '[]'::jsonb,
  coins_delta integer not null default 0,
  rank_points_delta integer not null default 0,
  played_at timestamptz not null default now(),
  unique (user_id, round_id)
);

create index if not exists idx_match_history_user_played
  on public.match_history (user_id, played_at desc);

create table if not exists public.user_inventory (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  item_type text not null check (item_type in ('theme', 'sticker_pack', 'bomb_fx', 'club_pass')),
  acquired_via text not null default 'coins' check (acquired_via in ('free', 'coins', 'qris', 'reward')),
  acquired_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.orders (
  order_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  amount_idr integer not null check (amount_idr > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired', 'sandbox_paid')),
  provider text not null default 'midtrans',
  snap_token text,
  redirect_url text,
  raw_notification jsonb,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_orders_user_created
  on public.orders (user_id, created_at desc);

alter table public.match_history enable row level security;
alter table public.user_inventory enable row level security;
alter table public.orders enable row level security;

revoke all on table public.match_history from anon, authenticated;
revoke all on table public.user_inventory from anon, authenticated;
revoke all on table public.orders from anon, authenticated;

grant select, insert on table public.match_history to service_role;
grant usage, select on sequence public.match_history_id_seq to service_role;
grant select, insert, delete on table public.user_inventory to service_role;
grant select, insert, update on table public.orders to service_role;
