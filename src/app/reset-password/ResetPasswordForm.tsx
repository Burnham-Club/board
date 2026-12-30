"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction } from "@/app/actions";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(
    resetPasswordAction,
    null
  );

  return (
    <div className="narrow">
      <h2 className="section-heading">Set New Password</h2>

      {state?.error && <div className="notice-err">{state.error}</div>}

      <form action={formAction}>
        <input type="hidden" name="token" value={token} />
        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">
                <label htmlFor="newPassword">new password:</label>
              </td>
              <td>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  required
                  minLength={8}
                  autoFocus
                  autoComplete="new-password"
                  className="hn-input-md"
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="confirmPassword">confirm password:</label>
              </td>
              <td>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="hn-input-md"
                />
              </td>
            </tr>
            <tr>
              <td />
              <td className="action-row">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={pending}
                >
                  {pending ? "saving..." : "set password"}
                </button>
                <Link href="/login" className="muted">
                  cancel
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </div>
  );
}
