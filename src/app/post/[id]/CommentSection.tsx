"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { createCommentAction, deleteCommentAction } from "@/app/actions";
import {
  buildCommentTree,
  countCommentSubtree,
  type CommentTreeNode,
} from "@/lib/comments";
import { timeAgo } from "@/lib/format";
import type { PostComment } from "@/lib/types";

interface CommentSectionProps {
  postId: string;
  viewerId: string;
  isAdmin: boolean;
  comments: PostComment[];
  profileComplete: boolean;
}

function ReplyForm({
  postId,
  parentId,
  onCancel,
}: {
  postId: string;
  parentId: string;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createCommentAction,
    null
  );
  const [body, setBody] = useState("");

  return (
    <form action={formAction} style={{ marginTop: 8 }}>
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="parentId" value={parentId} />
      {state?.error && <div className="notice-err">{state.error}</div>}
      <textarea
        name="body"
        rows={4}
        required
        minLength={1}
        maxLength={4000}
        className="comment-textarea"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="action-row">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "posting..." : "reply"}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          cancel
        </button>
      </div>
    </form>
  );
}

function CommentBranch({
  node,
  postId,
  viewerId,
  isAdmin,
  profileComplete,
}: {
  node: CommentTreeNode;
  postId: string;
  viewerId: string;
  isAdmin: boolean;
  profileComplete: boolean;
}) {
  const router = useRouter();
  const isOwnComment = node.author_id === viewerId;
  const canDelete = isOwnComment || isAdmin;
  const [replyOpen, setReplyOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [upvoted, setUpvoted] = useState(
    isOwnComment ? true : node.viewer_upvoted
  );
  const [voteBusy, setVoteBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteCommentAction,
    null
  );

  const subtreeCount = countCommentSubtree(node);

  async function handleVote() {
    if (voteBusy || isOwnComment) return;
    setVoteBusy(true);
    try {
      const res = await fetch(`/api/comments/${node.id}/upvote`, {
        method: "POST",
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { upvoted: boolean };
        setUpvoted(data.upvoted);
        router.refresh();
      }
    } finally {
      setVoteBusy(false);
    }
  }

  return (
    <div className="comment-item">
      <div className="comment-grid">
        <div className="comment-vote-col">
          {!collapsed && (
            <button
              type="button"
              onClick={handleVote}
              disabled={isOwnComment || voteBusy}
              className={`vote-btn comment-vote-btn ${upvoted ? "voted" : ""} ${
                isOwnComment ? "own-post" : ""
              }`}
              title={
                isOwnComment
                  ? "Your comment"
                  : upvoted
                    ? "Remove upvote"
                    : "Upvote comment"
              }
              aria-label={
                isOwnComment
                  ? "Your comment"
                  : upvoted
                    ? "Remove upvote"
                    : "Upvote comment"
              }
            >
              ▲
            </button>
          )}
        </div>

        <div className="comment-content">
          <div className="comment-meta">
            <Link
              href={`/u/${node.author_handle}`}
              className={node.author_is_admin ? "admin-handle" : undefined}
            >
              {node.author_handle}
            </Link>{" "}
            {timeAgo(node.created_at)}
            {!isOwnComment && upvoted && !collapsed && (
              <>
                {" | "}
                <button
                  type="button"
                  className="comment-meta-btn"
                  disabled={voteBusy}
                  onClick={handleVote}
                >
                  unvote
                </button>
              </>
            )}
            {canDelete && !collapsed && (
              <>
                {" | "}
                {confirmDelete ? (
                  <form action={deleteAction} style={{ display: "inline" }}>
                    <input type="hidden" name="commentId" value={node.id} />
                    <input type="hidden" name="postId" value={postId} />
                    <button
                      type="submit"
                      className="comment-meta-btn delete-confirm"
                      disabled={deletePending}
                    >
                      {deletePending ? "deleting..." : "confirm delete"}
                    </button>
                    {" / "}
                    <button
                      type="button"
                      className="comment-meta-btn"
                      onClick={() => setConfirmDelete(false)}
                    >
                      cancel
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="comment-meta-btn"
                    onClick={() => setConfirmDelete(true)}
                  >
                    delete
                  </button>
                )}
              </>
            )}{" "}
            <button
              type="button"
              className="comment-toggle-btn"
              onClick={() => setCollapsed((v) => !v)}
              aria-expanded={!collapsed}
              title={collapsed ? "Expand thread" : "Collapse thread"}
            >
              {collapsed ? `[+${subtreeCount} more]` : "[–]"}
            </button>
          </div>

          {!collapsed && (
            <>
              {deleteState?.error && (
                <div className="notice-err" style={{ marginTop: 4 }}>
                  {deleteState.error}
                </div>
              )}

              <div className="comment-body">{node.body}</div>

              <div className="comment-reply-row">
                <button
                  type="button"
                  className="comment-reply-link"
                  onClick={() => setReplyOpen((v) => !v)}
                >
                  reply
                </button>
              </div>

              {replyOpen &&
                (profileComplete ? (
                  <ReplyForm
                    postId={postId}
                    parentId={node.id}
                    onCancel={() => setReplyOpen(false)}
                  />
                ) : (
                  <div className="hn-banner" style={{ marginTop: 6 }}>
                    Complete your profile before commenting.{" "}
                    <Link
                      href={`/profile?next=${encodeURIComponent(
                        `/post/${postId}`
                      )}`}
                      className="accent-link"
                    >
                      <strong>edit profile</strong>
                    </Link>
                  </div>
                ))}
            </>
          )}
        </div>
      </div>

      {!collapsed && node.children.length > 0 && (
        <div className="comment-children">
          {node.children.map((child) => (
            <CommentBranch
              key={child.id}
              node={child}
              postId={postId}
              viewerId={viewerId}
              isAdmin={isAdmin}
              profileComplete={profileComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentSection({
  postId,
  viewerId,
  isAdmin,
  comments,
  profileComplete,
}: CommentSectionProps) {
  const [state, formAction, pending] = useActionState(
    createCommentAction,
    null
  );
  const [body, setBody] = useState("");
  const tree = buildCommentTree(comments);

  return (
    <div>
      <div className="post-indent">
        {profileComplete ? (
          <form action={formAction} style={{ marginTop: 14 }}>
            <input type="hidden" name="postId" value={postId} />
            {state?.error && <div className="notice-err">{state.error}</div>}
            <textarea
              name="body"
              rows={6}
              required
              minLength={1}
              maxLength={4000}
              className="comment-textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="action-row" style={{ marginTop: 8 }}>
              <button type="submit" className="btn" disabled={pending}>
                {pending ? "posting..." : "add comment"}
              </button>
            </div>
          </form>
        ) : (
          <div className="hn-banner" style={{ marginTop: 14 }}>
            Complete your profile before commenting.{" "}
            <Link
              href={`/profile?next=${encodeURIComponent(`/post/${postId}`)}`}
              className="accent-link"
            >
              <strong>edit profile</strong>
            </Link>
          </div>
        )}
      </div>

      {tree.length > 0 && (
        <div className="comment-tree">
          {tree.map((node) => (
            <CommentBranch
              key={node.id}
              node={node}
              postId={postId}
              viewerId={viewerId}
              isAdmin={isAdmin}
              profileComplete={profileComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
