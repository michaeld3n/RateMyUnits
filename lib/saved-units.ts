"use client";
import { useEffect, useSyncExternalStore } from "react";
import { studentAuth } from "@/lib/student-auth";

// One shared copy of the signed-in student's saved units, so a page full of unit
// cards makes a single my_saved_units() call instead of one per card. Saves are
// keyed by the Supabase Auth user ID (auth.uid()) inside the database functions;
// the browser never sends a user ID, username or email.

type State = { user: string | null; keys: Set<string> | null; failed: boolean };
let state: State = { user: null, keys: null, failed: false };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  emit();
};

export const unitKey = (campus: string, code: string) => campus + ":" + code;

function load(user: string) {
  if (state.user === user && (state.keys || loading)) return;
  state = { user, keys: null, failed: false };
  if (!studentAuth) return;
  loading = Promise.resolve(
    studentAuth.rpc("my_saved_units").then(({ data, error }) => {
      if (state.user !== user) return;
      if (error) set({ failed: true });
      else set({ keys: new Set((data ?? []).map((r: { university_slug: string; unit_code: string }) => unitKey(r.university_slug, r.unit_code))) });
    }),
  ).finally(() => {
    loading = null;
  });
}

/** Keep the shared list in step after a save made elsewhere (for example the unit page). */
export function markUnitSaved(campus: string, code: string, saved: boolean) {
  if (!state.keys) return;
  const keys = new Set(state.keys);
  if (saved) keys.add(unitKey(campus, code));
  else keys.delete(unitKey(campus, code));
  set({ keys });
}

/** Save or remove a unit. Resolves to false if the database refused. */
export async function setUnitSaved(campus: string, code: string, saved: boolean) {
  if (!studentAuth) return false;
  markUnitSaved(campus, code, saved);
  const { error } = await studentAuth.rpc("set_unit_saved", { target_campus: campus, target_code: code, should_save: saved });
  if (error) markUnitSaved(campus, code, !saved);
  return !error;
}

/** The saved-unit keys for this account: null while loading or signed out. */
export function useSavedUnits(user: string | null) {
  useEffect(() => {
    if (user) load(user);
  }, [user]);
  const snapshot = useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => state,
  );
  return user && snapshot.user === user ? snapshot.keys : null;
}
