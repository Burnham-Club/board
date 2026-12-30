import { requireMember } from "@/lib/auth";
import { listPosts } from "@/lib/db";
import { isValidPostTag, type PostTag } from "@/lib/types";
import { isProfileComplete } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { FeedList } from "@/components/FeedList";
import { InlinePostBox } from "@/components/InlinePostBox";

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
  const sort: "top" | "new" = sp.sort === "new" ? "new" : "top";
  const composeOpen = sp.compose === "1";

  const posts = await listPosts({ tag, sort, viewerId: member.id });

  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);
  if (sort === "new") params.set("sort", "new");
  const closeHref = params.toString() ? `/?${params}` : "/";

  return (
    <Shell member={member}>
      {composeOpen && (
        <InlinePostBox
          defaultTag={tag ?? "building"}
          profileComplete={isProfileComplete(member)}
          closeHref={closeHref}
        />
      )}
      <FeedList posts={posts} viewerId={member.id} />
    </Shell>
  );
}
