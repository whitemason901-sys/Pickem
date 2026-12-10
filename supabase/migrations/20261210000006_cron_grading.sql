-- Daily automatic score pull.
--
-- The scheduled job runs with no one signed in, so it can't use the commissioner's
-- permissions. Instead of giving it the all-powerful service-role key, it gets a
-- password that unlocks exactly two functions: list games that need results, and
-- write a final score + grades for one of them. Only a SHA-256 hash of the password
-- is stored here; the password itself lives in Vercel as CRON_SECRET.
--
-- Setup (once, in the SQL Editor):   select private.rotate_cron_secret();
-- then paste the returned value into Vercel as CRON_SECRET. Running it again issues
-- a new password and the old one stops working.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.cron_secret (
  id         int primary key default 1 check (id = 1), -- single row
  hash       text not null,
  created_at timestamptz not null default now()
);
revoke all on private.cron_secret from public, anon, authenticated;

create or replace function private.rotate_cron_secret()
returns text language plpgsql security definer set search_path = '' as $$
declare
  v text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into private.cron_secret (id, hash) values (1, encode(extensions.digest(v, 'sha256'), 'hex'))
  on conflict (id) do update set hash = excluded.hash, created_at = now();
  return v;
end;
$$;
revoke all on function private.rotate_cron_secret() from public, anon, authenticated;

create or replace function private.check_cron_secret(p text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p is null or length(p) < 32 or not exists (
    select 1 from private.cron_secret where hash = encode(extensions.digest(p, 'sha256'), 'hex')
  ) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.check_cron_secret(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Games in published weeks that have kicked off (last 3 weeks) and still need
-- a score or have lines without a result. Returns each with the lines to grade.
-- ---------------------------------------------------------------------------
create or replace function public.cron_games_to_grade(p_secret text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.check_cron_secret(p_secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', g.id, 'season', w.season, 'week_number', w.week_number,
      'home_team', g.home_team, 'away_team', g.away_team, 'external_id', g.external_id,
      'home_score', g.home_score, 'away_score', g.away_score,
      'lines', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', l.id, 'type', l.type, 'side', l.side, 'number', l.number, 'status', l.status,
          'grade_source', l.grade_source, 'player_name', l.player_name, 'stat_key', l.stat_key, 'market_key', l.market_key))
        from public.lines l where l.game_id = g.id and l.status <> 'void'), '[]'::jsonb)
    ) order by g.kickoff_at)
    from public.games g
    join public.weeks w on w.id = g.week_id
    where w.status = 'published'
      and g.kickoff_at <= now() and g.kickoff_at > now() - interval '21 days'
      and (g.home_score is null
           or exists (select 1 from public.lines l where l.game_id = g.id and l.status in ('open', 'needs_review')))
  ), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------------------------
-- Writes one game's final score (only if none was entered) and line grades.
-- Same rules as apply_grades: triggers still enforce kickoff, immutability and
-- audit logging. Never touches void lines or lines a commissioner overrode.
-- ---------------------------------------------------------------------------
create or replace function public.cron_apply_grades(
  p_secret text, p_game uuid, p_home int, p_away int, p_grades jsonb default '[]'::jsonb
) returns int
language plpgsql security definer set search_path = '' as $$
declare
  g jsonb;
  v_count int := 0;
  v_rows int;
begin
  perform private.check_cron_secret(p_secret);
  if p_home is null or p_away is null then
    raise exception 'Enter both scores' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.games gm join public.weeks w on w.id = gm.week_id
                  where gm.id = p_game and w.status = 'published') then
    raise exception 'Game not found or week not open' using errcode = 'P0001';
  end if;

  update public.games set home_score = p_home, away_score = p_away, status = 'final'
   where id = p_game and home_score is null;
  -- A score someone typed that disagrees with the feed wins; grade nothing then.
  if exists (select 1 from public.games where id = p_game and (home_score <> p_home or away_score <> p_away)) then
    return 0;
  end if;

  for g in select * from jsonb_array_elements(coalesce(p_grades, '[]'::jsonb)) loop
    update public.lines
       set status = (g->>'status')::public.line_status,
           result = (g->>'result')::public.line_result,
           actual_value = case when g ? 'actual_value' then (g->>'actual_value')::numeric else actual_value end,
           grade_source = 'api'
     where id = (g->>'line_id')::uuid
       and game_id = p_game
       and status <> 'void'
       and grade_source is distinct from 'override';
    get diagnostics v_rows = row_count;
    v_count := v_count + v_rows;
  end loop;
  return v_count;
end;
$$;

revoke execute on function public.cron_games_to_grade(text), public.cron_apply_grades(text, uuid, int, int, jsonb) from public;
grant execute on function public.cron_games_to_grade(text), public.cron_apply_grades(text, uuid, int, int, jsonb) to anon, authenticated;
