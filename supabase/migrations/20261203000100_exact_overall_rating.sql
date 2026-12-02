-- Store each review's overall score as the exact average of its 12 ratings (3 decimals),
-- so the site can show one decimal out of 10 (e.g. 7.7) instead of a half-star rounding (8.0).
--
-- The original database recalculates overall_rating with its own trigger and rounds it to
-- the nearest 0.5. That trigger isn't in this repository. Rather than editing it blind, this
-- adds a final BEFORE trigger ("zz_" sorts last, so it runs after any other BEFORE trigger)
-- that sets the exact value. Existing reviews are recalculated at the end.
--
-- To see the original trigger first (optional):
--   select tgname, pg_get_triggerdef(oid) from pg_trigger
--   where tgrelid = 'public.reviews'::regclass and not tgisinternal;
begin;

-- Make sure the column can hold 3 decimals (no-op if it already can).
do $$
declare s int;
begin
  select numeric_scale into s from information_schema.columns
   where table_schema = 'public' and table_name = 'reviews' and column_name = 'overall_rating';
  if s is not null and s < 3 then
    alter table public.reviews alter column overall_rating type numeric(5,3);
  end if;
end $$;

create or replace function public.exact_overall_rating() returns trigger
language plpgsql set search_path = '' as $$
declare
  total numeric := 0;
  n int := 0;
  v numeric;
begin
  foreach v in array array[
    new.instructional_clarity, new.workload, new.difficulty, new.assessment_fairness,
    new.content_clarity, new.support_access, new.value_for_effort, new.enjoyment,
    new.stress, new.career_relevance, new.learning_value, new.satisfaction]
  loop
    if v is not null and v > 0 then total := total + v; n := n + 1; end if;
  end loop;
  if n > 0 then new.overall_rating := round(total / n, 3); end if;
  return new;
end $$;

drop trigger if exists zz_exact_overall_rating on public.reviews;
create trigger zz_exact_overall_rating
  before insert or update on public.reviews
  for each row execute function public.exact_overall_rating();

-- Recalculate every existing review.
update public.reviews set overall_rating = overall_rating;

commit;

-- Check: overall ×2 should now match the true average, e.g. 7.667 rather than 8.0.
-- select id, round(overall_rating * 2, 1) as out_of_10 from public.reviews order by created_at desc limit 10;
-- Rollback (keeps the recalculated values, restores half-star rounding for new reviews):
-- drop trigger zz_exact_overall_rating on public.reviews; drop function public.exact_overall_rating();
