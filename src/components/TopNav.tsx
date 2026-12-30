"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isValidPostTag, POST_TAGS } from "@/lib/types";

export function TopNav({ pageLabel }: { pageLabel?: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawTag = searchParams.get("tag") || "";
  const activeTag = pathname === "/" && isValidPostTag(rawTag) ? rawTag : "";
  const sort =
    pathname === "/" && searchParams.get("sort") === "new" ? "new" : "top";

  const isFeed = pathname === "/";
  const isTopActive = isFeed && sort === "top";
  const isNewActive = isFeed && sort === "new";
  const isPeopleActive =
    !pageLabel && (pathname === "/people" || pathname.startsWith("/u/"));
  const isSubmitActive = pathname === "/submit";

  function buildFeedHref(opts: { tag?: string; sort?: "top" | "new" }) {
    const params = new URLSearchParams();
    if (opts.tag) params.set("tag", opts.tag);
    if (opts.sort === "new") params.set("sort", "new");
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  function handleCategoryChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = e.target.value;
    const nextTag = val === "all" ? "" : val;
    router.push(buildFeedHref({ tag: nextTag, sort }));
  }

  const submitHref = activeTag ? `/submit?tag=${activeTag}` : "/submit";

  return (
    <nav className="hn-nav" aria-label="Main navigation">
      <Link
        href={buildFeedHref({ tag: activeTag, sort: "top" })}
        className={isTopActive ? "active" : ""}
      >
        top
      </Link>
      <span className="hn-sep">|</span>
      <Link
        href={buildFeedHref({ tag: activeTag, sort: "new" })}
        className={isNewActive ? "active" : ""}
      >
        new
      </Link>
      <span className="hn-sep">|</span>
      <select
        aria-label="Filter posts by category"
        className="hn-cat-select"
        value={activeTag || "all"}
        onChange={handleCategoryChange}
      >
        <option value="all">all categories</option>
        {POST_TAGS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.navLabel}
          </option>
        ))}
      </select>
      <span className="hn-sep">|</span>
      <Link href="/people" className={isPeopleActive ? "active" : ""}>
        people
      </Link>
      <span className="hn-sep">|</span>
      <Link href={submitHref} className={isSubmitActive ? "active" : ""}>
        submit
      </Link>
      {pageLabel && !isSubmitActive && (
        <>
          <span className="hn-sep">|</span>
          <span className="hn-nav-label">{pageLabel}</span>
        </>
      )}
    </nav>
  );
}
