-- Service requests for transportation and inspections.
-- Run this in the Supabase SQL editor. It is safe to run more than once.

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
