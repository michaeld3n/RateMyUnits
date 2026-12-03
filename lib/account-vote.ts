import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

type Kind = "reviews" | "resources";
type Action = "read" | "like" | "dislike" | "remove_like";

// Signed-in students vote through account_vote() (one vote per account).
// Guests vote through guest_vote() (one vote per IP), keyed by a salted hash of the
// IP so the raw address is never stored. Both update the same public counts.
export async function accountVote(request: Request, kind: Kind, preset?: Action) {
  const auth = request.headers.get("Authorization");
  const error = (message: string, status: number) =>
    NextResponse.json({ error: message }, { status });
  const key = kind === "reviews" ? "reviewId" : "resourceId";
  const params =
    request.method === "GET"
      ? Object.fromEntries(new URL(request.url).searchParams)
      : await request.json().catch(() => null);
  const id = params?.[key];
  const action: Action | undefined = preset ?? params?.voteType;
  if (
    typeof id !== "string" ||
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
    (!preset && !["like", "dislike"].includes(action as string))
  )
    return error("Invalid vote data.", 400);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon) return error("Voting is unavailable.", 503);

  let result;
  if (auth?.startsWith("Bearer ")) {
    // PostgREST verifies the bearer token and supplies auth.uid() to the RPC.
    const db = createClient(url, anon, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    result = await db.rpc("account_vote", { p_kind: kind, p_id: id, p_action: action });
    if (result.error && (result.status === 401 || result.error.code === "42501"))
      return error("Sign in to vote.", 401);
  } else {
    const ip = clientIp(request);
    if (!service || !ip) return error("Sign in to vote.", 401);
    const voter = createHash("sha256")
      .update((process.env.VOTE_HASH_SALT || service) + "|" + ip)
      .digest("hex");
    const db = createClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    result = await db.rpc("guest_vote", { p_voter: voter, p_kind: kind, p_id: id, p_action: action });
    // Before the guest-votes migration is applied, fall back to the old behaviour.
    if (result.error?.code === "PGRST202" || result.error?.code === "42883")
      return error("Sign in to vote.", 401);
  }

  const { data, error: dbError } = result;
  if (dbError) {
    if (dbError.code === "P0002") return error("Item unavailable.", 404);
    // Log the database reason (no user data) so a failing trigger or grant shows in the Netlify function log.
    console.error("vote failed", kind, dbError.code, dbError.message);
    return error("Voting is temporarily unavailable.", 503);
  }
  return NextResponse.json(
    {
      success: true,
      [key]: id,
      ...data,
      voteType: data.choice,
      newCount: action === "dislike" ? data.dislikeCount : data.likeCount,
      ...(preset === "like" || preset === "remove_like"
        ? { message: preset === "like" ? "Like added successfully" : "Like removed successfully" }
        : {}),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

// Netlify sets x-nf-client-connection-ip; fall back to the standard proxy headers.
function clientIp(request: Request) {
  const h = request.headers;
  const ip =
    h.get("x-nf-client-connection-ip") ||
    h.get("x-forwarded-for")?.split(",")[0] ||
    h.get("x-real-ip") ||
    "";
  return ip.trim().slice(0, 64);
}
