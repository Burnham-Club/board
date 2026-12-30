"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearSessionCookie,
  createSessionCookie,
  getCurrentMember,
  getCurrentMemberAuth,
  verifyInviteCode,
} from "@/lib/auth";
import {
  consumeResetTokenAtomic,
  countRecentIntros,
  countRecentResetTokens,
  createComment,
  createMemberWithPassword,
  createPost,
  createResetToken,
  deleteOwnComment,
  deleteOwnPost,
  findMemberAuthByEmail,
  findMemberAuthById,
  findMemberAuthByIdentifier,
  getPostById,
  recordIntroSend,
  updateMemberPassword,
  updateOwnProfile,
  UserFacingError,
} from "@/lib/db";
import { sendPasswordResetEmail, sendReachOutEmail } from "@/lib/email";
import { isSafeHttpUrl, normalizeXHandle } from "@/lib/format";
import {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from "@/lib/password";
import {
  isValidMemberType,
  isValidPostTag,
  MAX_MEMBER_TYPES,
} from "@/lib/types";
import {
  isProfileComplete,
  isValidUsername,
  PROFILE_LIMITS,
  PUBLIC_REQUIRED_FIELDS,
  sanitizeNextPath,
} from "@/lib/validation";

export type ActionState = {
  error?: string;
  ok?: string;
  devResetUrl?: string;
} | null;

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function rawStr(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

// ============================================================================
// Auth Actions
// ============================================================================

export async function loginAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const identifier = str(formData, "identifier");
  const password = rawStr(formData, "password");
  if (!identifier || !password) {
    return { error: "Bad login." };
  }

  const member = await findMemberAuthByIdentifier(identifier);
  if (!member) {
    // Keep timing flat so login cannot enumerate accounts
    await verifyPassword(password, DUMMY_PASSWORD_HASH);
    return { error: "Bad login." };
  }

  const valid = await verifyPassword(password, member.password_hash);
  if (!valid) {
    return { error: "Bad login." };
  }

  await createSessionCookie(member);
  redirect("/");
}

const RegisterSchema = z.object({
  email: z.string().email("Valid email is required.").max(180),
  username: z.string().refine(isValidUsername, {
    message:
      "Username must be 2-24 lowercase letters, numbers, underscores, or hyphens.",
  }),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  inviteCode: z.string().min(1, "Club invite code is required."),
});

export async function registerAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = RegisterSchema.safeParse({
    email: str(formData, "email").toLowerCase(),
    username: str(formData, "username").toLowerCase(),
    password: rawStr(formData, "password"),
    inviteCode: str(formData, "inviteCode"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid input." };
  }

  if (!verifyInviteCode(parsed.data.inviteCode)) {
    return { error: "Invalid club invite code." };
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password);
    const member = await createMemberWithPassword({
      email: parsed.data.email,
      handle: parsed.data.username,
      passwordHash,
    });
    await createSessionCookie(member);
  } catch (err) {
    if (err instanceof UserFacingError) {
      return { error: err.message };
    }
    return { error: "Could not create account." };
  }

  redirect("/profile");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}

export async function requestResetAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = str(formData, "email").toLowerCase();
  if (!z.string().email().safeParse(email).success) {
    return { error: "Enter a valid email address." };
  }

  const neutral =
    "If an account exists for that email, a reset link has been sent.";

  const member = await findMemberAuthByEmail(email);
  if (!member) {
    return { ok: neutral };
  }

  const recentCount = await countRecentResetTokens(email, 60);
  if (recentCount >= 3) {
    return { ok: neutral };
  }

  try {
    const token = await createResetToken(email);
    const res = await sendPasswordResetEmail(email, token);
    return { ok: neutral, devResetUrl: res.devResetUrl };
  } catch (err) {
    console.error("password reset send failed:", err);
    return { ok: neutral };
  }
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = str(formData, "token");
  const newPassword = rawStr(formData, "newPassword");
  const confirmPassword = rawStr(formData, "confirmPassword");

  if (!token) return { error: "Reset link is invalid or expired." };
  if (newPassword.length < 8 || newPassword.length > 128) {
    return { error: "Password must be 8-128 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const email = await consumeResetTokenAtomic(token);
  if (!email) {
    return { error: "Reset link is invalid or expired." };
  }

  const member = await findMemberAuthByEmail(email);
  if (!member) {
    return { error: "Reset link is invalid or expired." };
  }

  const nextHash = await hashPassword(newPassword);
  await updateMemberPassword(member.id, nextHash);
  await createSessionCookie({ id: member.id, password_hash: nextHash });
  redirect("/");
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getCurrentMemberAuth();
  if (!member) redirect("/login");

  const currentPassword = rawStr(formData, "currentPassword");
  const newPassword = rawStr(formData, "newPassword");
  const confirmPassword = rawStr(formData, "confirmPassword");

  const ok = await verifyPassword(currentPassword, member.password_hash);
  if (!ok) return { error: "Current password is incorrect." };
  if (newPassword.length < 8 || newPassword.length > 128) {
    return { error: "New password must be 8-128 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const nextHash = await hashPassword(newPassword);
  await updateMemberPassword(member.id, nextHash);
  // New password fingerprint invalidates sessions on all other devices
  await createSessionCookie({ id: member.id, password_hash: nextHash });
  return { ok: "Password updated. Other devices have been signed out." };
}

// ============================================================================
// Profile Action (usernames are permanent; hidden fields preserved on Private)
// ============================================================================

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");

  const wasComplete = isProfileComplete(member);
  const isPublic = str(formData, "visibility") !== "private";
  const nextUrl = sanitizeNextPath(str(formData, "next"));

  const rawMemberTypes = formData
    .getAll("member_type")
    .flatMap((v) => (typeof v === "string" ? v.split(",") : []))
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  for (const t of rawMemberTypes) {
    if (!isValidMemberType(t)) {
      return { error: "Invalid role type." };
    }
  }
  const uniqueMemberTypes = Array.from(new Set(rawMemberTypes));
  if (uniqueMemberTypes.length > MAX_MEMBER_TYPES) {
    return { error: `Choose up to ${MAX_MEMBER_TYPES} role types.` };
  }

  const patch = {
    is_public: isPublic,
    full_name: str(formData, "full_name").slice(0, PROFILE_LIMITS.full_name),
    member_type: uniqueMemberTypes.join(","),
    company_role: str(formData, "company_role").slice(0, PROFILE_LIMITS.company_role),
    building: str(formData, "building").slice(0, PROFILE_LIMITS.building),
    capabilities: str(formData, "capabilities").slice(0, PROFILE_LIMITS.capabilities),
    needs: str(formData, "needs").slice(0, PROFILE_LIMITS.needs),
    signal_handle: str(formData, "signal_handle").slice(0, PROFILE_LIMITS.signal_handle),
    website_url: str(formData, "website_url").slice(0, PROFILE_LIMITS.website_url),
    x_handle: normalizeXHandle(str(formData, "x_handle")).slice(
      0,
      PROFILE_LIMITS.x_handle
    ),
  };

  if (!patch.full_name) {
    return { error: "Name is required." };
  }
  if (patch.is_public) {
    for (const field of PUBLIC_REQUIRED_FIELDS) {
      if (!patch[field.key]) {
        return { error: `${field.label} is required for public profiles.` };
      }
    }
  }
  if (!isSafeHttpUrl(patch.website_url)) {
    return { error: "Website must start with http:// or https://" };
  }

  try {
    await updateOwnProfile(member.id, patch);
  } catch {
    return { error: "Could not save profile." };
  }

  revalidatePath("/people");
  revalidatePath(`/u/${member.handle}`);
  revalidatePath("/profile");

  if (!wasComplete || nextUrl !== "/") {
    redirect(nextUrl);
  }

  return { ok: "Profile updated." };
}

// ============================================================================
// Posts, Comments, and Reach-Out Actions
// ============================================================================

export async function createPostAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  if (!isProfileComplete(member)) {
    return { error: "Complete required profile fields before posting." };
  }

  const tag = str(formData, "tag");
  const title = str(formData, "title");
  const url = str(formData, "url");
  const body = str(formData, "body");

  if (!tag) return { error: "Please select a category." };
  if (!isValidPostTag(tag)) return { error: "Invalid category." };
  if (title.length < 5 || title.length > 180) {
    return { error: "Title must be 5-180 characters." };
  }
  if (!isSafeHttpUrl(url)) {
    return { error: "URL must start with http:// or https://" };
  }
  if (body.length > 5000) {
    return { error: "Text must be 5,000 characters or fewer." };
  }

  try {
    await createPost({ authorId: member.id, tag, title, url, body });
  } catch {
    return { error: "Could not publish post." };
  }

  revalidatePath("/");
  redirect("/");
}

export async function deletePostAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");

  const postId = str(formData, "postId");
  if (!postId) return { error: "Missing post." };

  const deleted = await deleteOwnPost(postId, member.id);
  if (!deleted) return { error: "Could not delete post." };

  revalidatePath("/");
  revalidatePath(`/post/${postId}`);
  revalidatePath(`/u/${member.handle}`);
  revalidatePath(`/u/${member.handle}/submissions`);
  redirect("/");
}

export async function createCommentAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  if (!isProfileComplete(member)) {
    return { error: "Complete required profile fields before commenting." };
  }

  const postId = str(formData, "postId");
  const parentId = str(formData, "parentId") || null;
  const body = str(formData, "body");

  if (!postId) return { error: "Missing post." };
  if (!body || body.length > 4000) {
    return { error: "Comment must be 1-4,000 characters." };
  }

  try {
    await createComment({ postId, authorId: member.id, parentId, body });
  } catch {
    return { error: "Could not add comment." };
  }

  revalidatePath(`/post/${postId}`);
  redirect(`/post/${postId}`);
}

export async function deleteCommentAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");

  const commentId = str(formData, "commentId");
  const fallbackPostId = str(formData, "postId");
  if (!commentId) return { error: "Missing comment." };

  const result = await deleteOwnComment(commentId, member.id);
  if (!result.deleted) {
    return { error: "Could not delete comment." };
  }

  const targetPostId = result.postId || fallbackPostId;
  revalidatePath("/");
  if (targetPostId) revalidatePath(`/post/${targetPostId}`);
  revalidatePath(`/u/${member.handle}`);
  revalidatePath(`/u/${member.handle}/comments`);

  if (targetPostId) {
    redirect(`/post/${targetPostId}`);
  }
  return { ok: "Comment deleted." };
}

export async function reachOutAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const sender = await getCurrentMember();
  if (!sender) redirect("/login");
  if (!isProfileComplete(sender)) {
    return { error: "Complete required profile fields before reaching out." };
  }

  const recipientId = str(formData, "recipientId");
  const postId = str(formData, "postId") || null;
  const note = str(formData, "note");

  if (!recipientId || recipientId === sender.id) {
    return { error: "Invalid recipient." };
  }
  if (!note || note.length > 2000) {
    return { error: "Message must be 1-2,000 characters." };
  }

  const recent = await countRecentIntros(sender.id, 60);
  if (recent >= 10) {
    return { error: "Hourly reach-out limit reached. Try again later." };
  }

  const recipient = await findMemberAuthById(recipientId);
  if (!recipient) {
    return { error: "Member not found." };
  }

  const post = postId ? await getPostById(postId, sender.id) : null;

  try {
    await sendReachOutEmail({
      sender,
      recipientEmail: recipient.email,
      post,
      note,
    });
    await recordIntroSend({
      postId: post?.id ?? null,
      senderId: sender.id,
      recipientId: recipient.id,
    });
  } catch {
    return { error: "Could not send message right now." };
  }

  return { ok: `Sent to ${recipient.handle}.` };
}
