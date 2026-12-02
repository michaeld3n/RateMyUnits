-- Stage and verify this migration against the actual project before release.
begin;
create table public.student_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,24}$' and lower(username) not in ('anonymous_student','anonymousstudent')),
  university_slug text not null check (university_slug in ('usyd','uwa','unsw','uoa'))
);
create unique index student_profiles_handle on public.student_profiles(lower(username));
alter table public.student_profiles enable row level security;
revoke all on public.student_profiles from public,anon,authenticated;
grant select,insert on public.student_profiles to authenticated;
grant update(university_slug) on public.student_profiles to authenticated;
grant select on public.student_profiles to service_role;
create policy own_profile on public.student_profiles to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create schema if not exists nightdesk_private;
revoke all on schema nightdesk_private from public,anon,authenticated;
create table nightdesk_private.review_owners (
  review_id uuid primary key references public.reviews(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade
);
create index review_owners_by_student on nightdesk_private.review_owners(owner_id);
revoke insert on public.reviews from public,anon,authenticated;

create function public.insert_student_review(owner_id uuid,payload jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare review_id uuid;
begin
  insert into public.reviews (
    unit_id,overall_rating,instructional_clarity,workload,difficulty,assessment_fairness,content_clarity,support_access,
    value_for_effort,enjoyment,stress,career_relevance,learning_value,satisfaction,review_text,study_tips,grade_received,
    semester,year,display_name,is_anonymous,verification_type,verification_file_url,is_verified,status,review_code
  ) select r.unit_id,r.overall_rating,r.instructional_clarity,r.workload,r.difficulty,r.assessment_fairness,r.content_clarity,r.support_access,
    r.value_for_effort,r.enjoyment,r.stress,r.career_relevance,r.learning_value,r.satisfaction,r.review_text,r.study_tips,r.grade_received,
    r.semester,r.year,r.display_name,r.is_anonymous,r.verification_type,r.verification_file_url,r.is_verified,'pending',r.review_code
  from jsonb_populate_record(null::public.reviews,payload) r returning id into review_id;
  insert into nightdesk_private.review_owners values(review_id,owner_id);
  return review_id;
end $$;
revoke all on function public.insert_student_review(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.insert_student_review(uuid,jsonb) to service_role;
create function public.my_unit_reviews() returns table(review_id uuid,unit_code text,campus text,byline text,moderation text,submitted timestamptz)
language sql stable security definer set search_path='' as $$
 select r.id,u.code::text,c.slug::text,r.display_name::text,r.status::text,r.created_at::timestamptz
 from nightdesk_private.review_owners o join public.reviews r on r.id=o.review_id
 join public.units u on u.id=r.unit_id join public.universities c on c.id=u.university_id
 where o.owner_id=(select auth.uid()) order by r.created_at desc
$$;
revoke all on function public.my_unit_reviews() from public,anon;
grant execute on function public.my_unit_reviews() to authenticated;
commit;
