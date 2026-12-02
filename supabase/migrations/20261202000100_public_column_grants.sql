-- Restrict what the public (anon) and signed-in (authenticated) Data API roles can read
-- from reviews and resources to the columns the site actually displays.
--
-- Before this migration, anyone with the public key could request:
--   reviews.review_code, reviews.verification_file_url, reviews.verification_type,
--   reviews.moderation_notes, reviews.moderated_by, reviews.moderated_at,
--   resources.submitter_email
-- Row-level security still limits which ROWS are visible; this limits COLUMNS.
--
-- Server routes that use the service role key, and the security-definer account
-- functions, are unaffected. Apply to STAGING first and run the checks at the end.
-- Requires the app release that removed select('*') on reviews (commit after f56537b).
begin;

revoke select on public.reviews from anon, authenticated;
grant select (
  id, unit_id, status,
  overall_rating, instructional_clarity, workload, difficulty, assessment_fairness,
  content_clarity, support_access, value_for_effort, enjoyment, stress,
  career_relevance, learning_value, satisfaction,
  review_text, study_tips, grade_received, semester, year,
  display_name, is_anonymous, is_verified,
  like_count, dislike_count, created_at, updated_at
) on public.reviews to anon, authenticated;

revoke select on public.resources from anon, authenticated;
grant select (
  id, unit_code, university_slug, is_approved,
  title, description, resource_type, resource_category,
  content, file_name, file_url, submitter_name,
  like_count, dislike_count, created_at
) on public.resources to anon, authenticated;

commit;

-- Checks (expect true, true, false, false, false):
-- select has_column_privilege('anon','public.reviews','review_text','select'),
--        has_column_privilege('anon','public.resources','file_url','select'),
--        has_column_privilege('anon','public.reviews','review_code','select'),
--        has_column_privilege('anon','public.reviews','verification_file_url','select'),
--        has_column_privilege('anon','public.resources','submitter_email','select');
--
-- Rollback (restores the previous whole-table read access):
-- grant select on public.reviews, public.resources to anon, authenticated;
