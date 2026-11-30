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
