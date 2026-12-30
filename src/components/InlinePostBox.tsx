"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createPostAction } from "@/app/actions";
import { POST_TAGS, type PostTag } from "@/lib/types";

interface InlinePostBoxProps {
  defaultTag?: PostTag;
  profileComplete: boolean;
  closeHref?: string;
}

export function InlinePostBox({
  defaultTag = "building",
  profileComplete,
  closeHref = "/",
}: InlinePostBoxProps) {
  const [state, formAction, pending] = useActionState(createPostAction, null);
  const [tag, setTag] = useState<PostTag>(defaultTag);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [body, setBody] = useState("");

  if (!profileComplete) {
    return (
      <div className="hn-banner">
        Complete your profile before posting.{" "}
        <Link href="/profile?next=compose" className="accent-link">
          <strong>edit profile</strong>
        </Link>
      </div>
    );
  }

  return (
    <div className="inline-compose">
      {state?.error && <div className="notice-err">{state.error}</div>}

      <form action={formAction}>
        <table className="profile-table">
          <tbody>
            <tr>
              <td className="profile-label">
                <label htmlFor="inline-tag">category:</label>
              </td>
              <td>
                <select
                  id="inline-tag"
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
                <label htmlFor="inline-title">title:</label>
              </td>
              <td>
                <input
                  id="inline-title"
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
                <label htmlFor="inline-url">url (optional):</label>
              </td>
              <td>
                <input
                  id="inline-url"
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
                <label htmlFor="inline-body">text:</label>
              </td>
              <td>
                <textarea
                  id="inline-body"
                  name="body"
                  rows={4}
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
                <Link href={closeHref} className="muted">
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
