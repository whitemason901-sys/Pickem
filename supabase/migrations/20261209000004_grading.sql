-- Slice 4: grading.
-- The grading LOGIC lives in TypeScript (lib/scoring, pure functions). The database
-- only stores results, enforces who/when, and writes a whole game's grades atomically.

-- ---------------------------------------------------------------------------
-- lines: grading rules on top of the slice-2 immutability rules
-- ---------------------------------------------------------------------------
create or replace function public.lines_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_week     uuid;
  v_featured boolean;
  v_status   public.week_status;
begin
  if tg_op = 'INSERT' then
    select week_id, featured into v_week, v_featured from public.games where id = new.game_id and kickoff_at > now();
    if v_week is null then
      raise exception 'Game not found or already kicked off' using errcode = 'P0001';
    end if;
    if new.type <> 'spread' and not v_featured then
      raise exception 'Only featured games get totals and props. Feature the game first.' using errcode = 'P0001';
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
    new.grade_source := coalesce(new.grade_source, 'manual');
    new.graded_by := auth.uid();
    return new;
  end if;

  if new.status = 'graded' and (old.status <> 'graded' or new.result is distinct from old.result
                                or new.actual_value is distinct from old.actual_value) then
    if not public.game_started(new.game_id) then
      raise exception 'A line can only be graded after its game kicks off' using errcode = 'P0001';
    end if;
    if new.grade_source is null then
      raise exception 'grade_source is required when grading' using errcode = 'P0001';
    end if;
    new.graded_at := now();
    new.graded_by := auth.uid();
  end if;

  if new.status in ('open', 'needs_review') then
    new.result := null;
    if new.status = 'open' then
      new.grade_source := null; new.graded_at := null; new.graded_by := null;
    end if;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- games: scores only after kickoff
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
    if new.featured <> old.featured then
      if old.kickoff_at <= now() then
        raise exception 'This game has kicked off; it can''t be featured or unfeatured' using errcode = 'P0001';
      end if;
      if not new.featured then
        if exists (select 1 from public.lines where game_id = new.id and type <> 'spread' and status <> 'void') then
          raise exception 'Void this game''s totals and props before unfeaturing it' using errcode = 'P0001';
        end if;
        if exists (select 1 from public.picks where game_id = new.id) then
          raise exception 'Players have already picked this game; it stays featured' using errcode = 'P0001';
        end if;
      end if;
    end if;
  end if;
  if (new.home_score is not null or new.away_score is not null) and new.kickoff_at > now() then
    raise exception 'Scores can only be entered after kickoff' using errcode = 'P0001';
  end if;
  if (new.home_score is null) <> (new.away_score is null) then
    raise exception 'Enter both scores' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- apply_grades: write one game's score (optional) and line results in one transaction.
-- p_grades: [{ "line_id": uuid, "status": "graded"|"needs_review"|"open",
--              "result": "win"|"loss"|"push"|null, "actual_value": number|null,
--              "source": "manual"|"override"|"api" }]
-- SECURITY INVOKER: RLS (commissioner only) and the triggers still apply.
-- ---------------------------------------------------------------------------
create or replace function public.apply_grades(
  p_game uuid, p_home int default null, p_away int default null, p_grades jsonb default '[]'::jsonb
) returns int
language plpgsql security invoker set search_path = '' as $$
declare
  g jsonb;
  v_count int := 0;
  v_rows int;
begin
  if not public.can_admin_week((select week_id from public.games where id = p_game)) then
    raise exception 'Commissioner only' using errcode = '42501';
  end if;

  if p_home is not null or p_away is not null then
    update public.games
       set home_score = p_home, away_score = p_away, status = 'final'
     where id = p_game;
  end if;

  for g in select * from jsonb_array_elements(coalesce(p_grades, '[]'::jsonb)) loop
    update public.lines
       set status = (g->>'status')::public.line_status,
           result = (g->>'result')::public.line_result,
           actual_value = case when g ? 'actual_value' then (g->>'actual_value')::numeric else actual_value end,
           grade_source = (g->>'source')::public.grade_source
     where id = (g->>'line_id')::uuid
       and game_id = p_game
       and status <> 'void';
    get diagnostics v_rows = row_count;
    v_count := v_count + v_rows;
  end loop;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- finalize_week: lock in weekly results once everything is graded.
-- ---------------------------------------------------------------------------
create or replace function public.finalize_week(p_week uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  w public.weeks;
  v_left int;
begin
  select * into w from public.weeks where id = p_week for update;
  if w.id is null or not public.is_commissioner(w.league_id) then
    raise exception 'Commissioner only' using errcode = '42501';
  end if;
  if w.status <> 'published' then
    raise exception 'Only a published week can be finalized' using errcode = 'P0001';
  end if;
  -- Only markets someone actually picked or locked need a result.
  select count(distinct (l.game_id, l.market_key)) into v_left
    from public.lines l
   where l.week_id = p_week and l.status in ('open', 'needs_review')
     and (exists (select 1 from public.picks p where p.game_id = l.game_id and p.market_key = l.market_key)
          or (l.type = 'spread' and exists (select 1 from public.locks k where k.game_id = l.game_id)));
  if v_left > 0 then
    raise exception '% line(s) still need a result', v_left using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.games where id = w.tiebreaker_game_id and home_score is not null) then
    raise exception 'Enter the tiebreaker game''s final score first' using errcode = 'P0001';
  end if;
  update public.weeks set status = 'final' where id = p_week;
end;
$$;

-- Picks can't be made on a final week either (trigger already requires 'published').

revoke execute on all functions in schema public from anon, public;
grant execute on function public.apply_grades(uuid, int, int, jsonb), public.finalize_week(uuid) to authenticated;
