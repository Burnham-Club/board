export const POST_TAGS = [
  { id: "building", label: "Building", navLabel: "building" },
  { id: "news", label: "News", navLabel: "news" },
  { id: "question", label: "Question", navLabel: "questions" },
  { id: "job", label: "Job", navLabel: "jobs" },
  { id: "capital", label: "Capital", navLabel: "capital" },
  { id: "event", label: "Event", navLabel: "events" },
] as const;

export type PostTag = (typeof POST_TAGS)[number]["id"];

export function isValidPostTag(value: string): value is PostTag {
  return POST_TAGS.some((t) => t.id === value);
}

export function getTagLabel(tag: PostTag): string {
  return POST_TAGS.find((t) => t.id === tag)?.label ?? tag;
}

export const MEMBER_TYPES = [
  { id: "founder", label: "Founder" },
  { id: "builder", label: "Builder" },
  { id: "investor", label: "Investor" },
  { id: "corporate", label: "Corporate" },
  { id: "operator", label: "Operator" },
  { id: "other", label: "Other" },
] as const;

export const MAX_MEMBER_TYPES = 2;

export type MemberType = (typeof MEMBER_TYPES)[number]["id"];

export function isValidMemberType(value: string): value is MemberType {
  return MEMBER_TYPES.some((t) => t.id === value);
}

export function parseMemberTypes(value: string): MemberType[] {
  if (!value) return [];
  const seen = new Set<MemberType>();
  for (const part of value.split(/[,/&+]|(?:\band\b)/i)) {
    const clean = part.trim().toLowerCase();
    if (isValidMemberType(clean) && !seen.has(clean)) {
      seen.add(clean);
      if (seen.size >= MAX_MEMBER_TYPES) break;
    }
  }
  return Array.from(seen);
}

export function serializeMemberTypes(types: readonly string[]): string {
  const seen = new Set<MemberType>();
  for (const t of types) {
    const clean = t.trim().toLowerCase();
    if (isValidMemberType(clean) && !seen.has(clean)) {
      seen.add(clean);
      if (seen.size >= MAX_MEMBER_TYPES) break;
    }
  }
  return Array.from(seen).join(",");
}

export function getMemberTypeLabel(value: string): string {
  return parseMemberTypes(value)
    .map((id) => MEMBER_TYPES.find((t) => t.id === id)?.label ?? id)
    .join(" / ");
}

/** Own editable profile — never contains password_hash. */
export interface OwnProfile {
  id: string;
  email: string;
  handle: string;
  member_type: string;
  full_name: string;
  company_role: string;
  signal_handle: string;
  website_url: string;
  x_handle: string;
  building: string;
  capabilities: string;
  needs: string;
  is_public: boolean;
  onboarded: boolean;
  is_admin: boolean;
  created_at: string;
}

/** Server-only row including password_hash. Never pass to Client Components. */
export interface MemberAuth extends OwnProfile {
  password_hash: string;
}

/** Safe public view for /people and public /u/[handle]. Never contains email or hash. */
export interface PublicMember {
  id: string;
  handle: string;
  member_type: string;
  full_name: string;
  company_role: string;
  signal_handle: string;
  website_url: string;
  x_handle: string;
  building: string;
  capabilities: string;
  needs: string;
  is_public: true;
  created_at: string;
}

/** Safe stub when viewing a private member's /u/[handle]. */
export interface PrivateMemberStub {
  id: string;
  handle: string;
  is_public: false;
  created_at: string;
}

export type MemberView = PublicMember | PrivateMemberStub;

export interface FeedPost {
  id: string;
  author_id: string;
  author_handle: string;
  author_is_admin: boolean;
  tag: PostTag;
  title: string;
  url: string;
  body: string;
  created_at: string;
  is_pinned: boolean;
  points: number;
  comment_count: number;
  viewer_upvoted: boolean;
}

export interface PostComment {
  id: string;
  post_id: string;
  author_id: string;
  author_handle: string;
  author_is_admin: boolean;
  parent_id: string | null;
  body: string;
  created_at: string;
  points: number;
  viewer_upvoted: boolean;
}

export interface AuthorComment {
  id: string;
  post_id: string;
  body: string;
  created_at: string;
  post_title: string;
  post_tag: PostTag;
}
