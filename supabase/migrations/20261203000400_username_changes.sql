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
