import confirmation from "@/components/Confirmation";
import notification from "@/components/Notification";
import { useChatStore } from "@/stores/chatStore";
import { setSession } from "./session";
import { createChat, listChats, patchChat, removeChat } from "./api";
import { removeMessages } from "./chatCache";
import { showInUrl } from "./chatRoute";

/** Opens a chat the person chose: writes `/app/[id]` into the address and shows it, without a navigation. */
export function openChat(id: string) {
  showInUrl(id, "push");
  useChatStore.getState().setCurrentSessionId(id);
}

export async function createNewChat() {
  try {
    const { id } = await createChat();
    openChat(id);
    void getChats();
  } catch {}
}

/** Opens the chat {@link id}: shows a loading state, loads its messages and refreshes its title in the list. */
export function loadChat(id: string) {
  return useChatStore.getState().loadChat(id);
}

/**
 * Loads the chat list into the store.
 * @param selectLatest Also open the most recently used chat
 */
export async function getChats(selectLatest = false) {
  const { setChats, setCurrentSessionId } = useChatStore.getState();
  const chats = await listChats();
  if (chats.length && selectLatest) setSession(chats, setCurrentSessionId);
  setChats(chats);
  return chats;
}

export async function deleteChat(id: string) {
  // Whether the open chat is the deleted one has to be decided before the request.
  const isOpen = id === useChatStore.getState().currentSessionId;
  try {
    await removeChat(id);
    void removeMessages(id);
    // The API gives a user who has no chats left a new empty one.
    await getChats(isOpen);
  } catch {}
}

/** Asks first, then deletes the chat. */
export async function confirmDeleteChat(id: string) {
  const title = useChatStore.getState().chats.find((chat) => chat.id === id)?.title ?? "";
  const confirmed = await confirmation("deleteChatMessage", {
    type: "danger",
    title: "deleteChatTitle",
    confirmLabel: "delete",
    vars: { title },
  });
  if (confirmed) await deleteChat(id);
}

export async function updateChat<K extends keyof fullChat>(id: string, changes: Record<K, fullChat[K]>) {
  try {
    await patchChat(id, changes as Parameters<typeof patchChat>[1]);
  }
  catch {}
}

/** Gives a chat a new name. The list changes once the server has it. */
export async function renameChat(id: string, title: string) {
  const clean = title.trim().slice(0, 200);
  const current = useChatStore.getState().chats.find((chat) => chat.id === id);
  if (!clean || !current || clean === current.title) return;
  try {
    await patchChat(id, { title: clean });
    const { chats, setChats } = useChatStore.getState();
    setChats(chats.map((chat) => (chat.id === id ? { ...chat, title: clean } : chat)));
  } catch {
    notification("renameChatFailed", { type: "error", language: true });
  }
}

/** Removes one message from the open chat and saves the shortened chat. */
export async function deleteMessage(index: number) {
  const { chatHistory, currentSessionId, setChatHistory, chatSync } = useChatStore.getState();
  // Saving a stored copy that is not up to date would overwrite newer messages.
  if (chatSync !== "idle" || !chatHistory[index]) return;
  const newHistory = structuredClone(chatHistory);
  newHistory.splice(index, 1);
  setChatHistory(newHistory);
  return await updateChat(currentSessionId, {
    messages: newHistory
  });
}

/** Asks first, then removes the message. */
export async function confirmDeleteMessage(index: number) {
  const { currentSessionId, chatHistory } = useChatStore.getState();
  const target = chatHistory[index];
  if (!target) return;
  const confirmed = await confirmation("deleteMessageMessage", {
    type: "danger",
    title: "deleteMessageTitle",
    confirmLabel: "delete",
  });
  if (!confirmed) return;
  // The chat can change under an open dialog (the Back button, a reply still arriving).
  const now = useChatStore.getState();
  const message = now.chatHistory[index];
  if (now.currentSessionId !== currentSessionId || message?.role !== target.role) return;
  if (!target.streaming && JSON.stringify(message.parts) !== JSON.stringify(target.parts)) return;
  await deleteMessage(index);
}
