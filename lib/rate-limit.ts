import { createHash } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// How many submissions one account or one IP address may make per window.
// Campus Wi-Fi can put many students behind one address, so the IP limits are
// generous; signed-in students are counted by account instead.
const LIMITS = {
  review: { max: 8, windowSeconds: 60 * 60 },
  resource: { max: 10, windowSeconds: 60 * 60 },
  contact: { max: 5, windowSeconds: 60 * 60 },
} as const;
export type RateLimitBucket = keyof typeof LIMITS;

// Used only when the database check is unavailable (for example before migration 15).
// Netlify runs several server instances, so this is a backstop, not the real limit.
const memory = new Map<string, number[]>();

function clientIp(request: Request) {
  return (
    request.headers.get("x-nf-client-connection-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function limitKey(request: Request, owner: string | null | undefined) {
  if (owner) return "user:" + owner;
  const salt = process.env.RATE_LIMIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return "ip:" + createHash("sha256").update(salt + clientIp(request)).digest("hex").slice(0, 32);
}

function takeFromMemory(id: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const recent = (memory.get(id) ?? []).filter((t) => now - t < windowSeconds * 1000);
  if (recent.length >= max) {
    memory.set(id, recent);
    return false;
  }
  recent.push(now);
  memory.set(id, recent);
  if (memory.size > 5000) memory.clear();
  return true;
}

/** Returns a 429 response when the caller is over the limit, otherwise null. */
export async function rateLimit(request: Request, bucket: RateLimitBucket, owner?: string | null) {
  const { max, windowSeconds } = LIMITS[bucket];
  const key = limitKey(request, owner);
  let allowed: boolean | null = null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceKey) {
    const db = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const { data, error } = await db.rpc("take_rate_limit", {
      p_bucket: bucket,
      p_key: key,
      p_max: max,
      p_window_seconds: windowSeconds,
    });
    if (error) console.warn("[rate-limit] database check unavailable, using memory:", error.message);
    else allowed = data === true;
  }
  if (allowed === null) allowed = takeFromMemory(bucket + ":" + key, max, windowSeconds);
  if (allowed) return null;

  return NextResponse.json(
    { error: "You’ve sent a lot in a short time. Please wait a while and try again." },
    { status: 429, headers: { "Retry-After": String(windowSeconds) } },
  );
}
