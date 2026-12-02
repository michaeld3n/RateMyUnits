begin;

create table nightdesk_private.resource_owners (
  resource_id uuid primary key references public.resources(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade
);
create index resource_owners_by_student on nightdesk_private.resource_owners(owner_id);
revoke all on nightdesk_private.resource_owners from public, anon, authenticated;

-- File and Drive submissions share the same metadata/ownership transaction.
create function public.insert_student_resource(owner_id uuid, payload jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare new_id uuid;
begin
  insert into public.resources(unit_code,university_slug,title,description,resource_type,
      resource_category,content,file_name,file_url,submitter_name,submitter_email,
      like_count,dislike_count,is_approved)
    select r.unit_code,r.university_slug,r.title,r.description,r.resource_type,
      r.resource_category,r.content,r.file_name,r.file_url,r.submitter_name,r.submitter_email,
      0,0,false
    from jsonb_populate_record(null::public.resources,payload) r returning id into new_id;
  insert into nightdesk_private.resource_owners values(new_id,owner_id);
  return new_id;
end $$;
revoke all on function public.insert_student_resource(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.insert_student_resource(uuid,jsonb) to service_role;

create function public.my_karma() returns table(review_points bigint,resource_points bigint,total bigint)
language sql stable security definer set search_path='' as $$
  with review_score as (
    select coalesce(sum(coalesce(r.like_count,0)::bigint-coalesce(r.dislike_count,0)),0)::bigint as points
    from nightdesk_private.review_owners o join public.reviews r on r.id=o.review_id
    where o.owner_id=(select auth.uid()) and r.status='approved'
  ), resource_score as (
    select 2*coalesce(sum(coalesce(r.like_count,0)::bigint-coalesce(r.dislike_count,0)),0)::bigint as points
    from nightdesk_private.resource_owners o join public.resources r on r.id=o.resource_id
    where o.owner_id=(select auth.uid()) and r.is_approved
  )
  select v.points, s.points, v.points+s.points from review_score v cross join resource_score s
$$;
revoke all on function public.my_karma() from public,anon;
grant execute on function public.my_karma() to authenticated;
commit;
