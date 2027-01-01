-- Optional account profiles, server-authoritative cloud winrate stats, and custom avatar storage bucket.
-- All tables enable RLS with zero anon/authenticated policies and explicit REVOKE:
-- every read/write happens strictly inside verified Next.js Route Handlers using service_role
-- after validating the caller's Supabase Auth JWT via supabase.auth.getUser(token).

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 18),
  avatar_preset text not null default 'cat-orange',
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 500),
  migrated_local_stats boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_type text not null default 'capsa-banting',
  games_played integer not null default 0 check (games_played >= 0),
  games_won integer not null default 0 check (games_won >= 0 and games_won <= games_played),
  current_streak integer not null default 0 check (current_streak >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  recorded_rounds text[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, game_type)
);

alter table public.profiles enable row level security;
alter table public.player_stats enable row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.player_stats from anon, authenticated;

grant select, insert, update on table public.profiles to service_role;
grant select, insert, update on table public.player_stats to service_role;

-- Public read-only Storage bucket for custom user avatars (uploads go strictly via server-side API with service_role)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
