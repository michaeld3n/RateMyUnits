begin;
create table if not exists public.account_votes (
  owner_id uuid not null references auth.users(id) on delete cascade,
  target_kind text not null check (target_kind in ('reviews','resources')),
  target_id uuid not null,
  choice text not null check (choice in ('like','dislike')),
  primary key (owner_id,target_kind,target_id)
);
alter table public.account_votes enable row level security;
revoke all on public.account_votes from public, anon, authenticated;

-- Public clients can read the counters. Only the transaction below and trusted
-- backend roles can modify them. Submissions use the existing server handlers.
revoke update on public.reviews, public.resources from public, anon, authenticated;
-- Retire writes through the IP-based ledgers while preserving their history.
do $$
begin
  if to_regclass('public.review_votes') is not null then
    revoke insert,update,delete on public.review_votes from public,anon,authenticated;
  end if;
  if to_regclass('public.review_likes') is not null then
    revoke insert,update,delete on public.review_likes from public,anon,authenticated;
  end if;
end $$;
create or replace function public.account_vote(p_kind text, p_id uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  old_choice text;
  new_choice text;
  likes integer;
  dislikes integer;
begin
  if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then
    raise insufficient_privilege;
  end if;
  if p_action is null or p_action not in ('read','like','dislike','remove_like') then
    raise invalid_parameter_value;
  end if;
  -- Lock the target before reading the ledger, including when the voter is new.
  if p_kind = 'reviews' then
    select coalesce(like_count,0), coalesce(dislike_count,0) into likes, dislikes
      from public.reviews where id=p_id and status='approved' for update;
  elsif p_kind = 'resources' then
    select coalesce(like_count,0), coalesce(dislike_count,0) into likes, dislikes
      from public.resources where id=p_id and is_approved for update;
  else
    raise invalid_parameter_value;
  end if;
  if not found then raise no_data_found; end if;

  select choice into old_choice from public.account_votes
    where owner_id=actor and target_kind=p_kind and target_id=p_id;
  new_choice := case when p_action='read' then old_choice
    when p_action='remove_like' then nullif(old_choice,'like') else p_action end;
  if new_choice is distinct from old_choice then
    if new_choice is null then
      delete from public.account_votes where owner_id=actor and target_kind=p_kind and target_id=p_id;
    else
      insert into public.account_votes values(actor,p_kind,p_id,new_choice)
        on conflict(owner_id,target_kind,target_id) do update set choice=excluded.choice;
    end if;
    likes := greatest(0,likes + coalesce((new_choice='like')::int,0) - coalesce((old_choice='like')::int,0));
    dislikes := greatest(0,dislikes + coalesce((new_choice='dislike')::int,0) - coalesce((old_choice='dislike')::int,0));
    if p_kind='reviews' then
      update public.reviews set like_count=likes, dislike_count=dislikes where id=p_id;
    else
      update public.resources set like_count=likes, dislike_count=dislikes where id=p_id;
    end if;
  end if;
  return jsonb_build_object('choice',new_choice,'likeCount',likes,'dislikeCount',dislikes);
end $$;
revoke all on function public.account_vote(text,uuid,text) from public, anon;
grant execute on function public.account_vote(text,uuid,text) to authenticated;
commit;
