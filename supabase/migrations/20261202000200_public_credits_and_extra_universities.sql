-- 1. Public author Credits on reviews.
--    Credits stop being private. A named review shows the author's exact total.
--    An Anonymous Student review shows only a rounded tier (10+, 25+, 50+ …), so the
--    exact number cannot be matched against the author's named reviews.
--    Guest and legacy reviews have no owner and return no row.
-- 2. Optional extra universities on a student profile (transfers, exchange, double degrees).
--    university_slug stays the main university used by My Uni.
-- Apply to STAGING first. The app tolerates this migration being absent.
begin;

-- Same formula as public.my_karma(), for any owner.
create function nightdesk_private.owner_credits(target uuid) returns numeric
language sql stable security definer set search_path = '' as $$
  select
    (select coalesce(sum(coalesce(r.like_count, 0) - 0.5 * coalesce(r.dislike_count, 0)), 0)
       from nightdesk_private.review_owners o join public.reviews r on r.id = o.review_id
      where o.owner_id = target and r.status = 'approved')
  + (select coalesce(sum(2::numeric * coalesce(r.like_count, 0) - coalesce(r.dislike_count, 0)), 0)
       from nightdesk_private.resource_owners o join public.resources r on r.id = o.resource_id
      where o.owner_id = target and r.is_approved)
$$;
revoke all on function nightdesk_private.owner_credits(uuid) from public, anon, authenticated;

create function public.review_author_credits(review_ids uuid[])
returns table(review_id uuid, credits numeric, credit_tier integer)
language sql stable security definer set search_path = '' as $$
  with owned as (
    select r.id, r.is_anonymous, nightdesk_private.owner_credits(o.owner_id) as total
    from nightdesk_private.review_owners o
    join public.reviews r on r.id = o.review_id
    where r.id = any(review_ids[1:100]) and r.status = 'approved'
  )
  select id,
    case when is_anonymous then null else total end,
    case when is_anonymous then
      (select max(t) from unnest(array[10, 25, 50, 100, 250, 500, 1000]) t where t <= total)
    end
  from owned
$$;
revoke all on function public.review_author_credits(uuid[]) from public;
grant execute on function public.review_author_credits(uuid[]) to anon, authenticated;

alter table public.student_profiles
  add column other_universities text[] not null default '{}'
  check (other_universities <@ array['usyd','uwa','unsw','uoa']
         and cardinality(other_universities) <= 3);
grant update (other_universities) on public.student_profiles to authenticated;

commit;

-- Checks:
-- select * from public.review_author_credits(array(select id from public.reviews where status='approved' limit 20));
-- select column_name from information_schema.columns where table_name='student_profiles';
-- Rollback:
-- drop function public.review_author_credits(uuid[]); drop function nightdesk_private.owner_credits(uuid);
-- alter table public.student_profiles drop column other_universities;
