"use client";

import { useState } from "react";

interface UpvoteButtonProps {
  postId: string;
  initialPoints: number;
  initialUpvoted: boolean;
  onPointsChange?: (points: number) => void;
}

export function UpvoteButton({
  postId,
  initialPoints,
  initialUpvoted,
  onPointsChange,
}: UpvoteButtonProps) {
  const [upvoted, setUpvoted] = useState(initialUpvoted);
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${postId}/upvote`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { upvoted: boolean; points: number };
        setUpvoted(data.upvoted);
        onPointsChange?.(data.points);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`vote-btn ${upvoted ? "voted" : ""}`}
      title={upvoted ? `Remove upvote (${initialPoints} pts)` : "Upvote"}
      aria-label={upvoted ? "Remove upvote" : "Upvote"}
    >
      ▲
    </button>
  );
}
