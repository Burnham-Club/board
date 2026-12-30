"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { updateProfileAction } from "@/app/actions";
import { timeAgo } from "@/lib/format";
import { buildProfilePrompt, parseProfilePaste } from "@/lib/profile-parser";
import { MEMBER_TYPES, type OwnProfile } from "@/lib/types";
import { isProfileComplete, PROFILE_LIMITS } from "@/lib/validation";

interface ProfileFormProps {
  profile: OwnProfile;
  nextUrl?: string;
  showSkip?: boolean;
  submissionCount?: number;
  commentCount?: number;
}

export function ProfileForm({
  profile,
  nextUrl = "/",
  showSkip = false,
  submissionCount,
  commentCount,
}: ProfileFormProps) {
  const complete = isProfileComplete(profile);
  const [state, formAction, pending] = useActionState(updateProfileAction, null);

  const [isPublic, setIsPublic] = useState(profile.is_public);
  const [fullName, setFullName] = useState(profile.full_name);
  const [memberType, setMemberType] = useState(profile.member_type);
  const [companyRole, setCompanyRole] = useState(profile.company_role);
  const [building, setBuilding] = useState(profile.building);
  const [capabilities, setCapabilities] = useState(profile.capabilities);
  const [needs, setNeeds] = useState(profile.needs);
  const [signalHandle, setSignalHandle] = useState(profile.signal_handle);
  const [websiteUrl, setWebsiteUrl] = useState(profile.website_url);
  const [xHandle, setXHandle] = useState(profile.x_handle);

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(buildProfilePrompt(memberType));
      setCopiedPrompt(true);
      setShowPaste(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setShowPaste(true);
    }
  }

  function handleApplyPaste() {
    const parsed = parseProfilePaste(pasteText);
    if (parsed.full_name) setFullName(parsed.full_name);
    if (parsed.member_type) setMemberType(parsed.member_type);
    if (parsed.company_role) setCompanyRole(parsed.company_role);
    if (parsed.building) setBuilding(parsed.building);
    if (parsed.capabilities) setCapabilities(parsed.capabilities);
    if (parsed.needs) setNeeds(parsed.needs);
    if (parsed.signal_handle) setSignalHandle(parsed.signal_handle);
    if (parsed.website_url) setWebsiteUrl(parsed.website_url);
    if (parsed.x_handle) setXHandle(parsed.x_handle);
    setShowPaste(false);
  }

  const req = isPublic ? " *" : "";

  return (
    <div>
      {!complete && (
        <div className="hn-banner">
          Required fields (*) must be filled out before posting or commenting.
        </div>
      )}

      {state?.error && <div className="notice-err">{state.error}</div>}
      {state?.ok && <div className="notice">{state.ok}</div>}

      <form action={formAction}>
        <input type="hidden" name="next" value={nextUrl} />

        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">profile:</td>
              <td>
                <label className="action-row" style={{ marginTop: 0 }}>
                  <span>
                    <input
                      type="radio"
                      name="visibility"
                      value="public"
                      checked={isPublic}
                      onChange={() => setIsPublic(true)}
                    />{" "}
                    Public <span className="form-hint">(listed on people page)</span>
                  </span>
                  <span>
                    <input
                      type="radio"
                      name="visibility"
                      value="private"
                      checked={!isPublic}
                      onChange={() => setIsPublic(false)}
                    />{" "}
                    Private <span className="form-hint">(hidden from people page)</span>
                  </span>
                </label>
              </td>
            </tr>

            <tr>
              <td className="profile-label">ai fill:</td>
              <td>
                <div className="form-hint">
                  Optional: copy this prompt into ChatGPT/Claude, then paste the
                  response to fill the fields below.
                </div>
                <textarea
                  readOnly
                  rows={2}
                  className="mono hn-input-lg prompt-preview"
                  value={buildProfilePrompt(memberType)}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <div className="action-row">
                  <button type="button" className="btn" onClick={handleCopyPrompt}>
                    {copiedPrompt ? "copied" : "copy prompt"}
                  </button>
                  <button
                    type="button"
                    className="subtext-action"
                    onClick={() => setShowPaste((v) => !v)}
                  >
                    {showPaste ? "hide paste box" : "paste response"}
                  </button>
                </div>

                {showPaste && (
                  <div style={{ marginTop: 8 }}>
                    <textarea
                      rows={5}
                      className="hn-input-lg"
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder="Paste AI response here..."
                    />
                    <div className="action-row">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleApplyPaste}
                        disabled={!pasteText.trim()}
                      >
                        fill fields
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setShowPaste(false)}
                      >
                        cancel
                      </button>
                    </div>
                  </div>
                )}
              </td>
            </tr>

            <tr>
              <td className="profile-label">user:</td>
              <td>{profile.handle}</td>
            </tr>
            <tr>
              <td className="profile-label">email:</td>
              <td>{profile.email}</td>
            </tr>
            <tr>
              <td className="profile-label">created:</td>
              <td>{timeAgo(profile.created_at)}</td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="full_name">name *:</label>
              </td>
              <td>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  required
                  maxLength={PROFILE_LIMITS.full_name}
                  className="hn-input-lg"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="member_type">type{req}:</label>
              </td>
              <td>
                <select
                  id="member_type"
                  name="member_type"
                  required={isPublic}
                  className="hn-input-sm"
                  value={memberType}
                  onChange={(e) => setMemberType(e.target.value)}
                >
                  <option value="">-- select --</option>
                  {MEMBER_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="company_role">role / company{req}:</label>
              </td>
              <td>
                <input
                  id="company_role"
                  name="company_role"
                  type="text"
                  required={isPublic}
                  maxLength={PROFILE_LIMITS.company_role}
                  className="hn-input-lg"
                  value={companyRole}
                  onChange={(e) => setCompanyRole(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="building">building{req}:</label>
              </td>
              <td>
                <textarea
                  id="building"
                  name="building"
                  rows={3}
                  required={isPublic}
                  maxLength={PROFILE_LIMITS.building}
                  className="hn-input-lg"
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="capabilities">can help with{req}:</label>
              </td>
              <td>
                <textarea
                  id="capabilities"
                  name="capabilities"
                  rows={2}
                  required={isPublic}
                  maxLength={PROFILE_LIMITS.capabilities}
                  className="hn-input-lg"
                  value={capabilities}
                  onChange={(e) => setCapabilities(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="needs">needs{req}:</label>
              </td>
              <td>
                <textarea
                  id="needs"
                  name="needs"
                  rows={2}
                  required={isPublic}
                  maxLength={PROFILE_LIMITS.needs}
                  className="hn-input-lg"
                  value={needs}
                  onChange={(e) => setNeeds(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="website_url">website:</label>
              </td>
              <td>
                <input
                  id="website_url"
                  name="website_url"
                  type="url"
                  maxLength={PROFILE_LIMITS.website_url}
                  className="hn-input-lg"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="signal_handle">signal:</label>
              </td>
              <td>
                <input
                  id="signal_handle"
                  name="signal_handle"
                  type="text"
                  maxLength={PROFILE_LIMITS.signal_handle}
                  className="hn-input-lg"
                  value={signalHandle}
                  onChange={(e) => setSignalHandle(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td className="profile-label">
                <label htmlFor="x_handle">x:</label>
              </td>
              <td>
                <input
                  id="x_handle"
                  name="x_handle"
                  type="text"
                  maxLength={PROFILE_LIMITS.x_handle}
                  className="hn-input-lg"
                  value={xHandle}
                  onChange={(e) => setXHandle(e.target.value)}
                />
              </td>
            </tr>

            <tr>
              <td />
              <td className="stack-links">
                <div>
                  <Link href={`/u/${profile.handle}/password`}>
                    change password
                  </Link>
                </div>
                <div>
                  <Link href={`/u/${profile.handle}/submissions`}>
                    submissions
                    {typeof submissionCount === "number"
                      ? ` (${submissionCount})`
                      : ""}
                  </Link>
                </div>
                <div>
                  <Link href={`/u/${profile.handle}/comments`}>
                    comments
                    {typeof commentCount === "number"
                      ? ` (${commentCount})`
                      : ""}
                  </Link>
                </div>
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
                  {pending ? "saving..." : "update"}
                </button>
                {showSkip && !complete && (
                  <Link href="/" className="muted">
                    skip
                  </Link>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </div>
  );
}
