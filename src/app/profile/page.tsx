import { requireMember } from "@/lib/auth";
import { sanitizeNextPath } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { ProfileForm } from "@/components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const member = await requireMember();
  const sp = await searchParams;

  return (
    <Shell member={member}>
      <ProfileForm
        profile={member}
        nextUrl={sanitizeNextPath(sp.next)}
        showSkip={true}
      />
    </Shell>
  );
}
