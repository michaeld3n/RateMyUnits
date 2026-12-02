begin;

-- PostgreSQL requires recreating the function to change its result from bigint to numeric.
drop function public.my_karma();
create function public.my_karma()
returns table(review_points numeric, resource_points numeric, total numeric)
language sql stable security definer set search_path = '' as $$
  with reviews as (
    select coalesce(sum(coalesce(r.like_count, 0) - 0.5 * coalesce(r.dislike_count, 0)), 0) as points
    from nightdesk_private.review_owners o
    join public.reviews r on r.id = o.review_id
    where o.owner_id = (select auth.uid()) and r.status = 'approved'
  ), resources as (
    select coalesce(sum(2::numeric * coalesce(r.like_count, 0) - coalesce(r.dislike_count, 0)), 0) as points
    from nightdesk_private.resource_owners o
    join public.resources r on r.id = o.resource_id
    where o.owner_id = (select auth.uid()) and r.is_approved
  )
  select reviews.points, resources.points, reviews.points + resources.points
  from reviews cross join resources
$$;
revoke all on function public.my_karma() from public, anon;
grant execute on function public.my_karma() to authenticated;

commit;
