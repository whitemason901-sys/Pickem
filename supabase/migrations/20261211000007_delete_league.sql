-- Delete a whole league.
-- The per-row guards (no changing picks after kickoff, no deleting published games, keep a
-- commissioner, ...) would block the cascade, so delete_league sets a transaction-local flag
-- that each guard checks first. Clients can't set that flag: only delete_league does, after
-- checking the caller is a commissioner and typed the league's name.

CREATE OR REPLACE FUNCTION public.games_audit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.games_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_status public.week_status;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.keep_one_commissioner()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_league uuid := old.league_id;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.lines_audit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
  if (new.status, new.result, new.actual_value) is distinct from (old.status, old.result, old.actual_value) then
    perform public.audit(public.week_league(new.week_id),
      case when new.status = 'void' then 'line_voided' else 'line_graded' end, 'line', new.id,
      jsonb_build_object('status', old.status, 'result', old.result, 'actual_value', old.actual_value),
      jsonb_build_object('status', new.status, 'result', new.result, 'actual_value', new.actual_value,
                         'grade_source', new.grade_source, 'void_reason', new.void_reason));
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.lines_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_week     uuid;
  v_featured boolean;
  v_status   public.week_status;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.locks_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  l public.lines;
  v_week_status public.week_status;
  v_league uuid;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
  -- Once the locked game kicks off, the lock is final (can't be moved or removed).
  if tg_op in ('UPDATE', 'DELETE') and public.game_started(old.game_id) then
    raise exception 'Your Mortal Lock''s game has kicked off; it can''t change' using errcode = 'P0001';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;

  if auth.uid() is not null then
    new.user_id := auth.uid();
  end if;
  if tg_op = 'UPDATE' and new.user_id <> old.user_id then
    raise exception 'A lock cannot change owner' using errcode = 'P0001';
  end if;

  select * into l from public.lines where id = new.line_id;
  if l.id is null then
    raise exception 'Line not found' using errcode = 'P0002';
  end if;
  if l.type <> 'spread' then
    raise exception 'The Mortal Lock has to be a spread' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' and l.week_id <> old.week_id then
    raise exception 'A lock cannot move to another week' using errcode = 'P0001';
  end if;
  new.week_id := l.week_id;
  new.game_id := l.game_id;
  new.updated_at := now();

  if (tg_op = 'INSERT' or new.line_id <> old.line_id) and l.status <> 'open' then
    raise exception 'That line is no longer open' using errcode = 'P0001';
  end if;
  if public.game_started(new.game_id) then
    raise exception 'That game has kicked off; it can''t be your lock' using errcode = 'P0001';
  end if;

  select status, league_id into v_week_status, v_league from public.weeks where id = new.week_id;
  if v_week_status <> 'published' then
    raise exception 'This week is not open for picks' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.league_members where league_id = v_league and user_id = new.user_id) then
    raise exception 'Not a member of this league' using errcode = '42501';
  end if;
  if exists (select 1 from public.picks p
              where p.user_id = new.user_id and p.week_id = new.week_id and p.game_id = new.game_id
                and p.market_key = l.market_key and p.line_id <> new.line_id) then
    raise exception 'Your Mortal Lock has to be the same side you picked' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.picks_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  l public.lines;
  v_week_status public.week_status;
  v_league uuid;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
    if not (select featured from public.games where id = new.game_id) then
      raise exception 'Only featured games are picked; other games are for the Mortal Lock' using errcode = 'P0001';
    end if;
  end if;
  if public.game_started(new.game_id) then
    raise exception 'That game has kicked off; picks are locked' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.locks k join public.lines kl on kl.id = k.line_id
              where k.user_id = new.user_id and k.week_id = new.week_id
                and k.game_id = new.game_id and kl.market_key = new.market_key and k.line_id <> new.line_id) then
    raise exception 'Your Mortal Lock is on the other side of that line' using errcode = 'P0001';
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
$function$;

CREATE OR REPLACE FUNCTION public.tiebreaker_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  w public.weeks;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.weeks_audit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.weeks_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_old_kick timestamptz;
  v_new_kick timestamptz;
begin
  -- Deleting a whole league (delete_league) skips the per-row rules.
  if current_setting('pickem.deleting_league', true) = 'on' then
    return coalesce(new, old);
  end if;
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
$function$;

create or replace function public.delete_league(p_league uuid, p_confirm_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  if not public.is_commissioner(p_league) then
    raise exception 'Only a commissioner can delete this league' using errcode = '42501';
  end if;
  select name into v_name from public.leagues where id = p_league;
  if v_name is distinct from p_confirm_name then
    raise exception 'Type the league name exactly to confirm' using errcode = 'P0001';
  end if;
  perform set_config('pickem.deleting_league', 'on', true);
  delete from public.leagues where id = p_league;
  perform set_config('pickem.deleting_league', '', true);
end;
$$;

revoke all on function public.delete_league(uuid, text) from public, anon;
grant execute on function public.delete_league(uuid, text) to authenticated;
