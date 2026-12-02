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
