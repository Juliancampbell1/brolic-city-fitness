-- Patron moves: a patron can move a whole planned day, or one exercise, to another day.
-- The trainer sees a "Moved by patron" tag until they clear it. Additive only.

alter table public.plan_exercises
  add column if not exists moved_by_patron boolean not null default false,
  add column if not exists moved_from date;

-- Move a whole day (p_exercise null) or one exercise from p_from to p_to.
create or replace function public.move_patron_plan(p_token text, p_from date, p_to date, p_exercise uuid default null)
returns integer language plpgsql security definer set search_path to '' as $function$
declare v_patron public.patrons; v_week uuid; v_pos integer; v_n integer := 0; r record;
  v_today date := (now() at time zone 'America/Chicago')::date;
begin
  select * into v_patron from public.patrons where link_token = p_token and active;
  if v_patron.id is null then raise exception 'This link is not active'; end if;
  if p_from = p_to then return 0; end if;
  if p_to < v_today - 14 or p_to > v_today + 90 then raise exception 'Pick a day closer to today'; end if;

  insert into public.plan_weeks (patron_id, week_start)
    values (v_patron.id, date_trunc('week', p_to)::date)
    on conflict (patron_id, week_start) do update set week_start = excluded.week_start
    returning id into v_week;
  select coalesce(max(position), 0) into v_pos from public.plan_exercises
    where week_id = v_week and day_of_week = extract(isodow from p_to);

  for r in
    select e.id, w.week_start + e.day_of_week - 1 as on_day, e.moved_from
    from public.plan_exercises e join public.plan_weeks w on w.id = e.week_id
    where w.patron_id = v_patron.id
      and w.week_start + e.day_of_week - 1 = p_from
      and (p_exercise is null or e.id = p_exercise)
    order by e.position
  loop
    v_pos := v_pos + 1; v_n := v_n + 1;
    update public.plan_exercises set
      week_id = v_week, day_of_week = extract(isodow from p_to), position = v_pos,
      moved_by_patron = true, moved_from = coalesce(r.moved_from, r.on_day)
    where id = r.id;
  end loop;
  if v_n = 0 then raise exception 'Nothing planned on that day'; end if;
  return v_n;
end; $function$;
revoke all on function public.move_patron_plan(text, date, date, uuid) from public;
grant execute on function public.move_patron_plan(text, date, date, uuid) to anon, authenticated;

-- Calendar range now includes each exercise's id and whether the patron moved it
create or replace function public.get_patron_range(p_token text, p_from date, p_to date)
returns json language plpgsql stable security definer set search_path to '' as $function$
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
        'kind', e.kind, 'moved_from', case when e.moved_by_patron then e.moved_from end)
        order by w.week_start, e.day_of_week, e.position)
      from public.plan_weeks w join public.plan_exercises e on e.week_id = w.id
      where w.patron_id = v_patron.id
        and w.week_start + e.day_of_week - 1 between p_from and p_to), '[]'::json)
  );
end; $function$;
