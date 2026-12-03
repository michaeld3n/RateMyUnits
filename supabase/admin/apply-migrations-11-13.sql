-- Paste this whole file into the Supabase SQL editor and press Run.
-- It applies migrations 11, 12 and 13 in order. Each one is safe to run again,
-- so it doesn't matter if migration 11 was already applied.

-- =================== 20261203000200_stored_statistics.sql ===================
-- Migration 11 · Stored statistics.
-- Pages used to count every approved review and resource on each visit. These tables
-- keep the totals instead, updated by triggers whenever a review or resource is added,
-- approved, edited or deleted. Reading a total is now a one-row lookup.
--
--   unit_review_stats       one row per unit: approved review count and average scores
--   unit_resource_stats     one row per (university, unit code): approved resource counts
--   university_stats        one row per university: review and resource totals
--
-- Helpfulness votes don't touch these tables (the review trigger only fires on the
-- columns that change a score or visibility). Safe to run more than once.

create table if not exists public.unit_review_stats (
  unit_id uuid primary key,
  university_id uuid,
  review_count integer not null default 0,
  avg_overall numeric,
  avg_academics numeric,
  avg_experience numeric,
  updated_at timestamptz not null default now()
);

create table if not exists public.unit_resource_stats (
  university_slug text not null,
  unit_code text not null,
  resource_count integer not null default 0,
  test_count integer not null default 0,
  study_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (university_slug, unit_code)
);

create table if not exists public.university_stats (
  university_slug text primary key,
  review_count integer not null default 0,
  resource_count integer not null default 0,
  test_resource_count integer not null default 0,
  study_resource_count integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Public read-only: these are the same numbers the site already shows.
alter table public.unit_review_stats enable row level security;
alter table public.unit_resource_stats enable row level security;
alter table public.university_stats enable row level security;
drop policy if exists "Statistics are public" on public.unit_review_stats;
drop policy if exists "Statistics are public" on public.unit_resource_stats;
drop policy if exists "Statistics are public" on public.university_stats;
create policy "Statistics are public" on public.unit_review_stats for select using (true);
create policy "Statistics are public" on public.unit_resource_stats for select using (true);
create policy "Statistics are public" on public.university_stats for select using (true);
revoke all on public.unit_review_stats, public.unit_resource_stats, public.university_stats from anon, authenticated;
grant select on public.unit_review_stats, public.unit_resource_stats, public.university_stats to anon, authenticated;

create or replace function public.refresh_university_stats(p_slug text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_slug is null then return; end if;
  insert into public.university_stats as s
    (university_slug, review_count, resource_count, test_resource_count, study_resource_count, updated_at)
  select p_slug,
    coalesce((select sum(r.review_count) from public.unit_review_stats r
              join public.universities u on u.id = r.university_id where u.slug = p_slug), 0),
    coalesce((select sum(resource_count) from public.unit_resource_stats where university_slug = p_slug), 0),
    coalesce((select sum(test_count) from public.unit_resource_stats where university_slug = p_slug), 0),
    coalesce((select sum(study_count) from public.unit_resource_stats where university_slug = p_slug), 0),
    now()
  on conflict (university_slug) do update set
    review_count = excluded.review_count,
    resource_count = excluded.resource_count,
    test_resource_count = excluded.test_resource_count,
    study_resource_count = excluded.study_resource_count,
    updated_at = excluded.updated_at;
end $$;

create or replace function public.refresh_unit_review_stats(p_unit uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_university uuid; v_slug text;
begin
  if p_unit is null then return; end if;
  select un.university_id, u.slug into v_university, v_slug
    from public.units un left join public.universities u on u.id = un.university_id
   where un.id = p_unit;
  insert into public.unit_review_stats as s
    (unit_id, university_id, review_count, avg_overall, avg_academics, avg_experience, updated_at)
  select p_unit, v_university, count(*),
    avg(overall_rating),
    avg((coalesce(instructional_clarity,0) + coalesce(difficulty,0) + coalesce(workload,0)
       + coalesce(assessment_fairness,0) + coalesce(content_clarity,0) + coalesce(support_access,0)) / 6.0),
    avg((coalesce(enjoyment,0) + coalesce(stress,0) + coalesce(value_for_effort,0)
       + coalesce(career_relevance,0) + coalesce(learning_value,0) + coalesce(satisfaction,0)) / 6.0),
    now()
  from public.reviews where unit_id = p_unit and status = 'approved'
  on conflict (unit_id) do update set
    university_id = excluded.university_id,
    review_count = excluded.review_count,
    avg_overall = excluded.avg_overall,
    avg_academics = excluded.avg_academics,
    avg_experience = excluded.avg_experience,
    updated_at = excluded.updated_at;
  perform public.refresh_university_stats(v_slug);
end $$;

create or replace function public.refresh_unit_resource_stats(p_slug text, p_code text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_slug is null or p_code is null then return; end if;
  insert into public.unit_resource_stats as s
    (university_slug, unit_code, resource_count, test_count, study_count, updated_at)
  select lower(p_slug), p_code, count(*),
    count(*) filter (where resource_category in ('assignments','exams','quizzes','practicals')),
    count(*) filter (where resource_category = 'general_notes'),
    now()
  from public.resources
  where lower(university_slug) = lower(p_slug) and unit_code = p_code and is_approved
  on conflict (university_slug, unit_code) do update set
    resource_count = excluded.resource_count,
    test_count = excluded.test_count,
    study_count = excluded.study_count,
    updated_at = excluded.updated_at;
  perform public.refresh_university_stats(lower(p_slug));
end $$;

create or replace function public.reviews_refresh_stats()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('UPDATE','DELETE') then perform public.refresh_unit_review_stats(old.unit_id); end if;
  if tg_op in ('INSERT','UPDATE') and (tg_op = 'INSERT' or new.unit_id is distinct from old.unit_id) then
    perform public.refresh_unit_review_stats(new.unit_id);
  end if;
  return null;
end $$;

create or replace function public.resources_refresh_stats()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('UPDATE','DELETE') then perform public.refresh_unit_resource_stats(old.university_slug, old.unit_code); end if;
  if tg_op = 'INSERT' or (tg_op = 'UPDATE' and (new.university_slug, new.unit_code) is distinct from (old.university_slug, old.unit_code)) then
    perform public.refresh_unit_resource_stats(new.university_slug, new.unit_code);
  end if;
  return null;
end $$;

drop trigger if exists zz_refresh_review_stats on public.reviews;
create trigger zz_refresh_review_stats
  after insert or delete or update of status, unit_id, overall_rating,
    instructional_clarity, difficulty, workload, assessment_fairness, content_clarity, support_access,
    enjoyment, stress, value_for_effort, career_relevance, learning_value, satisfaction
  on public.reviews for each row execute function public.reviews_refresh_stats();

drop trigger if exists zz_refresh_resource_stats on public.resources;
create trigger zz_refresh_resource_stats
  after insert or delete or update of is_approved, university_slug, unit_code, resource_category
  on public.resources for each row execute function public.resources_refresh_stats();

revoke all on function public.refresh_university_stats(text), public.refresh_unit_review_stats(uuid),
  public.refresh_unit_resource_stats(text, text), public.reviews_refresh_stats(), public.resources_refresh_stats()
  from public, anon, authenticated;

-- Backfill from the current data.
select public.refresh_unit_review_stats(id) from public.units;
select public.refresh_unit_resource_stats(university_slug, unit_code)
  from (select distinct university_slug, unit_code from public.resources) r;
select public.refresh_university_stats(slug) from public.universities;

-- Check (should match the live counts):
-- select * from public.university_stats order by university_slug;

-- =================== 20261203000300_vote_search_path.sql ===================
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

-- =================== 20261203000400_username_changes.sql ===================
-- Migration 13 · Usernames can change, at most once every 14 days, plus a live availability check.
--
-- A username is locked for 14 days after it is chosen or changed. The lock is enforced here,
-- in the database, so it holds whatever the browser sends. Existing profiles count from the
-- account's creation date. When a username changes, the student's own named reviews switch
-- to the new byline; anonymous, guest and legacy reviews are never touched.
begin;

alter table public.student_profiles add column if not exists username_changed_at timestamptz;
update public.student_profiles p
   set username_changed_at = coalesce(u.created_at, now())
  from auth.users u
 where u.id = p.user_id and p.username_changed_at is null;
update public.student_profiles set username_changed_at = now() where username_changed_at is null;
alter table public.student_profiles alter column username_changed_at set default now();
alter table public.student_profiles alter column username_changed_at set not null;

-- Students may now update their username (and still university columns). The timestamp is
-- set only by the trigger below.
grant update (username) on public.student_profiles to authenticated;

create or replace function public.student_username_lock() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    new.username_changed_at := now();
    return new;
  end if;
  -- Students have no column grant on username_changed_at, so only this trigger (or the team) moves it.
  if new.username is distinct from old.username then
    if old.username_changed_at > now() - interval '14 days' then
      raise exception 'username_locked'
        using errcode = 'P0001',
              detail = to_char((old.username_changed_at + interval '14 days') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
    end if;
    new.username_changed_at := now();
    -- Keep this student's named bylines in step. Ownership comes from review_owners only.
    update public.reviews r
       set display_name = new.username
      from nightdesk_private.review_owners o
     where o.review_id = r.id and o.owner_id = new.user_id
       and coalesce(r.is_anonymous, false) = false
       and r.display_name is distinct from new.username;
  end if;
  return new;
end $$;
revoke all on function public.student_username_lock() from public, anon, authenticated;

drop trigger if exists student_username_lock on public.student_profiles;
create trigger student_username_lock before insert or update on public.student_profiles
  for each row execute function public.student_username_lock();

-- True when a signed-in student could take this username (their own current one counts as free).
create or replace function public.username_available(candidate text) returns boolean
language sql stable security definer set search_path = '' as $$
  select candidate ~ '^[A-Za-z0-9_]{3,24}$'
     and lower(candidate) not in ('anonymous_student', 'anonymousstudent')
     and not exists (
       select 1 from public.student_profiles p
        where lower(p.username) = lower(candidate)
          and p.user_id is distinct from (select auth.uid()))
$$;
revoke all on function public.username_available(text) from public, anon;
grant execute on function public.username_available(text) to authenticated;

commit;

-- Check: select username, username_changed_at from public.student_profiles limit 5;

