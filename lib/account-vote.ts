import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

type Kind = "reviews" | "resources";
export async function accountVote(
  request: Request,
  kind: Kind,
  preset?: "read" | "like" | "remove_like",
) {
  const auth = request.headers.get("Authorization");
  const error = (message: string, status: number) =>
    NextResponse.json({ error: message }, { status });
  if (!auth?.startsWith("Bearer ")) return error("Sign in to vote.", 401);
  const key = kind === "reviews" ? "reviewId" : "resourceId";
  const params =
    request.method === "GET"
      ? Object.fromEntries(new URL(request.url).searchParams)
      : await request.json().catch(() => null);
  const id = params?.[key];
  const action = preset ?? params?.voteType;
  if (
    typeof id !== "string" ||
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
    (!preset && !["like", "dislike"].includes(action))
  )
    return error("Invalid vote data.", 400);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return error("Voting is unavailable.", 503);
  // PostgREST verifies the bearer token and supplies auth.uid() to the RPC.
  const db = createClient(url, anon, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const {
    data,
    error: dbError,
    status,
  } = await db.rpc("account_vote", {
    p_kind: kind,
    p_id: id,
    p_action: action,
  });
  if (dbError) {
    if (status === 401 || dbError.code === "42501")
      return error("Sign in to vote.", 401);
    if (dbError.code === "P0002") return error("Item unavailable.", 404);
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
        ? {
            message:
              preset === "like"
                ? "Like added successfully"
                : "Like removed successfully",
          }
        : {}),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
