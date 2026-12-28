import { streamReply } from "./api";
import { logger } from "./utils";
import { useChatStore } from "@/stores/chatStore";

let activeAbortController: AbortController | null = null;
let activeAnimationFrame: number | null = null;
/** Replies the person stopped. A stop is a normal end, unlike a reply cut off by a newer one. */
const stoppedByUser = new WeakSet<AbortController>();

/** Stops the reply being written. What has arrived stays, and the server saves it too. */
export function stopMessage() {
  if (!activeAbortController) return;
  stoppedByUser.add(activeAbortController);
  activeAbortController.abort();
}

/**
 * Sends a message and passes on the reply as it is written.
 * @returns true when the reply failed or was replaced, nothing when it finished or the person stopped it
 */
export async function sendMessage(
  message: ChatHistory[0],
  /** The chat, or a promise of it when the message has to wait for the chat to be ready. */
  id: string | Promise<string>,
  deepThink: boolean,
  onUpdate: (text: string) => void,
  onFinish?: (text: string) => void,
) {
  // Cancel any active stream or typing animation
  if (activeAbortController) {
    activeAbortController.abort();
  }
  if (activeAnimationFrame !== null) {
    cancelAnimationFrame(activeAnimationFrame);
    activeAnimationFrame = null;
  }

  const abortController = new AbortController();
  activeAbortController = abortController;

  let buffer = "";
  try {
    let chatId = id;
    if (typeof chatId !== "string") {
      chatId = await chatId;
      abortController.signal.throwIfAborted();
    }
    const reply = streamReply(
      chatId,
      message,
      deepThink ? "high" : "medium",
      abortController.signal,
      useChatStore.getState().persona,
    );
    for await (const event of reply) {
      if (abortController.signal.aborted) break;
      if (event.type === "error") {
        logger("The reply failed:", event.code, event.message);
        return true; // Return true to indicate error
      }
      if (event.type === "text" && event.text) {
        buffer += event.text;
        onUpdate(buffer);
      }
    }
    if (onFinish) onFinish(buffer);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    if (stoppedByUser.has(abortController)) {
      onFinish?.(buffer);
      return;
    }
    if (error.name === "AbortError") {
      logger("Fetch stream aborted.");
    } else {
      logger("Error reading fetch stream:", error);
    }
    return true; // Return true to indicate an error occurred
  }
}

export default sendMessage;
