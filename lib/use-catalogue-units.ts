"use client";
import { useEffect, useState, type RefObject } from "react";
import type { Unit } from "@/lib/units-data";

// Loads one university's (or one degree's) units from /api/catalogue/units.
// With `nearRef`, the request waits until that element is within ~800px of the
// screen, so visitors who never scroll to the unit list never download it.
export function useCatalogueUnits({
  university,
  degree,
  nearRef,
}: {
  university: string;
  degree?: string;
  nearRef?: RefObject<Element | null>;
}) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [wanted, setWanted] = useState(!nearRef);

  useEffect(() => {
    if (wanted || !nearRef?.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setWanted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(nearRef.current);
    return () => observer.disconnect();
  }, [wanted, nearRef]);

  useEffect(() => {
    if (!wanted) return;
    const abort = new AbortController();
    const query = new URLSearchParams({ university, ...(degree ? { degree } : {}) });
    fetch("/api/catalogue/units?" + query, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Unit[]) => {
        setUnits(data);
        setLoaded(true);
      })
      .catch(() => {
        if (!abort.signal.aborted) setLoaded(true);
      });
    return () => abort.abort();
  }, [wanted, university, degree]);

  return { units, loaded };
}
