import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import {
  findMemberViewByHandle,
  getPostById,
  listCommentsForPost,
} from "@/lib/db";
import { extractHostname, timeAgo } from "@/lib/format";
import { getTagLabel } from "@/lib/types";
import { isProfileComplete } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { UpvoteButton } from "@/components/UpvoteButton";
import { ReachOutBox } from "@/components/ReachOutBox";
import { CommentSection } from "./CommentSection";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reachout?: string }>;
}) {
  const member = await requireMember();
  const { id } = await params;
  const sp = await searchParams;

  const post = await getPostById(id, member.id);
  if (!post) notFound();

  const [authorView, comments] = await Promise.all([
    findMemberViewByHandle(post.author_handle),
    listCommentsForPost(post.id),
  ]);

  const host = extractHostname(post.url);
  const isOwn = post.author_id === member.id;
  const profileComplete = isProfileComplete(member);

  return (
    <Shell member={member}>
      <div className="post-header-grid">
        <UpvoteButton
          postId={post.id}
          initialPoints={post.points}
          initialUpvoted={post.viewer_upvoted}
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
            {post.points} point{post.points === 1 ? "" : "s"} by{" "}
            <Link href={`/u/${post.author_handle}`}>{post.author_handle}</Link>{" "}
            {timeAgo(post.created_at)} | {comments.length} comment
            {comments.length === 1 ? "" : "s"}
          </div>
        </div>
      </div>

      {post.body && <div className="post-body">{post.body}</div>}

      {!isOwn && authorView && (
        <div className="post-indent" style={{ marginBottom: 10 }}>
          <ReachOutBox
            recipientId={authorView.id}
            recipientHandle={authorView.handle}
            recipientPublicSignal={
              authorView.is_public ? authorView.signal_handle : undefined
            }
            postId={post.id}
            postTitle={post.title}
            defaultOpen={sp.reachout === "1"}
            buttonLabel="reach out"
            profileComplete={profileComplete}
            returnPath={`/post/${post.id}?reachout=1`}
          />
        </div>
      )}

      <CommentSection
        postId={post.id}
        comments={comments}
        profileComplete={profileComplete}
      />
    </Shell>
  );
}
