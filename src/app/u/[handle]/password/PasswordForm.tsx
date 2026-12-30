"use client";

import { useActionState } from "react";
import { changePasswordAction } from "@/app/actions";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    null
  );

  return (
    <div className="narrow">
      {state?.error && <div className="notice-err">{state.error}</div>}
      {state?.ok && <div className="notice">{state.ok}</div>}

      <form action={formAction}>
        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">
                <label htmlFor="currentPassword">current password:</label>
              </td>
              <td>
                <input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="hn-input-md"
                />
              </td>
            </tr>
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
                  maxLength={128}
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
                  maxLength={128}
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
                  {pending ? "updating..." : "change password"}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </div>
  );
}
