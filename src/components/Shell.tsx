import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions";
import type { OwnProfile } from "@/lib/types";
import { TopNav } from "./TopNav";
import { FooterActions } from "./FooterActions";

interface ShellProps {
  member: Pick<OwnProfile, "handle"> | null;
  pageLabel?: string;
  children: React.ReactNode;
}

export function Shell({ member, pageLabel, children }: ShellProps) {
  return (
    <div className="hn-wrap">
      <header className="hn-header">
        <div className="hn-header-left">
          <Link href="/" className="hn-logo">
            <span className="hn-star-box" aria-hidden="true">
              ✶
            </span>
            <span>Burnham Club</span>
          </Link>

          {member && (
            <Suspense fallback={null}>
              <TopNav pageLabel={pageLabel} />
            </Suspense>
          )}
        </div>

        <div className="hn-header-right">
          {member ? (
            <>
              <Link href={`/u/${member.handle}`}>{member.handle}</Link>
              <span className="hn-sep">|</span>
              <form action={logoutAction}>
                <button type="submit" className="link-btn">
                  logout
                </button>
              </form>
            </>
          ) : (
            <Link href="/login">login</Link>
          )}
        </div>
      </header>

      <main className="hn-main">{children}</main>

      <footer className="hn-footer">
        <FooterActions />
      </footer>
    </div>
  );
}
