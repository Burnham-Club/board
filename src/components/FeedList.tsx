"use client";

import Link from "next/link";
import { useState } from "react";
import { extractHostname, timeAgo } from "@/lib/format";
import { getTagLabel, type FeedPost } from "@/lib/types";
import { UpvoteButton } from "./UpvoteButton";
import { DeletePostControl } from "./DeletePostControl";
import { PinPostControl } from "./PinPostControl";

interface FeedListProps {
  posts: FeedPost[];
  viewerId: string;
  isAdmin?: boolean;
  showPinned?: boolean;
}

export function FeedList({
  posts,
  viewerId,
  isAdmin = false,
  showPinned = false,
}: FeedListProps) {
  const [pointOverrides, setPointOverrides] = useState<Record<string, number>>(
    {}
  );

  if (posts.length === 0) {
    return <p className="muted">No posts yet.</p>;
  }

  let regularRank = 0;

  return (
    <ol className="feed-list">
      {posts.map((post) => {
        const points = pointOverrides[post.id] ?? post.points;
        const host = extractHostname(post.url);
        const isOwn = post.author_id === viewerId;
        const renderAsPinned = showPinned && post.is_pinned;
        const rankLabel = renderAsPinned ? "" : `${++regularRank}.`;

        return (
          <li
            key={post.id}
            className={`feed-item${renderAsPinned ? " feed-item-pinned" : ""}`}
          >
            <span className="feed-rank">{rankLabel}</span>
            <UpvoteButton
              postId={post.id}
              initialPoints={points}
              initialUpvoted={isOwn ? true : post.viewer_upvoted}
              isOwn={isOwn}
              onPointsChange={(next) =>
                setPointOverrides((prev) => ({ ...prev, [post.id]: next }))
              }
            />
            <div>
              <div className="feed-title-line">
                <Link href={`/?tag=${post.tag}`} className="tag-prefix">
                  [{getTagLabel(post.tag)}]
                </Link>
                {post.url ? (
                  <a href={post.url} target="_blank" rel="noopener noreferrer">
                    {post.title}
                  </a>
                ) : (
                  <Link href={`/post/${post.id}`}>{post.title}</Link>
                )}
                {host && <span className="feed-domain">({host})</span>}
              </div>

              <div className="feed-subtext">
                {post.is_pinned && (
                  <>
                    <span className="pinned-label">pinned</span>
                    {" | "}
                  </>
                )}
                {points} point{points === 1 ? "" : "s"} by{" "}
                <Link
                  href={`/u/${post.author_handle}`}
                  className={post.author_is_admin ? "admin-handle" : undefined}
                >
                  {post.author_handle}
                </Link>{" "}
                <Link href={`/post/${post.id}`}>
                  {timeAgo(post.created_at)}
                </Link>{" "}
                |{" "}
                <Link href={`/post/${post.id}`}>
                  {post.comment_count === 0
                    ? "discuss"
                    : `${post.comment_count} comment${post.comment_count === 1 ? "" : "s"}`}
                </Link>
                {isAdmin && (
                  <PinPostControl postId={post.id} isPinned={post.is_pinned} />
                )}
                {(isOwn || isAdmin) && <DeletePostControl postId={post.id} />}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
