"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { useAccount } from "@/contexts/AccountContext";
import { setUnitSaved, unitKey, useSavedUnits } from "@/lib/saved-units";

/** Bookmark corner on a unit card. Only signed-in students see it. */
export default function UnitCardSave({ campus, code, label }: { campus: string; code: string; label: string }) {
  const { session } = useAccount();
  const keys = useSavedUnits(session?.user.id ?? null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<"saved" | "removed" | "failed" | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!session || !keys) return null;
  const saved = keys.has(unitKey(campus, code));

  async function toggle() {
    if (busy) return;
    setBusy(true);
    const ok = await setUnitSaved(campus, code, !saved);
    setBusy(false);
    setToast(ok ? (saved ? "removed" : "saved") : "failed");
  }

  return (
    <>
      <button
        type="button"
        className="unit-card-save"
        onClick={toggle}
        disabled={busy}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${label} from My saves` : `Save ${label} to My saves`}
        title={saved ? "Saved · click to remove" : "Save unit"}
      >
        <Bookmark size={17} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
      </button>
      {toast && (
        <div className="save-toast" role="status">
          <Bookmark size={15} aria-hidden="true" fill={toast === "saved" ? "currentColor" : "none"} />
          {toast === "saved" && <span><strong>{label}</strong> saved</span>}
          {toast === "removed" && <span><strong>{label}</strong> removed</span>}
          {toast === "failed" && <span>Couldn’t update My saves. Try again.</span>}
          {toast !== "failed" && <Link href="/account/saves/units">View My saves</Link>}
        </div>
      )}
    </>
  );
}
