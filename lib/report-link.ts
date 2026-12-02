// Builds a /contact link that opens the "Report" topic with the item already filled in,
// so the team knows exactly which review or resource is being reported.
export function reportHref({
  kind,
  unitCode,
  path,
  byline,
  excerpt,
}: {
  kind: "review" | "resource";
  unitCode: string;
  path: string; // site path of the item, e.g. /university/usyd/unit/buss1030#review-<id>
  byline?: string;
  excerpt?: string | null;
}) {
  const short = (excerpt || "").replace(/\s+/g, " ").trim().slice(0, 240);
  const message = [
    `I'd like to report this ${kind}.`,
    "",
    `Unit: ${unitCode}`,
    `Link: https://ratemyunits.com${path}`,
    byline ? `Posted by: ${byline}` : "",
    short ? `Content: "${short}${(excerpt || "").length > 240 ? "…" : ""}"` : "",
    "",
    "Reason for reporting: ",
  ]
    .filter((line, i, all) => line !== "" || all[i - 1] !== "")
    .join("\n");
  const params = new URLSearchParams({
    topic: "report",
    subject: `Report: ${unitCode} ${kind}`,
    message,
  });
  return `/contact?${params}`;
}
