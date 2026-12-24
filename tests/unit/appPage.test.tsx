import { isValidElement, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

// The page's own components are not what is tested here.
for (const path of ["Particles", "MenuBar", "Footer", "Settings", "ChatApp", "Notification"]) {
  vi.mock(`@/components/${path}`, () => ({ default: () => null, ParticleBackground: () => null, SideMenu: () => null }));
}
vi.mock("@/css/extra.css", () => ({}));
vi.mock("@/css/page.css", () => ({}));

import Layout from "@/app/(root)/app/layout";
import Page from "@/app/(root)/app/page";
import ChatPage from "@/app/(root)/app/[id]/page";
import { ChatStoreProvider } from "@/app/(root)/app/ChatStoreProvider";

describe("the chat page (server side)", () => {
  it("is a shell with nothing to hand over: the access token only exists in the browser", () => {
    const element = Layout({ children: null }) as ReactElement<{ accessToken: string | null; initial: unknown }>;
    expect(isValidElement(element)).toBe(true);
    expect(element.type).toBe(ChatStoreProvider);
    expect(element.props).toMatchObject({ accessToken: null, initial: null });
  });

  it("is all in the layout, so /app and /app/[id] render nothing of their own", () => {
    expect(Page()).toBeNull();
    expect(ChatPage()).toBeNull();
  });

  it("does not read cookies or call the API while rendering", () => {
    const api = vi.fn();
    vi.stubGlobal("fetch", api);
    expect(() => Layout({ children: null })).not.toThrow();
    expect(api).not.toHaveBeenCalled();
  });
});
