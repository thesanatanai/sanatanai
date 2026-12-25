import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Settings from "@/components/Settings";
import { SideMenu } from "@/components/Notification";
import { useChatStore } from "@/stores/chatStore";
import { chatFileName, exportChat, importChat, pickChatFile } from "@/utils/chatTransfer";
import { recordNotifications, setChat } from "../helpers/stores";
import { fakeApi, json, signIn } from "../helpers/api";

vi.mock("@/components/Lordicon", () => ({ default: () => null, Icon: () => null }));

const file = {
  format: "sanatan-ai-chat",
  version: 1,
  exportedAt: "2026-01-01T00:00:00.000Z",
  title: "Cats",
  messages: [{ role: "user", parts: [{ text: "hi" }] }],
};
const blob = (content: string) => new Blob([content], { type: "application/json" });
const fail = (status: number, code?: string) => () => json({ error: "no", code }, { status });

let notices: ReturnType<typeof recordNotifications>;
/** The names and contents of the files that were downloaded. */
let downloads: { name: string; blob: Blob }[];

beforeEach(() => {
  signIn();
  notices = recordNotifications();
  downloads = [];
  let made: Blob;
  URL.createObjectURL = vi.fn((value: Blob) => ((made = value), "blob:chat"));
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push({ name: this.download, blob: made });
  });
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  notices.stop();
});

const messages = () => notices.sent.map((notice) => notice.message);

describe("chatFileName", () => {
  it.each([
    ["About Arjuna", "About Arjuna.sanatan.json"],
    ["गीता: अध्याय 2?", "गीता अध्याय 2.sanatan.json"],
    ["../../etc/passwd", "etc passwd.sanatan.json"],
    ["  ...  ", "chat.sanatan.json"],
  ])("makes %j safe", (title, name) => {
    expect(chatFileName(title)).toBe(name);
  });
});

describe("exportChat", () => {
  it("downloads the file the API made", async () => {
    fakeApi({ "GET /v1/chats/a/export": file });

    await exportChat("a");

    expect(downloads.map((d) => d.name)).toEqual(["Cats.sanatan.json"]);
    expect(JSON.parse(await downloads[0]!.blob.text())).toEqual(file);
    expect(messages()).toEqual(["chatExported"]);
  });

  it.each([
    [400, "empty_chat", "nothingToExport"],
    [500, undefined, "exportFailed"],
  ])("downloads nothing when the API answers %i", async (status, code, notice) => {
    fakeApi({ "GET /v1/chats/a/export": fail(status, code) });

    await exportChat("a");

    expect(downloads).toEqual([]);
    expect(messages()).toEqual([notice]);
  });
});

describe("importChat", () => {
  it("adds the chat, opens it and closes the settings", async () => {
    const chats = [{ id: "new", title: "Cats", timestamp: 2 }];
    const { calls } = fakeApi({
      "POST /v1/chats/import": () => json(chats[0], { status: 201 }),
      "GET /v1/chats": chats,
      "GET /v1/chats/new": { ...chats[0], messages: file.messages },
    });
    setChat({ currentSessionId: "old", settingsOpen: true });

    await importChat(blob(JSON.stringify(file)));

    expect(calls[0]!.body).toEqual(file);
    await vi.waitFor(() => expect(useChatStore.getState().chatSync).toBe("idle"));
    expect(useChatStore.getState()).toMatchObject({ currentSessionId: "new", settingsOpen: false, chats });
    expect(messages()).toEqual(["chatImported"]);
  });

  it("sends nothing when the file is not JSON", async () => {
    const { calls } = fakeApi({});

    await importChat(blob("not json"));

    expect(calls).toEqual([]);
    expect(messages()).toEqual(["invalidChatFile"]);
  });

  it.each([
    [400, "invalidChatFile"],
    [413, "chatFileTooLarge"],
    [500, "importFailed"],
  ])("stays on the open chat when the API answers %i", async (status, notice) => {
    fakeApi({ "POST /v1/chats/import": fail(status) });
    setChat({ currentSessionId: "old" });

    await importChat(blob("{}"));

    expect(useChatStore.getState().currentSessionId).toBe("old");
    expect(messages()).toEqual([notice]);
  });
});

describe("the buttons", () => {
  it("export the open chat from the settings and from the chat menu", async () => {
    const { calls } = fakeApi({ "GET /v1/chats/a/export": file });
    setChat({ currentSessionId: "a", settingsOpen: true });
    render(
      <>
        <Settings />
        <SideMenu />
      </>,
    );

    for (const button of screen.getAllByRole("button", { name: "Export current Chat" })) fireEvent.click(button);

    await vi.waitFor(() => expect(downloads).toHaveLength(2));
    expect(calls.map((call) => call.path)).toEqual(["/v1/chats/a/export", "/v1/chats/a/export"]);
  });

  it("asks for a JSON file to import", () => {
    const click = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {});

    pickChatFile();

    const input = click.mock.contexts[0] as HTMLInputElement;
    expect(input.type).toBe("file");
    expect(input.accept).toContain(".json");
  });
});
