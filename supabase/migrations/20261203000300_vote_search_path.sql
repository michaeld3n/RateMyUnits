-- Migration 12 · Signed-in and guest votes fail with "Your vote could not be saved".
--
-- account_vote() and guest_vote() run with search_path = '' (a security-definer
-- safeguard). When they update a review or resource, the database also runs that
-- table's triggers, and those triggers inherit the empty search_path. A trigger from
-- the original site that calls a helper without the "public." prefix then fails, so the
-- whole vote is rolled back. Everything inside the two vote functions is already
-- schema-qualified, so giving them "public, pg_temp" changes nothing else.
--
-- Optional check first (read-only): list the triggers that run on vote updates.
--   select tgname, pg_get_triggerdef(oid) from pg_trigger
--   where tgrelid in ('public.reviews'::regclass, 'public.resources'::regclass) and not tgisinternal;

alter function public.account_vote(text, uuid, text) set search_path = public, pg_temp;
alter function public.guest_vote(text, text, uuid, text) set search_path = public, pg_temp;

-- Check: both should show search_path=public, pg_temp
-- select proname, proconfig from pg_proc where proname in ('account_vote','guest_vote');
