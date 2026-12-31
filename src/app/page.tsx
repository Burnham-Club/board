import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { listPosts } from "@/lib/db";
import { isValidPostTag, type PostTag } from "@/lib/types";
import { Shell } from "@/components/Shell";
import { FeedList } from "@/components/FeedList";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; sort?: string; compose?: string }>;
}) {
  const member = await requireMember();
  const sp = await searchParams;
  const tag: PostTag | undefined =
    sp.tag && isValidPostTag(sp.tag) ? sp.tag : undefined;

  if (sp.compose === "1") {
    redirect(tag ? `/submit?tag=${tag}` : "/submit");
  }

  const sort: "top" | "new" = sp.sort === "new" ? "new" : "top";
  const posts = await listPosts({ tag, sort, viewerId: member.id });

  return (
    <Shell member={member}>
      <FeedList
        posts={posts}
        viewerId={member.id}
        isAdmin={member.is_admin}
        showPinned={!tag}
      />
    </Shell>
  );
}
