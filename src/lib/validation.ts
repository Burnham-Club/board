import type { OwnProfile } from "./types";

export const USERNAME_REGEX = /^[a-z0-9_-]{2,24}$/;

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function isValidUsername(input: string): boolean {
  return USERNAME_REGEX.test(normalizeUsername(input));
}

export const PROFILE_LIMITS = {
  full_name: 80,
  company_role: 100,
  building: 400,
  capabilities: 400,
  needs: 400,
  signal_handle: 50,
  website_url: 200,
  x_handle: 40,
} as const;

/** Single source of truth for mandatory fields on public profiles. */
export const PUBLIC_REQUIRED_FIELDS = [
  { key: "member_type", label: "Role type" },
  { key: "company_role", label: "Role / company" },
  { key: "building", label: "Building" },
  { key: "capabilities", label: "Can help with" },
  { key: "needs", label: "Needs" },
] as const;

export function isProfileComplete(
  profile: Pick<
    OwnProfile,
    | "onboarded"
    | "handle"
    | "full_name"
    | "is_public"
    | "member_type"
    | "company_role"
    | "building"
    | "capabilities"
    | "needs"
  >
): boolean {
  if (!profile.onboarded) return false;
  if (!profile.handle.trim() || !profile.full_name.trim()) return false;
  if (!profile.is_public) return true;
  return PUBLIC_REQUIRED_FIELDS.every((f) => profile[f.key].trim().length > 0);
}

/** Strict allow-list for post-profile redirect destinations. Blocks open redirects. */
export function sanitizeNextPath(raw: string | undefined | null): string {
  if (!raw) return "/";
  const s = raw.trim();
  if (s === "/" || s === "/submit") return s;
  if (s === "compose" || s === "/?compose=1") return "/submit";
  if (s === "/people") return s;
  if (/^\/post\/[a-z0-9-]{6,64}$/i.test(s)) return s;
  if (/^\/u\/[a-z0-9_-]{2,24}$/i.test(s)) return s;
  return "/";
}

/** Classic HN time-decay ranking score. */
export function computeHnScore(
  points: number,
  createdAtIso: string,
  nowMs = Date.now()
): number {
  const createdMs = Date.parse(createdAtIso);
  const ageHours = Number.isNaN(createdMs)
    ? 0
    : Math.max(0, (nowMs - createdMs) / 3_600_000);
  return Math.max(0, points) / Math.pow(ageHours + 2, 1.5);
}

/** Order feed posts by HN score or recency, keeping a pinned post first when enabled. */
export function sortFeedPosts<
  T extends { is_pinned: boolean; points: number; created_at: string },
>(
  posts: readonly T[],
  sort: "top" | "new",
  pinFirst: boolean,
  nowMs = Date.now()
): T[] {
  const copy = [...posts];
  copy.sort((a, b) => {
    if (pinFirst && a.is_pinned !== b.is_pinned) {
      return a.is_pinned ? -1 : 1;
    }
    if (sort === "top") {
      const scoreDiff =
        computeHnScore(b.points, b.created_at, nowMs) -
        computeHnScore(a.points, a.created_at, nowMs);
      if (scoreDiff !== 0) return scoreDiff;
    }
    return Date.parse(b.created_at) - Date.parse(a.created_at);
  });
  return copy;
}
