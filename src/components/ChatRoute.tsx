"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useChatStore } from "@/stores/chatStore";
import { chatIdFromPath, showInUrl } from "@/utils/chatRoute";

/** Keeps the address (`/app/[id]`) and the open chat in step. Renders nothing. */
export default function ChatRoute() {
  const pathname = usePathname();
  const currentId = useChatStore((s) => s.currentSessionId);

  // The address changed (Back, Forward): show the chat it names. An address that names no chat,
  // or one that no longer exists, is corrected to the open chat.
  useEffect(() => {
    // Read from the window: after quick clicks, `pathname` can be a step behind.
    const id = chatIdFromPath(window.location.pathname);
    const { chats, currentSessionId, setCurrentSessionId } = useChatStore.getState();
    if (id && id !== currentSessionId && chats.some((chat) => chat.id === id)) setCurrentSessionId(id);
    else showInUrl(currentSessionId, "replace");
  }, [pathname]);

  // The app changed chat by itself (first load, the open chat was deleted): correct the address.
  useEffect(() => {
    showInUrl(useChatStore.getState().currentSessionId, "replace");
  }, [currentId]);

  return null;
}
