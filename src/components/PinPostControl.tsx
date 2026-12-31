"use client";

import { useActionState } from "react";
import { togglePinPostAction } from "@/app/actions";

export function PinPostControl({
  postId,
  isPinned,
}: {
  postId: string;
  isPinned: boolean;
}) {
  const [state, action, pending] = useActionState(togglePinPostAction, null);

  return (
    <>
      {" | "}
      <form action={action} style={{ display: "inline" }}>
        <input type="hidden" name="postId" value={postId} />
        <input type="hidden" name="pin" value={isPinned ? "0" : "1"} />
        <button type="submit" className="subtext-action" disabled={pending}>
          {pending ? (isPinned ? "unpinning..." : "pinning...") : isPinned ? "unpin" : "pin"}
        </button>
      </form>
      {state?.error && (
        <span style={{ color: "var(--chi-red)", marginLeft: 6 }}>
          {state.error}
        </span>
      )}
    </>
  );
}
