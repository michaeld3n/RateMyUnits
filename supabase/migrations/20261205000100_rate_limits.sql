-- Migration 15 · Rate limits for review, resource and contact submissions.
--   The submit routes call take_rate_limit() with the service role key before
--   doing any work. Each call records one hit; once a key has used its allowance
--   inside the window the call returns false and the route answers 429.
--   Keys are the signed-in account ID or a salted hash of the visitor's IP
--   address, never the raw address. Hits older than a day are deleted.
--   Until this runs, the routes fall back to a per-server memory limit.
-- Safe to run more than once. Apply to STAGING first, then production.
begin;

create schema if not exists nightdesk_private;

create table if not exists nightdesk_private.rate_limit_hits (
  bucket text not null,
  key text not null,
  hit_at timestamptz not null default now()
);
create index if not exists rate_limit_hits_lookup on nightdesk_private.rate_limit_hits (bucket, key, hit_at);
create index if not exists rate_limit_hits_age on nightdesk_private.rate_limit_hits (hit_at);
alter table nightdesk_private.rate_limit_hits enable row level security;
revoke all on nightdesk_private.rate_limit_hits from public, anon, authenticated;

create or replace function public.take_rate_limit(p_bucket text, p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  used integer;
begin
  -- One caller at a time per key, so two quick requests cannot both take the last slot.
  perform pg_advisory_xact_lock(hashtext(p_bucket || ':' || p_key));

  if random() < 0.02 then
    delete from nightdesk_private.rate_limit_hits where hit_at < now() - interval '1 day';
  end if;

  select count(*) into used
    from nightdesk_private.rate_limit_hits
   where bucket = p_bucket and key = p_key
     and hit_at > now() - make_interval(secs => p_window_seconds);

  if used >= p_max then
    return false;
  end if;

  insert into nightdesk_private.rate_limit_hits (bucket, key) values (p_bucket, p_key);
  return true;
end;
$$;

revoke execute on function public.take_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.take_rate_limit(text, text, integer, integer) to service_role;

commit;
