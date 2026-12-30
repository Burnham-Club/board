"use client";

import { useActionState, useState } from "react";
import { deletePostAction } from "@/app/actions";

export function DeletePostControl({ postId }: { postId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState(deletePostAction, null);

  return (
    <>
      {" | "}
      {confirming ? (
        <form action={action} style={{ display: "inline" }}>
          <input type="hidden" name="postId" value={postId} />
          <button
            type="submit"
            className="subtext-action delete-confirm"
            disabled={pending}
          >
            {pending ? "deleting..." : "confirm delete"}
          </button>
          {" / "}
          <button
            type="button"
            className="subtext-action"
            onClick={() => setConfirming(false)}
          >
            cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          className="subtext-action"
          onClick={() => setConfirming(true)}
        >
          delete
        </button>
      )}
      {state?.error && (
        <span style={{ color: "var(--chi-red)", marginLeft: 6 }}>
          {state.error}
        </span>
      )}
    </>
  );
}
