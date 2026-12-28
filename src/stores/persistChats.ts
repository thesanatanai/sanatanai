import { saveChatList, saveMessages, setCacheOwner } from "@/utils/chatCache";
import { isDraft } from "@/utils/chatRoute";
import { useChatStore } from "./chatStore";
import { asSaved } from "./pendingChats";

let unsubscribe: (() => void) | undefined;

/** Messages are only saved when they are settled: fetched from the API, with no reply being written. */
function saveOpenChat({ currentSessionId, chatHistory, chatSync }: ReturnType<typeof useChatStore.getState>) {
  if (!currentSessionId || isDraft(currentSessionId) || chatSync !== "idle" || chatHistory.some((message) => message.streaming)) return;
  void saveMessages(
    currentSessionId,
    chatHistory.filter((message) => !(message.error && !message.parts.some((part) => part.text))),
  );
}

/** Keeps the browser's copy in step with the chat store, starting with what is in it now. */
export function persistChats(userId: string) {
  unsubscribe?.();
  void setCacheOwner(userId);
  const state = useChatStore.getState();
  void saveChatList(asSaved(state.chats));
  saveOpenChat(state);
  unsubscribe = useChatStore.subscribe((next, previous) => {
    if (next.chats !== previous.chats) void saveChatList(asSaved(next.chats));
    if (next.chatHistory !== previous.chatHistory || next.chatSync !== previous.chatSync) saveOpenChat(next);
  });
}
