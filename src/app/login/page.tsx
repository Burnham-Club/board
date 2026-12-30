import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const member = await getCurrentMember();
  if (member) redirect("/");

  const defaultInviteCode =
    process.env.NODE_ENV !== "production" && !process.env.CLUB_INVITE_CODE
      ? "burnham-local"
      : "";

  return (
    <Shell member={null}>
      <LoginForm defaultInviteCode={defaultInviteCode} />
    </Shell>
  );
}
