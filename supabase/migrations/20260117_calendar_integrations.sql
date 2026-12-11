create table if not exists public.calendar_integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  provider text not null,
  access_token text,
  refresh_token text,
  token_type text,
  scope text,
  expires_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, provider)
);

create table if not exists public.calendar_oauth_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  provider text not null,
  state text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

alter table public.calendar_integrations enable row level security;
alter table public.calendar_oauth_states enable row level security;

create policy "calendar integrations select own" on public.calendar_integrations
  for select using (auth.uid() = user_id);

create policy "calendar integrations insert own" on public.calendar_integrations
  for insert with check (auth.uid() = user_id);

create policy "calendar integrations update own" on public.calendar_integrations
  for update using (auth.uid() = user_id);

create policy "calendar integrations delete own" on public.calendar_integrations
  for delete using (auth.uid() = user_id);

create policy "calendar oauth states select own" on public.calendar_oauth_states
  for select using (auth.uid() = user_id);

create policy "calendar oauth states insert own" on public.calendar_oauth_states
  for insert with check (auth.uid() = user_id);

create policy "calendar oauth states delete own" on public.calendar_oauth_states
  for delete using (auth.uid() = user_id);
