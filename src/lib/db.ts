import crypto from "crypto";
import { getBindings } from "./cloudflare";
import { generateShortPostId } from "./id";
import type {
  AuthorComment,
  FeedPost,
  MemberAuth,
  MemberView,
  OwnProfile,
  PostComment,
  PostTag,
  PublicMember,
} from "./types";
import { isValidUsername, normalizeUsername, sortFeedPosts } from "./validation";

const MEMBER_AUTH_COLS = `
  id, email, handle, password_hash, member_type, full_name, company_role,
  signal_handle, website_url, x_handle, building, capabilities, needs,
  is_public, onboarded, is_admin, created_at
`;

const PUBLIC_MEMBER_COLS = `
  id, handle, member_type, full_name, company_role, signal_handle,
  website_url, x_handle, building, capabilities, needs, is_public, created_at
`;

const POST_SELECT = `
  SELECT
    p.id, p.author_id, m.handle AS author_handle, m.is_admin AS author_is_admin,
    p.tag, p.title, p.url, p.body, p.created_at, p.is_pinned,
    (SELECT COUNT(*) FROM upvotes u WHERE u.post_id = p.id) AS points,
    (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
    EXISTS (SELECT 1 FROM upvotes u WHERE u.post_id = p.id AND u.member_id = ?) AS viewer_upvoted
  FROM posts p
  JOIN members m ON m.id = p.author_id
`;

function db() {
  return getBindings().DB;
}

function mapMemberAuth(row: Record<string, unknown> | null): MemberAuth | null {
  if (!row) return null;
  return {
    id: String(row.id),
    email: String(row.email),
    handle: String(row.handle),
    password_hash: String(row.password_hash ?? ""),
    member_type: String(row.member_type ?? ""),
    full_name: String(row.full_name ?? ""),
    company_role: String(row.company_role ?? ""),
    signal_handle: String(row.signal_handle ?? ""),
    website_url: String(row.website_url ?? ""),
    x_handle: String(row.x_handle ?? ""),
    building: String(row.building ?? ""),
    capabilities: String(row.capabilities ?? ""),
    needs: String(row.needs ?? ""),
    is_public: Boolean(row.is_public),
    onboarded: Boolean(row.onboarded),
    is_admin: Boolean(row.is_admin),
    created_at: String(row.created_at),
  };
}

function mapPublicMember(row: Record<string, unknown>): PublicMember {
  return {
    id: String(row.id),
    handle: String(row.handle),
    member_type: String(row.member_type ?? ""),
    full_name: String(row.full_name ?? ""),
    company_role: String(row.company_role ?? ""),
    signal_handle: String(row.signal_handle ?? ""),
    website_url: String(row.website_url ?? ""),
    x_handle: String(row.x_handle ?? ""),
    building: String(row.building ?? ""),
    capabilities: String(row.capabilities ?? ""),
    needs: String(row.needs ?? ""),
    is_public: true,
    created_at: String(row.created_at),
  };
}

function mapFeedPost(row: Record<string, unknown>): FeedPost {
  return {
    id: String(row.id),
    author_id: String(row.author_id),
    author_handle: String(row.author_handle),
    author_is_admin: Boolean(row.author_is_admin),
    tag: String(row.tag) as PostTag,
    title: String(row.title),
    url: String(row.url ?? ""),
    body: String(row.body ?? ""),
    created_at: String(row.created_at),
    is_pinned: Boolean(row.is_pinned),
    points: Number(row.points ?? 0),
    comment_count: Number(row.comment_count ?? 0),
    viewer_upvoted: Boolean(row.viewer_upvoted),
  };
}

// ============================================================================
// Members
// ============================================================================

export async function findMemberAuthById(id: string): Promise<MemberAuth | null> {
  const row = await db()
    .prepare(`SELECT ${MEMBER_AUTH_COLS} FROM members WHERE id = ?`)
    .bind(id)
    .first();
  return mapMemberAuth(row);
}

export async function findMemberAuthByEmail(
  email: string
): Promise<MemberAuth | null> {
  const row = await db()
    .prepare(`SELECT ${MEMBER_AUTH_COLS} FROM members WHERE email = ?`)
    .bind(email.trim().toLowerCase())
    .first();
  return mapMemberAuth(row);
}

export async function findMemberAuthByIdentifier(
  identifier: string
): Promise<MemberAuth | null> {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return null;
  const col = clean.includes("@") ? "email" : "handle";
  const row = await db()
    .prepare(`SELECT ${MEMBER_AUTH_COLS} FROM members WHERE ${col} = ?`)
    .bind(clean)
    .first();
  return mapMemberAuth(row);
}

export async function findMemberViewByHandle(
  handle: string
): Promise<MemberView | null> {
  const row = await db()
    .prepare(`SELECT ${PUBLIC_MEMBER_COLS} FROM members WHERE handle = ?`)
    .bind(normalizeUsername(handle))
    .first();
  if (!row) return null;
  if (!Boolean(row.is_public)) {
    return {
      id: String(row.id),
      handle: String(row.handle),
      is_public: false,
      created_at: String(row.created_at),
    };
  }
  return mapPublicMember(row);
}

export async function listPublicMembers(): Promise<PublicMember[]> {
  const { results } = await db()
    .prepare(
      `SELECT ${PUBLIC_MEMBER_COLS} FROM members WHERE onboarded = 1 AND is_public = 1 ORDER BY created_at DESC`
    )
    .all();
  return results.map(mapPublicMember);
}

export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

export async function createMemberWithPassword(input: {
  email: string;
  handle: string;
  passwordHash: string;
}): Promise<MemberAuth> {
  const email = input.email.trim().toLowerCase();
  const handle = normalizeUsername(input.handle);
  if (!isValidUsername(handle)) {
    throw new UserFacingError(
      "Username must be 2-24 lowercase letters, numbers, underscores, or hyphens."
    );
  }

  const [existingEmail, existingHandle] = await Promise.all([
    db().prepare("SELECT id FROM members WHERE email = ?").bind(email).first(),
    db().prepare("SELECT id FROM members WHERE handle = ?").bind(handle).first(),
  ]);
  if (existingEmail) {
    throw new UserFacingError("An account with that email already exists.");
  }
  if (existingHandle) {
    throw new UserFacingError("That username is taken. Please choose another.");
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db()
    .prepare(
      `INSERT INTO members (
        id, email, handle, password_hash, is_public, onboarded, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 1, 0, ?, ?)`
    )
    .bind(id, email, handle, input.passwordHash, now, now)
    .run();

  return {
    id,
    email,
    handle,
    password_hash: input.passwordHash,
    member_type: "",
    full_name: "",
    company_role: "",
    signal_handle: "",
    website_url: "",
    x_handle: "",
    building: "",
    capabilities: "",
    needs: "",
    is_public: true,
    onboarded: false,
    is_admin: false,
    created_at: now,
  };
}

export async function updateOwnProfile(
  memberId: string,
  patch: Pick<
    OwnProfile,
    | "is_public"
    | "full_name"
    | "member_type"
    | "company_role"
    | "signal_handle"
    | "website_url"
    | "x_handle"
    | "building"
    | "capabilities"
    | "needs"
  >
): Promise<void> {
  const now = new Date().toISOString();
  await db()
    .prepare(
      `UPDATE members SET
        is_public = ?, full_name = ?, member_type = ?, company_role = ?,
        signal_handle = ?, website_url = ?, x_handle = ?,
        building = ?, capabilities = ?, needs = ?, onboarded = 1, updated_at = ?
      WHERE id = ?`
    )
    .bind(
      patch.is_public ? 1 : 0,
      patch.full_name,
      patch.member_type,
      patch.company_role,
      patch.signal_handle,
      patch.website_url,
      patch.x_handle,
      patch.building,
      patch.capabilities,
      patch.needs,
      now,
      memberId
    )
    .run();
}

export async function updateMemberPassword(
  memberId: string,
  passwordHash: string
): Promise<void> {
  await db()
    .prepare("UPDATE members SET password_hash = ?, updated_at = ? WHERE id = ?")
    .bind(passwordHash, new Date().toISOString(), memberId)
    .run();
}

// ============================================================================
// Password Reset Tokens (atomic consumption + per-email rate limit)
// ============================================================================

export async function countRecentResetTokens(
  email: string,
  windowMinutes = 60
): Promise<number> {
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();
  const row = await db()
    .prepare(
      "SELECT COUNT(*) AS cnt FROM password_reset_tokens WHERE email = ? AND created_at > ?"
    )
    .bind(email.trim().toLowerCase(), since)
    .first<{ cnt: number }>();
  return Number(row?.cnt ?? 0);
}

export async function createResetToken(email: string): Promise<string> {
  const token = crypto.randomBytes(24).toString("base64url");
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 20 * 60_000).toISOString();
  await db()
    .prepare(
      "INSERT INTO password_reset_tokens (token, email, expires_at, used_at, created_at) VALUES (?, ?, ?, NULL, ?)"
    )
    .bind(token, email.trim().toLowerCase(), expiresAt, now)
    .run();
  return token;
}

export async function isResetTokenValid(token: string): Promise<boolean> {
  const row = await db()
    .prepare(
      "SELECT token FROM password_reset_tokens WHERE token = ? AND used_at IS NULL AND expires_at > ?"
    )
    .bind(token, new Date().toISOString())
    .first();
  return Boolean(row);
}

/** Single-use atomic token consumption. */
export async function consumeResetTokenAtomic(
  token: string
): Promise<string | null> {
  const now = new Date().toISOString();
  const row = await db()
    .prepare(
      "UPDATE password_reset_tokens SET used_at = ? WHERE token = ? AND used_at IS NULL AND expires_at > ? RETURNING email"
    )
    .bind(now, token, now)
    .first<{ email: string }>();
  return row?.email ?? null;
}

// ============================================================================
// Posts & Upvotes
// ============================================================================

export async function listPosts(params: {
  viewerId: string;
  tag?: PostTag;
  authorId?: string;
  sort?: "top" | "new";
  limit?: number;
}): Promise<FeedPost[]> {
  const { viewerId, tag, authorId, sort = "top", limit = 60 } = params;
  const where: string[] = [];
  const binds: unknown[] = [viewerId];

  if (tag) {
    where.push("p.tag = ?");
    binds.push(tag);
  }
  if (authorId) {
    where.push("p.author_id = ?");
    binds.push(authorId);
  }
  binds.push(limit);

  const pinFirst = !tag && !authorId;
  const orderBy = pinFirst
    ? "p.is_pinned DESC, p.created_at DESC"
    : "p.created_at DESC";
  const sql = `${POST_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY ${orderBy} LIMIT ?`;
  const { results } = await db().prepare(sql).bind(...binds).all();
  const posts = results.map(mapFeedPost);

  return sortFeedPosts(posts, sort, pinFirst);
}

export async function getPostById(
  postId: string,
  viewerId: string
): Promise<FeedPost | null> {
  const row = await db()
    .prepare(`${POST_SELECT} WHERE p.id = ?`)
    .bind(viewerId, postId)
    .first();
  return row ? mapFeedPost(row) : null;
}

export async function createPost(input: {
  authorId: string;
  tag: PostTag;
  title: string;
  url: string;
  body: string;
}): Promise<string> {
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = generateShortPostId();
    try {
      await db().batch([
        db()
          .prepare(
            "INSERT INTO posts (id, author_id, tag, title, url, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
          )
          .bind(
            id,
            input.authorId,
            input.tag,
            input.title,
            input.url,
            input.body,
            now
          ),
        db()
          .prepare(
            "INSERT OR IGNORE INTO upvotes (post_id, member_id, created_at) VALUES (?, ?, ?)"
          )
          .bind(id, input.authorId, now),
      ]);
      return id;
    } catch (err) {
      if (attempt === 2) throw err;
    }
  }
  throw new Error("Could not generate unique post ID.");
}

export async function deletePost(
  postId: string,
  memberId: string,
  isAdmin: boolean
): Promise<{ deleted: boolean; authorHandle?: string }> {
  const existing = isAdmin
    ? await db()
        .prepare(
          "SELECT p.id, m.handle AS author_handle FROM posts p JOIN members m ON m.id = p.author_id WHERE p.id = ?"
        )
        .bind(postId)
        .first<{ id: string; author_handle: string }>()
    : await db()
        .prepare(
          "SELECT p.id, m.handle AS author_handle FROM posts p JOIN members m ON m.id = p.author_id WHERE p.id = ? AND p.author_id = ?"
        )
        .bind(postId, memberId)
        .first<{ id: string; author_handle: string }>();

  if (!existing) return { deleted: false };

  await db().batch([
    db()
      .prepare("UPDATE intros SET post_id = NULL WHERE post_id = ?")
      .bind(postId),
    db()
      .prepare(
        "DELETE FROM comment_upvotes WHERE comment_id IN (SELECT id FROM comments WHERE post_id = ?)"
      )
      .bind(postId),
    db().prepare("DELETE FROM upvotes WHERE post_id = ?").bind(postId),
    db().prepare("DELETE FROM comments WHERE post_id = ?").bind(postId),
    isAdmin
      ? db().prepare("DELETE FROM posts WHERE id = ?").bind(postId)
      : db()
          .prepare("DELETE FROM posts WHERE id = ? AND author_id = ?")
          .bind(postId, memberId),
  ]);

  return { deleted: true, authorHandle: existing.author_handle };
}

/** Pin one post to the top of the board (unpinning any prior pinned post) or unpin it. */
export async function setPinnedPost(
  postId: string,
  pinned: boolean
): Promise<boolean> {
  const existing = await db()
    .prepare("SELECT id FROM posts WHERE id = ?")
    .bind(postId)
    .first<{ id: string }>();
  if (!existing) return false;

  if (pinned) {
    await db().batch([
      db().prepare("UPDATE posts SET is_pinned = 0 WHERE is_pinned = 1"),
      db().prepare("UPDATE posts SET is_pinned = 1 WHERE id = ?").bind(postId),
    ]);
  } else {
    await db()
      .prepare("UPDATE posts SET is_pinned = 0 WHERE id = ?")
      .bind(postId)
      .run();
  }
  return true;
}

export async function toggleUpvote(
  postId: string,
  memberId: string
): Promise<{ upvoted: boolean; points: number; locked?: boolean }> {
  const post = await db()
    .prepare("SELECT author_id FROM posts WHERE id = ?")
    .bind(postId)
    .first<{ author_id: string }>();

  if (!post) {
    return { upvoted: false, points: 0 };
  }

  let upvoted: boolean;
  const isAuthor = post.author_id === memberId;

  if (isAuthor) {
    // Authors' posts always keep their initial upvote (minimum 1 point)
    await db()
      .prepare(
        "INSERT OR IGNORE INTO upvotes (post_id, member_id, created_at) VALUES (?, ?, ?)"
      )
      .bind(postId, memberId, new Date().toISOString())
      .run();
    upvoted = true;
  } else {
    const existing = await db()
      .prepare("SELECT post_id FROM upvotes WHERE post_id = ? AND member_id = ?")
      .bind(postId, memberId)
      .first();

    if (existing) {
      await db()
        .prepare("DELETE FROM upvotes WHERE post_id = ? AND member_id = ?")
        .bind(postId, memberId)
        .run();
      upvoted = false;
    } else {
      await db()
        .prepare(
          "INSERT OR IGNORE INTO upvotes (post_id, member_id, created_at) VALUES (?, ?, ?)"
        )
        .bind(postId, memberId, new Date().toISOString())
        .run();
      upvoted = true;
    }
  }

  const countRow = await db()
    .prepare("SELECT COUNT(*) AS cnt FROM upvotes WHERE post_id = ?")
    .bind(postId)
    .first<{ cnt: number }>();

  return {
    upvoted,
    points: Number(countRow?.cnt ?? 0),
    locked: isAuthor,
  };
}

// ============================================================================
// Comments
// ============================================================================

export async function listCommentsForPost(
  postId: string,
  viewerId: string
): Promise<PostComment[]> {
  const { results } = await db()
    .prepare(
      `SELECT
         c.id, c.post_id, c.author_id, m.handle AS author_handle, m.is_admin AS author_is_admin,
         c.parent_id, c.body, c.created_at,
         (SELECT COUNT(*) FROM comment_upvotes cu WHERE cu.comment_id = c.id) AS points,
         EXISTS (SELECT 1 FROM comment_upvotes cu WHERE cu.comment_id = c.id AND cu.member_id = ?) AS viewer_upvoted
       FROM comments c
       JOIN members m ON m.id = c.author_id
       WHERE c.post_id = ?
       ORDER BY c.created_at ASC`
    )
    .bind(viewerId, postId)
    .all();

  return results.map((r) => ({
    id: String(r.id),
    post_id: String(r.post_id),
    author_id: String(r.author_id),
    author_handle: String(r.author_handle),
    author_is_admin: Boolean(r.author_is_admin),
    parent_id: r.parent_id ? String(r.parent_id) : null,
    body: String(r.body),
    created_at: String(r.created_at),
    points: Number(r.points ?? 0),
    viewer_upvoted: Boolean(r.viewer_upvoted),
  }));
}

export async function listCommentsByAuthor(
  authorId: string,
  limit = 50
): Promise<AuthorComment[]> {
  const { results } = await db()
    .prepare(
      `SELECT c.id, c.post_id, c.body, c.created_at, p.title AS post_title, p.tag AS post_tag
       FROM comments c
       JOIN posts p ON p.id = c.post_id
       WHERE c.author_id = ?
       ORDER BY c.created_at DESC
       LIMIT ?`
    )
    .bind(authorId, limit)
    .all();

  return results.map((r) => ({
    id: String(r.id),
    post_id: String(r.post_id),
    body: String(r.body),
    created_at: String(r.created_at),
    post_title: String(r.post_title),
    post_tag: String(r.post_tag) as PostTag,
  }));
}

export async function createComment(input: {
  postId: string;
  authorId: string;
  parentId: string | null;
  body: string;
}): Promise<void> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db().batch([
    db()
      .prepare(
        "INSERT INTO comments (id, post_id, author_id, parent_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .bind(id, input.postId, input.authorId, input.parentId, input.body, now),
    db()
      .prepare(
        "INSERT OR IGNORE INTO comment_upvotes (comment_id, member_id, created_at) VALUES (?, ?, ?)"
      )
      .bind(id, input.authorId, now),
  ]);
}

export async function toggleCommentUpvote(
  commentId: string,
  memberId: string
): Promise<{ upvoted: boolean; postId: string | null; locked?: boolean }> {
  const comment = await db()
    .prepare("SELECT author_id, post_id FROM comments WHERE id = ?")
    .bind(commentId)
    .first<{ author_id: string; post_id: string }>();

  if (!comment) {
    return { upvoted: false, postId: null };
  }

  const isAuthor = comment.author_id === memberId;
  let upvoted: boolean;

  if (isAuthor) {
    await db()
      .prepare(
        "INSERT OR IGNORE INTO comment_upvotes (comment_id, member_id, created_at) VALUES (?, ?, ?)"
      )
      .bind(commentId, memberId, new Date().toISOString())
      .run();
    upvoted = true;
  } else {
    const existing = await db()
      .prepare(
        "SELECT comment_id FROM comment_upvotes WHERE comment_id = ? AND member_id = ?"
      )
      .bind(commentId, memberId)
      .first();

    if (existing) {
      await db()
        .prepare(
          "DELETE FROM comment_upvotes WHERE comment_id = ? AND member_id = ?"
        )
        .bind(commentId, memberId)
        .run();
      upvoted = false;
    } else {
      await db()
        .prepare(
          "INSERT OR IGNORE INTO comment_upvotes (comment_id, member_id, created_at) VALUES (?, ?, ?)"
        )
        .bind(commentId, memberId, new Date().toISOString())
        .run();
      upvoted = true;
    }
  }

  return { upvoted, postId: comment.post_id, locked: isAuthor };
}

export async function deleteComment(
  commentId: string,
  memberId: string,
  isAdmin: boolean
): Promise<{ deleted: boolean; postId?: string; authorHandle?: string }> {
  const existing = isAdmin
    ? await db()
        .prepare(
          "SELECT c.id, c.post_id, c.parent_id, m.handle AS author_handle FROM comments c JOIN members m ON m.id = c.author_id WHERE c.id = ?"
        )
        .bind(commentId)
        .first<{
          id: string;
          post_id: string;
          parent_id: string | null;
          author_handle: string;
        }>()
    : await db()
        .prepare(
          "SELECT c.id, c.post_id, c.parent_id, m.handle AS author_handle FROM comments c JOIN members m ON m.id = c.author_id WHERE c.id = ? AND c.author_id = ?"
        )
        .bind(commentId, memberId)
        .first<{
          id: string;
          post_id: string;
          parent_id: string | null;
          author_handle: string;
        }>();

  if (!existing) return { deleted: false };

  // Preserve any direct replies by promoting them to this comment's parent
  await db().batch([
    db()
      .prepare("UPDATE comments SET parent_id = ? WHERE parent_id = ?")
      .bind(existing.parent_id, existing.id),
    db()
      .prepare("DELETE FROM comment_upvotes WHERE comment_id = ?")
      .bind(existing.id),
    isAdmin
      ? db().prepare("DELETE FROM comments WHERE id = ?").bind(existing.id)
      : db()
          .prepare("DELETE FROM comments WHERE id = ? AND author_id = ?")
          .bind(existing.id, memberId),
  ]);

  return {
    deleted: true,
    postId: existing.post_id,
    authorHandle: existing.author_handle,
  };
}
