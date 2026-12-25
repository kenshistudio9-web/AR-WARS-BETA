-- Supabase SQL Editor içinde çalıştır.
-- İlk sürüm: profiller, oda kayıtları ve temel RLS.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  wins integer not null default 0,
  losses integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  mode text not null check (mode in ('duel','multiplayer')),
  host_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;

drop policy if exists "Profiles visible to signed in users" on public.profiles;
create policy "Profiles visible to signed in users" on public.profiles
for select to authenticated using (true);

drop policy if exists "Players create own profile" on public.profiles;
create policy "Players create own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Players update own profile" on public.profiles;
create policy "Players update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Signed in users can view waiting rooms" on public.rooms;
create policy "Signed in users can view waiting rooms" on public.rooms
for select to authenticated using (true);

drop policy if exists "Players create rooms as host" on public.rooms;
create policy "Players create rooms as host" on public.rooms
for insert to authenticated with check (auth.uid() = host_id);

drop policy if exists "Hosts update their rooms" on public.rooms;
create policy "Hosts update their rooms" on public.rooms
for update to authenticated using (auth.uid() = host_id) with check (auth.uid() = host_id);

-- Realtime Broadcast için private channel authorization ve sunucu tarafı maç doğrulaması
-- sonraki aşamada ayrıca eklenmelidir. Bu starter, production anti-cheat değildir.
