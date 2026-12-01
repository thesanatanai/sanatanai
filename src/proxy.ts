import { NextRequest, NextResponse } from "next/server";
import { hasSession } from "@/utils/authCookies";

/**
 * Sends visitors to the right place using the refresh cookie the API sets: visitors without a
 * session go from `/app` to sign-in, and signed-in visitors go from `/`, `/hi` and `/welcome` to the app.
 *
 * It never renews a session. A refresh token works once, and the new one has to reach the browser
 * together with the answer, which only the browser can guarantee: the page asks the API itself
 * (see `ensureAccessToken` in `utils/api.ts`) and keeps the access token in memory.
 *
 * The cookie is only looked at, never trusted: the API enforces every real request.
 */
export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const signedIn = hasSession((name) => req.cookies.get(name)?.value);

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
