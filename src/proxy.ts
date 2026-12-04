import { NextResponse, type NextRequest } from "next/server";

/**
 * Next 16 renamed Middleware to Proxy; the behaviour is unchanged.
 *
 * This is an *optimistic* check and nothing more. It looks for the presence of
 * a session cookie so that a signed-out visitor is bounced to the login screen
 * instead of watching the admin shell render and then vanish. It deliberately
 * does not read the session, check the user, or make any authorization
 * decision — the framework's own guidance is explicit that a proxy is not a
 * session management or authorization solution, and a cookie's existence says
 * nothing about whether it is valid.
 *
 * The real check is `requireAdmin()` in `lib/admin/auth.ts`, called by every
 * admin page and action next to the data it touches. If this file were deleted
 * tomorrow the admin would still be secure; it would just be uglier to use.
 */
const SESSION_COOKIE = "sln_admin_session";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  // The login screen is always allowed through, and that is not an oversight.
  //
  // This once redirected anyone carrying a session cookie to /admin, which
  // looked sensible and was a trap: the cookie's presence says nothing about
  // its validity. An expired or unknown session — routine after a fortnight, or
  // after the session store is replaced — went /admin → (proxy allows, cookie
  // present) → page finds no session → /admin/login → (proxy bounces, cookie
  // still present) → /admin, forever. ERR_TOO_MANY_REDIRECTS, and no way to
  // sign in again short of clearing cookies by hand.
  //
  // Sending an already-signed-in person away from the login form needs the
  // session to be *read*, which only the page can do, so the page does it.
  if (pathname === "/admin/login") return NextResponse.next();

  if (!signedIn) {
    const login = new URL("/admin/login", request.url);
    // Send them where they were going, once they are through.
    if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
