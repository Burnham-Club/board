import { normalizeXHandle } from "./format.ts";
import {
  getMemberTypeLabel,
  parseMemberTypes,
  serializeMemberTypes,
} from "./types.ts";
import { PROFILE_LIMITS } from "./validation.ts";

export function buildProfilePrompt(memberType?: string): string {
  const label =
    (memberType ? getMemberTypeLabel(memberType) : "") ||
    "Founder / Builder / Investor / Corporate / Operator";

  return `Draft a concise profile for me for a Chicago founders & builders board (${label}). Output inside a plain code block using these exact labels:

Name:
Type: [Choose up to 2: Founder, Builder, Investor, Corporate, Operator, or Other]
Role / Company:
Building:
Can Help With:
Needs:
Website:
Signal (messenger handle):
X:`;
}

export interface ParsedProfileFields {
  full_name?: string;
  member_type?: string;
  company_role?: string;
  building?: string;
  capabilities?: string;
  needs?: string;
  signal_handle?: string;
  website_url?: string;
  x_handle?: string;
}

const LABEL_MAP: Record<string, keyof ParsedProfileFields> = {
  name: "full_name",
  type: "member_type",
  "role / company": "company_role",
  "company / role": "company_role",
  company: "company_role",
  role: "company_role",
  building: "building",
  "can help with": "capabilities",
  capabilities: "capabilities",
  needs: "needs",
  website: "website_url",
  "signal (messenger handle)": "signal_handle",
  "signal handle": "signal_handle",
  signal: "signal_handle",
  x: "x_handle",
};

type MultilineKey = "building" | "capabilities" | "needs";

const MULTILINE_KEYS = new Set<keyof ParsedProfileFields>([
  "building",
  "capabilities",
  "needs",
]);

/**
 * Splits collapsed single-line Markdown copy-pastes (where chat UIs turn single
 * newlines into spaces, e.g. "Name: Jane Type: Founder Building: ...") back
 * into separate labeled lines before parsing.
 */
function normalizeLabelBoundaries(raw: string): string {
  const stripped = raw
    .replace(/\r\n/g, "\n")
    .replace(/^```[a-z]*\s*/gim, "")
    .replace(/\s*```$/gm, "");

  return stripped.replace(
    /\s+(?:\*\*)?(Name|Type|Role\s*\/\s*Company|Company\s*\/\s*Role|Building|Can Help With|Capabilities|Needs|Website|Signal(?:\s*\(messenger handle\)|\s+[Hh]andle)?|X)(?:\*\*)?\s*:/g,
    "\n$1:"
  );
}

/** Label: value reader matching buildProfilePrompt() (handles both multiline and collapsed paste). */
export function parseProfilePaste(raw: string): ParsedProfileFields {
  const out: ParsedProfileFields = {};
  let activeKey: MultilineKey | null = null;

  for (const rawLine of normalizeLabelBoundaries(raw).split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      activeKey = null;
      continue;
    }
    if (/^-{3,}$/.test(line)) break;

    const clean = line.replace(/^[-*]\s*/, "").replace(/\*\*/g, "");
    const colonIdx = clean.indexOf(":");
    if (colonIdx > 0) {
      const label = clean.slice(0, colonIdx).trim().toLowerCase();
      const mapped = LABEL_MAP[label];
      if (mapped) {
        const val = clean.slice(colonIdx + 1).trim();
        if (val && !/^\[.*\]$/.test(val)) {
          if (mapped === "member_type") {
            const types = parseMemberTypes(val);
            if (types.length > 0) {
              out.member_type = serializeMemberTypes(types);
            }
          } else if (mapped === "x_handle") {
            const cleanX = normalizeXHandle(val).slice(0, PROFILE_LIMITS.x_handle);
            if (cleanX) out.x_handle = cleanX;
          } else {
            out[mapped] = val.slice(0, PROFILE_LIMITS[mapped]);
          }
        }
        activeKey = MULTILINE_KEYS.has(mapped)
          ? (mapped as MultilineKey)
          : null;
        continue;
      }
    }

    if (activeKey) {
      const prev = out[activeKey] || "";
      out[activeKey] = `${prev}${prev ? "\n" : ""}${line}`.slice(
        0,
        PROFILE_LIMITS[activeKey]
      );
    }
  }

  return out;
}
