/** Export and import of a chat as a `.sanatan` file. */
import notification from "@/components/Notification";
import { useChatStore } from "@/stores/chatStore";
import { ApiError, exportChatFile, importChatFile } from "./api";
import { getChats, openChat } from "./chatActions";
import { realId } from "@/stores/pendingChats";
import { logger } from "./utils";

/** A file name from the chat's title, without the characters file systems refuse. */
export function chatFileName(title: string) {
  const clean = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ");
  // Cut by characters, not UTF-16 units, so an emoji is never halved.
  const name = Array.from(clean.replace(/^[. ]+/, "")).slice(0, 60).join("").replace(/[. ]+$/, "");
  return `${name || "chat"}.sanatan`;
}

function download(name: string, content: ArrayBuffer) {
  // Not "application/zip": some browsers would add ".zip" to the name.
  const url = URL.createObjectURL(new Blob([content], { type: "application/octet-stream" }));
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
    const title = useChatStore.getState().chats.find((chat) => chat.id === id)?.title ?? "";
    const file = await exportChatFile(await realId(id));
    download(chatFileName(title), file);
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
    const { id } = await importChatFile(file);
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
  // The types as well: some phones grey out an extension they do not know.
  input.accept = ".sanatan,application/zip,application/octet-stream";
  input.onchange = () => {
    const file = input.files?.[0];
    if (file) void importChat(file);
  };
  input.click();
}
