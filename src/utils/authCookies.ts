/**
 * Reads the session cookie the API sets, on the site's server and in its proxy.
 *
 * The API sets one cookie: the HttpOnly refresh token. The access token is never a cookie;
 * the page keeps it in memory and gets it from the API with the refresh cookie.
 *
 * The site holds no signing secret, so nothing here proves a session is genuine.
 * It only tells whether one is *present*, to choose between the sign-in page and
 * the app. The API checks every real request.
 */

export const REFRESH_COOKIE = "refresh_token";

/**
 * Whether the visitor looks signed in: a refresh cookie exists, so the session can be renewed.
 * @param get Reads one cookie value, as `req.cookies.get(name)?.value` does
 */
export function hasSession(get: (name: string) => string | undefined) {
  return !!get(REFRESH_COOKIE);
}
