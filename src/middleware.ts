import { NextResponse, type NextRequest } from "next/server";
import { resolveHostAction } from "@/lib/routing";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || request.nextUrl.hostname;
  const { pathname, search } = request.nextUrl;

  const action = resolveHostAction(host, pathname, search);
  if (action.type === "redirect") {
    return NextResponse.redirect(action.destination, action.status);
  }
  if (action.type === "rewrite") {
    const target = request.nextUrl.clone();
    target.pathname = action.pathname;
    return NextResponse.rewrite(target);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|cdn-cgi/|icon\\.svg|favicon\\.ico|robots\\.txt).*)",
  ],
};
