import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Guests omit Authorization. A supplied credential must verify before any write.
export async function submissionOwner(request: Request, db: SupabaseClient) {
  const header = request.headers.get("authorization");
  if (header === null) return null;
  const token = /^Bearer (\S+)$/i.exec(header)?.[1];
  if (token) {
    const {data, error} = await db.auth.getUser(token);
    if (!error && data.user && !data.user.is_anonymous) return data.user.id;
  }
  return NextResponse.json({error:"Your session expired. Sign in again or sign out to continue as a guest."},{status:401});
}

// A guest may not post under a name that belongs to a student account.
// Returns a response to send back when the name is taken or the check fails, otherwise null.
export async function guestNameCheck(db: SupabaseClient, name: string | null | undefined) {
  const trimmed = name?.trim();
  if (!trimmed || trimmed.toLowerCase() === "anonymous student") return null;
  const taken = await db
    .from("student_profiles")
    .select("user_id")
    .ilike("username", trimmed.replace(/[\\%_]/g, "\\$&"))
    .limit(1);
  if (taken.error) return NextResponse.json({error:"Account service unavailable."},{status:503});
  if (taken.data.length)
    return NextResponse.json({error:"That name belongs to a RateMyUnits account. Sign in to use it, or choose another name."},{status:409});
  return null;
}

/** The public name for a signed-in student's post: their username, or Anonymous Student. */
export async function ownerDisplayName(db: SupabaseClient, owner: string, anonymous: boolean) {
  if (anonymous) return "Anonymous Student";
  const profile = await db.from("student_profiles").select("username").eq("user_id", owner).maybeSingle();
  if (profile.error) return null;
  return profile.data?.username ?? "Anonymous Student";
}
