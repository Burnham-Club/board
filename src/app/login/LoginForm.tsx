"use client";

import { useActionState, useState } from "react";
import {
  loginAction,
  registerAction,
  requestResetAction,
} from "@/app/actions";

interface LoginFormProps {
  defaultInviteCode?: string;
}

export function LoginForm({ defaultInviteCode = "" }: LoginFormProps) {
  const [loginState, loginFormAction, loginPending] = useActionState(
    loginAction,
    null
  );
  const [resetState, resetFormAction, resetPending] = useActionState(
    requestResetAction,
    null
  );
  const [regState, regFormAction, regPending] = useActionState(
    registerAction,
    null
  );

  // Controlled state so server validation errors never wipe typed fields
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const [regEmail, setRegEmail] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [inviteCode, setInviteCode] = useState(defaultInviteCode);

  return (
    <div className="narrow">
      <h2 className="section-heading">Login</h2>

      {loginState?.error && <div className="notice-err">{loginState.error}</div>}

      <form action={loginFormAction}>
        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">
                <label htmlFor="identifier">username / email:</label>
              </td>
              <td>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  className="hn-input-md"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="loginPassword">password:</label>
              </td>
              <td>
                <input
                  id="loginPassword"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="hn-input-md"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td />
              <td className="action-row">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loginPending}
                >
                  {loginPending ? "logging in..." : "login"}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>

      <div style={{ marginTop: 8 }}>
        <button
          type="button"
          className="subtext-action"
          onClick={() => setShowForgot((v) => !v)}
        >
          Forgot your password?
        </button>

        {showForgot && (
          <div className="inline-box" style={{ marginTop: 8, maxWidth: 440 }}>
            {resetState?.error && (
              <div className="notice-err">{resetState.error}</div>
            )}
            {resetState?.ok ? (
              <div className="notice" style={{ marginBottom: 0 }}>
                <div>{resetState.ok}</div>
                {resetState.devResetUrl && (
                  <div className="action-row">
                    <a
                      href={resetState.devResetUrl}
                      className="btn btn-primary"
                    >
                      Open dev reset link
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <form action={resetFormAction}>
                <table className="profile-table">
                  <tbody>
                    <tr>
                      <td className="profile-label">
                        <label htmlFor="resetEmail">email:</label>
                      </td>
                      <td>
                        <input
                          id="resetEmail"
                          name="email"
                          type="email"
                          required
                          maxLength={180}
                          className="hn-input-md"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td />
                      <td className="action-row">
                        <button
                          type="submit"
                          className="btn"
                          disabled={resetPending}
                        >
                          {resetPending ? "sending..." : "email reset link"}
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </form>
            )}
          </div>
        )}
      </div>

      <h2 className="section-heading section-divider">Create Account</h2>

      {regState?.error && <div className="notice-err">{regState.error}</div>}

      <form action={regFormAction}>
        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">
                <label htmlFor="regEmail">email:</label>
              </td>
              <td>
                <input
                  id="regEmail"
                  name="email"
                  type="email"
                  required
                  maxLength={180}
                  autoComplete="email"
                  className="hn-input-md"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="regUsername">username:</label>
              </td>
              <td>
                <input
                  id="regUsername"
                  name="username"
                  type="text"
                  required
                  minLength={2}
                  maxLength={24}
                  autoComplete="username"
                  className="hn-input-md"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="regPassword">password:</label>
              </td>
              <td>
                <input
                  id="regPassword"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  className="hn-input-md"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="inviteCode">club invite code:</label>
              </td>
              <td>
                <input
                  id="inviteCode"
                  name="inviteCode"
                  type="text"
                  required
                  className="hn-input-md"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td />
              <td className="action-row">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={regPending}
                >
                  {regPending ? "creating..." : "create account"}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </div>
  );
}
