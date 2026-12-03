"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useAccount } from "@/contexts/AccountContext";

type Choice = "like" | "dislike";
type Result = {
  choice: Choice | null;
  likeCount: number;
  dislikeCount: number;
};

export default function VoteButtons({
  kind,
  id,
  likes,
  dislikes,
}: {
  kind: "reviews" | "resources";
  id: string;
  likes?: number | null;
  dislikes?: number | null;
}) {
  const { session } = useAccount();
  const token = session?.access_token;
  const path = usePathname();
  const returnPath = path + (kind === "reviews" ? "#review-" + id : "");
  const endpoint = "/api/" + kind + "/vote";
  const key = kind === "reviews" ? "reviewId" : "resourceId";
  const [vote, setVote] = useState<Result>({
    choice: null,
    likeCount: likes || 0,
    dislikeCount: dislikes || 0,
  });
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [needsSignIn, setNeedsSignIn] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    setMessage("");
    setVote({
      choice: null,
      likeCount: likes || 0,
      dislikeCount: dislikes || 0,
    });
    setBusy(true);
    setNeedsSignIn(false);
    fetch(endpoint + "?" + key + "=" + encodeURIComponent(id), {
        headers: token ? { Authorization: "Bearer " + token } : {},
        signal: abort.signal,
        cache: "no-store",
      })
        .then(async (r) => {
          if (r.ok && !abort.signal.aborted) {
            const result = await r.json();
            if (!abort.signal.aborted) setVote(result);
          } else if (r.status === 401 && !abort.signal.aborted) setNeedsSignIn(true);
        })
        .catch(() => {})
        .finally(() => {
          if (!abort.signal.aborted) setBusy(false);
        });
    return () => abort.abort();
  }, [endpoint, key, id, token, likes, dislikes]);
  async function submit(choice: Choice) {
    if (busy || needsSignIn || vote.choice === choice) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify({ [key]: id, voteType: choice }),
      });
      if (r.status === 401) {
        setNeedsSignIn(true);
        return;
      }
      if (!r.ok) throw Error();
      setVote(await r.json());
    } catch {
      setMessage("Your vote could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="vote-buttons" aria-label="Was this helpful?">
      {(["like", "dislike"] as const).map((choice) => (
        <button
          type="button"
          key={choice}
          aria-pressed={vote.choice === choice}
          disabled={busy || needsSignIn}
          onClick={() => submit(choice)}
        >
          {choice === "like" ? (
            <ThumbsUp size={15} aria-hidden="true" />
          ) : (
            <ThumbsDown size={15} aria-hidden="true" />
          )}
          <span className="vote-label">{choice === "like" ? "Helpful" : "Not helpful"}</span>{" "}
          <span className="vote-count">{choice === "like" ? vote.likeCount : vote.dislikeCount}</span>
        </button>
      ))}
      {needsSignIn && (
        <Link href={"/account/create?next=" + encodeURIComponent(returnPath)}>
          Sign in to vote
        </Link>
      )}
      {message && <span role="status">{message}</span>}
    </div>
  );
}
