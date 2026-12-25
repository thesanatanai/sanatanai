/** Export and import of a chat as a file. */
import notification from "@/components/Notification";
import { useChatStore } from "@/stores/chatStore";
import { ApiError, exportChatFile, importChatFile } from "./api";
import { getChats, openChat } from "./chatActions";
import { logger } from "./utils";

/** A file name from the chat's title, without the characters file systems refuse. */
export function chatFileName(title: string) {
  const clean = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ");
  // Cut by characters, not UTF-16 units, so an emoji is never halved.
  const name = Array.from(clean.replace(/^[. ]+/, "")).slice(0, 60).join("").replace(/[. ]+$/, "");
  return `${name || "chat"}.sanatan.json`;
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers read the file after click() has returned.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Downloads the chat {@link id} as the server has it saved. */
export async function exportChat(id: string) {
  try {
    const file = await exportChatFile(id);
    download(chatFileName(file.title), JSON.stringify(file, null, 2));
    notification("chatExported", { type: "success" });
  } catch (error) {
    logger("Could not export the chat:", error);
    const empty = error instanceof ApiError && error.code === "empty_chat";
    notification(empty ? "nothingToExport" : "exportFailed", { type: "error" });
  }
}

let importing = false;

/** Adds the chat in {@link file} as a new chat and opens it. */
export async function importChat(file: Blob) {
  if (importing) return;
  importing = true;
  try {
    let content: unknown;
    try {
      content = JSON.parse(await file.text());
    } catch {
      return notification("invalidChatFile", { type: "error" });
    }
    const { id } = await importChatFile(content);
    // The list first, so that the new chat is in it when it opens. The import has worked either way.
    await getChats().catch(() => {});
    openChat(id);
    useChatStore.getState().setSettingsOpen(false);
    notification("chatImported", { type: "success" });
  } catch (error) {
    logger("Could not import the chat:", error);
    const status = error instanceof ApiError ? error.status : 0;
    notification(status === 400 ? "invalidChatFile" : status === 413 ? "chatFileTooLarge" : "importFailed", {
      type: "error",
    });
  } finally {
    importing = false;
  }
}

/** Asks for a file and imports it. Must be called from a click. */
export function pickChatFile() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) void importChat(file);
  };
  input.click();
}
