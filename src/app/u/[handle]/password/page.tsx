import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { PasswordForm } from "./PasswordForm";

export const dynamic = "force-dynamic";

export default async function UserPasswordPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const member = await requireMember();
  const { handle } = await params;

  if (member.handle !== handle.toLowerCase()) {
    redirect(`/u/${member.handle}/password`);
  }

  return (
    <Shell member={member} pageLabel="change password">
      <PasswordForm />
    </Shell>
  );
}
