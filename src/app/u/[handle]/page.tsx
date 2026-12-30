import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import {
  findMemberViewByHandle,
  listCommentsByAuthor,
  listPosts,
} from "@/lib/db";
import {
  formatDisplayUrl,
  isSafeHttpUrl,
  normalizeXHandle,
  timeAgo,
} from "@/lib/format";
import { getMemberTypeLabel } from "@/lib/types";
import { isProfileComplete } from "@/lib/validation";
import { Shell } from "@/components/Shell";
import { ProfileForm } from "@/components/ProfileForm";
import { ReachOutBox } from "@/components/ReachOutBox";

export const dynamic = "force-dynamic";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const viewer = await requireMember();
  const { handle } = await params;

  const memberView = await findMemberViewByHandle(handle);
  if (!memberView) notFound();

  const [posts, comments] = await Promise.all([
    listPosts({ viewerId: viewer.id, authorId: memberView.id, sort: "new" }),
    listCommentsByAuthor(memberView.id),
  ]);

  if (viewer.id === memberView.id) {
    return (
      <Shell member={viewer}>
        <div className="narrow">
          <ProfileForm
            profile={viewer}
            showSkip={false}
            submissionCount={posts.length}
            commentCount={comments.length}
          />
        </div>
      </Shell>
    );
  }

  if (!memberView.is_public) {
    return (
      <Shell member={viewer}>
        <div className="narrow">
          <table className="profile-table">
            <tbody>
              <tr>
                <td className="profile-label">user:</td>
                <td>{memberView.handle}</td>
              </tr>
              <tr>
                <td className="profile-label">created:</td>
                <td>{timeAgo(memberView.created_at)}</td>
              </tr>
              <tr>
                <td className="profile-label">profile:</td>
                <td className="muted">private</td>
              </tr>
              <tr>
                <td />
                <td className="stack-links">
                  <div>
                    <Link href={`/u/${memberView.handle}/submissions`}>
                      submissions ({posts.length})
                    </Link>
                  </div>
                  <div>
                    <Link href={`/u/${memberView.handle}/comments`}>
                      comments ({comments.length})
                    </Link>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Shell>
    );
  }

  const rows: [string, string][] = [
    ["name", memberView.full_name],
    ["type", getMemberTypeLabel(memberView.member_type)],
    ["role / company", memberView.company_role],
    ["building", memberView.building],
    ["can help with", memberView.capabilities],
    ["needs", memberView.needs],
  ].filter(([, val]) => Boolean(val)) as [string, string][];

  const safeWebsite =
    memberView.website_url && isSafeHttpUrl(memberView.website_url)
      ? memberView.website_url
      : "";
  const cleanX = normalizeXHandle(memberView.x_handle);

  return (
    <Shell member={viewer}>
      <div className="narrow">
        <table className="profile-table" style={{ marginBottom: 14 }}>
          <tbody>
            <tr>
              <td className="profile-label">user:</td>
              <td>{memberView.handle}</td>
            </tr>
            <tr>
              <td className="profile-label">created:</td>
              <td>{timeAgo(memberView.created_at)}</td>
            </tr>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td className="profile-label">{label}:</td>
                <td>{value}</td>
              </tr>
            ))}
            {safeWebsite && (
              <tr>
                <td className="profile-label">website:</td>
                <td>
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="accent-link"
                  >
                    {formatDisplayUrl(safeWebsite)}
                  </a>
                </td>
              </tr>
            )}
            {memberView.signal_handle && (
              <tr>
                <td className="profile-label">signal:</td>
                <td>
                  <code>{memberView.signal_handle}</code>
                </td>
              </tr>
            )}
            {cleanX && (
              <tr>
                <td className="profile-label">x:</td>
                <td>
                  <a
                    href={`https://x.com/${cleanX}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="accent-link"
                  >
                    @{cleanX}
                  </a>
                </td>
              </tr>
            )}
            <tr>
              <td />
              <td className="stack-links">
                <div>
                  <Link href={`/u/${memberView.handle}/submissions`}>
                    submissions ({posts.length})
                  </Link>
                </div>
                <div>
                  <Link href={`/u/${memberView.handle}/comments`}>
                    comments ({comments.length})
                  </Link>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <ReachOutBox
          recipientId={memberView.id}
          recipientHandle={memberView.handle}
          recipientPublicSignal={memberView.signal_handle}
          buttonLabel={`reach out to ${memberView.handle}`}
          profileComplete={isProfileComplete(viewer)}
          returnPath={`/u/${memberView.handle}`}
        />
      </div>
    </Shell>
  );
}
