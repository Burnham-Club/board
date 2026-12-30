import { requireMember } from "@/lib/auth";
import { isValidPostTag, type PostTag } from "@/lib/types";
import { isProfileComplete } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { SubmitForm } from "@/components/SubmitForm";

export const dynamic = "force-dynamic";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const member = await requireMember();
  const sp = await searchParams;
  const defaultTag: PostTag =
    sp.tag && isValidPostTag(sp.tag) ? sp.tag : "building";

  return (
    <Shell member={member} pageLabel="submit">
      <SubmitForm
        defaultTag={defaultTag}
        profileComplete={isProfileComplete(member)}
      />
    </Shell>
  );
}
