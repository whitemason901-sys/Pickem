-- Slice 2: weeks, games, lines (immutable snapshots), audit log.

create type public.week_status  as enum ('draft', 'published', 'final');
create type public.game_status  as enum ('scheduled', 'in_progress', 'final', 'postponed', 'canceled');
create type public.line_type    as enum ('spread', 'total', 'player_prop');
create type public.line_side    as enum ('home', 'away', 'over', 'under');
create type public.line_status  as enum ('open', 'graded', 'void', 'needs_review');
create type public.line_result  as enum ('win', 'loss', 'push');
create type public.data_source  as enum ('api', 'manual');
create type public.grade_source as enum ('api', 'manual', 'override');

-- ---------------------------------------------------------------------------
-- tables
-- ---------------------------------------------------------------------------
create table public.weeks (
  id                 uuid primary key default gen_random_uuid(),
  league_id          uuid not null references public.leagues (id) on delete cascade,
  season             int  not null check (season between 2020 and 2100),
  week_number        int  not null check (week_number between 1 and 25),
  status             public.week_status not null default 'draft',
  picks_required     int  check (picks_required between 1 and 10), -- snapshotted at publish
  tiebreaker_game_id uuid, -- FK added below (games defined after)
  published_at       timestamptz,
  created_at         timestamptz not null default now(),
  unique (league_id, season, week_number)
);

create table public.games (
  id          uuid primary key default gen_random_uuid(),
  week_id     uuid not null references public.weeks (id) on delete cascade,
  home_team   text not null check (char_length(home_team) between 2 and 40),
  away_team   text not null check (char_length(away_team) between 2 and 40),
  kickoff_at  timestamptz not null,
  home_score  int check (home_score >= 0),
  away_score  int check (away_score >= 0),
  status      public.game_status not null default 'scheduled',
  external_id text,
  source      public.data_source not null default 'manual',
  created_at  timestamptz not null default now(),
  unique (week_id, external_id),
  check (home_team <> away_team)
);
create index games_week_idx on public.games (week_id, kickoff_at);

alter table public.weeks
  add constraint weeks_tiebreaker_fk foreign key (tiebreaker_game_id)
  references public.games (id) on delete set null;

create table public.lines (
  id               uuid primary key default gen_random_uuid(),
  week_id          uuid not null references public.weeks (id) on delete cascade,
  game_id          uuid not null references public.games (id) on delete cascade,
  type             public.line_type not null,
  side             public.line_side not null,
  number           numeric(6,1) not null,
  player_name      text,
  stat_key         text,
  stat_label       text,
  market_key       text not null, -- set by trigger; groups the two sides of a market
  status           public.line_status not null default 'open',
  result           public.line_result,
  actual_value     numeric(7,1),
  source           public.data_source not null default 'manual',
  grade_source     public.grade_source,
  graded_at        timestamptz,
  graded_by        uuid references public.profiles (id),
  replaces_line_id uuid references public.lines (id),
  void_reason      text,
  voided_at        timestamptz,
  external_key     text,
  created_at       timestamptz not null default now(),
  unique (game_id, external_key),
  check (
    (type = 'spread' and side in ('home', 'away') and player_name is null and stat_key is null)
    or (type = 'total' and side in ('over', 'under') and player_name is null and stat_key is null)
    or (type = 'player_prop' and side in ('over', 'under') and player_name is not null and stat_key is not null and number > 0)
  ),
  check ((status = 'graded') = (result is not null))
);
create index lines_game_idx on public.lines (game_id);
create index lines_week_idx on public.lines (week_id);
-- One open line per side per market: a changed number must void the old one first.
create unique index lines_one_open_per_side
  on public.lines (game_id, market_key, side) where status = 'open';

create table public.audit_log (
  id         bigint generated always as identity primary key,
  league_id  uuid not null references public.leagues (id) on delete cascade,
  actor_id   uuid,
  action     text not null,
  entity     text not null,
  entity_id  uuid,
  before     jsonb,
  after      jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_league_idx on public.audit_log (league_id, created_at desc);

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------
create or replace function public.week_league(p_week uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select league_id from public.weeks where id = p_week;
$$;

-- Members see published/final weeks; commissioners also see drafts.
create or replace function public.can_view_week(p_week uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.weeks w
    where w.id = p_week
      and public.is_member(w.league_id)
      and (w.status <> 'draft' or public.is_commissioner(w.league_id))
  );
$$;

create or replace function public.can_admin_week(p_week uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_commissioner(public.week_league(p_week));
$$;

create or replace function public.audit(
  p_league uuid, p_action text, p_entity text, p_id uuid, p_before jsonb, p_after jsonb
) returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (league_id, actor_id, action, entity, entity_id, before, after)
  values (p_league, auth.uid(), p_action, p_entity, p_id, p_before, p_after);
$$;

-- ---------------------------------------------------------------------------
-- weeks: integrity + audit
-- ---------------------------------------------------------------------------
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
    if old.status = 'published' and new.picks_required is distinct from old.picks_required then
      raise exception 'Picks required is fixed once a week is published' using errcode = 'P0001';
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

create trigger weeks_guard before insert or update on public.weeks
  for each row execute function public.weeks_guard();

create or replace function public.weeks_audit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    perform public.audit(new.league_id, 'week_status', 'week', new.id,
      jsonb_build_object('status', old.status), jsonb_build_object('status', new.status));
  end if;
  if new.tiebreaker_game_id is distinct from old.tiebreaker_game_id then
    perform public.audit(new.league_id, 'tiebreaker_game', 'week', new.id,
      jsonb_build_object('game_id', old.tiebreaker_game_id), jsonb_build_object('game_id', new.tiebreaker_game_id));
  end if;
  return new;
end;
$$;
create trigger weeks_audit after update on public.weeks
  for each row execute function public.weeks_audit();

-- ---------------------------------------------------------------------------
-- games: integrity + audit
-- ---------------------------------------------------------------------------
create or replace function public.games_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_status public.week_status;
begin
  select status into v_status from public.weeks where id = coalesce(new.week_id, old.week_id);
  if tg_op = 'DELETE' then
    if v_status <> 'draft' then
      raise exception 'Games can only be deleted while the week is a draft' using errcode = 'P0001';
    end if;
    return old;
  end if;
  if tg_op = 'UPDATE' then
    if new.week_id <> old.week_id then
      raise exception 'A game cannot move to another week' using errcode = 'P0001';
    end if;
    if v_status <> 'draft' and (new.home_team <> old.home_team or new.away_team <> old.away_team) then
      raise exception 'Teams can only change while the week is a draft' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;
create trigger games_guard before insert or update or delete on public.games
  for each row execute function public.games_guard();

create or replace function public.games_audit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kickoff_at is distinct from old.kickoff_at then
    perform public.audit(public.week_league(new.week_id), 'kickoff_changed', 'game', new.id,
      jsonb_build_object('kickoff_at', old.kickoff_at), jsonb_build_object('kickoff_at', new.kickoff_at));
  end if;
  if (new.home_score, new.away_score, new.status) is distinct from (old.home_score, old.away_score, old.status) then
    perform public.audit(public.week_league(new.week_id), 'score_changed', 'game', new.id,
      jsonb_build_object('home', old.home_score, 'away', old.away_score, 'status', old.status),
      jsonb_build_object('home', new.home_score, 'away', new.away_score, 'status', new.status));
  end if;
  return new;
end;
$$;
create trigger games_audit after update on public.games
  for each row execute function public.games_audit();

-- ---------------------------------------------------------------------------
-- lines: immutable betting terms, derived fields, audit
-- ---------------------------------------------------------------------------
create or replace function public.lines_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_week   uuid;
  v_status public.week_status;
begin
  if tg_op = 'INSERT' then
    select week_id into v_week from public.games where id = new.game_id and kickoff_at > now();
    if v_week is null then
      raise exception 'Game not found or already kicked off' using errcode = 'P0001';
    end if;
    new.week_id := v_week; -- never trust the client
    new.market_key := case new.type
      when 'spread' then 'spread'
      when 'total' then 'total'
      else 'prop:' || lower(new.stat_key) || ':' || lower(regexp_replace(trim(new.player_name), '\s+', ' ', 'g'))
    end;
    new.status := 'open';
    new.result := null; new.actual_value := null; new.grade_source := null;
    new.graded_at := null; new.graded_by := null; new.voided_at := null; new.void_reason := null;
    return new;
  end if;

  if tg_op = 'DELETE' then
    select status into v_status from public.weeks where id = old.week_id;
    if v_status <> 'draft' then
      raise exception 'Posted lines cannot be deleted; void them instead' using errcode = 'P0001';
    end if;
    return old;
  end if;

  -- UPDATE: the betting terms are a snapshot and never change.
  if (new.week_id, new.game_id, new.type, new.side, new.number, new.player_name, new.stat_key,
      new.stat_label, new.market_key, new.source, new.replaces_line_id, new.external_key, new.created_at)
     is distinct from
     (old.week_id, old.game_id, old.type, old.side, old.number, old.player_name, old.stat_key,
      old.stat_label, old.market_key, old.source, old.replaces_line_id, old.external_key, old.created_at)
  then
    raise exception 'Lines are immutable: void this line and post a new one' using errcode = 'P0001';
  end if;
  if old.status = 'void' and new.status <> 'void' then
    raise exception 'A voided line stays void; post a new line instead' using errcode = 'P0001';
  end if;
  if new.status = 'void' and old.status <> 'void' then
    new.voided_at := now();
    new.result := null;
  end if;
  return new;
end;
$$;
create trigger lines_guard before insert or update or delete on public.lines
  for each row execute function public.lines_guard();

create or replace function public.lines_audit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (new.status, new.result, new.actual_value) is distinct from (old.status, old.result, old.actual_value) then
    perform public.audit(public.week_league(new.week_id),
      case when new.status = 'void' then 'line_voided' else 'line_graded' end, 'line', new.id,
      jsonb_build_object('status', old.status, 'result', old.result, 'actual_value', old.actual_value),
      jsonb_build_object('status', new.status, 'result', new.result, 'actual_value', new.actual_value,
                         'grade_source', new.grade_source, 'void_reason', new.void_reason));
  end if;
  return new;
end;
$$;
create trigger lines_audit after update on public.lines
  for each row execute function public.lines_audit();

-- ---------------------------------------------------------------------------
-- RPCs (SECURITY INVOKER: RLS + triggers still apply)
-- ---------------------------------------------------------------------------
-- Posts both sides of a market at once.
--   spread: p_number is the HOME team's spread (e.g. -3.5); away gets the opposite.
--   total / player_prop: p_number is the line; over and under are both posted.
create or replace function public.add_market(
  p_game uuid, p_type public.line_type, p_number numeric,
  p_player text default null, p_stat_key text default null, p_stat_label text default null,
  p_replaces uuid default null
) returns setof public.lines
language plpgsql security invoker set search_path = '' as $$
begin
  if p_type = 'spread' then
    if p_number <> trunc(p_number * 2) / 2 then
      raise exception 'Spread must be in half points' using errcode = '22023';
    end if;
    return query insert into public.lines (game_id, type, side, number, replaces_line_id)
      values (p_game, 'spread', 'home', p_number, p_replaces),
             (p_game, 'spread', 'away', -p_number, p_replaces)
      returning *;
  else
    if p_number <= 0 or p_number <> trunc(p_number * 2) / 2 then
      raise exception 'Line must be positive, in half points' using errcode = '22023';
    end if;
    return query insert into public.lines (game_id, type, side, number, player_name, stat_key, stat_label, replaces_line_id)
      values (p_game, p_type, 'over', p_number, nullif(trim(p_player), ''), p_stat_key, p_stat_label, p_replaces),
             (p_game, p_type, 'under', p_number, nullif(trim(p_player), ''), p_stat_key, p_stat_label, p_replaces)
      returning *;
  end if;
end;
$$;

-- Voids both sides of the market a line belongs to.
create or replace function public.void_market(p_line uuid, p_reason text)
returns int
language plpgsql security invoker set search_path = '' as $$
declare
  v_game uuid; v_market text; v_count int;
begin
  select game_id, market_key into v_game, v_market from public.lines where id = p_line;
  if v_game is null then
    raise exception 'Line not found' using errcode = 'P0002';
  end if;
  update public.lines
     set status = 'void', void_reason = coalesce(nullif(trim(p_reason), ''), 'voided by commissioner')
   where game_id = v_game and market_key = v_market and status <> 'void';
  get diagnostics v_count = row_count;
  if v_count = 0 then
    raise exception 'Nothing to void (already void, or not allowed)' using errcode = 'P0001';
  end if;
  return v_count;
end;
$$;

-- Number moved: void the current market and post the new number, linked to the old.
create or replace function public.replace_market(p_line uuid, p_number numeric)
returns setof public.lines
language plpgsql security invoker set search_path = '' as $$
declare
  v public.lines;
begin
  select * into v from public.lines where id = p_line and status = 'open';
  if v.id is null then
    raise exception 'Only open lines can be replaced' using errcode = 'P0001';
  end if;
  perform public.void_market(p_line, 'replaced: number changed');
  return query select * from public.add_market(
    v.game_id, v.type,
    case when v.type = 'spread' and v.side = 'away' then -p_number else p_number end,
    v.player_name, v.stat_key, v.stat_label, v.id);
end;
$$;

-- Publishes a draft week. Checks the slate is complete and snapshots picks_required.
create or replace function public.publish_week(p_week uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  w public.weeks;
  v_required int;
  v_markets int;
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
  select picks_per_week into v_required from public.leagues where id = w.league_id;
  select count(distinct (game_id, market_key)) into v_markets
    from public.lines where week_id = p_week and status = 'open';
  if v_markets < v_required then
    raise exception 'Need at least % open markets to publish (have %)', v_required, v_markets
      using errcode = 'P0001';
  end if;

  update public.weeks
     set status = 'published', picks_required = v_required, published_at = now()
   where id = p_week;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.weeks     enable row level security;
alter table public.games     enable row level security;
alter table public.lines     enable row level security;
alter table public.audit_log enable row level security;

create policy weeks_select on public.weeks for select to authenticated
  using (public.is_member(league_id) and (status <> 'draft' or public.is_commissioner(league_id)));
create policy weeks_insert on public.weeks for insert to authenticated
  with check (public.is_commissioner(league_id) and status = 'draft');
create policy weeks_update on public.weeks for update to authenticated
  using (public.is_commissioner(league_id)) with check (public.is_commissioner(league_id));
create policy weeks_delete on public.weeks for delete to authenticated
  using (public.is_commissioner(league_id) and status = 'draft');

create policy games_select on public.games for select to authenticated
  using (public.can_view_week(week_id));
create policy games_insert on public.games for insert to authenticated
  with check (public.can_admin_week(week_id));
create policy games_update on public.games for update to authenticated
  using (public.can_admin_week(week_id)) with check (public.can_admin_week(week_id));
create policy games_delete on public.games for delete to authenticated
  using (public.can_admin_week(week_id));

create policy lines_select on public.lines for select to authenticated
  using (public.can_view_week(week_id));
create policy lines_insert on public.lines for insert to authenticated
  with check (public.can_admin_week((select g.week_id from public.games g where g.id = game_id)));
create policy lines_update on public.lines for update to authenticated
  using (public.can_admin_week(week_id)) with check (public.can_admin_week(week_id));
create policy lines_delete on public.lines for delete to authenticated
  using (public.can_admin_week(week_id));

create policy audit_select on public.audit_log for select to authenticated
  using (public.is_member(league_id));
-- audit_log is written only by SECURITY DEFINER triggers.

-- Column grants: status/picks_required/published_at on weeks go through publish_week().
revoke insert, update on public.weeks from authenticated;
grant insert (league_id, season, week_number) on public.weeks to authenticated;
grant update (season, week_number, tiebreaker_game_id) on public.weeks to authenticated;
revoke insert, update on public.games from authenticated;
grant insert (week_id, home_team, away_team, kickoff_at) on public.games to authenticated;
grant update (home_team, away_team, kickoff_at, home_score, away_score, status) on public.games to authenticated;
revoke insert, update, delete on public.audit_log from authenticated;
revoke insert, update on public.lines from authenticated;
grant insert (week_id, game_id, type, side, number, player_name, stat_key, stat_label, replaces_line_id)
  on public.lines to authenticated;
grant update (status, void_reason, result, actual_value, grade_source, graded_at, graded_by)
  on public.lines to authenticated;

revoke all on public.weeks, public.games, public.lines, public.audit_log from anon;
revoke execute on all functions in schema public from anon, public;
grant execute on function
  public.week_league(uuid), public.can_view_week(uuid), public.can_admin_week(uuid),
  public.add_market(uuid, public.line_type, numeric, text, text, text, uuid),
  public.void_market(uuid, text), public.replace_market(uuid, numeric), public.publish_week(uuid)
to authenticated;
