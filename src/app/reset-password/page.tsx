import Link from "next/link";
import { isResetTokenValid } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const valid = token ? await isResetTokenValid(token) : false;

  return (
    <Shell member={null}>
      {valid && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="narrow">
          <div className="notice-err">
            This password reset link is invalid or expired.
          </div>
          <Link href="/login" className="accent-link">
            Return to login
          </Link>
        </div>
      )}
    </Shell>
  );
}
