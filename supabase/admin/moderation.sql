-- RateMyUnits moderation snippets (production project lwqrebpvsqbyajuxzqxg).
-- Run ONE block at a time in Supabase → SQL Editor. Approving publishes immediately:
-- unit pages and stats update straight away, the home page within about a minute.


-- 1. SEE WHAT'S PENDING ---------------------------------------------------------
-- Reviews waiting for approval, oldest first.
select r.id, u.code as unit, r.display_name, r.is_anonymous,
       round(r.overall_rating * 2, 1) as score_out_of_10,
       left(r.review_text, 100) as preview, r.created_at
from public.reviews r
join public.units u on u.id = r.unit_id
where r.status = 'pending'
order by r.created_at;

-- Resources waiting for approval.
select id, unit_code, university_slug, title, resource_type, resource_category,
       submitter_name, created_at
from public.resources
where is_approved = false
order by created_at;


-- 2. DELETE SPECIFIC REVIEWS ----------------------------------------------------
-- Paste the IDs from step 1 between the brackets.
delete from public.reviews
where id in (
  'PASTE-REVIEW-ID-HERE'
  -- , 'ANOTHER-ID'
);

-- Delete every test review (text starting with [TEST]).
delete from public.reviews
where review_text like '[TEST]%';


-- 3. APPROVE --------------------------------------------------------------------
-- Approve ALL pending reviews.
update public.reviews
set status = 'approved', moderated_at = now()
where status = 'pending';

-- Safer: approve all pending reviews except [TEST] ones.
update public.reviews
set status = 'approved', moderated_at = now()
where status = 'pending'
  and coalesce(review_text, '') not like '[TEST]%';

-- Approve specific reviews only.
update public.reviews
set status = 'approved', moderated_at = now()
where id in ('PASTE-REVIEW-ID-HERE');

-- Approve ALL pending resources.
update public.resources
set is_approved = true
where is_approved = false;


-- 4. NOT SURE YET? ----------------------------------------------------------------
-- Leave it pending: pending reviews and unapproved resources are never shown publicly.
-- To remove one permanently, use step 2.
