begin;

create table nightdesk_private.saved_resources (
  student_id uuid not null references auth.users(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (student_id, resource_id)
);
revoke all on nightdesk_private.saved_resources from public, anon, authenticated;

create function public.set_resource_saved(target_resource uuid, should_save boolean) returns void
language plpgsql security definer set search_path='' as $$
declare student uuid := auth.uid();
begin
  if student is null or should_save is null then raise exception 'An account and a save choice are required'; end if;
  if should_save then
    insert into nightdesk_private.saved_resources(student_id,resource_id)
      select student,r.id from public.resources r where r.id=target_resource and r.is_approved
      on conflict do nothing;
    if not exists (select 1 from public.resources where id=target_resource and is_approved)
      then raise exception 'Resource is unavailable'; end if;
  else
    delete from nightdesk_private.saved_resources where student_id=student and resource_id=target_resource;
  end if;
end $$;

create function public.my_saved_resources()
returns table(id uuid,title text,unit_code text,university_slug text,saved_at timestamptz)
language sql stable security definer set search_path='' as $$
  select r.id,r.title::text,r.unit_code::text,r.university_slug::text,s.saved_at
  from nightdesk_private.saved_resources s join public.resources r on r.id=s.resource_id
  where s.student_id=(select auth.uid()) and r.is_approved
  order by s.saved_at desc,r.id
$$;
revoke all on function public.set_resource_saved(uuid,boolean),public.my_saved_resources() from public,anon;
grant execute on function public.set_resource_saved(uuid,boolean),public.my_saved_resources() to authenticated;
commit;
