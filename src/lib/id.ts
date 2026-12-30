const CROCKFORD_LOWER = "0123456789abcdefghjkmnpqrstvwxyz"; // 32 chars (no i, l, o, u)

/** Generates a uniform, URL-safe 7-char short post ID (e.g. "7k4m2p9"). */
export function generateShortPostId(length = 7): string {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CROCKFORD_LOWER[bytes[i] & 31];
  }
  return out;
}
