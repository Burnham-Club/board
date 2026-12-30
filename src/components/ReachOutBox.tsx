"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { reachOutAction } from "@/app/actions";

interface ReachOutBoxProps {
  recipientId: string;
  recipientHandle: string;
  recipientPublicSignal?: string;
  postId?: string;
  postTitle?: string;
  defaultOpen?: boolean;
  buttonLabel?: string;
  profileComplete: boolean;
  returnPath?: string;
}

export function ReachOutBox({
  recipientId,
  recipientHandle,
  recipientPublicSignal,
  postId,
  postTitle,
  defaultOpen = false,
  buttonLabel = "reach out",
  profileComplete,
  returnPath = "/",
}: ReachOutBoxProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [note, setNote] = useState("");
  const [state, formAction, pending] = useActionState(reachOutAction, null);

  if (!open) {
    return (
      <button
        type="button"
        className="subtext-action"
        onClick={() => setOpen(true)}
      >
        {buttonLabel}
      </button>
    );
  }

  if (!profileComplete) {
    return (
      <div className="hn-banner">
        Complete your profile before reaching out.{" "}
        <Link
          href={`/profile?next=${encodeURIComponent(returnPath)}`}
          className="accent-link"
        >
          <strong>edit profile</strong>
        </Link>
      </div>
    );
  }

  return (
    <div className="inline-box">
      <div
        className="action-row"
        style={{ justifyContent: "space-between", marginTop: 0, marginBottom: 6 }}
      >
        <strong>
          to {recipientHandle}
          {postTitle ? ` — ${postTitle.slice(0, 60)}` : ""}
        </strong>
        <button
          type="button"
          className="subtext-action"
          onClick={() => setOpen(false)}
        >
          close
        </button>
      </div>

      {recipientPublicSignal && (
        <div className="form-hint" style={{ marginBottom: 6 }}>
          signal: <code>{recipientPublicSignal}</code>
        </div>
      )}

      {state?.ok ? (
        <div className="notice" style={{ marginBottom: 0 }}>
          {state.ok}
        </div>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="recipientId" value={recipientId} />
          {postId && <input type="hidden" name="postId" value={postId} />}
          {state?.error && <div className="notice-err">{state.error}</div>}
          <div className="form-hint" style={{ marginBottom: 4 }}>
            Shares your name, handle, and email with {recipientHandle} so they
            can reply directly.
          </div>
          <textarea
            name="note"
            rows={3}
            required
            minLength={1}
            maxLength={2000}
            className="hn-input-lg"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="action-row">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={pending}
            >
              {pending ? "sending..." : "send"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
