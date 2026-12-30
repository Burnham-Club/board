import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { toggleCommentUpvote } from "@/lib/db";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await toggleCommentUpvote(id, member.id);
  if (!result.postId) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }

  revalidatePath(`/post/${result.postId}`);
  return NextResponse.json({
    ok: true,
    upvoted: result.upvoted,
    locked: result.locked,
  });
}
