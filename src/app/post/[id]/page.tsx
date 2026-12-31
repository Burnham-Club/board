import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { getPostById, listCommentsForPost } from "@/lib/db";
import { isProfileComplete } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { CommentSection } from "./CommentSection";
import { PostHeader } from "./PostHeader";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const member = await requireMember();
  const { id } = await params;

  const post = await getPostById(id, member.id);
  if (!post) notFound();

  const comments = await listCommentsForPost(post.id, member.id);
  const isOwn = post.author_id === member.id;
  const profileComplete = isProfileComplete(member);

  return (
    <Shell member={member}>
      <PostHeader
        post={post}
        isOwn={isOwn}
        isAdmin={member.is_admin}
        commentCount={comments.length}
      />

      {post.body && <div className="post-body">{post.body}</div>}

      <CommentSection
        postId={post.id}
        viewerId={member.id}
        isAdmin={member.is_admin}
        comments={comments}
        profileComplete={profileComplete}
      />
    </Shell>
  );
}
