-- Sold listings: public sale price and date.
-- Run this in the Supabase SQL editor. Safe to run more than once.
-- The listing_status enum already includes 'sold'.

alter table public.listings add column if not exists sold_price numeric(12,2);
alter table public.listings add column if not exists sold_at timestamptz;

do $$ begin
  alter table public.listings add constraint listings_sold_price_nonnegative check (sold_price is null or sold_price >= 0);
exception when duplicate_object then null; end $$;

create index if not exists listings_sold_idx on public.listings (sold_at desc) where status = 'sold';

drop policy if exists "public can view active listings" on public.listings;
drop policy if exists "public can view active or sold listings" on public.listings;
create policy "public can view active or sold listings"
  on public.listings
  for select
  using (status in ('active', 'sold'));

drop policy if exists "public can view photos for active listings" on public.listing_photos;
drop policy if exists "public can view photos for active or sold listings" on public.listing_photos;
create policy "public can view photos for active or sold listings"
  on public.listing_photos
  for select
  using (exists (
    select 1 from public.listings l
    where l.id = listing_id and l.status in ('active', 'sold')
  ));
