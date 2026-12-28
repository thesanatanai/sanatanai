import { beforeEach, describe, expect, it, vi } from "vitest";
import { useChatStore } from "@/stores/chatStore";
import { createNewChat, deleteChat, deleteMessage, renameChat } from "@/utils/chatActions";
import useSendMessage from "@/utils/useSendMessage";
import { renderHook } from "@testing-library/react";
import { recordNotifications, setChat } from "../helpers/stores";
import { fakeApi, json, signIn, sseResponse } from "../helpers/api";

const chat = (id: string, timestamp = 1, title = id) => ({ id, title, timestamp, index: 1 });
const message = (role: "user" | "model", text: string, index: number) =>
  ({ role, index, parts: [{ text }] }) as ChatHistory[0];
const history = [message("user", "a", 1), message("model", "b", 2), message("user", "c", 3)];
const store = () => useChatStore.getState();
const ids = () => store().chats.map(({ id }) => id);
const texts = () => store().chatHistory.map((m) => m.parts[0].text);
const noContent = () => new Response(null, { status: 204 });
const failure = () => json({ error: "nope" }, { status: 500 });

/** An answer the test gives when it chooses to. */
function held() {
  let answer!: (response: Response) => void;
  const promise = new Promise<Response>((resolve) => (answer = resolve));
  return { answer, route: () => promise };
}

beforeEach(() => {
  signIn();
  vi.spyOn(console, "log").mockImplementation(() => {});
  setChat({ chats: [chat("a", 2), chat("b", 1)], currentSessionId: "a", chatHistory: history });
});

describe("new chat", () => {
  it("opens at once, then takes the server's id", async () => {
    const post = held();
    fakeApi({ "POST /v1/chats": post.route, "GET /v1/chats": [chat("c", 3), chat("a", 2)] });
    const creating = createNewChat();
    expect(store().currentSessionId).toMatch(/^draft-/);
    expect(store().chatHistory).toEqual([]);
    post.answer(json({ id: "c" }));
    await creating;
    expect(store().currentSessionId).toBe("c");
    await vi.waitFor(() => expect(ids()).toEqual(["c", "a"]));
  });

  it("returns to the previous chat when it cannot be made", async () => {
    const notes = recordNotifications();
    fakeApi({ "POST /v1/chats": failure });
    await createNewChat();
    expect(store().currentSessionId).toBe("a");
    expect(store().chatHistory).toEqual(history);
    expect(ids()).toEqual(["a", "b"]);
    expect(notes.sent.map((n) => n.message)).toEqual(["newChatFailed"]);
    notes.stop();
  });

  const type = () => {
    const setMessage = vi.fn();
    const { result } = renderHook(() => useSendMessage(setMessage, [[], vi.fn()], vi.fn()));
    result.current("hello");
    return setMessage;
  };

  it("holds a message typed meanwhile and sends it to the new chat", async () => {
    const post = held();
    const { calls } = fakeApi({
      "POST /v1/chats": post.route,
      "GET /v1/chats": [chat("c", 3)],
      "POST /v1/chats/c/title": { title: "Hello" },
      "POST /v1/chats/c/messages": () => sseResponse([{ type: "text", text: "Namaste" }, { type: "done" }]),
    });
    const creating = createNewChat();
    type();
    expect(texts()).toEqual(["hello", ""]);
    expect(calls.map((call) => call.path)).toEqual(["/v1/chats"]);
    post.answer(json({ id: "c" }));
    await creating;
    await vi.waitFor(() => expect(texts()).toEqual(["hello", "Namaste"]));
  });

  it("gives the message back when the chat cannot be made", async () => {
    const post = held();
    fakeApi({ "POST /v1/chats": post.route });
    const creating = createNewChat();
    const setMessage = type();
    post.answer(failure());
    await creating;
    await vi.waitFor(() => expect(setMessage).toHaveBeenLastCalledWith("hello"));
    expect(store().chatHistory).toEqual(history);
  });
});

describe("deleting a chat", () => {
  it("removes it at once and restores it, still open, when the server cannot", async () => {
    const remove = held();
    fakeApi({ "DELETE /v1/chats/a": remove.route, "GET /v1/chats/b": { ...chat("b"), messages: [] } });
    const deleting = deleteChat("a");
    expect(ids()).toEqual(["b"]);
    expect(store().currentSessionId).toBe("b");
    remove.answer(failure());
    await deleting;
    expect(ids().sort()).toEqual(["a", "b"]);
    expect(store().currentSessionId).toBe("a");
    expect(store().chatHistory).toEqual(history);
  });

  it("does not come back when the list is refreshed by a deletion that finished first", async () => {
    const slow = held();
    fakeApi({
      "DELETE /v1/chats/a": slow.route,
      "DELETE /v1/chats/b": noContent,
      "GET /v1/chats": [chat("a", 2), chat("c", 3)],
      "GET /v1/chats/c": { ...chat("c"), messages: [] },
    });
    setChat({ chats: [chat("a", 2), chat("b", 1), chat("c", 0)], currentSessionId: "c" });
    const first = deleteChat("a");
    await deleteChat("b");
    expect(ids()).toEqual(["c"]);
    slow.answer(noContent());
    await first;
  });

  it("restores the only chat when its deletion fails", async () => {
    fakeApi({ "DELETE /v1/chats/a": failure });
    setChat({ chats: [chat("a")] });
    await deleteChat("a");
    await vi.waitFor(() => expect(ids()).toEqual(["a"]));
    expect(store().currentSessionId).toBe("a");
    expect(store().chatHistory).toEqual(history);
  });
});

describe("renaming a chat", () => {
  it("keeps the newest name while earlier ones are saved", async () => {
    const first = held();
    let patches = 0;
    fakeApi({ "PATCH /v1/chats/a": () => (patches++ ? noContent() : first.route()) });
    const one = renameChat("a", "One");
    const two = renameChat("a", "Two");
    expect(store().chats[0].title).toBe("Two");
    first.answer(failure());
    await Promise.all([one, two]);
    expect(store().chats[0].title).toBe("Two");
  });

  it("goes back to the last saved name when the newest fails", async () => {
    let patches = 0;
    fakeApi({ "PATCH /v1/chats/a": () => (patches++ ? failure() : noContent()) });
    await Promise.all([renameChat("a", "One"), renameChat("a", "Two")]);
    expect(store().chats[0].title).toBe("One");
  });
});

describe("deleting a message", () => {
  it("comes back when the server cannot save the deletion", async () => {
    const notes = recordNotifications();
    const patch = held();
    fakeApi({ "PATCH /v1/chats/a": patch.route });
    const deleting = deleteMessage(1);
    expect(texts()).toEqual(["a", "c"]);
    patch.answer(failure());
    await deleting;
    expect(store().chatHistory).toEqual(history);
    expect(notes.sent.map((n) => n.message)).toEqual(["deleteMessageFailed"]);
    notes.stop();
  });
});
