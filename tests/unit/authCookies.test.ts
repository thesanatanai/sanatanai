import { describe, expect, it } from "vitest";
import { REFRESH_COOKIE, hasSession } from "@/utils/authCookies";

const cookies = (jar: Record<string, string>) => (name: string) => jar[name];

describe("hasSession", () => {
  it("is false with no cookies", () => {
    expect(hasSession(cookies({}))).toBe(false);
  });

  it("is true with a refresh cookie: it can renew the session", () => {
    expect(REFRESH_COOKIE).toBe("refresh_token");
    expect(hasSession(cookies({ refresh_token: "x" }))).toBe(true);
  });

  it("is false for an empty refresh cookie", () => {
    expect(hasSession(cookies({ refresh_token: "" }))).toBe(false);
  });

  it("does not take an access token for a session: it is never a cookie, so one is not to be trusted", () => {
    expect(hasSession(cookies({ access_token: "a.b.c" }))).toBe(false);
  });

  it("ignores the cookie of the previous backend", () => {
    expect(hasSession(cookies({ token: "a.b.c" }))).toBe(false);
  });
});
