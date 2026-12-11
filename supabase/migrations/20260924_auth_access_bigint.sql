begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.restaurant_members (
  restaurant_id bigint not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff', 'admin')),
  status text not null default 'active' check (status in ('active', 'invited', 'suspended')),
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);

create index if not exists restaurant_members_user_id_idx
  on public.restaurant_members(user_id);

create index if not exists restaurant_members_active_user_idx
  on public.restaurant_members(user_id, restaurant_id)
  where status = 'active';

create table if not exists public.restaurant_entitlements (
  restaurant_id bigint primary key references public.restaurants(id) on delete cascade,
  plan text not null default 'beta' check (plan in ('beta', 'trial', 'paid')),
  status text not null default 'active' check (status in ('active', 'disabled', 'past_due')),
  billing_method text not null default 'free_beta'
    check (billing_method in ('free_beta', 'manual_invoice', 'stripe')),
  access_until timestamptz,
  minute_cap_monthly integer check (minute_cap_monthly is null or minute_cap_monthly >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.restaurant_invites (
  id uuid primary key default gen_random_uuid(),
  restaurant_id bigint not null references public.restaurants(id) on delete cascade,
  email text,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  used_by uuid references auth.users(id) on delete set null
);

create index if not exists restaurant_invites_restaurant_id_idx
  on public.restaurant_invites(restaurant_id);

create index if not exists restaurant_invites_email_idx
  on public.restaurant_invites(lower(email));

create index if not exists restaurant_invites_unused_idx
  on public.restaurant_invites(expires_at)
  where used_at is null;

-- Stores dashboard settings and the optional per-restaurant passcode hash.
create table if not exists public.restaurant_settings (
  restaurant_id bigint primary key references public.restaurants(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.handle_new_auth_user();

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

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists restaurant_entitlements_set_updated_at on public.restaurant_entitlements;
create trigger restaurant_entitlements_set_updated_at
before update on public.restaurant_entitlements
for each row execute function public.set_updated_at();

drop trigger if exists restaurant_settings_set_updated_at on public.restaurant_settings;
create trigger restaurant_settings_set_updated_at
before update on public.restaurant_settings
for each row execute function public.set_updated_at();

insert into public.profiles (id, email, full_name)
select
  id,
  email,
  coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name')
from auth.users
on conflict (id) do nothing;

insert into public.restaurant_members (restaurant_id, user_id, role, status)
select id, owner_id, 'owner', 'active'
from public.restaurants
where owner_id is not null
on conflict (restaurant_id, user_id)
do update set role = 'owner', status = 'active';

insert into public.restaurant_entitlements (restaurant_id, plan, status, billing_method)
select id, 'beta', 'active', 'free_beta'
from public.restaurants
on conflict (restaurant_id) do nothing;

alter table public.profiles enable row level security;
alter table public.restaurant_members enable row level security;
alter table public.restaurant_entitlements enable row level security;
alter table public.restaurant_invites enable row level security;
alter table public.restaurant_settings enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = auth.uid());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Users can read own memberships" on public.restaurant_members;
create policy "Users can read own memberships"
on public.restaurant_members for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Members can read restaurant entitlements" on public.restaurant_entitlements;
create policy "Members can read restaurant entitlements"
on public.restaurant_entitlements for select to authenticated
using (
  exists (
    select 1
    from public.restaurant_members rm
    where rm.restaurant_id = restaurant_entitlements.restaurant_id
      and rm.user_id = auth.uid()
      and rm.status = 'active'
  )
  or exists (
    select 1
    from public.restaurants r
    where r.id = restaurant_entitlements.restaurant_id
      and r.owner_id = auth.uid()
  )
);

grant select, update on public.profiles to authenticated;
grant select on public.restaurant_members to authenticated;
grant select on public.restaurant_entitlements to authenticated;
revoke all on public.restaurant_invites from anon, authenticated;
revoke all on public.restaurant_settings from anon, authenticated;

commit;
