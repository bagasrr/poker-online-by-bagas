-- Phase 5: Query optimization & pagination indexes for public rooms, admin dashboard, CMS, and orders.
-- Uses IF NOT EXISTS; all existing strict RLS policies remain unchanged.

create index if not exists idx_rooms_updated_at_desc
  on public.rooms (updated_at desc);

create index if not exists idx_profiles_created_at_desc
  on public.profiles (created_at desc);

create index if not exists idx_profiles_vip_lookup
  on public.profiles (is_lifetime_vip, club_pass_until desc);

create index if not exists idx_cms_stickers_active_sort
  on public.cms_stickers (is_active, sort_order asc, created_at asc);

create index if not exists idx_cms_shop_items_active_sort
  on public.cms_shop_items (is_active, sort_order asc);

create index if not exists idx_orders_status_created_desc
  on public.orders (status, created_at desc);
