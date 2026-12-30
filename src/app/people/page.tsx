import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { listPublicMembers } from "@/lib/db";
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
            {members.map((m) => (
              <tr key={m.id}>
                <td>
                  <Link href={`/u/${m.handle}`} className="accent-link">
                    <strong>{m.full_name || m.handle}</strong>
                  </Link>
                  <div className="small-meta">
                    {m.handle}
                    {m.member_type ? ` · ${getMemberTypeLabel(m.member_type)}` : ""}
                  </div>
                  {m.company_role && (
                    <div style={{ marginTop: 2 }}>{m.company_role}</div>
                  )}
                  {m.signal_handle && (
                    <div className="small-meta" style={{ marginTop: 2 }}>
                      signal: <code>{m.signal_handle}</code>
                    </div>
                  )}
                  {m.x_handle && (
                    <div className="small-meta" style={{ marginTop: 2 }}>
                      x:{" "}
                      <a
                        href={`https://x.com/${m.x_handle.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="accent-link"
                      >
                        <code>@{m.x_handle.replace(/^@/, "")}</code>
                      </a>
                    </div>
                  )}
                </td>
                <td>{m.building || "—"}</td>
                <td>{m.capabilities || "—"}</td>
                <td>{m.needs || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
