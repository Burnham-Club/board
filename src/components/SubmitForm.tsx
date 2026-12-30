"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createPostAction } from "@/app/actions";
import { POST_TAGS, type PostTag } from "@/lib/types";

interface SubmitFormProps {
  defaultTag?: PostTag;
  profileComplete: boolean;
}

export function SubmitForm({
  defaultTag = "building",
  profileComplete,
}: SubmitFormProps) {
  const [state, formAction, pending] = useActionState(createPostAction, null);
  const [tag, setTag] = useState<PostTag>(defaultTag);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [body, setBody] = useState("");

  if (!profileComplete) {
    return (
      <div className="hn-banner">
        Complete your profile before posting.{" "}
        <Link href="/profile?next=/submit" className="accent-link">
          <strong>edit profile</strong>
        </Link>
      </div>
    );
  }

  return (
    <div className="narrow">
      {state?.error && <div className="notice-err">{state.error}</div>}

      <form action={formAction}>
        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">
                <label htmlFor="submit-tag">category:</label>
              </td>
              <td>
                <select
                  id="submit-tag"
                  name="tag"
                  value={tag}
                  onChange={(e) => setTag(e.target.value as PostTag)}
                  className="hn-input-sm"
                >
                  {POST_TAGS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="submit-title">title:</label>
              </td>
              <td>
                <input
                  id="submit-title"
                  name="title"
                  type="text"
                  required
                  autoFocus
                  minLength={5}
                  maxLength={180}
                  className="hn-input-lg"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="submit-url">url:</label>
              </td>
              <td>
                <input
                  id="submit-url"
                  name="url"
                  type="url"
                  maxLength={400}
                  className="hn-input-lg"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="profile-label">
                <label htmlFor="submit-body">text:</label>
              </td>
              <td>
                <textarea
                  id="submit-body"
                  name="body"
                  rows={6}
                  maxLength={5000}
                  className="hn-input-lg"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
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
                  {pending ? "submitting..." : "submit"}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>

      <p className="muted" style={{ marginTop: 14, maxWidth: 620 }}>
        Leave url blank to submit a discussion post. If there is no url, text
        will appear at the top of the thread. If there is a url, text is
        optional.
      </p>
    </div>
  );
}
