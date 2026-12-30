import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findMemberAuthById } from "./db";
import { passwordFingerprint } from "./password";
import { signSessionToken, toOwnProfile, verifySessionToken } from "./session";
import type { MemberAuth, OwnProfile } from "./types";

export { toOwnProfile };

const COOKIE_NAME = "bc_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured (16+ chars) in production.");
  }
  return "dev-only-burnham-club-session-secret";
}

export function getInviteCode(): string {
  const code = process.env.CLUB_INVITE_CODE?.trim();
  if (code) return code;
  if (process.env.NODE_ENV === "production") {
    throw new Error("CLUB_INVITE_CODE must be configured in production.");
  }
  return "burnham-local";
}

export function verifyInviteCode(input: string): boolean {
  const expected = Buffer.from(getInviteCode().toLowerCase());
  const provided = Buffer.from(input.trim().toLowerCase());
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(expected, provided);
}

export async function createSessionCookie(
  member: Pick<MemberAuth, "id" | "password_hash">
): Promise<void> {
  const [cookieStore, pw] = await Promise.all([
    cookies(),
    passwordFingerprint(member.password_hash),
  ]);
  const value = signSessionToken(
    {
      sub: member.id,
      pw,
      exp: Date.now() + SESSION_TTL_MS,
    },
    getSessionSecret()
  );

  cookieStore.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Server-only helper returning full MemberAuth (validates password fingerprint). */
export async function getCurrentMemberAuth(): Promise<MemberAuth | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const payload = verifySessionToken(raw, getSessionSecret());
  if (!payload) return null;

  const member = await findMemberAuthById(payload.sub);
  if (!member) return null;

  const currentPw = await passwordFingerprint(member.password_hash);
  if (payload.pw !== currentPw) return null;

  return member;
}

export async function getCurrentMember(): Promise<OwnProfile | null> {
  const auth = await getCurrentMemberAuth();
  return auth ? toOwnProfile(auth) : null;
}

export async function requireMember(): Promise<OwnProfile> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  return member;
}
