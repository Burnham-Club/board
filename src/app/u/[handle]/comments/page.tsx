import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { findMemberViewByHandle, listCommentsByAuthor } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { getTagLabel } from "@/lib/types";
import { Shell } from "@/components/Shell";

export const dynamic = "force-dynamic";

export default async function UserCommentsPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const viewer = await requireMember();
  const { handle } = await params;

  const memberView = await findMemberViewByHandle(handle);
  if (!memberView) notFound();

  const comments = await listCommentsByAuthor(memberView.id, 50);

  return (
    <Shell member={viewer} pageLabel={`${memberView.handle}'s comments`}>
      {comments.length === 0 ? (
        <p className="muted">No comments yet.</p>
      ) : (
        <div>
          {comments.map((c) => (
            <div key={c.id} className="comment-item">
              <div className="comment-meta">
                <Link href={`/u/${memberView.handle}`}>
                  <strong>{memberView.handle}</strong>
                </Link>{" "}
                {timeAgo(c.created_at)} | on:{" "}
                <Link href={`/post/${c.post_id}`} className="accent-link">
                  [{getTagLabel(c.post_tag)}] {c.post_title}
                </Link>
              </div>
              <div className="comment-body">{c.body}</div>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}
