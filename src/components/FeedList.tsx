"use client";

import Link from "next/link";
import { useState } from "react";
import { extractHostname, timeAgo } from "@/lib/format";
import { getTagLabel, type FeedPost } from "@/lib/types";
import { UpvoteButton } from "./UpvoteButton";
import { DeletePostControl } from "./DeletePostControl";

interface FeedListProps {
  posts: FeedPost[];
  viewerId: string;
}

export function FeedList({ posts, viewerId }: FeedListProps) {
  const [pointOverrides, setPointOverrides] = useState<Record<string, number>>(
    {}
  );

  if (posts.length === 0) {
    return <p className="muted">No posts yet.</p>;
  }

  return (
    <ol className="feed-list">
      {posts.map((post, idx) => {
        const points = pointOverrides[post.id] ?? post.points;
        const host = extractHostname(post.url);
        const isOwn = post.author_id === viewerId;

        return (
          <li key={post.id} className="feed-item">
            <span className="feed-rank">{idx + 1}.</span>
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
                {points} point{points === 1 ? "" : "s"} by{" "}
                <Link href={`/u/${post.author_handle}`}>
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
                {isOwn ? (
                  <DeletePostControl postId={post.id} />
                ) : (
                  <>
                    {" "}
                    |{" "}
                    <Link
                      href={`/post/${post.id}?reachout=1`}
                      className="accent-link"
                    >
                      reach out
                    </Link>
                  </>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
