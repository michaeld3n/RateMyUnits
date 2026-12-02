begin;

create table nightdesk_private.saved_units (
  student_id uuid not null references auth.users(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (student_id, unit_id)
);
revoke all on nightdesk_private.saved_units from public, anon, authenticated;

create function public.set_unit_saved(target_campus text, target_code text, should_save boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  student uuid := auth.uid();
  target_unit uuid;
begin
  if student is null or should_save is null then raise exception 'An account and a save choice are required'; end if;
  select u.id into strict target_unit
  from public.units u join public.universities c on c.id = u.university_id
  where c.slug = target_campus and u.code = target_code;
  if should_save then
    insert into nightdesk_private.saved_units(student_id,unit_id)
    values(student,target_unit) on conflict do nothing;
  else
    delete from nightdesk_private.saved_units where student_id=student and unit_id=target_unit;
  end if;
end $$;

create function public.my_saved_units()
returns table(id uuid, unit_code text, university_slug text, saved_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select u.id,u.code::text,c.slug::text,s.saved_at
  from nightdesk_private.saved_units s join public.units u on u.id=s.unit_id
  join public.universities c on c.id=u.university_id
  where s.student_id=(select auth.uid())
  order by s.saved_at desc,u.id
$$;
revoke all on function public.set_unit_saved(text,text,boolean),public.my_saved_units() from public,anon;
grant execute on function public.set_unit_saved(text,text,boolean),public.my_saved_units() to authenticated;
commit;
