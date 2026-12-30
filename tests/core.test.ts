import assert from "node:assert/strict";
import test from "node:test";
import {
  hashPassword,
  passwordFingerprint,
  verifyPassword,
} from "../src/lib/password.ts";
import {
  buildProfilePrompt,
  parseProfilePaste,
} from "../src/lib/profile-parser.ts";
import {
  computeHnScore,
  isProfileComplete,
  isValidUsername,
  sanitizeNextPath,
} from "../src/lib/validation.ts";
import {
  signSessionToken,
  toOwnProfile,
  verifySessionToken,
} from "../src/lib/session.ts";
import type { MemberAuth } from "../src/lib/types.ts";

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
    created_at: "2026-12-29T00:00:00.000Z",
  };
  const own = toOwnProfile(auth);
  assert.equal("password_hash" in own, false);
  assert.equal(own.handle, "alice");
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
  assert.equal(sanitizeNextPath("compose"), "/?compose=1");
  assert.equal(sanitizeNextPath("/people"), "/people");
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
