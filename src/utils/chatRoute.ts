/**
 * The chat page's addresses: `/app/[id]` shows one chat.
 *
 * Changing chat only rewrites the address with the History API, which Next.js keeps in step with its
 * router: the page is not navigated or reloaded, so the loaded app stays as it is.
 */

/** Whether the address is the chat page, with or without a chat. */
export const isAppPath = (pathname: string) => /^\/app(\/|$)/.test(pathname);

/** A new chat that is on screen but that the server has not made yet. It has no address. */
export const DRAFT_PREFIX = "draft-";
export const isDraft = (id: string) => id.startsWith(DRAFT_PREFIX);

export const chatPath = (id: string) => `/app/${encodeURIComponent(id)}`;

/** The chat an address names, or null when it names none. */
export function chatIdFromPath(pathname: string): string | null {
  const id = /^\/app\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!id) return null;
  try {
    return decodeURIComponent(id);
  } catch {
    return null; // a broken %-escape, typed by hand
  }
}

/**
 * Writes the chat into the address, if the chat page is open and does not show it already.
 * @param mode "push" for a chat the person chose (Back returns to the previous one),
 *   "replace" to correct the address without adding to the history
 */
export function showInUrl(id: string, mode: "push" | "replace") {
  if (!globalThis.window || !id || isDraft(id)) return;
  const { pathname } = window.location;
  if (!isAppPath(pathname) || chatIdFromPath(pathname) === id) return;
  window.history[`${mode}State`](null, "", chatPath(id));
}
