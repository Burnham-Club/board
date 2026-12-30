export const ROOT_HOST = "burnhamclub.org";
export const WWW_HOST = "www.burnhamclub.org";
export const NEWS_HOST = "news.burnhamclub.org";
export const LEGACY_WORKERS_HOST = "board.burnham-club.workers.dev";

export const ROOT_ORIGIN = `https://${ROOT_HOST}`;
export const NEWS_ORIGIN = `https://${NEWS_HOST}`;

export type HostAction =
  | { type: "next" }
  | { type: "rewrite"; pathname: string }
  | { type: "redirect"; destination: string; status: 307 | 308 };

export function normalizeHost(raw: string): string {
  return raw.trim().toLowerCase().replace(/:\d+$/, "");
}

function isPassthroughPath(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/cdn-cgi/") ||
    pathname === "/icon.svg" ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt"
  );
}

/**
 * Routes hostnames across the single Cloudflare Worker:
 * - burnhamclub.org/            -> blank landing page linking to news.burnhamclub.org
 * - www.burnhamclub.org         -> canonical redirect to burnhamclub.org (or news.burnhamclub.org for deep paths)
 * - board.burnham-club.workers.dev -> permanent redirect to news.burnhamclub.org
 * - news.burnhamclub.org        -> Burnham Club forum
 * - localhost / preview hosts   -> forum (with /landing available for local preview)
 */
export function resolveHostAction(
  hostHeader: string,
  pathname: string,
  search = ""
): HostAction {
  const host = normalizeHost(hostHeader);
  const pathWithSearch = `${pathname}${search}`;

  if (host === LEGACY_WORKERS_HOST) {
    return {
      type: "redirect",
      destination: `${NEWS_ORIGIN}${pathWithSearch}`,
      status: 308,
    };
  }

  if (host === WWW_HOST) {
    if (pathname === "/" || pathname === "/landing") {
      return {
        type: "redirect",
        destination: `${ROOT_ORIGIN}/`,
        status: 308,
      };
    }
    if (isPassthroughPath(pathname)) {
      return {
        type: "redirect",
        destination: `${ROOT_ORIGIN}${pathWithSearch}`,
        status: 308,
      };
    }
    return {
      type: "redirect",
      destination: `${NEWS_ORIGIN}${pathWithSearch}`,
      status: 307,
    };
  }

  if (host === ROOT_HOST) {
    if (pathname === "/") {
      return { type: "rewrite", pathname: "/landing" };
    }
    if (pathname === "/landing") {
      return {
        type: "redirect",
        destination: `${ROOT_ORIGIN}/`,
        status: 308,
      };
    }
    if (isPassthroughPath(pathname)) {
      return { type: "next" };
    }
    return {
      type: "redirect",
      destination: `${NEWS_ORIGIN}${pathWithSearch}`,
      status: 307,
    };
  }

  if (host === NEWS_HOST && pathname === "/landing") {
    return {
      type: "redirect",
      destination: `${ROOT_ORIGIN}/`,
      status: 308,
    };
  }

  return { type: "next" };
}
