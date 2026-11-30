-- FordMustangForSale.com schema.
-- Run this file in the Supabase SQL editor on a NEW project.
-- Do not run it against the Ford Excursion database.
-- Safe to re-run: objects use if not exists / drop policy if exists.

create extension if not exists pgcrypto;

do $$ begin
  create type public.listing_status as enum ('draft','pending_payment','active','paused','sold','expired','rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.seller_type as enum ('private','dealer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inquiry_status as enum ('new','read','replied','closed');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  city text,
  state text,
  seller_type public.seller_type not null default 'private',
  avatar_url text,
  verified boolean not null default false,
  phone_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  status public.listing_status not null default 'draft',
  year smallint not null check (year between 1964 and 2100),
  year_half boolean not null default false,
  generation text not null check (generation in ('1st','mustang-ii','fox','sn95','new-edge','s197','s550','s650')),
  trim text not null check (char_length(trim) between 1 and 80),
  body_style text not null check (body_style in ('Coupe','Fastback','Convertible','Hatchback')),
  engine text not null check (char_length(engine) between 1 and 80),
  transmission text not null check (transmission in ('Manual','Automatic')),
  mileage integer not null check (mileage >= 0),
  exterior_color text not null check (char_length(exterior_color) between 1 and 40),
  interior_color text,
  vin text,
  asking_price numeric(12,2) not null check (asking_price >= 0),
  city text not null,
  state text not null,
  zip text,
  title_status text not null check (char_length(title_status) between 1 and 40),
  description text,
  equipment text,
  modifications text,
  history text,
  is_featured boolean not null default false,
  published_at timestamptz,
  sold_price numeric(12,2) check (sold_price is null or sold_price >= 0),
  sold_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_year_half_chk check (year_half = false or year = 1964)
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
  status public.inquiry_status not null default 'new',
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
  price_cents integer not null check (price_cents >= 0),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_payments (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  stripe_payment_id text unique,
  stripe_invoice_id text,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'usd',
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.stripe_events (
  id text primary key,
  event_type text not null,
  received_at timestamptz not null default now()
);

create table if not exists public.inquiry_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0
);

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

create table if not exists public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null,
  reason text not null check (reason in ('misleading','spam','stolen','prohibited','other')),
  details text,
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists listings_seller_idx on public.listings (seller_id, created_at desc);
create index if not exists listings_active_filters_idx on public.listings (generation, trim, body_style, transmission, year, state) where status = 'active';
create index if not exists listings_active_price_idx on public.listings (asking_price) where status = 'active';
create index if not exists listings_active_mileage_idx on public.listings (mileage) where status = 'active';
create index if not exists listings_featured_idx on public.listings (is_featured, published_at desc) where status = 'active';
create index if not exists listings_sold_idx on public.listings (sold_at desc) where status = 'sold';
create index if not exists photos_listing_idx on public.listing_photos (listing_id, sort_order);
create index if not exists favorites_listing_idx on public.favorites (listing_id);
create index if not exists inquiries_seller_idx on public.inquiries (seller_id, status, created_at desc);
create index if not exists inquiries_listing_idx on public.inquiries (listing_id);
create index if not exists inquiries_buyer_idx on public.inquiries (buyer_id);
create index if not exists subscriptions_seller_idx on public.subscriptions (seller_id);
create index if not exists subscriptions_listing_idx on public.subscriptions (listing_id);
create index if not exists listing_payments_listing_idx on public.listing_payments (listing_id);
create index if not exists listing_payments_seller_idx on public.listing_payments (seller_id);
create index if not exists service_requests_listing_idx on public.service_requests (listing_id);
create index if not exists service_requests_user_idx on public.service_requests (user_id);
create index if not exists service_requests_status_idx on public.service_requests (status, type, created_at desc);
create index if not exists listing_reports_status_idx on public.listing_reports (status, created_at desc);
create index if not exists listing_reports_listing_idx on public.listing_reports (listing_id);
create index if not exists listing_reports_reporter_idx on public.listing_reports (reporter_id);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.email_is_verified()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where id = (select auth.uid())
      and email_confirmed_at is not null
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.email_is_verified() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.email_is_verified() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists listings_updated_at on public.listings;
create trigger listings_updated_at before update on public.listings for each row execute procedure public.set_updated_at();
drop trigger if exists inquiries_updated_at on public.inquiries;
create trigger inquiries_updated_at before update on public.inquiries for each row execute procedure public.set_updated_at();
drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at before update on public.subscriptions for each row execute procedure public.set_updated_at();

-- Sellers cannot grant themselves a verified or phone-verified badge.
create or replace function public.protect_seller_flags()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.verified := false;
      new.phone_verified := false;
    else
      new.verified := old.verified;
      new.phone_verified := old.phone_verified;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_flags on public.profiles;
create trigger profiles_protect_flags
  before insert or update on public.profiles
  for each row execute procedure public.protect_seller_flags();

create or replace function public.consume_inquiry_rate_limit(p_rate_key text, p_limit integer default 5, p_window_seconds integer default 3600)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.inquiry_rate_limits%rowtype;
begin
  insert into public.inquiry_rate_limits (rate_key, window_started_at, request_count)
  values (p_rate_key, now(), 1)
  on conflict (rate_key) do update
    set window_started_at = case
          when extract(epoch from (now() - public.inquiry_rate_limits.window_started_at)) >= p_window_seconds then now()
          else public.inquiry_rate_limits.window_started_at
        end,
        request_count = case
          when extract(epoch from (now() - public.inquiry_rate_limits.window_started_at)) >= p_window_seconds then 1
          else public.inquiry_rate_limits.request_count + 1
        end
  returning * into r;
  return r.request_count <= p_limit;
end;
$$;

revoke all on function public.consume_inquiry_rate_limit(text, integer, integer) from public;
grant execute on function public.consume_inquiry_rate_limit(text, integer, integer) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;
alter table public.subscriptions enable row level security;
alter table public.listing_payments enable row level security;
alter table public.stripe_events enable row level security;
alter table public.inquiry_rate_limits enable row level security;
alter table public.service_requests enable row level security;
alter table public.listing_reports enable row level security;
alter table public.contact_messages enable row level security;

alter table public.profiles force row level security;
alter table public.listings force row level security;
alter table public.listing_photos force row level security;
alter table public.favorites force row level security;
alter table public.inquiries force row level security;
alter table public.subscriptions force row level security;
alter table public.listing_payments force row level security;
alter table public.stripe_events force row level security;
alter table public.inquiry_rate_limits force row level security;
alter table public.service_requests force row level security;
alter table public.listing_reports force row level security;
alter table public.contact_messages force row level security;

drop policy if exists "users view own profile" on public.profiles;
drop policy if exists "users update own profile" on public.profiles;
drop policy if exists "users insert own profile" on public.profiles;
drop policy if exists "admins view all profiles" on public.profiles;
drop policy if exists "admins update profiles" on public.profiles;
create policy "users view own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "users insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "admins view all profiles" on public.profiles for select to authenticated using ((select public.is_admin()));
create policy "admins update profiles" on public.profiles for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "public can view active listings" on public.listings;
drop policy if exists "public can view active or sold listings" on public.listings;
drop policy if exists "seller can view own listings" on public.listings;
drop policy if exists "seller creates draft listings" on public.listings;
drop policy if exists "seller updates own nonactive listings" on public.listings;
drop policy if exists "seller updates active listing fields" on public.listings;
drop policy if exists "admins view all listings" on public.listings;
drop policy if exists "admins manage all listings" on public.listings;
create policy "public can view active or sold listings" on public.listings for select using (status in ('active', 'sold'));
create policy "seller can view own listings" on public.listings for select to authenticated using ((select auth.uid()) = seller_id);
create policy "seller creates draft listings" on public.listings for insert to authenticated with check (
  (select auth.uid()) = seller_id
  and status = 'draft'
  and (select public.email_is_verified())
);
create policy "seller updates own nonactive listings" on public.listings for update to authenticated using ((select auth.uid()) = seller_id and status <> 'active') with check ((select auth.uid()) = seller_id and status <> 'active');
create policy "seller updates active listing fields" on public.listings for update to authenticated using ((select auth.uid()) = seller_id and status = 'active') with check ((select auth.uid()) = seller_id and status = 'active');
create policy "admins view all listings" on public.listings for select to authenticated using ((select public.is_admin()));
create policy "admins manage all listings" on public.listings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "public can view photos for active listings" on public.listing_photos;
drop policy if exists "public can view photos for active or sold listings" on public.listing_photos;
drop policy if exists "seller manages own photos" on public.listing_photos;
create policy "public can view photos for active or sold listings" on public.listing_photos for select using (
  exists (select 1 from public.listings l where l.id = listing_id and l.status in ('active', 'sold'))
);
create policy "seller manages own photos" on public.listing_photos for all to authenticated using (
  exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
) with check (
  exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
);

drop policy if exists "users manage own favorites" on public.favorites;
create policy "users manage own favorites" on public.favorites for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "buyers create inquiries" on public.inquiries;
drop policy if exists "sellers view inquiries" on public.inquiries;
drop policy if exists "sellers update inquiries" on public.inquiries;
create policy "buyers create inquiries" on public.inquiries for insert with check (
  (buyer_id = (select auth.uid()) or buyer_id is null)
  and exists (select 1 from public.listings l where l.id = listing_id and l.status = 'active' and l.seller_id = seller_id)
);
create policy "sellers view inquiries" on public.inquiries for select to authenticated using (seller_id = (select auth.uid()));
create policy "sellers update inquiries" on public.inquiries for update to authenticated using (seller_id = (select auth.uid())) with check (seller_id = (select auth.uid()));

drop policy if exists "users view own subscriptions" on public.subscriptions;
drop policy if exists "admins view all subscriptions" on public.subscriptions;
create policy "users view own subscriptions" on public.subscriptions for select to authenticated using (seller_id = (select auth.uid()));
create policy "admins view all subscriptions" on public.subscriptions for select to authenticated using ((select public.is_admin()));

drop policy if exists "users view own payments" on public.listing_payments;
drop policy if exists "admins view all payments" on public.listing_payments;
create policy "users view own payments" on public.listing_payments for select to authenticated using (seller_id = (select auth.uid()));
create policy "admins view all payments" on public.listing_payments for select to authenticated using ((select public.is_admin()));

drop policy if exists "anyone can submit service requests" on public.service_requests;
drop policy if exists "admins read service requests" on public.service_requests;
drop policy if exists "admins update service requests" on public.service_requests;
create policy "anyone can submit service requests" on public.service_requests for insert to anon, authenticated with check (
  status = 'new'
  and type in ('transport', 'inspection')
  and (user_id is null or user_id = (select auth.uid()))
);
create policy "admins read service requests" on public.service_requests for select to authenticated using ((select public.is_admin()));
create policy "admins update service requests" on public.service_requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "anyone can report an active listing" on public.listing_reports;
drop policy if exists "admins read reports" on public.listing_reports;
drop policy if exists "admins update reports" on public.listing_reports;
create policy "anyone can report an active listing" on public.listing_reports for insert to anon, authenticated with check (
  status = 'open'
  and reason in ('misleading','spam','stolen','prohibited','other')
  and (reporter_id is null or reporter_id = (select auth.uid()))
  and exists (select 1 from public.listings l where l.id = listing_id and l.status = 'active')
);
create policy "admins read reports" on public.listing_reports for select to authenticated using ((select public.is_admin()));
create policy "admins update reports" on public.listing_reports for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "anyone can send a contact message" on public.contact_messages;
drop policy if exists "admins read contact messages" on public.contact_messages;
create policy "anyone can send a contact message" on public.contact_messages for insert to anon, authenticated with check (
  char_length(name) between 1 and 100
  and char_length(email) between 3 and 200
  and char_length(message) between 1 and 3000
);
create policy "admins read contact messages" on public.contact_messages for select to authenticated using ((select public.is_admin()));

-- Public-safe seller columns. Owner rights so anonymous buyers can read badges
-- without a policy that would also expose phone numbers on public.profiles.
drop view if exists public.public_seller_profiles;
create view public.public_seller_profiles
with (security_invoker = false) as
select id, display_name, city, state, seller_type, avatar_url, created_at, verified, phone_verified
from public.profiles;

grant select on public.public_seller_profiles to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "public read listing photos" on storage.objects;
drop policy if exists "seller upload listing photos" on storage.objects;
drop policy if exists "seller delete listing photos" on storage.objects;
create policy "public read listing photos" on storage.objects for select using (bucket_id = 'listing-photos');
create policy "seller upload listing photos" on storage.objects for insert to authenticated with check (
  bucket_id = 'listing-photos'
  and (select auth.uid())::text = (storage.foldername(name))[1]
);
create policy "seller delete listing photos" on storage.objects for delete to authenticated using (
  bucket_id = 'listing-photos'
  and (select auth.uid())::text = (storage.foldername(name))[1]
);

-- Harden SECURITY DEFINER grants and public_seller_profiles on the
-- FordMustangForSale.com project only. Do not run against the Excursion database.

-- 1. Trigger function: signup should still work, but clients must not RPC it.
revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin;

-- 2. RLS helpers: policies run as the caller, so authenticated keeps EXECUTE.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.email_is_verified() from public, anon;
grant execute on function public.email_is_verified() to authenticated;

-- 3. Rate limiter stays callable by anon and authenticated (used on public inquiry
-- forms) but is not granted to PUBLIC. Clamp arguments so RPC callers cannot
-- loosen the limit.
create or replace function public.consume_inquiry_rate_limit(p_rate_key text, p_limit integer default 5, p_window_seconds integer default 3600)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.inquiry_rate_limits%rowtype;
  v_limit integer;
  v_window integer;
begin
  if p_rate_key is null or char_length(p_rate_key) < 1 or char_length(p_rate_key) > 200 then
    return false;
  end if;
  -- Never allow a looser limit or shorter window than the defaults.
  v_limit := least(greatest(coalesce(p_limit, 5), 1), 5);
  v_window := greatest(coalesce(p_window_seconds, 3600), 3600);

  insert into public.inquiry_rate_limits (rate_key, window_started_at, request_count)
  values (p_rate_key, now(), 1)
  on conflict (rate_key) do update
    set window_started_at = case
          when extract(epoch from (now() - public.inquiry_rate_limits.window_started_at)) >= v_window then now()
          else public.inquiry_rate_limits.window_started_at
        end,
        request_count = case
          when extract(epoch from (now() - public.inquiry_rate_limits.window_started_at)) >= v_window then 1
          else public.inquiry_rate_limits.request_count + 1
        end
  returning * into r;
  return r.request_count <= v_limit;
end;
$$;

revoke all on function public.consume_inquiry_rate_limit(text, integer, integer) from public;
grant execute on function public.consume_inquiry_rate_limit(text, integer, integer) to anon, authenticated;

-- 4. Reaffirm a blank search_path on every SECURITY DEFINER function.
alter function public.handle_new_user() set search_path = '';
alter function public.is_admin() set search_path = '';
alter function public.email_is_verified() set search_path = '';
alter function public.consume_inquiry_rate_limit(text, integer, integer) set search_path = '';

-- 5. public_seller_profiles: keep the same public columns, but stop using a
-- SECURITY DEFINER view. A security_invoker view over a narrow SECURITY DEFINER
-- function in a non-exposed schema returns only safe columns (no phone, no
-- email, no updated_at). A SELECT policy on public.profiles would also expose
-- phone through the Data API, so that approach is not used.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to anon, authenticated, service_role;

create or replace function private.public_seller_profile_rows()
returns table (
  id uuid,
  display_name text,
  city text,
  state text,
  seller_type public.seller_type,
  avatar_url text,
  created_at timestamptz,
  verified boolean,
  phone_verified boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.display_name,
    p.city,
    p.state,
    p.seller_type,
    p.avatar_url,
    p.created_at,
    p.verified,
    p.phone_verified
  from public.profiles as p;
$$;

revoke all on function private.public_seller_profile_rows() from public;
grant execute on function private.public_seller_profile_rows() to anon, authenticated, service_role;

drop view if exists public.public_seller_profiles;
create view public.public_seller_profiles
with (security_invoker = true) as
select
  id,
  display_name,
  city,
  state,
  seller_type,
  avatar_url,
  created_at,
  verified,
  phone_verified
from private.public_seller_profile_rows();

grant select on public.public_seller_profiles to anon, authenticated;
