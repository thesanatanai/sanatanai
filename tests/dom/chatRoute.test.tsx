import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChatStoreProvider } from "@/app/(root)/app/ChatStoreProvider";
import ChatRoute from "@/components/ChatRoute";
import { useAuthStore } from "@/stores/authStore";
import { useChatStore } from "@/stores/chatStore";
import { createNewChat, deleteChat, openChat } from "@/utils/chatActions";
import { chatIdFromPath, chatPath, isAppPath } from "@/utils/chatRoute";
import { fakeApi, json } from "../helpers/api";

// Next.js re-renders `usePathname` users when the address changes; here the test re-renders them.
vi.mock("next/navigation", () => ({ usePathname: () => window.location.pathname }));
vi.mock("@/app/loading", () => ({ default: () => <p>loading</p> }));

const chats = [
  { id: "c1", title: "Karma", timestamp: 2000 },
  { id: "c2", title: "Dharma", timestamp: 1000 },
];
const user = { id: "u1", name: "S", email: "s@example.com", picture: "", preferredLocale: "en", memories: [] };

function App() {
  return (
    <ChatStoreProvider accessToken={null} initial={null}>
      <p>ready</p>
      <ChatRoute />
    </ChatStoreProvider>
  );
}

async function open(path: string, extra: Record<string, unknown> = {}) {
  window.history.replaceState(null, "", path);
  useAuthStore.getState().setAccessToken("t");
  fakeApi({
    "GET /v1/me": user,
    "GET /v1/chats": chats,
    "GET /v1/chats/c1": { ...chats[0], messages: [] },
    "GET /v1/chats/c2": { ...chats[1], messages: [] },
    ...extra,
  });
  const view = render(<App />);
  await screen.findByText("ready");
  return view;
}

const current = () => useChatStore.getState().currentSessionId;

beforeEach(() => {
  localStorage.clear();
});

describe("chat addresses", () => {
  it("reads and writes /app/[id]", () => {
    expect(chatPath("a b")).toBe("/app/a%20b");
    expect(chatIdFromPath("/app/a%20b")).toBe("a b");
    expect(chatIdFromPath("/app/c1/")).toBe("c1");
    for (const path of ["/app", "/app/", "/app/c1/more", "/apple/c1", "/app/%E0"]) expect(chatIdFromPath(path)).toBeNull();
    expect(isAppPath("/app/c1")).toBe(true);
    expect(isAppPath("/apple")).toBe(false);
  });

  it("opens the chat named in the address", async () => {
    await open("/app/c2");
    expect(current()).toBe("c2");
    expect(window.location.pathname).toBe("/app/c2");
  });

  it.each(["/app", "/app/unknown"])("opens the latest chat for %s and corrects the address", async (path) => {
    await open(path);
    expect(current()).toBe("c1");
    expect(window.location.pathname).toBe("/app/c1");
  });

  it("adds a history entry when a chat is chosen, without loading the list again", async () => {
    await open("/app/c1");
    const length = window.history.length;
    await act(async () => openChat("c2"));
    expect(window.location.pathname).toBe("/app/c2");
    expect(window.history.length).toBe(length + 1);
  });

  it("follows Back to the previous chat", async () => {
    const view = await open("/app/c1");
    await act(async () => openChat("c2"));
    // What Back does: the address changes first, then the page hears of it.
    window.history.replaceState(null, "", "/app/c1");
    await act(async () => view.rerender(<App />));
    expect(current()).toBe("c1");
  });

  it("gives a new chat its own address", async () => {
    await open("/app/c1", {
      "POST /v1/chats": () => json({ id: "c3" }),
      "GET /v1/chats/c3": { id: "c3", title: "New", timestamp: 3000, messages: [] },
    });
    await act(async () => createNewChat());
    expect(window.location.pathname).toBe("/app/c3");
  });

  it("replaces the address of a deleted chat", async () => {
    let deleted = false;
    await open("/app/c1", {
      "GET /v1/chats": () => json(deleted ? [chats[1]] : chats),
      "DELETE /v1/chats/c1": () => {
        deleted = true;
        return new Response(null, { status: 204 });
      },
    });
    const length = window.history.length;
    await act(async () => deleteChat("c1"));
    await vi.waitFor(() => expect(window.location.pathname).toBe("/app/c2"));
    expect(window.history.length).toBe(length);
  });
});
