-- Slice 1: profiles, leagues, membership.
-- All timestamps are timestamptz (stored UTC). No money is modeled anywhere.

create type public.member_role as enum ('commissioner', 'player');

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  created_at   timestamptz not null default now()
);

-- Auto-create a profile when a user signs up (name defaults to email local-part).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(split_part(new.email, '@', 1), 'player'), 40))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- leagues + members
-- ---------------------------------------------------------------------------
create or replace function public.new_invite_code()
returns text
language sql
volatile
as $$ select substr(replace(gen_random_uuid()::text, '-', ''), 1, 12) $$;

create table public.leagues (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(name) between 1 and 60),
  picks_per_week int  not null default 5 check (picks_per_week between 1 and 10),
  invite_code    text not null unique default public.new_invite_code(),
  created_by     uuid not null references public.profiles (id),
  created_at     timestamptz not null default now()
);

create table public.league_members (
  league_id uuid not null references public.leagues (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  role      public.member_role not null default 'player',
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);
create index league_members_user_idx on public.league_members (user_id);

-- ---------------------------------------------------------------------------
-- Helpers. SECURITY DEFINER so RLS policies can call them without recursing.
-- ---------------------------------------------------------------------------
create or replace function public.is_member(p_league uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.league_members
    where league_id = p_league and user_id = auth.uid()
  );
$$;

create or replace function public.is_commissioner(p_league uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.league_members
    where league_id = p_league and user_id = auth.uid() and role = 'commissioner'
  );
$$;

create or replace function public.shares_league(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.league_members a
    join public.league_members b on a.league_id = b.league_id
    where a.user_id = auth.uid() and b.user_id = p_user
  );
$$;

-- A league must always keep at least one commissioner.
create or replace function public.keep_one_commissioner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_league uuid := old.league_id;
begin
  if old.role = 'commissioner'
     and (tg_op = 'DELETE' or new.role <> 'commissioner')
     -- cascades from deleting the whole league are fine
     and exists (select 1 from public.leagues where id = v_league)
     and not exists (
       select 1 from public.league_members
       where league_id = v_league and role = 'commissioner' and user_id <> old.user_id
     )
  then
    raise exception 'A league needs at least one commissioner' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger league_members_keep_commissioner
  before update or delete on public.league_members
  for each row execute function public.keep_one_commissioner();

-- ---------------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------------
-- Creates a league and makes the caller its commissioner, atomically.
create or replace function public.create_league(p_name text, p_picks_per_week int default 5)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  insert into public.leagues (name, picks_per_week, created_by)
  values (trim(p_name), p_picks_per_week, auth.uid())
  returning id into v_id;
  insert into public.league_members (league_id, user_id, role)
  values (v_id, auth.uid(), 'commissioner');
  return v_id;
end;
$$;

-- Joins by invite code. Definer rights because a non-member cannot read the league.
create or replace function public.join_league(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  select id into v_id from public.leagues where invite_code = trim(p_code);
  if v_id is null then
    raise exception 'Invite link is invalid or was reset' using errcode = 'P0002';
  end if;
  insert into public.league_members (league_id, user_id, role)
  values (v_id, auth.uid(), 'player')
  on conflict do nothing;
  return v_id;
end;
$$;

-- Lets someone with a valid code see the league name before joining.
create or replace function public.preview_invite(p_code text)
returns table (league_id uuid, name text, member_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.name, (select count(*) from public.league_members m where m.league_id = l.id)
  from public.leagues l
  where l.invite_code = trim(p_code) and auth.uid() is not null;
$$;

create or replace function public.rotate_invite_code(p_league uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
begin
  if not public.is_commissioner(p_league) then
    raise exception 'Commissioner only' using errcode = '42501';
  end if;
  update public.leagues set invite_code = public.new_invite_code()
  where id = p_league returning invite_code into v_code;
  return v_code;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.leagues        enable row level security;
alter table public.league_members enable row level security;

create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_league(id));
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy leagues_select on public.leagues for select to authenticated
  using (public.is_member(id));
create policy leagues_update on public.leagues for update to authenticated
  using (public.is_commissioner(id)) with check (public.is_commissioner(id));
-- No insert policy: leagues are created via create_league().

create policy members_select on public.league_members for select to authenticated
  using (public.is_member(league_id));
create policy members_update on public.league_members for update to authenticated
  using (public.is_commissioner(league_id)) with check (public.is_commissioner(league_id));
create policy members_delete on public.league_members for delete to authenticated
  using (public.is_commissioner(league_id) or user_id = auth.uid());
-- No insert policy: joining goes through join_league().

-- Column-level: only these league fields are editable by commissioners directly.
revoke update on public.leagues from authenticated;
grant update (name, picks_per_week) on public.leagues to authenticated;
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;
revoke update on public.league_members from authenticated;
grant update (role) on public.league_members to authenticated;

-- Anonymous users get nothing.
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon, public;
grant execute on function
  public.create_league(text, int), public.join_league(text), public.preview_invite(text),
  public.rotate_invite_code(uuid), public.is_member(uuid), public.is_commissioner(uuid),
  public.shares_league(uuid)
to authenticated;
