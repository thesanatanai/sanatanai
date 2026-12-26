import "fake-indexeddb/auto";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Memory from "@/components/Memory";
import { useAppStore } from "@/stores/appStore";
import { persistChats } from "@/stores/persistChats";
import { useChatStore } from "@/stores/chatStore";
import { deleteMessage } from "@/utils/chatActions";
import { signOut } from "@/utils/api";
import {
  clearCache,
  readChatList,
  readMemories,
  readMessages,
  removeMemory,
  saveMemories,
  saveMessages,
  setCacheOwner,
} from "@/utils/chatCache";
import { fakeApi, json, signIn } from "../helpers/api";

vi.mock("@/components/Lordicon", () => ({ default: () => null, Icon: () => null }));

const chat = (id: string, title = id) => ({ id, title, timestamp: 1, index: 1 });
const said = (text: string) => [{ role: "user", parts: [{ text }] }] as ChatHistory;
const texts = () => store().chatHistory.map((m) => m.parts[0].text);
const store = () => useChatStore.getState();

/** A response the test releases when it wants to. */
function held(body: unknown, status = 200) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const handler = async () => {
    await gate;
    return json(body, { status });
  };
  return { handler, release };
}

beforeEach(async () => {
  signIn();
  await clearCache();
  await setCacheOwner("u1");
  useChatStore.setState({ chats: [chat("c1"), chat("c2")], currentSessionId: "c1", chatHistory: said("one") });
});

describe("opening a chat", () => {
  it("shows the stored copy at once, then what the API has", async () => {
    await saveMessages("c2", said("stored"));
    const reply = held({ ...chat("c2"), messages: said("latest") });
    fakeApi({ "GET /v1/chats/c2": reply.handler });

    act(() => store().setCurrentSessionId("c2"));

    await waitFor(() => expect(texts()).toEqual(["stored"]));
    expect(store()).toMatchObject({ chatSync: "syncing", historyLoading: false });
    reply.release();
    await waitFor(() => expect(store().chatSync).toBe("idle"));
    expect(texts()).toEqual(["latest"]);
  });

  it("does not delete messages from a copy that is not up to date", async () => {
    await saveMessages("c2", said("stored"));
    const { calls } = fakeApi({ "GET /v1/chats/c2": held({}).handler });
    act(() => store().setCurrentSessionId("c2"));
    await waitFor(() => expect(texts()).toEqual(["stored"]));

    await deleteMessage(0);

    expect(texts()).toEqual(["stored"]);
    expect(calls.map((call) => call.method)).toEqual(["GET"]);
  });

  it("keeps the stored copy when the update fails, and can try again", async () => {
    await saveMessages("c2", said("stored"));
    fakeApi({ "GET /v1/chats/c2": () => json({ error: "Down" }, { status: 500 }) });
    act(() => store().setCurrentSessionId("c2"));
    await waitFor(() => expect(store().chatSync).toBe("failed"));
    await waitFor(() => expect(texts()).toEqual(["stored"]));

    fakeApi({ "GET /v1/chats/c2": { ...chat("c2"), messages: said("latest") } });
    act(() => store().setCurrentSessionId("c2"));

    await waitFor(() => expect(store().chatSync).toBe("idle"));
    expect(texts()).toEqual(["latest"]);
  });

  it("ignores a late answer for a chat the user has left", async () => {
    const slow = held({ ...chat("c2"), messages: said("late") });
    fakeApi({ "GET /v1/chats/c2": slow.handler, "GET /v1/chats/c1": { ...chat("c1"), messages: said("one") } });
    act(() => store().setCurrentSessionId("c2"));
    act(() => store().setCurrentSessionId("c1"));
    await waitFor(() => expect(store().chatSync).toBe("idle"));

    slow.release();
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(store().currentSessionId).toBe("c1");
    expect(texts()).toEqual(["one"]);
  });
});

describe("what is kept in the browser", () => {
  it("saves the chat list and the open chat, and drops deleted chats", async () => {
    persistChats("u1");
    await waitFor(async () => expect(await readMessages("c1")).toEqual(said("one")));
    expect(await readChatList()).toEqual([chat("c1"), chat("c2")]);

    act(() => store().setChats([chat("c2")]));

    await waitFor(async () => expect(await readMessages("c1")).toBeUndefined());
  });

  it("is never shown to another user, and is cleared on sign-out", async () => {
    await saveMemories(["secret"]);
    await setCacheOwner("u2");
    expect(await readMemories()).toBeUndefined();

    await saveMemories(["mine"]);
    fakeApi({ "POST /v1/auth/logout": {} });
    await signOut();
    await setCacheOwner("u2");
    expect(await readMemories()).toBeUndefined();
  });

  it("removes single memories", async () => {
    await saveMemories(["a", "b", "c"]);
    await Promise.all([removeMemory("a"), removeMemory("c")]);
    expect(await readMemories()).toEqual(["b"]);
  });
});

describe("<Memory /> with a stored list", () => {
  it("shows it at once and allows deleting only after the update", async () => {
    await saveMemories(["old memory"]);
    const reply = held(["new memory"]);
    const { calls } = fakeApi({ "GET /v1/me/memories": reply.handler });
    render(<Memory setIsOpen={vi.fn()} />);

    await screen.findByText("old memory");
    fireEvent.click(screen.getByRole("listitem").querySelector("svg")!);
    act(() => useAppStore.getState().answer(true));
    expect(calls).toHaveLength(1);

    reply.release();
    await screen.findByText("new memory");
    expect(screen.queryByText("old memory")).toBeNull();
    await waitFor(async () => expect(await readMemories()).toEqual(["new memory"]));
  });
});
