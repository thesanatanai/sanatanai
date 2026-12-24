import { describe, expect, it } from "vitest";
import { locationOf, refreshCookie, request } from "./support";

// The API sets the session in one HttpOnly cookie (refresh_token) that the site's server can
// read. The access token is never a cookie. The proxy only looks at the refresh cookie to choose
// between the sign-in page and the app: it holds no secret, so the API is what enforces the session.
describe("the chat page", () => {
  it("sends a visitor with no session to the sign-in page", async () => {
    const res = await request("/app");
    expect(res.status).toBe(307);
    expect(locationOf(res)).toBe("/welcome?logout=true");
  });

  it("sends a visitor with only unusable cookies to the sign-in page", async () => {
    for (const cookie of ["access_token=garbage", "refresh_token=", "token=old-cookie-of-the-previous-backend"]) {
      const res = await request("/app", { cookie });
      expect(locationOf(res), cookie).toBe("/welcome?logout=true");
    }
  });

  it("opens for a visitor whose refresh cookie is present", async () => {
    expect((await request("/app", { cookie: refreshCookie() })).status).toBe(200);
    expect((await request("/app/some-chat-id", { cookie: refreshCookie() })).status).toBe(200);
  });

  it("is a static shell: the page itself holds no chat or user data", async () => {
    const html = await (await request("/app", { cookie: refreshCookie() })).text();
    expect(html).not.toMatch(/chatId|preferredLocale/);
  });
});

describe("the showcase and sign-in pages", () => {
  it.each(["/", "/hi", "/welcome"])("serve %s to a visitor with no session", async (path) => {
    expect((await request(path)).status).toBe(200);
  });

  it.each(["/", "/hi", "/welcome"])("send a signed-in visitor from %s to the app", async (path) => {
    const res = await request(path, { cookie: refreshCookie() });
    expect(res.status).toBe(307);
    expect(locationOf(res)).toBe("/app");
  });

  it("keeps showing the sign-in page for ?logout=true, which is how leftover cookies are ended", async () => {
    const res = await request("/welcome?logout=true", { cookie: refreshCookie() });
    expect(res.status).toBe(200);
  });

  it("serves /welcome to a visitor with only an access cookie: it is not a session", async () => {
    expect((await request("/welcome", { cookie: "access_token=a.b.c" })).status).toBe(200);
  });
});
