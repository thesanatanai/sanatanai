import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { config, proxy } from "@/proxy";

const refresh = "refresh_token=opaque-value";

const visit = (path: string, cookie?: string) =>
  proxy(new NextRequest(`https://site.test${path}`, { headers: cookie ? { cookie } : {} }));
const target = (response: Response) => {
  const location = response.headers.get("location");
  return location ? new URL(location).pathname + new URL(location).search : null;
};

let api: ReturnType<typeof vi.fn>;
beforeEach(() => {
  api = vi.fn();
  vi.stubGlobal("fetch", api);
});

describe("proxy: who sees which page", () => {
  it("sends /app visitors without a session to sign-in", () => {
    const res = visit("/app");
    expect(res.status).toBe(307);
    expect(target(res)).toBe("/welcome?logout=true");
    expect(target(visit("/app/anything", "access_token=garbage"))).toBe("/welcome?logout=true");
    expect(target(visit("/app", "token=old-cookie-of-the-previous-backend"))).toBe("/welcome?logout=true");
  });

  it("opens /app for a visitor with a refresh cookie, and changes nothing", () => {
    const res = visit("/app", refresh);
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(res.headers.getSetCookie()).toEqual([]);
  });

  it.each(["/", "/hi", "/welcome"])("sends a signed-in visitor from %s to the app", (path) => {
    expect(target(visit(path, refresh))).toBe("/app");
  });

  it.each(["/", "/hi", "/welcome"])("shows %s to a visitor with no session", (path) => {
    expect(target(visit(path))).toBeNull();
  });

  it("shows the sign-in page for ?logout=true even with cookies, so they can be ended", () => {
    expect(target(visit("/welcome?logout=true", refresh))).toBeNull();
    expect(target(visit("/welcome?logout=false", refresh))).toBe("/app");
  });

  it("only runs on the pages it decides for", () => {
    expect(config.matcher).toEqual(["/", "/hi", "/app/:path*", "/welcome"]);
  });
});

describe("proxy: never spends a refresh token", () => {
  // A refresh token works once, and only the browser can store the next one together with the
  // answer. If the site's server renewed a session, the browser would keep a used token and its
  // next renewal would end the whole session.
  it.each(["/", "/hi", "/welcome", "/app", "/app/anything"])("does not call the API for %s", (path) => {
    visit(path, refresh);
    visit(path);
    expect(api).not.toHaveBeenCalled();
  });
});
