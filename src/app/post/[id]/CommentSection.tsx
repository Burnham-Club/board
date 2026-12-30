"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createCommentAction, deleteCommentAction } from "@/app/actions";
import { timeAgo } from "@/lib/format";
import type { PostComment } from "@/lib/types";

interface CommentSectionProps {
  postId: string;
  viewerId: string;
  comments: PostComment[];
  profileComplete: boolean;
}

interface TreeNode extends PostComment {
  children: TreeNode[];
}

function buildTree(comments: PostComment[]): TreeNode[] {
  const map = new Map<string, TreeNode>();
  const roots: TreeNode[] = [];
  for (const c of comments) {
    map.set(c.id, { ...c, children: [] });
  }
  for (const c of comments) {
    const node = map.get(c.id)!;
    if (c.parent_id && map.has(c.parent_id)) {
      map.get(c.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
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
    <form action={formAction} style={{ marginTop: 6 }}>
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="parentId" value={parentId} />
      {state?.error && <div className="notice-err">{state.error}</div>}
      <textarea
        name="body"
        rows={3}
        required
        minLength={1}
        maxLength={4000}
        className="hn-input-lg"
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
  profileComplete,
}: {
  node: TreeNode;
  postId: string;
  viewerId: string;
  profileComplete: boolean;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteCommentAction,
    null
  );
  const isOwnComment = node.author_id === viewerId;

  return (
    <div className="comment-item">
      <div className="comment-meta">
        <Link href={`/u/${node.author_handle}`}>
          <strong>{node.author_handle}</strong>
        </Link>{" "}
        {timeAgo(node.created_at)} |{" "}
        <button
          type="button"
          className="subtext-action"
          onClick={() => setReplyOpen((v) => !v)}
        >
          reply
        </button>
        {isOwnComment && (
          <>
            {" | "}
            {confirmDelete ? (
              <form action={deleteAction} style={{ display: "inline" }}>
                <input type="hidden" name="commentId" value={node.id} />
                <input type="hidden" name="postId" value={postId} />
                <button
                  type="submit"
                  className="subtext-action delete-confirm"
                  disabled={deletePending}
                >
                  {deletePending ? "deleting..." : "confirm delete"}
                </button>
                {" / "}
                <button
                  type="button"
                  className="subtext-action"
                  onClick={() => setConfirmDelete(false)}
                >
                  cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="subtext-action"
                onClick={() => setConfirmDelete(true)}
              >
                delete
              </button>
            )}
          </>
        )}
      </div>
      {deleteState?.error && (
        <div className="notice-err" style={{ marginTop: 4 }}>
          {deleteState.error}
        </div>
      )}
      <div className="comment-body">{node.body}</div>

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
              href={`/profile?next=${encodeURIComponent(`/post/${postId}`)}`}
              className="accent-link"
            >
              <strong>edit profile</strong>
            </Link>
          </div>
        ))}

      {node.children.length > 0 && (
        <div className="comment-children">
          {node.children.map((child) => (
            <CommentBranch
              key={child.id}
              node={child}
              postId={postId}
              viewerId={viewerId}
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
  comments,
  profileComplete,
}: CommentSectionProps) {
  const [state, formAction, pending] = useActionState(
    createCommentAction,
    null
  );
  const [body, setBody] = useState("");
  const tree = buildTree(comments);

  return (
    <div className="post-indent">
      {profileComplete ? (
        <form action={formAction} style={{ marginTop: 12 }}>
          <input type="hidden" name="postId" value={postId} />
          {state?.error && <div className="notice-err">{state.error}</div>}
          <textarea
            name="body"
            rows={4}
            required
            minLength={1}
            maxLength={4000}
            className="hn-input-lg"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="action-row">
            <button type="submit" className="btn" disabled={pending}>
              {pending ? "posting..." : "add comment"}
            </button>
          </div>
        </form>
      ) : (
        <div className="hn-banner" style={{ marginTop: 12 }}>
          Complete your profile before commenting.{" "}
          <Link
            href={`/profile?next=${encodeURIComponent(`/post/${postId}`)}`}
            className="accent-link"
          >
            <strong>edit profile</strong>
          </Link>
        </div>
      )}

      {tree.length > 0 && (
        <div className="comment-tree">
          {tree.map((node) => (
            <CommentBranch
              key={node.id}
              node={node}
              postId={postId}
              viewerId={viewerId}
              profileComplete={profileComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
