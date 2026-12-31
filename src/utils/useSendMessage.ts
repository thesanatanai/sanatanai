/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useChatStore } from "@/stores/chatStore";
import { useCallback } from "react";
import { parentCount } from "./utils";
import streamSendMessage from "./message";
import { generateTitle } from "./api";
import { isDraft } from "./chatRoute";
import { pendingValue, settled } from "./optimistic";
import { realId } from "@/stores/pendingChats";
import notification from "@/components/Notification";

/** Custom hook to handle sending messages, including file attachments and streaming responses from the model.
 @param setMessage The function to set message to ""
 @param param1 The array containing files and setFiles states.
*/
function useSendMessage(
  setMessage: (message: string) => void,
  [files, setFiles]: uStat<UserFileData[]>,
  setResponding: (value: boolean) => void,
) {
  // Use a callback to prevent performance issue.
  return useCallback(
    function sendMessage(
      message: string,
      ev?: any,
      /** A follow-up button's text goes alone: the typed draft and attached files stay for later. */
      followUp = false,
    ) {
      if (!message) return;

      // Read at the moment of sending, so a message never goes out with stale chat state.
      const {
        chatHistory: history,
        setChatHistory: setHistory,
        chats,
        setChats,
        currentSessionId: id,
        isDeep,
        chatSync,
      } = useChatStore.getState();

      // The message stays in the box until the chat is up to date.
      if (chatSync !== "idle") {
        ev?.nativeEvent?.preventDefault();
        return;
      }

      setResponding(true);
      // A new chat may still be on its way, or deleted messages still being saved.
      const saving = settled(`messages:${id}`);
      const target = isDraft(id) ? realId(id) : saving ? saving.then(() => id) : id;
      if (chats.some((chat) => chat.id == id) && !history.some((val) => val.role == "model")) {
        const title = (chatId: string) =>
          generateTitle(chatId, message).then(({ title }) => {
            // A failed title request must not put an error message in the sidebar.
            if (!title || pendingValue(`title:${chatId}`) !== undefined) return;
            setChats((list) =>
              list.map((chat) => (chat.id === chatId ? { ...chat, title, timestamp: Date.now() } : chat)),
            );
          });
        (typeof target === "string" ? title(target) : target.then(title)).catch(() => {});
      }
      // The chat could not be made: what was typed goes back into the box.
      if (isDraft(id) && typeof target !== "string") {
        target.catch(() => {
          if (!followUp) {
            setMessage(message);
            setFiles(files);
          }
          notification("newChatFailed", { type: "error", language: true });
        });
      }

      const newMessage: ChatHistory[0] = {
        // New user message
        role: "user",
        index: history.length,
        parts: [
          {
            text: message,
          },
        ],
      };

      // File handling
      (followUp ? [] : files).forEach((file) => {
        newMessage.parts.push({
          inlineData: {
            mimeType: file.maindata.type.replace(
              "application/json",
              "text/plain",
            ),
            data: file.maindata.content,
          },
        });
      });

      // Create a placeholder bot message with a transient 'streaming' flag
      const botPlaceholder: ChatHistory[0] = {
        role: "model",
        index: history.length + 1,
        parts: [
          {
            text: "",
          },
        ],
        streaming: true,
      };

      let chatHistory = structuredClone(history);
      const lastMsg = chatHistory.at(-1);
      if (lastMsg?.error) {
        if (chatHistory.length == 1) {
          chatHistory[chatHistory.length - 1] = newMessage;
          chatHistory.push(botPlaceholder);
        } else {
          chatHistory[chatHistory.length - 2] = newMessage;
          chatHistory[chatHistory.length - 1] = botPlaceholder;
        }
      } else {
        chatHistory = [...history, newMessage, botPlaceholder];
      }
      setHistory(chatHistory);
      if (!followUp) {
        setFiles([]);
        setMessage("");
      }

      ev?.nativeEvent?.preventDefault(); // To prevent a newline in message box
      const scroll = chatScroll(ev);
      const { updateFinish, updateText } = updateHistory(setHistory);

      void streamSendMessage(
        newMessage,
        target,
        isDeep,
        (text) => updateText(text, scroll),
        updateFinish,
      ).then((error) => {
        setResponding(false);
        if (error) updateFinish(undefined, true);
      });
    },
    [files, setFiles, setMessage, setResponding],
  );
}

export default useSendMessage;

function chatScroll(event: any) {
  const chatbotUi = parentCount(event?.currentTarget, 5)?.querySelector(
    ".chat-body",
  ) as HTMLDivElement;
  if (chatbotUi) {
    setTimeout(
      () =>
        chatbotUi.scrollTo({
          top: chatbotUi.scrollHeight,
          behavior: "smooth",
        }),
      100,
    );
  }
  return function scroll() {
    if (chatbotUi) {
      const threshold = 150;
      const isNearBottom =
        chatbotUi.scrollHeight - chatbotUi.scrollTop - chatbotUi.clientHeight <=
        threshold;
      if (isNearBottom) {
        chatbotUi.scrollTo({
          top: chatbotUi.scrollHeight,
          behavior: "auto",
        });
      }
    }
  };
}

function updateHistory(
  setHistory: (value: (history: ChatHistory) => ChatHistory) => void,
) {
  const updateText = (text: string, scroll?: () => void) =>
    run((last) => {
      last.parts[0].text = text;
      scroll?.();
    });
  const updateFinish = (text?: string, error: boolean = false) =>
    run((last, all) => {
      if (text) last.parts[0].text = text;
      last.streaming = false;
      last.error = error;
      // Stopped before the first word: there is no reply to keep.
      if (!error && !last.parts[0].text) all.pop();
    });
  const run = (query: (last: ChatHistory[0], all: ChatHistory) => void) =>
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const next = structuredClone(prev);
      const last = next.at(-1) as ChatHistory[0];
      // Only the reply being written: the user may have opened another chat meanwhile.
      if (last.role === "model" && last.streaming) query(last, next);
      return next;
    });
  return { updateFinish, updateText };
}
