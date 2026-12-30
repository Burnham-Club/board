import crypto from "crypto";

/**
 * scrypt password hashing with self-describing parameters:
 *   scrypt$<N>$<r>$<p>$<saltHex>$<hashHex>
 *
 * Uses N=16384, r=8, p=1 (~16 MiB RAM, ~70 ms CPU) so it fits within
 * Cloudflare Workers memory limits. Parameters are stored per-hash so
 * they can be raised later without breaking existing accounts.
 */

const ALGO = "scrypt";
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto
    .scryptSync(password, salt, KEY_LEN, {
      N: SCRYPT_N,
      r: SCRYPT_R,
      p: SCRYPT_P,
    })
    .toString("hex");
  return `${ALGO}$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derived}`;
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6) return false;
  const [algo, nStr, rStr, pStr, salt, hashHex] = parts;
  if (algo !== ALGO || !salt || !hashHex) return false;

  const N = Number.parseInt(nStr, 10);
  const r = Number.parseInt(rStr, 10);
  const p = Number.parseInt(pStr, 10);
  if (
    !Number.isFinite(N) ||
    !Number.isFinite(r) ||
    !Number.isFinite(p) ||
    N < 1024 ||
    N > 65536 ||
    r < 1 ||
    r > 16 ||
    p < 1 ||
    p > 8
  ) {
    return false;
  }

  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== KEY_LEN) return false;

  const derived = crypto.scryptSync(password, salt, KEY_LEN, { N, r, p });
  return crypto.timingSafeEqual(derived, expected);
}

/** Valid scrypt hash used on unknown-user logins to keep response timing flat. */
export const DUMMY_PASSWORD_HASH =
  "scrypt$16384$8$1$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f";

/** Short hash fingerprint embedded in session cookies so password changes sign out all devices. */
export async function passwordFingerprint(storedHash: string): Promise<string> {
  return crypto
    .createHash("sha256")
    .update(storedHash)
    .digest("hex")
    .slice(0, 16);
}
