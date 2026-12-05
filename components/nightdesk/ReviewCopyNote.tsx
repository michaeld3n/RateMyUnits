"use client";
import { useEffect, useState } from "react";

type Status = "sent" | "failed" | "none" | null;

/** Says whether the review copy email went out, using what the review form stored. */
export default function ReviewCopyNote() {
  const [status, setStatus] = useState<Status>(null);
  useEffect(() => {
    try {
      // Reading browser storage after mount; the page itself is static.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus((sessionStorage.getItem("rmu-review-copy") as Status) ?? "none");
      sessionStorage.removeItem("rmu-review-copy");
    } catch {
      setStatus("none");
    }
  }, []);

  if (status === null || status === "none") return null;
  const sent = status === "sent";
  return (
    <div className={`done-note ${sent ? "tone-blue" : "tone-amber"}`} role="status">
      <span aria-hidden="true">{sent ? "📧" : "⚠️"}</span>
      <div>
        <strong>{sent ? "Check your email" : "We couldn’t send your copy"}</strong>
        <p>
          {sent
            ? "A copy of your review and its review code is on its way. It can take a few minutes, and may land in spam or promotions."
            : "Your review was saved and is waiting for moderation, but the email copy didn’t go out. Nothing else is needed from you."}
        </p>
      </div>
    </div>
  );
}
