-- Guest helpful/unhelpful votes: one current vote per IP per review or resource.
-- The server passes a salted SHA-256 hash of the visitor's IP (never the raw IP).
-- Guest and account votes share the same like_count / dislike_count columns, so
-- Credits and public counts include both. Only the server (service_role) can vote
-- as a guest. Apply to STAGING first. The app tolerates this migration being absent.
begin;

create table nightdesk_private.guest_votes (
  voter_hash text not null check (voter_hash ~ '^[0-9a-f]{64}$'),
  target_kind text not null check (target_kind in ('reviews','resources')),
  target_id uuid not null,
  choice text not null check (choice in ('like','dislike')),
  voted_at timestamptz not null default now(),
  primary key (voter_hash, target_kind, target_id)
);
revoke all on nightdesk_private.guest_votes from public, anon, authenticated;

create function public.guest_vote(p_voter text, p_kind text, p_id uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  old_choice text;
  new_choice text;
  likes integer;
  dislikes integer;
begin
  if p_voter is null or p_voter !~ '^[0-9a-f]{64}$' then raise invalid_parameter_value; end if;
  if p_action is null or p_action not in ('read','like','dislike','remove_like') then
    raise invalid_parameter_value;
  end if;
  -- Lock the target row first (same order as account_vote) so concurrent votes serialise.
  if p_kind = 'reviews' then
    select coalesce(like_count,0), coalesce(dislike_count,0) into likes, dislikes
      from public.reviews where id = p_id and status = 'approved' for update;
  elsif p_kind = 'resources' then
    select coalesce(like_count,0), coalesce(dislike_count,0) into likes, dislikes
      from public.resources where id = p_id and is_approved for update;
  else
    raise invalid_parameter_value;
  end if;
  if not found then raise no_data_found; end if;

  select choice into old_choice from nightdesk_private.guest_votes
    where voter_hash = p_voter and target_kind = p_kind and target_id = p_id;
  new_choice := case when p_action = 'read' then old_choice
    when p_action = 'remove_like' then nullif(old_choice, 'like') else p_action end;
  if new_choice is distinct from old_choice then
    if new_choice is null then
      delete from nightdesk_private.guest_votes
        where voter_hash = p_voter and target_kind = p_kind and target_id = p_id;
    else
      insert into nightdesk_private.guest_votes(voter_hash, target_kind, target_id, choice)
        values (p_voter, p_kind, p_id, new_choice)
        on conflict (voter_hash, target_kind, target_id)
        do update set choice = excluded.choice, voted_at = now();
    end if;
    likes := greatest(0, likes + coalesce((new_choice='like')::int,0) - coalesce((old_choice='like')::int,0));
    dislikes := greatest(0, dislikes + coalesce((new_choice='dislike')::int,0) - coalesce((old_choice='dislike')::int,0));
    if p_kind = 'reviews' then
      update public.reviews set like_count = likes, dislike_count = dislikes where id = p_id;
    else
      update public.resources set like_count = likes, dislike_count = dislikes where id = p_id;
    end if;
  end if;
  return jsonb_build_object('choice', new_choice, 'likeCount', likes, 'dislikeCount', dislikes);
end $$;
revoke all on function public.guest_vote(text,text,uuid,text) from public, anon, authenticated;
grant execute on function public.guest_vote(text,text,uuid,text) to service_role;

commit;

-- Rollback:
-- drop function public.guest_vote(text,text,uuid,text); drop table nightdesk_private.guest_votes;
