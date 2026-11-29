import { NextRequest, NextResponse } from "next/server";
import { hasSession } from "@/utils/authCookies";


/** Renews the session with the refresh cookie, as the browser would, and collects the cookies the API sets. */


/**
 * Sends visitors to the right place using the session cookies the API sets, and keeps the
 * session fresh for the chat page: the server renders it with the access token from the cookie,
 * so a token that has ended is renewed here first, and the new cookies go to the browser and to the page.
 *
 * The cookies are only looked at, never trusted: the API enforces every real request.
 */
export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const get = (name: string) => req.cookies.get(name)?.value;
  const signedIn = hasSession(get);

  if (pathname.startsWith("/app")) {
    if (!signedIn) return NextResponse.redirect(new URL("/welcome?logout=true", req.url));
    return NextResponse.next();
  }

  // `?logout=true` is how the sign-in page is reached with leftover cookies; it also ends that session.
  const showcase = pathname === "/" || pathname === "/hi" || pathname === "/welcome";
  if (showcase && signedIn && searchParams.get("logout") !== "true") {
    return NextResponse.redirect(new URL("/app", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/hi", "/app/:path*", "/welcome"] };
