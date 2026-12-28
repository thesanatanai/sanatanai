/** Chat changes that are on screen but not yet confirmed by the server. */
import { pendingValue } from "@/utils/optimistic";
import { isDraft } from "@/utils/chatRoute";

/** New chats shown before the server has made them: draft id to the real one. */
export const drafts = new Map<string, Promise<string>>();

/** Chats taken off the screen whose deletion is still running. */
export const deletingChats = new Map<string, Chats[0] | undefined>();

/** The chat's id on the server, waiting for it to be made if need be. */
export const realId = async (id: string) => (await drafts.get(id)) ?? id;

/**
 * The server's list as the screen should show it, so that a refresh does not bring back a chat
 * being deleted, undo a rename or drop a chat being made.
 * @param current The list on screen now
 */
export function asShown(chats: Chats, current: Chats): Chats {
  const listed = chats
    .filter((chat) => !deletingChats.has(chat.id))
    .map((chat) => {
      const title = pendingValue<string>(`title:${chat.id}`);
      return title === undefined ? chat : { ...chat, title };
    });
  return [...current.filter((chat) => drafts.has(chat.id)), ...listed];
}

/** The list to keep in the browser: no drafts, and chats stay until their deletion is confirmed. */
export function asSaved(chats: Chats): Chats {
  const kept = chats.filter((chat) => !isDraft(chat.id));
  for (const chat of deletingChats.values()) {
    if (chat && !kept.some(({ id }) => id === chat.id)) kept.push(chat);
  }
  return kept;
}
