"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface UpvoteButtonProps {
  postId: string;
  initialPoints: number;
  initialUpvoted: boolean;
  isOwn?: boolean;
  onPointsChange?: (points: number) => void;
}

export function UpvoteButton({
  postId,
  initialPoints,
  initialUpvoted,
  isOwn = false,
  onPointsChange,
}: UpvoteButtonProps) {
  const router = useRouter();
  const [upvoted, setUpvoted] = useState(isOwn ? true : initialUpvoted);
  const [points, setPoints] = useState(initialPoints);
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (busy || isOwn) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${postId}/upvote`, {
        method: "POST",
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { upvoted: boolean; points: number };
        setUpvoted(data.upvoted);
        setPoints(data.points);
        onPointsChange?.(data.points);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isOwn || busy}
      className={`vote-btn ${upvoted ? "voted" : ""} ${isOwn ? "own-post" : ""}`}
      title={
        isOwn
          ? `Your post (${points} pt${points === 1 ? "" : "s"})`
          : upvoted
            ? `Remove upvote (${points} pt${points === 1 ? "" : "s"})`
            : "Upvote"
      }
      aria-label={isOwn ? "Your post" : upvoted ? "Remove upvote" : "Upvote"}
    >
      ▲
    </button>
  );
}
