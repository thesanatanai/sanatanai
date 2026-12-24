"use client";
import { useAppStore } from "@/stores/appStore";
import { useAuthStore } from "@/stores/authStore";
import { useChatStore, withIndexes } from "@/stores/chatStore";
import { persistChats } from "@/stores/persistChats";
import { saveMemories } from "@/utils/chatCache";
import { ensureAccessToken, getChat, listChats, type ApiUser } from "@/utils/api";
import { setSession } from "@/utils/session";
import { chatIdFromPath } from "@/utils/chatRoute";
import { ReactNode, useEffect, useLayoutEffect, useState } from "react";
import Loading from "@/app/loading";

/** Starts the browser's copy of this user's chats and memories with what the server sent. */
function keepCopy(user: ApiUser) {
  persistChats(user.id);
  if (user.memories) void saveMemories(user.memories);
}

/** What the chat page needs at first paint. */
export interface AppData {
  user: ApiUser;
  chats: Chats;
  /** The most recent chat, which opens first. */
  chatId: string;
  /** Its messages, as the API stores them (without positions). */
  messages: ChatHistory;
}

/**
 * Puts the chat page's data into the stores, then shows the chat page:
 * the access token goes into the in-memory auth store, the user into the app store,
 * the chats and the open chat into the chat store.
 *
 * The access token only ever lives in the browser's memory, so a freshly loaded page has none:
 * the browser gets one from the API with the refresh cookie, then loads the data itself
 * (`initial` is null). `accessToken` and `initial` are for a caller that already holds both.
 *
 * Only the first values are used. After that the stores are the source of truth, and they
 * keep their state while Next.js hides the page and shows it again.
 *
 * A failure is thrown while rendering, so the app's error screen takes over.
 * A user with no (valid) session is sent to sign-in by the API client.
 */
export function ChatStoreProvider({
  children,
  accessToken,
  initial,
}: Readonly<{
  children: ReactNode;
  accessToken: string | null;
  initial: AppData | null;
}>) {
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState<unknown>();

  useLayoutEffect(() => {
    if (ready) return;
    if (accessToken) useAuthStore.getState().setAccessToken(accessToken);
    if (!initial) return;
    useAppStore.getState().hydrateProfile(initial.user);
    useChatStore.getState().initialize({
      chats: initial.chats,
      currentSessionId: initial.chatId,
      chatHistory: withIndexes(initial.messages),
    });
    keepCopy(initial.user);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the page must not render before the stores are filled
    setReady(true);
  }, [ready, accessToken, initial]);

  useEffect(() => {
    // The server did the work, or it already has been done.
    if (ready || initial) return;
    let cancelled = false;
    async function load() {
      try {
        await ensureAccessToken();
        const user = await useAppStore.getState().loadProfile();
        const chats = await listChats();
        // The chat in the address, if it is this user's; otherwise the latest one.
        const requested = chatIdFromPath(window.location.pathname);
        const id = chats.find((chat) => chat.id === requested)?.id ?? setSession(chats);
        const chat = await getChat(id);
        if (cancelled) return;
        useChatStore.getState().initialize({
          chats,
          currentSessionId: id,
          chatHistory: withIndexes(chat.messages),
        });
        if (user) keepCopy(user);
        setReady(true);
      } catch (error) {
        if (!cancelled) setFailure(error);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [ready, initial]);

  if (failure) throw failure;
  return ready ? children : <Loading />;
}
