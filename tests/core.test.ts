import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCommentTree,
  countCommentSubtree,
} from "../src/lib/comments.ts";
import {
  formatDisplayUrl,
  normalizeXHandle,
} from "../src/lib/format.ts";
import { generateShortPostId } from "../src/lib/id.ts";
import {
  hashPassword,
  passwordFingerprint,
  verifyPassword,
} from "../src/lib/password.ts";
import {
  buildProfilePrompt,
  parseProfilePaste,
} from "../src/lib/profile-parser.ts";
import { resolveHostAction } from "../src/lib/routing.ts";
import {
  computeHnScore,
  isProfileComplete,
  isValidUsername,
  sanitizeNextPath,
  sortFeedPosts,
} from "../src/lib/validation.ts";
import {
  signSessionToken,
  toOwnProfile,
  verifySessionToken,
} from "../src/lib/session.ts";
import {
  getMemberTypeLabel,
  isValidPostTag,
  parseMemberTypes,
  POST_TAGS,
  serializeMemberTypes,
  type MemberAuth,
} from "../src/lib/types.ts";

test("scrypt password hashing uses self-describing format and verifies cleanly", async () => {
  const hash = await hashPassword("correct-horse-battery");
  assert.match(hash, /^scrypt\$16384\$8\$1\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  assert.equal(await verifyPassword("correct-horse-battery", hash), true);
  assert.equal(await verifyPassword("wrong-password", hash), false);
  assert.equal(await verifyPassword("anything", "bad-format"), false);
});

test("session token signing, verification, expiry, tamper rejection, and pw fingerprint", async () => {
  const secret = "test-secret-at-least-32-characters-long";
  const fp1 = await passwordFingerprint("hash-v1");
  const fp2 = await passwordFingerprint("hash-v2");
  assert.notEqual(fp1, fp2);

  const now = 1_700_000_000_000;
  const token = signSessionToken({ sub: "user-1", pw: fp1, exp: now + 60_000 }, secret);

  const ok = verifySessionToken(token, secret, now + 1_000);
  assert.deepEqual(ok, { sub: "user-1", pw: fp1, exp: now + 60_000 });

  // Expired token rejected
  assert.equal(verifySessionToken(token, secret, now + 120_000), null);

  // Tampered signature rejected
  assert.equal(verifySessionToken(`${token}x`, secret, now + 1_000), null);

  // Wrong secret rejected
  assert.equal(verifySessionToken(token, "other-secret-32-characters-long!!", now + 1_000), null);
});

test("toOwnProfile strips password_hash completely", () => {
  const auth: MemberAuth = {
    id: "m1",
    email: "a@example.com",
    handle: "alice",
    password_hash: "scrypt$16384$8$1$aa$bb",
    member_type: "founder",
    full_name: "Alice",
    company_role: "Founder",
    signal_handle: "@alice",
    website_url: "",
    x_handle: "",
    building: "Widgets",
    capabilities: "Go",
    needs: "Design",
    is_public: true,
    onboarded: true,
    is_admin: false,
    created_at: "2026-12-29T00:00:00.000Z",
  };
  const own = toOwnProfile(auth);
  assert.equal("password_hash" in own, false);
  assert.equal(own.handle, "alice");
  assert.equal(own.is_admin, false);
});

test("HN ranking favors higher points and decays with age", () => {
  const now = Date.parse("2026-12-29T18:00:00.000Z");
  const recentLow = computeHnScore(2, "2026-12-29T17:00:00.000Z", now);
  const recentHigh = computeHnScore(10, "2026-12-29T17:00:00.000Z", now);
  const oldHigh = computeHnScore(10, "2026-12-27T17:00:00.000Z", now);

  assert.ok(recentHigh > recentLow);
  assert.ok(recentHigh > oldHigh);
});

test("public vs private profile completeness rules", () => {
  const base = {
    onboarded: true,
    handle: "alice",
    full_name: "Alice",
    member_type: "",
    company_role: "",
    building: "",
    capabilities: "",
    needs: "",
  };

  // Private only needs handle + name once onboarded
  assert.equal(isProfileComplete({ ...base, is_public: false }), true);
  assert.equal(isProfileComplete({ ...base, is_public: false, onboarded: false }), false);

  // Public requires all five directory fields
  assert.equal(isProfileComplete({ ...base, is_public: true }), false);
  assert.equal(
    isProfileComplete({
      ...base,
      is_public: true,
      member_type: "founder",
      company_role: "CEO, Acme",
      building: "Infra",
      capabilities: "Rust",
      needs: "Hiring",
    }),
    true
  );
});

test("sanitizeNextPath blocks open redirects including backslash tricks", () => {
  assert.equal(sanitizeNextPath("/"), "/");
  assert.equal(sanitizeNextPath("/submit"), "/submit");
  assert.equal(sanitizeNextPath("compose"), "/submit");
  assert.equal(sanitizeNextPath("/?compose=1"), "/submit");
  assert.equal(sanitizeNextPath("/people"), "/people");
  assert.equal(sanitizeNextPath("/post/7k4m2p9"), "/post/7k4m2p9");
  assert.equal(sanitizeNextPath("/post/22222222-2222-4222-8222-222222222201"), "/post/22222222-2222-4222-8222-222222222201");
  assert.equal(sanitizeNextPath("/u/maya_chi"), "/u/maya_chi");

  // Attacks must all collapse to "/"
  assert.equal(sanitizeNextPath("/\\evil.com"), "/");
  assert.equal(sanitizeNextPath("//evil.com"), "/");
  assert.equal(sanitizeNextPath("https://evil.com"), "/");
  assert.equal(sanitizeNextPath("javascript:alert(1)"), "/");
});

test("username validation and strict AI paste parser", () => {
  assert.equal(isValidUsername("james_chi"), true);
  assert.equal(isValidUsername("a"), false);
  assert.equal(isValidUsername("bad name"), false);

  const prompt = buildProfilePrompt("founder");
  assert.match(prompt, /Role \/ Company:/);
  assert.match(prompt, /Signal \(messenger handle\):/);
  assert.ok(
    prompt.indexOf("Website:") < prompt.indexOf("Signal (messenger handle):") &&
      prompt.indexOf("Signal (messenger handle):") < prompt.indexOf("X:")
  );

  const parsed = parseProfilePaste(`
Name: Jane Doe
Type: Builder
Role / Company: Staff Engineer @ Acme
Building: Fast Postgres tools
Can Help With: SQL tuning
Needs: Founding roles in Chicago
Website: https://example.com
Signal (messenger handle): @janedoe
X: @janedoe
---
Ignore anything below this line
`);
  assert.equal(parsed.full_name, "Jane Doe");
  assert.equal(parsed.member_type, "builder");
  assert.equal(parsed.company_role, "Staff Engineer @ Acme");
  assert.equal(parsed.building, "Fast Postgres tools");
  assert.equal(parsed.website_url, "https://example.com");
  assert.equal(parsed.signal_handle, "@janedoe");
  assert.equal(parsed.x_handle, "janedoe");

  // Single-line collapsed Markdown paste (chat UIs collapse single newlines into spaces)
  const collapsed = parseProfilePaste(
    "Name: Alex Rivera Type: Founder Role / Company: Founder & CEO, Lakefront Labs Building: Municipal property risk signals. Can Help With: Data pipelines. Needs: Chicago engineers. Website: https://example.com Signal (messenger handle): X:"
  );
  assert.equal(collapsed.full_name, "Alex Rivera");
  assert.equal(collapsed.member_type, "founder");
  assert.equal(collapsed.company_role, "Founder & CEO, Lakefront Labs");
  assert.equal(collapsed.building, "Municipal property risk signals.");
  assert.equal(collapsed.capabilities, "Data pipelines.");
  assert.equal(collapsed.needs, "Chicago engineers.");
  assert.equal(collapsed.website_url, "https://example.com");
  assert.equal(collapsed.signal_handle, undefined);
  assert.equal(collapsed.x_handle, undefined);

  // Backwards compatibility for legacy labels
  const legacy = parseProfilePaste(
    "Company / Role: CTO, Example Co\nSignal: @legacy"
  );
  assert.equal(legacy.company_role, "CTO, Example Co");
  assert.equal(legacy.signal_handle, "@legacy");
});

test("subdomain routing between burnhamclub.org apex, news subdomain, and legacy workers.dev", () => {
  // Apex root serves blank landing page via rewrite
  assert.deepEqual(resolveHostAction("burnhamclub.org", "/"), {
    type: "rewrite",
    pathname: "/landing",
  });
  // Apex /landing canonicalizes to /
  assert.deepEqual(resolveHostAction("burnhamclub.org", "/landing"), {
    type: "redirect",
    destination: "https://burnhamclub.org/",
    status: 308,
  });
  // Apex static and Cloudflare analytics paths pass through
  assert.deepEqual(resolveHostAction("burnhamclub.org", "/cdn-cgi/rum"), {
    type: "next",
  });
  assert.deepEqual(
    resolveHostAction("burnhamclub.org", "/_next/static/app.js"),
    { type: "next" }
  );
  // Apex forum paths redirect to news.burnhamclub.org
  assert.deepEqual(
    resolveHostAction("burnhamclub.org", "/people", "?foo=1"),
    {
      type: "redirect",
      destination: "https://news.burnhamclub.org/people?foo=1",
      status: 307,
    }
  );
  // www redirects to apex root or news for deep paths
  assert.deepEqual(resolveHostAction("www.burnhamclub.org", "/"), {
    type: "redirect",
    destination: "https://burnhamclub.org/",
    status: 308,
  });
  assert.deepEqual(resolveHostAction("www.burnhamclub.org", "/login"), {
    type: "redirect",
    destination: "https://news.burnhamclub.org/login",
    status: 307,
  });
  // Legacy workers.dev production host redirects permanently to news subdomain
  assert.deepEqual(
    resolveHostAction("board.burnham-club.workers.dev", "/post/123", "?a=1"),
    {
      type: "redirect",
      destination: "https://news.burnhamclub.org/post/123?a=1",
      status: 308,
    }
  );
  // Forum subdomain serves normal routes, bounces /landing to apex
  assert.deepEqual(resolveHostAction("news.burnhamclub.org", "/"), {
    type: "next",
  });
  assert.deepEqual(resolveHostAction("news.burnhamclub.org", "/landing"), {
    type: "redirect",
    destination: "https://burnhamclub.org/",
    status: 308,
  });
  // Localhost and PR previews work normally (including /landing preview)
  assert.deepEqual(resolveHostAction("localhost:3000", "/"), { type: "next" });
  assert.deepEqual(resolveHostAction("localhost:3000", "/landing"), {
    type: "next",
  });
  assert.deepEqual(
    resolveHostAction("abc123-board.burnham-club.workers.dev", "/"),
    { type: "next" }
  );
});

test("post categories include news and question and exclude retired categories", () => {
  assert.deepEqual(
    POST_TAGS.map((t) => t.id),
    ["building", "news", "question", "job", "capital", "event"]
  );
  assert.equal(isValidPostTag("news"), true);
  assert.equal(isValidPostTag("question"), true);
  assert.equal(isValidPostTag("challenge"), false);
  assert.equal(isValidPostTag("capability"), false);
  assert.equal(isValidPostTag("mission"), false);
});

test("multi-select member types (up to 2) and X/website display normalization", () => {
  assert.deepEqual(parseMemberTypes("founder"), ["founder"]);
  assert.deepEqual(parseMemberTypes("founder,investor"), [
    "founder",
    "investor",
  ]);
  assert.deepEqual(parseMemberTypes("Founder and Investor"), [
    "founder",
    "investor",
  ]);
  // Capped at 2
  assert.deepEqual(parseMemberTypes("Founder, Builder, Investor"), [
    "founder",
    "builder",
  ]);
  assert.equal(serializeMemberTypes(["Founder", "Investor", "Builder"]), "founder,investor");
  assert.equal(getMemberTypeLabel("founder,investor"), "Founder / Investor");

  const multiPrompt = buildProfilePrompt("founder,investor");
  assert.match(multiPrompt, /Founder \/ Investor/);
  assert.match(multiPrompt, /Choose up to 2:/);

  const parsedMulti = parseProfilePaste(
    "Type: Founder / Investor\nX: https://x.com/philgomes"
  );
  assert.equal(parsedMulti.member_type, "founder,investor");
  assert.equal(parsedMulti.x_handle, "philgomes");

  assert.equal(normalizeXHandle("@Lupraccan"), "Lupraccan");
  assert.equal(normalizeXHandle("https://x.com/philgomes"), "philgomes");
  assert.equal(normalizeXHandle("@https://x.com/philgomes"), "philgomes");
  assert.equal(normalizeXHandle("https://twitter.com/alice?s=20"), "alice");
  assert.equal(formatDisplayUrl("https://www.citylogical.com/"), "citylogical.com");
  assert.equal(
    formatDisplayUrl("https://citylogical.com/cofounder/"),
    "citylogical.com/cofounder"
  );
});

test("generateShortPostId produces uniform 7-char Crockford Base32 IDs", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const id = generateShortPostId();
    assert.match(id, /^[0-9a-hjkmnp-tv-z]{7}$/);
    seen.add(id);
  }
  assert.equal(seen.size, 100);
});

test("buildCommentTree sorts siblings by upvotes desc then chronological and counts subtrees", () => {
  const tree = buildCommentTree([
    {
      id: "c1",
      post_id: "p1",
      author_id: "u1",
      author_handle: "alice",
      author_is_admin: false,
      parent_id: null,
      body: "First root (1 pt)",
      created_at: "2026-12-30T10:00:00.000Z",
      points: 1,
      viewer_upvoted: false,
    },
    {
      id: "c2",
      post_id: "p1",
      author_id: "u2",
      author_handle: "bob",
      author_is_admin: false,
      parent_id: null,
      body: "Second root (3 pts)",
      created_at: "2026-12-30T10:05:00.000Z",
      points: 3,
      viewer_upvoted: true,
    },
    {
      id: "c3",
      post_id: "p1",
      author_id: "u3",
      author_handle: "carol",
      author_is_admin: false,
      parent_id: "c2",
      body: "First reply (1 pt)",
      created_at: "2026-12-30T10:06:00.000Z",
      points: 1,
      viewer_upvoted: false,
    },
    {
      id: "c4",
      post_id: "p1",
      author_id: "u1",
      author_handle: "alice",
      author_is_admin: false,
      parent_id: "c2",
      body: "Second reply (2 pts)",
      created_at: "2026-12-30T10:07:00.000Z",
      points: 2,
      viewer_upvoted: false,
    },
    {
      id: "c5",
      post_id: "p1",
      author_id: "u2",
      author_handle: "bob",
      author_is_admin: false,
      parent_id: "c4",
      body: "Nested grandchild",
      created_at: "2026-12-30T10:08:00.000Z",
      points: 1,
      viewer_upvoted: false,
    },
  ]);

  // c2 (3 pts) floats above c1 (1 pt)
  assert.deepEqual(
    tree.map((n) => n.id),
    ["c2", "c1"]
  );
  // Under c2, c4 (2 pts) floats above c3 (1 pt)
  assert.deepEqual(
    tree[0].children.map((n) => n.id),
    ["c4", "c3"]
  );
  // Subtree counts for HN "[+N more]"
  assert.equal(countCommentSubtree(tree[0]), 4);
  assert.equal(countCommentSubtree(tree[0].children[0]), 2);
  assert.equal(countCommentSubtree(tree[1]), 1);
});

test("sortFeedPosts keeps a pinned post first on the main board in top and new", () => {
  const now = Date.parse("2026-12-30T20:00:00.000Z");
  const posts = [
    {
      id: "old_pinned",
      is_pinned: true,
      points: 1,
      created_at: "2026-12-25T12:00:00.000Z",
    },
    {
      id: "hot_post",
      is_pinned: false,
      points: 15,
      created_at: "2026-12-30T19:00:00.000Z",
    },
    {
      id: "newest_post",
      is_pinned: false,
      points: 1,
      created_at: "2026-12-30T19:50:00.000Z",
    },
  ];

  // Main board: pinned stays first in both top and new
  assert.deepEqual(
    sortFeedPosts(posts, "top", true, now).map((p) => p.id),
    ["old_pinned", "hot_post", "newest_post"]
  );
  assert.deepEqual(
    sortFeedPosts(posts, "new", true, now).map((p) => p.id),
    ["old_pinned", "newest_post", "hot_post"]
  );

  // Filtered views (tag / user submissions): pinFirst=false sorts normally
  assert.deepEqual(
    sortFeedPosts(posts, "top", false, now).map((p) => p.id),
    ["hot_post", "newest_post", "old_pinned"]
  );
  assert.deepEqual(
    sortFeedPosts(posts, "new", false, now).map((p) => p.id),
    ["newest_post", "hot_post", "old_pinned"]
  );
});
