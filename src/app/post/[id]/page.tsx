import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import {
  findMemberViewByHandle,
  getPostById,
  listCommentsForPost,
} from "@/lib/db";
import { isProfileComplete } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { ReachOutBox } from "@/components/ReachOutBox";
import { CommentSection } from "./CommentSection";
import { PostHeader } from "./PostHeader";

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
    listCommentsForPost(post.id, member.id),
  ]);

  const isOwn = post.author_id === member.id;
  const profileComplete = isProfileComplete(member);

  return (
    <Shell member={member}>
      <PostHeader post={post} isOwn={isOwn} commentCount={comments.length} />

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
        viewerId={member.id}
        comments={comments}
        profileComplete={profileComplete}
      />
    </Shell>
  );
}
