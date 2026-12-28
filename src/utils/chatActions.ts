import confirmation from "@/components/Confirmation";
import notification from "@/components/Notification";
import { useChatStore, withIndexes } from "@/stores/chatStore";
import { asShown, deletingChats, drafts, realId } from "@/stores/pendingChats";
import { setSession } from "./session";
import { ApiError, createChat, getChat, listChats, patchChat, removeChat } from "./api";
import { removeMessages, saveMessages } from "./chatCache";
import { DRAFT_PREFIX, isDraft, showInUrl } from "./chatRoute";
import { optimistic, settled } from "./optimistic";

/** Opens a chat the person chose: writes `/app/[id]` into the address and shows it, without a navigation. */
export function openChat(id: string) {
  showInUrl(id, "push");
  useChatStore.getState().setCurrentSessionId(id);
}

let drafted = 0;

/** Goes back to a chat as it was. One that was loading or being answered is loaded again. */
function reopen(id: string, history: ChatHistory, sync: "idle" | "syncing" | "failed") {
  const { showChat, loadChat } = useChatStore.getState();
  if (sync === "idle" && !history.some((message) => message.streaming)) showChat(id, history);
  else {
    showChat(id, []);
    void loadChat(id);
  }
}

/**
 * Shows an empty chat at once, while the server makes (or picks) the real one. When that fails,
 * the chat that was open comes back.
 * @param create Resolves with the real chat
 */
function startDraft(create: Promise<{ id: string; messages?: ChatHistory }>) {
  const { chats, currentSessionId: from, chatHistory, chatSync, setChats, showChat } = useChatStore.getState();
  const draft = `${DRAFT_PREFIX}${++drafted}`;
  const ready = create.then(
    ({ id, messages }) => {
      drafts.delete(draft);
      const { chats, currentSessionId, chatHistory, setChats } = useChatStore.getState();
      // The server hands back an empty chat it already has, which may be in the list.
      const listed = chats.some((chat) => chat.id === id);
      setChats(
        listed
          ? chats.filter((chat) => chat.id !== draft)
          : chats.map((chat) => (chat.id === draft ? { ...chat, id } : chat)),
      );
      if (currentSessionId === draft) {
        showInUrl(id, "push");
        useChatStore.setState({ currentSessionId: id, ...(!chatHistory.length && { chatHistory: withIndexes(messages) }) });
      }
      return id;
    },
    (error: unknown) => {
      drafts.delete(draft);
      const { chats, currentSessionId, setChats } = useChatStore.getState();
      setChats(chats.filter((chat) => chat.id !== draft));
      if (currentSessionId === draft && chats.some((chat) => chat.id === from)) reopen(from, chatHistory, chatSync);
      throw error;
    },
  );
  drafts.set(draft, ready);
  setChats([{ id: draft, title: "New Chat", timestamp: Date.now(), index: 0 }, ...chats]);
  showChat(draft, []);
  return ready;
}

export async function createNewChat() {
  const { currentSessionId, chatHistory, chatSync } = useChatStore.getState();
  if (isDraft(currentSessionId)) return; // one is already on its way
  try {
    // Already looking at an empty chat: there is nothing new to show, so only follow the server.
    if (currentSessionId && !chatHistory.length && chatSync === "idle") openChat((await createChat()).id);
    else await startDraft(createChat());
    void getChats().catch(() => {});
  } catch {
    notification("newChatFailed", { type: "error", language: true });
  }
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
  const chats = await listChats();
  const { chats: current, setChats, setCurrentSessionId } = useChatStore.getState();
  const shown = asShown(chats, current);
  if (shown.length && selectLatest) setSession(shown, setCurrentSessionId);
  setChats(shown);
  return chats;
}

async function removeOnServer(id: string) {
  // Saves still on their way must not arrive after the deletion.
  await settled(`messages:${id}`);
  await settled(`title:${id}`);
  try {
    await removeChat(id);
  } catch (error) {
    // Already deleted somewhere else is as good as deleted.
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
}

/** Takes the chat off the screen at once, and puts it back if the server could not delete it. */
export async function deleteChat(id: string) {
  if (deletingChats.has(id)) return;
  const { chats, currentSessionId, chatHistory, chatSync, setChats } = useChatStore.getState();
  const removed = chats.find((chat) => chat.id === id);
  const isOpen = id === currentSessionId;
  const rest = chats.filter((chat) => chat.id !== id);
  deletingChats.set(id, removed);
  const deletion = removeOnServer(id);
  setChats(rest);

  let standIn: Promise<unknown> | undefined;
  if (isOpen) {
    const saved = rest.filter((chat) => !isDraft(chat.id));
    if (saved.length) {
      const next = setSession(saved);
      showInUrl(next, "replace");
      useChatStore.getState().setCurrentSessionId(next);
    } else {
      // The API gives a user who has no chats left a new empty one.
      standIn = startDraft(deletion.then(listChats).then((left) => getChat(setSession(left)))).catch(() => {});
    }
  }
  const movedTo = useChatStore.getState().currentSessionId;

  try {
    await deletion;
  } catch {
    deletingChats.delete(id);
    const now = useChatStore.getState();
    if (removed && !now.chats.some((chat) => chat.id === id)) now.setChats([...now.chats, removed]);
    // Back to it, unless the person has gone somewhere else since.
    if (isOpen && now.currentSessionId === movedTo) {
      showInUrl(id, "replace");
      reopen(id, chatHistory, chatSync);
    }
    notification("deleteChatFailed", { type: "error", language: true });
    return;
  }
  deletingChats.delete(id);
  void removeMessages(id);
  await standIn;
  // The deletion worked even if the list cannot be refreshed; the copy of it is saved either way.
  useChatStore.getState().setChats((list) => [...list]);
  await getChats().catch(() => {});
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
  if (!confirmed) return;
  // A chat still being made is deleted once it exists. If it cannot be made, there is nothing to do.
  await realId(id).then(deleteChat, () => {});
}

export async function updateChat<K extends keyof fullChat>(id: string, changes: Record<K, fullChat[K]>) {
  try {
    await patchChat(id, changes as Parameters<typeof patchChat>[1]);
  }
  catch {}
}

function setTitle(id: string, title: string) {
  useChatStore.getState().setChats((chats) => chats.map((chat) => (chat.id === id ? { ...chat, title } : chat)));
}

/** Gives a chat a new name at once, and takes it back if the server could not save it. */
export async function renameChat(id: string, title: string) {
  const clean = title.trim().slice(0, 200);
  const current = useChatStore.getState().chats.find((chat) => chat.id === id);
  if (!clean || !current || clean === current.title || isDraft(id)) return;
  setTitle(id, clean);
  const saved = await optimistic(`title:${id}`, {
    from: current.title,
    to: clean,
    save: (value) => patchChat(id, { title: value }),
    revert: (previous) => setTitle(id, previous),
  });
  if (!saved) notification("renameChatFailed", { type: "error", language: true });
}

/** Puts back messages whose deletion failed, keeping any that were added since. */
function restoreMessages(id: string, saved: ChatHistory, shown: ChatHistory) {
  const { currentSessionId, chatHistory, setChatHistory } = useChatStore.getState();
  if (currentSessionId === id) setChatHistory([...saved, ...chatHistory.slice(shown.length)]);
  else void saveMessages(id, saved);
}

/** Removes one message from the open chat at once and saves the shortened chat. */
export async function deleteMessage(index: number) {
  const { chatHistory, currentSessionId: id, setChatHistory, chatSync } = useChatStore.getState();
  // Saving a stored copy that is not up to date would overwrite newer messages.
  if (chatSync !== "idle" || !chatHistory[index] || isDraft(id) || chatHistory.at(-1)?.streaming) return;
  const newHistory = chatHistory.filter((_, i) => i !== index);
  setChatHistory(newHistory);
  const saved = await optimistic(`messages:${id}`, {
    from: chatHistory,
    to: newHistory,
    save: (messages) => patchChat(id, { messages }),
    revert: (previous, shown) => restoreMessages(id, previous, shown),
  });
  if (!saved) notification("deleteMessageFailed", { type: "error", language: true });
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
