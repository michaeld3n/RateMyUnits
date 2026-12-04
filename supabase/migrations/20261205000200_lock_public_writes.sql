-- Migration 16 · No public writes to units, universities, reviews or resources.
--   Found 5 Dec 2026 with the public (anon) key on production:
--   - UPDATE on public.units succeeded (checked inside a rolled-back request):
--     anyone could rename or change any unit.
--   - INSERT on public.resources and public.units passed the permission and
--     row-level checks and only failed on a missing column.
--   - DELETE is granted on reviews, resources, units and universities
--     (whether row-level rules then stop it was not tested on live rows).
--   Every legitimate write goes through the server routes with the service role
--   key or through security-definer functions, so the browser roles need none of these.
--   Reading is unchanged: the column-level SELECT grants from migration 9 stay.
-- Safe to run more than once. Apply to STAGING first, then production.
begin;

revoke insert, update, delete, truncate, references, trigger
  on public.units, public.universities, public.reviews, public.resources
  from public, anon, authenticated;

-- Old open policies from the original resources setup (see the comment in
-- app/api/resources/submit/route.ts). Harmless once the grants are gone, but removed
-- so nobody re-grants a privilege and reopens them.
drop policy if exists "Anyone can insert resources" on public.resources;
drop policy if exists "Anyone can update vote counts" on public.resources;

commit;

-- Check afterwards (run as postgres in the SQL editor). Should return no rows:
-- select table_name, grantee, privilege_type
--   from information_schema.role_table_grants
--  where table_schema = 'public'
--    and table_name in ('units','universities','reviews','resources')
--    and grantee in ('anon','authenticated')
--    and privilege_type <> 'SELECT';
--
-- And list every policy on these tables, to look for others like the two above:
-- select tablename, policyname, cmd, roles, qual, with_check
--   from pg_policies where schemaname = 'public'
--    and tablename in ('units','universities','reviews','resources');
