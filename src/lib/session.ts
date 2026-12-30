import crypto from "crypto";
import type { MemberAuth, OwnProfile } from "./types";

export interface SessionPayload {
  sub: string;
  pw: string;
  exp: number;
}

export function signSessionToken(
  payload: SessionPayload,
  secret: string
): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  nowMs = Date.now()
): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.sub || typeof parsed.pw !== "string" || !parsed.exp) return null;
    if (nowMs > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function toOwnProfile(auth: MemberAuth): OwnProfile {
  const { password_hash: _hash, ...profile } = auth;
  void _hash;
  return profile;
}
