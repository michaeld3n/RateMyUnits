-- Migration 14 · Credits for approved contributions, and My account counts.
--   +5 Credits for each approved review, +10 for each approved study resource,
--   on top of the existing vote Credits. Computed on read, so approving adds the
--   bonus, un-approving or deleting removes it, and earlier approved contributions
--   by signed-in students count too. Guest and legacy posts have no owner and earn nothing.
-- Safe to run more than once. Apply to STAGING first, then production.
begin;

create or replace function public.my_karma()
returns table(review_points numeric, resource_points numeric, total numeric)
language sql stable security definer set search_path = '' as $$
  with reviews as (
    select coalesce(sum(5 + coalesce(r.like_count, 0) - 0.5 * coalesce(r.dislike_count, 0)), 0) as points
    from nightdesk_private.review_owners o
    join public.reviews r on r.id = o.review_id
    where o.owner_id = (select auth.uid()) and r.status = 'approved'
  ), resources as (
    select coalesce(sum(10 + 2::numeric * coalesce(r.like_count, 0) - coalesce(r.dislike_count, 0)), 0) as points
    from nightdesk_private.resource_owners o
    join public.resources r on r.id = o.resource_id
    where o.owner_id = (select auth.uid()) and r.is_approved
  )
  select reviews.points, resources.points, reviews.points + resources.points
  from reviews cross join resources
$$;

-- Same formula, for the public Credits shown on reviews.
create or replace function nightdesk_private.owner_credits(target uuid) returns numeric
language sql stable security definer set search_path = '' as $$
  select
    (select coalesce(sum(5 + coalesce(r.like_count, 0) - 0.5 * coalesce(r.dislike_count, 0)), 0)
       from nightdesk_private.review_owners o join public.reviews r on r.id = o.review_id
      where o.owner_id = target and r.status = 'approved')
  + (select coalesce(sum(10 + 2::numeric * coalesce(r.like_count, 0) - coalesce(r.dislike_count, 0)), 0)
       from nightdesk_private.resource_owners o join public.resources r on r.id = o.resource_id
      where o.owner_id = target and r.is_approved)
$$;

-- How many reviews and resources the signed-in student has submitted.
create or replace function public.my_contribution_counts()
returns table(reviews_submitted int, reviews_approved int, resources_submitted int, resources_approved int)
language sql stable security definer set search_path = '' as $$
  with reviews as (
    select count(*)::int as submitted, (count(*) filter (where r.status = 'approved'))::int as approved
    from nightdesk_private.review_owners o join public.reviews r on r.id = o.review_id
    where o.owner_id = (select auth.uid())
  ), resources as (
    select count(*)::int as submitted, (count(*) filter (where r.is_approved))::int as approved
    from nightdesk_private.resource_owners o join public.resources r on r.id = o.resource_id
    where o.owner_id = (select auth.uid())
  )
  select reviews.submitted, reviews.approved, resources.submitted, resources.approved
  from reviews cross join resources
$$;
revoke all on function public.my_contribution_counts() from public, anon;
grant execute on function public.my_contribution_counts() to authenticated;

commit;

-- Check: select proname from pg_proc where proname in ('my_karma','owner_credits','my_contribution_counts');
