"use client";
import { useEffect } from "react";
import { useChatStore } from "@/stores/chatStore";
import { Language } from "@/utils/i18n";

/** Says why sending is paused: the open chat is being updated, or could not be. */
export default function ChatSyncStatus() {
  const sync = useChatStore((s) => s.chatSync);
  const id = useChatStore((s) => s.currentSessionId);
  const loadChat = useChatStore((s) => s.loadChat);

  // Try again by itself once the connection is back.
  useEffect(() => {
    if (sync !== "failed") return;
    const retry = () => void loadChat(id);
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [sync, id, loadChat]);

  if (sync === "idle") return null;
  return (
    <div role="status" className="absolute bottom-full mb-2 flex items-center gap-2 rounded-full bg-(--glass-bg) px-3 py-1 text-sm backdrop-blur-md">
      <Language need={sync === "failed" ? "chatUpdateFailed" : "chatUpdating"} />
      {sync === "failed" && (
        <button className="underline" onClick={() => void loadChat(id)}>
          <Language need="retry" />
        </button>
      )}
    </div>
  );
}
