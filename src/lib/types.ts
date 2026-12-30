export const POST_TAGS = [
  { id: "building", label: "Building", navLabel: "building" },
  { id: "job", label: "Job", navLabel: "jobs" },
  { id: "challenge", label: "Challenge", navLabel: "challenges" },
  { id: "capital", label: "Capital", navLabel: "capital" },
  { id: "capability", label: "Capability", navLabel: "capabilities" },
  { id: "mission", label: "Mission", navLabel: "missions" },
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

export type MemberType = (typeof MEMBER_TYPES)[number]["id"];

export function isValidMemberType(value: string): value is MemberType {
  return MEMBER_TYPES.some((t) => t.id === value);
}

export function getMemberTypeLabel(value: string): string {
  return MEMBER_TYPES.find((t) => t.id === value)?.label ?? "";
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
  tag: PostTag;
  title: string;
  url: string;
  body: string;
  created_at: string;
  points: number;
  comment_count: number;
  viewer_upvoted: boolean;
}

export interface PostComment {
  id: string;
  post_id: string;
  author_id: string;
  author_handle: string;
  parent_id: string | null;
  body: string;
  created_at: string;
}

export interface AuthorComment {
  id: string;
  post_id: string;
  body: string;
  created_at: string;
  post_title: string;
  post_tag: PostTag;
}
