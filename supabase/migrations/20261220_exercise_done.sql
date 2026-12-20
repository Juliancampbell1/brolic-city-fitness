-- Tick boxes on planned exercises. Additive only:
-- one new nullable column (existing rows stay as they are, empty = not done),
-- one new patron function, and two read functions that now also return id / done.

alter table public.plan_exercises add column if not exists done_at timestamptz;

-- A patron ticks or unticks one of their own exercises, on its day or a past day.
create or replace function public.set_patron_exercise_done(p_token text, p_id uuid, p_done boolean)
returns timestamptz
language plpgsql
security definer
set search_path to ''
as $function$
declare v_patron uuid; v_day date; v_at timestamptz;
  v_today date := (now() at time zone 'America/Chicago')::date;
begin
  select id into v_patron from public.patrons where link_token = p_token and active;
  if v_patron is null then raise exception 'This link is not active'; end if;
  select w.week_start + e.day_of_week - 1 into v_day
    from public.plan_exercises e join public.plan_weeks w on w.id = e.week_id
    where e.id = p_id and w.patron_id = v_patron;
  if v_day is null then raise exception 'Exercise not found'; end if;
  if p_done and v_day > v_today then raise exception 'You can tick this off on the day'; end if;
  update public.plan_exercises set done_at = case when p_done then coalesce(done_at, now()) end
    where id = p_id returning done_at into v_at;
  return v_at;
end; $function$;

revoke all on function public.set_patron_exercise_done(text, uuid, boolean) from public;
grant execute on function public.set_patron_exercise_done(text, uuid, boolean) to anon, authenticated;

-- Same as before, plus each exercise's id and done flag.
create or replace function public.get_patron_page(p_token text, p_week_start date default null::date)
returns json
language plpgsql
stable security definer
set search_path to ''
as $function$
declare v_patron public.patrons; v_week date; v_week_id uuid;
begin
  select * into v_patron from public.patrons where link_token = p_token and active;
  if v_patron.id is null then raise exception 'This link is not active'; end if;
  v_week := coalesce(p_week_start, date_trunc('week', (now() at time zone 'America/Chicago'))::date);
  select id into v_week_id from public.plan_weeks where patron_id = v_patron.id and week_start = v_week;
  return json_build_object(
    'first_name', split_part(v_patron.full_name, ' ', 1),
    'week_start', v_week,
    'type_colors', v_patron.type_colors,
    'notes', (select notes from public.plan_weeks where id = v_week_id),
    'exercises', coalesce((
      select json_agg(json_build_object(
        'id', e.id, 'day', e.day_of_week, 'what', e.what, 'why_action', e.why_action,
        'type_time', e.type_time, 'eq', e.eq, 'video_url', e.video_url,
        'eq_setup', e.eq_setup, 'effort', e.effort, 'sets', e.sets, 'reps', e.reps,
        'seconds', e.seconds, 'note', e.note, 'kind', e.kind, 'done', e.done_at is not null)
        order by e.day_of_week, e.position)
      from public.plan_exercises e where e.week_id = v_week_id), '[]'::json),
    'activities', coalesce((
      select json_agg(json_build_object(
        'id', a.id, 'activity', a.activity, 'action', a.action,
        'duration', a.duration, 'performed_on', a.performed_on)
        order by a.performed_on, a.created_at)
      from public.activity_logs a
      where a.patron_id = v_patron.id and a.performed_on between v_week and v_week + 6), '[]'::json),
    'joint_actions', (select coalesce(json_object_agg(term, definition), '{}'::json) from public.joint_actions)
  );
end; $function$;

create or replace function public.get_patron_range(p_token text, p_from date, p_to date)
returns json
language plpgsql
stable security definer
set search_path to ''
as $function$
declare v_patron public.patrons;
begin
  select * into v_patron from public.patrons where link_token = p_token and active;
  if v_patron.id is null then raise exception 'This link is not active'; end if;
  if p_to < p_from or p_to - p_from > 62 then raise exception 'Range too long'; end if;
  return json_build_object(
    'type_colors', v_patron.type_colors,
    'exercises', coalesce((
      select json_agg(json_build_object(
        'id', e.id, 'date', w.week_start + e.day_of_week - 1, 'what', e.what, 'why_action', e.why_action,
        'kind', e.kind, 'sets', e.sets, 'reps', e.reps, 'seconds', e.seconds, 'effort', e.effort,
        'eq', e.eq, 'note', e.note, 'type_time', e.type_time,
        'moved_from', case when e.moved_by_patron then e.moved_from end, 'done', e.done_at is not null)
        order by w.week_start, e.day_of_week, e.position)
      from public.plan_weeks w join public.plan_exercises e on e.week_id = w.id
      where w.patron_id = v_patron.id
        and w.week_start + e.day_of_week - 1 between p_from and p_to), '[]'::json)
  );
end; $function$;
