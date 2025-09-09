-- Initial schema for Asterisk
-- users are handled by Supabase auth; mirror profile rows
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  device_pubkey text not null,
  created_at timestamptz default now()
);

create table if not exists public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mode text check (mode in ('partner','friends','collective')) not null,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists public.space_members (
  space_id uuid references public.spaces(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text check (role in ('owner','admin','member')) default 'member',
  enc_space_key text not null,
  inserted_at timestamptz default now(),
  primary key (space_id, user_id)
);

create table if not exists public.annotations (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  space_id uuid references public.spaces(id) on delete set null,
  url text not null,
  url_hash text not null,
  title text,
  selectors jsonb not null,
  ciphertext bytea not null,
  iv bytea not null,
  version int default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.annotation_links (
  chain_id uuid not null,
  from_annotation uuid references public.annotations(id) on delete cascade,
  to_annotation uuid references public.annotations(id) on delete cascade,
  primary key (from_annotation, to_annotation)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text check (type in ('ping','invite','mention')) not null,
  payload jsonb not null,
  seen boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.invites (
  code text primary key,
  space_id uuid not null references public.spaces(id) on delete cascade,
  created_by uuid not null references public.profiles(id),
  expires_at timestamptz,
  max_uses int default 1,
  used_count int default 0
);

alter table public.profiles enable row level security;
create policy if not exists "own profile" on public.profiles for select using (auth.uid() = id);
create policy if not exists "own profile update" on public.profiles for update using (auth.uid() = id);

alter table public.spaces enable row level security;
create policy if not exists "member read" on public.spaces for select using (
  exists (select 1 from public.space_members sm where sm.space_id = spaces.id and sm.user_id = auth.uid())
);

alter table public.space_members enable row level security;
create policy if not exists "members read" on public.space_members for select using (
  user_id = auth.uid() or exists (
    select 1 from public.space_members sm where sm.space_id = space_members.space_id and sm.user_id = auth.uid()
  )
);

alter table public.annotations enable row level security;
create policy if not exists "read annotations in my spaces" on public.annotations for select using (
  space_id is null and author_id = auth.uid()
  or exists (
    select 1 from public.space_members sm where sm.space_id = annotations.space_id and sm.user_id = auth.uid()
  )
);
create policy if not exists "write own" on public.annotations for insert with check (author_id = auth.uid());
create policy if not exists "update own" on public.annotations for update using (author_id = auth.uid());


