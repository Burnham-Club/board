import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { findMemberViewByHandle, listPosts } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { FeedList } from "@/components/FeedList";

export const dynamic = "force-dynamic";

export default async function UserSubmissionsPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const viewer = await requireMember();
  const { handle } = await params;

  const memberView = await findMemberViewByHandle(handle);
  if (!memberView) notFound();

  const posts = await listPosts({
    viewerId: viewer.id,
    authorId: memberView.id,
    sort: "new",
    limit: 50,
  });

  return (
    <Shell member={viewer} pageLabel={`${memberView.handle}'s submissions`}>
      <FeedList
        posts={posts}
        viewerId={viewer.id}
        isAdmin={viewer.is_admin}
      />
    </Shell>
  );
}
