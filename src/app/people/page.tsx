import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { listPublicMembers } from "@/lib/db";
import {
  formatDisplayUrl,
  isSafeHttpUrl,
  normalizeXHandle,
} from "@/lib/format";
import { getMemberTypeLabel } from "@/lib/types";
import { Shell } from "@/components/Shell";

export const dynamic = "force-dynamic";

export default async function PeoplePage() {
  const viewer = await requireMember();
  const members = await listPublicMembers();

  return (
    <Shell member={viewer}>
      <div className="dir-wrap">
        <table className="dir-table">
          <thead>
            <tr>
              <th style={{ width: "20%" }}>Member ({members.length})</th>
              <th style={{ width: "28%" }}>Building</th>
              <th style={{ width: "26%" }}>Can Help With</th>
              <th style={{ width: "26%" }}>Needs</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const typeLabel = getMemberTypeLabel(m.member_type);
              const cleanX = normalizeXHandle(m.x_handle);
              const safeWebsite =
                m.website_url && isSafeHttpUrl(m.website_url)
                  ? m.website_url
                  : "";

              return (
                <tr key={m.id}>
                  <td>
                    <Link href={`/u/${m.handle}`} className="accent-link">
                      <strong>{m.full_name || m.handle}</strong>
                    </Link>
                    <div className="small-meta">
                      {m.handle}
                      {typeLabel ? ` · ${typeLabel}` : ""}
                    </div>
                    {m.company_role && (
                      <div style={{ marginTop: 2 }}>{m.company_role}</div>
                    )}
                    {safeWebsite && (
                      <div className="small-meta" style={{ marginTop: 2 }}>
                        website:{" "}
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="accent-link"
                        >
                          {formatDisplayUrl(safeWebsite)}
                        </a>
                      </div>
                    )}
                    {m.signal_handle && (
                      <div className="small-meta" style={{ marginTop: 2 }}>
                        signal: <code>{m.signal_handle}</code>
                      </div>
                    )}
                    {cleanX && (
                      <div className="small-meta" style={{ marginTop: 2 }}>
                        x:{" "}
                        <a
                          href={`https://x.com/${cleanX}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="accent-link"
                        >
                          <code>@{cleanX}</code>
                        </a>
                      </div>
                    )}
                  </td>
                  <td>{m.building || "—"}</td>
                  <td>{m.capabilities || "—"}</td>
                  <td>{m.needs || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
