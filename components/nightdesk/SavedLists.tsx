"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Bookmark, FileText, Undo2, X } from "lucide-react";
import { studentAuth } from "@/lib/student-auth";
import { allUniversities } from "@/lib/universities";

// My saves. Saves live in private tables (nightdesk_private.saved_units and
// saved_resources); the browser reads and changes them only through the signed-in
// functions my_saved_units(), my_saved_resources(), set_unit_saved() and
// set_resource_saved(). Nobody else can see what an account saved.

type Kind = "units" | "resources";
type Row = { id: string; unit_code: string; university_slug: string; title?: string; saved_at: string };
type CatalogueUnit = { id: string; code: string; displayCode?: string; name: string };
type ResourceInfo = { id: string; resource_category: string | null; resource_type: string | null; like_count: number | null };

const CATEGORY_LABEL: Record<string, string> = {
  general_notes: "Notes",
  assignments: "Assignment",
  exams: "Exam",
  quizzes: "Quiz",
  practicals: "Practical",
};
const uniName = (slug: string) => allUniversities.find((u) => u.slug === slug)?.name ?? slug.toUpperCase();

function savedAgo(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "Saved today";
  if (days === 1) return "Saved yesterday";
  if (days < 30) return `Saved ${days} days ago`;
  return "Saved " + new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
}

/** Saved rows plus the unit names (from the cached per-university catalogue). */
function useSaved(kind: Kind) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [units, setUnits] = useState<Record<string, CatalogueUnit>>({});
  const [resources, setResources] = useState<Record<string, ResourceInfo>>({});

  useEffect(() => {
    let active = true;
    studentAuth
      ?.rpc(kind === "units" ? "my_saved_units" : "my_saved_resources")
      .then(({ data, error }) => {
        if (!active) return;
        setFailed(!!error);
        setRows(error ? null : ((data ?? []) as Row[]));
      });
    return () => {
      active = false;
    };
  }, [kind, attempt]);

  // Unit names: one cached request per university that appears in the list.
  useEffect(() => {
    if (!rows?.length) return;
    const campuses = [...new Set(rows.map((r) => r.university_slug))];
    Promise.all(
      campuses.map((slug) =>
        fetch("/api/catalogue/units/" + encodeURIComponent(slug))
          .then((r) => (r.ok ? r.json() : []))
          .then((list: CatalogueUnit[]) => list.map((u) => [slug + ":" + u.code, u] as const))
          .catch(() => []),
      ),
    ).then((pairs) => setUnits(Object.fromEntries(pairs.flat())));
  }, [rows]);

  // Resource category and helpful votes (public columns).
  useEffect(() => {
    if (kind !== "resources" || !rows?.length || !studentAuth) return;
    studentAuth
      .from("resources")
      .select("id,resource_category,resource_type,like_count")
      .in("id", rows.map((r) => r.id))
      .then(({ data }) => setResources(Object.fromEntries((data ?? []).map((r) => [r.id, r as ResourceInfo]))));
  }, [kind, rows]);

  return { rows, failed, retry: () => (setFailed(false), setAttempt((n) => n + 1)), units, resources };
}

function SavedRow({
  kind,
  row,
  unit,
  resource,
}: {
  kind: Kind;
  row: Row;
  unit?: CatalogueUnit;
  resource?: ResourceInfo;
}) {
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const unitPath = `/university/${row.university_slug}/unit/${unit?.id ?? row.unit_code.toLowerCase()}`;
  const href = kind === "units" ? unitPath : `${unitPath}/resources/${row.id}`;
  const code = unit?.displayCode ?? row.unit_code.replace(/-[A-Z]+$/, "");

  async function setSaved(save: boolean) {
    if (!studentAuth || busy) return;
    setBusy(true);
    setError("");
    const { error } =
      kind === "units"
        ? await studentAuth.rpc("set_unit_saved", { target_campus: row.university_slug, target_code: row.unit_code, should_save: save })
        : await studentAuth.rpc("set_resource_saved", { target_resource: row.id, should_save: save });
    setBusy(false);
    if (error) setError("Couldn't update. Try again.");
    else setRemoved(!save);
  }

  if (removed)
    return (
      <li className="saved-row is-removed">
        <span>
          Removed <strong>{kind === "units" ? code : row.title}</strong>
        </span>
        <button type="button" onClick={() => setSaved(true)} disabled={busy}>
          <Undo2 size={15} aria-hidden="true" /> Undo
        </button>
      </li>
    );

  const category = resource?.resource_category ? CATEGORY_LABEL[resource.resource_category] ?? resource.resource_category : null;
  return (
    <li className="saved-row">
      <Link href={href}>
        {kind === "units" ? <BookOpen aria-hidden="true" size={18} /> : <FileText aria-hidden="true" size={18} />}
        <span>
          <strong>{kind === "units" ? unit?.name ?? code : row.title}</strong>
          <small>
            {kind === "units"
              ? `${code} · ${uniName(row.university_slug)}`
              : [code, category, resource?.like_count ? `${resource.like_count} helpful` : null, uniName(row.university_slug)]
                  .filter(Boolean)
                  .join(" · ")}
            {" · "}
            {savedAgo(row.saved_at)}
          </small>
        </span>
      </Link>
      <button
        type="button"
        className="saved-remove"
        onClick={() => setSaved(false)}
        disabled={busy}
        aria-label={`Remove ${kind === "units" ? code : row.title} from My saves`}
        title="Remove from My saves"
      >
        <X size={16} aria-hidden="true" />
      </button>
      {error && <small role="status" className="saved-error">{error}</small>}
    </li>
  );
}

/** One saved list. `limit` shows a preview with a link to the full page. */
export function SavedList({ kind, limit }: { kind: Kind; limit?: number }) {
  const { rows, failed, retry, units, resources } = useSaved(kind);
  const [campus, setCampus] = useState("all");
  const campuses = useMemo(() => [...new Set((rows ?? []).map((r) => r.university_slug))], [rows]);
  const shown = (rows ?? []).filter((r) => campus === "all" || r.university_slug === campus);
  const visible = limit ? shown.slice(0, limit) : shown;
  const title = kind === "units" ? "Saved units" : "Saved resources";
  const fullPage = `/account/saves/${kind}`;

  return (
    <section className="nd-panel saves-group" aria-labelledby={`saved-${kind}`}>
      <div className="saves-head">
        <h2 id={`saved-${kind}`}>
          {title}
          {rows && <span className="saves-count">{rows.length}</span>}
        </h2>
        {!limit && campuses.length > 1 && (
          <select aria-label="Filter by university" value={campus} onChange={(e) => setCampus(e.target.value)}>
            <option value="all">All universities</option>
            {campuses.map((c) => (
              <option key={c} value={c}>{uniName(c)}</option>
            ))}
          </select>
        )}
      </div>
      {failed ? (
        <p role="status">
          Couldn&apos;t load your {title.toLowerCase()}.{" "}
          <button type="button" className="resource-save" onClick={retry}>Try again</button>
        </p>
      ) : !rows ? (
        <p aria-busy="true">Loading…</p>
      ) : !rows.length ? (
        <div className="saves-empty">
          <Bookmark aria-hidden="true" size={20} />
          <p>
            {kind === "units"
              ? "Nothing saved yet. Press Save unit on any unit page to keep it here."
              : "Nothing saved yet. Press Save resource on any study resource to keep it here."}
          </p>
          <Link href="/universities">Browse universities</Link>
        </div>
      ) : (
        <>
          <ul className="saved-rows">
            {visible.map((row) => (
              <SavedRow
                key={row.id}
                kind={kind}
                row={row}
                unit={units[row.university_slug + ":" + row.unit_code]}
                resource={resources[row.id]}
              />
            ))}
          </ul>
          {limit && rows.length > limit && (
            <Link className="saves-all" href={fullPage}>
              See all {rows.length} {kind} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
          {limit && rows.length <= limit && (
            <Link className="saves-all" href={fullPage}>
              Open {title.toLowerCase()} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </>
      )}
    </section>
  );
}
