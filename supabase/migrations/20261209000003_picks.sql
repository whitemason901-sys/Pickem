-- Slice 3: picks, Mortal Lock, tiebreaker guesses, server-side kickoff lock.
--
-- Rule change (agreed): players pick a side on EVERY market posted for the week,
-- so there is no "picks per week" number any more. One pick per market, one lock per week.

-- ---------------------------------------------------------------------------
-- Remove picks-per-week
-- ---------------------------------------------------------------------------
drop function public.create_league(text, int);
alter table public.leagues drop column picks_per_week;
alter table public.weeks drop column picks_required;

create or replace function public.create_league(p_name text)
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
  insert into public.leagues (name, created_by)
  values (trim(p_name), auth.uid())
  returning id into v_id;
  insert into public.league_members (league_id, user_id, role)
  values (v_id, auth.uid(), 'commissioner');
  return v_id;
end;
$$;
revoke execute on function public.create_league(text) from anon, public;
grant execute on function public.create_league(text) to authenticated;
revoke update on public.leagues from authenticated;
grant update (name) on public.leagues to authenticated;

create or replace function public.weeks_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_old_kick timestamptz;
  v_new_kick timestamptz;
begin
  if tg_op = 'UPDATE' then
    if new.league_id <> old.league_id or new.season <> old.season or new.week_number <> old.week_number then
      if old.status <> 'draft' then
        raise exception 'Season/week number can only change while the week is a draft' using errcode = 'P0001';
      end if;
    end if;
    if old.status <> 'draft' and new.status = 'draft' then
      raise exception 'A published week cannot go back to draft' using errcode = 'P0001';
    end if;
  end if;

  if new.tiebreaker_game_id is not null
     and (tg_op = 'INSERT' or new.tiebreaker_game_id is distinct from old.tiebreaker_game_id) then
    select kickoff_at into v_new_kick from public.games
    where id = new.tiebreaker_game_id and week_id = new.id;
    if v_new_kick is null then
      raise exception 'Tiebreaker game must be a game in this week' using errcode = 'P0001';
    end if;
    if v_new_kick <= now() then
      raise exception 'Tiebreaker game has already kicked off' using errcode = 'P0001';
    end if;
    if tg_op = 'UPDATE' and old.tiebreaker_game_id is not null then
      select kickoff_at into v_old_kick from public.games where id = old.tiebreaker_game_id;
      if v_old_kick <= now() then
        raise exception 'Current tiebreaker game has already kicked off; it can''t be changed' using errcode = 'P0001';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.publish_week(p_week uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  w public.weeks;
begin
  select * into w from public.weeks where id = p_week for update;
  if w.id is null or not public.is_commissioner(w.league_id) then
    raise exception 'Commissioner only' using errcode = '42501';
  end if;
  if w.status <> 'draft' then
    raise exception 'Week is already published' using errcode = 'P0001';
  end if;
  if w.tiebreaker_game_id is null then
    raise exception 'Set a tiebreaker game before publishing' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.lines where week_id = p_week and status = 'open') then
    raise exception 'Post at least one line before publishing' using errcode = 'P0001';
  end if;
  update public.weeks set status = 'published', published_at = now() where id = p_week;
end;
$$;

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.game_started(p_game uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select kickoff_at <= now() from public.games where id = p_game), true);
$$;

-- ---------------------------------------------------------------------------
-- picks
-- ---------------------------------------------------------------------------
create table public.picks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  week_id    uuid not null references public.weeks (id) on delete cascade,
  line_id    uuid not null references public.lines (id) on delete cascade,
  game_id    uuid not null references public.games (id) on delete cascade,
  market_key text not null,
  is_lock    boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, line_id),
  unique (user_id, week_id, game_id, market_key)  -- one side per market
);
create unique index picks_one_lock_per_week on public.picks (user_id, week_id) where is_lock;
create index picks_week_idx on public.picks (week_id);

-- THE kickoff rule. Runs for every write, including the service role and admins:
-- nothing about a pick can change once its game has kicked off.
create or replace function public.picks_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  l public.lines;
  v_week_status public.week_status;
  v_league uuid;
begin
  -- The pick being changed or removed must not have started.
  if tg_op in ('UPDATE', 'DELETE') then
    if public.game_started(old.game_id) then
      raise exception 'That game has kicked off; its pick is locked' using errcode = 'P0001';
    end if;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;

  if auth.uid() is not null then
    new.user_id := auth.uid();  -- you can only pick for yourself
  end if;
  if tg_op = 'UPDATE' and new.user_id <> old.user_id then
    raise exception 'A pick cannot change owner' using errcode = 'P0001';
  end if;

  select * into l from public.lines where id = new.line_id;
  if l.id is null then
    raise exception 'Line not found' using errcode = 'P0002';
  end if;
  -- Derived from the line, never trusted from the client.
  new.week_id := l.week_id;
  new.game_id := l.game_id;
  new.market_key := l.market_key;
  new.updated_at := now();

  if tg_op = 'INSERT' or new.line_id <> old.line_id then
    if l.status <> 'open' then
      raise exception 'That line is no longer open' using errcode = 'P0001';
    end if;
  end if;
  if public.game_started(new.game_id) then
    raise exception 'That game has kicked off; picks are locked' using errcode = 'P0001';
  end if;

  select status, league_id into v_week_status, v_league from public.weeks where id = new.week_id;
  if v_week_status <> 'published' then
    raise exception 'This week is not open for picks' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.league_members where league_id = v_league and user_id = new.user_id) then
    raise exception 'Not a member of this league' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger picks_guard before insert or update or delete on public.picks
  for each row execute function public.picks_guard();

-- ---------------------------------------------------------------------------
-- tiebreaker guesses
-- ---------------------------------------------------------------------------
create table public.tiebreaker_guesses (
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  week_id       uuid not null references public.weeks (id) on delete cascade,
  game_id       uuid not null references public.games (id) on delete cascade,
  guessed_total int  not null check (guessed_total between 0 and 200),
  updated_at    timestamptz not null default now(),
  primary key (user_id, week_id)
);

create or replace function public.tiebreaker_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  w public.weeks;
begin
  if tg_op in ('UPDATE', 'DELETE') and public.game_started(old.game_id) then
    raise exception 'The tiebreaker game has kicked off; your guess is locked' using errcode = 'P0001';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  if auth.uid() is not null then
    new.user_id := auth.uid();
  end if;
  select * into w from public.weeks where id = new.week_id;
  if w.status is distinct from 'published' then
    raise exception 'This week is not open for picks' using errcode = 'P0001';
  end if;
  if w.tiebreaker_game_id is null then
    raise exception 'No tiebreaker game set for this week' using errcode = 'P0001';
  end if;
  new.game_id := w.tiebreaker_game_id;  -- always the week's current tiebreaker game
  new.updated_at := now();
  if public.game_started(new.game_id) then
    raise exception 'The tiebreaker game has kicked off; guesses are locked' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.league_members where league_id = w.league_id and user_id = new.user_id) then
    raise exception 'Not a member of this league' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger tiebreaker_guard before insert or update or delete on public.tiebreaker_guesses
  for each row execute function public.tiebreaker_guard();

-- ---------------------------------------------------------------------------
-- save_picks: the player's whole card for the week, in one transaction.
-- SECURITY INVOKER so RLS and the triggers above apply to every row it touches.
-- Picks on started games must be passed back unchanged (or the trigger refuses).
-- ---------------------------------------------------------------------------
create or replace function public.save_picks(
  p_week uuid, p_line_ids uuid[], p_lock uuid default null, p_tiebreaker int default null
) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  p_line_ids := coalesce(p_line_ids, '{}');
  if p_lock is not null and not (p_lock = any (p_line_ids)) then
    raise exception 'Your Mortal Lock must be one of your picks' using errcode = '22023';
  end if;
  if exists (select 1 from public.lines where id = any (p_line_ids) and week_id <> p_week) then
    raise exception 'Those lines are not all from this week' using errcode = '22023';
  end if;

  -- 1. Drop picks that are no longer on the card.
  delete from public.picks
   where user_id = v_me and week_id = p_week and not (line_id = any (p_line_ids));
  -- 2. Take the lock off anything that isn't the new lock.
  update public.picks set is_lock = false
   where user_id = v_me and week_id = p_week and is_lock and line_id is distinct from p_lock;
  -- 3. Add new picks.
  insert into public.picks (line_id, is_lock)
  select l, l = p_lock
    from unnest(p_line_ids) as l
   where not exists (select 1 from public.picks p where p.user_id = v_me and p.line_id = l);
  -- 4. Put the lock on an existing pick if needed.
  update public.picks set is_lock = true
   where user_id = v_me and week_id = p_week and line_id = p_lock and not is_lock;

  -- Only write the guess if it actually changed (re-saving after the tiebreaker
  -- game starts must not trip the kickoff check).
  if p_tiebreaker is not null and p_tiebreaker is distinct from (
    select g.guessed_total from public.tiebreaker_guesses g
      join public.weeks w on w.id = g.week_id and w.tiebreaker_game_id = g.game_id
     where g.user_id = v_me and g.week_id = p_week
  ) then
    insert into public.tiebreaker_guesses (week_id, game_id, guessed_total)
    values (p_week, (select tiebreaker_game_id from public.weeks where id = p_week), p_tiebreaker)
    on conflict (user_id, week_id) do update
      set guessed_total = excluded.guessed_total
      where public.tiebreaker_guesses.guessed_total is distinct from excluded.guessed_total;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS: your own rows always; everyone else's only after that game kicks off.
-- ---------------------------------------------------------------------------
alter table public.picks              enable row level security;
alter table public.tiebreaker_guesses enable row level security;

create policy picks_select on public.picks for select to authenticated
  using (
    user_id = auth.uid()
    or (public.is_member(public.week_league(week_id)) and public.game_started(game_id))
  );
create policy picks_insert on public.picks for insert to authenticated
  with check (user_id = auth.uid());
create policy picks_update on public.picks for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy picks_delete on public.picks for delete to authenticated
  using (user_id = auth.uid());

create policy tb_select on public.tiebreaker_guesses for select to authenticated
  using (
    user_id = auth.uid()
    or (public.is_member(public.week_league(week_id)) and public.game_started(game_id))
  );
create policy tb_insert on public.tiebreaker_guesses for insert to authenticated
  with check (user_id = auth.uid());
create policy tb_update on public.tiebreaker_guesses for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy tb_delete on public.tiebreaker_guesses for delete to authenticated
  using (user_id = auth.uid());

revoke insert, update on public.picks, public.tiebreaker_guesses from authenticated;
grant insert (line_id, is_lock), update (line_id, is_lock) on public.picks to authenticated;
grant insert (week_id, game_id, guessed_total), update (guessed_total) on public.tiebreaker_guesses to authenticated;
revoke all on public.picks, public.tiebreaker_guesses from anon;

revoke execute on all functions in schema public from anon, public;
grant execute on function public.game_started(uuid), public.save_picks(uuid, uuid[], uuid, int) to authenticated;
