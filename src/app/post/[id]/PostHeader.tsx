"use client";

import Link from "next/link";
import { useState } from "react";
import { extractHostname, timeAgo } from "@/lib/format";
import { getTagLabel, type FeedPost } from "@/lib/types";
import { UpvoteButton } from "@/components/UpvoteButton";
import { DeletePostControl } from "@/components/DeletePostControl";
import { PinPostControl } from "@/components/PinPostControl";

interface PostHeaderProps {
  post: FeedPost;
  isOwn: boolean;
  isAdmin: boolean;
  commentCount: number;
}

export function PostHeader({
  post,
  isOwn,
  isAdmin,
  commentCount,
}: PostHeaderProps) {
  const [points, setPoints] = useState(post.points);
  const host = extractHostname(post.url);

  return (
    <div className="post-header-grid">
      <UpvoteButton
        postId={post.id}
        initialPoints={points}
        initialUpvoted={isOwn ? true : post.viewer_upvoted}
        isOwn={isOwn}
        onPointsChange={setPoints}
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
            <span>{post.title}</span>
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
          {timeAgo(post.created_at)} | {commentCount} comment
          {commentCount === 1 ? "" : "s"}
          {isAdmin && (
            <PinPostControl postId={post.id} isPinned={post.is_pinned} />
          )}
          {(isOwn || isAdmin) && <DeletePostControl postId={post.id} />}
        </div>
      </div>
    </div>
  );
}
