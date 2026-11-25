create extension if not exists pgcrypto;

do $$ begin
  create type listing_status as enum ('draft','pending_payment','active','paused','sold','expired','rejected');
exception when duplicate_object then null; end $$;
do $$ begin
  create type seller_type as enum ('private','dealer');
exception when duplicate_object then null; end $$;
do $$ begin
  create type inquiry_status as enum ('new','read','replied','closed');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  city text,
  state text,
  seller_type seller_type not null default 'private',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  status listing_status not null default 'draft',
  year smallint not null check (year between 2000 and 2026),
  trim text not null,
  engine text not null,
  drivetrain text not null,
  transmission text not null,
  mileage integer not null check (mileage >= 0),
  exterior_color text not null,
  interior_color text,
  vin text,
  asking_price numeric(12,2) not null check (asking_price >= 0),
  city text not null,
  state text not null,
  zip text,
  title_status text not null,
  previous_owners integer,
  description text,
  equipment text,
  modifications text,
  history text,
  is_featured boolean not null default false,
  published_at timestamptz,
  sold_price numeric(12,2) check (sold_price is null or sold_price >= 0),
  sold_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  storage_path text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid references auth.users(id) on delete set null,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  message text not null,
  status inquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  status text not null,
  price_cents integer not null default 2900,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_payments (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  stripe_payment_id text,
  stripe_invoice_id text,
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null,
  created_at timestamptz not null default now()
);

create index if not exists listings_search_idx on public.listings(status, year, asking_price, mileage, engine, drivetrain, trim, state);
create index if not exists listings_featured_idx on public.listings(is_featured, published_at desc) where status = 'active';
create index if not exists inquiries_seller_idx on public.inquiries(seller_id, status, created_at desc);
create index if not exists photos_listing_idx on public.listing_photos(listing_id, sort_order);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'display_name', '')) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists listings_updated_at on public.listings;
create trigger listings_updated_at before update on public.listings for each row execute procedure public.set_updated_at();
drop trigger if exists inquiries_updated_at on public.inquiries;
create trigger inquiries_updated_at before update on public.inquiries for each row execute procedure public.set_updated_at();
drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at before update on public.subscriptions for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;
alter table public.subscriptions enable row level security;
alter table public.listing_payments enable row level security;

drop policy if exists "public can view active listings" on public.listings;
drop policy if exists "seller manages own listings" on public.listings;
drop policy if exists "seller creates draft listings" on public.listings;
drop policy if exists "seller updates own nonactive listings" on public.listings;
drop policy if exists "seller updates active listing fields" on public.listings;
create policy "public can view active or sold listings" on public.listings for select using (status in ('active', 'sold'));
create policy "seller creates draft listings" on public.listings for insert with check (auth.uid() = seller_id and status = 'draft');
create policy "seller updates own nonactive listings" on public.listings for update using (auth.uid() = seller_id and status <> 'active') with check (auth.uid() = seller_id and status <> 'active');
create policy "seller updates active listing fields" on public.listings for update using (auth.uid() = seller_id and status = 'active') with check (auth.uid() = seller_id and status = 'active');

drop policy if exists "public can view photos for active listings" on public.listing_photos;
create policy "public can view photos for active or sold listings" on public.listing_photos for select using (exists (select 1 from public.listings l where l.id = listing_id and l.status in ('active', 'sold')));
create policy "seller manages own photos" on public.listing_photos for all using (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid())) with check (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()));
create policy "users manage own favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "buyers create inquiries" on public.inquiries for insert with check ((buyer_id = auth.uid() or buyer_id is null) and exists (select 1 from public.listings l where l.id = listing_id and l.status = 'active' and l.seller_id = seller_id));
create policy "sellers view inquiries" on public.inquiries for select using (seller_id = auth.uid());
create policy "sellers update inquiries" on public.inquiries for update using (seller_id = auth.uid()) with check (seller_id = auth.uid());
create policy "users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users view own subscriptions" on public.subscriptions for select using (seller_id = auth.uid());
create policy "users view own payments" on public.listing_payments for select using (seller_id = auth.uid());

-- Public-safe seller information. Do not expose phone/email through a public profile query.
drop view if exists public.public_seller_profiles;
create view public.public_seller_profiles as
select id, display_name, city, state, seller_type, avatar_url, created_at from public.profiles;

-- Storage bucket for listing photos. Make the bucket public for optimized listing image delivery;
-- uploads/deletes remain restricted by the policies below.
insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true) on conflict (id) do update set public = true;
drop policy if exists "public read listing photos" on storage.objects;
drop policy if exists "seller upload listing photos" on storage.objects;
drop policy if exists "seller delete listing photos" on storage.objects;
create policy "public read listing photos" on storage.objects for select using (bucket_id = 'listing-photos');
create policy "seller upload listing photos" on storage.objects for insert with check (bucket_id = 'listing-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "seller delete listing photos" on storage.objects for delete using (bucket_id = 'listing-photos' and auth.uid()::text = (storage.foldername(name))[1]);


-- v0.6 admin access and seller self-service read policies.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt()->'app_metadata'->>'role') = 'admin', false);
$$;

drop policy if exists "seller can view own listings" on public.listings;
create policy "seller can view own listings" on public.listings for select using (auth.uid() = seller_id);

drop policy if exists "admins view all listings" on public.listings;
drop policy if exists "admins manage all listings" on public.listings;
create policy "admins view all listings" on public.listings for select using (public.is_admin());
create policy "admins manage all listings" on public.listings for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins view all profiles" on public.profiles;
create policy "admins view all profiles" on public.profiles for select using (public.is_admin());
drop policy if exists "admins view all subscriptions" on public.subscriptions;
create policy "admins view all subscriptions" on public.subscriptions for select using (public.is_admin());
drop policy if exists "admins view all payments" on public.listing_payments;
create policy "admins view all payments" on public.listing_payments for select using (public.is_admin());


-- v0.7 operational hardening: idempotent Stripe events and inquiry throttling.
create table if not exists public.stripe_events (
  id text primary key,
  event_type text not null,
  received_at timestamptz not null default now()
);

alter table public.stripe_events enable row level security;

create table if not exists public.inquiry_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0
);

alter table public.inquiry_rate_limits enable row level security;

create or replace function public.consume_inquiry_rate_limit(p_rate_key text, p_limit integer default 5, p_window_seconds integer default 3600)
returns boolean language plpgsql security definer set search_path = public as $$
declare r public.inquiry_rate_limits%rowtype;
begin
  insert into public.inquiry_rate_limits(rate_key, window_started_at, request_count)
  values (p_rate_key, now(), 1)
  on conflict (rate_key) do update
    set window_started_at = case when extract(epoch from (now() - inquiry_rate_limits.window_started_at)) >= p_window_seconds then now() else inquiry_rate_limits.window_started_at end,
        request_count = case when extract(epoch from (now() - inquiry_rate_limits.window_started_at)) >= p_window_seconds then 1 else inquiry_rate_limits.request_count + 1 end
  returning * into r;
  return r.request_count <= p_limit;
end;
$$;

revoke all on function public.consume_inquiry_rate_limit(text, integer, integer) from public;
grant execute on function public.consume_inquiry_rate_limit(text, integer, integer) to anon, authenticated;

-- Transportation and inspection requests. Also in supabase/service-requests.sql for existing projects.
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('transport', 'inspection')),
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'handled')),
  created_at timestamptz not null default now()
);

create index if not exists service_requests_created_idx on public.service_requests (created_at desc);
create index if not exists service_requests_status_idx on public.service_requests (status, type, created_at desc);

alter table public.service_requests enable row level security;

drop policy if exists "anyone can submit service requests" on public.service_requests;
drop policy if exists "admins read service requests" on public.service_requests;
drop policy if exists "admins update service requests" on public.service_requests;

create policy "anyone can submit service requests"
  on public.service_requests
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and type in ('transport', 'inspection')
    and (user_id is null or user_id = auth.uid())
  );

create policy "admins read service requests"
  on public.service_requests
  for select
  to authenticated
  using (public.is_admin());

create policy "admins update service requests"
  on public.service_requests
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant insert on public.service_requests to anon, authenticated;
grant select, update on public.service_requests to authenticated;